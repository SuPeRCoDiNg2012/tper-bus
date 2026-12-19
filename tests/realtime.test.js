'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Realtime = require('../realtime.js');

test('ogni stima dichiara fonte, età, stato e confidenza', () => {
  const stima = Realtime.creaStima({
    valore: 120, fonte: 'hellobus', lettoIl: 100000, confidenza: 0.8
  });
  assert.equal(stima.valore, 120);
  assert.equal(stima.fonte, 'hellobus');
  assert.equal(stima.lettoIl, 100000);
  assert.equal(stima.stato, 'live');
  assert.equal(stima.confidenza, 0.8);
  assert.equal(Realtime.etichettaEta(100000, 100000 + 180000), '3 min fa');
});

test('una fonte live vecchia diventa stantia e non vale come live', () => {
  const adesso = 1000000;
  const stima = Realtime.creaStima({ valore: 60, fonte: 'hellobus', lettoIl: adesso - 1000 });
  assert.equal(Realtime.stimaViva(stima, adesso), true);
  const vecchia = Realtime.creaStima({ valore: 60, fonte: 'hellobus', lettoIl: adesso - 95000 });
  const valida = Realtime.validaStima(vecchia, adesso);
  assert.equal(valida.stato, 'stantio');
  assert.equal(Realtime.stimaViva(vecchia, adesso), false);
  // Il dato original non viene modificato.
  assert.equal(vecchia.stato, 'live');
});

test('le stime programmate e storiche non scadono come live', () => {
  const adesso = 1000000;
  const programma = Realtime.creaStima({ valore: 300, fonte: 'programmato' });
  assert.equal(programma.stato, 'programmato');
  const storico = Realtime.creaStima({ valore: 180, fonte: 'storico', lettoIl: 0 });
  assert.equal(storico.stato, 'stimato');
  assert.equal(Realtime.validaStima(storico, adesso).stato, 'stimato');
});

test('unificaStato fa vincere la cancellazione su tutto', () => {
  assert.equal(Realtime.unificaStato(['live', 'soppresso', 'stantio']), 'soppresso');
  assert.equal(Realtime.unificaStato(['stantio', 'live']), 'live');
  assert.equal(Realtime.unificaStato([]), 'mancante');
});

test('identità corsa stabile per linea base, direzione, orario e fermate', () => {
  const a = Realtime.identitaCorsa({
    servizio: '2026-12-19', linea: '13A', direzione: '100', partenza: 28800, da: '600001', a: '600002', codice: 'T1'
  });
  const b = Realtime.identitaCorsa({
    servizio: '2026-12-19', linea: '13', direzione: '100', partenza: 28800, da: '600001', a: '600002', codice: 'T1'
  });
  assert.equal(a.lineaBase, '13');
  assert.equal(b.lineaBase, '13');
  assert.equal(a.codice, 'T1');
  assert.ok(a.chiave);
  assert.notEqual(a.chiave, b.chiave);
});
