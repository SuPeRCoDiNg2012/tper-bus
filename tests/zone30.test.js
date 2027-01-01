'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Zone30 = require('../zone30');
const Script = require('../scripts/aggiorna-zone');

const quadrato = (x, y, lato) => [[
  [x, y], [x + lato, y], [x + lato, y + lato], [x, y + lato], [x, y]
]];

function record(extra) {
  return Object.assign({
    nome: 'Zona test',
    tipo: 'ZVL',
    limite: 30,
    geo_shape: { type: 'Polygon', coordinates: quadrato(11.34, 44.49, 0.01) }
  }, extra || {});
}

test('zone30: il costruttore scarta EX e tiene tutte le zone vigenti', () => {
  const dati = Script.costruisci([
    record({ nome: 'Zona 30', tipo: 'ZVL', limite: 30 }),
    record({ nome: 'Vecchia', tipo: 'EX', limite: 10 }),
    record({ nome: 'Area T', tipo: 'T', limite: 30 }),
    record({ nome: 'Pedonale', tipo: 'APU', limite: 5 }),
    record({ nome: 'Senza forma', tipo: 'ZR', geo_shape: null }),
    record({ nome: 'Zona 30', tipo: 'ZVL', limite: 30, geo_shape: {
      type: 'Feature', geometry: { type: 'Polygon', coordinates: quadrato(11.36, 44.50, 0.005) }
    } })
  ], { oggi: '2026-12-31' });
  assert.equal(dati.schema, Zone30.SCHEMA);
  assert.equal(dati.zone.length, 4, 'due zone con lo stesso nome ma aree diverse restano');
  assert.equal(dati.statistiche.scartateEx, 1);
  assert.equal(dati.statistiche.areaT, 1);
  assert.equal(dati.zone.some((z) => z.tipo === 'EX'), false);
  assert.equal(dati.zone.find((z) => z.tipo === 'T').limite, 30);
  assert.equal(dati.zone.find((z) => z.tipo === 'APU').limite, 5);
  assert.ok(dati.zone.every((z) => z.geometry && z.geometry.type === 'Polygon'));
  dati.zone.forEach((zona) => zona.geometry.coordinates[0].forEach((punto) => {
    assert.equal(punto.length, 2, 'le coordinate pubblicate sono 2D');
  }));
});

test('zone30: semplificazione conserva l’anello e arrotonda a 5 decimali', () => {
  const punti = [];
  for (let i = 0; i < 40; i += 1) {
    const angolo = (i / 40) * Math.PI * 2;
    punti.push([11.34 + Math.cos(angolo) * 0.001 + i * 0.000001, 44.49 + Math.sin(angolo) * 0.001]);
  }
  punti.push(punti[0].slice());
  const geo = Script.geometriaPulita({ type: 'Polygon', coordinates: [punti] });
  const semplificato = geo.coordinates[0];
  assert.ok(semplificato.length <= punti.length);
  assert.ok(semplificato.length >= 4);
  assert.deepEqual(semplificato[0], semplificato[semplificato.length - 1]);
  semplificato.forEach(([lon, lat]) => {
    assert.equal(lon, Math.round(lon * 100000) / 100000);
    assert.equal(lat, Math.round(lat * 100000) / 100000);
  });
});

test('zone30: punto dentro, bordo, buco e fuori', () => {
  const dati = Zone30.normalizza({ zone: [
    { nome: 'Zona 30', tipo: 'ZVL', limite: 30, geometry: {
      type: 'Polygon', coordinates: [
        quadrato(11.34, 44.49, 0.02)[0],
        quadrato(11.346, 44.496, 0.001)[0]
      ]
    } },
    { nome: 'Cortile', tipo: 'APU', limite: 5, geometry: {
      type: 'Polygon', coordinates: quadrato(11.345, 44.495, 0.004)
    } },
    { nome: 'Non più vigente', tipo: 'EX', limite: 10, geometry: {
      type: 'Polygon', coordinates: quadrato(11.34, 44.49, 0.02)
    } }
  ] });
  assert.equal(Zone30.zoneAlPunto({ lat: 44.500, lon: 11.350 }, dati).length, 1);
  assert.equal(Zone30.zoneAlPunto([11.34, 44.49], dati).length, 1, 'bordo incluso');
  assert.equal(Zone30.zoneAlPunto({ lat: 44.4965, lon: 11.3465 }, dati).length, 1,
    'dentro l’APU, ma nel buco della zona 30');
  assert.equal(Zone30.zoneAlPunto({ lat: 44.51, lon: 11.40 }, dati).length, 0);
  assert.equal(Zone30.limite({ lat: 44.50, lon: 11.35 }, dati), 30);
  assert.equal(Zone30.limite({ lat: 44.4965, lon: 11.3465 }, dati), 5, 'nel buco resta il limite dell’APU');
  assert.equal(Zone30.limite({ lat: 44.51, lon: 11.40 }, dati), null);
  // Il buco esclude la zona 30: nel buco resta solo il limite dell'APU.
  assert.equal(Zone30.zoneAlPunto({ lat: 44.4965, lon: 11.3465 }, dati)
    .some((z) => z.nome === 'Zona 30'), false);
});

test('zone30: Area T, weekend e FeatureCollection', () => {
  const dati = Zone30.normalizza({ zone: [
    { nome: 'Area T', tipo: 'T', limite: 30, geometry: { type: 'Polygon', coordinates: quadrato(11.33, 44.49, 0.03) } },
    { nome: 'Zona 30', tipo: 'ZVL', limite: 30, geometry: { type: 'Polygon', coordinates: quadrato(11.34, 44.49, 0.01) } }
  ] });
  assert.equal(Zone30.areaT(dati).length, 1);
  assert.equal(Zone30.areaT(dati)[0].nome, 'Area T');
  assert.equal(Zone30.weekend(new Date(2026, 11, 26, 12)), true); // sabato
  assert.equal(Zone30.weekend(new Date(2026, 11, 27, 12)), true); // domenica
  assert.equal(Zone30.weekend(new Date(2026, 11, 28, 12)), false); // lunedì
  const feature = Zone30.featureCollection(dati, { tipo: 'T' });
  assert.equal(feature.type, 'FeatureCollection');
  assert.equal(feature.features.length, 1);
  assert.equal(feature.features[0].properties.nome, 'Area T');
  assert.equal(feature.features[0].geometry.type, 'Polygon');
});

test('zone30: il file pubblicato contiene tutte le zone tranne EX e l’Area T', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const dati = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'zone-30.json'), 'utf8'));
  assert.equal(dati.schema, Zone30.SCHEMA);
  assert.match(dati.aggiornato, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(dati.zone.length > 100);
  assert.equal(dati.zone.some((zona) => zona.tipo === 'EX'), false);
  assert.equal(dati.zone.filter((zona) => zona.tipo === 'T').length, 1);
  assert.ok(dati.zone.some((zona) => zona.tipo === 'ZVL' && zona.limite === 30));
  assert.ok(dati.zone.some((zona) => zona.tipo === 'APU' && zona.limite === 5));
  assert.ok(dati.zone.every((zona) => zona.geometry && zona.geometry.coordinates));
});
