'use strict';

/* app.min.js: bundle del motore dell'app (app.js + moduli ESM) generato da
 * Vite. Il risultato si committa perché GitHub Pages e Vercel servono la root
 * così com'è, senza build in produzione. In testa porta l'impronta di app.js:
 * tests/minificato.test.js fallisce se il bundle resta indietro. */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const radice = path.join(__dirname, '..');
const sorgente = path.join(radice, 'app.js');
const destinazione = path.join(radice, 'app.min.js');

function impronta(codice) {
  return crypto.createHash('sha256').update(codice).digest('hex').slice(0, 16);
}

async function main() {
  const { build } = await import('vite');
  await build({
    root: radice,
    configFile: path.join(radice, 'vite.engine.config.mjs'),
    logLevel: 'warn'
  });
  const codice = fs.readFileSync(sorgente, 'utf8');
  const firma = impronta(codice);
  const temporaneo = path.join(radice, '.tmp-motore', 'app.min.js');
  const bundle = fs.readFileSync(temporaneo, 'utf8');
  fs.rmSync(path.join(radice, '.tmp-motore'), { recursive: true, force: true });
  const testa = '/* app.min.js — generato da app.js con `npm run minifica`. Non modificare a mano.\n' +
    ' * app.js: ' + Buffer.byteLength(codice) + ' byte, impronta ' + firma + '.\n' +
    ' * app.min.js: ' + Buffer.byteLength(bundle) + ' byte. */\n';
  fs.writeFileSync(destinazione, testa + bundle);
  console.log('app.js      ' + Buffer.byteLength(codice) + ' byte · impronta ' + firma);
  console.log('app.min.js  ' + Buffer.byteLength(testa + bundle) + ' byte');
}

main().catch((errore) => {
  console.error('minifica fallita:', errore && errore.message ? errore.message : errore);
  process.exitCode = 1;
});
