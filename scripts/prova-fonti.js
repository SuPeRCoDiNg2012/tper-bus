#!/usr/bin/env node
/**
 * prova-fonti.js
 *
 * Misura stato HTTP e tempo alla prima risposta (TTFB) delle fonti che la
 * pipeline notturna usa per le fermate, il GTFS su SolWeb e i PDF, prima che
 * `aggiorna-dati.js` tocchi i dati. Serve a capire subito se è un host a
 * bloccare i runner di GitHub (403/429, timeout, o una pagina HTML al posto
 * del file) invece di dedurlo dal fallimento della pipeline.
 *
 * Il corpo non viene scaricato: la risposta viene annullata appena arrivano
 * le intestazioni. Lo script non blocca la run: stampa la tabella nel log e,
 * se c'è, nel riepilogo di GitHub Actions.
 *
 * USO
 *   node scripts/prova-fonti.js
 *   URL_FERMATE=... URL_PDF_TRENI=... node scripts/prova-fonti.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { dataOggi } = require('./freschezza');
const { scopriPdfTreni, PREDEFINITO: PDF_TRENI } = require('./url-pdf');

const UA = 'MuoviBologna/1.0 (prova fonti)';
const TIMEOUT_MS = 20000;

const ODS_FERMATE = 'https://opendata.comune.bologna.it/api/explore/v2.1/catalog/datasets/tper-fermate-autobus/exports/json';
const ODS_FERMATE_V2 = 'https://opendata.comune.bologna.it/api/v2/catalog/datasets/tper-fermate-autobus/exports/json';
const CKAN_FERMATE = 'https://dati.emilia-romagna.it/api/3/action/package_show?id=tper-fermate-autobus';
const FERMATE_TPER = 'https://solwsweb.tper.it/web-services/open-data.asmx/OpenDataLineeFermate';
const DETTAGLIO_GTFS = 'https://solweb.tper.it/web/tools/open-data/open-data-detail.aspx?filename=gommagtfsbo';
const PDF_S1 = 'https://www.sfmbo.it/Engine/RAServeFile.php/f/Orari/Orario_linea_S1A_Porretta_Bologna_Pianoro.pdf';

/* ------------------------------------------------------------------ *
 * Funzioni pure (coperte da tests/prova-fonti.test.js)
 * ------------------------------------------------------------------ */

/** Host dell'URL, o "?" se non è un URL valido. */
function hostDi(url) {
  try {
    return new URL(url).host;
  } catch (errore) {
    return '?';
  }
}

/**
 * Il Content-Type è coerente con ciò che la pipeline si aspetta? Un WAF che
 * risponde 200 con la sua pagina HTML al posto del JSON/PDF è il caso che
 * questo controllo deve far emergere. Se il server non dichiara il tipo non
 * si può dire nulla: non lo si segnala.
 */
function tipoCompatibile(atteso, contentType) {
  const tipo = String(contentType || '').toLowerCase();
  if (!tipo) return true;
  if (atteso === 'json') return tipo.includes('json') || tipo.includes('text/plain');
  if (atteso === 'xml') return tipo.includes('xml') || tipo.includes('text/plain');
  if (atteso === 'pdf') return tipo.includes('pdf') || tipo.includes('octet-stream');
  if (atteso === 'html') return tipo.includes('html') || tipo.includes('text/plain');
  return true;
}

/** Esito leggibile di una risposta: ok, sospetto, bloccato o errore. */
function classifica(stato, contentType, atteso) {
  if (!stato) return 'errore';
  if (stato === 403 || stato === 429) return 'bloccato';
  if (stato >= 400) return 'errore';
  if (stato >= 200 && stato < 300 && !tipoCompatibile(atteso, contentType)) return 'sospetto';
  return 'ok';
}

/** Messaggio breve per un errore di rete, senza lo stack. */
function motivoErrore(errore) {
  if (!errore) return 'errore di rete';
  if (errore.name === 'TimeoutError' || errore.name === 'AbortError') return 'timeout';
  const causa = errore.cause && (errore.cause.code || errore.cause.message);
  return causa || errore.message || 'errore di rete';
}

/**
 * Fonti da provare, nello stesso ordine in cui la pipeline le usa. Gli URL
 * alternativi passati da «Run workflow» sostituiscono i predefiniti, come fa
 * `aggiorna-dati.js`. `pdfTreni` è l'URL già scoperto dal chiamante; se manca
 * si usa l'ultimo noto.
 */
function elencoFonti(ambiente, pdfTreni) {
  const env = ambiente || {};
  const fonti = [];

  if (env.URL_FERMATE) {
    fonti.push({ fonte: 'Fermate (URL_FERMATE)', url: env.URL_FERMATE, atteso: 'json', gruppo: 'fermate' });
  } else {
    fonti.push({ fonte: 'Fermate ODS v2.1', url: ODS_FERMATE, atteso: 'json', gruppo: 'fermate' });
    fonti.push({ fonte: 'Fermate ODS v2', url: ODS_FERMATE_V2, atteso: 'json', gruppo: 'fermate' });
    fonti.push({ fonte: 'Fermate CKAN', url: CKAN_FERMATE, atteso: 'json', gruppo: 'fermate' });
    fonti.push({ fonte: 'Fermate TPER XML', url: FERMATE_TPER, atteso: 'xml', gruppo: 'fermate' });
  }

  fonti.push({ fonte: 'SolWeb dettaglio GTFS', url: DETTAGLIO_GTFS, atteso: 'html', gruppo: 'solweb' });
  fonti.push({ fonte: 'PDF treni S2A', url: pdfTreni || env.URL_PDF_TRENI || PDF_TRENI, atteso: 'pdf', gruppo: 'pdf-s2a' });
  fonti.push({ fonte: 'PDF S1 Porretta', url: env.URL_PDF_S1 || PDF_S1, atteso: 'pdf', gruppo: 'pdf-s1' });
  return fonti;
}

/**
 * Gruppi indipendenti senza nessuna fonte ok. Le alternative delle fermate
 * (ODS, CKAN, XML TPER) sono un solo gruppo: se una risponde, il gruppo è
 * coperto e un 403 sulle altre non deve aprire una issue.
 */
function gruppiFalliti(esiti) {
  const perGruppo = new Map();
  (esiti || []).forEach((esito) => {
    const gruppo = esito.gruppo || esito.fonte;
    if (!perGruppo.has(gruppo)) perGruppo.set(gruppo, []);
    perGruppo.get(gruppo).push(esito);
  });
  const falliti = [];
  perGruppo.forEach((voci, gruppo) => {
    if (voci.every((voce) => voce.esito !== 'ok')) falliti.push(gruppo);
  });
  return falliti;
}

function superaSoglia(esiti, soglia) {
  return gruppiFalliti(esiti).length >= (soglia == null ? 2 : soglia);
}

/** Tabella Markdown con una riga per fonte. */
function tabella(esiti) {
  const righe = [
    '| Fonte | Host | HTTP | TTFB | Esito |',
    '| --- | --- | ---: | ---: | --- |'
  ];
  esiti.forEach((esito) => {
    const note = [];
    if (esito.esito !== 'ok') {
      note.push(esito.motivo ? esito.esito + ' · ' + esito.motivo : esito.esito);
    }
    if (esito.finale && esito.finale !== esito.url) note.push('→ ' + hostDi(esito.finale));
    if (esito.esito === 'ok' && esito.byte != null) note.push(Math.round(esito.byte / 1024) + ' KB');
    righe.push('| ' + esito.fonte + ' | ' + esito.host + ' | ' +
      (esito.stato ? esito.stato : '—') + ' | ' + esito.ms + ' ms | ' +
      (note.join('; ') || 'ok') + ' |');
  });
  return righe.join('\n');
}

/* ------------------------------------------------------------------ *
 * Prova
 * ------------------------------------------------------------------ */

async function prova(fonte, fetchImpl, timeoutMs) {
  const scarica = fetchImpl || fetch;
  const inizio = performance.now();

  let risposta;
  try {
    risposta = await scarica(fonte.url, {
      method: 'GET',
      headers: {
        'User-Agent': UA,
        Accept: '*/*',
        'Accept-Language': 'it-IT,it;q=0.9,en;q=0.5'
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(timeoutMs || TIMEOUT_MS)
    });
  } catch (errore) {
    return Object.assign({}, fonte, {
      host: hostDi(fonte.url),
      stato: 0,
      ms: Math.round(performance.now() - inizio),
      esito: 'errore',
      motivo: motivoErrore(errore)
    });
  }

  const ms = Math.round(performance.now() - inizio);
  const contentType = risposta.headers.get('content-type') || '';
  const lunghezza = risposta.headers.get('content-length');
  const byte = lunghezza != null && Number.isFinite(Number(lunghezza)) ? Number(lunghezza) : null;
  const finale = risposta.url || fonte.url;

  try {
    if (risposta.body && typeof risposta.body.cancel === 'function') await risposta.body.cancel();
  } catch (errore) {
    // il corpo non serve: se l'annullamento fallisce non cambia la misura
  }

  const esito = classifica(risposta.status, contentType, fonte.atteso);
  let motivo = '';
  if (esito === 'sospetto') {
    motivo = 'Content-Type ' + (contentType || 'assente') + ' al posto di ' + fonte.atteso;
  } else if (esito === 'bloccato') {
    motivo = 'HTTP ' + risposta.status + ' (blocco o limite)';
  } else if (esito === 'errore') {
    motivo = 'HTTP ' + risposta.status;
  }

  return Object.assign({}, fonte, {
    host: hostDi(fonte.url),
    stato: risposta.status,
    ms: ms,
    esito: esito,
    motivo: motivo,
    tipo: contentType,
    byte: byte,
    finale: finale
  });
}

async function main() {
  // Anche la sonda usa lo stesso URL scoperto dalla pipeline: se il PDF è già
  // nella cartella della nuova stagione, la tabella lo mostra prima della run.
  const scoperta = process.env.URL_PDF_TRENI
    ? { url: process.env.URL_PDF_TRENI, scoperto: false }
    : await scopriPdfTreni({ oggi: dataOggi(), timeoutMs: 15000 });
  if (scoperta.scoperto) console.log('PDF S2A scoperto: ' + scoperta.url);
  const fonti = elencoFonti(process.env, scoperta.url);
  console.log('Prova di ' + fonti.length + ' fonti (TTFB, timeout ' +
    Math.round(TIMEOUT_MS / 1000) + ' s)');

  const esiti = [];
  for (const fonte of fonti) {
    const esito = await prova(fonte, global.fetch, TIMEOUT_MS);
    esiti.push(esito);
    console.log('  ' + esito.fonte + ' (' + esito.host + '): ' +
      (esito.stato ? 'HTTP ' + esito.stato : 'nessuna risposta') + ' in ' +
      esito.ms + ' ms' + (esito.esito === 'ok' ? '' : ' · ' + esito.esito +
      (esito.motivo ? ' · ' + esito.motivo : '')));

    if (esito.esito === 'bloccato' || esito.esito === 'errore') {
      const dettaglio = (esito.motivo || (esito.stato ? 'HTTP ' + esito.stato : 'nessuna risposta'))
        .replace(/\r?\n/g, ' ');
      console.log('::warning title=Fonte ' + esito.fonte + '::' + esito.esito + ' · ' + dettaglio);
    }
  }

  const md = tabella(esiti);
  console.log('\n' + md);

  // Un solo gruppo giù è spesso un'alternativa che risponde 403 mentre le
  // altre fonti dello stesso gruppo funzionano. Da due gruppi indipendenti in
  // giù il guasto non è più locale e la issue deve aprirsi.
  const soglia = Number(process.env.SOGLIA_FONTI_KO || 2);
  const gruppi = gruppiFalliti(esiti);
  if (gruppi.length >= soglia) {
    const messaggio = 'gruppi senza fonti valide: ' + gruppi.join(', ');
    console.log('::error title=Fonti non raggiungibili::' + messaggio);
    process.exitCode = 1;
  } else if (gruppi.length) {
    console.log('  gruppi con problemi sotto soglia: ' + gruppi.join(', '));
  }

  // La stessa tabella serve alla issue aperta da issue-guasto.js: il riepilogo
  // della run sparisce, il file nella cache/artifact del job no.
  const file = process.env.PROVA_FONTI_FILE || path.join(__dirname, '..', '.tmp-dati', 'prova-fonti.md');
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, md + '\n');
    console.log('  tabella salvata in ' + file);
  } catch (errore) {
    console.log('  tabella non salvata: ' + errore.message);
  }

  if (process.env.GITHUB_STEP_SUMMARY) {
    try {
      fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,
        '\n### Prova delle fonti\n\n' +
        'Stato HTTP e tempo alla prima risposta (TTFB) misurati dai runner GitHub ' +
        'prima della rigenerazione; il corpo non viene scaricato.\n\n' + md + '\n');
    } catch (errore) {
      console.log('  riepilogo non scritto: ' + errore.message);
    }
  }
}

module.exports = {
  hostDi, tipoCompatibile, classifica, motivoErrore, elencoFonti, gruppiFalliti,
  superaSoglia, tabella, prova
};

if (require.main === module) {
  main().catch((errore) => {
    console.error('prova fonti: ' + (errore && errore.message ? errore.message : errore));
    process.exitCode = 1;
  });
}
