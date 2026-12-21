'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Voce = require('../voce');

test('la voce annuncia una salita e una discesa in italiano', () => {
  const salita = Voce.frasePasso({
    azione: 'corsa', modo: 'bus', linea: '20', allaSalita: true,
    nomeSalita: 'Bologna - Ugo Bassi', nome: 'Ugo Bassi'
  }, 'it');
  assert.match(salita, /Sali sul bus 20/);
  assert.doesNotMatch(salita, /Bologna - /);
  const discesa = Voce.frasePasso({
    azione: 'corsa', modo: 'bus', linea: '20', fermate: 3,
    nome: 'Bologna - Stazione', nomeSalita: 'Ugo Bassi'
  }, 'it');
  assert.match(discesa, /Scendi a Stazione tra 3 fermate/);
  assert.match(discesa, /bus 20 da Ugo Bassi/);
});

test('la voce cambia lingua e usa il treno', () => {
  const frase = Voce.frasePasso({
    azione: 'corsa', modo: 'treno', linea: 'REG', allaSalita: true,
    nomeSalita: 'Bologna - Stazione'
  }, 'en');
  assert.match(frase, /Take train REG/);
  // Il prefisso «Bologna - » è rumore: la voce dice il nome della fermata.
  assert.match(frase, /at Stazione/);
});

test('l’arrivo vince su qualsiasi altro passo', () => {
  const frase = Voce.frasePasso({ azione: 'corsa', nome: 'Bologna - Stazione' }, 'it', { arrivato: true });
  assert.equal(frase, 'Sei arrivato a Stazione.');
});

test('il testo condiviso contiene percorso, orario e data', () => {
  const testo = Voce.testoCondivisione({
    partenza: 'Bologna - Ugo Bassi',
    destinazione: 'Bologna - Stazione',
    eta: '18:42',
    data: '2026-12-04'
  }, 'it');
  assert.match(testo, /Ugo Bassi → Stazione/);
  assert.match(testo, /18:42/);
  assert.match(testo, /4 dicembre 2026/);
  assert.equal(Voce.dataEstesa('2026-12-04', 'en'), '4 December 2026');
});

test('il riepilogo vocale non inventa un orario mancante', () => {
  const testo = Voce.riepilogo({
    partenza: 'Ugo Bassi', destinazione: 'Stazione'
  }, 'it');
  assert.match(testo, /Percorso da Ugo Bassi a Stazione/);
  assert.doesNotMatch(testo, /Arrivo previsto/);
});

test('la voce legge le manovre a piedi con la distanza', () => {
  const manovra = { istruzione: 'Svolta a destra in Via Prova' };
  assert.equal(Voce.fraseManovra(manovra, 'it', 52), 'Tra 50 metri: Svolta a destra in Via Prova');
  assert.equal(Voce.fraseManovra(manovra, 'it', 1200), 'Tra 1,2 km: Svolta a destra in Via Prova');
  assert.equal(Voce.fraseManovra(manovra, 'en', 52), 'In 50 metres: Svolta a destra in Via Prova');
  assert.equal(Voce.fraseManovra({ istruzione: '' }, 'it', 50), '');
});

test('la voce annuncia anche il passo in bici', () => {
  const passo = { modo: 'bici', azione: 'pedala', nome: 'Bologna - Stazione' };
  assert.equal(Voce.frasePasso(passo, 'it'), 'In bici fino a Stazione.');
  assert.equal(Voce.frasePasso(passo, 'en'), 'Cycle to Stazione.');
});
