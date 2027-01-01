#!/usr/bin/env node
/**
 * verifica-geometrie.js
 *
 * Controllo automatico della geometria delle corse in data/:
 *   - elenca le corse la cui forma è scartata (indice -1, forma vuota o
 *     mancante);
 *   - elenca le corse con una fermata lontana dalla propria linea oltre la
 *     soglia (default 300 m, la stessa usata da ricostruisci-tracciati.js).
 *
 * Non modifica i dati: serve a vedere i problemi prima di pubblicare il
 * dataset. La pipeline lo esegue dopo la pulizia e prima del manifesto/test.
 *
 * Uscita: 0 di default (è un report), 1 con --strict se trova segnalazioni,
 * 2 se i dati non sono leggibili.
 *
 * Uso:
 *   node scripts/verifica-geometrie.js [--json] [--strict] [--max 50]
 *                                        [--soglia 300] [--cartella data]
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const RADICE = path.resolve(__dirname, '..');
const SOGLIA_LONTANA_M = 300;

function leggiJSON(percorso) {
  return JSON.parse(fs.readFileSync(percorso, 'utf8'));
}

/** Decodifica una polilinea Google Encoded Polyline in punti [lon, lat]. */
function decodifica(testo) {
  const punti = [];
  if (typeof testo !== 'string' || !testo.length) return punti;
  let indice = 0;
  let lat = 0;
  let lon = 0;
  const numero = () => {
    let risultato = 0;
    let shift = 0;
    let byte;
    do {
      byte = testo.charCodeAt(indice++) - 63;
      risultato |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    return (risultato & 1) ? ~(risultato >> 1) : (risultato >> 1);
  };
  while (indice < testo.length) {
    lat += numero();
    lon += numero();
    punti.push([lon / 1e5, lat / 1e5]);
  }
  return punti;
}

/** Codifica punti [lon, lat] nella stessa polilinea compressa dei dati. */
function codifica(punti) {
  let uscita = '';
  let latPrec = 0;
  let lonPrec = 0;
  const coppia = (valore) => {
    let v = valore < 0 ? ~(valore << 1) : valore << 1;
    let testo = '';
    while (v >= 0x20) {
      testo += String.fromCharCode((0x20 | (v & 0x1f)) + 63);
      v >>= 5;
    }
    return testo + String.fromCharCode(v + 63);
  };
  (punti || []).forEach((punto) => {
    const lat = Math.round(punto[1] * 1e5);
    const lon = Math.round(punto[0] * 1e5);
    uscita += coppia(lat - latPrec) + coppia(lon - lonPrec);
    latPrec = lat;
    lonPrec = lon;
  });
  return uscita;
}

function distanza(a, b) {
  const lat = ((a[1] + b[1]) / 2) * (Math.PI / 180);
  return Math.hypot((a[0] - b[0]) * 111320 * Math.cos(lat), (a[1] - b[1]) * 111320);
}

/** Distanza in metri dal punto p al segmento a-b (coordinate [lon, lat]). */
function distanzaPuntoSegmento(p, a, b) {
  const mLon = 111320 * Math.cos((p[1] * Math.PI) / 180);
  const ax = (a[0] - p[0]) * mLon;
  const ay = (a[1] - p[1]) * 111320;
  const bx = (b[0] - p[0]) * mLon;
  const by = (b[1] - p[1]) * 111320;
  const dx = bx - ax;
  const dy = by - ay;
  const lunghezza2 = dx * dx + dy * dy;
  if (lunghezza2 === 0) return Math.hypot(ax, ay);
  const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / lunghezza2));
  return Math.hypot(ax + t * dx, ay + t * dy);
}

/** Distanza minima in metri dal punto p alla polilinea [lon, lat]. */
function distanzaPuntoPolilinea(p, punti) {
  if (!punti || !punti.length) return Infinity;
  if (punti.length === 1) return distanza(p, punti[0]);
  let minima = Infinity;
  for (let i = 1; i < punti.length; i += 1) {
    const d = distanzaPuntoSegmento(p, punti[i - 1], punti[i]);
    if (d < minima) minima = d;
  }
  return minima;
}

function elencoFermateCorsa(orari, corsa) {
  const ids = [];
  let indice = corsa && corsa[2];
  if (!Number.isInteger(indice) || !orari.fermate || orari.fermate[indice] === undefined) return ids;
  ids.push(orari.fermate[indice]);
  for (let k = 4; corsa && k < corsa.length; k += 2) {
    indice += corsa[k];
    if (!Number.isInteger(indice) || orari.fermate[indice] === undefined) break;
    ids.push(orari.fermate[indice]);
  }
  return ids;
}

/**
 * Elenca le corse con problemi di geometria.
 * Restituisce due elenchi e i conteggi; non corregge nulla.
 */
function analizzaGeometrie(orari, tracciati, fermate, opzioni) {
  const scelte = opzioni || {};
  const soglia = Number.isFinite(Number(scelte.soglia)) ? Math.max(0, Number(scelte.soglia)) : SOGLIA_LONTANA_M;
  const elencoFermate = Array.isArray(fermate) ? fermate : ((fermate && fermate.fermate) || []);
  const coordinate = new Map(elencoFermate
    .filter((f) => f && Number.isFinite(f.lat) && Number.isFinite(f.lon))
    .map((f) => [String(f.id), [f.lon, f.lat]]));
  const nomiFermate = new Map(elencoFermate.map((f) => [String(f.id), f.nome || '']));
  const corse = (orari && Array.isArray(orari.corse)) ? orari.corse : [];
  const linee = (orari && Array.isArray(orari.linee)) ? orari.linee : [];
  const forme = (tracciati && Array.isArray(tracciati.forme)) ? tracciati.forme : [];
  const formaPerCorsa = (tracciati && Array.isArray(tracciati.corse)) ? tracciati.corse : [];
  const puntiCache = new Map();
  const distanzeCache = new Map();
  const formaScartata = [];
  const fermataLontana = [];

  const puntiDiForma = (indice) => {
    if (puntiCache.has(indice)) return puntiCache.get(indice);
    const punti = decodifica(forme[indice]);
    puntiCache.set(indice, punti);
    return punti;
  };

  const distanzeDiForma = (indice, punti) => {
    if (distanzeCache.has(indice)) return distanzeCache.get(indice);
    const mappa = new Map();
    const tabella = Array.isArray(tracciati && tracciati.posizioni) ? tracciati.posizioni[indice] : null;
    if (Array.isArray(tabella)) {
      for (let q = 0; q < tabella.length; q += 2) {
        const id = orari.fermate && orari.fermate[tabella[q]];
        if (id === undefined) continue;
        const coordinata = coordinate.get(String(id));
        mappa.set(String(id), coordinata ? distanzaPuntoPolilinea(coordinata, punti) : Infinity);
      }
    }
    distanzeCache.set(indice, mappa);
    return mappa;
  };

  const partenzaCorsa = (secondi) => {
    if (!Number.isFinite(Number(secondi))) return '';
    const n = ((Math.round(Number(secondi)) % 86400) + 86400) % 86400;
    return String(Math.floor(n / 3600)).padStart(2, '0') + ':' +
      String(Math.floor((n % 3600) / 60)).padStart(2, '0');
  };

  corse.forEach((corsa, indiceCorsa) => {
    if (!Array.isArray(corsa) || corsa.length < 4) return;
    const linea = linee[corsa[0]];
    const nomeLinea = linea ? String(linea[0]) : '?';
    const tipoLinea = linea ? linea[1] : null;
    const ids = elencoFermateCorsa(orari, corsa);
    const itinerario = ids.map((id) => {
      const nome = nomiFermate.get(String(id));
      return nome ? String(id) + ' ' + nome : String(id);
    }).join(' → ');
    const partenza = partenzaCorsa(corsa[3]);
    const forma = Number.isInteger(formaPerCorsa[indiceCorsa]) ? formaPerCorsa[indiceCorsa] : -1;
    if (forma < 0 || forma >= forme.length || !forme[forma]) {
      let motivo = 'forma assente';
      if (forma < 0) motivo = 'forma scartata (indice ' + forma + ')';
      else if (forma >= forme.length) motivo = 'forma ' + forma + ' fuori elenco';
      else motivo = 'forma ' + forma + ' vuota (scartata)';
      formaScartata.push({
        tipo: 'forma-scartata',
        corsa: indiceCorsa,
        linea: nomeLinea,
        tipoLinea: tipoLinea,
        forma: forma,
        partenza: partenza,
        fermate: ids,
        itinerario: itinerario,
        motivo: motivo
      });
      return;
    }
    const punti = puntiDiForma(forma);
    if (punti.length < 2) {
      formaScartata.push({
        tipo: 'forma-scartata',
        corsa: indiceCorsa,
        linea: nomeLinea,
        tipoLinea: tipoLinea,
        forma: forma,
        partenza: partenza,
        fermate: ids,
        itinerario: itinerario,
        motivo: 'forma ' + forma + ' con meno di due punti'
      });
      return;
    }
    const distanze = distanzeDiForma(forma, punti);
    let peggiore = null;
    ids.forEach((id) => {
      const chiave = String(id);
      if (!distanze.has(chiave)) {
        const coordinata = coordinate.get(chiave);
        distanze.set(chiave, coordinata ? distanzaPuntoPolilinea(coordinata, punti) : Infinity);
      }
      const metri = distanze.get(chiave);
      if (Number.isFinite(metri) && (!peggiore || metri > peggiore.metri)) {
        peggiore = { id: id, metri: metri };
      }
    });
    if (peggiore && peggiore.metri > soglia) {
      fermataLontana.push({
        tipo: 'fermata-lontana',
        corsa: indiceCorsa,
        linea: nomeLinea,
        tipoLinea: tipoLinea,
        forma: forma,
        partenza: partenza,
        fermata: peggiore.id,
        fermataNome: nomiFermate.get(String(peggiore.id)) || '',
        distanzaM: Math.round(peggiore.metri),
        fermate: ids,
        itinerario: itinerario,
        motivo: 'fermata a ' + Math.round(peggiore.metri) + ' m dalla linea (soglia ' + soglia + ' m)'
      });
    }
  });

  return {
    soglia: soglia,
    corse: corse.length,
    forme: forme.length,
    formaScartata: formaScartata,
    fermataLontana: fermataLontana,
    totale: formaScartata.length + fermataLontana.length
  };
}

function aiuto() {
  console.log('Uso: node scripts/verifica-geometrie.js [--json] [--strict] [--max N] [--soglia M] [--cartella PERCORSO]');
  console.log('  --json      stampa il risultato in JSON');
  console.log('  --strict    esce con codice 1 se trova almeno una corsa da controllare');
  console.log('  --max N     quanti esempi stampare per sezione (default 50; 0 = tutti)');
  console.log('  --soglia M  distanza massima in metri fermata-linea (default 300)');
  console.log('  --cartella  cartella dei dati (default: data)');
}

function rigaCorsa(voce, nomiFermate) {
  const ids = Array.isArray(voce.fermate) ? voce.fermate : [];
  const capolinea = ids.length
    ? (ids.length > 1 ? 'da ' + (nomiFermate.get(String(ids[0])) || ids[0]) +
      ' a ' + (nomiFermate.get(String(ids[ids.length - 1])) || ids[ids.length - 1]) :
      (nomiFermate.get(String(ids[0])) || ids[0])) + ' (' + ids.length + ' fermate)'
    : '';
  return 'corsa #' + voce.corsa + ' · linea ' + voce.linea +
    (voce.forma != null ? ' · forma ' + voce.forma : '') +
    (voce.partenza ? ' · ' + voce.partenza : '') + ' · ' + voce.motivo +
    (capolinea ? ' · ' + capolinea : '');
}

function nomiDiFermate(fermate) {
  const elenco = Array.isArray(fermate) ? fermate : ((fermate && fermate.fermate) || []);
  return new Map(elenco.map((f) => [String(f.id), f.nome || '']));
}

function stampaReport(esito, cartella, max, nomiFermate) {
  console.log('Controllo geometrie delle corse — ' + (path.relative(RADICE, cartella) || '.'));
  console.log('  corse ' + esito.corse + ' · forme ' + esito.forme +
    ' · soglia fermata lontana ' + esito.soglia + ' m');
  console.log('');

  console.log('1) Corse con forma scartata: ' + esito.formaScartata.length);
  esito.formaScartata.slice(0, max).forEach((voce) => console.log('    ' + rigaCorsa(voce, nomiFermate)));
  if (!esito.formaScartata.length) console.log('    nessuna');
  else if (esito.formaScartata.length > max) {
    console.log('    … e altre ' + (esito.formaScartata.length - max) + ' corse (usa --max 0 per elencarle tutte)');
  }
  console.log('');

  console.log('2) Corse con fermate lontane dalla linea (>' + esito.soglia + ' m): ' +
    esito.fermataLontana.length);
  esito.fermataLontana.slice(0, max).forEach((voce) => {
    console.log('    ' + rigaCorsa(voce, nomiFermate) +
      ' · fermata ' + voce.fermata + (voce.fermataNome ? ' ' + voce.fermataNome : '') +
      ' a ' + voce.distanzaM + ' m');
  });
  if (!esito.fermataLontana.length) console.log('    nessuna');
  else if (esito.fermataLontana.length > max) {
    console.log('    … e altre ' + (esito.fermataLontana.length - max) + ' corse (usa --max 0 per elencarle tutte)');
  }
  console.log('');
  console.log('Totale corse segnalate: ' + esito.totale +
    (esito.totale ? ' (nessuna correzione automatica: controllare le corse elencate)' : ''));
}

function main() {
  const argomenti = process.argv.slice(2);
  let json = false;
  let strict = false;
  let max = 50;
  let soglia = SOGLIA_LONTANA_M;
  let cartella = path.join(RADICE, 'data');
  for (let i = 0; i < argomenti.length; i += 1) {
    const arg = argomenti[i];
    if (arg === '--json') json = true;
    else if (arg === '--strict') strict = true;
    else if (arg === '--aiuto' || arg === '-h' || arg === '--help') { aiuto(); return; }
    else if (arg === '--max') {
      const valore = parseInt(argomenti[++i], 10);
      max = Number.isFinite(valore) && valore >= 0 ? valore : 50;
      if (max === 0) max = Infinity;
    } else if (arg === '--soglia') {
      const valore = Number(argomenti[++i]);
      soglia = Number.isFinite(valore) && valore >= 0 ? valore : SOGLIA_LONTANA_M;
    } else if (arg === '--cartella') {
      const valore = argomenti[++i];
      if (!valore) { console.error('Manca il percorso dopo --cartella'); process.exitCode = 2; return; }
      cartella = path.resolve(valore);
    } else {
      console.error('Argomento non riconosciuto: ' + arg + ' (usa --aiuto)');
      process.exitCode = 2;
      return;
    }
  }

  let dati;
  try {
    dati = {
      fermate: leggiJSON(path.join(cartella, 'fermate.json')),
      orari: leggiJSON(path.join(cartella, 'orari.json')),
      tracciati: leggiJSON(path.join(cartella, 'tracciati.json'))
    };
  } catch (errore) {
    console.error('Impossibile leggere i dati in ' + cartella + ': ' + errore.message);
    process.exitCode = 2;
    return;
  }

  const esito = analizzaGeometrie(dati.orari, dati.tracciati, dati.fermate, { soglia: soglia });
  if (json) {
    console.log(JSON.stringify({
      cartella: path.relative(RADICE, cartella) || '.',
      generato: new Date().toISOString().slice(0, 10),
      ...esito
    }, null, 2));
  } else {
    stampaReport(esito, cartella, max, nomiDiFermate(dati.fermate));
  }
  if (strict && esito.totale > 0) {
    console.error('\nVerifica strict: ' + esito.totale + ' corse con problemi di geometria.');
    process.exitCode = 1;
  }
}

if (require.main === module) main();

module.exports = {
  SOGLIA_LONTANA_M,
  decodifica,
  codifica,
  distanza,
  distanzaPuntoSegmento,
  distanzaPuntoPolilinea,
  elencoFermateCorsa,
  analizzaGeometrie
};
