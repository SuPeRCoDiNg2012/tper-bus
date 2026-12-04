'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const PlusCode = require('../pluscode');

test('codifica un punto di Bologna nel Plus Code completo', () => {
  assert.equal(PlusCode.codifica(44.49381, 11.33875, 10), '8FPHF8VQ+GG');
});

test('decodifica un Plus Code noto nel centro della cella', () => {
  const punto = PlusCode.decodifica('8FPHF8VQ+GG');
  assert.ok(punto);
  assert.equal(punto.codice, '8FPHF8VQ+GG');
  assert.ok(Math.abs(punto.lat - 44.49381) < 0.0005);
  assert.ok(Math.abs(punto.lon - 11.33875) < 0.0005);
  assert.ok(punto.precisione > 0);
});

test('accetta minuscole e una località dopo il codice', () => {
  const punto = PlusCode.decodifica('8fphf8vq+gg Bologna');
  assert.ok(punto);
  assert.equal(punto.codice, '8FPHF8VQ+GG');
});

test('la precisione aumenta con una cifra di griglia', () => {
  const dieci = PlusCode.decodifica('8FPHF8VQ+GG');
  const undici = PlusCode.decodifica('8FPHF8VQ+GGX');
  assert.ok(undici);
  assert.ok(undici.precisione < dieci.precisione);
  assert.ok(Math.abs(undici.lat - dieci.lat) < 0.001);
});

test('rifiuta codici brevi, incompleti o con caratteri non validi', () => {
  assert.equal(PlusCode.decodifica('P8VQ+GG'), null);
  assert.equal(PlusCode.decodifica('8FPHF8VQ'), null);
  assert.equal(PlusCode.decodifica('8FPHF8VQ+'), null);
  assert.equal(PlusCode.decodifica('8FPHF8VQ+GG0'), null);
  assert.equal(PlusCode.decodifica('8FPHF8VQ+GG!'), null);
  assert.equal(PlusCode.sembra('via Zamboni 33'), false);
});

test('rifiuta coordinate fuori dal mondo', () => {
  assert.equal(PlusCode.codifica(91, 11, 10), null);
  assert.equal(PlusCode.codifica(44, 181, 10), null);
  assert.equal(PlusCode.codifica('x', 11, 10), null);
});

test('codifica e decodifica tornano nello stesso punto per più precisioni', () => {
  const originale = { lat: 44.494887, lon: 11.342616 };
  [10, 11, 12, 13, 14, 15].forEach((lunghezza) => {
    const codice = PlusCode.codifica(originale.lat, originale.lon, lunghezza);
    assert.ok(codice, 'codice a ' + lunghezza + ' cifre');
    const punto = PlusCode.decodifica(codice);
    assert.ok(punto, 'decodifica a ' + lunghezza + ' cifre');
    assert.ok(Math.abs(punto.lat - originale.lat) < 0.0005);
    assert.ok(Math.abs(punto.lon - originale.lon) < 0.0005);
  });
});
