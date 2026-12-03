'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const API = require('../scripts/stato-fonti.js');

test('stato fonti: registra l\'ultimo download riuscito', () => {
  const stato = API.registraDownload({}, 'gtfs-tper', '2026-12-03', 'versione 20261123');
  assert.deepEqual(stato['gtfs-tper'], {
    ultimoSuccesso: '2026-12-03',
    dettaglio: 'versione 20261123'
  });

  const dopo = API.registraDownload(stato, 'gtfs-tper', '2026-12-04', 'versione 20261124');
  assert.equal(dopo['gtfs-tper'].ultimoSuccesso, '2026-12-04');
  assert.equal(stato['gtfs-tper'].ultimoSuccesso, '2026-12-03', 'non modifica lo stato precedente');
});

test('stato fonti: avviso dopo 2 giorni, errore oltre 5, nessuno se mai vista', () => {
  const stato = {
    'gtfs-tper': { ultimoSuccesso: '2026-12-01' },
    'pdf-s1': { ultimoSuccesso: '2026-11-26' }
  };
  const esiti = API.valutaTutte(
    stato, '2026-12-03', ['gtfs-tper', 'pdf-s1', 'gtfs-mex'], 2, 5
  );
  assert.equal(esiti[0].livello, 'avviso');
  assert.equal(esiti[0].giorni, 2);
  assert.equal(esiti[1].livello, 'errore');
  assert.equal(esiti[1].giorni, 7);
  assert.equal(esiti[2].livello, 'nessuno');
  assert.equal(esiti[2].ultimoSuccesso, null);
});

test('stato fonti: uno stato assente non fa fallire il primo giro', () => {
  assert.deepEqual(API.leggi('percorso-che-non-esiste.json'), {});
  const esiti = API.valutaTutte({}, '2026-12-03');
  assert.equal(esiti.length, API.CHIAVI.length);
  assert.ok(esiti.every((esito) => esito.livello === 'nessuno'));
});
