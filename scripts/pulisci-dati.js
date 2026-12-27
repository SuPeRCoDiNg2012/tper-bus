#!/usr/bin/env node
/**
 * pulisci-dati.js
 *
 * Pulizia deterministica e ripetibile del dataset in data/, senza rete:
 *   - toglie le fermate senza corse negli orari (l'utente non può sceglierle);
 *   - unifica le zone incoerenti della stessa fermata;
 *   - unisce i pali duplicati (stesso nome e tipo entro 3,5 m, stessa
 *     direzione di marcia) e rimappa orari, tracciati e varianti;
 *   - elenca a ogni fermata tutte le linee che la servono negli orari;
 *   - toglie da linee-per-fermata le fermate non più presenti.
 *
 * Le funzioni sono pure: `pulisci(dati)` non modifica gli oggetti passati.
 * Uso:
 *   node scripts/pulisci-dati.js [--cartella data] [--dry-run] [--json]
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const Linee = require('../linee');
const versioneAPI = require('./genera-versione');

const RADICE = path.resolve(__dirname, '..');

const SOGLIA_PALI_M = 3.5;
const SOGLIA_ZONE_M = 5;
const RAGGIO_NOME_ZONA_M = 150;
const COS_OPPOSTI = -0.5;
const SOGLIA_DUPLICATI_M = 1;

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

function coordinateValide(f) {
  return f && Number.isFinite(f.lat) && Number.isFinite(f.lon);
}

function baseLinea(nome) {
  const testo = String(nome == null ? '' : nome).trim().toUpperCase();
  const sfm = /^S(\d+)[A-Z]$/.exec(testo);
  if (sfm) return 'S' + sfm[1];
  const bus = /^(\d+)(?:[A-Z]+|\/)$/.exec(testo);
  return bus ? bus[1] : testo;
}

function normalizzaFermata(valore) {
  return String(valore == null ? '' : valore).trim().replace(/^[bf](?=\d)/, '');
}

function improntaCorsa(testo) {
  let hash = 0xcbf29ce484222325n;
  for (let i = 0; i < testo.length; i += 1) {
    hash ^= BigInt(testo.charCodeAt(i));
    hash = BigInt.asUintN(64, hash * 0x100000001b3n);
  }
  return hash.toString(16).padStart(16, '0');
}

function chiaveCorsa(nomeLinea, inizio, fermate) {
  const ids = (fermate || []).map((f) => normalizzaFermata(f));
  return improntaCorsa(baseLinea(nomeLinea) + '|' + Number(inizio) + '|' + ids.join(','));
}

/** Decodifica una corsa compatta in [{ indice, id }]. */
function sequenzaCorsa(orari, corsa) {
  const ids = (orari && orari.fermate) || [];
  let posizione = corsa[2];
  const fermate = [{ indice: posizione, id: String(ids[posizione]) }];
  for (let k = 4; k < corsa.length; k += 2) {
    posizione += corsa[k];
    fermate.push({ indice: posizione, id: String(ids[posizione]) });
  }
  return fermate;
}

function nomeLineaCorsa(orari, corsa) {
  const voce = orari && orari.linee && orari.linee[corsa[0]];
  return voce && voce[0] != null ? String(voce[0]).trim() : '';
}

/**
 * Usi e direzioni di marcia delle fermate ricavati dalle corse:
 *   usi: id → { corse, linee: Set }
 *   direzioni: id → { x, y, n } somma dei versori tra fermata precedente e successiva.
 */
function analizzaUsi(fermate, orari) {
  const perId = new Map((fermate || []).map((f) => [String(f.id), f]));
  const usi = new Map();
  const direzioni = new Map();
  const rad = Math.PI / 180;
  const corse = (orari && orari.corse) || [];
  corse.forEach((corsa) => {
    if (!Array.isArray(corsa) || corsa.length < 6) return;
    const fermateCorsa = sequenzaCorsa(orari, corsa);
    const ids = fermateCorsa.map((f) => f.id);
    const linea = nomeLineaCorsa(orari, corsa);
    ids.forEach((id) => {
      const uso = usi.get(id) || { corse: 0, linee: new Set() };
      uso.corse += 1;
      if (linea) uso.linee.add(linea);
      usi.set(id, uso);
    });
    for (let k = 1; k < ids.length - 1; k += 1) {
      const a = perId.get(ids[k - 1]);
      const b = perId.get(ids[k + 1]);
      if (!coordinateValide(a) || !coordinateValide(b)) continue;
      const dx = (b.lon - a.lon) * Math.cos(a.lat * rad);
      const dy = b.lat - a.lat;
      const len = Math.hypot(dx, dy);
      if (!len) continue;
      const direzione = direzioni.get(ids[k]) || { x: 0, y: 0, n: 0 };
      direzione.x += dx / len;
      direzione.y += dy / len;
      direzione.n += 1;
      direzioni.set(ids[k], direzione);
    }
  });
  return { usi, direzioni };
}

function cosenoDirezioni(direzioni, a, b) {
  const ha = direzioni.get(String(a.id));
  const hb = direzioni.get(String(b.id));
  if (!ha || !hb || !ha.n || !hb.n) return null;
  const la = Math.hypot(ha.x, ha.y);
  const lb = Math.hypot(hb.x, hb.y);
  if (!la || !lb) return null;
  return (ha.x * hb.x + ha.y * hb.y) / (la * lb);
}

/**
 * Pali duplicati: stesso nome normalizzato, stesso tipo, entro `soglia`
 * metri, esclusi i pali di direzioni opposte. Con `oltre` si escludono le
 * coppie già segnalate come duplicate entro 1 m.
 */
function trovaPaliDuplicati(fermate, orari, opzioni) {
  const scelte = opzioni || {};
  const soglia = Number.isFinite(scelte.soglia) ? scelte.soglia : SOGLIA_PALI_M;
  const oltre = Number.isFinite(scelte.oltre) ? scelte.oltre : SOGLIA_DUPLICATI_M;
  const { direzioni } = analizzaUsi(fermate, orari);
  const perNome = new Map();
  for (const f of fermate || []) {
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
        if (String(a.id) === String(b.id) || a.tipo !== b.tipo) continue;
        const distanza = distanzaMetri(a, b);
        if (distanza > soglia || distanza <= oltre) continue;
        const cos = cosenoDirezioni(direzioni, a, b);
        if (cos != null && cos < COS_OPPOSTI) continue;
        coppie.push({
          nome: a.nome,
          a: { id: a.id, nome: a.nome, tipo: a.tipo, zona: a.zona },
          b: { id: b.id, nome: b.nome, tipo: b.tipo, zona: b.zona },
          distanza: Math.round(distanza * 10) / 10,
          cos: cos == null ? null : Math.round(cos * 100) / 100,
          stessoTipo: true
        });
      }
    }
  }
  coppie.sort((x, y) => x.distanza - y.distanza ||
    String(x.nome).localeCompare(String(y.nome)) ||
    String(x.a.id).localeCompare(String(y.a.id), 'en', { numeric: true }));
  return coppie;
}

/** Unisce le fermate dello stesso nome entro 5 m con zone diverse. */
function risolviZone(fermate, usi) {
  const correzioni = [];
  const perNome = new Map();
  for (const f of fermate) {
    if (!coordinateValide(f)) continue;
    const chiave = normalizzaNome(f.nome);
    if (!chiave) continue;
    if (!perNome.has(chiave)) perNome.set(chiave, []);
    perNome.get(chiave).push(f);
  }
  for (const elenco of perNome.values()) {
    if (elenco.length < 2) continue;
    const padre = elenco.map((_, i) => i);
    const trova = (i) => {
      while (padre[i] !== i) {
        padre[i] = padre[padre[i]];
        i = padre[i];
      }
      return i;
    };
    const unisci = (i, j) => {
      const ri = trova(i);
      const rj = trova(j);
      if (ri !== rj) padre[rj] = ri;
    };
    for (let i = 0; i < elenco.length; i += 1) {
      for (let j = i + 1; j < elenco.length; j += 1) {
        if (distanzaMetri(elenco[i], elenco[j]) <= SOGLIA_ZONE_M) unisci(i, j);
      }
    }
    const componenti = new Map();
    elenco.forEach((f, i) => {
      const r = trova(i);
      if (!componenti.has(r)) componenti.set(r, []);
      componenti.get(r).push(f);
    });
    for (const componente of componenti.values()) {
      const zoneComponente = new Set(componente.map((f) => String(f.zona)));
      if (zoneComponente.size < 2) continue;
      const pool = elenco.filter((f) => componente.some((c) => distanzaMetri(c, f) <= RAGGIO_NOME_ZONA_M));
      const punteggi = new Map();
      for (const f of pool) {
        const zona = String(f.zona);
        if (!/^\d{3}$/.test(zona)) continue;
        const p = punteggi.get(zona) || { zona, fermate: 0, corse: 0, linee: 0 };
        p.fermate += 1;
        const uso = usi.get(String(f.id));
        if (uso) {
          p.corse += uso.corse;
          p.linee += uso.linee.size;
        }
        punteggi.set(zona, p);
      }
      if (!punteggi.size) continue;
      const candidati = [...punteggi.values()];
      candidati.sort((a, b) => b.fermate - a.fermate || b.corse - a.corse ||
        b.linee - a.linee || Number(a.zona) - Number(b.zona));
      const migliori = candidati.filter((c) => c.fermate === candidati[0].fermate &&
        c.corse === candidati[0].corse && c.linee === candidati[0].linee);
      let target = migliori[0].zona;
      if (migliori.length > 1) {
        const centro = {
          lat: componente.reduce((s, f) => s + f.lat, 0) / componente.length,
          lon: componente.reduce((s, f) => s + f.lon, 0) / componente.length
        };
        const vicine = new Map();
        for (const f of fermate) {
          if (!coordinateValide(f) || !f.zona) continue;
          if (distanzaMetri(centro, f) > 500) continue;
          const z = String(f.zona);
          vicine.set(z, (vicine.get(z) || 0) + 1);
        }
        const zoneMigliori = new Set(migliori.map((c) => c.zona));
        const scelta = [...zoneMigliori].sort((a, b) =>
          (vicine.get(b) || 0) - (vicine.get(a) || 0) || Number(a) - Number(b))[0];
        if (scelta) target = scelta;
      }
      for (const f of componente) {
        const da = String(f.zona);
        if (da === target) continue;
        f.zona = target;
        correzioni.push({ id: f.id, nome: f.nome, da, a: target });
      }
    }
  }
  correzioni.sort((a, b) => String(a.id).localeCompare(String(b.id), 'en', { numeric: true }));
  return correzioni;
}

function idNumerico(a, b) {
  return String(a).localeCompare(String(b), 'en', { numeric: true });
}

/** Unisce tra loro i pali duplicati e restituisce la mappa id tolto → canonico. */
function unisciPali(fermate, orari, linee) {
  const coppie = trovaPaliDuplicati(fermate, orari, { soglia: SOGLIA_PALI_M, oltre: -1 });
  if (!coppie.length) return { mappa: new Map(), uniti: [] };
  const perId = new Map(fermate.map((f) => [String(f.id), f]));
  const padre = new Map();
  const trova = (id) => {
    let radice = id;
    while (padre.get(radice) !== radice) radice = padre.get(radice);
    let nodo = id;
    while (padre.get(nodo) !== nodo) {
      const prossimo = padre.get(nodo);
      padre.set(nodo, radice);
      nodo = prossimo;
    }
    return radice;
  };
  const unisci = (a, b) => {
    const ra = trova(a);
    const rb = trova(b);
    if (ra !== rb) padre.set(rb, ra);
  };
  const coinvolti = new Set();
  coppie.forEach((c) => {
    const a = String(c.a.id);
    const b = String(c.b.id);
    coinvolti.add(a);
    coinvolti.add(b);
    if (!padre.has(a)) padre.set(a, a);
    if (!padre.has(b)) padre.set(b, b);
    unisci(a, b);
  });
  const { usi } = analizzaUsi(fermate, orari);
  const gruppi = new Map();
  for (const id of coinvolti) {
    const r = trova(id);
    if (!gruppi.has(r)) gruppi.set(r, []);
    gruppi.get(r).push(id);
  }
  const mappa = new Map();
  const uniti = [];
  for (const ids of gruppi.values()) {
    if (ids.length < 2) continue;
    ids.sort((a, b) => {
      const fa = perId.get(a);
      const fb = perId.get(b);
      const ua = usi.get(a) || { corse: 0, linee: new Set() };
      const ub = usi.get(b) || { corse: 0, linee: new Set() };
      const la = (linee.get(a) || []).length;
      const lb = (linee.get(b) || []).length;
      return ub.corse - ua.corse || lb - la || idNumerico(a, b) ||
        String(fb && fb.nome).localeCompare(String(fa && fa.nome));
    });
    const canonico = ids[0];
    ids.slice(1).forEach((id) => mappa.set(id, canonico));
    uniti.push({
      canonico,
      nome: perId.get(canonico) ? perId.get(canonico).nome : '',
      tolti: ids.slice(1).map((id) => ({
        id,
        distanza: Math.round(distanzaMetri(perId.get(canonico), perId.get(id)) * 10) / 10
      }))
    });
  }
  uniti.sort((a, b) => idNumerico(a.canonico, b.canonico));
  return { mappa, uniti };
}

/**
 * Rimappa orari.fermate e le corse compatte. Restituisce anche la mappa
 * vecchio indice → nuovo indice (per tracciati.posizioni) e le chiavi stabili
 * cambiate (per varianti-orari.json).
 */
function rimappaOrari(orari, mappaId, idValidi) {
  const vecchieFermate = (orari.fermate || []).map((id) => String(id));
  const mappaIndici = new Map();
  const nuoveFermate = [];
  const nuovoIndice = new Map();
  vecchieFermate.forEach((vecchioId, indice) => {
    const mappato = mappaId.get(vecchioId) || vecchioId;
    if (!idValidi.has(mappato)) {
      mappaIndici.set(indice, null);
      return;
    }
    let nuovo = nuovoIndice.get(mappato);
    if (nuovo == null) {
      nuovo = nuoveFermate.length;
      nuoveFermate.push(mappato);
      nuovoIndice.set(mappato, nuovo);
    }
    mappaIndici.set(indice, nuovo);
  });

  const chiaviCambiate = new Map();
  const corse = (orari.corse || []).map((corsa) => {
    const decode = sequenzaCorsa({ fermate: vecchieFermate }, corsa);
    const vecchiIds = decode.map((f) => normalizzaFermata(f.id));
    const linea = orari.linee && orari.linee[corsa[0]] ? orari.linee[corsa[0]][0] : '';
    const vecchiaChiave = chiaveCorsa(linea, corsa[3], vecchiIds);
    // I tempi non sono in `decode`: li ricalcoliamo dalla corsa compressa.
    let posizione = corsa[2];
    let tempo = corsa[3];
    const tempi = [tempo];
    for (let k = 4; k < corsa.length; k += 2) {
      posizione += corsa[k];
      tempo += corsa[k + 1];
      tempi.push(tempo);
    }
    const unite = [];
    decode.forEach((voce, i) => {
      const nuovo = mappaIndici.get(voce.indice);
      if (nuovo == null) return;
      if (unite.length && unite[unite.length - 1].indice === nuovo &&
          unite[unite.length - 1].tempo === tempi[i]) return;
      unite.push({ indice: nuovo, tempo: tempi[i], id: nuoveFermate[nuovo] });
    });
    if (!unite.length) return corsa;
    const risultato = [corsa[0], corsa[1], unite[0].indice, unite[0].tempo];
    for (let i = 1; i < unite.length; i += 1) {
      risultato.push(unite[i].indice - unite[i - 1].indice, unite[i].tempo - unite[i - 1].tempo);
    }
    const nuovaChiave = chiaveCorsa(linea, corsa[3], unite.map((u) => u.id));
    if (vecchiaChiave !== nuovaChiave) chiaviCambiate.set(vecchiaChiave, nuovaChiave);
    return risultato;
  });

  orari.fermate = nuoveFermate;
  orari.corse = corse;
  return { mappaIndici, chiaviCambiate };
}

function rimappaPosizioni(tracciati, mappaIndici) {
  if (!tracciati || !Array.isArray(tracciati.posizioni)) return;
  tracciati.posizioni = tracciati.posizioni.map((tabella) => {
    const nuova = [];
    for (let k = 0; k < tabella.length; k += 2) {
      const indice = mappaIndici.get(tabella[k]);
      if (indice == null) continue;
      nuova.push(indice, tabella[k + 1]);
    }
    return nuova;
  });
}

function aggiornaVarianti(varianti, chiaviCambiate) {
  const conflitti = [];
  let rinominate = 0;
  if (!varianti || !varianti.chiavi) return { rinominate, conflitti };
  const nuove = {};
  for (const [vecchia, variante] of Object.entries(varianti.chiavi)) {
    const nuova = chiaviCambiate.get(vecchia) || vecchia;
    if (nuova !== vecchia) rinominate += 1;
    if (nuove[nuova] !== undefined && nuove[nuova] !== variante) {
      conflitti.push({ vecchia, nuova, variante, altra: nuove[nuova] });
      continue;
    }
    nuove[nuova] = variante;
  }
  varianti.chiavi = nuove;
  return { rinominate, conflitti };
}

/** Elenca a ogni fermata le linee presenti negli orari, senza duplicare la base. */
function aggiungiLinee(orari, lineePerId, fermateRimanenti) {
  const perFermata = new Map();
  for (const corsa of orari.corse || []) {
    const nome = nomeLineaCorsa(orari, corsa);
    if (!nome) continue;
    const viste = new Set();
    for (const voce of sequenzaCorsa(orari, corsa)) {
      if (viste.has(voce.id)) continue;
      viste.add(voce.id);
      if (!perFermata.has(voce.id)) perFermata.set(voce.id, new Set());
      perFermata.get(voce.id).add(nome);
    }
  }
  const aggiunte = new Map();
  for (const f of fermateRimanenti) {
    const id = String(f.id);
    const attuali = lineePerId.get(id) || [];
    const basi = new Set(attuali.map((nome) => Linee.base(nome)));
    const nuove = perFermata.get(id) || new Set();
    for (const nome of nuove) {
      const base = Linee.base(nome);
      if (basi.has(base)) continue;
      basi.add(base);
      attuali.push(nome);
      aggiunte.set(nome, (aggiunte.get(nome) || 0) + 1);
    }
    lineePerId.set(id, attuali);
  }
  const elenco = [...aggiunte.entries()]
    .map(([linea, fermate]) => ({ linea, fermate }))
    .sort((a, b) => String(a.linea).localeCompare(String(b.linea), 'it', { numeric: true }));
  return elenco;
}

/**
 * Pulizia completa sui documenti già letti. Non modifica gli oggetti passati.
 * Restituisce i nuovi documenti e il rapporto delle modifiche.
 */
function pulisci(dati, opzioni) {
  const scelte = opzioni || {};
  const fermateDoc = JSON.parse(JSON.stringify(dati.fermate || {}));
  const lineeDoc = JSON.parse(JSON.stringify(dati.lineePerFermata || {}));
  const orari = JSON.parse(JSON.stringify(dati.orari || {}));
  const tracciati = JSON.parse(JSON.stringify(dati.tracciati || {}));
  const varianti = JSON.parse(JSON.stringify(dati.varianti || dati.variantiOrari || {}));

  const fermateIniziali = Array.isArray(fermateDoc.fermate) ? fermateDoc.fermate.length : 0;
  const fermate = Array.isArray(fermateDoc.fermate) ? fermateDoc.fermate : [];
  const orariFermate = (orari.fermate || []).map((id) => String(id));
  const usiIniziali = analizzaUsi(fermate, orari).usi;

  // Le fermate senza corse (non presenti negli orari) non servono all'utente.
  const idOrari = new Set(orariFermate);
  const fermateSenzaOrari = fermate.filter((f) => !idOrari.has(String(f.id)));
  const rimaste = fermate.filter((f) => idOrari.has(String(f.id)));
  if (scelte.soloSegnala) {
    return {
      fermate: fermateDoc,
      lineePerFermata: lineeDoc,
      orari,
      tracciati,
      varianti,
      rapporti: {
        fermateIniziali,
        fermateSenzaOrari: fermateSenzaOrari.length,
        fermateSenzaOrariEsempi: fermateSenzaOrari.slice(0, 10).map((f) => ({ id: f.id, nome: f.nome })),
        fermateFinali: rimaste.length,
        paliUniti: [],
        zoneCorrette: [],
        lineeAggiunte: [],
        variantiRinominate: 0,
        variantiConflitti: []
      }
    };
  }

  // 1. Zone incoerenti (prima di unire i pali, così il canonico eredita la zona giusta).
  const zoneCorrette = risolviZone(rimaste, usiIniziali);

  // Linee ufficiali per fermata: servono per unire le liste dei pali duplicati.
  const lineePerId = new Map();
  const lineeVecchie = (lineeDoc && lineeDoc.linee) || {};
  const mappaLineeIniziale = new Map();
  Object.entries(lineeVecchie).forEach(([id, elenco]) => {
    if (Array.isArray(elenco)) mappaLineeIniziale.set(String(id), elenco.slice());
  });

  // 2. Pali duplicati.
  const { mappa, uniti: paliUniti } = unisciPali(rimaste, orari, mappaLineeIniziale);
  for (const [tolto, canonico] of mappa) {
    const elencoA = mappaLineeIniziale.get(canonico) || [];
    const elencoB = mappaLineeIniziale.get(tolto) || [];
    const visti = new Set(elencoA.map((nome) => String(nome)));
    elencoB.forEach((nome) => {
      if (visti.has(String(nome))) return;
      visti.add(String(nome));
      elencoA.push(nome);
    });
    if (elencoA.length) mappaLineeIniziale.set(canonico, elencoA);
    mappaLineeIniziale.delete(tolto);
  }
  const fermateFinali = rimaste.filter((f) => !mappa.has(String(f.id)));
  const idValidi = new Set(fermateFinali.map((f) => String(f.id)));

  // 3. Orari, tracciati e varianti rimappati sugli ID canonici.
  const { mappaIndici, chiaviCambiate } = rimappaOrari(orari, mappa, idValidi);
  rimappaPosizioni(tracciati, mappaIndici);
  const { rinominate: variantiRinominate, conflitti: variantiConflitti } =
    aggiornaVarianti(varianti, chiaviCambiate);

  // 4. Elenchi linee: solo fermate esistenti, poi tutte le linee degli orari.
  const lineeOrdinate = new Map();
  Object.keys(lineeVecchie).forEach((id) => {
    const chiave = String(id);
    if (!idValidi.has(chiave) || lineeOrdinate.has(chiave)) return;
    lineeOrdinate.set(chiave, mappaLineeIniziale.get(chiave) || []);
  });
  fermateFinali.forEach((f) => {
    const id = String(f.id);
    if (!lineeOrdinate.has(id)) lineeOrdinate.set(id, mappaLineeIniziale.get(id) || []);
  });
  const lineeAggiunte = aggiungiLinee(orari, lineeOrdinate, fermateFinali);
  const nuoveLinee = {};
  lineeOrdinate.forEach((elenco, id) => { nuoveLinee[id] = elenco; });

  fermateDoc.fermate = fermateFinali;
  lineeDoc.linee = nuoveLinee;

  return {
    fermate: fermateDoc,
    lineePerFermata: lineeDoc,
    orari,
    tracciati,
    varianti,
    rapporti: {
      fermateIniziali,
      fermateSenzaOrari: fermateSenzaOrari.length,
      fermateSenzaOrariEsempi: fermateSenzaOrari.slice(0, 10).map((f) => ({ id: f.id, nome: f.nome })),
      zoneCorrette,
      paliUniti,
      lineeAggiunte,
      associazioniAggiunte: lineeAggiunte.reduce((somma, l) => somma + l.fermate, 0),
      lineeRimosse: Object.keys(lineeVecchie).length - Object.keys(nuoveLinee).length,
      variantiRinominate,
      variantiConflitti,
      fermateFinali: fermateFinali.length,
      orariFermate: orari.fermate.length,
      corse: orari.corse.length
    }
  };
}

function leggiJSON(percorso) {
  return JSON.parse(fs.readFileSync(percorso, 'utf8'));
}

function scriviJSON(percorso, valore, indentato) {
  fs.writeFileSync(percorso,
    indentato ? JSON.stringify(valore, null, 2) + '\n' : JSON.stringify(valore));
}

/**
 * Pulizia di una cartella dati. Scrive i JSON e, salvo opzioni, i .gz e il
 * manifesto versione.json. Restituisce il rapporto.
 */
function pulisciCartella(cartella, opzioni) {
  const scelte = opzioni || {};
  const base = path.resolve(cartella || path.join(RADICE, 'data'));
  const dati = {
    fermate: leggiJSON(path.join(base, 'fermate.json')),
    lineePerFermata: leggiJSON(path.join(base, 'linee-per-fermata.json')),
    orari: leggiJSON(path.join(base, 'orari.json')),
    tracciati: leggiJSON(path.join(base, 'tracciati.json')),
    varianti: leggiJSON(path.join(base, 'varianti-orari.json'))
  };
  const esito = pulisci(dati, scelte);
  if (!scelte.dryRun) {
    scriviJSON(path.join(base, 'fermate.json'), esito.fermate, true);
    scriviJSON(path.join(base, 'linee-per-fermata.json'), esito.lineePerFermata, true);
    scriviJSON(path.join(base, 'orari.json'), esito.orari, false);
    scriviJSON(path.join(base, 'tracciati.json'), esito.tracciati, false);
    scriviJSON(path.join(base, 'varianti-orari.json'), esito.varianti, false);
    if (scelte.gzip !== false) {
      ['orari.json', 'tracciati.json'].forEach((nome) => {
        const contenuto = fs.readFileSync(path.join(base, nome));
        fs.writeFileSync(path.join(base, nome + '.gz'), zlib.gzipSync(contenuto, { level: 9 }));
      });
    }
    if (scelte.manifesto !== false && fs.existsSync(path.join(base, 'versione.json'))) {
      versioneAPI.scrivi(base);
    }
  }
  return esito.rapporti;
}

function aiuto() {
  console.log('Uso: node scripts/pulisci-dati.js [--cartella PERCORSO] [--dry-run] [--json]');
  console.log('  --cartella  cartella dei dati (default: data)');
  console.log('  --dry-run   calcola il rapporto senza scrivere');
  console.log('  --json      stampa il rapporto in JSON');
}

function stampaRapporto(rapporti) {
  console.log('Pulizia fermate e dati');
  console.log('  fermate: ' + rapporti.fermateIniziali + ' → ' + rapporti.fermateFinali +
    ' · rimosse senza orari: ' + rapporti.fermateSenzaOrari +
    ' · corse: ' + rapporti.corse + ' · fermate negli orari: ' + rapporti.orariFermate);
  console.log('  pali duplicati uniti: ' + rapporti.paliUniti.length +
    (rapporti.paliUniti.length ? ' (' + rapporti.paliUniti.map((p) =>
      String(p.canonico) + ' ← ' + p.tolti.map((t) => t.id).join(', ')).join('; ') + ')' : ''));
  console.log('  zone corrette: ' + rapporti.zoneCorrette.length +
    (rapporti.zoneCorrette.length ? ' (' + rapporti.zoneCorrette.map((z) =>
      z.id + ': ' + z.da + '→' + z.a).join(', ') + ')' : ''));
  const lineeAggiunte = rapporti.lineeAggiunte || [];
  const associazioni = lineeAggiunte.reduce((somma, l) => somma + l.fermate, 0);
  const distinte = new Set(lineeAggiunte.map((l) => Linee.base(l.linea))).size;
  console.log('  linee aggiunte dagli orari: ' + distinte + ' (' + associazioni + ' associazioni fermata-linea)' +
    (lineeAggiunte.length ? ' · es. ' + lineeAggiunte.slice(0, 8).map((l) => l.linea + ' su ' + l.fermate).join(', ') : ''));
  console.log('  varianti rinominate: ' + rapporti.variantiRinominate +
    (rapporti.variantiConflitti && rapporti.variantiConflitti.length
      ? ' · conflitti: ' + rapporti.variantiConflitti.length : ''));
  if (rapporti.fermateSenzaOrariEsempi && rapporti.fermateSenzaOrariEsempi.length && rapporti.paliUniti.length === 0) {
    console.log('  esempi fermate senza orari: ' + rapporti.fermateSenzaOrariEsempi.slice(0, 5)
      .map((f) => f.id + ' ' + f.nome).join(' · '));
  }
}

function main() {
  const argomenti = process.argv.slice(2);
  let cartella = path.join(RADICE, 'data');
  let dryRun = false;
  let json = false;
  for (let i = 0; i < argomenti.length; i += 1) {
    const arg = argomenti[i];
    if (arg === '--dry-run') dryRun = true;
    else if (arg === '--json') json = true;
    else if (arg === '--aiuto' || arg === '-h' || arg === '--help') { aiuto(); return; }
    else if (arg === '--cartella') {
      const valore = argomenti[++i];
      if (!valore) { console.error('Manca il percorso dopo --cartella'); process.exitCode = 2; return; }
      cartella = path.resolve(valore);
    } else {
      console.error('Argomento non riconosciuto: ' + arg + ' (usa --aiuto)');
      process.exitCode = 2;
      return;
    }
  }
  try {
    const rapporti = pulisciCartella(cartella, { dryRun });
    if (json) console.log(JSON.stringify(rapporti, null, 2));
    else stampaRapporto(rapporti);
  } catch (errore) {
    console.error('Pulizia non riuscita: ' + (errore && errore.message ? errore.message : errore));
    process.exitCode = 1;
  }
}

module.exports = {
  SOGLIA_PALI_M,
  SOGLIA_ZONE_M,
  COS_OPPOSTI,
  distanzaMetri,
  normalizzaNome,
  baseLinea,
  chiaveCorsa,
  analizzaUsi,
  trovaPaliDuplicati,
  risolviZone,
  unisciPali,
  rimappaOrari,
  rimappaPosizioni,
  aggiornaVarianti,
  aggiungiLinee,
  pulisci,
  pulisciCartella
};

if (require.main === module) main();
