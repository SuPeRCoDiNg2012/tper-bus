#!/usr/bin/env node
/**
 * aggiungi-s1.js
 *
 * Aggiunge al dataset le corse della linea S1 Bologna–Porretta Terme,
 * estratte dal PDF ufficiale TPER/SFM:
 *
 *   https://www.sfmbo.it/Engine/RAServeFile.php/f/Orari/Orario_linea_S1A_Porretta_Bologna_Pianoro.pdf
 *
 * USO
 *   node scripts/aggiungi-s1.js --pdf .tmp-pdf/s1.pdf
 *   node scripts/aggiungi-s1.js --testo .tmp-pdf/s1-table.txt
 *   node scripts/aggiungi-s1.js --testo ... --scrivi
 *
 * Senza --scrivi non tocca i dati: stampa il riepilogo e le validazioni.
 * Con --scrivi aggiorna data/orari.json(.gz) e data/tracciati.json(.gz).
 *
 * Il PDF elenca le fermate da Bologna a Porretta e oltre verso Pistoia.
 * Vengono importate solo le corse che servono sia Bologna C.le sia Porretta
 * Terme, troncate a Porretta: le fermate oltre Porretta (Pistoia) non sono
 * nell'app. Il parser legge il layout «IN TRENO» con `pdftotext -table`:
 * le colonne con simbolo L sono treni regionali, quelle con 0 autobus.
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
const PDF_PREDEFINITO = path.join(RADICE, '.tmp-pdf', 's1.pdf');
const TESTO_PREDEFINITO = path.join(RADICE, '.tmp-pdf', 's1-table.txt');

const ARGS = process.argv.slice(2);
const SCRIVI = ARGS.includes('--scrivi');
const indicePdf = ARGS.indexOf('--pdf');
const indiceTesto = ARGS.indexOf('--testo');
const PDF = indicePdf >= 0 && ARGS[indicePdf + 1] ? ARGS[indicePdf + 1] : PDF_PREDEFINITO;
const TESTO = indiceTesto >= 0 && ARGS[indiceTesto + 1] ? ARGS[indiceTesto + 1] : null;

const MASCHERA_TUTTI_I_GIORNI = 127;
const LINEA = 'S1A';

// Stazioni della S1 tra Bologna e Porretta, nell'ordine di andata.
const STAZIONI = [
  { nome: 'Bologna Centrale', id: 'TRN001' },
  { nome: 'Bologna Borgo Panigale', id: 'TRN012' },
  { nome: 'Casteldebole', id: 'TRN013' },
  { nome: 'Casalecchio Garibaldi', id: 'TRN004' },
  { nome: 'Casalecchio di Reno', id: 'TRN027' },
  { nome: 'Borgonuovo', id: 'TRN028' },
  { nome: 'Pontecchio Marconi', id: 'TRN029' },
  { nome: 'Sasso Marconi', id: 'TRN007' },
  { nome: 'Lama di Reno', id: 'TRN030' },
  { nome: 'Marzabotto', id: 'TRN008' },
  { nome: 'Pian di Venola', id: 'TRN031' },
  { nome: 'Pioppe di Salvaro', id: 'TRN032' },
  { nome: 'Vergato', id: 'TRN033' },
  { nome: 'Carbona', id: 'TRN034' },
  { nome: 'Riola', id: 'TRN035' },
  { nome: 'Silla', id: 'TRN036' },
  { nome: 'Porretta Terme', id: 'TRN037' }
];

// Oltre Porretta: servono solo a riconoscere le righe, poi vengono scartate.
const ALTRE_STAZIONI = [
  { nome: 'Ponte della Venturina', id: 'X62' },
  { nome: 'Molino del Pallone', id: 'X66' },
  { nome: 'Biagioni Lagacci', id: 'X69' },
  { nome: 'Pracchia', id: 'X74' },
  { nome: 'S. Mommè', id: 'X77' },
  { nome: 'Castagno', id: 'X79' },
  { nome: 'Corbezzi', id: 'X81' },
  { nome: 'Pistoia Ovest', id: 'X97' },
  { nome: 'Pistoia', id: 'X99' }
];

const NOMI = [...STAZIONI, ...ALTRE_STAZIONI].sort((a, b) => b.nome.length - a.nome.length);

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
    errore('PDF non trovato: ' + PDF + '\nScaricalo dalla pagina SFMBO della linea S1 o passa --pdf/--testo.');
  }
  const uscita = path.join(RADICE, '.tmp-pdf', 's1-table.txt');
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

const NOMI_FERMATE = NOMI.map((stazione) => stazione.nome);
const ID_PER_NOME = new Map(NOMI.map((stazione) => [stazione.nome, stazione.id]));

function sequenzaValida(fermate, direzione) {
  const canonica = direzione === 'andata' ? STAZIONI.map((s) => s.id) : STAZIONI.map((s) => s.id).reverse();
  let j = 0;
  for (const id of fermate) {
    while (j < canonica.length && canonica[j] !== id) j += 1;
    if (j >= canonica.length) return false;
  }
  return true;
}

function estraiCorse(testo) {
  const colonne = estraiColonne(testo, NOMI_FERMATE);
  const corse = [];
  const scartate = [];

  colonne.forEach((colonna) => {
    if (colonna.simbolo !== 'L') return;
    const tempi = tempiSecondi(colonna.fermate);
    if (!tempi) {
      scartate.push({ codice: colonna.codice, motivo: 'orari non crescenti' });
      return;
    }
    const ids = colonna.fermate.map((fermata) => ID_PER_NOME.get(fermata.nome));
    if (!ids.includes('TRN001') || !ids.includes('TRN037')) return;
    const da = ids.indexOf('TRN001');
    const a = ids.indexOf('TRN037');
    const fermate = da < a ? ids.slice(da, a + 1) : ids.slice(a, da + 1);
    const parteTempi = da < a ? tempi.slice(da, a + 1) : tempi.slice(a, da + 1);
    if (fermate.length < 2) return;
    for (let i = 1; i < parteTempi.length; i += 1) {
      if (parteTempi[i] <= parteTempi[i - 1]) {
        scartate.push({ codice: colonna.codice, motivo: 'orari non crescenti' });
        return;
      }
    }
    const direzione = da < a ? 'andata' : 'ritorno';
    if (!sequenzaValida(fermate, direzione)) {
      scartate.push({ codice: colonna.codice, motivo: 'sequenza fermate fuori ordine' });
      return;
    }
    corse.push({ codice: colonna.codice, direzione, fermate, tempi: parteTempi });
  });

  const viste = new Set();
  const uniche = [];
  corse.forEach((corsa) => {
    const chiave = corsa.fermate.join('-') + '|' + corsa.tempi.join(',');
    if (viste.has(chiave)) return;
    viste.add(chiave);
    uniche.push(corsa);
  });
  return { corse: uniche, lette: corse.length, scartate };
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
  const testo = estraiTesto();
  const dichiarata = estraiValiditaPdf(testo);
  // Il periodo del PDF non blocca più l'import: se il PDF è più nuovo si
  // aggiorna scripts/periodi-validita.json, se è ancora la stagione prima si
  // usa il periodo salvato (o quello del calendario se è scaduto).
  const scelta = scegliPeriodo(periodiValidita.carica().S1, dichiarata, dataOggi());
  if (!scelta.periodo) errore('periodo S1 non disponibile: controlla scripts/periodi-validita.json.');
  const VALIDITA = scelta.periodo;
  if (scelta.aggiornato) {
    periodiValidita.aggiorna('S1', VALIDITA);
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

  const { corse, lette, scartate } = estraiCorse(testo);
  if (!corse.length) errore('nessuna corsa S1 valida estratta.');

  console.log('Linea S1 Bologna–Porretta Terme');
  console.log('  corse lette      ' + lette);
  console.log('  corse valide     ' + corse.length + ' (dopo aver tolto le copie identiche)');
  console.log('  andata           ' + corse.filter((c) => c.direzione === 'andata').length);
  console.log('  ritorno          ' + corse.filter((c) => c.direzione === 'ritorno').length);
  console.log('  periodo          ' + VALIDITA.inizio + '–' + VALIDITA.fine + ' (tutti i giorni)');
  if (scartate.length) {
    console.log('  escluse          ' + scartate.length);
    scartate.forEach((c) => console.log('    ' + c.codice + ': ' + c.motivo));
  }
  console.log('');

  if (!SCRIVI) {
    console.log('Prova: nessun file scritto (aggiungi --scrivi).');
    return;
  }

  const orari = leggiJSON(FILE_ORARI);
  const tracciati = leggiJSON(FILE_TRACCIATI);
  const fermate = leggiJSON(FILE_FERMATE).fermate;
  const coordinate = new Map(fermate.map((f) => [f.id, [f.lon, f.lat]]));

  if (tracciati.corse.length !== orari.corse.length) {
    errore('orari.corse e tracciati.corse non sono allineati.');
  }

  // Riesecuzione: si rimpiazzano solo le corse S1A Bologna–Porretta, mentre
  // il ramo Pianoro aggiunto da aggiungi-sfm.py resta dov'è.
  const fermateCorsa = (corsa) => {
    const ids = [orari.fermate[corsa[2]]];
    let indice = corsa[2];
    for (let i = 4; i < corsa.length; i += 2) {
      indice += corsa[i];
      ids.push(orari.fermate[indice]);
    }
    return ids;
  };
  const vecchiePorretta = new Set();
  orari.corse.forEach((corsa, i) => {
    const linea = orari.linee[corsa[0]];
    if (linea && linea[0] === LINEA && fermateCorsa(corsa).includes('TRN037')) {
      vecchiePorretta.add(i);
    }
  });
  if (vecchiePorretta.size) {
    orari.corse = orari.corse.filter((_, i) => !vecchiePorretta.has(i));
    tracciati.corse = tracciati.corse.filter((_, i) => !vecchiePorretta.has(i));
    console.log('  rimosse          ' + vecchiePorretta.size + ' corse S1A Porretta esistenti');
  }

  const indiceFermata = new Map(orari.fermate.map((id, i) => [id, i]));
  const formePerSequenza = indiceFormePerSequenza(orari, tracciati);
  STAZIONI.forEach((stazione) => {
    if (!indiceFermata.has(stazione.id)) {
      indiceFermata.set(stazione.id, orari.fermate.length);
      orari.fermate.push(stazione.id);
    }
  });

  let indiceLinea = orari.linee.findIndex((linea) => linea[0] === LINEA && linea[1] === 2);
  if (indiceLinea < 0) {
    indiceLinea = orari.linee.length;
    orari.linee.push([LINEA, 2]);
  }

  let indiceServizio = orari.servizi.findIndex((servizio) => (
    servizio[0] === MASCHERA_TUTTI_I_GIORNI &&
    servizio[1] === VALIDITA.inizio &&
    servizio[2] === VALIDITA.fine
  ));
  if (indiceServizio < 0) {
    indiceServizio = orari.servizi.length;
    orari.servizi.push([MASCHERA_TUTTI_I_GIORNI, VALIDITA.inizio, VALIDITA.fine]);
  }

  corse.forEach((corsa) => {
    const indici = corsa.fermate.map((id) => indiceFermata.get(id));
    const voce = [indiceLinea, indiceServizio, indici[0], corsa.tempi[0]];
    for (let i = 1; i < indici.length; i += 1) {
      voce.push(indici[i] - indici[i - 1]);
      voce.push(corsa.tempi[i] - corsa.tempi[i - 1]);
    }
    orari.corse.push(voce);

    const punti = corsa.fermate.map((id) => coordinate.get(id));
    if (punti.some((punto) => !punto)) errore('coordinate mancanti per una stazione S1.');
    const chiave = chiaveSequenza(corsa.fermate);
    let indiceForma = formePerSequenza.get(chiave);
    if (indiceForma === undefined) {
      const tabella = [];
      indici.forEach((indice, i) => tabella.push(indice, i));
      indiceForma = tracciati.forme.length;
      tracciati.forme.push(polilinea(punti));
      tracciati.posizioni.push(tabella);
      formePerSequenza.set(chiave, indiceForma);
    }
    tracciati.corse.push(indiceForma);
  });

  if (tracciati.corse.length !== orari.corse.length) errore('allineamento corse/forme fallito.');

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
