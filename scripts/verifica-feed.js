#!/usr/bin/env node
/**
 * verifica-feed.js
 *
 * Controlla forma e freschezza dei tre feed GTFS-RT che alimentano il tempo
 * reale dell'app:
 *   - aggiornamenti TPER;
 *   - aggiornamenti Trenitalia;
 *   - posizioni BusOne.
 *
 * Il controllo non si ferma a HTTP 200: deve esserci `entity`, ogni entità
 * deve avere la forma attesa e l'header deve dichiarare un timestamp recente.
 * Un feed fermo o un cambio di schema viene stampato e fa uscire con codice 1.
 *
 * USO
 *   node scripts/verifica-feed.js
 *   node scripts/verifica-feed.js --json
 */

'use strict';

const Stato = require('../stato-servizi');

const UA = 'MuoviBologna/1.0 (verifica feed)';
const TIMEOUT_MS = 20000;

function metaDaRisposta(risposta) {
  return {
    http: risposta.status,
    date: risposta.headers.get('date'),
    lastModified: risposta.headers.get('last-modified')
  };
}

async function controllaFeed(voce, adesso, fetchImpl) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let risposta;
  let testo;
  try {
    risposta = await fetchImpl(voce.url, {
      headers: {
        'User-Agent': UA,
        Accept: 'application/json',
        'X-BusOne-Client': 'muovi-bologna',
        'X-BusOne-Use': 'personal'
      },
      signal: controller.signal
    });
    testo = await risposta.text();
  } catch (errore) {
    return {
      id: voce.id,
      nome: voce.nome,
      url: voce.url,
      stato: 'offline',
      ok: false,
      motivo: errore && errore.name === 'AbortError' ? 'nessuna risposta' : 'irraggiungibile',
      entita: 0,
      valide: 0,
      scartate: 0,
      http: 0
    };
  } finally {
    clearTimeout(timer);
  }

  if (!risposta.ok) {
    return {
      id: voce.id,
      nome: voce.nome,
      url: voce.url,
      stato: 'offline',
      ok: false,
      motivo: 'HTTP ' + risposta.status,
      entita: 0,
      valide: 0,
      scartate: 0,
      http: risposta.status
    };
  }

  let dati;
  try {
    dati = JSON.parse(testo);
  } catch (errore) {
    return {
      id: voce.id,
      nome: voce.nome,
      url: voce.url,
      stato: 'degradato',
      ok: false,
      motivo: 'JSON non valido',
      entita: 0,
      valide: 0,
      scartate: 0,
      http: risposta.status
    };
  }

  const analisi = Stato.analizzaFeed(voce.id, dati, adesso, metaDaRisposta(risposta));
  return Object.assign({ url: voce.url }, analisi);
}

async function controllaTutti(fetchImpl, adesso) {
  const ora = Number.isFinite(Number(adesso)) ? Number(adesso) : Date.now();
  return Promise.all(Stato.FEEDS.map((voce) => controllaFeed(voce, ora, fetchImpl || fetch)));
}

function stampa(esiti) {
  esiti.forEach((voce) => {
    const simbolo = voce.ok ? '✓' : (voce.stato === 'vecchio' ? '!' : '✗');
    const dettagli = [];
    if (voce.entita != null) dettagli.push(voce.valide + '/' + voce.entita + ' entità valide');
    if (voce.etaSec != null) dettagli.push('feed ' + Math.max(0, Math.round(voce.etaSec)) + ' s fa');
    if (voce.motivo) dettagli.push(voce.motivo);
    console.log(simbolo + ' ' + voce.id + ' · ' + voce.stato + (dettagli.length ? ' · ' + dettagli.join(' · ') : ''));
  });
}

async function main() {
  const esiti = await controllaTutti(global.fetch, Date.now());
  const json = process.argv.indexOf('--json') >= 0;
  if (json) {
    console.log(JSON.stringify({
      generato: new Date().toISOString(),
      feed: esiti
    }, null, 2));
  } else {
    stampa(esiti);
  }
  if (esiti.some((voce) => !voce.ok)) process.exitCode = 1;
}

if (require.main === module) {
  main().catch((errore) => {
    console.error('verifica feed: ' + (errore && errore.message ? errore.message : errore));
    process.exit(1);
  });
}

module.exports = {
  controllaFeed: controllaFeed,
  controllaTutti: controllaTutti,
  metaDaRisposta: metaDaRisposta
};
