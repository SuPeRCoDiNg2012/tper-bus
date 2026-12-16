/* Muovi Bologna — Plus Code / Open Location Code.
 *
 * Solo codici completi (8 caratteri, '+', almeno 2 caratteri di griglia):
 * un codice abbreviato ha bisogno di una località di riferimento e non va
 * indovinato. La conversione è locale, senza servizi esterni.
 */
const Modulo = (function (globale) {
  'use strict';

  const ALFABETO = '23456789CFGHJMPQRVWX';
  // Cinque coppie: le prime quattro prima del '+', la quinta dopo.
  const RISOLUZIONI = [20, 1, 0.05, 0.0025, 0.000125];
  const CARATTERI = new RegExp('^[' + ALFABETO + ']+$');

  function numero(valore) {
    const n = Number(valore);
    return Number.isFinite(n) ? n : null;
  }

  function limiti(lat, lon) {
    return lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;
  }

  function soloCodice(valore) {
    const testo = String(valore == null ? '' : valore).trim().toUpperCase();
    if (!testo) return '';
    // «8FPHF8VV+G3 Bologna»: la località dopo il codice non serve, ma non
    // rende invalido ciò che l'utente ha incollato.
    return testo.split(/\s+/)[0];
  }

  function sembra(valore) {
    const codice = soloCodice(valore);
    const parti = codice.split('+');
    if (parti.length !== 2 || parti[0].length !== 8 || parti[1].length < 2) return false;
    return CARATTERI.test(parti[0]) && CARATTERI.test(parti[1]);
  }

  /**
   * Codifica coordinate WGS84 in un codice completo. La lunghezza indica i
   * caratteri significativi, senza il '+': 10 è il formato usuale (circa
   * 13,5 × 13,5 m all'equatore).
   */
  function codifica(lat, lon, lunghezza) {
    const latN = numero(lat);
    const lonN = numero(lon);
    if (latN == null || lonN == null || !limiti(latN, lonN)) return null;
    const cifre = Math.max(10, Math.min(15, Math.round(numero(lunghezza) || 10)));
    let latV = latN + 90;
    let lonV = lonN + 180;
    let coppie = '';
    for (let i = 0; i < 5; i += 1) {
      const passo = RISOLUZIONI[i];
      const cifraLat = Math.floor(latV / passo);
      const cifraLon = Math.floor(lonV / passo);
      if (cifraLat < 0 || cifraLat >= ALFABETO.length || cifraLon < 0 || cifraLon >= ALFABETO.length) return null;
      coppie += ALFABETO[cifraLat] + ALFABETO[cifraLon];
      latV -= cifraLat * passo;
      lonV -= cifraLon * passo;
    }
    let codice = coppie.slice(0, 8) + '+' + coppie.slice(8);
    let passoLat = RISOLUZIONI[4];
    let passoLon = RISOLUZIONI[4];
    // Le cifre oltre la decima sono la griglia 5×4: 11ª cifra compresa.
    for (let i = 10; i < cifre; i += 1) {
      passoLat /= 5;
      passoLon /= 4;
      const riga = Math.floor(latV / passoLat);
      const colonna = Math.floor(lonV / passoLon);
      if (riga < 0 || riga > 4 || colonna < 0 || colonna > 3) return null;
      codice += ALFABETO[riga * 4 + colonna];
      latV -= riga * passoLat;
      lonV -= colonna * passoLon;
    }
    return codice;
  }

  /** Decodifica un codice completo e restituisce il centro della cella. */
  function decodifica(valore) {
    const codice = soloCodice(valore);
    if (!sembra(codice)) return null;
    const parti = codice.split('+');
    // Le prime quattro coppie stanno prima del '+', la quinta dopo: la
    // griglia comincia solo dall'undicesima cifra.
    const coppie = parti[0] + parti[1].slice(0, 2);
    const griglia = parti[1].slice(2);
    let lat = -90;
    let lon = -180;
    for (let i = 0; i < 5; i += 1) {
      const cifraLat = ALFABETO.indexOf(coppie[i * 2]);
      const cifraLon = ALFABETO.indexOf(coppie[i * 2 + 1]);
      if (cifraLat < 0 || cifraLon < 0) return null;
      lat += cifraLat * RISOLUZIONI[i];
      lon += cifraLon * RISOLUZIONI[i];
    }
    let passoLat = RISOLUZIONI[4];
    let passoLon = RISOLUZIONI[4];
    for (let i = 0; i < griglia.length; i += 1) {
      const indice = ALFABETO.indexOf(griglia[i]);
      if (indice < 0) return null;
      passoLat /= 5;
      passoLon /= 4;
      lat += Math.floor(indice / 4) * passoLat;
      lon += (indice % 4) * passoLon;
    }
    lat += passoLat / 2;
    lon += passoLon / 2;
    if (!limiti(lat, lon)) return null;
    return {
      codice: codice,
      lat: lat,
      lon: lon,
      precisione: Math.round(passoLat * 111320),
      passoLon: passoLon
    };
  }

  const API = {
    ALFABETO: ALFABETO,
    sembra: sembra,
    codifica: codifica,
    decodifica: decodifica
  };
  
  if (typeof window !== 'undefined') window.PlusCode = API;
  return API;
})(typeof window !== 'undefined' ? window : globalThis);

export default Modulo;
export const ALFABETO = Modulo.ALFABETO;
export const sembra = Modulo.sembra;
export const codifica = Modulo.codifica;
export const decodifica = Modulo.decodifica;
