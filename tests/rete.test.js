'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Rete = require('../rete.js');
const Tempo = require('../tempo.js');

test('dopo errori ripetuti le richieste si sospendono e poi riprendono', () => {
  const sospensione = Rete.creaSospensione({ soglia: 2, pausaMs: 1000 });
  assert.equal(sospensione.ammessa(100), true);
  assert.equal(sospensione.fallita(100), false);
  assert.equal(sospensione.ammessa(200), true);
  assert.equal(sospensione.fallita(200), true);
  assert.equal(sospensione.ammessa(500), false);
  assert.equal(sospensione.ammessa(1201), true);
  sospensione.riuscita();
  assert.equal(sospensione.stato().errori, 0);
  assert.equal(sospensione.ammessa(1202), true);
});

test('fetchConTimeout restituisce la risposta e aggiorna l’orologio', async () => {
  Tempo.dimentica();
  const data = new Date(Date.now() + 4 * 60000).toUTCString();
  const originale = global.fetch;
  let visto = null;
  global.fetch = async (url, init) => {
    visto = { url, init };
    return { ok: true, headers: { get: (nome) => (nome.toLowerCase() === 'date' ? data : null) } };
  };
  try {
    const risposta = await Rete.fetchConTimeout('https://esempio.test/feed', { cache: 'no-store' }, 500);
    assert.equal(risposta.ok, true);
    assert.equal(visto.url, 'https://esempio.test/feed');
    assert.equal(visto.init.cache, 'no-store');
    assert.ok(Tempo.orologioSfasato());
  } finally {
    global.fetch = originale;
    Tempo.dimentica();
  }
});

test('fetchConTimeout con cache default non usa l’header Date per l’orologio', async () => {
  Tempo.dimentica();
  const data = new Date(Date.now() + 4 * 60000).toUTCString();
  const originale = global.fetch;
  global.fetch = async () => ({
    ok: true,
    headers: { get: (nome) => (nome.toLowerCase() === 'date' ? data : null) }
  });
  try {
    const risposta = await Rete.fetchConTimeout('https://esempio.test/dati.json', { cache: 'default' }, 500);
    assert.equal(risposta.ok, true);
    assert.equal(Tempo.orologioSfasato(), false);
  } finally {
    global.fetch = originale;
    Tempo.dimentica();
  }
});

test('fetchConTimeout annulla una richiesta che non risponde', async () => {
  const originale = global.fetch;
  let annullata = false;
  global.fetch = (url, init) => new Promise((resolve, reject) => {
    const segnale = init && init.signal;
    if (segnale) {
      segnale.addEventListener('abort', () => {
        annullata = true;
        const errore = new Error('annullata');
        errore.name = 'AbortError';
        reject(errore);
      });
    }
  });
  try {
    await assert.rejects(() => Rete.fetchConTimeout('https://esempio.test/lento', {}, 20));
    assert.equal(annullata, true);
  } finally {
    global.fetch = originale;
    Tempo.dimentica();
  }
});
