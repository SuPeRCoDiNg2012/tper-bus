/* Muovi Bologna — rete: scadenze, sospensione dopo errori e orologio.
 * Piccolo strato condiviso dai moduli che leggono feed esterni.
 */
import Tempo from './tempo.js';

const Modulo = (function (globale) {
  'use strict';

  async function fetchConTimeout(url, opzioni, ms) {
    const o = opzioni || {};
    const limite = Number.isFinite(Number(ms)) ? Number(ms) : 8000;
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const esterno = o.signal || null;
    const annulla = () => { if (controller) controller.abort(); };
    if (esterno) {
      if (esterno.aborted) annulla();
      else esterno.addEventListener('abort', annulla, { once: true });
    }
    const id = controller ? setTimeout(annulla, limite) : null;
    try {
      const risposta = await fetch(url, Object.assign({}, o, {
        signal: controller ? controller.signal : undefined
      }));
      // Con cache 'default' la risposta può arrivare dalla cache del service
      // worker con un header Date vecchio: non è un orologio affidabile.
      if (o.cache !== 'default') Tempo.aggiornaDaRisposta(risposta);
      return risposta;
    } finally {
      if (id) clearTimeout(id);
      if (esterno) esterno.removeEventListener('abort', annulla);
    }
  }

  /**
   * Dopo `soglia` errori consecutivi le richieste si fermano per `pausaMs`.
   * Un successo azzera il contatore; allo scadere della pausa si riprova.
   */
  function creaSospensione(opzioni) {
    const o = opzioni || {};
    const soglia = Number.isFinite(Number(o.soglia)) ? Math.max(1, Number(o.soglia)) : 3;
    const pausaMs = Number.isFinite(Number(o.pausaMs)) ? Math.max(0, Number(o.pausaMs)) : 60000;
    let errori = 0;
    let finoA = 0;
    return {
      ammessa: function (adessoMs) {
        const ad = Number.isFinite(Number(adessoMs)) ? Number(adessoMs) : Tempo.adesso();
        return ad >= finoA;
      },
      riuscita: function () { errori = 0; finoA = 0; },
      fallita: function (adessoMs) {
        const ad = Number.isFinite(Number(adessoMs)) ? Number(adessoMs) : Tempo.adesso();
        errori += 1;
        if (errori >= soglia) {
          finoA = ad + pausaMs;
          errori = 0;
        }
        return finoA > ad;
      },
      stato: function () { return { errori: errori, finoA: finoA, sospesa: finoA > Tempo.adesso() }; },
      dimentica: function () { errori = 0; finoA = 0; }
    };
  }

  const API = {
    fetchConTimeout: fetchConTimeout,
    creaSospensione: creaSospensione
  };

  if (typeof window !== 'undefined') window.Rete = API;
  return API;
})(typeof window !== 'undefined' ? window : globalThis);

export default Modulo;
export const fetchConTimeout = Modulo.fetchConTimeout;
export const creaSospensione = Modulo.creaSospensione;
