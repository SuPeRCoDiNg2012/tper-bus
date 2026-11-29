'use strict';

/*
 * Controllo di coerenza delle linee per fermata.
 *
 * Confronta:
 *   data/linee-per-fermata.json   elenco ufficiale usato dalla scheda fermata
 *   data/orari.json               corse GTFS che la mappa può davvero disegnare
 *   .tmp-dati/fermate-grezze.json record grezzi regionali, se presenti
 *
 * Non corregge niente: rende visibile la deriva. Esce con codice 1 solo con
 * `--strict`, così può essere usato anche come report senza bloccare il lavoro.
 */

const fs = require('node:fs');
const path = require('node:path');

const RADICE = path.resolve(__dirname, '..');

function leggiJSON(percorso) {
  return JSON.parse(fs.readFileSync(percorso, 'utf8'));
}

function lineeDaGtfs(orari) {
  const perFermata = new Map();
  const fermate = orari.fermate || [];
  const nomi = orari.linee || [];
  (orari.corse || []).forEach((corsa) => {
    const info = nomi[corsa[0]] || ['—'];
    const nome = String(info[0]).toUpperCase();
    let indice = corsa[2];
    const aggiungi = (id) => {
      if (id == null) return;
      const chiave = String(id);
      if (!perFermata.has(chiave)) perFermata.set(chiave, new Set());
      perFermata.get(chiave).add(nome);
    };
    aggiungi(fermate[indice]);
    for (let i = 4; i < corsa.length; i += 2) {
      indice += corsa[i];
      aggiungi(fermate[indice]);
    }
  });
  return perFermata;
}

function lineeDaGrezze(record) {
  const perFermata = new Map();
  (record || []).forEach((voce) => {
    if (!voce || voce.codice == null || voce.codice_linea == null) return;
    const chiave = String(voce.codice);
    if (!perFermata.has(chiave)) perFermata.set(chiave, new Set());
    perFermata.get(chiave).add(String(voce.codice_linea));
  });
  return perFermata;
}

function confronta(ufficiali, reali) {
  const soloUfficiali = new Map();
  const soloReali = new Map();
  const fermateDiverse = [];
  const chiavi = new Set([...ufficiali.keys(), ...reali.keys()]);
  chiavi.forEach((id) => {
    const u = ufficiali.get(id) || new Set();
    const r = reali.get(id) || new Set();
    const mancanti = [...u].filter((nome) => !r.has(nome));
    const aggiunte = [...r].filter((nome) => !u.has(nome));
    if (!mancanti.length && !aggiunte.length) return;
    fermateDiverse.push({ id: id, mancanti: mancanti, aggiunte: aggiunte });
    mancanti.forEach((nome) => soloUfficiali.set(nome, (soloUfficiali.get(nome) || 0) + 1));
    aggiunte.forEach((nome) => soloReali.set(nome, (soloReali.get(nome) || 0) + 1));
  });
  const ordina = (mappa) => [...mappa.entries()].sort((a, b) => b[1] - a[1]);
  return {
    fermateDiverse: fermateDiverse,
    soloUfficiali: ordina(soloUfficiali),
    soloReali: ordina(soloReali)
  };
}

function stampaTitolo(testo) {
  console.log('\n' + testo);
}

function stampaElenco(titolo, elenco, vuoto) {
  console.log('  ' + titolo + ': ' + (elenco.length ? '' : vuoto));
  elenco.slice(0, 12).forEach(([nome, quante]) => {
    console.log('    ' + nome + ' — ' + quante + ' fermate');
  });
  if (elenco.length > 12) console.log('    … e altre ' + (elenco.length - 12) + ' linee');
}

function main() {
  const argomenti = process.argv.slice(2);
  const strict = argomenti.indexOf('--strict') >= 0;
  const json = argomenti.indexOf('--json') >= 0;
  const posizioneGrezze = argomenti.indexOf('--grezze');
  const percorsoGrezze = posizioneGrezze >= 0 && argomenti[posizioneGrezze + 1]
    ? path.resolve(argomenti[posizioneGrezze + 1])
    : path.join(RADICE, '.tmp-dati', 'fermate-grezze.json');

  const ufficialiFile = leggiJSON(path.join(RADICE, 'data', 'linee-per-fermata.json'));
  const ufficiali = new Map(Object.entries(ufficialiFile.linee || {}).map(
    ([id, elenco]) => [String(id), new Set((elenco || []).map((nome) => String(nome)))]
  ));
  const orari = leggiJSON(path.join(RADICE, 'data', 'orari.json'));
  const gtfs = lineeDaGtfs(orari);

  console.log('Verifica linee per fermata');
  console.log('  fermate con elenco ufficiale: ' + ufficiali.size);
  console.log('  fermate con corse GTFS:       ' + gtfs.size);

  const controGtfs = confronta(ufficiali, gtfs);
  console.log('  fermate con differenze:       ' + controGtfs.fermateDiverse.length);
  stampaElenco('linee ufficiali senza corse GTFS', controGtfs.soloUfficiali, 'nessuna');
  stampaElenco('linee GTFS assenti dall’elenco ufficiale', controGtfs.soloReali, 'nessuna');

  let controGrezze = null;
  if (fs.existsSync(percorsoGrezze)) {
    const grezze = lineeDaGrezze(leggiJSON(percorsoGrezze));
    controGrezze = confronta(ufficiali, grezze);
    stampaTitolo('Confronto con i dati grezzi regionali');
    console.log('  fermate con differenze: ' + controGrezze.fermateDiverse.length);
    stampaElenco('linee ufficiali assenti dai grezzi', controGrezze.soloUfficiali, 'nessuna');
    stampaElenco('linee dei grezzi assenti dall’elenco', controGrezze.soloReali, 'nessuna');
  } else {
    stampaTitolo('Dati grezzi non trovati: ' + percorsoGrezze);
    console.log('  Il confronto con il file regionale è saltato.');
  }

  const esempi = controGtfs.fermateDiverse.slice(0, 5);
  if (esempi.length) {
    stampaTitolo('Prime fermate da controllare');
    esempi.forEach((voce) => {
      console.log('  ' + voce.id + ': mancanti [' + voce.mancanti.join(', ') +
        '] · aggiunte [' + voce.aggiunte.join(', ') + ']');
    });
  }

  if (json) {
    // Riassunto piccolo per il pannello ?debug=1: non l'elenco completo (che
    // sarebbe un altro dataset da mantenere), ma i numeri e i primi casi.
    const report = {
      generato: new Date().toISOString().slice(0, 10),
      fermateUfficiali: ufficiali.size,
      fermateGtfs: gtfs.size,
      differenze: controGtfs.fermateDiverse.length,
      lineeSenzaCorse: controGtfs.soloUfficiali.slice(0, 8),
      lineeGtfsAssenti: controGtfs.soloReali.slice(0, 8),
      esempi: controGtfs.fermateDiverse.slice(0, 10)
    };
    const destinazione = path.join(RADICE, 'data', 'salute-dati.json');
    fs.writeFileSync(destinazione, JSON.stringify(report, null, 2) + '\n');
    console.log('\nReport per il pannello debug: ' + path.relative(RADICE, destinazione));
  }

  if (strict && controGtfs.fermateDiverse.length) {
    console.error('\nVerifica strict: ci sono fermate con elenco e GTFS diversi.');
    process.exitCode = 1;
  }
}

if (require.main === module) main();

module.exports = { lineeDaGtfs: lineeDaGtfs, lineeDaGrezze: lineeDaGrezze, confronta: confronta };
