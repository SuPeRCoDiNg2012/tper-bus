#!/usr/bin/env node
/**
 * aggiorna-avvisi.js
 *
 * Costruisce `data/avvisi.json` dal feed RSS di TPER Bologna, dal feed
 * GTFS-RT alerts quando (e se) TPER lo pubblicherà, e da
 * `data/avvisi-manuali.json` per la redazione.
 *
 * Perché il RSS e non GTFS-RT: oggi BusOne risponde 404 su alerts.json,
 * service-alerts.json, alerts.pb e service-alerts.pb. L'adapter ufficiale è
 * pronto in questo stesso file: appena esiste un endpoint basta metterlo in
 * `URL_AVVISI_GTFS_RT` (JSON o protobuf). Se non risponde, il RSS resta il
 * ponte e il file precedente non viene cancellato.
 *
 * Regole:
 *   - un avviso senza titolo, link, fonte, validFrom e validTo non entra;
 *   - le categorie del feed sono link HTML nella descrizione, non <category>;
 *   - le linee sono estratte dal titolo/testo e marcate «da verificare»
 *     (`verificato: false`) finché una persona non le conferma;
 *   - un errore di rete non cancella l'ultimo avviso valido: senza `--strict`
 *     lo script esce 0 e lascia il file com'è.
 *
 * USO
 *   node scripts/aggiorna-avvisi.js
 *   node scripts/aggiorna-avvisi.js --data data --oggi 2026-12-04
 *   node scripts/aggiorna-avvisi.js --strict
 *
 * VARIABILI
 *   URL_AVVISI_FEED       feed RSS separati da virgola (default: Bologna)
 *   URL_AVVISI_GTFS_RT    endpoint JSON o .pb degli alerts ufficiali
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const Avvisi = require('../avvisi');

const RADICE = path.join(__dirname, '..');
const FEED_BOLOGNA = 'https://www.tper.it/taxonomy/term/33/all/rss.xml';
const UA = 'MuoviBologna/1.0 (avvisi di servizio)';

const MESI = {
  gennaio: 0, febbraio: 1, marzo: 2, aprile: 3, maggio: 4, giugno: 5,
  luglio: 6, agosto: 7, settembre: 8, ottobre: 9, novembre: 10, dicembre: 11
};
const MESI_RE = Object.keys(MESI).join('|');

function oggiLocale(adesso) {
  // La pipeline gira su GitHub in UTC, l'app e TPER vivono a Bologna: alle
  // 22:00 UTC d'estate è già il giorno dopo a Roma. Il giorno degli avvisi
  // deve essere quello italiano, non quello del runner.
  const data = adesso == null ? new Date() : new Date(adesso);
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit'
    }).format(data);
  } catch (errore) {
    return Avvisi.giornoDi(data);
  }
}

function impronta(testo) {
  return crypto.createHash('sha1').update(String(testo || '')).digest('hex').slice(0, 12);
}

function decodificaHtml(testo) {
  return String(testo || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#(\d+);/g, (_, codice) => String.fromCodePoint(Number(codice)))
    .replace(/&#x([0-9a-f]+);/gi, (_, codice) => String.fromCodePoint(parseInt(codice, 16)))
    .replace(/&nbsp;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&');
}

function testoHtml(html) {
  return decodificaHtml(String(html || '').replace(/<br\s*\/?>/gi, ' ').replace(/<\/p>/gi, ' '))
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tag(blocco, nome) {
  const trovato = String(blocco || '').match(new RegExp('<' + nome + '\\b[^>]*>([\\s\\S]*?)<\\/' + nome + '>', 'i'));
  return trovato ? decodificaHtml(trovato[1]).trim() : '';
}

function dataIso(valore, riferimento) {
  const data = valore instanceof Date ? valore : new Date(valore);
  if (Number.isNaN(data.getTime())) return riferimento || oggiLocale();
  return oggiLocale(data);
}

/** Estrae gli item RSS; accetta anche un minimo di Atom. */
function parseRss(xml) {
  const testo = String(xml || '');
  const blocchi = testo.match(/<item\b[\s\S]*?<\/item>/gi) ||
    testo.match(/<entry\b[\s\S]*?<\/entry>/gi) || [];
  return blocchi.map((blocco) => {
    const linkAtom = (blocco.match(/<link\b[^>]*href=["']([^"']+)["']/i) || [])[1] || '';
    const descrizione = tag(blocco, 'description') || tag(blocco, 'content') ||
      tag(blocco, 'summary');
    const data = tag(blocco, 'pubDate') || tag(blocco, 'updated') || tag(blocco, 'published');
    return {
      titolo: testoHtml(tag(blocco, 'title')),
      link: (tag(blocco, 'link') || linkAtom).trim(),
      descrizione: descrizione,
      descrizioneTesto: testoHtml(descrizione),
      guid: tag(blocco, 'guid') || tag(blocco, 'id') || '',
      pubDate: data,
      pubblicato: dataIso(data)
    };
  }).filter((voce) => voce.titolo && voce.link);
}

function categorieDaDescrizione(html) {
  const categorie = [];
  const testo = String(html || '');
  const regex = /href=["']([^"']*\/taxonomy\/term\/[^"']*)["'][^>]*>([^<]+)</gi;
  let trovato;
  while ((trovato = regex.exec(testo))) {
    const nome = testoHtml(trovato[2]).replace(/\s+/g, ' ').trim();
    if (nome && categorie.indexOf(nome) < 0) categorie.push(nome);
  }
  return categorie;
}

const PAROLE_SERVIZIO = /sciopero|scioperi|deviaz|deviate|linea|linee|fermata|fermate|orario|servizio|chius|modific|potenziat|sostitutiv|soppress|cors[ae]|bus|navett|festiv|estate|invernale/i;
const PAROLE_ESCLUSE = /resta aggiornato|iscriviti|newsletter|carta del docente|ecoticket|shopping|bike sharing|bikemi|sharing|concerto|mostra|spettacolo|cinema|teatro|sport|volley|basket|calcio|donazione|sangue|premio|bando|concorso/i;
const CATEGORIE_UTILI = /scioper|deviaz|servizio-bus|trasporto|bus/i;

function rilevante(titolo, descrizione, categorie) {
  const testo = String(titolo || '') + ' ' + String(descrizione || '');
  const categorieTesto = (categorie || []).join(' ');
  const forte = /sciopero|deviaz/i.test(testo) || /scioper|deviaz/i.test(categorieTesto);
  if (/resta aggiornato/i.test(titolo)) return false;
  if (!forte && PAROLE_ESCLUSE.test(testo)) return false;
  if (CATEGORIE_UTILI.test(categorieTesto)) return true;
  return PAROLE_SERVIZIO.test(testo);
}

/**
 * Estrae le linee citate. Il testo TPER non è strutturato: si tengono solo i
 * numeri che seguono «linea/linee» (o «bus … linea»), mai anni o minuti.
 * L'esito è sempre «da verificare» finché non lo conferma una persona.
 */
function estraiLinee(testo) {
  const pulito = String(testo || '')
    .replace(/\b(?:anni|anno|minuti|min|ore|ora|giorni|fermate|corse)\b/gi, ' ');
  const trovate = new Set();
  const aggiungi = (valore) => {
    String(valore || '').split(/[\s,;/]+/).forEach((voce) => {
      const linea = voce.trim().toUpperCase().replace(/[.:)]$/, '');
      if (!linea || linea.length > 5) return;
      if (!/^[A-Z]?\d{1,3}[A-Z]?$/.test(linea)) return;
      if (/^\d{4}$/.test(linea)) return;
      trovate.add(linea);
    });
  };
  const dopoLinee = /\blinee?\s+(?:n\.?\s*)?((?:[A-Z]?\d{1,3}[A-Z]?)(?:\s*(?:,|\/|e|ed)\s*(?:[A-Z]?\d{1,3}[A-Z]?))*)/gi;
  let m;
  while ((m = dopoLinee.exec(pulito))) aggiungi(m[1]);
  const dopoLinea = /\blinea\s+([A-Z]?\d{1,3}[A-Z]?)\b/gi;
  while ((m = dopoLinea.exec(pulito))) aggiungi(m[1]);
  const dopoBus = /\b(?:bus|corse)\s+(?:della\s+)?linea\s+([A-Z]?\d{1,3}[A-Z]?)\b/gi;
  while ((m = dopoBus.exec(pulito))) aggiungi(m[1]);
  return Array.from(trovate).sort((a, b) => a.localeCompare(b, 'it', { numeric: true }));
}

function dataDaTesto(testo, riferimento) {
  const pulito = String(testo || '');
  const base = riferimento instanceof Date ? riferimento : new Date(riferimento || Date.now());
  const annoBase = Number.isNaN(base.getTime()) ? new Date().getFullYear() : base.getFullYear();
  const meseBase = Number.isNaN(base.getTime()) ? new Date().getMonth() : base.getMonth();
  const date = [];
  const aggiungi = (giorno, mese, anno) => {
    const g = Number(giorno);
    const m = Number(mese);
    if (!Number.isFinite(g) || !Number.isFinite(m) || g < 1 || g > 31 || m < 0 || m > 11) return;
    let a = Number(anno) || annoBase;
    let data = new Date(a, m, g);
    // «4 dicembre» pubblicato a gennaio è l'anno dopo; pubblicato a dicembre
    // è quest'anno. Oltre sei mesi indietro si assume l'anno successivo.
    if (!anno && data.getTime() < base.getTime() - 183 * 86400000) {
      a += 1;
      data = new Date(a, m, g);
    }
    if (data.getMonth() !== m || data.getDate() !== g) return;
    const iso = a + '-' + String(m + 1).padStart(2, '0') + '-' + String(g).padStart(2, '0');
    if (date.indexOf(iso) < 0) date.push(iso);
  };
  // «dal 4 al 6 dicembre» ha un solo mese per due giorni: senza questo
  // passaggio il primo giorno verrebbe perso.
  const regexIntervallo = new RegExp('(?:dal|dalle|da)\\s+(\\d{1,2})\\s+(?:al|fino al|fino all[’\']?|a)\\s+(\\d{1,2})\\s+(' + MESI_RE + ')(?:\\s+(\\d{4}))?', 'gi');
  let m;
  while ((m = regexIntervallo.exec(pulito))) {
    aggiungi(m[1], MESI[m[3].toLowerCase()], m[4]);
    aggiungi(m[2], MESI[m[3].toLowerCase()], m[4]);
  }
  const regexMese = new RegExp('(\\d{1,2})\\s+(' + MESI_RE + ')(?:\\s+(\\d{4}))?', 'gi');
  while ((m = regexMese.exec(pulito))) aggiungi(m[1], MESI[m[2].toLowerCase()], m[3]);
  const regexNumerica = /\b(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?\b/g;
  while ((m = regexNumerica.exec(pulito))) {
    let anno = m[3];
    if (anno && anno.length === 2) anno = '20' + anno;
    // In Italia si scrive giorno/mese; il formato ISO è già coperto sopra.
    aggiungi(m[1], Number(m[2]) - 1, anno);
  }
  if (!date.length) return null;
  date.sort();
  return { from: date[0], to: date[date.length - 1] };
}

function tipoGravita(titolo, categorie) {
  const testo = String(titolo || '') + ' ' + (categorie || []).join(' ');
  if (/sciopero|scioperi/i.test(testo)) return { tipo: 'sciopero', gravita: 'alta' };
  if (/deviaz|deviate/i.test(testo)) return { tipo: 'deviazione', gravita: 'alta' };
  if (/soppress|cancell|chius/i.test(testo)) return { tipo: 'soppressione', gravita: 'alta' };
  return { tipo: 'servizio', gravita: 'media' };
}

function normalizzaRss(item, opzioni) {
  const o = opzioni || {};
  const categorie = categorieDaDescrizione(item.descrizione);
  const testo = [item.titolo, item.descrizioneTesto].join(' ');
  if (!rilevante(item.titolo, item.descrizioneTesto, categorie)) return null;
  const riferimento = item.pubDate ? new Date(item.pubDate) : new Date(o.adesso || Date.now());
  const intervallo = dataDaTesto(testo, riferimento);
  const pubblicato = dataIso(item.pubDate, o.oggi);
  const validita = intervallo || {
    from: pubblicato,
    to: Avvisi.giornoDi(new Date(new Date(pubblicato + 'T12:00:00').getTime() + 7 * 86400000))
  };
  const { tipo, gravita } = tipoGravita(item.titolo, categorie);
  const linee = estraiLinee(testo);
  const esplicita = !!intervallo;
  const avviso = {
    id: 'tper-' + impronta(item.guid || item.link),
    titolo: item.titolo,
    testo: item.descrizioneTesto,
    url: item.link,
    fonte: 'TPER',
    fonteUrl: o.feed || '',
    categorie: categorie,
    tipo: tipo,
    gravita: gravita,
    linee: linee,
    fermate: [],
    validFrom: validita.from,
    validTo: validita.to,
    pubblicato: pubblicato,
    // Il feed non dichiara un aggiornamento separato: si usa la pubblicazione,
    // così il file non cambia ogni giorno solo per la data di raccolta.
    aggiornato: pubblicato,
    verificato: false,
    certezza: esplicita && linee.length ? 'media' : (esplicita ? 'media' : 'bassa'),
    nota: esplicita
      ? (linee.length ? 'Linee estratte dal testo: da verificare.' : 'Date dichiarate nel testo.')
      : 'Data non dichiarata: validità dedotta dalla pubblicazione, da verificare.'
  };
  return Avvisi.normalizzaAvviso(avviso);
}

/* ------------------------------------------------------------------ *
 * GTFS-RT alerts: JSON e protobuf
 * ------------------------------------------------------------------ */

function leggiVarint(buffer, inizio) {
  let valore = 0;
  let shift = 0;
  let posizione = inizio;
  while (posizione < buffer.length) {
    const byte = buffer[posizione];
    posizione += 1;
    valore += (byte & 0x7f) * Math.pow(2, shift);
    if (!(byte & 0x80)) return { valore: valore, fine: posizione };
    shift += 7;
    if (shift > 53) break;
  }
  return { valore: 0, fine: posizione };
}

function campiProtobuf(buffer) {
  const campi = [];
  let posizione = 0;
  while (posizione < buffer.length) {
    const chiave = leggiVarint(buffer, posizione);
    if (!chiave.fine || chiave.fine === posizione) break;
    posizione = chiave.fine;
    const numero = Math.floor(chiave.valore / 8);
    const wire = chiave.valore % 8;
    if (wire === 0) {
      const valore = leggiVarint(buffer, posizione);
      campi.push({ numero: numero, wire: wire, valore: valore.valore });
      posizione = valore.fine;
    } else if (wire === 2) {
      const lunghezza = leggiVarint(buffer, posizione);
      const fine = lunghezza.fine + lunghezza.valore;
      campi.push({ numero: numero, wire: wire, valore: buffer.slice(lunghezza.fine, fine) });
      posizione = fine;
    } else if (wire === 1) {
      posizione += 8;
    } else if (wire === 5) {
      posizione += 4;
    } else {
      break;
    }
  }
  return campi;
}

function varint(campi, numero) {
  const trovato = campi.find((campo) => campo.numero === numero && campo.wire === 0);
  return trovato ? trovato.valore : null;
}

function testoProtobuf(campi, numero) {
  const trovato = campi.find((campo) => campo.numero === numero && campo.wire === 2);
  return trovato ? trovato.valore.toString('utf8') : '';
}

function traduzioneProtobuf(buffer) {
  const campi = campiProtobuf(buffer);
  const traduzioni = campi.filter((campo) => campo.numero === 1 && campo.wire === 2);
  if (!traduzioni.length) return '';
  return testoProtobuf(campiProtobuf(traduzioni[0].valore), 1);
}

function decodificaFeedAlerts(buffer) {
  const feed = campiProtobuf(buffer);
  return feed
    .filter((campo) => campo.numero === 2 && campo.wire === 2)
    .map((entita) => {
      const campiEntita = campiProtobuf(entita.valore);
      const id = testoProtobuf(campiEntita, 1);
      const alertCampo = campiEntita.find((campo) => campo.numero === 5 && campo.wire === 2);
      if (!alertCampo) return null;
      const alert = campiProtobuf(alertCampo.valore);
      const periodi = alert.filter((campo) => campo.numero === 1 && campo.wire === 2)
        .map((campo) => {
          const p = campiProtobuf(campo.valore);
          return { start: varint(p, 1), end: varint(p, 2) };
        });
      const selettori = alert.filter((campo) => campo.numero === 5 && campo.wire === 2)
        .map((campo) => {
          const s = campiProtobuf(campo.valore);
          return { routeId: testoProtobuf(s, 2), stopId: testoProtobuf(s, 5) };
        });
      const url = alert.find((campo) => campo.numero === 8 && campo.wire === 2);
      return {
        id: id,
        header: traduzioneProtobuf((alert.find((campo) => campo.numero === 10 && campo.wire === 2) || {}).valore || Buffer.alloc(0)),
        description: traduzioneProtobuf((alert.find((campo) => campo.numero === 11 && campo.wire === 2) || {}).valore || Buffer.alloc(0)),
        url: url ? traduzioneProtobuf(url.valore) : '',
        activePeriod: periodi,
        informedEntity: selettori,
        severity: varint(alert, 14),
        cause: varint(alert, 6),
        effect: varint(alert, 7)
      };
    })
    .filter(Boolean);
}

const CAUSE = ['UNKNOWN_CAUSE', 'OTHER_CAUSE', 'TECHNICAL_PROBLEM', 'STRIKE', 'DEMONSTRATION',
  'ACCIDENT', 'HOLIDAY', 'WEATHER', 'MAINTENANCE', 'CONSTRUCTION', 'POLICE_ACTIVITY', 'MEDICAL_EMERGENCY'];
const EFFECT = ['NO_SERVICE', 'REDUCED_SERVICE', 'SIGNIFICANT_DELAYS', 'DETOUR', 'ADDITIONAL_SERVICE',
  'MODIFIED_SERVICE', 'OTHER_EFFECT', 'UNKNOWN_EFFECT', 'STOP_MOVED', 'NO_EFFECT', 'ACCESSIBILITY_ISSUE'];
const SEVERITY = ['UNKNOWN_SEVERITY', 'INFO', 'WARNING', 'SEVERE'];

function nomeEnum(valore, elenco) {
  if (typeof valore === 'string') return valore.toUpperCase();
  if (Number.isFinite(Number(valore)) && elenco[Number(valore)]) return elenco[Number(valore)];
  return '';
}

function normalizzaGtfs(dati, opzioni) {
  const o = opzioni || {};
  const entita = Array.isArray(dati && dati.entity) ? dati.entity : [];
  const avvisi = [];
  entita.forEach((voce) => {
    const alert = voce && voce.alert ? voce.alert : (voce && voce.header ? voce : null);
    if (!alert) return;
    const testoTradotto = (blocco) => {
      if (!blocco) return '';
      if (typeof blocco === 'string') return blocco;
      const traduzioni = blocco.translation || (Array.isArray(blocco) ? blocco : []);
      return traduzioni.length ? String(traduzioni[0].text || '') : String(blocco.text || '');
    };
    const titolo = testoTradotto(alert.header_text || alert.headerText || alert.header);
    const descrizione = testoTradotto(alert.description_text || alert.descriptionText || alert.description);
    const link = testoTradotto(alert.url) || o.feedUrl || '';
    if (!titolo || !link) return;
    const periodi = alert.active_period || alert.activePeriod || [];
    const inizio = periodi.length ? periodi[0].start : o.adesso;
    const fine = periodi.length && periodi[0].end ? periodi[0].end : null;
    const da = Avvisi.giornoDi(Number(inizio) * 1000 || o.adesso);
    const a = fine ? Avvisi.giornoDi(Number(fine) * 1000) : Avvisi.giornoDi(new Date(da + 'T12:00:00').getTime() + 30 * 86400000);
    const selettori = alert.informed_entity || alert.informedEntity || [];
    const linee = [];
    const fermate = [];
    selettori.forEach((selettore) => {
      const linea = selettore.route_id || selettore.routeId;
      const fermata = selettore.stop_id || selettore.stopId;
      if (linea && linee.indexOf(String(linea).toUpperCase()) < 0) linee.push(String(linea).toUpperCase());
      if (fermata && fermate.indexOf(String(fermata)) < 0) fermate.push(String(fermata));
    });
    const causa = nomeEnum(alert.cause, CAUSE);
    const effetto = nomeEnum(alert.effect, EFFECT);
    const severita = nomeEnum(alert.severity_level || alert.severityLevel || alert.severity, SEVERITY);
    const tipo = causa === 'STRIKE' ? 'sciopero' : (effetto === 'DETOUR' ? 'deviazione' : 'servizio');
    const gravita = severita === 'SEVERE' || causa === 'STRIKE' || effetto === 'NO_SERVICE'
      ? 'alta' : (severita === 'WARNING' ? 'media' : 'bassa');
    avvisi.push({
      id: 'gtfs-' + impronta(voce.id || titolo + da),
      titolo: titolo,
      testo: descrizione,
      url: link,
      fonte: 'GTFS-RT TPER',
      fonteUrl: o.feedUrl || '',
      categorie: [causa, effetto].filter(Boolean),
      tipo: tipo,
      gravita: gravita,
      linee: linee,
      fermate: fermate,
      validFrom: da,
      validTo: a,
      pubblicato: da,
      aggiornato: o.oggi || oggiLocale(),
      verificato: true,
      certezza: 'alta',
      nota: fine ? '' : 'Fine non dichiarata dal feed: validità estesa di 30 giorni.'
    });
  });
  return avvisi.map(Avvisi.normalizzaAvviso).filter(Boolean);
}

/* ------------------------------------------------------------------ *
 * Composizione
 * ------------------------------------------------------------------ */

function normalizzaManuali(dati) {
  const elenco = Array.isArray(dati) ? dati : (dati && Array.isArray(dati.avvisi) ? dati.avvisi : []);
  return elenco.map((voce) => Avvisi.normalizzaAvviso(Object.assign({
    verificato: false,
    certezza: 'media',
    fonte: voce && voce.fonte ? voce.fonte : 'Redazione'
  }, voce))).filter(Boolean);
}

function deduplica(elenco) {
  const visti = new Set();
  const titoli = new Set();
  const risultato = [];
  elenco.forEach((avviso) => {
    const titolo = Avvisi.testo(avviso.titolo).toLowerCase();
    if (visti.has(avviso.id) || titoli.has(titolo)) return;
    visti.add(avviso.id);
    titoli.add(titolo);
    risultato.push(avviso);
  });
  return risultato;
}

/**
 * Ordine di priorità: manuale > GTFS-RT > RSS. Un avviso manuale con lo stesso
 * titolo corregge quello automatico invece di duplicarlo.
 */
function costruisci(componenti, opzioni) {
  const o = opzioni || {};
  const oggi = o.oggi || oggiLocale();
  const manuali = deduplica(componenti.manuali || []);
  const ufficiali = deduplica(componenti.ufficiali || []);
  const rss = deduplica(componenti.rss || []);
  const uniti = deduplica(manuali.concat(ufficiali, rss));
  const avvisi = uniti.filter((avviso) => avviso.validTo >= oggi);
  return {
    schema: Avvisi.SCHEMA,
    aggiornato: oggi,
    fonte: ufficiali.length ? 'TPER GTFS-RT + RSS + redazione' : 'TPER RSS + redazione',
    feed: o.feed || FEED_BOLOGNA,
    avvisi: avvisi
  };
}

async function scarica(url, ms) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms || 12000);
  try {
    const risposta = await fetch(url, {
      signal: controller.signal,
      headers: { 'user-agent': UA, accept: 'application/rss+xml, application/xml, application/json, application/x-protobuf, */*' }
    });
    if (!risposta.ok) throw new Error('HTTP ' + risposta.status);
    return { tipo: risposta.headers.get('content-type') || '', buffer: Buffer.from(await risposta.arrayBuffer()) };
  } finally {
    clearTimeout(timer);
  }
}

function feedDaAmbiente() {
  const elenco = String(process.env.URL_AVVISI_FEED || '').split(',').map((voce) => voce.trim()).filter(Boolean);
  return elenco.length ? elenco : [FEED_BOLOGNA];
}

async function costruisciDaRete(opzioni) {
  const o = opzioni || {};
  const feed = o.feed || feedDaAmbiente();
  const rss = [];
  let riusciti = 0;
  const errori = [];
  for (const url of feed) { // eslint-disable-line no-restricted-syntax
    try {
      const risposta = await scarica(url, o.timeout);
      const xml = risposta.buffer.toString('utf8');
      const articoli = parseRss(xml);
      articoli.forEach((item) => {
        const avviso = normalizzaRss(item, { oggi: o.oggi, feed: url, adesso: o.adesso });
        if (avviso) rss.push(avviso);
      });
      riusciti += 1;
    } catch (errore) {
      errori.push(url + ': ' + (errore && errore.message ? errore.message : errore));
    }
  }
  let ufficiali = [];
  if (o.gtfsRt) {
    try {
      const risposta = await scarica(o.gtfsRt, o.timeout);
      const tipo = String(risposta.tipo).toLowerCase();
      const dati = tipo.includes('json') || risposta.buffer[0] === 0x7b
        ? JSON.parse(risposta.buffer.toString('utf8'))
        : null;
      ufficiali = dati
        ? normalizzaGtfs(dati, { oggi: o.oggi, feedUrl: o.gtfsRt, adesso: o.adesso })
        : normalizzaGtfs({ entity: decodificaFeedAlerts(risposta.buffer) }, { oggi: o.oggi, feedUrl: o.gtfsRt, adesso: o.adesso });
      riusciti += 1;
    } catch (errore) {
      errori.push(o.gtfsRt + ': ' + (errore && errore.message ? errore.message : errore));
    }
  }
  let manuali = [];
  if (o.manuali) manuali = normalizzaManuali(o.manuali);
  return {
    dati: costruisci({ rss: rss, ufficiali: ufficiali, manuali: manuali }, { oggi: o.oggi, feed: feed.join(',') }),
    riusciti: riusciti,
    errori: errori
  };
}

function leggiJson(file, difetto) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (errore) { return difetto; }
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
  const fileAvvisi = path.join(cartella, 'avvisi.json');
  const fileManuali = path.join(cartella, 'avvisi-manuali.json');
  const manuali = leggiJson(fileManuali, { avvisi: [] });
  const esito = await costruisciDaRete({
    oggi: oggi,
    manuali: manuali,
    gtfsRt: process.env.URL_AVVISI_GTFS_RT || ''
  });
  if (!esito.riusciti) {
    const messaggio = 'nessuna fonte avvisi raggiungibile: ' + esito.errori.join(' · ');
    if (strict) throw new Error(messaggio);
    const precedente = leggiJson(fileAvvisi, null);
    console.warn(messaggio + (precedente ? ' · resta il file precedente' : ' · nessun file precedente'));
    return;
  }
  scrivi(fileAvvisi, esito.dati);
  console.log('Scritto ' + fileAvvisi + ': ' + esito.dati.avvisi.length + ' avvisi' +
    (esito.errori.length ? ' · fonti non raggiungibili: ' + esito.errori.join(' · ') : ''));
}

module.exports = {
  FEED_BOLOGNA,
  parseRss,
  categorieDaDescrizione,
  estraiLinee,
  dataDaTesto,
  rilevante,
  normalizzaRss,
  normalizzaGtfs,
  normalizzaManuali,
  costruisci,
  decodificaFeedAlerts,
  campiProtobuf,
  oggiLocale,
  impronta
};

if (require.main === module) {
  main().catch((errore) => {
    console.error('aggiorna avvisi: ' + (errore && errore.message ? errore.message : errore));
    process.exitCode = 1;
  });
}
