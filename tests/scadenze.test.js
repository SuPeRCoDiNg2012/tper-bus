'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const API = require('../scripts/scadenze.js');
const { valutaScadenza, numeroDaData, isoDaNumero } = require('../scripts/freschezza.js');

test('scadenze: il PDF S2A dichiara il periodo per esteso', () => {
  const testo = 'Linea Bologna-Vignola\n\nOrario valido dal 14 Dicembre 2025 al 12 Dicembre 2026\n';
  assert.deepEqual(API.estraiValiditaPdf(testo), { inizio: 20251214, fine: 20261212 });
});

test('scadenze: il PDF S1 dichiara l\'intervallo con l\'anno nel titolo', () => {
  const testo = [
    'IN TRENO ORARIO REGIONALE DIGITALE',
    '2026',
    'Aggiornato e valido dal 14/11/2026',
    '14 giugno-12 dicembre I 14th June -12th December'
  ].join('\n');
  assert.deepEqual(API.estraiValiditaPdf(testo), { inizio: 20260614, fine: 20261212 });
});

test('scadenze: un PDF senza periodo riconoscibile non inventa date', () => {
  assert.equal(API.estraiValiditaPdf(''), null);
  assert.equal(API.estraiValiditaPdf('Legge 12 giugno 1990 n. 146'), null);
  assert.equal(API.estraiValiditaPdf('Orario valido dal 31 febbraio 2026 al 32 marzo 2026'), null);
});

test('scadenze: le date ISO e YYYYMMDD si convertono e si validano', () => {
  assert.equal(numeroDaData('2026-12-12'), 20261212);
  assert.equal(numeroDaData(20261212), 20261212);
  assert.equal(numeroDaData('2026-02-30'), null);
  assert.equal(numeroDaData('non-data'), null);
  assert.equal(isoDaNumero(20261212), '2026-12-12');
  assert.equal(isoDaNumero(20261312), null);
});

test('scadenze: avviso entro 14 giorni, errore quando la data è passata', () => {
  assert.equal(valutaScadenza(20270605, '2026-12-03', 14).livello, 'ok');
  assert.equal(valutaScadenza(20261212, '2026-12-03', 14).livello, 'avviso');
  assert.equal(valutaScadenza(20261212, '2026-12-03', 14).giorni, 9);
  assert.equal(valutaScadenza(20261212, '2026-12-12', 14).livello, 'avviso');
  assert.equal(valutaScadenza(20261212, '2026-12-13', 14).livello, 'errore');
  assert.equal(valutaScadenza(null, '2026-12-03', 14).livello, 'nessuno');
});

test('scadenze: fine del servizio dai file GTFS, con valori tra virgolette', () => {
  const fine = API.fineDaTesti({
    calendar: 'service_id,end_date\nW,"20270605"\nF,20261231\n',
    calendarDates: 'service_id,date,exception_type\nF,20261208,1\nF,20261225,1\nX,20260101,2\n',
    feedInfo: 'feed_publisher_name,feed_end_date\nTrenitalia,20271211\n'
  });
  assert.equal(fine, 20271211);
});

test('scadenze: calendar_dates conta solo le date aggiunte', () => {
  const fine = API.fineDaTesti({
    calendarDates: 'service_id,date,exception_type\nMEX,20261231,1\nMEX,20270101,2\n'
  });
  assert.equal(fine, 20261231);
  assert.equal(API.fineDaTesti({}), null);
});

test('scadenze: una data speciale oltre il calendario non nasconde la scadenza', () => {
  const fine = API.fineDaTesti({
    calendar: 'service_id,end_date\nW,20261212\n',
    calendarDates: 'service_id,date,exception_type\nW,20270101,1\n'
  });
  assert.equal(fine, 20261212);
});

test('scadenze: fine massima dei servizi del dataset', () => {
  assert.equal(API.fineOrari({ servizi: [[127, 20260614, 20261212], [63, 20261123, 20270605]] }), 20270605);
  assert.equal(API.fineOrari({ servizi: [] }), null);
  assert.equal(API.fineOrari(null), null);
});

test('scadenze: il riepilogo riporta giorni ed esito', () => {
  const md = API.riepilogo({
    oggi: '2026-12-03',
    esiti: [
      { fonte: 'PDF S2A', fine: '2026-12-12', giorni: 9, livello: 'avviso' },
      { fonte: 'GTFS TPER', fine: '2027-06-05', giorni: 184, livello: 'ok' }
    ],
    controlli: []
  });
  assert.match(md, /\| PDF S2A \| 2026-12-12 \| — \| \+9 \| avviso \|/);
  assert.match(md, /\| GTFS TPER \| 2027-06-05 \| — \| \+184 \| ok \|/);
});

test('scadenze: un download fermo oltre soglia è un problema a parte', () => {
  const risultato = {
    oggi: '2026-12-03',
    esiti: [],
    controlli: [],
    freschezza: [
      { nome: 'gtfs-tper', ultimoSuccesso: '2026-11-26', giorni: 7, livello: 'errore' },
      { nome: 'pdf-s1', ultimoSuccesso: '2026-12-02', giorni: 1, livello: 'ok' }
    ]
  };
  const problemi = API.problemiFreschezzaDi(risultato);
  assert.equal(problemi.length, 1);
  assert.match(problemi[0].messaggio, /7 giorni fa/);
  assert.match(API.riepilogo(risultato), /Download delle fonti/);
});

test('scadenze: il promemoria considera problema anche il solo avviso', () => {
  const risultato = {
    oggi: '2026-12-03',
    esiti: [
      { fonte: 'PDF S2A', fine: '2026-12-12', giorni: 9, livello: 'avviso' },
      { fonte: 'GTFS TPER', fine: '2027-06-05', giorni: 184, livello: 'ok' }
    ],
    controlli: []
  };
  const problemi = API.problemiPromemoria(risultato);
  assert.equal(problemi.length, 1);
  assert.match(problemi[0].messaggio, /9 giorni/);
  assert.equal(API.problemiDi(risultato).length, 0, 'la pipeline resta verde finché non è scaduto');
});

test('scadenze: un PDF incoerente con periodi-validita.json è un problema', () => {
  const risultato = {
    oggi: '2026-12-03',
    esiti: [],
    controlli: [{
      fonte: 'PDF S2A',
      livello: 'errore',
      messaggio: 'il PDF dichiara 2026-12-13 – 2027-06-12, ma scripts/periodi-validita.json dice 2025-12-14 – 2026-12-12'
    }]
  };
  assert.equal(API.problemiDi(risultato).length, 1);
  assert.match(API.riepilogo(risultato), /Da aggiornare/);
});

test('scadenze: un PDF della stagione precedente è un avviso per S1 e un errore per S2A', () => {
  const estate = { inizio: 20260614, fine: 20261212 };
  const inverno = { inizio: 20261213, fine: 20270612 };
  const precedente = API.esitoValiditaPdf(estate, inverno, true);
  assert.equal(precedente.livello, 'avviso');
  assert.equal(precedente.promemoria, true);
  assert.match(precedente.messaggio, /edizione precedente/);
  const risultato = {
    oggi: '2026-12-16',
    esiti: [],
    controlli: [{ fonte: 'PDF S1', ...precedente }]
  };
  assert.equal(API.problemiDi(risultato).length, 0, 'non blocca la pipeline');
  assert.equal(API.problemiPromemoria(risultato).length, 1, 'resta nel promemoria mensile');

  assert.equal(API.esitoValiditaPdf(estate, inverno, false).livello, 'errore');
  assert.equal(API.esitoValiditaPdf(inverno, inverno, true), null);
  const nuovo = API.esitoValiditaPdf({ inizio: 20261213, fine: 20271211 }, inverno, true);
  assert.equal(nuovo.livello, 'errore', 'un PDF più recente del JSON va segnalato');
  assert.equal(API.esitoValiditaPdf(null, inverno, true).livello, 'avviso');
});
