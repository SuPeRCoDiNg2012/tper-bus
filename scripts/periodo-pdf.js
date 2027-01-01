#!/usr/bin/env node
'use strict';

/**
 * periodo-pdf.js
 *
 * Legge la validità dichiarata dai PDF ufficiali S2A e S1 e la confronta con
 * `scripts/periodi-validita.json`. Senza `--scrivi` propone soltanto; con
 * `--scrivi` aggiorna S2A e S1, lasciando SFM invariato (i PDF SFMBO sono
 * multipli e restano manuali).
 *
 * Il periodo da solo non basta: `aggiungi-treni-locali.js` e `aggiungi-s1.js`
 * contengono fasce stagionali scritte a mano. Lo script elenca le date che
 * cadono fuori dal nuovo periodo, così si vede subito quali vanno riviste
 * prima di rilanciare la pipeline.
 *
 * USO
 *   npm run periodo-pdf
 *   npm run periodo-pdf -- --pdf-s2a .tmp-pdf/s2a.pdf --pdf-s1 .tmp-pdf/s1.pdf
 *   npm run periodo-pdf -- --scrivi
 */

const fs = require('fs');
const path = require('path');
const periodiValidita = require('./periodi-validita');
const { estraiValiditaPdf, testoPdf } = require('./scadenze');
const { scopriPdfTreni, PREDEFINITO: PDF_S2A_PREDEFINITO } = require('./url-pdf');
const { dataOggi, isoDaNumero, numeroDaData } = require('./freschezza');

const RADICE = path.join(__dirname, '..');
const FILE_PERIODI = path.join(__dirname, 'periodi-validita.json');
const PDF_S1_PREDEFINITO = 'https://www.sfmbo.it/Engine/RAServeFile.php/f/Orari/Orario_linea_S1A_Porretta_Bologna_Pianoro.pdf';
const UA = 'MuoviBologna/1.0 (periodo PDF)';
const FASCE = [
  { chiave: 'S2A', file: 'aggiungi-treni-locali.js' },
  { chiave: 'S1', file: 'aggiungi-s1.js' }
];

/* ------------------------------------------------------------------ *
 * Funzioni pure (coperte da tests/periodo-pdf.test.js)
 * ------------------------------------------------------------------ */

/** Tutte le date YYYYMMDD valide presenti in un testo, senza duplicati. */
function dateNelTesto(testo) {
  const trovate = [];
  const regex = /\b(20\d{2})(\d{2})(\d{2})\b/g;
  let match;
  while ((match = regex.exec(String(testo || '')))) {
    const numero = numeroDaData(match[0]);
    if (numero && !trovate.includes(numero)) trovate.push(numero);
  }
  return trovate.sort((a, b) => a - b);
}

/** Date scritte a mano negli script che cadono fuori dal periodo indicato. */
function dateFuoriPeriodo(testo, periodo) {
  if (!periodo) return [];
  return dateNelTesto(testo).filter((numero) => numero < periodo.inizio || numero > periodo.fine);
}

/**
 * Proposta di aggiornamento. `letti` è { S2A: {inizio, fine}, S1: ... }.
 * Non tocca SFM: i PDF SFMBO non sono letti da questo comando.
 */
function proposta(periodi, letti, opzioni) {
  const scelte = opzioni || {};
  const nuove = Object.assign({}, periodi);
  const avvisi = [];
  const errori = [];
  const durataMinima = scelte.durataMinima == null ? 120 : scelte.durataMinima;
  const durataMassima = scelte.durataMassima == null ? 400 : scelte.durataMassima;

  ['S2A', 'S1'].forEach((chiave) => {
    const letto = letti && letti[chiave];
    if (!letto) {
      errori.push(chiave + ': validità non riconosciuta nel PDF');
      return;
    }
    const giorni = Math.round(
      (Date.parse(isoDaNumero(letto.fine) + 'T00:00:00Z') -
        Date.parse(isoDaNumero(letto.inizio) + 'T00:00:00Z')) / 86400000
    );
    if (!Number.isFinite(giorni) || giorni < durataMinima || giorni > durataMassima) {
      errori.push(chiave + ': periodo inatteso ' + isoDaNumero(letto.inizio) +
        ' – ' + isoDaNumero(letto.fine) + ' (' + giorni + ' giorni)');
      return;
    }
    const vecchio = periodi[chiave];
    if (vecchio && letto.inizio < vecchio.inizio) {
      errori.push(chiave + ': il nuovo inizio ' + isoDaNumero(letto.inizio) +
        ' è precedente a quello attuale ' + isoDaNumero(vecchio.inizio));
      return;
    }
    nuove[chiave] = { inizio: letto.inizio, fine: letto.fine };
    if (vecchio && letto.fine <= vecchio.fine) {
      avvisi.push(chiave + ': la nuova fine ' + isoDaNumero(letto.fine) +
        ' non è successiva a quella attuale ' + isoDaNumero(vecchio.fine));
    }
  });

  if (nuove.SFM && nuove.S2A && nuove.S2A.fine !== nuove.SFM.fine) {
    avvisi.push('SFM resta valido fino al ' + isoDaNumero(nuove.SFM.fine) +
      ': aggiornalo a mano se i PDF SFMBO dichiarano un periodo diverso');
  }
  return { periodi: nuove, avvisi: avvisi, errori: errori };
}

/** Riepilogo leggibile della proposta e delle fasce da controllare. */
function riepilogo(periodi, proposto, fasce) {
  const righe = ['Periodi proposti:'];
  ['S2A', 'S1', 'SFM'].forEach((chiave) => {
    const prima = periodi[chiave];
    const dopo = proposto.periodi[chiave];
    const cambiato = prima && dopo && (prima.inizio !== dopo.inizio || prima.fine !== dopo.fine);
    righe.push('  ' + chiave + ': ' + (dopo ? isoDaNumero(dopo.inizio) + ' – ' + isoDaNumero(dopo.fine) : '—') +
      (cambiato ? '  (attuale ' + isoDaNumero(prima.inizio) + ' – ' + isoDaNumero(prima.fine) + ')' : ''));
  });
  if (fasce && fasce.length) {
    righe.push('', 'Fasce stagionali da verificare:');
    fasce.forEach((voce) => {
      righe.push('  ' + voce.file + ': ' + voce.date.map(isoDaNumero).join(', ') +
        ' cadono fuori dal nuovo periodo');
    });
  }
  if (proposto.avvisi.length) {
    righe.push('', 'Avvisi:');
    proposto.avvisi.forEach((avviso) => righe.push('  - ' + avviso));
  }
  if (proposto.errori.length) {
    righe.push('', 'Errori:');
    proposto.errori.forEach((errore) => righe.push('  - ' + errore));
  }
  return righe.join('\n');
}

/* ------------------------------------------------------------------ *
 * Download e CLI
 * ------------------------------------------------------------------ */

async function scarica(url, destinazione) {
  const risposta = await fetch(url, {
    headers: { 'User-Agent': UA, Accept: 'application/pdf,*/*' },
    redirect: 'follow',
    signal: AbortSignal.timeout(90000)
  });
  if (!risposta.ok) throw new Error('HTTP ' + risposta.status + ' su ' + url);
  const dati = Buffer.from(await risposta.arrayBuffer());
  if (dati.length < 10000 || dati.slice(0, 4).toString() !== '%PDF') {
    throw new Error('la risposta non è un PDF (' + dati.length + ' byte)');
  }
  fs.mkdirSync(path.dirname(destinazione), { recursive: true });
  fs.writeFileSync(destinazione, dati);
  return destinazione;
}

function argomenti(elenco) {
  const risultato = {};
  for (let i = 0; i < elenco.length; i += 1) {
    const voce = elenco[i];
    if (!voce.startsWith('--')) continue;
    const chiave = voce.slice(2);
    const successivo = elenco[i + 1];
    if (successivo !== undefined && !successivo.startsWith('--')) {
      risultato[chiave] = successivo;
      i += 1;
    } else {
      risultato[chiave] = true;
    }
  }
  return risultato;
}

async function main() {
  const args = argomenti(process.argv.slice(2));
  const oggi = args.oggi || dataOggi();
  let pdfS2A = args['pdf-s2a'];
  let pdfS1 = args['pdf-s1'];

  if (!pdfS2A || !pdfS1) {
    const scoperta = await scopriPdfTreni({ oggi: oggi });
    if (!pdfS2A) {
      const file = path.join(RADICE, '.tmp-pdf', 's2a-periodo.pdf');
      await scarica(scoperta.url, file);
      pdfS2A = file;
      console.log('PDF S2A: ' + scoperta.url);
    }
    if (!pdfS1) {
      const file = path.join(RADICE, '.tmp-pdf', 's1-periodo.pdf');
      await scarica(PDF_S1_PREDEFINITO, file);
      pdfS1 = file;
    }
  }

  const testi = {
    S2A: testoPdf(path.resolve(pdfS2A)),
    S1: testoPdf(path.resolve(pdfS1))
  };
  if (!testi.S2A || !testi.S1) {
    throw new Error('pdftotext non disponibile o PDF illeggibile');
  }

  const letti = {};
  ['S2A', 'S1'].forEach((chiave) => {
    letti[chiave] = estraiValiditaPdf(testi[chiave]);
    console.log('  ' + chiave + ': ' + (letti[chiave]
      ? isoDaNumero(letti[chiave].inizio) + ' – ' + isoDaNumero(letti[chiave].fine)
      : 'validità non riconosciuta'));
  });

  const proposto = proposta(periodiValidita.periodi, letti);
  const fasce = [];
  FASCE.forEach((voce) => {
    const percorso = path.join(__dirname, voce.file);
    const fuori = dateFuoriPeriodo(fs.readFileSync(percorso, 'utf8'), proposto.periodi[voce.chiave]);
    if (fuori.length) fasce.push({ file: voce.file, date: fuori });
  });

  console.log('\n' + riepilogo(periodiValidita.periodi, proposto, fasce));

  if (args['scrivi']) {
    if (proposto.errori.length) {
      throw new Error('periodo non aggiornato: correggi prima gli errori');
    }
    fs.writeFileSync(FILE_PERIODI, JSON.stringify(proposto.periodi, null, 2) + '\n');
    console.log('\nScritto ' + path.relative(RADICE, FILE_PERIODI) + '.');
    if (fasce.length) {
      console.log('Ora rivedi a mano le fasce stagionali indicate sopra: il solo JSON non basta.');
    }
  } else {
    console.log('\nProposta: nessun file scritto (aggiungi --scrivi).');
  }
}

module.exports = {
  PDF_S2A_PREDEFINITO,
  PDF_S1_PREDEFINITO,
  dateNelTesto,
  dateFuoriPeriodo,
  proposta,
  riepilogo,
  scarica
};

if (require.main === module) {
  main().catch((errore) => {
    console.error('periodo pdf: ' + (errore && errore.message ? errore.message : errore));
    process.exitCode = 1;
  });
}
