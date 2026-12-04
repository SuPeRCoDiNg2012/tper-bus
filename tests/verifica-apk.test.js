'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const API = require('../scripts/verifica-apk.js');

test('apk: copia assente o incompleta non blocca un checkout pulito', () => {
  assert.equal(API.confronta({ orari: { aggiornato: '2026-12-04' } }, null).stato, 'assente');
  assert.equal(API.confronta({ orari: { aggiornato: '2026-12-04' } }, { orari: null }).stato, 'incompleta');
});

test('apk: stessa versione e stessa data sono allineate', () => {
  const esito = API.confronta(
    { orari: { aggiornato: '2026-12-04' }, versione: 'abc' },
    { orari: { aggiornato: '2026-12-04' }, versione: 'abc' }
  );
  assert.equal(esito.stato, 'ok');
});

test('apk: versione o data diverse dicono che l’APK è vecchio', () => {
  const versione = API.confronta(
    { orari: { aggiornato: '2026-12-04' }, versione: 'abc' },
    { orari: { aggiornato: '2026-12-04' }, versione: 'vecchia' }
  );
  assert.equal(versione.stato, 'vecchia');
  assert.match(versione.motivo, /versione/);

  const data = API.confronta(
    { orari: { aggiornato: '2026-12-04' }, versione: null },
    { orari: { aggiornato: '2026-12-01' }, versione: null }
  );
  assert.equal(data.stato, 'vecchia');
  assert.match(data.motivo, /2026-12-01/);
});
