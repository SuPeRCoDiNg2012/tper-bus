'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Icone = require('../icone');

test('tutte le icone UI sono Lucide inline e non Material', () => {
  const richieste = [
    'x', 'arrow-up-down', 'credit-card', 'crosshair', 'locate-fixed', 'maximize',
    'bus-front', 'train-front', 'navigation', 'map-pin', 'map-pin-pieno', 'footprints',
    'accessibility', 'eye', 'ear', 'sparkles', 'circle-check', 'circle-x', 'circle-help', 'volume-2', 'volume-x',
    'bike',
    'share-2', 'refresh-cw', 'info', 'chevron-down', 'chevron-left', 'chevron-right',
    'triangle-alert', 'clock', 'plus', 'pencil', 'person-standing', 'house', 'briefcase',
    'bell', 'bell-off', 'flag', 'mic', 'arrow-up', 'arrow-down', 'map', 'trash-2',
    'sun', 'cloud-sun', 'cloud', 'cloud-fog', 'cloud-rain', 'cloud-snow', 'cloud-lightning'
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
