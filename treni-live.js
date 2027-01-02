import Tempo from './tempo.js';
import Rete from './rete.js';
const globale = typeof window !== 'undefined' ? window : globalThis;
  // ViaggiaTreno (andamentoTreno/partenze) passa dal Worker perché il sito
  // Trenitalia risponde solo in HTTP e senza CORS. Il feed BusOne resta solo
  // come ripiego se il Worker non è raggiungibile.
  const BASE_WORKER = 'https://muovi-bologna-push.zeno-astolfi12.workers.dev';
  const URL_CORSA = BASE_WORKER + '/treni-corsa';
  const URL_FEED = 'https://proxy.busone.app/trenitalia/gtfs-rt/trip-updates.json';
  const URL_MAPPA = 'data/treni-rt.json';
  const URL_INDICE = 'data/treni-corse.json';
  const TOLLERANZA = 180;      // secondi fra orario dell'app e orario del feed
  const AMBIGUITA = 120;       // due treni diversi più vicini non si distinguono
  const DURATA_CACHE = 60000;  // una lettura al minuto, non una per tappa
  const FRESCHEZZA_MS = 180000;
  const TIMEOUT_MS = 8000;

  let mappa = null;
  let mappaInCorso = null;
  let indiceStatico = null;
  let indiceStaticoInCorso = null;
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

  // Forma stabile del trip_id: il feed live aggiunge un hash di variante,
  // l'indice statico usa una coda diversa; la parte `N_0_N-N` è la stessa.
  function baseCorsa(valore) {
    const testo = String(valore == null ? '' : valore).replace(/^IT::VehicleJourney:[^:]+:/, '');
    const stabile = /^(\d+_\d+_\d+-\d+)/.exec(testo);
    if (stabile) return stabile[1];
    return testo.replace(/(\d+-\d+)-[0-9A-Z]+-\d+/g, '$1');
  }

  function servizioAttivo(indice, numeroServizio, giorno) {
    const servizio = indice && indice.servizi && indice.servizi[numeroServizio];
    if (!Array.isArray(servizio)) return false;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(giorno || ''));
    if (!m) return true;
    const data = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
    if (Number.isNaN(data.getTime())) return true;
    const n = Number(m[1] + m[2] + m[3]);
    const settimana = (data.getUTCDay() + 6) % 7;
    let attivo = (Number(servizio[0]) & (1 << settimana)) !== 0 &&
      n >= Number(servizio[1]) && n <= Number(servizio[2]);
    const eccezioni = indice.eccezioni && indice.eccezioni[String(n)];
    if (eccezioni) {
      if (Array.isArray(eccezioni.a) && eccezioni.a.indexOf(Number(numeroServizio)) !== -1) attivo = true;
      if (Array.isArray(eccezioni.r) && eccezioni.r.indexOf(Number(numeroServizio)) !== -1) attivo = false;
    }
    return attivo;
  }

  /** Una corsa del feed, con orari di tabella e ritardi già normalizzati. */
  function leggiCorsa(entita) {
    const aggiornamento = entita && (entita.tripUpdate || entita.trip_update);
    if (!aggiornamento) return null;
    const trip = aggiornamento.trip || {};
    const relazione = trip.scheduleRelationship || trip.schedule_relationship ||
      aggiornamento.scheduleRelationship || aggiornamento.schedule_relationship;
    const cancellata = relazione === 'CANCELED' || relazione === 'Canceled' || relazione === 'CANCELLED';
    const elencoStop = Array.isArray(aggiornamento.stopTimeUpdate) ? aggiornamento.stopTimeUpdate
      : (Array.isArray(aggiornamento.stop_time_update) ? aggiornamento.stop_time_update : []);
    const fermate = elencoStop.map((stop) => {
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
        rf: normalizzaFermata(stop.stopId != null ? stop.stopId : stop.stop_id),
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
    // Trenitalia dichiara la cancellazione totale senza stopTimeUpdate:
    // la corsa resta nell'indice con le fermate vuote.
    if (fermate.length < 2 && !cancellata) return null;
    const id = String(trip.tripId || trip.trip_id || (entita && entita.id) || '');
    return {
      id: id,
      numero: numeroTreno(trip.trainNumber || trip.numeroTreno || id),
      fermate: fermate,
      cancellata: cancellata
    };
  }

  function indice(dati) {
    const perId = new Map();
    ((dati && dati.entity) || []).forEach((entita) => {
      const corsa = leggiCorsa(entita);
      if (!corsa) return;
      const chiave = baseCorsa(corsa.id) || corsa.id;
      const esistente = perId.get(chiave);
      if (!esistente) { perId.set(chiave, corsa); return; }
      // Se la stessa corsa compare due volte, la versione programmata con le
      // fermate vince su quella cancellata o parziale.
      if ((esistente.cancellata && !corsa.cancellata) ||
          (esistente.cancellata === corsa.cancellata && corsa.fermate.length > esistente.fermate.length)) {
        perId.set(chiave, corsa);
      }
    });
    return Array.from(perId.values());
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

  function preparaIndice() {
    if (indiceStatico) return Promise.resolve(indiceStatico);
    if (indiceStaticoInCorso) return indiceStaticoInCorso;
    indiceStaticoInCorso = Rete.fetchConTimeout(URL_INDICE, { cache: 'default' }, TIMEOUT_MS)
      .then((risposta) => {
        if (!risposta.ok) throw new Error('Indice treni ' + risposta.status);
        return risposta.json();
      })
      .then((dati) => {
        indiceStatico = dati && dati.corse && typeof dati.corse === 'object' ? dati : null;
        return indiceStatico;
      })
      .finally(() => { indiceStaticoInCorso = null; });
    return indiceStaticoInCorso;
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
   * Trip_id dalla coppia di stazioni e dagli orari programmati. Serve solo
   * quando il feed dichiara cancellata una corsa senza fermate.
   */
  function corsaDaIndice(indice, tappa, da, a) {
    if (!indice || !indice.corse || !da || !a) return '';
    const elenco = indice.corse[da + '|' + a];
    if (!Array.isArray(elenco) || !elenco.length) return '';
    const partenza = secondiDa(tappa.partenza);
    if (partenza == null) return '';
    const arrivo = tappa.arrivo != null ? secondiDa(tappa.arrivo) : null;
    const giorno = tappa.giorno || Tempo.iso(Tempo.adesso());
    const candidati = [];
    elenco.forEach((riga) => {
      if (!Array.isArray(riga) || riga.length < 4) return;
      const quando = Number(riga[0]);
      const fine = Number(riga[1]);
      const tripId = String(riga[2] || '');
      if (!Number.isFinite(quando) || !tripId) return;
      if (!servizioAttivo(indice, Number(riga[3]), giorno)) return;
      const scarto = distanzaOraria(quando, partenza);
      if (scarto > TOLLERANZA) return;
      const scartoArrivo = arrivo != null && Number.isFinite(fine)
        ? distanzaOraria(fine, arrivo) : null;
      if (scartoArrivo != null && scartoArrivo > TOLLERANZA * 2) return;
      candidati.push({ id: baseCorsa(tripId), scarto: scarto, scartoArrivo: scartoArrivo });
    });
    if (!candidati.length) return '';
    candidati.sort((x, y) => x.scarto - y.scarto ||
      (x.scartoArrivo == null ? 9999 : x.scartoArrivo) -
      (y.scartoArrivo == null ? 9999 : y.scartoArrivo));
    if (arrivo == null) {
      const unici = new Set(candidati.map((voce) => voce.id));
      if (unici.size > 1) return '';
    }
    const migliore = candidati[0];
    const pari = candidati.some((c) => c.id !== migliore.id &&
      c.scarto === migliore.scarto &&
      (c.scartoArrivo == null || migliore.scartoArrivo == null || c.scartoArrivo === migliore.scartoArrivo));
    return pari ? '' : migliore.id;
  }

  /**
   * Ritardo reale della tappa, se il feed contiene la stessa corsa.
   * Il confronto usa stazione di partenza, stazione di arrivo, orario di
   * tabella e, se disponibile, il numero del treno. Due treni diversi troppo
   * vicini sono ambigui: meglio nessun dato che quello di un altro treno.
   * Una cancellazione totale senza fermate si riconosce dal trip_id noto o
   * dall'indice statico delle corse.
   */
  function trova(elenco, tappa, indiceCorseStatico) {
    if (!mappa || !tappa) return null;
    const da = mappa[tappa.da] && mappa[tappa.da].rf;
    const a = mappa[tappa.a] && mappa[tappa.a].rf;
    if (!da || !a) return null;
    const partenza = secondiDa(tappa.partenza);
    if (partenza == null) return null;
    const corsaAttesa = tappa.corsaId != null && tappa.corsaId !== '' ? String(tappa.corsaId) : '';
    // Solo il numero esplicito del treno filtra: corsaId può essere un trip_id
    // BusOne (es. 10083_0_1-...) e non deve scartare la corsa ViaggiaTreno.
    const numeroAtteso = numeroTreno(tappa.numeroTreno || '');
    const baseAttesa = corsaAttesa ? baseCorsa(corsaAttesa) : '';
    const idDaIndice = corsaAttesa ? '' : corsaDaIndice(indiceCorseStatico, tappa, da, a);
    const candidati = [];
    (elenco || []).forEach((corsa) => {
      if (!corsa) return;
      if (!Array.isArray(corsa.fermate) || corsa.fermate.length < 2) {
        if (!corsa.cancellata) return;
        const idCorsa = String(corsa.id || '');
        const baseFeed = baseCorsa(idCorsa);
        const esatta = !!corsaAttesa && (idCorsa === corsaAttesa || baseFeed === baseAttesa);
        if (!esatta && !(idDaIndice && baseFeed === idDaIndice)) return;
        candidati.push({ corsa: corsa, i: -1, j: -1, scartoOrario: 0, senzaFermate: true });
        return;
      }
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
    let ammessi = candidati;
    if (corsaAttesa) {
      const esatti = candidati.filter((c) => {
        const id = String(c.corsa.id || '');
        return id === corsaAttesa || baseCorsa(id) === baseAttesa;
      });
      if (esatti.length) ammessi = esatti;
    }
    ammessi.sort((x, y) => x.scartoOrario - y.scartoOrario);
    const migliore = ammessi[0];
    const ambiguo = ammessi.some((c) =>
      c.corsa.id !== migliore.corsa.id && c.scartoOrario <= migliore.scartoOrario + AMBIGUITA);
    if (ambiguo) return null;
    const salita = migliore.senzaFermate ? null : migliore.corsa.fermate[migliore.i];
    const discesa = migliore.senzaFermate ? null : migliore.corsa.fermate[migliore.j];
    return {
      partenza: salita ? salita.ritardoPartenza : 0,
      arrivo: discesa ? discesa.ritardoArrivo : 0,
      cancellata: !!(migliore.corsa.cancellata || (salita && salita.cancellata) || (discesa && discesa.cancellata)),
      corsa: migliore.corsa.id,
      numero: migliore.corsa.numero,
      scartoOrario: migliore.scartoOrario,
      lettoIl: corseLettoIl || null,
      fonte: 'treni'
    };
  }

  async function caricaCorsaViaggiaTreno(tappa) {
    const daVoce = mappa && mappa[tappa.da];
    const da = daVoce && daVoce.rf;
    const aVoce = mappa && mappa[tappa.a];
    const arrivo = aVoce && aVoce.rf;
    const partenza = secondiDa(tappa.partenza);
    if (!da || !arrivo || partenza == null) return null;
    const query = new URLSearchParams();
    query.set('da', 'S' + da);
    query.set('arrivo', 'S' + arrivo);
    query.set('partenza', String(partenza));
    if (tappa.linea) query.set('linea', String(tappa.linea));
    if (tappa.numeroTreno) query.set('numero', String(tappa.numeroTreno).replace(/[^0-9]/g, ''));
    const risposta = await Rete.fetchConTimeout(URL_CORSA + '?' + query.toString(), {
      cache: 'no-store',
      credentials: 'omit'
    }, TIMEOUT_MS);
    if (!risposta.ok) return null;
    const dati = await risposta.json();
    const corsa = dati && dati.corsa;
    if (!corsa || !Array.isArray(corsa.fermate) || corsa.fermate.length < 2) return null;
    return [corsa];
  }

  async function perTappa(tappa) {
    if (!tappa || (tappa.tipo !== 1 && tappa.tipo !== 2)) return null;
    await prepara();
    // Prima ViaggiaTreno: andamentoTreno dal Worker, agganciato alla tappa
    // per stazione di partenza, orario e (se presente) linea.
    try {
      const elencoVt = await caricaCorsaViaggiaTreno(tappa);
      if (elencoVt) {
        const trovatoVt = trova(elencoVt, tappa);
        if (trovatoVt) {
          trovatoVt.fonte = 'viaggiatreno';
          return trovatoVt;
        }
      }
    } catch (errore) { /* si prova il ripiego BusOne */ }
    const elenco = await caricaCorse();
    const eta = corseLettoIl ? Tempo.adesso() - corseLettoIl : Infinity;
    if (eta > FRESCHEZZA_MS) return null;
    const trovato = trova(elenco, tappa);
    if (trovato || tappa.corsaId) return trovato;
    // Solo una cancellazione totale senza fermate richiede l'indice statico:
    // senza, non si saprebbe a quale tappa associare il trip_id.
    const cancellataSenzaFermate = (elenco || []).some((corsa) => corsa &&
      corsa.cancellata && (!Array.isArray(corsa.fermate) || corsa.fermate.length < 2));
    if (!cancellataSenzaFermate) return null;
    try {
      const indiceCorseStatico = await preparaIndice();
      return trova(elenco, tappa, indiceCorseStatico);
    } catch (errore) {
      return null;
    }
  }

  function dimentica() {
    corse = null;
    corseTs = 0;
    corseLettoIl = 0;
    mappa = null;
    mappaInCorso = null;
    indiceStatico = null;
    indiceStaticoInCorso = null;
    feedInCorso = null;
    sospensione.dimentica();
  }

  
const API = { perTappa };
if (typeof window !== 'undefined') window.Trenilive = API;
export default API;
export { prepara, perTappa, trova, indice, dimentica, baseCorsa };
