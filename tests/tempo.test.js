'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Tempo = require('../tempo.js');

test('il fuso Europe/Rome vale anche se il telefono è su un altro fuso', () => {
  Tempo.dimentica();
  const inverno = Date.UTC(2026, 11, 19, 11, 0, 0);
  assert.equal(Tempo.iso(inverno), '2026-12-19');
  assert.equal(Tempo.roma(inverno).oraHHMM, '12:00');
  assert.equal(Tempo.secondiGiorno(inverno), 12 * 3600);
  // 23:30 UTC è già il giorno dopo a Roma.
  const notte = Date.UTC(2026, 11, 19, 23, 30, 0);
  assert.equal(Tempo.iso(notte), '2026-12-20');
  assert.equal(Tempo.roma(notte).oraHHMM, '00:30');
});

test('ora legale: marzo e ottobre spostano l’ora di Roma', () => {
  Tempo.dimentica();
  const estate = Tempo.istanteDaGiornoOra('2026-07-15', '09:00');
  const inverno = Tempo.istanteDaGiornoOra('2026-12-19', '09:00');
  assert.equal(Tempo.roma(estate).oraHHMM, '09:00');
  assert.equal(Tempo.roma(inverno).oraHHMM, '09:00');
  assert.equal(new Date(estate).getUTCHours(), 7);
  assert.equal(new Date(inverno).getUTCHours(), 8);
  // Ultima domenica di marzo: prima e dopo il cambio.
  const prima = Tempo.istanteDaGiornoOra('2026-03-29', '01:30');
  const dopo = Tempo.istanteDaGiornoOra('2026-03-29', '03:30');
  assert.equal(Tempo.roma(prima).oraHHMM, '01:30');
  assert.equal(Tempo.roma(dopo).oraHHMM, '03:30');
  assert.equal(new Date(dopo).getTime() - new Date(prima).getTime(), 3600000);
});

test('mezzanotte e corse dopo le 24:00 usano il giorno di servizio', () => {
  Tempo.dimentica();
  const dopoMezzanotte = Date.UTC(2026, 11, 19, 23, 30, 0); // 00:30 del 20 a Roma
  assert.equal(Tempo.iso(dopoMezzanotte), '2026-12-20');
  assert.equal(Tempo.giornoServizio(dopoMezzanotte), '2026-12-19');
  assert.equal(Tempo.secondiServizio(dopoMezzanotte), 24 * 3600 + 1800);
  assert.equal(Tempo.secondiGiorno(dopoMezzanotte), 1800);
  const pomeriggio = Date.UTC(2026, 11, 19, 13, 0, 0); // 14:00 a Roma
  assert.equal(Tempo.giornoServizio(pomeriggio), '2026-12-19');
  assert.equal(Tempo.secondiServizio(pomeriggio), 14 * 3600);
  assert.equal(Tempo.giornoServizio(Date.UTC(2026, 11, 19, 0, 30, 0)), '2026-12-18');
});

test('minutiVerso è circolare sulla mezzanotte', () => {
  Tempo.dimentica();
  const adesso = Date.UTC(2026, 11, 19, 23, 10, 0); // 00:10 a Roma
  assert.equal(Tempo.minutiVerso('00:30', adesso), 20);
  assert.equal(Tempo.minutiVerso('23:58', adesso), -12);
  assert.equal(Tempo.minutiVerso('00:10', adesso), 0);
});

test('l’orologio di riferimento usa l’intestazione HTTP e segnala lo sfasamento', () => {
  Tempo.dimentica();
  assert.equal(Tempo.orologioSfasato(), false);
  assert.equal(Tempo.descriviSfasamento(), '');
  const avanti = Date.now() + 10 * 60000;
  Tempo.aggiornaDaServer(avanti, 'http');
  assert.ok(Tempo.adesso() > Date.now() + 9 * 60000);
  assert.equal(Tempo.orologioSfasato(), true);
  assert.match(Tempo.descriviSfasamento(), /avanti di 10 minuti/);
  Tempo.aggiornaDaServer(Date.now() - 5 * 60000, 'http');
  assert.ok(Tempo.scartoDispositivoMs() < -4 * 60000);
  assert.match(Tempo.descriviSfasamento(), /indietro/);
  // Un feed non sovrascrive un riferimento HTTP recente.
  const prima = Tempo.adesso();
  Tempo.aggiornaDaFeed(Date.UTC(2020, 0, 1, 0, 0, 0), 'feed');
  assert.ok(Math.abs(Tempo.adesso() - prima) < 1000);
  Tempo.dimentica();
});

test('un feed non riavvolge un orologio HTTP anche dopo due minuti', () => {
  Tempo.dimentica();
  const originale = Date.now;
  const base = originale();
  Tempo.aggiornaDaServer(base + 10 * 60000, 'http');
  const atteso = Tempo.adesso();
  Date.now = () => base + 5 * 60000;
  try {
    Tempo.aggiornaDaFeed(Date.UTC(2020, 0, 1, 0, 0, 0), 'feed');
    assert.ok(Math.abs(Tempo.adesso() - atteso) < 2000);
  } finally {
    Date.now = originale;
    Tempo.dimentica();
  }
});

test('aggiornaDaRisposta legge l’intestazione Date', () => {
  Tempo.dimentica();
  const data = new Date(Date.now() + 3 * 60000).toUTCString();
  Tempo.aggiornaDaRisposta({ headers: { get: (nome) => (nome.toLowerCase() === 'date' ? data : null) } });
  assert.ok(Tempo.adesso() > Date.now() + 2 * 60000);
  assert.equal(Tempo.orologioSfasato(), true);
  Tempo.dimentica();
});

test('una risposta HTTP vecchia non riavvolge l’orologio già sincronizzato', () => {
  Tempo.dimentica();
  const avanti = Date.now() + 10 * 60000;
  Tempo.aggiornaDaServer(avanti, 'http');
  const prima = Tempo.adesso();
  const vecchia = new Date(Date.now()).toUTCString();
  Tempo.aggiornaDaRisposta({ headers: { get: (nome) => (nome.toLowerCase() === 'date' ? vecchia : null) } });
  assert.ok(Math.abs(Tempo.adesso() - prima) < 2000);
  const nuova = new Date(avanti + 30000).toUTCString();
  Tempo.aggiornaDaRisposta({ headers: { get: (nome) => (nome.toLowerCase() === 'date' ? nuova : null) } });
  assert.ok(Tempo.adesso() > avanti + 20000);
  Tempo.dimentica();
});
