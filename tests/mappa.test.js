'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Utilita = require('../utilita');

function rettangoloMarker(punto, pos, lato) {
  const dimensione = lato || 30;
  const x = punto.x + pos.dx;
  const y = punto.y + pos.dy;
  return { x1: x - dimensione / 2, y1: y - dimensione / 2, x2: x + dimensione / 2, y2: y + dimensione / 2 };
}

function rettangoloEtichetta(punto, pos, compatta) {
  const w = compatta ? (punto.larghezzaCompatta || punto.larghezza) : punto.larghezza;
  const h = compatta ? (punto.altezzaCompatta || punto.altezza) : punto.altezza;
  const mx = punto.x + pos.dx;
  const my = punto.y + pos.dy;
  const spazio = 4;
  if (pos.lato === 'sopra') return { x1: mx - w / 2, y1: my - 15 - spazio - h, x2: mx + w / 2, y2: my - 15 - spazio };
  if (pos.lato === 'sotto') return { x1: mx - w / 2, y1: my + 15 + spazio, x2: mx + w / 2, y2: my + 15 + spazio + h };
  if (pos.lato === 'destra') return { x1: mx + 15 + spazio, y1: my - h / 2, x2: mx + 15 + spazio + w, y2: my + h / 2 };
  return { x1: mx - 15 - spazio - w, y1: my - h / 2, x2: mx - 15 - spazio, y2: my + h / 2 };
}

function siSovrappongono(a, b) {
  return Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1) > 0.01 &&
    Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1) > 0.01;
}

test('due bus vicini si separano e le etichette non si coprono', () => {
  const punti = [
    { x: 100, y: 100, larghezza: 120, altezza: 33, larghezzaCompatta: 80, altezzaCompatta: 21 },
    { x: 103, y: 101, larghezza: 120, altezza: 33, larghezzaCompatta: 80, altezzaCompatta: 21 }
  ];
  const esito = Utilita.disponiBus(punti, { larghezza: 390, altezza: 844 });
  assert.equal(esito.length, 2);
  const markerA = rettangoloMarker(punti[0], esito[0]);
  const markerB = rettangoloMarker(punti[1], esito[1]);
  assert.equal(siSovrappongono(markerA, markerB), false, 'i due marker devono restare distinti');
  const tagA = rettangoloEtichetta(punti[0], esito[0], esito[0].compatta);
  const tagB = rettangoloEtichetta(punti[1], esito[1], esito[1].compatta);
  assert.equal(siSovrappongono(tagA, tagB), false, 'le due etichette non devono accavallarsi');
  assert.equal(siSovrappongono(tagA, markerB), false);
  assert.equal(siSovrappongono(tagB, markerA), false);
});

test('un gruppo di bus sulla stessa fermata resta leggibile e dentro la mappa', () => {
  const punti = Array.from({ length: 10 }, () => ({
    x: 195, y: 400, larghezza: 120, altezza: 33, larghezzaCompatta: 80, altezzaCompatta: 21
  }));
  const esito = Utilita.disponiBus(punti, { larghezza: 390, altezza: 844 });
  const marker = punti.map((p, i) => rettangoloMarker(p, esito[i]));
  const tag = punti.map((p, i) => rettangoloEtichetta(p, esito[i], esito[i].compatta));
  for (let a = 0; a < punti.length; a += 1) {
    assert.ok(tag[a].x1 >= 4 && tag[a].x2 <= 386, 'etichetta fuori orizzontalmente');
    assert.ok(tag[a].y1 >= 4 && tag[a].y2 <= 840, 'etichetta fuori verticalmente');
    for (let b = a + 1; b < punti.length; b += 1) {
      assert.equal(siSovrappongono(marker[a], marker[b]), false, 'marker ' + a + ' e ' + b + ' si coprono');
      assert.equal(siSovrappongono(tag[a], tag[b]), false, 'etichette ' + a + ' e ' + b + ' si accavallano');
    }
  }
});

test('un marker vicino non viene travolto dallo spostamento del gruppo', () => {
  const punti = Array.from({ length: 6 }, () => ({
    x: 195, y: 400, larghezza: 120, altezza: 33, larghezzaCompatta: 80, altezzaCompatta: 21
  }));
  punti.push({ x: 195, y: 490, larghezza: 120, altezza: 33, larghezzaCompatta: 80, altezzaCompatta: 21 });
  const esito = Utilita.disponiBus(punti, { larghezza: 390, altezza: 844 });
  const marker = punti.map((p, i) => rettangoloMarker(p, esito[i]));
  const tag = punti.map((p, i) => rettangoloEtichetta(p, esito[i], esito[i].compatta));
  for (let a = 0; a < punti.length; a += 1) {
    for (let b = a + 1; b < punti.length; b += 1) {
      assert.equal(siSovrappongono(marker[a], marker[b]), false, 'marker ' + a + ' e ' + b + ' si coprono');
      assert.equal(siSovrappongono(tag[a], tag[b]), false, 'etichette ' + a + ' e ' + b + ' si accavallano');
    }
  }
});

test('le etichette di marker vicini ma distinti scelgono lati liberi', () => {
  const punti = [
    { x: 100, y: 100, larghezza: 120, altezza: 33, larghezzaCompatta: 80, altezzaCompatta: 21 },
    { x: 180, y: 100, larghezza: 120, altezza: 33, larghezzaCompatta: 80, altezzaCompatta: 21 }
  ];
  const esito = Utilita.disponiBus(punti, { larghezza: 390, altezza: 844 });
  assert.equal(esito[0].dx, 0);
  assert.equal(esito[0].dy, 0);
  assert.equal(esito[1].dx, 0);
  assert.equal(esito[1].dy, 0);
  assert.equal(esito[0].lato, 'sopra');
  assert.equal(esito[1].lato, 'sotto');
  const tagA = rettangoloEtichetta(punti[0], esito[0], esito[0].compatta);
  const tagB = rettangoloEtichetta(punti[1], esito[1], esito[1].compatta);
  assert.equal(siSovrappongono(tagA, tagB), false);
});

test('al bordo destro l’etichetta del gruppo va a sinistra', () => {
  const punti = [
    { x: 360, y: 300, larghezza: 120, altezza: 33, larghezzaCompatta: 80, altezzaCompatta: 21 },
    { x: 363, y: 303, larghezza: 120, altezza: 33, larghezzaCompatta: 80, altezzaCompatta: 21 }
  ];
  const esito = Utilita.disponiBus(punti, { larghezza: 390, altezza: 844 });
  assert.deepEqual(esito.map((v) => v.lato), ['sinistra', 'sinistra']);
  esito.forEach((pos, i) => {
    const tag = rettangoloEtichetta(punti[i], pos, pos.compatta);
    assert.ok(tag.x1 >= 4 && tag.x2 <= 386);
    assert.ok(tag.y1 >= 4 && tag.y2 <= 840);
  });
});

test('se l’etichetta piena non ci sta passa alla forma compatta', () => {
  const punti = Array.from({ length: 3 }, () => ({
    x: 195, y: 400, larghezza: 500, altezza: 33, larghezzaCompatta: 70, altezzaCompatta: 21
  }));
  const esito = Utilita.disponiBus(punti, { larghezza: 390, altezza: 844 });
  assert.ok(esito.every((v) => v.compatta === true));
  const tag = punti.map((p, i) => rettangoloEtichetta(p, esito[i], esito[i].compatta));
  for (let a = 0; a < tag.length; a += 1) {
    assert.ok(tag[a].x1 >= 4 && tag[a].x2 <= 386);
    for (let b = a + 1; b < tag.length; b += 1) {
      assert.equal(siSovrappongono(tag[a], tag[b]), false);
    }
  }
});

test('l’app usa il disposizione dei marker e i lati dell’etichetta', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'src', 'app', 'app.css'), 'utf8');
  const app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  assert.match(app, /Utilita\.disponiBus\(/);
  assert.match(app, /marker\.setOffset\(/);
  assert.match(css, /\.bus-mappa-tag\[data-lato="destra"\]/);
  assert.match(css, /\.bus-mappa-tag\[data-lato="sinistra"\]/);
  assert.match(css, /\.bus-mappa-tag\[data-lato="sotto"\]/);
  assert.match(css, /\.bus-mappa-tag\.compatta \.bus-mappa-dest\{display:none;\}/);
});

test('i marker dei bus restano ancorati alla mappa durante lo zoom', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'src', 'app', 'app.css'), 'utf8');
  const regola = css.match(/\.bus-mappa\{([^}]*)\}/);
  assert.ok(regola, 'manca la regola .bus-mappa');
  assert.match(regola[1], /position:absolute/,
    'un marker position:relative scivola rispetto alla mappa quando cambia lo zoom');
  assert.doesNotMatch(regola[1], /position:relative/);
  assert.match(regola[1], /top:0/);
  assert.match(regola[1], /left:0/);
});

test('i marker con GPS BusOne si distinguono da quelli stimati, senza sigla', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'src', 'app', 'app.css'), 'utf8');
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.match(css, /\.bus-mappa\.gps \.bus-mappa-punto\{/);
  // Sul bus restano linea, minuti e direzione: la sigla GPS era testo in più.
  assert.doesNotMatch(css, /\.bus-mappa-gps\{/);
  assert.match(html, /<script src="\.\/busone\.js" defer><\/script>/);
});
