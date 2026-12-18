'use strict';

/* Radice React unica: nel DOM l'unico contenitore con una radice React
 * (proprietà interna __reactContainer$ di React 19) deve essere body.
 * Shell.jsx, le viste dinamiche di app.js e i pannelli non devono crearne
 * altre. La rete esterna resta chiusa come negli altri e2e. */

const { test, expect } = require('@playwright/test');

const ORIGINE = 'http://127.0.0.1:' + Number(process.env.PORTA_E2E || 8124);

async function radiciReact(page) {
  return page.evaluate(() => {
    const trovate = [];
    [document.body, ...document.body.querySelectorAll('*')].forEach((elemento) => {
      Object.keys(elemento).forEach((chiave) => {
        if (chiave.indexOf('__reactContainer$') === 0) {
          trovate.push(elemento.id ? '#' + elemento.id : elemento.tagName.toLowerCase());
        }
      });
    });
    return trovate;
  });
}

test('l’app usa una sola radice React anche con menu e pannelli aperti', async ({ page }) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('tperzc_lingua_v1', 'it');
      localStorage.setItem('tperzc_onboarding_visto_v1', '1');
    } catch (errore) { /* storage negato */ }
  });
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(ORIGINE)) return route.continue();
    return route.abort();
  });

  await page.goto('/');
  await expect(page.locator('#barra')).toBeVisible();
  await expect(page.locator('#avvio')).toBeHidden({ timeout: 15000 });
  expect(await radiciReact(page)).toEqual(['body']);

  await page.locator('#btn-menu').click();
  await expect(page.locator('#drawer')).toBeVisible();
  expect(await radiciReact(page)).toEqual(['body']);

  await page.locator('#menu-impostazioni').click();
  await expect(page.locator('#impostazioni')).toBeVisible();
  await page.locator('#menu-dati').click();
  await expect(page.locator('#pannello-dati .impostazioni-corpo')).toContainText(/chiavi/i);
  expect(await radiciReact(page)).toEqual(['body']);

  await page.keyboard.press('Escape');
  await page.locator('#btn-menu').click();
  await page.locator('#menu-impostazioni').click();
  await page.locator('#menu-faq').click();
  await expect(page.locator('#pannello-faq input')).toBeVisible();
  expect(await radiciReact(page)).toEqual(['body']);
});
