/* Muovi Bologna — zone di limitazione della velocità del Comune di Bologna.
 *
 * I dati arrivano dal dataset open data `zone-30kmh-bologna`, normalizzato in
 * `data/zone-30.json` dallo script `scripts/aggiorna-zone.js`. Le zone con
 * TIPO `EX` (non più vigenti) non entrano nel dataset pubblicato.
 *
 * Il modulo serve a due cose:
 *   - sapere se un punto è dentro una zona e quale limite vale (ZVL, ZR,
 *     ZTLS, APU, Area T-Days);
 *   - costruire le feature GeoJSON per la mappa, compresa l'Area T-Days del
 *     weekend.
 */
const Modulo = (function () {
  'use strict';

  const SCHEMA = 1;
  const FONTE_URL = 'https://opendata.comune.bologna.it/explore/dataset/zone-30kmh-bologna/';
  const TIPI = ['APU', 'T', 'ZR', 'ZTLS', 'ZTLS-ZR', 'ZVL'];

  function testo(valore) {
    return String(valore == null ? '' : valore).replace(/\s+/g, ' ').trim();
  }

  function numero(valore) {
    const n = Number(valore);
    return Number.isFinite(n) ? n : null;
  }

  function coppia(valore) {
    if (!Array.isArray(valore) || valore.length < 2) return null;
    const lon = Number(valore[0]);
    const lat = Number(valore[1]);
    return Number.isFinite(lon) && Number.isFinite(lat) ? [lon, lat] : null;
  }

  function anello(valore) {
    if (!Array.isArray(valore)) return [];
    const punti = valore.map(coppia).filter(Boolean);
    if (punti.length && (punti[0][0] !== punti[punti.length - 1][0] ||
      punti[0][1] !== punti[punti.length - 1][1])) {
      punti.push(punti[0].slice());
    }
    return punti.length >= 4 ? punti : [];
  }

  function poligono(valore) {
    if (!Array.isArray(valore) || !valore.length) return [];
    const anelli = valore.map(anello).filter((a) => a.length >= 4);
    return anelli.length && anelli[0].length >= 4 ? anelli : [];
  }

  function geometria(valore) {
    if (!valore || typeof valore !== 'object') return null;
    const g = valore.type === 'Feature' ? valore.geometry : valore;
    if (!g || !g.coordinates) return null;
    if (g.type === 'Polygon') {
      const coordinate = poligono(g.coordinates);
      return coordinate.length ? { type: 'Polygon', coordinates: coordinate } : null;
    }
    if (g.type === 'MultiPolygon') {
      const coordinate = g.coordinates.map(poligono).filter((p) => p.length);
      return coordinate.length ? { type: 'MultiPolygon', coordinates: coordinate } : null;
    }
    return null;
  }

  function normalizzaZona(voce) {
    if (!voce || typeof voce !== 'object') return null;
    const tipo = testo(voce.tipo).toUpperCase();
    if (!tipo || tipo === 'EX') return null;
    const nome = testo(voce.nome) || tipo;
    const limite = numero(voce.limite);
    const geo = geometria(voce.geometry || voce.area || voce.geo_shape || voce.geometria);
    if (!geo) return null;
    return {
      nome: nome,
      tipo: tipo,
      limite: limite != null && limite > 0 ? Math.round(limite) : null,
      geometry: geo
    };
  }

  function normalizza(dati) {
    const elenco = Array.isArray(dati)
      ? dati
      : (dati && Array.isArray(dati.zone) ? dati.zone : []);
    const zone = elenco
      .map((voce) => (voce && voce.geometry && voce.tipo ? voce : normalizzaZona(voce)))
      .filter(Boolean);
    return {
      schema: SCHEMA,
      fonte: (dati && testo(dati.fonte)) || 'Comune di Bologna — Zone limitazione velocità',
      fonteUrl: (dati && testo(dati.fonteUrl)) || FONTE_URL,
      licenza: (dati && testo(dati.licenza)) || 'CC BY 4.0',
      aggiornato: (dati && testo(dati.aggiornato)) || '',
      zone: zone
    };
  }

  // Ray casting con controllo del bordo: un punto esattamente sul confine è
  // considerato dentro la zona.
  function sulSegmento(lon, lat, a, b) {
    const eps = 1e-12;
    const cross = (lon - a[0]) * (b[1] - a[1]) - (lat - a[1]) * (b[0] - a[0]);
    if (Math.abs(cross) > eps) return false;
    return lon >= Math.min(a[0], b[0]) - eps && lon <= Math.max(a[0], b[0]) + eps &&
      lat >= Math.min(a[1], b[1]) - eps && lat <= Math.max(a[1], b[1]) + eps;
  }

  function dentroAnello(lon, lat, anelloPunti) {
    if (!Array.isArray(anelloPunti) || anelloPunti.length < 3) return false;
    let dentro = false;
    for (let i = 0, j = anelloPunti.length - 1; i < anelloPunti.length; j = i++) {
      const a = anelloPunti[j];
      const b = anelloPunti[i];
      if (!a || !b) continue;
      if (sulSegmento(lon, lat, a, b)) return true;
      const incrocia = ((b[1] > lat) !== (a[1] > lat)) &&
        (lon < ((a[0] - b[0]) * (lat - b[1])) / (a[1] - b[1]) + b[0]);
      if (incrocia) dentro = !dentro;
    }
    return dentro;
  }

  function dentroPoligono(lon, lat, anelli) {
    if (!Array.isArray(anelli) || !anelli.length) return false;
    if (!dentroAnello(lon, lat, anelli[0])) return false;
    for (let i = 1; i < anelli.length; i += 1) {
      if (dentroAnello(lon, lat, anelli[i])) return false;
    }
    return true;
  }

  function dentroZona(lon, lat, zona) {
    const geo = zona && zona.geometry;
    if (!geo) return false;
    if (geo.type === 'Polygon') return dentroPoligono(lon, lat, geo.coordinates);
    if (geo.type === 'MultiPolygon') {
      return geo.coordinates.some((anelli) => dentroPoligono(lon, lat, anelli));
    }
    return false;
  }

  function puntoCoordinate(punto) {
    if (Array.isArray(punto)) {
      const lon = Number(punto[0]);
      const lat = Number(punto[1]);
      return Number.isFinite(lon) && Number.isFinite(lat) ? [lon, lat] : null;
    }
    if (punto && punto.lat != null && punto.lon != null) {
      const lon = Number(punto.lon);
      const lat = Number(punto.lat);
      return Number.isFinite(lon) && Number.isFinite(lat) ? [lon, lat] : null;
    }
    return null;
  }

  /** Tutte le zone vigenti che contengono un punto. */
  function zoneAlPunto(punto, dati) {
    const coordinate = puntoCoordinate(punto);
    if (!coordinate) return [];
    const zone = Array.isArray(dati) ? dati : (dati && Array.isArray(dati.zone) ? dati.zone : []);
    const lon = coordinate[0];
    const lat = coordinate[1];
    return zone.filter((zona) => zona && zona.tipo !== 'EX' && dentroZona(lon, lat, zona));
  }

  /** Il limite più basso tra le zone che contengono il punto, oppure null. */
  function limite(punto, dati) {
    const zone = zoneAlPunto(punto, dati)
      .map((zona) => numero(zona.limite))
      .filter((n) => n != null && n > 0);
    return zone.length ? Math.min.apply(null, zone) : null;
  }

  function areaT(dati) {
    const zone = Array.isArray(dati) ? dati : (dati && Array.isArray(dati.zone) ? dati.zone : []);
    return zone.filter((zona) => zona && String(zona.tipo).toUpperCase() === 'T');
  }

  function weekend(data) {
    const giorno = data instanceof Date ? data : new Date(data);
    if (!giorno || Number.isNaN(giorno.getTime())) return false;
    const g = giorno.getDay();
    return g === 0 || g === 6;
  }

  /** FeatureCollection GeoJSON per le zone (usata dalla mappa). */
  function featureCollection(dati, opzioni) {
    const scelte = opzioni || {};
    const zone = Array.isArray(dati) ? dati : (dati && Array.isArray(dati.zone) ? dati.zone : []);
    const tipo = scelte.tipo ? String(scelte.tipo).toUpperCase() : null;
    const features = zone
      .filter((zona) => zona && zona.geometry && (!tipo || String(zona.tipo).toUpperCase() === tipo))
      .map((zona, indice) => ({
        type: 'Feature',
        id: 'zona-' + (zona.tipo || 'z') + '-' + indice,
        properties: { nome: zona.nome || '', tipo: zona.tipo || '', limite: zona.limite || null },
        geometry: zona.geometry
      }));
    return { type: 'FeatureCollection', features: features };
  }

  return {
    SCHEMA: SCHEMA,
    FONTE_URL: FONTE_URL,
    TIPI: TIPI,
    normalizzaZona: normalizzaZona,
    normalizza: normalizza,
    zoneAlPunto: zoneAlPunto,
    limite: limite,
    areaT: areaT,
    weekend: weekend,
    featureCollection: featureCollection
  };
})();

export default Modulo;
export const SCHEMA = Modulo.SCHEMA;
export const FONTE_URL = Modulo.FONTE_URL;
export const TIPI = Modulo.TIPI;
export const normalizzaZona = Modulo.normalizzaZona;
export const normalizza = Modulo.normalizza;
export const zoneAlPunto = Modulo.zoneAlPunto;
export const limite = Modulo.limite;
export const areaT = Modulo.areaT;
export const weekend = Modulo.weekend;
export const featureCollection = Modulo.featureCollection;
