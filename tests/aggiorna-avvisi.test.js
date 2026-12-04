'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Script = require('../scripts/aggiorna-avvisi');

const rss = fs.readFileSync(path.join(__dirname, 'fixtures', 'tper-rss.xml'), 'utf8');
const oggi = '2026-12-04';

test('RSS: legge gli item e le categorie dai link HTML', () => {
  const articoli = Script.parseRss(rss);
  assert.equal(articoli.length, 3);
  assert.match(articoli[0].titolo, /Sciopero/);
  assert.equal(articoli[0].link, 'https://www.tper.it/sciopero4dicembre2026');
  const categorie = Script.categorieDaDescrizione(articoli[1].descrizione);
  assert.deepEqual(categorie, ['Bologna', 'Deviazioni']);
});

test('linee: estrae solo i numeri dopo «linea/linee», non anni o minuti', () => {
  assert.deepEqual(Script.estraiLinee('Deviazione linee 20, 21, 60 e N3 per 15 minuti nel 2026'),
    ['20', '21', '60', 'N3']);
  assert.deepEqual(Script.estraiLinee('La linea 13A è deviata'), ['13A']);
  assert.deepEqual(Script.estraiLinee('Nessuna linea coinvolta'), []);
});

test('date: legge un intervallo con il mese condiviso e l’anno', () => {
  assert.deepEqual(Script.dataDaTesto('Dal 4 al 6 dicembre 2026', '2026-11-24'),
    { from: '2026-12-04', to: '2026-12-06' });
  assert.deepEqual(Script.dataDaTesto('Venerdì 4 dicembre', '2026-11-24'),
    { from: '2026-12-04', to: '2026-12-04' });
});

test('RSS: scarta la notizia non utile e normalizza la deviazione', () => {
  const articoli = Script.parseRss(rss);
  const deviazione = Script.normalizzaRss(articoli[1], { oggi: oggi, feed: 'https://www.tper.it/rss.xml' });
  assert.equal(deviazione.tipo, 'deviazione');
  assert.equal(deviazione.gravita, 'alta');
  assert.deepEqual(deviazione.linee, ['20', '21']);
  assert.equal(deviazione.validFrom, '2026-12-04');
  assert.equal(deviazione.validTo, '2026-12-06');
  assert.equal(deviazione.verificato, false);
  assert.ok(deviazione.nota);
  const rumore = Script.normalizzaRss(articoli[2], { oggi: oggi });
  assert.equal(rumore, null);
});

test('costruisci: redazione vince sul RSS, deduplica e toglie gli scaduti', () => {
  const articoli = Script.parseRss(rss);
  const rssAvvisi = articoli.map((item) => Script.normalizzaRss(item, { oggi: oggi })).filter(Boolean);
  const manuale = Object.assign({}, rssAvvisi[1], {
    id: 'manuale-1',
    verificato: true,
    linee: ['20', '21', '60'],
    nota: 'Corretto in redazione'
  });
  const scaduto = Object.assign({}, rssAvvisi[1], {
    id: 'scaduto',
    titolo: 'Vecchia deviazione',
    validFrom: '2026-11-01',
    validTo: '2026-11-02'
  });
  const dati = Script.costruisci({ rss: rssAvvisi.concat([scaduto]), manuali: [manuale] }, { oggi: oggi });
  assert.equal(dati.avvisi.filter((voce) => voce.id === 'manuale-1').length, 1);
  assert.equal(dati.avvisi.some((voce) => voce.id === 'scaduto'), false);
  assert.equal(dati.avvisi.find((voce) => voce.id === 'manuale-1').verificato, true);
  assert.equal(dati.avvisi.some((voce) => /Nuovo servizio di bike sharing/.test(voce.titolo)), false);
});

test('GTFS-RT JSON: route_id/stop_id, severità e validità diventano il contratto', () => {
  const dati = {
    entity: [{
      id: 'e1',
      alert: {
        header_text: { translation: [{ text: 'Linea 20 deviata', language: 'it' }] },
        description_text: { translation: [{ text: 'Deviazione per lavori.' }] },
        url: { translation: [{ text: 'https://www.tper.it/gtfs-alert' }] },
        active_period: [{ start: 1796348400, end: 1796511600 }],
        informed_entity: [{ route_id: '20', stop_id: 'BO0001' }],
        severity_level: 'SEVERE',
        cause: 'CONSTRUCTION',
        effect: 'DETOUR'
      }
    }]
  };
  const avvisi = Script.normalizzaGtfs(dati, { oggi: oggi, feedUrl: 'https://example.test/alerts.json' });
  assert.equal(avvisi.length, 1);
  assert.equal(avvisi[0].fonte, 'GTFS-RT TPER');
  assert.equal(avvisi[0].verificato, true);
  assert.equal(avvisi[0].gravita, 'alta');
  assert.deepEqual(avvisi[0].linee, ['20']);
  assert.deepEqual(avvisi[0].fermate, ['BO0001']);
  assert.equal(avvisi[0].validFrom, '2026-12-04');
});

function varint(valore) {
  const byte = [];
  let n = Number(valore);
  while (n >= 0x80) {
    byte.push((n % 128) | 0x80);
    n = Math.floor(n / 128);
  }
  byte.push(n);
  return Buffer.from(byte);
}

function campo(numero, wire, contenuto) {
  const chiave = varint(numero * 8 + wire);
  if (wire === 2) return Buffer.concat([chiave, varint(contenuto.length), contenuto]);
  return Buffer.concat([chiave, varint(contenuto)]);
}

function testo(numero, valore) {
  return campo(numero, 2, Buffer.from(String(valore), 'utf8'));
}

function messaggio(numero, campi) {
  return campo(numero, 2, Array.isArray(campi) ? Buffer.concat(campi) : campi);
}

test('GTFS-RT protobuf: decodifica header, validità, route_id e stop_id', () => {
  const traduzione = (value) => Buffer.concat([testo(1, value), testo(2, 'it')]);
  const tradotto = (numero, value) => messaggio(numero, [messaggio(1, [traduzione(value)])]);
  const timeRange = messaggio(1, [campo(1, 0, 1796348400), campo(2, 0, 1796511600)]);
  const selettore = messaggio(5, [testo(2, '20'), testo(5, 'BO0001')]);
  const alert = Buffer.concat([
    timeRange,
    tradotto(8, 'https://www.tper.it/gtfs-alert'),
    tradotto(10, 'Linea 20 deviata'),
    tradotto(11, 'Deviazione per lavori.'),
    selettore,
    campo(6, 0, 3),
    campo(7, 0, 4),
    campo(14, 0, 4)
  ]);
  const entita = Buffer.concat([testo(1, 'e1'), messaggio(5, alert)]);
  const feed = messaggio(2, [entita]);
  const decodificati = Script.decodificaFeedAlerts(feed);
  assert.equal(decodificati.length, 1);
  assert.equal(decodificati[0].header, 'Linea 20 deviata');
  assert.equal(decodificati[0].informedEntity[0].stopId, 'BO0001');
  const avvisi = Script.normalizzaGtfs({ entity: decodificati }, { oggi: oggi });
  assert.equal(avvisi.length, 1);
  assert.equal(avvisi[0].tipo, 'sciopero');
  assert.equal(avvisi[0].gravita, 'alta');
});
