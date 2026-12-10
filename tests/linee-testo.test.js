'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const LineeTesto = require('../linee-testo.js');

test('legge una linea sola', () => {
  assert.deepEqual(LineeTesto.linee('Deviazione linea 345 in zona Minerbio'), ['345']);
  assert.deepEqual(LineeTesto.linee('Incidenti sulla linea 19'), ['19']);
});

test('legge gli elenchi con virgole e «e»', () => {
  assert.deepEqual(
    LineeTesto.linee('Linee 11, 21, 25, 27 e 30 deviate per lavori'),
    ['11', '21', '25', '27', '30']
  );
  assert.deepEqual(LineeTesto.linee('Linee 14 e 36'), ['14', '36']);
  assert.deepEqual(LineeTesto.linee('Linee 431 e 449 Essendo in corso i lavori'), ['431', '449']);
});

test('legge le sigle maiuscole come A e T2', () => {
  assert.deepEqual(LineeTesto.linee('Linee A e T2 modificate'), ['A', 'T2']);
});

test('salta le parole fra «linea» e il numero', () => {
  assert.deepEqual(LineeTesto.linee('Deviazione linea extraurbana 345'), ['345']);
  assert.deepEqual(LineeTesto.linee('Linee bus deviate'), []);
});

test('legge anche «bus 27», «tram 14» e le barre', () => {
  assert.deepEqual(LineeTesto.linee('Deviazione bus 27 e tram 14'), ['27', '14']);
  assert.deepEqual(LineeTesto.linee('Interessate le linee 20/21'), ['20', '21']);
});

test('non confonde «in linea» con una linea', () => {
  assert.deepEqual(LineeTesto.linee('Prosegue l’inserimento di bus in linea per due guasti'), []);
  assert.deepEqual(LineeTesto.linee('Potenziati i servizi di bus per tre cimiteri'), []);
  assert.deepEqual(LineeTesto.linee('Linea guida del progetto'), []);
});

test('toglie i doppioni e mette un limite', () => {
  assert.deepEqual(LineeTesto.linee('Linee 20 e 21. Sulla linea 20 nessuna corsa.'), ['20', '21']);
  const tante = 'Linee ' + Array.from({ length: 30 }, (_, i) => i + 1).join(', ');
  assert.equal(LineeTesto.linee(tante).length, 16);
});
