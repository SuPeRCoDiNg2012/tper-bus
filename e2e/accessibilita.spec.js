'use strict';

/* Tastiera e screen reader sui flussi principali: onboarding, menu, linguette
 * della home, ricerca e schermata fermata. La rete esterna resta chiusa. */

const { test, expect } = require('@playwright/test');
const { verificaAccessibilita } = require('./accessibilita-helper');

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

async function percorsoFisso(page) {
  await page.addInitScript(() => {
    const tappe = [
      { tipo: 3, linea: '25', da: '10002', a: '1', partenza: 32700, arrivo: 33020, fermate: 3, attesa: 0, camminoPrima: null, forma: 0 },
      { tipo: 3, linea: '27', da: '1', a: '4305', partenza: 33262, arrivo: 34000, fermate: 2, attesa: 242, camminoPrima: null, forma: 0 }
    ];
    const base = {
      richiesta: 9 * 3600,
      partenza: tappe[0].partenza,
      arrivo: tappe[tappe.length - 1].arrivo,
      cambi: 1,
      tappe: tappe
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
          if (chiamate > 1) {
            copia.tappe.forEach((tappa) => { tappa.linea = '9' + chiamate; });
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
  });
}

async function apriImpostazioni(page) {
  await page.locator('#btn-menu').click();
  await page.locator('#menu-impostazioni').click();
  await expect(page.locator('#impostazioni')).toBeVisible();
}

async function conPreferiti(page) {
  await page.addInitScript(() => {
    try {
      if (localStorage.getItem('tperzc_preferiti_v1')) return;
      localStorage.setItem('tperzc_preferiti_v1', JSON.stringify({
        casa: { id: '100', nome: 'Piazza Maggiore', indirizzo: '', lat: 44.4937, lon: 11.343, zona: '500', tipo: 'fermata', genere: 'fermata', categoria: '' },
        lavoro: { id: '200', nome: 'Stazione Centrale', indirizzo: '', lat: 44.5055, lon: 11.3432, zona: '500', tipo: 'fermata', genere: 'fermata', categoria: '' },
        _meta: { nomi: {}, ordine: ['lavoro', 'casa'], extra: [] }
      }));
    } catch (errore) { /* nulla */ }
  });
}

test('tastiera: onboarding e menu tengono il focus dentro il dialogo', async ({ page }) => {
  await reteLocale(page);
  await page.goto('/');
  const onboarding = page.locator('#onboarding');
  await expect(onboarding).toBeVisible();
  await expect(onboarding).toHaveAttribute('role', 'dialog');
  await expect(onboarding).toHaveAttribute('aria-modal', 'true');
  // L'etichetta «Personalizza» si legge sul bianco e il testo va a capo
  // senza overflow orizzontale.
  const onboardingMisure = await page.evaluate(() => {
    const scelta = document.querySelector('#ob-contenuto .ob-scelta-primaria');
    const strong = scelta && scelta.querySelector('strong');
    const contenuto = document.getElementById('ob-contenuto');
    if (!scelta || !strong || !contenuto) return null;
    const fg = getComputedStyle(strong).color.match(/\d+/g).map(Number);
    const bg = getComputedStyle(scelta).backgroundColor.match(/\d+/g).map(Number);
    const lum = (c) => {
      const v = c.slice(0, 3).map((n) => {
        const s = n / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
    };
    const l1 = lum(fg), l2 = lum(bg);
    return {
      ratio: (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05),
      scrollW: contenuto.scrollWidth,
      clientW: contenuto.clientWidth
    };
  });
  expect(onboardingMisure).not.toBeNull();
  expect(onboardingMisure.ratio).toBeGreaterThanOrEqual(4.5);
  expect(onboardingMisure.scrollW).toBeLessThanOrEqual(onboardingMisure.clientW + 1);
  // Con l'onboarding aperto la pagina sotto è inerte.
  await expect(page.locator('#mappa')).toHaveJSProperty('inert', true);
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
  // Il drawer chiuso è inerte e non si può focalizzare.
  await expect(page.locator('#drawer')).toHaveJSProperty('inert', true);
  expect(await page.evaluate(() => {
    const bottone = document.getElementById('drawer-chiudi');
    if (!bottone) return true;
    bottone.focus();
    return document.activeElement !== bottone;
  })).toBe(true);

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
  await expect(drawer).toHaveJSProperty('inert', true);
});

test('preferiti leggibili, drawer chiuso inerte e controlli mappa coerenti', async ({ page }) => {
  await reteLocale(page);
  await conOnboardingVisto(page);
  await conPreferiti(page);
  await page.goto('/');
  // Il canvas MapLibre ha un nome italiano, non «Map».
  await expect(page.locator('#mappa canvas')).toHaveAttribute('aria-label', 'Mappa delle fermate');
  // Con il banner di stato in alto i controlli mappa scendono sotto: nessuna sovrapposizione.
  const avvisoMappa = page.locator('#mappa-avviso');
  await expect(avvisoMappa).toBeVisible({ timeout: 6000 });
  const boxAvviso = await avvisoMappa.boundingBox();
  const boxZoom = await page.locator('#btn-zoom-piu').boundingBox();
  expect(boxAvviso).not.toBeNull();
  expect(boxZoom).not.toBeNull();
  expect(boxZoom.y).toBeGreaterThanOrEqual(boxAvviso.y + boxAvviso.height);
  const drawer = page.locator('#drawer');
  await expect(drawer).toHaveJSProperty('inert', true);

  await page.locator('#btn-menu').click();
  await expect(drawer).toHaveAttribute('aria-hidden', 'false');
  await expect(drawer).toHaveJSProperty('inert', false);
  const preferiti = await page.evaluate(() => Array.from(document.querySelectorAll('#menu-preferiti .menu-pref-riga')).slice(0, 2).map((riga) => {
    const nome = riga.querySelector('.spazio');
    const nota = riga.querySelector('.nota');
    return {
      nome: nome ? nome.textContent : '',
      nota: nota ? nota.textContent : '',
      nomeVisibile: !nome || nome.scrollWidth <= nome.clientWidth + 1
    };
  }));
  expect(preferiti.map((voce) => voce.nome).join(' ')).toContain('Lavoro');
  expect(preferiti.map((voce) => voce.nome).join(' ')).toContain('Casa');
  expect(preferiti.every((voce) => voce.nomeVisibile)).toBe(true);
  expect(preferiti.some((voce) => voce.nota.indexOf('Stazione') !== -1)).toBe(true);
  await page.keyboard.press('Escape');
  await expect(drawer).toHaveJSProperty('inert', true);

  // Home espansa: i controlli coperti dalla scheda spariscono e non sono più nel tab order.
  const vedi = page.locator('#sheet').getByRole('button', { name: /Vedi tutte/ });
  await expect(vedi).toBeVisible();
  await vedi.click();
  await expect(page.locator('#sheet')).toHaveAttribute('data-stato', 'piena');
  await expect(page.locator('#mappa-strumenti')).toBeHidden();
  await expect(page.locator('#btn-zoom-piu')).toBeHidden();
});

test('dialoghi modali: focus intrappolato, sfondo inerte e focus ripristinato', async ({ page }) => {
  await reteLocale(page);
  await conOnboardingVisto(page);
  await page.goto('/');
  await page.locator('#btn-menu').click();
  await page.locator('#menu-impostazioni').click();
  await expect(page.locator('#impostazioni')).toBeVisible();
  await page.locator('#menu-faq').click();
  const pannello = page.locator('#pannello-faq');
  await expect(pannello).toBeVisible();
  await expect(page.locator('#barra')).toHaveJSProperty('inert', true);
  expect(await page.evaluate(() =>
    document.getElementById('pannello-faq').contains(document.activeElement))).toBe(true);
  for (let i = 0; i < 14; i += 1) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() =>
      document.getElementById('pannello-faq').contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(pannello).toBeHidden();
  await expect(page.locator('#btn-menu')).toBeFocused();

  // Avviso visivo: un solo pulsante, il Tab resta dentro e il focus torna a chi lo ha aperto.
  await page.locator('#btn-menu').click();
  await page.locator('#menu-impostazioni').click();
  await expect(page.locator('#impostazioni')).toBeVisible();
  const prova = page.locator('#menu-avvisi-prova');
  await prova.scrollIntoViewIfNeeded();
  await prova.click();
  const avviso = page.locator('#avviso-visivo');
  await expect(avviso).toBeVisible();
  await expect(page.locator('#avviso-visivo-ok')).toBeFocused();
  await expect(page.locator('#impostazioni')).toHaveJSProperty('inert', true);
  await page.keyboard.press('Tab');
  await expect(page.locator('#avviso-visivo-ok')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(avviso).toBeHidden();
  await expect(prova).toBeFocused();
});

test('testo molto grande: home e arrivi senza overflow né sovrapposizioni', async ({ page }) => {
  await reteLocale(page);
  await conOnboardingVisto(page);
  await page.addInitScript(() => {
    try { localStorage.setItem('tperzc_testo_v1', 'molto-grande'); } catch (errore) { /* nulla */ }
  });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-testo', 'molto-grande');
  await expect.poll(() => page.evaluate(() => {
    const corpo = document.querySelector('#sheet-corpo');
    return !!corpo && corpo.scrollWidth <= corpo.clientWidth + 1;
  })).toBe(true);
  await page.goto('/?fermata=2');
  const orari = page.locator('#vista-orari');
  await expect(orari).toBeVisible({ timeout: 20000 });
  await expect(orari.locator('.arrivo-item .arrivo').first()).toBeVisible({ timeout: 15000 });
  const misure = await page.evaluate(() => {
    const corpo = document.querySelector('#sheet-corpo');
    const righe = Array.from(document.querySelectorAll('.arrivo-item .arrivo'));
    const sovrapposte = righe.filter((riga) => {
      const dest = riga.querySelector('.arrivo-dest');
      const tempo = riga.querySelector('.arrivo-tempo');
      if (!dest || !tempo) return false;
      const d = dest.getBoundingClientRect();
      const t = tempo.getBoundingClientRect();
      return d.left < t.right && d.right > t.left && d.top < t.bottom && d.bottom > t.top;
    }).length;
    const chips = document.querySelector('#vista-orari .chips-linea');
    return {
      scrollW: corpo.scrollWidth,
      clientW: corpo.clientWidth,
      sovrapposte,
      chipsScrollW: chips ? chips.scrollWidth : 0,
      chipsClientW: chips ? chips.clientWidth : 0
    };
  });
  expect(misure.scrollW).toBeLessThanOrEqual(misure.clientW + 1);
  expect(misure.sovrapposte).toBe(0);
  if (misure.chipsClientW) expect(misure.chipsScrollW).toBeLessThanOrEqual(misure.chipsClientW + 1);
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

  // Fermata: arrivi con etichette accessibili e pannelli leggibili.
  await page.goto('/?fermata=2');
  const orari = page.locator('#vista-orari');
  await expect(orari).toBeVisible({ timeout: 20000 });
  const arrivo = orari.locator('.arrivo-item .arrivo').first();
  await expect(arrivo).toBeVisible({ timeout: 15000 });
  await expect(arrivo).toHaveAttribute('aria-label', /^Linea \S/);
  await expect(orari.locator('.fonte-riga')).toHaveCount(0);
  await expect(orari.locator('#pannello-fermata-orari')).toBeVisible();
  await expect(orari.locator('#pannello-fermata-linee')).toBeVisible();
});

test('home, menu e impostazioni: nessuna violazione automatica di accessibilità o layout', async ({ page }) => {
  await reteLocale(page);
  await conOnboardingVisto(page);
  await conPreferiti(page);
  await page.goto('/');
  await expect(page.locator('#avvio')).toBeHidden({ timeout: 15000 });
  await expect(page.locator('.home-tabs')).toBeVisible();
  await verificaAccessibilita(page, 'home');
  await page.locator('#btn-menu').click();
  await expect(page.locator('#drawer')).toHaveAttribute('aria-hidden', 'false');
  await expect.poll(() => page.locator('#drawer').evaluate((el) => Math.round(el.getBoundingClientRect().left))).toBeGreaterThanOrEqual(-1);
  await verificaAccessibilita(page, 'menu aperto');
  await page.locator('#menu-impostazioni').click();
  await expect(page.locator('#impostazioni')).toBeVisible();
  await verificaAccessibilita(page, 'impostazioni');
});

test('fermata e percorso: nessuna violazione automatica, anche con data e ora aperta', async ({ page }) => {
  await reteLocale(page);
  await conOnboardingVisto(page);
  await percorsoFisso(page);
  await page.goto('/?fermata=2');
  await expect(page.locator('#avvio')).toBeHidden({ timeout: 15000 });
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#vista-orari .arrivo-item .arrivo').first()).toBeVisible({ timeout: 15000 });
  await verificaAccessibilita(page, 'fermata');
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('#avvio')).toBeHidden({ timeout: 15000 });
  await expect(page.locator('.riepilogo')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#mappa-attesa')).toBeHidden({ timeout: 15000 });
  await verificaAccessibilita(page, 'percorso');
  await page.locator('#btn-quando').click();
  await expect(page.locator('#quando-modale')).toBeVisible();
  await verificaAccessibilita(page, 'percorso con data e ora');
  await page.locator('#qm-chiudi').click();
  await expect(page.locator('#quando-modale')).toBeHidden();
});

test('pannelli delle impostazioni e avviso visivo: nessuna violazione automatica', async ({ page }) => {
  await reteLocale(page);
  await conOnboardingVisto(page);
  await page.route('**/data/notizie.json*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      schema: 1,
      aggiornato: '2026-12-10',
      fonti: [],
      notizie: [{
        id: 'tper-prova',
        titolo: 'Una notizia di prova',
        link: 'https://www.tper.it/news/prova',
        data: '2026-12-09',
        fonte: 'Bologna',
        fonteId: 'bologna',
        sommario: 'Dettagli della notizia di prova.'
      }]
    })
  }));
  await page.route('**/api/feed/**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      name: 'Deviazioni TPER',
      items: [{
        title: 'Deviazione linea 29',
        link: 'https://t.me/TperInfoViabilita/999',
        isoDate: '2026-12-10T10:00:00+00:00',
        contentSnippet: 'Linea 29 deviata per lavori.',
        sourceTitle: 'Telegram'
      }]
    })
  }));
  await page.goto('/');
  await expect(page.locator('#avvio')).toBeHidden({ timeout: 15000 });

  await apriImpostazioni(page);
  await page.locator('#menu-faq').click();
  let pannello = page.locator('#pannello-faq');
  await expect(pannello).toBeVisible();
  await expect(page.locator('#faq-elenco')).toBeVisible();
  await verificaAccessibilita(page, 'pannello FAQ');
  await pannello.locator('.impostazioni-testa button').click();
  await expect(pannello).toBeHidden();

  await apriImpostazioni(page);
  await page.locator('#menu-dati').click();
  pannello = page.locator('#pannello-dati');
  await expect(pannello).toBeVisible();
  await expect(page.locator('#dati-cancella')).toBeVisible();
  await verificaAccessibilita(page, 'pannello I tuoi dati');
  await pannello.locator('.impostazioni-testa button').click();
  await expect(pannello).toBeHidden();

  await apriImpostazioni(page);
  await page.locator('#menu-notizie').click();
  pannello = page.locator('#pannello-notizie');
  await expect(pannello).toBeVisible();
  await expect(pannello).toContainText('Una notizia di prova');
  await verificaAccessibilita(page, 'pannello Notizie TPER');
  await pannello.locator('.impostazioni-testa button').click();
  await expect(pannello).toBeHidden();

  await apriImpostazioni(page);
  await page.locator('#menu-deviazioni').click();
  pannello = page.locator('#pannello-deviazioni');
  await expect(pannello).toBeVisible();
  await expect(pannello).toContainText('Linea 29 deviata per lavori.');
  await verificaAccessibilita(page, 'pannello Deviazioni');
  await pannello.locator('.impostazioni-testa button').click();
  await expect(pannello).toBeHidden();

  await apriImpostazioni(page);
  await page.locator('#menu-stato-servizio').click();
  pannello = page.locator('#pannello-stato-servizio');
  await expect(pannello).toBeVisible();
  await expect(pannello.locator('.esito').first()).toBeVisible({ timeout: 15000 });
  await verificaAccessibilita(page, 'pannello Stato del servizio');
  await pannello.locator('.impostazioni-testa button').click();
  await expect(pannello).toBeHidden();

  await apriImpostazioni(page);
  await page.locator('#menu-avvisi-prova').click();
  const avviso = page.locator('#avviso-visivo');
  await expect(avviso).toBeVisible();
  await verificaAccessibilita(page, 'avviso visivo');
  await page.locator('#avviso-visivo-ok').click();
  await expect(avviso).toBeHidden();
});

test('tema scuro e alto contrasto: nessuna violazione automatica su home e fermata', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await reteLocale(page);
  await conOnboardingVisto(page);
  await page.addInitScript(() => {
    try {
      localStorage.setItem('tperzc_tema_v1', 'scuro');
      localStorage.setItem('tperzc_alto_contrasto_v1', 'alto');
    } catch (errore) { /* nulla */ }
  });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'scuro');
  await expect(page.locator('html')).toHaveAttribute('data-contrasto', 'alto');
  await expect(page.locator('#avvio')).toBeHidden({ timeout: 15000 });
  await expect(page.locator('.home-tabs')).toBeVisible();
  await verificaAccessibilita(page, 'home scuro alto contrasto');
  await page.goto('/?fermata=2');
  await expect(page.locator('#avvio')).toBeHidden({ timeout: 15000 });
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#vista-orari .arrivo-item .arrivo').first()).toBeVisible({ timeout: 15000 });
  await verificaAccessibilita(page, 'fermata scuro alto contrasto');
});
