/* Muovi Bologna — cantieri stradali del Comune di Bologna.
 *
 * I dati arrivano dal dataset open data `lavori-pubblici`, normalizzato in
 * `data/cantieri.json` dallo script `scripts/aggiorna-cantieri.js`. La UI
 * chiede solo:
 *   - quali cantieri sono in corso oggi e hanno una restrizione al traffico;
 *   - quali sono vicini a una tratta o a un percorso, entro un raggio in metri.
 *
 * La distanza è calcolata in metri sul piano locale: sufficiente per un raggio
 * di poche decine di metri e senza dipendenze.
 */
const Modulo = (function () {
  'use strict';

  const SCHEMA = 1;
  const RAGGIO_METRI = 60;
  const RAGGIO_FERMATA_METRI = 200;
  const MAX_VICINI = 3;
  const FONTE_URL = 'https://opendata.comune.bologna.it/explore/dataset/lavori-pubblici/';

  function testo(valore) {
    return String(valore == null ? '' : valore).replace(/\s+/g, ' ').trim();
  }

  function numero(valore) {
    const n = Number(valore);
    return Number.isFinite(n) ? n : null;
  }

  function dataSolo(valore) {
    const iso = testo(valore);
    const trovata = /^(\d{4}-\d{2}-\d{2})/.exec(iso);
    return trovata ? trovata[1] : '';
  }

  function normalizzaCantiere(voce) {
    if (!voce || typeof voce !== 'object') return null;
    const pinpoint = voce.pinpoint || {};
    const lat = numero(voce.lat != null ? voce.lat : pinpoint.lat);
    const lon = numero(voce.lon != null ? voce.lon : pinpoint.lon);
    if (lat == null || lon == null) return null;
    const id = testo(voce.id);
    if (!id) return null;
    const misura = testo(voce.misura != null ? voce.misura : voce.trafficchangesmeasure);
    const indirizzo = testo(voce.indirizzo != null ? voce.indirizzo : voce.address);
    const quartiere = testo(voce.quartiere != null ? voce.quartiere : voce.neighborhood1);
    const stato = testo(voce.stato != null ? voce.stato : voce.status);
    const descrizione = testo(voce.descrizione != null ? voce.descrizione : voce.description);
    const note = testo(voce.note != null ? voce.note : voce.visualizationnotes);
    const inizio = dataSolo(voce.inizio != null ? voce.inizio : voce.effectivestartdate);
    const fine = dataSolo(voce.fine != null ? voce.fine : voce.effectiveenddate);
    return {
      id: id,
      lat: lat,
      lon: lon,
      indirizzo: indirizzo,
      quartiere: quartiere,
      stato: stato,
      misura: misura,
      descrizione: descrizione,
      note: note,
      inizio: inizio,
      fine: fine,
      restrizione: !!misura && !/^(nessuna|nessun|no|none)$/i.test(misura)
    };
  }

  function normalizza(dati) {
    const elenco = Array.isArray(dati)
      ? dati
      : (dati && Array.isArray(dati.cantieri) ? dati.cantieri : []);
    const cantieri = elenco.map(normalizzaCantiere).filter(Boolean);
    return {
      schema: SCHEMA,
      fonte: (dati && testo(dati.fonte)) || 'Comune di Bologna — Lavori pubblici',
      fonteUrl: (dati && testo(dati.fonteUrl)) || FONTE_URL,
      licenza: (dati && testo(dati.licenza)) || 'CC BY 4.0',
      aggiornato: (dati && dataSolo(dati.aggiornato)) || '',
      cantieri: cantieri
    };
  }

  // Un cantiere è in corso se lo stato non dice il contrario e oggi cade tra
  // inizio e fine. Le date mancanti non escludono il cantiere.
  function inCorso(cantiere, oggi) {
    if (!cantiere) return false;
    const stato = String(cantiere.stato || '').toLowerCase();
    if (/(concluso|chiuso|archiviato|finito|completato|annullato)/.test(stato)) return false;
    const giorno = dataSolo(oggi);
    if (giorno) {
      if (cantiere.inizio && cantiere.inizio > giorno) return false;
      if (cantiere.fine && cantiere.fine < giorno) return false;
    }
    return true;
  }

  // Avviso nel percorso: solo cantieri in corso con una restrizione reale.
  function attivo(cantiere, oggi) {
    if (!cantiere) return false;
    const misura = testo(cantiere.misura);
    const restrizione = cantiere.restrizione !== undefined
      ? !!cantiere.restrizione
      : (!!misura && !/^(nessuna|nessun|no|none)$/i.test(misura));
    if (!restrizione) return false;
    return inCorso(cantiere, oggi);
  }

  function distanzaMetri(a, b) {
    const lat = ((a[1] + b[1]) / 2) * Math.PI / 180;
    const dx = (a[0] - b[0]) * 111320 * Math.cos(lat);
    const dy = (a[1] - b[1]) * 110540;
    return Math.hypot(dx, dy);
  }

  // Distanza tra un punto e un segmento, nel piano locale in metri.
  function distanzaPuntoSegmento(punto, a, b) {
    const coseno = Math.cos((punto[1] * Math.PI) / 180);
    const kx = 111320 * coseno;
    const ky = 110540;
    const ax = (a[0] - punto[0]) * kx;
    const ay = (a[1] - punto[1]) * ky;
    const bx = (b[0] - punto[0]) * kx;
    const by = (b[1] - punto[1]) * ky;
    const dx = bx - ax;
    const dy = by - ay;
    const lunghezza2 = dx * dx + dy * dy;
    let t = 0;
    if (lunghezza2 > 0) {
      t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / lunghezza2));
    }
    const cx = ax + t * dx;
    const cy = ay + t * dy;
    return Math.hypot(cx, cy);
  }

  // `linea` è una sequenza di [lon, lat] come gli altri moduli della mappa.
  function distanzaDaLinea(punto, linea) {
    if (!punto || !Array.isArray(linea) || !linea.length) return Infinity;
    if (linea.length === 1) return distanzaMetri(punto, linea[0]);
    let minore = Infinity;
    for (let i = 1; i < linea.length; i += 1) {
      const a = linea[i - 1];
      const b = linea[i];
      if (!Array.isArray(a) || !Array.isArray(b)) continue;
      const distanza = distanzaPuntoSegmento(punto, a, b);
      if (distanza < minore) minore = distanza;
    }
    return minore;
  }

  /**
   * Cantieri in corso con restrizione che la linea avvicina entro il raggio.
   * Restituisce `{ cantiere, distanza }` ordinati dal più vicino.
   */
  function vicini(linea, cantieri, opzioni) {
    const scelte = opzioni || {};
    const raggio = scelte.raggio != null ? Number(scelte.raggio) : RAGGIO_METRI;
    const oggi = scelte.oggi || '';
    const elenco = Array.isArray(cantieri) ? cantieri : [];
    const trovati = [];
    elenco.forEach((voce) => {
      const cantiere = voce && voce.restrizione !== undefined ? voce : normalizzaCantiere(voce);
      if (!cantiere || !attivo(cantiere, oggi)) return;
      const punto = [cantiere.lon, cantiere.lat];
      const distanza = distanzaDaLinea(punto, linea);
      if (distanza <= raggio) trovati.push({ cantiere: cantiere, distanza: distanza });
    });
    return trovati.sort((a, b) =>
      a.distanza - b.distanza || String(a.cantiere.id).localeCompare(String(b.cantiere.id)));
  }

  // Cantieri attivi vicini a più geometrie (es. cammino e corsa dello stesso
  // passo): unisce i risultati, deduplica per id e tiene la distanza minore.
  function viciniPerLinee(linee, cantieri, opzioni) {
    const scelte = opzioni || {};
    const massimo = Number(scelte.max) > 0 ? Number(scelte.max) : Infinity;
    const mappa = new Map();
    (Array.isArray(linee) ? linee : []).forEach((linea) => {
      if (!Array.isArray(linea) || !linea.length) return;
      vicini(linea, cantieri, scelte).forEach((voce) => {
        const id = voce.cantiere.id;
        const esistente = mappa.get(id);
        if (!esistente || voce.distanza < esistente.distanza) mappa.set(id, voce);
      });
    });
    return Array.from(mappa.values()).sort((a, b) =>
      a.distanza - b.distanza || String(a.cantiere.id).localeCompare(String(b.cantiere.id))
    ).slice(0, massimo);
  }

  function coordinate(punto) {
    const coppia = Array.isArray(punto) ? [Number(punto[0]), Number(punto[1])]
      : (punto && punto.lat != null && punto.lon != null ? [Number(punto.lon), Number(punto.lat)] : null);
    return coppia && coppia.every(Number.isFinite) ? coppia : null;
  }

  // Cantieri attivi con restrizione più vicini a un punto (es. una fermata),
  // entro il raggio della fermata. Restituisce `{ cantiere, distanza }`
  // ordinati dal più vicino, al massimo `max`.
  function viciniAlPunto(punto, cantieri, opzioni) {
    const scelte = opzioni || {};
    const raggio = scelte.raggio != null ? Number(scelte.raggio) : RAGGIO_FERMATA_METRI;
    const massimo = Number(scelte.max) > 0 ? Number(scelte.max) : MAX_VICINI;
    const oggi = scelte.oggi || '';
    const coord = coordinate(punto);
    if (!coord) return [];
    const elenco = Array.isArray(cantieri) ? cantieri : [];
    const trovati = [];
    elenco.forEach((voce) => {
      const cantiere = voce && voce.restrizione !== undefined ? voce : normalizzaCantiere(voce);
      if (!cantiere || !attivo(cantiere, oggi)) return;
      const distanza = distanzaMetri([cantiere.lon, cantiere.lat], coord);
      if (distanza <= raggio) trovati.push({ cantiere: cantiere, distanza: distanza });
    });
    return trovati.sort((a, b) =>
      a.distanza - b.distanza || String(a.cantiere.id).localeCompare(String(b.cantiere.id))
    ).slice(0, massimo);
  }

  function testoBreve(valore, massimo) {
    const pulito = testo(valore);
    const limite = Number(massimo) > 0 ? Number(massimo) : 160;
    return pulito.length > limite ? pulito.slice(0, limite - 1).trim() + '…' : pulito;
  }

  return {
    SCHEMA: SCHEMA,
    RAGGIO_METRI: RAGGIO_METRI,
    RAGGIO_FERMATA_METRI: RAGGIO_FERMATA_METRI,
    MAX_VICINI: MAX_VICINI,
    FONTE_URL: FONTE_URL,
    testo: testo,
    dataSolo: dataSolo,
    normalizzaCantiere: normalizzaCantiere,
    normalizza: normalizza,
    inCorso: inCorso,
    attivo: attivo,
    distanzaMetri: distanzaMetri,
    distanzaDaLinea: distanzaDaLinea,
    vicini: vicini,
    viciniPerLinee: viciniPerLinee,
    viciniAlPunto: viciniAlPunto,
    testoBreve: testoBreve
  };
})();

export default Modulo;
export const SCHEMA = Modulo.SCHEMA;
export const RAGGIO_METRI = Modulo.RAGGIO_METRI;
export const RAGGIO_FERMATA_METRI = Modulo.RAGGIO_FERMATA_METRI;
export const MAX_VICINI = Modulo.MAX_VICINI;
export const FONTE_URL = Modulo.FONTE_URL;
export const testo = Modulo.testo;
export const dataSolo = Modulo.dataSolo;
export const normalizzaCantiere = Modulo.normalizzaCantiere;
export const normalizza = Modulo.normalizza;
export const inCorso = Modulo.inCorso;
export const attivo = Modulo.attivo;
export const distanzaMetri = Modulo.distanzaMetri;
export const distanzaDaLinea = Modulo.distanzaDaLinea;
export const vicini = Modulo.vicini;
export const viciniPerLinee = Modulo.viciniPerLinee;
export const viciniAlPunto = Modulo.viciniAlPunto;
export const testoBreve = Modulo.testoBreve;
