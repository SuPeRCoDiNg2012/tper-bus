#!/usr/bin/env node
/**
 * verifica-budget.js
 *
 * Budget di prestazioni dei file che l'app scarica all'avvio. I limiti sono
 * in byte gzip: lasciano margine per piccole aggiunte, ma bloccano una crescita
 * invisibile di React, pannelli o motore. Fa parte di `npm run build:ui`.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const radice = path.join(__dirname, '..');

const BUDGET = [
  { file: 'ui/app.js', gzip: 190000, nota: 'involucro React, viste e pannelli' },
  { file: 'ui/pannelli.js', gzip: 2048, nota: 'wrapper storico di window.Pannelli' },
  { file: 'ui/app.css', gzip: 32000, nota: 'foglio di stile dell’app' },
  { file: 'ui/pannelli.css', gzip: 10000, nota: 'Tailwind e utility dei pannelli' },
  { file: 'app.min.js', gzip: 195000, nota: 'motore dell’app' }
];
const BUDGET_JS_AVVIO = 365000;

const misure = new Map();
const errori = [];

for (const voce of BUDGET) {
  const assoluto = path.join(radice, voce.file);
  let dati;
  try {
    dati = fs.readFileSync(assoluto);
  } catch (errore) {
    errori.push('manca ' + voce.file + ' (esegui `npm run build:ui`)');
    continue;
  }
  const gzip = zlib.gzipSync(dati, { level: 9 }).length;
  misure.set(voce.file, gzip);
  if (gzip > voce.gzip) {
    errori.push(voce.file + ': ' + gzip + ' B gzip > budget ' + voce.gzip + ' B (' + voce.nota + ')');
  }
}

const jsAvvio = ['ui/app.js', 'ui/pannelli.js', 'app.min.js']
  .map((nome) => misure.get(nome))
  .filter((valore) => typeof valore === 'number')
  .reduce((somma, valore) => somma + valore, 0);
if (jsAvvio > BUDGET_JS_AVVIO) {
  errori.push('JavaScript di avvio: ' + jsAvvio + ' B gzip > budget ' + BUDGET_JS_AVVIO + ' B');
}

if (errori.length) {
  console.error('Budget prestazioni superato:');
  errori.forEach((errore) => console.error('  ' + errore));
  process.exit(1);
}

console.log('Budget prestazioni ok: ' + BUDGET.map((voce) =>
  voce.file + ' ' + misure.get(voce.file) + '/' + voce.gzip + ' B gzip'
).join(', ') + '; JS avvio ' + jsAvvio + '/' + BUDGET_JS_AVVIO + ' B gzip');
