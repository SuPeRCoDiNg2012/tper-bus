import Tempo from './tempo.js';
import Rete from './rete.js';
const globale = typeof window !== 'undefined' ? window : globalThis;
const URL_FEED = 'https://proxy.busone.app/trenitalia/gtfs-rt/trip-updates.json';
  const URL_MAPPA = 'data/treni-rt.json';
  const TOLLERANZA = 180;      // secondi fra orario dell'app e orario del feed
  const AMBIGUITA = 120;       // due treni diversi più vicini non si distinguono
  const DURATA_CACHE = 60000;  // una lettura al minuto, non una per tappa
  const FRESCHEZZA_MS = 180000;
  const TIMEOUT_MS = 8000;

  let mappa = null;
  let mappaInCorso = null;
  let corse = null;
  let corseTs = 0;
  let corseLettoIl = 0;
  let feedInCorso = null;
  const sospensione = Rete.creaSospensione({ soglia: 3, pausaMs: 60000 });

  function numero(valore) {
    if (valore == null || valore === '') return null;
    const n = Number(valore);
    return Number.isFinite(n) ? n : null;
  }

  function secondiDa(orario) {
    if (orario == null || orario === '') return null;
    const n = Number(orario);
    if (!Number.isFinite(n)) return null;
    // I timestamp del feed sono epoch: si convertono nell'ora di Roma, non in
    // quella del telefono.
    if (n > 86400 * 2) {
      return Tempo.secondiGiorno(n * 1000);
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

  function numeroTreno(valore) {
    const trovato = String(valore == null ? '' : valore).match(/\d{1,6}/);
    return trovato ? trovato[0] : null;
  }

  /** Una corsa del feed, con orari di tabella e ritardi già normalizzati. */
  function leggiCorsa(entita) {
    const aggiornamento = entita && entita.tripUpdate;
    if (!aggiornamento || !Array.isArray(aggiornamento.stopTimeUpdate)) return null;
    const trip = aggiornamento.trip || {};
    const relazione = trip.scheduleRelationship || trip.schedule_relationship ||
      aggiornamento.scheduleRelationship || aggiornamento.schedule_relationship;
    const fermate = aggiornamento.stopTimeUpdate.map((stop) => {
      const arrivo = stop.arrival || null;
      const partenza = stop.departure || null;
      const ritardoArrivo = numero(arrivo && arrivo.delay) != null
        ? numero(arrivo.delay) : numero(partenza && partenza.delay);
      const ritardoPartenza = numero(partenza && partenza.delay) != null
        ? numero(partenza.delay) : numero(arrivo && arrivo.delay);
      const arrivoPrevisto = secondiDa(arrivo && arrivo.time);
      const partenzaPrevista = secondiDa(partenza && partenza.time);
      const orarioArrivo = arrivoPrevisto != null
        ? ((arrivoPrevisto - (ritardoArrivo || 0)) % 86400 + 86400) % 86400 : null;
      const orarioPartenza = partenzaPrevista != null
        ? ((partenzaPrevista - (ritardoPartenza || 0)) % 86400 + 86400) % 86400 : null;
      return {
        rf: normalizzaFermata(stop.stopId),
        orario: orarioPartenza != null ? orarioPartenza : orarioArrivo,
        orarioArrivo: orarioArrivo,
        ritardoArrivo: ritardoArrivo,
        ritardoPartenza: ritardoPartenza,
        cancellata: stop.scheduleRelationship === 'CANCELED' ||
          stop.scheduleRelationship === 'SKIPPED' ||
          stop.schedule_relationship === 'CANCELED' ||
          stop.schedule_relationship === 'SKIPPED'
      };
    }).filter((fermata) => fermata.rf && fermata.orario != null);
    if (fermate.length < 2) return null;
    const id = String(trip.tripId || trip.trip_id || (entita && entita.id) || '');
    return {
      id: id,
      numero: numeroTreno(trip.trainNumber || trip.numeroTreno || id),
      fermate: fermate,
      cancellata: relazione === 'CANCELED' || relazione === 'Canceled' || relazione === 'CANCELLED'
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
    mappaInCorso = Rete.fetchConTimeout(url || URL_MAPPA, { cache: 'default' }, TIMEOUT_MS)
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
    const adesso = Tempo.adesso();
    if (corse && adesso - corseTs < DURATA_CACHE && adesso >= corseTs) return Promise.resolve(corse);
    if (feedInCorso) return feedInCorso;
    if (!sospensione.ammessa(adesso)) {
      if (corse && adesso - corseTs < FRESCHEZZA_MS) return Promise.resolve(corse);
      return Promise.reject(new Error('Treni live sospeso'));
    }
    feedInCorso = Rete.fetchConTimeout(URL_FEED, { cache: 'no-store', credentials: 'omit' }, TIMEOUT_MS)
      .then((risposta) => {
        if (!risposta.ok) throw new Error('Treni live ' + risposta.status);
        return risposta.json();
      })
      .then((dati) => {
        Tempo.aggiornaDaFeed(dati && dati.header && dati.header.timestamp, 'treni');
        corse = indice(dati);
        corseTs = Tempo.adesso();
        corseLettoIl = corseTs;
        sospensione.riuscita();
        return corse;
      })
      .catch((errore) => {
        sospensione.fallita();
        if (corse && Tempo.adesso() - corseTs < FRESCHEZZA_MS) return corse;
        throw errore;
      })
      .finally(() => { feedInCorso = null; });
    return feedInCorso;
  }

  /**
   * Ritardo reale della tappa, se il feed contiene la stessa corsa.
   * Il confronto usa stazione di partenza, stazione di arrivo, orario di
   * tabella e, se disponibile, il numero del treno. Due treni diversi troppo
   * vicini sono ambigui: meglio nessun dato che quello di un altro treno.
   */
  function trova(elenco, tappa) {
    if (!mappa || !tappa) return null;
    const da = mappa[tappa.da] && mappa[tappa.da].rf;
    const a = mappa[tappa.a] && mappa[tappa.a].rf;
    if (!da || !a) return null;
    const partenza = secondiDa(tappa.partenza);
    if (partenza == null) return null;
    const numeroAtteso = numeroTreno(tappa.numeroTreno || tappa.corsaId || '');
    const candidati = [];
    (elenco || []).forEach((corsa) => {
      let i = -1;
      let j = -1;
      corsa.fermate.forEach((fermata, indiceFermata) => {
        if (fermata.rf === da && i < 0) i = indiceFermata;
        if (i >= 0 && fermata.rf === a && j < 0) j = indiceFermata;
      });
      if (i < 0 || j <= i) return;
      const scartoOrario = distanzaOraria(corsa.fermate[i].orario, partenza);
      if (scartoOrario > TOLLERANZA) return;
      if (numeroAtteso && corsa.numero && corsa.numero !== numeroAtteso) return;
      candidati.push({ corsa: corsa, i: i, j: j, scartoOrario: scartoOrario });
    });
    if (!candidati.length) return null;
    candidati.sort((x, y) => x.scartoOrario - y.scartoOrario);
    const migliore = candidati[0];
    const ambiguo = candidati.some((c) =>
      c.corsa.id !== migliore.corsa.id && c.scartoOrario <= migliore.scartoOrario + AMBIGUITA);
    if (ambiguo) return null;
    const salita = migliore.corsa.fermate[migliore.i];
    const discesa = migliore.corsa.fermate[migliore.j];
    return {
      partenza: salita.ritardoPartenza,
      arrivo: discesa.ritardoArrivo,
      cancellata: !!(migliore.corsa.cancellata || salita.cancellata || discesa.cancellata),
      corsa: migliore.corsa.id,
      numero: migliore.corsa.numero,
      scartoOrario: migliore.scartoOrario,
      lettoIl: corseLettoIl || null,
      fonte: 'treni'
    };
  }

  async function perTappa(tappa) {
    if (!tappa || (tappa.tipo !== 1 && tappa.tipo !== 2)) return null;
    await prepara();
    const elenco = await caricaCorse();
    const eta = corseLettoIl ? Tempo.adesso() - corseLettoIl : Infinity;
    if (eta > FRESCHEZZA_MS) return null;
    return trova(elenco, tappa);
  }

  function dimentica() {
    corse = null;
    corseTs = 0;
    corseLettoIl = 0;
    mappa = null;
    mappaInCorso = null;
    feedInCorso = null;
    sospensione.dimentica();
  }

  
const API = { perTappa };
if (typeof window !== 'undefined') window.Trenilive = API;
export default API;
export { prepara, perTappa, trova, indice, dimentica };
