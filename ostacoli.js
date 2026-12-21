/* Muovi Bologna — ostacoli segnalati sul percorso.
 * Tipi: marciapiede bloccato, ascensore guasto, rampa mancante, lavori sul
 * marciapiede. Ogni segnalazione scade; i dati sono pubblici e non verificati
 * dall'operatore. Modulo puro, usato da app.js, Worker e test.
 */
const Modulo = (function (globale) {
  'use strict';

  const ORA = 60 * 60 * 1000;
  const TIPI = [
    { id: 'marciapiede', durata: 24 * ORA, it: 'Marciapiede bloccato', en: 'Blocked sidewalk' },
    { id: 'ascensore', durata: 24 * ORA, it: 'Ascensore guasto', en: 'Broken lift' },
    { id: 'rampa', durata: 24 * ORA, it: 'Rampa mancante', en: 'Missing ramp' },
    { id: 'lavori', durata: 72 * ORA, it: 'Lavori sul marciapiede', en: 'Roadworks on footpath' }
  ];

  function testo(valore) {
    return String(valore == null ? '' : valore).replace(/\s+/g, ' ').trim();
  }

  function tipo(valore) {
    const pulito = testo(valore).toLowerCase();
    const trovato = TIPI.filter((voce) => voce.id === pulito)[0];
    return trovato ? trovato.id : null;
  }

  function tipoInfo(valore) {
    const id = tipo(valore);
    return id ? TIPI.filter((voce) => voce.id === id)[0] : null;
  }

  function etichetta(valore, lingua) {
    const info = tipoInfo(valore);
    if (!info) return '';
    return lingua === 'en' ? info.en : info.it;
  }

  function durata(valore) {
    const info = tipoInfo(valore);
    return info ? info.durata : 24 * ORA;
  }

  function scadenza(valore, adesso) {
    const ora = Number.isFinite(Number(adesso)) ? Number(adesso) : Date.now();
    return ora + durata(valore);
  }

  function coordinata(valore, limite) {
    const n = Number(valore);
    return Number.isFinite(n) && Math.abs(n) <= limite ? n : null;
  }

  function normalizza(voce, adesso) {
    if (!voce || typeof voce !== 'object') return null;
    const lat = coordinata(voce.lat, 85);
    const lon = coordinata(voce.lon, 180);
    const t = tipo(voce.tipo);
    if (lat == null || lon == null || !t) return null;
    const ora = Number.isFinite(Number(adesso)) ? Number(adesso) : Date.now();
    const ts = Number(voce.ts) > 0 ? Number(voce.ts) : ora;
    const fine = Number(voce.scadenza) > 0 ? Number(voce.scadenza) : ts + durata(t);
    return {
      id: testo(voce.id) || (t + '-' + lat.toFixed(5) + '-' + lon.toFixed(5)),
      tipo: t,
      etichetta: etichetta(t),
      lat: lat,
      lon: lon,
      fermata: testo(voce.fermata),
      nota: testo(voce.nota),
      ts: ts,
      scadenza: Math.min(fine, ts + 7 * 24 * ORA),
      conferme: Math.max(1, Math.round(Number(voce.conferme) || 1)),
      dispositivo: testo(voce.dispositivo)
    };
  }

  function attivi(elenco, adesso) {
    const ora = Number.isFinite(Number(adesso)) ? Number(adesso) : Date.now();
    return (Array.isArray(elenco) ? elenco : [])
      .map((voce) => normalizza(voce, ora))
      .filter((voce) => voce && voce.scadenza > ora);
  }

  function distanzaMetri(a, b) {
    if (!a || !b) return null;
    const lat1 = Number(a.lat);
    const lon1 = Number(a.lon != null ? a.lon : a.lng);
    const lat2 = Number(b.lat);
    const lon2 = Number(b.lon != null ? b.lon : b.lng);
    if (![lat1, lon1, lat2, lon2].every(Number.isFinite)) return null;
    const R = 6371000;
    const rad = Math.PI / 180;
    const dLat = (lat2 - lat1) * rad;
    const dLon = (lon2 - lon1) * rad;
    const s = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(s));
  }

  // I punti dell'app sono [lon, lat]; il punto proiettato su un segmento usa
  // una approssimazione locale in metri, sufficiente per distanze di strada.
  function distanzaSegmento(ostacolo, a, b) {
    const lat0 = ostacolo.lat;
    const mPerLat = 111320;
    const mPerLon = 111320 * Math.cos(lat0 * Math.PI / 180) || 1;
    const px = (ostacolo.lon - a[0]) * mPerLon;
    const py = (ostacolo.lat - a[1]) * mPerLat;
    const dx = (b[0] - a[0]) * mPerLon;
    const dy = (b[1] - a[1]) * mPerLat;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? Math.max(0, Math.min(1, (px * dx + py * dy) / len2)) : 0;
    return Math.hypot(px - dx * t, py - dy * t);
  }

  function distanzaDaPercorso(ostacolo, punti) {
    if (!ostacolo || !Array.isArray(punti) || !punti.length) return null;
    let minima = null;
    if (punti.length === 1) return distanzaMetri(ostacolo, { lat: punti[0][1], lon: punti[0][0] });
    for (let i = 1; i < punti.length; i += 1) {
      const a = punti[i - 1];
      const b = punti[i];
      if (!Array.isArray(a) || !Array.isArray(b)) continue;
      const d = distanzaSegmento(ostacolo, a, b);
      if (minima == null || d < minima) minima = d;
    }
    return minima;
  }

  function lungoPercorso(elenco, punti, raggio, adesso) {
    const r = Number(raggio) > 0 ? Number(raggio) : 35;
    return attivi(elenco, adesso)
      .map((ostacolo) => ({ ostacolo: ostacolo, distanza: distanzaDaPercorso(ostacolo, punti) }))
      .filter((voce) => voce.distanza != null && voce.distanza <= r)
      .sort((a, b) => a.distanza - b.distanza)
      .map((voce) => voce.ostacolo);
  }

  function viciniA(elenco, punto, raggio, adesso) {
    const r = Number(raggio) > 0 ? Number(raggio) : 80;
    const p = Array.isArray(punto) ? { lat: punto[1], lon: punto[0] } : punto;
    if (!p) return [];
    return attivi(elenco, adesso)
      .map((ostacolo) => ({ ostacolo: ostacolo, distanza: distanzaMetri(ostacolo, p) }))
      .filter((voce) => voce.distanza != null && voce.distanza <= r)
      .sort((a, b) => a.distanza - b.distanza)
      .map((voce) => voce.ostacolo);
  }

  function perFermata(elenco, fermata, raggio, adesso) {
    if (!fermata) return [];
    const id = testo(typeof fermata === 'object' ? fermata.id : fermata);
    const attiviOra = attivi(elenco, adesso);
    const vicini = fermata && typeof fermata === 'object' && fermata.lat != null
      ? viciniA(attiviOra, fermata, raggio, adesso) : [];
    const viciniId = vicini.map((voce) => voce.id);
    return attiviOra.filter((voce) =>
      (id && voce.fermata === id) || viciniId.indexOf(voce.id) >= 0);
  }

  function testoBreve(ostacolo, lingua) {
    const e = etichetta(ostacolo && ostacolo.tipo, lingua);
    const nota = testo(ostacolo && ostacolo.nota);
    return nota ? e + ' · ' + nota : e;
  }

  const API = {
    TIPI: TIPI,
    tipo: tipo,
    tipoInfo: tipoInfo,
    etichetta: etichetta,
    durata: durata,
    scadenza: scadenza,
    normalizza: normalizza,
    attivi: attivi,
    distanzaMetri: distanzaMetri,
    distanzaDaPercorso: distanzaDaPercorso,
    lungoPercorso: lungoPercorso,
    viciniA: viciniA,
    perFermata: perFermata,
    testoBreve: testoBreve
  };

  if (typeof window !== 'undefined') window.Ostacoli = API;
  return API;
})(typeof window !== 'undefined' ? window : globalThis);

export default Modulo;
export const TIPI = Modulo.TIPI;
export const tipo = Modulo.tipo;
export const tipoInfo = Modulo.tipoInfo;
export const etichetta = Modulo.etichetta;
export const durata = Modulo.durata;
export const scadenza = Modulo.scadenza;
export const normalizza = Modulo.normalizza;
export const attivi = Modulo.attivi;
export const distanzaMetri = Modulo.distanzaMetri;
export const distanzaDaPercorso = Modulo.distanzaDaPercorso;
export const lungoPercorso = Modulo.lungoPercorso;
export const viciniA = Modulo.viciniA;
export const perFermata = Modulo.perFermata;
export const testoBreve = Modulo.testoBreve;
