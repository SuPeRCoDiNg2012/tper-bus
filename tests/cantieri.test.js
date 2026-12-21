'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Cantieri = require('../cantieri');
const Script = require('../scripts/aggiorna-cantieri');

function cantiere(extra) {
  return Object.assign({
    id: '1',
    lat: 44.4949,
    lon: 11.3426,
    indirizzo: 'Via Indipendenza 1',
    quartiere: 'Santo Stefano',
    stato: 'In corso',
    misura: 'Divieto di transito veicolare',
    descrizione: 'Lavori in strada',
    note: '',
    inizio: '2026-12-01',
    fine: '2026-12-31'
  }, extra || {});
}

test('cantieri: normalizza i campi ODS e riconosce una restrizione reale', () => {
  const voce = Cantieri.normalizzaCantiere({
    id: 6471,
    pinpoint: { lat: 44.5, lon: 11.35 },
    address: 'Via Test 1',
    neighborhood1: 'Navile',
    status: 'In corso',
    trafficchangesmeasure: '  Restringimenti della carreggiata  ',
    description: 'Lavori',
    effectivestartdate: '2026-10-05T22:00:00+00:00',
    effectiveenddate: '2026-12-30T23:00:00+00:00'
  });
  assert.equal(voce.id, '6471');
  assert.equal(voce.lat, 44.5);
  assert.equal(voce.lon, 11.35);
  assert.equal(voce.indirizzo, 'Via Test 1');
  assert.equal(voce.quartiere, 'Navile');
  assert.equal(voce.misura, 'Restringimenti della carreggiata');
  assert.equal(voce.restrizione, true);
  assert.equal(voce.inizio, '2026-10-05');
  assert.equal(voce.fine, '2026-12-30');
  assert.equal(Cantieri.normalizzaCantiere({ id: 7048, pinpoint: { lat: 44.5, lon: 11.35 }, trafficchangesmeasure: '' }).restrizione, false);
  assert.equal(Cantieri.normalizzaCantiere({ id: 9, pinpoint: {} }), null);
});

test('cantieri: filtro date e stato per cantieri attivi con restrizioni', () => {
  const oggi = '2026-12-20';
  assert.equal(Cantieri.inCorso(cantiere(), oggi), true);
  assert.equal(Cantieri.attivo(cantiere(), oggi), true);
  assert.equal(Cantieri.attivo(cantiere({ misura: '' }), oggi), false);
  assert.equal(Cantieri.attivo(cantiere({ inizio: '2026-12-21' }), oggi), false);
  assert.equal(Cantieri.attivo(cantiere({ fine: '2026-12-19' }), oggi), false);
  assert.equal(Cantieri.attivo(cantiere({ stato: 'Concluso' }), oggi), false);
  assert.equal(Cantieri.inCorso(cantiere({ misura: '' }), oggi), true);
  assert.equal(Cantieri.attivo(cantiere(), ''), true);
});

test('cantieri: distanza da una polilinea e raggio dei vicini', () => {
  const linea = [[11.34, 44.49], [11.36, 44.49]];
  // ~34 m a nord del segmento a 44.49 (1 grado di latitudine ≈ 110540 m).
  const vicino = cantiere({ id: '10', lon: 11.35, lat: 44.4903 });
  // ~111 m a nord: fuori dal raggio di 60 m.
  const lontano = cantiere({ id: '11', lon: 11.35, lat: 44.491 });
  // Senza restrizione: non deve comparire.
  const senza = cantiere({ id: '12', lon: 11.35, lat: 44.4901, misura: '' });
  const trovati = Cantieri.vicini(linea, [lontano, senza, vicino], { oggi: '2026-12-20' });
  assert.equal(trovati.length, 1);
  assert.equal(trovati[0].cantiere.id, '10');
  assert.ok(trovati[0].distanza > 25 && trovati[0].distanza < 45, String(trovati[0].distanza));
  assert.equal(Cantieri.vicini(linea, [lontano], { oggi: '2026-12-20', raggio: 200 }).length, 1);
  assert.equal(Cantieri.vicini(linea, [vicino], { oggi: '2026-12-20', raggio: 10 }).length, 0);
});

test('cantieri: la distanza considera il punto più vicino della linea, non solo gli estremi', () => {
  const linea = [[11.34, 44.49], [11.35, 44.495], [11.36, 44.49]];
  const mezzo = [11.35, 44.4952];
  const distanza = Cantieri.distanzaDaLinea(mezzo, linea);
  assert.ok(distanza > 15 && distanza < 30, String(distanza));
  assert.equal(Cantieri.distanzaDaLinea([11.36, 44.49], linea), 0);
  assert.equal(Cantieri.distanzaDaLinea([11.36, 44.49], []), Infinity);
});

test('cantieri: più geometrie (cammino e corsa) senza doppioni e con la distanza minore', () => {
  const cammino = [[11.34, 44.49], [11.36, 44.49]];
  const corsa = [[11.35, 44.49], [11.37, 44.49]];
  // Su entrambe le geometrie: una sola voce con la distanza minore (~22 m).
  const condiviso = cantiere({ id: '50', lon: 11.355, lat: 44.4902 });
  // Solo sulla corsa, sulla linea (0 m).
  const soloCorsa = cantiere({ id: '51', lon: 11.368, lat: 44.49 });
  const senza = cantiere({ id: '52', lon: 11.355, lat: 44.4902, misura: '' });
  const concluso = cantiere({ id: '53', lon: 11.355, lat: 44.4902, stato: 'Concluso' });
  const lontano = cantiere({ id: '54', lon: 11.5, lat: 44.49 });
  const trovati = Cantieri.viciniPerLinee([cammino, corsa, []], [condiviso, soloCorsa, senza, concluso, lontano], { oggi: '2026-12-21' });
  assert.deepEqual(trovati.map((voce) => voce.cantiere.id), ['51', '50']);
  assert.ok(trovati[1].distanza > 15 && trovati[1].distanza < 30, String(trovati[1].distanza));
  assert.equal(Cantieri.viciniPerLinee([cammino, corsa], [condiviso, soloCorsa], { oggi: '2026-12-21', max: 1 }).length, 1);
  assert.equal(Cantieri.viciniPerLinee([cammino], [condiviso, soloCorsa], { oggi: '2026-11-28', raggio: 10 }).length, 0);
  assert.deepEqual(Cantieri.viciniPerLinee([], [condiviso], { oggi: '2026-12-21' }), []);
  assert.deepEqual(Cantieri.viciniPerLinee(null, [condiviso], { oggi: '2026-12-21' }), []);
});

test('cantieri: cantieri attivi più vicini a una fermata con raggio e limite', () => {
  const fermata = { lat: 44.505145, lon: 11.342558 };
  // ~28 m a nord della fermata.
  const vicino = cantiere({ id: '30', lat: 44.5054, lon: 11.342558 });
  // ~150 m a nord: dentro il raggio della fermata (200 m).
  const medio = cantiere({ id: '31', lat: 44.5065, lon: 11.342558, misura: 'Senso unico alternato' });
  // ~590 m a nord: fuori dal raggio.
  const lontano = cantiere({ id: '32', lat: 44.5105, lon: 11.342558 });
  const senza = cantiere({ id: '33', lat: 44.5052, lon: 11.342558, misura: '' });
  const concluso = cantiere({ id: '34', lat: 44.5052, lon: 11.342558, stato: 'Concluso' });
  const scaduto = cantiere({ id: '35', lat: 44.5052, lon: 11.342558, fine: '2020-01-01' });
  const trovati = Cantieri.viciniAlPunto(fermata, [lontano, senza, concluso, scaduto, medio, vicino], { oggi: '2026-12-21' });
  assert.deepEqual(trovati.map((voce) => voce.cantiere.id), ['30', '31']);
  assert.ok(trovati[0].distanza > 15 && trovati[0].distanza < 45, String(trovati[0].distanza));
  assert.ok(trovati[1].distanza > 130 && trovati[1].distanza < 170, String(trovati[1].distanza));
  assert.equal(Cantieri.viciniAlPunto(fermata, [lontano], { oggi: '2026-12-21', raggio: 1000 }).length, 1);
  assert.equal(Cantieri.viciniAlPunto(fermata, [vicino, medio], { oggi: '2026-12-21', max: 1 }).length, 1);
  assert.equal(Cantieri.viciniAlPunto(fermata, [lontano], { oggi: '2026-12-21', raggio: 100 }).length, 0);
  const ods = { id: '40', pinpoint: { lat: 44.5052, lon: 11.342558 }, trafficchangesmeasure: 'Divieto di transito', effectivestartdate: '2026-01-01', effectiveenddate: '2026-12-31' };
  assert.equal(Cantieri.viciniAlPunto([11.342558, 44.505145], [ods], { oggi: '2026-12-21' })[0].cantiere.id, '40');
  assert.deepEqual(Cantieri.viciniAlPunto(null, [vicino], { oggi: '2026-12-21' }), []);
  assert.deepEqual(Cantieri.viciniAlPunto({ lat: 44.5 }, [vicino], { oggi: '2026-12-21' }), []);
});

test('cantieri: lo script ordina, deduplica e converte le date UTC in giorno locale', () => {
  const dati = Script.costruisci([
    { id: 20, pinpoint: { lat: 44.5, lon: 11.35 }, address: 'B', effectivestartdate: '2026-10-05T22:00:00+00:00' },
    { id: '10', pinpoint: { lat: 44.51, lon: 11.36 }, address: 'A', trafficchangesmeasure: 'Senso unico' },
    { id: '10', pinpoint: { lat: 44.51, lon: 11.36 }, address: 'duplicato' },
    { id: 30, pinpoint: { lat: 44.52, lon: 11.37 }, address: 'C', trafficchangesmeasure: 'Nessuna' }
  ], { oggi: '2026-12-20' });
  assert.equal(dati.schema, Cantieri.SCHEMA);
  assert.equal(dati.fonteUrl, Cantieri.FONTE_URL);
  assert.equal(dati.aggiornato, '2026-12-20');
  assert.deepEqual(dati.cantieri.map((voce) => voce.id), ['10', '20', '30']);
  assert.equal(dati.cantieri[1].inizio, '2026-10-06');
  assert.equal(Cantieri.normalizza(dati).cantieri.length, 3);
  assert.equal(Cantieri.normalizza(dati).cantieri[2].restrizione, false);
});

test('cantieri: un file vuoto o malformato non produce cantieri inventati', () => {
  const dati = Cantieri.normalizza({ schema: 1, cantieri: [{ id: 'x' }, null, { id: '2', lat: 44.5, lon: 11.3 }] });
  assert.equal(dati.cantieri.length, 1);
  assert.equal(dati.cantieri[0].restrizione, false);
  assert.deepEqual(Cantieri.normalizza(null).cantieri, []);
});
