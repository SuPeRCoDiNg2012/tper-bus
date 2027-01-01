#!/usr/bin/env node
/**
 * aggiorna-flotta.js
 *
 * Costruisce `data/flotta.json` e le foto in `icons/flotta/` dal censimento
 * TPLItalia del parco TPER Bologna. È lo stesso giro che fa ogni notte il
 * workflow `.github/workflows/aggiorna-dati.yml`.
 *
 * REGOLE
 *   - Le serie con titolo rosso sono dismesse e non entrano nel dataset.
 *   - Le note rosse («2610-2615 e 2655 dismesse», «Dismesse, tranne 399»,
 *     «6 unità dismesse su 13») e le tabelle «ceduta a» delle pagine di
 *     dettaglio diventano `escluse` dell'intervallo.
 *   - Le sovrapposizioni tra intervalli sono un errore: in quel caso lo script
 *     non scrive nulla ed esce con codice 1.
 *   - Le foto sono le miniature `-120.jpg` di TPLItalia, salvate in locale.
 *
 * USO
 *   node scripts/aggiorna-flotta.js
 *   node scripts/aggiorna-flotta.js --dry-run   (nessuna scrittura)
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const RADICE = path.join(__dirname, '..');
const DATA = path.join(RADICE, 'data', 'flotta.json');
const CARTELLA_FOTO = path.join(RADICE, 'icons', 'flotta');
const BASE_URL = 'https://www.tplitalia.it/TPER/';
const PAGINE = [
  { servizio: 'Urbano', url: BASE_URL + 'TPER_AutobusUrbani.php' },
  { servizio: 'Suburbano/Interurbano', url: BASE_URL + 'TPER_AutobusSubIntNCC.php' },
  { servizio: 'Filobus', url: BASE_URL + 'TPER_Filobus.php' }
];

const TIPI = ['Minibus', 'Autobus 12m', 'Autosnodato 18m', 'Filosnodato 18m'];
const ALIMENTAZIONI = [
  'Idrogeno', 'Elettrico', 'Filobus / Elettrico', 'Ibrido',
  'Metano (CNG)', 'Metano Liquido (LNG)', 'Diesel'
];
const PREFISSO_FOTO = {
  'Urbano': 'urbano',
  'Suburbano/Interurbano': 'suburbano',
  'Filobus': 'filobus'
};

const UA = 'MuoviBologna/1.0 (aggiornamento flotta; +https://github.com/SuPeRCoDiNg2012/tper-bus)';
const MAX_FOTO_BYTE = 120 * 1024;

function decodifica(testo) {
  return String(testo == null ? '' : testo)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&Uuml;/g, 'Ü').replace(/&uuml;/g, 'ü')
    .replace(/&Auml;/g, 'Ä').replace(/&auml;/g, 'ä')
    .replace(/&Ouml;/g, 'Ö').replace(/&ouml;/g, 'ö')
    .replace(/&agrave;/gi, 'à').replace(/&egrave;/gi, 'è')
    .replace(/&igrave;/gi, 'ì').replace(/&ograve;/gi, 'ò')
    .replace(/&ugrave;/gi, 'ù').replace(/&ccedil;/gi, 'ç')
    .replace(/&egrave;/gi, 'è').replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&mdash;/g, '—').replace(/&ndash;/g, '–')
    .replace(/&rsquo;/g, '’').replace(/&lsquo;/g, '‘')
    .replace(/&ldquo;/g, '“').replace(/&rdquo;/g, '”')
    .replace(/&amp;/g, '&')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    // Le pagine sono in ISO-8859-1 ma qualche volta contengono UTF-8: le
    // sequenze più comuni (letto come latin1) diventano i caratteri giusti.
    .replace(/\u00e2\u0080\u0093/g, '–').replace(/\u00e2\u0080\u0094/g, '—')
    .replace(/\u00e2\u0080\u0099/g, '’').replace(/\u00e2\u0080\u0098/g, '‘')
    .replace(/\u00e2\u0080\u009c/g, '“').replace(/\u00e2\u0080\u009d/g, '”')
    .replace(/\u00c3\u0097/g, '×').replace(/\u00c2\u00b0/g, '°').replace(/\u00c2 /g, ' ')
    .replace(/â€“/g, '–').replace(/â€”/g, '—').replace(/â€™/g, '’')
    .replace(/â€œ/g, '“').replace(/â€�/g, '”').replace(/Ã—/g, '×')
    .replace(/Â°/g, '°').replace(/Â /g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*/g, '\n')
    .trim();
}

function testoDi(html) {
  return decodifica(html).replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim();
}

function coloreRosso(colore) {
  if (!colore) return false;
  const c = String(colore).trim().toLowerCase();
  return c === 'red' || c === '#ff0000' || c === '#f00' || c === 'rgb(255,0,0)';
}

function coloreTitolo(cellHtml, matchB) {
  const dentro = matchB[1];
  const fuori = cellHtml.slice(0, matchB.index);
  const fontDentro = [...dentro.matchAll(/<font[^>]*color\s*=\s*"?([a-z#0-9]+)"?/gi)].pop();
  if (fontDentro) return fontDentro[1];
  const fontFuori = [...fuori.matchAll(/<font[^>]*color\s*=\s*"?([a-z#0-9]+)"?/gi)].pop();
  if (fontFuori) return fontFuori[1];
  const stile = cellHtml.match(/style\s*=\s*"[^"]*color\s*:\s*([a-z#0-9]+)/i);
  return stile ? stile[1] : '';
}

/** Estrae intervalli e numeri singoli dal titolo di una serie. */
function estraiIntervalli(titolo) {
  const testo = String(titolo || '');
  const intervalli = [];
  let resto = testo;
  const range = /(\d+)\s*[-–]\s*(\d+)/g;
  let trovato;
  while ((trovato = range.exec(testo))) {
    const a = parseInt(trovato[1], 10);
    const b = parseInt(trovato[2], 10);
    if (Number.isFinite(a) && Number.isFinite(b)) {
      intervalli.push({ min: Math.min(a, b), max: Math.max(a, b) });
    }
  }
  resto = testo.replace(range, ' ');
  // Un numero dentro una parola (es. «Euro 6», «O530») non è una matricola:
  // restano solo i numeri preceduti da «matr.», «matricola/e», «serie»,
  // virgola, «e» o spazio, e non seguiti da lettere.
  const singoli = resto.match(/(?:^|[^\dA-Za-z])(\d{2,5})(?![A-Za-z\d])/g) || [];
  singoli.forEach((voce) => {
    const n = parseInt((voce.match(/\d+/) || [0])[0], 10);
    if (Number.isFinite(n) && n > 0) intervalli.push({ min: n, max: n });
  });
  const visti = new Set();
  return intervalli.filter((v) => {
    const k = v.min + '-' + v.max;
    if (visti.has(k)) return false;
    visti.add(k);
    return true;
  });
}

function numeriDiIntervallo(intervallo) {
  const numeri = [];
  for (let n = intervallo.min; n <= intervallo.max; n += 1) numeri.push(n);
  return numeri;
}

/** Numeri e intervalli citati in una nota (es. «5501-5503, 5505-5507 e 5536-5544 dismesse»). */
function estraiNumeriNota(nota) {
  const testo = String(nota || '');
  const numeri = new Set();
  let resto = testo;
  const range = /(\d+)\s*[-–]\s*(\d+)/g;
  let trovato;
  while ((trovato = range.exec(testo))) {
    const a = parseInt(trovato[1], 10);
    const b = parseInt(trovato[2], 10);
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
    for (let n = Math.min(a, b); n <= Math.max(a, b); n += 1) numeri.add(n);
  }
  resto = testo.replace(range, ' ');
  (resto.match(/\b\d{1,5}\b/g) || []).forEach((n) => numeri.add(parseInt(n, 10)));
  return [...numeri].filter((n) => Number.isFinite(n) && n > 0).sort((a, b) => a - b);
}

function unisciEscluse(...liste) {
  const set = new Set();
  liste.forEach((lista) => (lista || []).forEach((n) => {
    if (Number.isInteger(n) && n > 0) set.add(n);
  }));
  return [...set].sort((a, b) => a - b);
}

/**
 * Traduce le note rosse in esclusioni per gli intervalli indicati.
 * Ritorna { esclusioni: number[], avviso?: string }.
 */
function esclusioniDaNote(note) {
  let escluse = [];
  const avvisi = [];
  (note || []).forEach((nota) => {
    const testo = String(nota || '').replace(/\s+/g, ' ').trim();
    if (!testo) return;
    const tranne = testo.match(/dismess[ae]?,?\s*tranne\s+(.+)$/i);
    if (tranne) {
      // La serie è quasi tutta dismessa: teniamo solo i numeri elencati.
      // Il chiamante completa l'elenco con tutti i numeri dell'intervallo.
      escluse.tranne = escluse.tranne || [];
      escluse.tranne.push(...estraiNumeriNota(tranne[1]));
      return;
    }
    const ceduteTranne = testo.match(/cedut[ae][\s\S]*?\stranne\s+(.+)$/i);
    if (ceduteTranne) {
      escluse.ceduteTranne = escluse.ceduteTranne || [];
      escluse.ceduteTranne.push(...estraiNumeriNota(ceduteTranne[1]));
      return;
    }
    if (/^\d+\s+unit[àa]\s+dismess/i.test(testo)) {
      // «6 unità dismesse su 13»: il dettaglio pagina elenca le unità.
      avvisi.push(testo);
      return;
    }
    const prima = testo.match(/^(.+?)\s+(?:dismess[ae]|cedut[ae])/i);
    const elenco = prima ? prima[1] : testo;
    const trovati = estraiNumeriNota(elenco);
    if (trovati.length) escluse = unisciEscluse(escluse, trovati);
  });
  return {
    esclusioni: unisciEscluse(escluse),
    tranne: Array.isArray(escluse.tranne) ? escluse.tranne : null,
    ceduteTranne: Array.isArray(escluse.ceduteTranne) ? escluse.ceduteTranne : null,
    avvisi
  };
}

function sezioneDaTesto(testo) {
  const t = String(testo || '').toUpperCase();
  if (!t.trim()) return null;
  if (t.includes('MINIBUS') && (t.includes('20 POSTI') || t.includes('MINIBUS ED AUTOBUS'))) return 'Minibus';
  if (t.includes('FILOSNODATI')) return 'Filosnodato 18m';
  if (t.includes('AUTOSNODATI')) return 'Autosnodato 18m';
  if (t.includes('FILOBUS')) return 'Autobus 12m';
  if (t.includes('AUTOBUS')) return 'Autobus 12m';
  if (t.includes('MINIBUS')) return 'Minibus';
  return null;
}

/** Classifica l'alimentazione dal servizio e dal modello/note. */
function classificaAlimentazione(servizio, modello, note) {
  const testo = [modello, ...(note || [])].join(' ');
  if (servizio === 'Filobus') return 'Filobus / Elettrico';
  if (/hydrogen|idrogeno/i.test(testo)) return 'Idrogeno';
  if (/hybrid|ibrido/i.test(testo)) return 'Ibrido';
  if (/LNG/i.test(testo)) return 'Metano Liquido (LNG)';
  if (/CNG|metano/i.test(testo)) return 'Metano (CNG)';
  // Sigle Mercedes Citaro: GN/GNU sono le versioni a gas naturale.
  if (/\bO\s*530\s*GNU?\b/i.test(testo)) return 'Metano (CNG)';
  if (/electric|elettrico|eltron|\bE[- ]?Way\b|\be-ATA\b|\b12E\b/i.test(testo)) return 'Elettrico';
  return 'Diesel';
}

function estraiModello(restoHtml) {
  const blocchi = [...restoHtml.matchAll(/<span[^>]*font-size\s*:\s*11pt[^>]*>([\s\S]*?)<\/span>/gi)];
  if (blocchi.length) {
    return testoDi(blocchi.map((m) => m[1]).join(' '))
      .replace(/\s*[-–]\s*$/, '')
      .replace(/\(\s+/g, '(').replace(/\s+\)/g, ')')
      .replace(/\s+([,.;:])/g, '$1')
      .replace(/\s+/g, ' ').trim();
  }
  // Ripiego: righe dopo il titolo, prima delle note che iniziano con «Ex»,
  // «Acq», «Dettagli» o «Vedansi».
  const righe = decodifica(restoHtml).split('\n').map((r) => r.trim()).filter(Boolean);
  const modello = [];
  for (const riga of righe) {
    if (/^(ex\b|acq\b|dettagli\b|-?\s*dettagli|vedansi\b|alcune\b|nota\b)/i.test(riga)) break;
    modello.push(riga.replace(/^[-–]\s*/, ''));
  }
  return modello.join(' ').replace(/\s+/g, ' ').trim();
}

function noteRosse(restoHtml) {
  return [...restoHtml.matchAll(/<font[^>]*color\s*=\s*"?red"?[^>]*>([\s\S]*?)<\/font>/gi)]
    .map((m) => testoDi(m[1])).filter(Boolean);
}

function hrefTitolo(cellHtml) {
  const a = cellHtml.match(/<a[^>]*href\s*=\s*"([^"]+)"/i);
  return a ? a[1].trim() : '';
}

function immagini120(html) {
  const trovate = [];
  for (const m of String(html || '').matchAll(/<img[^>]*src\s*=\s*"([^"]+)"[^>]*>/gi)) {
    const src = m[1];
    if (/\/img\/|shinystat|segn_/i.test(src)) continue;
    if (/-120\.(?:jpe?g|png)$/i.test(src) && !trovate.includes(src)) trovate.push(src);
  }
  return trovate;
}

function immagine120(html) {
  const trovate = immagini120(html);
  return trovate.length ? trovate[0] : '';
}

/**
 * Analizza una pagina indice di TPLItalia.
 * Ritorna le voci attive e i dati grezzi delle serie dismesse (solo diagnostica).
 */
function parsePagina(html, servizio, urlPagina) {
  const voci = [];
  let sezione = '';
  for (const riga of String(html || '').matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const celle = [...riga[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)]
      .map((m) => ({ attr: m[0].slice(0, m[0].indexOf('>') + 1), html: m[1] }));
    if (!celle.length) continue;
    const prima = testoDi(celle[0].html);
    if (/colspan\s*=\s*"?\d/i.test(celle[0].attr) || /bgcolor\s*=\s*"?yellow/i.test(celle[0].attr)) {
      const nuova = sezioneDaTesto(prima);
      if (nuova) sezione = nuova;
      continue;
    }
    if (!sezione) continue;
    for (let i = 0; i < celle.length; i += 1) {
      const cella = celle[i];
      const matchB = cella.html.match(/<b[^>]*>([\s\S]*?)<\/b>/i);
      if (!matchB) continue;
      const titolo = testoDi(matchB[1]);
      if (!/^(serie|matricola|matricole|matr\.)/i.test(titolo)) continue;
      const colore = coloreTitolo(cella.html, matchB);
      const dismessa = coloreRosso(colore);
      const href = hrefTitolo(cella.html);
      const resto = cella.html.slice(matchB.index + matchB[0].length);
      const modello = estraiModello(resto);
      const note = noteRosse(resto);
      const fotoRiga = immagine120(celle[i - 1] ? celle[i - 1].html : '');
      const v = {
        servizio,
        tipo: sezione,
        titolo,
        dismessa,
        href,
        modello,
        note,
        fotoRiga,
        intervalli: estraiIntervalli(titolo)
      };
      if (dismessa) continue;
      if (!v.intervalli.length) continue;
      // Modello vuoto: la scheda non può dire niente di utile.
      if (!modello) {
        console.warn('[flotta] serie senza modello ignorata: ' + titolo + ' (' + servizio + ')');
        continue;
      }
      v.alimentazione = classificaAlimentazione(servizio, modello, note);
      if (!TIPI.includes(v.tipo)) {
        throw new Error('Tipo non valido per «' + titolo + '»: ' + v.tipo);
      }
      if (!ALIMENTAZIONI.includes(v.alimentazione)) {
        throw new Error('Alimentazione non valida per «' + titolo + '»: ' + v.alimentazione);
      }
      // URL assoluto della pagina di dettaglio o della foto.
      if (href && /\.php(?:$|\?)/i.test(href)) {
        try { v.dettaglioUrl = new URL(href, urlPagina).href; } catch (errore) { v.dettaglioUrl = ''; }
      }
      if (fotoRiga) {
        try { v.fotoUrl = new URL(fotoRiga, urlPagina).href; } catch (errore) { v.fotoUrl = ''; }
      }
      voci.push(v);
    }
  }
  return voci;
}

/** Dalla pagina dettaglio estrae le unità cedute/dismesse e la prima foto -120. */
function parseDettaglio(html, urlDettaglio) {
  const testo = String(html || '');
  const cedute = [];
  const righe = [...testo.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map((m) =>
    [...m[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) => testoDi(c[1])));
  let gruppi = null;
  for (const celle of righe) {
    if (!celle.some(Boolean)) continue;
    const normale = celle.map((c) => c.toLowerCase().replace(/\s+/g, ' ').trim());
    if (gruppi == null) {
      if (normale.some((c) => c.includes('ceduta a')) &&
          normale.some((c) => c.includes('matricola'))) {
        gruppi = [];
        normale.forEach((c, i) => {
          if (c.includes('matricola') && !c.includes('nuova')) {
            gruppi.push({ matricola: i, ceduta: i + 1, anno: i + 3 });
          }
        });
        if (!gruppi.length) gruppi = null;
      }
      continue;
    }
    gruppi.forEach((g) => {
      const valore = (celle[g.matricola] || '').match(/^\d+$/);
      const cedutaA = (celle[g.ceduta] || '').trim();
      const anno = (celle[g.anno] || '').trim();
      // Le righe delle foto hanno solo numeri: una cessione vera ha il nome
      // della società (lettere) nella colonna «ceduta a», e l'anno accanto.
      if (!valore || !/[A-Za-zÀ-ÿ]/.test(cedutaA)) return;
      if (anno && !/^(?:19|20)\d{2}$/.test(anno)) return;
      cedute.push(parseInt(valore[0], 10));
    });
  }
  const fotoUrls = immagini120(testo).map((src) => {
    try { return new URL(src, urlDettaglio).href; } catch (errore) { return ''; }
  }).filter(Boolean);
  return { cedute, fotoUrl: fotoUrls[0] || '', fotoUrls };
}

function valida(dati) {
  const errori = [];
  if (!dati || !Array.isArray(dati.serie)) {
    return ['manca l’elenco serie'];
  }
  const visti = [];
  dati.serie.forEach((voce, indice) => {
    const dove = 'serie[' + indice + ']' + (voce && voce.min != null ? ' (' + voce.min + '-' + voce.max + ')' : '');
    if (!voce || typeof voce !== 'object') { errori.push(dove + ': voce non valida'); return; }
    if (!Number.isInteger(voce.min) || !Number.isInteger(voce.max) || voce.min <= 0 || voce.max < voce.min) {
      errori.push(dove + ': intervallo non valido');
    }
    if (typeof voce.modello !== 'string' || !voce.modello.trim()) errori.push(dove + ': modello mancante');
    if (!TIPI.includes(voce.tipo)) errori.push(dove + ': tipo non valido');
    if (!ALIMENTAZIONI.includes(voce.alimentazione)) errori.push(dove + ': alimentazione non valida');
    if (!['Urbano', 'Suburbano/Interurbano', 'Filobus'].includes(voce.servizio)) {
      errori.push(dove + ': servizio non valido');
    }
    if (voce.escluse !== undefined) {
      if (!Array.isArray(voce.escluse) || voce.escluse.some((n) => !Number.isInteger(n) || n < voce.min || n > voce.max)) {
        errori.push(dove + ': escluse non valide');
      } else if (new Set(voce.escluse).size !== voce.escluse.length ||
                 voce.escluse.some((n, i, a) => i > 0 && n <= a[i - 1])) {
        errori.push(dove + ': escluse devono essere uniche e ordinate');
      }
    }
    if (voce.foto !== undefined && (typeof voce.foto !== 'string' || !/^icons\/flotta\/[a-z0-9._-]+$/i.test(voce.foto))) {
      errori.push(dove + ': percorso foto non valido');
    }
    if (Number.isInteger(voce.min) && Number.isInteger(voce.max)) visti.push(voce);
  });
  // Le sovrapposizioni tra serie sono un errore: il lookup non può scegliere.
  const ordinate = visti.slice().sort((a, b) => a.min - b.min || a.max - b.max);
  for (let i = 1; i < ordinate.length; i += 1) {
    const prima = ordinate[i - 1];
    const dopo = ordinate[i];
    if (dopo.min <= prima.max) {
      errori.push('sovrapposizione tra ' + prima.min + '-' + prima.max + ' e ' + dopo.min + '-' + dopo.max);
    }
  }
  return errori;
}

async function scarica(url, tentativi) {
  let ultimo;
  for (let i = 0; i < (tentativi || 3); i += 1) {
    try {
      const risposta = await fetch(url, {
        headers: { 'User-Agent': UA },
        redirect: 'follow'
      });
      if (!risposta.ok) throw new Error('HTTP ' + risposta.status);
      return risposta;
    } catch (errore) {
      ultimo = errore;
      if (i < (tentativi || 3) - 1) await new Promise((r) => setTimeout(r, 400 * (i + 1)));
    }
  }
  throw ultimo;
}

async function scaricaTesto(url) {
  const risposta = await scarica(url, 3);
  const buffer = Buffer.from(await risposta.arrayBuffer());
  return buffer.toString('latin1');
}

async function inBlocchi(elementi, dimensione, lavoro) {
  const risultati = new Array(elementi.length);
  let indice = 0;
  async function operaio() {
    while (indice < elementi.length) {
      const i = indice;
      indice += 1;
      risultati[i] = await lavoro(elementi[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(dimensione, elementi.length) }, operaio));
  return risultati;
}

function nomeFoto(record, usati) {
  const base = (PREFISSO_FOTO[record.servizio] || 'flotta') + '-' + record.min + '-' + record.max;
  let nome = base + '.jpg';
  let contatore = 2;
  while (usati.has(nome)) {
    nome = base + '-' + contatore + '.jpg';
    contatore += 1;
  }
  usati.add(nome);
  return nome;
}

async function costruisci() {
  const pagine = await inBlocchi(PAGINE, 2, async (pagina) => {
    const html = await scaricaTesto(pagina.url);
    return parsePagina(html, pagina.servizio, pagina.url);
  });
  const voci = pagine.flat();
  if (!voci.length) throw new Error('Nessuna serie attiva trovata nelle pagine TPLItalia');

  // Pagine di dettaglio: tabella delle unità cedute e foto migliore.
  await inBlocchi(voci, 4, async (voce) => {
    if (!voce.dettaglioUrl) return;
    try {
      const html = await scaricaTesto(voce.dettaglioUrl);
      const dettaglio = parseDettaglio(html, voce.dettaglioUrl);
      voce.ceduteDettaglio = dettaglio.cedute;
      if (dettaglio.fotoUrls.length) voce.fotoUrls = dettaglio.fotoUrls;
      else if (dettaglio.fotoUrl) voce.fotoUrl = dettaglio.fotoUrl;
    } catch (errore) {
      console.warn('[flotta] dettaglio non letto ' + voce.dettaglioUrl + ': ' + errore.message);
      voce.ceduteDettaglio = [];
    }
  });

  const serie = [];
  const fotoPerVoce = [];
  const usatiFoto = new Set();
  voci.forEach((voce) => {
    const note = esclusioniDaNote(voce.note);
    const tutti = [];
    voce.intervalli.forEach((intervallo) => {
      numeriDiIntervallo(intervallo).forEach((n) => tutti.push(n));
    });
    let escluse = unisciEscluse(note.esclusioni, voce.ceduteDettaglio || []);
    // «Dismesse, tranne 399»: tutto l'intervallo tranne i numeri elencati.
    if (note.tranne) {
      const tenuti = new Set(note.tranne);
      tutti.forEach((n) => { if (!tenuti.has(n)) escluse.push(n); });
    }
    // «cedute ... tranne ...»: restano solo le unità elencate.
    if (note.ceduteTranne) {
      const tenuti = new Set(note.ceduteTranne);
      tutti.forEach((n) => { if (!tenuti.has(n)) escluse.push(n); });
    }
    escluse = unisciEscluse(escluse);
    const records = [];
    voce.intervalli.forEach((intervallo) => {
      const esc = escluse.filter((n) => n >= intervallo.min && n <= intervallo.max);
      // Un intervallo con tutte le unità escluse non è una serie attiva.
      if (esc.length === intervallo.max - intervallo.min + 1) return;
      const record = {
        min: intervallo.min,
        max: intervallo.max,
        modello: voce.modello,
        tipo: voce.tipo,
        alimentazione: voce.alimentazione,
        servizio: voce.servizio
      };
      if (esc.length) record.escluse = esc;
      records.push(record);
    });
    if (!records.length) return;
    // Sceglie la foto di un'unità ancora attiva, se la galleria la offre;
    // altrimenti usa la prima foto disponibile della serie.
    const attive = new Set(tutti.filter((n) => !escluse.includes(n)));
    const candidate = (voce.fotoUrls && voce.fotoUrls.length)
      ? voce.fotoUrls : (voce.fotoUrl ? [voce.fotoUrl] : []);
    const fotoAttiva = candidate.find((u) => {
      const nomeFile = u.split('/').pop() || '';
      const m = nomeFile.match(/^(\d+)-/);
      return m && attive.has(parseInt(m[1], 10));
    });
    const fotoUrl = fotoAttiva || candidate[0] || '';
    const nome = fotoUrl ? nomeFoto(records[0], usatiFoto) : '';
    records.forEach((record) => {
      if (nome) record.foto = 'icons/flotta/' + nome;
      serie.push(record);
    });
    if (nome) fotoPerVoce.push({ nome, url: fotoUrl });
  });

  // Ordine stabile: servizio, poi matricola.
  const ordineServizio = { 'Urbano': 0, 'Suburbano/Interurbano': 1, 'Filobus': 2 };
  serie.sort((a, b) => (ordineServizio[a.servizio] - ordineServizio[b.servizio]) ||
    a.min - b.min || a.max - b.max);

  const oggi = new Date();
  const aggiornato = oggi.getFullYear() + '-' + String(oggi.getMonth() + 1).padStart(2, '0') + '-' +
    String(oggi.getDate()).padStart(2, '0');
  const dati = {
    schema: 1,
    aggiornato,
    fonte: 'TPLItalia - censimento del parco TPER Bologna',
    fonteUrl: 'https://www.tplitalia.it/TPER/TPER.php',
    fonti: PAGINE.map((p) => p.url),
    nota: 'Serie attive del parco TPER Bologna. Le matricole in rosso su TPLItalia e quelle elencate nelle note sono escluse. I dati e le foto appartengono a TPLItalia.',
    serie
  };
  const errori = valida(dati);
  if (errori.length) {
    throw new Error('Dataset flotta non valido:\n  - ' + errori.join('\n  - '));
  }
  return { dati, foto: fotoPerVoce };
}

/**
 * Scarica e salva le miniature. Una miniatura irraggiungibile non blocca il
 * dataset: quella serie resta senza foto, il resto viene pubblicato.
 */
async function salvaFoto(dati, foto) {
  fs.mkdirSync(CARTELLA_FOTO, { recursive: true });
  const nomiVoluti = new Set();
  const scaricate = new Map();
  await inBlocchi(foto, 4, async (voce) => {
    try {
      const risposta = await scarica(voce.url, 3);
      const tipo = risposta.headers.get('content-type') || '';
      const buffer = Buffer.from(await risposta.arrayBuffer());
      const jpeg = buffer.length > 500 && buffer[0] === 0xFF && buffer[1] === 0xD8;
      if (!jpeg || buffer.length > MAX_FOTO_BYTE) {
        throw new Error('immagine non valida (' + buffer.length + ' B, ' + tipo + ')');
      }
      fs.writeFileSync(path.join(CARTELLA_FOTO, voce.nome), buffer);
      nomiVoluti.add(voce.nome);
      scaricate.set(voce.nome, buffer.length);
    } catch (errore) {
      console.warn('[flotta] foto non salvata ' + voce.url + ': ' + errore.message);
    }
  });
  // Le serie rimaste senza foto non devono puntare a un file inesistente.
  dati.serie.forEach((voce) => {
    if (!voce.foto) return;
    const nome = voce.foto.replace(/^icons\/flotta\//, '');
    if (!nomiVoluti.has(nome)) delete voce.foto;
  });
  // Potatura delle foto di serie sparite.
  for (const file of fs.readdirSync(CARTELLA_FOTO)) {
    if (!/\.(?:jpe?g|png)$/i.test(file)) continue;
    if (!nomiVoluti.has(file)) fs.unlinkSync(path.join(CARTELLA_FOTO, file));
  }
  return { scaricate: scaricate.size, totale: foto.length };
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  console.log('[flotta] leggo ' + PAGINE.length + ' pagine TPLItalia…');
  const { dati, foto } = await costruisci();
  console.log('[flotta] ' + dati.serie.length + ' intervalli attivi, ' +
    dati.serie.reduce((somma, voce) => somma + (voce.escluse ? voce.escluse.length : 0), 0) +
    ' unità escluse, ' + foto.length + ' foto da scaricare');
  if (dryRun) {
    console.log(JSON.stringify(dati, null, 2));
    return;
  }
  const esitoFoto = await salvaFoto(dati, foto);
  const errori = valida(dati);
  if (errori.length) throw new Error('Dataset non valido dopo le foto:\n  - ' + errori.join('\n  - '));
  fs.mkdirSync(path.dirname(DATA), { recursive: true });
  fs.writeFileSync(DATA, JSON.stringify(dati, null, 2) + '\n');
  console.log('[flotta] scritti ' + path.relative(RADICE, DATA) + ' e ' + esitoFoto.scaricate + '/' +
    esitoFoto.totale + ' foto in icons/flotta/');
}

if (require.main === module) {
  main().catch((errore) => {
    console.error('[flotta] errore: ' + errore.message);
    process.exitCode = 1;
  });
}

module.exports = {
  PAGINE,
  TIPI,
  ALIMENTAZIONI,
  decodifica,
  estraiIntervalli,
  estraiNumeriNota,
  esclusioniDaNote,
  classificaAlimentazione,
  estraiModello,
  parsePagina,
  parseDettaglio,
  valida,
  costruisci,
  salvaFoto
};
