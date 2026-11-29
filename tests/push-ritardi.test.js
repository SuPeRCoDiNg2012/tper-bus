'use strict';

// Il calcolo del ritardo è puro: si prova con risposte vere di HelloBus, senza
// rete e senza Worker. Se cambia il formato del web service, questi test
// falliscono prima che l'avviso taccia per sempre.
const test = require('node:test');
const assert = require('node:assert/strict');

let R;

test.before(async () => {
  R = await import('../push/ritardi.mjs');
});

test('legge il ritardo della corsa giusta, non di quella dopo', () => {
  const testo = 'TperHellobus: 25 DaSatellite 09:08 (Bus 5151), 25 DaSatellite 09:27 (Bus 5200), 27 Previsto 09:05';
  assert.equal(R.ritardoDellaCorsa(testo, '25', 9 * 3600 + 5 * 60), 180);
  assert.equal(R.ritardoDellaCorsa(testo, '25', 9 * 3600 + 25 * 60), 120);
  assert.equal(R.ritardoDellaCorsa(testo, '27', 9 * 3600 + 5 * 60), null);
  assert.equal(R.ritardoDellaCorsa(testo, '99', 9 * 3600 + 5 * 60), null);
});

test('un orario «Previsto» non è un ritardo osservato', () => {
  const testo = 'TperHellobus: 25 Previsto 09:10';
  assert.equal(R.ritardoDellaCorsa(testo, '25', 9 * 3600 + 5 * 60), null);
});

test('la corsa successiva della stessa linea non diventa un ritardo enorme', () => {
  // 40 minuti dopo la corsa salvata: è quasi certamente il bus dopo.
  const testo = 'TperHellobus: 25 DaSatellite 09:45 (Bus 5151)';
  assert.equal(R.ritardoDellaCorsa(testo, '25', 9 * 3600 + 5 * 60), null);
});

test('un bus in anticipo resta negativo e non produce avvisi', () => {
  const testo = 'TperHellobus: 25 DaSatellite 09:02 (Bus 5151)';
  assert.equal(R.ritardoDellaCorsa(testo, '25', 9 * 3600 + 5 * 60), -180);
});

test('senza testo o con valori sporchi non si inventa un ritardo', () => {
  assert.equal(R.ritardoDellaCorsa('', '25', 3600), null);
  assert.equal(R.ritardoDellaCorsa('TperHellobus: NESSUNA ALTRA CORSA', '25', 3600), null);
  assert.equal(R.ritardoDellaCorsa(null, '25', 3600), null);
  assert.equal(R.ritardoDellaCorsa('TperHellobus: 25 DaSatellite 09:08', '', 3600), null);
});

test('l’orario della notifica è HH:MM sui secondi del giorno', () => {
  assert.equal(R.orarioDaSecondi(9 * 3600 + 5 * 60), '09:05');
  assert.equal(R.orarioDaSecondi(25 * 3600), '01:00');
  assert.equal(R.orarioDaSecondi(-60), '23:59');
});
