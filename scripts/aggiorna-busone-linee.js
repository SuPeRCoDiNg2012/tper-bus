#!/usr/bin/env node
/**
 * aggiorna-busone-linee.js
 *
 * Rigenera `data/busone-linee.json` dai `routes.txt` del GTFS statico BusOne,
 * cioè la mappa `route_id → route_short_name` che busone.js usa per tradurre i
 * route_id del feed realtime nel nome della linea TPER. Senza questo giro, un
 * cambio di route_id lato BusOne lascerebbe la linea senza GPS.
 *
 * Il file viene riscritto solo se la mappa cambia davvero: `aggiornato` resta
 * la data dell'ultima modifica utile, non quella dell'ultima esecuzione.
 *
 * USO
 *   npm run busone-linee
 *   node scripts/aggiorna-busone-linee.js --file gtfs.zip --dry-run
 *
 *   --file <percorso>  usa uno zip GTFS locale invece di scaricarlo
 *   --dry-run          mostra le differenze senza scrivere
 *
 * VARIABILI D'AMBIENTE
 *   URL_GTFS_BUSONE    zip GTFS alternativo (default: proxy BusOne TPER)
 *
 * Dopo un aggiornamento effettivo serve `npm run bump`: il JSON è in precache.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const RADICE = path.resolve(__dirname, '..');
const FILE = path.join(RADICE, 'data', 'busone-linee.json');
const URL_GTFS = process.env.URL_GTFS_BUSONE || 'https://proxy.busone.app/tper/gtfs.zip';
// Sotto questa soglia il feed è rotto, non è cambiato: meglio non scrivere.
const MINIMO_ROUTE = 100;

function righeCsv(testo) {
  const righe = [];
  let riga = [];
  let campo = '';
  let virgolette = false;
  for (let i = 0; i < testo.length; i++) {
    const c = testo[i];
    if (virgolette) {
      if (c !== '"') campo += c;
      else if (testo[i + 1] === '"') { campo += '"'; i++; }
      else virgolette = false;
    } else if (c === '"') virgolette = true;
    else if (c === ',') { riga.push(campo); campo = ''; }
    else if (c === '\n') { riga.push(campo); righe.push(riga); riga = []; campo = ''; }
    else if (c !== '\r') campo += c;
  }
  if (campo !== '' || riga.length) { riga.push(campo); righe.push(riga); }
  return righe;
}

// ZIP minimo: legge l'indice centrale e scompatta una sola voce. Evita di
// dipendere da `unzip`, che su Windows non c'è.
function estraiVoceZip(buffer, nome) {
  let fine = -1;
  const minimo = Math.max(0, buffer.length - 66000);
  for (let i = buffer.length - 22; i >= minimo; i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) { fine = i; break; }
  }
  if (fine < 0) throw new Error('zip senza indice centrale');
  const voci = buffer.readUInt16LE(fine + 10);
  let offset = buffer.readUInt32LE(fine + 16);
  for (let i = 0; i < voci; i++) {
    if (buffer.readUInt32LE(offset) !== 0x02014b50) throw new Error('zip corrotto');
    const metodo = buffer.readUInt16LE(offset + 10);
    const compresso = buffer.readUInt32LE(offset + 20);
    const lungNome = buffer.readUInt16LE(offset + 28);
    const lungExtra = buffer.readUInt16LE(offset + 30);
    const lungCommento = buffer.readUInt16LE(offset + 32);
    const locale = buffer.readUInt32LE(offset + 42);
    const voce = buffer.toString('utf8', offset + 46, offset + 46 + lungNome);
    if (voce === nome || voce.endsWith('/' + nome)) {
      if (buffer.readUInt32LE(locale) !== 0x04034b50) throw new Error('zip corrotto');
      const inizio = locale + 30 + buffer.readUInt16LE(locale + 26) + buffer.readUInt16LE(locale + 28);
      const dati = buffer.subarray(inizio, inizio + compresso);
      if (metodo === 0) return dati;
      if (metodo === 8) return zlib.inflateRawSync(dati);
      throw new Error('compressione zip non supportata: ' + metodo);
    }
    offset += 46 + lungNome + lungExtra + lungCommento;
  }
  throw new Error(nome + ' non trovato nello zip');
}

async function scarica(url) {
  const risposta = await fetch(url, { signal: AbortSignal.timeout(120000) });
  if (!risposta.ok) throw new Error('GTFS BusOne: HTTP ' + risposta.status);
  return Buffer.from(await risposta.arrayBuffer());
}

function leggiRoutes(buffer) {
  const testo = estraiVoceZip(buffer, 'routes.txt').toString('utf8');
  const righe = righeCsv(testo).filter((riga) => riga.length > 1);
  if (!righe.length) throw new Error('routes.txt vuoto');
  const testa = righe[0].map((cella) => cella.replace(/^\ufeff/, '').trim().toLowerCase());
  const iId = testa.indexOf('route_id');
  const iNome = testa.indexOf('route_short_name');
  if (iId < 0 || iNome < 0) throw new Error('routes.txt senza route_id o route_short_name');
  const mappa = new Map();
  let scartate = 0;
  righe.slice(1).forEach((riga) => {
    const id = (riga[iId] || '').trim();
    const nome = (riga[iNome] || '').trim();
    if (!id || !nome) { scartate++; return; }
    mappa.set(id, nome);
  });
  if (mappa.size < MINIMO_ROUTE) {
    throw new Error('solo ' + mappa.size + ' route: feed incompleto, non scrivo');
  }
  return { mappa, scartate };
}

async function main() {
  const argomenti = process.argv.slice(2);
  const dry = argomenti.includes('--dry-run');
  const iFile = argomenti.indexOf('--file');
  if (iFile >= 0 && !argomenti[iFile + 1]) throw new Error('--file richiede un percorso');
  const locale = iFile >= 0 ? argomenti[iFile + 1] : null;

  const buffer = locale ? fs.readFileSync(path.resolve(locale)) : await scarica(URL_GTFS);
  const { mappa, scartate } = leggiRoutes(buffer);

  const esistente = fs.existsSync(FILE)
    ? JSON.parse(fs.readFileSync(FILE, 'utf8'))
    : {};
  const vecchie = esistente.linee || {};

  // Si tiene l'ordine del file esistente e si accodano i route nuovi, così il
  // diff mostra solo ciò che è cambiato davvero.
  const linee = {};
  Object.keys(vecchie).forEach((id) => {
    if (mappa.has(id)) linee[id] = mappa.get(id);
  });
  mappa.forEach((nome, id) => {
    if (!(id in linee)) linee[id] = nome;
  });

  const rinominate = Object.keys(vecchie).filter((id) =>
    id in linee && linee[id] !== vecchie[id]);
  const aggiunte = Object.keys(linee).filter((id) => !(id in vecchie));
  const rimosse = Object.keys(vecchie).filter((id) => !(id in linee));
  const cambia = rinominate.length + aggiunte.length + rimosse.length;
  const nota = scartate ? ' · ' + scartate + ' route senza nome ignorate' : '';

  if (!cambia) {
    console.log('linee: nessuna modifica (' + mappa.size + ' route)' + nota);
    return;
  }

  console.log('linee: ' + mappa.size + ' route · rinominate ' + rinominate.length +
    ' · aggiunte ' + aggiunte.length + ' · rimosse ' + rimosse.length + nota);
  if (dry) {
    console.log('dry-run: data/busone-linee.json non scritto');
    return;
  }

  const documento = {
    aggiornato: new Date().toISOString().slice(0, 10),
    fonte: 'GTFS TPER pubblicato da BusOne (routes.txt)',
    linee: linee
  };
  fs.writeFileSync(FILE, JSON.stringify(documento, null, 1) + '\n');
  console.log('scritto data/busone-linee.json; ora lancia `npm run bump`');
}

main().catch((errore) => {
  console.error('busone-linee: ' + errore.message);
  process.exit(1);
});
