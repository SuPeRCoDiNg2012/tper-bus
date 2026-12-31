'use strict';

// Unico test con il service worker acceso. Gli altri test lo bloccano perché
// una cache che risponde al posto della rete renderebbe imprevedibile ogni
// fixture; qui invece è proprio il comportamento da verificare.
const { test, expect } = require('@playwright/test');

const ORIGINE = 'http://127.0.0.1:' + Number(process.env.PORTA_E2E || 8124);

test('la PWA installata riapre l’app senza rete', async ({ page, context }) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('tperzc_lingua_v1', 'it');
      localStorage.setItem('tperzc_onboarding_visto_v1', '1');
    } catch (errore) { /* storage negato */ }
  });
  await page.route('**/*', (route) => {
    if (route.request().url().startsWith(ORIGINE)) return route.continue();
    return route.abort();
  });
  await page.goto('/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(async () => {
    const nomi = await caches.keys();
    return nomi.some((nome) => nome.indexOf('muovi-bologna-static-v') === 0);
  });
  // L'indice indirizzi pesa 1,5 MB e serve solo alla ricerca: non deve entrare
  // nel precache dell'installazione (si scarica al primo tocco sulla barra).
  const indirizziPrecaricati = await page.evaluate(async () => {
    const nomi = (await caches.keys()).filter((nome) => nome.indexOf('muovi-bologna-data-v') === 0);
    for (const nome of nomi) {
      const cache = await caches.open(nome);
      for (const richiesta of await cache.keys()) {
        if (new URL(richiesta.url).pathname === '/data/indirizzi.json') return true;
      }
    }
    return false;
  });
  expect(indirizziPrecaricati).toBe(false);
  // Al primo avvio il worker può non controllare ancora questa pagina: un
  // ricaricamento online lo rende controller, poi si prova davvero offline.
  if (!await page.evaluate(() => !!navigator.serviceWorker.controller)) {
    await page.reload();
  }
  await expect(page.locator('#btn-menu')).toBeVisible();
  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('#btn-menu')).toBeVisible({ timeout: 15000 });
  await expect(page.locator('body')).not.toContainText('ERR_INTERNET_DISCONNECTED');
});

test('offline la fermata salvata in localStorage compare all’avvio', async ({ page, context }) => {
  const fermate = {
    fermate: [{ id: 'TEST1', nome: 'Fermata Solo Locale', tipo: 'bus', zona: '500', lat: 44.49, lon: 11.34 }],
    aggiornato: '2026-12-01'
  };
  const linee = { linee: { TEST1: ['20'] }, aggiornato: '2026-12-01' };
  const colori = { linee: { '20': ['#112233', '#ffffff'] } };
  // Gira a ogni caricamento: dopo il primo avvio online l'aggiornamento dati
  // può aver riscritto la cache, e prima del caricamento offline la copia
  // seminata deve tornare al suo posto.
  await page.addInitScript(({ fermate, linee, colori }) => {
    try {
      localStorage.setItem('tperzc_lingua_v1', 'it');
      localStorage.setItem('tperzc_onboarding_visto_v1', '1');
      localStorage.setItem('tperzc_fermate_v2', JSON.stringify(fermate));
      localStorage.setItem('tperzc_linee_v2', JSON.stringify(linee));
      localStorage.setItem('tperzc_colori_v1', JSON.stringify(colori));
    } catch (errore) { /* storage negato */ }
  }, { fermate, linee, colori });
  await page.route('**/*', (route) => {
    if (route.request().url().startsWith(ORIGINE)) return route.continue();
    return route.abort();
  });

  // Primo avvio online: installa il worker e mette in cache app e index.
  await page.goto('/?fermata=TEST1');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.waitForFunction(async () => {
    const nomi = await caches.keys();
    return nomi.some((nome) => nome.indexOf('muovi-bologna-static-v') === 0);
  });
  if (!await page.evaluate(() => !!navigator.serviceWorker.controller)) {
    await page.reload();
    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  }
  await expect(page.locator('#vista-orari .orari-nome')).toHaveText('Fermata Solo Locale');

  // Vera assenza di rete: la pagina deve tornare dal service worker e la
  // fermata dalla copia in localStorage. Il nome non esiste in
  // data/fermate.json, quindi se compare è quella seminata.
  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 15000 });
  await expect(page.locator('#vista-orari .orari-nome'))
    .toHaveText('Fermata Solo Locale', { timeout: 15000 });
  await expect(page.locator('#pill-offline')).toBeVisible();
});

test('un aggiornamento resta in attesa senza ricaricare a metà', async ({ page }) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('tperzc_lingua_v1', 'it');
      localStorage.setItem('tperzc_onboarding_visto_v1', '1');
    } catch (errore) { /* storage negato */ }
  });
  await page.route('**/*', (route) => {
    if (route.request().url().startsWith(ORIGINE)) return route.continue();
    return route.abort();
  });
  await page.goto('/');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  if (!await page.evaluate(() => !!navigator.serviceWorker.controller)) {
    await page.reload();
    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  }
  await page.evaluate(() => { window.__primaDellAggiornamento = 'aperta'; });
  const cachePrima = await page.evaluate(async () => (await caches.keys())
    .filter((nome) => nome.indexOf('muovi-bologna-static-v') === 0));
  expect(cachePrima.length).toBeGreaterThan(0);
  // Il server di test serve lo stesso worker con una versione cache diversa:
  // il browser lo installa ma non lo attiva finché non arriva SKIP_WAITING.
  const esito = await page.evaluate(async () => {
    const registrazione = await navigator.serviceWorker.register('/sw-test.js');
    return new Promise((risolvi, rifiuta) => {
      const inizio = Date.now();
      const controlla = () => {
        if (registrazione.waiting) {
          registrazione.waiting.postMessage({ type: 'SKIP_WAITING' });
          risolvi('waiting');
          return;
        }
        if (registrazione.active && registrazione.active.scriptURL.endsWith('/sw-test.js')) {
          risolvi('gia-attivo');
          return;
        }
        if (Date.now() - inizio > 15000) {
          rifiuta(new Error('aggiornamento non in attesa'));
          return;
        }
        setTimeout(controlla, 50);
      };
      controlla();
    });
  });
  expect(esito).toBe('waiting');
  expect(await page.evaluate(() => window.__primaDellAggiornamento)).toBe('aperta');
  const cacheAttesa = await page.evaluate(async () => (await caches.keys())
    .filter((nome) => nome.indexOf('muovi-bologna-static-v') === 0));
  expect(cacheAttesa.length).toBeGreaterThanOrEqual(2);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller &&
    navigator.serviceWorker.controller.scriptURL.endsWith('/sw-test.js'), null, { timeout: 15000 });
  // La pagina non si è ricaricata da sola: il viaggio aperto resta dov'era.
  expect(await page.evaluate(() => window.__primaDellAggiornamento)).toBe('aperta');
});

test('la mappa si disegna offline con il renderer e i tasselli in cache', async ({ page, context }) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('tperzc_lingua_v1', 'it');
      localStorage.setItem('tperzc_onboarding_visto_v1', '1');
    } catch (errore) { /* storage negato */ }
  });
  await page.route('**/*', (route) => {
    if (route.request().url().startsWith(ORIGINE)) return route.continue();
    return route.abort();
  });
  await page.goto('/');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  if (!await page.evaluate(() => !!navigator.serviceWorker.controller)) {
    await page.reload();
    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  }
  // Stile e tasselli finti, ma nella stessa Cache API che usa l'app: offline
  // il renderer locale deve trovarli senza rete.
  await page.evaluate(async () => {
    const cache = await caches.open('muovi-bologna-mappa');
    const stile = {
      version: 8,
      sources: {
        test: {
          type: 'raster',
          tiles: ['https://tiles.openfreemap.org/tiles/{z}/{x}/{y}.png'],
          tileSize: 256
        }
      },
      layers: [
        { id: 'sfondo', type: 'background', paint: { 'background-color': '#eeeeee' } },
        { id: 'tasselli', type: 'raster', source: 'test' }
      ]
    };
    for (const nome of ['liberty', 'dark']) {
      await cache.put('https://tiles.openfreemap.org/styles/' + nome,
        new Response(JSON.stringify(stile), { headers: { 'content-type': 'application/json' } }));
    }
    const png = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII='), (c) => c.charCodeAt(0));
    // Bologna a zoom 10–14: il renderer chiede anche i livelli padre mentre
    // compone la mappa, non solo il livello corrente.
    const livelli = [
      { z: 10, x: 544, y: 370, raggio: 3 },
      { z: 11, x: 1088, y: 740, raggio: 3 },
      { z: 12, x: 2176, y: 1481, raggio: 4 },
      { z: 13, x: 4354, y: 2962, raggio: 5 },
      { z: 14, x: 8708, y: 5925, raggio: 6 }
    ];
    for (const livello of livelli) {
      for (let x = livello.x - livello.raggio; x <= livello.x + livello.raggio; x += 1) {
        for (let y = livello.y - livello.raggio; y <= livello.y + livello.raggio; y += 1) {
          await cache.put('https://tiles.openfreemap.org/tiles/' + livello.z + '/' + x + '/' + y + '.png',
            new Response(png, { headers: { 'content-type': 'image/png' } }));
        }
      }
    }
  });
  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  // Attesa deterministica: il canvas deve esistere e avere una larghezza e
  // l'avviso deve essere spento. Il timer di 3 secondi può nascondere l'attesa
  // e mostrare «Mappa non disponibile» prima che MapLibre finisca: l'avviso
  // sparisce solo al load, quindi aspettarlo evita di leggere lo stato a metà.
  await page.waitForFunction(() => {
    const attesa = document.querySelector('#mappa-attesa');
    const avviso = document.querySelector('#mappa-avviso');
    const canvas = document.querySelector('#mappa canvas');
    return !!(attesa && attesa.hasAttribute('hidden')) && !!canvas && canvas.width > 0 &&
      (!avviso || avviso.hasAttribute('hidden'));
  }, null, { timeout: 12000 });
  const stato = await page.evaluate(() => ({
    renderer: !!window.maplibregl,
    canvas: !!document.querySelector('#mappa canvas'),
    canvasLarghezza: document.querySelector('#mappa canvas') ? document.querySelector('#mappa canvas').width : 0,
    avviso: document.querySelector('#mappa-avviso') ? document.querySelector('#mappa-avviso').textContent.trim() : ''
  }));
  expect(stato.renderer).toBe(true);
  expect(stato.canvas).toBe(true);
  expect(stato.canvasLarghezza).toBeGreaterThan(0);
  expect(stato.avviso).toBe('');
});
