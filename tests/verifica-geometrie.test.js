'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const Geo = require('../scripts/verifica-geometrie.js');

function corsa(linea, fermateIndici, tempi) {
  const voce = [linea, 0, fermateIndici[0], tempi[0]];
  for (let i = 1; i < fermateIndici.length; i += 1) {
    voce.push(fermateIndici[i] - fermateIndici[i - 1]);
    voce.push(tempi[i] - tempi[i - 1]);
  }
  return voce;
}

function dataset() {
  const fermate = [
    { id: 'A', nome: 'Alfa', lat: 44.494, lon: 11.343 },
    { id: 'B', nome: 'Beta', lat: 44.494, lon: 11.353 },
    { id: 'C', nome: 'Lontana', lat: 44.499, lon: 11.353 }
  ];
  const lineaAB = Geo.codifica([[11.343, 44.494], [11.353, 44.494]]);
  const tracciati = {
    forme: [lineaAB, '', lineaAB],
    posizioni: [],
    corse: [0, 1, 2, -1]
  };
  const orari = {
    fermate: ['A', 'B', 'C'],
    linee: [['21', 1]],
    corse: [
      corsa(0, [0, 1], [8 * 3600, 8 * 3600 + 600]),
      corsa(0, [0, 1], [9 * 3600, 9 * 3600 + 600]),
      corsa(0, [0, 2], [10 * 3600, 10 * 3600 + 600]),
      corsa(0, [0, 1], [11 * 3600, 11 * 3600 + 600])
    ]
  };
  return { fermate, orari, tracciati };
}

test('geometrie: decodifica e distanza dalla polilinea', () => {
  const punti = Geo.decodifica(Geo.codifica([[11.343, 44.494], [11.353, 44.494]]));
  assert.equal(punti.length, 2);
  assert.ok(Math.abs(punti[0][0] - 11.343) < 0.00002);
  assert.ok(Math.abs(punti[1][1] - 44.494) < 0.00002);
  const lontano = Geo.distanzaPuntoPolilinea([11.353, 44.499], punti);
  assert.ok(lontano > 500 && lontano < 600, 'distanza inattesa: ' + lontano);
});

test('geometrie: elenca corse con forma scartata o fermata lontana', () => {
  const { fermate, orari, tracciati } = dataset();
  const esito = Geo.analizzaGeometrie(orari, tracciati, fermate);

  assert.equal(esito.corse, 4);
  assert.equal(esito.formaScartata.length, 2);
  assert.deepEqual(esito.formaScartata.map((v) => v.corsa), [1, 3]);
  assert.equal(esito.formaScartata[0].motivo, 'forma 1 vuota (scartata)');
  assert.equal(esito.formaScartata[1].motivo, 'forma scartata (indice -1)');
  assert.equal(esito.formaScartata[0].linea, '21');
  assert.deepEqual(esito.formaScartata[0].fermate, ['A', 'B']);

  assert.equal(esito.fermataLontana.length, 1);
  const lontana = esito.fermataLontana[0];
  assert.equal(lontana.corsa, 2);
  assert.equal(lontana.fermata, 'C');
  assert.equal(lontana.fermataNome, 'Lontana');
  assert.ok(lontana.distanzaM > 300 && lontana.distanzaM < 800);
  assert.match(lontana.itinerario, /A Alfa.*C Lontana/);
  assert.equal(esito.totale, 3);
});

test('geometrie: la soglia è configurabile e non segnala corse corrette', () => {
  const { fermate, orari, tracciati } = dataset();
  const esito = Geo.analizzaGeometrie(orari, tracciati, fermate, { soglia: 1000 });
  assert.equal(esito.fermataLontana.length, 0);
  assert.equal(esito.formaScartata.length, 2);
  const conSogliaAlta = Geo.analizzaGeometrie(orari, tracciati, fermate, { soglia: 0 });
  assert.equal(conSogliaAlta.fermataLontana.length, 1);
  assert.equal(conSogliaAlta.fermataLontana[0].corsa, 2);
  assert.equal(conSogliaAlta.formaScartata.length, 2);
});
