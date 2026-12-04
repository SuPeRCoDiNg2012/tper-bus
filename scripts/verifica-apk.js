#!/usr/bin/env node
'use strict';

/**
 * verifica-apk.js
 *
 * L'app Android incorpora una copia del dataset dentro `app playstore/www` e
 * poi in `android/app/src/main/assets/public`. Quella copia invecchia senza
 * che nessuno lo segnali. Questo script confronta `aggiornato` e la versione
 * del manifesto con quelli di `data/`: se sono diversi, l'APK va risincronizzato
 * e ricompilato.
 *
 * Non fa fallire nulla di default: le cartelle generate possono non esistere
 * in un checkout pulito. Con `--strict` esce 1 quando una copia c'è ma è
 * vecchia, così può diventare un passo di verifica locale o di CI.
 *
 * USO
 *   npm run verifica-apk
 *   npm run verifica-apk -- --strict
 */

const fs = require('fs');
const path = require('path');

const RADICE = path.join(__dirname, '..');
const COPIE = [
  path.join(RADICE, 'app playstore', 'www', 'data'),
  path.join(RADICE, 'app playstore', 'android', 'app', 'src', 'main', 'assets', 'public', 'data')
];

function leggiJSON(percorso) {
  try {
    return JSON.parse(fs.readFileSync(percorso, 'utf8'));
  } catch (errore) {
    return null;
  }
}

/** Confronta una copia con il dataset del repository. */
function confronta(sorgente, copia) {
  if (!copia) return { stato: 'assente', motivo: 'copia non sincronizzata' };
  if (!copia.orari) return { stato: 'incompleta', motivo: 'orari.json mancante o illeggibile' };
  if (!sorgente || !sorgente.orari) return { stato: 'errore', motivo: 'dataset del repository illeggibile' };
  if (copia.versione && sorgente.versione && copia.versione !== sorgente.versione) {
    return {
      stato: 'vecchia',
      motivo: 'versione ' + copia.versione + ', attesa ' + sorgente.versione
    };
  }
  if (copia.orari.aggiornato !== sorgente.orari.aggiornato) {
    return {
      stato: 'vecchia',
      motivo: 'orari aggiornati al ' + (copia.orari.aggiornato || '—') +
        ', attesi al ' + (sorgente.orari.aggiornato || '—')
    };
  }
  return { stato: 'ok', motivo: 'allineata (' + (copia.orari.aggiornato || '—') + ')' };
}

function leggiCopia(cartella) {
  const orari = leggiJSON(path.join(cartella, 'orari.json'));
  if (!orari) return null;
  const versione = leggiJSON(path.join(cartella, 'versione.json'));
  return { orari: orari, versione: versione && versione.versione ? versione.versione : null };
}

function main() {
  const strict = process.argv.includes('--strict');
  const sorgente = {
    orari: leggiJSON(path.join(RADICE, 'data', 'orari.json')),
    versione: (leggiJSON(path.join(RADICE, 'data', 'versione.json')) || {}).versione || null
  };
  let vecchie = 0;
  COPIE.forEach((cartella) => {
    const esito = confronta(sorgente, leggiCopia(cartella));
    console.log(path.relative(RADICE, cartella) + ': ' + esito.stato + ' · ' + esito.motivo);
    if (esito.stato === 'vecchia' || esito.stato === 'incompleta') vecchie += 1;
  });
  if (vecchie && strict) {
    console.error('\nLa copia Android è indietro: esegui `npm run sync` in «app playstore» e ricompila.');
    process.exitCode = 1;
  }
}

module.exports = { COPIE, confronta, leggiCopia };

if (require.main === module) {
  try {
    main();
  } catch (errore) {
    console.error('verifica apk: ' + (errore && errore.message ? errore.message : errore));
    process.exitCode = 1;
  }
}
