'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const API = require('../scripts/url-pdf.js');

test('url PDF: il cambio orario è la seconda domenica di giugno e dicembre', () => {
  assert.equal(API.secondaDomenica(2026, 6), 14);
  assert.equal(API.secondaDomenica(2026, 12), 13);
  assert.equal(API.sabatoCambio(2026, 6), 20260613);
  assert.equal(API.sabatoCambio(2026, 12), 20261212);
  assert.equal(API.sabatoCambio(2025, 12), 20251213);
});

test('url PDF: i candidati partono dal più recente e fermano il futuro lontano', () => {
  const candidati = API.candidatiPdfTreni('2026-12-03');
  const date = candidati.map((voce) => voce.data);
  assert.equal(date[0], 20261212, 'prima il sabato del cambio più recente');
  assert.equal(date[1], 20261213, 'poi la domenica, se TPER cambia naming');
  assert.ok(date.indexOf(20260613) > 0);
  assert.ok(date.indexOf(20251213) > 0);
  assert.ok(date.every((data) => data <= 20270117), 'niente stagioni oltre il preavviso');
  assert.match(candidati[0].url, /20261212treni\/tper_trbovi\.pdf$/);
});

test('url PDF: si sceglie il primo candidato che risponde', async () => {
  const visti = [];
  const risultato = await API.scopriPdfTreni({
    oggi: '2026-12-03',
    timeoutMs: 500,
    fetchImpl: async (url) => {
      visti.push(url);
      const esiste = url.includes('20261212treni');
      return {
        ok: esiste,
        status: esiste ? 200 : 403,
        headers: { get: () => (esiste ? 'application/pdf' : 'application/xml') },
        body: { cancel: async () => {} }
      };
    }
  });
  assert.equal(risultato.scoperto, true);
  assert.equal(risultato.data, 20261212);
  assert.match(risultato.url, /20261212treni/);
  assert.equal(visti.length, 1);
});

test('url PDF: se nessuno risponde si torna all\'ultimo noto', async () => {
  const risultato = await API.scopriPdfTreni({
    oggi: '2026-12-03',
    timeoutMs: 500,
    fetchImpl: async () => ({
      ok: false,
      status: 403,
      headers: { get: () => 'application/xml' },
      body: { cancel: async () => {} }
    })
  });
  assert.equal(risultato.scoperto, false);
  assert.equal(risultato.url, API.PREDEFINITO);
});

test('url PDF: un URL esplicito non fa nessuna prova', async () => {
  let chiamate = 0;
  const risultato = await API.scopriPdfTreni({
    urlEsplicito: 'https://esempio.test/s2a.pdf',
    fetchImpl: async () => {
      chiamate += 1;
      return { ok: true, status: 200, headers: { get: () => 'application/pdf' } };
    }
  });
  assert.equal(risultato.esplicito, true);
  assert.equal(risultato.url, 'https://esempio.test/s2a.pdf');
  assert.equal(chiamate, 0);
});
