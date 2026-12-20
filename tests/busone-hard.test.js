'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const BusOne = require('../busone.js');
const Tempo = require('../tempo.js');

const LINEE = { r1: '1', rq: 'Q' };

function sec(ora) {
  return Math.floor(Tempo.istanteDaGiornoOra('2026-11-29', ora) / 1000);
}

function stop(id, seq, ora, ritardo) {
  const r = ritardo || 0;
  const t = sec(ora) + r;
  return {
    stop_id: id, stop_sequence: seq,
    arrival: { time: t, delay: r }, departure: { time: t, delay: r }
  };
}

function corsa(id, routeId, stops, extra) {
  return {
    id: 'e:' + id,
    trip_update: Object.assign({
      trip: { trip_id: id, route_id: routeId },
      stop_time_update: stops
    }, extra || {})
  };
}

function indice(entity) {
  return BusOne.indiceCorse({ entity }, LINEE);
}

function query(extra) {
  return Object.assign({
    linea: '1', fermataId: '1001', targetSec: 9 * 3600, capolineaId: '1004',
    adessoMs: sec('09:00') * 1000
  }, extra || {});
}

test('BusOne chiaveLinea conserva le linee di una lettera e ricava la base dalle varianti', () => {
  assert.equal(BusOne.chiaveLinea('Q'), 'Q');
  assert.equal(BusOne.chiaveLinea('A'), 'A');
  assert.equal(BusOne.chiaveLinea('C'), 'C');
  assert.equal(BusOne.chiaveLinea('A/'), 'A');
  assert.equal(BusOne.chiaveLinea('N5'), 'N5');
  assert.equal(BusOne.chiaveLinea('T2'), 'T2');
  assert.equal(BusOne.chiaveLinea('1C'), '1');
  assert.equal(BusOne.chiaveLinea('29S'), '29');
  assert.equal(BusOne.chiaveLinea('14/'), '14');
  assert.equal(BusOne.chiaveLinea('13AB'), '13');
});

test('BusOne su una linea ad anello distingue andata e ritorno nella stessa fermata', () => {
  const corse = indice([corsa('tLoop', 'rq', [
    stop('9001', 1, '09:00', 60),
    stop('9002', 2, '09:10', 60),
    stop('9003', 3, '09:20', 120),
    stop('9001', 4, '09:30', 300)
  ])]);
  assert.equal(corse[0].capolinea, '9001');
  const inizio = BusOne.incrociaDati([], corse, {
    linea: 'Q', fermataId: '9001', targetSec: 9 * 3600, capolineaId: '9001',
    adessoMs: sec('09:00') * 1000
  });
  assert.ok(inizio);
  assert.equal(inizio.corsa, 'tLoop');
  assert.equal(inizio.ritardo, 60);
  assert.equal(inizio.scartoOrario, 0);
  const fine = BusOne.incrociaDati([], corse, {
    linea: 'Q', fermataId: '9001', targetSec: 9 * 3600 + 30 * 60, capolineaId: '9001',
    adessoMs: sec('09:30') * 1000
  });
  assert.ok(fine);
  assert.equal(fine.corsa, 'tLoop');
  assert.equal(fine.ritardo, 300);
  assert.equal(fine.scartoOrario, 0);
  const mezzo = BusOne.incrociaDati([], corse, {
    linea: 'Q', fermataId: '9002', targetSec: 9 * 3600 + 10 * 60, capolineaId: '9001',
    fermataArrivoId: '9001', adessoMs: sec('09:10') * 1000
  });
  assert.ok(mezzo);
  assert.equal(mezzo.corsa, 'tLoop');
  assert.equal(mezzo.indiceArrivo, 3, 'la discesa è la fermata finale, non quella di andata');
  assert.equal(mezzo.ritardoArrivo, 300);
});

test('BusOne sceglie la corsa parziale (short turn) giusta, anche se parte a metà percorso', () => {
  const completa = corsa('tFull', 'r1', [
    stop('1001', 1, '09:00', 0), stop('1002', 2, '09:10', 0),
    stop('1003', 3, '09:20', 0), stop('1004', 4, '09:30', 0)
  ]);
  const parziale = corsa('tShort', 'r1', [
    stop('1002', 1, '09:15', 120), stop('1003', 2, '09:25', 120)
  ]);
  const corse = indice([completa, parziale]);
  const breve = BusOne.incrociaDati([], corse, query({
    fermataId: '1002', targetSec: 9 * 3600 + 15 * 60, capolineaId: '1003',
    adessoMs: sec('09:15') * 1000
  }));
  assert.ok(breve);
  assert.equal(breve.corsa, 'tShort');
  assert.equal(breve.ritardo, 120);
  // Il capolinea della corsa breve non è quello della completa.
  assert.equal(BusOne.incrociaDati([], corse, query({
    fermataId: '1004', targetSec: 9 * 3600 + 30 * 60, capolineaId: '1003'
  })), null);

  const parteDentro = corsa('tStartMid', 'r1', [
    stop('1002', 1, '09:16', 30), stop('1004', 2, '09:25', 30)
  ]);
  const corse2 = indice([completa, parteDentro]);
  const dentro = BusOne.incrociaDati([], corse2, query({
    fermataId: '1002', targetSec: 9 * 3600 + 16 * 60, capolineaId: '1004',
    adessoMs: sec('09:16') * 1000
  }));
  assert.ok(dentro);
  assert.equal(dentro.corsa, 'tStartMid');
  assert.equal(dentro.ritardo, 30);
});

test('BusOne con una fermata ripetuta usa l’occorrenza giusta e saltata quella sbagliata', () => {
  const corse = indice([corsa('tDup', 'r1', [
    stop('2001', 1, '09:00', 0),
    stop('2002', 2, '09:05', 60),
    stop('2003', 3, '09:15', 120),
    stop('2002', 4, '09:25', 240),
    stop('2004', 5, '09:35', 300)
  ])]);
  const prima = BusOne.incrociaDati([], corse, query({
    fermataId: '2002', targetSec: 9 * 3600 + 5 * 60, capolineaId: '2004',
    adessoMs: sec('09:05') * 1000
  }));
  assert.ok(prima);
  assert.equal(prima.ritardo, 60);
  const seconda = BusOne.incrociaDati([], corse, query({
    fermataId: '2002', targetSec: 9 * 3600 + 25 * 60, capolineaId: '2004',
    fermataArrivoId: '2004', adessoMs: sec('09:25') * 1000
  }));
  assert.ok(seconda);
  assert.equal(seconda.ritardo, 240, 'il ritardo è della seconda occorrenza');
  assert.equal(seconda.indiceArrivo, 4);
  assert.equal(seconda.ritardoArrivo, 300);
  // Una fermata già passata nella seconda occorrenza non è una discesa valida.
  const indietro = BusOne.incrociaDati([], corse, query({
    fermataId: '2002', targetSec: 9 * 3600 + 25 * 60, capolineaId: '2004',
    fermataArrivoId: '2003', adessoMs: sec('09:25') * 1000
  }));
  assert.ok(indietro);
  assert.equal(indietro.indiceArrivo, -1);
  assert.equal(indietro.ritardoArrivo, null);
});

test('BusOne non abbina una fermata sbagliata, un’altra linea o un orario lontano', () => {
  const corse = indice([
    corsa('t25', 'r1', [
      stop('3001', 1, '09:00', 0), stop('3002', 2, '09:10', 0), stop('3003', 3, '09:20', 0)
    ]),
    corsa('tQ', 'rq', [
      stop('3002', 1, '09:10', 0), stop('3004', 2, '09:20', 0)
    ])
  ]);
  const base = {
    linea: '1', fermataId: '3002', targetSec: 9 * 3600 + 10 * 60,
    capolineaId: '3003', adessoMs: sec('09:10') * 1000
  };
  // La fermata esiste, ma su un'altra linea.
  assert.equal(BusOne.incrociaDati([], corse, Object.assign({}, base, {
    fermataId: '3004', targetSec: 9 * 3600 + 20 * 60
  })), null);
  // La fermata non esiste su nessuna corsa.
  assert.equal(BusOne.incrociaDati([], corse, Object.assign({}, base, { fermataId: '3999' })), null);
  // Stessa linea e fermata, ma il capolinea è di un'altra corsa.
  assert.equal(BusOne.incrociaDati([], corse, Object.assign({}, base, { capolineaId: '3004' })), null);
  // Stessa linea, fermata e capolinea, ma l'orario è oltre la tolleranza.
  assert.equal(BusOne.incrociaDati([], corse, Object.assign({}, base, {
    targetSec: 9 * 3600 + 20 * 60
  })), null);
  // Una fermata della corsa breve non si abbina alla corsa completa.
  assert.equal(BusOne.incrociaDati([], corse, Object.assign({}, base, {
    linea: 'Q', fermataId: '3001', capolineaId: '3004'
  })), null);
  const giusto = BusOne.incrociaDati([], corse, base);
  assert.ok(giusto);
  assert.equal(giusto.corsa, 't25');
});
