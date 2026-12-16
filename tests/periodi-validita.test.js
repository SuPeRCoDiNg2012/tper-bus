'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

const { periodoStagionale, scegliPeriodo } = require('../scripts/freschezza.js');
const periodiValidita = require('../scripts/periodi-validita.js');

test('periodo stagionale: estate e inverno seguono la seconda domenica di giugno e dicembre', () => {
  assert.deepEqual(periodoStagionale('2026-12-16'), { inizio: 20261213, fine: 20270612 });
  assert.deepEqual(periodoStagionale('2026-12-13'), { inizio: 20261213, fine: 20270612 });
  assert.deepEqual(periodoStagionale('2026-12-12'), { inizio: 20260614, fine: 20261212 });
  assert.deepEqual(periodoStagionale('2026-06-14'), { inizio: 20260614, fine: 20261212 });
  assert.deepEqual(periodoStagionale('2027-06-13'), { inizio: 20270613, fine: 20271211 });
  assert.equal(periodoStagionale('non-data'), null);
});

test('scegliPeriodo: adotta il PDF nuovo, tiene il JSON valido, usa il calendario se il JSON è scaduto', () => {
  const estate = { inizio: 20260614, fine: 20261212 };
  const inverno = { inizio: 20261213, fine: 20270612 };

  // PDF ancora dell'edizione estiva, JSON già invernale: si riallinea al JSON.
  let scelta = scegliPeriodo(inverno, estate, '2026-12-16');
  assert.deepEqual(scelta.periodo, inverno);
  assert.equal(scelta.aggiornato, false);
  assert.equal(scelta.edizione, 'precedente');

  // PDF nuovo: si adotta e si segnala di aggiornare il JSON.
  scelta = scegliPeriodo(estate, inverno, '2026-12-12');
  assert.deepEqual(scelta.periodo, inverno);
  assert.equal(scelta.aggiornato, true);
  assert.equal(scelta.origine, 'pdf');
  assert.equal(scelta.edizione, 'nuova');

  // JSON scaduto e PDF vecchio: si passa al periodo del calendario.
  scelta = scegliPeriodo(inverno, inverno, '2027-06-13');
  assert.deepEqual(scelta.periodo, { inizio: 20270613, fine: 20271211 });
  assert.equal(scelta.aggiornato, true);
  assert.equal(scelta.origine, 'calendario');

  // Validità non riconosciuta con JSON ancora valido: resta il JSON.
  scelta = scegliPeriodo(inverno, null, '2026-12-16');
  assert.deepEqual(scelta.periodo, inverno);
  assert.equal(scelta.edizione, 'non-riconosciuta');
});

test('periodi-validita: aggiorna solo la chiave indicata e non riscrive se non cambia', () => {
  const cartella = fs.mkdtempSync(path.join(os.tmpdir(), 'periodi-validita-'));
  const file = path.join(cartella, 'periodi.json');
  fs.writeFileSync(file, JSON.stringify({
    S2A: { inizio: 20261213, fine: 20271211 },
    S1: { inizio: 20261213, fine: 20270612 },
    SFM: { inizio: 20260614, fine: 20261212 }
  }));
  try {
    assert.equal(periodiValidita.aggiorna('SFM', { inizio: 20261213, fine: 20270612 }, file), true);
    const letto = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.deepEqual(letto.SFM, { inizio: 20261213, fine: 20270612 });
    assert.deepEqual(letto.S1, { inizio: 20261213, fine: 20270612 });
    assert.deepEqual(letto.S2A, { inizio: 20261213, fine: 20271211 });
    assert.equal(periodiValidita.aggiorna('SFM', { inizio: 20261213, fine: 20270612 }, file), false);
    assert.throws(() => periodiValidita.aggiorna('XXX', { inizio: 20261213, fine: 20270612 }, file), /chiave sconosciuta/);
  } finally {
    fs.rmSync(cartella, { recursive: true, force: true });
  }
});
