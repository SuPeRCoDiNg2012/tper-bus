'use strict';

/**
 * url-pdf.js
 *
 * Il PDF degli orari S2A vive in una cartella datata dal giorno del cambio
 * orario (`.../orari/20251213treni/tper_trbovi.pdf`). Invece di aggiornare
 * l'URL a mano a ogni stagione, si provano i sabati prima dei cambi orari di
 * giugno e dicembre (il nome reale è il sabato: 20251213 per il servizio che
 * parte domenica 14 dicembre 2025) e si usa il più recente che risponde.
 *
 * Se nessuno risponde si torna all'ultimo URL noto, così la pipeline prova
 * comunque e il controllo di validità dirà con chiarezza che il PDF è vecchio.
 */

const { dataOggi, numeroDaData, isoDaNumero } = require('./freschezza');

const UA = 'MuoviBologna/1.0 (scoperta PDF orari)';
const BASE = 'https://s3.eu-south-1.amazonaws.com/static.tper.it/orari/';
const NOME_FILE = 'tper_trbovi.pdf';
const PREDEFINITO = 'https://www.sfmbo.it/Engine/RAServeFile.php/f/Orari/Orario_linea_S2A_Bologna_Vignola.pdf';
const CERCA_GIORNI_AVANTI = 45;

/** Giorno del mese della seconda domenica (mese 1-based). */
function secondaDomenica(anno, mese) {
  const primo = new Date(Date.UTC(anno, mese - 1, 1));
  const primaDomenica = 1 + ((7 - primo.getUTCDay()) % 7);
  return primaDomenica + 7;
}

/** Sabato prima del cambio orario, come numero YYYYMMDD. */
function sabatoCambio(anno, mese) {
  const data = new Date(Date.UTC(anno, mese - 1, secondaDomenica(anno, mese) - 1));
  return Number(data.toISOString().slice(0, 10).replace(/-/g, ''));
}

function sommaGiorni(iso, giorni) {
  const data = new Date(Date.parse(iso + 'T00:00:00Z') + giorni * 86400000);
  return data.toISOString().slice(0, 10);
}

/** URL del PDF S2A per una data YYYYMMDD. */
function urlPdfPerData(data) {
  return BASE + data + 'treni/' + NOME_FILE;
}

/**
 * Candidati dal più recente al più vecchio: i due cambi dell'anno scorso e di
 * questo, entro CERCA_GIORNI_AVANTI da oggi, più l'ultimo URL noto come rete
 * di sicurezza. Per ogni cambio si prova prima il sabato (il nome usato finora,
 * per esempio 20251213) e poi la domenica del cambio (20251214), così una
 * piccola differenza di naming non lascia la pipeline sul PDF vecchio.
 */
function candidatiPdfTreni(oggi) {
  const giorno = numeroDaData(oggi) ? String(oggi) : dataOggi();
  const anno = Number(giorno.slice(0, 4));
  const limite = Number(sommaGiorni(giorno, CERCA_GIORNI_AVANTI).replace(/-/g, ''));
  const cambi = [];
  [anno - 1, anno].forEach((a) => {
    [6, 12].forEach((mese) => {
      const sabato = sabatoCambio(a, mese);
      const domenica = Number(sommaGiorni(isoDaNumero(sabato), 1).replace(/-/g, ''));
      cambi.push({ ordine: sabato, date: [sabato, domenica] });
    });
  });
  cambi.sort((a, b) => b.ordine - a.ordine);
  const date = [];
  cambi.forEach((cambio) => {
    cambio.date.forEach((data) => {
      if (data <= limite && !date.includes(data)) date.push(data);
    });
  });
  if (!date.includes(20251213) && 20251213 <= limite) date.push(20251213);
  return date.map((data) => ({ data: data, url: urlPdfPerData(data) }));
}

async function risponde(url, fetchImpl, timeoutMs) {
  const scarica = fetchImpl || fetch;
  const opzioni = {
    method: 'HEAD',
    headers: { 'User-Agent': UA, Accept: 'application/pdf,*/*' },
    redirect: 'follow',
    signal: AbortSignal.timeout(timeoutMs || 15000)
  };
  let risposta = await scarica(url, opzioni);
  if (risposta.status === 405 || risposta.status === 501) {
    risposta = await scarica(url, Object.assign({}, opzioni, {
      method: 'GET',
      headers: Object.assign({}, opzioni.headers, { Range: 'bytes=0-1023' })
    }));
  }
  try {
    if (risposta.body && typeof risposta.body.cancel === 'function') await risposta.body.cancel();
  } catch (errore) {
    // il corpo non serve
  }
  if (!risposta.ok) return false;
  const tipo = String(risposta.headers.get('content-type') || '').toLowerCase();
  return !tipo || tipo.includes('pdf') || tipo.includes('octet-stream');
}

/**
 * URL del PDF S2A da usare: quello esplicito se c'è, altrimenti il più recente
 * che risponde, altrimenti l'ultimo noto.
 */
async function scopriPdfTreni(opzioni) {
  const scelte = opzioni || {};
  if (scelte.urlEsplicito) {
    return { url: scelte.urlEsplicito, data: null, scoperto: false, esplicito: true };
  }
  const oggi = scelte.oggi || dataOggi();
  for (const candidato of candidatiPdfTreni(oggi)) {
    try {
      if (await risponde(candidato.url, scelte.fetchImpl, scelte.timeoutMs)) {
        return { url: candidato.url, data: candidato.data, scoperto: true, esplicito: false };
      }
    } catch (errore) {
      // host irraggiungibile: si prova il candidato successivo
    }
  }
  return { url: PREDEFINITO, data: 20251213, scoperto: false, esplicito: false };
}

module.exports = {
  BASE,
  NOME_FILE,
  PREDEFINITO,
  secondaDomenica,
  sabatoCambio,
  urlPdfPerData,
  candidatiPdfTreni,
  scopriPdfTreni,
  risponde
};
