/* Muovi Bologna — affollamento segnalato dai passeggeri.
 * Un livello si mostra solo se è fresco e confermato da più di una
 * segnalazione di dispositivi distinti. Modulo puro, testabile senza DOM.
 */
const Modulo = (function (globale) {
  'use strict';

  const LIVELLI = ['liberi', 'in-piedi', 'pieno'];
  const TTL = 20 * 60 * 1000;
  const CONFERME_MINIME = 2;

  function testo(valore) {
    return String(valore == null ? '' : valore).replace(/\s+/g, ' ').trim();
  }

  function livello(valore) {
    const pulito = testo(valore).toLowerCase();
    if (pulito === 'liberi' || pulito === 'posti-liberi' || pulito === 'posti liberi') return 'liberi';
    if (pulito === 'in-piedi' || pulito === 'in piedi' || pulito === 'piedi') return 'in-piedi';
    if (pulito === 'pieno' || pulito === 'piena' || pulito === 'full') return 'pieno';
    return null;
  }

  const ETICHETTE = {
    it: { liberi: 'Posti liberi', 'in-piedi': 'In piedi', pieno: 'Pieno' },
    en: { liberi: 'Seats free', 'in-piedi': 'Standing', pieno: 'Full' }
  };

  function etichetta(valore, lingua) {
    const l = livello(valore);
    if (!l) return '';
    const scelta = lingua === 'en' ? 'en' : 'it';
    return ETICHETTE[scelta][l];
  }

  function testoLivello(valore, lingua) {
    const e = etichetta(valore, lingua);
    return e ? (lingua === 'en' ? 'Crowding: ' : 'Affollamento: ') + e : '';
  }

  function linea(valore) {
    return testo(valore).toUpperCase();
  }

  function chiave(fermata, lineaValore) {
    return testo(fermata) + '|' + linea(lineaValore);
  }

  function fresca(ts, adesso, ttl) {
    const tempo = Number(ts);
    if (!Number.isFinite(tempo) || tempo <= 0) return false;
    const ora = Number.isFinite(Number(adesso)) ? Number(adesso) : Date.now();
    const durata = Number(ttl) > 0 ? Number(ttl) : TTL;
    return ora - tempo <= durata && tempo - ora <= 60000;
  }

  /**
   * Trasforma le segnalazioni in livelli mostrabili: fresche e con almeno
   * due conferme distinte. Se livelli diversi sono confermati, vince quello
   * con più conferme (a parità, il più recente).
   */
  function consolida(segnalazioni, adesso, ttl) {
    const ora = Number.isFinite(Number(adesso)) ? Number(adesso) : Date.now();
    const durata = Number(ttl) > 0 ? Number(ttl) : TTL;
    const gruppi = new Map();
    const aggiungi = (fermata, lineaValore, livelloValore, ts, dispositivo, conferme) => {
      const l = livello(livelloValore);
      const f = testo(fermata);
      const li = linea(lineaValore);
      if (!l || !f || !li || (dispositivo && typeof dispositivo === 'object')) return;
      const tempo = Number(ts);
      if (!fresca(tempo, ora, durata)) return;
      const id = chiave(f, li) + '|' + l;
      let gruppo = gruppi.get(id);
      if (!gruppo) {
        gruppo = { fermata: f, linea: li, livello: l, ts: tempo, dispositivi: new Set(), confermeDichiarate: 0, senzaDispositivo: 0 };
        gruppi.set(id, gruppo);
      }
      if (dispositivo) gruppo.dispositivi.add(testo(dispositivo));
      else gruppo.senzaDispositivo += 1;
      const dichiarate = Math.max(0, Math.round(Number(conferme) || 0));
      if (dichiarate > gruppo.confermeDichiarate) gruppo.confermeDichiarate = dichiarate;
      if (tempo > gruppo.ts) gruppo.ts = tempo;
    };
    (Array.isArray(segnalazioni) ? segnalazioni : []).forEach((voce) => {
      if (!voce || typeof voce !== 'object') return;
      aggiungi(voce.fermata, voce.linea, voce.livello, voce.ts, voce.dispositivo, voce.conferme);
    });
    const migliori = new Map();
    gruppi.forEach((gruppo) => {
      const conferme = Math.max(gruppo.dispositivi.size + gruppo.senzaDispositivo, gruppo.confermeDichiarate);
      if (conferme < CONFERME_MINIME) return;
      const base = chiave(gruppo.fermata, gruppo.linea);
      const voce = {
        fermata: gruppo.fermata,
        linea: gruppo.linea,
        livello: gruppo.livello,
        etichetta: etichetta(gruppo.livello),
        conferme: conferme,
        ts: gruppo.ts
      };
      const attuale = migliori.get(base);
      if (!attuale || voce.conferme > attuale.conferme ||
          (voce.conferme === attuale.conferme && voce.ts > attuale.ts)) {
        migliori.set(base, voce);
      }
    });
    const risultato = {};
    migliori.forEach((voce, base) => { risultato[base] = voce; });
    return risultato;
  }

  function perTratta(segnalazioni, fermata, lineaValore, adesso, ttl) {
    const riepilogo = consolida(segnalazioni, adesso, ttl);
    return riepilogo[chiave(fermata, lineaValore)] || null;
  }

  function perFermata(segnalazioni, fermata, adesso, ttl) {
    const riepilogo = consolida(segnalazioni, adesso, ttl);
    const prefisso = testo(fermata) + '|';
    const risultato = {};
    Object.keys(riepilogo).forEach((base) => {
      if (base.indexOf(prefisso) === 0) {
        const voce = riepilogo[base];
        risultato[voce.linea] = voce;
      }
    });
    return risultato;
  }

  const API = {
    LIVELLI: LIVELLI,
    TTL: TTL,
    CONFERME_MINIME: CONFERME_MINIME,
    livello: livello,
    etichetta: etichetta,
    testo: testoLivello,
    chiave: chiave,
    fresca: fresca,
    consolida: consolida,
    perTratta: perTratta,
    perFermata: perFermata
  };

  if (typeof window !== 'undefined') window.Affollamento = API;
  return API;
})(typeof window !== 'undefined' ? window : globalThis);

export default Modulo;
export const LIVELLI = Modulo.LIVELLI;
export const TTL = Modulo.TTL;
export const CONFERME_MINIME = Modulo.CONFERME_MINIME;
export const livello = Modulo.livello;
export const etichetta = Modulo.etichetta;
export const testo = Modulo.testo;
export const chiave = Modulo.chiave;
export const fresca = Modulo.fresca;
export const consolida = Modulo.consolida;
export const perTratta = Modulo.perTratta;
export const perFermata = Modulo.perFermata;
