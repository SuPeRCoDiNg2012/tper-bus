/* Muovi Bologna — registro unico dello stato dei servizi esterni.
 *
 * Un HTTP 200 non basta: HelloBus può rispondere con una pagina di errore, un
 * feed può essere fermo da ore. Qui lo stato è uno solo per tutta l'app:
 * ok, degradato, vecchio, offline. La logica è pura, così i test non dipendono
 * dalla rete.
 */
(function (globale) {
  'use strict';

  const SERVIZI = [
    { id: 'hellobus', nome: 'Orari in tempo reale (HelloBus)', sogliaVecchio: 2 * 60000 },
    { id: 'busone', nome: 'Posizioni dei bus (BusOne)', sogliaVecchio: 90 * 1000 },
    { id: 'treni', nome: 'Ritardi dei treni (BusOne)', sogliaVecchio: 5 * 60000 },
    { id: 'push', nome: 'Notifiche ad app chiusa (Worker)', sogliaVecchio: 24 * 3600 * 1000 },
    { id: 'meteo', nome: 'Meteo (Open-Meteo)', sogliaVecchio: 30 * 60000 },
    { id: 'mappa', nome: 'Mappa (OpenFreeMap)', sogliaVecchio: 10 * 60000 },
    { id: 'osrm', nome: 'Percorsi a piedi (OSRM)', sogliaVecchio: 10 * 60000 }
  ];

  const NOMI = SERVIZI.reduce((acc, voce) => {
    acc[voce.id] = voce;
    return acc;
  }, {});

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
      http: Number.isFinite(Number(voce.http)) ? Number(voce.http) : null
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
      ultimaProva: voce.ultimaProva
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
    crea: crea,
    registra: registra,
    statoCorrente: statoCorrente,
    riepilogo: riepilogo,
    etichetta: etichetta,
    attesaRetry: attesaRetry,
    messaggio: messaggio
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else globale.StatoServizi = API;
})(typeof window !== 'undefined' ? window : globalThis);
