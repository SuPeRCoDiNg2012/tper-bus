'use strict';

/* Tastiera e screen reader sui flussi principali: onboarding, menu, linguette
 * della home, ricerca e schermata fermata. La rete esterna resta chiusa. */

const { test, expect } = require('@playwright/test');

const ORIGINE = 'http://127.0.0.1:' + Number(process.env.PORTA_E2E || 8124);

async function reteLocale(page) {
  await page.addInitScript(() => {
    try { localStorage.setItem('tperzc_lingua_v1', 'it'); } catch (errore) { /* nulla */ }
  });
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(ORIGINE)) return route.continue();
    return route.abort();
  });
}

async function conOnboardingVisto(page) {
  await page.addInitScript(() => {
    try { localStorage.setItem('tperzc_onboarding_visto_v1', '1'); } catch (errore) { /* nulla */ }
  });
}

test('tastiera: onboarding e menu tengono il focus dentro il dialogo', async ({ page }) => {
  await reteLocale(page);
  await page.goto('/');
  const onboarding = page.locator('#onboarding');
  await expect(onboarding).toBeVisible();
  await expect(onboarding).toHaveAttribute('role', 'dialog');
  await expect(onboarding).toHaveAttribute('aria-modal', 'true');
  await expect.poll(() => page.evaluate(() =>
    document.getElementById('onboarding').contains(document.activeElement))).toBe(true);
  for (let i = 0; i < 6; i += 1) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() =>
      document.getElementById('onboarding').contains(document.activeElement))).toBe(true);
  }
  for (let i = 0; i < 3; i += 1) {
    await page.keyboard.press('Shift+Tab');
    expect(await page.evaluate(() =>
      document.getElementById('onboarding').contains(document.activeElement))).toBe(true);
  }
  // Invio sul primo pulsante (Inizia subito) chiude l'onboarding da tastiera.
  await onboarding.locator('[data-ob-profilo="diretto"]').focus();
  await page.keyboard.press('Enter');
  await expect(onboarding).toBeHidden();
  await expect(page.locator('#riga-stato')).toHaveAttribute('role', 'status');

  await page.locator('#btn-menu').click();
  const drawer = page.locator('#drawer');
  await expect(drawer).toHaveAttribute('aria-hidden', 'false');
  await expect.poll(() => page.evaluate(() =>
    document.getElementById('drawer').contains(document.activeElement))).toBe(true);
  for (let i = 0; i < 12; i += 1) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() =>
      document.getElementById('drawer').contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(drawer).toHaveAttribute('aria-hidden', 'true');
});

test('tastiera: le linguette della home si cambiano con le frecce', async ({ page }) => {
  await reteLocale(page);
  await conOnboardingVisto(page);
  await page.goto('/');
  const sheet = page.locator('#sheet');
  const tablist = sheet.locator('.home-tabs');
  await expect(tablist).toHaveAttribute('role', 'tablist');
  await expect(tablist).toHaveAttribute('aria-label', 'Fermate e viaggi');
  const attivo = sheet.locator('.home-tab[aria-selected="true"]');
  await expect(attivo).toHaveAttribute('tabindex', '0');
  await expect(sheet.locator('.home-tab[aria-selected="false"]')).toHaveAttribute('tabindex', '-1');
  await attivo.focus();
  const iniziale = await attivo.getAttribute('id');
  await page.keyboard.press('ArrowRight');
  const dopoFreccia = sheet.locator('.home-tab[aria-selected="true"]');
  await expect(dopoFreccia).toBeFocused();
  expect(await dopoFreccia.getAttribute('id')).not.toBe(iniziale);
  await expect(dopoFreccia).toHaveAttribute('tabindex', '0');
  await expect(sheet.locator('#home-pannello')).toHaveAttribute(
    'aria-labelledby', await dopoFreccia.getAttribute('id'));
  await expect(sheet.locator('#home-pannello')).toHaveAttribute('role', 'tabpanel');
  // Home / End riportano alla prima e all'ultima linguetta.
  await page.keyboard.press('Home');
  await expect(sheet.locator('#home-tab-recenti')).toHaveAttribute('aria-selected', 'true');
  await expect(sheet.locator('#home-tab-recenti')).toBeFocused();
  await page.keyboard.press('End');
  await expect(sheet.locator('#home-tab-vicine')).toHaveAttribute('aria-selected', 'true');
  await expect(sheet.locator('#home-tab-vicine')).toBeFocused();
  // «Vedi tutte» è un pulsante raggiungibile da tastiera e espande la scheda.
  const vedi = sheet.getByRole('button', { name: 'Vedi tutte le fermate e i viaggi' });
  await vedi.focus();
  await page.keyboard.press('Enter');
  await expect(sheet).toHaveAttribute('data-stato', 'piena');
  await expect(sheet.getByRole('button', { name: 'Riduci la scheda' })).toBeVisible();
});

test('tastiera e screen reader: ricerca e fermata hanno ruoli ed etichette', async ({ page }) => {
  await reteLocale(page);
  await conOnboardingVisto(page);
  await page.goto('/');
  await expect(page.locator('#mappa')).toHaveAttribute('role', 'region');
  await expect(page.locator('#mappa')).toHaveAttribute('aria-label', 'Mappa delle fermate');
  await expect(page.locator('#riga-stato')).toHaveAttribute('role', 'status');
  await expect(page.locator('#riga-stato')).toHaveAttribute('aria-live', 'polite');
  await expect(page.locator('.stato-dati-home')).toHaveAttribute('role', 'status');
  await expect(page.locator('.stato-dati-home')).toContainText('Dati al');

  // Apri la ricerca dalla barra: il focus entra nel campo e il Tab resta dentro.
  await page.locator('#barra-percorso').click();
  const cerca = page.locator('#cerca');
  await expect(cerca).toBeVisible();
  await expect(cerca).toHaveAttribute('role', 'dialog');
  await expect(cerca).toHaveAttribute('aria-modal', 'true');
  await expect(cerca).toHaveAttribute('aria-label', 'Cerca fermata, luogo o indirizzo');
  // Con nessuna partenza scelta la barra apre il campo partenza.
  await expect(page.locator('#cerca-partenza')).toBeFocused();
  for (let i = 0; i < 10; i += 1) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() =>
      document.getElementById('cerca').contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(cerca).toBeHidden();

  // Fermata: arrivi con etichette accessibili, fonte e stato dati leggibili.
  await page.goto('/?fermata=100');
  const orari = page.locator('#vista-orari');
  await expect(orari).toBeVisible({ timeout: 20000 });
  const arrivo = orari.locator('.arrivo-item .arrivo').first();
  await expect(arrivo).toBeVisible({ timeout: 15000 });
  await expect(arrivo).toHaveAttribute('aria-label', /^Linea \S/);
  const fonte = orari.locator('.fonte-riga.stato-dati-live');
  await expect(fonte).toHaveAttribute('role', 'note');
  await expect(fonte.locator('.stato-dati-riprova')).toHaveAttribute('aria-label', 'Riprova ad aggiornare gli arrivi');
  await expect(orari.locator('#pannello-fermata-orari')).toBeVisible();
  await expect(orari.locator('#pannello-fermata-linee')).toBeVisible();
});
