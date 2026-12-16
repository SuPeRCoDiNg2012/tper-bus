/* Muovi Bologna — servizi speciali (easter egg stagionali)
 * Modulo puro: la finestra decide se un servizio esiste oggi, non il nome.
 * Le finestre sono MM-DD; una corsa è simbolica e si scrive MM-DDT HH:MM.
 * Nessun orario reale viene inventato: le corse qui sono solo un giro
 * dimostrativo, dichiarato "non ufficiale" nella nota del servizio.
 */
const Modulo = (function (globale) {
  'use strict';

  function numeroData(testo) {
    const trovato = /^(\d{2})-(\d{2})/.exec(String(testo == null ? '' : testo));
    if (!trovato) return null;
    const mese = Number(trovato[1]);
    const giorno = Number(trovato[2]);
    if (mese < 1 || mese > 12 || giorno < 1 || giorno > 31) return null;
    return mese * 100 + giorno;
  }

  function oggiNumerico(data) {
    const giorno = data || new Date();
    return (giorno.getMonth() + 1) * 100 + giorno.getDate();
  }

  function dentroFinestra(finestra, data) {
    if (!finestra || typeof finestra.from !== 'string' || typeof finestra.to !== 'string') return false;
    const da = numeroData(finestra.from);
    const a = numeroData(finestra.to);
    const oggi = oggiNumerico(data);
    if (da == null || a == null) return false;
    if (da <= a) return oggi >= da && oggi <= a;
    // Finestra a cavallo dell'anno (Capodanno): 12-31 → 01-01.
    return oggi >= da || oggi <= a;
  }

  function attivi(servizi, data) {
    const giorno = data || new Date();
    return (servizi || []).filter((voce) =>
      voce && voce.enabled === true && voce.name && dentroFinestra(voce.window, giorno));
  }

  function corseDelGiorno(servizio, data) {
    const oggi = oggiNumerico(data);
    return ((servizio && servizio.runs) || []).filter((corsa) => numeroData(corsa && corsa.departure) === oggi);
  }

  function perFermata(servizio, id) {
    if (!servizio) return false;
    if (servizio.stops === 'all') return true;
    return Array.isArray(servizio.stops) && servizio.stops.indexOf(id) !== -1;
  }

  function badge(servizio) {
    return (servizio && (servizio.badge || String(servizio.name || '').charAt(0))) || '?';
  }

  function orario(corsa) {
    const trovato = /T(\d{2}):(\d{2})/.exec(String((corsa && corsa.departure) || ''));
    return trovato ? trovato[1] + ':' + trovato[2] : '00:00';
  }

  function secondi(corsa) {
    const testo = orario(corsa);
    return Number(testo.slice(0, 2)) * 3600 + Number(testo.slice(3, 5)) * 60;
  }

  function dataBreve(corsa) {
    const numero = numeroData(corsa && corsa.departure);
    if (numero == null) return '';
    const mesi = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno',
      'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
    return Number(String(numero).slice(2)) + ' ' + mesi[Number(String(numero).slice(0, 2)) - 1];
  }

  function corsaPrincipale(servizio) {
    return (servizio && servizio.runs && servizio.runs[0]) || null;
  }

  function chiaviRicerca(servizio) {
    const parti = [servizio && servizio.name, servizio && servizio.note, servizio && servizio.destination];
    ((servizio && servizio.keywords) || []).forEach((parola) => parti.push(parola));
    return parti.join(' ');
  }

  const API = {
    numeroData: numeroData,
    oggiNumerico: oggiNumerico,
    dentroFinestra: dentroFinestra,
    attivi: attivi,
    corseDelGiorno: corseDelGiorno,
    perFermata: perFermata,
    badge: badge,
    orario: orario,
    secondi: secondi,
    dataBreve: dataBreve,
    corsaPrincipale: corsaPrincipale,
    chiaviRicerca: chiaviRicerca
  };
  
  if (typeof window !== 'undefined') window.ServiziSpeciali = API;
  return API;
})(typeof window !== 'undefined' ? window : globalThis);

export default Modulo;
export const numeroData = Modulo.numeroData;
export const oggiNumerico = Modulo.oggiNumerico;
export const dentroFinestra = Modulo.dentroFinestra;
export const attivi = Modulo.attivi;
export const corseDelGiorno = Modulo.corseDelGiorno;
export const perFermata = Modulo.perFermata;
export const badge = Modulo.badge;
export const orario = Modulo.orario;
export const secondi = Modulo.secondi;
export const dataBreve = Modulo.dataBreve;
export const corsaPrincipale = Modulo.corsaPrincipale;
export const chiaviRicerca = Modulo.chiaviRicerca;
