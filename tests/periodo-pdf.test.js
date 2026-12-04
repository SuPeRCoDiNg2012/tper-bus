'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const API = require('../scripts/periodo-pdf.js');

const PERIODI = {
  S2A: { inizio: 20251214, fine: 20261212 },
  S1: { inizio: 20260614, fine: 20261212 },
  SFM: { inizio: 20260614, fine: 20261212 }
};

test('periodo pdf: estrae solo le date YYYYMMDD valide', () => {
  const testo = 'dal 20261213 al 20270612, non 20261340, né 20250230, e di nuovo 20261213';
  assert.deepEqual(API.dateNelTesto(testo), [20261213, 20270612]);
});

test('periodo pdf: segnala le date delle fasce fuori dal nuovo periodo', () => {
  const testo = 'const A = 20260613; const B = 20260914; const C = 20270601;';
  assert.deepEqual(API.dateFuoriPeriodo(testo, { inizio: 20261213, fine: 20270612 }), [20260613, 20260914]);
});

test('periodo pdf: propone S2A e S1 e lascia SFM invariato', () => {
  const proposto = API.proposta(PERIODI, {
    S2A: { inizio: 20261213, fine: 20270612 },
    S1: { inizio: 20261213, fine: 20270612 }
  });
  assert.deepEqual(proposto.errori, []);
  assert.deepEqual(proposto.periodi.S2A, { inizio: 20261213, fine: 20270612 });
  assert.deepEqual(proposto.periodi.S1, { inizio: 20261213, fine: 20270612 });
  assert.deepEqual(proposto.periodi.SFM, PERIODI.SFM);
  assert.ok(proposto.avvisi.some((avviso) => /SFM/.test(avviso)));
});

test('periodo pdf: rifiuta un periodo troppo corto, mancante o che torna indietro', () => {
  const corto = API.proposta(PERIODI, {
    S2A: { inizio: 20261213, fine: 20261220 },
    S1: { inizio: 20261213, fine: 20270612 }
  });
  assert.ok(corto.errori.some((errore) => /periodo inatteso/.test(errore)));

  const mancante = API.proposta(PERIODI, { S2A: null, S1: null });
  assert.equal(mancante.errori.length, 2);

  const indietro = API.proposta(PERIODI, {
    S2A: { inizio: 20250101, fine: 20260101 },
    S1: { inizio: 20261213, fine: 20270612 }
  });
  assert.ok(indietro.errori.some((errore) => /precedente/.test(errore)));
});

test('periodo pdf: il riepilogo elenca periodi e fasce da verificare', () => {
  const proposto = API.proposta(PERIODI, {
    S2A: { inizio: 20261213, fine: 20270612 },
    S1: { inizio: 20261213, fine: 20270612 }
  });
  const md = API.riepilogo(PERIODI, proposto, [
    { file: 'aggiungi-treni-locali.js', date: [20260613, 20260914] }
  ]);
  assert.match(md, /S2A: 2026-12-13 – 2027-06-12/);
  assert.match(md, /aggiungi-treni-locali\.js/);
  assert.match(md, /Fasce stagionali da verificare/);
});
