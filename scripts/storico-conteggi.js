#!/usr/bin/env node
'use strict';

/**
 * storico-conteggi.js
 *
 * La pipeline ha soglie (2 giorni di avviso, 5 di errore, −10% sul dataset)
 * ma non memoria: un calo lento resta sotto la soglia finché non è un guasto.
 * Questo script aggiunge una voce al giorno con fermate, corse, servizi e
 * forme; lo storico vive in `.tmp-dati/storico-conteggi.json`, cioè nella
 * cache Actions, e non aggiunge un commit al giorno.
 *
 * USO
 *   node scripts/storico-conteggi.js --registra
 *   node scripts/storico-conteggi.js --riepilogo
 *   node scripts/storico-conteggi.js --riepilogo --giorni 30
 */

const fs = require('fs');
const path = require('path');
const { dataOggi, giorniTra } = require('./freschezza');

const RADICE = path.join(__dirname, '..');
const DATA = path.join(RADICE, 'data');
const PERCORSO_PREDEFINITO = path.join(RADICE, '.tmp-dati', 'storico-conteggi.json');
const MAX_VOCI = 180;
const SOGLIA_TENDENZA = 0.01;

function leggiJSON(percorso) {
  try {
    return JSON.parse(fs.readFileSync(percorso, 'utf8'));
  } catch (errore) {
    return null;
  }
}

/** Conteggi del dataset pubblicato, più versione e data. */
function voceDaData(cartella, oggi) {
  const base = cartella || DATA;
  const fermate = leggiJSON(path.join(base, 'fermate.json'));
  const linee = leggiJSON(path.join(base, 'linee-per-fermata.json'));
  const orari = leggiJSON(path.join(base, 'orari.json'));
  const tracciati = leggiJSON(path.join(base, 'tracciati.json'));
  const versione = leggiJSON(path.join(base, 'versione.json'));
  return {
    data: oggi || dataOggi(),
    versione: versione && versione.versione ? versione.versione : null,
    fermate: fermate && Array.isArray(fermate.fermate) ? fermate.fermate.length : null,
    fermateConLinee: linee && linee.linee ? Object.keys(linee.linee).length : null,
    corse: orari && Array.isArray(orari.corse) ? orari.corse.length : null,
    servizi: orari && Array.isArray(orari.servizi) ? orari.servizi.length : null,
    forme: tracciati && Array.isArray(tracciati.forme) ? tracciati.forme.length : null
  };
}

function vociDi(storico) {
  if (Array.isArray(storico)) return storico;
  if (storico && Array.isArray(storico.voci)) return storico.voci;
  return [];
}

/** Aggiunge o sostituisce la voce del giorno, tenendo solo le ultime MAX_VOCI. */
function registra(percorso, voce, maxVoci) {
  const file = percorso || PERCORSO_PREDEFINITO;
  const precedenti = vociDi(leggiJSON(file));
  const senzaGiorno = precedenti.filter((altra) => altra && altra.data !== voce.data);
  senzaGiorno.push(voce);
  senzaGiorno.sort((a, b) => String(a.data).localeCompare(String(b.data)));
  const voci = senzaGiorno.slice(-(maxVoci || MAX_VOCI));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ voci: voci }, null, 2) + '\n');
  return voci;
}

/**
 * Confronto con la voce più vicina a `giorni` fa. Un calo superiore all'1% in
 * una settimana non è rumore: la tabella lo segnala prima che scatti la soglia
 * del −10% della pipeline.
 */
function tendenza(voci, oggi, giorni, soglia) {
  const elenco = (voci || []).filter((voce) => voce && voce.data);
  if (!elenco.length) return [];
  const adesso = oggi || elenco[elenco.length - 1].data;
  const limite = giorni == null ? 7 : giorni;
  const attesa = elenco
    .filter((voce) => voce.data <= adesso)
    .map((voce) => ({ voce: voce, distanza: Math.abs(giorniTra(voce.data, adesso) - limite) }))
    .sort((a, b) => a.distanza - b.distanza)[0];
  const ultima = elenco[elenco.length - 1];
  if (!attesa || attesa.voce.data === ultima.data) return [];
  const risultato = [];
  ['fermate', 'corse', 'forme'].forEach((chiave) => {
    const prima = Number(attesa.voce[chiave]);
    const dopo = Number(ultima[chiave]);
    if (!Number.isFinite(prima) || !Number.isFinite(dopo) || prima <= 0) return;
    const variazione = (dopo - prima) / prima;
    if (variazione < -(soglia == null ? SOGLIA_TENDENZA : soglia)) {
      risultato.push({
        chiave: chiave,
        da: attesa.voce.data,
        a: ultima.data,
        prima: prima,
        dopo: dopo,
        variazione: variazione
      });
    }
  });
  return risultato;
}

function riepilogo(storico, opzioni) {
  const scelte = opzioni || {};
  const voci = vociDi(storico).slice(-(scelte.voci || 10));
  if (!voci.length) return '### Storico dei conteggi\n\nNessuna voce registrata.';
  const righe = [
    '### Storico dei conteggi',
    '',
    '| Data | Versione | Fermate | Con linee | Corse | Servizi | Forme |',
    '| --- | --- | ---: | ---: | ---: | ---: | ---: |'
  ];
  voci.forEach((voce) => {
    righe.push('| ' + voce.data + ' | ' + (voce.versione || '—').slice(0, 8) + ' | ' +
      (voce.fermate == null ? '—' : voce.fermate) + ' | ' +
      (voce.fermateConLinee == null ? '—' : voce.fermateConLinee) + ' | ' +
      (voce.corse == null ? '—' : voce.corse) + ' | ' +
      (voce.servizi == null ? '—' : voce.servizi) + ' | ' +
      (voce.forme == null ? '—' : voce.forme) + ' |');
  });
  const cali = tendenza(vociDi(storico), scelte.oggi, scelte.giorni, scelte.soglia);
  if (cali.length) {
    righe.push('', '**Calo rispetto a ' + (scelte.giorni == null ? 7 : scelte.giorni) + ' giorni fa**');
    cali.forEach((calo) => {
      righe.push('- **' + calo.chiave + '**: ' + calo.prima + ' → ' + calo.dopo +
        ' (' + (calo.variazione * 100).toFixed(1) + '%) dal ' + calo.da);
    });
  }
  return righe.join('\n');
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

function main() {
  const args = argomenti(process.argv.slice(2));
  const file = process.env.STORICO_CONTEGGI || PERCORSO_PREDEFINITO;
  if (args.registra) {
    const voci = registra(file, voceDaData(DATA, args.oggi || dataOggi()));
    console.log('storico: ' + voci.length + ' voci in ' + path.relative(RADICE, file));
    return;
  }
  const md = riepilogo(leggiJSON(file), {
    oggi: args.oggi,
    giorni: Number(args.giorni) || 7,
    voci: Number(args.voci) || 10
  });
  console.log('\n' + md);
  if (process.env.GITHUB_STEP_SUMMARY) {
    try {
      fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, '\n' + md + '\n');
    } catch (errore) {
      console.log('  riepilogo non scritto: ' + errore.message);
    }
  }
}

module.exports = {
  MAX_VOCI,
  SOGLIA_TENDENZA,
  voceDaData,
  vociDi,
  registra,
  tendenza,
  riepilogo
};

if (require.main === module) {
  try {
    main();
  } catch (errore) {
    console.error('storico conteggi: ' + (errore && errore.message ? errore.message : errore));
    process.exitCode = 1;
  }
}
