#!/usr/bin/env node
/**
 * verifica-bundle-ui.js
 *
 * Controlla che i bundle attesi dell'app esistano e non siano vuoti.
 * I config Vite scrivono tutti in ui/ con emptyOutDir: false: questo controllo
 * si esegue alla fine di `npm run build:ui` (e da solo con
 * `npm run verifica-bundle`) per accorgersi subito se un passo ha cancellato o
 * saltato un bundle.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const radice = path.join(__dirname, '..');
const attesi = [
  'ui/admin.js',
  'ui/admin.css',
  'ui/legale.js',
  'ui/legale.css',
  'ui/changelog.js',
  'ui/changelog.css',
  'ui/pannelli.js',
  'ui/pannelli.css',
  'ui/lingua.js',
  'ui/app.js',
  'ui/app.css',
  'app.min.js'
];

const mancanti = [];
const vuoti = [];

for (const relativo of attesi) {
  const assoluto = path.join(radice, relativo);
  let info;
  try {
    info = fs.statSync(assoluto);
  } catch (errore) {
    mancanti.push(relativo);
    continue;
  }
  if (!info.isFile() || info.size === 0) vuoti.push(relativo);
}

if (mancanti.length || vuoti.length) {
  console.error('Controllo bundle UI fallito:');
  for (const file of mancanti) console.error('  manca: ' + file);
  for (const file of vuoti) console.error('  vuoto: ' + file);
  console.error('Esegui `npm run build:ui` e riprova.');
  process.exit(1);
}

console.log('Bundle UI ok (' + attesi.length + ' file presenti): ' + attesi.join(', '));
