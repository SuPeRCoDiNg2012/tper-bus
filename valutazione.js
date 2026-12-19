/* Muovi Bologna — valutazione dell'algoritmo tempo reale su casi riprodotti.
 *
 * Serve per confrontare due versioni dell'algoritmo sugli stessi casi prima
 * di sostituire le regole in uso: errore medio, errore sistematico, copertura,
 * falsi abbinamenti e cancellazioni mancate.
 */
const Modulo = (function () {
  'use strict';

  function numero(valore) {
    if (valore == null || valore === '') return null;
    const n = Number(valore);
    return Number.isFinite(n) ? n : null;
  }

  function media(valori) {
    if (!valori.length) return null;
    return valori.reduce((somma, v) => somma + v, 0) / valori.length;
  }

  /**
   * `algoritmo(caso)` restituisce `{ ritardo, corsaId, soppresso }` oppure null.
   * `caso.atteso` descrive il risultato vero: `{ ritardo, corsaId, soppresso }`.
   */
  function valutaReplay(casi, algoritmo) {
    const elenco = Array.isArray(casi) ? casi : [];
    const errori = [];
    let coperti = 0;
    let conAtteso = 0;
    let falsiAbbinamenti = 0;
    let cancellazioniMancate = 0;
    let falsiSoppressi = 0;
    elenco.forEach((caso) => {
      const atteso = (caso && caso.atteso) || {};
      let esito = null;
      try { esito = typeof algoritmo === 'function' ? algoritmo(caso) : null; } catch (errore) { esito = null; }
      const ritardoAtteso = numero(atteso.ritardo);
      if (ritardoAtteso != null) conAtteso += 1;
      const ritardo = numero(esito && esito.ritardo);
      if (ritardo != null) {
        coperti += 1;
        if (ritardoAtteso != null) errori.push(ritardo - ritardoAtteso);
      }
      if (esito && esito.corsaId && atteso.corsaId &&
          String(esito.corsaId) !== String(atteso.corsaId)) {
        falsiAbbinamenti += 1;
      }
      if (atteso.soppresso === true && !(esito && esito.soppresso === true)) cancellazioniMancate += 1;
      if (atteso.soppresso === false && esito && esito.soppresso === true) falsiSoppressi += 1;
    });
    const mae = errori.length
      ? errori.reduce((somma, e) => somma + Math.abs(e), 0) / errori.length : null;
    return {
      n: elenco.length,
      conAtteso: conAtteso,
      coperti: coperti,
      copertura: conAtteso ? Math.round((errori.length / conAtteso) * 1000) / 1000 : null,
      mae: mae == null ? null : Math.round(mae),
      bias: errori.length ? Math.round(media(errori)) : null,
      falsiAbbinamenti: falsiAbbinamenti,
      cancellazioniMancate: cancellazioniMancate,
      falsiSoppressi: falsiSoppressi
    };
  }

  function confrontaReplay(casi, vecchio, nuovo) {
    const a = valutaReplay(casi, vecchio);
    const b = valutaReplay(casi, nuovo);
    const delta = (chiave) => (a[chiave] == null || b[chiave] == null) ? null : b[chiave] - a[chiave];
    return {
      vecchio: a,
      nuovo: b,
      deltaMae: delta('mae'),
      deltaBias: delta('bias'),
      deltaCopertura: delta('copertura'),
      deltaFalsiAbbinamenti: b.falsiAbbinamenti - a.falsiAbbinamenti,
      deltaCancellazioniMancate: b.cancellazioniMancate - a.cancellazioniMancate
    };
  }

  const API = {
    valutaReplay: valutaReplay,
    confrontaReplay: confrontaReplay
  };
  if (typeof window !== 'undefined') window.Valutazione = API;
  return API;
})();

export default Modulo;
export const valutaReplay = Modulo.valutaReplay;
export const confrontaReplay = Modulo.confrontaReplay;
