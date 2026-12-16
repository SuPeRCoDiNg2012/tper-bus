/* Muovi Bologna — bus in tempo reale da BusOne
 * BusOne pubblica per TPER due feed GTFS-RT aperti (CORS, nessuna chiave):
 * le posizioni dei veicoli e gli aggiornamenti per fermata. Qui si leggono
 * tutti i veicoli e tutte le corse, si traducono i route_id interni nei nomi
 * di linea TPER e si cerca la stessa corsa che l'app conosce da HelloBus.
 * L'incrocio usa fermata, linea, orario previsto e capolinea: se non basta,
 * meglio nessun GPS che il GPS di un altro bus.
 */
const Modulo = (function (globale) {
  'use strict';

  const URL_VEICOLI = 'https://proxy.busone.app/tper/gtfs-rt/vehicle-positions.json';
  const URL_CORSE = 'https://proxy.busone.app/tper/gtfs-rt/trip-updates.json';
  const URL_LINEE = 'data/busone-linee.json';
  const DURATA_VEICOLI = 25000;  // le posizioni cambiano in pochi secondi
  const DURATA_CORSE = 60000;    // gli aggiornamenti per fermata sono più stabili
  const TOLLERANZA = 420;        // secondi fra l'ora TPER e quella BusOne
  const ETA_MASSIMA_VEICOLO = 150; // oltre, quella posizione non è più "adesso"
  const AMBIGUITA = 120;           // due corse più vicine di così non si distinguono
  // Per il nome della variante serve più prudenza: una corsa in ritardo non
  // deve prendere il posto di quella successiva. Due minuti bastano per
  // l'orario previsto, non per un ritardo lungo.
  const TOLLERANZA_VARIANTE = 120;
  // Due varianti dentro la stessa finestra non si distinguono: resta la base.
  const AMBIGUITA_VARIANTE = TOLLERANZA_VARIANTE;

  let mappaLinee = null;
  let mappaInCorso = null;
  let veicoli = [];
  let veicoliTs = 0;
  let veicoliInCorso = null;
  let corse = [];
  let corseTs = 0;
  let corseInCorso = null;

  function numero(valore) {
    if (valore == null || valore === '') return null;
    const n = Number(valore);
    return Number.isFinite(n) ? n : null;
  }

  // Secondi della giornata locale. I timestamp GTFS-RT sono epoch: per
  // confrontarli con l'orario di HelloBus serve l'ora del telefono.
  function seconda(valore) {
    const n = numero(valore);
    if (n == null) return null;
    if (n > 86400 * 2) {
      const data = new Date(n * 1000);
      return data.getHours() * 3600 + data.getMinutes() * 60 + data.getSeconds();
    }
    return ((Math.round(n) % 86400) + 86400) % 86400;
  }

  // Le fermate TPER hanno lo stesso identificativo nei due dataset, ma BusOne
  // aggiunge un prefisso di bacino: `f` a Ferrara (f600242 → 600242), `b` a
  // Bologna (b2 → 2).
  function normalizzaFermata(valore) {
    return String(valore == null ? '' : valore).trim().replace(/^[fb](?=\d)/i, '');
  }

  // 13 e 13A sono varianti della stessa linea; anche BusOne usa nomi come
  // «14/» o «11A». La chiave toglie suffissi non alfanumerici e la lettera
  // finale, come già fa la mappa per gli arrivi.
  function chiaveLinea(nome) {
    return String(nome == null ? '' : nome)
      .toUpperCase()
      .replace(/\s+/g, '')
      .replace(/[^0-9A-Z]+$/g, '')
      .replace(/[A-Z]$/g, '');
  }

  function distanzaOraria(a, b) {
    const d = Math.abs(a - b) % 86400;
    return d > 43200 ? 86400 - d : d;
  }

  // BusOne dà l'ora prevista, ritardo compreso. Togliendo il ritardo si
  // torna all'orario di tabella, quello che usa l'app per le corse programmate.
  function orarioTabella(previsto, ritardo) {
    const p = numero(previsto);
    if (p == null) return null;
    const r = numero(ritardo);
    return ((p - (r == null ? 0 : r)) % 86400 + 86400) % 86400;
  }

  function lineaDaRoute(routeId, linee) {
    if (!routeId || !linee) return null;
    return linee[routeId] || null;
  }

  function leggiVeicolo(entita, linee) {
    const veicolo = entita && entita.vehicle;
    const posizione = veicolo && veicolo.position;
    if (!posizione) return null;
    const lat = numero(posizione.latitude);
    const lon = numero(posizione.longitude);
    if (lat == null || lon == null || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
    const trip = veicolo.trip || {};
    return {
      id: String((veicolo.vehicle && veicolo.vehicle.id) || (entita && entita.id) || ''),
      tripId: trip.trip_id == null ? null : String(trip.trip_id),
      linea: lineaDaRoute(trip.route_id, linee),
      lat: lat,
      lon: lon,
      ts: numero(veicolo.timestamp)
    };
  }

  function indiceVeicoli(dati, linee) {
    const elenco = [];
    ((dati && dati.entity) || []).forEach((entita) => {
      const veicolo = leggiVeicolo(entita, linee);
      if (veicolo) elenco.push(veicolo);
    });
    return elenco;
  }

  function leggiCorsa(entita, linee) {
    const aggiornamento = entita && entita.trip_update;
    if (!aggiornamento) return null;
    const trip = aggiornamento.trip || {};
    const fermate = (aggiornamento.stop_time_update || []).map((stop) => {
      const arrivo = stop.arrival || null;
      const partenza = stop.departure || null;
      const arrivoSec = seconda(arrivo && arrivo.time);
      const partenzaSec = seconda(partenza && partenza.time);
      return {
        id: normalizzaFermata(stop.stop_id),
        seq: numero(stop.stop_sequence),
        arrivoSec: arrivoSec != null ? arrivoSec : partenzaSec,
        partenzaSec: partenzaSec != null ? partenzaSec : arrivoSec,
        ritardo: numero(arrivo && arrivo.delay) != null
          ? numero(arrivo && arrivo.delay)
          : (numero(partenza && partenza.delay) != null
            ? numero(partenza && partenza.delay)
            : numero(aggiornamento.delay)),
        cancellata: stop.schedule_relationship === 'CANCELED' ||
          stop.schedule_relationship === 'SKIPPED'
      };
    }).filter((stop) => stop.id && (stop.arrivoSec != null || stop.partenzaSec != null));
    if (fermate.length < 2) return null;
    return {
      id: trip.trip_id == null ? String((entita && entita.id) || '') : String(trip.trip_id),
      linea: lineaDaRoute(trip.route_id, linee),
      cancellata: trip.schedule_relationship === 'CANCELED',
      fermate: fermate,
      capolinea: fermate[fermate.length - 1].id,
      ritardo: numero(aggiornamento.delay)
    };
  }

  function indiceCorse(dati, linee) {
    const elenco = [];
    ((dati && dati.entity) || []).forEach((entita) => {
      const corsa = leggiCorsa(entita, linee);
      if (corsa) elenco.push(corsa);
    });
    return elenco;
  }

  /**
   * Trova la corsa BusOne che corrisponde a un arrivo TPER.
   * `targetSec` è l'ora prevista dall'app in secondi della giornata.
   * Il capolinea è obbligatorio: senza, la stessa linea nel senso opposto
   * passerebbe dalla stessa fermata e il GPS sarebbe quello di un altro bus.
   */
  function incrociaDati(elencoVeicoli, elencoCorse, query) {
    const q = query || {};
    const linea = chiaveLinea(q.linea);
    const fermata = normalizzaFermata(q.fermataId);
    const target = numero(q.targetSec);
    const capolinea = q.capolineaId ? normalizzaFermata(q.capolineaId) : null;
    if (!linea || !fermata || target == null || !capolinea) return null;
    const adesso = numero(q.adessoMs) != null ? numero(q.adessoMs) : Date.now();

    const candidati = [];
    (elencoCorse || []).forEach((corsa) => {
      if (!corsa || corsa.cancellata || chiaveLinea(corsa.linea) !== linea) return;
      if (corsa.capolinea !== capolinea) return;
      corsa.fermate.forEach((stop, indice) => {
        if (stop.id !== fermata || stop.cancellata) return;
        const quando = stop.arrivoSec != null ? stop.arrivoSec : stop.partenzaSec;
        if (quando == null) return;
        const scarto = distanzaOraria(quando, target);
        if (scarto <= TOLLERANZA) candidati.push({ corsa: corsa, indice: indice, scarto: scarto });
      });
    });
    if (!candidati.length) return null;
    // L'ora più vicina vince; a pari orario la fermata prima nella corsa.
    candidati.sort((a, b) => a.scarto - b.scarto || a.indice - b.indice);
    const migliore = candidati[0];

    // Due corse diverse nella stessa finestra: l'ora non basta a dire quale
    // sia, quindi niente GPS e niente ritardo dell'altra corsa.
    const ambiguo = candidati.some((c) =>
      c.corsa.id !== migliore.corsa.id && c.scarto <= migliore.scarto + AMBIGUITA);
    if (ambiguo) return null;

    const stop = migliore.corsa.fermate[migliore.indice];
    // Il veicolo deve essere quello della corsa scelta e avere una posizione
    // recente: un'assegnazione vecchia non è la posizione del bus adesso.
    const veicolo = (elencoVeicoli || []).find((voce) => voce && voce.tripId &&
      voce.tripId === migliore.corsa.id && voce.ts != null &&
      Math.abs(adesso / 1000 - voce.ts) <= ETA_MASSIMA_VEICOLO) || null;
    return {
      corsa: migliore.corsa.id,
      veicolo: veicolo,
      scarto: migliore.scarto,
      ritardo: stop.ritardo != null ? stop.ritardo : migliore.corsa.ritardo,
      gps: !!veicolo
    };
  }

  /**
   * Nome della variante per una corsa programmata. `elenco` contiene le
   * fermate BusOne della fermata: { base, variante, sec, capolinea }.
   * Restituisce null se non c'è una corrispondenza sicura.
   */
  function varianteAllaFermata(elenco, query) {
    const q = query || {};
    const base = chiaveLinea(q.linea);
    const target = numero(q.targetSec);
    const cap = q.capolineaId ? normalizzaFermata(q.capolineaId) : null;
    if (!base || target == null) return null;
    let migliore = null;
    (elenco || []).forEach((voce) => {
      if (!voce || chiaveLinea(voce.base) !== base) return;
      if (cap && voce.capolinea && voce.capolinea !== cap) return;
      const scarto = distanzaOraria(voce.sec, target);
      if (scarto > TOLLERANZA_VARIANTE) return;
      if (!migliore || scarto < migliore.scarto) migliore = { voce: voce, scarto: scarto };
    });
    if (!migliore) return null;
    const ambiguo = (elenco || []).some((voce) => voce.variante !== migliore.voce.variante &&
      chiaveLinea(voce.base) === base && (!cap || !voce.capolinea || voce.capolinea === cap) &&
      distanzaOraria(voce.sec, target) <= migliore.scarto + AMBIGUITA_VARIANTE);
    return ambiguo ? null : migliore.voce.variante;
  }

  function chiedi(url, opzioni) {
    const controllore = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controllore ? setTimeout(() => controllore.abort(), 8000) : null;
    return fetch(url, Object.assign({}, opzioni || {}, {
      signal: controllore ? controllore.signal : undefined
    })).finally(() => { if (timer) clearTimeout(timer); });
  }

  function preparaLinee() {
    if (mappaLinee) return Promise.resolve(mappaLinee);
    if (mappaInCorso) return mappaInCorso;
    mappaInCorso = chiedi(URL_LINEE, { cache: 'default' })
      .then((risposta) => {
        if (!risposta.ok) throw new Error('Linee BusOne ' + risposta.status);
        return risposta.json();
      })
      .then((dati) => {
        mappaLinee = (dati && dati.linee) || {};
        return mappaLinee;
      })
      .finally(() => { mappaInCorso = null; });
    return mappaInCorso;
  }

  function caricaVeicoli(linee) {
    if (veicoliTs && Date.now() - veicoliTs < DURATA_VEICOLI) return Promise.resolve(veicoli);
    if (veicoliInCorso) return veicoliInCorso;
    veicoliInCorso = chiedi(URL_VEICOLI, {
      cache: 'no-store',
      credentials: 'omit',
      headers: { 'X-BusOne-Client': 'muovi-bologna', 'X-BusOne-Use': 'personal' }
    })
      .then((risposta) => {
        if (!risposta.ok) throw new Error('Veicoli BusOne ' + risposta.status);
        return risposta.json();
      })
      .then((dati) => {
        veicoli = indiceVeicoli(dati, linee);
        veicoliTs = Date.now();
        return veicoli;
      })
      .catch((errore) => {
        // Il feed è già stato letto: meglio una posizione di mezzo minuto fa
        // che tornare tutti alla stima dall'orario. L'età resta dichiarata.
        if (veicoliTs) return veicoli;
        throw errore;
      })
      .finally(() => { veicoliInCorso = null; });
    return veicoliInCorso;
  }

  function caricaCorse(linee) {
    if (corseTs && Date.now() - corseTs < DURATA_CORSE) return Promise.resolve(corse);
    if (corseInCorso) return corseInCorso;
    corseInCorso = chiedi(URL_CORSE, {
      cache: 'no-store',
      credentials: 'omit',
      headers: { 'X-BusOne-Client': 'muovi-bologna', 'X-BusOne-Use': 'personal' }
    })
      .then((risposta) => {
        if (!risposta.ok) throw new Error('Corse BusOne ' + risposta.status);
        return risposta.json();
      })
      .then((dati) => {
        corse = indiceCorse(dati, linee);
        corseTs = Date.now();
        return corse;
      })
      .catch((errore) => {
        if (corseTs) return corse;
        throw errore;
      })
      .finally(() => { corseInCorso = null; });
    return corseInCorso;
  }

  async function prepara() {
    let linee = null;
    try {
      linee = await preparaLinee();
    } catch (errore) {
      linee = null;   // senza i nomi delle linee non si può incrociare nulla
    }
    if (!linee) return { veicoli: [], corse: [], fresco: false };
    const esiti = await Promise.all([
      caricaVeicoli(linee).catch(() => veicoli),
      caricaCorse(linee).catch(() => corse)
    ]);
    return {
      veicoli: esiti[0] || [],
      corse: esiti[1] || [],
      // Oltre due minuti la posizione non è più "adesso": non si usa per
      // spostare un marker, si torna alla stima dichiarata dall'app. Anche le
      // corse devono essere fresche, altrimenti l'incrocio userebbe orari vecchi.
      fresco: !!veicoliTs && !!corseTs &&
        Date.now() - veicoliTs < 120000 && Date.now() - corseTs < 120000
    };
  }

  const API = {
    prepara: prepara,
    incrociaDati: incrociaDati,
    orarioTabella: orarioTabella,
    varianteAllaFermata: varianteAllaFermata,
    indiceVeicoli: indiceVeicoli,
    indiceCorse: indiceCorse,
    chiaveLinea: chiaveLinea,
    normalizzaFermata: normalizzaFermata,
    seconda: seconda
  };
  
  if (typeof window !== 'undefined') window.BusOne = API;
  return API;
})(typeof window !== 'undefined' ? window : globalThis);

export default Modulo;
export const prepara = Modulo.prepara;
export const incrociaDati = Modulo.incrociaDati;
export const orarioTabella = Modulo.orarioTabella;
export const varianteAllaFermata = Modulo.varianteAllaFermata;
export const indiceVeicoli = Modulo.indiceVeicoli;
export const indiceCorse = Modulo.indiceCorse;
export const chiaveLinea = Modulo.chiaveLinea;
export const normalizzaFermata = Modulo.normalizzaFermata;
export const seconda = Modulo.seconda;
