/* Muovi Bologna — ritardi reali dei treni
 * Legge il feed GTFS-RT nazionale Trenitalia pubblicato da BusOne (JSON, CORS
 * aperto, nessuna chiave) e lo confronta con una tappa dell'app usando la
 * mappa delle stazioni in data/treni-rt.json. Nessun ritardo inventato: se la
 * corsa o la stazione non sono nel feed, la risposta è null.
 */
const Modulo = (function (globale) {
  'use strict';

  const URL_FEED = 'https://proxy.busone.app/trenitalia/gtfs-rt/trip-updates.json';
  const URL_MAPPA = 'data/treni-rt.json';
  const TOLLERANZA = 180;      // secondi fra orario dell'app e orario del feed
  const DURATA_CACHE = 60000;  // una lettura al minuto, non una per tappa

  let mappa = null;
  let mappaInCorso = null;
  let corse = null;
  let corseTs = 0;
  let feedInCorso = null;

  function numero(valore) {
    if (valore == null || valore === '') return null;
    const n = Number(valore);
    return Number.isFinite(n) ? n : null;
  }

  function secondiDa(orario) {
    if (orario == null || orario === '') return null;
    const n = Number(orario);
    if (!Number.isFinite(n)) return null;
    // I timestamp del feed sono epoch: per confrontarli con l'orario della
    // tappa basta l'ora locale del giorno.
    if (n > 86400 * 2) {
      const data = new Date(n * 1000);
      return data.getHours() * 3600 + data.getMinutes() * 60 + data.getSeconds();
    }
    return ((Math.round(n) % 86400) + 86400) % 86400;
  }

  function distanzaOraria(a, b) {
    const d = Math.abs(a - b) % 86400;
    return d > 43200 ? 86400 - d : d;
  }

  function normalizzaFermata(valore) {
    return String(valore == null ? '' : valore).split(':')[0];
  }

  /** Una corsa del feed, con orari e ritardi già normalizzati. */
  function leggiCorsa(entita) {
    const aggiornamento = entita && entita.tripUpdate;
    if (!aggiornamento || !Array.isArray(aggiornamento.stopTimeUpdate)) return null;
    const fermate = aggiornamento.stopTimeUpdate.map((stop) => {
      const arrivo = stop.arrival || null;
      const partenza = stop.departure || null;
      return {
        rf: normalizzaFermata(stop.stopId),
        orario: secondiDa((partenza && partenza.time) || (arrivo && arrivo.time)),
        ritardoArrivo: numero(arrivo && arrivo.delay) != null
          ? numero(arrivo.delay) : numero(partenza && partenza.delay),
        ritardoPartenza: numero(partenza && partenza.delay) != null
          ? numero(partenza.delay) : numero(arrivo && arrivo.delay),
        cancellata: stop.scheduleRelationship === 'CANCELED' || stop.scheduleRelationship === 'SKIPPED'
      };
    }).filter((fermata) => fermata.rf && fermata.orario != null);
    if (fermate.length < 2) return null;
    return {
      id: String((aggiornamento.trip && aggiornamento.trip.tripId) || (entita && entita.id) || ''),
      fermate: fermate
    };
  }

  function indice(dati) {
    const elenco = [];
    ((dati && dati.entity) || []).forEach((entita) => {
      const corsa = leggiCorsa(entita);
      if (corsa) elenco.push(corsa);
    });
    return elenco;
  }

  function prepara(url) {
    if (mappa) return Promise.resolve(mappa);
    if (mappaInCorso) return mappaInCorso;
    mappaInCorso = fetch(url || URL_MAPPA, { cache: 'default' })
      .then((risposta) => {
        if (!risposta.ok) throw new Error('Mappa treni ' + risposta.status);
        return risposta.json();
      })
      .then((dati) => {
        mappa = (dati && dati.fermate) || {};
        return mappa;
      })
      .finally(() => { mappaInCorso = null; });
    return mappaInCorso;
  }

  function caricaCorse() {
    if (corse && Date.now() - corseTs < DURATA_CACHE) return Promise.resolve(corse);
    if (feedInCorso) return feedInCorso;
    feedInCorso = fetch(URL_FEED, { cache: 'no-store', credentials: 'omit' })
      .then((risposta) => {
        if (!risposta.ok) throw new Error('Treni live ' + risposta.status);
        return risposta.json();
      })
      .then((dati) => {
        corse = indice(dati);
        corseTs = Date.now();
        return corse;
      })
      .finally(() => { feedInCorso = null; });
    return feedInCorso;
  }

  /**
   * Ritardo reale della tappa, se il feed contiene la stessa corsa.
   * Il confronto usa stazione di partenza, stazione di arrivo e orario di
   * partenza: basta questo per distinguere due treni nello stesso minuto.
   */
  function trova(elenco, tappa) {
    if (!mappa || !tappa) return null;
    const da = mappa[tappa.da] && mappa[tappa.da].rf;
    const a = mappa[tappa.a] && mappa[tappa.a].rf;
    if (!da || !a) return null;
    const partenza = secondiDa(tappa.partenza);
    if (partenza == null) return null;
    let migliore = null;
    elenco.forEach((corsa) => {
      let i = -1;
      let j = -1;
      corsa.fermate.forEach((fermata, indiceFermata) => {
        if (fermata.rf === da && i < 0) i = indiceFermata;
        if (i >= 0 && fermata.rf === a && j < 0) j = indiceFermata;
      });
      if (i < 0 || j <= i) return;
      const scartoOrario = distanzaOraria(corsa.fermate[i].orario, partenza);
      if (scartoOrario > TOLLERANZA) return;
      if (!migliore || scartoOrario < migliore.scartoOrario) {
        migliore = { corsa: corsa, i: i, j: j, scartoOrario: scartoOrario };
      }
    });
    if (!migliore) return null;
    const salita = migliore.corsa.fermate[migliore.i];
    const discesa = migliore.corsa.fermate[migliore.j];
    return {
      partenza: salita.ritardoPartenza,
      arrivo: discesa.ritardoArrivo,
      cancellata: salita.cancellata || discesa.cancellata,
      corsa: migliore.corsa.id,
      scartoOrario: migliore.scartoOrario
    };
  }

  async function perTappa(tappa) {
    if (!tappa || (tappa.tipo !== 1 && tappa.tipo !== 2)) return null;
    await prepara();
    const elenco = await caricaCorse();
    return trova(elenco, tappa);
  }

  function dimentica() {
    corse = null;
    corseTs = 0;
  }

  const API = {
    prepara: prepara,
    perTappa: perTappa,
    trova: trova,
    indice: indice,
    dimentica: dimentica
  };
  
  if (typeof window !== 'undefined') window.TreniLive = API;
  return API;
})(typeof window !== 'undefined' ? window : globalThis);

export default Modulo;
export const prepara = Modulo.prepara;
export const perTappa = Modulo.perTappa;
export const trova = Modulo.trova;
export const indice = Modulo.indice;
export const dimentica = Modulo.dimentica;
