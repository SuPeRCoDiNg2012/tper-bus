'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Traffico = require('../traffico');
const Script = require('../scripts/aggiorna-traffico');

function flusso(extra) {
  const base = {
    data: '2026-03-04',
    codice_spira: '1.1 1.2 4 1',
    id_uni: '10',
    nome_via: 'VIA TEST',
    direzione: 'N',
    longitudine: '11.3426',
    latitudine: '44.4949'
  };
  for (let ora = 0; ora < 24; ora += 1) base[Script.nomeCampoOraFlusso(ora)] = '';
  return Object.assign(base, extra || {});
}

function accuratezza(extra) {
  const base = { data_2: '2026-03-04', codice_spira_2: '1.1 1.2 4 1' };
  for (let ora = 0; ora < 24; ora += 1) base[Script.nomeCampoOraAccuratezza(ora)] = '100%';
  return Object.assign(base, extra || {});
}

function valoriFlusso(ore) {
  const oggetto = {};
  Object.keys(ore).forEach((ora) => {
    oggetto[Script.nomeCampoOraFlusso(Number(ora))] = String(ore[ora]);
  });
  return oggetto;
}

function valoriAccuratezza(ore) {
  const oggetto = {};
  Object.keys(ore).forEach((ora) => {
    oggetto[Script.nomeCampoOraAccuratezza(Number(ora))] = ore[ora];
  });
  return oggetto;
}

test('traffico: profili giorno Feriale, Sabato, Festivo e pasqua', () => {
  assert.deepEqual(Traffico.pasqua(2026), [4, 5]);
  assert.deepEqual(Traffico.pasqua(2027), [3, 28]);
  assert.equal(Traffico.profiloGiorno(new Date(2026, 2, 4, 8)), 'feriale');
  assert.equal(Traffico.profiloGiorno(new Date(2026, 2, 7, 8)), 'sabato');
  assert.equal(Traffico.profiloGiorno(new Date(2026, 2, 8, 8)), 'festivo');
  assert.equal(Traffico.profiloGiorno(new Date(2026, 0, 1, 8)), 'festivo');
  assert.equal(Traffico.profiloGiorno(new Date(2026, 3, 6, 8)), 'festivo'); // lunedì di Pasqua
  assert.equal(Traffico.profiloGiorno(new Date(2026, 7, 15, 8)), 'festivo');
  assert.equal(Traffico.festivo(new Date(2026, 3, 5, 12)), true);
  assert.equal(Traffico.festivo(new Date(2026, 3, 4, 12)), false);
});

test('traffico: livello e normalizzazione di un indice 0-100', () => {
  assert.equal(Traffico.livello(10).chiave, 'scorrevole');
  assert.equal(Traffico.livello(45).chiave, 'sostenuto');
  assert.equal(Traffico.livello(69).chiave, 'sostenuto');
  assert.equal(Traffico.livello(70).chiave, 'intenso');
  assert.equal(Traffico.livello(70).etichetta, 'Traffico intenso');
  assert.equal(Traffico.normalizza({ sensori: [{ id: 1, lat: 44.5, lon: 11.3, profili: {
    feriale: new Array(24).fill(50)
  } }] }).sensori[0].profili.feriale[8], 50);
  assert.equal(Traffico.normalizza({ sensori: [{ id: 1, lat: 44.5, lon: 11.3, profili: {
    feriale: new Array(24).fill(999)
  } }] }).sensori[0].profili.feriale[8], 100);
});

test('aggiorna-traffico: CSV, percentuale e URL mensile', () => {
  const { intestazione, righe } = Script.parseCsv('data;codice;nome\r\n2026-01-01;1.2;"Via; Test"\r\n');
  assert.deepEqual(intestazione, ['data', 'codice', 'nome']);
  assert.equal(righe.length, 1);
  assert.equal(righe[0][2], 'Via; Test');
  assert.equal(Script.percentuale('80%'), 80);
  assert.equal(Script.percentuale(' 79 % '), 79);
  assert.equal(Script.percentuale(''), null);
  const url = Script.urlMese(2026, 2, 'flusso');
  assert.match(url, /rilevazione-flusso-veicoli-tramite-spire-anno-2026\/exports\/csv/);
  assert.match(url, /2026-02-01/);
  assert.match(url, /2026-03-01/);
  assert.match(url, /id_uni/);
  const urlAcc = Script.urlMese(2026, 12, 'accuratezza');
  assert.match(urlAcc, /accuratezza-spire-anno-2026/);
  assert.match(urlAcc, /2027-01-01/);
});

test('aggiorna-traffico: filtro accuratezza >= 80%, id_uni e profilo giorno', () => {
  const flussi = [
    flusso({
      ...valoriFlusso({ 8: 100, 9: 50, 10: 200 }),
      ...valoriAccuratezza({ 8: '80%', 9: '79%', 10: '100%' })
    }),
    flusso({
      data: '2026-03-07', // sabato
      ...valoriFlusso({ 8: 80 }),
      ...valoriAccuratezza({ 8: '100%' })
    }),
    flusso({
      data: '2026-03-08', // domenica
      ...valoriFlusso({ 8: 40 }),
      ...valoriAccuratezza({ 8: '100%' })
    }),
    flusso({
      data: '2026-01-01', // giovedì festivo
      ...valoriFlusso({ 8: 30 }),
      ...valoriAccuratezza({ 8: '100%' })
    }),
    // Senza accuratezza o con id_uni null: non entra.
    flusso({ data: '2026-03-04', codice_spira: '9.9 9.9 9 9', ...valoriFlusso({ 8: 500 }) }),
    flusso({ id_uni: '', ...valoriFlusso({ 8: 400 }) })
  ];
  const accuratezze = [
    accuratezza({ ...valoriFlusso({}), ...valoriAccuratezza({ 8: '80%', 9: '79%', 10: '100%' }) }),
    accuratezza({ data_2: '2026-03-07', ...valoriAccuratezza({ 8: '100%' }) }),
    accuratezza({ data_2: '2026-03-08', ...valoriAccuratezza({ 8: '100%' }) }),
    accuratezza({ data_2: '2026-01-01', ...valoriAccuratezza({ 8: '100%' }) })
  ];
  const risultato = Script.costruisci(flussi, accuratezze, { anno: 2026 });
  const dati = risultato.dati;
  assert.equal(dati.schema, Traffico.SCHEMA);
  assert.equal(dati.anno, 2026);
  assert.equal(dati.aggiornato, '2026-03-08');
  assert.equal(dati.sensori.length, 1);
  assert.equal(risultato.statistiche.lettureValide, 5);
  assert.equal(risultato.statistiche.lettureScartate, 1, 'la lettura del 79% viene scartata');
  const s = dati.sensori[0];
  assert.equal(s.id, 10);
  assert.equal(s.lat, 44.4949);
  assert.equal(s.profili.feriale[9], null, 'accuratezza 79% sotto soglia');
  assert.ok(s.profili.feriale[8] > 0);
  assert.ok(s.profili.feriale[10] > s.profili.feriale[8]);
  assert.ok(s.profili.sabato[8] > 0);
  assert.ok(s.profili.festivo[8] > 0, 'domenica e 1 gennaio sono festivi');
  assert.equal(dati.profili.feriale[8] > 0, true);
  assert.equal(dati.p95 > 0, true);
  assert.ok(dati.giorni['03-04'].ore[8] > 0, 'salva il profilo del giorno dell’anno');
  assert.equal(dati.giorni['03-04'].tipo, 'feriale');
  assert.ok(dati.giorni['03-07'].ore[8] > 0);
  assert.equal(dati.giorni['03-07'].tipo, 'sabato');
  assert.ok(dati.giorni['01-01'].ore[8] > 0, 'il 1 gennaio resta un giorno dell’anno distinto');
  assert.equal(dati.giorni['01-01'].tipo, 'festivo');
});

test('traffico: indice per punto vicino a un sensore e ripiego cittadino', () => {
  const dati = Traffico.normalizza({
    profili: {
      feriale: new Array(24).fill(20),
      sabato: new Array(24).fill(30),
      festivo: new Array(24).fill(10)
    },
    sensori: [
      { id: 1, lat: 44.4949, lon: 11.3426, via: 'Via A', profili: { feriale: new Array(24).fill(90), sabato: new Array(24).fill(40), festivo: new Array(24).fill(15) } },
      { id: 2, lat: 44.496, lon: 11.3436, via: 'Via B', profili: { feriale: new Array(24).fill(60), sabato: new Array(24).fill(20), festivo: new Array(24).fill(5) } },
      { id: 3, lat: 44.60, lon: 11.50, via: 'Fuori', profili: { feriale: new Array(24).fill(100), sabato: new Array(24).fill(100), festivo: new Array(24).fill(100) } }
    ]
  });
  const mercoledi = new Date(2026, 2, 4, 8, 30);
  const vicino = Traffico.indice(dati, mercoledi, { lat: 44.4949, lon: 11.3426 });
  assert.ok(vicino > 60 && vicino < 90, String(vicino));
  const lontano = Traffico.indice(dati, mercoledi, { lat: 44.80, lon: 11.80 });
  assert.equal(lontano, 20, 'senza sensori entro 700 m usa il profilo cittadino');
  assert.equal(Traffico.indice(dati, new Date(2026, 2, 7, 8)), 30);
  assert.equal(Traffico.indice(dati, new Date(2026, 2, 8, 8)), 10);
  assert.equal(Traffico.indicePercorso(dati, mercoledi, [{ lat: 44.4949, lon: 11.3426 }, { lat: 44.496, lon: 11.3436 }]) > 60, true);
});

test('traffico: il giorno dell’anno corregge solo il profilo cittadino con lo stesso tipo di giorno', () => {
  const dati = Traffico.normalizza({
    profili: { feriale: new Array(24).fill(20), sabato: new Array(24).fill(20), festivo: new Array(24).fill(10) },
    giorni: {
      '03-04': { tipo: 'feriale', ore: new Array(24).fill(30) },
      '04-04': { tipo: 'sabato', ore: new Array(24).fill(90) }
    },
    sensori: [{ id: 1, lat: 44.4949, lon: 11.3426, via: 'Via A', profili: {
      feriale: new Array(24).fill(40), sabato: new Array(24).fill(10), festivo: new Array(24).fill(10)
    } }]
  });
  const stessoGiorno = new Date(2027, 2, 4, 8, 30); // giovedì feriale
  const altroGiorno = new Date(2027, 2, 11, 8, 30);
  const domenica = new Date(2027, 3, 4, 8, 30); // domenica: tipo diverso dal 4 aprile 2026
  assert.equal(Traffico.chiaveGiorno(stessoGiorno), '03-04');
  assert.equal(Traffico.indice(dati, stessoGiorno), 30);
  assert.equal(Traffico.indice(dati, altroGiorno), 20, 'senza lo stesso giorno torna il profilo feriale');
  assert.equal(Traffico.indice(dati, stessoGiorno, { lat: 44.4949, lon: 11.3426 }), 40,
    'il sensore usa il proprio profilo del tipo di giorno');
  assert.equal(Traffico.indice(dati, altroGiorno, { lat: 44.4949, lon: 11.3426 }), 40);
  assert.equal(Traffico.indice(dati, domenica), 10,
    'stesso MM-GG ma tipo di giorno diverso: ripiega sul profilo festivo');
});

test('traffico: stima del viaggio con limite 30 e rallentamento', () => {
  const dati = Traffico.normalizza({
    profili: { feriale: new Array(24).fill(50), sabato: new Array(24).fill(10), festivo: new Array(24).fill(10) },
    sensori: [{ id: 1, lat: 44.495, lon: 11.343, via: 'Via A', profili: {
      feriale: new Array(24).fill(80), sabato: new Array(24).fill(10), festivo: new Array(24).fill(10)
    } }]
  });
  const zoneDati = { zone: [{
    nome: 'Zona 30', tipo: 'ZVL', limite: 30,
    geometry: { type: 'Polygon', coordinates: [[
      [11.33, 44.48], [11.36, 44.48], [11.36, 44.51], [11.33, 44.51], [11.33, 44.48]
    ]] }
  }] };
  const esito = { tappe: [
    { linea: '20', tipo: 0, partenza: 8 * 3600, arrivo: 8 * 3600 + 600, stops: [
      { lat: 44.4949, lon: 11.3426 }, { lat: 44.4960, lon: 11.3436 }
    ] },
    { linea: 'S1A', tipo: 1, partenza: 8 * 3600 + 900, arrivo: 8 * 3600 + 1500, stops: [] }
  ] };
  const stima = Traffico.stimaViaggio(dati, zoneDati, esito, new Date(2026, 2, 4, 8, 0));
  assert.ok(stima);
  assert.equal(stima.profilo, 'feriale');
  assert.equal(stima.limite, 30);
  assert.ok(stima.minutiStimati >= stima.minutiBase);
  assert.ok(stima.ritardoMinuti > 0);
  assert.equal(stima.minutiStimati, 11, 'indice 80: 10 minuti × 1,12 = 11 minuti');
  assert.ok(stima.velocitaKmh > 0);
  assert.equal(stima.tappe.length, 1, 'il treno non entra nella stima traffico');
  assert.equal(Traffico.stimaViaggio(dati, zoneDati, { tappe: [esito.tappe[1]] }, new Date(2026, 2, 4, 8)), null);
  const sabato = Traffico.stimaViaggio(dati, zoneDati, esito, new Date(2026, 2, 7, 8, 0));
  assert.equal(sabato.indice, 10);
  assert.ok(sabato.minutiStimati <= stima.minutiStimati);
});

test('traffico: il file pubblicato rispetta il contratto e ha i tre profili', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const grezzo = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'traffico.json'), 'utf8'));
  const dati = Traffico.normalizza(grezzo);
  assert.ok(Object.keys(dati.giorni).length > 0, 'il file pubblicato ha i giorni dell’anno');
  Object.values(dati.giorni).forEach((giorno) => {
    assert.ok(['feriale', 'sabato', 'festivo'].includes(giorno.tipo));
    assert.equal(giorno.ore.length, 24);
  });
  assert.equal(dati.schema, 1);
  assert.match(dati.aggiornato, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(dati.licenza, 'CC BY 4.0');
  assert.ok(dati.sensori.length > 100);
  assert.ok(dati.p95 > 0);
  ['feriale', 'sabato', 'festivo'].forEach((profilo) => {
    assert.equal(dati.profili[profilo].length, 24);
    assert.ok(dati.profili[profilo].some((v) => v > 0), 'profilo ' + profilo + ' vuoto');
    assert.ok(dati.profili[profilo].every((v) => v == null || (v >= 0 && v <= 100)));
  });
  dati.sensori.forEach((s) => {
    assert.ok(s.lat >= 44 && s.lat <= 45);
    assert.ok(s.lon >= 11 && s.lon <= 12);
    assert.equal(s.profili.feriale.length, 24);
  });
  assert.ok(dati.sensori.some((s) => s.profili.feriale[8] >= 70), 'serve almeno un picco al mattino');
});
