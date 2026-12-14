'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const BusOne = require('../busone');

const LINEE = { r98: '1', r9f: '2', r14: '14' };

function epoch(ore, minuti) {
  return Math.floor(new Date(2026, 10, 29, ore, minuti, 0).getTime() / 1000);
}

// Lo stesso istante dei feed: senza, il GPS risulterebbe vecchio di un giorno.
const ADESSO = epoch(16, 22) * 1000;

function feedVeicoli() {
  return {
    entity: [
      {
        id: 'v1',
        vehicle: {
          trip: { trip_id: 't1ic5', route_id: 'r98', direction_id: 0, start_time: '16:25:00' },
          vehicle: { id: '2709', label: '2709' },
          position: { latitude: 44.5061, longitude: 11.3422, bearing: 110, speed: 5.7 },
          current_stop_sequence: 16,
          stop_id: 'f600242',
          current_status: 'IN_TRANSIT_TO',
          timestamp: epoch(16, 21)
        }
      },
      {
        id: 'v2',
        vehicle: {
          trip: { trip_id: 't2', route_id: 'r9f' },
          vehicle: { id: '1705' },
          position: { latitude: 44.8, longitude: 11.6 }
        }
      },
      {
        id: 'v3',
        vehicle: {
          trip: { trip_id: 't3', route_id: 'r98' },
          vehicle: { id: '9999' },
          // Senza coordinate non è una posizione: non deve entrare.
          stop_id: 'f600242'
        }
      }
    ]
  };
}

function corsa(tripId, routeId, fermate, extra) {
  return {
    id: 'e:' + tripId,
    trip_update: Object.assign({
      trip: { trip_id: tripId, route_id: routeId },
      stop_time_update: fermate
    }, extra || {})
  };
}

function feedCorse() {
  return {
    entity: [
      corsa('t1ic5', 'r98', [
        { stop_sequence: 16, stop_id: 'f600242', arrival: { delay: 110, time: epoch(16, 25) }, departure: { delay: 110, time: epoch(16, 25) } },
        { stop_sequence: 17, stop_id: 'f600250', arrival: { delay: 69, time: epoch(16, 40) } }
      ], { timestamp: epoch(16, 21), delay: 6 }),
      corsa('t2', 'r9f', [
        { stop_id: 'f600242', departure: { time: epoch(16, 25), delay: 0 } },
        { stop_id: 'f600250', departure: { time: epoch(16, 40), delay: 0 } }
      ])
    ]
  };
}

const QUERY = {
  linea: '1',
  fermataId: '600242',
  targetSec: 16 * 3600 + 25 * 60,
  capolineaId: '600250',
  adessoMs: ADESSO
};

test('BusOne traduce i route_id nei nomi di linea TPER e scarta i veicoli senza coordinate', () => {
  const veicoli = BusOne.indiceVeicoli(feedVeicoli(), LINEE);
  assert.equal(veicoli.length, 2);
  assert.equal(veicoli[0].linea, '1');
  assert.equal(veicoli[0].tripId, 't1ic5');
  assert.equal(veicoli[0].ts, epoch(16, 21));
  assert.equal(veicoli[1].linea, '2');
  assert.equal(BusOne.chiaveLinea('14/'), '14');
  assert.equal(BusOne.chiaveLinea('13A'), '13');
  assert.equal(BusOne.chiaveLinea('N5'), 'N5');
  assert.equal(BusOne.normalizzaFermata('f600242'), '600242');
  assert.equal(BusOne.normalizzaFermata('b2'), '2');
});

test('BusOne legge gli aggiornamenti per fermata e il capolinea della corsa', () => {
  const corse = BusOne.indiceCorse(feedCorse(), LINEE);
  assert.equal(corse.length, 2);
  assert.equal(corse[0].linea, '1');
  assert.equal(corse[0].capolinea, '600250');
  assert.equal(corse[0].fermate.length, 2);
  assert.equal(corse[0].fermate[0].id, '600242');
  assert.equal(corse[0].fermate[0].ritardo, 110);
});

test('BusOne incrocia la stessa corsa per linea, fermata, orario e capolinea', () => {
  const veicoli = BusOne.indiceVeicoli(feedVeicoli(), LINEE);
  const corse = BusOne.indiceCorse(feedCorse(), LINEE);
  const trovato = BusOne.incrociaDati(veicoli, corse, QUERY);
  assert.ok(trovato);
  assert.equal(trovato.corsa, 't1ic5');
  assert.equal(trovato.veicolo.id, '2709');
  assert.equal(trovato.gps, true);
  assert.equal(trovato.ritardo, 110);
  assert.equal(trovato.scarto, 0);
});

test('BusOne non usa il GPS di una linea, di un capolinea o di un orario diversi', () => {
  const veicoli = BusOne.indiceVeicoli(feedVeicoli(), LINEE);
  const corse = BusOne.indiceCorse(feedCorse(), LINEE);
  assert.equal(BusOne.incrociaDati(veicoli, corse, Object.assign({}, QUERY, { linea: '3' })), null);
  assert.equal(BusOne.incrociaDati(veicoli, corse, Object.assign({}, QUERY, { capolineaId: '600999' })), null);
  assert.equal(BusOne.incrociaDati(veicoli, corse, Object.assign({}, QUERY, { targetSec: 18 * 3600 })), null);
  // Senza capolinea non si può escludere l'altro senso di marcia.
  assert.equal(BusOne.incrociaDati(veicoli, corse, Object.assign({}, QUERY, { capolineaId: null })), null);
});

test('BusOne non sceglie una corsa quando due passaggi sono sovrapposti', () => {
  const dati = feedCorse();
  dati.entity.push(corsa('t1bis', 'r98', [
    { stop_id: 'f600242', arrival: { time: epoch(16, 26), delay: 0 } },
    { stop_id: 'f600250', arrival: { time: epoch(16, 41), delay: 0 } }
  ]));
  const veicoli = BusOne.indiceVeicoli(feedVeicoli(), LINEE);
  const corse = BusOne.indiceCorse(dati, LINEE);
  assert.equal(BusOne.incrociaDati(veicoli, corse, QUERY), null);
});

test('BusOne scarta il GPS vecchio ma tiene il ritardo della corsa', () => {
  const veicoli = BusOne.indiceVeicoli(feedVeicoli(), LINEE);
  const corse = BusOne.indiceCorse(feedCorse(), LINEE);
  const trovato = BusOne.incrociaDati(veicoli, corse,
    Object.assign({}, QUERY, { adessoMs: epoch(16, 40) * 1000 }));
  assert.ok(trovato);
  assert.equal(trovato.gps, false);
  assert.equal(trovato.veicolo, null);
  assert.equal(trovato.ritardo, 110);
});

test('BusOne riporta l\'ora prevista all\'orario di tabella', () => {
  assert.equal(BusOne.orarioTabella(8 * 3600 + 300, 300), 8 * 3600);
  assert.equal(BusOne.orarioTabella(60, 120), 86340);
  assert.equal(BusOne.orarioTabella(8 * 3600, null), 8 * 3600);
  assert.equal(BusOne.orarioTabella(null, 300), null);
});

test('BusOne abbina una variante chiara', () => {
  const elenco = [
    { base: '19', variante: '19A', sec: 8 * 3600, capolinea: '100' },
    { base: '19', variante: '19C', sec: 8 * 3600 + 600, capolinea: '100' },
    { base: '19', variante: '19/', sec: 8 * 3600 + 1200, capolinea: '100' }
  ];
  assert.equal(BusOne.varianteAllaFermata(elenco, {
    linea: '19', targetSec: 8 * 3600, capolineaId: '100'
  }), '19A');
  assert.equal(BusOne.varianteAllaFermata(elenco, {
    linea: '19', targetSec: 8 * 3600 + 600, capolineaId: '100'
  }), '19C');
  assert.equal(BusOne.varianteAllaFermata(elenco, {
    linea: '19', targetSec: 8 * 3600 + 1200, capolineaId: '100'
  }), '19/');
});

test('BusOne lascia la linea base se due varianti sono troppo vicine', () => {
  const elenco = [
    { base: '19', variante: '19A', sec: 8 * 3600, capolinea: '100' },
    { base: '19', variante: '19C', sec: 8 * 3600 + 60, capolinea: '100' }
  ];
  assert.equal(BusOne.varianteAllaFermata(elenco, {
    linea: '19', targetSec: 8 * 3600 + 30, capolineaId: '100'
  }), null);
});

test('BusOne lascia la linea base se il capolinea non corrisponde', () => {
  const elenco = [
    { base: '19', variante: '19C', sec: 8 * 3600 + 600, capolinea: '200' }
  ];
  assert.equal(BusOne.varianteAllaFermata(elenco, {
    linea: '19', targetSec: 8 * 3600 + 600, capolineaId: '100'
  }), null);
  // Con il capolinea giusto la variante si può usare.
  assert.equal(BusOne.varianteAllaFermata(elenco, {
    linea: '19', targetSec: 8 * 3600 + 600, capolineaId: '200'
  }), '19C');
});

test('BusOne non usa una variante troppo lontana dall\'orario di tabella', () => {
  const elenco = [
    { base: '19', variante: '19C', sec: 8 * 3600 + 300, capolinea: '100' }
  ];
  // Cinque minuti di distanza: può essere la corsa successiva, non questa.
  assert.equal(BusOne.varianteAllaFermata(elenco, {
    linea: '19', targetSec: 8 * 3600, capolineaId: '100'
  }), null);
  // Un minuto e mezzo è ancora la stessa corsa.
  assert.equal(BusOne.varianteAllaFermata(elenco, {
    linea: '19', targetSec: 8 * 3600 + 210, capolineaId: '100'
  }), '19C');
});

test('BusOne restituisce anche il ritardo quando il mezzo non ha una posizione', () => {
  const corse = BusOne.indiceCorse(feedCorse(), LINEE);
  const trovato = BusOne.incrociaDati([], corse,
    Object.assign({}, QUERY, { targetSec: 16 * 3600 + 27 * 60 }));
  assert.ok(trovato);
  assert.equal(trovato.gps, false);
  assert.equal(trovato.ritardo, 110);
  assert.equal(trovato.scarto, 120);
});
