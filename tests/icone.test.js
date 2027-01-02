'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Icone = require('../icone');

const radice = path.join(__dirname, '..');

test('tutte le icone UI sono Lucide inline e non Material', () => {
  const richieste = [
    'x', 'arrow-up-down', 'credit-card', 'crosshair', 'locate-fixed', 'maximize',
    'bus-front', 'train-front', 'navigation', 'map-pin', 'map-pin-pieno', 'footprints',
    'accessibility', 'eye', 'ear', 'sparkles', 'circle-check', 'circle-x', 'circle-help', 'volume-2', 'volume-x',
    'bike',
    'share-2', 'refresh-cw', 'info', 'chevron-down', 'chevron-left', 'chevron-right',
    'triangle-alert', 'clock', 'plus', 'pencil', 'person-standing', 'house', 'briefcase',
    'bell', 'bell-off', 'flag', 'mic', 'arrow-up', 'arrow-down', 'map', 'trash-2',
    'menu', 'search', 'arrow-left', 'minus', 'compass', 'settings', 'layers', 'monitor',
    'circle-alert', 'vibrate', 'type', 'moon', 'contrast', 'book-type', 'list', 'box',
    'grid-3x3', 'route', 'route-off', 'activity', 'newspaper', 'shield-check', 'download',
    'upload', 'rotate-cw', 'arrow-down-to-line', 'sliders-horizontal', 'languages', 'check', 'star',
    'sun', 'cloud-sun', 'cloud', 'cloud-fog', 'cloud-rain', 'cloud-snow', 'cloud-lightning',
    'zap', 'droplet', 'plug', 'leaf', 'flame', 'fuel'
  ];
  assert.deepEqual(richieste.sort(), Icone.nomi.slice().sort());
  richieste.forEach((nome) => {
    const html = Icone.svg(nome, 18);
    assert.match(html, /class="lucide lucide-/);
    assert.match(html, /viewBox="0 0 24 24"/);
    assert.match(html, /fill="none"/);
    assert.doesNotMatch(html, /material/i);
  });
});

test('camminare e accessibilità hanno icone distinte', () => {
  const piedi = Icone.svg('footprints', 16);
  const accessibile = Icone.svg('accessibility', 16);
  assert.match(piedi, /lucide-footprints/);
  assert.match(accessibile, /lucide-accessibility/);
  assert.notEqual(piedi, accessibile);
});

test('dimensioni e classi aggiuntive vengono rispettate', () => {
  const html = Icone.svg('chevron-right', 18, 'voce-freccia');
  assert.match(html, /width="18"/);
  assert.match(html, /class="lucide lucide-chevron-right voce-freccia"/);
  assert.throws(() => Icone.svg('icona-inesistente'), /sconosciuta/);
});

test('i tratti sono normalizzati per l’animazione «path»', () => {
  // animate-ui disegna i tratti con pathLength+stroke-dashoffset: pathLength="1"
  // rende la stessa animazione valida per ogni icona, corta o lunga che sia.
  const html = Icone.svg('refresh-cw', 20);
  assert.equal((html.match(/pathLength="1"/g) || []).length, 4);
  assert.doesNotMatch(Icone.svg('chevron-down', 20), /path pathLength="1" pathLength/);
});

test('il pin della mappa usa la variante piena Lucide', () => {
  const html = Icone.svg('map-pin-pieno', 34, '', { fill: '#C1121F', stroke: '#fff', strokeWidth: 1.3 });
  assert.match(html, /width="34"/);
  assert.match(html, /fill="#C1121F"/);
  assert.match(html, /stroke="#fff"/);
  assert.match(html, /stroke-width="1.3"/);
  assert.match(html, /fill="#fff"/);
});

test('l’involucro React non contiene SVG a mano: li rende tutti il componente Icona', () => {
  const shell = fs.readFileSync(path.join(radice, 'src', 'app', 'Shell.jsx'), 'utf8');
  assert.doesNotMatch(shell, /<svg/i);
  const segnaposto = [...shell.matchAll(/<Icona [^>]*nome="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(segnaposto.length, 81);
  segnaposto.forEach((nome) => {
    assert.ok(Icone.nomi.includes(nome), 'icona sconosciuta in Shell.jsx: ' + nome);
  });
});

test('app.js non disegna icone SVG a mano', () => {
  const app = fs.readFileSync(path.join(radice, 'app.js'), 'utf8');
  assert.doesNotMatch(app, /<svg/i);
  assert.match(app, /Icone\.svg\('check', 22/);
  // La stella degli avvisi tenuti ora è disegnata dal componente React Icona.
  const elenco = fs.readFileSync(path.join(radice, 'src', 'pannelli', 'ElencoAvvisi.jsx'), 'utf8');
  assert.match(elenco, /<Icona\s+nome="star"\s+dim=\{18\}/);
});
