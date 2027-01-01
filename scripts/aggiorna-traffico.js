#!/usr/bin/env node
/**
 * aggiorna-traffico.js
 *
 * Costruisce `data/traffico.json` dai dataset open data del Comune di Bologna
 * «Rilevazione flusso veicoli tramite spire» e «Accuratezza spire» dell'anno
 * scelto (default: anno precedente, completo). La licenza è CC BY 4.0.
 *
 * Regole:
 *   - si usa `id_uni` come identificatore della spira;
 *   - ogni lettura oraria entra solo se l'accuratezza è >= 80%;
 *   - i giorni sono divisi in Feriale / Sabato / Festivo (domeniche e festivi
 *     nazionali, compreso il lunedì di Pasqua);
 *   - viene salvato anche il profilo orario di ogni giorno dell'anno (MM-GG)
 *     con il tipo di giorno (feriale/sabato/festivo), normalizzato sullo stesso
 *     95° percentile: l'app lo usa solo per il profilo cittadino e solo se il
 *     tipo di giorno coincide;
 *   - per ogni spira e fascia si usa la media delle letture valide; il 95°
 *     percentile di queste medie normalizza tutto su un indice 0-100;
 *   - un errore di rete non cancella l'ultimo file valido: senza `--strict`
 *     lo script esce 0 e lascia il file com'è.
 *
 * Il dataset storico `traffico-viali` è un aggregato dei soli viali senza
 * `id_uni` né `accuratezza`; i dataset annuali delle spire coprono gli stessi
 * viali e permettono i filtri richiesti.
 *
 * USO
 *   node scripts/aggiorna-traffico.js
 *   node scripts/aggiorna-traffico.js --anno 2026 --data data
 *   node scripts/aggiorna-traffico.js --strict
 *
 * VARIABILI
 *   ANNO_SPIRE         anno del dataset (default: anno corrente - 1)
 *   BASE_ODS           base API ODS (default: Comune di Bologna)
 *   URL_FLUSSO         URL completo export CSV del flusso (solo test/sostituzione)
 *   URL_ACCURATEZZA    URL completo export CSV dell'accuratezza (solo test)
 */
'use strict';

const fs = require('fs');
const path = require('path');
const Traffico = require('../traffico');

const RADICE = path.join(__dirname, '..');
const BASE_ODS = process.env.BASE_ODS || 'https://opendata.comune.bologna.it/api/explore/v2.1/catalog/datasets/';
const UA = 'MuoviBologna/1.0 (traffico spire Bologna)';
const SOGLIA_ACCURATEZZA = 80;
const ORE = Array.from({ length: 24 }, (_, h) => String(h).padStart(2, '0'));
const CAMPI_ORA_FLUSSO = ORE.map((h, i) => '`' + h + '_00_' + String(i + 1).padStart(2, '0') + '_00`');
const CAMPI_ORA_ACCURATEZZA = ORE.map((h, i) => '`' + h + '_00_' + String(i + 1).padStart(2, '0') + '`');
const NOMI_MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno',
  'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];

function annoPredefinito(adesso) {
  const data = adesso instanceof Date ? adesso : new Date();
  return data.getFullYear() - 1;
}

function idDataset(anno, tipo) {
  return tipo === 'accuratezza'
    ? 'accuratezza-spire-anno-' + anno
    : 'rilevazione-flusso-veicoli-tramite-spire-anno-' + anno;
}

function urlMese(anno, mese, tipo) {
  const dataset = idDataset(anno, tipo);
  const campoData = tipo === 'accuratezza' ? 'data_2' : 'data';
  const inizio = String(anno) + '-' + String(mese).padStart(2, '0') + '-01';
  const prossimo = mese === 12
    ? String(anno + 1) + '-01-01'
    : String(anno) + '-' + String(mese + 1).padStart(2, '0') + '-01';
  let where = campoData + ">=date'" + inizio + "' and " + campoData + "<date'" + prossimo + "'";
  let select;
  if (tipo === 'accuratezza') {
    select = ['data_2', 'codice_spira_2'].concat(CAMPI_ORA_ACCURATEZZA).join(',');
  } else {
    where += ' and id_uni is not null';
    select = ['data', 'codice_spira', 'id_uni', 'nome_via', 'direzione', 'longitudine', 'latitudine']
      .concat(CAMPI_ORA_FLUSSO).join(',');
  }
  return BASE_ODS + dataset + '/exports/csv?where=' + encodeURIComponent(where) +
    '&select=' + encodeURIComponent(select);
}

/* --- CSV --------------------------------------------------------------- */

/** Parser CSV minimale con separatore `;` e campi tra virgolette. */
function parseCsv(testo) {
  const righe = [];
  const sorgente = String(testo == null ? '' : testo).replace(/^\uFEFF/, '');
  let riga = [];
  let campo = '';
  let virgolette = false;
  for (let i = 0; i < sorgente.length; i += 1) {
    const c = sorgente[i];
    if (virgolette) {
      if (c === '"') {
        if (sorgente[i + 1] === '"') { campo += '"'; i += 1; } else virgolette = false;
      } else campo += c;
    } else if (c === '"') {
      virgolette = true;
    } else if (c === ';') {
      riga.push(campo);
      campo = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && sorgente[i + 1] === '\n') i += 1;
      riga.push(campo);
      if (riga.some((v) => v !== '')) righe.push(riga);
      riga = [];
      campo = '';
    } else {
      campo += c;
    }
  }
  if (campo !== '' || riga.length) {
    riga.push(campo);
    if (riga.some((v) => v !== '')) righe.push(riga);
  }
  if (!righe.length) return { intestazione: [], righe: [] };
  return { intestazione: righe[0].map((v) => v.trim()), righe: righe.slice(1) };
}

function oggettiCsv(testo) {
  const { intestazione, righe } = parseCsv(testo);
  return righe.map((valori) => {
    const oggetto = {};
    intestazione.forEach((nome, i) => { oggetto[nome] = valori[i] == null ? '' : valori[i]; });
    return oggetto;
  });
}

function percentuale(valore) {
  const testo = String(valore == null ? '' : valore).replace('%', '').replace(',', '.').trim();
  if (!testo) return null;
  const n = Number(testo);
  return Number.isFinite(n) ? n : null;
}

function valoreOrario(valore) {
  if (valore === '' || valore == null) return null;
  const n = Number(valore);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function chiaveAccuratezza(data, codice) {
  return String(data || '') + '|' + String(codice || '');
}

function nomeCampoOraFlusso(ora) {
  return String(ora).padStart(2, '0') + '_00_' + String(ora + 1).padStart(2, '0') + '_00';
}

function nomeCampoOraAccuratezza(ora) {
  return String(ora).padStart(2, '0') + '_00_' + String(ora + 1).padStart(2, '0');
}

/* --- Costruzione ------------------------------------------------------- */

function percentile(valori, p) {
  const elenco = (Array.isArray(valori) ? valori : [])
    .map(Number).filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  if (!elenco.length) return 0;
  const posizione = (elenco.length - 1) * Math.max(0, Math.min(1, p == null ? 0.95 : p));
  const basso = Math.floor(posizione);
  const alto = Math.ceil(posizione);
  if (basso === alto) return elenco[basso];
  const peso = posizione - basso;
  return elenco[basso] * (1 - peso) + elenco[alto] * peso;
}

function nuovoAccumulatore() {
  const perProfilo = {};
  Traffico.PROFILI.forEach((nome) => {
    perProfilo[nome] = {
      somme: new Array(24).fill(0),
      conteggi: new Array(24).fill(0)
    };
  });
  return perProfilo;
}

function creaStato() {
  return {
    accuratezze: new Map(),
    sensori: new Map(),
    giorni: new Map(),
    ultimaData: '',
    lettureValide: 0,
    lettureScartate: 0
  };
}

/** Aggiunge (o sostituisce) l'accuratezza oraria dei record di un mese. */
function caricaAccuratezze(stato, accuratezze) {
  (Array.isArray(accuratezze) ? accuratezze : []).forEach((record) => {
    if (!record) return;
    const data = String(record.data_2 || record.data || '').slice(0, 10);
    const codice = record.codice_spira_2 || record.codice_spira;
    if (!data || !codice) return;
    const valori = new Array(24).fill(null);
    for (let ora = 0; ora < 24; ora += 1) {
      const valore = record[nomeCampoOraAccuratezza(ora)];
      valori[ora] = percentuale(valore);
    }
    stato.accuratezze.set(chiaveAccuratezza(data, codice), valori);
  });
}

/** Accumula le letture di flusso di un mese filtrando con l'accuratezza. */
function accumulaFlussi(stato, flussi) {
  (Array.isArray(flussi) ? flussi : []).forEach((record) => {
    if (!record) return;
    const id = String(record.id_uni == null ? '' : record.id_uni).trim();
    if (!id || id === 'null') return;
    const data = String(record.data || '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return;
    if (data > stato.ultimaData) stato.ultimaData = data;
    const giorno = new Date(data + 'T12:00:00');
    if (Number.isNaN(giorno.getTime())) return;
    const profilo = Traffico.profiloGiorno(giorno);
    const acc = stato.accuratezze.get(chiaveAccuratezza(data, record.codice_spira));
    if (!acc) return;
    let sensore = stato.sensori.get(id);
    if (!sensore) {
      sensore = {
        id: id,
        via: '',
        dir: '',
        lat: null,
        lon: null,
        data: '',
        profili: nuovoAccumulatore()
      };
      stato.sensori.set(id, sensore);
    }
    const lat = Number(record.latitudine);
    const lon = Number(record.longitudine);
    if (data >= sensore.data) {
      const via = String(record.nome_via == null ? '' : record.nome_via).replace(/\s+/g, ' ').trim();
      const dir = String(record.direzione == null ? '' : record.direzione).trim();
      if (via) sensore.via = via;
      if (dir) sensore.dir = dir;
      if (Number.isFinite(lat) && Number.isFinite(lon) && lat !== 0 && lon !== 0) {
        sensore.lat = lat;
        sensore.lon = lon;
      }
      if (data > sensore.data) sensore.data = data;
    }
    const somme = sensore.profili[profilo];
    const chiaveGiorno = data.slice(5, 10);
    let giornoAnnoAcc = null;
    for (let ora = 0; ora < 24; ora += 1) {
      const accuratezza = acc[ora];
      const valore = valoreOrario(record[nomeCampoOraFlusso(ora)]);
      if (valore == null || accuratezza == null || accuratezza < SOGLIA_ACCURATEZZA) {
        if (valore != null) stato.lettureScartate += 1;
        continue;
      }
      somme.somme[ora] += valore;
      somme.conteggi[ora] += 1;
      if (!giornoAnnoAcc) {
        giornoAnnoAcc = stato.giorni.get(chiaveGiorno);
        if (!giornoAnnoAcc) {
          giornoAnnoAcc = {
            tipo: profilo,
            somme: new Array(24).fill(0),
            conteggi: new Array(24).fill(0)
          };
          stato.giorni.set(chiaveGiorno, giornoAnnoAcc);
        }
      }
      giornoAnnoAcc.somme[ora] += valore;
      giornoAnnoAcc.conteggi[ora] += 1;
      stato.lettureValide += 1;
    }
  });
}

/** Trasforma gli accumulatori nel dataset pubblicato. */
function finalizza(stato, opzioni) {
  const scelte = opzioni || {};
  const sensori = stato.sensori;
  const medie = [];
  sensori.forEach((sensore) => {
    sensore.medie = {};
    Traffico.PROFILI.forEach((profilo) => {
      const somme = sensore.profili[profilo];
      const riga = new Array(24).fill(null);
      for (let ora = 0; ora < 24; ora += 1) {
        if (!somme.conteggi[ora]) continue;
        const media = somme.somme[ora] / somme.conteggi[ora];
        riga[ora] = media;
        if (media > 0) medie.push(media);
      }
      sensore.medie[profilo] = riga;
    });
  });
  const p95 = percentile(medie, 0.95) || 1;
  const giorni = {};
  Array.from(stato.giorni.keys()).sort().forEach((chiave) => {
    const giorno = stato.giorni.get(chiave);
    const riga = giorno.somme.map((somma, ora) => {
      if (!giorno.conteggi[ora]) return null;
      return Math.max(0, Math.min(100, Math.round(somma / giorno.conteggi[ora] / p95 * 100)));
    });
    if (riga.some((valore) => valore != null)) {
      giorni[chiave] = { tipo: giorno.tipo, ore: riga };
    }
  });
  const profiliCitta = {};
  Traffico.PROFILI.forEach((profilo) => {
    profiliCitta[profilo] = new Array(24).fill(null);
  });
  const elencoSensori = [];
  sensori.forEach((sensore) => {
    if (sensore.lat == null || sensore.lon == null) return;
    // Una spira senza nessuna lettura positiva non porta informazione: non
    // deve abbassare la media cittadina né risultare «scorrevole» a vuoto.
    const attivo = Traffico.PROFILI.some((profilo) =>
      sensore.medie[profilo].some((media) => media != null && media > 0));
    if (!attivo) return;
    const profili = {};
    let pubblicabile = false;
    Traffico.PROFILI.forEach((profilo) => {
      const riga = sensore.medie[profilo];
      profili[profilo] = riga.map((media) => media == null
        ? null
        : Math.max(0, Math.min(100, Math.round(media / p95 * 100))));
      if (profili[profilo].some((valore) => valore > 0)) pubblicabile = true;
    });
    // Dopo l'arrotondamento una spira a volume minimo può restare tutta a 0:
    // non è più distinguibile da un sensore senza dati e non entra nel file.
    if (!pubblicabile) return;
    Traffico.PROFILI.forEach((profilo) => {
      profili[profilo].forEach((valore, ora) => {
        if (valore == null) return;
        if (!profiliCitta[profilo][ora]) profiliCitta[profilo][ora] = { somma: 0, n: 0 };
        profiliCitta[profilo][ora].somma += valore;
        profiliCitta[profilo][ora].n += 1;
      });
    });
    elencoSensori.push({
      id: Number.isFinite(Number(sensore.id)) ? Number(sensore.id) : sensore.id,
      via: sensore.via,
      dir: sensore.dir,
      lat: Math.round(sensore.lat * 100000) / 100000,
      lon: Math.round(sensore.lon * 100000) / 100000,
      profili: profili
    });
  });
  elencoSensori.sort((a, b) => Number(a.id) - Number(b.id) || String(a.id).localeCompare(String(b.id)));
  Traffico.PROFILI.forEach((profilo) => {
    profiliCitta[profilo] = profiliCitta[profilo].map((voce) =>
      voce ? Math.round(voce.somma / voce.n) : null);
  });
  if (!elencoSensori.length) throw new Error('nessun sensore con coordinate e letture valide');
  const anno = scelte.anno || Number(String(stato.ultimaData).slice(0, 4)) || new Date().getFullYear();
  const dataset = {
    schema: Traffico.SCHEMA,
    fonte: 'Comune di Bologna — Rilevazione flusso veicoli tramite spire + Accuratezza spire',
    fonteUrl: 'https://opendata.comune.bologna.it/explore/dataset/' +
      idDataset(anno, 'flusso') + '/',
    licenza: 'CC BY 4.0',
    aggiornato: stato.ultimaData || (scelte.oggi || ''),
    anno: anno,
    p95: Math.round(p95),
    giorni: giorni,
    profili: profiliCitta,
    sensori: elencoSensori
  };
  return {
    dati: dataset,
    statistiche: {
      sensori: elencoSensori.length,
      lettureValide: stato.lettureValide,
      lettureScartate: stato.lettureScartate,
      p95: Math.round(p95),
      aggiornato: dataset.aggiornato
    }
  };
}

/**
 * Costruisce il dataset dai record grezzi (array di oggetti con i nomi campo
 * ODS). Utile nei test.
 */
function costruisci(flussi, accuratezze, opzioni) {
  const stato = creaStato();
  caricaAccuratezze(stato, accuratezze);
  accumulaFlussi(stato, flussi);
  return finalizza(stato, opzioni);
}

async function scaricaTesto(url) {
  const risposta = await fetch(url, {
    headers: { 'User-Agent': UA, Accept: 'text/csv, */*' },
    redirect: 'follow',
    signal: AbortSignal.timeout(120000)
  });
  if (!risposta.ok) throw new Error('HTTP ' + risposta.status + ' su ' + url);
  return risposta.text();
}

/**
 * Scarica un anno a mesi: l'accuratezza del mese si tiene in memoria, il
 * flusso viene accumulato subito e poi scartato. Restituisce il risultato di
 * `costruisci` senza tenere in memoria l'intero anno.
 */
async function scaricaAnno(anno, opzioni) {
  const scelte = opzioni || {};
  const log = scelte.log || (() => {});
  const flussoUnico = process.env.URL_FLUSSO;
  const accuratezzaUnica = process.env.URL_ACCURATEZZA;
  if (flussoUnico || accuratezzaUnica) {
    if (!flussoUnico || !accuratezzaUnica) throw new Error('servono URL_FLUSSO e URL_ACCURATEZZA insieme');
    const [testoFlusso, testoAcc] = await Promise.all([scaricaTesto(flussoUnico), scaricaTesto(accuratezzaUnica)]);
    return costruisci(oggettiCsv(testoFlusso), oggettiCsv(testoAcc), { anno: anno, oggi: scelte.oggi });
  }
  const stato = creaStato();
  for (let mese = 1; mese <= 12; mese += 1) {
    log('  ' + NOMI_MESI[mese - 1] + ' ' + anno + '…');
    const testoAcc = await scaricaTesto(urlMese(anno, mese, 'accuratezza'));
    const righeAcc = oggettiCsv(testoAcc);
    if (!righeAcc.length) {
      log('    nessuna accuratezza');
      continue;
    }
    caricaAccuratezze(stato, righeAcc);
    const testoFlusso = await scaricaTesto(urlMese(anno, mese, 'flusso'));
    const righeFlusso = oggettiCsv(testoFlusso);
    log('    ' + righeFlusso.length + ' righe flusso, ' + righeAcc.length + ' righe accuratezza');
    accumulaFlussi(stato, righeFlusso);
  }
  return finalizza(stato, { anno: anno, oggi: scelte.oggi });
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
  const indiceAnno = argomenti.indexOf('--anno');
  const anno = Number(indiceAnno >= 0 && argomenti[indiceAnno + 1]
    ? argomenti[indiceAnno + 1]
    : (process.env.ANNO_SPIRE || annoPredefinito()));
  const strict = argomenti.includes('--strict');
  const fileTraffico = path.join(cartella, 'traffico.json');
  try {
    if (!Number.isInteger(anno) || anno < 2019) throw new Error('anno non valido: ' + anno);
    console.log('Scarico spire ' + anno + ' a mesi…');
    const risultato = await scaricaAnno(anno, { anno: anno, log: console.log });
    const dati = risultato.dati;
    if (!dati.sensori.length) throw new Error('nessun sensore con coordinate');
    scrivi(fileTraffico, dati);
    console.log('Scritto ' + fileTraffico + ': ' + dati.sensori.length + ' sensori · p95 ' +
      dati.p95 + ' · aggiornato ' + dati.aggiornato + ' · ' +
      fs.statSync(fileTraffico).size + ' byte · letture valide ' +
      risultato.statistiche.lettureValide + ', scartate ' + risultato.statistiche.lettureScartate);
  } catch (errore) {
    const messaggio = 'traffico non aggiornato: ' + (errore && errore.message ? errore.message : errore);
    if (strict) throw new Error(messaggio);
    const precedente = fs.existsSync(fileTraffico);
    console.warn(messaggio + (precedente ? ' · resta il file precedente' : ' · nessun file precedente'));
  }
}

module.exports = {
  SOGLIA_ACCURATEZZA,
  annoPredefinito,
  idDataset,
  urlMese,
  parseCsv,
  oggettiCsv,
  percentuale,
  percentile,
  nomeCampoOraFlusso,
  nomeCampoOraAccuratezza,
  creaStato,
  caricaAccuratezze,
  accumulaFlussi,
  finalizza,
  costruisci,
  scaricaTesto,
  scaricaAnno,
  scrivi
};

if (require.main === module) {
  main().catch((errore) => {
    console.error('aggiorna traffico: ' + (errore && errore.message ? errore.message : errore));
    process.exitCode = 1;
  });
}
