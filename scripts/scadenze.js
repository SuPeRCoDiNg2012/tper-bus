#!/usr/bin/env node
'use strict';

/**
 * scadenze.js
 *
 * Controlla che gli orari importati coprano ancora il servizio:
 *
 *   - periodo dichiarato dai PDF S2A e S1 (confrontato con
 *     scripts/periodi-validita.json, l'unica fonte di verità condivisa con
 *     aggiungi-treni-locali.js, aggiungi-s1.js e aggiungi-sfm.py);
 *   - fine calendario dei GTFS TPER, Trenitalia e Marconi Express;
 *   - fine dei servizi del dataset pubblicato (fallback quando i GTFS non
 *     sono stati scaricati, per esempio da un checkout pulito).
 *
 * Avvisa 14 giorni prima della scadenza e fallisce quando una fonte è già
 * scaduta o quando il PDF dichiara un periodo diverso da quello importato.
 * La tabella finisce nel riepilogo di GitHub Actions se GITHUB_STEP_SUMMARY è
 * impostata.
 *
 * USO
 *   node scripts/scadenze.js
 *   node scripts/scadenze.js --oggi 2026-12-03
 *   node scripts/scadenze.js --promemoria
 *   GIORNI_SCADENZA_AVVISO=21 node scripts/scadenze.js --promemoria
 */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { dataOggi, numeroDaData, isoDaNumero, valutaScadenza } = require('./freschezza');
const periodiValidita = require('./periodi-validita');
const statoFontiAPI = require('./stato-fonti');

const RADICE = path.join(__dirname, '..');
const DATA = path.join(RADICE, 'data');
const TMP = path.join(RADICE, '.tmp-dati');
const AVVISO_PREDEFINITO = 14;

const MESI = {
  gennaio: 1,
  febbraio: 2,
  marzo: 3,
  aprile: 4,
  maggio: 5,
  giugno: 6,
  luglio: 7,
  agosto: 8,
  settembre: 9,
  ottobre: 10,
  novembre: 11,
  dicembre: 12
};

/* ------------------------------------------------------------------ *
 * Funzioni pure (coperte da tests/scadenze.test.js)
 * ------------------------------------------------------------------ */

function dataDaGiornoMeseAnno(giorno, meseNome, anno) {
  const mese = MESI[String(meseNome || '').toLowerCase()];
  const numeroGiorno = Number(giorno);
  const numeroAnno = Number(anno);
  if (!mese || !Number.isInteger(numeroGiorno) || !Number.isInteger(numeroAnno)) return null;
  const numero = Number(
    String(numeroAnno) +
    String(mese).padStart(2, '0') +
    String(numeroGiorno).padStart(2, '0')
  );
  return numeroDaData(numero);
}

/**
 * Periodo dichiarato nel testo di un PDF, o null se non riconoscibile.
 * Gestisce sia «dal 14 Dicembre 2025 al 12 Dicembre 2026» (S2A) sia
 * «14 giugno-12 dicembre» con l'anno nel titolo (S1).
 */
function estraiValiditaPdf(testo) {
  const pulito = String(testo || '').replace(/\s+/g, ' ').trim();
  if (!pulito) return null;

  const completa = pulito.match(
    /\bdal\s+(\d{1,2})\s+([a-z\u00e0\u00e8\u00e9\u00ec\u00f2\u00f9]+)\s+(\d{4})\s+al\s+(\d{1,2})\s+([a-z\u00e0\u00e8\u00e9\u00ec\u00f2\u00f9]+)\s+(\d{4})\b/i
  );
  if (completa) {
    const inizio = dataDaGiornoMeseAnno(completa[1], completa[2], completa[3]);
    const fine = dataDaGiornoMeseAnno(completa[4], completa[5], completa[6]);
    if (inizio && fine && inizio <= fine) return { inizio: inizio, fine: fine };
    return null;
  }

  const intervallo = pulito.match(
    /(\d{1,2})\s+([a-z\u00e0\u00e8\u00e9\u00ec\u00f2\u00f9]+)\s*[-\u2013]\s*(\d{1,2})\s+([a-z\u00e0\u00e8\u00e9\u00ec\u00f2\u00f9]+)/i
  );
  if (!intervallo) return null;
  const annoTrovato = pulito.match(/\b(20\d{2})\b/);
  if (!annoTrovato) return null;
  const anno = Number(annoTrovato[1]);
  const inizio = dataDaGiornoMeseAnno(intervallo[1], intervallo[2], anno);
  let fine = dataDaGiornoMeseAnno(intervallo[3], intervallo[4], anno);
  if (!inizio || !fine) return null;
  if (fine < inizio) fine = dataDaGiornoMeseAnno(intervallo[3], intervallo[4], anno + 1);
  if (!fine || inizio > fine) return null;
  return { inizio: inizio, fine: fine };
}

/** Righe CSV semplici; i file GTFS interessati non hanno virgole tra virgolette. */
function righeCsv(testo) {
  return String(testo || '')
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter((riga) => riga.trim() !== '')
    .map((riga) => riga.split(',').map((campo) => campo.trim().replace(/^"(.*)"$/, '$1')));
}

function massimo(valori) {
  let risultato = null;
  valori.forEach((valore) => {
    if (valore == null) return;
    if (risultato === null || valore > risultato) risultato = valore;
  });
  return risultato;
}

/**
 * Fine del servizio dai testi GTFS: calendar.txt (end_date), calendar_dates.txt
 * (solo le date aggiunte, altrimenti tutte) e feed_info.txt (feed_end_date).
 */
function fineDaTesti(testi) {
  const fonti = testi || {};
  let massimoCalendario = null;
  let massimoAggiunte = null;
  let massimoDate = null;
  let massimoFeed = null;
  const considera = (numero, corrente) => (
    corrente === null || numero > corrente ? numero : corrente
  );

  const calendario = righeCsv(fonti.calendar);
  if (calendario.length > 1) {
    const indice = calendario[0].indexOf('end_date');
    if (indice >= 0) {
      calendario.slice(1).forEach((riga) => {
        const numero = numeroDaData(riga[indice]);
        if (numero) massimoCalendario = considera(numero, massimoCalendario);
      });
    }
  }

  const date = righeCsv(fonti.calendarDates);
  if (date.length > 1) {
    const indiceData = date[0].indexOf('date');
    const indiceTipo = date[0].indexOf('exception_type');
    if (indiceData >= 0) {
      date.slice(1).forEach((riga) => {
        const numero = numeroDaData(riga[indiceData]);
        if (!numero) return;
        massimoDate = considera(numero, massimoDate);
        if (indiceTipo < 0 || riga[indiceTipo] === '1') {
          massimoAggiunte = considera(numero, massimoAggiunte);
        }
      });
    }
  }

  const feed = righeCsv(fonti.feedInfo);
  if (feed.length > 1) {
    const indice = feed[0].indexOf('feed_end_date');
    if (indice >= 0) {
      feed.slice(1).forEach((riga) => {
        const numero = numeroDaData(riga[indice]);
        if (numero) massimoFeed = considera(numero, massimoFeed);
      });
    }
  }

  // Il feed dichiara la propria fine; in mancanza, conta il calendario
  // ordinario. Una singola data speciale oltre la fine del calendario non
  // deve far sembrare coperto un servizio che non lo è.
  if (massimoFeed != null) return massimoFeed;
  if (massimoCalendario != null) return massimoCalendario;
  return massimoAggiunte != null ? massimoAggiunte : massimoDate;
}

function leggiFile(percorso) {
  try {
    return fs.readFileSync(percorso, 'utf8');
  } catch (errore) {
    return '';
  }
}

/** Fine del servizio di una cartella GTFS scompattata. */
function fineGtfs(cartella) {
  return fineDaTesti({
    calendar: leggiFile(path.join(cartella, 'calendar.txt')),
    calendarDates: leggiFile(path.join(cartella, 'calendar_dates.txt')),
    feedInfo: leggiFile(path.join(cartella, 'feed_info.txt'))
  });
}

/** Fine massima dei servizi del dataset pubblicato. */
function fineOrari(orari) {
  const fini = ((orari && orari.servizi) || [])
    .map((servizio) => Number(servizio && servizio[2]))
    .filter((numero) => Number.isInteger(numero) && numero > 0);
  return massimo(fini);
}

/** Testo delle prime pagine di un PDF, o null se pdftotext non è disponibile. */
function testoPdf(percorso, comando) {
  if (!percorso || !fs.existsSync(percorso)) return null;
  const esito = spawnSync(comando || 'pdftotext',
    ['-f', '1', '-l', '2', '-enc', 'UTF-8', percorso, '-'],
    { encoding: 'utf8', timeout: 30000, maxBuffer: 8 * 1024 * 1024 });
  if (esito.error || esito.status !== 0 || !esito.stdout) return null;
  return esito.stdout;
}

function leggiJson(percorso) {
  try {
    return JSON.parse(fs.readFileSync(percorso, 'utf8'));
  } catch (errore) {
    return null;
  }
}

function formattaPeriodo(periodo) {
  const inizio = isoDaNumero(periodo.inizio) || periodo.inizio;
  const fine = isoDaNumero(periodo.fine) || periodo.fine;
  return inizio + ' – ' + fine;
}

/**
 * Confronta la validità dichiarata da un PDF con il periodo salvato.
 * Restituisce null se coincidono, altrimenti un controllo {livello, messaggio}.
 * Quando il PDF è ancora l'edizione precedente (per esempio SFMBO pubblica
 * l'edizione invernale in ritardo) e il periodo salvato copre già oggi, è un
 * avviso: le corse usano comunque il periodo del JSON e la pipeline prosegue.
 * Un PDF più recente del JSON resta un errore: va aggiornato il periodo.
 */
function esitoValiditaPdf(dichiarata, periodo, tolleraPrecedente) {
  if (!dichiarata) {
    return {
      livello: 'avviso',
      messaggio: 'validità non riconosciuta nel PDF: confronto con periodi-validita.json saltato'
    };
  }
  if (dichiarata.inizio === periodo.inizio && dichiarata.fine === periodo.fine) return null;
  const precedente = dichiarata.inizio <= periodo.inizio && dichiarata.fine < periodo.fine;
  if (precedente && tolleraPrecedente) {
    return {
      livello: 'avviso',
      promemoria: true,
      messaggio: 'il PDF dichiara ' + formattaPeriodo(dichiarata) +
        ' (edizione precedente), ma scripts/periodi-validita.json dice ' + formattaPeriodo(periodo) +
        ': in attesa del PDF aggiornato; le corse usano il periodo del JSON'
    };
  }
  return {
    livello: 'errore',
    messaggio: 'il PDF dichiara ' + formattaPeriodo(dichiarata) +
      ', ma scripts/periodi-validita.json dice ' + formattaPeriodo(periodo) +
      ': aggiorna il periodo e le fasce stagionali in aggiungi-treni-locali.js / aggiungi-s1.js'
  };
}

/* ------------------------------------------------------------------ *
 * Raccolta e valutazione
 * ------------------------------------------------------------------ */

/**
 * Elenca le scadenze note. `cartella` è dove la pipeline lascia i GTFS e i
 * PDF; `periodi` permette di passare periodi diversi nei test. I PDF vengono
 * confrontati con periodi-validita.json solo se sono presenti: da un checkout
 * pulito il confronto non ha senso e non deve produrre avvisi.
 */
function raccogliScadenze(opzioni) {
  const scelte = opzioni || {};
  const cartella = scelte.cartella || TMP;
  const oggi = scelte.oggi || dataOggi();
  // Rilegge il file: gli import possono aver appena aggiornato il periodo.
  const periodi = scelte.periodi || periodiValidita.carica();
  const avvisoGiorni = Number.isFinite(Number(scelte.avvisoGiorni))
    ? Number(scelte.avvisoGiorni)
    : AVVISO_PREDEFINITO;
  const controllaPdf = scelte.controllaPdf !== false;
  const avvisoFonti = Number.isFinite(Number(scelte.avvisoFonti))
    ? Number(scelte.avvisoFonti)
    : (Number.isFinite(Number(process.env.GIORNI_FONTI_AVVISO))
      ? Number(process.env.GIORNI_FONTI_AVVISO)
      : statoFontiAPI.AVVISO_PREDEFINITO);
  const maxFonti = Number.isFinite(Number(scelte.maxFonti))
    ? Number(scelte.maxFonti)
    : (Number.isFinite(Number(process.env.GIORNI_FONTI_MAX))
      ? Number(process.env.GIORNI_FONTI_MAX)
      : statoFontiAPI.MAX_PREDEFINITO);
  const statoFonti = scelte.statoFonti ||
    statoFontiAPI.leggi(process.env.STATO_FONTI || undefined);
  const freschezza = statoFontiAPI.valutaTutte(
    statoFonti, oggi, statoFontiAPI.CHIAVI, avvisoFonti, maxFonti
  );

  const fonti = [];
  const controlli = [];

  const dataset = leggiJson(path.join(DATA, 'orari.json'));
  const fineDataset = fineOrari(dataset);
  if (fineDataset) fonti.push({ fonte: 'Dataset orari.json', fine: fineDataset, chiave: null });

  [
    ['GTFS TPER', 'gtfs-tper'],
    ['GTFS Trenitalia', 'gtfs-treni'],
    ['GTFS Marconi Express', 'gtfs-mex']
  ].forEach(([fonte, nomeCartella]) => {
    const fine = fineGtfs(path.join(cartella, nomeCartella));
    if (fine) fonti.push({ fonte: fonte, fine: fine, chiave: nomeCartella });
  });

  [
    ['PDF S2A', 'S2A', 'treni-locali.pdf', 'pdf-s2a', false],
    ['PDF S1', 'S1', 'treni-s1.pdf', 'pdf-s1', true]
  ].forEach(([fonte, chiave, nomeFile, chiaveStato, tolleraPrecedente]) => {
    const periodo = periodi[chiave];
    fonti.push({ fonte: fonte, fine: periodo.fine, chiave: chiaveStato });
    if (!controllaPdf) return;
    const percorso = path.join(cartella, nomeFile);
    if (!fs.existsSync(percorso)) return;
    const dichiarata = estraiValiditaPdf(testoPdf(percorso));
    const esito = esitoValiditaPdf(dichiarata, periodo, tolleraPrecedente);
    if (esito) controlli.push({ fonte: fonte, ...esito });
  });

  fonti.push({ fonte: 'PDF SFMBO', fine: periodi.SFM.fine, chiave: 'sfm-pdf' });

  const esiti = fonti.map((fonte) => {
    const esito = valutaScadenza(fonte.fine, oggi, avvisoGiorni);
    const statoFonte = fonte.chiave
      ? freschezza.find((voce) => voce.nome === fonte.chiave)
      : null;
    return {
      fonte: fonte.fonte,
      fine: esito.fine,
      giorni: esito.giorni,
      livello: esito.livello,
      ultimoDownload: statoFonte ? statoFonte.ultimoSuccesso : null,
      freschezza: statoFonte ? statoFonte.livello : 'nessuno'
    };
  });

  return {
    oggi: oggi,
    esiti: esiti,
    controlli: controlli,
    freschezza: freschezza
  };
}

function testoGiorni(giorni) {
  if (giorni == null) return '—';
  if (giorni === 0) return 'oggi';
  if (giorni > 0) return '+' + giorni;
  return String(giorni);
}

function etichetta(livello) {
  if (livello === 'ok') return 'ok';
  if (livello === 'avviso') return 'avviso';
  if (livello === 'errore') return 'scaduto';
  return '?';
}

/** Tabella Markdown pronta per il riepilogo della run. */
function riepilogo(risultato) {
  const righe = [
    '### Scadenze delle fonti (oggi ' + risultato.oggi + ')',
    '',
    '| Fonte | Valida fino al | Ultimo download | Giorni | Esito |',
    '| --- | --- | --- | ---: | --- |'
  ];
  risultato.esiti.forEach((esito) => {
    righe.push('| ' + esito.fonte + ' | ' + (esito.fine || '—') + ' | ' +
      (esito.ultimoDownload || '—') + ' | ' +
      testoGiorni(esito.giorni) + ' | ' + etichetta(esito.livello) + ' |');
  });
  const downloadFermi = (risultato.freschezza || [])
    .filter((voce) => voce.livello === 'avviso' || voce.livello === 'errore');
  if (downloadFermi.length) {
    righe.push('', '**Download delle fonti**');
    downloadFermi.forEach((voce) => {
      righe.push('- **' + voce.nome + '**: ultimo download ' +
        (voce.ultimoSuccesso || 'mai') +
        (voce.giorni == null ? '' : ' (' + voce.giorni + ' giorni fa)') +
        (voce.livello === 'errore' ? ' — oltre la soglia' : ' — in avviso'));
    });
  }
  const problemi = (risultato.controlli || []).filter((controllo) => controllo.livello === 'errore');
  const avvisi = (risultato.controlli || []).filter((controllo) => controllo.livello !== 'errore');
  if (problemi.length) {
    righe.push('', '**Da aggiornare**');
    problemi.forEach((controllo) => {
      righe.push('- **' + controllo.fonte + '**: ' + controllo.messaggio);
    });
  }
  if (avvisi.length) {
    righe.push('', '**Note**');
    avvisi.forEach((controllo) => {
      righe.push('- **' + controllo.fonte + '**: ' + controllo.messaggio);
    });
  }
  return righe.join('\n');
}

function problemiDi(risultato) {
  return risultato.esiti
    .filter((esito) => esito.livello === 'errore')
    .map((esito) => ({
      fonte: esito.fonte,
      messaggio: 'valido fino al ' + (esito.fine || '?') +
        (esito.giorni == null ? '' : ' (scaduto da ' + Math.abs(esito.giorni) + ' giorni)')
    }))
    .concat((risultato.controlli || []).filter((controllo) => controllo.livello === 'errore'));
}

/**
 * Problemi usati dal promemoria periodico: a differenza della pipeline, che
 * diventa rossa solo a periodo scaduto, qui basta l'avviso per aprire una
 * issue con 15-20 giorni di anticipo.
 */
function problemiPromemoria(risultato) {
  const elenco = [];
  (risultato.esiti || []).forEach((esito) => {
    if (esito.livello !== 'avviso' && esito.livello !== 'errore') return;
    elenco.push({
      fonte: esito.fonte,
      messaggio: 'valido fino al ' + (esito.fine || '?') +
        (esito.giorni == null ? '' : ' (' + esito.giorni + ' giorni)')
    });
  });
  (risultato.controlli || [])
    .filter((controllo) => controllo.livello === 'errore' || controllo.promemoria)
    .forEach((controllo) => elenco.push(controllo));
  return elenco;
}

/** Problemi solo di freschezza dei download (per il riepilogo della CLI). */
function problemiFreschezzaDi(risultato) {
  return (risultato.freschezza || [])
    .filter((voce) => voce.livello === 'errore')
    .map((voce) => ({
      fonte: 'Download ' + voce.nome,
      messaggio: 'ultimo download ' + (voce.ultimoSuccesso || 'mai') +
        (voce.giorni == null ? '' : ' (' + voce.giorni + ' giorni fa)')
    }));
}

/* ------------------------------------------------------------------ *
 * Pipeline e CLI
 * ------------------------------------------------------------------ */

function avviso(titolo, messaggio) {
  const testo = String(messaggio || '').replace(/\r?\n/g, ' ').replace(/%/g, '%25');
  console.log('  ATTENZIONE ' + titolo + ': ' + testo);
  if (process.env.GITHUB_ACTIONS) console.log('::warning title=' + titolo + '::' + testo);
}

/**
 * Controllo da chiamare dentro la pipeline, dopo aver scaricato e importato
 * le fonti: lancia un errore esplicito se una scadenza è passata o se il PDF
 * non coincide con il periodo importato.
 */
function controllaScadenze(opzioni) {
  const risultato = raccogliScadenze(opzioni);

  risultato.esiti.forEach((esito) => {
    if (esito.livello === 'avviso') {
      avviso('Scadenza ' + esito.fonte,
        'valido fino al ' + esito.fine + ', mancano ' + esito.giorni +
        ' giorni: aggiorna la fonte prima che scada');
    } else if (esito.livello === 'errore') {
      console.error('  SCADUTO ' + esito.fonte + ': valido fino al ' + esito.fine +
        ' (scaduto da ' + Math.abs(esito.giorni || 0) + ' giorni)');
    }
  });

  risultato.controlli.forEach((controllo) => {
    if (controllo.livello === 'errore') {
      console.error('  ' + controllo.fonte + ': ' + controllo.messaggio);
    } else {
      avviso(controllo.fonte, controllo.messaggio);
    }
  });

  const problemi = problemiDi(risultato);
  if (problemi.length) {
    throw new Error('orari non più validi:\n  - ' + problemi
      .map((problema) => problema.fonte + ': ' + problema.messaggio)
      .join('\n  - '));
  }
  return risultato;
}

function main() {
  const argomenti = process.argv.slice(2);
  const indiceOggi = argomenti.indexOf('--oggi');
  const oggi = indiceOggi >= 0 && argomenti[indiceOggi + 1] ? argomenti[indiceOggi + 1] : dataOggi();
  const avvisoGiorni = Number.isFinite(Number(process.env.GIORNI_SCADENZA_AVVISO))
    ? Number(process.env.GIORNI_SCADENZA_AVVISO)
    : AVVISO_PREDEFINITO;

  const risultato = raccogliScadenze({ oggi: oggi, avvisoGiorni: avvisoGiorni });
  const md = riepilogo(risultato);
  console.log('\n' + md);

  risultato.esiti.forEach((esito) => {
    if (!process.env.GITHUB_ACTIONS) return;
    if (esito.livello === 'avviso') {
      const messaggio = esito.giorni === 0
        ? 'valido fino a oggi (' + esito.fine + '): da domani il dataset non copre il servizio'
        : 'valido fino al ' + esito.fine + ', mancano ' + esito.giorni + ' giorni';
      console.log('::warning title=Scadenza ' + esito.fonte + '::' + messaggio);
    } else if (esito.livello === 'errore') {
      console.log('::error title=Scadenza ' + esito.fonte + '::valido fino al ' +
        esito.fine + ', scaduto da ' + Math.abs(esito.giorni || 0) + ' giorni');
    }
  });
  risultato.freschezza.forEach((voce) => {
    if (!process.env.GITHUB_ACTIONS) return;
    if (voce.livello === 'avviso') {
      console.log('::warning title=Fonte ' + voce.nome + '::ultimo download ' +
        voce.ultimoSuccesso + ' (' + voce.giorni + ' giorni fa)');
    } else if (voce.livello === 'errore') {
      console.log('::error title=Fonte ' + voce.nome + '::ultimo download ' +
        voce.ultimoSuccesso + ' (' + voce.giorni + ' giorni fa)');
    }
  });

  if (process.env.GITHUB_STEP_SUMMARY) {
    try {
      fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, '\n' + md + '\n');
    } catch (errore) {
      console.log('  riepilogo non scritto: ' + errore.message);
    }
  }

  let problemi = problemiDi(risultato).concat(problemiFreschezzaDi(risultato));
  if (argomenti.includes('--promemoria')) {
    const visti = new Set(problemi.map((problema) => problema.fonte + '|' + problema.messaggio));
    problemiPromemoria(risultato).forEach((problema) => {
      const chiave = problema.fonte + '|' + problema.messaggio;
      if (visti.has(chiave)) return;
      visti.add(chiave);
      problemi.push(problema);
    });
  }
  if (problemi.length) {
    console.error('\nScadenze non rispettate: ' + problemi.map((problema) => problema.fonte).join(', '));
    process.exitCode = 1;
  }
}

module.exports = {
  AVVISO_PREDEFINITO,
  estraiValiditaPdf,
  righeCsv,
  fineDaTesti,
  fineGtfs,
  fineOrari,
  testoPdf,
  formattaPeriodo,
  esitoValiditaPdf,
  raccogliScadenze,
  riepilogo,
  problemiDi,
  problemiPromemoria,
  problemiFreschezzaDi,
  controllaScadenze
};

if (require.main === module) {
  try {
    main();
  } catch (errore) {
    console.error('scadenze: ' + (errore && errore.message ? errore.message : errore));
    process.exitCode = 1;
  }
}
