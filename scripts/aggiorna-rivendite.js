#!/usr/bin/env node
/**
 * aggiorna-rivendite.js
 *
 * Costruisce `data/rivendite.json` dal dataset open data del Comune di Bologna
 * `rivendite-tper`: rivendite TPER con coordinate, indirizzo, orari di
 * apertura e giorni di chiusura. La licenza è CC BY 4.0.
 *
 * Regole:
 *   - si tengono solo i record con coordinate e codice;
 *   - gli orari «6.30 - 13.00» diventano «06:30 - 13:00»;
 *   - un errore di rete non cancella l'ultimo file valido: senza `--strict`
 *     lo script esce 0 e lascia il file com'è.
 *
 * USO
 *   node scripts/aggiorna-rivendite.js
 *   node scripts/aggiorna-rivendite.js --data data --oggi 2026-12-21
 *   node scripts/aggiorna-rivendite.js --strict
 *
 * VARIABILI
 *   URL_RIVENDITE   endpoint ODS (default: export JSON del dataset)
 */
'use strict';

const fs = require('fs');
const path = require('path');
const Rivendite = require('../rivendite');

const RADICE = path.join(__dirname, '..');
const URL_RIVENDITE = process.env.URL_RIVENDITE ||
  'https://opendata.comune.bologna.it/api/explore/v2.1/catalog/datasets/rivendite-tper/exports/json';
const UA = 'MuoviBologna/1.0 (rivendite TPER)';

function oggiLocale(adesso) {
  const data = adesso == null ? new Date() : new Date(adesso);
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit'
    }).format(data);
  } catch (errore) {
    return data.toISOString().slice(0, 10);
  }
}

function normalizzaRecord(record) {
  const voce = Rivendite.normalizzaRivendita(record);
  if (!voce) return null;
  return {
    id: voce.id,
    nome: voce.nome,
    indirizzo: voce.indirizzo,
    cap: voce.cap,
    comune: voce.comune,
    lat: voce.lat,
    lon: voce.lon,
    chiusura: voce.chiusura,
    mattino: voce.mattino,
    pomeriggio: voce.pomeriggio,
    sosta: voce.sosta
  };
}

function costruisci(records, opzioni) {
  const scelte = opzioni || {};
  const visti = new Set();
  const rivendite = [];
  (Array.isArray(records) ? records : []).forEach((record) => {
    const voce = normalizzaRecord(record);
    if (!voce || visti.has(voce.id)) return;
    visti.add(voce.id);
    rivendite.push(voce);
  });
  rivendite.sort((a, b) => Number(a.id) - Number(b.id) || a.id.localeCompare(b.id));
  return {
    schema: Rivendite.SCHEMA,
    fonte: 'TPER — Rivendite',
    fonteUrl: Rivendite.FONTE_URL,
    licenza: 'CC BY 4.0',
    aggiornato: scelte.oggi || oggiLocale(),
    rivendite: rivendite
  };
}

async function scarica(url) {
  const risposta = await fetch(url, {
    headers: { 'User-Agent': UA, Accept: 'application/json' },
    redirect: 'follow',
    signal: AbortSignal.timeout(30000)
  });
  if (!risposta.ok) throw new Error('HTTP ' + risposta.status);
  const dati = await risposta.json();
  if (!Array.isArray(dati)) throw new Error('risposta ODS senza elenco rivendite');
  return dati;
}

function scrivi(file, dati) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // Elenco compatto: 831 rivendite in circa 130 kB, senza spazi inutili.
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
    : oggiLocale();
  const strict = argomenti.includes('--strict');
  const fileRivendite = path.join(cartella, 'rivendite.json');
  try {
    const records = await scarica(process.env.URL_RIVENDITE || URL_RIVENDITE);
    const dati = costruisci(records, { oggi: oggi });
    if (!dati.rivendite.length) throw new Error('nessuna rivendita con coordinate');
    scrivi(fileRivendite, dati);
    console.log('Scritto ' + fileRivendite + ': ' + dati.rivendite.length + ' rivendite' +
      ' (' + dati.rivendite.filter((voce) => voce.mattino || voce.pomeriggio).length + ' con orari)');
  } catch (errore) {
    const messaggio = 'rivendite non aggiornate: ' + (errore && errore.message ? errore.message : errore);
    if (strict) throw new Error(messaggio);
    const precedente = fs.existsSync(fileRivendite);
    console.warn(messaggio + (precedente ? ' · resta il file precedente' : ' · nessun file precedente'));
  }
}

module.exports = {
  URL_RIVENDITE,
  oggiLocale,
  normalizzaRecord,
  costruisci,
  scarica,
  scrivi
};

if (require.main === module) {
  main().catch((errore) => {
    console.error('aggiorna rivendite: ' + (errore && errore.message ? errore.message : errore));
    process.exitCode = 1;
  });
}
