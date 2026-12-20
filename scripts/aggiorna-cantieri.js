#!/usr/bin/env node
/**
 * aggiorna-cantieri.js
 *
 * Costruisce `data/cantieri.json` dal dataset open data del Comune di Bologna
 * `lavori-pubblici`: cantieri stradali con coordinate, date e restrizioni al
 * traffico. La licenza è CC BY 4.0.
 *
 * Regole:
 *   - si tengono solo i record con coordinate e id;
 *   - le date ISO UTC diventano giorni locali Europe/Rome;
 *   - un errore di rete non cancella l'ultimo file valido: senza `--strict`
 *     lo script esce 0 e lascia il file com'è.
 *
 * USO
 *   node scripts/aggiorna-cantieri.js
 *   node scripts/aggiorna-cantieri.js --data data --oggi 2026-12-20
 *   node scripts/aggiorna-cantieri.js --strict
 *
 * VARIABILI
 *   URL_CANTIERI    endpoint ODS (default: records v2.1, limit 100)
 */
'use strict';

const fs = require('fs');
const path = require('path');
const Cantieri = require('../cantieri');

const RADICE = path.join(__dirname, '..');
const URL_CANTIERI = process.env.URL_CANTIERI ||
  'https://opendata.comune.bologna.it/api/explore/v2.1/catalog/datasets/lavori-pubblici/records?limit=100';
const UA = 'MuoviBologna/1.0 (cantieri stradali)';

function oggiLocale(adesso) {
  const data = adesso == null ? new Date() : new Date(adesso);
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit'
    }).format(data);
  } catch (errore) {
    return Cantieri.dataSolo(data.toISOString());
  }
}

function dataRoma(iso) {
  if (!iso) return '';
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return Cantieri.dataSolo(iso);
  return oggiLocale(data);
}

function normalizzaRecord(record) {
  if (!record || typeof record !== 'object') return null;
  const pinpoint = record.pinpoint || {};
  const lat = Number(record.lat != null ? record.lat : pinpoint.lat);
  const lon = Number(record.lon != null ? record.lon : pinpoint.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const id = Cantieri.testo(record.id);
  if (!id) return null;
  return {
    id: id,
    lat: lat,
    lon: lon,
    indirizzo: Cantieri.testo(record.indirizzo != null ? record.indirizzo : record.address),
    quartiere: Cantieri.testo(record.quartiere != null ? record.quartiere : record.neighborhood1),
    stato: Cantieri.testo(record.stato != null ? record.stato : record.status),
    misura: Cantieri.testo(record.misura != null ? record.misura : record.trafficchangesmeasure),
    descrizione: Cantieri.testo(record.descrizione != null ? record.descrizione : record.description),
    note: Cantieri.testo(record.note != null ? record.note : record.visualizationnotes),
    inizio: dataRoma(record.inizio != null ? record.inizio : record.effectivestartdate),
    fine: dataRoma(record.fine != null ? record.fine : record.effectiveenddate),
    anno: Cantieri.testo(record.anno != null ? record.anno : record.year)
  };
}

function costruisci(records, opzioni) {
  const scelte = opzioni || {};
  const visti = new Set();
  const cantieri = [];
  (Array.isArray(records) ? records : []).forEach((record) => {
    const voce = normalizzaRecord(record);
    if (!voce || visti.has(voce.id)) return;
    visti.add(voce.id);
    cantieri.push(voce);
  });
  cantieri.sort((a, b) => Number(a.id) - Number(b.id) || a.id.localeCompare(b.id));
  return {
    schema: Cantieri.SCHEMA,
    fonte: 'Comune di Bologna — Lavori pubblici',
    fonteUrl: Cantieri.FONTE_URL,
    licenza: 'CC BY 4.0',
    aggiornato: scelte.oggi || oggiLocale(),
    cantieri: cantieri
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
  if (!dati || !Array.isArray(dati.results)) throw new Error('risposta ODS senza results');
  return dati.results;
}

function scrivi(file, dati) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(dati, null, 2) + '\n');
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
  const fileCantieri = path.join(cartella, 'cantieri.json');
  try {
    const records = await scarica(process.env.URL_CANTIERI || URL_CANTIERI);
    const dati = costruisci(records, { oggi: oggi });
    if (!dati.cantieri.length) throw new Error('nessun cantiere con coordinate');
    scrivi(fileCantieri, dati);
    console.log('Scritto ' + fileCantieri + ': ' + dati.cantieri.length + ' cantieri' +
      ' (' + dati.cantieri.filter((voce) => voce.misura).length + ' con restrizioni)');
  } catch (errore) {
    const messaggio = 'cantieri non aggiornati: ' + (errore && errore.message ? errore.message : errore);
    if (strict) throw new Error(messaggio);
    const precedente = fs.existsSync(fileCantieri);
    console.warn(messaggio + (precedente ? ' · resta il file precedente' : ' · nessun file precedente'));
  }
}

module.exports = {
  URL_CANTIERI,
  oggiLocale,
  dataRoma,
  normalizzaRecord,
  costruisci,
  scarica,
  scrivi
};

if (require.main === module) {
  main().catch((errore) => {
    console.error('aggiorna cantieri: ' + (errore && errore.message ? errore.message : errore));
    process.exitCode = 1;
  });
}
