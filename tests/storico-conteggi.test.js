'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const API = require('../scripts/storico-conteggi.js');

function voce(data, fermate, corse) {
  return { data: data, versione: 'v-' + data, fermate: fermate, fermateConLinee: fermate, corse: corse, servizi: 10, forme: 20 };
}

test('storico: legge voci da array o da {voci}', () => {
  assert.equal(API.vociDi([voce('2026-12-01', 100, 1000)]).length, 1);
  assert.equal(API.vociDi({ voci: [voce('2026-12-01', 100, 1000)] }).length, 1);
  assert.deepEqual(API.vociDi(null), []);
});

test('storico: la registrazione sostituisce il giorno e limita le voci', () => {
  const cartella = fs.mkdtempSync(path.join(os.tmpdir(), 'storico-'));
  const file = path.join(cartella, 'storico.json');
  try {
    API.registra(file, voce('2026-12-01', 100, 1000));
    API.registra(file, voce('2026-12-02', 99, 990));
    API.registra(file, voce('2026-12-02', 98, 980));
    let voci = API.vociDi(JSON.parse(fs.readFileSync(file, 'utf8')));
    assert.equal(voci.length, 2);
    assert.equal(voci[1].fermate, 98);
    API.registra(file, voce('2026-12-03', 97, 970));
    voci = API.registra(file, voce('2026-12-04', 96, 960), 2);
    assert.equal(voci.length, 2);
    assert.deepEqual(voci.map((altra) => altra.data), ['2026-12-03', '2026-12-04']);
  } finally {
    fs.rmSync(cartella, { recursive: true, force: true });
  }
});

test('storico: un calo oltre l’1% in una settimana viene segnalato', () => {
  const voci = [
    voce('2026-11-27', 10000, 30000),
    voce('2026-12-04', 9800, 29600)
  ];
  const cali = API.tendenza(voci, '2026-12-04', 7);
  assert.equal(cali.length, 2);
  assert.ok(cali.every((calo) => calo.variazione < -0.01));
  assert.match(API.riepilogo({ voci: voci }, { oggi: '2026-12-04', giorni: 7 }), /Calo rispetto a 7 giorni fa/);
});

test('storico: una crescita o un calo piccolo non sono segnalati', () => {
  assert.deepEqual(API.tendenza([voce('2026-11-27', 10000, 30000), voce('2026-12-04', 10010, 30010)], '2026-12-04', 7), []);
  assert.deepEqual(API.tendenza([voce('2026-11-27', 10000, 30000), voce('2026-12-04', 9990, 29990)], '2026-12-04', 7), []);
  assert.match(API.riepilogo(null), /Nessuna voce registrata/);
});

test('storico: il riepilogo riporta la tabella dei conteggi', () => {
  const md = API.riepilogo({ voci: [voce('2026-12-04', 9603, 26000)] });
  assert.match(md, /### Storico dei conteggi/);
  assert.match(md, /\| 2026-12-04 \|/);
  assert.match(md, /9603/);
  assert.match(md, /26000/);
});
