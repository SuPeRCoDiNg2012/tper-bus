/* Muovi Bologna — contratti del routing pedonale
 * Le coordinate dell'app sono [lon, lat]; Valhalla vuole {lat, lon} e
 * restituisce una polyline con precisione 6. Questo modulo è puro, così
 * l'ordine delle coordinate e la decodifica sono coperti dai test.
 */
const Modulo = (function (globale) {
  'use strict';

  // Istanza pubblica FOSSGIS: nessun self-hosting, fair usage.
  const URL_PIEDI = 'https://valhalla1.openstreetmap.de/route';
  const CLIENTE = 'tper-bus.vercel.app';

  function chiave(da, a) {
    return da[0].toFixed(5) + ',' + da[1].toFixed(5) + '|' + a[0].toFixed(5) + ',' + a[1].toFixed(5);
  }

  function url() {
    return URL_PIEDI;
  }

  // Corpo POST: Valhalla non accetta le coordinate in query come OSRM.
  // Lo stesso contratto vale per la bici: cambia solo il profilo di costo.
  // `lingua` decide la lingua delle istruzioni di svolta (default italiano).
  function corpoProfilo(da, a, costing, lingua, opzioni) {
    const corpo = {
      locations: [
        { lat: da[1], lon: da[0] },
        { lat: a[1], lon: a[0] }
      ],
      costing: costing,
      units: 'meters',
      language: lingua === 'en' ? 'en-US' : 'it-IT'
    };
    if (opzioni && Object.keys(opzioni).length) {
      corpo.costing_options = {};
      corpo.costing_options[costing] = opzioni;
    }
    return JSON.stringify(corpo);
  }

  function corpo(da, a, lingua) {
    return corpoProfilo(da, a, 'pedestrian', lingua);
  }

  // Preferenze bici: Valhalla non ha un interruttore per i sanpietrini, ma
  // avoid_bad_surfaces li penalizza; use_roads basso evita le strade trafficate.
  function opzioniBici(preferenze) {
    const p = preferenze && typeof preferenze === 'object' ? preferenze : {};
    const opzioni = {};
    if (p.evitaScalini) opzioni.steps_factor = 1000;
    if (p.evitaSanPietrini) opzioni.avoid_bad_surfaces = 0.9;
    if (p.evitaStradeAffollate) {
      opzioni.use_roads = 0.1;
      opzioni.use_living_streets = 0.9;
    }
    return opzioni;
  }

  function corpoBici(da, a, lingua, preferenze) {
    return corpoProfilo(da, a, 'bicycle', lingua, opzioniBici(preferenze));
  }

  function intestazioni() {
    return {
      'content-type': 'application/json',
      'X-Client-Id': CLIENTE
    };
  }

  // Polyline con precisione variabile: Valhalla usa 6, non 5.
  function decodifica(testo, precisione) {
    const fattore = Math.pow(10, precisione || 6);
    let indice = 0;
    let lat = 0;
    let lon = 0;
    const coordinate = [];
    while (indice < testo.length) {
      let risultato = 0;
      let spostamento = 0;
      let byte;
      do {
        byte = testo.charCodeAt(indice) - 63;
        indice += 1;
        risultato |= (byte & 0x1f) << spostamento;
        spostamento += 5;
      } while (byte >= 0x20);
      lat += (risultato & 1) ? ~(risultato >> 1) : (risultato >> 1);
      risultato = 0;
      spostamento = 0;
      do {
        byte = testo.charCodeAt(indice) - 63;
        indice += 1;
        risultato |= (byte & 0x1f) << spostamento;
        spostamento += 5;
      } while (byte >= 0x20);
      lon += (risultato & 1) ? ~(risultato >> 1) : (risultato >> 1);
      coordinate.push([lon / fattore, lat / fattore]);
    }
    return coordinate;
  }

  // Legge dal trip Valhalla sia la geometria sia le manovre di svolta. Ogni
  // manovra porta l'istruzione, il punto finale e i metri del tratto, presi
  // dagli indici della shape: il dato resta in cache con la geometria.
  function percorsoRisposta(dati) {
    const trip = dati && dati.trip;
    if (!trip || !Array.isArray(trip.legs)) return null;
    const coordinate = [];
    const manovre = [];
    trip.legs.forEach((leg) => {
      if (!leg || typeof leg.shape !== 'string' || !leg.shape) return;
      const punti = decodifica(leg.shape, 6);
      if (punti.length < 2) return;
      const indice = (valore, predefinito) => {
        const n = Number(valore);
        return Number.isFinite(n) ? Math.max(0, Math.min(punti.length - 1, Math.floor(n))) : predefinito;
      };
      (Array.isArray(leg.maneuvers) ? leg.maneuvers : []).forEach((m) => {
        if (!m || typeof m !== 'object') return;
        const tipo = Number(m.type) || 0;
        // I tipi 4-6 sono l'arrivo: la navigazione lo dice già da sola.
        if (tipo >= 4 && tipo <= 6) return;
        const istruzione = typeof m.instruction === 'string' ? m.instruction.replace(/\s+/g, ' ').trim() : '';
        if (!istruzione) return;
        const fine = indice(m.end_shape_index, punti.length - 1);
        const inizio = Math.min(fine, indice(m.begin_shape_index, fine));
        manovre.push({
          tipo: tipo,
          istruzione: istruzione,
          via: Array.isArray(m.street_names) && m.street_names.length ? String(m.street_names[0]) : '',
          punto: punti[fine].slice(),
          metri: Math.round(lunghezza(punti.slice(inizio, fine + 1)))
        });
      });
      punti.forEach((punto) => coordinate.push(punto));
    });
    return coordinate.length > 1 ? { geometria: coordinate, manovre: manovre } : null;
  }

  function geometriaRisposta(dati) {
    const percorso = percorsoRisposta(dati);
    return percorso ? percorso.geometria : null;
  }

  // Lunghezza in metri della polilinea pedonale, con la stessa formula usata
  // per le distanze in linea d'aria. Serve a scartare geometrie corrotte o
  // assurde (per esempio un percorso pedonale di decine di chilometri).
  function lunghezza(coordinate) {
    if (!Array.isArray(coordinate) || coordinate.length < 2) return 0;
    const R = 6371000;
    const rad = Math.PI / 180;
    let totale = 0;
    for (let i = 1; i < coordinate.length; i += 1) {
      const a = coordinate[i - 1];
      const b = coordinate[i];
      if (!a || !b) continue;
      const dLat = (b[1] - a[1]) * rad;
      const dLon = (b[0] - a[0]) * rad;
      const s = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
      totale += 2 * R * Math.asin(Math.sqrt(s));
    }
    return totale;
  }

  function valida(coordinate, massimoMetri) {
    return Array.isArray(coordinate) && coordinate.length > 1 &&
      (!massimoMetri || lunghezza(coordinate) <= massimoMetri);
  }

  const API = {
    URL_PIEDI: URL_PIEDI,
    CLIENTE: CLIENTE,
    chiave: chiave,
    url: url,
    corpo: corpo,
    corpoProfilo: corpoProfilo,
    corpoBici: corpoBici,
    intestazioni: intestazioni,
    decodifica: decodifica,
    percorsoRisposta: percorsoRisposta,
    geometriaRisposta: geometriaRisposta,
    lunghezza: lunghezza,
    valida: valida
  };
  
  if (typeof window !== 'undefined') window.Piedi = API;
  return API;
})(typeof window !== 'undefined' ? window : globalThis);

export default Modulo;
export const URL_PIEDI = Modulo.URL_PIEDI;
export const CLIENTE = Modulo.CLIENTE;
export const chiave = Modulo.chiave;
export const url = Modulo.url;
export const corpo = Modulo.corpo;
export const corpoProfilo = Modulo.corpoProfilo;
export const corpoBici = Modulo.corpoBici;
export const intestazioni = Modulo.intestazioni;
export const decodifica = Modulo.decodifica;
export const percorsoRisposta = Modulo.percorsoRisposta;
export const geometriaRisposta = Modulo.geometriaRisposta;
export const lunghezza = Modulo.lunghezza;
export const valida = Modulo.valida;
