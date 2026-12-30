/* «Segui questo bus»: logica pura per seguire una corsa BusOne in tempo reale.
 * Dati in ingresso: corsa BusOne (fermate con orari previsti e ritardo) e
 * veicolo con posizione GPS; fermate GTFS dell'app solo per id e coordinate. */
const SOGLIA_DISCESA = 250;   // metri prima della fermata di discesa
const TOLLERANZA = 900;       // secondi tra l'orario HelloBus e quello BusOne
const ETA_VEICOLO = 180;      // secondi: oltre, la posizione del bus non è più attuale

function numero(valore) {
  if (valore == null || valore === '') return null;
  const n = Number(valore);
  return Number.isFinite(n) ? n : null;
}

// Stessa normalizzazione di busone.js: «b2» e «f600242» sono le fermate GTFS 2 e 600242.
function normalizzaFermata(valore) {
  return String(valore == null ? '' : valore).trim().replace(/^[fb](?=\d)/i, '');
}

// Stessa chiave di busone.js: 13 e 13A sono la stessa linea, Q/A/C restano linee.
function chiaveLinea(nome) {
  const pulito = String(nome == null ? '' : nome)
    .toUpperCase()
    .replace(/\s+/g, '')
    .replace(/[^0-9A-Z]+$/g, '');
  const variante = /^(\d+)[A-Z]+$/.exec(pulito);
  return variante ? variante[1] : pulito;
}

function secondiDaOrario(testo) {
  const trovato = /^(\d{1,2}):(\d{2})$/.exec(String(testo == null ? '' : testo).trim());
  if (!trovato) return null;
  const ore = Number(trovato[1]);
  const minuti = Number(trovato[2]);
  if (ore > 47 || minuti > 59) return null;
  return ore * 3600 + minuti * 60;
}

function deltaOrario(secondi, riferimento) {
  let d = (secondi - riferimento) % 86400;
  if (d > 43200) d -= 86400;
  if (d < -43200) d += 86400;
  return d;
}

// Orario previsto alla fermata della corsa: BusOne lo dà già con il ritardo.
function orarioStimato(corsa, indice) {
  const fermate = corsa && Array.isArray(corsa.fermate) ? corsa.fermate : [];
  const stop = fermate[indice];
  if (!stop || stop.cancellata) return null;
  const quando = stop.arrivoSec != null ? stop.arrivoSec : stop.partenzaSec;
  return numero(quando);
}

// Orario di tabella: l'orario live di Hellobus è quello programmato, mentre
// BusOne dà il previsto già con il ritardo. Si toglie il ritardo per confrontarli.
function orarioTabella(corsa, indice) {
  const previsto = orarioStimato(corsa, indice);
  if (previsto == null) return null;
  const fermate = corsa && Array.isArray(corsa.fermate) ? corsa.fermate : [];
  const stop = fermate[indice];
  const ritardoStop = numero(stop && stop.ritardo);
  const ritardoCorsa = numero(corsa && corsa.ritardo);
  const ritardo = ritardoStop != null ? ritardoStop : (ritardoCorsa != null ? ritardoCorsa : 0);
  return ((previsto - ritardo) % 86400 + 86400) % 86400;
}

function veicoloFresco(veicolo, adessoMs) {
  if (!veicolo) return false;
  const ts = numero(veicolo.ts);
  if (ts == null) return false;
  const adesso = adessoMs != null ? adessoMs : Date.now();
  return Math.abs(adesso / 1000 - ts) <= ETA_VEICOLO;
}

/**
 * Cerca la corsa BusOne che corrisponde a una riga live di fermata.
 * query: { linea, fermataId, ora ('HH:MM'), adessoMs }
 * Restituisce { corsa, veicolo, indice } oppure null.
 * Preferisce una corsa con veicolo GPS fresco; senza GPS segue gli orari BusOne.
 */
function trovaCorsa(dati, query) {
  const q = query || {};
  const linea = chiaveLinea(q.linea);
  const fermata = normalizzaFermata(q.fermataId);
  const target = secondiDaOrario(q.ora);
  if (!linea || !fermata || target == null) return null;
  const adessoMs = q.adessoMs != null ? q.adessoMs : Date.now();
  const corse = (dati && Array.isArray(dati.corse)) ? dati.corse : [];
  const veicoli = (dati && Array.isArray(dati.veicoli)) ? dati.veicoli : [];
  const candidati = [];
  corse.forEach((corsa) => {
    if (!corsa || corsa.cancellata) return;
    if (chiaveLinea(corsa.linea) !== linea) return;
    const fermate = Array.isArray(corsa.fermate) ? corsa.fermate : [];
    let indice = -1;
    for (let i = 0; i < fermate.length; i += 1) {
      const stop = fermate[i];
      if (!stop || stop.cancellata || stop.noData) continue;
      if (normalizzaFermata(stop.id) !== fermata) continue;
      if (orarioStimato(corsa, i) == null) continue;
      indice = i;
      break;
    }
    if (indice < 0) return;
    const scarto = Math.abs(deltaOrario(orarioTabella(corsa, indice), target));
    if (scarto > TOLLERANZA) return;
    const veicolo = veicoli.find((voce) => voce && voce.tripId != null &&
      String(voce.tripId) === String(corsa.id) && veicoloFresco(voce, adessoMs)) || null;
    candidati.push({
      corsa: corsa,
      veicolo: veicolo,
      indice: indice,
      scarto: scarto,
      punteggio: scarto + (veicolo ? 0 : 120)
    });
  });
  if (!candidati.length) return null;
  candidati.sort((a, b) => a.punteggio - b.punteggio || a.scarto - b.scarto);
  const migliore = candidati[0];
  return { corsa: migliore.corsa, veicolo: migliore.veicolo, indice: migliore.indice };
}

// Indice della prossima fermata della corsa: la prima, da `daIndice` in poi,
// il cui orario previsto non è ancora passato (tolleranza 45 s).
function prossimaFermata(corsa, daIndice, adessoSec, tolleranza) {
  const fermate = corsa && Array.isArray(corsa.fermate) ? corsa.fermate : [];
  if (!fermate.length) return -1;
  const passata = tolleranza != null ? Number(tolleranza) : 45;
  const inizio = Math.max(0, Math.min(fermate.length - 1, Number(daIndice) || 0));
  let ultimo = -1;
  for (let i = inizio; i < fermate.length; i += 1) {
    const sec = orarioStimato(corsa, i);
    if (sec == null) continue;
    ultimo = i;
    if (deltaOrario(sec, adessoSec) >= -passata) return i;
  }
  return ultimo >= 0 ? ultimo : inizio;
}

// Fermate successive a quella di salita: sono quelle tra cui scegliere la discesa.
function fermateDopo(corsa, indice) {
  const fermate = corsa && Array.isArray(corsa.fermate) ? corsa.fermate : [];
  const elenco = [];
  for (let i = (Number(indice) || 0) + 1; i < fermate.length; i += 1) {
    const stop = fermate[i];
    if (!stop || stop.cancellata) continue;
    const id = normalizzaFermata(stop.id);
    if (!id) continue;
    elenco.push({ id: id, indice: i, secondi: orarioStimato(corsa, i) });
  }
  return elenco;
}

function distanzaMetri(a, b) {
  if (!a || !b) return null;
  const lat1 = numero(a.lat);
  const lon1 = numero(a.lon);
  const lat2 = numero(b.lat);
  const lon2 = numero(b.lon);
  if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return null;
  const R = 6371000;
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const s = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.asin(Math.sqrt(s));
}

// Circa 250 m prima della fermata: true quando il bus è dentro la soglia.
function deveAvvisare(distanza, soglia) {
  const valore = numero(distanza);
  if (valore == null || valore < 0) return false;
  return valore <= (soglia != null ? Number(soglia) : SOGLIA_DISCESA);
}

const API = {
  SOGLIA_DISCESA,
  TOLLERANZA,
  ETA_VEICOLO,
  normalizzaFermata,
  chiaveLinea,
  secondiDaOrario,
  deltaOrario,
  orarioStimato,
  orarioTabella,
  veicoloFresco,
  trovaCorsa,
  prossimaFermata,
  fermateDopo,
  distanzaMetri,
  deveAvvisare
};
if (typeof window !== 'undefined') window.SeguiBus = API;
export default API;
export { normalizzaFermata, chiaveLinea, secondiDaOrario, deltaOrario, orarioStimato, orarioTabella,
  veicoloFresco, trovaCorsa, prossimaFermata, fermateDopo, distanzaMetri, deveAvvisare };
