'use strict';

/* «Segui questo bus»: dalla riga live si segue una corsa BusOne, si sceglie
 * la fermata di discesa e arriva l'avviso con vibrazione a circa 250 m.
 * Rete esterna chiusa, feed Hellobus e BusOne simulati nel test. */

const { test, expect } = require('@playwright/test');

const ORIGINE = 'http://127.0.0.1:' + Number(process.env.PORTA_E2E || 8124);

function oraTra(minuti) {
  const d = new Date(Date.now() + minuti * 60000);
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

async function preparaPagina(page) {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('tperzc_lingua_v1', 'it');
      localStorage.setItem('tperzc_onboarding_visto_v1', '1');
      localStorage.setItem('tperzc_versione_dati_v1', 'prova-stabile');
      localStorage.setItem('tperzc_avvisi_visivi_v1', '1');
    } catch (errore) { /* storage pieno */ }
    window.__seguiFase = 0;
    window.__vibrazioni = [];
    try {
      Object.defineProperty(navigator, 'vibrate', {
        configurable: true,
        value: function (schema) { window.__vibrazioni.push(schema); return true; }
      });
    } catch (errore) { /* niente vibrazione */ }
  });
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(ORIGINE)) return route.continue();
    if (url.includes('hellobus') || url.includes('tper.it')) {
      return route.fulfill({
        status: 200,
        contentType: 'text/plain; charset=utf-8',
        body: 'TperHellobus: 25 DaSatellite ' + oraTra(5) + ' (Bus 5151)'
      });
    }
    return route.abort();
  });
  await page.route('**/data/versione.json*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ schema: 1, versione: 'prova-stabile', conteggi: null })
  }));
  await page.route('**/app.min.js', async (route) => {
    const risposta = await route.fetch();
    const corpo = await risposta.text() + '\n' + [
      '(function () {',
      '  function secOra() {',
      '    var parti = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", hourCycle: "h23", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(new Date());',
      '    var p = {}; parti.forEach(function (x) { p[x.type] = x.value; });',
      '    return (+p.hour) * 3600 + (+p.minute) * 60 + (+p.second);',
      '  }',
      '  function stato() {',
      '    var now = secOra();',
      '    var fase = window.__seguiFase;',
      '    return {',
      '      fresco: true,',
      '      veicoli: [{ id: "5151", tripId: "segui-25", linea: "25",',
      '        lat: fase === 1 ? 44.461 : 44.505145,',
      '        lon: fase === 1 ? 11.436538 : 11.342558,',
      '        ts: Math.floor(Date.now() / 1000) }],',
      '      corse: [{ id: "segui-25", linea: "25", capolinea: "Idice", cancellata: false, ritardo: 0,',
      '        fermate: [',
      '          { id: "2", arrivoSec: now - 60, partenzaSec: now - 50, ritardo: 0, noData: false, cancellata: false },',
      '          { id: "4305", arrivoSec: now + 150, partenzaSec: now + 160, ritardo: 0, noData: false, cancellata: false },',
      '          { id: "10002", arrivoSec: now + 500, partenzaSec: now + 500, ritardo: 0, noData: false, cancellata: false }',
      '        ] }]',
      '    };',
      '  }',
      '  Object.assign(window.BusOne, {',
      '    prepara: function () { return Promise.resolve(stato()); },',
      '    incrociaDati: function () { return null; }',
      '  });',
      '})();'
    ].join('\n');
    await route.fulfill({ status: 200, contentType: 'text/javascript', body: corpo });
  });
}

test('Segui questo bus: prossima fermata, discesa e avviso con vibrazione', async ({ page }) => {
  await preparaPagina(page);
  await page.goto('/?fermata=2');
  await expect(page.locator('#vista-orari')).toBeVisible();

  const riga = page.locator('.arrivo-item').filter({ has: page.locator('[data-live="1"]') }).first();
  await expect(riga).toBeVisible({ timeout: 20000 });
  const segui = riga.locator('[data-azione="segui-bus"]');
  await expect(segui).toBeVisible();
  await expect(segui).toContainText('Segui questo bus');
  // Il pulsante sta sotto la riga dell'arrivo, senza comprimerla, anche con
  // il testo grande e molto grande.
  for (const livello of ['', 'grande', 'molto-grande']) {
    await page.evaluate((valore) => {
      if (valore) document.documentElement.setAttribute('data-testo', valore);
      else document.documentElement.removeAttribute('data-testo');
    }, livello);
    const posizioni = await riga.evaluate((li) => {
      const rect = (sel) => li.querySelector(sel).getBoundingClientRect();
      const arrivo = rect('.arrivo');
      const bottone = rect('.arrivo-segui');
      const dest = rect('.arrivo-dest');
      const tempo = rect('.arrivo-tempo');
      return {
        sotto: bottone.top >= arrivo.bottom - 1,
        sovrapposti: dest.left < tempo.right && dest.right > tempo.left && dest.top < tempo.bottom && dest.bottom > tempo.top,
        dentro: bottone.left >= 0 && bottone.right <= window.innerWidth + 1,
        tocco: bottone.height >= 39
      };
    });
    expect(posizioni.sotto).toBe(true);
    expect(posizioni.sovrapposti).toBe(false);
    expect(posizioni.dentro).toBe(true);
    expect(posizioni.tocco).toBe(true);
  }
  await page.evaluate(() => document.documentElement.removeAttribute('data-testo'));
  await segui.click();

  const pannello = page.locator('#segui-bus');
  await expect(pannello).toBeVisible();
  await expect(pannello).toContainText('Segui bus 25');
  await expect(page.locator('#segui-bus-prossima')).toContainText('Prossima fermata: Casaralta');
  await expect(page.locator('#segui-bus-prossima')).toContainText(/tra \d+ min/);

  // Scelta della fermata di discesa tra quelle dopo la salita.
  await page.locator('#segui-bus-select').selectOption('10002');
  await expect(page.locator('#segui-bus-scendi')).toContainText('Scendi a: Idice');
  await expect(page.locator('#segui-bus-avviso')).toHaveCount(0);
  // «Cambia» riapre la scelta, senza ricoprire lo schermo con tutte le fermate.
  await page.locator('#segui-bus-cambia').click();
  await expect(page.locator('#segui-bus-select')).toBeVisible();
  await page.locator('#segui-bus-select').selectOption('10002');
  await expect(page.locator('#segui-bus-scendi')).toContainText('Scendi a: Idice');
  // Solo i tocchi brevi dei pulsanti, nessuna vibrazione di avviso.
  expect(await page.evaluate(() => window.__vibrazioni.some((v) => Array.isArray(v)))).toBe(false);

  // Il bus arriva a circa 100 m da Idice: scatta l'avviso di discesa.
  await page.evaluate(() => { window.__seguiFase = 1; });
  const avviso = page.locator('#avviso-visivo');
  await expect(avviso).toBeVisible({ timeout: 12000 });
  await expect(avviso).toContainText('Scendi alla prossima');
  await expect(avviso).toContainText('Idice');
  await expect(avviso.locator('#avviso-visivo-titolo')).toHaveText('Scendi alla prossima');
  await expect(page.locator('#segui-bus-avviso')).toContainText('Scendi alla prossima: Idice');
  await expect.poll(() => page.evaluate(() => window.__vibrazioni.some((v) => Array.isArray(v)))).toBe(true);

  // Chiudi l'avviso e poi il pannello.
  await page.locator('#avviso-visivo-ok').click();
  await expect(avviso).toBeHidden();
  await page.locator('#segui-bus-chiudi').click();
  await expect(pannello).toBeHidden();
});
