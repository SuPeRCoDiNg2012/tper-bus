'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Rivendite = require('../rivendite');
const Script = require('../scripts/aggiorna-rivendite');

function rivendita(extra) {
  return Object.assign({
    id: '1',
    nome: 'Tabaccheria di prova',
    indirizzo: 'Via Indipendenza 1',
    cap: '40121',
    comune: 'BOLOGNA',
    lat: 44.4949,
    lon: 11.3426,
    chiusura: 'DOM',
    mattino: '08:00 - 19:30',
    pomeriggio: '',
    sosta: true
  }, extra || {});
}

test('rivendite: normalizza i campi ODS e gli orari', () => {
  const voce = Rivendite.normalizzaRivendita({
    codice: 33132,
    ragione_sociale: "CAFFE' CENTRO 87",
    indirizzo_ubicazione: 'V.LE AMENDOLA, 330/C',
    cap_indirizzo_ubicazione: 40014,
    comune_indirizzo_ubicazione: 'CREVALCORE',
    coordinate: { lon: 11.1468, lat: 44.7198 },
    giorno_chiusura: 'DOM',
    orari_mattino: '5.00 - 13.00',
    orari_pomeriggio: '16:00 - 20.00',
    rivenditore_titoli_sosta: 1
  });
  assert.equal(voce.id, '33132');
  assert.equal(voce.nome, "CAFFE' CENTRO 87");
  assert.equal(voce.indirizzo, 'V.LE AMENDOLA, 330/C');
  assert.equal(voce.cap, '40014');
  assert.equal(voce.comune, 'CREVALCORE');
  assert.equal(voce.lat, 44.7198);
  assert.equal(voce.lon, 11.1468);
  assert.equal(voce.chiusura, 'DOM');
  assert.equal(voce.mattino, '05:00 - 13:00');
  assert.equal(voce.pomeriggio, '16:00 - 20:00');
  assert.equal(voce.sosta, true);
  assert.deepEqual(Rivendite.orariDi(voce), ['05:00 - 13:00', '16:00 - 20:00']);
  assert.equal(Rivendite.testoOrari(voce), '05:00 - 13:00 · 16:00 - 20:00');
  // Un orario malformato non diventa un orario inventato.
  assert.equal(Rivendite.orario('07:00 - 0'), '');
  assert.equal(Rivendite.orario('--:-- - 19:30'), '');
  assert.equal(Rivendite.orario(''), '');
  assert.equal(Rivendite.normalizzaRivendita({ codice: 9, coordinate: {} }), null);
  assert.equal(Rivendite.normalizzaRivendita({ coordinate: { lat: 44.5, lon: 11.3 } }), null);
});

test('rivendite: distanza e più vicine a un punto', () => {
  const punto = { lat: 44.4949, lon: 11.3426 };
  const vicina = rivendita({ id: '2', lat: 44.4952, lon: 11.3426 });
  const media = rivendita({ id: '3', lat: 44.5, lon: 11.3426 });
  const lontana = rivendita({ id: '4', lat: 44.52, lon: 11.3426 });
  const trovati = Rivendite.vicine(punto, [lontana, media, vicina]);
  assert.deepEqual(trovati.map((voce) => voce.rivendita.id), ['2', '3', '4']);
  assert.ok(trovati[0].distanza < 50, String(trovati[0].distanza));
  assert.equal(Rivendite.vicine(punto, [vicina, media, lontana], { max: 2 }).length, 2);
  assert.equal(Rivendite.vicine(punto, [lontana], { raggio: 500 }).length, 0);
  assert.equal(Rivendite.vicine([11.3426, 44.4952], [vicina])[0].rivendita.id, '2');
});

test('rivendite: unione per partenza, destinazione o fermata senza doppioni', () => {
  const partenza = { ruolo: 'partenza', lat: 44.4949, lon: 11.3426 };
  const destinazione = { ruolo: 'destinazione', lat: 44.5051, lon: 11.3426 };
  const vicina = rivendita({ id: '10', lat: 44.495, lon: 11.3426 });
  const condivisa = rivendita({ id: '11', lat: 44.500, lon: 11.3426 });
  const scelta = Rivendite.vicinePerPunti([partenza, destinazione], [vicina, condivisa], { perPunto: 2 });
  assert.deepEqual(scelta.map((voce) => voce.rivendita.id), ['10', '11']);
  const ruoloCondiviso = scelta.find((voce) => voce.rivendita.id === '11');
  assert.deepEqual(ruoloCondiviso.ruoli.slice().sort(), ['destinazione', 'partenza']);
  assert.equal(Rivendite.vicinePerPunti([], [vicina]).length, 0);
  assert.deepEqual(Rivendite.normalizza(null).rivendite, []);
  assert.equal(Rivendite.normalizza({ schema: 1, rivendite: [{ id: 'x' }, rivendita()] }).rivendite.length, 1);
});

test('rivendite: aperto o chiuso ora secondo orari e giorno di chiusura', () => {
  const base = rivendita({ chiusura: 'DOM', mattino: '08:00 - 19:30' });
  // Domenica (0): chiusa tutto il giorno.
  assert.deepEqual(Rivendite.statoOra(base, 0, 10 * 60), { stato: 'chiuso', fino: '', apre: '', oggiChiuso: true });
  // Lunedì (1) prima dell'apertura, aperta, dopo la chiusura.
  assert.deepEqual(Rivendite.statoOra(base, 1, 7 * 60), { stato: 'chiuso', fino: '', apre: '08:00', oggiChiuso: false });
  assert.deepEqual(Rivendite.statoOra(base, 1, 12 * 60), { stato: 'aperto', fino: '19:30', apre: '', oggiChiuso: false });
  assert.deepEqual(Rivendite.statoOra(base, 1, 20 * 60), { stato: 'chiuso', fino: '', apre: '', oggiChiuso: false });

  // Due fasce: chiusa nella pausa, riapre nel pomeriggio.
  const doppia = rivendita({ chiusura: '', mattino: '08:00 - 13:00', pomeriggio: '16:00 - 20:00' });
  assert.deepEqual(Rivendite.statoOra(doppia, 3, 14 * 60), { stato: 'chiuso', fino: '', apre: '16:00', oggiChiuso: false });
  assert.equal(Rivendite.statoOra(doppia, 3, 17 * 60).fino, '20:00');

  // «DOM POM» e «LUN MATT»: il pomeriggio comincia alle 13:00.
  const pomeriggio = rivendita({ chiusura: 'DOM POM', mattino: '05:30 - 19:30' });
  assert.deepEqual(Rivendite.statoOra(pomeriggio, 0, 10 * 60), { stato: 'aperto', fino: '13:00', apre: '', oggiChiuso: false });
  assert.deepEqual(Rivendite.statoOra(pomeriggio, 0, 15 * 60), { stato: 'chiuso', fino: '', apre: '', oggiChiuso: false });
  assert.deepEqual(Rivendite.statoOra(pomeriggio, 1, 15 * 60), { stato: 'aperto', fino: '19:30', apre: '', oggiChiuso: false });
  const mattina = rivendita({ chiusura: 'LUN MATT', mattino: '10:00 - 19:30' });
  assert.deepEqual(Rivendite.statoOra(mattina, 1, 9 * 60), { stato: 'chiuso', fino: '', apre: '13:00', oggiChiuso: false });
  assert.equal(Rivendite.statoOra(mattina, 1, 14 * 60).stato, 'aperto');

  // Senza orari, o con ore impossibili, lo stato non si inventa.
  assert.equal(Rivendite.statoOra(rivendita({ mattino: '', pomeriggio: '', chiusura: '' }), 1, 600).stato, 'sconosciuto');
  assert.equal(Rivendite.statoOra(rivendita({ mattino: '70:00 - 20:00', pomeriggio: '' }), 1, 600).stato, 'sconosciuto');
  assert.equal(Rivendite.orario('70:00 - 20:00'), '');
  assert.equal(Rivendite.orario('06:00 - 24:00'), '06:00 - 24:00');
  assert.equal(Rivendite.orario('06:00 - 24:30'), '');

  // Orari oltre la mezzanotte e giorno tutto aperto.
  assert.deepEqual(Rivendite.statoOra(rivendita({ chiusura: '', mattino: '06:00 - 02:00', pomeriggio: '' }), 2, 23 * 60), { stato: 'aperto', fino: '02:00', apre: '', oggiChiuso: false });
  assert.equal(Rivendite.statoOra(rivendita({ chiusura: '', mattino: '00:00 - 24:00', pomeriggio: '' }), 6, 3 * 60).fino, '24:00');
  assert.equal(Rivendite.statoOra(null, 1, 600).stato, 'sconosciuto');
});

test('rivendite: lo script ordina, deduplica e converte gli orari', () => {
  const dati = Script.costruisci([
    { codice: 20, ragione_sociale: 'B', coordinate: { lat: 44.5, lon: 11.35 }, orari_mattino: '8.00 - 12.30', orari_pomeriggio: '15.00 - 19.00' },
    { codice: '10', ragione_sociale: 'A', coordinate: { lat: 44.51, lon: 11.36 } },
    { codice: '10', ragione_sociale: 'duplicato', coordinate: { lat: 44.51, lon: 11.36 } },
    { codice: 30, coordinate: {} }
  ], { oggi: '2026-12-21' });
  assert.equal(dati.schema, Rivendite.SCHEMA);
  assert.equal(dati.fonteUrl, Rivendite.FONTE_URL);
  assert.equal(dati.licenza, 'CC BY 4.0');
  assert.equal(dati.aggiornato, '2026-12-21');
  assert.deepEqual(dati.rivendite.map((voce) => voce.id), ['10', '20']);
  assert.equal(dati.rivendite[1].mattino, '08:00 - 12:30');
  assert.equal(dati.rivendite[1].pomeriggio, '15:00 - 19:00');
  assert.equal(Rivendite.normalizza(dati).rivendite.length, 2);
});
