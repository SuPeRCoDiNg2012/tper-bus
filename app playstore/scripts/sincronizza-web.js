#!/usr/bin/env node
/**
 * Copia nel progetto Android solo gli asset web necessari all'app.
 *
 * La cartella `www` è generata: non va modificata a mano. Dopo la copia,
 * `cap sync android` porta gli stessi file dentro il progetto nativo.
 *
 * Uso:
 *   node scripts/sincronizza-web.js
 *
 * Se il progetto web non è nella posizione standard, indica la cartella:
 *   APP_WEB_DIR=/percorso/tper-zone-calc node scripts/sincronizza-web.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const radice = path.resolve(__dirname, '..');
const sorgente = path.resolve(process.env.APP_WEB_DIR || path.join(radice, '..'));
const destinazione = path.join(radice, 'www');

const FILE = [
  'index.html',
  'app.min.js',
  'app.js',
  'push.js',
  'stato-servizi.js',
  'deviazioni.js',
  'mappa-cache.js',
  'treni-live.js',
  'busone.js',
  'routing.js',
  'indirizzi.js',
  'pluscode.js',
  'intelligenza.js',
  'linee.js',
  'posizioni.js',
  'icone.js',
  'vista-percorso.js',
  'tariffe.js',
  'piedi.js',
  'utilita.js',
  'lingua.js',
  'manifest.json',
  'sw.js',
  'legale.css',
  'privacy.html',
  'termini.html',
  'cookie.html',
  'note-legali.html',
  'changelog.html'
];
const CARTELLE = ['icons', 'data', 'vendor'];

function main() {
  if (!fs.existsSync(sorgente)) {
    throw new Error('Cartella web non trovata: ' + sorgente);
  }
  fs.rmSync(destinazione, { recursive: true, force: true });
  fs.mkdirSync(destinazione, { recursive: true });

  for (const nome of FILE) {
    const file = path.join(sorgente, nome);
    if (!fs.existsSync(file)) throw new Error('File web mancante: ' + file);
    fs.copyFileSync(file, path.join(destinazione, nome));
  }
  for (const cartella of CARTELLE) {
    const origine = path.join(sorgente, cartella);
    if (!fs.existsSync(origine)) throw new Error('Cartella web mancante: ' + origine);
    fs.cpSync(origine, path.join(destinazione, cartella), { recursive: true });
  }

  // Android rifiuta il merge tra orari.json e orari.json.gz (e tracciati):
  // usa il JSON non compresso, che è già il fallback dell'app. Il file .gz
  // resta nella PWA web e non viene incorporato nell'APK.
  for (const nome of ['orari.json.gz', 'tracciati.json.gz']) {
    fs.rmSync(path.join(destinazione, 'data', nome), { force: true });
  }

  const conteggio = FILE.length + CARTELLE.length;
  console.log('Asset web copiati in ' + path.relative(radice, destinazione) + ' (' + conteggio + ' voci).');
}

try {
  main();
} catch (errore) {
  console.error(errore.message);
  process.exitCode = 1;
}
