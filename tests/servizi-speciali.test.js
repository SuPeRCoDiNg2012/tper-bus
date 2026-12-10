'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Servizi = require('../servizi-speciali');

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
