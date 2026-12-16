/* Muovi Bologna — stato e geometria della mappa offline.
 * Logica pura, senza DOM né Cache API: la usa app.js e la verifica
 * tests/mappa-cache.test.js.
 */
const Modulo = (function (globale) {
  'use strict';

  const ZOOM = [12, 13, 14];
  const RAGGIO_PREDEFINITO = 2;
  const TASSELLI_MAX = 900;
  const GIORNI_VECCHIA = 30;

  function coordinateValide(lat, lon) {
    const valido = (valore, limite) => valore !== null && valore !== undefined && valore !== '' &&
      Number.isFinite(Number(valore)) && Math.abs(Number(valore)) <= limite;
    return valido(lat, 85) && valido(lon, 180);
  }

  /**
   * Tasselli che coprono un cerchio approssimato attorno a un punto. Il raggio
   * è in tasselli, non in metri: a ogni zoom la stessa finestra copre un'area
   * diversa, ed è proprio questo che rende utile salvare 12, 13 e 14.
   */
  function tasselliAttorno(lat, lon, raggio, zoom) {
    if (!coordinateValide(lat, lon)) return [];
    const livelli = Array.isArray(zoom) ? zoom : ZOOM;
    const r = Math.max(0, Math.round(Number(raggio) || 0));
    const punti = [];
    const visti = new Set();
    livelli.forEach((z) => {
      const livello = Number(z);
      if (!Number.isInteger(livello) || livello < 0 || livello > 20) return;
      const scala = Math.pow(2, livello);
      const x0 = Math.floor((Number(lon) + 180) / 360 * scala);
      const latRad = Number(lat) * Math.PI / 180;
      const y0 = Math.floor((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2 * scala);
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          const x = ((x0 + dx) % scala + scala) % scala;
          const y = y0 + dy;
          if (y < 0 || y >= scala) continue;
          const chiave = livello + '/' + x + '/' + y;
          if (visti.has(chiave)) continue;
          visti.add(chiave);
          punti.push([livello, x, y]);
        }
      }
    });
    return punti;
  }

  /**
   * Unione dei tasselli attorno a una sequenza di punti: è il corridoio di un
   * viaggio, non il solo cerchio di casa. I punti intermedi vengono campionati
   * per non scaricare lo stesso quartiere decine di volte.
   */
  function tasselliPercorso(punti, raggio, zoom) {
    if (!Array.isArray(punti)) return [];
    const r = Math.max(0, Math.round(Number(raggio) || 0));
    const visti = new Set();
    const risultato = [];
    punti.forEach((punto) => {
      if (!punto || !coordinateValide(punto.lat, punto.lon)) return;
      tasselliAttorno(punto.lat, punto.lon, r, zoom).forEach((tassello) => {
        const chiave = tassello.join('/');
        if (visti.has(chiave)) return;
        visti.add(chiave);
        risultato.push(tassello);
      });
    });
    return risultato;
  }

  /** Da un percorso GeoJSON/lineare a punti campionati per lo scaricamento. */
  function campionaPercorso(punti, ogni) {
    const elenco = (Array.isArray(punti) ? punti : [])
      .filter((punto) => punto && coordinateValide(punto.lat, punto.lon));
    if (!elenco.length) return [];
    if (elenco.length <= 2) return elenco.slice();
    const passo = Math.max(1, Math.round(Number(ogni) || 1));
    const tenuti = [];
    for (let i = 0; i < elenco.length; i += passo) tenuti.push(elenco[i]);
    const ultimo = elenco[elenco.length - 1];
    if (tenuti[tenuti.length - 1] !== ultimo) tenuti.push(ultimo);
    return tenuti;
  }

  /** Punti intermedi di un segmento, estremi compresi: serve a coprire il
   * corridoio di un viaggio senza scaricare tutti i tasselli di una provincia. */
  function interpolaPercorso(a, b, passi) {
    if (!a || !b || !coordinateValide(a.lat, a.lon) || !coordinateValide(b.lat, b.lon)) return [];
    const quanti = Math.max(2, Math.round(Number(passi) || 2));
    const punti = [];
    for (let i = 0; i < quanti; i += 1) {
      const t = i / (quanti - 1);
      punti.push({
        lat: Number(a.lat) + (Number(b.lat) - Number(a.lat)) * t,
        lon: Number(a.lon) + (Number(b.lon) - Number(a.lon)) * t
      });
    }
    return punti;
  }

  /**
   * Stato leggibile della cache. `aggiornato` è il timestamp dell'ultimo
   * salvataggio riuscito: senza, l'età non è inventata.
   */
  function statoCache(opzioni) {
    const o = opzioni || {};
    const file = Math.max(0, Math.round(Number(o.file) || 0));
    const byte = Math.max(0, Number(o.byte) || 0);
    const aggiornato = Number(o.aggiornato) || 0;
    const adesso = Number(o.adesso) || Date.now();
    const giorni = aggiornato ? Math.max(0, Math.floor((adesso - aggiornato) / 86400000)) : null;
    const soglia = Math.max(1, Number(o.giorniVecchia) || GIORNI_VECCHIA);
    const vecchia = !!(file && giorni != null && giorni >= soglia);
    return {
      file: file,
      byte: byte,
      aggiornato: aggiornato || null,
      giorni: giorni,
      vecchia: vecchia,
      vuota: file === 0
    };
  }

  /** Stima del download mentre arriva: usa solo risposte con Content-Length. */
  function stimaDownload(opzioni) {
    const o = opzioni || {};
    const totale = Math.max(0, Math.round(Number(o.totale) || 0));
    const salvati = Math.max(0, Math.round(Number(o.salvati) || 0));
    const byteNoti = Math.max(0, Number(o.byteNoti) || 0);
    const conByte = Math.max(0, Math.round(Number(o.conByte) || 0));
    if (!totale || !conByte || !byteNoti) return null;
    return Math.round(byteNoti / conByte * totale);
  }

  function byteLeggibili(byte) {
    const valore = Math.max(0, Number(byte) || 0);
    if (valore < 1024) return valore + ' B';
    if (valore < 1048576) return (valore / 1024).toFixed(0) + ' KB';
    return (valore / 1048576).toFixed(1) + ' MB';
  }

  const API = {
    ZOOM: ZOOM,
    TASSELLI_MAX: TASSELLI_MAX,
    GIORNI_VECCHIA: GIORNI_VECCHIA,
    coordinateValide: coordinateValide,
    tasselliAttorno: tasselliAttorno,
    tasselliPercorso: tasselliPercorso,
    campionaPercorso: campionaPercorso,
    interpolaPercorso: interpolaPercorso,
    statoCache: statoCache,
    stimaDownload: stimaDownload,
    byteLeggibili: byteLeggibili
  };

  
  if (typeof window !== 'undefined') window.MappaCache = API;
  return API;
})(typeof window !== 'undefined' ? window : globalThis);

export default Modulo;
export const ZOOM = Modulo.ZOOM;
export const TASSELLI_MAX = Modulo.TASSELLI_MAX;
export const GIORNI_VECCHIA = Modulo.GIORNI_VECCHIA;
export const coordinateValide = Modulo.coordinateValide;
export const tasselliAttorno = Modulo.tasselliAttorno;
export const tasselliPercorso = Modulo.tasselliPercorso;
export const campionaPercorso = Modulo.campionaPercorso;
export const interpolaPercorso = Modulo.interpolaPercorso;
export const statoCache = Modulo.statoCache;
export const stimaDownload = Modulo.stimaDownload;
export const byteLeggibili = Modulo.byteLeggibili;
