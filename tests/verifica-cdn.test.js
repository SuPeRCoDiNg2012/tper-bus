'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const API = require('../scripts/verifica-cdn.js');

const LOCALE = {
  versione: 'abc123',
  data: '2026-12-04',
  conteggi: { fermate: 100, fermateConLinee: 90, corse: 1000, servizi: 20, forme: 50 }
};

function remoto(extra) {
  return Object.assign({
    versione: 'abc123',
    data: '2026-12-04',
    conteggi: { fermate: 100, fermateConLinee: 90, corse: 1000, servizi: 20, forme: 50 }
  }, extra || {});
}

test('cdn: stesso manifesto significa CDN aggiornato', () => {
  assert.deepEqual(API.confronta(LOCALE, remoto()), { ok: true, motivo: 'ok' });
});

test('cdn: versione, conteggi o data diversi sono un guasto', () => {
  assert.equal(API.confronta(LOCALE, remoto({ versione: 'vecchia' })).ok, false);
  assert.match(API.confronta(LOCALE, remoto({ versione: 'vecchia' })).motivo, /versione remota/);
  assert.equal(API.confronta(LOCALE, remoto({ conteggi: { fermate: 99, fermateConLinee: 90, corse: 1000, servizi: 20, forme: 50 } })).ok, false);
  assert.equal(API.confronta(LOCALE, remoto({ data: '2026-12-03' })).ok, false);
  assert.equal(API.confronta(null, remoto()).ok, false);
  assert.equal(API.confronta(LOCALE, null).ok, false);
});

test('cdn: riprova finché il manifesto remoto non coincide', async () => {
  let chiamate = 0;
  const esito = await API.verifica({
    base: 'https://esempio.test/data/',
    locale: LOCALE,
    tentativi: 3,
    attesaMs: 0,
    fetchImpl: async () => {
      chiamate += 1;
      return {
        ok: true,
        json: async () => (chiamate < 3 ? remoto({ versione: 'vecchia' }) : remoto())
      };
    }
  });
  assert.equal(esito.ok, true);
  assert.equal(esito.tentativo, 3);
  assert.equal(chiamate, 3);
});

test('cdn: dopo i tentativi riporta il motivo del fallimento', async () => {
  const esito = await API.verifica({
    base: 'https://esempio.test/data/',
    locale: LOCALE,
    tentativi: 2,
    attesaMs: 0,
    fetchImpl: async () => ({ ok: false, status: 404, json: async () => ({}) })
  });
  assert.equal(esito.ok, false);
  assert.match(esito.motivo, /404/);
});
