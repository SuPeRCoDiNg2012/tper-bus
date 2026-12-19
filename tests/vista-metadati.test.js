'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Vista = require('../vista-percorso.js');

test('arriviUniti conserva fonte, età, confidenza e stato della stima', () => {
  const elenco = Vista.arriviUniti([
    { linea: '13', ora: '08:05', tipo: 'live', stato: 'live', fonte: 'hellobus', lettoIl: 123456, bus: '2709' }
  ], [], 8 * 60, {});
  assert.equal(elenco.length, 1);
  assert.equal(elenco[0].tipo, 'live');
  assert.equal(elenco[0].fonte, 'hellobus');
  assert.equal(elenco[0].lettoIl, 123456);
  assert.equal(elenco[0].stato, 'live');
});

test('un dato stantio non viene mostrato come live', () => {
  const elenco = Vista.arriviUniti([
    { linea: '13', ora: '08:08', tipo: 'live', stato: 'stantio', fonte: 'hellobus', lettoIl: 1000 }
  ], [], 8 * 60, {});
  const riga = elenco.find((v) => v.linea === '13');
  assert.ok(riga);
  assert.equal(riga.tipo, 'orario');
  assert.equal(riga.stato, 'stantio');
  assert.equal(riga.fonte, 'hellobus');
});
