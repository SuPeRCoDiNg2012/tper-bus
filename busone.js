import Tempo from './tempo.js';
import Rete from './rete.js';
const globale = typeof window !== 'undefined' ? window : globalThis;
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
  const FRESCHEZZA_MS = 120000;

  let mappaLinee = null;
  let mappaInCorso = null;
  let veicoli = [];
  let veicoliTs = 0;
  let veicoliLettoIl = 0;
  let veicoliInCorso = null;
  let corse = [];
  let corseTs = 0;
  let corseLettoIl = 0;
  let corseInCorso = null;
  const sospensioneVeicoli = Rete.creaSospensione({ soglia: 3, pausaMs: 60000 });
  const sospensioneCorse = Rete.creaSospensione({ soglia: 3, pausaMs: 60000 });

  function numero(valore) {
    if (valore == null || valore === '') return null;
    const n = Number(valore);
    return Number.isFinite(n) ? n : null;
  }

  // Secondi della giornata locale di Roma. I timestamp GTFS-RT sono epoch:
  // usarli con l'ora del telefono sbaglierebbe con un fuso diverso.
  function seconda(valore) {
    const n = numero(valore);
    if (n == null) return null;
    if (n > 86400 * 2) {
      return Tempo.secondiGiorno(n * 1000);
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
  // «14/» o «11A». La chiave toglie i suffissi non alfanumerici e, solo dopo
  // un numero, le lettere della variante: «Q», «A» e «C» restano linee vere.
  function chiaveLinea(nome) {
    const pulito = String(nome == null ? '' : nome)
      .toUpperCase()
      .replace(/\s+/g, '')
      .replace(/[^0-9A-Z]+$/g, '');
    const variante = /^(\d+)[A-Z]+$/.exec(pulito);
    return variante ? variante[1] : pulito;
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

  function secondiDaTesto(valore) {
    const trovato = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(String(valore == null ? '' : valore).trim());
    if (!trovato) return null;
    return Number(trovato[1]) * 3600 + Number(trovato[2]) * 60 + Number(trovato[3] || 0);
  }

  // BusOne/TPER pubblica le corse cancellate senza fermate, con solo
  // start_time: vanno tenute nell'indice per non perderle.
  function leggiCorsa(entita, linee) {
    const aggiornamento = entita && (entita.trip_update || entita.tripUpdate);
    if (!aggiornamento) return null;
    const trip = aggiornamento.trip || {};
    const relazione = trip.schedule_relationship || trip.scheduleRelationship ||
      aggiornamento.schedule_relationship || aggiornamento.scheduleRelationship;
    const cancellata = relazione === 'CANCELED' || relazione === 'Canceled' || relazione === 'CANCELLED';
    const fermate = (aggiornamento.stop_time_update || aggiornamento.stopTimeUpdate || []).map((stop) => {
      const arrivo = stop.arrival || null;
      const partenza = stop.departure || null;
      const arrivoSec = seconda(arrivo && arrivo.time);
      const partenzaSec = seconda(partenza && partenza.time);
      const ritardoArrivo = numero(arrivo && arrivo.delay);
      const ritardoPartenza = numero(partenza && partenza.delay);
      const relazione = stop.schedule_relationship != null ? stop.schedule_relationship
        : stop.scheduleRelationship;
      const cancellataStop = relazione === 'CANCELED' || relazione === 'SKIPPED';
      // Una fermata NO_DATA (o senza orario) resta nell'indice come stato
      // esplicito: non è un ritardo zero e non va persa nella corrispondenza.
      const noData = !cancellataStop &&
        (relazione === 'NO_DATA' || (arrivoSec == null && partenzaSec == null));
      const ritardoStop = ritardoArrivo != null ? ritardoArrivo
        : (ritardoPartenza != null ? ritardoPartenza : numero(aggiornamento.delay));
      return {
        id: normalizzaFermata(stop.stop_id != null ? stop.stop_id : stop.stopId),
        seq: numero(stop.stop_sequence != null ? stop.stop_sequence : stop.stopSequence),
        arrivoSec: arrivoSec != null ? arrivoSec : partenzaSec,
        partenzaSec: partenzaSec != null ? partenzaSec : arrivoSec,
        noData: noData,
        ritardo: noData ? null : ritardoStop,
        ritardoArrivo: noData ? null : ritardoArrivo,
        ritardoPartenza: noData ? null : ritardoPartenza,
        cancellata: cancellataStop
      };
    }).filter((stop) => stop.id && (stop.arrivoSec != null || stop.partenzaSec != null ||
      stop.noData || stop.cancellata));
    if (fermate.length < 2 && !cancellata) return null;
    const prima = fermate.filter((stop) => !stop.noData &&
      (stop.arrivoSec != null || stop.partenzaSec != null))[0] || null;
    const inizioTesto = secondiDaTesto(trip.start_time != null ? trip.start_time : trip.startTime);
    const inizioFermata = prima
      ? orarioTabella(prima.partenzaSec != null ? prima.partenzaSec : prima.arrivoSec, prima.ritardo)
      : null;
    return {
      id: trip.trip_id != null ? String(trip.trip_id)
        : (trip.tripId != null ? String(trip.tripId) : String((entita && entita.id) || '')),
      linea: lineaDaRoute(trip.route_id != null ? trip.route_id : trip.routeId, linee),
      cancellata: cancellata,
      fermate: fermate,
      capolinea: fermate.length ? fermate[fermate.length - 1].id : null,
      inizioCorsa: inizioTesto != null ? inizioTesto : inizioFermata,
      ritardo: numero(aggiornamento.delay),
      lettoIl: Tempo.adesso()
    };
  }

  function indiceCorse(dati, linee) {
    const perId = new Map();
    const previsioni = (corsa) => (corsa.fermate || []).filter((stop) =>
      stop && !stop.noData && (stop.arrivoSec != null || stop.partenzaSec != null)).length;
    ((dati && dati.entity) || []).forEach((entita) => {
      const corsa = leggiCorsa(entita, linee);
      if (!corsa) return;
      const esistente = perId.get(corsa.id);
      if (!esistente) { perId.set(corsa.id, corsa); return; }
      // Se la stessa corsa compare due volte, la versione programmata con le
      // fermate previste vince su quella cancellata o solo NO_DATA.
      if ((esistente.cancellata && !corsa.cancellata) ||
          (esistente.cancellata === corsa.cancellata &&
            (previsioni(corsa) > previsioni(esistente) ||
              (previsioni(corsa) === previsioni(esistente) &&
                corsa.fermate.length > esistente.fermate.length)))) {
        perId.set(corsa.id, corsa);
      }
    });
    return Array.from(perId.values());
  }

  /**
   * Ritardo a una fermata della corsa. Se il feed non lo dichiara lì, si
   * interpola tra la fermata nota prima e quella dopo; senza punti noti si
   * usa il ritardo generale della corsa, dichiarandolo stimato.
   */
  function ritardoFermata(corsa, indice) {
    if (!corsa || !Array.isArray(corsa.fermate) || indice < 0 || indice >= corsa.fermate.length) return null;
    const fermata = corsa.fermate[indice];
    if (!fermata || fermata.noData) return null;
    if (fermata.ritardo != null) {
      return { ritardo: Math.round(fermata.ritardo), stimato: false, fermata: fermata.id };
    }
    let prima = -1;
    let dopo = -1;
    for (let i = indice - 1; i >= 0; i -= 1) {
      if (corsa.fermate[i].ritardo != null) { prima = i; break; }
    }
    for (let i = indice + 1; i < corsa.fermate.length; i += 1) {
      if (corsa.fermate[i].ritardo != null) { dopo = i; break; }
    }
    let valore = null;
    if (prima >= 0 && dopo >= 0) {
      const a = corsa.fermate[prima].ritardo;
      const b = corsa.fermate[dopo].ritardo;
      const frazione = (indice - prima) / (dopo - prima);
      valore = a + (b - a) * frazione;
    } else if (prima >= 0) {
      valore = corsa.fermate[prima].ritardo;
    } else if (dopo >= 0) {
      valore = corsa.fermate[dopo].ritardo;
    } else if (corsa.ritardo != null) {
      valore = corsa.ritardo;
    }
    if (valore == null) return null;
    return { ritardo: Math.round(valore), stimato: true, fermata: fermata.id };
  }

  /**
   * Trova la corsa BusOne che corrisponde a un arrivo TPER.
   * `targetSec` è l'ora di tabella in secondi della giornata.
   * Il confronto usa l'orario di tabella (previsto meno ritardo), così una
   * corsa in ritardo di 10 minuti resta quella giusta. Il capolinea è
   * obbligatorio per non prendere il bus del verso opposto.
   */
  function incrociaDati(elencoVeicoli, elencoCorse, query) {
    const q = query || {};
    const linea = chiaveLinea(q.linea);
    const fermata = normalizzaFermata(q.fermataId);
    const target = numero(q.targetSec);
    const capolinea = q.capolineaId ? normalizzaFermata(q.capolineaId) : null;
    if (!linea || !fermata || target == null || !capolinea) return null;
    const adesso = numero(q.adessoMs) != null ? numero(q.adessoMs) : Tempo.adesso();
    const codiceCorsa = q.corsaId != null && q.corsaId !== '' ? String(q.corsaId)
      : (q.codiceCorsa != null && q.codiceCorsa !== '' ? String(q.codiceCorsa) : null);
    const inizio = numero(q.inizioCorsa);

    const candidati = [];
    (elencoCorse || []).forEach((corsa) => {
      if (!corsa || chiaveLinea(corsa.linea) !== linea) return;
      const fermateCorsa = Array.isArray(corsa.fermate) ? corsa.fermate : [];
      const prima = candidati.length;
      if (fermateCorsa.length && corsa.capolinea === capolinea) {
        let noDataTarget = null;
        fermateCorsa.forEach((stop, indice) => {
          if (stop.id !== fermata) return;
          if (stop.cancellata && !corsa.cancellata) return;
          if (stop.noData) {
            if (!noDataTarget) noDataTarget = { indice: indice };
            return;
          }
          const quando = stop.arrivoSec != null ? stop.arrivoSec : stop.partenzaSec;
          if (quando == null) return;
          const ritardoStop = stop.ritardo != null ? stop.ritardo : corsa.ritardo;
          const tabella = orarioTabella(quando, ritardoStop);
          const scarto = distanzaOraria(tabella, target);
          if (scarto > TOLLERANZA) return;
          candidati.push({
            corsa: corsa, indice: indice, scarto: scarto, tabella: tabella,
            scartoPredetto: distanzaOraria(quando, target)
          });
        });
        // La fermata è NO_DATA: la corsa si riconosce dall'inizio corsa o dal
        // codice, non dall'orario della fermata che il feed non dichiara.
        const giaTrovata = candidati.slice(prima).some((c) => c.corsa.id === corsa.id);
        if (!corsa.cancellata && noDataTarget && !giaTrovata) {
          const idEsatto = !!codiceCorsa && String(corsa.id) === codiceCorsa;
          let scarto = null;
          if (idEsatto) {
            scarto = inizio != null && corsa.inizioCorsa != null
              ? distanzaOraria(corsa.inizioCorsa, inizio) : 0;
          } else if (inizio != null && corsa.inizioCorsa != null) {
            scarto = distanzaOraria(corsa.inizioCorsa, inizio);
            if (scarto > TOLLERANZA) scarto = null;
          }
          if (scarto != null) {
            candidati.push({
              corsa: corsa, indice: noDataTarget.indice, scarto: scarto,
              tabella: null, scartoPredetto: null, noData: true
            });
          }
        }
      }
      if (candidati.length > prima || !corsa.cancellata) return;
      // Una corsa cancellata può arrivare senza fermate o con fermate parziali:
      // si riconosce dal codice corsa o da start_time contro inizioCorsa.
      const idEsatto = !!codiceCorsa && String(corsa.id) === codiceCorsa;
      let scarto = null;
      if (idEsatto) {
        scarto = inizio != null && corsa.inizioCorsa != null
          ? distanzaOraria(corsa.inizioCorsa, inizio) : 0;
      } else if (inizio != null && corsa.inizioCorsa != null) {
        scarto = distanzaOraria(corsa.inizioCorsa, inizio);
        if (scarto > 120) return;
      } else {
        return;
      }
      candidati.push({
        corsa: corsa, indice: -1, scarto: scarto,
        tabella: corsa.inizioCorsa != null ? corsa.inizioCorsa : null,
        scartoPredetto: scarto, senzaFermate: true
      });
    });
    if (!candidati.length) return null;
    // Il codice corsa, quando combacia, vince anche se l'orario è un po' diverso.
    let ammessi = candidati;
    if (codiceCorsa) {
      const esatti = candidati.filter((c) => String(c.corsa.id) === codiceCorsa);
      if (esatti.length === 1) ammessi = esatti;
    }
    ammessi.sort((a, b) => a.scarto - b.scarto || a.indice - b.indice);
    const migliore = ammessi[0];

    // Due corse diverse nella stessa finestra: l'ora non basta a dire quale
    // sia, quindi niente dato dell'altra corsa.
    const ambiguo = ammessi.some((c) =>
      c.corsa.id !== migliore.corsa.id && c.scarto <= migliore.scarto + AMBIGUITA);
    if (ambiguo) return null;

    const senzaFermate = !!migliore.senzaFermate || migliore.indice < 0 ||
      !migliore.corsa.fermate || !migliore.corsa.fermate.length;
    const noData = !!migliore.noData && !senzaFermate && !migliore.corsa.cancellata;
    const stop = senzaFermate ? null : migliore.corsa.fermate[migliore.indice];
    const datiSalita = (senzaFermate || noData) ? null : ritardoFermata(migliore.corsa, migliore.indice);
    const ritardo = (senzaFermate || noData) ? null : (datiSalita ? datiSalita.ritardo
      : (stop.ritardo != null ? stop.ritardo : migliore.corsa.ritardo));
    // Il veicolo deve essere quello della corsa scelta e avere una posizione
    // recente: un'assegnazione vecchia non è la posizione del bus adesso.
    // Una corsa cancellata o una fermata NO_DATA non mostrano un bus «live».
    const veicolo = (senzaFermate || migliore.corsa.cancellata || noData) ? null
      : ((elencoVeicoli || []).find((voce) => voce && voce.tripId &&
        voce.tripId === migliore.corsa.id && voce.ts != null &&
        Math.abs(adesso / 1000 - voce.ts) <= ETA_MASSIMA_VEICOLO) || null);

    // Fermata di discesa della tappa, se richiesta: il ritardo può cambiare
    // lungo il percorso. Senza una fermata successiva nel feed resta null.
    const fermataArrivo = q.fermataArrivoId || q.arrivoId || null;
    let datiArrivo = null;
    let indiceArrivo = -1;
    if (!senzaFermate && !noData && fermataArrivo != null && fermataArrivo !== '') {
      const cercata = normalizzaFermata(fermataArrivo);
      for (let i = migliore.indice + 1; i < migliore.corsa.fermate.length; i += 1) {
        if (migliore.corsa.fermate[i].id === cercata) { indiceArrivo = i; break; }
      }
      if (indiceArrivo >= 0) datiArrivo = ritardoFermata(migliore.corsa, indiceArrivo);
    }

    return {
      corsa: migliore.corsa.id,
      veicolo: veicolo,
      noData: noData,
      // `scarto` resta la distanza dall'orario previsto (compatibilità con i
      // chiamanti esistenti); l'incrocio usa `scartoOrario`, calcolato
      // sull'orario di tabella.
      scarto: noData ? null : migliore.scartoPredetto,
      scartoOrario: noData ? null : migliore.scarto,
      tabellaSec: noData ? null : migliore.tabella,
      ritardo: migliore.corsa.cancellata || noData ? null : (ritardo != null ? Math.round(ritardo) : null),
      ritardoStimato: !!(datiSalita && datiSalita.stimato),
      fermataArrivo: (fermataArrivo == null || noData) ? null : normalizzaFermata(fermataArrivo),
      ritardoArrivo: migliore.corsa.cancellata || noData ? null : (datiArrivo ? datiArrivo.ritardo : null),
      ritardoArrivoStimato: !noData && !!(datiArrivo && datiArrivo.stimato),
      indiceArrivo: noData ? -1 : indiceArrivo,
      cancellata: !!(migliore.corsa && migliore.corsa.cancellata),
      gps: !!veicolo,
      lettoIl: corseLettoIl || Tempo.adesso()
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
    return Rete.fetchConTimeout(url, opzioni, 8000);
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
    const adesso = Tempo.adesso();
    if (veicoliTs && adesso - veicoliTs < DURATA_VEICOLI && adesso >= veicoliTs) {
      return Promise.resolve(veicoli);
    }
    if (veicoliInCorso) return veicoliInCorso;
    if (!sospensioneVeicoli.ammessa(adesso)) {
      return veicoliTs ? Promise.resolve(veicoli) : Promise.reject(new Error('BusOne veicoli sospeso'));
    }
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
        veicoliTs = Tempo.adesso();
        veicoliLettoIl = veicoliTs;
        sospensioneVeicoli.riuscita();
        return veicoli;
      })
      .catch((errore) => {
        sospensioneVeicoli.fallita();
        // Il feed è già stato letto: meglio una posizione vecchia, purché
        // dichiarata, che tornare tutti alla stima dall'orario. Il chiamante
        // vede `fresco: false` e non la usa come live.
        if (veicoliTs) return veicoli;
        throw errore;
      })
      .finally(() => { veicoliInCorso = null; });
    return veicoliInCorso;
  }

  function caricaCorse(linee) {
    const adesso = Tempo.adesso();
    if (corseTs && adesso - corseTs < DURATA_CORSE && adesso >= corseTs) {
      return Promise.resolve(corse);
    }
    if (corseInCorso) return corseInCorso;
    if (!sospensioneCorse.ammessa(adesso)) {
      return corseTs ? Promise.resolve(corse) : Promise.reject(new Error('BusOne corse sospeso'));
    }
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
        Tempo.aggiornaDaFeed(dati && dati.header && dati.header.timestamp, 'busone');
        corse = indiceCorse(dati, linee);
        corseTs = Tempo.adesso();
        corseLettoIl = corseTs;
        sospensioneCorse.riuscita();
        return corse;
      })
      .catch((errore) => {
        sospensioneCorse.fallita();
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
    if (!linee) return { veicoli: [], corse: [], fresco: false, lettoIl: null };
    const esiti = await Promise.all([
      caricaVeicoli(linee).catch(() => veicoli),
      caricaCorse(linee).catch(() => corse)
    ]);
    const adesso = Tempo.adesso();
    return {
      veicoli: esiti[0] || [],
      corse: esiti[1] || [],
      // Oltre due minuti la posizione non è più "adesso": non si usa per
      // spostare un marker, si torna alla stima dichiarata dall'app. Anche le
      // corse devono essere fresche, altrimenti l'incrocio userebbe orari vecchi.
      fresco: !!veicoliTs && !!corseTs &&
        adesso - veicoliTs < FRESCHEZZA_MS && adesso - corseTs < FRESCHEZZA_MS &&
        adesso >= veicoliTs && adesso >= corseTs,
      // Le corse possono essere usate anche se il feed delle posizioni manca:
      // ritardi e cancellazioni non dipendono dal GPS.
      corseFresche: !!corseLettoIl && adesso - corseLettoIl < FRESCHEZZA_MS && adesso >= corseLettoIl,
      lettoIl: veicoliLettoIl && corseLettoIl ? Math.min(veicoliLettoIl, corseLettoIl) : null,
      etaVeicoli: veicoliLettoIl ? Math.max(0, Math.round((adesso - veicoliLettoIl) / 1000)) : null,
      etaCorse: corseLettoIl ? Math.max(0, Math.round((adesso - corseLettoIl) / 1000)) : null
    };
  }

  function dimentica() {
    mappaLinee = null;
    mappaInCorso = null;
    veicoli = [];
    veicoliTs = 0;
    veicoliLettoIl = 0;
    veicoliInCorso = null;
    corse = [];
    corseTs = 0;
    corseLettoIl = 0;
    corseInCorso = null;
    sospensioneVeicoli.dimentica();
    sospensioneCorse.dimentica();
  }

  
const API = { prepara, incrociaDati, orarioTabella, varianteAllaFermata };
if (typeof window !== 'undefined') window.BusOne = API;
export default API;
export { prepara, incrociaDati, orarioTabella, ritardoFermata, varianteAllaFermata, indiceVeicoli, indiceCorse, chiaveLinea, normalizzaFermata, seconda, dimentica };
