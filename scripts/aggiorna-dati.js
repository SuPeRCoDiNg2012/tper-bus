#!/usr/bin/env node
/**
 * aggiorna-dati.js
 *
 * Rifà da capo il dataset dell'app con le fonti ufficiali e lo lascia in
 * `data/` pronto da committare. È lo stesso giro che fa ogni notte il workflow
 * `.github/workflows/aggiorna-dati.yml`.
 *
 * FASI
 *   1. fermate bus     export Opendatasoft del Comune di Bologna; se non
 *                      risponde, CKAN regionale e infine il servizio XML TPER
 *                      OpenDataLineeFermate (stessa granularità fermata+linea)
 *   2. conversione     scripts/converti-fermate-autobus.py
 *   3. GTFS TPER       versione corrente letta da SolWeb, oppure VERSIONE_GTFS
 *   4. orari e colori  scripts/preprocess-orari.js + estrai-colori-linee.py
 *   5. treni           GTFS Trenitalia via BusOne (URL_GTFS_TRENI), PDF
 *                      ufficiali SFMBO per S2A/S1A e linee SFM
 *   6. geometrie       scripts/ricostruisci-tracciati.js --scrivi (Overpass)
 *   7. pulizia         scripts/pulisci-dati.js: fermate senza corse, pali
 *                      duplicati, zone incoerenti, linee degli orari
 *   8. gzip, verifica geometrie (corse con forme scartate o fermate lontane),
 *      controlli di sanità, confronto con i dati precedenti
 *
 * SICUREZZA
 * Prima di toccare `data/` salva una copia in `.tmp-dati/prima`. Se una fase
 * fallisce, se il dataset nuovo perde più del 10% delle fermate o delle corse,
 * se manca la voce di un treno o se `npm test` non passa, ripristina la copia
 * ed esce con errore: non si pubblicano dati a metà. Se il contenuto è identico
 * a parte la data, ripristina e non scrive nulla, così la cronologia Git non
 * cresce a vuoto.
 *
 * REQUISITI
 *   Node.js 24 (la stessa versione della CI), Python 3, PyMuPDF, `unzip`,
 *   il `pdftotext` di Xpdf (xpdf-tools; la modalità `-table` non esiste in
 *   poppler) e rete. La CI lo scarica da sola; in locale:
 *   `curl -fsSL -o /tmp/xpdf.tar.gz https://dl.xpdfreader.com/xpdf-tools-linux-4.06.tar.gz`
 *   `tar -xzf /tmp/xpdf.tar.gz -C /tmp && export PATH=/tmp/xpdf-tools-linux-4.06/bin64:$PATH`,
 *   poi `python3 -m pip install pymupdf`.
 *
 * USO
 *   node scripts/aggiorna-dati.js
 *   VERSIONE_GTFS=20261201 node scripts/aggiorna-dati.js
 *
 * VARIABILI D'AMBIENTE (tutte opzionali, servono quando una fonte cambia URL)
 *   URL_FERMATE       JSON delle fermate (salta la scoperta CKAN/ODS)
 *   URL_GTFS_TPER     zip GTFS TPER (salta la lettura della versione)
 *   VERSIONE_GTFS     versione GTFS TPER nel formato YYYYMMDD
 *   URL_GTFS_TRENI    zip GTFS Trenitalia via BusOne
 *   URL_PDF_TRENI     PDF SFMBO degli orari ferroviari locali S2A
 *   URL_PDF_S1        PDF SFMBO degli orari ferroviari locali S1A Porretta
 *   URL_GTFS_MEX      zip GTFS Marconi Express (people mover aeroporto)
 *   VERSIONE_GTFS_MEX versione GTFS MEX nel formato YYYYMMDD
 *   STATO_FERMATE     file con l'ultimo download riuscito delle fermate
 *   GIORNI_FERMATE_AVVISO / GIORNI_FERMATE_MAX  soglie di freschezza (2 e 5)
 *   STATO_FONTI       file con l'ultimo download riuscito delle altre fonti
 *   GIORNI_FONTI_AVVISO / GIORNI_FONTI_MAX      soglie delle altre fonti (2 e 5)
 *   GIORNI_SCADENZA_AVVISO                      giorni di preavviso (14)
 *
 * FRESCHEZZA E SCADENZE
 * Se nessuna fonte delle fermate risponde, il dataset resta quello vecchio.
 * Lo stato vive fuori da data/ (di norma nella cache delle Actions), così
 * `ripristina()` non lo cancella e non serve un commit al giorno: da
 * GIORNI_FERMATE_AVVISO la run avvisa, oltre GIORNI_FERMATE_MAX fallisce.
 * Lo stesso vale per GTFS TPER, GTFS Trenitalia, PDF S2A/S1, PDF SFM e MEX,
 * con stato in `stato-fonti.json`.
 *
 * Dopo il download, `scadenze.js` confronta la fine del calendario di ogni
 * GTFS e la validità dichiarata dai PDF con `scripts/periodi-validita.json`:
 * avvisa 14 giorni prima e fallisce quando un periodo è scaduto o il PDF non
 * coincide con quello importato. L'URL del PDF S2A viene scoperto provando i
 * sabati dei cambi orari, senza aggiornare a mano la cartella datata.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { spawnSync } = require('child_process');
const { dataOggi, giorniTra, valutaFreschezza } = require('./freschezza');
const statoFontiAPI = require('./stato-fonti');
const scadenze = require('./scadenze');
const versioneAPI = require('./genera-versione');
const storicoAPI = require('./storico-conteggi');
const puliziaAPI = require('./pulisci-dati');

const RADICE = path.join(__dirname, '..');
const DATA = path.join(RADICE, 'data');
const TMP = path.join(RADICE, '.tmp-dati');
const PRIMA = path.join(TMP, 'prima');
// In CI il comando è python3; in locale si può indicare PYTHON (per esempio python).
const PYTHON = process.env.PYTHON || 'python3';

const UA = 'MuoviBologna/1.0 (aggiornamento dati)';
const CKAN_FERMATE = 'https://dati.emilia-romagna.it/api/3/action/package_show?id=tper-fermate-autobus';
const ODS_FERMATE = 'https://opendata.comune.bologna.it/api/explore/v2.1/catalog/datasets/tper-fermate-autobus/exports/json';
const ODS_FERMATE_V2 = 'https://opendata.comune.bologna.it/api/v2/catalog/datasets/tper-fermate-autobus/exports/json';
const FERMATE_TPER = 'https://solwsweb.tper.it/web-services/open-data.asmx/OpenDataLineeFermate';
const DETTAGLIO_GTFS = 'https://solweb.tper.it/web/tools/open-data/open-data-detail.aspx?filename=gommagtfsbo';
const DETTAGLIO_GTFS_MEX = 'https://solweb.tper.it/web/tools/open-data/open-data-detail.aspx?filename=gtfsmex';
const BASE_DOWNLOAD_GTFS = 'https://solweb.tper.it/web/tools/open-data/open-data-download.aspx';
const GTFS_TRENI_PREDEFINITO = 'https://proxy.busone.app/trenitalia/gtfs.zip';
// BusOne richiede identificazione per l'uso programmatico (uso personale non
// commerciale, con attribuzione).
const BUSONE_HEADERS = {
  'X-BusOne-Client': 'MuoviBologna/1.0',
  'X-BusOne-Use': 'personal'
};
const PDF_S2A_PREDEFINITO = 'https://www.sfmbo.it/Engine/RAServeFile.php/f/Orari/Orario_linea_S2A_Bologna_Vignola.pdf';
const PDF_S1_PREDEFINITO = 'https://www.sfmbo.it/Engine/RAServeFile.php/f/Orari/Orario_linea_S1A_Porretta_Bologna_Pianoro.pdf';

// File che compongono il dataset pubblicato: sono quelli salvati e ripristinati.
const FILE_DATI = [
  'fermate.json',
  'linee-per-fermata.json',
  'orari.json',
  'orari.json.gz',
  'varianti-orari.json',
  'tracciati.json',
  'tracciati.json.gz',
  'linee-colori.json',
  'treni-corse.json',
  'avvisi.json',
  'cantieri.json',
  'rivendite.json',
  'zone-30.json',
  'traffico.json',
  'notizie.json',
  'indirizzi.json',
  'versione.json'
];

const SOGLIA_RIDUZIONE = 0.9;

// Freschezza delle fermate: lo stato vive fuori da data/ (di norma nella cache
// delle Actions) perché `ripristina()` non lo cancelli quando il contenuto è
// identico e perché non serva un commit al giorno solo per il contatore.
const STATO_FERMATE = process.env.STATO_FERMATE || path.join(TMP, 'stato-fermate.json');
const GIORNI_FERMATE_AVVISO = 2;
const GIORNI_FERMATE_MAX = 5;

// Freschezza delle altre fonti (GTFS, PDF, MEX): stesso meccanismo, stato
// separato per non mescolare le fermate, che hanno una tolleranza propria.
const STATO_FONTI = process.env.STATO_FONTI || path.join(TMP, 'stato-fonti.json');
const GIORNI_FONTI_AVVISO = 2;
const GIORNI_FONTI_MAX = 5;
let statoFonti = {};

/* ------------------------------------------------------------------ *
 * Funzioni pure (coperte da tests/aggiorna-dati.test.js)
 * ------------------------------------------------------------------ */

/** Versione GTFS dalla pagina di dettaglio SolWeb ("Versione: 20261123"). */
function versioneDaDettaglio(html) {
  const testo = String(html || '');
  const diretta = testo.match(/versione[^0-9]{0,30}(\d{8})/i);
  if (diretta) return diretta[1];
  const dalLink = testo.match(/version=(\d{8})/i);
  return dalLink ? dalLink[1] : null;
}

/** URL di download del GTFS TPER per una versione YYYYMMDD. */
function urlGtfs(versione) {
  return BASE_DOWNLOAD_GTFS +
    '?source=solweb.tper.it&filename=gommagtfsbo&version=' + versione + '&format=zip';
}

/** URL del GTFS Marconi Express per una versione YYYYMMDD. */
function urlGtfsMex(versione) {
  return BASE_DOWNLOAD_GTFS +
    '?source=solweb.tper.it&filename=gtfsmex&version=' + versione + '&format=zip';
}

/**
 * Risorsa JSON "piatta" del dataset CKAN, oppure null.
 * Il dataset espone anche JSON-LD, JSON Lines, GeoJSON e RDF: quelli non
 * vanno bene, il convertitore si aspetta un elenco di record con `codice`.
 */
function risorsaJsonCkan(risposta) {
  const risorse = (risposta && risposta.result && risposta.result.resources) || [];
  const trovata = risorse.find((r) => {
    const formato = String((r && r.format) || '').toLowerCase();
    const url = String((r && r.url) || '').toLowerCase();
    if (!url) return false;
    if (/jsonl|jsonld|geojson|ndjson/.test(formato + ' ' + url)) return false;
    return formato === 'json' || /\/json($|\?)/.test(url) || /\.json($|\?)/.test(url);
  });
  return trovata ? trovata.url : null;
}

/** Il file scaricato è l'elenco di record fermata+linea che serve allo script? */
function sembraDatasetFermate(dati) {
  if (!Array.isArray(dati) || dati.length < 5000) return false;
  const primo = dati[0];
  return Boolean(primo) && primo.codice !== undefined && primo.codice_zona !== undefined;
}

/** Decodifica le poche entità XML usate nei campi TPER. */
function decodificaXml(testo) {
  return String(testo || '')
    .replace(/&#(\d+);/g, (_, codice) => String.fromCodePoint(Number(codice)))
    .replace(/&#x([0-9a-f]+);/gi, (_, codice) => String.fromCodePoint(parseInt(codice, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

/** Estrae i record fermata+linea dal XML OpenDataLineeFermate di TPER. */
function recordFermateDaXml(xml) {
  const record = [];
  const tabelle = String(xml || '').match(/<Table\b[^>]*>[\s\S]*?<\/Table>/gi) || [];
  const campo = (blocco, nome) => {
    const trovato = blocco.match(new RegExp('<' + nome + '\\b[^>]*>([\\s\\S]*?)<\\/' + nome + '>', 'i'));
    return trovato ? decodificaXml(trovato[1]).trim() : '';
  };
  for (const blocco of tabelle) {
    const codice = campo(blocco, 'codice_fermata');
    const linea = campo(blocco, 'codice_linea');
    const zona = campo(blocco, 'codice_zona');
    if (!codice || !linea || !zona) continue;
    const latTesto = campo(blocco, 'latitudine');
    const lonTesto = campo(blocco, 'longitudine');
    const lat = Number(latTesto);
    const lon = Number(lonTesto);
    record.push({
      codice,
      codice_linea: linea,
      codice_zona: Number(zona),
      denominazione: campo(blocco, 'denominazione'),
      ubicazione: campo(blocco, 'ubicazione'),
      comune: campo(blocco, 'comune'),
      geopoint: latTesto && lonTesto && Number.isFinite(lat) && Number.isFinite(lon) ? { lat, lon } : null
    });
  }
  return record;
}

/** Il dataset nuovo è accettabile rispetto a quello vecchio? */
function riduzioneAccettabile(vecchio, nuovo, soglia) {
  const limite = soglia == null ? SOGLIA_RIDUZIONE : soglia;
  if (!Number.isFinite(vecchio) || vecchio <= 0) return true;
  return Number.isFinite(nuovo) && nuovo >= Math.floor(vecchio * limite);
}

/** Copia di un dataset senza i campi che cambiano a ogni esecuzione. */
function senzaData(valore) {
  if (Array.isArray(valore)) return valore.map(senzaData);
  if (!valore || typeof valore !== 'object') return valore;
  const copia = {};
  Object.keys(valore).sort().forEach((chiave) => {
    if (chiave === 'aggiornato' || chiave === 'fonte' || chiave === 'generato') return;
    copia[chiave] = senzaData(valore[chiave]);
  });
  return copia;
}

/** Due dataset sono lo stesso contenuto, a parte la data di aggiornamento? */
function stessoContenuto(vecchio, nuovo) {
  if (!vecchio || !nuovo) return false;
  return JSON.stringify(senzaData(vecchio)) === JSON.stringify(senzaData(nuovo));
}

const API = {
  versioneDaDettaglio, urlGtfs, urlGtfsMex, risorsaJsonCkan, sembraDatasetFermate,
  riduzioneAccettabile, senzaData, stessoContenuto, recordFermateDaXml,
  fondiFermatePrecedenti, erroreTemporaneo, dataOggi, giorniTra, valutaFreschezza
};
module.exports = API;

/* ------------------------------------------------------------------ *
 * Utilità di esecuzione
 * ------------------------------------------------------------------ */

function passo(testo) {
  console.log('\n== ' + testo);
}

function percorsoData(nome) {
  return path.join(DATA, nome);
}

function leggiJSON(percorso) {
  return JSON.parse(fs.readFileSync(percorso, 'utf8'));
}

function esiste(percorso) {
  return fs.existsSync(percorso);
}

function esegui(comando, argomenti) {
  console.log('$ ' + comando + ' ' + argomenti.join(' '));
  const esito = spawnSync(comando, argomenti, { cwd: RADICE, stdio: 'inherit' });
  if (esito.error) throw new Error(comando + ' non disponibile: ' + esito.error.message);
  if (esito.status !== 0) throw new Error(comando + ' è uscito con codice ' + esito.status);
}

/** Errore HTTP con stato e Retry-After, per decidere se riprovare. */
function erroreHttp(risposta, url) {
  const errore = new Error('HTTP ' + risposta.status + ' su ' + url);
  errore.stato = risposta.status;
  const dopo = Number(risposta.headers.get('retry-after'));
  if (Number.isFinite(dopo) && dopo > 0) errore.riprovaDopo = Math.min(dopo, 60);
  return errore;
}

/** Un errore passeggero merita un altro tentativo; un 404 no. */
function erroreTemporaneo(errore) {
  const stato = Number(errore && errore.stato);
  if (Number.isFinite(stato) && stato > 0) {
    return stato === 403 || stato === 408 || stato === 425 || stato === 429 || stato >= 500;
  }
  return true;
}

/** Attesa prima del prossimo tentativo: Retry-After se c'è, altrimenti backoff. */
function attesaRiprovare(errore, tentativo) {
  const indicata = Number(errore && errore.riprovaDopo);
  const base = indicata > 0 ? indicata * 1000 : 2000 * Math.pow(2, tentativo - 1);
  return Math.min(base, 60000);
}

/** Avviso visibile anche nelle annotazioni di GitHub Actions. */
function avviso(titolo, messaggio) {
  const testo = String(messaggio || '').replace(/\r?\n/g, ' ').replace(/%/g, '%25');
  console.log('  ATTENZIONE ' + titolo + ': ' + testo);
  if (process.env.GITHUB_ACTIONS) console.log('::warning title=' + titolo + '::' + testo);
}

async function scarica(url, destinazione, minimoByte, timeoutMs, intestazioni) {
  if (!url) throw new Error('URL mancante');
  const risposta = await fetch(url, {
    headers: Object.assign({
      'User-Agent': UA,
      Accept: '*/*',
      'Accept-Language': 'it-IT,it;q=0.9,en;q=0.5'
    }, intestazioni),
    redirect: 'follow',
    signal: AbortSignal.timeout(timeoutMs || 180000)
  });
  if (!risposta.ok) throw erroreHttp(risposta, url);
  const dati = Buffer.from(await risposta.arrayBuffer());
  const minimo = minimoByte == null ? 1024 : minimoByte;
  if (dati.length < minimo) {
    throw new Error('risposta troppo piccola (' + dati.length + ' byte) da ' + url);
  }
  fs.mkdirSync(path.dirname(destinazione), { recursive: true });
  fs.writeFileSync(destinazione, dati);
  console.log('  scaricati ' + Math.round(dati.length / 1024) + ' KB → ' + path.relative(RADICE, destinazione));
  return dati;
}

function pausa(ms) {
  return new Promise((risolvi) => setTimeout(risolvi, ms));
}

/** Riprova un download: un errore di rete o un 5xx non deve fermare la notte. */
async function scaricaConTentativi(url, destinazione, minimoByte, tentativi, timeoutMs, intestazioni) {
  const numero = tentativi == null ? 3 : tentativi;
  let ultimo = null;
  for (let tentativo = 1; tentativo <= numero; tentativo += 1) {
    try {
      return await scarica(url, destinazione, minimoByte, timeoutMs, intestazioni);
    } catch (errore) {
      ultimo = errore;
      if (tentativo === numero || !erroreTemporaneo(errore)) break;
      const attesa = attesaRiprovare(errore, tentativo);
      console.log('  tentativo ' + tentativo + '/' + numero + ' fallito (' + errore.message +
        '), riprovo tra ' + Math.round(attesa / 1000) + ' s');
      await pausa(attesa);
    }
  }
  throw ultimo;
}

/** Scarica il XML TPER e lo converte nella forma piatta attesa dal convertitore. */
async function scaricaFermateTper(destinazione) {
  const xml = await scaricaTestoConTentativi(FERMATE_TPER, 90000, 2);
  const record = recordFermateDaXml(xml);
  if (!sembraDatasetFermate(record)) {
    throw new Error('XML TPER senza un elenco fermata+linea utilizzabile');
  }
  fs.mkdirSync(path.dirname(destinazione), { recursive: true });
  fs.writeFileSync(destinazione, JSON.stringify(record));
  console.log('  scaricati ' + record.length + ' record fermata+linea → ' + path.relative(RADICE, destinazione));
  return record;
}

async function scaricaTesto(url, ms) {
  const risposta = await fetch(url, {
    headers: {
      'User-Agent': UA,
      Accept: 'text/html,application/json,text/xml,*/*',
      'Accept-Language': 'it-IT,it;q=0.9,en;q=0.5'
    },
    redirect: 'follow',
    signal: AbortSignal.timeout(ms || 45000)
  });
  if (!risposta.ok) throw erroreHttp(risposta, url);
  return risposta.text();
}

async function scaricaTestoConTentativi(url, ms, tentativi) {
  const numero = tentativi == null ? 3 : tentativi;
  let ultimo = null;
  for (let tentativo = 1; tentativo <= numero; tentativo += 1) {
    try {
      return await scaricaTesto(url, ms);
    } catch (errore) {
      ultimo = errore;
      if (tentativo === numero || !erroreTemporaneo(errore)) break;
      const attesa = attesaRiprovare(errore, tentativo);
      console.log('  tentativo ' + tentativo + '/' + numero + ' fallito (' + errore.message +
        '), riprovo tra ' + Math.round(attesa / 1000) + ' s');
      await pausa(attesa);
    }
  }
  throw ultimo;
}

function scompatta(zip, cartella) {
  fs.mkdirSync(cartella, { recursive: true });
  console.log('$ unzip -o ' + path.relative(RADICE, zip) + ' -d ' + path.relative(RADICE, cartella));
  const esito = spawnSync('unzip', ['-o', '-q', zip, '-d', cartella], { encoding: 'utf8' });
  if (esito.error) throw new Error('unzip non disponibile: ' + esito.error.message);
  if (esito.status !== 0) throw new Error('unzip: ' + (esito.stderr || '').trim());
}

/* ------------------------------------------------------------------ *
 * Copia di sicurezza del dataset attuale
 * ------------------------------------------------------------------ */

function salvaCopia() {
  fs.rmSync(PRIMA, { recursive: true, force: true });
  fs.mkdirSync(PRIMA, { recursive: true });
  FILE_DATI.forEach((nome) => {
    if (esiste(percorsoData(nome))) fs.copyFileSync(percorsoData(nome), path.join(PRIMA, nome));
  });
}

function ripristina() {
  if (!esiste(PRIMA)) return false;
  FILE_DATI.forEach((nome) => {
    const copia = path.join(PRIMA, nome);
    if (esiste(copia)) {
      fs.copyFileSync(copia, percorsoData(nome));
    } else {
      // Un file creato da questa run (per esempio il primo versione.json)
      // non deve restare se i test o i controlli falliscono.
      fs.rmSync(percorsoData(nome), { force: true });
    }
  });
  return true;
}

/**
 * Il XML TPER non contiene tutte le fermate storiche del dataset ODS. Se si
 * usa come ripiego, rimette le fermate bus precedenti che mancano: meglio
 * aggiornare orari e treni con qualche fermata vecchia che perdere 700 fermate.
 */
function fondiFermatePrecedenti(percorsoFermate, percorsoLinee) {
  if (!esiste(percorsoFermate) || !esiste(percorsoLinee)) return;
  const nuoveFermate = leggiJSON(percorsoFermate);
  const nuoveLinee = leggiJSON(percorsoLinee);
  const vecchieFermate = esiste(path.join(PRIMA, 'fermate.json')) ? leggiJSON(path.join(PRIMA, 'fermate.json')) : null;
  const vecchieLinee = esiste(path.join(PRIMA, 'linee-per-fermata.json')) ? leggiJSON(path.join(PRIMA, 'linee-per-fermata.json')) : null;
  if (!vecchieFermate || !Array.isArray(vecchieFermate.fermate)) return;

  const presenti = new Set(nuoveFermate.fermate.map((f) => String(f.id)));
  const mancanti = vecchieFermate.fermate.filter((f) => f.tipo === 'bus' && !presenti.has(String(f.id)));
  if (!mancanti.length) return;

  nuoveFermate.fermate.push(...mancanti);
  nuoveFermate.fermate.sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || ''), 'it'));
  nuoveFermate.fonte = String(nuoveFermate.fonte || '') + '; fallback TPER: fermate precedenti mantenute';
  if (vecchieLinee && vecchieLinee.linee) {
    mancanti.forEach((f) => {
      const linee = vecchieLinee.linee[f.id];
      if (Array.isArray(linee) && linee.length) nuoveLinee.linee[f.id] = linee;
    });
    nuoveLinee.fonte = String(nuoveLinee.fonte || '') + '; fallback TPER: linee precedenti mantenute';
  }
  fs.writeFileSync(percorsoFermate, JSON.stringify(nuoveFermate, null, 2));
  fs.writeFileSync(percorsoLinee, JSON.stringify(nuoveLinee, null, 2));
  console.log('  fallback: mantenute ' + mancanti.length + ' fermate bus precedenti');
}

/* ------------------------------------------------------------------ *
 * Freschezza delle fermate
 * ------------------------------------------------------------------ */

function numeroAmbiente(valore, predefinito) {
  const numero = Number(valore);
  return Number.isFinite(numero) && numero >= 0 ? numero : predefinito;
}

function leggiStatoFermate(percorso) {
  try {
    return JSON.parse(fs.readFileSync(percorso || STATO_FERMATE, 'utf8'));
  } catch (errore) {
    return null;
  }
}

function scriviStatoFermate(stato, percorso) {
  const file = percorso || STATO_FERMATE;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(stato, null, 2) + '\n');
}

/** Registra un download riuscito di una fonte non-fermate nello stato in cache. */
function registraFonte(chiave, dettaglio) {
  statoFonti = statoFontiAPI.registraDownload(statoFonti, chiave, dataOggi(), dettaglio);
  statoFontiAPI.scrivi(statoFonti, STATO_FONTI);
  console.log('  stato fonti: ' + chiave + ' aggiornato al ' + dataOggi());
}

/**
 * Come per le fermate, una fonte che non viene più scaricata non deve restare
 * invisibile: avviso da GIORNI_FONTI_AVVISO, errore oltre GIORNI_FONTI_MAX.
 */
function controllaFreschezzaFonti(oggi) {
  const avvisoGiorni = numeroAmbiente(process.env.GIORNI_FONTI_AVVISO, GIORNI_FONTI_AVVISO);
  const massimo = numeroAmbiente(process.env.GIORNI_FONTI_MAX, GIORNI_FONTI_MAX);
  const esiti = statoFontiAPI.valutaTutte(
    statoFonti, oggi, statoFontiAPI.CHIAVI, avvisoGiorni, massimo
  );
  esiti.forEach((esito) => {
    if (esito.livello === 'errore') {
      console.error('  FONTE FERMA ' + esito.nome + ': ultimo download ' +
        (esito.ultimoSuccesso || 'mai') + ' (' + esito.giorni + ' giorni fa)');
    } else if (esito.livello === 'avviso') {
      avviso('Fonte ' + esito.nome + ' non aggiornata da ' + esito.giorni + ' giorni',
        'ultimo download ' + esito.ultimoSuccesso);
    }
  });
  const ferme = esiti.filter((esito) => esito.livello === 'errore');
  if (ferme.length) {
    throw new Error('fonti non aggiornate da più di ' + massimo + ' giorni: ' +
      ferme.map((esito) => esito.nome + ' (' + (esito.ultimoSuccesso || 'mai') + ')').join(', '));
  }
}

/**
 * Se nessuna fonte delle fermate risponde, il dataset resta quello vecchio:
 * dopo qualche giorno non è più un guasto passeggero e la run deve diventare
 * rossa invece di restare verde con dati sempre più vecchi.
 */
function controllaFreschezzaFermate(oggi, dettaglio, percorso) {
  const precedente = leggiStatoFermate(percorso);
  const stato = Object.assign({}, precedente);
  if (!stato.ultimoSuccesso && !stato.primoFallimento) stato.primoFallimento = oggi;

  const giorniMax = numeroAmbiente(process.env.GIORNI_FERMATE_MAX, GIORNI_FERMATE_MAX);
  const esito = valutaFreschezza(
    stato,
    oggi,
    numeroAmbiente(process.env.GIORNI_FERMATE_AVVISO, GIORNI_FERMATE_AVVISO),
    giorniMax
  );
  const riferimento = stato.ultimoSuccesso
    ? 'ultimo download riuscito il ' + stato.ultimoSuccesso
    : 'primo tentativo fallito il ' + stato.primoFallimento;

  scriviStatoFermate(Object.assign({}, stato, {
    ultimoTentativo: oggi,
    ultimoErrore: dettaglio,
    giorniSenzaAggiornamento: esito.giorni
  }), percorso);

  if (esito.livello === 'errore') {
    throw new Error('fermate non aggiornate da ' + esito.giorni + ' giorni (' +
      riferimento + ', soglia ' + giorniMax + '): ' + dettaglio);
  }
  if (esito.livello === 'avviso') {
    avviso('Fermate non aggiornate da ' + esito.giorni + ' giorni',
      riferimento + '; mantengo le fermate in data/ (' + dettaglio + ')');
    return;
  }
  avviso('Fermate non aggiornate',
    'nessuna fonte disponibile, mantengo le fermate già in data/ (' + dettaglio + ')');
}

/* ------------------------------------------------------------------ *
 * Fasi
 * ------------------------------------------------------------------ */

async function faseFermate() {
  passo('Fermate bus');
  const oggi = dataOggi();
  const file = path.join(TMP, 'fermate-grezze.json');

  // Candidati in ordine: URL esplicito, export Opendatasoft (v2.1 e v2),
  // poi CKAN regionale e infine il XML diretto TPER. Si tiene il primo che
  // contiene davvero i record fermata+linea.
  const candidati = [];
  if (process.env.URL_FERMATE) candidati.push({ nome: 'URL_FERMATE', url: process.env.URL_FERMATE });
  else {
    candidati.push({ nome: 'Opendatasoft Comune di Bologna', url: ODS_FERMATE });
    candidati.push({ nome: 'Opendatasoft Comune di Bologna (v2)', url: ODS_FERMATE_V2 });
  }

  let grezze = null;
  let usatoTper = false;
  let fonteUsata = null;
  const provati = new Set();
  const motivi = [];
  const intestazioniFermate = { Accept: 'application/json, text/plain, */*' };
  for (const candidato of candidati) {
    if (provati.has(candidato.url)) continue;
    provati.add(candidato.url);
    try {
      console.log('  fonte: ' + candidato.nome);
      await scaricaConTentativi(candidato.url, file, 500000, 3, 90000, intestazioniFermate);
      const letto = leggiJSON(file);
      if (!sembraDatasetFermate(letto)) {
        throw new Error('contenuto inatteso (non è l\'elenco dei record fermata+linea)');
      }
      grezze = letto;
      fonteUsata = candidato.nome;
      break;
    } catch (errore) {
      motivi.push(candidato.nome + ': ' + errore.message);
      console.log('  ' + candidato.nome + ' scartato: ' + errore.message);
    }
  }

  // Il CKAN regionale è lento o irraggiungibile: lo si interroga solo dopo
  // che gli export ODS hanno fallito, non a ogni esecuzione.
  if (!grezze && !process.env.URL_FERMATE) {
    try {
      const json = JSON.parse(await scaricaTesto(CKAN_FERMATE, 12000));
      const url = risorsaJsonCkan(json);
      if (!url) {
        console.log('  CKAN: nessuna risorsa JSON piatta, salto');
      } else if (provati.has(url)) {
        console.log('  CKAN: stessa risorsa già provata, salto');
      } else {
        provati.add(url);
        console.log('  fonte: CKAN Regione');
        await scaricaConTentativi(url, file, 500000, 2, 60000, intestazioniFermate);
        const letto = leggiJSON(file);
        if (!sembraDatasetFermate(letto)) {
          throw new Error('contenuto inatteso (non è l\'elenco dei record fermata+linea)');
        }
        grezze = letto;
        fonteUsata = 'CKAN Regione';
      }
    } catch (errore) {
      motivi.push('CKAN: ' + errore.message);
      console.log('  CKAN non utilizzabile (' + errore.message + ')');
    }
  }

  // Ultima risorsa: il servizio open data di TPER, che non passa da CKAN né
  // da Opendatasoft. Il XML contiene gli stessi campi fermata+linea.
  if (!grezze && !process.env.URL_FERMATE) {
    try {
      console.log('  fonte: TPER OpenDataLineeFermate');
      grezze = await scaricaFermateTper(file);
      usatoTper = true;
      fonteUsata = 'TPER OpenDataLineeFermate';
    } catch (errore) {
      motivi.push('TPER: ' + errore.message);
      console.log('  TPER OpenDataLineeFermate scartato: ' + errore.message);
    }
  }

  // Nessuna fonte raggiungibile (succede quando un WAF blocca gli IP dei runner):
  // meglio tenere le fermate già in data/ e aggiornare orari e treni che
  // perdere l'intera notte. Il dataset viene ripristinato solo se manca del tutto.
  if (!grezze) {
    const dettaglio = motivi.join('; ');
    if (esiste(percorsoData('fermate.json')) && esiste(percorsoData('linee-per-fermata.json'))) {
      controllaFreschezzaFermate(oggi, dettaglio);
      return;
    }
    throw new Error('nessuna fonte delle fermate utilizzabile (' + dettaglio + ')');
  }
  console.log('  record fermata+linea: ' + grezze.length);

  esegui(PYTHON, [
    path.join('scripts', 'converti-fermate-autobus.py'),
    path.relative(RADICE, file),
    path.join('data', 'fermate.json'),
    path.join('data', 'linee-per-fermata.json')
  ]);
  if (usatoTper) fondiFermatePrecedenti(percorsoData('fermate.json'), percorsoData('linee-per-fermata.json'));

  // Download e conversione riusciti: la prossima notte senza fonti riparte da
  // questa data, non da un contatore vecchio rimasto nella cache.
  scriviStatoFermate({
    ultimoSuccesso: oggi,
    ultimoTentativo: oggi,
    fonte: fonteUsata
  });
}

async function faseGtfs() {
  passo('GTFS TPER');
  const zip = path.join(TMP, 'gtfs-tper.zip');
  const cartella = path.join(TMP, 'gtfs-tper');

  let versione = (process.env.VERSIONE_GTFS || '').trim();
  if (process.env.URL_GTFS_TPER) {
    await scaricaConTentativi(process.env.URL_GTFS_TPER, zip, 1000000);
    if (!versione) versione = 'URL_GTFS_TPER';
  } else {
    if (versione && !/^\d{8}$/.test(versione)) throw new Error('VERSIONE_GTFS non valida: ' + versione);
    if (!versione) {
      const html = await scaricaTestoConTentativi(DETTAGLIO_GTFS, 45000);
      versione = versioneDaDettaglio(html);
      if (!versione) throw new Error('versione GTFS non trovata nella pagina SolWeb');
    }
    console.log('  versione GTFS: ' + versione);
    await scaricaConTentativi(urlGtfs(versione), zip, 1000000);
  }

  fs.rmSync(cartella, { recursive: true, force: true });
  scompatta(zip, cartella);

  esegui('node', [
    path.join('scripts', 'preprocess-orari.js'),
    path.relative(RADICE, cartella),
    path.join('data', 'orari.json'),
    /^\d{8}$/.test(versione) ? versione : ''
  ]);

  esegui(PYTHON, [
    path.join('scripts', 'estrai-colori-linee.py'),
    path.join(path.relative(RADICE, cartella), 'routes.txt'),
    path.join('data', 'linee-colori.json')
  ]);

  registraFonte('gtfs-tper', versione ? 'versione ' + versione : null);
}

async function faseTreni() {
  passo('Treni');
  const urlTreni = process.env.URL_GTFS_TRENI || GTFS_TRENI_PREDEFINITO;
  const zipTreni = path.join(TMP, 'gtfs-treni.zip');
  const cartellaTreni = path.join(TMP, 'gtfs-treni');
  await scaricaConTentativi(urlTreni, zipTreni, 1000000, 3, 180000, BUSONE_HEADERS);
  fs.rmSync(cartellaTreni, { recursive: true, force: true });
  scompatta(zipTreni, cartellaTreni);

  esegui('node', [
    path.join('scripts', 'aggiungi-treni.js'),
    path.relative(RADICE, cartellaTreni),
    path.join('data', 'orari.json'),
    path.join('data', 'tracciati.json')
  ]);

  // Indice statico delle corse ferroviarie: serve al Worker quando una
  // cancellazione Trenitalia arriva senza fermate e senza trip_id live.
  esegui('node', [
    path.join('scripts', 'genera-indice-treni.js'),
    path.relative(RADICE, cartellaTreni),
    path.join('data', 'treni-rt.json'),
    path.join('data', 'treni-corse.json')
  ]);
  registraFonte('gtfs-treni', urlTreni);

  // PDF ufficiali SFMBO: l'URL della linea S2A è fisso (URL_PDF_TRENI resta
  // l'override esplicito); niente più scoperta della cartella datata TPER.
  const urlPdfTreni = process.env.URL_PDF_TRENI || PDF_S2A_PREDEFINITO;
  console.log('  PDF S2A: ' + urlPdfTreni);
  const pdf = path.join(TMP, 'treni-locali.pdf');
  await scaricaConTentativi(urlPdfTreni, pdf, 10000);
  esegui('node', [
    path.join('scripts', 'aggiungi-treni-locali.js'),
    '--pdf', path.relative(RADICE, pdf),
    '--scrivi'
  ]);
  registraFonte('pdf-s2a', urlPdfTreni);

  const urlPdfS1 = process.env.URL_PDF_S1 || PDF_S1_PREDEFINITO;
  const pdfS1 = path.join(TMP, 'treni-s1.pdf');
  await scaricaConTentativi(urlPdfS1, pdfS1, 10000);
  esegui('node', [
    path.join('scripts', 'aggiungi-s1.js'),
    '--pdf', path.relative(RADICE, pdfS1),
    '--scrivi'
  ]);
  registraFonte('pdf-s1', urlPdfS1);

  // Linee SFM S1A, S1B, S2B, S3, S4A, S4B e S5: gli orari sono nei PDF
  // ufficiali SFMBO, non in un GTFS ferroviario completo. Lo script scarica i
  // PDF, estrae le tabelle con PyMuPDF e aggiunge fermate, corse e geometrie.
  esegui(PYTHON, [path.join('scripts', 'aggiungi-sfm.py')]);
  registraFonte('sfm-pdf', 'PDF SFMBO');

  // Marconi Express: GTFS ufficiale TPER separato (filename=gtfsmex).
  const versioneMex = process.env.VERSIONE_GTFS_MEX ||
    versioneDaDettaglio(await scaricaTesto(DETTAGLIO_GTFS_MEX, 60000));
  if (!versioneMex) throw new Error('versione GTFS Marconi Express non trovata');
  const zipMex = path.join(TMP, 'gtfs-mex.zip');
  await scaricaConTentativi(process.env.URL_GTFS_MEX || urlGtfsMex(versioneMex), zipMex, 10000);
  const cartellaMex = path.join(TMP, 'gtfs-mex');
  fs.rmSync(cartellaMex, { recursive: true, force: true });
  scompatta(zipMex, cartellaMex);
  esegui('node', [
    path.join('scripts', 'aggiungi-mex.js'),
    path.relative(RADICE, cartellaMex),
    path.join('data', 'orari.json'),
    path.join('data', 'tracciati.json'),
    path.join('data', 'fermate.json')
  ]);
  registraFonte('mex-gtfs', 'versione ' + versioneMex);

  // Prima di rifare le geometrie (la fase più lenta): se un orario è scaduto
  // o un PDF non coincide con periodi-validita.json, meglio fermarsi ora con
  // un messaggio esplicito che pubblicare un dataset che finisce domani.
  passo('Scadenze delle fonti');
  scadenze.controllaScadenze({
    cartella: TMP,
    oggi: dataOggi(),
    avvisoGiorni: numeroAmbiente(process.env.GIORNI_SCADENZA_AVVISO, 14)
  });
  controllaFreschezzaFonti(dataOggi());

  esegui('node', [path.join('scripts', 'ricostruisci-tracciati.js'), '--scrivi']);
}

function faseAvvisi() {
  passo('Avvisi di servizio');
  // Il feed GTFS-RT alerts ufficiale non esiste ancora: lo script usa l'RSS
  // TPER e i dati manuali, e in caso di rete assente lascia il file com'è.
  // Un guasto degli avvisi non deve fermare orari e fermate: si tiene
  // l'ultimo avviso valido, come chiede la roadmap.
  try {
    esegui(process.execPath, [path.join('scripts', 'aggiorna-avvisi.js')]);
  } catch (errore) {
    console.warn('  avvisi non aggiornati: ' + errore.message + ' · resta il file precedente');
  }
}

function faseCantieri() {
  passo('Cantieri stradali');
  // Un guasto del Comune non deve fermare orari e fermate: si tiene l'ultimo
  // file valido, come per gli avvisi.
  try {
    esegui(process.execPath, [path.join('scripts', 'aggiorna-cantieri.js')]);
  } catch (errore) {
    console.warn('  cantieri non aggiornati: ' + errore.message + ' · resta il file precedente');
  }
}

function faseRivendite() {
  passo('Rivendite TPER');
  // Stessa regola dei cantieri: se il Comune non risponde resta il file valido.
  try {
    esegui(process.execPath, [path.join('scripts', 'aggiorna-rivendite.js')]);
  } catch (errore) {
    console.warn('  rivendite non aggiornate: ' + errore.message + ' · resta il file precedente');
  }
}

function faseZone() {
  passo('Zone 30 e Area T');
  // Dati del Comune: un guasto non ferma orari e fermate, resta il file valido.
  try {
    esegui(process.execPath, [path.join('scripts', 'aggiorna-zone.js')]);
  } catch (errore) {
    console.warn('  zone 30 non aggiornate: ' + errore.message + ' · resta il file precedente');
  }
}

function faseTraffico() {
  passo('Traffico spire');
  // Come per le zone: senza rete si tiene l'ultimo dataset valido.
  try {
    esegui(process.execPath, [path.join('scripts', 'aggiorna-traffico.js')]);
  } catch (errore) {
    console.warn('  traffico non aggiornato: ' + errore.message + ' · resta il file precedente');
  }
}

function faseTest() {
  passo('Test dei dati');
  // Stesso comando di `npm test`, senza dipendere da npm (che su Windows è un .cmd).
  esegui(process.execPath, ['--test', 'tests']);
}

function fasePulizia() {
  passo('Pulizia fermate e dati');
  const rapporti = puliziaAPI.pulisciCartella(DATA, { gzip: false, manifesto: false });
  console.log('  fermate ' + rapporti.fermateIniziali + ' → ' + rapporti.fermateFinali +
    ' · senza orari ' + rapporti.fermateSenzaOrari +
    ' · pali uniti ' + rapporti.paliUniti.length +
    ' · zone corrette ' + rapporti.zoneCorrette.length +
    ' · linee aggiunte ' + (rapporti.lineeAggiunte || []).length);
}

function faseGeometrie() {
  passo('Verifica geometrie delle corse');
  // Report automatico: elenca le corse con forma scartata o fermata lontana
  // dalla linea, così i problemi si vedono nel log prima di pubblicare i dati.
  esegui(process.execPath, [
    path.join('scripts', 'verifica-geometrie.js'),
    '--cartella', 'data', '--max', '50'
  ]);
}

function faseGzip() {
  passo('Compressione');
  ['orari.json', 'tracciati.json'].forEach((nome) => {
    const contenuto = fs.readFileSync(percorsoData(nome));
    fs.writeFileSync(percorsoData(nome + '.gz'), zlib.gzipSync(contenuto, { level: 9 }));
    console.log('  ' + nome + '.gz: ' + Math.round(fs.statSync(percorsoData(nome + '.gz')).size / 1024) + ' KB');
  });
}

function generaManifesto() {
  passo('Manifesto del dataset');
  const manifesto = versioneAPI.scrivi(DATA);
  console.log('  versione ' + manifesto.versione + ' · fermate ' + manifesto.conteggi.fermate +
    ' · corse ' + manifesto.conteggi.corse + ' · forme ' + manifesto.conteggi.forme);
}

/** Una voce al giorno nella cache Actions: serve a vedere i cali lenti. */
function registraStorico() {
  try {
    const percorso = process.env.STORICO_CONTEGGI || path.join(TMP, 'storico-conteggi.json');
    storicoAPI.registra(percorso, storicoAPI.voceDaData(DATA, dataOggi()));
  } catch (errore) {
    console.log('  storico dei conteggi non scritto: ' + errore.message);
  }
}

/* ------------------------------------------------------------------ *
 * Controlli di sanità
 * ------------------------------------------------------------------ */

function controlla(vecchieMisure) {
  passo('Controlli sui dati nuovi');
  const fermate = leggiJSON(percorsoData('fermate.json'));
  const orari = leggiJSON(percorsoData('orari.json'));
  const tracciati = leggiJSON(percorsoData('tracciati.json'));
  const indiceTreni = leggiJSON(percorsoData('treni-corse.json'));

  const problemi = [];
  if (!riduzioneAccettabile(vecchieMisure.fermate, fermate.fermate.length)) {
    problemi.push('fermate: ' + vecchieMisure.fermate + ' → ' + fermate.fermate.length);
  }
  if (!riduzioneAccettabile(vecchieMisure.corse, orari.corse.length)) {
    problemi.push('corse: ' + vecchieMisure.corse + ' → ' + orari.corse.length);
  }
  if (!riduzioneAccettabile(vecchieMisure.forme, tracciati.forme.length)) {
    problemi.push('tracciati: ' + vecchieMisure.forme + ' → ' + tracciati.forme.length);
  }
  if (!fermate.fermate.some((f) => f.id === 'TRN001')) problemi.push('manca la stazione TRN001 (treni non unite?)');
  if (!orari.fermate.includes('TRN037')) problemi.push('manca Porretta Terme (S1 non unita?)');
  if (!orari.fermate.includes('TRN043') || !orari.fermate.includes('TRN044')) {
    problemi.push('mancano le fermate del Marconi Express (MEX non unito?)');
  }
  if (!orari.linee.some((linea) => linea[0] === 'MEX')) problemi.push('manca la linea MEX');
  if (!fermate.fermate.some((f) => f.id && f.id.startsWith('TRN'))) problemi.push('nessuna stazione ferroviaria nel dataset');
  if (!indiceTreni.corse || Object.keys(indiceTreni.corse).length < 100) {
    problemi.push('indice statico dei treni incompleto');
  }

  console.log('  fermate ' + fermate.fermate.length + ' · corse ' + orari.corse.length +
    ' · forme ' + tracciati.forme.length);
  if (problemi.length) throw new Error('dataset non plausibile:\n  - ' + problemi.join('\n  - '));
}

/* ------------------------------------------------------------------ *
 * main
 * ------------------------------------------------------------------ */

async function main() {
  fs.mkdirSync(TMP, { recursive: true });

  const vecchieMisure = { fermate: 0, corse: 0, forme: 0 };
  const vecchi = {};
  FILE_DATI.forEach((nome) => {
    if (!esiste(percorsoData(nome)) || nome.endsWith('.gz')) return;
    try {
      vecchi[nome] = leggiJSON(percorsoData(nome));
    } catch (errore) {
      console.log('attenzione: ' + nome + ' illeggibile (' + errore.message + ')');
    }
  });
  if (vecchi['fermate.json']) vecchieMisure.fermate = vecchi['fermate.json'].fermate.length;
  if (vecchi['orari.json']) vecchieMisure.corse = vecchi['orari.json'].corse.length;
  if (vecchi['tracciati.json']) vecchieMisure.forme = vecchi['tracciati.json'].forme.length;

  salvaCopia();
  statoFonti = statoFontiAPI.leggi(STATO_FONTI);
  console.log('Copia dei dati attuali in ' + path.relative(RADICE, PRIMA));

  let faseCorrente = 'preparazione';
  try {
    faseCorrente = 'fermate bus';
    await faseFermate();
    faseCorrente = 'GTFS TPER';
    await faseGtfs();
    faseCorrente = 'treni';
    await faseTreni();
    faseCorrente = 'avvisi';
    faseAvvisi();
    faseCorrente = 'cantieri';
    faseCantieri();
    faseCorrente = 'rivendite';
    faseRivendite();
    faseCorrente = 'zone 30';
    faseZone();
    faseCorrente = 'traffico spire';
    faseTraffico();
    faseCorrente = 'pulizia dati';
    fasePulizia();
    faseCorrente = 'verifica geometrie';
    faseGeometrie();
    faseCorrente = 'compressione';
    faseGzip();
    faseCorrente = 'controlli';
    controlla(vecchieMisure);
  } catch (errore) {
    ripristina();
    console.error('\nPipeline interrotta nella fase "' + faseCorrente + '": ' + errore.message);
    console.error('I dati precedenti sono stati ripristinati: niente da pubblicare.');
    process.exit(1);
  }

  const uguali = FILE_DATI
    .filter((nome) => !nome.endsWith('.gz') && nome !== 'versione.json')
    .every((nome) => {
      if (!vecchi[nome]) {
        // I contratti nuovi senza copia precedente non devono essere cancellati
        // dal ripristino: la prima run che li crea è una modifica reale.
        return nome !== 'avvisi.json' && nome !== 'cantieri.json' &&
          nome !== 'rivendite.json' && nome !== 'zone-30.json' && nome !== 'traffico.json';
      }
      const nuovo = leggiJSON(percorsoData(nome));
      // L'aggiornamento quotidiano cambia solo `aggiornato`: non deve produrre
      // un commit al giorno né far riscaricare il dataset. Contano gli avvisi.
      if (nome === 'avvisi.json') {
        return JSON.stringify({
          schema: vecchi[nome].schema,
          fonte: vecchi[nome].fonte,
          avvisi: vecchi[nome].avvisi || []
        }) === JSON.stringify({
          schema: nuovo.schema,
          fonte: nuovo.fonte,
          avvisi: nuovo.avvisi || []
        });
      }
      return stessoContenuto(vecchi[nome], nuovo);
    });

  if (uguali) {
    ripristina();
    // Un checkout precedente al manifesto non deve far fallire i test: il
    // manifesto si crea anche quando il dataset non è cambiato.
    if (!esiste(percorsoData('versione.json'))) generaManifesto();
    registraStorico();
    console.log('\nNessuna modifica reale ai dati (cambia solo la data): non scrivo nulla.');
    return;
  }

  // Il manifesto deve descrivere esattamente i file che i test stanno per
  // leggere; se i test falliscono, ripristina() rimette anche quello vecchio.
  try {
    generaManifesto();
  } catch (errore) {
    ripristina();
    console.error('\nManifesto non generato: ' + errore.message);
    console.error('I dati precedenti sono stati ripristinati: niente da pubblicare.');
    process.exit(1);
  }

  // I test leggono il dataset nuovo: se qualcosa non torna si torna indietro,
  // esattamente come per una fonte che non risponde.
  try {
    faseTest();
  } catch (errore) {
    ripristina();
    console.error('\nTest falliti sui dati nuovi: i dati precedenti sono stati ripristinati.');
    process.exit(1);
  }

  registraStorico();
  console.log('\nDati aggiornati in data/. Ora: npm run bump e commit.');
}

if (require.main === module) {
  main().catch((errore) => {
    console.error(errore && errore.stack ? errore.stack : errore);
    process.exit(1);
  });
}
