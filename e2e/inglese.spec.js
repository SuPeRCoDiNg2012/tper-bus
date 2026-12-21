'use strict';

/* Traduzione inglese: Impostazioni, pannelli, fermata, linea e percorso.
 * La rete esterna è chiusa come negli altri test e2e; i contenuti TPER
 * (notizie, deviazioni) restano in italiano perché sono dati esterni. */

const { test, expect } = require('@playwright/test');

const ORIGINE = 'http://127.0.0.1:' + Number(process.env.PORTA_E2E || 8124);

function oraTra(minuti) {
  const d = new Date(Date.now() + minuti * 60000);
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

async function inInglese(page) {
  await page.addInitScript(() => {
    try {
      if (!localStorage.getItem('tperzc_lingua_v1')) localStorage.setItem('tperzc_lingua_v1', 'en');
      localStorage.setItem('tperzc_onboarding_visto_v1', '1');
      // La versione dati resta ferma: il controllo in sottofondo non deve
      // ricalcolare le viste con un dataset diverso durante il test.
      localStorage.setItem('tperzc_versione_dati_v1', 'prova-stabile');
    } catch (errore) { /* nulla */ }
  });
}

async function senzaRete(page, opzioni) {
  await inInglese(page);
  const conHellobus = !!(opzioni && (opzioni.hellobus || opzioni.hellobusRisposta));
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(ORIGINE)) return route.continue();
    if (conHellobus && (url.includes('hellobus') || url.includes('tper.it'))) {
      const body = typeof opzioni.hellobusRisposta === 'function'
        ? opzioni.hellobusRisposta(url)
        : 'TperHellobus: 25 DaSatellite ' + oraTra(4) + ' (Bus 4242), 27 Previsto ' + oraTra(11);
      return route.fulfill({ status: 200, contentType: 'text/plain; charset=utf-8', body: body });
    }
    return route.abort();
  });
  await page.route('**/data/versione.json*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ schema: 1, versione: 'prova-stabile', conteggi: null })
  }));
}

// Fissa l'orologio del browser a fine 2026: lo stato dei dati deve risultare
// vecchio senza dipendere dal giorno in cui gira la suite.
async function datiVecchi(page) {
  await page.addInitScript(() => {
    const Originale = Date;
    const istante = Date.UTC(2026, 11, 31, 10, 0, 0);
    class Orologio extends Originale {
      constructor(...argomenti) {
        if (argomenti.length) super(...argomenti);
        else super(istante);
      }
      static now() { return istante; }
    }
    window.Date = Orologio;
  });
}

async function chiudiOnboarding(page) {
  const onboarding = page.locator('#onboarding');
  try {
    await onboarding.waitFor({ state: 'visible', timeout: 3000 });
  } catch (errore) {
    return;
  }
  const inizia = page.getByRole('button', { name: /Inizia|Start/ });
  await inizia.first().click();
  await expect(onboarding).toBeHidden();
}

async function apriImpostazioni(page) {
  await page.locator('#btn-menu').click();
  await page.locator('#menu-impostazioni').click();
  await expect(page.locator('#impostazioni')).toBeVisible();
}

async function percorsoFisso(page) {
  await page.addInitScript(() => {
    const originale = Date;
    const adesso = new originale(2026, 10, 28, 9, 0, 0).getTime();
    class Orologio extends originale {
      constructor(...argomenti) {
        if (argomenti.length) super(...argomenti);
        else super(adesso);
      }
      static now() { return adesso; }
    }
    window.Date = Orologio;
    // Il tempo ufficiale non deve farsi correggere dall'header Date del server
    // di prova: qui l'orologio è fermo al 28 novembre 2026 alle 09:00.
    let tempoFisso = null;
    Object.defineProperty(window, 'Tempo', {
      configurable: true,
      get() { return tempoFisso; },
      set(valore) {
        if (valore && typeof valore === 'object') {
          try { valore.aggiornaDaRisposta = () => null; } catch (errore) { /* nulla */ }
        }
        tempoFisso = valore;
      }
    });
    const tappe = [
      { tipo: 3, linea: '25', da: '10002', a: '1', partenza: 32700, arrivo: 33020, fermate: 3, attesa: 0, camminoPrima: null, forma: 0 },
      { tipo: 3, linea: '27', da: '1', a: '4305', partenza: 33262, arrivo: 34000, fermate: 2, attesa: 242, camminoPrima: null, forma: 0 }
    ];
    const base = {
      richiesta: 9 * 3600,
      partenza: tappe[0].partenza,
      arrivo: tappe[tappe.length - 1].arrivo,
      cambi: Math.max(0, tappe.length - 1),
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

test('con la lingua inglese Impostazioni è tradotta in ogni sezione @smoke', async ({ page }) => {
  await senzaRete(page);
  await page.goto('/');
  await chiudiOnboarding(page);
  await apriImpostazioni(page);
  const box = page.locator('#impostazioni');
  await box.locator('details').evaluateAll((ds) => ds.forEach((d) => { d.open = true; }));

  // Intestazioni e sezioni.
  for (const testo of [
    'Settings', 'Notifications and reminders', 'Notifications', 'Push quiet hours',
    'Send a test notification', 'Delay alerts', 'Every weekday', 'Urban pass',
    'Show fare zone boundaries', 'Visual alerts and vibration', 'Test an alert',
    'Appearance', 'Text size', 'Dark theme', 'High contrast', 'Readable fonts', 'Simple mode',
    'Map', '3D view', 'Map legend', 'Bus stop', 'Train stop', 'Selected stop', 'Your location',
    'Offline map', 'Save the visible area', 'Service', 'Update data', 'Service status',
    'TPER news', 'Diversions', 'Your data', 'What the app knows about you',
    'Export my data', 'Import a backup', 'App', 'Redo initial setup', 'Report an issue',
    'Frequently asked questions', 'Call 112', 'About and data sources', 'Real time', 'Data',
    'Open tper.it', 'Privacy', 'Privacy policy', 'Delete all data', 'Unofficial app'
  ]) {
    await expect(box).toContainText(testo);
  }
  // Il contesto distingue «Da» e «A» dalle linee chiamate A.
  const silenzio = box.locator('.push-silenzio-campo');
  await expect(silenzio.nth(0).locator('span').first()).toHaveText('From');
  await expect(silenzio.nth(1).locator('span').first()).toHaveText('To');
  await expect(box).toContainText('Automatic pushes stay quiet from 23:00–06:00. The last bus and the weekday reminder still arrive.');
  // La data dei dati resta «Data» (non ritradotta in «Date» dall'observer).
  await expect(box.locator('#menu-info-corpo h3').filter({ hasText: /^Data$/ })).toHaveCount(1);
  await expect(box).toContainText('Stops updated on');

  // Attributi tradotti.
  await expect(page.locator('#impostazioni-indietro')).toHaveAttribute('aria-label', 'Back to menu');
  await expect(page.locator('#impostazioni-chiudi')).toHaveAttribute('aria-label', 'Close settings');
  await expect(page.locator('#menu-push-silenzio-da')).toHaveAttribute('aria-label', 'Start of push quiet hours');
  await expect(page.locator('#menu-push-silenzio-a')).toHaveAttribute('aria-label', 'End of push quiet hours');

  // Niente italiano residuo nelle sezioni principali.
  for (const italiano of [
    'Notifiche', 'Silenzio dei push', 'Aspetto', 'Legenda della mappa', 'Mappa offline',
    'Servizio', 'I tuoi dati', 'Informazioni e fonti', 'Tempo reale', 'Elimina tutti i dati'
  ]) {
    await expect(box).not.toContainText(italiano);
  }
});

test('con la lingua inglese FAQ, dati, notizie, deviazioni e stato servizio sono tradotti @smoke', async ({ page }) => {
  await senzaRete(page);
  await page.route('**/data/notizie.json*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      schema: 1,
      aggiornato: '2026-12-10',
      fonti: [],
      notizie: [{
        id: 'prova-en',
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
        title: 'Bologna - chiusura di prova ...',
        link: 'https://t.me/TperInfoViabilita/999',
        isoDate: '2026-12-10T10:00:00+00:00',
        contentSnippet: 'Linea 29 deviata per lavori.',
        sourceTitle: 'Telegram'
      }]
    })
  }));
  await page.goto('/');
  await chiudiOnboarding(page);

  // FAQ: traduzione e ricerca nel testo mostrato in inglese (e anche in italiano).
  await apriImpostazioni(page);
  await page.locator('#menu-faq').click();
  const faq = page.locator('#pannello-faq');
  await expect(faq).toBeVisible();
  await expect(faq).toContainText('Frequently asked questions');
  await expect(faq).toContainText('Is the app official TPER?');
  await expect(faq).toContainText('How do I change language or text size?');
  await expect(faq.locator('#faq-cerca')).toHaveAttribute('placeholder', 'Search questions');
  await faq.locator('#faq-cerca').fill('scooters');
  await expect(faq.locator('[data-voce]:not([hidden])')).toHaveCount(1);
  await expect(faq.locator('[data-voce]:not([hidden])')).toContainText('Why are there no scooters or taxis?');
  await faq.locator('#faq-cerca').fill('ufficiale');
  await expect(faq.locator('[data-voce]:not([hidden])')).toHaveCount(1);
  await expect(faq.locator('[data-voce]:not([hidden])')).toContainText('Is the app official TPER?');
  await expect(faq.locator('.impostazioni-testa button')).toHaveAttribute('aria-label', 'Close');
  await faq.locator('.impostazioni-testa button').click();
  await expect(faq).toBeHidden();

  // I tuoi dati: chiavi locali, pulsanti e conferma nativa in inglese.
  await page.evaluate(() => localStorage.setItem('tperzc_prova_v1', 'prova'));
  await apriImpostazioni(page);
  await page.locator('#menu-dati').click();
  const dati = page.locator('#pannello-dati');
  await expect(dati).toBeVisible();
  await expect(dati).toContainText('Your data');
  await expect(dati).toContainText('Export (JSON)');
  await expect(dati).toContainText('Delete everything');
  await expect(dati).toContainText('tperzc_prova_v1');
  await expect(dati).toContainText('Deleting removes favourites, trips and settings from this phone');
  let conferma = '';
  page.once('dialog', async (dialogo) => {
    conferma = dialogo.message();
    await dialogo.dismiss();
  });
  await page.locator('#dati-cancella').click();
  await expect.poll(() => conferma).toContain('Delete all data saved on this phone?');
  await dati.locator('.impostazioni-testa button').click();
  await expect(dati).toBeHidden();

  // Notizie TPER: interfaccia in inglese, contenuto TPER in italiano.
  await apriImpostazioni(page);
  await page.locator('#menu-notizie').click();
  const notizie = page.locator('#pannello-notizie');
  await expect(notizie).toBeVisible();
  await expect(notizie).toContainText('TPER news');
  await expect(notizie).toContainText('All cities');
  await expect(notizie).toContainText('Updated on 10 Dec 2026');
  await expect(notizie).toContainText('9 Dec 2026');
  await expect(notizie).toContainText('Una notizia di prova');
  await expect(notizie.locator('.avvisi-cerca')).toHaveAttribute('placeholder', 'Search street, line or neighbourhood');
  await expect(notizie.locator('[data-ascolta]').first()).toHaveAttribute('aria-label', 'Listen to this item');
  await expect(notizie).not.toContainText('Tutte le città');
  await expect(notizie).not.toContainText('Aggiornate al');
  await notizie.locator('.impostazioni-testa button').click();
  await expect(notizie).toBeHidden();

  // Deviazioni: stessa regola, contenuti TPER invariati.
  await apriImpostazioni(page);
  await page.locator('#menu-deviazioni').click();
  const deviazioni = page.locator('#pannello-deviazioni');
  await expect(deviazioni).toBeVisible();
  await expect(deviazioni).toContainText('Diversions and updates');
  await expect(deviazioni).toContainText('All cities');
  await expect(deviazioni).toContainText('Bologna - chiusura di prova…');
  await expect(deviazioni).toContainText('Linea 29 deviata per lavori.');
  await expect(deviazioni.locator('[data-ascolta]').first()).toHaveAttribute('aria-label', 'Listen to this item');
  await deviazioni.locator('.impostazioni-testa button').click();
  await expect(deviazioni).toBeHidden();

  // Stato del servizio: nomi, esiti e nota finale tradotti.
  await apriImpostazioni(page);
  await page.locator('#menu-stato-servizio').click();
  const stato = page.locator('#pannello-stato-servizio');
  await expect(stato).toContainText('Service status');
  await expect(stato.locator('.stato-servizio li').first()).toBeVisible({ timeout: 15000 });
  await expect(stato).toContainText('Live bus times (HelloBus)');
  await expect(stato).toContainText('Walking routes (Valhalla)');
  await expect(stato).toContainText('If a service is offline, timetable times, routes and saved data remain.');
  await expect(stato).not.toContainText('Orari in tempo reale');
  await expect(stato).not.toContainText('Percorsi a piedi');
  await expect(stato).not.toContainText('irraggiungibile');
});

test('con la lingua inglese fermata e linea sono tradotte @smoke', async ({ page }) => {
  await senzaRete(page, { hellobus: true });
  await page.goto('/?fermata=100');
  const orari = page.locator('#vista-orari');
  await expect(orari).toBeVisible();
  await expect(orari).toContainText('Piazza Maggiore');
  await expect(orari).toContainText('Directions');
  await expect(orari).toContainText('Stop accessibility');
  await expect(orari).toContainText('No verified accessibility data for this stop.');
  await expect(orari).toContainText('Community reports are not verified by the operator');
  await expect(orari.locator('.fonte-riga, .linee-speciali')).toHaveCount(0);

  // Etichette ARIA delle righe e dei comandi della fermata.
  const riga25 = orari.locator('.arrivo-item .arrivo[aria-label^="Line 25,"]').first();
  await expect(riga25).toBeVisible({ timeout: 20000 });
  await expect(riga25).toHaveAttribute('aria-label', /^Line 25, .*live/);
  await expect(orari.locator('[aria-label="Filter by line"]').first()).toBeVisible();
  await expect(orari.locator('[aria-label^="Notify me 2 minutes before for line "]').first()).toBeVisible();
  await expect(orari).not.toContainText('Last update');
  await expect(orari).not.toContainText('Lines without times');

  for (const italiano of ['In tempo reale', 'Orario previsto', 'Ultimo dato', 'Linee senza orari', 'Accessibilità della fermata']) {
    await expect(orari).not.toContainText(italiano);
  }

  // Filtrando una linea, la scorciatoia agli orari è tradotta.
  const chipLinea = orari.locator('.chips-linea .chip-filtro[data-linea]:not([data-linea=""])').first();
  const nomeLinea = await chipLinea.getAttribute('data-linea');
  await chipLinea.click();
  await expect(orari.locator('[data-azione="orari-linea"]')).toContainText('Times for line ' + nomeLinea);

  // Vista linea aperta da URL.
  await page.goto('/?linea=30');
  const linea = page.locator('#vista-linea');
  await expect(linea).toBeVisible({ timeout: 20000 });
  await expect(linea).toContainText(/Every \d+–\d+ min/);
  await expect(linea).toContainText(/Service running today · last bus \d{2}:\d{2}/);
  await expect(linea).toContainText('Show on map');
  await expect(linea).toContainText('Times');
  await expect(linea.locator('[aria-label="Line direction"]')).toBeVisible();
  await expect(linea.locator('.linea-affidabilita, .linea-stato-dati')).toHaveCount(0);
  for (const italiano of ['Affidabilità', 'Storico ancora breve', 'Servizio attivo oggi']) {
    await expect(linea).not.toContainText(italiano);
  }
});

test('con la lingua inglese i cantieri attivi vicini alla fermata sono tradotti @smoke', async ({ page }) => {
  await senzaRete(page, { hellobus: true });
  await page.route('**/data/cantieri.json*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      schema: 1,
      fonte: 'Comune di Bologna — Lavori pubblici',
      fonteUrl: 'https://example.test/cantieri',
      aggiornato: '2026-12-21',
      cantieri: [{
        id: 'en-1', lat: 44.4946, lon: 11.343674, indirizzo: 'VIA DI PROVA', quartiere: 'Santo Stefano',
        stato: 'In corso', misura: 'Senso unico alternato', descrizione: '', note: '',
        inizio: '2020-01-01', fine: '2030-12-31'
      }]
    })
  }));
  await page.goto('/?fermata=100');
  const sezione = page.locator('#pannello-fermata-cantieri');
  await expect(sezione).toBeVisible({ timeout: 20000 });
  await expect(sezione).toContainText('Nearby active roadworks');
  await expect(sezione).toContainText('VIA DI PROVA');
  await expect(sezione).toContainText('Senso unico alternato');
  await expect(sezione).toContainText('until 31/12/2030');
  await expect(sezione).not.toContainText('Cantieri attivi vicini');
  await expect(sezione).not.toContainText('fino al');
});

test('con la lingua inglese percorso e dettaglio sono tradotti @smoke', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page);
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.riepilogo')).toBeVisible({ timeout: 20000 });
  const box = page.locator('#vista-percorso');
  for (const testo of [
    'Departure Today 09:00', '22 min · €2.30', '09:05 → 09:26', 'Urban area 501',
    'Bologna urban area', 'Urban ticket', '1 change', 'Recommended', 'Start', 'Details',
    'Save as weekday trip', 'By bike', '10 km · estimate'
  ]) {
    await expect(box).toContainText(testo);
  }
  await expect(box.locator('.opzioni')).toHaveAttribute('aria-label', 'Trip options');
  await expect(box.locator('[data-azione="filtri-viaggio"]')).toHaveAttribute('aria-label', 'Trip options');
  await expect(box.locator('[aria-label="Reverse and plan the return"]')).toBeVisible();
  await expect(box.locator('[aria-label^="Option 1: from 09:05 to 09:26, 22 minutes, line 25, then line 27, 1 change, recommended"]')).toHaveCount(1);
  await expect(box.locator('[aria-label="Route fare zones: 501, 500"]')).toBeVisible();
  await expect(box.locator('[aria-label="By bike, 36 minutes, 10 km"]')).toHaveCount(1);
  await expect(box.locator('[aria-label="Share route, date and time"]')).toBeVisible();
  for (const italiano of ['Partenza', 'Arrivo', 'Consigliata', 'Salva come viaggio feriale', 'A piedi']) {
    await expect(box).not.toContainText(italiano);
  }

  // Finestra data e ora: Partenza e Arrivo tradotti nel contesto giusto.
  await page.locator('#btn-quando').click();
  const modale = page.locator('#quando-modale');
  await expect(modale).toBeVisible();
  await expect(modale.locator('[data-qm-modo="partenza"]')).toContainText('Departure');
  await expect(modale.locator('[data-qm-modo="arrivo"]')).toContainText('Arrival');
  await expect(modale.locator('#qm-chiudi')).toHaveAttribute('aria-label', 'Close date and time');
  await modale.locator('#qm-chiudi').click();
  await expect(modale).toBeHidden();

  // Dettaglio del viaggio aperto come farebbe una persona.
  await page.locator('#vista-risultato [data-azione="dettagli"]').first().click();
  const dettaglio = page.locator('#vista-risultato .dettaglio');
  await expect(dettaglio).toBeVisible({ timeout: 20000 });
  await expect(box).toContainText('All options');
  for (const testo of [
    '1 zone · Bologna urban area', 'I have validated it', 'I have the urban pass',
    'Is the pass better for you?', 'Trips per week', 'Monthly pass (€)', 'Scheduled time',
    'Change · 4 min', '3 stops', 'The ramp belongs to the vehicle, not the stop'
  ]) {
    await expect(box).toContainText(testo);
  }
  await expect(box.locator('[aria-label="Open Roger (official channel)"]')).toHaveCount(1);
  for (const italiano of ['Orario previsto', 'Cambio ·', 'Pedana non dichiarata']) {
    await expect(dettaglio).not.toContainText(italiano);
  }
});

test('con la lingua inglese onboarding, home e toast sono tradotti', async ({ page }) => {
  await senzaRete(page);
  await page.addInitScript(() => {
    try {
      if (!sessionStorage.getItem('prova-onboarding-aperto')) {
        localStorage.removeItem('tperzc_onboarding_visto_v1');
        sessionStorage.setItem('prova-onboarding-aperto', '1');
      }
    } catch (errore) { /* nulla */ }
  });
  await page.goto('/');
  const onboarding = page.locator('#onboarding');
  await expect(onboarding).toBeVisible();
  await expect(onboarding).toContainText('Initial setup');
  await expect(onboarding).toContainText('How do you want to start?');
  await expect(onboarding).toContainText('Start now');
  await expect(onboarding).toContainText('Essential profile: you can turn everything on later.');
  await expect(onboarding).toContainText('Recommended');
  await expect(onboarding.locator('[data-ob-profilo="diretto"]')).toContainText('Start now');
  await expect(onboarding.locator('[data-ob-profilo="personalizza"]')).toContainText('Customise');
  await expect(onboarding).toHaveAttribute('aria-modal', 'true');
  await expect.poll(() => page.evaluate(() =>
    document.getElementById('onboarding').contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Shift+Tab');
  expect(await page.evaluate(() =>
    document.getElementById('onboarding').contains(document.activeElement))).toBe(true);

  await onboarding.getByRole('button', { name: /Customise/ }).click();
  await expect(onboarding).toContainText('What do you need?');
  await expect(onboarding).toContainText('Sight');
  await expect(onboarding).toContainText('Optional voice');
  await expect(onboarding).toContainText('Accessibility');
  await expect(onboarding).toContainText('Focus');
  await onboarding.locator('[data-ob-bisogno="vista"]').check();
  await onboarding.getByRole('button', { name: 'Next' }).click();
  await expect(onboarding).toContainText('See better');
  await expect(onboarding).toContainText('Text size');
  await expect(onboarding).toContainText('High contrast');
  await expect(onboarding).toContainText('Readable fonts');
  await expect(onboarding).toContainText('Dark theme');
  await onboarding.getByRole('button', { name: 'Next' }).click();
  await expect(onboarding).toContainText('All set');
  await expect(onboarding).toContainText('Profile');
  await expect(onboarding).toContainText('Choices');
  await onboarding.getByRole('button', { name: 'Start' }).click();
  await expect(onboarding).toBeHidden();
  await expect(page.locator('#riga-stato')).toContainText('Setup saved');

  // Home: linguette, «Vedi tutte» e stato dei dati.
  const sheet = page.locator('#sheet');
  const tabRecenti = sheet.getByRole('tab', { name: 'Recent' });
  const tabVicine = sheet.getByRole('tab', { name: 'Nearby' });
  await expect(tabRecenti).toBeVisible();
  await expect(tabVicine).toBeVisible();
  await expect(sheet.getByRole('button', { name: /See all/ })).toBeVisible();
  await expect(sheet.locator('.home-tabs')).toHaveAttribute('aria-label', 'Stops and trips');
  const attiva = sheet.locator('.home-tab[aria-selected="true"]');
  const idIniziale = await attiva.getAttribute('id');
  await attiva.focus();
  await page.keyboard.press('ArrowRight');
  const attivaDopo = sheet.locator('.home-tab[aria-selected="true"]');
  await expect(attivaDopo).toBeFocused();
  expect(await attivaDopo.getAttribute('id')).not.toBe(idIniziale);
  await expect(sheet.locator('#home-pannello')).toHaveAttribute(
    'aria-labelledby', await attivaDopo.getAttribute('id'));
  await expect(sheet).not.toContainText('Data as of');
  await expect(sheet).not.toContainText('Try again');

  // Senza rete la pillola in barra resta tradotta.
  await page.context().setOffline(true);
  await page.evaluate(() => window.dispatchEvent(new Event('offline')));
  await expect(page.locator('#pill-offline')).toHaveText('Offline');
  await page.context().setOffline(false);
  await page.evaluate(() => window.dispatchEvent(new Event('online')));

  // Fermata senza rete: nessuna età o data dei dati in inglese.
  await page.goto('/?fermata=100');
  const orari = page.locator('#vista-orari');
  await expect(orari).toBeVisible({ timeout: 20000 });
  await expect(orari.locator('.fonte-riga')).toHaveCount(0);
  await expect(orari).not.toContainText('Last update');
  await expect(orari).not.toContainText('Data from');
});

test('con la lingua inglese la proposta push e il changelog sono tradotti', async ({ page }) => {
  await senzaRete(page);
  await page.addInitScript(() => {
    try {
      localStorage.setItem('tperzc_fermate_aperte_v1', JSON.stringify({ '100': 5 }));
      localStorage.removeItem('tperzc_push_proposto_v1');
    } catch (errore) { /* nulla */ }
  });
  await page.goto('/?fermata=100');
  const proposta = page.locator('#proposta-push');
  await expect(proposta).toBeVisible({ timeout: 15000 });
  await expect(proposta).toContainText('Shall I tell you when the bus is about to come, even with the app closed?');
  await expect(proposta.getByRole('button', { name: 'Turn on' })).toBeVisible();
  await expect(proposta.getByRole('button', { name: 'Not now' })).toBeVisible();
  await expect.poll(() => page.evaluate(() =>
    document.getElementById('proposta-push').contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(proposta).toBeHidden();

  // Changelog bilingue come le pagine legali.
  await page.goto('/changelog.html');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('div.en h1')).toHaveText('Changelog');
  await expect(page.locator('div.en')).toBeVisible();
  await expect(page.locator('div.it')).toBeHidden();
  await expect(page.locator('p.nota.en')).toContainText('All changes from the start');
  await expect(page.locator('footer.en')).toContainText('Terms');
  await expect(page.locator('footer.it')).toBeHidden();
  await page.locator('[data-lang-switch="it"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'it');
  await expect(page.locator('div.it h1')).toHaveText('Changelog');
  await expect(page.locator('div.en')).toBeHidden();
  await expect(page.locator('p.nota.it')).toContainText('Tutte le modifiche dall\'inizio');
  await expect(page.locator('footer.it')).toContainText('Termini');
});
