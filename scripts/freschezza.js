'use strict';

/**
 * freschezza.js
 *
 * Funzioni pure sulle date usate dai controlli di freschezza delle fonti e
 * dalle scadenze degli orari. Stanno qui, e non in aggiorna-dati.js, perché
 * servono anche a scadenze.js, stato-fonti.js e aggiungi-treni.js senza
 * importare la pipeline (che al caricamento non esegue nulla, ma pesa).
 */

/** Data di oggi in UTC, la stessa che usa il runner di GitHub Actions. */
function dataOggi() {
  return new Date().toISOString().slice(0, 10);
}

/** Giorni interi tra due date ISO (YYYY-MM-DD), null se una non è valida. */
function giorniTra(prima, dopo) {
  const a = Date.parse(String(prima) + 'T00:00:00Z');
  const b = Date.parse(String(dopo) + 'T00:00:00Z');
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  return Math.floor((b - a) / 86400000);
}

/** La terna anno/mese/giorno esiste davvero nel calendario? */
function dataValida(anno, mese, giorno) {
  if (!Number.isInteger(anno) || anno < 2000 || anno > 2100) return false;
  if (!Number.isInteger(mese) || mese < 1 || mese > 12) return false;
  if (!Number.isInteger(giorno) || giorno < 1 || giorno > 31) return false;
  const data = new Date(Date.UTC(anno, mese - 1, giorno));
  return data.getUTCFullYear() === anno &&
    data.getUTCMonth() === mese - 1 &&
    data.getUTCDate() === giorno;
}

/** Numero YYYYMMDD da una data ISO (o da un numero già nel formato), o null. */
function numeroDaData(valore) {
  const testo = String(valore == null ? '' : valore).trim();
  if (/^\d{8}$/.test(testo)) {
    const numero = Number(testo);
    const anno = Math.floor(numero / 10000);
    const mese = Math.floor((numero % 10000) / 100);
    const giorno = numero % 100;
    return dataValida(anno, mese, giorno) ? numero : null;
  }
  const iso = testo.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!iso) return null;
  return dataValida(Number(iso[1]), Number(iso[2]), Number(iso[3]))
    ? Number(iso[1] + iso[2] + iso[3])
    : null;
}

/** Data ISO da un numero YYYYMMDD, o null. */
function isoDaNumero(numero) {
  const n = Number(numero);
  if (!Number.isInteger(n) || String(n).length !== 8) return null;
  const anno = Math.floor(n / 10000);
  const mese = Math.floor((n % 10000) / 100);
  const giorno = n % 100;
  if (!dataValida(anno, mese, giorno)) return null;
  return String(anno).padStart(4, '0') + '-' +
    String(mese).padStart(2, '0') + '-' +
    String(giorno).padStart(2, '0');
}

/**
 * Livello di allarme per le fermate: `nessuno` senza uno stato precedente,
 * `ok` entro l'avviso, `avviso` dalla soglia tenera, `errore` oltre quella dura.
 */
function valutaFreschezza(stato, oggi, giorniAvviso, giorniMax) {
  const riferimento = stato && (stato.ultimoSuccesso || stato.primoFallimento);
  const giorni = riferimento ? giorniTra(riferimento, oggi) : null;
  if (giorni == null) return { giorni: null, livello: 'nessuno' };
  if (giorni > giorniMax) return { giorni: giorni, livello: 'errore' };
  if (giorni >= giorniAvviso) return { giorni: giorni, livello: 'avviso' };
  return { giorni: giorni, livello: 'ok' };
}

/**
 * Scadenza di un periodo di validità: `ok` lontano dalla fine, `avviso`
 * entro la soglia (14 giorni di norma), `errore` quando la data è passata.
 * `giorni` è quanti giorni mancano alla fine (negativo se è già passata).
 */
function valutaScadenza(fine, oggi, giorniAvviso) {
  const avviso = Number.isFinite(Number(giorniAvviso)) ? Number(giorniAvviso) : 14;
  const numero = numeroDaData(fine);
  if (!numero) return { fine: null, giorni: null, livello: 'nessuno' };
  const fineISO = isoDaNumero(numero);
  const giorni = giorniTra(oggi || dataOggi(), fineISO);
  if (giorni == null) return { fine: fineISO, giorni: null, livello: 'nessuno' };
  if (giorni < 0) return { fine: fineISO, giorni: giorni, livello: 'errore' };
  if (giorni <= avviso) return { fine: fineISO, giorni: giorni, livello: 'avviso' };
  return { fine: fineISO, giorni: giorni, livello: 'ok' };
}

module.exports = {
  dataOggi,
  giorniTra,
  dataValida,
  numeroDaData,
  isoDaNumero,
  valutaFreschezza,
  valutaScadenza
};
