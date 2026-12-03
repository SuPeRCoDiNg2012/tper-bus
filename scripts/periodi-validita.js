'use strict';

/**
 * periodi-validita.js
 *
 * Carica `scripts/periodi-validita.json`, l'unica fonte di verità dei periodi
 * di validità importati dai PDF (S2A, S1, SFM). Lo leggono anche
 * aggiungi-sfm.py e i controlli di scadenza, così le costanti non divergono
 * tra gli script.
 */

const fs = require('fs');
const path = require('path');
const { numeroDaData } = require('./freschezza');

const FILE = path.join(__dirname, 'periodi-validita.json');
const CHIAVI = ['S2A', 'S1', 'SFM'];

function carica(percorso) {
  const file = percorso || FILE;
  let dati;
  try {
    dati = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (errore) {
    throw new Error('periodi-validita.json non leggibile (' + file + '): ' + errore.message);
  }
  CHIAVI.forEach((chiave) => {
    const voce = dati && dati[chiave];
    if (!voce) throw new Error('periodi-validita.json: manca il periodo ' + chiave);
    const inizio = numeroDaData(voce.inizio);
    const fine = numeroDaData(voce.fine);
    if (!inizio || !fine) {
      throw new Error('periodi-validita.json: date non valide per ' + chiave +
        ' (' + voce.inizio + '–' + voce.fine + ')');
    }
    if (inizio > fine) {
      throw new Error('periodi-validita.json: ' + chiave + ' inizia dopo la fine');
    }
  });
  return dati;
}

const PERIODI = carica();

module.exports = { FILE, CHIAVI, carica, periodi: PERIODI };
