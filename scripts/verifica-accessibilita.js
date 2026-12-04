#!/usr/bin/env node
'use strict';

/**
 * verifica-accessibilita.js
 *
 * Controlla il contratto `data/accessibilita.json` e gli id delle fermate.
 * Non riempie nulla e non deduce livelli: se un record non è verificabile,
 * fallisce (o lo segnala) invece di trasformarlo in un «sì».
 *
 * USO
 *   node scripts/verifica-accessibilita.js
 *   node scripts/verifica-accessibilita.js --data data
 */

const fs = require('fs');
const path = require('path');
const Accessibilita = require('../accessibilita');

const RADICE = path.join(__dirname, '..');

function leggiJSON(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function verifica(cartella) {
  const dati = leggiJSON(path.join(cartella, 'accessibilita.json'));
  const fermate = leggiJSON(path.join(cartella, 'fermate.json'));
  const ids = new Set((fermate.fermate || []).map((fermata) => String(fermata.id)));
  const errori = [];
  const avvisi = [];

  if (dati.schema !== Accessibilita.SCHEMA) {
    errori.push('schema ' + dati.schema + ': atteso ' + Accessibilita.SCHEMA);
  }
  if (!Array.isArray(dati.fermate)) errori.push('fermate non è un array');

  (Array.isArray(dati.fermate) ? dati.fermate : []).forEach((voce, indice) => {
    const etichetta = 'fermate[' + indice + ']' + (voce && voce.id ? ' (' + voce.id + ')' : '');
    const normalizzato = Accessibilita.normalizzaFermata(voce);
    if (!normalizzato) { errori.push(etichetta + ': record malformato'); return; }
    if (!ids.has(normalizzato.id)) errori.push(etichetta + ': id non presente in fermate.json');
    if (normalizzato.livello === 'sconosciuto' && voce.livello !== 'sconosciuto') {
      errori.push(etichetta + ': livello non verificabile, manca fonte, fonteUrl o data');
    }
    if (normalizzato.livello !== 'sconosciuto' && !Accessibilita.dataValida(normalizzato.verificato)) {
      errori.push(etichetta + ': data di verifica assente o non valida');
    }
    if (normalizzato.livello !== 'sconosciuto' && !normalizzato.fonte) {
      errori.push(etichetta + ': fonte assente');
    }
    if (normalizzato.livello !== 'sconosciuto' && !normalizzato.fonteUrl) {
      errori.push(etichetta + ': link ufficiale assente');
    }
    if (normalizzato.stazione && normalizzato.stazione.stepFree === true &&
        !normalizzato.stazione.note) {
      avvisi.push(etichetta + ': step-free dichiarato senza note sul percorso verificato');
    }
  });

  const contratto = Accessibilita.normalizza(dati);
  const copertura = Accessibilita.copertura(contratto);
  return { errori, avvisi, copertura, contratto };
}

function main() {
  const indiceData = process.argv.indexOf('--data');
  const cartella = indiceData >= 0 && process.argv[indiceData + 1]
    ? path.resolve(process.argv[indiceData + 1])
    : path.join(RADICE, 'data');
  const esito = verifica(cartella);
  esito.avvisi.forEach((avviso) => console.warn('avviso: ' + avviso));
  if (esito.errori.length) {
    esito.errori.forEach((errore) => console.error('errore: ' + errore));
    process.exitCode = 1;
    return;
  }
  console.log('accessibilità: ' + esito.contratto.fermate.length + ' record, ' +
    esito.copertura.noti + '/' + esito.copertura.totale + ' con livello noto (' +
    Math.round(esito.copertura.percentuale * 100) + '%).');
  if (!esito.copertura.noti) {
    console.log('Nessun dato verificato: la UI mostrerà «sconosciuto», non un livello dedotto.');
  }
}

module.exports = { verifica };

if (require.main === module) main();
