'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Avvisi = require('../avvisi');

const base = (modifiche) => Object.assign({
  id: 'a1',
  titolo: 'Deviazione linee 20 e 21',
  testo: 'Le linee 20 e 21 sono deviate.',
  url: 'https://www.tper.it/avviso',
  fonte: 'TPER',
  linee: ['20', '21'],
  fermate: [],
  validFrom: '2026-12-04',
  validTo: '2026-12-06',
  gravita: 'alta',
  tipo: 'deviazione',
  verificato: false
}, modifiche || {});

test('un avviso senza fonte, link o validità non entra nel contratto', () => {
  const dati = Avvisi.normalizza({ avvisi: [
    base(),
    base({ id: 'a2', fonte: '' }),
    base({ id: 'a3', url: '' }),
    base({ id: 'a4', validTo: '' }),
    base({ id: 'a5', validFrom: '2026-12-07' })
  ] });
  assert.deepEqual(dati.avvisi.map((voce) => voce.id), ['a1']);
});

test('un avviso scade da solo e non viene restituito', () => {
  const dati = { avvisi: [base(), base({ id: 'vecchio', validFrom: '2026-11-01', validTo: '2026-11-02' })] };
  assert.deepEqual(Avvisi.attivi(dati, '2026-12-04').map((voce) => voce.id), ['a1']);
  assert.equal(Avvisi.attivo(base({ validTo: '2026-12-03' }), '2026-12-04'), false);
  assert.equal(Avvisi.scaduto(base({ validTo: '2026-12-03' }), '2026-12-04'), true);
});

test('la linea 13A corrisponde alla 13 e il globale resta globale', () => {
  const dati = { avvisi: [
    base({ id: 'linea', linee: ['13'] }),
    base({ id: 'globale', linee: [], fermate: [] })
  ] };
  const perLinea = Avvisi.perLinea(dati, '13A', '2026-12-04');
  assert.deepEqual(perLinea.map((voce) => voce.id).sort(), ['globale', 'linea']);
});

test('per fermata unisce fermata esplicita, linee della fermata e avvisi globali', () => {
  const dati = { avvisi: [
    base({ id: 'linea', linee: ['20'] }),
    base({ id: 'fermata', linee: [], fermate: ['BO0001'] }),
    base({ id: 'globale', linee: [], fermate: [] }),
    base({ id: 'altra', linee: ['99'] })
  ] };
  const trovati = Avvisi.perFermata(dati, { id: 'BO0001' }, ['20'], '2026-12-04');
  assert.deepEqual(trovati.map((voce) => voce.id).sort(), ['fermata', 'globale', 'linea']);
});

test('più linee e più fermate: bastano una linea o una fermata in comune', () => {
  const dati = { avvisi: [
    base({ id: 'venti', linee: ['20'] }),
    base({ id: 'tredici', linee: ['13A'] }),
    base({ id: 'fermata', linee: [], fermate: ['BO0001'] }),
    base({ id: 'globale', linee: [], fermate: [] }),
    base({ id: 'altra', linee: ['99'], fermate: ['BO9999'] })
  ] };
  const linee = Avvisi.perLinee(dati, ['20', '13'], '2026-12-04');
  assert.deepEqual(linee.map((voce) => voce.id).sort(), ['globale', 'tredici', 'venti']);
  const fermate = Avvisi.perFermate(dati, ['BO0001'], '2026-12-04');
  assert.deepEqual(fermate.map((voce) => voce.id).sort(), ['fermata', 'globale']);
  assert.deepEqual(Avvisi.perLinee(dati, [], '2026-12-04'), []);
  assert.deepEqual(Avvisi.perFermate(dati, [], '2026-12-04'), []);
});

test('«da verificare» è esplicito e non nasconde l’avviso', () => {
  assert.equal(Avvisi.daVerificare(base()), true);
  assert.equal(Avvisi.daVerificare(base({ verificato: true })), false);
  assert.equal(Avvisi.stato(null), 'non-disponibile');
  assert.equal(Avvisi.stato({ avvisi: [] }), 'vuoto');
});
