'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Servizi = require('../servizi-speciali');
const dati = require('../data/servizi-speciali.json');

function servizio(extra) {
  return Object.assign({
    id: 'prova',
    enabled: true,
    name: 'PROVA EXPRESS',
    badge: 'P',
    window: { from: '12-01', to: '12-31' },
    stops: 'all',
    runs: [{ departure: '12-25T00:00', note: 'mezzanotte' }]
  }, extra);
}

test('la finestra MM-DD decide il periodo, anche a cavallo dell’anno', () => {
  assert.equal(Servizi.dentroFinestra({ from: '12-01', to: '12-31' }, new Date(2026, 11, 1)), true);
  assert.equal(Servizi.dentroFinestra({ from: '12-01', to: '12-31' }, new Date(2026, 11, 31)), true);
  assert.equal(Servizi.dentroFinestra({ from: '12-01', to: '12-31' }, new Date(2026, 6, 15)), false);
  // Capodanno: 31 dicembre → 1 gennaio.
  assert.equal(Servizi.dentroFinestra({ from: '12-31', to: '01-01' }, new Date(2026, 11, 31)), true);
  assert.equal(Servizi.dentroFinestra({ from: '12-31', to: '01-01' }, new Date(2027, 0, 1)), true);
  assert.equal(Servizi.dentroFinestra({ from: '12-31', to: '01-01' }, new Date(2027, 0, 2)), false);
  // Una finestra rotta non mostra mai nulla.
  assert.equal(Servizi.dentroFinestra({ from: 'x', to: '12-31' }, new Date(2026, 11, 2)), false);
  assert.equal(Servizi.dentroFinestra(null, new Date()), false);
});

test('attivi scarta i servizi spenti e quelli fuori finestra', () => {
  const elenco = [
    servizio({ id: 'uno' }),
    servizio({ id: 'due', enabled: false }),
    servizio({ id: 'tre', window: { from: '10-01', to: '10-31' } })
  ];
  const attivi = Servizi.attivi(elenco, new Date(2026, 11, 9));
  assert.deepEqual(attivi.map((voce) => voce.id), ['uno']);
  assert.deepEqual(Servizi.attivi(null, new Date()), []);
});

test('la corsa simbolica si legge nelle date e negli orari giusti', () => {
  const voce = servizio({
    runs: [
      { departure: '12-24T23:00', note: 'vigilia' },
      { departure: '12-25T00:00', note: 'mezzanotte' }
    ]
  });
  const corse = Servizi.corseDelGiorno(voce, new Date(2026, 11, 25));
  assert.equal(corse.length, 1);
  assert.equal(corse[0].note, 'mezzanotte');
  assert.equal(Servizi.orario(corse[0]), '00:00');
  assert.equal(Servizi.secondi(corse[0]), 0);
  assert.equal(Servizi.dataBreve(corse[0]), '25 dicembre');
  assert.equal(Servizi.corsaPrincipale(voce).departure, '12-24T23:00');
});

test('stops «all» vale ovunque, un array solo nelle fermate elencate', () => {
  assert.equal(Servizi.perFermata(servizio(), 'qualsiasi'), true);
  const mirato = servizio({ stops: ['100', 'SANTA-POLO'] });
  assert.equal(Servizi.perFermata(mirato, '100'), true);
  assert.equal(Servizi.perFermata(mirato, '2'), false);
  assert.equal(Servizi.perFermata(null, '100'), false);
});

test('badge e parole di ricerca hanno sempre un valore', () => {
  assert.equal(Servizi.badge(servizio()), 'P');
  assert.equal(Servizi.badge(servizio({ badge: '' })), 'P');
  assert.equal(Servizi.badge(null), '?');
  const chiavi = Servizi.chiaviRicerca(servizio({ note: 'Nota', keywords: ['natale', 'babbo'] }));
  assert.match(chiavi, /PROVA EXPRESS/);
  assert.match(chiavi, /natale/);
});

test('il file dei servizi è coerente: id e badge unici, corse dentro la finestra', () => {
  assert.ok(Array.isArray(dati.servizi) && dati.servizi.length >= 20);
  const id = new Set();
  const badge = new Set();
  let attivi = 0;
  let spenti = 0;
  dati.servizi.forEach((voce) => {
    assert.ok(voce.id && !id.has(voce.id), 'id doppio: ' + voce.id);
    id.add(voce.id);
    assert.equal(typeof voce.enabled, 'boolean');
    if (voce.enabled) attivi += 1; else spenti += 1;
    assert.match(voce.name, / EXPRESS$/);
    assert.match(voce.color, /^#[0-9A-Fa-f]{6}$/);
    assert.equal(typeof voce.badge, 'string');
    assert.equal(voce.badge.length, 1);
    assert.ok(!badge.has(voce.badge), 'badge doppio: ' + voce.badge);
    badge.add(voce.badge);
    assert.ok(Servizi.numeroData(voce.window.from) != null);
    assert.ok(Servizi.numeroData(voce.window.to) != null);
    assert.ok(voce.stops === 'all' || Array.isArray(voce.stops));
    assert.ok(Array.isArray(voce.runs) && voce.runs.length > 0);
    voce.runs.forEach((corsa) => {
      const parti = /^(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(corsa.departure);
      assert.ok(parti, 'corsa senza data: ' + corsa.departure);
      const giorno = new Date(2026, Number(parti[1]) - 1, Number(parti[2]));
      assert.equal(Servizi.dentroFinestra(voce.window, giorno), true, voce.id + ' corre fuori finestra');
      assert.ok(Servizi.chiaviRicerca(voce).length > 0);
    });
  });
  assert.ok(attivi >= 12, 'servizi attivi: ' + attivi);
  assert.ok(spenti >= 3, 'servizi spenti: ' + spenti);
});

test('i servizi stagionali compaiono solo nel loro giorno', () => {
  const attivi = (data) => Servizi.attivi(dati.servizi, data).map((voce) => voce.id);
  assert.ok(attivi(new Date(2026, 7, 10)).includes('stelle'));
  assert.ok(!attivi(new Date(2026, 7, 11)).includes('stelle'));
  assert.ok(attivi(new Date(2026, 2, 20)).includes('primavera'));
  assert.ok(!attivi(new Date(2026, 2, 21)).includes('primavera'));
  assert.ok(attivi(new Date(2026, 1, 14)).includes('san-valentino'));
  assert.ok(attivi(new Date(2026, 10, 11)).includes('san-martino'));
  assert.ok(!attivi(new Date(2026, 10, 11)).includes('immacolata'));
});
