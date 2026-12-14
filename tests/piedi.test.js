'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Piedi = require('../piedi');

// Encoder minimo, solo per i test: Valhalla usa polyline con precisione 6.
function codifica(coordinate, precisione) {
  const fattore = Math.pow(10, precisione);
  let ultimoLat = 0;
  let ultimoLon = 0;
  let testo = '';
  const pezzo = (valore) => {
    let v = valore < 0 ? ~(valore << 1) : (valore << 1);
    let out = '';
    while (v >= 0x20) {
      out += String.fromCharCode((0x20 | (v & 0x1f)) + 63);
      v >>= 5;
    }
    out += String.fromCharCode(v + 63);
    return out;
  };
  coordinate.forEach(([lon, lat]) => {
    const latInt = Math.round(lat * fattore);
    const lonInt = Math.round(lon * fattore);
    testo += pezzo(latInt - ultimoLat) + pezzo(lonInt - ultimoLon);
    ultimoLat = latInt;
    ultimoLon = lonInt;
  });
  return testo;
}

test('URL pedonale: Valhalla pubblico, coordinate [lon, lat] nel corpo', () => {
  assert.equal(Piedi.url(), 'https://valhalla1.openstreetmap.de/route');
  const corpo = JSON.parse(Piedi.corpo([11.300004, 44.500004], [11.310006, 44.510007]));
  // Il primo numero deve essere la longitudine (11.x), non la latitudine (44.x).
  assert.deepEqual(corpo.locations, [
    { lat: 44.500004, lon: 11.300004 },
    { lat: 44.510007, lon: 11.310006 }
  ]);
  assert.equal(corpo.costing, 'pedestrian');
  assert.equal(corpo.units, 'meters');
  assert.equal(Piedi.intestazioni()['X-Client-Id'], Piedi.CLIENTE);
});

test('la bici usa lo stesso servizio con il profilo bicycle', () => {
  const corpo = JSON.parse(Piedi.corpoBici([11.300004, 44.500004], [11.310006, 44.510007]));
  assert.equal(corpo.costing, 'bicycle');
  assert.deepEqual(corpo.locations[0], { lat: 44.500004, lon: 11.300004 });
  assert.equal(Piedi.corpoBici([11.3, 44.5], [11.31, 44.51]), Piedi.corpoProfilo([11.3, 44.5], [11.31, 44.51], 'bicycle'));
});

test('chiave di cache stabile e coerente con le coordinate', () => {
  const da = [11.3, 44.5];
  const a = [11.31, 44.51];
  assert.equal(Piedi.chiave(da, a), '11.30000,44.50000|11.31000,44.51000');
  assert.equal(Piedi.chiave(da, a), Piedi.chiave(da, a));
  assert.notEqual(Piedi.chiave(da, a), Piedi.chiave(a, da));
});

test('risposta Valhalla: decodifica la polyline a precisione 6 in [lon, lat]', () => {
  const attese = [[11.3, 44.5], [11.305, 44.502], [11.31, 44.51]];
  const shape = codifica(attese, 6);
  const dati = { trip: { legs: [{ shape: shape }] } };
  const coordinate = Piedi.geometriaRisposta(dati);
  assert.equal(coordinate.length, 3);
  coordinate.forEach((punto, indice) => {
    assert.equal(Number(punto[0].toFixed(5)), attese[indice][0]);
    assert.equal(Number(punto[1].toFixed(5)), attese[indice][1]);
  });
  // Una gamba vuota o una risposta senza trip non inventano un percorso.
  assert.equal(Piedi.geometriaRisposta({ trip: { legs: [] } }), null);
  assert.equal(Piedi.geometriaRisposta({ trip: { legs: [{ shape: '' }] } }), null);
  assert.equal(Piedi.geometriaRisposta({ trip: { legs: [{ shape: codifica([[11.3, 44.5]], 6) }] } }), null);
  assert.equal(Piedi.geometriaRisposta(null), null);
});

test('lunghezza e validità: scarta geometrie assurde o incomplete', () => {
  const vicini = [[11.3, 44.5], [11.31, 44.51]];
  assert.ok(Piedi.lunghezza(vicini) > 1300 && Piedi.lunghezza(vicini) < 1500);
  assert.equal(Piedi.valida(vicini, 2500), true);
  assert.equal(Piedi.valida(vicini, 1000), false);
  assert.equal(Piedi.valida([[11.3, 44.5]], 2500), false);
  assert.equal(Piedi.valida(null, 2500), false);
  assert.equal(Piedi.lunghezza([[11.3, 44.5]]), 0);
});
