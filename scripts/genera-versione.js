#!/usr/bin/env node
'use strict';

/**
 * genera-versione.js
 *
 * Scrive `data/versione.json`: un manifesto piccolo e atomico del dataset
 * pubblicato. Contiene la versione (impronta dei file), la data del dataset,
 * lo SHA-256 e la dimensione di ogni file e i conteggi principali (fermate,
 * fermate con linee, corse, servizi, forme).
 *
 * Serve a due cose:
 *   - l'app fa una sola richiesta invece di due HEAD e sa subito se il
 *     dataset è cambiato;
 *   - può rifiutare un download troncato o mescolato confrontando i conteggi
 *     con quelli dichiarati dal manifesto.
 *
 * La versione è deterministica: cambia solo quando cambia il contenuto dei
 * file, non quando cambia la data di esecuzione. Il manifesto viene scritto
 * dalla pipeline dopo i controlli e prima dei test, così un dataset rifiutato
 * viene ripristinato insieme al vecchio manifesto.
 *
 * USO
 *   node scripts/genera-versione.js
 *   node scripts/genera-versione.js --data data --dry-run
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { dataOggi } = require('./freschezza');

const RADICE = path.join(__dirname, '..');
// La versione del dataset grande dipende solo dai file core: gli avvisi
// cambiano ogni giorno e non devono far riscaricare fermate e orari a tutti.
const FILE_CORE = [
  'fermate.json',
  'linee-per-fermata.json',
  'linee-colori.json',
  'orari.json',
  'orari.json.gz',
  'tracciati.json',
  'tracciati.json.gz',
  'treni-corse.json',
  'treni-rt.json'
];
const FILE = FILE_CORE.concat(['varianti-orari.json', 'avvisi.json', 'cantieri.json', 'rivendite.json', 'zone-30.json', 'traffico.json', 'accessibilita.json', 'indirizzi.json']);
const SCHEMA = 1;

/* ------------------------------------------------------------------ *
 * Funzioni pure (coperte da tests/genera-versione.test.js)
 * ------------------------------------------------------------------ */

function sha256(contenuto) {
  return crypto.createHash('sha256').update(contenuto).digest('hex');
}

/** Conteggi che l'app può verificare dopo il download. */
function conteggiDi(dataset) {
  const dati = dataset || {};
  const fermate = dati['fermate.json'];
  const linee = dati['linee-per-fermata.json'];
  const orari = dati['orari.json'];
  const tracciati = dati['tracciati.json'];
  const conteggi = {
    fermate: fermate && Array.isArray(fermate.fermate) ? fermate.fermate.length : null,
    fermateConLinee: linee && linee.linee ? Object.keys(linee.linee).length : null,
    linee: orari && Array.isArray(orari.linee) ? orari.linee.length : null,
    corse: orari && Array.isArray(orari.corse) ? orari.corse.length : null,
    servizi: orari && Array.isArray(orari.servizi) ? orari.servizi.length : null,
    forme: tracciati && Array.isArray(tracciati.forme) ? tracciati.forme.length : null
  };
  // I contratti leggeri sono opzionali nel dataset core: il manifesto non
  // deve inventare un conteggio quando il file non c'è (test e dataset vecchi).
  if (dati['avvisi.json'] && Array.isArray(dati['avvisi.json'].avvisi)) {
    conteggi.avvisi = dati['avvisi.json'].avvisi.length;
  }
  if (dati['accessibilita.json'] && Array.isArray(dati['accessibilita.json'].fermate)) {
    conteggi.accessibilita = dati['accessibilita.json'].fermate.length;
  }
  if (dati['cantieri.json'] && Array.isArray(dati['cantieri.json'].cantieri)) {
    conteggi.cantieri = dati['cantieri.json'].cantieri.length;
  }
  if (dati['rivendite.json'] && Array.isArray(dati['rivendite.json'].rivendite)) {
    conteggi.rivendite = dati['rivendite.json'].rivendite.length;
  }
  if (dati['zone-30.json'] && Array.isArray(dati['zone-30.json'].zone)) {
    conteggi.zone30 = dati['zone-30.json'].zone.length;
  }
  if (dati['traffico.json'] && Array.isArray(dati['traffico.json'].sensori)) {
    conteggi.sensoriTraffico = dati['traffico.json'].sensori.length;
  }
  if (dati['indirizzi.json'] && Array.isArray(dati['indirizzi.json'].vie)) {
    conteggi.vie = dati['indirizzi.json'].vie.length;
    conteggi.indirizzi = dati['indirizzi.json'].vie.reduce((totale, via) =>
      totale + (Array.isArray(via[3]) ? via[3].length : 0), 0);
  }
  return conteggi;
}

/** Versione stabile del dataset: dipende solo dai contenuti, non dall'ora. */
function versioneDi(file) {
  const righe = FILE_CORE.filter((nome) => file[nome])
    .sort()
    .map((nome) => nome + ':' + file[nome].sha256);
  return sha256(Buffer.from(righe.join('\n'))).slice(0, 32);
}

function versioneFile(file, nome) {
  return file && file[nome] ? file[nome].sha256.slice(0, 16) : null;
}

/**
 * Costruisce il manifesto da una mappa nome → Buffer. `data` è la data del
 * dataset (`orari.aggiornato`), non quella di esecuzione: così due run sullo
 * stesso contenuto producono lo stesso manifesto.
 */
function costruisci(buffer, opzioni) {
  const scelte = opzioni || {};
  const dataset = {};
  Object.keys(buffer || {}).forEach((nome) => {
    if (!nome.endsWith('.json') || nome.endsWith('.json.gz')) return;
    try {
      dataset[nome] = JSON.parse(String(buffer[nome]));
    } catch (errore) {
      throw new Error(nome + ' non è JSON valido: ' + errore.message);
    }
  });
  const file = {};
  FILE.forEach((nome) => {
    if (!buffer || !buffer[nome]) return;
    file[nome] = {
      sha256: sha256(buffer[nome]),
      byte: buffer[nome].length
    };
  });
  if (!file['fermate.json'] || !file['orari.json']) {
    throw new Error('servono almeno fermate.json e orari.json per il manifesto');
  }
  const orari = dataset['orari.json'] || {};
  const data = scelte.data || orari.aggiornato || dataOggi();
  const avvisi = dataset['avvisi.json'] || {};
  const accessibilita = dataset['accessibilita.json'] || {};
  const cantieri = dataset['cantieri.json'] || {};
  const rivendite = dataset['rivendite.json'] || {};
  const zone30 = dataset['zone-30.json'] || {};
  const traffico = dataset['traffico.json'] || {};
  const indirizzi = dataset['indirizzi.json'] || {};
  return {
    schema: SCHEMA,
    versione: versioneDi(file),
    data: data,
    gtfs: orari.gtfs || null,
    file: file,
    conteggi: conteggiDi(dataset),
    // Contratti leggeri, con una versione propria: la UI può accorgersi che
    // sono cambiati senza invalidare il dataset di fermate e orari.
    avvisi: {
      versione: versioneFile(file, 'avvisi.json'),
      aggiornato: avvisi.aggiornato || null,
      conteggi: avvisi.avvisi ? avvisi.avvisi.length : null
    },
    accessibilita: {
      versione: versioneFile(file, 'accessibilita.json'),
      aggiornato: accessibilita.aggiornato || null,
      conteggi: accessibilita.fermate ? accessibilita.fermate.length : null
    },
    cantieri: {
      versione: versioneFile(file, 'cantieri.json'),
      aggiornato: cantieri.aggiornato || null,
      conteggi: Array.isArray(cantieri.cantieri) ? cantieri.cantieri.length : null
    },
    rivendite: {
      versione: versioneFile(file, 'rivendite.json'),
      aggiornato: rivendite.aggiornato || null,
      conteggi: Array.isArray(rivendite.rivendite) ? rivendite.rivendite.length : null
    },
    zone30: {
      versione: versioneFile(file, 'zone-30.json'),
      aggiornato: zone30.aggiornato || null,
      conteggi: Array.isArray(zone30.zone) ? zone30.zone.length : null
    },
    traffico: {
      versione: versioneFile(file, 'traffico.json'),
      aggiornato: traffico.aggiornato || null,
      conteggi: Array.isArray(traffico.sensori) ? traffico.sensori.length : null
    },
    // L'indice indirizzi ha una versione propria: cambiarlo non deve far
    // riscaricare fermate e orari a tutti.
    indirizzi: {
      versione: versioneFile(file, 'indirizzi.json'),
      aggiornato: indirizzi.aggiornato || null,
      vie: Array.isArray(indirizzi.vie) ? indirizzi.vie.length : null,
      civici: Array.isArray(indirizzi.vie) ? indirizzi.vie.reduce((totale, via) =>
        totale + (Array.isArray(via[3]) ? via[3].length : 0), 0) : null
    }
  };
}

/** Legge i file del dataset da una cartella; i .gz restano byte grezzi. */
function leggiDataset(cartella) {
  const buffer = {};
  FILE.forEach((nome) => {
    const file = path.join(cartella, nome);
    if (fs.existsSync(file)) buffer[nome] = fs.readFileSync(file);
  });
  return buffer;
}

function scrivi(cartella, opzioni) {
  const scelte = opzioni || {};
  const manifesto = costruisci(leggiDataset(cartella), scelte);
  if (!scelte.dryRun) {
    fs.writeFileSync(path.join(cartella, 'versione.json'),
      JSON.stringify(manifesto, null, 2) + '\n');
  }
  return manifesto;
}

/* ------------------------------------------------------------------ *
 * CLI
 * ------------------------------------------------------------------ */

function main() {
  const argomenti = process.argv.slice(2);
  const indiceData = argomenti.indexOf('--data');
  const cartella = indiceData >= 0 && argomenti[indiceData + 1]
    ? path.resolve(argomenti[indiceData + 1])
    : path.join(RADICE, 'data');
  const dryRun = argomenti.includes('--dry-run');
  const manifesto = scrivi(cartella, { dryRun: dryRun });
  console.log((dryRun ? 'Manifesto (non scritto): ' : 'Scritto ' + path.join(cartella, 'versione.json') + ': ') +
    manifesto.versione);
  console.log('  data ' + manifesto.data + ' · fermate ' + manifesto.conteggi.fermate +
    ' · corse ' + manifesto.conteggi.corse + ' · forme ' + manifesto.conteggi.forme +
    (manifesto.conteggi.indirizzi != null ? ' · indirizzi ' + manifesto.conteggi.indirizzi : ''));
  Object.keys(manifesto.file).forEach((nome) => {
    console.log('  ' + nome + ': ' + manifesto.file[nome].byte + ' byte, ' +
      manifesto.file[nome].sha256.slice(0, 12) + '…');
  });
}

module.exports = {
  FILE,
  FILE_CORE,
  SCHEMA,
  sha256,
  conteggiDi,
  versioneDi,
  costruisci,
  leggiDataset,
  scrivi
};

if (require.main === module) {
  try {
    main();
  } catch (errore) {
    console.error('genera versione: ' + (errore && errore.message ? errore.message : errore));
    process.exitCode = 1;
  }
}
