#!/usr/bin/env node
'use strict';

/**
 * verifica-cdn.js
 *
 * Dopo il push la pipeline non sa se il CDN sta già servendo i file appena
 * committati. Questo script confronta `data/versione.json` locale con quello
 * pubblico: stessa versione e stessi conteggi. La propagazione di GitHub Pages
 * o Vercel può richiedere qualche minuto, quindi riprova con attesa crescente.
 *
 * USO
 *   node scripts/verifica-cdn.js
 *   URL_CDN_DATI=https://esempio.test/data/ node scripts/verifica-cdn.js
 *   node scripts/verifica-cdn.js --una-volta
 */

const fs = require('fs');
const path = require('path');

const RADICE = path.join(__dirname, '..');
const BASE_PREDEFINITA = 'https://tper-bus.vercel.app/data/';
const UA = 'MuoviBologna/1.0 (verifica CDN)';
const TENTATIVI = 20;
const ATTESA_MS = 15000;

/* ------------------------------------------------------------------ *
 * Funzioni pure (coperte da tests/verifica-cdn.test.js)
 * ------------------------------------------------------------------ */

function leggiManifesto(percorso) {
  try {
    const manifesto = JSON.parse(fs.readFileSync(percorso, 'utf8'));
    return manifesto && manifesto.versione ? manifesto : null;
  } catch (errore) {
    return null;
  }
}

/**
 * Confronta il manifesto locale con quello remoto. La versione deve coincidere
 * e i conteggi non possono divergere: sono la prova che il CDN serve proprio
 * il dataset appena commitato, non una copia precedente o un file troncato.
 */
function confronta(locale, remoto) {
  if (!locale || !locale.versione) return { ok: false, motivo: 'manifesto locale assente' };
  if (!remoto || !remoto.versione) return { ok: false, motivo: 'versione.json remoto assente' };
  if (locale.versione !== remoto.versione) {
    return {
      ok: false,
      motivo: 'versione remota ' + remoto.versione + ', attesa ' + locale.versione
    };
  }
  const attesi = locale.conteggi || {};
  const ottenuti = remoto.conteggi || {};
  const chiavi = ['fermate', 'fermateConLinee', 'corse', 'servizi', 'forme'];
  for (const chiave of chiavi) {
    if (attesi[chiave] == null) continue;
    if (Number(ottenuti[chiave]) !== Number(attesi[chiave])) {
      return {
        ok: false,
        motivo: chiave + ': remoto ' + ottenuti[chiave] + ', atteso ' + attesi[chiave]
      };
    }
  }
  if (locale.data && remoto.data && locale.data !== remoto.data) {
    return { ok: false, motivo: 'data remota ' + remoto.data + ', attesa ' + locale.data };
  }
  return { ok: true, motivo: 'ok' };
}

function pausa(ms) {
  return new Promise((risolvi) => setTimeout(risolvi, ms));
}

async function scaricaManifesto(base, fetchImpl, timeoutMs) {
  const scarica = fetchImpl || fetch;
  const url = String(base).replace(/\/?$/, '/') + 'versione.json?cdn=' + Date.now();
  const risposta = await scarica(url, {
    headers: { 'User-Agent': UA, Accept: 'application/json', 'Cache-Control': 'no-cache' },
    cache: 'no-store',
    signal: AbortSignal.timeout(timeoutMs || 15000)
  });
  if (!risposta.ok) throw new Error('HTTP ' + risposta.status);
  return risposta.json();
}

async function verifica(opzioni) {
  const scelte = opzioni || {};
  const base = scelte.base || process.env.URL_CDN_DATI || BASE_PREDEFINITA;
  const locale = scelte.locale || leggiManifesto(path.join(RADICE, 'data', 'versione.json'));
  const tentativi = scelte.unaVolta ? 1 : Number(scelte.tentativi || process.env.TENTATIVI_CDN || TENTATIVI);
  const attesa = Number(scelte.attesaMs != null ? scelte.attesaMs
    : (process.env.ATTESA_CDN_MS || ATTESA_MS));
  let ultimo = { ok: false, motivo: 'nessun tentativo' };

  for (let tentativo = 1; tentativo <= tentativi; tentativo += 1) {
    try {
      const remoto = await scaricaManifesto(base, scelte.fetchImpl, scelte.timeoutMs);
      ultimo = confronta(locale, remoto);
      if (ultimo.ok) return { ok: true, motivo: 'ok', tentativo: tentativo, base: base };
    } catch (errore) {
      ultimo = { ok: false, motivo: errore.message || 'errore di rete' };
    }
    if (tentativo < tentativi) {
      console.log('  tentativo ' + tentativo + '/' + tentativi + ': ' + ultimo.motivo +
        ', riprovo tra ' + Math.round(attesa / 1000) + ' s');
      await pausa(attesa);
    }
  }
  return Object.assign({ base: base }, ultimo);
}

/* ------------------------------------------------------------------ *
 * CLI
 * ------------------------------------------------------------------ */

async function main() {
  const esito = await verifica({ unaVolta: process.argv.includes('--una-volta') });
  if (esito.ok) {
    console.log('CDN aggiornato: ' + esito.base + ' serve la versione ' +
      (esito.tentativo ? '(tentativo ' + esito.tentativo + ')' : ''));
    return;
  }
  console.error('CDN non aggiornato: ' + esito.motivo);
  if (process.env.GITHUB_STEP_SUMMARY) {
    try {
      fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,
        '\n### Verifica del CDN\n\nIl CDN non serve ancora il dataset appena pubblicato: ' +
        esito.motivo + '\n');
    } catch (errore) {
      // il riepilogo è un di più
    }
  }
  process.exitCode = 1;
}

module.exports = {
  BASE_PREDEFINITA,
  TENTATIVI,
  ATTESA_MS,
  leggiManifesto,
  confronta,
  scaricaManifesto,
  verifica
};

if (require.main === module) {
  main().catch((errore) => {
    console.error('verifica cdn: ' + (errore && errore.message ? errore.message : errore));
    process.exitCode = 1;
  });
}
