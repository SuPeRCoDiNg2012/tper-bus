'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Avvisi = require('../avvisi');
const Accessibilita = require('../accessibilita');
const Cantieri = require('../cantieri');
const Rivendite = require('../rivendite');
const Zone30 = require('../zone30');
const Traffico = require('../traffico');

const cartella = path.join(__dirname, '..', 'data');
const leggi = (nome) => JSON.parse(fs.readFileSync(path.join(cartella, nome), 'utf8'));

test('avvisi.json rispetta il contratto e non contiene voci senza fonte o validità', () => {
  const dati = leggi('avvisi.json');
  assert.equal(dati.schema, 1);
  assert.match(dati.aggiornato, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(dati.fonte);
  const normalizzati = Avvisi.normalizza(dati);
  assert.equal(normalizzati.avvisi.length, dati.avvisi.length);
  dati.avvisi.forEach((voce) => {
    assert.ok(voce.fonte && voce.url);
    assert.match(voce.validFrom, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(voce.validTo, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(['alta', 'media', 'bassa'].includes(voce.gravita));
  });
});

test('notizie.json rispetta il contratto e i link restano su tper.it', () => {
  const dati = leggi('notizie.json');
  assert.equal(dati.schema, 1);
  assert.match(dati.aggiornato, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(dati.fonti.length, 4);
  assert.ok(dati.notizie.length > 0);
  assert.ok(dati.notizie.length <= 40);
  dati.notizie.forEach((voce) => {
    assert.ok(voce.titolo && voce.link && voce.data && voce.fonte, 'notizia incompleta');
    assert.match(voce.link, /^https:\/\/(?:www\.)?tper\.it\//);
    assert.match(voce.data, /^\d{4}-\d{2}-\d{2}$/);
  });
  const date = dati.notizie.map((voce) => voce.data);
  assert.deepEqual(date, date.slice().sort().reverse(), 'notizie non ordinate');
  const perFonte = dati.fonti.reduce((somma, voce) => somma + voce.notizie, 0);
  assert.equal(perFonte, dati.notizie.length, 'conteggi per fonte non allineati');
});

test('accessibilita.json parte vuoto e non deduce un livello', () => {
  const dati = leggi('accessibilita.json');
  assert.equal(dati.schema, Accessibilita.SCHEMA);
  assert.ok(dati.nota);
  assert.ok(Array.isArray(dati.fermate));
  assert.deepEqual(dati.livelli, Accessibilita.LIVELLI);
  const normalizzati = Accessibilita.normalizza(dati);
  assert.equal(normalizzati.fermate.length, dati.fermate.length);
  dati.fermate.forEach((fermata) => {
    assert.ok(fermata.id);
    assert.ok(fermata.fonte);
    assert.ok(fermata.fonteUrl);
    assert.match(fermata.verificato, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(dati.livelli.includes(fermata.livello));
    assert.equal(Accessibilita.normalizzaFermata(fermata).livello, fermata.livello);
  });
});

test('cantieri.json rispetta il contratto e ha coordinate e misure valide', () => {
  const dati = leggi('cantieri.json');
  assert.equal(dati.schema, Cantieri.SCHEMA);
  assert.match(dati.aggiornato, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(dati.fonte);
  assert.equal(dati.fonteUrl, Cantieri.FONTE_URL);
  assert.ok(dati.cantieri.length > 0);
  const normalizzati = Cantieri.normalizza(dati);
  assert.equal(normalizzati.cantieri.length, dati.cantieri.length);
  dati.cantieri.forEach((voce) => {
    assert.ok(voce.id);
    assert.ok(voce.lat >= 44 && voce.lat <= 45);
    assert.ok(voce.lon >= 11 && voce.lon <= 12);
    assert.match(voce.inizio, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(voce.fine === '' || /^\d{4}-\d{2}-\d{2}$/.test(voce.fine));
  });
  assert.ok(dati.cantieri.every((voce) => typeof voce.misura === 'string'));
  assert.ok(dati.cantieri.some((voce) => voce.misura), 'serve almeno un cantiere con restrizione');
});

test('rivendite.json rispetta il contratto e ha coordinate e orari validi', () => {
  const dati = leggi('rivendite.json');
  assert.equal(dati.schema, Rivendite.SCHEMA);
  assert.match(dati.aggiornato, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(dati.fonte);
  assert.equal(dati.fonteUrl, Rivendite.FONTE_URL);
  assert.equal(dati.licenza, 'CC BY 4.0');
  assert.ok(dati.rivendite.length > 0);
  const normalizzate = Rivendite.normalizza(dati);
  assert.equal(normalizzate.rivendite.length, dati.rivendite.length);
  const orario = /^\d{2}:\d{2} - \d{2}:\d{2}$/;
  dati.rivendite.forEach((voce) => {
    assert.ok(voce.id);
    assert.ok(voce.nome);
    assert.ok(voce.indirizzo);
    assert.equal(typeof voce.comune, 'string');
    assert.ok(voce.lat >= 44 && voce.lat <= 46);
    assert.ok(voce.lon >= 10.8 && voce.lon <= 12.1);
    assert.ok(voce.mattino === '' || orario.test(voce.mattino), 'orario mattino non valido: ' + voce.mattino);
    assert.ok(voce.pomeriggio === '' || orario.test(voce.pomeriggio), 'orario pomeriggio non valido: ' + voce.pomeriggio);
    assert.equal(typeof voce.sosta, 'boolean');
  });
  assert.ok(dati.rivendite.some((voce) => voce.mattino || voce.pomeriggio), 'serve almeno una rivendita con orari');
  assert.ok(dati.rivendite.some((voce) => voce.sosta), 'serve almeno una rivendita con titoli di sosta');
});

test('zone-30.json rispetta il contratto, senza zone EX e con l’Area T', () => {
  const dati = leggi('zone-30.json');
  assert.equal(dati.schema, Zone30.SCHEMA);
  assert.match(dati.aggiornato, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(dati.fonteUrl, Zone30.FONTE_URL);
  assert.equal(dati.licenza, 'CC BY 4.0');
  assert.ok(dati.zone.length > 100);
  assert.equal(dati.statistiche.areaT, 1);
  assert.equal(dati.zone.some((zona) => zona.tipo === 'EX'), false);
  assert.equal(Zone30.normalizza(dati).zone.length, dati.zone.length);
  dati.zone.forEach((zona) => {
    assert.ok(zona.nome);
    assert.ok(zona.tipo);
    assert.ok(zona.geometry && ['Polygon', 'MultiPolygon'].includes(zona.geometry.type));
    if (zona.limite != null) assert.ok(zona.limite > 0 && zona.limite <= 50);
  });
  assert.equal(dati.zone.filter((zona) => zona.tipo === 'T').length, 1);
  assert.ok(dati.zone.some((zona) => zona.tipo === 'ZVL' && zona.limite === 30));
});

test('traffico.json rispetta il contratto, tre profili e 95° percentile', () => {
  const dati = leggi('traffico.json');
  assert.equal(dati.schema, Traffico.SCHEMA);
  assert.match(dati.aggiornato, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(dati.licenza, 'CC BY 4.0');
  assert.equal(dati.anno, 2026);
  assert.ok(dati.p95 > 0);
  assert.ok(dati.sensori.length > 100);
  const normalizzato = Traffico.normalizza(dati);
  assert.equal(normalizzato.sensori.length, dati.sensori.length);
  assert.ok(dati.giorni && Object.keys(dati.giorni).length > 0, 'mancano i giorni dell’anno');
  Object.keys(dati.giorni).forEach((chiave) => {
    assert.match(chiave, /^\d{2}-\d{2}$/);
    const giorno = dati.giorni[chiave];
    assert.ok(['feriale', 'sabato', 'festivo'].includes(giorno.tipo), 'tipo giorno non valido: ' + chiave);
    assert.equal(giorno.ore.length, 24);
  });
  ['feriale', 'sabato', 'festivo'].forEach((profilo) => {
    assert.equal(dati.profili[profilo].length, 24);
    dati.profili[profilo].forEach((valore) => {
      assert.ok(valore == null || (valore >= 0 && valore <= 100));
    });
    assert.ok(dati.profili[profilo].some((valore) => valore > 0));
  });
  dati.sensori.forEach((sensore) => {
    assert.ok(sensore.id != null && sensore.id !== '');
    assert.ok(sensore.lat >= 44 && sensore.lat <= 45);
    assert.ok(sensore.lon >= 11 && sensore.lon <= 12);
    ['feriale', 'sabato', 'festivo'].forEach((profilo) => {
      assert.equal(sensore.profili[profilo].length, 24);
      sensore.profili[profilo].forEach((valore) => {
        assert.ok(valore == null || (valore >= 0 && valore <= 100));
      });
    });
    assert.ok(['feriale', 'sabato', 'festivo'].some((profilo) =>
      sensore.profili[profilo].some((valore) => valore > 0)));
  });
});

test('il manifesto include i contratti senza cambiare la versione del dataset core', () => {
  const versione = leggi('versione.json');
  assert.ok(versione.file['avvisi.json']);
  assert.ok(versione.file['accessibilita.json']);
  assert.equal(versione.conteggi.avvisi, leggi('avvisi.json').avvisi.length);
  assert.equal(versione.conteggi.accessibilita, leggi('accessibilita.json').fermate.length);
  assert.match(versione.avvisi.versione, /^[0-9a-f]{16}$/);
  assert.equal(versione.avvisi.aggiornato, leggi('avvisi.json').aggiornato);
  assert.equal(versione.accessibilita.conteggi, leggi('accessibilita.json').fermate.length);
  assert.ok(versione.file['cantieri.json']);
  assert.equal(versione.conteggi.cantieri, leggi('cantieri.json').cantieri.length);
  assert.match(versione.cantieri.versione, /^[0-9a-f]{16}$/);
  assert.equal(versione.cantieri.aggiornato, leggi('cantieri.json').aggiornato);
  assert.equal(versione.cantieri.conteggi, leggi('cantieri.json').cantieri.length);
  assert.ok(versione.file['rivendite.json']);
  assert.equal(versione.conteggi.rivendite, leggi('rivendite.json').rivendite.length);
  assert.match(versione.rivendite.versione, /^[0-9a-f]{16}$/);
  assert.equal(versione.rivendite.aggiornato, leggi('rivendite.json').aggiornato);
  assert.equal(versione.rivendite.conteggi, leggi('rivendite.json').rivendite.length);
  assert.ok(versione.file['zone-30.json']);
  assert.equal(versione.conteggi.zone30, leggi('zone-30.json').zone.length);
  assert.match(versione.zone30.versione, /^[0-9a-f]{16}$/);
  assert.equal(versione.zone30.aggiornato, leggi('zone-30.json').aggiornato);
  assert.equal(versione.zone30.conteggi, leggi('zone-30.json').zone.length);
  assert.ok(versione.file['traffico.json']);
  assert.equal(versione.conteggi.sensoriTraffico, leggi('traffico.json').sensori.length);
  assert.match(versione.traffico.versione, /^[0-9a-f]{16}$/);
  assert.equal(versione.traffico.aggiornato, leggi('traffico.json').aggiornato);
  assert.equal(versione.traffico.conteggi, leggi('traffico.json').sensori.length);
});
