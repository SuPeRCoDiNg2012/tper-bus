'use strict';

// Bici in condivisione e colonnine di ricarica da OpenStreetMap via Overpass.
// Si verificano area della query, filtro dei tag e testi onesti sulla
// disponibilità, senza rete.
const test = require('node:test');
const assert = require('node:assert/strict');
const Mobilita = require('../mobilita');

test('mobilita: l’area resta nell’Emilia-Romagna e non supera il riquadro massimo', () => {
  assert.equal(Mobilita.areaQuery(null), null);
  assert.equal(Mobilita.areaQuery({ sud: 46, ovest: 11, nord: 46.5, est: 11.5 }), null);
  const invertita = Mobilita.areaQuery({ sud: 45, ovest: 11.5, nord: 44.4, est: 11.3 });
  assert.ok(invertita.nord > invertita.sud && invertita.est > invertita.ovest);
  const bologna = Mobilita.areaQuery({ sud: 44.45, ovest: 11.25, nord: 44.55, est: 11.4 });
  assert.deepEqual(bologna, { sud: 44.45, ovest: 11.25, nord: 44.55, est: 11.4 });
  const fuori = Mobilita.areaQuery({ sud: 42, ovest: 8, nord: 47, est: 15 });
  assert.ok(fuori.sud >= Mobilita.LIMITI_ER.sud && fuori.nord <= Mobilita.LIMITI_ER.nord);
  assert.ok(fuori.ovest >= Mobilita.LIMITI_ER.ovest && fuori.est <= Mobilita.LIMITI_ER.est);
  assert.ok(fuori.est - fuori.ovest <= Mobilita.SPAN_LON_MAX + 1e-9);
  assert.ok(fuori.nord - fuori.sud <= Mobilita.SPAN_LAT_MAX + 1e-9);
  assert.equal(Mobilita.chiaveArea(bologna), '44.450,11.250,44.550,11.400');
});

test('mobilita: la query Overpass chiede il tipo giusto e un numero massimo di punti', () => {
  const area = { sud: 44.45, ovest: 11.25, nord: 44.55, est: 11.4 };
  const bici = Mobilita.queryOverpass(area, 'bici');
  assert.match(bici, /amenity"="bicycle_rental"/);
  assert.ok(bici.includes('44.45000,11.25000,44.55000,11.40000'));
  assert.ok(bici.includes('out center tags ' + Mobilita.MAX_PUNTI + ';'));
  assert.match(Mobilita.queryOverpass(area, 'colonnine'), /charging_station/);
  assert.equal(Mobilita.queryOverpass(null, 'bici'), '');
});

test('mobilita: normalizza e filtra bici e colonnine senza mescolarle', () => {
  const dati = {
    elements: [
      {
        type: 'node', id: 1, lat: 44.4949, lon: 11.3426,
        tags: { amenity: 'bicycle_rental', name: 'Stazione Bici', operator: 'Gestore', network: 'Rete', capacity: '12' }
      },
      {
        type: 'node', id: 2, lat: 44.495, lon: 11.343,
        tags: { amenity: 'charging_station', name: 'Colonnina Centro', capacity: '2', fee: 'no', 'socket:type2': '2', 'socket:type2:output': '22 kW' }
      },
      {
        type: 'way', id: 3, center: { lat: 44.5, lon: 11.35 },
        tags: { amenity: 'bicycle_rental', name: 'Stazione Way' }
      },
      {
        type: 'node', id: 4, lat: 44.496, lon: 11.344,
        tags: { amenity: 'parking', name: 'Parcheggio' }
      }
    ]
  };
  const bici = Mobilita.normalizzaOverpass(dati, 'bici');
  assert.equal(bici.tipo, 'bici');
  assert.deepEqual(bici.punti.map((p) => p.id), ['bici-node-1', 'bici-way-3']);
  assert.equal(bici.punti[0].disponibilita, 'non disponibile');
  assert.equal(bici.punti[0].capacita, 12);
  assert.equal(bici.punti[1].lat, 44.5);

  const colonnine = Mobilita.normalizzaOverpass(dati, 'colonnine');
  assert.equal(colonnine.tipo, 'colonnine');
  assert.equal(colonnine.punti.length, 1);
  assert.equal(colonnine.punti[0].nome, 'Colonnina Centro');
  assert.equal(colonnine.punti[0].capacita, 2);
  assert.equal(colonnine.punti[0].costo, 'no');
  assert.deepEqual(colonnine.punti[0].prese, ['Tipo 2']);
  assert.equal(colonnine.punti[0].disponibilita, 'non disponibile');
  assert.equal(Mobilita.normalizzaElemento({ lat: 44.5, lon: 11.3, tags: {} }, 'bici'), null);
});

test('mobilita: distanza, più vicini e dettagli dichiarano i limiti', () => {
  const centro = { lat: 44.4949, lon: 11.3426 };
  const vicina = { id: 'b', tipo: 'bici', lat: 44.495, lon: 11.3426, nome: 'Vicina', capacita: 8, disponibilita: 'non disponibile' };
  const lontana = { id: 'a', tipo: 'bici', lat: 44.52, lon: 11.3426, nome: 'Lontana' };
  const colonnina = {
    id: 'c', tipo: 'colonnine', lat: 44.496, lon: 11.343, nome: 'Punto', operatore: 'Enel',
    indirizzo: 'Via Indipendenza 1', citta: 'Bologna', potenza: '22 kW', capacita: 2,
    prese: ['Tipo 2', 'CCS'], costo: 'yes', disponibilita: 'non disponibile'
  };
  const trovati = Mobilita.piuVicini(centro, [lontana, vicina], 1);
  assert.equal(trovati.length, 1);
  assert.equal(trovati[0].punto.id, 'b');
  assert.ok(trovati[0].distanza < 50);
  assert.ok(Mobilita.distanzaMetri(centro, lontana) > 2000);
  assert.equal(Mobilita.distanzaMetri(null, lontana), Infinity);

  const righeBici = Mobilita.testoDettagli(vicina);
  assert.ok(righeBici.includes('8 posti'));
  assert.ok(righeBici.some((r) => /non esposta dal gestore/.test(r)));
  const righeColonnina = Mobilita.testoDettagli(colonnina);
  assert.ok(righeColonnina.includes('Enel'));
  assert.ok(righeColonnina.includes('Via Indipendenza 1 · Bologna'));
  assert.ok(righeColonnina.includes('Potenza 22 kW'));
  assert.ok(righeColonnina.includes('Prese: Tipo 2, CCS'));
  assert.ok(righeColonnina.includes('A pagamento'));
  assert.ok(righeColonnina.some((r) => /non disponibile/.test(r)));
  assert.deepEqual(Mobilita.testoDettagli(null), []);
});
