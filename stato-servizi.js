/* Muovi Bologna — registro unico dello stato dei servizi esterni.
 *
 * Un HTTP 200 non basta: HelloBus può rispondere con una pagina di errore, un
 * feed può essere fermo da ore. Qui lo stato è uno solo per tutta l'app:
 * ok, degradato, vecchio, offline. La logica è pura, così i test non dipendono
 * dalla rete.
 */
const Modulo = (function (globale) {
  'use strict';

  const SERVIZI = [
    { id: 'hellobus', nome: 'Orari in tempo reale (HelloBus)', sogliaVecchio: 2 * 60000 },
    { id: 'tper', nome: 'Aggiornamenti TPER (BusOne)', sogliaVecchio: 5 * 60000, feed: 'trip' },
    { id: 'busone', nome: 'Posizioni dei bus (BusOne)', sogliaVecchio: 90 * 1000, feed: 'vehicle' },
    { id: 'treni', nome: 'Ritardi dei treni (ViaggiaTreno)', sogliaVecchio: 5 * 60000, feed: 'trip' },
    { id: 'push', nome: 'Notifiche ad app chiusa (Worker)', sogliaVecchio: 24 * 3600 * 1000 },
    { id: 'meteo', nome: 'Meteo (Open-Meteo)', sogliaVecchio: 30 * 60000 },
    { id: 'mappa', nome: 'Mappa (OpenFreeMap)', sogliaVecchio: 10 * 60000 },
    { id: 'piedi', nome: 'Percorsi a piedi (Valhalla)', sogliaVecchio: 10 * 60000 }
  ];

  // I tre feed che alimentano il tempo reale. Gli URL vivono qui per non
  // duplicarli tra pannello, verifica notturna e diagnostica di campo.
  const FEEDS = [
    {
      id: 'tper',
      nome: 'Aggiornamenti TPER',
      url: 'https://proxy.busone.app/tper/gtfs-rt/trip-updates.json',
      tipo: 'trip'
    },
    {
      id: 'treni',
      nome: 'Aggiornamenti Trenitalia',
      url: 'https://proxy.busone.app/trenitalia/gtfs-rt/trip-updates.json',
      tipo: 'trip'
    },
    {
      id: 'busone',
      nome: 'Posizioni BusOne',
      url: 'https://proxy.busone.app/tper/gtfs-rt/vehicle-positions.json',
      tipo: 'vehicle'
    }
  ];

  const NOMI = SERVIZI.reduce((acc, voce) => {
    acc[voce.id] = voce;
    return acc;
  }, {});

  function numero(valore) {
    if (valore == null || valore === '') return null;
    const n = Number(valore);
    return Number.isFinite(n) ? n : null;
  }

  function campo(oggetto, nomi) {
    if (!oggetto) return undefined;
    for (let i = 0; i < nomi.length; i += 1) {
      if (oggetto[nomi[i]] != null) return oggetto[nomi[i]];
    }
    return undefined;
  }

  /** Timestamp GTFS-RT: secondi, millisecondi o stringa ISO. */
  function timestampGtfs(valore) {
    const n = numero(valore);
    if (n != null && n > 0) {
      if (n > 1e12) return n;
      if (n > 1e9) return n * 1000;
    }
    if (typeof valore === 'string') {
      const t = Date.parse(valore);
      if (Number.isFinite(t)) return t;
    }
    return null;
  }

  function corsaValida(entita) {
    const aggiornamento = entita && (entita.tripUpdate || entita.trip_update);
    const trip = aggiornamento && aggiornamento.trip;
    const id = trip && campo(trip, ['tripId', 'trip_id', 'id']);
    const fermate = aggiornamento && campo(aggiornamento, ['stopTimeUpdate', 'stop_time_update']);
    return Boolean(aggiornamento && trip && id && Array.isArray(fermate));
  }

  function veicoloValido(entita) {
    const veicolo = entita && entita.vehicle;
    const posizione = veicolo && veicolo.position;
    const trip = veicolo && veicolo.trip;
    const tripId = trip && campo(trip, ['tripId', 'trip_id', 'id']);
    const lat = numero(posizione && posizione.latitude);
    const lon = numero(posizione && posizione.longitude);
    return Boolean(tripId) && lat != null && lon != null && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
  }

  /**
   * Analizza un feed GTFS-RT senza DOM e senza rete. Il risultato è già
   * pronto per il registro, il pannello e la verifica da riga di comando.
   * `meta` può contenere `http`, `date` e `lastModified` della risposta.
   */
  function analizzaFeed(id, dati, adesso, meta) {
    const def = NOMI[id] || {};
    const tipo = def.feed || (meta && meta.tipo) || null;
    const ora = Number.isFinite(Number(adesso)) ? Number(adesso) : Date.now();
    const risultato = {
      id: id,
      nome: def.nome || id,
      tipo: tipo,
      stato: 'ok',
      ok: true,
      motivo: '',
      entita: 0,
      valide: 0,
      scartate: 0,
      forma: null,
      timestamp: null,
      etaSec: null,
      fonteTempo: null,
      http: meta && meta.http != null ? Number(meta.http) : null
    };
    const problemi = [];
    const problema = (stato, motivo) => {
      if (stato === 'degradato' || (stato === 'vecchio' && risultato.stato === 'ok')) {
        risultato.stato = stato;
      }
      problemi.push(motivo);
    };

    if (!tipo) {
      problema('degradato', 'tipo di feed non riconosciuto');
      risultato.motivo = problemi.join('; ');
      risultato.ok = false;
      return risultato;
    }
    if (!dati || typeof dati !== 'object' || Array.isArray(dati)) {
      problema('degradato', 'radice JSON non valida');
      risultato.motivo = problemi.join('; ');
      risultato.ok = false;
      return risultato;
    }

    const entita = dati.entity;
    if (!Array.isArray(entita)) {
      problema('degradato', 'entity assente o non array');
    } else {
      risultato.entita = entita.length;
      risultato.valide = entita.filter(tipo === 'vehicle' ? veicoloValido : corsaValida).length;
      risultato.scartate = risultato.entita - risultato.valide;
      risultato.forma = {
        entita: risultato.entita,
        valide: risultato.valide,
        scartate: risultato.scartate
      };
      if (!risultato.entita) problema('degradato', 'feed vuoto');
      else if (!risultato.valide) problema('degradato', 'nessuna entità con forma GTFS-RT valida');
      else if (risultato.scartate > Math.max(1, Math.floor(risultato.entita * 0.25))) {
        problema('degradato', risultato.scartate + ' entità su ' + risultato.entita + ' scartate');
      }
    }

    const header = dati.header;
    const versione = campo(header, ['gtfs_realtime_version', 'gtfsRealtimeVersion']);
    if (!header || !versione) problema('degradato', 'header/versione GTFS-RT assente');

    let timestamp = timestampGtfs(campo(header, ['timestamp']));
    if (timestamp) risultato.fonteTempo = 'header.timestamp';

    // Le posizioni BusOne hanno anche il timestamp del singolo mezzo: se
    // l'header sparisce, resta una fonte utile per capire se il feed è fermo.
    if (!timestamp && tipo === 'vehicle' && Array.isArray(entita)) {
      entita.forEach((voce) => {
        const t = timestampGtfs(campo(voce && voce.vehicle, ['timestamp']));
        if (t && (!timestamp || t > timestamp)) timestamp = t;
      });
      if (timestamp) risultato.fonteTempo = 'vehicle.timestamp';
    }
    if (!timestamp && meta) {
      timestamp = timestampGtfs(meta.lastModified) || timestampGtfs(meta.date);
      if (timestamp) risultato.fonteTempo = meta.lastModified ? 'last-modified' : 'date';
    }
    if (!timestamp) {
      problema('degradato', 'timestamp di freschezza assente');
    } else {
      risultato.timestamp = new Date(timestamp).toISOString();
      risultato.etaSec = Math.round((ora - timestamp) / 1000);
      if (timestamp > ora + 5 * 60000) {
        problema('degradato', 'timestamp nel futuro');
      } else if (ora - timestamp > (def.sogliaVecchio || 5 * 60000)) {
        problema('vecchio', 'feed fermo da ' + risultato.etaSec + ' s');
      }
    }

    risultato.ok = risultato.stato === 'ok';
    risultato.motivo = problemi.join('; ');
    return risultato;
  }

  function crea() {
    return {};
  }

  function normalizzaStato(stato) {
    if (stato === 'ok' || stato === 'degradato' || stato === 'vecchio' || stato === 'offline') return stato;
    return 'offline';
  }

  function registra(registro, id, esito, adesso) {
    const r = registro || crea();
    const voce = esito || {};
    const quando = Number.isFinite(Number(voce.quando)) ? Number(voce.quando)
      : (Number.isFinite(Number(adesso)) ? Number(adesso) : Date.now());
    const precedente = r[id] || {};
    const ok = voce.ok === true;
    const stato = normalizzaStato(voce.stato || (ok ? 'ok' : 'offline'));
    r[id] = {
      stato: stato,
      ultimoSuccesso: ok ? quando : (precedente.ultimoSuccesso || null),
      ultimaProva: quando,
      latenza: Number.isFinite(Number(voce.latenza)) ? Math.max(0, Number(voce.latenza)) : null,
      errore: ok ? null : String(voce.errore || voce.nota || 'errore'),
      tentativi: ok ? 0 : (Number(precedente.tentativi) || 0) + 1,
      http: Number.isFinite(Number(voce.http)) ? Number(voce.http) : null,
      feed: voce.feed && typeof voce.feed === 'object' ? voce.feed : (precedente.feed || null)
    };
    return r[id];
  }

  function servizio(id) {
    return NOMI[id] || { id: id, nome: id, sogliaVecchio: 10 * 60000 };
  }

  function statoCorrente(registro, id, adesso) {
    const voce = registro && registro[id];
    if (!voce) return { id: id, nome: servizio(id).nome, stato: 'sconosciuto', eta: null };
    const ora = Number(adesso) || Date.now();
    const eta = voce.ultimoSuccesso != null ? Math.max(0, ora - voce.ultimoSuccesso) : null;
    let stato = voce.stato;
    // Un dato che non si aggiorna da troppo tempo non è "ok" solo perché
    // l'ultima risposta era verde.
    if (stato === 'ok' && eta != null && eta > servizio(id).sogliaVecchio) stato = 'vecchio';
    const prossimo = stato === 'offline' && voce.ultimaProva
      ? voce.ultimaProva + attesaRetry(voce.tentativi)
      : null;
    return {
      id: id,
      nome: servizio(id).nome,
      stato: stato,
      eta: eta,
      latenza: voce.latenza,
      errore: voce.errore,
      tentativi: voce.tentativi,
      prossimo: prossimo,
      ultimoSuccesso: voce.ultimoSuccesso,
      ultimaProva: voce.ultimaProva,
      feed: voce.feed || null
    };
  }

  function riepilogo(registro, adesso) {
    const voci = SERVIZI.map((voce) => statoCorrente(registro, voce.id, adesso));
    const stati = voci.map((voce) => voce.stato);
    let stato = 'ok';
    if (stati.indexOf('offline') !== -1) stato = 'offline';
    else if (stati.indexOf('degradato') !== -1) stato = 'degradato';
    else if (stati.indexOf('vecchio') !== -1) stato = 'vecchio';
    else if (stati.indexOf('sconosciuto') !== -1) stato = 'sconosciuto';
    return { stato: stato, voci: voci };
  }

  function etichetta(stato) {
    if (stato === 'ok') return 'online';
    if (stato === 'degradato') return 'degradato';
    if (stato === 'vecchio') return 'dato vecchio';
    if (stato === 'offline') return 'offline';
    return 'mai provato';
  }

  /** Attesa del prossimo tentativo: backoff esponenziale con tetto. */
  function attesaRetry(tentativi, base, massimo) {
    const n = Math.max(0, Math.floor(Number(tentativi) || 0));
    const b = Math.max(1000, Number(base) || 30000);
    const max = Math.max(b, Number(massimo) || 30 * 60000);
    return Math.min(max, b * Math.pow(2, Math.min(n, 8)));
  }

  function messaggio(riepilogoCorrente) {
    const r = riepilogoCorrente || {};
    if (r.stato === 'ok') return '';
    if (r.stato === 'offline') {
      return 'Un servizio esterno non risponde: restano orari programmati e dati già salvati.';
    }
    if (r.stato === 'degradato') return 'Un servizio risponde ma con dati non validi: i risultati possono essere stimati.';
    if (r.stato === 'vecchio') return 'Alcuni dati non si aggiornano da troppo tempo: controlla prima di partire.';
    return 'Stato dei servizi non ancora verificato.';
  }

  const API = {
    SERVIZI: SERVIZI,
    FEEDS: FEEDS,
    crea: crea,
    registra: registra,
    statoCorrente: statoCorrente,
    riepilogo: riepilogo,
    etichetta: etichetta,
    attesaRetry: attesaRetry,
    messaggio: messaggio,
    analizzaFeed: analizzaFeed
  };

  
  if (typeof window !== 'undefined') window.StatoServizi = API;
  return API;
})(typeof window !== 'undefined' ? window : globalThis);

export default Modulo;
export const SERVIZI = Modulo.SERVIZI;
export const FEEDS = Modulo.FEEDS;
export const crea = Modulo.crea;
export const registra = Modulo.registra;
export const statoCorrente = Modulo.statoCorrente;
export const riepilogo = Modulo.riepilogo;
export const etichetta = Modulo.etichetta;
export const attesaRetry = Modulo.attesaRetry;
export const messaggio = Modulo.messaggio;
export const analizzaFeed = Modulo.analizzaFeed;
