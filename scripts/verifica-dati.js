#!/usr/bin/env node
/**
 * verifica-dati.js
 *
 * Controllo locale di qualità dei dati in data/. Non usa IA, non chiama la rete
 * e non corregge niente: segnala i casi da verificare.
 *
 * Controlli:
 *   - coordinate sospette (non valide, azzerate, fuori regione, invertite,
 *     fermate bus lontane dal centro della propria zona);
 *   - fermate duplicate (stesso nome normalizzato e posizione entro 1 m);
 *   - zone incoerenti (formato non valido, stessa fermata con due zone,
 *     fermate bus in zona urbana lontane da Bologna);
 *   - linee non associate a una fermata (fermate inesistenti nell'elenco
 *     ufficiale, elenchi vuoti o non validi, linee degli orari mai elencate);
 *   - fermate senza orari (assenti da orari.fermate) e pali duplicati
 *     (stesso nome e tipo entro 3,5 m, stessa direzione di marcia).
 *
 * Uscita: 0 di default (è un report), 1 con --strict se trova qualcosa.
 *
 * Uso:
 *   node scripts/verifica-dati.js [--json] [--strict] [--max 20]
 *                                 [--cartella data]
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const Linee = require('../linee');
const Pulizia = require('./pulisci-dati');

const RADICE = path.resolve(__dirname, '..');

const LIMITI_REGIONE = { latMin: 43.5, latMax: 45.2, lonMin: 9.5, lonMax: 12.5 };
const CENTRO_BOLOGNA = { lat: 44.494887, lon: 11.3426163 };
const ZONE_URBANE = new Set(['500', '501', '502', '503', '504', '505', '506', '507', '508', '509']);
const ZONA_MIN = 400;
const ZONA_MAX = 799;

const SOGLIA_DUPLICATI_M = 1;
const SOGLIA_PALI_M = Pulizia.SOGLIA_PALI_M;
const SOGLIA_ZONE_STESSA_FERMATA_M = 5;
const SOGLIA_LONTANA_ZONA_KM = 15;
const SOGLIA_URBANA_LONTANA_KM = 12;
const MIN_FERMATE_ZONA = 5;

const TIPI_LINEA = { 1: 'bus', 2: 'treno', 3: 'bus' };

function distanzaMetri(a, b) {
  const raggio = 6371000;
  const rad = Math.PI / 180;
  const dlat = (b.lat - a.lat) * rad;
  const dlon = (b.lon - a.lon) * rad;
  const x = Math.sin(dlat / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dlon / 2) ** 2;
  return 2 * raggio * Math.asin(Math.sqrt(x));
}

function normalizzaNome(testo) {
  return String(testo == null ? '' : testo)
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function mediana(valori) {
  const ordinati = valori.slice().sort((a, b) => a - b);
  return ordinati[Math.floor(ordinati.length / 2)];
}

function coordinateValide(fermata) {
  return Number.isFinite(fermata.lat) && Number.isFinite(fermata.lon);
}

/** Coordinate sospette: valori impossibili o fermate bus lontane dalla zona. */
function controllaCoordinate(fermate) {
  const sospette = [];
  for (const f of fermate) {
    if (!coordinateValide(f)) {
      sospette.push({
        tipo: 'coordinate-non-valide', id: f.id, nome: f.nome,
        lat: f.lat, lon: f.lon, motivo: 'latitudine o longitudine mancante o non numerica'
      });
      continue;
    }
    if (f.lat === 0 || f.lon === 0) {
      sospette.push({
        tipo: 'coordinate-azzerate', id: f.id, nome: f.nome,
        lat: f.lat, lon: f.lon, motivo: 'latitudine o longitudine uguale a zero'
      });
      continue;
    }
    const fuoriLat = f.lat < LIMITI_REGIONE.latMin || f.lat > LIMITI_REGIONE.latMax;
    const fuoriLon = f.lon < LIMITI_REGIONE.lonMin || f.lon > LIMITI_REGIONE.lonMax;
    if (fuoriLat || fuoriLon) {
      const invertite = f.lat >= LIMITI_REGIONE.lonMin && f.lat <= LIMITI_REGIONE.lonMax &&
        f.lon >= LIMITI_REGIONE.latMin && f.lon <= LIMITI_REGIONE.latMax;
      sospette.push({
        tipo: 'fuori-regione', id: f.id, nome: f.nome, lat: f.lat, lon: f.lon,
        motivo: invertite ? 'latitudine e longitudine sembrano invertite' :
          'fuori dai limiti dell’Emilia-Romagna (' + LIMITI_REGIONE.latMin + '–' +
          LIMITI_REGIONE.latMax + ' N, ' + LIMITI_REGIONE.lonMin + '–' + LIMITI_REGIONE.lonMax + ' E)'
      });
    }
  }

  // Una fermata bus molto lontana dalle altre della sua zona può avere la zona
  // sbagliata o le coordinate sbagliate. Le stazioni ferroviarie sono escluse:
  // usano zone tariffarie diverse e coprono tutta la regione.
  const perZona = new Map();
  for (const f of fermate) {
    if (f.tipo !== 'bus' || !coordinateValide(f) || !f.zona) continue;
    const zona = String(f.zona);
    if (!perZona.has(zona)) perZona.set(zona, []);
    perZona.get(zona).push(f);
  }
  for (const [zona, elenco] of perZona) {
    if (elenco.length < MIN_FERMATE_ZONA) continue;
    const centro = {
      lat: mediana(elenco.map((f) => f.lat)),
      lon: mediana(elenco.map((f) => f.lon))
    };
    for (const f of elenco) {
      const km = distanzaMetri(centro, f) / 1000;
      if (km > SOGLIA_LONTANA_ZONA_KM) {
        sospette.push({
          tipo: 'lontana-dalla-zona', id: f.id, nome: f.nome, zona: zona,
          lat: f.lat, lon: f.lon, km: Math.round(km),
          motivo: 'fermata bus a ' + Math.round(km) + ' km dal centro della zona ' + zona +
            ' (soglia ' + SOGLIA_LONTANA_ZONA_KM + ' km)'
        });
      }
    }
  }

  sospette.sort((a, b) => String(a.tipo).localeCompare(String(b.tipo)) ||
    String(a.id).localeCompare(String(b.id)));
  return sospette;
}

/**
 * Fermate duplicate: stesso nome normalizzato e coordinate entro `sogliaMetri`.
 * Le fermate vicine con nome diverso (direzioni opposte, interscambi) non sono
 * segnalate qui. Le coppie con tipi diversi sono possibili interscambi.
 */
function trovaDuplicate(fermate, sogliaMetri) {
  const soglia = Number.isFinite(sogliaMetri) ? sogliaMetri : SOGLIA_DUPLICATI_M;
  const perNome = new Map();
  for (const f of fermate) {
    if (!coordinateValide(f)) continue;
    const chiave = normalizzaNome(f.nome);
    if (!chiave) continue;
    if (!perNome.has(chiave)) perNome.set(chiave, []);
    perNome.get(chiave).push(f);
  }
  const coppie = [];
  for (const elenco of perNome.values()) {
    if (elenco.length < 2) continue;
    for (let i = 0; i < elenco.length; i += 1) {
      for (let j = i + 1; j < elenco.length; j += 1) {
        const a = elenco[i];
        const b = elenco[j];
        if (String(a.id) === String(b.id)) continue;
        const distanza = distanzaMetri(a, b);
        if (distanza > soglia) continue;
        coppie.push({
          nome: a.nome,
          a: { id: a.id, nome: a.nome, tipo: a.tipo, zona: a.zona },
          b: { id: b.id, nome: b.nome, tipo: b.tipo, zona: b.zona },
          distanza: Math.round(distanza * 10) / 10,
          stessoTipo: a.tipo === b.tipo
        });
      }
    }
  }
  coppie.sort((x, y) => Number(y.stessoTipo) - Number(x.stessoTipo) ||
    x.distanza - y.distanza || String(x.nome).localeCompare(String(y.nome)));
  return coppie;
}

/** Zone incoerenti: formato, stessa fermata con due zone, zona urbana lontana. */
function controllaZone(fermate) {
  const problemi = [];
  const visti = new Set();
  for (const f of fermate) {
    const zona = f.zona == null ? '' : String(f.zona);
    const numero = Number(zona);
    if (!/^\d{3}$/.test(zona)) {
      const chiave = 'formato|' + f.id;
      if (!visti.has(chiave)) {
        visti.add(chiave);
        problemi.push({
          tipo: 'zona-non-valida', id: f.id, nome: f.nome, zona: zona,
          motivo: 'zona mancante o non composta da 3 cifre'
        });
      }
    } else if (numero < ZONA_MIN || numero > ZONA_MAX) {
      const chiave = 'intervallo|' + f.id;
      if (!visti.has(chiave)) {
        visti.add(chiave);
        problemi.push({
          tipo: 'zona-non-valida', id: f.id, nome: f.nome, zona: zona,
          motivo: 'zona fuori dall’intervallo noto ' + ZONA_MIN + '–' + ZONA_MAX
        });
      }
    }
  }

  const perNome = new Map();
  for (const f of fermate) {
    if (!coordinateValide(f) || !f.zona) continue;
    const chiave = normalizzaNome(f.nome);
    if (!chiave) continue;
    if (!perNome.has(chiave)) perNome.set(chiave, []);
    perNome.get(chiave).push(f);
  }
  for (const elenco of perNome.values()) {
    if (elenco.length < 2) continue;
    for (let i = 0; i < elenco.length; i += 1) {
      for (let j = i + 1; j < elenco.length; j += 1) {
        const a = elenco[i];
        const b = elenco[j];
        if (String(a.id) === String(b.id) || String(a.zona) === String(b.zona)) continue;
        const distanza = distanzaMetri(a, b);
        if (distanza > SOGLIA_ZONE_STESSA_FERMATA_M) continue;
        problemi.push({
          tipo: 'zone-diverse-stessa-fermata', nome: a.nome,
          a: { id: a.id, zona: a.zona, tipo: a.tipo },
          b: { id: b.id, zona: b.zona, tipo: b.tipo },
          distanza: Math.round(distanza * 10) / 10,
          motivo: 'stessa fermata a ' + Math.round(distanza * 10) / 10 + ' m con zone ' +
            a.zona + ' e ' + b.zona
        });
      }
    }
  }

  for (const f of fermate) {
    if (f.tipo !== 'bus' || !coordinateValide(f) || !ZONE_URBANE.has(String(f.zona))) continue;
    const km = distanzaMetri(CENTRO_BOLOGNA, f) / 1000;
    if (km > SOGLIA_URBANA_LONTANA_KM) {
      problemi.push({
        tipo: 'zona-urbana-lontana', id: f.id, nome: f.nome, zona: f.zona,
        km: Math.round(km),
        motivo: 'fermata bus in zona urbana ' + f.zona + ' a ' + Math.round(km) +
          ' km da Bologna (soglia ' + SOGLIA_URBANA_LONTANA_KM + ' km)'
      });
    }
  }

  return problemi;
}

/**
 * Linee non associate a una fermata:
 *   - chiavi di linee-per-fermata.json che non esistono in fermate.json;
 *   - elenchi vuoti o con voci non valide;
 *   - linee presenti in orari.json che nessuna fermata elenca nell'elenco
 *     ufficiale (confronto sulla linea base: 19A/19X/19/ contano come 19).
 */
function controllaLinee(fermate, lineePerFermata, orari) {
  const elenco = (lineePerFermata && lineePerFermata.linee) || {};
  const ids = new Set(fermate.map((f) => String(f.id)));
  const associazioniOrfane = [];
  const vuote = [];
  const vociNonValide = [];
  const lineeUfficialiBase = new Map();

  for (const [idFermata, linee] of Object.entries(elenco)) {
    if (!ids.has(String(idFermata))) {
      associazioniOrfane.push({
        id: idFermata,
        linee: Array.isArray(linee) ? linee : [],
        motivo: 'fermata assente da fermate.json'
      });
    }
    if (!Array.isArray(linee) || linee.length === 0) {
      vuote.push({ id: idFermata, motivo: 'elenco linee vuoto o non valido' });
      continue;
    }
    linee.forEach((nome) => {
      if (typeof nome !== 'string' || !nome.trim()) {
        vociNonValide.push({ id: idFermata, valore: nome });
        return;
      }
      const base = Linee.base(nome);
      if (!lineeUfficialiBase.has(base)) lineeUfficialiBase.set(base, new Set());
      lineeUfficialiBase.get(base).add(nome);
    });
  }

  const lineeOrari = new Map();
  for (const voce of (orari && orari.linee) || []) {
    if (!Array.isArray(voce)) continue;
    const nome = String(voce[0] == null ? '' : voce[0]).trim();
    if (!nome) continue;
    const base = Linee.base(nome);
    if (!lineeOrari.has(base)) {
      lineeOrari.set(base, {
        linea: base,
        nomi: new Set(),
        tipo: TIPI_LINEA[voce[1]] || 'altro'
      });
    }
    lineeOrari.get(base).nomi.add(nome.toUpperCase());
  }
  const lineeNonAssociate = [];
  for (const [base, info] of lineeOrari) {
    if (lineeUfficialiBase.has(base)) continue;
    lineeNonAssociate.push({
      linea: base,
      nomi: [...info.nomi].sort(),
      tipo: info.tipo
    });
  }
  lineeNonAssociate.sort((a, b) => a.linea.localeCompare(b.linea, 'it', { numeric: true }));

  return {
    associazioniOrfane,
    vuote,
    vociNonValide,
    lineeNonAssociate,
    fermateConLinee: Object.keys(elenco).length
  };
}

/** Fermate assenti da orari.fermate: nessuna corsa le serve. */
function trovaSenzaOrari(fermate, orari) {
  const idOrari = new Set(((orari && orari.fermate) || []).map((id) => String(id)));
  return (fermate || [])
    .filter((f) => !idOrari.has(String(f.id)))
    .map((f) => ({ id: f.id, nome: f.nome, tipo: f.tipo, zona: f.zona }));
}

/** Esegue tutti i controlli sui dati già letti. */
function analizza(dati) {
  const fermate = (dati.fermate && dati.fermate.fermate) || [];
  const lineePerFermata = dati.lineePerFermata || {};
  const orari = dati.orari || {};
  const coordinate = controllaCoordinate(fermate);
  const tutteDuplicate = trovaDuplicate(fermate);
  // Un bus e un treno nello stesso punto sono un interscambio, non un doppione.
  const duplicate = tutteDuplicate.filter((d) => d.stessoTipo);
  const interscambi = tutteDuplicate.filter((d) => !d.stessoTipo);
  const paliDuplicati = Pulizia.trovaPaliDuplicati(fermate, orari);
  const senzaOrari = trovaSenzaOrari(fermate, orari);
  const zone = controllaZone(fermate);
  const linee = controllaLinee(fermate, lineePerFermata, orari);
  const totale = coordinate.length + duplicate.length + paliDuplicati.length +
    senzaOrari.length + zone.length +
    linee.associazioniOrfane.length + linee.vuote.length + linee.vociNonValide.length +
    linee.lineeNonAssociate.length;
  return {
    conteggi: {
      fermate: fermate.length,
      fermateConLinee: linee.fermateConLinee,
      lineeOrari: new Set(((orari && orari.linee) || []).map((v) => String(v[0]).toUpperCase())).size,
      corse: ((orari && orari.corse) || []).length
    },
    coordinate,
    duplicate,
    interscambi,
    paliDuplicati,
    senzaOrari,
    zone,
    linee,
    totale
  };
}

function leggiJSON(percorso) {
  return JSON.parse(fs.readFileSync(percorso, 'utf8'));
}

function aiuto() {
  console.log('Uso: node scripts/verifica-dati.js [--json] [--strict] [--max N] [--cartella PERCORSO]');
  console.log('  --json      stampa il risultato in JSON');
  console.log('  --strict    esce con codice 1 se trova almeno un problema');
  console.log('  --max N     quanti esempi stampare per sezione (default 20)');
  console.log('  --cartella  cartella dei dati (default: data)');
}

function stampaElenco(titolo, righe, vuoto, max) {
  console.log('  ' + titolo + ': ' + (righe.length ? '' : vuoto));
  righe.slice(0, max).forEach((riga) => console.log('    ' + riga));
  if (righe.length > max) console.log('    … e altri ' + (righe.length - max));
}

function stampaReport(esito, cartella, max) {
  console.log('Controllo dati locali — ' + path.relative(RADICE, cartella));
  console.log('  fermate ' + esito.conteggi.fermate + ' · fermate con linee ' +
    esito.conteggi.fermateConLinee + ' · linee distinte negli orari ' + esito.conteggi.lineeOrari +
    ' · corse ' + esito.conteggi.corse);
  console.log('');

  console.log('1) Coordinate sospette: ' + esito.coordinate.length);
  stampaElenco('casi', esito.coordinate.map((v) => v.tipo + ' · ' + v.id + ' ' + v.nome +
    (v.zona ? ' (zona ' + v.zona + ')' : '') + ' — ' + v.motivo), 'nessuna', max);
  console.log('');

  console.log('2) Fermate duplicate (stesso nome e tipo, entro ' + SOGLIA_DUPLICATI_M + ' m): ' +
    esito.duplicate.length + ' coppie');
  stampaElenco('coppie', esito.duplicate.map((d) =>
    d.nome + ' · ' + d.a.id + ' (' + d.a.tipo + ', zona ' + d.a.zona + ') ↔ ' +
    d.b.id + ' (' + d.b.tipo + ', zona ' + d.b.zona + ') · ' + d.distanza + ' m'), 'nessuna', max);
  console.log('  interscambi bus/treno nello stesso punto (ammessi): ' + esito.interscambi.length);
  stampaElenco('interscambi', esito.interscambi.map((d) =>
    d.nome + ' · ' + d.a.id + ' (' + d.a.tipo + ') ↔ ' + d.b.id + ' (' + d.b.tipo + ') · ' +
    d.distanza + ' m'), '', max);
  console.log('');

  const perTipoZona = new Map();
  esito.zone.forEach((z) => perTipoZona.set(z.tipo, (perTipoZona.get(z.tipo) || 0) + 1));
  console.log('3) Zone incoerenti: ' + esito.zone.length +
    (esito.zone.length ? ' (' + [...perTipoZona.entries()].map(([t, n]) => t + ' ' + n).join(', ') + ')' : ''));
  stampaElenco('casi', esito.zone.map((z) =>
    z.tipo + ' · ' + (z.a ? z.nome + ' · ' + z.a.id + ' zona ' + z.a.zona + ' ↔ ' +
      z.b.id + ' zona ' + z.b.zona + ' · ' + z.distanza + ' m' :
      z.id + ' ' + z.nome + ' (zona ' + z.zona + ') — ' + z.motivo)), 'nessuna', max);
  console.log('');

  const l = esito.linee;
  console.log('4) Linee non associate a una fermata');
  stampaElenco('associazioni a fermate inesistenti', l.associazioniOrfane.map((v) =>
    v.id + ': ' + v.linee.join(', ') + ' — ' + v.motivo), 'nessuna', max);
  stampaElenco('elenchi vuoti o non validi', l.vuote.map((v) => v.id + ' — ' + v.motivo)
    .concat(l.vociNonValide.map((v) => v.id + ' — voce non valida: ' + JSON.stringify(v.valore))),
    'nessuno', max);
  const bus = l.lineeNonAssociate.filter((v) => v.tipo !== 'treno').length;
  const treni = l.lineeNonAssociate.filter((v) => v.tipo === 'treno').length;
  console.log('  linee presenti negli orari ma non elencate a nessuna fermata: ' +
    l.lineeNonAssociate.length + ' (' + bus + ' bus, ' + treni + ' treni)');
  if (l.lineeNonAssociate.length) {
    const elenco = l.lineeNonAssociate.map((v) => v.linea + (v.tipo === 'treno' ? ' (treno)' : ''));
    elenco.slice(0, max).forEach((riga) => console.log('    ' + riga));
    if (elenco.length > max) console.log('    … e altre ' + (elenco.length - max));
  }
  console.log('');

  console.log('5) Fermate senza orari (nessuna corsa): ' + esito.senzaOrari.length);
  stampaElenco('fermate', esito.senzaOrari.map((v) => v.id + ' ' + v.nome +
    ' (zona ' + v.zona + ')'), 'nessuna', max);
  console.log('');

  console.log('6) Pali duplicati (stesso nome e tipo, entro ' + SOGLIA_PALI_M +
    ' m, stessa direzione): ' + esito.paliDuplicati.length + ' coppie');
  stampaElenco('coppie', esito.paliDuplicati.map((d) =>
    d.nome + ' · ' + d.a.id + ' ↔ ' + d.b.id + ' · ' + d.distanza + ' m' +
    (d.cos == null ? '' : ' · direzione ' + d.cos)), 'nessuna', max);
  console.log('');

  console.log('Totale segnalazioni: ' + esito.totale +
    (esito.totale ? ' (nessuna correzione automatica: controllare i casi elencati)' : ''));
}

function main() {
  const argomenti = process.argv.slice(2);
  let json = false;
  let strict = false;
  let max = 20;
  let cartella = path.join(RADICE, 'data');
  for (let i = 0; i < argomenti.length; i += 1) {
    const arg = argomenti[i];
    if (arg === '--json') json = true;
    else if (arg === '--strict') strict = true;
    else if (arg === '--aiuto' || arg === '-h' || arg === '--help') { aiuto(); return; }
    else if (arg === '--max') {
      max = Math.max(1, parseInt(argomenti[++i], 10) || 20);
    } else if (arg === '--cartella') {
      const valore = argomenti[++i];
      if (!valore) { console.error('Manca il percorso dopo --cartella'); process.exitCode = 2; return; }
      cartella = path.resolve(valore);
    } else {
      console.error('Argomento non riconosciuto: ' + arg + ' (usa --aiuto)');
      process.exitCode = 2;
      return;
    }
  }

  let dati;
  try {
    dati = {
      fermate: leggiJSON(path.join(cartella, 'fermate.json')),
      lineePerFermata: leggiJSON(path.join(cartella, 'linee-per-fermata.json')),
      orari: leggiJSON(path.join(cartella, 'orari.json'))
    };
  } catch (errore) {
    console.error('Impossibile leggere i dati in ' + cartella + ': ' + errore.message);
    process.exitCode = 2;
    return;
  }

  const esito = analizza(dati);
  if (json) {
    console.log(JSON.stringify({
      cartella: path.relative(RADICE, cartella) || '.',
      generato: new Date().toISOString().slice(0, 10),
      ...esito
    }, null, 2));
  } else {
    stampaReport(esito, cartella, max);
  }
  if (strict && esito.totale > 0) {
    console.error('\nVerifica strict: ' + esito.totale + ' segnalazioni da controllare.');
    process.exitCode = 1;
  }
}

if (require.main === module) main();

module.exports = {
  normalizzaNome,
  distanzaMetri,
  controllaCoordinate,
  trovaDuplicate,
  trovaSenzaOrari,
  controllaZone,
  controllaLinee,
  analizza,
  SOGLIA_DUPLICATI_M,
  SOGLIA_PALI_M,
  SOGLIA_ZONE_STESSA_FERMATA_M
};
