'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const I = require('../intelligenza.js');

test('lo storico ripiega sul giorno e poi sulla linea, non su una sola osservazione', () => {
  const elenco = [
    { linea: '25', giorno: 6, ora: 9, ritardo: 600 },
    { linea: '25', giorno: 6, ora: 12, ritardo: 60 },
    { linea: '25', giorno: 6, ora: 15, ritardo: 60 },
    { linea: '25', giorno: 6, ora: 18, ritardo: 60 },
    { linea: '25', giorno: 6, ora: 21, ritardo: 60 },
    { linea: '25', giorno: 3, ora: 9, ritardo: 60 },
    { linea: '25', giorno: 4, ora: 9, ritardo: 60 }
  ];
  const fascia = I.statisticheLinea(elenco, '25', 6, 9);
  assert.equal(fascia.livello, 'giorno');
  assert.equal(fascia.mediana, 60);
  assert.equal(fascia.n, 5);
  // Con abbastanza dati della stessa fascia si usa il livello più preciso.
  const piena = elenco.concat([1, 2, 3, 4].map((g) => ({ linea: '25', giorno: 6, ora: 9, ritardo: 600 + g })));
  const precisa = I.statisticheLinea(piena, '25', 6, 9);
  assert.equal(precisa.livello, 'fascia');
  assert.ok(precisa.mediana >= 600);
});

test('la probabilità di cambio usa la distribuzione osservata', () => {
  const p = I.probabilitaCambio(120, { distribuzione: [0, 30, 60, 300, 600] });
  assert.ok(p > 0.35 && p < 0.5, 'p ' + p);
  assert.ok(p < I.probabilitaCambio(90));
  const bassa = I.probabilitaCambio(120, { distribuzione: [0, 30, 60] });
  assert.ok(bassa < p);
});

test('il margine di accessibilità live allarga il rischio del cambio', () => {
  const senza = I.rischioCambi([
    { arrivo: 1000, ritardoLive: 0 },
    { partenza: 1200 }
  ]);
  assert.equal(senza.length, 0);
  const con = I.rischioCambi([
    { arrivo: 1000, ritardoLive: 0, margineAccessibilita: 120 },
    { partenza: 1200 }
  ]);
  assert.equal(con.length, 1);
  assert.match(con[0].motivo, /accessibilità/);
  assert.equal(con[0].margineAccessibilita, 120);
});

test('propagaRitardi porta il ritardo a destinazione con recupero e dato di discesa', () => {
  const tappe = [
    { arrivo: 1000, partenza: 900, linea: '13' },
    { arrivo: 1500, partenza: 1400, linea: '14' }
  ];
  const esito = I.propagaRitardi(tappe, [600], {});
  assert.equal(esito[0].ritardoPartenza, 600);
  assert.equal(esito[0].ritardoArrivo, 570);
  assert.equal(esito[0].arrivoStimato, 1570);
  assert.equal(esito[0].stato, 'live');
  const conDiscesa = I.propagaRitardi(tappe, [600], { ritardiArrivo: [120] });
  assert.equal(conDiscesa[0].ritardoArrivo, 120);
  assert.equal(conDiscesa[0].arrivoStimato, 1120);
});

test('il tetto per linea non cancella le altre linee', () => {
  let elenco = [];
  const adesso = 1000000000;
  for (let i = 0; i < 510; i += 1) {
    elenco = I.registraOsservazione(elenco, { linea: '20', giorno: 3, ora: 8, ritardo: 60 }, adesso + i);
  }
  for (let i = 0; i < 10; i += 1) {
    elenco = I.registraOsservazione(elenco, { linea: '30', giorno: 3, ora: 8, ritardo: 120 }, adesso + i);
  }
  const venti = elenco.filter((o) => o.linea === '20').length;
  const trenta = elenco.filter((o) => o.linea === '30').length;
  assert.ok(venti <= 500);
  assert.equal(trenta, 10);
});
