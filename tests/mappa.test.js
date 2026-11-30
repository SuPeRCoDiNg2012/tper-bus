'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('i marker dei bus restano ancorati alla mappa durante lo zoom', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const regola = html.match(/\.bus-mappa\{([^}]*)\}/);
  assert.ok(regola, 'manca la regola .bus-mappa');
  assert.match(regola[1], /position:absolute/,
    'un marker position:relative scivola rispetto alla mappa quando cambia lo zoom');
  assert.doesNotMatch(regola[1], /position:relative/);
  assert.match(regola[1], /top:0/);
  assert.match(regola[1], /left:0/);
});

test('i marker con GPS BusOne si distinguono da quelli stimati, senza sigla', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.match(html, /\.bus-mappa\.gps \.bus-mappa-punto\{/);
  // Sul bus restano linea, minuti e direzione: la sigla GPS era testo in più.
  assert.doesNotMatch(html, /\.bus-mappa-gps\{/);
  assert.match(html, /<script src="\.\/busone\.js" defer><\/script>/);
});
