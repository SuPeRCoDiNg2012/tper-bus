/* Muovi Bologna — funzioni pure per le migliorie del viaggio.
 *
 * Il modulo non tocca il DOM e non legge storage: riceve snapshot e restituisce
 * dati normalizzati. Serve a tenere le regole di sessione, feedback, riepilogo
 * settimanale, interruzioni e accessibilità live verificabili con i test Node.
 */
const Modulo = (function (globale) {
  'use strict';

  const SESSIONE_SCHEMA = 1;
  const FEEDBACK_SCHEMA = 1;
  const ACCESSIBILITA_LIVE_SCHEMA = 1;
  const STATI_ACCESSIBILITA = ['ok', 'guasto', 'manutenzione', 'sconosciuto'];
  const TIPI_FEEDBACK = ['corretto', 'errato'];

  function testo(valore) {
    return String(valore == null ? '' : valore).replace(/\s+/g, ' ').trim();
  }

  function numero(valore) {
    const n = Number(valore);
    return Number.isFinite(n) ? n : null;
  }

  function dataIso(valore) {
    const iso = testo(valore);
    return /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso : '';
  }

  function giornoDi(valore) {
    const data = valore instanceof Date ? valore : new Date(Number(valore) || valore);
    if (Number.isNaN(data.getTime())) return null;
    return data;
  }

  function isoGiorno(valore) {
    const data = giornoDi(valore);
    if (!data) return '';
    return data.getFullYear() + '-' + String(data.getMonth() + 1).padStart(2, '0') +
      '-' + String(data.getDate()).padStart(2, '0');
  }

  function oraSecondi(data) {
    return data.getHours() * 3600 + data.getMinutes() * 60 + data.getSeconds();
  }

  /* ------------------------------------------------------------------ *
   * Sessione del viaggio e eventi push
   * ------------------------------------------------------------------ */

  function nuovoIdSessione(adesso, casuale) {
    const quando = Number.isFinite(Number(adesso)) ? Number(adesso) : Date.now();
    const rnd = typeof casuale === 'function' ? String(casuale()) : Math.random().toString(36).slice(2, 8);
    return 'v' + quando.toString(36) + '-' + rnd.replace(/[^a-z0-9]/gi, '').slice(0, 8);
  }

  /** Normalizza il payload di una notifica o di un messaggio del service worker. */
  function eventoDaPayload(dati) {
    const origine = dati && typeof dati === 'object' ? dati : {};
    const evento = testo(origine.evento || origine.chiave || origine.tag);
    const sessione = testo(origine.sessione).slice(0, 64);
    const tipo = testo(origine.tipo);
    return {
      evento: evento,
      sessione: sessione,
      tipo: tipo,
      titolo: testo(origine.titolo || 'Avviso di viaggio').slice(0, 120),
      testo: testo(origine.testo || origine.corpo).slice(0, 240),
      nota: testo(origine.nota).slice(0, 200),
      linea: testo(origine.linea).slice(0, 16),
      prossimaLinea: testo(origine.prossimaLinea).slice(0, 16),
      fermata: testo(origine.fermata).slice(0, 32),
      indice: Number.isInteger(Number(origine.indice)) ? Number(origine.indice) : null,
      alternativa: testo(origine.alternativa).slice(0, 160)
    };
  }

  /** Legge l'evento da una URL: `?evento=...&sessione=...`. */
  function eventoDaQuery(search) {
    let parametri;
    try {
      parametri = new URLSearchParams(String(search || ''));
    } catch (errore) {
      return null;
    }
    if (!parametri.get('evento')) return null;
    return eventoDaPayload({
      evento: parametri.get('evento'),
      sessione: parametri.get('sessione'),
      tipo: parametri.get('tipo'),
      titolo: parametri.get('titolo'),
      testo: parametri.get('testo'),
      corpo: parametri.get('corpo'),
      nota: parametri.get('nota'),
      linea: parametri.get('linea'),
      prossimaLinea: parametri.get('prossimaLinea'),
      fermata: parametri.get('fermata'),
      indice: parametri.get('indice'),
      alternativa: parametri.get('alternativa')
    });
  }

  function parametriEvento(evento) {
    const e = eventoDaPayload(evento);
    const parametri = new URLSearchParams();
    ['evento', 'sessione', 'tipo', 'titolo', 'testo', 'nota', 'linea', 'prossimaLinea', 'fermata', 'indice', 'alternativa']
      .forEach((chiave) => {
        if (e[chiave] != null && e[chiave] !== '') parametri.set(chiave, String(e[chiave]));
      });
    return parametri;
  }

  function sessioneDi(guardia) {
    if (!guardia || typeof guardia !== 'object') return null;
    if (!guardia.sessione) return null;
    return {
      id: testo(guardia.sessione),
      creato: numero(guardia.creato),
      giorno: dataIso(guardia.giorno),
      etichetta: testo(guardia.etichetta)
    };
  }

  function eventoDellaSessione(evento, guardia) {
    const e = eventoDaPayload(evento);
    if (!e.evento) return { valido: false, motivo: 'evento-assente' };
    const sessione = sessioneDi(guardia);
    if (!sessione || !e.sessione) return { valido: true, motivo: 'sessione-non-disponibile' };
    if (sessione.id !== e.sessione) return { valido: false, motivo: 'sessione-diversa' };
    return { valido: true, motivo: 'ok' };
  }

  /* ------------------------------------------------------------------ *
   * Feedback degli avvisi
   * ------------------------------------------------------------------ */

  function feedbackVuoto() {
    return { schema: FEEDBACK_SCHEMA, mostrati: 0, confermati: 0, corretti: 0, errati: 0, perTipo: {}, visti: {}, ultimo: null, silenzioFino: 0 };
  }

  function feedbackValido(stato) {
    return !!(stato && Number(stato.schema) === FEEDBACK_SCHEMA && typeof stato === 'object');
  }

  function normalizzaFeedback(stato) {
    const base = feedbackVuoto();
    if (!feedbackValido(stato)) return base;
    ['mostrati', 'confermati', 'corretti', 'errati'].forEach((chiave) => {
      base[chiave] = Math.max(0, Math.floor(Number(stato[chiave]) || 0));
    });
    if (stato.perTipo && typeof stato.perTipo === 'object') {
      Object.keys(stato.perTipo).slice(0, 12).forEach((tipo) => {
        const voce = stato.perTipo[tipo] || {};
        base.perTipo[tipo] = {
          mostrati: Math.max(0, Math.floor(Number(voce.mostrati) || 0)),
          corretti: Math.max(0, Math.floor(Number(voce.corretti) || 0)),
          errati: Math.max(0, Math.floor(Number(voce.errati || voce.errato) || 0))
        };
      });
    }
    if (stato.visti && typeof stato.visti === 'object') {
      const chiavi = Object.keys(stato.visti).slice(-200);
      chiavi.forEach((chiave) => { base.visti[chiave] = Number(stato.visti[chiave]) || Date.now(); });
    }
    base.ultimo = stato.ultimo && typeof stato.ultimo === 'object' ? {
      chiave: testo(stato.ultimo.chiave),
      tipo: testo(stato.ultimo.tipo),
      quando: numero(stato.ultimo.quando)
    } : null;
    base.silenzioFino = Math.max(0, Number(stato.silenzioFino) || 0);
    return base;
  }

  function registraFeedback(stato, tipo, esito, chiave, adesso) {
    const base = normalizzaFeedback(stato);
    const t = testo(tipo || 'altro') || 'altro';
    const quando = Number.isFinite(Number(adesso)) ? Number(adesso) : Date.now();
    const k = testo(chiave).slice(0, 120);
    if (!base.perTipo[t]) base.perTipo[t] = { mostrati: 0, corretti: 0, errati: 0 };
    if (esito === 'mostrato') {
      if (k && base.visti[k]) return base;
      if (k) base.visti[k] = quando;
      base.mostrati += 1;
      base.perTipo[t].mostrati += 1;
    } else if (esito === 'confermato') {
      base.confermati += 1;
    } else if (esito === 'corretto') {
      base.corretti += 1;
      base.perTipo[t].corretti += 1;
      base.ultimo = { chiave: k, tipo: t, quando: quando };
    } else if (esito === 'errato') {
      base.errati += 1;
      base.perTipo[t].errati += 1;
      base.ultimo = { chiave: k, tipo: t, quando: quando };
    }
    // Il registro dei visti non deve crescere senza limite.
    const chiavi = Object.keys(base.visti);
    if (chiavi.length > 200) {
      chiavi.sort((a, b) => Number(base.visti[a]) - Number(base.visti[b]))
        .slice(0, chiavi.length - 200)
        .forEach((voce) => { delete base.visti[voce]; });
    }
    return base;
  }

  function riepilogoFeedback(stato) {
    const f = normalizzaFeedback(stato);
    const percentuale = f.mostrati ? Math.round((f.corretti / f.mostrati) * 100) : null;
    return {
      mostrati: f.mostrati,
      confermati: f.confermati,
      corretti: f.corretti,
      errati: f.errati,
      percentuale: percentuale,
      testo: f.mostrati
        ? f.mostrati + ' avvisi · ' + f.confermati + ' confermati' +
          (f.corretti || f.errati ? ' · ' + f.corretti + ' corretti, ' + f.errati + ' errati' : '')
        : 'Nessun avviso ancora mostrato.'
    };
  }

  function silenzioAttivo(stato, adesso) {
    const s = normalizzaFeedback(stato);
    const fino = Number(s.silenzioFino) || 0;
    return fino > (Number.isFinite(Number(adesso)) ? Number(adesso) : Date.now());
  }

  function silenzia(stato, minuti, adesso) {
    const base = normalizzaFeedback(stato);
    const quando = Number.isFinite(Number(adesso)) ? Number(adesso) : Date.now();
    const durata = Math.max(1, Math.min(120, Number(minuti) || 15));
    base.silenzioFino = quando + durata * 60000;
    return base;
  }

  /* ------------------------------------------------------------------ *
   * Pendolarismo: riepilogo settimanale
   * ------------------------------------------------------------------ */

  function riepilogoSettimana(osservazioni, linee, adesso) {
    const quando = Number.isFinite(Number(adesso)) ? Number(adesso) : Date.now();
    const lineaSet = new Set((Array.isArray(linee) ? linee : []).map((voce) => testo(voce).toUpperCase()).filter(Boolean));
    const da = quando - 7 * 24 * 3600 * 1000;
    const valide = (Array.isArray(osservazioni) ? osservazioni : []).filter((voce) => {
      if (!voce || !Number.isFinite(Number(voce.ritardo))) return false;
      if (!Number.isFinite(Number(voce.ts)) || Number(voce.ts) < da) return false;
      if (lineaSet.size && !lineaSet.has(testo(voce.linea).toUpperCase())) return false;
      return true;
    });
    const valori = valide.map((voce) => Math.max(-300, Math.min(3600, Number(voce.ritardo)))).sort((a, b) => a - b);
    if (!valori.length) {
      return {
        n: 0, mediana: null, inOrario: 0, ritardi: 0,
        testo: 'Nessuna osservazione questa settimana: lo storico si riempie viaggiando.',
        perLinea: []
      };
    }
    const medio = valori.length % 2 ? valori[(valori.length - 1) / 2]
      : (valori[valori.length / 2 - 1] + valori[valori.length / 2]) / 2;
    const inOrario = valori.filter((v) => Math.abs(v) <= 120).length;
    const ritardi = valori.filter((v) => v > 120).length;
    const perLinea = [];
    const mappa = new Map();
    valide.forEach((voce) => {
      const linea = testo(voce.linea).toUpperCase() || '—';
      if (!mappa.has(linea)) mappa.set(linea, []);
      mappa.get(linea).push(Number(voce.ritardo));
    });
    mappa.forEach((elenco, linea) => {
      const ordinati = elenco.slice().sort((a, b) => a - b);
      const mediana = ordinati.length % 2 ? ordinati[(ordinati.length - 1) / 2]
        : (ordinati[ordinati.length / 2 - 1] + ordinati[ordinati.length / 2]) / 2;
      perLinea.push({ linea: linea, n: ordinati.length, mediana: Math.round(mediana) });
    });
    perLinea.sort((a, b) => b.n - a.n || a.linea.localeCompare(b.linea, 'it'));
    return {
      n: valori.length,
      mediana: Math.round(medio),
      inOrario: inOrario,
      ritardi: ritardi,
      testo: valori.length + ' osservazioni · ' + inOrario + ' in orario · mediana ' +
        (medio >= 0 ? '+' : '−') + Math.abs(Math.round(medio)) + ' s',
      perLinea: perLinea.slice(0, 6)
    };
  }

  function lineeDiEsito(esito) {
    const linee = [];
    (esito && Array.isArray(esito.tappe) ? esito.tappe : []).forEach((tappa) => {
      const linea = testo(tappa && tappa.linea);
      if (linea && linee.indexOf(linea) < 0) linee.push(linea);
    });
    return linee;
  }

  function testoBriefingPendolarismo(esito, riepilogo) {
    const tappa = esito && esito.tappe && esito.tappe[0];
    if (!tappa) return 'Nessun viaggio trovato per questa mattina.';
    const arrivo = esito.arrivo != null ? esito.arrivo + (esito.camminoFinale || 0) : null;
    const parti = [
      'Linea ' + tappa.linea + ' alle ' + orario(tappa.partenza) + ' da ' + testo(tappa.daNome || tappa.da || '')
    ];
    if (arrivo != null) parti.push('arrivo ' + orario(arrivo));
    if (riepilogo && riepilogo.n) parti.push(riepilogo.testo);
    return parti.filter(Boolean).join(' · ');
  }

  function orario(secondi) {
    const s = ((Math.round(Number(secondi) || 0) % 86400) + 86400) % 86400;
    return String(Math.floor(s / 3600)).padStart(2, '0') + ':' + String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  }

  /* ------------------------------------------------------------------ *
   * Interruzioni
   * ------------------------------------------------------------------ */

  const INTERRUZIONE_RE = /chius|sospes|soppress|non effettuat|deviat|interrott|guasto|ascensor/i;

  function urlSicura(valore) {
    const indirizzo = testo(valore);
    return /^https?:\/\//i.test(indirizzo) ? indirizzo : '';
  }

  function interruzioni(avvisi, oggi) {
    const giorno = dataIso(oggi);
    return (Array.isArray(avvisi) ? avvisi : []).filter((avviso) => {
      if (!avviso || avviso.verificato !== true) return false;
      if (avviso.gravita !== 'alta') return false;
      const dal = avviso.validFrom ? String(avviso.validFrom).slice(0, 10) : '';
      const al = avviso.validTo ? String(avviso.validTo).slice(0, 10) : '';
      if (giorno && dal && dal > giorno) return false;
      if (giorno && al && al < giorno) return false;
      const testoAvviso = testo(avviso.titolo) + ' ' + testo(avviso.testo);
      return INTERRUZIONE_RE.test(testoAvviso);
    }).map((avviso) => ({
      id: testo(avviso.id || avviso.titolo),
      titolo: testo(avviso.titolo || 'Interruzione'),
      testo: testo(avviso.testo),
      linee: (Array.isArray(avviso.linee) ? avviso.linee : []).map(testo).filter(Boolean).slice(0, 12),
      fermate: (Array.isArray(avviso.fermate) ? avviso.fermate : []).map(testo).filter(Boolean).slice(0, 24),
      gravita: avviso.gravita,
      fonte: testo(avviso.fonte),
      fonteUrl: urlSicura(avviso.fonteUrl || avviso.url || avviso.link).slice(0, 240),
      aggiornato: testo(avviso.aggiornato || avviso.validFrom)
    }));
  }

  /* ------------------------------------------------------------------ *
   * Accessibilità live
   * ------------------------------------------------------------------ */

  function statoAccessibilita(valore) {
    const pulito = testo(valore).toLowerCase();
    return STATI_ACCESSIBILITA.indexOf(pulito) >= 0 ? pulito : 'sconosciuto';
  }

  function timestampAccessibilita(valore) {
    if (Number.isFinite(Number(valore)) && Number(valore) > 0) return Number(valore);
    const data = new Date(valore);
    return Number.isNaN(data.getTime()) ? null : data.getTime();
  }

  function normalizzaAccessibilitaLive(dati) {
    const origine = dati && typeof dati === 'object' ? dati : {};
    const elenco = Array.isArray(origine.stati) ? origine.stati : (Array.isArray(origine.fermate) ? origine.fermate : []);
    const stati = [];
    const visti = new Set();
    elenco.forEach((voce) => {
      if (!voce || typeof voce !== 'object') return;
      const id = testo(voce.id || voce.fermata);
      if (!id || visti.has(id)) return;
      visti.add(id);
      stati.push({
        id: id,
        stato: statoAccessibilita(voce.stato),
        ascensore: statoAccessibilita(voce.ascensore),
        banchina: statoAccessibilita(voce.banchina),
        accesso: statoAccessibilita(voce.accesso),
        fonte: testo(voce.fonte).slice(0, 80),
        fonteUrl: testo(voce.fonteUrl || voce.link).slice(0, 240),
        ts: timestampAccessibilita(voce.ts || voce.aggiornato),
        note: testo(voce.note).slice(0, 200),
        conferme: Math.max(0, Math.floor(Number(voce.conferme) || 0))
      });
    });
    return {
      schema: ACCESSIBILITA_LIVE_SCHEMA,
      aggiornato: testo(origine.aggiornato),
      fonte: testo(origine.fonte),
      nota: testo(origine.nota),
      stati: stati
    };
  }

  function statoLive(live, id, adesso, ttlMs) {
    const pulito = live && Array.isArray(live.stati) ? live : normalizzaAccessibilitaLive(live);
    const trovato = pulito.stati.find((voce) => voce.id === testo(id));
    if (!trovato) return null;
    const quando = Number.isFinite(Number(adesso)) ? Number(adesso) : Date.now();
    const ttl = Math.max(60000, Number(ttlMs) || 15 * 60000);
    const fresco = trovato.ts != null && quando - trovato.ts <= ttl;
    return Object.assign({}, trovato, { fresco: fresco });
  }

  /**
   * Stato step-free effettivo. `null` significa sconosciuto: non va mai
   * trasformato in un «sì» o in un «no» senza un dato fresco.
   */
  function stepFree(statoLiveValore) {
    if (!statoLiveValore || !statoLiveValore.fresco) return null;
    if (statoLiveValore.ascensore === 'guasto' || statoLiveValore.accesso === 'guasto' ||
        statoLiveValore.banchina === 'guasto' || statoLiveValore.stato === 'guasto') return false;
    if (statoLiveValore.ascensore === 'ok' && statoLiveValore.accesso !== 'guasto' &&
        statoLiveValore.banchina !== 'guasto') return true;
    return null;
  }

  function etichettaStatoAccessibilita(stato) {
    if (stato === 'ok') return 'regolare';
    if (stato === 'guasto') return 'guasto';
    if (stato === 'manutenzione') return 'in manutenzione';
    return 'non disponibile';
  }

  const API = {
    SESSIONE_SCHEMA: SESSIONE_SCHEMA,
    FEEDBACK_SCHEMA: FEEDBACK_SCHEMA,
    ACCESSIBILITA_LIVE_SCHEMA: ACCESSIBILITA_LIVE_SCHEMA,
    nuovoIdSessione: nuovoIdSessione,
    eventoDaPayload: eventoDaPayload,
    eventoDaQuery: eventoDaQuery,
    parametriEvento: parametriEvento,
    sessioneDi: sessioneDi,
    eventoDellaSessione: eventoDellaSessione,
    feedbackVuoto: feedbackVuoto,
    normalizzaFeedback: normalizzaFeedback,
    registraFeedback: registraFeedback,
    riepilogoFeedback: riepilogoFeedback,
    silenzioAttivo: silenzioAttivo,
    silenzia: silenzia,
    riepilogoSettimana: riepilogoSettimana,
    lineeDiEsito: lineeDiEsito,
    testoBriefingPendolarismo: testoBriefingPendolarismo,
    interruzioni: interruzioni,
    normalizzaAccessibilitaLive: normalizzaAccessibilitaLive,
    statoLive: statoLive,
    stepFree: stepFree,
    etichettaStatoAccessibilita: etichettaStatoAccessibilita,
    isoGiorno: isoGiorno,
    oraSecondi: oraSecondi
  };

  
  if (typeof window !== 'undefined') window.Migliorie = API;
  return API;
})(typeof window !== 'undefined' ? window : globalThis);

export default Modulo;
export const SESSIONE_SCHEMA = Modulo.SESSIONE_SCHEMA;
export const FEEDBACK_SCHEMA = Modulo.FEEDBACK_SCHEMA;
export const ACCESSIBILITA_LIVE_SCHEMA = Modulo.ACCESSIBILITA_LIVE_SCHEMA;
export const nuovoIdSessione = Modulo.nuovoIdSessione;
export const eventoDaPayload = Modulo.eventoDaPayload;
export const eventoDaQuery = Modulo.eventoDaQuery;
export const parametriEvento = Modulo.parametriEvento;
export const sessioneDi = Modulo.sessioneDi;
export const eventoDellaSessione = Modulo.eventoDellaSessione;
export const feedbackVuoto = Modulo.feedbackVuoto;
export const normalizzaFeedback = Modulo.normalizzaFeedback;
export const registraFeedback = Modulo.registraFeedback;
export const riepilogoFeedback = Modulo.riepilogoFeedback;
export const silenzioAttivo = Modulo.silenzioAttivo;
export const silenzia = Modulo.silenzia;
export const riepilogoSettimana = Modulo.riepilogoSettimana;
export const lineeDiEsito = Modulo.lineeDiEsito;
export const testoBriefingPendolarismo = Modulo.testoBriefingPendolarismo;
export const interruzioni = Modulo.interruzioni;
export const normalizzaAccessibilitaLive = Modulo.normalizzaAccessibilitaLive;
export const statoLive = Modulo.statoLive;
export const stepFree = Modulo.stepFree;
export const etichettaStatoAccessibilita = Modulo.etichettaStatoAccessibilita;
export const isoGiorno = Modulo.isoGiorno;
export const oraSecondi = Modulo.oraSecondi;
