'use strict';

/* Simulazione di 20 persone che usano Muovi Bologna.
 * Ogni persona ha un contesto pulito, una rete esterna finta e passi fatti
 * come li farebbe una persona vera, compresi errori e ripensamenti.
 * Il risultato grezzo va in .team/personas-raw.json; il report leggibile è
 * .team/PERSONAS_REPORT.md.
 *
 * Uso: node scripts/qa-persone.js [idPersona ...]
 */

const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('@playwright/test');

const ORIGINE = 'http://127.0.0.1:' + Number(process.env.PORTA_E2E || 8124);
const ISOLA = new Date(2026, 11, 22, 9, 0, 0).getTime(); // 22/12/2026 09:00
const HELLOBUS = 'TperHellobus: 25 DaSatellite 09:04 (Bus 4242), 27 DaSatellite 09:11 (Bus 4343), 30 DaSatellite 09:15 (Bus 4444)';
const USCITA = path.join(__dirname, '..', '.team', 'personas-raw.json');

function routeUrl(da, a, g, o) {
  return '/?da=' + encodeURIComponent(da) + '&a=' + encodeURIComponent(a) +
    '&g=' + encodeURIComponent(g || '2026-12-22') + '&o=' + encodeURIComponent(o || '09:00');
}

async function attendi(page, selector, timeout) {
  await page.waitForSelector(selector, { state: 'visible', timeout: timeout || 10000 });
}

// Stub minimale del motore percorsi, come in e2e/app.spec.js: serve per
// arrivare a schermate precise senza dipendere dagli orari del giorno reale.
async function stubPercorso(page, tappe, opzioni) {
  const o = opzioni || {};
  await page.addInitScript(({ tappe, o }) => {
    const base = {
      richiesta: 9 * 3600,
      partenza: tappe[0].partenza,
      arrivo: tappe[tappe.length - 1].arrivo,
      cambi: Math.max(0, tappe.length - 1),
      camminoIniziale: Number(o.camminoIniziale || 0),
      camminoFinale: Number(o.camminoFinale || 0),
      tappe
    };
    let chiamate = 0;
    let reale = null;
    Object.defineProperty(window, 'TPERRouting', {
      configurable: true,
      get() { return reale; },
      set(valore) {
        reale = valore;
        valore.calcola = () => {
          chiamate += 1;
          const copia = JSON.parse(JSON.stringify(Object.assign({ cambi: 0, camminoIniziale: 0, camminoFinale: 0, attesaIniziale: 0 }, base)));
          if (chiamate > 1 && !o.stesseLinee) {
            copia.tappe.forEach((t) => { t.linea = '9' + chiamate; });
            copia.arrivo += 600 * chiamate;
          }
          return copia;
        };
        valore.alternative = () => [];
        valore.graduatoria = (pool) => pool;
        valore.punteggio = () => null;
        valore.disponibile = () => true;
        valore.carica = () => Promise.resolve();
        valore.fermateDisponibili = () => [];
        valore.impostaCammini = () => {};
        valore.formaCorsa = () => null;
        valore.tratta = () => null;
        valore.caricaTracciati = () => Promise.resolve();
      }
    });
  }, { tappe, o });
}

const DATI_BASE = [
  { id: '10002', nome: 'San Lazzaro di Savena - Idice', livello: 'non-accessibile' },
  { id: '1', nome: 'Bologna - Stazione Centrale', livello: 'accessibile' },
  { id: '463', nome: 'Bologna - Mille', livello: 'accessibile' },
  { id: '7', nome: 'Bologna - Stazione Centrale', livello: 'accessibile' }
];

async function preparaContesto(browser, persona) {
  const mobile = persona.mobile !== false;
  const context = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 800 },
    deviceScaleFactor: mobile ? 2.6 : 1,
    hasTouch: mobile,
    isMobile: mobile,
    locale: persona.locale || 'it-IT',
    timezoneId: 'Europe/Rome',
    serviceWorkers: 'block',
    permissions: persona.geo === 'allow' ? ['geolocation'] : [],
    geolocation: persona.geo === 'allow' ? { latitude: 44.4949, longitude: 11.3426, accuracy: 8 } : undefined
  });
  const page = await context.newPage();
  page.setDefaultTimeout(7000);
  const gotoOriginale = page.goto.bind(page);
  page.goto = (url, options) => gotoOriginale(url.startsWith('http') ? url : ORIGINE + url, options);

  const registro = { erroriConsole: [], erroriPagina: [], richiesteFallite: [], valhalla: [] };
  page.on('console', (msg) => {
    if (msg.type() === 'error') registro.erroriConsole.push(msg.text().slice(0, 200));
  });
  page.on('pageerror', (err) => registro.erroriPagina.push(String(err).slice(0, 200)));
  page.on('requestfailed', (req) => {
    if (req.url().startsWith(ORIGINE)) registro.richiesteFallite.push(req.url());
  });

  const worker = {
    affollamento: Array.isArray(persona.workerAffollamento) ? JSON.parse(JSON.stringify(persona.workerAffollamento)) : [],
    ostacoli: Array.isArray(persona.workerOstacoli) ? JSON.parse(JSON.stringify(persona.workerOstacoli)) : [],
    accessibilita: []
  };

  const seed = Object.assign({
    tperzc_lingua_v1: 'it',
    tperzc_avvisi_visivi_v1: '1'
  }, persona.onboarding === false ? {} : { tperzc_onboarding_visto_v1: '1' }, persona.seed || {});

  await page.addInitScript(({ frozen, seed, geo }) => {
    const Originale = Date;
    class Orologio extends Originale {
      constructor(...argomenti) {
        if (argomenti.length) super(...argomenti);
        else super(frozen);
      }
      static now() { return frozen; }
    }
    window.Date = Orologio;
    let tempoFisso = null;
    Object.defineProperty(window, 'Tempo', {
      configurable: true,
      get() { return tempoFisso; },
      set(valore) {
        if (valore && typeof valore === 'object') {
          try { valore.aggiornaDaRisposta = () => null; } catch (e) { /* nulla */ }
        }
        tempoFisso = valore;
      }
    });
    try {
      if (!localStorage.getItem('tperzc_lingua_v1')) localStorage.setItem('tperzc_lingua_v1', seed.tperzc_lingua_v1 || 'it');
      Object.keys(seed).forEach((k) => {
        if (localStorage.getItem(k) == null) {
          const v = seed[k];
          localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
        }
      });
    } catch (e) { /* storage negato */ }

    const punto = { coords: { latitude: 44.4949, longitude: 11.3426, accuracy: 8 }, timestamp: Date.now() };
    if (geo === 'allow') {
      Object.defineProperty(navigator, 'geolocation', {
        configurable: true,
        value: {
          getCurrentPosition: (ok) => setTimeout(() => ok(punto), 30),
          watchPosition: (ok) => { setTimeout(() => ok(punto), 60); return 1; },
          clearWatch: () => {}
        }
      });
    } else if (geo === 'deny') {
      Object.defineProperty(navigator, 'geolocation', {
        configurable: true,
        value: {
          getCurrentPosition: (ok, errore) => setTimeout(() => errore({ code: 1, message: 'Permission denied' }), 20),
          watchPosition: (ok, errore) => { setTimeout(() => errore && errore({ code: 1 }), 20); return 1; },
          clearWatch: () => {}
        }
      });
    }
    window.__voci = [];
    try {
      Object.defineProperty(window, 'speechSynthesis', {
        configurable: true,
        value: {
          speak: (u) => { window.__voci.push(String(u && u.text || '')); },
          cancel: () => {},
          getVoices: () => []
        }
      });
    } catch (e) { /* nulla */ }
    window.__gpsMuovi = function (lat, lon) {
      try { window.dispatchEvent(new CustomEvent('__gps-test', { detail: { lat, lon } })); } catch (e) { /* nulla */ }
    };
  }, { frozen: ISOLA, seed, geo: persona.geo || 'none' });

  await page.route('**/*', async (route) => {
    const req = route.request();
    const url = req.url();
    if (url.startsWith(ORIGINE)) return route.continue();
    if (persona.mocks && await persona.mocks(route, req)) return;
    if (url.includes('valhalla1.openstreetmap.de/route')) {
      let corpo = {};
      try { corpo = req.postDataJSON() || {}; } catch (e) { corpo = {}; }
      registro.valhalla.push(corpo);
      void persona.onValhalla && persona.onValhalla(corpo);
      const bici = corpo.costing === 'bicycle';
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ trip: { summary: { time: bici ? 900 : 600 }, legs: [{
          shape: 'odi{sAwymsTog@nr@_Xg^cb@bqB',
          maneuvers: [
            { type: 1, instruction: bici ? 'Svolta a destra in Via Indipendenza' : 'Svolta a destra in Via Indipendenza', street_names: ['Via Indipendenza'], begin_shape_index: 0, end_shape_index: 1 },
            { type: 2, instruction: 'Svolta a sinistra in Via Rizzoli', street_names: ['Via Rizzoli'], begin_shape_index: 1, end_shape_index: 2 },
            { type: 4, instruction: 'Arrivo', begin_shape_index: 2, end_shape_index: 3 }
          ]
        }] } })
      });
    }
    if (url.includes('hellobus') || (url.includes('tper.it') && !url.includes('trenitalia'))) {
      const risposta = typeof persona.hellobus === 'function' ? persona.hellobus(url) : (persona.hellobus || HELLOBUS);
      if (risposta === null) return route.fulfill({ status: 503, contentType: 'text/plain', body: 'errore' });
      return route.fulfill({ status: 200, contentType: 'text/plain; charset=utf-8', body: risposta });
    }
    if (url.includes('muovi-bologna-push.zeno-astolfi12.workers.dev')) {
      const u = new URL(url);
      let corpo = {};
      try { corpo = req.postDataJSON() || {}; } catch (e) { corpo = {}; }
      const json = (obj, status) => route.fulfill({ status: status || 200, contentType: 'application/json', body: JSON.stringify(obj) });
      if (u.pathname === '/affollamento' && req.method() === 'GET') {
        return json({ segnalazioni: worker.affollamento });
      }
      if (u.pathname === '/affollamento' && req.method() === 'POST') {
        const chiave = String(corpo.fermata) + '|' + String(corpo.linea).toUpperCase();
        const altri = worker.affollamento.filter((v) => v && (String(v.fermata) + '|' + String(v.linea).toUpperCase()) === chiave);
        const dispositivi = new Set(altri.map((v) => v.dispositivo || ('d' + Math.random())));
        if (corpo.dispositivo) dispositivi.add(corpo.dispositivo);
        const conferme = Math.max(1, dispositivi.size);
        const voce = { fermata: corpo.fermata, linea: String(corpo.linea).toUpperCase(), livello: corpo.livello, ts: ISOLA, conferme, dispositivo: corpo.dispositivo || 'locale' };
        worker.affollamento = worker.affollamento.filter((v) => !(v && String(v.fermata) === String(corpo.fermata) && String(v.linea).toUpperCase() === String(corpo.linea).toUpperCase() && (v.dispositivo || '') === (corpo.dispositivo || ''))).concat([voce]);
        return json({ ok: true, segnalazione: voce });
      }
      if (u.pathname === '/ostacoli' && req.method() === 'GET') {
        return json({ ostacoli: worker.ostacoli });
      }
      if (u.pathname === '/ostacoli' && req.method() === 'POST') {
        const voce = {
          id: 'srv-' + (worker.ostacoli.length + 1),
          tipo: corpo.tipo, lat: corpo.lat, lon: corpo.lon,
          fermata: corpo.fermata || '', nota: corpo.nota || '',
          ts: ISOLA, scadenza: ISOLA + (corpo.tipo === 'lavori' ? 72 : 24) * 3600000,
          conferme: 2, dispositivo: corpo.dispositivo || 'locale'
        };
        worker.ostacoli.push(voce);
        return json({ ok: true, ostacolo: voce });
      }
      if (u.pathname === '/accessibilita' && req.method() === 'GET') {
        return json({ stati: worker.accessibilita });
      }
      if (u.pathname === '/accessibilita' && req.method() === 'POST') {
        worker.accessibilita.push(corpo);
        return json({ ok: true });
      }
      if (u.pathname === '/treni-stazione') {
        return json({ ok: true, stazione: 'S05043', treni: [
          { categoria: 'FR', destinazione: 'ROMA TERMINI', orario: Date.now() + 10 * 60000, ritardo: 5, cancellato: false },
          { categoria: 'REG', destinazione: 'MILANO CENTRALE', orario: Date.now() + 20 * 60000, ritardo: 0, cancellato: false }
        ] });
      }
      return json({ ok: true });
    }
    if (url.includes('data/accessibilita.json')) {
      const fermate = (persona.accessibilita || DATI_BASE).map((f) => Object.assign({
        fonte: 'Comune di Bologna', fonteUrl: 'https://example.test', verificato: '2026-11-30',
        caratteristiche: { ascensore: true }
      }, f));
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ schema: 2, aggiornato: '2026-12-01', fermate }) });
    }
    if (url.includes('data/accessibilita-live.json')) {
      const stati = (persona.accessibilitaLive || []).map((s) => Object.assign({ fonte: 'Segnalazione di prova', ts: Date.now() }, s));
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ schema: 1, fonte: 'Test', stati }) });
    }
    return route.abort();
  });

  return { context, page, registro, worker };
}

async function cattura(page) {
  return page.evaluate(() => {
    const vis = (el) => {
      if (!el) return false;
      if (typeof el.checkVisibility === 'function' && !el.checkVisibility()) return false;
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      if (r.width <= 0 || r.height <= 0 || s.visibility === 'hidden' || s.display === 'none') return false;
      if (r.bottom <= 0 || r.top >= window.innerHeight || r.right <= 0 || r.left >= window.innerWidth) return false;
      return true;
    };
    const taglia = (t, n) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, n || 700);
    const selettori = {
      onboarding: '#onboarding', cerca: '#cerca', lista: '#overlay-lista', drawer: '#drawer',
      impostazioni: '#impostazioni', extraImpostazioni: '#extra-impostazioni',
      percorso: '#vista-percorso', riepilogo: '.riepilogo', opzioni: '.opzioni',
      avvisoApp: '.avviso-app-info', orari: '#vista-orari', extraFermata: '#extra-fermata',
      linea: '#vista-linea', quando: '#quando-modale', nav: '#nav', avviso: '#avviso-visivo',
      pannelloAccessibile: '#pannello-accessibile', pannelloOstacolo: '#pannello-ostacolo',
      feedback: '#feedback-viaggio', rigaStato: '#riga-stato', dettaglio: '.dettaglio'
    };
    const testi = {};
    Object.keys(selettori).forEach((k) => {
      const el = document.querySelector(selettori[k]);
      if (el && vis(el)) testi[k] = taglia(el.innerText, 900);
    });
    const clipped = [];
    document.querySelectorAll('body *').forEach((el) => {
      if (el.children.length > 1 || !vis(el)) return;
      const s = getComputedStyle(el);
      if ((s.overflow === 'hidden' || s.textOverflow === 'ellipsis') && el.scrollWidth > el.clientWidth + 2) {
        const t = (el.innerText || el.textContent || '').trim();
        if (t.length > 3 && !/…$/.test(t)) clipped.push(t.slice(0, 50));
      }
    });
    const bottoni = Array.from(document.querySelectorAll('button,a[href],[role=button]')).filter(vis);
    const piccoli = [];
    const senzaNome = [];
    bottoni.forEach((el) => {
      const r = el.getBoundingClientRect();
      const nome = (el.getAttribute('aria-label') || el.innerText || el.getAttribute('title') || '').trim();
      if (!nome && !el.querySelector('svg')) senzaNome.push(el.id || el.className || el.tagName);
      if (nome && (r.height < 23.5 || r.width < 23.5)) piccoli.push({ t: taglia(nome, 35), w: Math.round(r.width), h: Math.round(r.height) });
    });
    const visibili = [];
    Object.keys(selettori).forEach((k) => { if (testi[k]) visibili.push(k); });
    const storage = {};
    ['tperzc_offline_pack_v1', 'tperzc_affollamento_dati_v1', 'tperzc_ostacoli_dati_v1', 'tperzc_step_free_v1',
      'tperzc_bici_pref_v1', 'tperzc_bici_v2', 'tperzc_lingua_v1', 'tperzc_semplice_v1',
      'tperzc_abbonamento_v1', 'tperzc_font_leggibile_v1', 'tperzc_voce_navigazione_v1',
      'tperzc_viaggi_v1', 'tperzc_feriale_v1', 'tperzc_recenti_v2', 'tperzc_accessibilita_live_v1'
    ].forEach((k) => {
      const v = localStorage.getItem(k);
      if (v != null) storage[k] = v.length > 200 ? v.slice(0, 200) + '…' : v;
    });
    return {
      url: location.href,
      titolo: document.title,
      lang: document.documentElement.lang,
      dir: document.documentElement.dir || '',
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      clipped: clipped.slice(0, 8),
      piccoli: piccoli.slice(0, 8),
      senzaNome: senzaNome.slice(0, 8),
      visibili,
      testi,
      testo: taglia(document.body.innerText, 1400),
      focus: (document.activeElement && (document.activeElement.id || document.activeElement.tagName)) || '',
      rigaStato: taglia(document.getElementById('riga-stato') && document.getElementById('riga-stato').innerText, 200),
      storage,
      voci: Array.isArray(window.__voci) ? window.__voci.slice(-3) : []
    };
  });
}

function creaRunner(page, registro, persona) {
  const passi = [];
  async function passo(nome, fn) {
    let errore = null;
    const primaErrori = registro.erroriConsole.length + registro.erroriPagina.length;
    try {
      await fn();
    } catch (e) {
      errore = String(e && e.message ? e.message : e).split('\n')[0].slice(0, 220);
    }
    await page.waitForTimeout(500);
    let stato = {};
    try { stato = await cattura(page); } catch (e) { stato = { erroreCattura: String(e).slice(0, 120) }; }
    stato.nuoviErrori = registro.erroriConsole.slice(Math.max(0, primaErrori)).concat(registro.erroriPagina).slice(-3);
    passi.push({ nome, errore, stato });
    const segni = [];
    if (errore) segni.push('ERRORE ' + errore);
    if (stato.overflow > 0) segni.push('overflow+' + stato.overflow);
    if (stato.clipped && stato.clipped.length) segni.push('clipped:' + stato.clipped.length);
    if (stato.senzaNome && stato.senzaNome.length) segni.push('senzaNome:' + stato.senzaNome.length);
    if (stato.nuoviErrori && stato.nuoviErrori.length) segni.push('consoleErr:' + stato.nuoviErrori.length);
    console.log('  [' + persona.id + '] ' + nome + ' -> ' + (stato.url || '').replace(ORIGINE, '') + (segni.length ? ' | ' + segni.join(' ') : ''));
  }
  return { passi, passo };
}

async function clickSe(page, selettore) {
  const l = page.locator(selettore).first();
  await l.waitFor({ state: 'visible', timeout: 6000 });
  await l.click();
}

async function apriImpostazioni(page) {
  await clickSe(page, '#btn-menu');
  await clickSe(page, '#menu-impostazioni');
  await attendi(page, '#impostazioni');
}

async function chiudiImpostazioni(page) {
  const b = page.locator('#impostazioni-chiudi');
  if (await b.isVisible().catch(() => false)) await b.click();
  else {
    const ind = page.locator('#impostazioni-indietro');
    if (await ind.isVisible().catch(() => false)) await ind.click();
  }
}

async function scegliLingua(page, codice) {
  await apriImpostazioni(page);
  const sel = page.locator('#menu-lingua-scelta');
  await sel.waitFor({ state: 'visible', timeout: 6000 });
  await Promise.all([page.waitForLoadState('domcontentloaded').catch(() => {}), sel.selectOption(codice)]);
  await page.waitForTimeout(900);
}

async function apriPrimoRisultato(page, testo) {
  await attendi(page, '#overlay-lista .voce', 8000);
  const voci = page.locator('#overlay-lista .voce');
  const n = await voci.count();
  let scelta = voci.first();
  if (testo) {
    for (let i = 0; i < n; i += 1) {
      const t = (await voci.nth(i).innerText()).toLowerCase();
      if (t.includes(testo.toLowerCase())) { scelta = voci.nth(i); break; }
    }
  }
  await scelta.click();
}

function pescaTesto(stato, chiave) {
  return stato && stato.testi && stato.testi[chiave] ? stato.testi[chiave] : '';
}

const PERSONAS = [
  {
    id: 'P01-Giulia', nome: 'Giulia, 20 anni, studentessa fuori sede', mobile: true, geo: 'none', onboarding: false,
    nota: 'Primo avvio, personalizza il testo, cerca la stazione con un errore di battitura e pianifica.',
    async run(page, r) {
      await r.passo('Primo avvio: si apre l\'onboarding', async () => {
        await page.goto('/');
        await attendi(page, '#onboarding', 15000);
      });
      await r.passo('Sceglie «Personalizza» e prova ad andare avanti senza spuntare nulla', async () => {
        await page.getByRole('button', { name: 'Personalizza' }).click();
        await page.getByRole('button', { name: 'Avanti' }).click();
        await page.waitForTimeout(300);
      });
      await r.passo('Torna indietro, spunta Vista, imposta testo grande e finisce', async () => {
        const indietro = page.locator('#ob-indietro');
        if (await indietro.isVisible().catch(() => false)) await indietro.click();
        await page.waitForTimeout(300);
        const vista = page.getByRole('checkbox', { name: /^Vista/ });
        if (await vista.isVisible().catch(() => false)) await vista.check();
        await page.locator('#ob-avanti').click();
        await page.waitForTimeout(300);
        const sel = page.locator('[data-ob-campo="testo"]');
        if (await sel.isVisible().catch(() => false)) await sel.selectOption('grande');
        await page.locator('#ob-avanti').click();
        await page.waitForTimeout(300);
        await page.locator('#ob-avanti').click();
        await page.waitForTimeout(500);
      });
      await r.passo('Apre la ricerca e scrive «stazione centale» (typo)', async () => {
        await clickSe(page, '#barra-percorso');
        await attendi(page, '#cerca');
        await page.locator('#cerca-input').fill('stazione centale');
        await page.waitForTimeout(900);
      });
      await r.passo('Corregge il typo in «stazione centrale» e sceglie il risultato', async () => {
        await page.locator('#cerca-input').fill('stazione centrale');
        await page.waitForTimeout(800);
        await apriPrimoRisultato(page, 'Stazione Centrale');
        await page.waitForTimeout(600);
      });
      await r.passo('Imposta partenza Piazza Maggiore e guarda il percorso', async () => {
        if (await page.locator('#cerca').isVisible().catch(() => false)) {
          const part = page.locator('#cerca-partenza');
          if (await part.isVisible().catch(() => false)) {
            await part.fill('piazza maggiore');
            await page.waitForTimeout(700);
            await apriPrimoRisultato(page, 'Piazza Maggiore');
          } else {
            await page.locator('#cerca-input').fill('piazza maggiore');
            await page.waitForTimeout(700);
            await apriPrimoRisultato(page, 'Piazza Maggiore');
          }
        }
        await page.waitForTimeout(1500);
      });
      await r.passo('Guarda il risultato: prova ad aprire un\'opzione e poi chiude la ricerca per errore', async () => {
        if (await page.locator('#cerca').isVisible().catch(() => false)) {
          await page.locator('#cerca-indietro').click();
        }
        const opt = page.locator('.opzione-riga').first();
        if (await opt.isVisible().catch(() => false)) await opt.click();
        await page.waitForTimeout(700);
      });
    }
  },
  {
    id: 'P02-Marco', nome: 'Marco, 38 anni, pendolare', mobile: true, geo: 'none',
    seed: {
      tperzc_preferiti_v1: {
        casa: { id: '100', nome: 'Piazza Maggiore', indirizzo: 'Piazza Re Enzo', lat: 44.494, lon: 11.343, zona: '500', tipo: 'bus', genere: 'fermata', categoria: '' },
        lavoro: { id: '2', nome: 'Stazione Centrale', indirizzo: 'Viale Pietramellara 51', lat: 44.505, lon: 11.342, zona: '500', tipo: 'bus', genere: 'fermata', categoria: '' },
        _meta: { nomi: {}, ordine: ['casa', 'lavoro'], extra: [] }
      },
      tperzc_recenti_v2: ['2']
    },
    nota: 'Apre la fermata recente, filtra una linea, poi salva il viaggio feriale e il promemoria.',
    async run(page, r) {
      await r.passo('Home: apre la fermata recente Stazione Centrale', async () => {
        await page.goto('/');
        await attendi(page, '#home-pannello', 10000);
        const rec = page.locator('#home-pannello [data-azione="home-fermata"]').first();
        await rec.click();
        await attendi(page, '#vista-orari', 12000);
      });
      await r.passo('Tocca per errore una linea e poi torna alle corse', async () => {
        const chip = page.locator('.chips-linea .chip-filtro[data-linea]:not([data-linea=""])').first();
        if (await chip.isVisible().catch(() => false)) await chip.click();
        await page.waitForTimeout(500);
      });
      await r.passo('Apre gli orari completi della linea filtrata', async () => {
        const scorciatoia = page.locator('[data-azione="orari-linea"]');
        if (await scorciatoia.isVisible().catch(() => false)) await scorciatoia.click();
        await page.waitForTimeout(700);
      });
      await r.passo('Apre Casa→Lavoro e tocca «Salva» invece di «Salva come viaggio feriale»', async () => {
        await page.goto(routeUrl('100', '2'));
        await attendi(page, '.riepilogo', 15000);
        const salva = page.locator('[data-azione="salva-viaggio"]');
        if (await salva.isVisible().catch(() => false)) await salva.click();
        await page.waitForTimeout(500);
      });
      await r.passo('Tocca «Salva come viaggio feriale»', async () => {
        const feriale = page.locator('[data-azione="salva-pendolarismo"]');
        if (await feriale.isVisible().catch(() => false)) await feriale.click();
        await page.waitForTimeout(600);
      });
      await r.passo('Apre il menu per controllare il viaggio salvato e poi le impostazioni', async () => {
        await clickSe(page, '#btn-menu');
        await page.waitForTimeout(400);
        await clickSe(page, '#menu-impostazioni');
        await attendi(page, '#impostazioni');
        const fer = page.locator('#menu-feriale');
        if (await fer.isVisible().catch(() => false)) await page.waitForTimeout(300);
      });
      await r.passo('Imposta il promemoria alle 07:40 per Lavoro', async () => {
        const ora = page.locator('#menu-feriale-ora');
        if (await ora.isVisible().catch(() => false)) {
          await ora.fill('07:40');
          await ora.dispatchEvent('change');
        }
        const luogo = page.locator('#menu-feriale-luogo');
        if (await luogo.isVisible().catch(() => false)) await luogo.selectOption('lavoro').catch(() => {});
      });
    }
  },
  {
    id: 'P03-Elena', nome: 'Elena, 62 anni, ipovedente', mobile: true, geo: 'none',
    seed: { tperzc_testo_v1: 'molto-grande', tperzc_alto_contrasto_v1: 'alto' },
    nota: 'Testo molto grande e alto contrasto: fermata, filtri e dettaglio percorso.',
    async run(page, r) {
      await r.passo('Apre la fermata Stazione Centrale con testo molto grande', async () => {
        await page.goto('/?fermata=2');
        await attendi(page, '#vista-orari', 15000);
      });
      await r.passo('Tocca il filtro «Solo con pedana»', async () => {
        const f = page.locator('[data-azione="filtra-pedana"]');
        if (await f.isVisible().catch(() => false)) await f.click();
        await page.waitForTimeout(500);
      });
      await r.passo('Pianifica Idice → Casaralta e apre i dettagli', async () => {
        await page.goto(routeUrl('10002', '4305'));
        await attendi(page, '.riepilogo', 15000);
        await clickSe(page, '[data-azione="dettagli"]');
        await page.waitForTimeout(700);
      });
    }
  },
  {
    id: 'P04-Youssef', nome: 'Youssef, 29 anni, arabofono', mobile: true, geo: 'none',
    nota: 'Cambia lingua in arabo, controlla RTL, fermata, percorso e prova a cercare in arabo.',
    async run(page, r) {
      await r.passo('Apre le impostazioni e sceglie arabo', async () => {
        await page.goto('/');
        await attendi(page, '#btn-menu', 10000);
        await scegliLingua(page, 'ar');
      });
      await r.passo('Controlla la home in arabo', async () => {
        await attendi(page, '#btn-menu', 10000);
      });
      await r.passo('Apre la fermata Stazione Centrale in arabo', async () => {
        await page.goto('/?fermata=2');
        await attendi(page, '#vista-orari', 15000);
      });
      await r.passo('Apre un percorso in arabo', async () => {
        await page.goto(routeUrl('100', '2'));
        await attendi(page, '.riepilogo', 15000);
      });
      await r.passo('Prova a cercare «محطة» in arabo (errore: dati italiani)', async () => {
        await clickSe(page, '#barra-percorso');
        await attendi(page, '#cerca');
        await page.locator('#cerca-input').fill('محطة');
        await page.waitForTimeout(900);
      });
    }
  },
  {
    id: 'P05-Anna', nome: 'Anna, 74 anni, poco pratica', mobile: true, geo: 'deny',
    nota: 'Attiva modalità semplice, nega il GPS, cerca una tabaccheria e poi un percorso.',
    async run(page, r) {
      await r.passo('Apre le impostazioni e cerca il pulsante «Compra biglietto»', async () => {
        await page.goto('/');
        await attendi(page, '#btn-menu', 10000);
        await apriImpostazioni(page);
        await page.waitForTimeout(700);
        const extra = page.locator('#extra-impostazioni');
        if (await extra.count()) await extra.scrollIntoViewIfNeeded();
        await page.waitForTimeout(300);
      });
      await r.passo('Attiva la modalità semplice dalle impostazioni', async () => {
        await page.locator('label[for="menu-semplice"]').click();
        await page.waitForTimeout(600);
      });
      await r.passo('Torna alla home e apre la linguetta Vicine', async () => {
        await chiudiImpostazioni(page);
        const vicine = page.getByRole('tab', { name: /Vicine/ });
        if (await vicine.isVisible().catch(() => false)) await vicine.click();
        await page.waitForTimeout(500);
      });
      await r.passo('Tocca «Attiva il GPS» e nega il permesso', async () => {
        const btn = page.getByRole('button', { name: /Attiva il GPS/ });
        if (await btn.isVisible().catch(() => false)) await btn.click();
        await page.waitForTimeout(800);
      });
      await r.passo('Apre la prima fermata vicina', async () => {
        const f = page.locator('#home-pannello [data-azione="home-fermata"]').first();
        if (await f.isVisible().catch(() => false)) {
          await f.click();
          await attendi(page, '#vista-orari', 12000);
        }
      });
      await r.passo('Cerca «tabaccheria» per comprare il biglietto', async () => {
        const indietro = page.locator('#btn-menu-destra');
        if (await indietro.isVisible().catch(() => false)) await indietro.click();
        await page.waitForTimeout(400);
        await clickSe(page, '#barra-percorso');
        await attendi(page, '#cerca');
        await page.locator('#cerca-input').fill('tabaccheria');
        await page.waitForTimeout(900);
      });
      await r.passo('Chiude la ricerca e apre Piazza Maggiore → Stazione Centrale', async () => {
        const chiudi = page.locator('#cerca-indietro');
        if (await chiudi.isVisible().catch(() => false)) await chiudi.click();
        await page.goto(routeUrl('100', '2'));
        await attendi(page, '.riepilogo', 15000);
      });
    }
  },
  {
    id: 'P06-Luca', nome: 'Luca, 35 anni, ciclista', mobile: true, geo: 'allow',
    nota: 'Imposta le preferenze bici, sbaglia a premere Avvia, poi sceglie la bici e naviga.',
    async run(page, r) {
      await r.passo('Apre le impostazioni e attiva tutte le preferenze bici', async () => {
        await page.goto('/');
        await attendi(page, '#btn-menu', 10000);
        await apriImpostazioni(page);
        for (const id of ['bici-evita-scalini', 'bici-evita-sanpietrini', 'bici-evita-strade']) {
          const el = page.locator('label[for="' + id + '"]');
          if (await el.isVisible().catch(() => false)) await el.click();
        }
        await page.waitForTimeout(400);
      });
      await r.passo('Chiude le impostazioni e apre Piazza Maggiore → Stazione Centrale', async () => {
        await chiudiImpostazioni(page);
        await page.goto(routeUrl('100', '2'));
        await attendi(page, '.riepilogo', 15000);
      });
      await r.passo('Errore: tocca «Avvia» del primo bus invece della bici', async () => {
        const avvia = page.locator('[data-azione="avvia-navigazione"]').first();
        if (await avvia.isVisible().catch(() => false)) await avvia.click();
        await page.waitForTimeout(800);
        const chiudi = page.locator('#nav-chiudi');
        if (await chiudi.isVisible().catch(() => false)) await chiudi.click();
        await page.waitForTimeout(500);
      });
      await r.passo('Sceglie l\'opzione In bici', async () => {
        const bici = page.locator('[data-opzione="bici"]');
        await bici.waitFor({ state: 'visible', timeout: 8000 });
        await bici.click();
        await page.waitForTimeout(1400);
      });
      await r.passo('Avvia la navigazione in bici e controlla le manovre', async () => {
        const avvia = page.locator('[data-azione="avvia-navigazione"]').first();
        if (await avvia.isVisible().catch(() => false)) await avvia.click();
        await page.waitForTimeout(1200);
      });
    }
  },
  {
    id: 'P07-Sara', nome: 'Sara, 41 anni, sedia a rotelle', mobile: true, geo: 'allow',
    seed: { tperzc_accessibilita_v1: '1', tperzc_avvisi_visivi_v1: '1' },
    accessibilita: [
      { id: '10002', nome: 'San Lazzaro di Savena - Idice', livello: 'non-accessibile' },
      { id: '1', nome: 'Bologna - Stazione Centrale', livello: 'accessibile' },
      { id: '463', nome: 'Bologna - Mille', livello: 'accessibile' },
      { id: '7', nome: 'Bologna - Stazione Centrale', livello: 'accessibile' }
    ],
    accessibilitaLive: [
      { id: '10002', ascensore: 'guasto', accesso: 'ok' },
      { id: '1', ascensore: 'guasto', accesso: 'ok' }
    ],
    nota: 'Percorso step-free, segnala ascensore guasto e affollamento, prova alternativa accessibile.',
    async setup(page) {
      await stubPercorso(page, [
        { tipo: 3, linea: '25', da: '10002', a: '1', partenza: 32700, arrivo: 33020, fermate: 3, attesa: 0, camminoPrima: null, forma: 0, capolineaId: '1' }
      ]);
    },
    async run(page, r) {
      await r.passo('Apre Idice → Stazione Centrale con dati accessibilità e controllo step-free', async () => {
        await page.goto(routeUrl('10002', '1'));
        await attendi(page, '.riepilogo', 12000);
      });
      await r.passo('Tocca l\'opzione step-free e poi i dettagli', async () => {
        const sf = page.locator('#check-step-free');
        if (await sf.isVisible().catch(() => false)) await sf.click();
        await page.waitForTimeout(700);
        const det = page.locator('[data-azione="dettagli"]');
        if (await det.isVisible().catch(() => false)) await det.click();
        await page.waitForTimeout(500);
      });
      await r.passo('Apre la fermata Idice, controlla extra e segnala un ascensore guasto', async () => {
        await page.goto('/?fermata=10002');
        await attendi(page, '#vista-orari', 15000);
        await page.waitForTimeout(800);
        const segnala = page.locator('#ostacolo-segnala');
        if (await segnala.isVisible().catch(() => false)) await segnala.click();
        await page.waitForTimeout(300);
        const tipo = page.locator('[data-ostacolo-tipo="ascensore"]');
        if (await tipo.isVisible().catch(() => false)) await tipo.click();
        await page.waitForTimeout(900);
      });
      await r.passo('Segnala l\'affollamento del bus come «In piedi»', async () => {
        const b = page.locator('[data-affollamento="in-piedi"]').first();
        if (await b.isVisible().catch(() => false)) await b.click();
        await page.waitForTimeout(900);
      });
      await r.passo('Riapre il percorso, avvia la navigazione e compare l\'avviso accessibilità', async () => {
        await page.goto(routeUrl('10002', '1'));
        await attendi(page, '.riepilogo', 12000);
        const avvia = page.locator('.riep-azioni [data-azione="avvia-navigazione"]');
        if (await avvia.isVisible().catch(() => false)) await avvia.click();
        await page.waitForTimeout(1200);
      });
      await r.passo('Tocca «Cerca alternativa accessibile» e usa la proposta', async () => {
        const azione = page.locator('#avviso-accessibile, #azione-alternativa-accessibile').first();
        if (await azione.isVisible().catch(() => false)) await azione.click();
        await page.waitForTimeout(600);
        const usa = page.locator('#accessibile-usa');
        if (await usa.isVisible().catch(() => false)) await usa.click();
        await page.waitForTimeout(1000);
      });
    }
  },
  {
    id: 'P08-Davide', nome: 'Davide, 27 anni, turista inglese', mobile: true, geo: 'allow',
    seed: { tperzc_lingua_v1: 'en' },
    nota: 'Usa l\'inglese: percorso, biglietto, dettagli, fermata e un cambio di destinazione.',
    async run(page, r) {
      await r.passo('Apre Piazza Maggiore → Ospedale Sant\'Orsola in inglese', async () => {
        await page.goto(routeUrl('100', '2002'));
        await attendi(page, '.riepilogo', 15000);
      });
      await r.passo('Legge il link «Compra biglietto» e apre i dettagli', async () => {
        await clickSe(page, '[data-azione="dettagli"]');
        await page.waitForTimeout(700);
      });
      await r.passo('Torna alla fermata Stazione Centrale in inglese', async () => {
        await page.goto('/?fermata=2');
        await attendi(page, '#vista-orari', 12000);
      });
      await r.passo('Tocca la barra e prova a cambiare destinazione con «stazione centrale»', async () => {
        await clickSe(page, '#barra-percorso');
        await attendi(page, '#cerca');
        await page.locator('#cerca-input').fill('stazione centrale');
        await page.waitForTimeout(700);
        await apriPrimoRisultato(page, 'Stazione Centrale');
        await page.waitForTimeout(1000);
      });
    }
  },
  {
    id: 'P09-Chiara', nome: 'Chiara, 33 anni, mamma con passeggino', mobile: true, geo: 'allow',
    nota: 'Apre le opzioni di viaggio, esagera con i filtri e sceglie meno cammino e nessun cambio.',
    async run(page, r) {
      await r.passo('Apre Idice → Casaralta e le Opzioni di viaggio', async () => {
        await page.goto(routeUrl('10002', '4305'));
        await attendi(page, '.riepilogo', 15000);
        const opz = page.getByRole('button', { name: /Opzioni di viaggio/ }).first();
        if (await opz.isVisible().catch(() => false)) await opz.click();
        await page.waitForTimeout(600);
      });
      await r.passo('Sposta la camminata al minimo e sceglie «Nessuno» come cambi (errore)', async () => {
        const range = page.locator('#input-camminata');
        if (await range.isVisible().catch(() => false)) {
          await range.fill('3');
          await range.dispatchEvent('input');
        }
        const sel = page.locator('#input-max-cambi');
        if (await sel.isVisible().catch(() => false)) await sel.selectOption('0');
        await page.waitForTimeout(900);
      });
      await r.passo('Attiva «Preferisci meno cammino» e riprova con 1 cambio', async () => {
        const meno = page.locator('#check-meno-cammino');
        if (await meno.isVisible().catch(() => false)) await meno.click();
        const sel = page.locator('#input-max-cambi');
        if (await sel.isVisible().catch(() => false)) await sel.selectOption('1');
        await page.waitForTimeout(1100);
      });
    }
  },
  {
    id: 'P10-Paolo', nome: 'Paolo, 45 anni, turnista di notte', mobile: true, geo: 'none',
    nota: 'Usa la finestra data e ora: sbaglia modalità, prova un viaggio notturno e svuota la data.',
    async run(page, r) {
      await r.passo('Apre Piazza Maggiore → Stazione Centrale e la finestra Data e ora', async () => {
        await page.goto(routeUrl('100', '2'));
        await attendi(page, '.riepilogo', 15000);
        await clickSe(page, '#btn-quando');
        await attendi(page, '#quando-modale');
      });
      await r.passo('Errore: sceglie «Arrivo entro» e imposta le 07:00', async () => {
        const arr = page.locator('[data-qm-modo="arrivo"]');
        if (await arr.isVisible().catch(() => false)) await arr.click();
        const ora = page.locator('#qm-ora');
        if (await ora.isVisible().catch(() => false)) await ora.fill('07:00');
        await clickSe(page, '#qm-imposta');
        await page.waitForTimeout(900);
      });
      await r.passo('Riapre, sceglie partenza domani alle 23:40', async () => {
        await clickSe(page, '#btn-quando');
        const part = page.locator('[data-qm-modo="partenza"]');
        if (await part.isVisible().catch(() => false)) await part.click();
        const data = page.locator('#qm-data');
        if (await data.isVisible().catch(() => false)) await data.fill('2026-12-23');
        const ora = page.locator('#qm-ora');
        if (await ora.isVisible().catch(() => false)) await ora.fill('23:40');
        await clickSe(page, '#qm-imposta');
        await page.waitForTimeout(1200);
      });
      await r.passo('Riapre e svuota la data (errore)', async () => {
        await clickSe(page, '#btn-quando');
        const data = page.locator('#qm-data');
        if (await data.isVisible().catch(() => false)) await data.fill('');
        const imposta = page.locator('#qm-imposta');
        if (await imposta.isVisible().catch(() => false)) await imposta.click();
        await page.waitForTimeout(500);
      });
      await r.passo('Annulla e chiude la finestra', async () => {
        const annulla = page.locator('#qm-annulla');
        if (await annulla.isVisible().catch(() => false)) await annulla.click();
        await page.waitForTimeout(400);
      });
    }
  },
  {
    id: 'P11-Fatima', nome: 'Fatima, 31 anni, urdu', mobile: true, geo: 'none',
    nota: 'Sceglie urdu, ma tocca per errore l\'interruttore English; poi fermata e percorso in urdu.',
    async run(page, r) {
      await r.passo('Apre le impostazioni e sceglie urdu', async () => {
        await page.goto('/');
        await attendi(page, '#btn-menu', 10000);
        await scegliLingua(page, 'ur');
      });
      await r.passo('Errore: cerca il vecchio interruttore English, ora non c\'è più', async () => {
        await apriImpostazioni(page);
        await page.waitForTimeout(600);
        const row = page.locator('label[for="menu-lingua"]');
        if (await row.isVisible().catch(() => false)) {
          await row.click();
          await page.waitForTimeout(900);
        } else {
          const sel = page.locator('#menu-lingua-scelta');
          if (await sel.isVisible().catch(() => false)) await sel.focus();
        }
        await page.waitForTimeout(300);
      });
      await r.passo('Riapre le impostazioni e rimette urdu', async () => {
        if (await page.locator('#impostazioni').isVisible().catch(() => false)) await chiudiImpostazioni(page);
        await scegliLingua(page, 'ur');
      });
      await r.passo('Apre la fermata Stazione Centrale in urdu', async () => {
        await page.goto('/?fermata=2');
        await attendi(page, '#vista-orari', 15000);
      });
      await r.passo('Apre il percorso in urdu', async () => {
        await page.goto(routeUrl('100', '2'));
        await attendi(page, '.riepilogo', 15000);
      });
    }
  },
  {
    id: 'P12-Chen', nome: 'Chen, 24 anni, turista cinese', mobile: true, geo: 'allow',
    seed: {},
    nota: 'Sceglie cinese, pianifica e cerca il biglietto; controlla se i testi restano misti.',
    async run(page, r) {
      await r.passo('Sceglie cinese dalle impostazioni', async () => {
        await page.goto('/');
        await attendi(page, '#btn-menu', 10000);
        await scegliLingua(page, 'zh');
      });
      await r.passo('Apre Piazza Maggiore → Stazione Centrale in cinese', async () => {
        await page.goto(routeUrl('100', '2'));
        await attendi(page, '.riepilogo', 15000);
      });
      await r.passo('Apre i dettagli e cerca il biglietto', async () => {
        const det = page.locator('[data-azione="dettagli"]');
        if (await det.isVisible().catch(() => false)) await det.click();
        await page.waitForTimeout(700);
      });
      await r.passo('Apre la fermata Stazione Centrale in cinese', async () => {
        await page.goto('/?fermata=2');
        await attendi(page, '#vista-orari', 15000);
      });
    }
  },
  {
    id: 'P13-Ioana', nome: 'Ioana, 46 anni, badante romena', mobile: true, geo: 'allow',
    nota: 'Usa il romeno alla fermata, segnala affollamento e un ostacolo.',
    async run(page, r) {
      await r.passo('Sceglie romeno dalle impostazioni', async () => {
        await page.goto('/');
        await attendi(page, '#btn-menu', 10000);
        await scegliLingua(page, 'ro');
      });
      await r.passo('Apre la fermata Stazione Centrale e guarda il riquadro segnalazioni', async () => {
        await page.goto('/?fermata=2');
        await attendi(page, '#vista-orari', 15000);
        await page.waitForTimeout(800);
      });
      await r.passo('Segnala il bus «In piedi»', async () => {
        const b = page.locator('[data-affollamento="in-piedi"]').first();
        if (await b.isVisible().catch(() => false)) await b.click();
        await page.waitForTimeout(900);
      });
      await r.passo('Apre «Segnala ostacolo» e sceglie marciapiede', async () => {
        const s = page.locator('#ostacolo-segnala');
        if (await s.isVisible().catch(() => false)) await s.click();
        await page.waitForTimeout(300);
        const t = page.locator('[data-ostacolo-tipo="marciapiede"]');
        if (await t.isVisible().catch(() => false)) await t.click();
        await page.waitForTimeout(900);
      });
    }
  },
  {
    id: 'P14-Giorgio', nome: 'Giorgio, 54 anni, non vedente', mobile: true, geo: 'allow',
    seed: { tperzc_voce_navigazione_v1: '1', tperzc_voce_v1: '1' },
    nota: 'Naviga da tastiera, ascolta la voce, controlla nomi accessibili e ordine del focus.',
    async run(page, r) {
      await r.passo('Apre la home e percorre i primi 12 stop con Tab', async () => {
        await page.goto('/');
        await attendi(page, '#btn-menu', 10000);
        for (let i = 0; i < 12; i += 1) await page.keyboard.press('Tab');
      });
      await r.passo('Apre la ricerca con la tastiera e digita «stazione centrale»', async () => {
        const barra = page.locator('#barra-percorso');
        await barra.focus();
        await page.keyboard.press('Enter');
        await attendi(page, '#cerca');
        await page.locator('#cerca-input').fill('stazione centrale');
        await page.waitForTimeout(800);
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');
        await page.waitForTimeout(900);
      });
      await r.passo('Se la ricerca è ancora aperta, sceglie col tocco il risultato', async () => {
        if (await page.locator('#cerca').isVisible().catch(() => false)) {
          await apriPrimoRisultato(page, 'Stazione Centrale');
          await page.waitForTimeout(700);
        }
      });
      await r.passo('Apre il percorso e avvia la navigazione con la voce', async () => {
        await page.goto(routeUrl('411', '1'));
        await attendi(page, '.riepilogo, .avviso-app-info', 15000);
        const avvia = page.locator('[data-azione="avvia-navigazione"]').first();
        if (await avvia.isVisible().catch(() => false)) await avvia.click();
        await page.waitForTimeout(1200);
        const voce = page.locator('#nav-voce');
        if (await voce.isVisible().catch(() => false)) await voce.click();
        await page.waitForTimeout(500);
      });
    }
  },
  {
    id: 'P15-Marta', nome: 'Marta, 36 anni, sorda', mobile: true, geo: 'allow',
    seed: { tperzc_avvisi_visivi_v1: '1', tperzc_voce_navigazione_v1: '0' },
    nota: 'Prova l\'avviso visivo, naviga senza voce e controlla che gli avvisi siano leggibili.',
    async run(page, r) {
      await r.passo('Dalle impostazioni prova un avviso visivo', async () => {
        await page.goto('/');
        await attendi(page, '#btn-menu', 10000);
        await apriImpostazioni(page);
        const prova = page.locator('#menu-avvisi-prova');
        if (await prova.isVisible().catch(() => false)) await prova.click();
        await page.waitForTimeout(500);
      });
      await r.passo('Chiude l\'avviso con «Ho capito»', async () => {
        const ok = page.locator('#avviso-visivo-ok');
        if (await ok.isVisible().catch(() => false)) await ok.click();
        await page.waitForTimeout(300);
      });
      await r.passo('Chiude le impostazioni, apre un percorso e avvia la navigazione', async () => {
        await chiudiImpostazioni(page);
        await page.goto(routeUrl('10002', '4305'));
        await attendi(page, '.riepilogo', 15000);
        const avvia = page.locator('.riep-azioni [data-azione="avvia-navigazione"]');
        if (await avvia.isVisible().catch(() => false)) await avvia.click();
        await page.waitForTimeout(1200);
      });
    }
  },
  {
    id: 'P16-Enrico', nome: 'Enrico, 22 anni, dislessia', mobile: true, geo: 'none',
    seed: {},
    nota: 'Attiva il carattere leggibile, cerca con parole corte e con un errore, legge il biglietto.',
    async run(page, r) {
      await r.passo('Attiva il carattere leggibile dalle impostazioni', async () => {
        await page.goto('/');
        await attendi(page, '#btn-menu', 10000);
        await apriImpostazioni(page);
        const l = page.locator('label[for="menu-dislessia"]');
        if (await l.isVisible().catch(() => false)) await l.click();
        await page.waitForTimeout(400);
      });
      await r.passo('Chiude e cerca prima «pz» (troppo corto)', async () => {
        await chiudiImpostazioni(page);
        await clickSe(page, '#barra-percorso');
        await attendi(page, '#cerca');
        await page.locator('#cerca-input').fill('pz');
        await page.waitForTimeout(800);
      });
      await r.passo('Scrive «piazza magiore» (una l in meno) e sceglie il risultato', async () => {
        await page.locator('#cerca-input').fill('piazza magiore');
        await page.waitForTimeout(800);
        await apriPrimoRisultato(page, 'Piazza Maggiore');
        await page.waitForTimeout(800);
      });
      await r.passo('Apre il percorso risultante', async () => {
        if (await page.locator('#cerca').isVisible().catch(() => false)) {
          const p = page.locator('#cerca-partenza');
          if (await p.isVisible().catch(() => false)) {
            await p.fill('stazione centrale');
            await page.waitForTimeout(600);
            await apriPrimoRisultato(page, 'Stazione Centrale');
          }
        }
        await page.waitForTimeout(1200);
      });
    }
  },
  {
    id: 'P17-Silvia', nome: 'Silvia, 29 anni, abbonata', mobile: true, geo: 'none',
    seed: { tperzc_abbonamento_v1: '1' },
    nota: 'Ha l\'abbonamento attivo: controlla prezzo, biglietto e cosa succede se lo toglie.',
    async run(page, r) {
      await r.passo('Apre Piazza Maggiore → Stazione Centrale con abbonamento attivo', async () => {
        await page.goto(routeUrl('100', '2'));
        await attendi(page, '.riepilogo', 15000);
      });
      await r.passo('Apre i dettagli per capire perché non c\'è «Compra biglietto»', async () => {
        const det = page.locator('[data-azione="dettagli"]');
        if (await det.isVisible().catch(() => false)) await det.click();
        await page.waitForTimeout(600);
      });
      await r.passo('Torna indietro e apre le Opzioni di viaggio per togliere l\'abbonamento', async () => {
        const torna = page.locator('[data-azione="tutte-soluzioni"]');
        if (await torna.isVisible().catch(() => false)) await torna.click();
        await page.waitForTimeout(500);
        const opz = page.getByRole('button', { name: /Opzioni di viaggio/ }).first();
        if (await opz.isVisible().catch(() => false)) await opz.click();
        await page.waitForTimeout(500);
        const abb = page.locator('#check-abbonamento');
        if (await abb.isVisible().catch(() => false)) await abb.click();
        await page.waitForTimeout(1000);
      });
    }
  },
  {
    id: 'P18-Ahmed', nome: 'Ahmed, 26 anni, rider', mobile: true, geo: 'allow',
    workerAffollamento: [
      { fermata: '2', linea: '25', livello: 'pieno', ts: ISOLA, dispositivo: 'altro-1', conferme: 1 },
      { fermata: '2', linea: '25', livello: 'pieno', ts: ISOLA, dispositivo: 'altro-2', conferme: 1 }
    ],
    nota: 'Guarda l\'affollamento confermato di un\'altra persona, segnala il suo e controlla il percorso.',
    async run(page, r) {
      await r.passo('Apre la fermata Stazione Centrale e guarda l\'affollamento confermato', async () => {
        await page.goto('/?fermata=2');
        await attendi(page, '#vista-orari', 15000);
        await page.waitForTimeout(1000);
      });
      await r.passo('Segnala «Pieno» e controlla la conferma', async () => {
        const b = page.locator('[data-affollamento="pieno"]').first();
        if (await b.isVisible().catch(() => false)) await b.click();
        await page.waitForTimeout(1000);
      });
      await r.passo('Apre un percorso e controlla l\'avviso di affollamento', async () => {
        await page.goto(routeUrl('2', '100'));
        await attendi(page, '.riepilogo', 15000);
        await page.waitForTimeout(900);
      });
    }
  },
  {
    id: 'P19-Beatrice', nome: 'Beatrice, 48 anni, turista con bagaglio', mobile: true, geo: 'none',
    nota: 'Salva il viaggio per offline, riapre la raccolta senza rete e controlla cosa manca.',
    async run(page, r) {
      await r.passo('Guarda prima le impostazioni: la sezione Viaggi offline è vuota', async () => {
        await page.goto('/');
        await attendi(page, '#btn-menu', 10000);
        await apriImpostazioni(page);
        await page.waitForTimeout(600);
      });
      await r.passo('Chiude, apre un percorso e tocca «Salva per offline»', async () => {
        await chiudiImpostazioni(page);
        await page.goto(routeUrl('10002', '4305'));
        await attendi(page, '.riepilogo', 15000);
        await clickSe(page, '#offline-salva');
        await page.waitForTimeout(1000);
      });
      await r.passo('Riapre le impostazioni e guarda l\'elenco dei viaggi offline', async () => {
        await clickSe(page, '#btn-menu');
        await clickSe(page, '#menu-impostazioni');
        await attendi(page, '#impostazioni');
        await page.waitForTimeout(600);
      });
      await r.passo('Va offline e riapre il viaggio salvato dalla raccolta', async () => {
        await page.context().setOffline(true);
        const apri = page.locator('[data-pack-apri]').first();
        if (await apri.isVisible().catch(() => false)) await apri.click();
        await page.waitForTimeout(1200);
      });
      await r.passo('Prova la navigazione del viaggio offline e poi torna online', async () => {
        const avvia = page.locator('[data-azione="avvia-navigazione"]').first();
        if (await avvia.isVisible().catch(() => false)) await avvia.click();
        await page.waitForTimeout(900);
        await page.context().setOffline(false);
      });
    }
  },
  {
    id: 'P20-Nicola', nome: 'Nicola, 19 anni, distratto', mobile: true, geo: 'none',
    nota: 'Sbaglia data, mette partenza uguale a destinazione, cerca cose inesistenti e un ID rotto.',
    async run(page, r) {
      await r.passo('Apre un percorso con una data passata (2026-12-01)', async () => {
        await page.goto(routeUrl('100', '2', '2026-12-01'));
        await attendi(page, '.riepilogo, .box, #vista-percorso', 15000);
        await page.waitForTimeout(900);
      });
      await r.passo('Mette partenza e destinazione uguali', async () => {
        await page.goto(routeUrl('100', '100'));
        await page.waitForTimeout(1600);
      });
      await r.passo('Cerca «asdfgh» e controlla il messaggio', async () => {
        await page.goto('/');
        await attendi(page, '#btn-menu', 10000);
        await clickSe(page, '#barra-percorso');
        await attendi(page, '#cerca');
        await page.locator('#cerca-input').fill('asdfgh');
        await page.waitForTimeout(1000);
      });
      await r.passo('Chiude e apre un percorso con una fermata inesistente', async () => {
        const chiudi = page.locator('#cerca-indietro');
        if (await chiudi.isVisible().catch(() => false)) await chiudi.click();
        await page.goto(routeUrl('99999999', '2'));
        await page.waitForTimeout(1600);
      });
    }
  }
];

async function esegui() {
  const filtri = process.argv.slice(2);
  const scelte = filtri.length ? PERSONAS.filter((p) => filtri.some((f) => p.id.includes(f))) : PERSONAS;
  const browser = await chromium.launch({ headless: true });
  const risultati = [];
  for (const persona of scelte) {
    console.log('\n== ' + persona.id + ' — ' + persona.nome);
    const { context, page, registro } = await preparaContesto(browser, persona);
    const r = creaRunner(page, registro, persona);
    try {
      if (persona.setup) await persona.setup(page);
      await persona.run(page, r);
    } catch (e) {
      r.passi.push({ nome: 'FLUSSO INTERROTTO', errore: String(e && e.stack || e).slice(0, 400), stato: {} });
      console.log('  [FLUSSO INTERROTTO] ' + String(e).slice(0, 200));
    }
    let statoFinale = {};
    try { statoFinale = await cattura(page); } catch (e) { /* pagina chiusa */ }
    risultati.push({
      id: persona.id, nome: persona.nome, nota: persona.nota,
      passi: r.passi,
      registro: {
        erroriConsole: registro.erroriConsole.slice(0, 10),
        erroriPagina: registro.erroriPagina.slice(0, 10),
        richiesteFallite: registro.richiesteFallite.slice(0, 10),
        valhalla: registro.valhalla.map((c) => ({ costing: c.costing, costing_options: c.costing_options }))
      },
      statoFinale
    });
    await context.close();
  }
  await browser.close();
  let precedente = [];
  if (filtri.length && fs.existsSync(USCITA)) {
    try { precedente = JSON.parse(fs.readFileSync(USCITA, 'utf8')); } catch (e) { precedente = []; }
  }
  const uniti = scelte.length === PERSONAS.length
    ? risultati
    : PERSONAS.map((p) => risultati.filter((r) => r.id === p.id)[0] || precedente.filter((r) => r.id === p.id)[0]).filter(Boolean);
  fs.writeFileSync(USCITA, JSON.stringify(uniti, null, 2));
  console.log('\nScritto ' + path.relative(path.join(__dirname, '..'), USCITA) + ' (' + uniti.length + ' persone)');
}

esegui().catch((e) => { console.error(e); process.exit(1); });
