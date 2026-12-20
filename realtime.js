/* Muovi Bologna — stime unificate, fonti, età e identità della corsa.
 *
 * Ogni orario mostrato o usato nei conti è una stima con: valore, fonte,
 * istante di lettura, stato e confidenza. Le fonti live hanno una scadenza:
 * oltre quella il dato diventa "stantio" e non vale come live.
 */
import Tempo from './tempo.js';
import Intelligenza from './intelligenza.js';

const Modulo = (function (globale) {
  'use strict';

  const FONTI = {
    // La confidenza live non è fissa: si calibra per anticipo ed età del feed
    // con Intelligenza.confidenzaLive. Questi valori restano il ripiego per
    // stati non live o quando la stima non dichiara l'anticipo.
    hellobus: { ttlMs: 90000, confidenza: 0.7, etichetta: 'HelloBus' },
    busone: { ttlMs: 120000, confidenza: 0.7, etichetta: 'BusOne' },
    treni: { ttlMs: 120000, confidenza: 0.7, etichetta: 'GTFS-RT treni' },
    viaggiatreno: { ttlMs: 120000, confidenza: 0.7, etichetta: 'ViaggiaTreno' },
    mex: { ttlMs: 60000, confidenza: 0.7, etichetta: 'Marconi Express' },
    storico: { ttlMs: Infinity, confidenza: 0.5, etichetta: 'Storico locale' },
    programmato: { ttlMs: Infinity, confidenza: 0.6, etichetta: 'Orario programmato' }
  };

  const STATI = {
    PROGRAMMATO: 'programmato',
    LIVE: 'live',
    STIMATO: 'stimato',
    SOPPRESSO: 'soppresso',
    STANTIO: 'stantio',
    MANCANTE: 'mancante'
  };

  const PRECEDENZA_STATI = ['soppresso', 'live', 'stimato', 'programmato', 'stantio', 'mancante'];

  function numero(valore) {
    if (valore == null || valore === '') return null;
    const n = Number(valore);
    return Number.isFinite(n) ? n : null;
  }

  function creaStima(opzioni) {
    const o = opzioni || {};
    const fonte = FONTI[o.fonte] ? o.fonte : (o.fonte || 'programmato');
    const base = FONTI[fonte] || FONTI.programmato;
    const stato = o.stato || (fonte === 'programmato' ? STATI.PROGRAMMATO
      : (fonte === 'storico' ? STATI.STIMATO : STATI.LIVE));
    const confidenza = numero(o.confidenza);
    const calcolata = confidenza == null && stato === STATI.LIVE && Intelligenza && Intelligenza.confidenzaLive
      ? Intelligenza.confidenzaLive({ leadSecondi: o.leadSecondi, etaSecondi: o.etaSecondi })
      : base.confidenza;
    return {
      valore: numero(o.valore),
      fonte: fonte,
      lettoIl: numero(o.lettoIl),
      stato: stato,
      confidenza: confidenza != null ? Math.max(0, Math.min(1, confidenza)) : calcolata,
      dettaglio: o.dettaglio || null
    };
  }

  function fonte(stima) {
    const f = stima && stima.fonte;
    return FONTI[f] || FONTI.programmato;
  }

  function etaSecondi(stima, adessoMs) {
    const letto = stima && numero(stima.lettoIl);
    if (letto == null) return null;
    const ad = adessoMs == null ? Tempo.adesso() : numero(adessoMs);
    if (ad == null) return null;
    return Math.max(0, Math.round((ad - letto) / 1000));
  }

  function scaduta(stima, adessoMs) {
    if (!stima) return true;
    const info = fonte(stima);
    if (!Number.isFinite(info.ttlMs)) return false;
    const eta = etaSecondi(stima, adessoMs);
    return eta == null || eta * 1000 > info.ttlMs;
  }

  function validaStima(stima, adessoMs) {
    if (!stima) return null;
    const copia = Object.assign({}, stima);
    if (copia.stato === STATI.LIVE && scaduta(copia, adessoMs)) {
      copia.stato = STATI.STANTIO;
    }
    return copia;
  }

  function stimaViva(stima, adessoMs) {
    const valida = validaStima(stima, adessoMs);
    return !!(valida && valida.stato === STATI.LIVE && valida.valore != null);
  }

  function etichettaEta(lettoIl, adessoMs) {
    const eta = Tempo.etaSecondi(lettoIl, adessoMs);
    if (eta == null) return '';
    if (eta < 60) return 'ora';
    const minuti = Math.round(eta / 60);
    if (minuti < 60) return minuti + ' min fa';
    const ore = Math.floor(minuti / 60);
    if (ore < 24) return ore + ' h fa';
    return Math.floor(ore / 24) + ' g fa';
  }

  function confrontaStato(a, b) {
    const ia = PRECEDENZA_STATI.indexOf(a);
    const ib = PRECEDENZA_STATI.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  }

  // Più fonti per la stessa corsa: vince lo stato più forte. Una cancellazione
  // esplicita batte qualsiasi ritardo; un dato stantio non batte un live.
  function unificaStato(stati) {
    const elenco = (Array.isArray(stati) ? stati : []).filter(Boolean);
    if (!elenco.length) return STATI.MANCANTE;
    return elenco.slice().sort(confrontaStato)[0];
  }

  function normalizzaTesto(valore) {
    return String(valore == null ? '' : valore).trim().toUpperCase().replace(/\s+/g, ' ');
  }

  function lineaBase(nome) {
    const testo = normalizzaTesto(nome);
    const variante = /^(\d+)(?:[A-Z]+|\/)$/.exec(testo);
    return variante ? variante[1] : testo;
  }

  /**
   * Identità stabile di una corsa: giorno di servizio, linea, direzione,
   * partenza programmata, fermata e codice corsa quando esiste.
   */
  function identitaCorsa(opzioni) {
    const o = opzioni || {};
    const servizio = String(o.servizio || '');
    const linea = normalizzaTesto(o.linea);
    const base = lineaBase(linea);
    const direzione = o.direzione == null ? '' : String(o.direzione);
    const partenza = numero(o.partenza);
    const da = o.da == null ? '' : String(o.da);
    const a = o.a == null ? '' : String(o.a);
    const codice = o.codice == null ? '' : String(o.codice).trim();
    const chiave = [servizio, linea, direzione, partenza == null ? '' : Math.round(partenza), da, a]
      .join('|').toUpperCase();
    return {
      servizio: servizio,
      linea: linea,
      lineaBase: base,
      direzione: direzione,
      partenza: partenza == null ? null : Math.round(partenza),
      da: da,
      a: a,
      codice: codice,
      chiave: chiave
    };
  }

  const API = {
    FONTI: FONTI,
    STATI: STATI,
    creaStima: creaStima,
    fonte: fonte,
    etaSecondi: etaSecondi,
    scaduta: scaduta,
    validaStima: validaStima,
    stimaViva: stimaViva,
    etichettaEta: etichettaEta,
    unificaStato: unificaStato,
    lineaBase: lineaBase,
    identitaCorsa: identitaCorsa
  };

  if (typeof window !== 'undefined') window.Realtime = API;
  return API;
})(typeof window !== 'undefined' ? window : globalThis);

export default Modulo;
export const FONTI = Modulo.FONTI;
export const STATI = Modulo.STATI;
export const creaStima = Modulo.creaStima;
export const validaStima = Modulo.validaStima;
export const stimaViva = Modulo.stimaViva;
export const etaSecondi = Modulo.etaSecondi;
export const etichettaEta = Modulo.etichettaEta;
export const identitaCorsa = Modulo.identitaCorsa;
export const unificaStato = Modulo.unificaStato;
