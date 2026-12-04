'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Vista = require('../vista-percorso');

test('arriviUniti conserva la pedana del bus reale e non la inventa per il GTFS', () => {
  const uniti = Vista.arriviUniti(
    [
      { linea: '20', ora: '08:10', tipo: 'live', bus: '4412', pedana: true },
      { linea: '19', ora: '08:20', tipo: 'live', bus: '5521', pedana: null }
    ],
    [{ linea: '20', ora: '08:30', destinazione: 'Normandia' }],
    8 * 60
  );
  assert.equal(uniti[0].pedana, true);
  assert.equal(uniti[1].pedana, null);
  assert.equal(uniti[2].pedana, null);
});

test('il filtro «solo con pedana» nasconde solo il dato mancante quando è attivo', () => {
  const elenco = [
    { linea: '20', pedana: true },
    { linea: '19', pedana: null },
    { linea: '21', pedana: false }
  ];
  assert.equal(Vista.filtraPedana(elenco, false).length, 3);
  const solo = Vista.filtraPedana(elenco, true);
  assert.deepEqual(solo.map((voce) => voce.linea), ['20']);
});
