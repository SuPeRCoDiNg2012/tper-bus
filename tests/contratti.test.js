'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Avvisi = require('../avvisi');
const Accessibilita = require('../accessibilita');

const cartella = path.join(__dirname, '..', 'data');
const leggi = (nome) => JSON.parse(fs.readFileSync(path.join(cartella, nome), 'utf8'));

test('avvisi.json rispetta il contratto e non contiene voci senza fonte o validità', () => {
  const dati = leggi('avvisi.json');
  assert.equal(dati.schema, 1);
  assert.match(dati.aggiornato, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(dati.fonte);
  const normalizzati = Avvisi.normalizza(dati);
  assert.equal(normalizzati.avvisi.length, dati.avvisi.length);
  dati.avvisi.forEach((voce) => {
    assert.ok(voce.fonte && voce.url);
    assert.match(voce.validFrom, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(voce.validTo, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(['alta', 'media', 'bassa'].includes(voce.gravita));
  });
});

test('accessibilita.json parte vuoto e non deduce un livello', () => {
  const dati = leggi('accessibilita.json');
  assert.equal(dati.schema, Accessibilita.SCHEMA);
  assert.ok(dati.nota);
  assert.ok(Array.isArray(dati.fermate));
  assert.deepEqual(dati.livelli, Accessibilita.LIVELLI);
  const normalizzati = Accessibilita.normalizza(dati);
  assert.equal(normalizzati.fermate.length, dati.fermate.length);
  dati.fermate.forEach((fermata) => {
    assert.ok(fermata.id);
    assert.ok(fermata.fonte);
    assert.ok(fermata.fonteUrl);
    assert.match(fermata.verificato, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(dati.livelli.includes(fermata.livello));
    assert.equal(Accessibilita.normalizzaFermata(fermata).livello, fermata.livello);
  });
});

test('il manifesto include i contratti senza cambiare la versione del dataset core', () => {
  const versione = leggi('versione.json');
  assert.ok(versione.file['avvisi.json']);
  assert.ok(versione.file['accessibilita.json']);
  assert.equal(versione.conteggi.avvisi, leggi('avvisi.json').avvisi.length);
  assert.equal(versione.conteggi.accessibilita, leggi('accessibilita.json').fermate.length);
  assert.match(versione.avvisi.versione, /^[0-9a-f]{16}$/);
  assert.equal(versione.avvisi.aggiornato, leggi('avvisi.json').aggiornato);
  assert.equal(versione.accessibilita.conteggi, leggi('accessibilita.json').fermate.length);
});
