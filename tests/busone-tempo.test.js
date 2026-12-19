'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const BusOne = require('../busone.js');
const Tempo = require('../tempo.js');

const LINEE = { r98: '1' };

function epoch(isoOra) {
  return Math.floor(Tempo.istanteDaGiornoOra('2026-11-29', isoOra) / 1000);
}

function corseDa(entity) {
  return BusOne.indiceCorse({ entity }, LINEE);
}

function baseQuery(extra) {
  return Object.assign({
    linea: '1',
    fermataId: '600242',
    targetSec: 16 * 3600 + 25 * 60,
    capolineaId: '600250',
    adessoMs: epoch('16:20') * 1000
  }, extra || {});
}

test('BusOne con 10 o 30 minuti di ritardo resta sulla corsa giusta (orario di tabella)', () => {
  [600, 1800].forEach((ritardo) => {
    const entity = [{
      id: 'e:t10',
      trip_update: {
        trip: { trip_id: 't10', route_id: 'r98' },
        delay: ritardo,
        stop_time_update: [
          { stop_id: 'f600242', arrival: { time: epoch('16:25') + ritardo, delay: ritardo } },
          { stop_id: 'f600250', arrival: { time: epoch('16:40') + ritardo, delay: ritardo + 60 } }
        ]
      }
    }];
    const trovato = BusOne.incrociaDati([], corseDa(entity), baseQuery());
    assert.ok(trovato, 'ritardo ' + ritardo);
    assert.equal(trovato.corsa, 't10');
    assert.equal(trovato.tabellaSec, 16 * 3600 + 25 * 60);
    assert.equal(trovato.ritardo, ritardo);
    assert.ok(trovato.scartoOrario <= 420);
  });
});

test('BusOne usa il codice corsa quando c’è', () => {
  const corsa = (id, time) => ({
    id: 'e:' + id,
    trip_update: {
      trip: { trip_id: id, route_id: 'r98' },
      stop_time_update: [
        { stop_id: 'f600242', arrival: { time: epoch(time), delay: 0 } },
        { stop_id: 'f600250', arrival: { time: epoch('16:40'), delay: 0 } }
      ]
    }
  });
  const corse = corseDa([corsa('t10', '16:25'), corsa('t11', '16:26')]);
  const trovato = BusOne.incrociaDati([], corse, baseQuery({ corsaId: 't11' }));
  assert.ok(trovato);
  assert.equal(trovato.corsa, 't11');
});

test('BusOne dichiara la corsa cancellata e il ritardo alla fermata di discesa', () => {
  const entity = [
    {
      id: 'e:t10',
      trip_update: {
        trip: { trip_id: 't10', route_id: 'r98' },
        stop_time_update: [
          { stop_id: 'f600242', arrival: { time: epoch('16:25') + 600, delay: 600 } },
          { stop_id: 'f600245', arrival: { time: epoch('16:32') + 900 } },
          { stop_id: 'f600250', arrival: { time: epoch('16:40') + 900, delay: 900 } }
        ]
      }
    },
    {
      id: 'e:t12',
      trip_update: {
        trip: { trip_id: 't12', route_id: 'r98', schedule_relationship: 'CANCELED' },
        stop_time_update: [
          { stop_id: 'f600242', arrival: { time: epoch('18:25'), delay: 0 } },
          { stop_id: 'f600250', arrival: { time: epoch('18:40'), delay: 0 } }
        ]
      }
    }
  ];
  const corse = corseDa(entity);
  const trovato = BusOne.incrociaDati([], corse, baseQuery({
    fermataArrivoId: '600245'
  }));
  assert.ok(trovato);
  assert.equal(trovato.ritardo, 600);
  assert.equal(trovato.ritardoArrivo, 750);
  assert.equal(trovato.ritardoArrivoStimato, true);
  assert.equal(trovato.cancellata, false);
  const annullata = BusOne.incrociaDati([], corse, baseQuery({
    targetSec: 18 * 3600 + 25 * 60
  }));
  assert.ok(annullata);
  assert.equal(annullata.cancellata, true);
  assert.equal(annullata.ritardo, null);
});
