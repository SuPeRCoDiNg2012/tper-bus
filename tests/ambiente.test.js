'use strict';

// Aria e pollini, meteo orario del viaggio e allerta meteo ARPAE.
// I moduli sono puri: qui si verificano normalizzazione, soglie e abbinamento
// delle zone, senza rete.
const test = require('node:test');
const assert = require('node:assert/strict');
const Ambiente = require('../ambiente');
const Zone = require('../zone-allerta');

test('aria e pollini: normalizza EAQI, particolato e pollini di Open-Meteo', () => {
  const aria = Ambiente.normalizzaAria({
    current: {
      time: '2027-01-02T10:00',
      european_aqi: 46,
      pm10: 28.2,
      pm2_5: 26,
      alder_pollen: 0,
      birch_pollen: 0,
      grass_pollen: 0,
      mugwort_pollen: 0,
      olive_pollen: 0,
      ragweed_pollen: 0
    }
  });
  assert.equal(aria.eaqi, 46);
  assert.equal(aria.livello.chiave, 'media');
  assert.equal(aria.pm10, 28.2);
  assert.equal(aria.pm25, 26);
  assert.equal(aria.pollini.length, 6);
  assert.match(Ambiente.testoAria(aria), /Qualità media \(EAQI 46\)/);
  assert.match(Ambiente.testoAria(aria), /PM10 28,2 µg\/m³/);
  assert.equal(Ambiente.testoPollini(aria), 'Assenti');

  const alta = Ambiente.normalizzaAria({
    current: { european_aqi: 85, birch_pollen: 80, grass_pollen: 8 }
  });
  assert.equal(alta.livello.chiave, 'molto-scarsa');
  const pollini = Ambiente.testoPollini(alta);
  assert.match(pollini, /Betulla alta \(80\)/);
  assert.match(pollini, /Graminacee bassa \(8\)/);
  assert.equal(Ambiente.normalizzaAria(null).eaqi, null);
});

test('pollini: soglie di livello leggibili', () => {
  assert.equal(Ambiente.livelloPolline(0).chiave, 'assente');
  assert.equal(Ambiente.livelloPolline(5).chiave, 'basso');
  assert.equal(Ambiente.livelloPolline(30).chiave, 'medio');
  assert.equal(Ambiente.livelloPolline(80).chiave, 'alto');
  assert.equal(Ambiente.livelloPolline(150).chiave, 'molto-alto');
  assert.equal(Ambiente.livelloPolline(null).chiave, 'sconosciuto');
});

test('meteo orario: normalizza le ore e trova partenza e arrivo del viaggio', () => {
  const meteo = Ambiente.normalizzaMeteoOrario({
    timezone: 'Europe/Rome',
    hourly: {
      time: ['2027-01-02T08:00', '2027-01-02T09:00', '2027-01-02T10:00'],
      temperature_2m: [5.4, 6.2, 8.1],
      apparent_temperature: [2.9, 3.8, 6.4],
      precipitation_probability: [20, 55, 10],
      precipitation: [0, 1.4, 0],
      weather_code: [2, 61, 0],
      wind_speed_10m: [9, 14, 7],
      wind_gusts_10m: [18, 26, 15],
      uv_index: [0.4, 1.2, 3.6]
    }
  });
  assert.equal(meteo.ore.length, 3);
  assert.equal(meteo.ore[1].info.icona, 'cloud-rain');
  const voce = Ambiente.voceMeteo(meteo, '2027-01-02', '09:00');
  assert.ok(voce);
  assert.equal(voce.temperatura, 6);
  assert.equal(voce.probPioggia, 55);
  assert.match(Ambiente.testoMeteo(voce), /6°C/);
  assert.match(Ambiente.testoMeteo(voce), /pioggia 55%/);
  assert.match(Ambiente.testoMeteo(voce), /1,4 mm/);
  assert.equal(Ambiente.voceMeteo(meteo, '2027-01-02', '12:00'), null);
  assert.equal(Ambiente.voceMeteo(meteo, '2027-02-10', '09:00'), null);
  const sereno = Ambiente.voceMeteo(meteo, '2027-01-02', '10:00');
  assert.match(Ambiente.testoMeteo(sereno), /UV 3,6/);
});

test('allerta ARPAE: normalizza livelli, fenomeni, link e date', () => {
  const allerta = Ambiente.normalizzaAllerta({
    dataEmissione: '2027-01-02T09:00:00+01:00',
    dataInizio: '2027-01-02T00:00:00+01:00',
    dataFine: '2027-01-03T23:59:59+01:00',
    titolo: 'Allerta per neve e vento',
    link: '/o/allerta-frontend/bollettino',
    tendenza: 'miglioramento',
    descrizionemeteo: 'Neve in Appennino.',
    C2: { neve: 'yellow', vento: 'yellow', idrogeologica: 'green' },
    H2: { neve: 'orange', vento: 'green' },
    D3: { idraulica: 'green' },
    B2: { temporali: 'red' }
  });
  assert.ok(allerta);
  assert.equal(allerta.titolo, 'Allerta per neve e vento');
  assert.equal(allerta.link, 'https://allertameteo.regione.emilia-romagna.it/o/allerta-frontend/bollettino');
  assert.equal(allerta.zone.C2.livello.chiave, 'gialla');
  assert.equal(allerta.zone.C2.fenomeni.length, 2);
  assert.equal(allerta.zone.H2.livello.chiave, 'arancione');
  assert.equal(allerta.zone.D3.livello.chiave, 'verde');
  assert.equal(allerta.zone.B2.livello.chiave, 'rossa');
  assert.equal(allerta.livello.chiave, 'rossa');
  assert.ok(allerta.inizioMs < allerta.fineMs);
  assert.equal(Ambiente.normalizzaAllerta(null), null);
});

test('allerta per punti: abbina le zone della rete TPER e unisce i ruoli', () => {
  assert.equal(Zone.zonaPerPunto(44.4949, 11.3426), 'C2');
  assert.equal(Zone.zonaPerPunto(44.8381, 11.6198), 'D3');
  assert.equal(Zone.zonaPerPunto(45.0526, 9.6930), 'H2');
  assert.equal(Zone.zonaPerPunto(44.0678, 12.5695), 'B2');

  const allerta = Ambiente.normalizzaAllerta({
    dataInizio: '2027-01-01T00:00:00+01:00',
    dataFine: '2027-01-05T23:59:59+01:00',
    titolo: 'Allerta di prova',
    link: '/bollettino',
    C2: { neve: 'yellow' },
    D3: { idraulica: 'orange' },
    H2: { vento: 'green' },
    B2: { temporali: 'red' },
    E1: { neve: 'yellow' }
  });
  const adesso = Date.parse('2027-01-02T10:00:00+01:00');
  const esito = Ambiente.allertaPerPunti(allerta, [
    { ruolo: 'partenza', lat: 44.4949, lon: 11.3426 },
    { ruolo: 'destinazione', lat: 44.8381, lon: 11.6198 },
    { ruolo: 'fermata', lat: 45.0526, lon: 9.6930 }
  ], adesso);
  assert.equal(esito.attiva, true);
  assert.equal(esito.livello.chiave, 'arancione');
  assert.deepEqual(esito.zone.map((z) => z.codice), ['D3', 'C2', 'H2']);
  assert.deepEqual(esito.zone[1].ruoli, ['partenza']);
  assert.deepEqual(esito.zone[0].fenomeni.map((f) => f.nome), ['Piene dei fiumi']);
  assert.match(esito.link, /^https:\/\/allertameteo\.regione\.emilia-romagna\.it\//);

  const scaduta = Ambiente.allertaPerPunti(allerta, [
    { ruolo: 'partenza', lat: 44.4949, lon: 11.3426 }
  ], Date.parse('2027-01-10T10:00:00+01:00'));
  assert.equal(scaduta.attiva, false);
  assert.equal(scaduta.livello.chiave, 'verde');
  assert.deepEqual(scaduta.zone, []);
});
