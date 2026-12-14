'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Hellobus = require('../hellobus');

const fixture = (nome) => fs.readFileSync(path.join(__dirname, 'fixtures', nome), 'utf8');

test('HelloBus: «CON PEDANA» diventa true, il silenzio resta non disponibile', () => {
  const arrivi = Hellobus.parse(fixture('hellobus-con-pedana.xml'), 8 * 60);
  assert.equal(arrivi.length, 2);
  assert.equal(arrivi[0].linea, '20');
  assert.equal(arrivi[0].pedana, true);
  assert.equal(arrivi[0].bus, '4412');
  assert.equal(arrivi[1].linea, '19');
  assert.equal(arrivi[1].pedana, null, 'l’assenza del dato non è un no');
});

test('HelloBus: un no esplicito resta false', () => {
  const arrivi = Hellobus.parse(fixture('hellobus-senza-pedana.xml'), 8 * 60);
  assert.equal(arrivi[0].pedana, false);
  assert.equal(arrivi[1].pedana, null);
});

test('HelloBus: la variante con la barra resta nel nome della linea', () => {
  const arrivi = Hellobus.parse('TperHellobus: 19/ Previsto 08:10, 19C DaSatellite 08:12', 8 * 60);
  assert.equal(arrivi.length, 2);
  assert.equal(arrivi[0].linea, '19/');
  assert.equal(arrivi[1].linea, '19C');
});

test('HelloBus: una risposta vuota non inventa corse', () => {
  assert.deepEqual(Hellobus.parse('<string>TperHellobus: NESSUNA ALTRA CORSA</string>'), []);
  assert.deepEqual(Hellobus.parse(''), []);
});
