'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const Pulizia = require('../scripts/pulisci-dati.js');
const Verifica = require('../scripts/verifica-dati.js');
const Linee = require('../linee');

const cartella = path.join(__dirname, '..', 'data');
const leggi = (nome) => JSON.parse(fs.readFileSync(path.join(cartella, nome), 'utf8'));

const BASE = { lat: 44.494, lon: 11.343 };
const fermata = (id, nome, tipo, zona, lat, lon) => ({ id, nome, tipo, zona, lat, lon });

function fixture() {
  const fermate = {
    aggiornato: '2026-12-01',
    fonte: 'test',
    fermate: [
      // Coppia duplicata nello stesso punto; D2 ha più corse ed è il canonico.
      fermata('D1', 'Duplicata', 'bus', '500', BASE.lat, BASE.lon),
      fermata('D2', 'Duplicata', 'bus', '501', BASE.lat, BASE.lon),
      // Stessa fermata a 44 m, con la zona 501: maggioranza di nome.
      fermata('D3', 'Duplicata', 'bus', '501', BASE.lat + 0.0004, BASE.lon),
      // Due pali a 1,1 m con direzioni opposte: non vanno uniti.
      fermata('P1', 'Prima', 'bus', '500', BASE.lat, BASE.lon - 0.0005),
      fermata('N1', 'Dopo', 'bus', '500', BASE.lat, BASE.lon + 0.0005),
      fermata('O1', 'Opposta', 'bus', '500', BASE.lat, BASE.lon),
      fermata('O2', 'Opposta', 'bus', '500', BASE.lat + 0.00001, BASE.lon),
      fermata('P2', 'Prima Ovest', 'bus', '500', BASE.lat + 0.00001, BASE.lon - 0.0005),
      fermata('N2', 'Dopo Est', 'bus', '500', BASE.lat + 0.00001, BASE.lon + 0.0005),
      // Bus e treno nello stesso punto: interscambio, non doppione.
      fermata('I1', 'Interscambio', 'bus', '500', BASE.lat + 0.002, BASE.lon),
      fermata('IT', 'Interscambio', 'treno', '500', BASE.lat + 0.002, BASE.lon),
      fermata('IT2', 'Stazione Due', 'treno', '500', BASE.lat + 0.003, BASE.lon),
      // Senza corse: vanno rimosse.
      fermata('U1', 'Senza Corse', 'bus', '500', BASE.lat - 0.01, BASE.lon),
      fermata('U2', 'Senza Corse', 'bus', '500', BASE.lat - 0.01, BASE.lon)
    ]
  };
  const lineePerFermata = {
    aggiornato: '2026-12-01',
    fonte: 'test',
    linee: {
      D1: ['21'],
      D2: ['22'],
      D3: ['22', '31'],
      P1: ['21', '22', '31', '41'],
      N1: ['21', '22', '31'],
      O1: ['31'],
      O2: ['32'],
      P2: ['32'],
      N2: ['32'],
      I1: ['41'],
      IT: ['REG'],
      IT2: ['REG'],
      U1: ['99'],
      U2: ['99', '98'],
      ORFANA: ['77']
    }
  };
  // Indici delle fermate negli orari:
  // 0 D1, 1 D2, 2 D3, 3 P1, 4 N1, 5 O1, 6 O2, 7 P2, 8 N2, 9 I1, 10 IT, 11 IT2.
  const orari = {
    aggiornato: '2026-12-01',
    fermate: ['D1', 'D2', 'D3', 'P1', 'N1', 'O1', 'O2', 'P2', 'N2', 'I1', 'IT', 'IT2'],
    linee: [
      ['21', 1], ['22', 1], ['31', 1], ['32', 1], ['41', 1], ['REG', 2], ['N9', 3]
    ],
    servizi: [[127, 20260101, 20261231]],
    eccezioni: {},
    corse: [
      // 21: P1 → D1 → N1 (est)
      [0, 0, 3, 28800, -3, 120, 4, 180],
      // 22: P1 → D2 → N1 (est)
      [1, 0, 3, 28800, -2, 120, 3, 180],
      // N9: I1 → D2 → D3 (linea mai elencata nelle fermate)
      [6, 0, 9, 30000, -8, 300, 1, 200],
      // 31: P1 → O1 → N1 (est)
      [2, 0, 3, 31000, 2, 100, -1, 100],
      // 32: N2 → O2 → P2 (ovest)
      [3, 0, 8, 32000, -2, 100, 1, 100],
      // 41: I1 → P1
      [4, 0, 9, 33000, -6, 200],
      // REG: IT → IT2
      [5, 0, 10, 34000, 1, 120]
    ]
  };
  const tracciati = {
    aggiornato: '2026-12-01',
    forme: ['abc'],
    corse: new Array(7).fill(0),
    // Vecchi indici: D1 (0), O1 (5), P1 (3), I1 (9).
    posizioni: [[0, 0, 5, 1, 3, 2, 9, 3]]
  };
  const vecchiaChiave21 = Pulizia.chiaveCorsa('21', 28800, ['P1', 'D1', 'N1']);
  const chiave31 = Pulizia.chiaveCorsa('31', 31000, ['P1', 'O1', 'N1']);
  const varianti = {
    schema: 2,
    aggiornato: '2026-12-01',
    orariAggiornato: '2026-12-01',
    chiavi: {
      [vecchiaChiave21]: '21A',
      [chiave31]: '31A'
    }
  };
  return { fermate, lineePerFermata, orari, tracciati, varianti, vecchiaChiave21, chiave31 };
}

test('pulisci: rimuove fermate senza corse, unisce pali duplicati e rimappa gli indici', () => {
  const dati = fixture();
  const prima = JSON.stringify({
    fermate: dati.fermate, linee: dati.lineePerFermata, orari: dati.orari,
    tracciati: dati.tracciati, varianti: dati.varianti
  });
  const esito = Pulizia.pulisci(dati);
  const r = esito.rapporti;

  assert.equal(prima, JSON.stringify({
    fermate: dati.fermate, linee: dati.lineePerFermata, orari: dati.orari,
    tracciati: dati.tracciati, varianti: dati.varianti
  }), 'pulisci non deve modificare gli oggetti passati');

  assert.equal(r.fermateIniziali, 14);
  assert.equal(r.fermateSenzaOrari, 2);
  assert.equal(r.fermateFinali, 11);
  assert.equal(r.orariFermate, 11);

  const ids = new Set(esito.fermate.fermate.map((f) => f.id));
  assert.deepEqual([...ids].sort(), [
    'D2', 'D3', 'I1', 'IT', 'IT2', 'N1', 'N2', 'O1', 'O2', 'P1', 'P2'
  ]);
  assert.equal(ids.has('D1'), false, 'il palo duplicato D1 deve sparire');
  assert.ok(ids.has('O1') && ids.has('O2'), 'i pali di direzioni opposte restano');
  assert.ok(ids.has('I1') && ids.has('IT'), 'l’interscambio bus/treno resta');
  assert.equal(ids.has('U1') || ids.has('U2'), false, 'le fermate senza corse spariscono');

  // D1 e D2 avevano zone 500 e 501; con D3 (501) vince 501.
  const perId = new Map(esito.fermate.fermate.map((f) => [f.id, f]));
  assert.equal(perId.get('D2').zona, '501');
  assert.deepEqual(r.zoneCorrette.map((z) => z.id + ':' + z.da + '→' + z.a), ['D1:500→501']);

  // Il canonico D2 unisce le linee di D1 e riceve N9 dagli orari.
  assert.deepEqual(esito.lineePerFermata.linee.D2, ['22', '21', 'N9']);
  assert.deepEqual(esito.lineePerFermata.linee.I1, ['41', 'N9']);
  assert.equal(esito.lineePerFermata.linee.ORFANA, undefined);
  assert.equal(esito.lineePerFermata.linee.U1, undefined);
  assert.equal(Object.keys(esito.lineePerFermata.linee).length, 11);

  // Orari: D1 e D2 condividono il nuovo indice 0; le corse sono ricodificate.
  assert.deepEqual(esito.orari.fermate, [
    'D2', 'D3', 'P1', 'N1', 'O1', 'O2', 'P2', 'N2', 'I1', 'IT', 'IT2'
  ]);
  assert.equal(esito.orari.corse.length, 7);
  // Corsa 21: P1 (2) → D2 (0) → N1 (3): delta -2, +3.
  assert.deepEqual(esito.orari.corse[0], [0, 0, 2, 28800, -2, 120, 3, 180]);
  // Corsa N9: I1 (8) → D2 (0) → D3 (1): delta -8, +1.
  assert.deepEqual(esito.orari.corse[2], [6, 0, 8, 30000, -8, 300, 1, 200]);

  // Tracciati: D1 (0→0), O1 (5→4), P1 (3→2), I1 (9→8).
  assert.deepEqual(esito.tracciati.posizioni, [[0, 0, 4, 1, 2, 2, 8, 3]]);

  // Varianti: la chiave della corsa 21 cambia con il palo; la 31 resta uguale.
  const nuovaChiave21 = Pulizia.chiaveCorsa('21', 28800, ['P1', 'D2', 'N1']);
  assert.equal(r.variantiRinominate, 1);
  assert.equal(esito.varianti.chiavi[dati.vecchiaChiave21], undefined);
  assert.equal(esito.varianti.chiavi[nuovaChiave21], '21A');
  assert.equal(esito.varianti.chiavi[dati.chiave31], '31A');
  assert.equal(Linee.base('21A'), '21');
});

test('pulisci: il risultato è idempotente e supera verifica-dati', () => {
  const primo = Pulizia.pulisci(fixture());
  const secondo = Pulizia.pulisci(primo);
  const r = secondo.rapporti;

  assert.equal(r.fermateSenzaOrari, 0);
  assert.equal(r.paliUniti.length, 0);
  assert.equal(r.zoneCorrette.length, 0);
  assert.equal(r.associazioniAggiunte, 0);
  assert.equal(r.variantiRinominate, 0);
  assert.deepEqual(secondo.fermate, primo.fermate);
  assert.deepEqual(secondo.lineePerFermata, primo.lineePerFermata);
  assert.deepEqual(secondo.orari, primo.orari);
  assert.deepEqual(secondo.tracciati, primo.tracciati);
  assert.deepEqual(secondo.varianti, primo.varianti);

  const verifica = Verifica.analizza({
    fermate: primo.fermate,
    lineePerFermata: primo.lineePerFermata,
    orari: primo.orari
  });
  assert.deepEqual(verifica.duplicate, []);
  assert.deepEqual(verifica.paliDuplicati, []);
  assert.deepEqual(verifica.senzaOrari, []);
  assert.deepEqual(verifica.zone, []);
  assert.equal(verifica.linee.lineeNonAssociate.length, 0);
  assert.equal(verifica.totale, 0);
});

test('pali duplicati: stessa direzione entro 3,5 m sì, direzione opposta no', () => {
  const dati = fixture();
  const coppie = Pulizia.trovaPaliDuplicati(dati.fermate.fermate, dati.orari, { oltre: -1 });
  const nomi = coppie.map((c) => c.nome);
  assert.ok(nomi.includes('Duplicata'), 'manca la coppia Duplicata');
  assert.equal(nomi.includes('Opposta'), false, 'i pali di direzione opposta non sono duplicati');
  assert.ok(coppie.find((c) => c.nome === 'Duplicata').distanza <= 3.5);
});

test('zone: unifica per maggioranza dello stesso nome e poi per corse', () => {
  const fermate = [
    fermata('A', 'Calcara - Calcara', 'bus', '558', BASE.lat, BASE.lon),
    fermata('B', 'Calcara - Calcara', 'bus', '561', BASE.lat, BASE.lon),
    fermata('C', 'Calcara - Calcara', 'bus', '561', BASE.lat + 0.0004, BASE.lon)
  ];
  const usi = new Map([
    ['A', { corse: 48, linee: new Set(['651']) }],
    ['B', { corse: 10, linee: new Set(['646']) }],
    ['C', { corse: 1, linee: new Set(['640']) }]
  ]);
  // A e B sono a 0 m con zone diverse; nel raggio 150 m la zona 561 ha due
  // fermate (B, C) contro una (A): vince 561 anche se A ha più corse.
  const corrette = Pulizia.risolviZone(fermate, usi);
  assert.deepEqual(corrette.map((z) => z.id + ':' + z.da + '→' + z.a), ['A:558→561']);
  assert.equal(fermate[0].zona, '561');
  assert.equal(fermate[1].zona, '561');
});

test('dati reali: puliti, senza segnalazioni e con le 18 linee associate', () => {
  const fermate = leggi('fermate.json');
  const lineePerFermata = leggi('linee-per-fermata.json');
  const orari = leggi('orari.json');
  const esito = Verifica.analizza({ fermate, lineePerFermata, orari });

  assert.equal(esito.totale, 0);
  assert.deepEqual(esito.coordinate, []);
  assert.deepEqual(esito.duplicate, []);
  assert.deepEqual(esito.paliDuplicati, []);
  assert.deepEqual(esito.senzaOrari, []);
  assert.deepEqual(esito.zone, []);
  assert.equal(esito.linee.lineeNonAssociate.length, 0);
  assert.equal(esito.interscambi.length, 1, 'l’interscambio 2020/TRN068 resta');

  const ids = new Set(fermate.fermate.map((f) => String(f.id)));
  assert.equal(ids.size, fermate.fermate.length);
  assert.equal(fermate.fermate.length, orari.fermate.length);
  assert.ok(fermate.fermate.every((f) => orari.fermate.includes(String(f.id))));
  assert.ok(fermate.fermate.every((f) => {
    const elenco = lineePerFermata.linee[f.id];
    return Array.isArray(elenco) && elenco.length > 0;
  }));
  assert.ok(Object.keys(lineePerFermata.linee).every((id) => ids.has(id)));
  assert.equal(Object.keys(lineePerFermata.linee).length, ids.size);

  const basi = new Set();
  Object.values(lineePerFermata.linee).forEach((elenco) => {
    elenco.forEach((nome) => basi.add(Linee.base(nome)));
  });
  ['22', '23', '214', '242', '441', '503', '975', 'N1', 'N2', 'N3', 'N4',
    'N5', 'N6', 'N7', 'N8', 'Q', 'REG', 'RV'].forEach((linea) => {
    assert.ok(basi.has(linea), 'linea senza fermata associata: ' + linea);
  });

  assert.ok(ids.has('2020') && ids.has('TRN068'), 'interscambio perso');
  ['4089', '127028', '127229', '127230', '127231', '127232', '26595', '26598',
    '26603', '26604', '66003'].forEach((id) => {
    assert.equal(ids.has(id), false, 'palo duplicato ancora presente: ' + id);
  });
  const perId = new Map(fermate.fermate.map((f) => [f.id, f]));
  assert.equal(perId.get('66009').zona, '561');
  assert.equal(perId.get('26601').zona, '730');
  assert.equal(perId.get('26597').zona, '730');
  assert.equal(perId.get('9470').zona, '500');
  assert.equal(perId.get('4094').zona, '504');
});
