'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Valutazione = require('../valutazione.js');
const fixture = require('./fixtures/replay-casi.json');

test('valutaReplay misura errore, copertura, falsi abbinamenti e cancellazioni mancate', () => {
  const esito = Valutazione.valutaReplay(fixture.casi, (caso) => caso.nuovo);
  assert.equal(esito.n, 9);
  assert.equal(esito.coperti, 7);
  assert.equal(esito.conAtteso, 7);
  assert.equal(esito.mae, 0);
  assert.equal(esito.bias, 0);
  assert.equal(esito.falsiAbbinamenti, 1);
  assert.equal(esito.cancellazioniMancate, 1);
  assert.equal(esito.falsiSoppressi, 0);
  assert.ok(esito.copertura > 0.85 && esito.copertura < 0.86);
  assert.equal(esito.conAtteso, 7);
});

test('confrontaReplay mostra il miglioramento del nuovo algoritmo sugli stessi dati', () => {
  const confronto = Valutazione.confrontaReplay(
    fixture.casi,
    (caso) => caso.vecchio || null,
    (caso) => caso.nuovo
  );
  assert.equal(confronto.vecchio.falsiAbbinamenti, 2);
  assert.equal(confronto.vecchio.cancellazioniMancate, 2);
  assert.equal(confronto.nuovo.falsiAbbinamenti, 1);
  assert.ok(confronto.vecchio.mae > 0);
  assert.equal(confronto.nuovo.mae, 0);
  assert.ok(confronto.deltaMae < 0);
});
