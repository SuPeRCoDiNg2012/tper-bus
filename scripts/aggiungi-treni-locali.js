#!/usr/bin/env node
/**
 * aggiungi-treni-locali.js
 *
 * Aggiunge al dataset le corse locali TPER della linea S2A Bologna-Vignola
 * (Bologna Centrale - Casalecchio - Vignola), estratte dal PDF ufficiale.
 * L'URL ufficiale è quello SFMBO della linea; il periodo importato è in
 * scripts/periodi-validita.json e viene confrontato con quello dichiarato
 * nel PDF con la stessa regola di scripts/freschezza.js usata da S1 e SFM.
 * Il parser legge il layout «IN TRENO» con `pdftotext -table`: le colonne
 * con simbolo L sono treni regionali (servizio tutti i giorni), quelle con 0
 * sono autobus sostitutivi e restano fuori.
 *
 * USO
 *   node scripts/aggiungi-treni-locali.js --pdf .tmp-pdf/vignola.pdf
 *   node scripts/aggiungi-treni-locali.js --testo .tmp-pdf/vignola-table.txt
 *   node scripts/aggiungi-treni-locali.js --testo ... --scrivi
 *
 * Senza --scrivi non tocca i dati: stampa il riepilogo e le validazioni.
 * Con --scrivi aggiorna data/orari.json(.gz) e data/tracciati.json(.gz).
 *
 * La S1 Bologna–Porretta è gestita da scripts/aggiungi-s1.js, che legge il
 * PDF ufficiale con un parser dedicato; questo script resta solo sulla S2A.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { spawnSync } = require('child_process');
const periodiValidita = require('./periodi-validita');
const { estraiValiditaPdf } = require('./scadenze');
const { dataOggi, scegliPeriodo } = require('./freschezza');
const { estraiColonne, tempiSecondi } = require('./pdf-in-treno');
const { chiaveSequenza, indiceFormePerSequenza, compattaTracciati, compattaServizi } = require('./orfani');

const RADICE = path.join(__dirname, '..');
const FILE_ORARI = path.join(RADICE, 'data', 'orari.json');
const FILE_TRACCIATI = path.join(RADICE, 'data', 'tracciati.json');
const FILE_FERMATE = path.join(RADICE, 'data', 'fermate.json');
const PDF_PREDEFINITO = path.join(RADICE, '.tmp-pdf', 'vignola.pdf');
const TESTO_PREDEFINITO = path.join(RADICE, '.tmp-pdf', 'vignola-table.txt');

const ARGS = process.argv.slice(2);
const SCRIVI = ARGS.includes('--scrivi');
const indicePdf = ARGS.indexOf('--pdf');
const indiceTesto = ARGS.indexOf('--testo');
const PDF = indicePdf >= 0 && ARGS[indicePdf + 1] ? ARGS[indicePdf + 1] : PDF_PREDEFINITO;
const TESTO = indiceTesto >= 0 && ARGS[indiceTesto + 1] ? ARGS[indiceTesto + 1] : null;

const LINEA = 'S2A';

const STAZIONI = [
  { nome: 'Bologna Centrale', id: 'TRN001' },
  { nome: 'Bologna Borgo Panigale', id: 'TRN012' },
  { nome: 'Casteldebole', id: 'TRN013' },
  { nome: 'Casalecchio Garibaldi', id: 'TRN004' },
  { nome: 'Casalecchio Ceretolo', id: 'TRN014' },
  { nome: 'Casalecchio Palasport', id: 'TRN015' },
  { nome: 'Riale', id: 'TRN016' },
  { nome: 'Pilastrino', id: 'TRN017' },
  { nome: 'Zola Centro', id: 'TRN018' },
  { nome: 'Zola Chiesa', id: 'TRN019' },
  { nome: 'Ponte Ronca', id: 'TRN020' },
  { nome: 'Via Lunga', id: 'TRN021' },
  { nome: 'Crespellano', id: 'TRN022' },
  { nome: 'Muffa', id: 'TRN023' },
  { nome: 'Bazzano', id: 'TRN024' },
  { nome: 'Savignano Mulino', id: 'TRN025' },
  { nome: 'Savignano Centro', id: 'TRN026' },
  { nome: 'Vignola', id: 'TRN009' }
];

const NOMI_FERMATE = STAZIONI.map((s) => s.nome);
const ID_PER_NOME = new Map(STAZIONI.map((s) => [s.nome, s.id]));

function errore(messaggio) {
  console.error('Errore: ' + messaggio);
  process.exit(1);
}

function leggiJSON(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function estraiTesto() {
  if (TESTO) {
    if (!fs.existsSync(TESTO)) errore('file di testo non trovato: ' + TESTO);
    return fs.readFileSync(TESTO, 'utf8');
  }
  if (!fs.existsSync(PDF)) {
    errore('PDF non trovato: ' + PDF + '\nScaricalo dalla pagina TPER della linea Bologna-Vignola o passa --pdf/--testo.');
  }
  const uscita = path.join(RADICE, '.tmp-pdf', 'vignola-table.txt');
  fs.mkdirSync(path.dirname(uscita), { recursive: true });
  // `-table` esiste solo nel pdftotext di Xpdf: poppler non lo ha e la CI
  // installa proprio quello di Xpdf (xpdf-tools) prima della pipeline.
  const esito = spawnSync(process.env.PDFTOTEXT || 'pdftotext', ['-table', '-enc', 'UTF-8', PDF, uscita], { encoding: 'utf8' });
  if (esito.error) {
    errore('pdftotext non disponibile (' + esito.error.message + '). Estrai il PDF e passa --testo.');
  }
  if (esito.status !== 0) {
    errore('pdftotext non è riuscito a leggere il PDF: ' + (esito.stderr || '').trim());
  }
  return fs.readFileSync(uscita, 'utf8');
}

const ORDINE = new Map(STAZIONI.map((stazione, indice) => [stazione.id, indice]));

function sequenzaValida(fermate, direzione) {
  const indici = fermate.map((id) => ORDINE.get(id));
  for (let i = 1; i < indici.length; i += 1) {
    if (direzione === 'andata' && indici[i] <= indici[i - 1]) return false;
    if (direzione === 'ritorno' && indici[i] >= indici[i - 1]) return false;
  }
  return true;
}

/**
 * Estrae le corse S2A dal testo `pdftotext -table` del nuovo layout.
 * Tutti i treni regionali (simbolo L) sono validi tutti i giorni; le corse
 * parziali Bologna–Bazzano restano, purché Bologna sia un capolinea.
 */
function estraiCorse(testo) {
  const colonne = estraiColonne(testo, NOMI_FERMATE);
  const corse = [];
  const scartate = [];

  colonne.forEach((colonna) => {
    if (colonna.simbolo !== 'L') return;
    if (!/^900/.test(colonna.codice)) return; // B5xxx = bus sostitutivi
    const tempi = tempiSecondi(colonna.fermate);
    if (!tempi) {
      scartate.push({ codice: colonna.codice, motivo: 'orari non crescenti' });
      return;
    }
    const ids = colonna.fermate.map((fermata) => ID_PER_NOME.get(fermata.nome));
    if (ids.length < 2) return;
    let direzione;
    if (ids[0] === 'TRN001') direzione = 'andata';
    else if (ids[ids.length - 1] === 'TRN001') direzione = 'ritorno';
    else return;
    if (!sequenzaValida(ids, direzione)) {
      scartate.push({ codice: colonna.codice, motivo: 'sequenza fermate fuori ordine' });
      return;
    }
    let salto = false;
    for (let i = 1; i < tempi.length; i += 1) {
      if (tempi[i] <= tempi[i - 1]) { salto = true; break; }
      if (tempi[i] - tempi[i - 1] > 30 * 60) { salto = true; break; }
    }
    if (salto) {
      scartate.push({ codice: colonna.codice, motivo: 'orari non crescenti o salto oltre 30 minuti' });
      return;
    }
    corse.push({
      codice: colonna.codice,
      direzione,
      passaggi: ids.map((id, i) => ({ id, secondi: tempi[i] })),
      fermate: ids
    });
  });

  return { corse, scartate };
}

function polilinea(punti) {
  let uscita = '';
  let latPrec = 0;
  let lonPrec = 0;
  const coppia = (valore) => {
    let v = valore < 0 ? ~(valore << 1) : valore << 1;
    let testo = '';
    while (v >= 0x20) {
      testo += String.fromCharCode((0x20 | (v & 0x1f)) + 63);
      v >>= 5;
    }
    return testo + String.fromCharCode(v + 63);
  };
  punti.forEach((punto) => {
    const lat = Math.round(punto[1] * 1e5);
    const lon = Math.round(punto[0] * 1e5);
    uscita += coppia(lat - latPrec) + coppia(lon - lonPrec);
    latPrec = lat;
    lonPrec = lon;
  });
  return uscita;
}

function main() {
  const orari = leggiJSON(FILE_ORARI);
  const tracciati = leggiJSON(FILE_TRACCIATI);
  const fermate = leggiJSON(FILE_FERMATE).fermate;

  if (tracciati.corse.length !== orari.corse.length) {
    errore('orari.corse e tracciati.corse non sono allineati.');
  }

  // Riesecuzione: rimpiazza le corse S2A esistenti senza aggiungere una linea
  // doppia.
  let indiceLinea = orari.linee.findIndex((linea) => linea[0] === LINEA);
  if (indiceLinea >= 0) {
    orari.linee[indiceLinea][1] = 2;
    const vecchie = new Set();
    orari.corse.forEach((corsa, i) => {
      if (corsa[0] === indiceLinea) vecchie.add(i);
    });
    if (vecchie.size) {
      orari.corse = orari.corse.filter((_, i) => !vecchie.has(i));
      tracciati.corse = tracciati.corse.filter((_, i) => !vecchie.has(i));
      console.log('  rimosse          ' + vecchie.size + ' corse S2A esistenti');
    }
  }

  const testo = estraiTesto();
  const dichiarata = estraiValiditaPdf(testo);
  const scelta = scegliPeriodo(periodiValidita.carica().S2A, dichiarata, dataOggi());
  if (!scelta.periodo) errore('periodo S2A non disponibile: controlla scripts/periodi-validita.json.');
  const VALIDITA = scelta.periodo;
  if (scelta.aggiornato) {
    periodiValidita.aggiorna('S2A', VALIDITA);
    console.log('  validità PDF    ' + VALIDITA.inizio + '–' + VALIDITA.fine + ' (aggiornato scripts/periodi-validita.json)');
  } else if (scelta.edizione === 'precedente') {
    console.log('  validità PDF    ' + dichiarata.inizio + '–' + dichiarata.fine +
      ' (edizione precedente): uso ' + VALIDITA.inizio + '–' + VALIDITA.fine + ' di scripts/periodi-validita.json');
  } else if (scelta.edizione === 'corrente') {
    console.log('  validità PDF    ' + VALIDITA.inizio + '–' + VALIDITA.fine + ' (coerente)');
  } else {
    console.log('  validità PDF    non riconosciuta: uso ' + VALIDITA.inizio + '–' + VALIDITA.fine +
      ' di scripts/periodi-validita.json');
  }

  const { corse, scartate } = estraiCorse(testo);
  if (!corse.length) errore('nessuna corsa valida estratta.');

  const coordinate = new Map(fermate.map((f) => [f.id, [f.lon, f.lat]]));
  if (corse.some((c) => c.fermate.some((id) => !coordinate.has(id)))) {
    errore('coordinate mancanti per una stazione Vignola.');
  }

  if (indiceLinea < 0) {
    indiceLinea = orari.linee.length;
    orari.linee.push([LINEA, 2]);
  }
  const baseFermate = orari.fermate.length;
  const indiceFermata = new Map(orari.fermate.map((id, i) => [id, i]));
  STAZIONI.forEach((s) => {
    if (!indiceFermata.has(s.id)) {
      indiceFermata.set(s.id, orari.fermate.length);
      orari.fermate.push(s.id);
    }
  });

  let indiceServizio = orari.servizi.findIndex((servizio) => (
    servizio[0] === 127 && servizio[1] === VALIDITA.inizio && servizio[2] === VALIDITA.fine
  ));
  let serviziAggiunti = 0;
  if (indiceServizio < 0) {
    indiceServizio = orari.servizi.length;
    orari.servizi.push([127, VALIDITA.inizio, VALIDITA.fine]);
    serviziAggiunti = 1;
  }

  const forme = indiceFormePerSequenza(orari, tracciati);
  const creaForma = (sequenza) => {
    const chiave = chiaveSequenza(sequenza);
    if (forme.has(chiave)) return forme.get(chiave);
    const punti = sequenza.map((id) => coordinate.get(id));
    const tabella = [];
    sequenza.forEach((id, i) => tabella.push(indiceFermata.get(id), i));
    const indice = tracciati.forme.length;
    tracciati.forme.push(polilinea(punti));
    tracciati.posizioni.push(tabella);
    forme.set(chiave, indice);
    return indice;
  };

  const nuove = [];
  corse.forEach((corsa) => {
    const fermateCorsa = corsa.fermate.map((id) => indiceFermata.get(id));
    const voce = [indiceLinea, indiceServizio, fermateCorsa[0], corsa.passaggi[0].secondi];
    for (let i = 1; i < fermateCorsa.length; i += 1) {
      voce.push(fermateCorsa[i] - fermateCorsa[i - 1]);
      voce.push(corsa.passaggi[i].secondi - corsa.passaggi[i - 1].secondi);
    }
    orari.corse.push(voce);
    nuove.push({ corsa, forma: creaForma(corsa.fermate) });
  });

  if (!nuove.length) errore('nessuna corsa aggiungibile.');

  nuove.forEach((n) => tracciati.corse.push(n.forma));

  if (tracciati.corse.length !== orari.corse.length) errore('allineamento corse/forme fallito.');

  console.log('Linea ' + LINEA + ' Bologna-Vignola');
  console.log('  corse lette      ' + corse.length);
  console.log('  corse aggiunte   ' + nuove.length + ' (tutti i giorni)');
  console.log('  servizi aggiunti ' + serviziAggiunti);
  console.log('  fermate aggiunte ' + (orari.fermate.length - baseFermate));
  console.log('  andata           ' + corse.filter((c) => c.direzione === 'andata').length);
  console.log('  ritorno          ' + corse.filter((c) => c.direzione === 'ritorno').length);
  if (scartate.length) {
    console.log('  escluse          ' + scartate.length);
    scartate.forEach((c) => console.log('    ' + c.codice + ': ' + c.motivo));
  }
  console.log('');

  if (!SCRIVI) {
    console.log('Prova: nessun file scritto (aggiungi --scrivi).');
    return;
  }

  const serviziRimossi = compattaServizi(orari).rimosse;
  const formeRimosse = compattaTracciati(tracciati).rimosse;
  if (serviziRimossi || formeRimosse) {
    console.log('  ripulite         ' + formeRimosse + ' forme/posizioni orfane, ' + serviziRimossi + ' servizi orfani');
  }

  orari.aggiornato = new Date().toISOString().slice(0, 10);
  tracciati.aggiornato = orari.aggiornato;
  fs.writeFileSync(FILE_ORARI, JSON.stringify(orari));
  fs.writeFileSync(FILE_ORARI + '.gz', zlib.gzipSync(fs.readFileSync(FILE_ORARI), { level: 9 }));
  fs.writeFileSync(FILE_TRACCIATI, JSON.stringify(tracciati));
  fs.writeFileSync(FILE_TRACCIATI + '.gz', zlib.gzipSync(fs.readFileSync(FILE_TRACCIATI), { level: 9 }));
  console.log('Scritto ' + FILE_ORARI + ' e ' + FILE_TRACCIATI + '.');
  console.log('Ora esegui: node scripts/ricostruisci-tracciati.js --scrivi');
}

module.exports = { estraiCorse };

if (require.main === module) main();
