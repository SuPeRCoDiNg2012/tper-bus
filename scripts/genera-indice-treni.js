#!/usr/bin/env node
/*
 * genera-indice-treni.js
 *
 * Costruisce data/treni-corse.json dal GTFS Trenitalia: per ogni coppia di
 * stazioni mappate in data/treni-rt.json conserva partenza, arrivo, trip_id e
 * servizio. Il Worker usa questo indice quando l'app non ha ancora visto la
 * corsa live, così una cancellazione totale senza fermate resta associabile.
 *
 * Uso:
 *   node scripts/genera-indice-treni.js [cartella-gtfs] [treni-rt.json] [uscita]
 * Esempio:
 *   node scripts/genera-indice-treni.js .tmp-treni/gtfs data/treni-rt.json data/treni-corse.json
 */

'use strict';

const fs = require('node:fs');
const path = require('node:path');

const cartella = process.argv[2] || path.join('.tmp-treni', 'gtfs');
const percorsoMappa = process.argv[3] || path.join('data', 'treni-rt.json');
const percorsoUscita = process.argv[4] || path.join('data', 'treni-corse.json');

function leggiCsv(percorso) {
  const testo = fs.readFileSync(percorso, 'utf8').replace(/^\uFEFF/, '');
  const righe = [];
  let campo = '';
  let riga = [];
  let traVirgolette = false;
  for (let i = 0; i < testo.length; i += 1) {
    const c = testo[i];
    if (traVirgolette) {
      if (c === '"') {
        if (testo[i + 1] === '"') { campo += '"'; i += 1; } else traVirgolette = false;
      } else campo += c;
    } else if (c === '"') traVirgolette = true;
    else if (c === ',') { riga.push(campo); campo = ''; } else if (c === '\n') {
      riga.push(campo); righe.push(riga); riga = []; campo = '';
    } else if (c !== '\r') campo += c;
  }
  if (campo.length || riga.length) { riga.push(campo); righe.push(riga); }
  const intestazioni = righe.shift() || [];
  return righe
    .filter((r) => r.length === intestazioni.length && r.some((v) => v !== ''))
    .map((r) => {
      const oggetto = {};
      intestazioni.forEach((nome, indice) => { oggetto[nome.trim()] = r[indice]; });
      return oggetto;
    });
}

function secondi(orario) {
  const parti = String(orario || '').split(':');
  if (parti.length < 2) return NaN;
  return parseInt(parti[0], 10) * 3600 + parseInt(parti[1], 10) * 60 +
    parseInt(parti[2] || '0', 10);
}

function maschera(riga) {
  const giorni = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  let valore = 0;
  giorni.forEach((giorno, indice) => {
    if (riga[giorno] === '1') valore |= 1 << indice;
  });
  return valore;
}

/**
 * Il feed BusOne rimuove il prefisso del catalogo e riscrive l'hash della
 * variante (es. ...1-16343-473A-0083 diventa ...1-16343-317A-0083). Per
 * riconoscere la stessa corsa si conserva la parte stabile fino al numero di
 * servizio, non solo il trip_id completo.
 */
function idFeed(tripId) {
  const senzaCatalogo = String(tripId || '').replace(/^IT::VehicleJourney:[^:]+:/, '');
  return senzaCatalogo.replace(/(\d+-\d+)-[0-9A-Z]+-\d+/g, '$1');
}

function dataFeed() {
  try {
    const feed = leggiCsv(path.join(cartella, 'feed_info.txt'))[0] || {};
    const versione = String(feed.feed_version || '');
    if (/^\d{4}-\d{2}-\d{2}/.test(versione)) return versione.slice(0, 10);
  } catch (errore) { /* si usa la data di oggi */ }
  return new Date().toISOString().slice(0, 10);
}

function main() {
  const mappa = JSON.parse(fs.readFileSync(percorsoMappa, 'utf8'));
  const fermate = mappa && mappa.fermate && typeof mappa.fermate === 'object'
    ? mappa.fermate : null;
  if (!fermate || !Object.keys(fermate).length) {
    throw new Error('data/treni-rt.json non contiene fermate mappate');
  }

  const rf = new Set(Object.values(fermate).map((voce) => String(voce.rf)).filter(Boolean));
  const stops = leggiCsv(path.join(cartella, 'stops.txt'));
  const rfPerStop = new Map();
  const baseStop = (valore) => String(valore == null ? '' : valore).split(':')[0];
  const trovaRf = (valore) => {
    const codice = baseStop(valore);
    if (!codice) return null;
    if (rf.has(codice)) return codice;
    // BusOne usa stop_id a 5 cifre senza stop_code; il feed NAP usa il codice
    // RF completo (es. 830005043). In entrambi i casi il suffisso combacia.
    return Array.from(rf).find((codiceRf) => codice.endsWith(codiceRf)) || null;
  };
  stops.forEach((stop) => {
    const trovato = trovaRf(stop.stop_code) || trovaRf(stop.stop_id);
    if (trovato) rfPerStop.set(stop.stop_id, trovato);
  });
  stops.forEach((stop) => {
    if (rfPerStop.has(stop.stop_id) || !stop.parent_station) return;
    const dalPadre = rfPerStop.get(stop.parent_station) || trovaRf(stop.parent_station);
    if (dalPadre) rfPerStop.set(stop.stop_id, dalPadre);
  });
  if (!rfPerStop.size) throw new Error('nessuna fermata GTFS associata ai codici RF');

  const routes = new Map(leggiCsv(path.join(cartella, 'routes.txt'))
    .map((route) => [route.route_id, route]));
  const trips = new Map(leggiCsv(path.join(cartella, 'trips.txt'))
    .map((trip) => [trip.trip_id, trip]));
  const passaggi = new Map();
  leggiCsv(path.join(cartella, 'stop_times.txt')).forEach((stop) => {
    const codiceRf = rfPerStop.get(stop.stop_id);
    if (!codiceRf) return;
    if (!passaggi.has(stop.trip_id)) passaggi.set(stop.trip_id, []);
    passaggi.get(stop.trip_id).push({
      rf: codiceRf,
      seq: parseInt(stop.stop_sequence, 10) || 0,
      arrivo: stop.arrival_time,
      partenza: stop.departure_time
    });
  });

  const serviziUsati = new Set();
  const corse = [];
  passaggi.forEach((righe, tripId) => {
    const trip = trips.get(tripId);
    if (!trip) return;
    const route = routes.get(trip.route_id);
    if (!route || parseInt(route.route_type, 10) !== 2) return;
    righe.sort((a, b) => a.seq - b.seq);
    const fermateCorsa = [];
    righe.forEach((riga) => {
      if (fermateCorsa.length && fermateCorsa[fermateCorsa.length - 1].rf === riga.rf) return;
      fermateCorsa.push(riga);
    });
    if (fermateCorsa.length < 2) return;
    serviziUsati.add(trip.service_id);
    corse.push({ trip: trip, fermate: fermateCorsa });
  });
  if (!corse.length) throw new Error('nessuna corsa ferroviaria utile trovata nel GTFS');

  const calendario = new Map(leggiCsv(path.join(cartella, 'calendar.txt'))
    .map((voce) => [voce.service_id, voce]));
  const eccezioniPerServizio = new Map();
  leggiCsv(path.join(cartella, 'calendar_dates.txt')).forEach((voce) => {
    if (!serviziUsati.has(voce.service_id)) return;
    if (!eccezioniPerServizio.has(voce.service_id)) eccezioniPerServizio.set(voce.service_id, []);
    eccezioniPerServizio.get(voce.service_id).push(voce);
  });

  const servizi = [];
  const indiceServizio = new Map();
  serviziUsati.forEach((serviceId) => {
    const cal = calendario.get(serviceId);
    const eccezioni = eccezioniPerServizio.get(serviceId) || [];
    let mascheraGiorni;
    let inizio;
    let fine;
    if (cal) {
      mascheraGiorni = maschera(cal);
      inizio = parseInt(cal.start_date, 10);
      fine = parseInt(cal.end_date, 10);
    } else {
      const dateAggiunte = eccezioni
        .filter((voce) => voce.exception_type === '1')
        .map((voce) => parseInt(voce.date, 10))
        .filter((numero) => Number.isFinite(numero))
        .sort((a, b) => a - b);
      if (!dateAggiunte.length) return;
      mascheraGiorni = 0;
      inizio = dateAggiunte[0];
      fine = dateAggiunte[dateAggiunte.length - 1];
    }
    indiceServizio.set(serviceId, servizi.length);
    servizi.push([mascheraGiorni, inizio, fine]);
  });

  const eccezioni = {};
  eccezioniPerServizio.forEach((elenco) => {
    elenco.forEach((voce) => {
      if (!indiceServizio.has(voce.service_id)) return;
      if (!eccezioni[voce.date]) eccezioni[voce.date] = {};
      const tipo = voce.exception_type === '1' ? 'a' : 'r';
      if (!eccezioni[voce.date][tipo]) eccezioni[voce.date][tipo] = [];
      eccezioni[voce.date][tipo].push(indiceServizio.get(voce.service_id));
    });
  });
  Object.values(eccezioni).forEach((voce) => {
    ['a', 'r'].forEach((tipo) => {
      if (Array.isArray(voce[tipo])) voce[tipo].sort((a, b) => a - b);
    });
  });

  const indice = {};
  corse.forEach(({ trip, fermate: fermateCorsa }) => {
    const servizio = indiceServizio.get(trip.service_id);
    if (servizio == null) return;
    for (let i = 0; i < fermateCorsa.length - 1; i += 1) {
      for (let j = i + 1; j < fermateCorsa.length; j += 1) {
        const partenza = secondi(fermateCorsa[i].partenza || fermateCorsa[i].arrivo);
        const arrivo = secondi(fermateCorsa[j].arrivo || fermateCorsa[j].partenza);
        if (!Number.isFinite(partenza) || !Number.isFinite(arrivo)) continue;
        const chiave = fermateCorsa[i].rf + '|' + fermateCorsa[j].rf;
        if (!indice[chiave]) indice[chiave] = [];
        indice[chiave].push([partenza, arrivo, idFeed(trip.trip_id), servizio]);
      }
    }
  });
  Object.keys(indice).sort().forEach((chiave) => {
    indice[chiave].sort((a, b) => a[0] - b[0] || a[1] - b[1] ||
      String(a[2]).localeCompare(String(b[2])));
  });

  const risultato = {
    aggiornato: dataFeed(),
    fonte: 'GTFS Trenitalia via BusOne (proxy.busone.app/trenitalia)',
    servizi: servizi,
    eccezioni: eccezioni,
    corse: indice
  };
  fs.writeFileSync(percorsoUscita, JSON.stringify(risultato, null, 1) + '\n');
  console.log('treni-corse: ' + corse.length + ' corse, ' +
    Object.keys(indice).length + ' coppie, ' +
    Object.values(indice).reduce((n, elenco) => n + elenco.length, 0) + ' voci');
}

main();