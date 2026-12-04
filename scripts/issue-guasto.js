#!/usr/bin/env node
'use strict';

/**
 * issue-guasto.js
 *
 * Apre o aggiorna una GitHub Issue quando la pipeline notturna fallisce, e la
 * chiude al primo successo. Il corpo contiene la fase fallita, le ultime 150
 * righe del log, la tabella della sonda delle fonti e lo stato di freschezza
 * delle fonti. Serve a rendere il guasto visibile e durevole: l'artefatto del
 * log scade dopo 14 giorni e il riepilogo della run si perde.
 *
 * C'è un secondo canale, separato, per i feed GTFS-RT: `verifica-feed` resta
 * `continue-on-error` perché non deve bloccare i dati programmati, ma un feed
 * fermo apre una issue dedicata che viene chiusa quando torna valido.
 *
 * USO
 *   node scripts/issue-guasto.js --tipo pipeline --stato fallito
 *   node scripts/issue-guasto.js --tipo pipeline --stato riuscito
 *   node scripts/issue-guasto.js --tipo feed --stato fallito
 *   node scripts/issue-guasto.js --tipo pipeline --stato fallito --dry-run
 *
 * In Actions servono `GH_TOKEN` (il GITHUB_TOKEN) e `issues: write`. Se `gh`
 * non è disponibile o non è autenticato lo script avvisa e non fa fallire la
 * run: l'issue è un canale di diagnosi, non deve bloccare l'aggiornamento.
 */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { dataOggi, giorniTra } = require('./freschezza');
const { CHIAVI: CHIAVI_FONTI } = require('./stato-fonti');

const RADICE = path.join(__dirname, '..');
const TMP = path.join(RADICE, '.tmp-dati');
const LIMITE_CARATTERI = 60000;

const TITOLI = {
  pipeline: '[Aggiornamento dati] La pipeline notturna fallisce',
  feed: '[Aggiornamento dati] Feed GTFS-RT fermo o non valido',
  scadenze: '[Aggiornamento dati] Periodi di validità in scadenza',
  fonti: '[Aggiornamento dati] Più fonti non raggiungibili'
};

const MARCATORI = {
  pipeline: '<!-- muovi-bologna-guasto-pipeline -->',
  feed: '<!-- muovi-bologna-guasto-feed -->',
  scadenze: '<!-- muovi-bologna-guasto-scadenze -->',
  fonti: '<!-- muovi-bologna-guasto-fonti -->'
};
const TIPI = ['pipeline', 'feed', 'scadenze', 'fonti'];

const NOMI_FONTI = {
  'gtfs-tper': 'GTFS TPER',
  'gtfs-treni': 'GTFS Trenitalia',
  'pdf-s2a': 'PDF S2A',
  'pdf-s1': 'PDF S1',
  'sfm-pdf': 'PDF SFMBO',
  'mex-gtfs': 'GTFS Marconi Express'
};

/* ------------------------------------------------------------------ *
 * Funzioni pure (coperte da tests/issue-guasto.test.js)
 * ------------------------------------------------------------------ */

function ultimeRighe(testo, numero) {
  const righe = String(testo || '').replace(/\r/g, '').split('\n');
  while (righe.length && righe[righe.length - 1] === '') righe.pop();
  return righe.slice(-(numero || 150)).join('\n');
}

/** Fase riportata da aggiorna-dati.js quando la pipeline si interrompe. */
function estraiFase(log) {
  const testo = String(log || '');
  const trovate = [...testo.matchAll(/Pipeline interrotta nella fase "([^"]+)"/g)];
  return trovate.length ? trovate[trovate.length - 1][1] : null;
}

function formattaGiorni(giorni) {
  if (giorni == null) return '—';
  if (giorni === 0) return 'oggi';
  return String(giorni);
}

/** Tabella delle fonti con l'ultimo download riuscito. */
function tabellaFreschezza(statoFermate, statoFonti, oggi) {
  const giorno = oggi || dataOggi();
  const righe = [
    '| Fonte | Ultimo successo | Giorni fa |',
    '| --- | --- | ---: |'
  ];
  const aggiungi = (nome, data) => {
    const giorni = data ? giorniTra(data, giorno) : null;
    righe.push('| ' + nome + ' | ' + (data || '—') + ' | ' + formattaGiorni(giorni) + ' |');
  };

  const fermate = statoFermate && (statoFermate.ultimoSuccesso || statoFermate.primoFallimento);
  aggiungi('Fermate bus', fermate || null);
  CHIAVI_FONTI.forEach((chiave) => {
    const voce = statoFonti && statoFonti[chiave];
    aggiungi(NOMI_FONTI[chiave] || chiave, (voce && voce.ultimoSuccesso) || null);
  });
  return righe.join('\n');
}

/** Corpo Markdown della issue di guasto. */
function corpoGuasto(opzioni) {
  const scelte = opzioni || {};
  const tipo = TIPI.includes(scelte.tipo) ? scelte.tipo : 'pipeline';
  const oggi = scelte.oggi || dataOggi();
  const runUrl = scelte.runUrl || '';
  const fase = scelte.fase || estraiFase(scelte.log);
  const righe = [MARCATORI[tipo], ''];

  if (tipo === 'pipeline') {
    righe.push('La pipeline notturna dei dati non è riuscita.', '');
    righe.push('- **Data:** ' + oggi);
    righe.push('- **Fase:** ' + (fase || 'non rilevata nel log (il guasto può essere in un passo successivo alla pipeline)'));
    if (runUrl) righe.push('- **Run:** ' + runUrl);
    righe.push('', 'Se la pipeline si è interrotta, il dataset precedente è stato ripristinato: nessun dato nuovo è stato pubblicato.', '');
    righe.push('### Ultime 150 righe del log', '', '```text');
    righe.push(ultimeRighe(scelte.log, 150) || 'log non disponibile');
    righe.push('```', '');
    righe.push('### Prova delle fonti', '');
    righe.push(String(scelte.probe || '').trim() || 'tabella non disponibile', '');
    righe.push('### Freschezza delle fonti', '');
    righe.push(tabellaFreschezza(scelte.statoFermate, scelte.statoFonti, oggi), '');
  } else if (tipo === 'feed') {
    righe.push('La verifica dei feed GTFS-RT è fallita: un feed è fermo, irraggiungibile o ha cambiato forma.', '');
    righe.push('- **Data:** ' + oggi);
    if (runUrl) righe.push('- **Run:** ' + runUrl);
    righe.push('', 'I dati programmati non sono bloccati; il tempo reale può essere incompleto o assente.', '');
    righe.push('### Ultime righe della verifica', '', '```text');
    righe.push(ultimeRighe(scelte.log, 80) || 'log non disponibile');
    righe.push('```', '');
  } else if (tipo === 'scadenze') {
    righe.push('Uno o più periodi di validità degli orari sono scaduti o stanno per scadere.', '');
    righe.push('- **Data:** ' + oggi);
    if (runUrl) righe.push('- **Run:** ' + runUrl);
    righe.push('', 'La pipeline notturna diventa rossa quando un periodo è scaduto. Per rinnovarlo:', '');
    righe.push('1. `npm run periodo-pdf` legge i PDF S2A/S1 e propone il nuovo periodo;');
    righe.push('2. `npm run periodo-pdf -- --scrivi` aggiorna `scripts/periodi-validita.json`;');
    righe.push('3. rivedi le fasce stagionali indicate da `aggiungi-treni-locali.js` e `aggiungi-s1.js`;');
    righe.push('4. rilancia la pipeline e verifica `npm run scadenze`.', '');
    righe.push('### Tabella delle scadenze', '', '```text');
    righe.push(ultimeRighe(scelte.log, 120) || 'tabella non disponibile');
    righe.push('```', '');
  } else {
    righe.push('Più gruppi di fonti non rispondono o rispondono con un contenuto sbagliato.', '');
    righe.push('- **Data:** ' + oggi);
    if (runUrl) righe.push('- **Run:** ' + runUrl);
    righe.push('', 'La sonda non blocca la pipeline, ma due gruppi indipendenti giù rendono probabile un guasto nei prossimi giorni.', '');
    righe.push('### Prova delle fonti', '');
    righe.push(String(scelte.probe || '').trim() || 'tabella non disponibile', '');
    if (String(scelte.log || '').trim()) {
      righe.push('### Ultime righe della sonda', '', '```text');
      righe.push(ultimeRighe(scelte.log, 80));
      righe.push('```', '');
    }
  }
  return limita(righe.join('\n'));
}

/** Commento di chiusura quando la fonte torna a posto. */
function corpoRientro(tipo, runUrl, oggi) {
  const chiave = TIPI.includes(tipo) ? tipo : 'pipeline';
  const cose = {
    pipeline: 'la pipeline notturna è tornata verde',
    feed: 'la verifica dei feed GTFS-RT è tornata valida',
    scadenze: 'i periodi di validità sono stati rinnovati',
    fonti: 'tutte le fonti della sonda rispondono di nuovo'
  };
  return MARCATORI[chiave] + '\n\nRientrato: ' + cose[chiave] + ' il ' + (oggi || dataOggi()) + '.' +
    (runUrl ? '\n\nRun: ' + runUrl : '');
}

function limita(testo) {
  const valore = String(testo || '');
  if (valore.length <= LIMITE_CARATTERI) return valore;
  return valore.slice(0, LIMITE_CARATTERI - 40) + '\n\n… (troncato)';
}

function urlRun() {
  const server = process.env.GITHUB_SERVER_URL;
  const repo = process.env.GITHUB_REPOSITORY;
  const run = process.env.GITHUB_RUN_ID;
  if (!server || !repo || !run) return '';
  return server + '/' + repo + '/actions/runs/' + run;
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

function leggiTesto(percorso) {
  try {
    return fs.readFileSync(percorso, 'utf8');
  } catch (errore) {
    return '';
  }
}

function leggiJson(percorso) {
  try {
    return JSON.parse(fs.readFileSync(percorso, 'utf8'));
  } catch (errore) {
    return null;
  }
}

/* ------------------------------------------------------------------ *
 * GitHub CLI
 * ------------------------------------------------------------------ */

function eseguiGh(args) {
  const esito = spawnSync(process.env.GH_BIN || 'gh', args, {
    cwd: RADICE,
    encoding: 'utf8',
    env: process.env
  });
  if (esito.error) {
    const errore = new Error('gh non disponibile: ' + esito.error.message);
    errore.mancante = true;
    throw errore;
  }
  if (esito.status !== 0) {
    const dettaglio = String(esito.stderr || esito.stdout || '').trim();
    throw new Error('gh ' + args.slice(0, 2).join(' ') +
      ' è uscito con codice ' + esito.status + (dettaglio ? ': ' + dettaglio : ''));
  }
  return esito.stdout;
}

/** Cerca una issue aperta con il titolo stabile del canale indicato. */
function trovaIssue(tipo) {
  const uscita = eseguiGh([
    'issue', 'list',
    '--state', 'open',
    '--search', '"Aggiornamento dati" in:title',
    '--json', 'number,title,url',
    '--limit', '50'
  ]);
  let lista;
  try {
    lista = JSON.parse(uscita || '[]');
  } catch (errore) {
    throw new Error('gh issue list non ha restituito JSON: ' + errore.message);
  }
  return lista.find((voce) => voce.title === TITOLI[tipo]) || null;
}

function conFileCorpo(corpo, azione) {
  fs.mkdirSync(TMP, { recursive: true });
  const file = path.join(TMP, 'issue-' + process.pid + '-' + Date.now() + '.md');
  fs.writeFileSync(file, corpo);
  try {
    return azione(file);
  } finally {
    fs.rmSync(file, { force: true });
  }
}

function apriOAggiorna(tipo, corpo) {
  const issue = trovaIssue(tipo);
  if (issue) {
    conFileCorpo(corpo, (file) => eseguiGh([
      'issue', 'comment', String(issue.number), '--body-file', file
    ]));
    console.log('issue #' + issue.number + ' aggiornata con il nuovo guasto');
    return issue;
  }
  const url = conFileCorpo(corpo, (file) => eseguiGh([
    'issue', 'create', '--title', TITOLI[tipo], '--body-file', file
  ])).trim();
  console.log('issue creata: ' + url);
  return { url: url };
}

function chiudi(tipo, commento) {
  const issue = trovaIssue(tipo);
  if (!issue) return null;
  eseguiGh(['issue', 'close', String(issue.number), '--comment', commento]);
  console.log('issue #' + issue.number + ' chiusa');
  return issue;
}

function gestisciErrore(errore) {
  const messaggio = errore && errore.message ? errore.message : String(errore);
  console.log('::warning title=Issue non aggiornata::' + messaggio.replace(/\r?\n/g, ' '));
  if (!errore || !errore.mancante) {
    console.error('issue: ' + messaggio);
    process.exitCode = 1;
  }
}

function main() {
  const args = argomenti(process.argv.slice(2));
  const tipo = TIPI.includes(args.tipo) ? args.tipo : 'pipeline';
  const riuscito = args.stato === 'riuscito';
  const oggi = args.oggi || dataOggi();
  const runUrl = args['run-url'] || urlRun();
  const nomiLog = {
    pipeline: 'aggiorna-dati.log',
    feed: 'verifica-feed.log',
    scadenze: 'scadenze.log',
    fonti: 'prova-fonti.log'
  };
  const log = leggiTesto(args.log || path.join(TMP, nomiLog[tipo]));

  const corpo = riuscito
    ? corpoRientro(tipo, runUrl, oggi)
    : corpoGuasto({
      tipo: tipo,
      oggi: oggi,
      runUrl: runUrl,
      log: log,
      probe: leggiTesto(args.probe || path.join(TMP, 'prova-fonti.md')),
      statoFermate: leggiJson(args['stato-fermate'] || path.join(TMP, 'stato-fermate.json')),
      statoFonti: leggiJson(args['stato-fonti'] || path.join(TMP, 'stato-fonti.json'))
    });

  if (args['dry-run']) {
    console.log(corpo);
    return;
  }

  try {
    if (riuscito) {
      const issue = chiudi(tipo, corpo);
      if (!issue) console.log('nessuna issue aperta per ' + tipo);
    } else {
      apriOAggiorna(tipo, corpo);
    }
  } catch (errore) {
    gestisciErrore(errore);
  }
}

module.exports = {
  TITOLI,
  MARCATORI,
  TIPI,
  NOMI_FONTI,
  LIMITE_CARATTERI,
  ultimeRighe,
  estraiFase,
  tabellaFreschezza,
  corpoGuasto,
  corpoRientro,
  limita,
  urlRun,
  argomenti,
  leggiTesto,
  leggiJson
};

if (require.main === module) {
  main();
}
