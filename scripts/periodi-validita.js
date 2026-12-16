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

/**
 * Riscrive nel file solo la chiave indicata, lasciando le altre com'erano.
 * Restituisce true se il file è cambiato. Lo usano gli import quando il PDF
 * dichiara un'edizione più recente di quella salvata.
 */
function aggiorna(chiave, periodo, percorso) {
  const file = percorso || FILE;
  if (!CHIAVI.includes(chiave)) throw new Error('periodi-validita: chiave sconosciuta ' + chiave);
  const dati = carica(file);
  const inizio = numeroDaData(periodo && periodo.inizio);
  const fine = numeroDaData(periodo && periodo.fine);
  if (!inizio || !fine) {
    throw new Error('periodi-validita: date non valide per ' + chiave);
  }
  if (dati[chiave].inizio === inizio && dati[chiave].fine === fine) return false;
  dati[chiave] = { inizio: inizio, fine: fine };
  fs.writeFileSync(file, JSON.stringify(dati, null, 2) + '\n');
  return true;
}

const PERIODI = carica();

module.exports = { FILE, CHIAVI, carica, aggiorna, periodi: PERIODI };
