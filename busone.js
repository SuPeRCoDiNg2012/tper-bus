/* Muovi Bologna — bus in tempo reale da BusOne
 * BusOne pubblica per TPER due feed GTFS-RT aperti (CORS, nessuna chiave):
 * le posizioni dei veicoli e gli aggiornamenti per fermata. Qui si leggono
 * tutti i veicoli e tutte le corse, si traducono i route_id interni nei nomi
 * di linea TPER e si cerca la stessa corsa che l'app conosce da HelloBus.
 * L'incrocio usa fermata, linea, orario previsto e capolinea: se non basta,
 * meglio nessun GPS che il GPS di un altro bus.
 */
(function (globale) {
  'use strict';

  const URL_VEICOLI = 'https://proxy.busone.app/tper/gtfs-rt/vehicle-positions.json';
  const URL_CORSE = 'https://proxy.busone.app/tper/gtfs-rt/trip-updates.json';
  const URL_LINEE = 'data/busone-linee.json';
  const DURATA_VEICOLI = 25000;  // le posizioni cambiano in pochi secondi
  const DURATA_CORSE = 60000;    // gli aggiornamenti per fermata sono più stabili
  const TOLLERANZA = 420;        // secondi fra l'ora TPER e quella BusOne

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
    const routeId = trip.route_id || null;
    return {
      id: String((veicolo.vehicle && veicolo.vehicle.id) || (entita && entita.id) || ''),
      label: (veicolo.vehicle && (veicolo.vehicle.label || veicolo.vehicle.id)) || '',
      tripId: trip.trip_id == null ? null : String(trip.trip_id),
      routeId: routeId,
      linea: lineaDaRoute(routeId, linee),
      direzione: numero(trip.direction_id),
      startTime: trip.start_time || null,
      startDate: trip.start_date || null,
      lat: lat,
      lon: lon,
      bearing: numero(posizione.bearing),
      speed: numero(posizione.speed),
      stopId: normalizzaFermata(veicolo.stop_id),
      stopSequence: numero(veicolo.current_stop_sequence),
      stato: veicolo.current_status || '',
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
    const routeId = trip.route_id || null;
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
      routeId: routeId,
      linea: lineaDaRoute(routeId, linee),
      direzione: numero(trip.direction_id),
      startTime: trip.start_time || null,
      startDate: trip.start_date || null,
      vehicleId: (aggiornamento.vehicle && aggiornamento.vehicle.id) || null,
      fermate: fermate,
      capolinea: fermate[fermate.length - 1].id,
      ritardo: numero(aggiornamento.delay),
      ts: numero(aggiornamento.timestamp)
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
   * `capolineaId` restringe alle corse che finiscono dove finisce quella TPER:
   * è ciò che distingue due passaggi della stessa linea nello stesso minuto.
   */
  function incrociaDati(elencoVeicoli, elencoCorse, query) {
    const q = query || {};
    const linea = chiaveLinea(q.linea);
    const fermata = normalizzaFermata(q.fermataId);
    const target = numero(q.targetSec);
    if (!linea || !fermata || target == null) return null;
    const tolleranza = numero(q.tolleranza) != null ? numero(q.tolleranza) : TOLLERANZA;
    const capolinea = q.capolineaId ? normalizzaFermata(q.capolineaId) : null;

    function cerca(conCapolinea) {
      let migliore = null;
      (elencoCorse || []).forEach((corsa) => {
        if (!corsa || chiaveLinea(corsa.linea) !== linea) return;
        if (conCapolinea && capolinea && corsa.capolinea !== capolinea) return;
        corsa.fermate.forEach((stop, indice) => {
          if (stop.id !== fermata || stop.cancellata) return;
          const quando = stop.arrivoSec != null ? stop.arrivoSec : stop.partenzaSec;
          if (quando == null) return;
          const scarto = distanzaOraria(quando, target);
          if (scarto > tolleranza) return;
          // Un mezzo già localizzato vale più di uno senza posizione; a pari
          // orario una fermata intermedia è più probabile del capolinea.
          const veicolo = (elencoVeicoli || []).find((voce) =>
            voce.tripId && corsa.id && voce.tripId === corsa.id) || null;
          const peso = scarto + (veicolo ? 0 : 90) +
            (indice >= corsa.fermate.length - 1 ? 60 : 0);
          if (!migliore || peso < migliore.peso) {
            migliore = {
              corsa: corsa,
              fermata: stop,
              indice: indice,
              veicolo: veicolo,
              scarto: scarto,
              peso: peso
            };
          }
        });
      });
      return migliore;
    }

    // Se il capolinea TPER è noto, una corsa che finisce altrove è un'altra
    // corsa: non si ripiega su un incrocio più debole solo per avere un GPS.
    const trovato = cerca(!!capolinea);
    if (!trovato) return null;
    return {
      linea: trovato.corsa.linea,
      corsa: trovato.corsa.id,
      veicolo: trovato.veicolo,
      fermata: trovato.fermata,
      indice: trovato.indice,
      scarto: trovato.scarto,
      arrivoSec: trovato.fermata.arrivoSec != null
        ? trovato.fermata.arrivoSec
        : trovato.fermata.partenzaSec,
      targetSec: target,
      ritardo: trovato.fermata.ritardo != null
        ? trovato.fermata.ritardo
        : trovato.corsa.ritardo,
      gps: !!trovato.veicolo
    };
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
    if (!linee) return { veicoli: [], corse: [], linee: {}, aggiornato: 0, fresco: false };
    const esiti = await Promise.all([
      caricaVeicoli(linee).catch(() => veicoli),
      caricaCorse(linee).catch(() => corse)
    ]);
    return {
      veicoli: esiti[0] || [],
      corse: esiti[1] || [],
      linee: linee,
      aggiornato: veicoliTs,
      // Oltre due minuti la posizione non è più "adesso": non si usa per
      // spostare un marker, si torna alla stima dichiarata dall'app. Anche le
      // corse devono essere fresche, altrimenti l'incrocio userebbe orari vecchi.
      fresco: !!veicoliTs && !!corseTs &&
        Date.now() - veicoliTs < 120000 && Date.now() - corseTs < 120000
    };
  }

  function incrocia(query) {
    return incrociaDati(veicoli, corse, query);
  }

  function dimentica() {
    veicoli = [];
    veicoliTs = 0;
    corse = [];
    corseTs = 0;
  }

  globale.BusOne = {
    prepara: prepara,
    incrocia: incrocia,
    incrociaDati: incrociaDati,
    indiceVeicoli: indiceVeicoli,
    indiceCorse: indiceCorse,
    chiaveLinea: chiaveLinea,
    normalizzaFermata: normalizzaFermata,
    seconda: seconda,
    dimentica: dimentica
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = globale.BusOne;
})(typeof window !== 'undefined' ? window : globalThis);
