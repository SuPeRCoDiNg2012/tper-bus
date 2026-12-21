'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Affollamento = require('../affollamento');

test('normalizza i livelli e le etichette', () => {
  assert.equal(Affollamento.livello('posti-liberi'), 'liberi');
  assert.equal(Affollamento.livello('In piedi'), 'in-piedi');
  assert.equal(Affollamento.livello('PIENA'), 'pieno');
  assert.equal(Affollamento.livello('altro'), null);
  assert.equal(Affollamento.etichetta('pieno'), 'Pieno');
  assert.equal(Affollamento.etichetta('pieno', 'en'), 'Full');
  assert.equal(Affollamento.testo('in-piedi'), 'Affollamento: In piedi');
});

test('mostra un livello solo se fresco e confermato da più segnalazioni', () => {
  const adesso = 1000000;
  const una = [{ fermata: '10002', linea: '20', livello: 'pieno', ts: adesso - 1000, dispositivo: 'dev-uno' }];
  assert.deepEqual(Affollamento.consolida(una, adesso), {});
  const due = una.concat([{ fermata: '10002', linea: '20', livello: 'pieno', ts: adesso - 500, dispositivo: 'dev-due' }]);
  const risultato = Affollamento.consolida(due, adesso);
  assert.equal(risultato['10002|20'].livello, 'pieno');
  assert.equal(risultato['10002|20'].conferme, 2);
  assert.equal(Affollamento.perTratta(due, '10002', '20', adesso).etichetta, 'Pieno');
});

test('scarta segnalazioni vecchie o di un solo dispositivo', () => {
  const adesso = 1000000;
  const vecchie = [
    { fermata: '1', linea: '25', livello: 'pieno', ts: adesso - Affollamento.TTL - 1, dispositivo: 'a' },
    { fermata: '1', linea: '25', livello: 'pieno', ts: adesso - Affollamento.TTL - 1, dispositivo: 'b' }
  ];
  assert.deepEqual(Affollamento.consolida(vecchie, adesso), {});
  const stesso = [
    { fermata: '1', linea: '25', livello: 'pieno', ts: adesso, dispositivo: 'a' },
    { fermata: '1', linea: '25', livello: 'pieno', ts: adesso - 10, dispositivo: 'a' }
  ];
  assert.equal(Affollamento.consolida(stesso, adesso)['1|25'], undefined);
});

test('accetta conferme del server e sceglie il livello più confermato', () => {
  const adesso = 2000000;
  const voci = [
    { fermata: '10002', linea: '20', livello: 'in-piedi', ts: adesso - 100, conferme: 3 },
    { fermata: '10002', linea: '20', livello: 'pieno', ts: adesso - 50, conferme: 2 }
  ];
  const risultato = Affollamento.consolida(voci, adesso);
  assert.equal(risultato['10002|20'].livello, 'in-piedi');
  assert.equal(risultato['10002|20'].conferme, 3);
});

test('perFermata raggruppa per linea', () => {
  const adesso = 3000000;
  const voci = [
    { fermata: '9', linea: '20', livello: 'pieno', ts: adesso, conferme: 2 },
    { fermata: '9', linea: '25', livello: 'liberi', ts: adesso, conferme: 3 }
  ];
  const mappa = Affollamento.perFermata(voci, '9', adesso);
  assert.equal(mappa['20'].livello, 'pieno');
  assert.equal(mappa['25'].livello, 'liberi');
  assert.equal(Affollamento.chiave('9', '20'), '9|20');
});
