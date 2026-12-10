#!/usr/bin/env node
/**
 * aggiorna-notizie.js
 *
 * Costruisce `data/notizie.json` dai feed RSS di TPER. L'app è statica e i
 * feed non mandano l'intestazione CORS: leggerli dal browser non è possibile,
 * quindi la pipeline notturna ne salva una copia e l'app la mostra anche
 * offline. Il file viene rigenerato ogni notte; senza rete resta il
 * precedente.
 *
 * Regole:
 *   - entrano solo notizie con titolo, link e data; il link deve essere
 *     https e stare su tper.it;
 *   - le notizie uguali in più feed si tengono una volta sola;
 *   - se un feed non risponde, le sue notizie precedenti restano: un guasto
 *     parziale non deve svuotare la sezione;
 *   - le notizie sono ordinate dalla più recente, al massimo 40.
 *
 * USO
 *   node scripts/aggiorna-notizie.js
 *   node scripts/aggiorna-notizie.js --data data --oggi 2026-12-10
 *   node scripts/aggiorna-notizie.js --strict
 */

'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { parseRss, oggiLocale } = require('./aggiorna-avvisi');

const RADICE = path.join(__dirname, '..');
const UA = 'MuoviBologna/1.0 (notizie TPER)';
const SCHEMA = 1;
const MAX_NOTIZIE = 40;
const MAX_PER_FONTE = 15;
const TESTO_MAX = 220;

// L'ordine conta: i feed specifici vengono prima della prima pagina, così la
// stessa notizia mostra «Bologna» invece del titolo generico.
const FEEDS = [
  { id: 'bologna', nome: 'Bologna', url: 'https://www.tper.it/taxonomy/term/33/all/rss.xml' },
  { id: 'ferrara', nome: 'Ferrara', url: 'https://www.tper.it/taxonomy/term/34/all/rss.xml' },
  { id: 'ferrovia', nome: 'Linee ferroviarie', url: 'https://www.tper.it/linee-ferroviarie/rss.xml' },
  { id: 'prima-pagina', nome: 'Prima pagina', url: 'https://www.tper.it/rss.xml' }
];

const ORDINE_FONTI = ['prima-pagina', 'bologna', 'ferrara', 'ferrovia'];

function errore(messaggio) {
  console.error('Errore: ' + messaggio);
  process.exit(1);
}

/**
 * Il feed della prima pagina ripete titolo, autore e data dentro la
 * descrizione, e a volte ci finisce anche il CSS della pagina. Qui si tolgono
 * queste parti: alla scheda serve solo il testo della notizia.
 */
function descrizionePulita(testo, titolo) {
  let resto = String(testo || '').replace(/\s+/g, ' ').trim();
  const titoloPulito = String(titolo || '').replace(/\s+/g, ' ').trim();
  if (titoloPulito && resto.toLowerCase().indexOf(titoloPulito.toLowerCase()) === 0) {
    resto = resto.slice(titoloPulito.length).trim();
  }
  resto = resto
    .replace(/\b[a-z]{2,}\.[a-z0-9]{2,}\b\.{0,3}/g, ' ')
    .replace(/\b[A-Z][a-z]{2},?\s+\d{1,2}\/\d{1,2}\/\d{4}\s*-\s*\d{1,2}:\d{2}\b/g, ' ')
    .replace(/\b\d{1,2}\/\d{1,2}\/\d{4}\s*-\s*\d{1,2}:\d{2}\b/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s.,;:…·\-–—]+/, '')
    .trim();
  // Un blocco CSS non è una notizia: meglio nessun sommario che codice.
  if (/[{}]/.test(resto) || /\.tper-page\b/.test(resto)) return '';
  return resto;
}

/** Le categorie del feed sono link in fondo alla descrizione, non testo. */
function togliCategorie(testo, html) {
  const etichette = [];
  const regex = /<a\b[^>]*(?:\/categoria-della-news\/|\/taxonomy\/term\/)[^>]*>([\s\S]*?)<\/a>/gi;
  let trovato;
  while ((trovato = regex.exec(String(html || '')))) {
    const etichetta = trovato[1].replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    if (etichetta && etichette.indexOf(etichetta) < 0) etichette.push(etichetta);
  }
  if (!etichette.length) return String(testo || '').trim();
  etichette.sort((a, b) => b.length - a.length);
  let resto = String(testo || '').trim();
  let cambiato = true;
  while (cambiato) {
    cambiato = false;
    for (let i = 0; i < etichette.length; i += 1) {
      const etichetta = etichette[i];
      if (!resto.toLowerCase().endsWith(etichetta.toLowerCase())) continue;
      resto = resto.slice(0, resto.length - etichetta.length).trim();
      resto = resto.replace(/[\s.,;:·\-–—]+$/, '');
      cambiato = true;
    }
  }
  return resto;
}

/** Taglia il testo a una parola intera, senza spezzare l'ultima. */
function riassunto(testo, massimo) {
  const pulito = String(testo || '')
    .replace(/\bLEGGI TUTTO\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const limite = massimo || TESTO_MAX;
  if (pulito.length <= limite) return pulito;
  const tagliato = pulito.slice(0, limite);
  const spazio = tagliato.lastIndexOf(' ');
  return (spazio > limite * 0.6 ? tagliato.slice(0, spazio) : tagliato).replace(/[,;:.\-–—]+$/, '') + '…';
}

/** Solo link https verso tper.it (niente javascript:, tracker o altri host). */
function linkSicuro(link) {
  try {
    const url = new URL(String(link || '').trim());
    if (url.protocol !== 'https:') return '';
    if (url.hostname !== 'tper.it' && !/\.tper\.it$/i.test(url.hostname)) return '';
    url.hash = '';
    return url.href;
  } catch (e) {
    return '';
  }
}

function impronta(testo) {
  return crypto.createHash('sha1').update(String(testo || '')).digest('hex').slice(0, 12);
}

function dataValida(valore) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(valore || ''));
}

/** Un item RSS diventa una notizia, o null se manca qualcosa di essenziale. */
function normalizza(item, fonte, oggi) {
  const titolo = String(item && item.titolo || '').replace(/\s+/g, ' ').trim();
  const link = linkSicuro(item && item.link);
  if (!titolo || !link) return null;
  const data = dataValida(item && item.pubblicato) ? item.pubblicato : (oggi || oggiLocale());
  return {
    id: 'tper-' + impronta(link),
    titolo: titolo,
    link: link,
    data: data,
    fonte: fonte.nome,
    fonteId: fonte.id,
    sommario: riassunto(descrizionePulita(
      togliCategorie(item && item.descrizioneTesto, item && item.descrizione), titolo))
  };
}

function chiaveTitolo(titolo) {
  return String(titolo || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Unisce gli esiti dei feed. `esiti` è [{ id, nome, url, ok, errore, notizie }].
 * `precedente` è il file già pubblicato: serve a tenere le notizie dei feed
 * che oggi non rispondono.
 */
function unisci(esiti, precedente, opzioni) {
  const o = opzioni || {};
  const oggi = o.oggi || oggiLocale();
  const limite = o.limite || MAX_NOTIZIE;
  const visti = new Set();
  const titoli = new Set();
  const notizie = [];

  const aggiungi = (voce) => {
    if (!voce) return;
    const chiave = voce.link.replace(/\/+$/, '');
    const titolo = chiaveTitolo(voce.titolo);
    if (visti.has(chiave) || titoli.has(titolo)) return;
    visti.add(chiave);
    titoli.add(titolo);
    notizie.push(voce);
  };

  esiti.forEach((esito) => {
    (esito.notizie || []).forEach(aggiungi);
  });

  // Feed senza risposta: restano le notizie già pubblicate per quel feed.
  const vecchie = precedente && Array.isArray(precedente.notizie) ? precedente.notizie : [];
  esiti.filter((esito) => !esito.ok).forEach((esito) => {
    vecchie
      .filter((voce) => voce && voce.fonteId === esito.id)
      .slice(0, MAX_PER_FONTE)
      .forEach(aggiungi);
  });

  notizie.sort((a, b) => {
    if (a.data !== b.data) return a.data < b.data ? 1 : -1;
    return a.titolo.localeCompare(b.titolo, 'it');
  });

  const elenco = notizie.slice(0, limite);
  const fonti = ORDINE_FONTI.map((id) => {
    const esito = esiti.find((voce) => voce.id === id);
    const def = FEEDS.find((voce) => voce.id === id);
    const quante = elenco.filter((voce) => voce.fonteId === id).length;
    return {
      id: id,
      nome: (esito && esito.nome) || (def && def.nome) || id,
      url: (esito && esito.url) || (def && def.url) || '',
      ok: !!esito && esito.ok === true,
      errore: esito && esito.errore ? String(esito.errore) : '',
      notizie: quante
    };
  });

  const risultato = {
    schema: SCHEMA,
    aggiornato: oggi,
    fonti: fonti,
    notizie: elenco
  };
  // Stesse notizie e stesse fonti: la data resta quella dell'ultimo
  // aggiornamento vero. Così il workflow non crea un commit al giorno solo
  // per cambiare la data.
  if (precedente && precedente.aggiornato &&
      JSON.stringify({ fonti: precedente.fonti, notizie: precedente.notizie }) ===
      JSON.stringify({ fonti: risultato.fonti, notizie: risultato.notizie })) {
    risultato.aggiornato = precedente.aggiornato;
  }
  return risultato;
}

async function scarica(url, timeout) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout || 15000);
  try {
    const risposta = await fetch(url, {
      signal: controller.signal,
      headers: {
        'user-agent': UA,
        accept: 'application/rss+xml, application/xml, text/xml, */*'
      }
    });
    if (!risposta.ok) throw new Error('HTTP ' + risposta.status);
    return await risposta.text();
  } finally {
    clearTimeout(timer);
  }
}

function leggiPrecedente(file) {
  try {
    const dati = JSON.parse(fs.readFileSync(file, 'utf8'));
    return dati && Array.isArray(dati.notizie) ? dati : null;
  } catch (e) {
    return null;
  }
}

async function raccogli(feeds, opzioni) {
  const o = opzioni || {};
  const oggi = o.oggi || oggiLocale();
  const esiti = await Promise.all(feeds.map(async (fonte) => {
    try {
      const xml = await scarica(fonte.url, o.timeout);
      const item = parseRss(xml);
      return {
        id: fonte.id,
        nome: fonte.nome,
        url: fonte.url,
        ok: true,
        errore: '',
        notizie: item.map((voce) => normalizza(voce, fonte, oggi)).filter(Boolean)
      };
    } catch (e) {
      return {
        id: fonte.id,
        nome: fonte.nome,
        url: fonte.url,
        ok: false,
        errore: e && e.message ? e.message : String(e),
        notizie: []
      };
    }
  }));
  return esiti;
}

function scrivi(file, dati) {
  fs.writeFileSync(file, JSON.stringify(dati, null, 2) + '\n');
}

async function main() {
  const argomenti = process.argv.slice(2);
  const indiceData = argomenti.indexOf('--data');
  const cartella = indiceData >= 0 && argomenti[indiceData + 1]
    ? path.resolve(argomenti[indiceData + 1])
    : path.join(RADICE, 'data');
  const indiceOggi = argomenti.indexOf('--oggi');
  const oggi = indiceOggi >= 0 && argomenti[indiceOggi + 1]
    ? argomenti[indiceOggi + 1]
    : oggiLocale();
  const strict = argomenti.includes('--strict');
  const file = path.join(cartella, 'notizie.json');
  const precedente = leggiPrecedente(file);
  const esiti = await raccogli(FEEDS, { oggi: oggi });
  const riusciti = esiti.filter((voce) => voce.ok).length;
  if (!riusciti) {
    const messaggio = 'nessun feed notizie raggiungibile: ' +
      esiti.map((voce) => voce.id + ' ' + voce.errore).join(' · ');
    if (strict) errore(messaggio);
    if (precedente) {
      console.warn(messaggio + ' · resta il file precedente');
      return;
    }
    errore(messaggio);
  }
  const dati = unisci(esiti, precedente, { oggi: oggi });
  scrivi(file, dati);
  const nonRiusciti = esiti.filter((voce) => !voce.ok);
  console.log('Scritto ' + file + ': ' + dati.notizie.length + ' notizie da ' +
    riusciti + '/' + esiti.length + ' feed' +
    (nonRiusciti.length ? ' · non raggiungibili: ' + nonRiusciti.map((voce) => voce.id).join(', ') : ''));
}

module.exports = {
  FEEDS,
  SCHEMA,
  MAX_NOTIZIE,
  riassunto,
  descrizionePulita,
  togliCategorie,
  linkSicuro,
  normalizza,
  unisci,
  raccogli,
  leggiPrecedente,
  chiaveTitolo,
  impronta
};

if (require.main === module) {
  main().catch((e) => {
    console.error('aggiorna notizie: ' + (e && e.message ? e.message : e));
    process.exitCode = 1;
  });
}
