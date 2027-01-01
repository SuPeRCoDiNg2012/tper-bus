'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const API = require('../scripts/genera-versione.js');

function dataset(extra) {
  const fermate = { aggiornato: '2026-12-04', fermate: [{ id: 'A' }, { id: 'B' }] };
  const linee = { linee: { A: ['20'], B: ['21'] } };
  const orari = {
    aggiornato: '2026-12-04',
    gtfs: '20261229',
    fermate: ['A', 'B'],
    linee: [['20', 1]],
    servizi: [[127, 20260614, 20261212]],
    corse: [[0, 0, 0, 0, 1, 60]]
  };
  const tracciati = { aggiornato: '2026-12-04', forme: ['abc'], posizioni: [[]], corse: [0] };
  const buffer = {
    'fermate.json': Buffer.from(JSON.stringify(fermate)),
    'linee-per-fermata.json': Buffer.from(JSON.stringify(linee)),
    'orari.json': Buffer.from(JSON.stringify(orari)),
    'orari.json.gz': Buffer.from('gz-orari'),
    'tracciati.json': Buffer.from(JSON.stringify(tracciati)),
    'tracciati.json.gz': Buffer.from('gz-tracciati'),
    'linee-colori.json': Buffer.from(JSON.stringify({ linee: {} })),
    'treni-corse.json': Buffer.from(JSON.stringify({ corse: {} })),
    'treni-rt.json': Buffer.from(JSON.stringify({ fermate: {} }))
  };
  return Object.assign(buffer, extra || {});
}

test('manifesto: la versione dipende dal contenuto, non dall’ora', () => {
  const primo = API.costruisci(dataset());
  const secondo = API.costruisci(dataset());
  assert.equal(primo.versione, secondo.versione);
  assert.equal(primo.versione.length, 32);
  assert.equal(primo.schema, API.SCHEMA);
  assert.equal(primo.data, '2026-12-04');
  assert.equal(primo.gtfs, '20261229');
  assert.equal(primo.file['fermate.json'].byte, dataset()['fermate.json'].length);
  assert.match(primo.file['orari.json'].sha256, /^[0-9a-f]{64}$/);
});

test('manifesto: un byte diverso cambia la versione', () => {
  const primo = API.costruisci(dataset());
  const modificato = dataset();
  modificato['orari.json'] = Buffer.from(JSON.stringify({ aggiornato: '2026-12-04', corse: [] }));
  const secondo = API.costruisci(modificato);
  assert.notEqual(primo.versione, secondo.versione);
});

test('manifesto: i conteggi sono quelli che l’app può verificare', () => {
  const conteggi = API.costruisci(dataset()).conteggi;
  assert.deepEqual(conteggi, {
    fermate: 2,
    fermateConLinee: 2,
    linee: 1,
    corse: 1,
    servizi: 1,
    forme: 1
  });
});

test('manifesto: zone 30 e traffico hanno conteggi e sezioni proprie', () => {
  const buffer = dataset({
    'zone-30.json': Buffer.from(JSON.stringify({ aggiornato: '2026-12-31', zone: [{ tipo: 'T' }, { tipo: 'ZVL' }] })),
    'traffico.json': Buffer.from(JSON.stringify({ aggiornato: '2026-11-30', sensori: [{ id: 1 }, { id: 2 }, { id: 3 }] }))
  });
  const manifesto = API.costruisci(buffer);
  assert.equal(manifesto.conteggi.zone30, 2);
  assert.equal(manifesto.conteggi.sensoriTraffico, 3);
  assert.match(manifesto.zone30.versione, /^[0-9a-f]{16}$/);
  assert.equal(manifesto.zone30.aggiornato, '2026-12-31');
  assert.match(manifesto.traffico.versione, /^[0-9a-f]{16}$/);
  assert.equal(manifesto.traffico.conteggi, 3);
  // I contratti leggeri non entrano nella versione del dataset core.
  assert.equal(manifesto.versione, API.costruisci(dataset()).versione);
});

test('manifesto: la versione GTFS è quella di orari.json, null se assente', () => {
  const conVersione = dataset();
  assert.equal(API.costruisci(conVersione).gtfs, '20261229');
  const senzaVersione = dataset();
  const orari = JSON.parse(String(senzaVersione['orari.json']));
  delete orari.gtfs;
  senzaVersione['orari.json'] = Buffer.from(JSON.stringify(orari));
  assert.equal(API.costruisci(senzaVersione).gtfs, null);
});

test('manifesto: senza fermate o orari non viene inventato nulla', () => {
  assert.throws(() => API.costruisci({ 'fermate.json': Buffer.from('{}') }), /orari\.json/);
  assert.throws(() => API.costruisci({ 'orari.json': Buffer.from('{}') }), /fermate\.json/);
  assert.throws(() => API.costruisci({ 'fermate.json': Buffer.from('x'), 'orari.json': Buffer.from('{}') }), /JSON/);
});

test('manifesto: scrivi legge la cartella e produce versione.json', () => {
  const cartella = fs.mkdtempSync(path.join(os.tmpdir(), 'versione-'));
  try {
    const buffer = dataset();
    Object.keys(buffer).forEach((nome) => fs.writeFileSync(path.join(cartella, nome), buffer[nome]));
    const manifesto = API.scrivi(cartella);
    const letto = JSON.parse(fs.readFileSync(path.join(cartella, 'versione.json'), 'utf8'));
    assert.equal(letto.versione, manifesto.versione);
    assert.equal(letto.data, '2026-12-04');
    assert.equal(letto.gtfs, '20261229');
  } finally {
    fs.rmSync(cartella, { recursive: true, force: true });
  }
});
