'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Posizioni = require('../posizioni.js');

const PUNTI = [[44.5, 11.3], [44.5, 11.35], [44.5, 11.4]];
const BASE = {
  punti: PUNTI,
  posizioni: [10, 0, 11, 1, 12, 2],
  fermate: [10, 11, 12],
  orari: [0, 600, 1200],
  targetFermata: 12,
  adessoMs: 1000000000000
};

test('l’arrivo dal GPS stima il tempo mancante e dichiara la confidenza', () => {
  const stima = Posizioni.stimaArrivoDaPosizione(Object.assign({}, BASE, {
    veicolo: { lat: 44.5, lon: 11.35, ts: 999999990 }
  }));
  assert.ok(stima);
  assert.equal(stima.fuoriPercorso, false);
  assert.equal(stima.superata, false);
  assert.ok(stima.etaSecondi > 560 && stima.etaSecondi < 640, 'eta ' + stima.etaSecondi);
  assert.ok(stima.confidenza > 0.6);
});

test('il GPS scopre una fermata già superata o un incrocio fuori percorso', () => {
  const superata = Posizioni.stimaArrivoDaPosizione(Object.assign({}, BASE, {
    targetFermata: 11,
    veicolo: { lat: 44.5, lon: 11.37, ts: 999999990 }
  }));
  assert.equal(superata.superata, true);
  assert.equal(superata.etaSecondi, null);
  const fuori = Posizioni.stimaArrivoDaPosizione(Object.assign({}, BASE, {
    veicolo: { lat: 44.52, lon: 11.35, ts: 999999990 }
  }));
  assert.equal(fuori.fuoriPercorso, true);
  assert.equal(fuori.confidenza, 0);
});

test('un GPS vecchio non produce una stima valida', () => {
  const stima = Posizioni.stimaArrivoDaPosizione(Object.assign({}, BASE, {
    veicolo: { lat: 44.5, lon: 11.35, ts: 999999000 }
  }));
  assert.equal(stima.gpsVecchio, true);
  assert.equal(stima.etaSecondi, null);
  assert.equal(stima.confidenza, 0);
});
