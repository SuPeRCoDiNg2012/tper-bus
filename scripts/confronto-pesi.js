/* Confronto prima/dopo dei pesi, sui dati veri del repository.
 *
 * Per ogni coppia di fermate calcola il pool con `alternative` e ordina due
 * volte lo stesso pool: prima col costo storico, poi col criterio "combinato"
 * (punteggioCombinato + aggiustamentoOra + ritardoCascata). Non tocca i file:
 * serve a vedere se attivare i pesi cambia la proposta, e su quale percorso.
 *
 * Uso: node scripts/confronto-pesi.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const routing = require('../routing');
const intelligenza = require('../intelligenza');

const RADICE = path.join(__dirname, '..');
const QUANDO = new Date(2026, 10, 30, 8, 0, 0); // lunedì 30 novembre 2026, 08:00

const ROTTE = [
  ['500', '120101', 'Bologna Autostazione → Imola Autostazione (bus)'],
  ['TRN001', 'TRN010', 'Bologna C.le → Imola Stazione (treno)'],
  ['TRN001', 'TRN003', 'Bologna C.le → San Lazzaro Stazione'],
  ['TRN001', 'TRN037', 'Bologna C.le → Porretta Terme Stazione']
];

// Come fa l'app: il pool non è una sola richiesta, ma le soluzioni trovate
// partendo a qualche minuto di distanza. Con una richiesta sola il confronto
// non avrebbe alternative da riordinare.
function poolDellaRotta(da, a) {
  const pool = [];
  const firme = new Set();
  [0, 10, 20, 30].forEach((minuti) => {
    const quando = new Date(QUANDO.getTime() + minuti * 60000);
    routing.alternative(da, a, quando, { maxCambi: 3 }).forEach((esito) => {
      const firma = esito.tappe.map((tappa) => tappa.linea + '@' + tappa.partenza).join('>') +
        '|' + esito.arrivo;
      if (firme.has(firma)) return;
      firme.add(firma);
      pool.push(esito);
    });
  });
  return pool;
}

function orario(secondi) {
  const s = ((secondi % 86400) + 86400) % 86400;
  return String(Math.floor(s / 3600)).padStart(2, '0') + ':' +
    String(Math.floor((s % 3600) / 60)).padStart(2, '0');
}

function descrivi(esito) {
  if (!esito) return 'nessuna soluzione';
  const linee = esito.tappe.map((tappa) => tappa.linea).join(' → ');
  const misure = esito.punteggio || {};
  return linee + ' · ' + orario(esito.partenza) + '→' + orario(esito.arrivo) +
    ' · ' + Math.round(misure.tempoTotale / 60) + ' min' +
    ' · ' + esito.cambi + (esito.cambi === 1 ? ' cambio' : ' cambi') +
    ' · costo ' + misure.costoOttimizzato + ' / combinato ' + misure.costoCombinato;
}

async function main() {
  const dati = JSON.parse(fs.readFileSync(path.join(RADICE, 'data', 'orari.json'), 'utf8'));
  global.fetch = async () => ({ ok: true, json: async () => dati });
  await routing.carica('', 'orari.json');
  routing.impostaIntelligenza(intelligenza);

  let cambiate = 0;
  for (const [da, a, nome] of ROTTE) {
    const inizio = Date.now();
    const pool = poolDellaRotta(da, a);
    const prima = routing.graduatoria(pool, { criterio: 'veloce' });
    const dopo = routing.graduatoria(pool, { criterio: 'combinato' });
    const sceltoPrima = prima[0] || null;
    const sceltoDopo = dopo[0] || null;
    const diverso = !!sceltoPrima && !!sceltoDopo && sceltoPrima !== sceltoDopo;
    if (diverso) cambiate += 1;

    console.log('\n' + nome);
    console.log('  soluzioni: ' + pool.length + ' · ' + (Date.now() - inizio) + ' ms');
    console.log('  prima: ' + descrivi(sceltoPrima));
    console.log('  dopo:  ' + descrivi(sceltoDopo));
    if (diverso) console.log('  CAMBIA la proposta');
    (dopo.length > 1 ? dopo.slice(1, 4) : []).forEach((esito, indice) => {
      console.log('  alt ' + (indice + 1) + ': ' + descrivi(esito));
    });
  }
  console.log('\nPercorsi in cui cambia la scelta: ' + cambiate + ' su ' + ROTTE.length);
}

main().catch((errore) => {
  console.error(errore);
  process.exitCode = 1;
});
