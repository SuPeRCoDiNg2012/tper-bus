#!/usr/bin/env node
'use strict';

/**
 * aggiorna-indirizzi.js
 *
 * Costruisce `data/indirizzi.json` per la ricerca offline. La fonte è
 * l'elenco ufficiale dei numeri civici del Comune di Bologna (CC BY 4.0),
 * aggiornato ogni giorno dal portale open data. Non inventa civici e non
 * cancella il file esistente se il download o la conversione falliscono.
 *
 * USO
 *   node scripts/aggiorna-indirizzi.js
 *   node scripts/aggiorna-indirizzi.js --file civici.json
 *   node scripts/aggiorna-indirizzi.js --url https://... --out data/indirizzi.json
 *
 * Il file scaricato con `--file` è l'export JSON già filtrato:
 *   denominazi, civico, subciv, cap, geo_point_2d, quartiere
 * Lo script accetta anche l'export completo: legge solo i campi che servono.
 *
 * LIMITE
 * L'indice copre il Comune di Bologna. Fuori dal comune la ricerca continua a
 * usare Nominatim e, se la rete manca, le fermate già presenti nell'app.
 */

const fs = require('fs');
const path = require('path');
const { dataOggi } = require('./freschezza');

const RADICE = path.join(__dirname, '..');
const URL_PREDEFINITO = 'https://opendata.comune.bologna.it/api/explore/v2.1/catalog/datasets/rifter_civici_pt/exports/json';
const SELEZIONE = 'denominazi,civico,subciv,cap,geo_point_2d,quartiere,zona_nome';
const UA = 'MuoviBologna/1.0 (indice indirizzi offline)';
const ORIGINE_LAT = 44.4;
const ORIGINE_LON = 11.2;
const METRI_LAT = 111320;
const METRI_LON = 79350;
const MIN_RECORD = 1000;
const SOGLIA_RIDUZIONE = 0.9;

function scarica(url) {
  const indirizzo = url + (url.indexOf('?') < 0 ? '?' : '&') +
    'select=' + encodeURIComponent(SELEZIONE) + '&limit=-1';
  return fetch(indirizzo, {
    headers: { 'User-Agent': UA, Accept: 'application/json' },
    signal: AbortSignal.timeout(120000)
  }).then((risposta) => {
    if (!risposta.ok) throw new Error('HTTP ' + risposta.status + ' su ' + indirizzo);
    return risposta.json();
  });
}

function numero(valore) {
  const n = Number(valore);
  return Number.isFinite(n) ? n : null;
}

function testo(valore) {
  return String(valore == null ? '' : valore).replace(/\s+/g, ' ').trim();
}

function coord(valore) {
  if (!valore || typeof valore !== 'object') return null;
  const lat = numero(valore.lat);
  const lon = numero(valore.lon != null ? valore.lon : valore.lng);
  if (lat == null || lon == null || lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;
  return { lat: lat, lon: lon };
}

function intero(valore) {
  return Math.round(Number(valore) || 0);
}

function confrontaCivico(a, b) {
  const na = Number(a[0]);
  const nb = Number(b[0]);
  if (Number.isFinite(na) && Number.isFinite(nb) && na !== nb) return na - nb;
  return String(a[1] == null ? '' : a[1]).localeCompare(String(b[1] == null ? '' : b[1]), 'it');
}

/**
 * Converte i record Opendatasoft nel formato compatto. Le coordinate sono
 * interi in metri: un civico non ha bisogno di sei decimali, e il file resta
 * scaricabile anche in mobilità.
 */
function costruisci(record, opzioni) {
  if (!Array.isArray(record)) throw new Error('la fonte non è un elenco JSON');
  const scelte = opzioni || {};
  const gruppi = new Map();
  let validi = 0;
  record.forEach((voce) => {
    if (!voce || typeof voce !== 'object') return;
    const via = testo(voce.denominazi).toUpperCase();
    const civico = numero(voce.civico);
    const punto = coord(voce.geo_point_2d);
    if (!via || civico == null || !punto) return;
    const cap = testo(voce.cap);
    const quartiere = testo(voce.quartiere) || testo(voce.zona_nome);
    const sub = testo(voce.subciv);
    const chiave = via + '|' + cap + '|' + quartiere;
    let gruppo = gruppi.get(chiave);
    if (!gruppo) {
      gruppo = { via: via, cap: cap, quartiere: quartiere, civici: new Map() };
      gruppi.set(chiave, gruppo);
    }
    const chiaveCivico = String(civico) + '|' + sub;
    if (!gruppo.civici.has(chiaveCivico)) {
      const x = intero((punto.lon - ORIGINE_LON) * METRI_LON);
      const y = intero((punto.lat - ORIGINE_LAT) * METRI_LAT);
      gruppo.civici.set(chiaveCivico, sub ? [civico, sub, x, y] : [civico, x, y]);
      validi += 1;
    }
  });
  if (validi < (scelte.minimo == null ? MIN_RECORD : scelte.minimo)) {
    throw new Error('solo ' + validi + ' civici validi: la fonte sembra incompleta');
  }
  const vie = Array.from(gruppi.values())
    .sort((a, b) => a.via.localeCompare(b.via, 'it') ||
      a.cap.localeCompare(b.cap, 'it') ||
      a.quartiere.localeCompare(b.quartiere, 'it'))
    .map((gruppo) => [
      gruppo.via,
      gruppo.cap,
      gruppo.quartiere,
      Array.from(gruppo.civici.values()).sort(confrontaCivico)
    ]);
  return {
    schema: 1,
    fonte: 'Comune di Bologna — Numeri civici',
    fonteUrl: 'https://opendata.comune.bologna.it/explore/dataset/rifter_civici_pt/',
    licenza: 'CC BY 4.0',
    aggiornato: scelte.aggiornato || dataOggi(),
    origine: [ORIGINE_LAT, ORIGINE_LON],
    scala: [METRI_LAT, METRI_LON],
    vie: vie
  };
}

function conteggio(dati) {
  return (dati.vie || []).reduce((totale, via) =>
    totale + (Array.isArray(via[3]) ? via[3].length : 0), 0);
}

function scrivi(percorso, dati) {
  fs.mkdirSync(path.dirname(percorso), { recursive: true });
  const temporaneo = percorso + '.tmp';
  fs.writeFileSync(temporaneo, JSON.stringify(dati) + '\n');
  fs.renameSync(temporaneo, percorso);
}

function leggiEsistente(percorso) {
  try {
    const dati = JSON.parse(fs.readFileSync(percorso, 'utf8'));
    return dati && Array.isArray(dati.vie) ? dati : null;
  } catch (errore) {
    return null;
  }
}

function argomento(nome, predefinito) {
  const indice = process.argv.indexOf(nome);
  return indice >= 0 && process.argv[indice + 1] ? process.argv[indice + 1] : predefinito;
}

async function main() {
  const uscita = path.resolve(argomento('--out', path.join(RADICE, 'data', 'indirizzi.json')));
  const file = argomento('--file', '');
  const url = argomento('--url', URL_PREDEFINITO);
  console.log('== Indice indirizzi offline');
  console.log('  fonte: ' + (file ? file : url));
  const record = file
    ? JSON.parse(fs.readFileSync(path.resolve(file), 'utf8'))
    : await scarica(url);
  console.log('  record letti: ' + (Array.isArray(record) ? record.length : 0));
  const dati = costruisci(record);
  const civici = conteggio(dati);
  const precedente = leggiEsistente(uscita);
  if (precedente) {
    const vecchi = conteggio(precedente);
    if (vecchi > 0 && civici < Math.floor(vecchi * SOGLIA_RIDUZIONE)) {
      throw new Error('calo sospetto: ' + vecchi + ' → ' + civici + ' civici');
    }
  }
  scrivi(uscita, dati);
  console.log('  scritto ' + path.relative(RADICE, uscita) + ': ' +
    Math.round(fs.statSync(uscita).size / 1024) + ' KB, ' + dati.vie.length +
    ' vie, ' + civici + ' civici');
}

const API = {
  URL_PREDEFINITO,
  SELEZIONE,
  ORIGINE_LAT,
  ORIGINE_LON,
  METRI_LAT,
  METRI_LON,
  costruisci,
  conteggio,
  scrivi
};

module.exports = API;

if (require.main === module) {
  main().catch((errore) => {
    console.error('indice indirizzi: ' + (errore && errore.message ? errore.message : errore));
    process.exitCode = 1;
  });
}
