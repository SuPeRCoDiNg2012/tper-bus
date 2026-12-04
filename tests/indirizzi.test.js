'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Indirizzi = require('../indirizzi');
const script = require('../scripts/aggiorna-indirizzi');
const versione = require('../scripts/genera-versione');

// Coordinate vicine a Bologna: x/y sono metri dall'origine 44.4 / 11.2.
const VIA_ZAMBONI = [13800, 10000];
const VIA_ABRUZZO = [14000, 8200];

function indice() {
  return Indirizzi.crea({
    schema: 1,
    fonte: 'Comune di Bologna — Numeri civici',
    fonteUrl: 'https://example.invalid',
    licenza: 'CC BY 4.0',
    aggiornato: '2026-12-04',
    vie: [
      ['VIA ZAMBONI', '40126', 'Santo Stefano', [
        [33, VIA_ZAMBONI[0], VIA_ZAMBONI[1]],
        [33, 'A', VIA_ZAMBONI[0] + 2, VIA_ZAMBONI[1]],
        [133, VIA_ZAMBONI[0] + 8, VIA_ZAMBONI[1]]
      ]],
      ['VIA ABRUZZO', '40139', 'Savena', [
        [1, VIA_ABRUZZO[0], VIA_ABRUZZO[1]]
      ]]
    ]
  });
}

test('bellaVia mantiene le particelle e l’apostrofo in minuscolo', () => {
  assert.equal(Indirizzi.bellaVia("VIA DELL'INDIPENDENZA"), "Via dell'Indipendenza");
  assert.equal(Indirizzi.bellaVia('PIAZZA MAGGIORE'), 'Piazza Maggiore');
  assert.equal(Indirizzi.bellaVia('VIA DI PORTA CASTIGLIONE'), 'Via di Porta Castiglione');
});

test('la ricerca di sola via restituisce una via e non i vicini', () => {
  const risultati = Indirizzi.cerca(indice(), 'via zamboni');
  assert.equal(risultati.length, 1);
  assert.equal(risultati[0].nome, 'Via Zamboni');
  assert.equal(risultati[0].genere, 'indirizzo');
  assert.ok(risultati[0].lat > 44.4 && risultati[0].lat < 44.6);
  assert.ok(risultati[0].lon > 11.2 && risultati[0].lon < 11.5);
  assert.ok(risultati.every((voce) => !/abruzzo/i.test(voce.nome)));
});

test('il civico esatto non pesca anche 133 o un’altra via', () => {
  const risultati = Indirizzi.cerca(indice(), 'via zamboni 33');
  assert.ok(risultati.length >= 1);
  assert.match(risultati[0].nome, /Zamboni 33/);
  assert.ok(risultati.every((voce) => !/133|Abruzzo/.test(voce.nome)));
});

test('un numero in mezzo al nome non trasforma la via in un civico', () => {
  assert.deepEqual(Indirizzi.cerca(indice(), 'via 2 agosto'), []);
});

test('la chiave di cache dell’indirizzo usa le coordinate', () => {
  const risultato = Indirizzi.cerca(indice(), 'via zamboni 33')[0];
  assert.match(risultato.id, /^geo:44\.\d+,11\.\d+$/);
  assert.equal(risultato.fonte, 'Comune di Bologna');
});

test('l’indice rifiuta uno schema sconosciuto', () => {
  assert.throws(() => Indirizzi.crea({ schema: 2, vie: [] }), /schema/);
  assert.throws(() => Indirizzi.crea(null), /schema/);
});

test('il compattatore unisce i civici, scarta le righe senza coordinate e conserva il conteggio', () => {
  const dati = script.costruisci([
    { denominazi: 'VIA ZAMBONI', civico: 33, cap: '40126', quartiere: 'Santo Stefano',
      geo_point_2d: { lat: 44.49688, lon: 11.3524 } },
    { denominazi: 'VIA ZAMBONI', civico: 33, subciv: 'A', cap: '40126', quartiere: 'Santo Stefano',
      geo_point_2d: { lat: 44.4969, lon: 11.3525 } },
    { denominazi: 'VIA ZAMBONI', civico: 35, cap: '40126', quartiere: 'Santo Stefano',
      geo_point_2d: { lat: 44.497, lon: 11.3526 } },
    { denominazi: 'ROTTA', civico: 1, cap: '40100', quartiere: '', geo_point_2d: null }
  ], { minimo: 1, aggiornato: '2026-12-04' });
  assert.equal(dati.schema, 1);
  assert.equal(dati.vie.length, 1);
  assert.equal(dati.vie[0][3].length, 3);
  assert.equal(script.conteggio(dati), 3);
  assert.equal(dati.aggiornato, '2026-12-04');
  assert.equal(dati.licenza, 'CC BY 4.0');
});

test('l’indice pubblicato è quello ufficiale e contiene i civici di Bologna', () => {
  const dati = require('../data/indirizzi.json');
  const indiceReale = Indirizzi.crea(dati);
  assert.equal(dati.schema, 1);
  assert.match(dati.fonte, /Comune di Bologna/);
  assert.equal(dati.licenza, 'CC BY 4.0');
  assert.ok(dati.vie.length > 1500);
  assert.ok(script.conteggio(dati) > 70000);
  const zamboni = Indirizzi.cerca(indiceReale, 'via zamboni 33');
  assert.ok(zamboni.length >= 1);
  assert.match(zamboni[0].nome, /Zamboni/);
});

test('il manifesto pubblica la versione e i conteggi dell’indice indirizzi', () => {
  const buffer = {
    'fermate.json': Buffer.from(JSON.stringify({ fermate: [{ id: 'A' }] })),
    'orari.json': Buffer.from(JSON.stringify({ aggiornato: '2026-12-04', linee: [], servizi: [], corse: [] })),
    'indirizzi.json': Buffer.from(JSON.stringify({
      aggiornato: '2026-12-04',
      vie: [['VIA ZAMBONI', '40126', 'Santo Stefano', [[33, 13800, 10000]]]]
    }))
  };
  const manifesto = versione.costruisci(buffer);
  assert.equal(manifesto.conteggi.vie, 1);
  assert.equal(manifesto.conteggi.indirizzi, 1);
  assert.equal(manifesto.indirizzi.aggiornato, '2026-12-04');
  assert.equal(manifesto.indirizzi.civici, 1);
  assert.ok(manifesto.file['indirizzi.json']);
  assert.ok(manifesto.indirizzi.versione);
});
