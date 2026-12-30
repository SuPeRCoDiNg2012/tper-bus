'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const SeguiBus = require('../segui-bus');

function corsa(id, linea, fermate, extra) {
  return Object.assign({
    id: id, linea: linea, capolinea: 'Idice', cancellata: false, ritardo: 0, fermate: fermate
  }, extra || {});
}

function stop(id, arrivoSec, extra) {
  return Object.assign({
    id: id, arrivoSec: arrivoSec, partenzaSec: arrivoSec + 10, ritardo: 0, noData: false, cancellata: false
  }, extra || {});
}

function veicolo(tripId, ts, lat, lon) {
  return { id: 'v' + tripId, tripId: tripId, linea: '25', lat: lat, lon: lon, ts: ts };
}

test('SeguiBus normalizza fermate e chiavi linea come BusOne', () => {
  assert.equal(SeguiBus.normalizzaFermata('b2'), '2');
  assert.equal(SeguiBus.normalizzaFermata('f600242'), '600242');
  assert.equal(SeguiBus.normalizzaFermata(4305), '4305');
  assert.equal(SeguiBus.chiaveLinea('25A'), '25');
  assert.equal(SeguiBus.chiaveLinea('Q'), 'Q');
  assert.equal(SeguiBus.chiaveLinea('13 C'), '13');
  assert.equal(SeguiBus.secondiDaOrario('08:05'), 29100);
  assert.equal(SeguiBus.secondiDaOrario('25:00'), 90000);
  assert.equal(SeguiBus.secondiDaOrario('brutto'), null);
});

test('SeguiBus delta orario attraversa la mezzanotte', () => {
  assert.equal(SeguiBus.deltaOrario(30, 86390), 40);
  assert.equal(SeguiBus.deltaOrario(86390, 30), -40);
  assert.equal(SeguiBus.deltaOrario(100, 100), 0);
});

test('SeguiBus orario stimato usa arrivo, partenza e scarta le fermate cancellate', () => {
  const c = corsa('c1', '25', [
    stop('2', 1000, { arrivoSec: null }),
    stop('3', 1000, { cancellata: true }),
    stop('4', null, { arrivoSec: null, partenzaSec: null })
  ]);
  assert.equal(SeguiBus.orarioStimato(c, 0), 1010);
  assert.equal(SeguiBus.orarioStimato(c, 1), null);
  assert.equal(SeguiBus.orarioStimato(c, 2), null);
  assert.equal(SeguiBus.orarioStimato(c, 9), null);
});

test('SeguiBus veicolo fresco solo entro 180 secondi', () => {
  const adesso = 1700000000000;
  const ts = adesso / 1000;
  assert.equal(SeguiBus.veicoloFresco(veicolo('c1', ts, 44, 11), adesso), true);
  assert.equal(SeguiBus.veicoloFresco(veicolo('c1', ts - 179, 44, 11), adesso), true);
  assert.equal(SeguiBus.veicoloFresco(veicolo('c1', ts - 181, 44, 11), adesso), false);
  assert.equal(SeguiBus.veicoloFresco(null, adesso), false);
});

test('SeguiBus trova la corsa per linea, fermata e orario live', () => {
  const adessoMs = 1700000000000;
  const ts = adessoMs / 1000;
  const dati = {
    veicoli: [veicolo('c1', ts, 44.5, 11.34)],
    corse: [
      corsa('altra', '27', [stop('2', 8 * 3600)]),
      corsa('c1', '25', [stop('b2', 8 * 3600 + 40), stop('4305', 9 * 3600)])
    ]
  };
  const trovato = SeguiBus.trovaCorsa(dati, {
    linea: '25A', fermataId: '2', ora: '08:00', adessoMs: adessoMs
  });
  assert.ok(trovato);
  assert.equal(trovato.corsa.id, 'c1');
  assert.equal(trovato.indice, 0);
  assert.equal(trovato.veicolo.id, 'vc1');
  // Fuori tolleranza: nessuna corsa.
  assert.equal(SeguiBus.trovaCorsa(dati, {
    linea: '25', fermataId: '2', ora: '08:30', adessoMs: adessoMs
  }), null);
  // Linea o fermata sbagliate.
  assert.equal(SeguiBus.trovaCorsa(dati, {
    linea: '27', fermataId: '2', ora: '08:00', adessoMs: adessoMs
  }).corsa.id, 'altra');
  assert.equal(SeguiBus.trovaCorsa(dati, {
    linea: '25', fermataId: '4305', ora: '08:00', adessoMs: adessoMs
  }), null);
});

test('SeguiBus trova la corsa in ritardo confrontando l’orario di tabella', () => {
  const adessoMs = 1700000000000;
  const ts = adessoMs / 1000;
  const dati = {
    veicoli: [veicolo('c1', ts, 44.5, 11.34)],
    corse: [
      corsa('c1', '25', [stop('2', 8 * 3600 + 600, { ritardo: 600 }), stop('4305', 9 * 3600)])
    ]
  };
  // Hellobus dà le 08:00 di tabella, BusOne le 08:10 previste con 10 min di ritardo.
  const trovato = SeguiBus.trovaCorsa(dati, {
    linea: '25', fermataId: '2', ora: '08:00', adessoMs: adessoMs
  });
  assert.ok(trovato);
  assert.equal(trovato.corsa.id, 'c1');
  assert.equal(SeguiBus.orarioTabella(trovato.corsa, 0), 8 * 3600);
});

test('SeguiBus preferisce la corsa con veicolo GPS fresco', () => {
  const adessoMs = 1700000000000;
  const ts = adessoMs / 1000;
  const dati = {
    veicoli: [veicolo('c1', ts - 400, 44.4, 11.3), veicolo('c2', ts, 44.5, 11.34)],
    corse: [
      corsa('c1', '25', [stop('2', 8 * 3600 + 10), stop('4305', 9 * 3600)]),
      corsa('c2', '25', [stop('2', 8 * 3600 + 80), stop('4305', 9 * 3600)])
    ]
  };
  const trovato = SeguiBus.trovaCorsa(dati, {
    linea: '25', fermataId: '2', ora: '08:00', adessoMs: adessoMs
  });
  assert.equal(trovato.corsa.id, 'c2');
  assert.equal(trovato.veicolo.tripId, 'c2');
});

test('SeguiBus senza GPS segue comunque la corsa con orario BusOne', () => {
  const dati = {
    veicoli: [],
    corse: [corsa('c1', '25', [stop('2', 8 * 3600)])]
  };
  const trovato = SeguiBus.trovaCorsa(dati, {
    linea: '25', fermataId: '2', ora: '08:00', adessoMs: 1700000000000
  });
  assert.equal(trovato.corsa.id, 'c1');
  assert.equal(trovato.veicolo, null);
});

test('SeguiBus prossima fermata salta le fermate già passate', () => {
  const c = corsa('c1', '25', [
    stop('2', 1000),
    stop('4305', 1200, { cancellata: true }),
    stop('10002', 1300),
    stop('10003', 1400)
  ]);
  assert.equal(SeguiBus.prossimaFermata(c, 0, 1100), 2);
  assert.equal(SeguiBus.prossimaFermata(c, 0, 1040), 0);
  // Oltre 45 secondi dalla fermata, si passa alla successiva.
  assert.equal(SeguiBus.prossimaFermata(c, 0, 1050), 2);
  // Dopo l'ultima fermata resta l'ultima utile.
  assert.equal(SeguiBus.prossimaFermata(c, 0, 5000), 3);
});

test('SeguiBus fermate dopo esclude la salita e le fermate cancellate', () => {
  const c = corsa('c1', '25', [
    stop('2', 1000),
    stop('b4305', 1200),
    stop('9', 1250, { cancellata: true }),
    stop('10002', 1300)
  ]);
  assert.deepEqual(SeguiBus.fermateDopo(c, 0).map((f) => f.id), ['4305', '10002']);
  assert.deepEqual(SeguiBus.fermateDopo(c, 3), []);
});

test('SeguiBus distanza e soglia di avviso a circa 250 metri', () => {
  const fermata = { lat: 44.460037, lon: 11.436538 };
  assert.equal(SeguiBus.distanzaMetri(fermata, fermata), 0);
  const vicino = SeguiBus.distanzaMetri(fermata, { lat: 44.461, lon: 11.436538 });
  const lontano = SeguiBus.distanzaMetri(fermata, { lat: 44.465, lon: 11.436538 });
  assert.ok(vicino > 90 && vicino < 120, 'atteso circa 107 m, trovato ' + vicino);
  assert.ok(lontano > 500, 'atteso oltre 500 m, trovato ' + lontano);
  assert.equal(SeguiBus.deveAvvisare(vicino), true);
  assert.equal(SeguiBus.deveAvvisare(250), true);
  assert.equal(SeguiBus.deveAvvisare(251), false);
  assert.equal(SeguiBus.deveAvvisare(lontano), false);
  assert.equal(SeguiBus.deveAvvisare(null), false);
  assert.equal(SeguiBus.deveAvvisare(0), true);
});
