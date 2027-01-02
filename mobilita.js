/* Muovi Bologna — bici in condivisione e colonnine di ricarica.
 *
 * I punti vengono chiesti in tempo reale al browser a OpenStreetMap tramite
 * Overpass, per l'area visibile sulla mappa: coprono tutte le province
 * dell'Emilia-Romagna, senza dataset da rigenerare. Overpass non espone la
 * disponibilità dei mezzi o degli stalli: quei dati restano dichiarati come
 * non disponibili, senza inventare numeri.
 */
const Modulo = (function () {
  'use strict';

  const ENDPOINT = 'https://overpass-api.de/api/interpreter';
  const FALLBACK = 'https://overpass.openstreetmap.fr/api/interpreter';
  const FONTE_URL = 'https://www.openstreetmap.org/copyright';
  const LIMITI_ER = { ovest: 9.1, sud: 43.7, est: 12.85, nord: 45.25 };
  const SPAN_LON_MAX = 0.8;
  const SPAN_LAT_MAX = 0.55;
  const MAX_PUNTI = 200;

  function numero(valore) {
    if (valore == null || valore === '') return null;
    const n = Number(String(valore).replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  }

  function testo(valore) {
    return String(valore == null ? '' : valore).replace(/\s+/g, ' ').trim();
  }

  function limita(valore, minimo, massimo) {
    return Math.min(massimo, Math.max(minimo, valore));
  }

  // Area della query: ritaglia sulla mappa e limita l'ampiezza, così Overpass
  // risponde in fretta anche se la mappa è molto larga.
  function areaQuery(bounds) {
    if (!bounds) return null;
    const sud = numero(bounds.sud != null ? bounds.sud : (bounds.south != null ? bounds.south : (bounds[0] && bounds[0][1])));
    const ovest = numero(bounds.ovest != null ? bounds.ovest : (bounds.west != null ? bounds.west : (bounds[0] && bounds[0][0])));
    const nord = numero(bounds.nord != null ? bounds.nord : (bounds.north != null ? bounds.north : (bounds[1] && bounds[1][1])));
    const est = numero(bounds.est != null ? bounds.est : (bounds.east != null ? bounds.east : (bounds[1] && bounds[1][0])));
    if ([sud, ovest, nord, est].some(function (v) { return v == null; })) return null;
    let s = limita(Math.min(sud, nord), LIMITI_ER.sud, LIMITI_ER.nord);
    let n = limita(Math.max(sud, nord), LIMITI_ER.sud, LIMITI_ER.nord);
    let o = limita(Math.min(ovest, est), LIMITI_ER.ovest, LIMITI_ER.est);
    let e = limita(Math.max(ovest, est), LIMITI_ER.ovest, LIMITI_ER.est);
    if (e <= o || n <= s) return null;
    if (e - o > SPAN_LON_MAX) {
      const centro = (o + e) / 2;
      o = centro - SPAN_LON_MAX / 2;
      e = centro + SPAN_LON_MAX / 2;
    }
    if (n - s > SPAN_LAT_MAX) {
      const centro = (s + n) / 2;
      s = centro - SPAN_LAT_MAX / 2;
      n = centro + SPAN_LAT_MAX / 2;
    }
    o = limita(o, LIMITI_ER.ovest, LIMITI_ER.est);
    e = limita(e, LIMITI_ER.ovest, LIMITI_ER.est);
    s = limita(s, LIMITI_ER.sud, LIMITI_ER.nord);
    n = limita(n, LIMITI_ER.sud, LIMITI_ER.nord);
    return { sud: s, ovest: o, nord: n, est: e };
  }

  function chiaveArea(area) {
    if (!area) return '';
    return [area.sud, area.ovest, area.nord, area.est]
      .map(function (v) { return Number(v).toFixed(3); }).join(',');
  }

  function queryOverpass(area, tipo) {
    if (!area) return '';
    const filtro = tipo === 'bici'
      ? 'nwr["amenity"="bicycle_rental"]["access"!="private"]'
      : 'nwr["amenity"="charging_station"]["access"!="private"]';
    const bbox = [area.sud, area.ovest, area.nord, area.est]
      .map(function (v) { return Number(v).toFixed(5); }).join(',');
    return '[out:json][timeout:20];(' + filtro + '(' + bbox + '););out center tags ' + MAX_PUNTI + ';';
  }

  function indirizzoDa(tags) {
    const via = [tags['addr:street'], tags['addr:housenumber']].filter(Boolean).join(' ');
    const citta = testo(tags['addr:city']);
    return { via: testo(via), citta: citta };
  }

  function preseDa(tags) {
    const prese = [];
    Object.keys(tags).forEach(function (chiave) {
      const trovata = /^(?:charging_station:)?socket:([^:]+)(?::output)?$/.exec(chiave);
      if (!trovata) return;
      if (/:output$/.test(chiave)) return;
      if (trovata[1] === 'count') return;
      const valore = testo(tags[chiave]);
      if (valore !== '' && valore !== 'no' && prese.indexOf(trovata[1]) === -1) prese.push(trovata[1]);
    });
    return prese;
  }

  function nomePresa(chiave) {
    const k = testo(chiave).toLowerCase();
    if (k === 'type2' || k === 'type2_combo' || k === 'type2_cable') return k === 'type2' ? 'Tipo 2' : 'Tipo 2 CCS';
    if (k === 'ccs' || k === 'combo') return 'CCS';
    if (k === 'chademo') return 'CHAdeMO';
    if (k === 'schuko') return 'Schuko';
    if (k === 'type3') return 'Tipo 3';
    if (k === 'tesla_supercharger' || k === 'tesla_destination') return 'Tesla';
    return chiave;
  }

  function normalizzaElemento(elemento, tipo) {
    if (!elemento || typeof elemento !== 'object') return null;
    const tags = elemento.tags && typeof elemento.tags === 'object' ? elemento.tags : {};
    const atteso = tipo === 'bici' ? 'bicycle_rental' : 'charging_station';
    if (tags.amenity !== atteso) return null;
    const centro = elemento.center && typeof elemento.center === 'object' ? elemento.center : {};
    const lat = numero(elemento.lat != null ? elemento.lat : centro.lat);
    const lon = numero(elemento.lon != null ? elemento.lon : centro.lon);
    if (lat == null || lon == null) return null;
    const indirizzo = indirizzoDa(tags);
    const base = {
      id: tipo + '-' + (elemento.type || 'n') + '-' + (elemento.id != null ? elemento.id : [lat, lon].join(',')),
      tipo: tipo,
      lat: lat,
      lon: lon,
      indirizzo: indirizzo.via,
      citta: indirizzo.citta,
      orari: testo(tags.opening_hours),
      accesso: testo(tags.access),
      fonte: 'OpenStreetMap',
      fonteUrl: FONTE_URL
    };
    if (tipo === 'bici') {
      return Object.assign(base, {
        nome: testo(tags.name) || testo(tags.network) || testo(tags.operator) || 'Bici in condivisione',
        operatore: testo(tags.operator) || testo(tags.network),
        rete: testo(tags.network),
        capacita: numero(tags.capacity),
        servizio: testo(tags.bicycle_rental),
        disponibilita: 'non disponibile'
      });
    }
    return Object.assign(base, {
      nome: testo(tags.name) || testo(tags.brand) || testo(tags.operator) || 'Colonnina di ricarica',
      operatore: testo(tags.operator) || testo(tags.brand) || testo(tags.network),
      potenza: testo(tags['charging_station:output'] || tags.maxpower || tags['socket:type2:output']),
      prese: preseDa(tags).map(nomePresa),
      capacita: numero(tags.capacity || tags['charging_station:capacity']),
      costo: testo(tags.fee),
      disponibilita: 'non disponibile'
    });
  }

  function normalizzaOverpass(dati, tipo) {
    const elementi = dati && Array.isArray(dati.elements) ? dati.elements : [];
    const visti = new Set();
    const punti = [];
    elementi.forEach(function (elemento) {
      const punto = normalizzaElemento(elemento, tipo === 'bici' ? 'bici' : 'colonnine');
      if (!punto || visti.has(punto.id)) return;
      visti.add(punto.id);
      punti.push(punto);
    });
    return {
      tipo: tipo === 'bici' ? 'bici' : 'colonnine',
      fonte: 'OpenStreetMap',
      fonteUrl: FONTE_URL,
      punti: punti
    };
  }

  function distanzaMetri(a, b) {
    if (!a || !b) return Infinity;
    const lat1 = Number(a.lat), lon1 = Number(a.lon);
    const lat2 = Number(b.lat), lon2 = Number(b.lon);
    if (![lat1, lon1, lat2, lon2].every(Number.isFinite)) return Infinity;
    const r = 6371000;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const s = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * r * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
  }

  function piuVicini(punto, punti, massimo) {
    const elenco = Array.isArray(punti) ? punti : [];
    const max = Number(massimo) > 0 ? Number(massimo) : 3;
    return elenco.map(function (voce) {
      return { punto: voce, distanza: distanzaMetri(punto, voce) };
    }).filter(function (voce) { return Number.isFinite(voce.distanza); })
      .sort(function (a, b) { return a.distanza - b.distanza || String(a.punto.id).localeCompare(String(b.punto.id)); })
      .slice(0, max);
  }

  function testoDettagli(punto) {
    if (!punto) return [];
    const righe = [];
    // Gestore e rete spesso coincidono (es. «C'entro in bici»): una riga sola.
    const aggiungi = function (valore) {
      const testoPulito = testo(valore);
      if (testoPulito && righe.indexOf(testoPulito) < 0) righe.push(testoPulito);
    };
    aggiungi(punto.operatore);
    const luogo = [punto.indirizzo, punto.citta].filter(Boolean).join(' · ');
    aggiungi(luogo);
    if (punto.tipo === 'bici') {
      if (punto.capacita) aggiungi(punto.capacita + (punto.capacita === 1 ? ' posto' : ' posti'));
      aggiungi(punto.rete);
      aggiungi('Disponibilità bici non esposta dal gestore');
    } else {
      if (punto.potenza) aggiungi('Potenza ' + punto.potenza);
      if (punto.capacita) aggiungi(punto.capacita + (punto.capacita === 1 ? ' punto di ricarica' : ' punti di ricarica'));
      if (punto.prese && punto.prese.length) aggiungi('Prese: ' + punto.prese.join(', '));
      if (punto.costo) aggiungi(punto.costo === 'yes' ? 'A pagamento' : (punto.costo === 'no' ? 'Gratuita' : punto.costo));
      aggiungi('Disponibilità in tempo reale non disponibile');
    }
    if (punto.orari) aggiungi('Orari: ' + punto.orari);
    return righe;
  }

  return {
    ENDPOINT: ENDPOINT,
    FALLBACK: FALLBACK,
    FONTE_URL: FONTE_URL,
    LIMITI_ER: LIMITI_ER,
    SPAN_LON_MAX: SPAN_LON_MAX,
    SPAN_LAT_MAX: SPAN_LAT_MAX,
    MAX_PUNTI: MAX_PUNTI,
    areaQuery: areaQuery,
    chiaveArea: chiaveArea,
    queryOverpass: queryOverpass,
    nomePresa: nomePresa,
    normalizzaElemento: normalizzaElemento,
    normalizzaOverpass: normalizzaOverpass,
    distanzaMetri: distanzaMetri,
    piuVicini: piuVicini,
    testoDettagli: testoDettagli
  };
})();

export default Modulo;
export const ENDPOINT = Modulo.ENDPOINT;
export const FALLBACK = Modulo.FALLBACK;
export const FONTE_URL = Modulo.FONTE_URL;
export const LIMITI_ER = Modulo.LIMITI_ER;
export const SPAN_LON_MAX = Modulo.SPAN_LON_MAX;
export const SPAN_LAT_MAX = Modulo.SPAN_LAT_MAX;
export const MAX_PUNTI = Modulo.MAX_PUNTI;
export const areaQuery = Modulo.areaQuery;
export const chiaveArea = Modulo.chiaveArea;
export const queryOverpass = Modulo.queryOverpass;
export const nomePresa = Modulo.nomePresa;
export const normalizzaElemento = Modulo.normalizzaElemento;
export const normalizzaOverpass = Modulo.normalizzaOverpass;
export const distanzaMetri = Modulo.distanzaMetri;
export const piuVicini = Modulo.piuVicini;
export const testoDettagli = Modulo.testoDettagli;
