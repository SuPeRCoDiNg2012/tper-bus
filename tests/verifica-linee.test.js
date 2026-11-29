'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { lineeDaGtfs, confronta } = require('../scripts/verifica-linee');

test('le corse GTFS diventano linee per fermata', () => {
  const mappa = lineeDaGtfs({
    fermate: ['A', 'B', 'C'],
    linee: [['21', 3], ['25', 3]],
    corse: [
      [0, 0, 0, 0, 1, 1, 1, 1],
      [1, 0, 0, 0, 1, 1, 1, 1]
    ]
  });
  assert.deepEqual([...mappa.get('A')], ['21', '25']);
  assert.deepEqual([...mappa.get('B')], ['21', '25']);
  assert.deepEqual([...mappa.get('C')], ['21', '25']);
});

test('il confronto dice quali linee mancano e dove', () => {
  const ufficiali = new Map([
    ['A', new Set(['21', '25'])],
    ['B', new Set(['21'])]
  ]);
  const reali = new Map([
    ['A', new Set(['21', 'N5'])],
    ['B', new Set(['21'])]
  ]);
  const esito = confronta(ufficiali, reali);
  assert.equal(esito.fermateDiverse.length, 1);
  assert.deepEqual(esito.soloUfficiali, [['25', 1]]);
  assert.deepEqual(esito.soloReali, [['N5', 1]]);
});
