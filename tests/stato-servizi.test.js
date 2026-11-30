'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Stato = require('../stato-servizi');

test('un servizio appena registrato è online e conserva latenza e orario', () => {
  const registro = Stato.crea();
  Stato.registra(registro, 'hellobus', {
    ok: true,
    latenza: 420,
    quando: 1000
  }, 1000);
  const voce = Stato.statoCorrente(registro, 'hellobus', 1000);
  assert.equal(voce.stato, 'ok');
  assert.equal(voce.latenza, 420);
  assert.equal(voce.ultimoSuccesso, 1000);
  assert.equal(Stato.riepilogo(registro, 1000).stato, 'sconosciuto');
});

test('un errore non cancella l’ultimo successo ma cambia lo stato', () => {
  const registro = Stato.crea();
  Stato.registra(registro, 'busone', { ok: true, quando: 1000 }, 1000);
  Stato.registra(registro, 'busone', { ok: false, errore: 'HTTP 503', http: 503 }, 5000);
  const voce = Stato.statoCorrente(registro, 'busone', 5000);
  assert.equal(voce.stato, 'offline');
  assert.equal(voce.ultimoSuccesso, 1000);
  assert.equal(voce.errore, 'HTTP 503');
  assert.equal(voce.tentativi, 1);
});

test('un dato fermo da troppo tempo diventa vecchio, non verde', () => {
  const registro = Stato.crea();
  Stato.registra(registro, 'hellobus', { ok: true, quando: 0 }, 0);
  const voce = Stato.statoCorrente(registro, 'hellobus', 5 * 60000);
  assert.equal(voce.stato, 'vecchio');
  assert.equal(voce.eta, 5 * 60000);
});

test('degradato e offline sono distinti nel riepilogo', () => {
  const registro = Stato.crea();
  Stato.registra(registro, 'hellobus', { ok: true, stato: 'degradato', errore: 'contenuto' }, 1000);
  assert.equal(Stato.riepilogo(registro, 1000).stato, 'degradato');
  assert.equal(Stato.etichetta('degradato'), 'degradato');
  assert.match(Stato.messaggio(Stato.riepilogo(registro, 1000)), /dati non validi/);
});

test('il backoff cresce e si ferma al tetto', () => {
  assert.equal(Stato.attesaRetry(0, 30000, 600000), 30000);
  assert.equal(Stato.attesaRetry(1, 30000, 600000), 60000);
  assert.equal(Stato.attesaRetry(4, 30000, 600000), 480000);
  assert.equal(Stato.attesaRetry(99, 30000, 600000), 600000);
});

test('un registro vuoto non finge che vada tutto bene', () => {
  const r = Stato.riepilogo(Stato.crea(), 1000);
  assert.equal(r.stato, 'sconosciuto');
  assert.ok(r.voci.every((voce) => voce.stato === 'sconosciuto'));
  assert.match(Stato.messaggio(r), /non ancora verificato/);
});
