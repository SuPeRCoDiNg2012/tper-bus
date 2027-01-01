#!/usr/bin/env node
/**
 * aggiorna-zone.js
 *
 * Costruisce `data/zone-30.json` dal dataset open data del Comune di Bologna
 * `zone-30kmh-bologna`: limiti di velocità, ZTLS, aree pedonali e Area
 * T-Days. La licenza è CC BY 4.0.
 *
 * Regole:
 *   - si scartano le zone con TIPO == "EX" (non più vigenti);
 *   - le coordinate diventano 2D, arrotondate a 5 decimali, e i poligoni
 *     vengono semplificati con una tolleranza di circa 2 metri;
 *   - un errore di rete non cancella l'ultimo file valido: senza `--strict`
 *     lo script esce 0 e lascia il file com'è.
 *
 * USO
 *   node scripts/aggiorna-zone.js
 *   node scripts/aggiorna-zone.js --data data --oggi 2026-12-31
 *   node scripts/aggiorna-zone.js --strict
 *
 * VARIABILI
 *   URL_ZONE   endpoint ODS (default: export JSON con i campi che servono)
 */
'use strict';

const fs = require('fs');
const path = require('path');
const Zone30 = require('../zone30');
const { dataOggi } = require('./freschezza');

const RADICE = path.join(__dirname, '..');
const BASE_ODS = 'https://opendata.comune.bologna.it/api/explore/v2.1/catalog/datasets/zone-30kmh-bologna/exports/json';
const CAMPI = ['nome', 'tipo', 'limite', 'geo_shape'];
const URL_ZONE = process.env.URL_ZONE || BASE_ODS + '?select=' + encodeURIComponent(CAMPI.join(','));
const UA = 'MuoviBologna/1.0 (zone velocità Bologna)';
const TOLLERANZA = 0.000025; // ~2 metri in latitudine

function arrotonda(valore) {
  return Math.round(Number(valore) * 100000) / 100000;
}

// Distanza di un punto dalla retta a-b (approssimazione locale sufficiente).
function distanzaRetta(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const lunghezza2 = dx * dx + dy * dy;
  if (lunghezza2 === 0) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lunghezza2;
  const x = a[0] + Math.max(0, Math.min(1, t)) * dx;
  const y = a[1] + Math.max(0, Math.min(1, t)) * dy;
  return Math.hypot(p[0] - x, p[1] - y);
}

/** Douglas-Peucker su un anello chiuso; conserva almeno 4 punti. */
function semplificaAnello(punti, tolleranza) {
  if (!Array.isArray(punti) || punti.length <= 4) return punti;
  const chiuso = punti[punti.length - 1][0] === punti[0][0] && punti[punti.length - 1][1] === punti[0][1];
  const anello = chiuso ? punti.slice(0, -1) : punti.slice();
  if (anello.length <= 3) return punti;
  const tenuti = new Array(anello.length).fill(false);
  tenuti[0] = true;
  tenuti[anello.length - 1] = true;
  const pila = [[0, anello.length - 1]];
  while (pila.length) {
    const [inizio, fine] = pila.pop();
    let massima = 0;
    let indice = -1;
    for (let i = inizio + 1; i < fine; i += 1) {
      const d = distanzaRetta(anello[i], anello[inizio], anello[fine]);
      if (d > massima) { massima = d; indice = i; }
    }
    if (indice > -1 && massima > tolleranza) {
      tenuti[indice] = true;
      pila.push([inizio, indice], [indice, fine]);
    }
  }
  const ridotto = anello.filter((_, i) => tenuti[i]);
  if (ridotto.length < 3) return punti;
  ridotto.push(ridotto[0].slice());
  return ridotto;
}

function ridge(valore) {
  if (!Array.isArray(valore)) return [];
  return valore.map((c) => Array.isArray(c) && c.length >= 2
    ? [arrotonda(c[0]), arrotonda(c[1])] : null).filter(Boolean);
}

function semplificaPoligono(anelli) {
  if (!Array.isArray(anelli) || !anelli.length) return [];
  return anelli.map((a, i) => {
    const pulito = ridge(a);
    return i === 0 ? semplificaAnello(pulito, TOLLERANZA) : pulito;
  }).filter((a) => a.length >= 4);
}

function geometriaPulita(geo) {
  const g = geo && geo.type === 'Feature' ? geo.geometry : geo;
  if (!g || !g.coordinates) return null;
  if (g.type === 'Polygon') {
    const coordinate = semplificaPoligono(g.coordinates);
    return coordinate.length ? { type: 'Polygon', coordinates: coordinate } : null;
  }
  if (g.type === 'MultiPolygon') {
    const coordinate = g.coordinates.map(semplificaPoligono).filter((p) => p.length);
    return coordinate.length ? { type: 'MultiPolygon', coordinates: coordinate } : null;
  }
  return null;
}

/** Costruisce il file pubblicato da un elenco di record ODS. */
function costruisci(records, opzioni) {
  const scelte = opzioni || {};
  const zone = [];
  let scartateEx = 0;
  let scartateSenzaForma = 0;
  (Array.isArray(records) ? records : []).forEach((record) => {
    if (!record || typeof record !== 'object') return;
    const tipo = String(record.tipo == null ? '' : record.tipo).trim().toUpperCase();
    if (tipo === 'EX') { scartateEx += 1; return; }
    if (!tipo) { scartateSenzaForma += 1; return; }
    const nome = String(record.nome == null ? '' : record.nome).replace(/\s+/g, ' ').trim() || tipo;
    const geo = geometriaPulita(record.geo_shape || record.geometry || record.area);
    if (!geo) { scartateSenzaForma += 1; return; }
    const limite = Number(record.limite);
    zone.push({
      nome: nome,
      tipo: tipo,
      limite: Number.isFinite(limite) && limite > 0 ? Math.round(limite) : null,
      geometry: geo
    });
  });
  zone.sort((a, b) => a.tipo.localeCompare(b.tipo) || a.nome.localeCompare(b.nome));
  return {
    schema: Zone30.SCHEMA,
    fonte: 'Comune di Bologna — Zone limitazione velocità (30, 20, 10, 5 km/h)',
    fonteUrl: Zone30.FONTE_URL,
    licenza: 'CC BY 4.0',
    aggiornato: scelte.oggi || dataOggi(),
    zone: zone,
    statistiche: {
      zone: zone.length,
      scartateEx: scartateEx,
      scartateSenzaForma: scartateSenzaForma,
      areaT: zone.filter((z) => z.tipo === 'T').length,
      limiti: zone.filter((z) => z.limite).length
    }
  };
}

async function scarica(url) {
  const risposta = await fetch(url, {
    headers: { 'User-Agent': UA, Accept: 'application/json' },
    redirect: 'follow',
    signal: AbortSignal.timeout(60000)
  });
  if (!risposta.ok) throw new Error('HTTP ' + risposta.status);
  const dati = await risposta.json();
  if (!Array.isArray(dati)) throw new Error('risposta ODS senza elenco zone');
  return dati;
}

function scrivi(file, dati) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(dati) + '\n');
}

async function main() {
  const argomenti = process.argv.slice(2);
  const indiceData = argomenti.indexOf('--data');
  const cartella = indiceData >= 0 && argomenti[indiceData + 1]
    ? path.resolve(argomenti[indiceData + 1])
    : path.join(RADICE, 'data');
  const indiceOggi = argomenti.indexOf('--oggi');
  const oggi = indiceOggi >= 0 && argomenti[indiceOggi + 1]
    ? argomenti[indiceOggi + 1]
    : dataOggi();
  const strict = argomenti.includes('--strict');
  const fileZone = path.join(cartella, 'zone-30.json');
  try {
    const records = await scarica(process.env.URL_ZONE || URL_ZONE);
    const dati = costruisci(records, { oggi: oggi });
    if (!dati.zone.length) throw new Error('nessuna zona con geometria valida');
    scrivi(fileZone, dati);
    console.log('Scritto ' + fileZone + ': ' + dati.zone.length + ' zone (' +
      dati.statistiche.scartateEx + ' EX scartate, ' + dati.statistiche.areaT +
      ' Area T, ' + dati.statistiche.limiti + ' con limite) · ' +
      fs.statSync(fileZone).size + ' byte');
  } catch (errore) {
    const messaggio = 'zone non aggiornate: ' + (errore && errore.message ? errore.message : errore);
    if (strict) throw new Error(messaggio);
    const precedente = fs.existsSync(fileZone);
    console.warn(messaggio + (precedente ? ' · resta il file precedente' : ' · nessun file precedente'));
  }
}

module.exports = {
  URL_ZONE,
  TOLLERANZA,
  semplificaAnello,
  geometriaPulita,
  costruisci,
  scarica,
  scrivi
};

if (require.main === module) {
  main().catch((errore) => {
    console.error('aggiorna zone: ' + (errore && errore.message ? errore.message : errore));
    process.exitCode = 1;
  });
}
