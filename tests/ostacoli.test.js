'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Ostacoli = require('../ostacoli');

test('normalizza i tipi e le etichette', () => {
  assert.equal(Ostacoli.tipo('ASCENSORE'), 'ascensore');
  assert.equal(Ostacoli.tipo('inesistente'), null);
  assert.equal(Ostacoli.etichetta('rampa'), 'Rampa mancante');
  assert.equal(Ostacoli.etichetta('lavori', 'en'), 'Roadworks on footpath');
  assert.equal(Ostacoli.testoBreve({ tipo: 'marciapiede', nota: 'lato nord' }), 'Marciapiede bloccato · lato nord');
});

test('le segnalazioni hanno una scadenza e quelle scadute spariscono', () => {
  const adesso = 1000000;
  assert.equal(Ostacoli.scadenza('ascensore', adesso), adesso + 24 * 3600 * 1000);
  assert.equal(Ostacoli.scadenza('lavori', adesso), adesso + 72 * 3600 * 1000);
  const attiva = Ostacoli.normalizza({ tipo: 'ascensore', lat: 44.5, lon: 11.34, ts: adesso }, adesso);
  assert.equal(attiva.scadenza, adesso + 24 * 3600 * 1000);
  assert.equal(Ostacoli.attivi([attiva], adesso + 1000).length, 1);
  assert.equal(Ostacoli.attivi([attiva], adesso + 25 * 3600 * 1000).length, 0);
  assert.equal(Ostacoli.normalizza({ tipo: 'ascensore', lat: 200, lon: 11 }, adesso), null);
});

test('trova gli ostacoli lungo un percorso e vicino a una fermata', () => {
  const adesso = 5000000;
  const ostacolo = Ostacoli.normalizza({
    id: 'o1', tipo: 'marciapiede', lat: 44.4949, lon: 11.3437, ts: adesso
  }, adesso);
  const percorso = [[11.3426, 44.4949], [11.3455, 44.4949]];
  const lungo = Ostacoli.lungoPercorso([ostacolo], percorso, 40, adesso);
  assert.equal(lungo.length, 1);
  assert.equal(Ostacoli.lungoPercorso([ostacolo], [[11.40, 44.55], [11.41, 44.56]], 40, adesso).length, 0);
  assert.equal(Ostacoli.perFermata([ostacolo], { id: 'f1', lat: 44.4949, lon: 11.3437 }, 50, adesso).length, 1);
  assert.equal(Ostacoli.viciniA([ostacolo], { lat: 44.4949, lon: 11.3437 }, 10, adesso).length, 1);
});
