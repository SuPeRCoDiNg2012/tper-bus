'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Mappa = require('../mappa-cache');

test('i tasselli attorno a casa coprono i tre zoom senza doppioni', () => {
  const tasselli = Mappa.tasselliAttorno(44.4949, 11.3426, 2);
  assert.ok(tasselli.length > 60);
  assert.equal(new Set(tasselli.map((t) => t.join('/'))).size, tasselli.length);
  assert.deepEqual([...new Set(tasselli.map((t) => t[0]))], [12, 13, 14]);
});

test('coordinate non valide non producono tasselli', () => {
  assert.deepEqual(Mappa.tasselliAttorno('x', 11.34, 2), []);
  assert.deepEqual(Mappa.tasselliAttorno(44.49, null, 2), []);
  assert.deepEqual(Mappa.tasselliAttorno(91, 11.34, 2), []);
});

test('il corridoio unisce i tasselli di più punti senza duplicarli', () => {
  const punti = [
    { lat: 44.4949, lon: 11.3426 },
    { lat: 44.5058, lon: 11.3426 },
    { lat: 44.5058, lon: 11.3426 }
  ];
  const tasselli = Mappa.tasselliPercorso(punti, 1, [14]);
  const soloCasa = Mappa.tasselliAttorno(punti[0].lat, punti[0].lon, 1, [14]);
  assert.ok(tasselli.length > soloCasa.length);
  assert.equal(new Set(tasselli.map((t) => t.join('/'))).size, tasselli.length);
  assert.deepEqual(Mappa.tasselliPercorso(null, 1), []);
});

test('il campionamento tiene il primo e l’ultimo punto del percorso', () => {
  const punti = Array.from({ length: 10 }, (_, i) => ({ lat: 44.4 + i / 100, lon: 11.3 }));
  const campione = Mappa.campionaPercorso(punti, 3);
  assert.deepEqual(campione[0], punti[0]);
  assert.deepEqual(campione[campione.length - 1], punti[9]);
  assert.equal(campione.length, 4);
  assert.deepEqual(Mappa.campionaPercorso([], 3), []);
});

test('il corridoio interpola il viaggio e tiene gli estremi', () => {
  const punti = Mappa.interpolaPercorso(
    { lat: 44.49, lon: 11.34 },
    { lat: 44.51, lon: 11.36 },
    5
  );
  assert.equal(punti.length, 5);
  assert.deepEqual(punti[0], { lat: 44.49, lon: 11.34 });
  assert.deepEqual(punti[4], { lat: 44.51, lon: 11.36 });
  assert.equal(punti[2].lat, 44.5);
  // Un capo mancante non inventa un corridoio.
  assert.deepEqual(Mappa.interpolaPercorso(null, { lat: 44.5, lon: 11.3 }, 5), []);
});

test('la cache vuota non viene scambiata per una zona salvata', () => {
  const stato = Mappa.statoCache({ file: 0, byte: 0, aggiornato: 0, adesso: 1 });
  assert.equal(stato.vuota, true);
  assert.equal(stato.vecchia, false);
  assert.equal(stato.aggiornato, null);
});

test('una cache di trenta giorni è segnalata come vecchia', () => {
  const adesso = Date.UTC(2026, 10, 30);
  const stato = Mappa.statoCache({
    file: 100,
    byte: 2048,
    aggiornato: adesso - 31 * 86400000,
    adesso: adesso
  });
  assert.equal(stato.giorni, 31);
  assert.equal(stato.vecchia, true);
  assert.equal(stato.vuota, false);
});

test('la stima del download usa solo le risposte che dichiarano la dimensione', () => {
  assert.equal(Mappa.stimaDownload({ totale: 100, salvati: 10, byteNoti: 5000, conByte: 10 }), 50000);
  assert.equal(Mappa.stimaDownload({ totale: 100, salvati: 10, byteNoti: 0, conByte: 0 }), null);
  assert.equal(Mappa.stimaDownload({ totale: 0, salvati: 0, byteNoti: 100, conByte: 1 }), null);
});

test('i byte diventano una misura leggibile', () => {
  assert.equal(Mappa.byteLeggibili(512), '512 B');
  assert.equal(Mappa.byteLeggibili(2048), '2 KB');
  assert.equal(Mappa.byteLeggibili(2097152), '2.0 MB');
});
