'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const {
  chiaveSequenza,
  indiceFormePerSequenza,
  compattaTracciati,
  compattaServizi
} = require('../scripts/orfani.js');

test('orfani: indicizza le forme esistenti per sequenza di fermate', () => {
  const orari = { fermate: ['A', 'B', 'C'] };
  const tracciati = {
    forme: ['F0', 'F1'],
    posizioni: [[0, 0, 1, 1], [1, 0, 2, 1]]
  };
  const mappa = indiceFormePerSequenza(orari, tracciati);
  assert.equal(chiaveSequenza(['A', 'B']), 'A|B');
  assert.equal(mappa.get('A|B'), 0);
  assert.equal(mappa.get('B|C'), 1);
});

test('orfani: compattaTracciati toglie forme e posizioni non usate e rimappa le corse', () => {
  const tracciati = {
    forme: ['F0', 'F1', 'F2', 'F3'],
    posizioni: [[0], [1], [2], [3]],
    corse: [0, 2, -1, 0]
  };
  assert.deepEqual(compattaTracciati(tracciati), { rimosse: 2 });
  assert.deepEqual(tracciati.forme, ['F0', 'F2']);
  assert.deepEqual(tracciati.posizioni, [[0], [2]]);
  assert.deepEqual(tracciati.corse, [0, 1, -1, 0]);
  assert.deepEqual(compattaTracciati(tracciati), { rimosse: 0 });
});

test('orfani: compattaServizi toglie i servizi non usati e rimappa corse ed eccezioni', () => {
  const orari = {
    servizi: [[1, 1, 1], [2, 2, 2], [3, 3, 3], [4, 4, 4]],
    corse: [[0, 1, 0, 0], [0, 2, 0, 0]],
    eccezioni: {
      20260101: { a: [1, 3], r: [2] },
      20260102: { a: [3], r: [] }
    }
  };
  assert.deepEqual(compattaServizi(orari), { rimosse: 2 });
  assert.deepEqual(orari.servizi, [[2, 2, 2], [3, 3, 3]]);
  assert.deepEqual(orari.corse.map((c) => c[1]), [0, 1]);
  assert.deepEqual(orari.eccezioni, { 20260101: { a: [0], r: [1] } });
  assert.deepEqual(compattaServizi(orari), { rimosse: 0 });
});
