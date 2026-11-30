'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const BusOne = require('../busone');

const LINEE = { r98: '1', r9f: '2', r14: '14' };

function epoch(ore, minuti) {
  return Math.floor(new Date(2026, 10, 29, ore, minuti, 0).getTime() / 1000);
}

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
          position: { latitude: 44.8, longitude: 11.6 },
          stop_id: 'f600242'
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

function feedCorse() {
  return {
    entity: [
      {
        id: 'oracle:tper:20261129:5:t1ic5:16:25:00',
        trip_update: {
          trip: { trip_id: 't1ic5', route_id: 'r98', direction_id: 0, start_time: '16:25:00' },
          vehicle: { id: '2709' },
          stop_time_update: [
            { stop_sequence: 1, stop_id: 'f600935', schedule_relationship: 'NO_DATA' },
            {
              stop_sequence: 16,
              stop_id: 'f600242',
              arrival: { delay: 110, time: epoch(16, 25), uncertainty: 600 },
              departure: { delay: 110, time: epoch(16, 25) },
              schedule_relationship: 'SCHEDULED'
            },
            {
              stop_sequence: 17,
              stop_id: 'f600250',
              arrival: { delay: 69, time: epoch(16, 40) },
              schedule_relationship: 'SCHEDULED'
            }
          ],
          timestamp: epoch(16, 21),
          delay: 6
        }
      },
      {
        id: 'altra-corsa',
        trip_update: {
          trip: { trip_id: 't2', route_id: 'r9f' },
          stop_time_update: [
            { stop_id: 'f600242', departure: { time: epoch(16, 25), delay: 0 } },
            { stop_id: 'f600250', departure: { time: epoch(16, 40), delay: 0 } }
          ]
        }
      }
    ]
  };
}

test('BusOne traduce i route_id nei nomi di linea TPER e scarta i veicoli senza coordinate', () => {
  const veicoli = BusOne.indiceVeicoli(feedVeicoli(), LINEE);
  assert.equal(veicoli.length, 2);
  assert.equal(veicoli[0].linea, '1');
  assert.equal(veicoli[0].tripId, 't1ic5');
  assert.equal(veicoli[0].stopId, '600242');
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

test('BusOne incrocia la stessa corsa TPER per linea, fermata, orario e capolinea', () => {
  const veicoli = BusOne.indiceVeicoli(feedVeicoli(), LINEE);
  const corse = BusOne.indiceCorse(feedCorse(), LINEE);
  const trovato = BusOne.incrociaDati(veicoli, corse, {
    linea: '1',
    fermataId: '600242',
    targetSec: 16 * 3600 + 25 * 60,
    capolineaId: '600250'
  });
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
  const base = { fermataId: '600242', targetSec: 16 * 3600 + 25 * 60 };
  assert.equal(BusOne.incrociaDati(veicoli, corse, Object.assign({ linea: '3', capolineaId: '600250' }, base)), null);
  assert.equal(BusOne.incrociaDati(veicoli, corse, Object.assign({ linea: '1', capolineaId: '600999' }, base)), null);
  assert.equal(BusOne.incrociaDati(veicoli, corse, {
    linea: '1', fermataId: '600242', targetSec: 18 * 3600, capolineaId: '600250'
  }), null);
});

test('BusOne restituisce anche il ritardo quando il mezzo non ha una posizione', () => {
  const corse = BusOne.indiceCorse(feedCorse(), LINEE);
  const trovato = BusOne.incrociaDati([], corse, {
    linea: '1',
    fermataId: '600242',
    targetSec: 16 * 3600 + 27 * 60,
    capolineaId: '600250'
  });
  assert.ok(trovato);
  assert.equal(trovato.gps, false);
  assert.equal(trovato.ritardo, 110);
  assert.equal(trovato.scarto, 120);
});
