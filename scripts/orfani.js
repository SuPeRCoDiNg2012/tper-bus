'use strict';

/**
 * orfani.js
 *
 * Piccoli aiuti per mantenere snelli orari.json e tracciati.json quando gli
 * script di import vengono rieseguiti: le forme già presenti vengono riusate
 * per la stessa sequenza di fermate e quelle (con le loro posizioni) e i
 * servizi non più referenziati vengono rimossi, rimappando gli indici.
 */

function chiaveSequenza(ids) {
  return (ids || []).join('|');
}

/** Indice chiave-sequenza -> indice forma già presente in tracciati.json. */
function indiceFormePerSequenza(orari, tracciati) {
  const mappa = new Map();
  const forme = (tracciati && tracciati.forme) || [];
  const posizioni = (tracciati && tracciati.posizioni) || [];
  const fermate = (orari && orari.fermate) || [];
  forme.forEach((_, indice) => {
    const tabella = posizioni[indice];
    if (!Array.isArray(tabella) || tabella.length < 4 || tabella.length % 2 !== 0) return;
    const ids = [];
    for (let k = 0; k < tabella.length; k += 2) {
      const id = fermate[tabella[k]];
      if (id === undefined) return;
      ids.push(id);
    }
    const chiave = chiaveSequenza(ids);
    if (!mappa.has(chiave)) mappa.set(chiave, indice);
  });
  return mappa;
}

/** Toglie le forme e le posizioni non usate da nessuna corsa. */
function compattaTracciati(tracciati) {
  const forme = Array.isArray(tracciati.forme) ? tracciati.forme : [];
  const posizioni = Array.isArray(tracciati.posizioni) ? tracciati.posizioni : [];
  const corse = Array.isArray(tracciati.corse) ? tracciati.corse : [];
  const usate = new Set();
  corse.forEach((indice) => {
    if (Number.isInteger(indice) && indice >= 0 && indice < forme.length) usate.add(indice);
  });
  if (usate.size === forme.length && posizioni.length === forme.length) {
    return { rimosse: 0 };
  }
  const ordine = [...usate].sort((a, b) => a - b);
  const mappa = new Map(ordine.map((vecchio, nuovo) => [vecchio, nuovo]));
  tracciati.forme = ordine.map((indice) => forme[indice]);
  tracciati.posizioni = ordine.map((indice) => posizioni[indice]);
  tracciati.corse = corse.map((indice) => (
    Number.isInteger(indice) && mappa.has(indice) ? mappa.get(indice) : indice
  ));
  return { rimosse: forme.length - ordine.length };
}

/** Toglie i servizi non usati da nessuna corsa e rimappa corse ed eccezioni. */
function compattaServizi(orari) {
  const servizi = Array.isArray(orari.servizi) ? orari.servizi : [];
  const corse = Array.isArray(orari.corse) ? orari.corse : [];
  const usati = new Set();
  corse.forEach((corsa) => {
    const indice = corsa[1];
    if (Number.isInteger(indice) && indice >= 0 && indice < servizi.length) usati.add(indice);
  });
  if (usati.size === servizi.length) return { rimosse: 0 };
  const ordine = [...usati].sort((a, b) => a - b);
  const mappa = new Map(ordine.map((vecchio, nuovo) => [vecchio, nuovo]));
  orari.servizi = ordine.map((indice) => servizi[indice]);
  corse.forEach((corsa) => {
    if (mappa.has(corsa[1])) corsa[1] = mappa.get(corsa[1]);
  });
  if (orari.eccezioni && typeof orari.eccezioni === 'object') {
    Object.keys(orari.eccezioni).forEach((data) => {
      const voce = orari.eccezioni[data];
      if (!voce || typeof voce !== 'object') return;
      ['a', 'r'].forEach((tipo) => {
        if (!Array.isArray(voce[tipo])) return;
        voce[tipo] = voce[tipo].filter((i) => mappa.has(i)).map((i) => mappa.get(i));
      });
      const vuota = (!voce.a || !voce.a.length) && (!voce.r || !voce.r.length);
      if (vuota) delete orari.eccezioni[data];
    });
  }
  return { rimosse: servizi.length - ordine.length };
}

module.exports = {
  chiaveSequenza,
  indiceFormePerSequenza,
  compattaTracciati,
  compattaServizi
};
