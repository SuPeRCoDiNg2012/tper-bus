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

test('BusOne tiene nell’indice e riconosce una corsa cancellata senza fermate', () => {
  const entity = [{
    id: 'phantom_t12_20261220',
    trip_update: {
      trip: {
        trip_id: 't12', route_id: 'r98', start_time: '16:25:00',
        start_date: '20261220', schedule_relationship: 'CANCELED'
      },
      delay: 0
    }
  }];
  const corse = corseDa(entity);
  assert.equal(corse.length, 1);
  assert.equal(corse[0].id, 't12');
  assert.equal(corse[0].cancellata, true);
  assert.equal(corse[0].fermate.length, 0);
  assert.equal(corse[0].inizioCorsa, 16 * 3600 + 25 * 60);

  const daInizio = BusOne.incrociaDati([], corse, baseQuery({
    inizioCorsa: 16 * 3600 + 25 * 60
  }));
  assert.ok(daInizio);
  assert.equal(daInizio.corsa, 't12');
  assert.equal(daInizio.cancellata, true);
  assert.equal(daInizio.ritardo, null);
  assert.equal(daInizio.ritardoArrivo, null);
  assert.equal(daInizio.gps, false);

  const daCodice = BusOne.incrociaDati([], corse, baseQuery({ corsaId: 't12' }));
  assert.ok(daCodice);
  assert.equal(daCodice.corsa, 't12');
  assert.equal(daCodice.cancellata, true);

  // Un inizio corsa lontano non deve agganciare la cancellata.
  assert.equal(BusOne.incrociaDati([], corse, baseQuery({
    inizioCorsa: 16 * 3600 + 40 * 60
  })), null);
});

test('BusOne passa da cancellata a programmata e non lascia una cancellazione stantia', () => {
  const cancellata = {
    id: 'phantom_t13_20261220',
    trip_update: {
      trip: {
        trip_id: 't13', route_id: 'r98', start_time: '16:25:00',
        start_date: '20261220', schedule_relationship: 'CANCELED'
      }
    }
  };
  const programmata = {
    id: 'oracle:tper:20261220:5:t13:16:25:00',
    trip_update: {
      trip: {
        trip_id: 't13', route_id: 'r98', start_time: '16:25:00',
        start_date: '20261220', schedule_relationship: 'SCHEDULED'
      },
      delay: 0,
      stop_time_update: [
        { stop_id: 'f600242', arrival: { time: epoch('16:25'), delay: 0 }, departure: { time: epoch('16:25'), delay: 0 } },
        { stop_id: 'f600250', arrival: { time: epoch('16:40'), delay: 0 }, departure: { time: epoch('16:40'), delay: 0 } }
      ]
    }
  };
  const primo = BusOne.incrociaDati([], corseDa([cancellata]), baseQuery({
    inizioCorsa: 16 * 3600 + 25 * 60
  }));
  assert.ok(primo);
  assert.equal(primo.cancellata, true);

  const tornata = corseDa([programmata]);
  assert.equal(tornata.length, 1);
  assert.equal(tornata[0].cancellata, false);
  assert.equal(tornata[0].fermate.length, 2);
  const dopo = BusOne.incrociaDati([], tornata, baseQuery({
    corsaId: primo.corsa,
    inizioCorsa: 16 * 3600 + 25 * 60
  }));
  assert.ok(dopo);
  assert.equal(dopo.corsa, 't13');
  assert.equal(dopo.cancellata, false);
  assert.equal(dopo.ritardo, 0);

  // Se lo stesso feed contiene entrambe le versioni, vince la programmata,
  // in qualunque ordine arrivino.
  [ [cancellata, programmata], [programmata, cancellata] ].forEach((elenco) => {
    const doppia = corseDa(elenco);
    assert.equal(doppia.length, 1);
    assert.equal(doppia[0].cancellata, false);
    assert.equal(doppia[0].fermate.length, 2);
  });
});

test('BusOne segnala una fermata NO_DATA senza inventare ritardo né GPS', () => {
  const entity = [{
    id: 'e:t20',
    trip_update: {
      trip: { trip_id: 't20', route_id: 'r98', start_time: '16:25:00' },
      delay: 300,
      stop_time_update: [
        { stop_id: 'f600242', stop_sequence: 1, schedule_relationship: 'NO_DATA' },
        { stop_id: 'f600245', stop_sequence: 2, arrival: { time: epoch('16:32'), delay: 180 } },
        { stop_id: 'f600250', stop_sequence: 3, arrival: { time: epoch('16:40'), delay: 180 } }
      ]
    }
  }];
  const corse = corseDa(entity);
  assert.equal(corse.length, 1);
  assert.equal(corse[0].fermate.length, 3);
  assert.equal(corse[0].fermate[0].noData, true);
  assert.equal(corse[0].fermate[0].ritardo, null);
  assert.equal(corse[0].inizioCorsa, 16 * 3600 + 25 * 60);
  assert.equal(corse[0].capolinea, '600250');
  assert.equal(BusOne.ritardoFermata(corse[0], 0), null);
  assert.equal(BusOne.ritardoFermata(corse[0], 1).ritardo, 180);

  const senzaInizio = BusOne.incrociaDati([], corse, baseQuery({ fermataArrivoId: '600245' }));
  assert.equal(senzaInizio, null);
  const trovato = BusOne.incrociaDati([], corse, baseQuery({
    inizioCorsa: 16 * 3600 + 25 * 60, fermataArrivoId: '600245'
  }));
  assert.ok(trovato);
  assert.equal(trovato.corsa, 't20');
  assert.equal(trovato.noData, true);
  assert.equal(trovato.ritardo, null);
  assert.equal(trovato.ritardoArrivo, null);
  assert.equal(trovato.gps, false);
  assert.equal(trovato.tabellaSec, null);
  assert.equal(trovato.fermataArrivo, null);
  const daCodice = BusOne.incrociaDati([], corse, baseQuery({ corsaId: 't20' }));
  assert.ok(daCodice && daCodice.noData);
  const prevista = BusOne.incrociaDati([], corse, baseQuery({
    fermataId: '600245', targetSec: 16 * 3600 + 32 * 60, inizioCorsa: 16 * 3600 + 25 * 60
  }));
  assert.ok(prevista);
  assert.equal(prevista.noData, false);
  assert.equal(prevista.ritardo, 180);
});

test('BusOne tiene una corsa tutta NO_DATA e la riconosce dall’inizio corsa', () => {
  const entita = (id, inizio) => ({
    id: 'e:' + id,
    trip_update: {
      trip: { trip_id: id, route_id: 'r98', start_time: inizio },
      stop_time_update: [
        { stop_id: 'f600242', stop_sequence: 1, schedule_relationship: 'NO_DATA' },
        { stop_id: 'f600250', stop_sequence: 2, schedule_relationship: 'NO_DATA' }
      ]
    }
  });
  const corse = corseDa([entita('t21', '16:25:00')]);
  assert.equal(corse.length, 1);
  assert.equal(corse[0].fermate.length, 2);
  assert.equal(corse[0].fermate.every((stop) => stop.noData), true);
  assert.equal(corse[0].inizioCorsa, 16 * 3600 + 25 * 60);
  const trovato = BusOne.incrociaDati([], corse, baseQuery({ inizioCorsa: 16 * 3600 + 25 * 60 }));
  assert.ok(trovato);
  assert.equal(trovato.noData, true);
  assert.equal(trovato.ritardo, null);
  const doppia = corseDa([entita('t21', '16:25:00'), entita('t22', '16:25:30')]);
  assert.equal(BusOne.incrociaDati([], doppia, baseQuery({ inizioCorsa: 16 * 3600 + 25 * 60 })), null);
});

test('BusOne preferisce la versione con previsioni quando la stessa corsa è ripetuta', () => {
  const noData = {
    id: 'e:t23',
    trip_update: {
      trip: { trip_id: 't23', route_id: 'r98', start_time: '16:25:00' },
      stop_time_update: [
        { stop_id: 'f600242', stop_sequence: 1, schedule_relationship: 'NO_DATA' },
        { stop_id: 'f600250', stop_sequence: 2, schedule_relationship: 'NO_DATA' }
      ]
    }
  };
  const prevista = {
    id: 'e:t23b',
    trip_update: {
      trip: { trip_id: 't23', route_id: 'r98', start_time: '16:25:00' },
      stop_time_update: [
        { stop_id: 'f600242', stop_sequence: 1, arrival: { time: epoch('16:25'), delay: 0 } },
        { stop_id: 'f600250', stop_sequence: 2, arrival: { time: epoch('16:40'), delay: 0 } }
      ]
    }
  };
  [ [noData, prevista], [prevista, noData] ].forEach((elenco) => {
    const corse = corseDa(elenco);
    assert.equal(corse.length, 1);
    assert.equal(corse[0].fermate.some((stop) => stop.noData), false);
    const trovato = BusOne.incrociaDati([], corse, baseQuery({
      corsaId: 't23', inizioCorsa: 16 * 3600 + 25 * 60
    }));
    assert.ok(trovato);
    assert.equal(trovato.noData, false);
    assert.equal(trovato.ritardo, 0);
  });
});
