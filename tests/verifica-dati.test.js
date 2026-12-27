'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  normalizzaNome,
  distanzaMetri,
  controllaCoordinate,
  trovaDuplicate,
  trovaSenzaOrari,
  controllaZone,
  controllaLinee,
  analizza
} = require('../scripts/verifica-dati');

function fermata(id, nome, tipo, zona, lat, lon) {
  return { id: id, nome: nome, tipo: tipo, zona: zona, lat: lat, lon: lon };
}

// Coordinate vicine a Bologna, così i test non dipendono da soglie geografiche
// lontane.
const BASE = { lat: 44.494, lon: 11.343 };

test('normalizza il nome per confrontare le fermate', () => {
  assert.equal(normalizzaNome('  Cà  dell’Orbo [12] '), 'ca dell orbo 12');
  assert.equal(normalizzaNome('Piazza Maggiore'), normalizzaNome('piazza   maggiore'));
});

test('distanza Metri usa la formula dell’avvicinamento', () => {
  const d = distanzaMetri(BASE, { lat: BASE.lat + 0.00001, lon: BASE.lon });
  assert.ok(d > 1 && d < 1.2, 'attesa circa 1,1 m, trovata ' + d);
});

test('coordinate: non valide, azzerate, fuori regione e invertite', () => {
  const fermate = [
    fermata('A', 'Valida', 'bus', '500', BASE.lat, BASE.lon),
    fermata('B', 'NaN', 'bus', '500', 'x', BASE.lon),
    fermata('C', 'Zero', 'bus', '500', 0, 0),
    fermata('D', 'Fuori', 'bus', '500', 46.5, 11.3),
    fermata('E', 'Invertita', 'bus', '500', 11.3, 44.5)
  ];
  const esito = controllaCoordinate(fermate);
  assert.deepEqual(esito.map((v) => v.id + ':' + v.tipo), [
    'C:coordinate-azzerate',
    'B:coordinate-non-valide',
    'D:fuori-regione',
    'E:fuori-regione'
  ]);
  assert.match(esito.find((v) => v.id === 'E').motivo, /invertite/);
});

test('coordinate: una fermata bus lontana dalla sua zona viene segnalata', () => {
  const fermate = [];
  for (let i = 0; i < 5; i += 1) {
    fermate.push(fermata('V' + i, 'Vicina ' + i, 'bus', '500', BASE.lat + i * 0.0001, BASE.lon));
  }
  fermate.push(fermata('L', 'Lontana', 'bus', '500', 44.7, 11.6));
  const esito = controllaCoordinate(fermate);
  const lontana = esito.find((v) => v.id === 'L');
  assert.ok(lontana, 'manca la segnalazione della fermata lontana');
  assert.equal(lontana.tipo, 'lontana-dalla-zona');
  assert.equal(lontana.zona, '500');
});

test('duplicate: stesso nome e coordinate entro 1 m, con interscambio segnalato', () => {
  const fermate = [
    fermata('A', 'Piazza Maggiore', 'bus', '500', BASE.lat, BASE.lon),
    fermata('B', 'PIAZZA  MAGGIORE', 'bus', '500', BASE.lat, BASE.lon),
    fermata('C', 'Stazione', 'bus', '500', BASE.lat + 0.002, BASE.lon),
    fermata('D', 'Stazione', 'treno', '500', BASE.lat + 0.002, BASE.lon),
    // Stesso nome ma a circa 11 m: è la fermata di direzione opposta.
    fermata('E', 'Via Roma', 'bus', '500', BASE.lat + 0.003, BASE.lon),
    fermata('F', 'Via Roma', 'bus', '500', BASE.lat + 0.0031, BASE.lon)
  ];
  const esito = trovaDuplicate(fermate, 1);
  assert.deepEqual(esito.map((d) => d.a.id + '-' + d.b.id), ['A-B', 'C-D']);
  assert.equal(esito[0].stessoTipo, true);
  assert.equal(esito[1].stessoTipo, false);
  assert.equal(trovaDuplicate(fermate, 20).length, 3);
});

test('zone: formato, stessa fermata con due zone e zona urbana lontana', () => {
  const fermate = [
    fermata('A', 'Piazza Maggiore', 'bus', '500', BASE.lat, BASE.lon),
    fermata('B', 'Piazza Maggiore', 'bus', '504', BASE.lat, BASE.lon),
    fermata('C', 'Zona rotta', 'bus', '5', BASE.lat + 0.01, BASE.lon),
    fermata('D', 'Urbana lontana', 'bus', '500', 45.0, 11.5),
    fermata('E', 'Treno fuori', 'treno', '500', 45.0, 11.5)
  ];
  const esito = controllaZone(fermate);
  const tipi = esito.map((z) => z.tipo + ':' + (z.id || z.a.id + '-' + z.b.id));
  assert.deepEqual(tipi.sort(), [
    'zona-non-valida:C',
    'zona-urbana-lontana:D',
    'zone-diverse-stessa-fermata:A-B'
  ]);
  assert.equal(esito.find((z) => z.tipo === 'zone-diverse-stessa-fermata').distanza, 0);
});

test('linee: associazioni orfane, elenchi vuoti e linee non elencate', () => {
  const fermate = [
    fermata('A', 'Uno', 'bus', '500', BASE.lat, BASE.lon),
    fermata('VUOTA', 'Vuota', 'bus', '500', BASE.lat + 0.01, BASE.lon)
  ];
  const linee = {
    linee: {
      A: ['21', '19'],
      Z: ['99'],
      VUOTA: []
    }
  };
  const orari = {
    linee: [['21', 1], ['19A', 1], ['N5', 3], ['REG', 2], ['', 1]]
  };
  const esito = controllaLinee(fermate, linee, orari);
  assert.equal(esito.associazioniOrfane.length, 1);
  assert.equal(esito.associazioniOrfane[0].id, 'Z');
  assert.deepEqual(esito.vuote.map((v) => v.id), ['VUOTA']);
  assert.deepEqual(esito.lineeNonAssociate.map((v) => v.linea), ['N5', 'REG']);
  assert.equal(esito.lineeNonAssociate.find((v) => v.linea === 'N5').tipo, 'bus');
  assert.equal(esito.lineeNonAssociate.find((v) => v.linea === 'REG').tipo, 'treno');
});

test('analizza somma tutte le segnalazioni', () => {
  const dati = {
    fermate: {
      fermate: [
        fermata('A', 'Piazza Maggiore', 'bus', '500', BASE.lat, BASE.lon),
        fermata('B', 'Piazza Maggiore', 'bus', '500', BASE.lat, BASE.lon),
        fermata('C', 'Zona rotta', 'bus', '5', BASE.lat + 0.01, BASE.lon)
      ]
    },
    lineePerFermata: { linee: { A: ['21'] } },
    orari: { fermate: ['A', 'B', 'C'], linee: [['21', 1], ['N5', 3]], corse: [] }
  };
  const esito = analizza(dati);
  assert.equal(esito.conteggi.fermate, 3);
  assert.equal(esito.duplicate.length, 1);
  assert.equal(esito.zone.length, 1);
  assert.equal(esito.linee.lineeNonAssociate.length, 1);
  assert.equal(esito.senzaOrari.length, 0);
  assert.equal(esito.paliDuplicati.length, 0);
  assert.equal(esito.totale, 3);
});

test('senza orari: segnala le fermate che nessuna corsa serve', () => {
  const fermate = [
    fermata('A', 'Con corse', 'bus', '500', BASE.lat, BASE.lon),
    fermata('B', 'Senza corse', 'bus', '500', BASE.lat + 0.01, BASE.lon)
  ];
  const esito = trovaSenzaOrari(fermate, { fermate: ['A'], corse: [] });
  assert.deepEqual(esito.map((f) => f.id), ['B']);
});

test('analizza: bus e treno nello stesso punto sono un interscambio ammesso', () => {
  const dati = {
    fermate: {
      fermate: [
        fermata('B1', 'Stazione', 'bus', '500', BASE.lat, BASE.lon),
        fermata('T1', 'Stazione', 'treno', '500', BASE.lat, BASE.lon)
      ]
    },
    lineePerFermata: { linee: { B1: ['21'], T1: ['REG'] } },
    orari: { fermate: ['B1', 'T1'], linee: [['21', 1], ['REG', 2]], corse: [] }
  };
  const esito = analizza(dati);
  assert.equal(esito.duplicate.length, 0);
  assert.equal(esito.interscambi.length, 1);
  assert.equal(esito.totale, 0);
});
