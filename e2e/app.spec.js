'use strict';

/* Test end-to-end di Muovi Bologna.
 *
 * Scelta di fondo: la rete esterna è chiusa. Mappa, HelloBus e Nominatim
 * rispondono solo se li intercettiamo noi, altrimenti la richiesta viene
 * annullata. Un test che dipende dal wifi di turno non dice se l'app è rotta.
 */

const { test, expect } = require('@playwright/test');
const assert = require('node:assert/strict');

const ORIGINE = 'http://127.0.0.1:' + Number(process.env.PORTA_E2E || 8124);

function oraTra(minuti) {
  const d = new Date(Date.now() + minuti * 60000);
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

// Chromium nei test ha la lingua inglese, quindi l'app partirebbe tradotta:
// qui la lingua è fissata, tranne nel test che verifica proprio quello.
async function inItaliano(page) {
  // L'onboarding è già stato visto: senza, il dialogo copre la mappa per i
  // primi secondi e intercetta i clic destinati ai comandi sotto.
  await page.addInitScript(() => {
    try {
      localStorage.setItem('tperzc_lingua_v1', 'it');
      localStorage.setItem('tperzc_onboarding_visto_v1', '1');
    } catch (errore) { /* nulla */ }
  });
}

async function senzaRete(page, opzioni) {
  if (!opzioni || !opzioni.inglese) await inItaliano(page);
  const conHellobus = !!(opzioni && (opzioni.hellobus || opzioni.hellobusRisposta));
  const conMex = !!(opzioni && opzioni.mex);
  const conTreni = !!(opzioni && opzioni.treni);
  const conTreniStazione = !!(opzioni && opzioni.treniStazione);
  await page.route('**/*', async (route) => {
    const url = route.request().url();
    if (opzioni && opzioni.pushStub && url.endsWith('/app.min.js')) {
      // Il motore è un bundle unico: si modifica dopo il caricamento, così
      // window.Push è lo stesso oggetto che app.js ha importato.
      const risposta = await route.fetch();
      const stub = [
        'Object.defineProperty(window, "Notification", { value: { permission: "granted", requestPermission: function () { return Promise.resolve("granted"); } } });',
        'Object.assign(window.Push, {',
        '  configurato: function () { return true; },',
        '  supportato: function () { return true; },',
        '  attivo: function () { return true; },',
        '  stato: function () { return Promise.resolve({ iscritto: true, consegne: 2, ultimoInvio: Date.now() - 60000, ultimoErrore: null, promemoria: 1 }); },',
        '  prova: function () { window.__provePush = (window.__provePush || 0) + 1; return Promise.resolve({ esito: "ok", stato: 201 }); }',
        '});'
      ].join('\n');
      return route.fulfill({
        status: 200,
        contentType: 'text/javascript',
        body: (await risposta.text()) + '\n' + stub
      });
    }
    if (url.startsWith(ORIGINE)) return route.continue();
    if (conTreni && url.includes('proxy.busone.app/trenitalia/gtfs-rt/trip-updates.json')) {
      const quando = new Date();
      const epoch = (ore, minuti) => Math.floor(new Date(quando.getFullYear(),
        quando.getMonth(), quando.getDate(), ore, minuti, 0).getTime() / 1000);
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          entity: [{
            tripUpdate: {
              trip: { tripId: 'REG 1234' },
              stopTimeUpdate: [
                {
                  stopId: '05043:platform:1',
                  // In GTFS-RT `time` è l'orario previsto assoluto: tabella 09:05 + 5 min di ritardo.
                  departure: { time: epoch(9, 5) + 300, delay: 300 },
                  arrival: { time: epoch(9, 5) + 300, delay: 300 }
                },
                {
                  stopId: '05054',
                  departure: { time: epoch(9, 35) + 300, delay: 300 },
                  arrival: { time: epoch(9, 35) + 300, delay: 300 }
                }
              ]
            }
          }]
        })
      });
    }
    if (conTreniStazione && url.includes('/treni-stazione')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          stazione: 'S05043',
          treni: [
            { categoria: 'FR', destinazione: 'ROMA TERMINI', orario: Date.now() + 10 * 60000, ritardo: 5, cancellato: false },
            { categoria: 'REG', destinazione: 'MILANO CENTRALE', orario: Date.now() + 20 * 60000, ritardo: 0, cancellato: false }
          ]
        })
      });
    }
    if (conMex && url.includes('pmconnect.marconiexpress.it/api/v1/TrainsInformations')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          lastUpdate: new Date().toISOString(),
          details: [
            {
              outOfService: false, forcedOutOfService: false, lastUpdateTooOld: false,
              nextStopsInformations: [
                { nextStop: 'FS', estimatedTimeForNextStop: '00:01:30' },
                { nextStop: 'BLQ', estimatedTimeForNextStop: '00:08:00' }
              ]
            },
            {
              outOfService: false, forcedOutOfService: false, lastUpdateTooOld: false,
              nextStopsInformations: [
                { nextStop: 'FS', estimatedTimeForNextStop: '00:05:00' },
                { nextStop: 'BLQ', estimatedTimeForNextStop: '00:02:20' }
              ]
            }
          ]
        })
      });
    }
    if (conHellobus && (url.includes('hellobus') || url.includes('tper.it'))) {
      // Una risposta su misura serve al test dei cambi a rischio: deve
      // arrivare proprio per la linea e la fermata della corsa da ritardare.
      const body = typeof opzioni.hellobusRisposta === 'function'
        ? opzioni.hellobusRisposta(url)
        : 'TperHellobus: 20 DaSatellite ' + oraTra(4) + ' (Bus 4242), 21 Previsto ' + oraTra(11);
      return route.fulfill({
        status: 200,
        contentType: 'text/plain; charset=utf-8',
        body: body
      });
    }
    return route.abort();
  });
}

// La ricerca delle linee e dei servizi stagionali dipende da due caricamenti
// in sottofondo: aspetta che siano pronti prima di scrivere nel campo, così
// il risultato non dipende dalla velocità del disco o della macchina.
async function attendiLineeRicerca(page) {
  await page.waitForFunction(() => window.TPERRouting &&
    typeof window.TPERRouting.disponibile === 'function' &&
    window.TPERRouting.disponibile(), null, { timeout: 20000 });
  await page.waitForFunction(() => {
    try { return !!localStorage.getItem('tperzc_servizi_speciali_v1'); } catch (errore) { return false; }
  }, null, { timeout: 20000 });
}

// Fissa l'orologio del browser a fine 2026: i test sullo stato dei dati
// devono vedere il dataset come «non aggiornato» senza dipendere dal giorno
// in cui gira la suite.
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

// L'onboarding è un dialogo a tutto schermo: se resta aperto intercetta i clic.
// Il primo test lo lascia comparire di proposito, quindi qui si aspetta che
// arrivi invece di guardare una volta sola.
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

// Le impostazioni non stanno più nel menu: un tasto solo le apre.
async function apriImpostazioni(page) {
  // Il menu è sempre il tasto sinistro.
  await page.locator('#btn-menu').click();
  await page.locator('#menu-impostazioni').click();
  await expect(page.locator('#impostazioni')).toBeVisible();
}

// Servizio, notizie e deviazioni stanno nel menu ad hamburger.
async function apriMenu(page) {
  await page.locator('#btn-menu').click();
  await expect(page.locator('#drawer')).toBeVisible();
}

test('il primo avvio propone profilo predefinito o personalizzato e «Inizia subito» lo chiude @smoke', async ({ page }) => {
  await senzaRete(page);
  await page.addInitScript(() => {
    try {
      localStorage.clear();
      localStorage.setItem('tperzc_lingua_v1', 'it');
    } catch (errore) { /* storage negato */ }
  });
  await page.goto('/');
  await expect(page.locator('#onboarding')).toBeVisible({ timeout: 15000 });
  await expect(page.locator('.ob-slide')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Come vuoi iniziare?' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Inizia subito' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Personalizza' })).toBeVisible();
  await page.getByRole('button', { name: 'Inizia subito' }).click();
  await expect(page.locator('#onboarding')).toBeHidden();
  const stato = await page.evaluate(() => ({
    onboarding: localStorage.getItem('tperzc_onboarding_visto_v1'),
    testo: localStorage.getItem('tperzc_testo_v1'),
    voce: localStorage.getItem('tperzc_voce_navigazione_v1'),
    accessibilita: localStorage.getItem('tperzc_accessibilita_v1'),
    semplice: localStorage.getItem('tperzc_semplice_v1')
  }));
  assert.deepEqual(stato, {
    onboarding: '1',
    testo: 'normale',
    voce: '0',
    accessibilita: '0',
    semplice: 'no'
  });
});

test('«Personalizza» chiede vista, voce facoltativa, accessibilità e concentrazione e applica le scelte @smoke', async ({ page }) => {
  await senzaRete(page);
  await page.addInitScript(() => {
    try {
      localStorage.clear();
      localStorage.setItem('tperzc_lingua_v1', 'it');
    } catch (errore) { /* storage negato */ }
  });
  await page.goto('/');
  await expect(page.locator('#onboarding')).toBeVisible({ timeout: 15000 });
  await page.getByRole('button', { name: 'Personalizza' }).click();
  await expect(page.getByRole('heading', { name: 'Di cosa hai bisogno?' })).toBeVisible();
  await expect(page.getByRole('checkbox', { name: /^Vista/ })).toBeVisible();
  await expect(page.getByRole('checkbox', { name: /^Voce facoltativa/ })).toBeVisible();
  await expect(page.getByText('Legge ad alta voce i prossimi passi, se la attivi. Le informazioni restano sempre scritte.', { exact: true })).toBeVisible();
  await expect(page.getByRole('checkbox', { name: /^Accessibilità/ })).toBeVisible();
  await expect(page.getByRole('checkbox', { name: /^Concentrazione/ })).toBeVisible();
  await page.getByRole('checkbox', { name: /^Vista/ }).check();
  await page.getByRole('checkbox', { name: /^Accessibilità/ }).check();
  await page.getByRole('button', { name: 'Avanti' }).click();
  await expect(page.getByRole('heading', { name: 'Vedere meglio' })).toBeVisible();
  await page.locator('[data-ob-campo="testo"]').selectOption('grande');
  await page.locator('[data-ob-campo="contrasto"]').check();
  await page.getByRole('button', { name: 'Avanti' }).click();
  await expect(page.getByRole('heading', { name: 'Muoversi meglio' })).toBeVisible();
  await page.locator('[data-ob-campo="accessibilita"]').check();
  await page.locator('[data-ob-campo="menoCammino"]').check();
  await page.getByRole('button', { name: 'Avanti' }).click();
  await expect(page.getByRole('heading', { name: 'Tutto pronto' })).toBeVisible();
  await expect(page.getByText('Testo: Grande', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Inizia', exact: true }).click();
  await expect(page.locator('#onboarding')).toBeHidden();
  const stato = await page.evaluate(() => ({
    onboarding: localStorage.getItem('tperzc_onboarding_visto_v1'),
    testo: localStorage.getItem('tperzc_testo_v1'),
    contrasto: localStorage.getItem('tperzc_alto_contrasto_v1'),
    accessibilita: localStorage.getItem('tperzc_accessibilita_v1'),
    menoCammino: localStorage.getItem('tperzc_meno_cammino_v1'),
    voce: localStorage.getItem('tperzc_voce_v1')
  }));
  assert.deepEqual(stato, {
    onboarding: '1',
    testo: 'grande',
    contrasto: 'alto',
    accessibilita: '1',
    menoCammino: '1',
    voce: null
  });
  await expect(page.locator('html')).toHaveAttribute('data-testo', 'grande');
  await expect(page.locator('html')).toHaveAttribute('data-contrasto', 'alto');
});

test('il passo della voce è facoltativo e chiarisce che i testi restano scritti', async ({ page }) => {
  await senzaRete(page);
  await page.addInitScript(() => {
    try {
      localStorage.clear();
      localStorage.setItem('tperzc_lingua_v1', 'it');
    } catch (errore) { /* storage negato */ }
  });
  await page.goto('/');
  await expect(page.locator('#onboarding')).toBeVisible({ timeout: 15000 });
  await page.getByRole('button', { name: 'Personalizza' }).click();
  await page.getByRole('checkbox', { name: /^Voce facoltativa/ }).check();
  await page.getByRole('button', { name: 'Avanti' }).click();
  await expect(page.getByRole('heading', { name: 'Voce facoltativa' })).toBeVisible();
  await expect(page.getByText("La voce legge i prossimi passi. È un'opzione separata e facoltativa; non è pensata come soluzione per chi non sente.", { exact: true })).toBeVisible();
  await expect(page.getByText('Orari, fermate e avvisi restano sempre scritti e leggibili sullo schermo: la voce è in più.', { exact: true })).toBeVisible();
});

test('dalle Impostazioni si riapre il wizard e si può chiudere', async ({ page }) => {
  await senzaRete(page);
  await page.goto('/');
  await apriImpostazioni(page);
  await page.getByRole('button', { name: 'Rifai la configurazione iniziale' }).click();
  await expect(page.locator('#onboarding')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Come vuoi iniziare?' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Chiudi la configurazione' })).toBeVisible();
  await page.getByRole('button', { name: 'Chiudi la configurazione' }).click();
  await expect(page.locator('#onboarding')).toBeHidden();
  await expect(page.locator('#impostazioni')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Rifai la configurazione iniziale' })).toBeFocused();
});

test('«Personalizza» senza necessità applica il profilo minimale e spegne la voce', async ({ page }) => {
  await senzaRete(page);
  await page.addInitScript(() => {
    try {
      localStorage.clear();
      localStorage.setItem('tperzc_lingua_v1', 'it');
      localStorage.setItem('tperzc_voce_navigazione_v1', '1');
    } catch (errore) { /* storage negato */ }
  });
  await page.goto('/');
  await expect(page.locator('#onboarding')).toBeVisible({ timeout: 15000 });
  await page.getByRole('button', { name: 'Personalizza' }).click();
  await expect(page.getByRole('heading', { name: 'Di cosa hai bisogno?' })).toBeVisible();
  // Nessuna necessità: si prosegue fino al riepilogo senza selezionare nulla.
  await page.getByRole('button', { name: 'Avanti' }).click();
  await expect(page.getByRole('heading', { name: 'Tutto pronto' })).toBeVisible();
  await expect(page.getByText('Minimale', { exact: true })).toBeVisible();
  await expect(page.getByText('Nessuna', { exact: true })).toBeVisible();
  await expect(page.getByText('Profilo minimale: testo normale, voce spenta.', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Inizia', exact: true }).click();
  await expect(page.locator('#onboarding')).toBeHidden();
  const stato = await page.evaluate(() => ({
    onboarding: localStorage.getItem('tperzc_onboarding_visto_v1'),
    testo: localStorage.getItem('tperzc_testo_v1'),
    voce: localStorage.getItem('tperzc_voce_navigazione_v1'),
    accessibilita: localStorage.getItem('tperzc_accessibilita_v1'),
    menoCammino: localStorage.getItem('tperzc_meno_cammino_v1'),
    semplice: localStorage.getItem('tperzc_semplice_v1')
  }));
  assert.deepEqual(stato, {
    onboarding: '1',
    testo: 'normale',
    voce: '0',
    accessibilita: '0',
    menoCammino: '0',
    semplice: 'no'
  });
  await expect(page.locator('html')).toHaveAttribute('data-testo', 'normale');
  await expect(page.locator('html')).toHaveAttribute('data-semplice', '0');
});

test('gli orari si scaricano in sottofondo mentre l’app è ferma', async ({ page }) => {
  await senzaRete(page);
  await page.goto('/');
  // Nessuna fermata aperta e nessun tocco: il dataset deve arrivare da solo,
  // o il primo tap su un PIN aspetterebbe il download.
  await expect.poll(() => page.evaluate(() => typeof TPERRouting !== 'undefined' &&
    typeof TPERRouting.disponibile === 'function' && TPERRouting.disponibile()), {
    timeout: 25000
  }).toBe(true);
});

test('gli orari di una fermata mostrano le corse, senza etichette ripetute @smoke', async ({ page }) => {
  await senzaRete(page, { hellobus: true });
  await page.goto('/?fermata=100');
  const vista = page.locator('#vista-orari');
  await expect(vista).toBeVisible();
  // Il pannello si apre a metà schermo: la mappa con le linee resta scoperta.
  await expect(page.locator('#sheet')).toHaveAttribute('data-stato', 'meta');
  await expect(vista).toContainText('Piazza Maggiore');
  await expect(vista.locator('.arrivo-item').first()).toBeVisible();
  // Il test che conta: le righe non ripetono più «Orario programmato».
  await expect(vista).not.toContainText('Orario programmato');
  await expect(vista).not.toContainText('Direzione non disponibile');
});

test('la freccia da una fermata aperta da link torna al percorso @smoke', async ({ page }) => {
  await senzaRete(page);
  await page.goto('/?fermata=100');
  await expect(page.locator('#vista-orari')).toBeVisible();
  await page.locator('#btn-menu-destra').click();
  await expect(page.locator('#vista-percorso')).toBeVisible();
  await expect(page).not.toHaveURL(/fermata=/);
});

test('gli orari aperti da una fermata la salvano nei recenti e portano alla linea filtrata', async ({ page }) => {
  await senzaRete(page, { hellobus: true });
  await page.goto('/?fermata=2');
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
  // La fermata consultata solo per gli orari entra nei recenti della home.
  await expect.poll(() => page.evaluate(() => {
    try { return JSON.parse(localStorage.getItem('tperzc_recenti_v2') || '[]'); } catch (e) { return []; }
  })).toContain('2');
  // Filtrando una linea compare la scorciatoia ai suoi orari completi.
  const chip = page.locator('.chips-linea .chip-filtro[data-linea]:not([data-linea=""])').first();
  const base = await chip.getAttribute('data-linea');
  await chip.click();
  const scorciatoia = page.locator('[data-azione="orari-linea"]');
  await expect(scorciatoia).toContainText('Orari della linea ' + base);
  await scorciatoia.click();
  await expect(page.locator('#vista-linea')).toBeVisible();
  await expect(page.locator('#vista-linea .linea-contesto')).toBeVisible();
  // Riaprendo la home, la fermata è tra le recenti e riapre gli orari con un tocco.
  await page.goto('/');
  const recente = page.locator('#home-pannello [data-azione="home-fermata"]').first();
  await expect(recente).toBeVisible();
  await recente.click();
  await expect(page.locator('#vista-orari')).toBeVisible();
});

test('la riga della fermata ha icona, destinazione e tempo come un tabellone', async ({ page }) => {
  await senzaRete(page, { hellobus: true });
  await page.goto('/?fermata=2');
  const riga = page.locator('.arrivo-item').filter({
    has: page.locator('.badge-linea', { hasText: /^25$/ })
  }).first();
  await expect(riga).toBeVisible();
  await expect(riga.locator('.arrivo-mezzo svg')).toHaveCount(1);
  await expect(riga.locator('.arrivo-dest')).toBeVisible();
  const prima = page.locator('.lista-arrivi .arrivo-item').first();
  await expect(prima).toBeVisible();
  await expect(prima.locator('.arrivo-tempo')).toContainText(/min|ora|\d{2}:\d{2}/);
  await expect(riga.locator('.arrivo-tempo')).toContainText(/min|ora|\d{2}:\d{2}/);
});

test('la linea aperta da una fermata parte da lì e mostra le corse con gli orari', async ({ page }) => {
  await senzaRete(page, { hellobus: true });
  await page.goto('/?fermata=2');
  const riga = page.locator('.arrivo-item').filter({
    has: page.locator('.badge-linea', { hasText: /^25$/ })
  }).first();
  await expect(riga).toBeVisible();
  await riga.locator('.arrivo').click();
  const vista = page.locator('#vista-linea');
  await expect(vista).toBeVisible();
  await expect(vista.locator('.linea-contesto')).toBeVisible();
  await expect(vista.locator('.linea-pos')).toContainText('da ');
  const tabs = vista.locator('.linea-orario');
  await expect(tabs.first()).toBeVisible();
  await expect(vista.locator('.linea-timeline .linea-ora').first()).toHaveText(/^\d{2}:\d{2}$/);
  if (await tabs.count() > 1) {
    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  }
  await expect(page).toHaveURL(/linea=/);
});

test('la direzione della linea resta dopo una fermata e il ritorno', async ({ page }) => {
  await senzaRete(page);
  await page.goto('/?linea=30');
  await expect(page.locator('#vista-linea')).toBeVisible();
  const select = page.locator('[data-linea-verso]');
  await expect(select).toBeVisible();
  await select.selectOption({ index: 1 });
  const verso = await select.inputValue();
  await expect(page).toHaveURL(new RegExp('verso=' + verso));
  const fermata = page.locator('[data-fermata-linea]').first();
  const nome = await fermata.innerText();
  await fermata.click();
  await expect(page.locator('#vista-orari')).toBeVisible();
  await page.locator('#btn-menu-destra').click();
  await expect(page.locator('#vista-linea')).toBeVisible();
  await expect(page.locator('[data-linea-verso]')).toHaveValue(verso);
  await expect(page.locator('[data-fermata-linea]').first()).toHaveText(nome);
});

test('la fermata aperta da una linea non porta linea e verso nell’URL', async ({ page }) => {
  await senzaRete(page);
  await page.goto('/?linea=30');
  await expect(page.locator('#vista-linea')).toBeVisible({ timeout: 20000 });
  const select = page.locator('[data-linea-verso]');
  await select.selectOption({ index: 1 });
  const verso = await select.inputValue();
  // La linea ha davvero i suoi parametri: senza, il test non proverebbe nulla.
  await expect.poll(async () => new URL(page.url()).searchParams.get('linea')).toBe('30');
  await expect.poll(async () => new URL(page.url()).searchParams.get('verso')).toBe(verso);

  await page.locator('.linea-timeline [data-fermata-linea]').first().click();
  await expect(page.locator('#vista-orari')).toBeVisible();
  const parametri = await page.evaluate(() => {
    const p = new URLSearchParams(location.search);
    return { fermata: p.get('fermata'), linea: p.get('linea'), verso: p.get('verso') };
  });
  expect(parametri.fermata).toBeTruthy();
  expect(parametri.linea).toBe(null);
  expect(parametri.verso).toBe(null);
});

test('la mappa offline mostra lo stato della cache nelle impostazioni @smoke', async ({ page }) => {
  await senzaRete(page);
  await page.goto('/');
  await chiudiOnboarding(page);
  await apriImpostazioni(page);
  await expect(page.locator('#menu-mappa-nota')).toContainText(/file|tasselli/);
});

test('la notifica di prova si invia dal menu e mostra lo stato del Worker', async ({ page }) => {
  await page.context().grantPermissions(['notifications']);
  await senzaRete(page, { pushStub: true });
  await page.goto('/');
  await chiudiOnboarding(page);
  await apriImpostazioni(page);
  const prova = page.locator('#menu-push-prova');
  await expect(prova).toBeVisible();
  await expect(page.locator('#menu-push-nota')).toContainText(/consegnate|promemoria/);
  await prova.click();
  await expect(page.locator('#riga-stato')).toContainText('Notifica di prova inviata');
  assert.equal(await page.evaluate(() => window.__provePush), 1);
});

test('la notifica di prova dice quando il Worker non risponde', async ({ page }) => {
  await page.context().grantPermissions(['notifications']);
  await senzaRete(page, { pushStub: true });
  await page.route('**/app.min.js', async (route) => {
    const risposta = await route.fetch();
    const corpo = await risposta.text() + '\n' +
      'Object.defineProperty(window, "Notification", { value: { permission: "granted", requestPermission: function(){return Promise.resolve("granted");} } });\n' +
      'Object.assign(window.Push, { configurato: function(){return true;}, supportato: function(){return true;}, attivo: function(){return true;}, stato: function(){return Promise.resolve({iscritto:true,consegne:0,ultimoInvio:null,ultimoErrore:null,promemoria:0});}, prova: function(){return Promise.resolve({esito:"errore",status:0});} });';
    await route.fulfill({ status: 200, contentType: 'text/javascript', body: corpo });
  });
  await page.goto('/');
  await chiudiOnboarding(page);
  await apriImpostazioni(page);
  await page.locator('#menu-push-prova').click();
  await expect(page.locator('#riga-stato')).toContainText('Worker irraggiungibile');
});

test('il pannello servizi distingue un HTTP 200 con contenuto non valido', async ({ page }) => {
  await senzaRete(page);
  await page.route((url) => url.href.includes('hellobus'), (route) => route.fulfill({
    status: 200,
    contentType: 'text/plain',
    body: '<html>manutenzione</html>'
  }));
  await page.goto('/');
  await chiudiOnboarding(page);
  await apriImpostazioni(page);
  await page.locator('#menu-stato-servizio').click();
  const pannello = page.locator('#pannello-stato-servizio');
  await expect(pannello).toBeVisible();
  await expect(pannello).toContainText('Orari in tempo reale (HelloBus)');
  await expect(pannello).toContainText('Percorsi a piedi (Valhalla)');
  await expect(pannello).toContainText('contenuto non valido');
  await expect(pannello.locator('.esito.degradato').first()).toBeVisible();
});

test('la sezione notizie mostra le notizie salvate e apre i link TPER', async ({ page }) => {
  await senzaRete(page);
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
  await page.goto('/');
  await chiudiOnboarding(page);
  await apriImpostazioni(page);
  await page.locator('#menu-notizie').click();
  const pannello = page.locator('#pannello-notizie');
  await expect(pannello).toBeVisible();
  await expect(pannello).toContainText('Notizie TPER');
  await expect(pannello).toContainText('Aggiornate al');
  await expect(pannello).toContainText('Una notizia di prova');
  await expect(pannello).toContainText('Bologna');
  const link = pannello.getByRole('link', { name: 'Una notizia di prova' });
  await expect(link).toHaveAttribute('href', 'https://www.tper.it/news/prova');
  await expect(link).toHaveAttribute('target', '_blank');
});

test('la sezione deviazioni mostra le voci e apre i link TPER e Telegram', async ({ page }) => {
  await senzaRete(page);
  await page.route('**/api/feed/**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      name: 'Deviazioni TPER',
      items: [
        {
          title: '# Bologna - chiusura di prova ...',
          link: 'https://t.me/TperInfoViabilita/999',
          isoDate: '2026-12-10T10:00:00+00:00',
          contentSnippet: 'Linea 29 deviata per lavori.',
          sourceTitle: 'Telegram'
        },
        {
          title: 'Deviazione linea 345',
          link: 'https://www.tper.it/content/deviazione-345',
          isoDate: '2026-12-09T08:00:00+00:00',
          contentSnippet: 'Percorso modificato fino a nuova disposizione.',
          sourceTitle: 'Feed Tper Deviazioni'
        }
      ]
    })
  }));
  await page.goto('/');
  await chiudiOnboarding(page);
  await apriImpostazioni(page);
  await page.locator('#menu-deviazioni').click();
  const pannello = page.locator('#pannello-deviazioni');
  await expect(pannello).toBeVisible();
  await expect(pannello).toContainText('Deviazioni e aggiornamenti');
  await expect(pannello).toContainText('Bologna - chiusura di prova…');
  await expect(pannello).toContainText('Linea 29 deviata per lavori.');
  await expect(pannello).toContainText('Telegram');
  await expect(pannello).toContainText('TPER');
  const telegram = pannello.getByRole('link', { name: 'Bologna - chiusura di prova…' });
  await expect(pannello.locator('.avviso-linea').filter({ hasText: /^29$/ })).toHaveCount(1);
  await expect(telegram).toHaveAttribute('href', 'https://t.me/TperInfoViabilita/999');
  await expect(telegram).toHaveAttribute('target', '_blank');
  const tper = pannello.getByRole('link', { name: 'Deviazione linea 345' });
  await expect(tper).toHaveAttribute('href', 'https://www.tper.it/content/deviazione-345');
});

test('le deviazioni si filtrano sulle mie linee e si possono tenere', async ({ page }) => {
  await senzaRete(page);
  await page.addInitScript(() => {
    try {
      // Il viaggio salvato porta le linee vere del percorso scelto.
      localStorage.setItem('tperzc_viaggi_salvati_v1', JSON.stringify([{
        id: 'prova',
        partenza: { id: '100', nome: 'Piazza Maggiore', lat: 44.4937, lon: 11.343, tipo: 'bus' },
        destinazione: { id: '4305', nome: 'Destinazione', lat: 44.5, lon: 11.35, tipo: 'bus' },
        orario: '09:00',
        modo: 'partenza',
        linee: ['29']
      }]));
      localStorage.setItem('tperzc_deviazioni_visto_v1', String(Date.now()));
    } catch (errore) { /* spazio pieno */ }
  });
  await page.route('**/api/feed/**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      items: [
        { title: 'Via Matteotti chiusa', link: 'https://t.me/TperInfoViabilita/1', isoDate: '2026-12-10T10:00:00+00:00', contentSnippet: 'Linea 29 deviata per lavori.', sourceTitle: 'Telegram' },
        { title: 'Deviazione linea 345', link: 'https://www.tper.it/content/345', isoDate: '2026-12-09T08:00:00+00:00', contentSnippet: 'Percorso modificato.', sourceTitle: 'Feed Tper Deviazioni' }
      ]
    })
  }));
  await page.goto('/');
  await chiudiOnboarding(page);
  await apriImpostazioni(page);
  await page.locator('#menu-deviazioni').click();
  const pannello = page.locator('#pannello-deviazioni');
  const filtro = pannello.getByRole('button', { name: 'Le mie linee (1)' });
  await expect(filtro).toHaveAttribute('aria-pressed', 'false');
  await expect(pannello.locator('.avviso-card')).toHaveCount(2);
  await filtro.click();
  await expect(filtro).toHaveAttribute('aria-pressed', 'true');
  await expect(pannello.locator('.avviso-card')).toHaveCount(1);
  await expect(pannello).toContainText('Via Matteotti');
  const riepilogo = pannello.locator('.avvisi-riepilogo');
  await expect(riepilogo).toBeVisible();
  await expect(riepilogo).toContainText('Resta 1 voce su 2');
  await riepilogo.getByRole('button', { name: 'Torna a tutte' }).click();
  await expect(pannello.locator('.avviso-card')).toHaveCount(2);
  await expect(riepilogo).toBeHidden();
  await expect(filtro).toHaveAttribute('aria-pressed', 'false');
  // Il filtro spento resta spento anche riaprendo il pannello.
  await pannello.getByRole('button', { name: 'Chiudi' }).click();
  await apriImpostazioni(page);
  await page.locator('#menu-deviazioni').click();
  await expect(pannello.getByRole('button', { name: 'Le mie linee (1)' })).toHaveAttribute('aria-pressed', 'false');
  const tieni = pannello.locator('[data-tieni]').first();
  await tieni.click();
  await expect(tieni).toHaveAttribute('aria-pressed', 'true');
  const tenute = await page.evaluate(() => JSON.parse(localStorage.getItem('tperzc_avvisi_tenute_v1') || '{}'));
  expect(Object.keys(tenute).length).toBe(1);
  // La tessera della linea chiude il pannello e apre la vista della linea,
  // anche quando oggi non ha corse (la 345 è scolastica).
  await pannello.locator('[data-linea="345"]').click();
  await expect(pannello).toBeHidden();
  await expect(page.locator('#vista-linea')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#vista-linea')).toContainText('345');
});

test('le notizie nuove mostrano il numero nelle impostazioni finché non le apri', async ({ page }) => {
  await senzaRete(page);
  // Il pallino aggiorna la cache in sottofondo: la rete porta una notizia
  // nuova, la cache ne ha solo una già vista.
  await page.route('**/data/notizie.json*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      schema: 1,
      aggiornato: '2026-12-10',
      fonti: [],
      notizie: [
        { id: 'vecchia', titolo: 'Una notizia vecchia', link: 'https://www.tper.it/news/vecchia', data: '2026-12-10', fonte: 'Bologna' },
        { id: 'nuova', titolo: 'Una notizia nuova', link: 'https://www.tper.it/news/nuova', data: '2026-12-10', fonte: 'Bologna' }
      ]
    })
  }));
  await page.addInitScript((letto) => {
    try {
      localStorage.setItem('tperzc_notizie_visto_v1', JSON.stringify({
        voci: ['https://www.tper.it/news/vecchia'],
        aggiornato: letto - 86400000
      }));
      localStorage.setItem('tperzc_notizie_v1', JSON.stringify({
        letto: letto,
        dati: {
          schema: 1,
          aggiornato: '2026-12-10',
          fonti: [],
          notizie: [
            { id: 'vecchia', titolo: 'Una notizia vecchia', link: 'https://www.tper.it/news/vecchia', data: '2026-12-10', fonte: 'Bologna' }
          ]
        }
      }));
    } catch (errore) { /* spazio pieno */ }
  }, Date.now());
  await page.goto('/');
  await chiudiOnboarding(page);
  // Le notizie vivono nelle Impostazioni: il numero si legge lì.
  await apriImpostazioni(page);
  const badge = page.locator('#notizie-nuovi');
  await expect(badge).toBeVisible({ timeout: 9000 });
  await expect(badge).toHaveText('1');
  await page.locator('#menu-notizie').click();
  await expect(page.locator('#pannello-notizie')).toContainText('Una notizia nuova');
  await expect(badge).toBeHidden();
  const viste = await page.evaluate(() => JSON.parse(localStorage.getItem('tperzc_notizie_visto_v1') || '{}'));
  expect(viste.voci).toContain('https://www.tper.it/news/vecchia');
  expect(viste.voci).toContain('https://www.tper.it/news/nuova');
});

test('le deviazioni nuove mostrano il numero nelle impostazioni finché non le apri', async ({ page }) => {
  await senzaRete(page);
  await page.addInitScript((letto) => {
    try {
      localStorage.setItem('tperzc_deviazioni_visto_v1', JSON.stringify({
        voci: ['https://t.me/TperInfoViabilita/1'],
        aggiornato: letto - 86400000
      }));
      localStorage.setItem('tperzc_deviazioni_v1', JSON.stringify({
        letto: letto,
        dati: {
          aggiornato: new Date(letto).toISOString(),
          deviazioni: [
            { titolo: 'Vecchia deviazione', link: 'https://t.me/TperInfoViabilita/1', iso: '2026-12-10T10:00:00.000Z', fonte: 'Telegram', sommario: 'Già vista.' },
            { titolo: 'Nuova deviazione linea 20', link: 'https://t.me/TperInfoViabilita/2', iso: '2026-12-10T11:00:00.000Z', fonte: 'Telegram', sommario: 'Nuova.' }
          ]
        }
      }));
    } catch (errore) { /* spazio pieno */ }
  }, Date.now());
  await page.goto('/');
  await chiudiOnboarding(page);
  // Le deviazioni vivono nelle Impostazioni: il numero si legge lì.
  await apriImpostazioni(page);
  const badge = page.locator('#deviazioni-nuovi');
  await expect(badge).toBeVisible({ timeout: 9000 });
  await expect(badge).toHaveText('1');
  await page.locator('#menu-deviazioni').click();
  await expect(page.locator('#pannello-deviazioni')).toContainText('Nuova deviazione linea 20');
  await expect(badge).toBeHidden();
  const viste = await page.evaluate(() => JSON.parse(localStorage.getItem('tperzc_deviazioni_visto_v1') || '{}'));
  expect(viste.voci).toContain('https://t.me/TperInfoViabilita/1');
  expect(viste.voci).toContain('https://t.me/TperInfoViabilita/2');
});

test('la zona di casa salva davvero stile e tasselli nella Cache API', async ({ page }) => {
  await senzaRete(page);
  await page.addInitScript(() => {
    localStorage.setItem('tperzc_preferiti_v1', JSON.stringify({
      casa: {
        id: '100', nome: 'Piazza Maggiore', indirizzo: '',
        lat: 44.4937, lon: 11.343, zona: '500',
        tipo: 'fermata', genere: 'fermata', categoria: ''
      }
    }));
  });
  await page.route((url) => url.href.includes('tiles.openfreemap.org'), (route) => {
    const url = route.request().url();
    const headers = { 'access-control-allow-origin': '*' };
    if (url.includes('/styles/liberty')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: headers,
        body: JSON.stringify({
          version: 8,
          sources: {
            openmaptiles: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' }
          },
          sprite: 'https://tiles.openfreemap.org/sprites/test/sprite',
          glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
          layers: [
            { id: 'labels', type: 'symbol', layout: { 'text-font': ['Noto Sans Regular'] } }
          ]
        })
      });
    }
    if (url.endsWith('/planet')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: headers,
        body: JSON.stringify({ tiles: ['https://tiles.openfreemap.org/tiles/{z}/{x}/{y}.pbf'] })
      });
    }
    return route.fulfill({
      status: 200,
      contentType: url.endsWith('.pbf') ? 'application/x-protobuf' : 'application/octet-stream',
      headers: headers,
      body: 'finto'
    });
  });
  await page.goto('/');
  await chiudiOnboarding(page);
  await apriImpostazioni(page);
  // «Zona di casa» vive sotto «Altre zone offline»: si apre il gruppo prima
  // di toccare l'azione, come farebbe una persona.
  await page.locator('.menu-pieghevole summary').click();
  await page.locator('#menu-mappa-salva').click();
  const nota = page.locator('#menu-mappa-nota');
  await expect(nota).toContainText('Aggiornata il', { timeout: 25000 });
  const cache = await page.evaluate(async () => {
    const c = await caches.open('muovi-bologna-mappa');
    const chiavi = await c.keys();
    const prima = chiavi.length ? await c.match(chiavi[0]) : null;
    return { file: chiavi.length, prima: !!prima };
  });
  assert.ok(cache.file > 20, 'attesi stile e tasselli, trovati ' + cache.file);
  assert.equal(cache.prima, true);
  // Offline la Cache API resta leggibile: è il pezzo che serve alla mappa.
  await page.context().setOffline(true);
  const offline = await page.evaluate(async () => {
    const c = await caches.open('muovi-bologna-mappa');
    const chiavi = await c.keys();
    return !!(chiavi.length && await c.match(chiavi[chiavi.length - 1]));
  });
  assert.equal(offline, true);
});

test('la fermata filtra per linea e non mostra pannelli superflui @smoke', async ({ page }) => {
  await senzaRete(page, { hellobus: true });
  await page.goto('/?fermata=2');
  await expect(page.locator('#vista-orari')).toBeVisible();
  // Senza la libreria della mappa resta un avviso esplicito, non un riquadro muto.
  await expect(page.locator('#mappa-avviso')).toContainText(/Mappa non disponibile/i);

  // La scheda non crea più corsie, etichette o elenchi paralleli alla mappa.
  await expect(page.locator('.mappa-lista, .mappa-selezione, .mappa-etichetta, #fermate-etichette')).toHaveCount(0);
  // Niente blocco accessibilità, nota pedana o scorciatoia per escludere la fermata.
  await expect(page.locator('#vista-orari .access-card')).toHaveCount(0);
  await expect(page.locator('#vista-orari .nota-pedana')).toHaveCount(0);
  await expect(page.locator('#vista-orari [data-azione="alterna-fermata-evita"]')).toHaveCount(0);

  // Il chip isola la linea nell'elenco e un secondo tocco la ripristina.
  const chip = page.locator('.chips-linea .chip-filtro[data-linea]:not([data-linea=""])').first();
  const base = await chip.getAttribute('data-linea');
  await chip.click();
  const filtro = page.locator('.chips-linea .chip-filtro[data-linea="' + base + '"]');
  await expect(filtro).toHaveClass(/attivo/);
  // Il filtro tiene la linea base: il badge può mostrare la variante (es.
  // 21A), quindi si confronta la chiave della linea, non il testo esatto.
  const badges = page.locator('.lista-arrivi .badge-linea');
  await expect(badges.first()).toBeVisible();
  const tutteDellaLinea = await badges.evaluateAll((nodi, linea) =>
    nodi.length > 0 && nodi.every((nodo) =>
      window.VistaPercorso.chiaveLinea(nodo.textContent) === linea), base);
  expect(tutteDellaLinea).toBe(true);
  await filtro.click();
  await expect(filtro).not.toHaveClass(/attivo/);

  // Via anche i pannelli che duplicavano arrivi e orari.
  await expect(page.locator('[data-azione="orari-destinazioni"], .da-fermata, .mappa-quando, [data-azione="mappa-adesso"], [data-azione="mappa-giorno"]')).toHaveCount(0);
  await expect(page.locator('#vista-orari')).not.toContainText('Ora della mappa');
  await expect(page.locator('#vista-orari')).not.toContainText('Dove posso andare da qui');
});

test('la pedana negli arrivi resta una sola icona e non stringe il capolinea', async ({ page }) => {
  await senzaRete(page, {
    hellobusRisposta: () => 'TperHellobus: 25 DaSatellite ' + oraTra(5) + ' (Bus 4412 CON PEDANA)'
  });
  await page.goto('/?fermata=2');
  await expect(page.locator('#vista-orari')).toBeVisible();
  // La corsa con pedana è quella in tempo reale: la linea può arrivare come
  // 25 o 25A secondo la variante, quindi si cerca direttamente la pedana.
  const riga = page.locator('.arrivo-item').filter({
    has: page.locator('.arrivo-pedana')
  }).first();
  await expect(riga).toBeVisible({ timeout: 20000 });
  await expect(riga.locator('.arrivo-pedana')).toBeVisible();
  await expect(riga.locator('.arrivo-pedana svg')).toHaveCount(1);
  await expect(riga.locator('.arrivo-pedana span')).toHaveCount(0);
  await expect(riga.locator('.arrivo')).toHaveAttribute('aria-label', /con pedana/);
  await expect(riga.locator('.arrivo')).toHaveClass(/con-pedana/);
  // La confidenza live è calibrata sull'anticipo e sull'età del feed: non è
  // una certezza piena per ogni riga.
  const confidenza = Number(await riga.locator('.arrivo').getAttribute('data-confidence'));
  expect(confidenza).toBeGreaterThan(0.5);
  expect(confidenza).toBeLessThan(1);
});

test('a una fermata con molte linee il tempo reale copre anche le linee oltre la quarta', async ({ page }) => {
  await senzaRete(page, {
    hellobusRisposta: (url) => {
      const target = decodeURIComponent(url);
      if (/linea=N5(&|$)/.test(target)) {
        return 'TperHellobus: N5 DaSatellite ' + oraTra(5) + ' (Bus 5151)';
      }
      return 'TperHellobus: NESSUNA ALTRA CORSA';
    }
  });
  // La Stazione Centrale ha sei linee attive: N5 è la sesta nell'ordine
  // numerico e prima veniva tagliata fuori dalle quattro richieste.
  await page.goto('/?fermata=2');
  await expect(page.locator('#vista-orari')).toBeVisible();
  const riga = page.locator('.arrivo-item').filter({
    has: page.locator('.badge-linea', { hasText: /^N5$/ })
  }).filter({ has: page.locator('[data-live="1"]') });
  await expect(riga.first()).toBeVisible({ timeout: 20000 });
  // La riga mostra solo linea, minuti e direzione: il tempo è relativo.
  await expect(riga.first().locator('.arrivo-tempo')).toContainText(/min|ora/);
});

test('la segnalazione si fa dalle impostazioni, con la fermata già dentro', async ({ page }) => {
  await senzaRete(page, { hellobus: true });
  await page.goto('/?fermata=100');
  // Nessun collegamento sparso negli arrivi: la segnalazione vive nelle impostazioni.
  await expect(page.locator('#vista-orari a.link-segnala')).toHaveCount(0);
  await expect(page.locator('#vista-orari .btn-schermo')).toHaveCount(0);
  // La fermata aperta entra nella segnalazione senza doverla riscrivere.
  await apriImpostazioni(page);
  const link = page.locator('#menu-segnala');
  await expect(link).toBeVisible();
  const href = decodeURIComponent(await link.getAttribute('href'));
  expect(href).toContain('github.com/SuPeRCoDiNg2012/tper-bus/issues/new');
  expect(href).toContain('palina 100');
  expect(href).toContain('| Giorno |');
});

test('il tema scuro resta dopo il ricaricamento @smoke', async ({ page }) => {
  await senzaRete(page);
  await page.goto('/');
  await chiudiOnboarding(page);
  await apriImpostazioni(page);
  // Si tocca la riga, non l'input: l'interruttore è un input nascosto per il
  // disegno, e il clic sull'etichetta è quello che farebbe una persona.
  await page.locator('label[for="menu-tema"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'scuro');
  await page.reload();
  await chiudiOnboarding(page);
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'scuro');
});

test('le zone tariffarie restano accese dopo il ricaricamento @smoke', async ({ page }) => {
  await senzaRete(page);
  await page.goto('/');
  await chiudiOnboarding(page);
  await apriImpostazioni(page);
  await page.locator('label[for="menu-zone"]').click();
  await expect(page.locator('#menu-zone')).toBeChecked();
  await page.reload();
  await chiudiOnboarding(page);
  await apriImpostazioni(page);
  await expect(page.locator('#menu-zone')).toBeChecked();
});

test('esporta e reimporta i dati locali @smoke', async ({ page }) => {
  await senzaRete(page);
  await page.goto('/');
  await chiudiOnboarding(page);
  await apriImpostazioni(page);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('#menu-esporta').click()
  ]);
  expect(download.suggestedFilename()).toMatch(/^muovi-bologna-\d{4}-\d{2}-\d{2}\.json$/);

  page.on('dialog', (finestra) => finestra.accept());
  await page.setInputFiles('#menu-importa', {
    name: 'backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({
      app: 'Muovi Bologna',
      versione: 1,
      dati: { tperzc_tema_v1: 'scuro', tperzc_storico_ritardi_v2: '{"20":[3]}' }
    }))
  });
  // Dopo il ripristino l'app si ricarica da sola.
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'scuro', { timeout: 8000 });
});

test('il testo grande ingrandisce il pannello @smoke', async ({ page }) => {
  await senzaRete(page, { hellobus: true });
  await page.goto('/?fermata=100');
  const riga = page.locator('#vista-orari .arrivo-item').first();
  await expect(riga).toBeVisible();
  // La lista si ridisegna da sola: si legge la riga con una query fresca.
  const altezzaRiga = () => page.evaluate(() => {
    const el = document.querySelector('#vista-orari .arrivo-item');
    return el ? Math.round(el.getBoundingClientRect().height) : 0;
  });
  const altezzaPrima = await altezzaRiga();
  // Sugli orari il pulsante in alto torna indietro invece di aprire il menu:
  // l'interruttore si tocca dalla home, poi si torna agli orari.
  await page.goto('/');
  await chiudiOnboarding(page);
  await apriImpostazioni(page);
  // Tre livelli distinti, non più un interruttore acceso/spento.
  await page.selectOption('#menu-testo-livello', 'grande');
  await expect(page.locator('html')).toHaveAttribute('data-testo', 'grande');
  await page.selectOption('#menu-testo-livello', 'molto-grande');
  await expect(page.locator('html')).toHaveAttribute('data-testo', 'molto-grande');
  // L'alto contrasto è uno stato sull'elemento radice, non un foglio a parte.
  await page.locator('label[for="menu-contrasto"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-contrasto', 'alto');
  await page.goto('/?fermata=100');
  await expect(page.locator('html')).toHaveAttribute('data-testo', 'molto-grande');
  await expect(page.locator('html')).toHaveAttribute('data-contrasto', 'alto');
  await expect(riga).toBeVisible();
  await expect.poll(altezzaRiga).toBeGreaterThan(altezzaPrima * 1.05);
});

// Preferiti già impostati: il salvataggio passa dalla ricerca, che ha i suoi
// test; qui conta cosa fa il menu con quello che c'è.
async function conPreferiti(page) {
  await page.addInitScript(() => {
    try {
      // Solo alla prima visita: al ricaricamento i preferiti sono quelli che
      // l'utente ha appena rinominato e spostato.
      if (localStorage.getItem('tperzc_preferiti_v1')) return;
      localStorage.setItem('tperzc_preferiti_v1', JSON.stringify({
        casa: { id: '100', nome: 'Piazza Maggiore', indirizzo: '', lat: 44.4937, lon: 11.343, zona: '500', tipo: 'fermata', genere: 'fermata', categoria: '' },
        lavoro: { id: '200', nome: 'Stazione Centrale', indirizzo: '', lat: 44.5055, lon: 11.3432, zona: '500', tipo: 'fermata', genere: 'fermata', categoria: '' },
        _meta: { nomi: {}, ordine: ['lavoro', 'casa'], extra: [] }
      }));
    } catch (errore) { /* nulla */ }
  });
}

test('un preferito si rinomina e si sposta', async ({ page }) => {
  await senzaRete(page);
  await conPreferiti(page);
  await page.goto('/');
  await chiudiOnboarding(page);
  await page.locator('#btn-menu').click();
  const righe = page.locator('#menu-preferiti .menu-pref-riga');
  // L'ordine salvato è quello scelto: prima il lavoro.
  await expect(righe.first()).toContainText('Lavoro');
  await page.locator('[data-azione="pref-modifica"]').click();
  page.once('dialog', (finestra) => finestra.accept('Ufficio'));
  await page.locator('[data-azione="pref-rinomina"]').first().click();
  await expect(righe.first()).toContainText('Ufficio');
  await page.locator('[data-azione="pref-giu"]').first().click();
  await expect(righe.first()).toContainText('Casa');
  // La scelta resta dopo il ricaricamento, perché sta su localStorage.
  await page.reload();
  await chiudiOnboarding(page);
  await page.locator('#btn-menu').click();
  await expect(page.locator('#menu-preferiti .menu-pref-riga').first()).toContainText('Casa');
  await expect(page.locator('#menu-preferiti')).toContainText('Ufficio');
});

test('il promemoria feriale ricorda ora e preferito', async ({ page }) => {
  await senzaRete(page);
  await conPreferiti(page);
  await page.goto('/');
  await chiudiOnboarding(page);
  await apriImpostazioni(page);
  await page.locator('label[for="menu-feriale"]').click();
  await expect(page.locator('#menu-feriale')).toBeChecked();
  await page.locator('#menu-feriale-ora').fill('07:40');
  await page.locator('#menu-feriale-ora').dispatchEvent('change');
  await page.locator('#menu-feriale-luogo').selectOption('lavoro');
  await expect(page.locator('#menu-feriale-nota')).toContainText('07:40');
  await expect(page.locator('#menu-feriale-nota')).toContainText('Lavoro');
  const salvato = await page.evaluate(() => JSON.parse(localStorage.getItem('tperzc_feriale_v1')));
  expect(salvato.attivo).toBe(true);
  expect(salvato.ora).toBe('07:40');
  expect(salvato.slot).toBe('lavoro');
});

test('con la lingua inglese il menu è tradotto', async ({ page }) => {
  await senzaRete(page, { inglese: true });
  await page.addInitScript(() => {
    try { localStorage.setItem('tperzc_lingua_v1', 'en'); } catch (errore) { /* nulla */ }
  });
  await page.goto('/');
  await chiudiOnboarding(page);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#btn-menu')).toHaveAttribute('aria-label', 'Open menu and your data');
  await page.locator('#btn-menu').click();
  const drawer = page.locator('#drawer');
  await expect(drawer).toContainText('Settings');
  // Le voci non essenziali non stanno più nel menu: sono nella schermata
  // impostazioni, dietro quel tasto.
  await expect(drawer).not.toContainText('Dark theme');
  await page.locator('#menu-impostazioni').click();
  const impostazioni = page.locator('#impostazioni');
  await expect(impostazioni).toBeVisible();
  await expect(impostazioni).toContainText('Notifications');
  await expect(impostazioni).toContainText('Dark theme');
  await expect(impostazioni).toContainText('Every weekday');
});

test('le pagine legali seguono la lingua scelta', async ({ page }) => {
  await senzaRete(page, { inglese: true });
  // Solo se non c'è già una scelta: così il clic sull'interruttore della
  // pagina, che ricarica, non viene sovrascritto a ogni navigazione.
  await page.addInitScript(() => {
    try {
      if (!localStorage.getItem('tperzc_lingua_v1')) localStorage.setItem('tperzc_lingua_v1', 'en');
    } catch (errore) { /* nulla */ }
  });

  const pagine = [
    ['privacy.html', 'Privacy policy'],
    ['termini.html', 'Terms and conditions of use'],
    ['cookie.html', 'Cookie policy'],
    ['note-legali.html', 'Legal notes']
  ];
  for (const [file, titolo] of pagine) {
    await page.goto('/' + file);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('.en h1')).toHaveText(titolo);
    await expect(page.locator('.en')).toBeVisible();
    // L'italiano non deve restare visibile accanto all'inglese.
    await expect(page.locator('.it')).toBeHidden();
    // I link del piede sono bersagli da almeno 24 px di altezza.
    const altezze = await page.locator('footer a').evaluateAll((link) => link.map((el) => el.getBoundingClientRect().height));
    expect(altezze.length).toBeGreaterThan(0);
    expect(altezze.every((altezza) => altezza >= 24)).toBe(true);
  }

  // L'interruttore sulla pagina stessa riporta all'italiano.
  await page.locator('[data-lang-switch="it"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'it');
  await expect(page.locator('.it h1')).toHaveText('Note legali');
  await expect(page.locator('.it')).toBeVisible();

  // E i link nel menu dell'app sono tradotti.
  await page.evaluate(() => localStorage.setItem('tperzc_lingua_v1', 'en'));
  await page.goto('/');
  await chiudiOnboarding(page);
  await apriImpostazioni(page);
  await expect(page.locator('#impostazioni')).toContainText('Privacy policy');
});

// Fixture del percorso: il pianificatore vero sceglie percorsi diversi a
// seconda del giorno e delle fermate vicine, quindi il test gli sostituisce
// una risposta fissa a due corse con 242 secondi di cambio. Tutto il resto è
// quello di produzione: HelloBus (intercettato), il motore dell'intelligenza
// e il rendering della scheda. Serve a vedere la riga che nessun test toccava.
async function percorsoFisso(page, tappeFisse, opzioni) {
  const stesseLinee = !!(opzioni && opzioni.stesseLinee);
  const datiReali = !!(opzioni && opzioni.datiReali);
  const camminoIniziale = Number((opzioni && opzioni.camminoIniziale) || 0);
  const camminoFinale = Number((opzioni && opzioni.camminoFinale) || 0);
  const pianoB = !!(opzioni && opzioni.pianoB);
  await page.addInitScript(({ tappeFisse, stesseLinee, datiReali, camminoIniziale, camminoFinale, pianoB }) => {
    // L'ora è fissata alle 09:00: l'arrivo live dichiarato da HelloBus viene
    // confrontato con `new Date()`, e senza un orologio fermo il test
    // dipenderebbe dall'ora in cui gira.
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

    const tappe = tappeFisse || [
        { tipo: 3, linea: '25', da: '10002', a: '1', partenza: 32700, arrivo: 33020, fermate: 3, attesa: 0, camminoPrima: null, forma: 0 },
        { tipo: 3, linea: '27', da: '1', a: '4305', partenza: 33262, arrivo: 34000, fermate: 2, attesa: 242, camminoPrima: null, forma: 0 }
      ];
    const base = {
      richiesta: 9 * 3600,
      partenza: tappe[0].partenza,
      arrivo: tappe[tappe.length - 1].arrivo,
      cambi: Math.max(0, tappe.length - 1),
      camminoIniziale: camminoIniziale,
      camminoFinale: camminoFinale,
      tappe: tappe
    };
    // Alternativa senza cambi e senza rischi, un po' più lenta della scelta:
    // serve a mostrare il Piano B quando la scelta ha un cambio a rischio.
    const alternativaPianoB = {
      richiesta: 9 * 3600,
      partenza: 32760,
      arrivo: 34920,
      cambi: 0,
      camminoIniziale: 0,
      camminoFinale: 0,
      tappe: [
        { tipo: 3, linea: '27', da: '10002', a: '4305', partenza: 32760, arrivo: 34920, fermate: 4, attesa: 0, camminoPrima: null, forma: 0 }
      ]
    };
    let chiamate = 0;
    let reale = null;
    Object.defineProperty(window, 'TPERRouting', {
      configurable: true,
      get() { return reale; },
      set(valore) {
        reale = valore;
        // Ogni chiamata riceve una copia: l'app annota ritardi e rischi
        // sull'oggetto, e riusare lo stesso inquinerebbe le chiamate dopo.
        valore.calcola = (da, a, quando, richiesta) => {
          chiamate += 1;
          if (pianoB && richiesta && (richiesta.vietate || []).indexOf('25') !== -1) {
            return JSON.parse(JSON.stringify(alternativaPianoB));
          }
          const copia = JSON.parse(JSON.stringify(Object.assign({ cambi: 0, camminoIniziale: 0, camminoFinale: 0, attesaIniziale: 0 }, base)));
          if (chiamate > 1 && !stesseLinee) {
            // Le alternative successive arrivano dopo e non vengono scelte:
            // servono solo a far fermare il ciclo di ricerca della scheda.
            copia.tappe.forEach((tappa) => { tappa.linea = '9' + chiamate; });
            copia.arrivo += 600 * chiamate;
          }
          return copia;
        };
        valore.alternative = () => [];
        valore.graduatoria = (pool) => pool;
        if (!pianoB) valore.punteggio = () => null;
        valore.disponibile = () => true;
        if (!datiReali) {
          valore.carica = () => Promise.resolve();
          valore.fermateDisponibili = () => [];
          valore.impostaCammini = () => {};
          valore.formaCorsa = () => null;
          valore.tratta = () => null;
          valore.caricaTracciati = () => Promise.resolve();
        }
      }
    });
  }, { tappeFisse, stesseLinee, datiReali, camminoIniziale, camminoFinale, pianoB });
}

test('cambiare modalità nella finestra data e ora aggiorna linguetta ed etichetta', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page);
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.riepilogo')).toBeVisible({ timeout: 20000 });
  await page.locator('#btn-quando').click();
  const modale = page.locator('#quando-modale');
  await expect(modale).toBeVisible();
  // Il Tab resta nella finestra data e ora, e la pagina sotto è inerte.
  await expect(page.locator('#barra')).toHaveJSProperty('inert', true);
  for (let i = 0; i < 12; i += 1) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() =>
      document.getElementById('quando-modale').contains(document.activeElement))).toBe(true);
  }

  await page.locator('[data-qm-modo="arrivo"]').click();
  await expect(page.locator('[data-qm-modo="arrivo"]')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('[data-qm-modo="partenza"]')).toHaveAttribute('aria-selected', 'false');
  await expect(page.locator('#qm-ora')).toBeVisible();
  await page.locator('#qm-imposta').click();
  await expect(modale).toBeHidden();
  await expect(page.locator('#btn-quando')).toContainText('Arrivo entro');

  // Il passaggio inverso deve riallineare linguetta ed etichetta.
  await page.locator('#btn-quando').click();
  await expect(modale).toBeVisible();
  await expect(page.locator('[data-qm-modo="arrivo"]')).toHaveAttribute('aria-selected', 'true');
  await page.locator('[data-qm-modo="partenza"]').click();
  await expect(page.locator('[data-qm-modo="partenza"]')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('[data-qm-modo="arrivo"]')).toHaveAttribute('aria-selected', 'false');
  await page.locator('#qm-imposta').click();
  await expect(modale).toBeHidden();
  await expect(page.locator('#btn-quando')).toContainText('Partenza');

  // Alla chiusura con Escape il focus torna al pulsante che ha aperto la finestra.
  await page.locator('#btn-quando').click();
  await expect(modale).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(modale).toBeHidden();
  await expect(page.locator('#btn-quando')).toBeFocused();
});

test('la riga dell’orario mostra Adesso con l’ora viva, senza freccia e con le icone a destra', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page);
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.riepilogo')).toBeVisible({ timeout: 20000 });
  // «Ripristina ora attuale» riporta la riga a «Adesso»: non diventa una
  // partenza fissa al minuto in cui si preme Imposta.
  await page.locator('#btn-quando').click();
  await expect(page.locator('#quando-modale')).toBeVisible();
  await page.locator('#qm-adesso').click();
  await page.locator('#qm-imposta').click();
  await expect(page.locator('#quando-modale')).toBeHidden();
  const quando = page.locator('#btn-quando');
  await expect(quando).toContainText(/Adesso · \d{2}:\d{2}/);
  // Niente freccia accanto all'ora: resta la sola icona dell'orologio.
  await expect(quando.locator('svg')).toHaveCount(1);
  // L'ora viva non finisce nell'URL come se fosse un orario scelto a mano.
  expect(await page.evaluate(() => new URL(location.href).searchParams.get('o'))).toBeNull();
  // Testo a sinistra, filtri e inverti separati a destra.
  const posizioni = await page.evaluate(() => {
    const r = (sel) => document.querySelector(sel).getBoundingClientRect();
    const testo = r('#btn-quando');
    const icona = r('#btn-quando svg');
    const filtri = r('[data-azione="filtri-viaggio"]');
    const inverti = r('[data-azione="inverti"]');
    return { testoSinistra: testo.left, testoCentro: (testo.left + testo.right) / 2, iconaSinistra: icona.left, testoDestra: testo.right, filtriSinistra: filtri.left, filtriDestra: filtri.right, invertiSinistra: inverti.left, meta: window.innerWidth / 2 };
  });
  // L'orologio e l'ora stanno a sinistra, non al centro del pulsante.
  expect(posizioni.iconaSinistra - posizioni.testoSinistra).toBeLessThanOrEqual(1);
  expect(posizioni.iconaSinistra).toBeLessThan(posizioni.testoCentro);
  expect(posizioni.testoDestra).toBeLessThanOrEqual(posizioni.filtriSinistra);
  expect(posizioni.filtriDestra).toBeLessThanOrEqual(posizioni.invertiSinistra + 1);
  expect(posizioni.invertiSinistra).toBeGreaterThan(posizioni.meta);
});

test('a 320 px la finestra data e ora resta nello schermo e lascia in vista il campo ora', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await percorsoFisso(page);
  await senzaRete(page);
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.riepilogo')).toBeVisible({ timeout: 20000 });
  await page.locator('#btn-quando').click();
  const modale = page.locator('#quando-modale');
  await expect(modale).toBeVisible();
  // All'apertura il fuoco va al pulsante Chiudi: si aspetta che il timer sia
  // finito prima di spostarlo sul campo ora.
  await expect(page.locator('#qm-chiudi')).toBeFocused();

  const campo = page.locator('#qm-ora');
  await expect(campo).toBeVisible();
  await campo.focus();
  await expect(campo).toBeFocused();

  // La tastiera cambia solo l'altezza: la finestra resta dentro lo schermo e il
  // campo su cui si scrive resta visibile.
  await page.setViewportSize({ width: 320, height: 480 });
  await page.waitForTimeout(450);

  const geometria = await campo.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const m = document.querySelector('#quando-modale').getBoundingClientRect();
    return {
      top: r.top, bottom: r.bottom, modalTop: m.top, modalBottom: m.bottom,
      vh: window.innerHeight, vw: window.innerWidth,
      scrollW: document.documentElement.scrollWidth,
      attivo: document.activeElement === el
    };
  });

  expect(geometria.vw).toBe(320);
  expect(geometria.scrollW).toBeLessThanOrEqual(320);
  expect(geometria.modalTop).toBeGreaterThanOrEqual(0);
  expect(geometria.modalBottom).toBeLessThanOrEqual(geometria.vh + 1);
  expect(geometria.attivo).toBe(true);
  expect(geometria.top).toBeGreaterThanOrEqual(0);
  expect(geometria.bottom).toBeLessThanOrEqual(geometria.vh + 1);
});

test('i pulsanti principali restano toccabili e dentro lo schermo', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page);
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.riep-azioni .btn').first()).toBeVisible();
  // Tre azioni con testo più il comando Condividi, che è icona ma resta un
  // bersaglio da 44 px.
  await expect(page.locator('.riep-azioni .btn')).toHaveCount(4);
  // La scheda entra con un'animazione: si misura quando il layout è stabile,
  // non nel frame in cui un pulsante può essere ancora a zero.
  await expect.poll(async () => page.locator('.riep-azioni .btn').evaluateAll((pulsanti) =>
    Math.min(...pulsanti.map((pulsante) => {
      const r = pulsante.getBoundingClientRect();
      return Math.min(r.width, r.height);
    }))
  ), { timeout: 5000 }).toBeGreaterThanOrEqual(44);
  const metriche = await page.locator('.riep-azioni .btn').evaluateAll((pulsanti) =>
    pulsanti.map((pulsante) => {
      const r = pulsante.getBoundingClientRect();
      return {
        testo: pulsante.textContent.trim() || pulsante.getAttribute('aria-label') || '',
        larghezza: r.width,
        altezza: r.height,
        destra: r.right
      };
    })
  );
  expect(metriche.map((m) => m.testo)).toEqual([
    'Avvia', 'Dettagli', 'Salva', 'Condividi percorso, data e ora'
  ]);
  const larghezzaSchermo = await page.evaluate(() => window.innerWidth);
  // 44 CSS px può arrivare a 43,9999 per l'arrotondamento del device pixel
  // ratio: la soglia resta 44, con la tolleranza di un centesimo.
  metriche.forEach((m) => {
    expect(m.altezza).toBeGreaterThanOrEqual(43.9);
    expect(m.larghezza).toBeGreaterThanOrEqual(43.9);
    expect(m.destra).toBeLessThanOrEqual(larghezzaSchermo);
  });
  const menu = await page.locator('#btn-menu').boundingBox();
  expect(menu.width).toBeGreaterThanOrEqual(43.9);
  expect(menu.height).toBeGreaterThanOrEqual(43.9);
});

test('la barra riassume il percorso e apre la ricerca', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await percorsoFisso(page);
  await senzaRete(page);
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.riepilogo')).toBeVisible({ timeout: 20000 });

  const riassunto = page.locator('#barra-percorso');
  await expect(riassunto).toBeVisible();
  await expect(riassunto).toContainText('Da Idice');
  await expect(riassunto).toContainText('a Casaralta');
  const boxRiassunto = await riassunto.boundingBox();
  const boxMenu = await page.locator('#btn-menu-destra').boundingBox();
  expect(boxRiassunto.x).toBeGreaterThanOrEqual(0);
  expect(boxRiassunto.x + boxRiassunto.width).toBeLessThanOrEqual(boxMenu.x + 0.5);

  const sheet = page.locator('#sheet');
  await expect(sheet).toHaveAttribute('data-stato', 'meta');
  await riassunto.click();
  await expect(page.locator('#cerca')).toBeVisible();
  await expect(page.locator('#cerca-partenza')).toHaveValue(/Idice/);
  await expect(page.locator('#cerca-input')).toHaveValue(/Casaralta/);
  await page.locator('#cerca-indietro').click();
  await expect(page.locator('#cerca')).toBeHidden();
  await expect(sheet).toHaveAttribute('data-stato', 'meta');
});

test('il riepilogo non duplica la ricerca: la modifica passa dalla barra', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await percorsoFisso(page);
  await senzaRete(page);
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.riepilogo')).toBeVisible({ timeout: 20000 });

  await expect(page.locator('.riep-modifica')).toHaveCount(0);
  await expect(page.locator('#vista-percorso .campi')).toHaveCount(0);
  await expect(page.locator('.riep-orari')).toBeVisible();
  await expect(page.locator('.opzioni')).toBeVisible();

  await page.locator('#barra-percorso').click();
  await expect(page.locator('#cerca')).toBeVisible();
  await expect(page.locator('#cerca-partenza')).toHaveValue(/Idice/);
  await expect(page.locator('#cerca-input')).toHaveValue(/Casaralta/);
  await page.locator('#cerca-scambia').click();
  await expect(page.locator('#cerca-partenza')).toHaveValue(/Casaralta/);
  await expect(page.locator('#cerca-input')).toHaveValue(/Idice/);
});

test('la home contestuale mostra i recenti e le fermate vicine, senza prezzi', async ({ page }) => {
  await senzaRete(page);
  await page.addInitScript(() => localStorage.setItem('tperzc_recenti_v2', JSON.stringify(['10002'])));
  await page.goto('/');
  await chiudiOnboarding(page);
  const sheet = page.locator('#sheet');
  await expect(sheet).toHaveAttribute('data-contesto', 'ricerca');
  await expect(sheet).toBeVisible();
  await expect(page.locator('#barra-percorso')).toContainText('Dove vuoi andare?');
  // La scheda resta a un quarto: due linguette e «Vedi tutte» in cima.
  const tabRecenti = sheet.getByRole('tab', { name: 'Recenti' });
  const tabVicine = sheet.getByRole('tab', { name: 'Vicine' });
  await expect(tabRecenti).toHaveAttribute('aria-selected', 'true');
  await expect(tabVicine).toBeVisible();
  await expect(sheet.getByRole('button', { name: /Vedi tutte/ })).toBeVisible();
  const recente = sheet.locator('#home-pannello [data-azione="home-fermata"]').first();
  await expect(recente).toBeVisible();
  // Cambio linguetta: le vicine si aprono con un tocco.
  await tabVicine.click();
  await expect(tabVicine).toHaveAttribute('aria-selected', 'true');
  await expect(sheet.getByRole('button', { name: 'Attiva il GPS' })).toBeVisible();
  // Senza GPS le fermate vicine non spariscono: si usa il centro della mappa,
  // senza note tecniche in cima all'elenco.
  await expect(sheet.locator('.home-vicine-nota')).toHaveCount(0);
  await expect(sheet.locator('#home-pannello [data-azione="home-fermata"]')).toHaveCount(3);
  // «Vedi tutte» espande la scheda e «Riduci» la riporta al quarto.
  const altezzaQuarto = await sheet.evaluate((el) => el.getBoundingClientRect().height);
  await sheet.getByRole('button', { name: /Vedi tutte/ }).click();
  await expect(sheet).toHaveAttribute('data-stato', 'piena');
  await expect(sheet.getByRole('button', { name: /Riduci/ })).toBeVisible();
  const altezzaPiena = await sheet.evaluate((el) => el.getBoundingClientRect().height);
  expect(altezzaPiena).toBeGreaterThan(altezzaQuarto * 1.5);
  await sheet.getByRole('button', { name: /Riduci/ }).click();
  await expect(sheet).toHaveAttribute('data-stato', 'meta');
  const altezzaRidotta = await sheet.evaluate((el) => el.getBoundingClientRect().height);
  expect(Math.abs(altezzaRidotta - altezzaQuarto)).toBeLessThanOrEqual(2);
  await tabRecenti.click();
  await recente.click();
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('.riep-titolo')).toHaveCount(0);
  await expect(page.locator('.mini')).toBeHidden();
});

test('la fermata mostra i passaggi e le linee nella stessa scheda', async ({ page }) => {
  await senzaRete(page);
  await page.goto('/?fermata=100');
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#sheet')).toHaveAttribute('data-contesto', 'fermata');
  await expect(page.locator('#pannello-fermata-orari')).toBeVisible();
  await expect(page.locator('#pannello-fermata-linee')).toBeVisible();
  await expect(page.locator('.linee-fermata')).toBeVisible();
  await page.locator('.linee-fermata .linea-riga:not([data-linea-arrivo="SANTA EXPRESS"])').first().click();
  await expect(page.locator('#vista-linea')).toBeVisible();
  await expect(page.locator('#sheet')).toHaveAttribute('data-contesto', 'linea');
});

test('la fermata non ha più la barra delle tab', async ({ page }) => {
  await senzaRete(page);
  await page.goto('/?fermata=2');
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#barra-viste')).toHaveCount(0);
  await expect(page.locator('#pannello-fermata-orari')).toBeVisible();
  await expect(page.locator('#pannello-fermata-linee')).toBeVisible();
  await expect(page).not.toHaveURL(/[?&]tab=/);
});

test('la linea aperta dalla fermata torna alla fermata con le sue linee', async ({ page }) => {
  await senzaRete(page);
  await page.goto('/?fermata=2');
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
  const riga = page.locator('#pannello-fermata-linee .linea-riga:not([data-linea-arrivo="SANTA EXPRESS"])').first();
  await expect(riga).toBeVisible();
  const linea = await riga.getAttribute('data-linea-arrivo');
  await riga.click();
  await expect(page.locator('#vista-linea')).toBeVisible();
  await expect(page).toHaveURL(/[?&]linea=/);

  await page.goBack();
  await expect(page.locator('#vista-orari')).toBeVisible();
  await expect(page.locator('#pannello-fermata-linee')).toBeVisible();
  await expect(page).toHaveURL(/[?&]fermata=/);
  // È la stessa fermata di prima, non una fermata qualsiasi.
  await expect(page.locator('#pannello-fermata-linee .linea-riga:not([data-linea-arrivo="SANTA EXPRESS"])').first())
    .toHaveAttribute('data-linea-arrivo', linea);
});

test('la Santa Express porta al Polo Nord solo il 25 dicembre a mezzanotte', async ({ page }) => {
  await senzaRete(page);
  // La data è fissata: la linea si vede solo a dicembre.
  await page.clock.setFixedTime(new Date('2026-12-09T12:00:00'));
  await page.goto('/?linea=SANTA%20EXPRESS');
  const vista = page.locator('#vista-linea');
  await expect(vista).toBeVisible({ timeout: 20000 });
  await expect(vista.locator('.santa-badge')).toHaveText('SANTA EXPRESS');
  await expect(vista).toContainText('solo il 25 dicembre, a mezzanotte');
  await expect(vista).toContainText('ferma in tutte le');
  const tappe = vista.locator('.santa-timeline .linea-stop');
  await expect(tappe.nth(0)).toHaveText('Piazza Maggiore');
  await expect(tappe.nth(1)).toContainText('tutte le altre fermate');
  await expect(tappe.nth(2)).toHaveText('Polo Nord');
  await expect(vista.locator('.santa-timeline .linea-ora'))
    .toHaveText(['00:00', '00:15']);

  // Il Polo Nord è una fermata vera: si apre e porta la linea nel tab Linee.
  await vista.locator('[data-fermata-linea="SANTA-POLO"]').click();
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('.orari-nome')).toContainText('Polo Nord');
  const riga = page.locator('#pannello-fermata-linee .linea-riga', { hasText: 'SANTA EXPRESS' });
  await expect(riga).toContainText('25 dicembre · mezzanotte');
  await riga.click();
  await expect(page.locator('#vista-linea')).toContainText('solo il 25 dicembre, a mezzanotte');

  // Passa da tutte le fermate: la linea compare nel tab Linee di ognuna.
  await page.goto('/?fermata=2');
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#pannello-fermata-linee')).toContainText('SANTA EXPRESS');

  // Si trova anche cercando «Natale», senza sapere il nome della linea.
  await page.goto('/');
  await chiudiOnboarding(page);
  // Nelle righe delle fermate l'easter egg non compare: solo nel dettaglio.
  await expect(page.locator('#home-pannello .voce-meta', { hasText: 'SANTA EXPRESS' })).toHaveCount(0);
  await page.locator('#barra-percorso').click();
  await attendiLineeRicerca(page);
  await page.locator('#cerca-input').fill('babbo natale');
  await expect(page.locator('#overlay-lista .voce[data-linea="SANTA EXPRESS"]')).toBeVisible();
  await expect(page.locator('#overlay-lista .voce[data-voce] .voce-meta', { hasText: 'SANTA EXPRESS' })).toHaveCount(0);
});

test('la Santa Express non compare fuori dal periodo di Natale', async ({ page }) => {
  await senzaRete(page);
  await page.clock.setFixedTime(new Date('2026-07-09T12:00:00'));
  // A luglio la linea non è tra quelle di Piazza Maggiore.
  await page.goto('/?fermata=100');
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#pannello-fermata-linee')).not.toContainText('SANTA EXPRESS');

  // Nemmeno la ricerca la propone, anche se «Santa» trova altre fermate.
  await page.goto('/');
  await chiudiOnboarding(page);
  await page.locator('#barra-percorso').click();
  await attendiLineeRicerca(page);
  await page.locator('#cerca-input').fill('santa');
  await expect(page.locator('#overlay-lista .voce').first()).toBeVisible();
  await expect(page.locator('#overlay-lista .voce[data-linea="SANTA EXPRESS"]')).toHaveCount(0);
});

test('San Petronio Express compare in ogni fermata solo il 4 ottobre', async ({ page }) => {
  await senzaRete(page);
  await page.clock.setFixedTime(new Date('2026-10-04T12:00:00'));
  for (const id of ['100', '2', '10002']) {
    await page.goto('/?fermata=' + id);
    await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
    await expect(page.locator('#pannello-fermata-linee')).toContainText('SAN PETRONIO EXPRESS');
  }

  // Il giorno dopo il servizio non esiste più, in nessuna fermata.
  await page.clock.setFixedTime(new Date('2026-10-06T12:00:00'));
  for (const id of ['100', '2', '10002']) {
    await page.goto('/?fermata=' + id);
    await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
    await expect(page.locator('#pannello-fermata-linee')).not.toContainText('SAN PETRONIO EXPRESS');
  }
});

test('Halloween Express compare ovunque solo il 30 e 31 ottobre', async ({ page }) => {
  await senzaRete(page);
  await page.clock.setFixedTime(new Date('2026-10-31T12:00:00'));
  for (const id of ['100', '2', '10002']) {
    await page.goto('/?fermata=' + id);
    await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
    await expect(page.locator('#pannello-fermata-linee')).toContainText('HALLOWEEN EXPRESS');
  }

  // Il 29 ottobre non c'è ancora.
  await page.clock.setFixedTime(new Date('2026-10-29T12:00:00'));
  await page.goto('/?fermata=100');
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#pannello-fermata-linee')).not.toContainText('HALLOWEEN EXPRESS');
});

test('Stelle Express compare solo la notte di San Lorenzo', async ({ page }) => {
  await senzaRete(page);
  await page.clock.setFixedTime(new Date('2026-08-10T22:00:00'));
  for (const id of ['100', '2', '10002']) {
    await page.goto('/?fermata=' + id);
    await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
    await expect(page.locator('#pannello-fermata-linee')).toContainText('STELLE EXPRESS');
  }

  await page.clock.setFixedTime(new Date('2026-08-11T12:00:00'));
  await page.goto('/?fermata=100');
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#pannello-fermata-linee')).not.toContainText('STELLE EXPRESS');
});

test('San Valentino Express ora è attivo a febbraio', async ({ page }) => {
  await senzaRete(page);
  await page.clock.setFixedTime(new Date('2026-02-14T12:00:00'));
  await page.goto('/?fermata=100');
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#pannello-fermata-linee')).toContainText('SAN VALENTINO EXPRESS');
});

test('la scorciatoia Casa apre gli arrivi della fermata di casa', async ({ page }) => {
  await senzaRete(page);
  await page.addInitScript(() => {
    localStorage.setItem('tperzc_preferiti_v1', JSON.stringify({
      casa: {
        id: '100', nome: 'Bologna - Piazza Maggiore', indirizzo: 'Piazza Re Enzo',
        lat: 44.494, lon: 11.343, zona: '500', tipo: 'bus', genere: 'luogo', categoria: 'Fermata'
      }
    }));
  });
  await page.goto('/?vai=casa');
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('.orari-nome')).toContainText('Piazza Maggiore');
  await expect(page.locator('#pannello-fermata-linee')).toBeVisible();
});

test('un servizio spento non compare nemmeno nella sua finestra', async ({ page }) => {
  await senzaRete(page);
  await page.clock.setFixedTime(new Date('2027-01-06T12:00:00'));
  await page.goto('/?fermata=100');
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#pannello-fermata-linee')).not.toContainText('BEFANA EXPRESS');
});

test('la corsa scelta nella linea resta dopo il reload e il ritorno', async ({ page }) => {
  await senzaRete(page);
  await page.goto('/?fermata=2');
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
  await page.locator('#pannello-fermata-linee .linea-riga:not([data-linea-arrivo="SANTA EXPRESS"])').first().click();
  const vista = page.locator('#vista-linea');
  await expect(vista).toBeVisible();
  const tabs = vista.locator('.linea-orario');
  await expect(tabs.nth(1)).toBeVisible({ timeout: 20000 });

  // La seconda corsa: orario e corsa finiscono nell'URL e nella timeline.
  await tabs.nth(1).click();
  const attiva = vista.locator('.linea-orario.attivo');
  await expect(attiva).toHaveCount(1);
  const corsa = await attiva.getAttribute('data-linea-corsa');
  const ora = await attiva.getAttribute('data-linea-ora');
  await expect.poll(async () => new URL(page.url()).searchParams.get('lineaOra')).toBe(ora);
  await expect.poll(async () => new URL(page.url()).searchParams.get('lineaCorsa')).toBe(corsa);
  await expect(vista.locator('.linea-timeline li.corrente .linea-ora')).toHaveText(ora);

  // Ricaricando si riapre la stessa corsa, con lo stesso orario di partenza.
  await page.reload();
  await expect(page.locator('#vista-linea')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('.linea-orario[data-linea-corsa="' + corsa + '"]'))
    .toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.linea-timeline li.corrente .linea-ora')).toHaveText(ora);

  // Aprendo una fermata l'URL resta di fermata; il ritorno riporta la corsa.
  await page.locator('.linea-timeline [data-fermata-linea]').first().click();
  await expect(page.locator('#vista-orari')).toBeVisible();
  await expect(page).toHaveURL(/[?&]fermata=/);
  await expect(page).not.toHaveURL(/[?&]linea=/);
  await page.goBack();
  await expect(page.locator('#vista-linea')).toBeVisible();
  await expect(page.locator('.linea-orario[data-linea-corsa="' + corsa + '"]'))
    .toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.linea-timeline li.corrente .linea-ora')).toHaveText(ora);
});

test('a 320 px la barra e la ricerca restano leggibili', async ({ page }) => {
  await senzaRete(page);
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/');
  await chiudiOnboarding(page);
  const barra = await page.locator('#barra').boundingBox();
  const ricerca = await page.locator('#barra-percorso').boundingBox();
  expect(barra.height).toBe(56);
  expect(ricerca.height).toBe(52);
  expect(ricerca.x).toBeGreaterThanOrEqual(0);
  expect(ricerca.x + ricerca.width).toBeLessThanOrEqual(320);
  await expect(page.locator('#barra-percorso')).toContainText('Dove vuoi andare?');
});

test('il tasto indietro chiude la ricerca prima del viaggio', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page);
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.riepilogo')).toBeVisible({ timeout: 20000 });
  await page.locator('#barra-percorso').click();
  await expect(page.locator('#cerca')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#cerca')).toBeHidden();
  await expect(page.locator('.riepilogo')).toBeVisible();
});

test('un percorso con cambio lascia una guardia pronta per il Worker', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page);
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.riepilogo')).toBeVisible({ timeout: 20000 });
  await expect.poll(async () => page.evaluate(() => {
    try { return JSON.parse(localStorage.getItem('tperzc_guardia_v1')); } catch (errore) { return null; }
  })).toBeTruthy();
  const guardia = await page.evaluate(() => JSON.parse(localStorage.getItem('tperzc_guardia_v1')));
  assert.equal(guardia.giorno, '2026-11-28');
  assert.equal(guardia.tappe.length, 2);
  assert.equal(guardia.tappe[0].linea, '25');
  assert.equal(guardia.tappe[1].linea, '27');
  assert.equal(guardia.tappe[0].da, '10002');
  assert.ok(guardia.tappe[1].partenza > guardia.tappe[0].arrivo);
});

test('la guardia programma uscita e controllo del cambio con il pianificatore reale', async ({ page }) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('tperzc_push_v1', '1');
      localStorage.setItem('tperzc_lingua_v1', 'it');
      localStorage.setItem('tperzc_onboarding_visto_v1', '1');
      Object.defineProperty(window, 'Notification', {
        configurable: true,
        value: { permission: 'granted', requestPermission: function () { return Promise.resolve('granted'); } }
      });
    } catch (errore) { /* storage negato */ }
  });
  await percorsoFisso(page, [
    { tipo: 3, linea: '25', da: '10002', a: '1', partenza: 9 * 3600 + 50 * 60, arrivo: 10 * 3600, inizioCorsa: 9 * 3600 + 40 * 60, fermate: 3, attesa: 0, camminoPrima: null, forma: 0 },
    { tipo: 3, linea: '27', da: '1', a: '4305', partenza: 10 * 3600 + 10 * 60, arrivo: 10 * 3600 + 20 * 60, fermate: 2, attesa: 600, camminoPrima: null, forma: 0 }
  ]);
  await senzaRete(page);
  // Il vero motore con solo l'invio sostituito: così i pianificatori sono
  // quelli di produzione e il test vede l'elenco che arriverebbe al Worker.
  await page.route('**/app.min.js', async (route) => {
    const risposta = await route.fetch();
    const corpo = await risposta.text() + '\n' +
      'window.Push.attivo = function () { return true; };\n' +
      'window.Push.sincronizza = function (elenco) { window.__promemoriaPush = elenco; return Promise.resolve({ esito: "ok" }); };';
    await route.fulfill({ status: 200, contentType: 'text/javascript', body: corpo });
  });
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.riepilogo')).toBeVisible({ timeout: 20000 });
  await expect.poll(async () => page.evaluate(() => Array.isArray(window.__promemoriaPush))).toBe(true);
  const voci = await page.evaluate(() => window.__promemoriaPush || []);
  const uscita = voci.find((voce) => voce.tipo === 'guardia-uscita');
  const cambio = voci.find((voce) => voce.tipo === 'guardia-cambio');
  assert.ok(uscita, 'manca l’avviso per uscire');
  assert.ok(cambio, 'manca il controllo del cambio');
  assert.match(uscita.titolo, /Esci ora: linea 25/);
  assert.equal(cambio.buffer, 10 * 60);
  assert.equal(cambio.prossimaLinea, '27');
  const salvata = await page.evaluate(() => JSON.parse(localStorage.getItem('tperzc_guardia_v1')));
  assert.equal(salvata.tappe[0].inizioCorsa, 9 * 3600 + 40 * 60);
  assert.equal(cambio.tag.slice(0, 15), 'guardia-cambio-');
});

test('un percorso a tre gambe programma anche il secondo cambio e le altre cancellazioni', async ({ page }) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('tperzc_push_v1', '1');
      localStorage.setItem('tperzc_lingua_v1', 'it');
      localStorage.setItem('tperzc_onboarding_visto_v1', '1');
      Object.defineProperty(window, 'Notification', {
        configurable: true,
        value: { permission: 'granted', requestPermission: function () { return Promise.resolve('granted'); } }
      });
    } catch (errore) { /* storage negato */ }
  });
  await percorsoFisso(page, [
    { tipo: 3, linea: '25', da: '10002', a: '1', partenza: 9 * 3600 + 30 * 60, arrivo: 9 * 3600 + 50 * 60, inizioCorsa: 9 * 3600 + 25 * 60, fermate: 3, attesa: 0, camminoPrima: null, forma: 0 },
    { tipo: 3, linea: '27', da: '1', a: '4305', partenza: 10 * 3600, arrivo: 10 * 3600 + 20 * 60, inizioCorsa: 9 * 3600 + 55 * 60, fermate: 2, attesa: 600, camminoPrima: null, forma: 0 },
    { tipo: 2, linea: 'S1A', da: '4305', a: 'TRN001', partenza: 10 * 3600 + 30 * 60, arrivo: 11 * 3600, inizioCorsa: 10 * 3600 + 25 * 60, fermate: 4, attesa: 900, camminoPrima: null, forma: 0 }
  ]);
  await senzaRete(page);
  await page.route('**/app.min.js', async (route) => {
    const risposta = await route.fetch();
    const corpo = await risposta.text() + '\n' +
      'window.Push.attivo = function () { return true; };\n' +
      'window.Push.sincronizza = function (elenco) { window.__promemoriaPush = elenco; return Promise.resolve({ esito: "ok" }); };';
    await route.fulfill({ status: 200, contentType: 'text/javascript', body: corpo });
  });
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.riepilogo')).toBeVisible({ timeout: 20000 });
  await expect.poll(async () => page.evaluate(() => Array.isArray(window.__promemoriaPush))).toBe(true);
  const voci = await page.evaluate(() => window.__promemoriaPush || []);
  const cambi = voci.filter((voce) => voce.tipo === 'guardia-cambio');
  const cancellazioni = voci.filter((voce) => voce.tipo === 'guardia-cancellazione');
  const ritardi = voci.filter((voce) => voce.tipo === 'guardia-ritardo');
  assert.equal(cambi.length, 2);
  assert.equal(cambi[1].linea, '27');
  assert.equal(cambi[1].prossimaLinea, 'S1A');
  assert.equal(cancellazioni.length, 3);
  assert.equal(cancellazioni[1].linea, '27');
  assert.equal(cancellazioni[2].linea, 'S1A');
  assert.equal(ritardi.length, 1);
  assert.equal(ritardi[0].linea, 'S1A');
});

test('un ritardo live rende arancione il cambio a rischio, con il motivo', async ({ page }) => {
  // Qui conta la corsa 25 con il suo ritardo, non le alternative del fixture:
  // le chiamate successive restituiscono la stessa linea, senza varianti finte.
  await percorsoFisso(page, null, { stesseLinee: true });
  await senzaRete(page, {
    hellobusRisposta: (url) => {
      const target = decodeURIComponent(url);
      if (/fermata=10002(&|$)/.test(target) && /linea=25(&|$)/.test(target)) {
        // 180 secondi di ritardo sul bus che arriva al cambio: dei 242 secondi
        // di buffer ne restano 62, abbastanza per il rischio ma non per
        // perdere il cambio (che farebbe scartare l'opzione).
        return 'TperHellobus: 25 DaSatellite 09:08 (Bus 5151)';
      }
      // Le altre tappe non hanno un ritardo noto: il rischio deve venire dalla
      // prima corsa, non da un dato inventato per le altre.
      return 'TperHellobus: NESSUNA ALTRA CORSA';
    }
  });
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  // Il pannello contestuale può stare tutto in HALF: si aspetta l'azione,
  // non uno scorrimento che non serve più.
  await expect(page.locator('[data-azione="dettagli"]')).toBeVisible({ timeout: 20000 });
  // Il dato live arriva dopo il primo risultato: il dettaglio si apre quando
  // il rischio è già nello stato, non mentre il pannello sta ancora cambiando.
  await expect(page.locator('.riep-meta')).toContainText('1 corsa su 2 con dati in tempo reale', { timeout: 20000 });
  // Il dettaglio sta sotto il riepilogo: si apre come farebbe una persona.
  await page.locator('[data-azione="dettagli"]').click();
  const cambio = page.locator('.cambio.cambio-rischio').first();
  await expect(cambio).toBeVisible({ timeout: 20000 });
  await expect(cambio).toContainText('a rischio');
  await expect(cambio).toContainText('ritardo di 3 min sulla corsa che arriva');
  // La riga è quella del cambio, non un avviso generico da un'altra parte.
  await expect(page.locator('.dettaglio .cambio')).toHaveCount(1);
  // La riga live dichiara una confidenza calibrata, mai il 100%.
  const extraLive = page.locator('.dettaglio .corsa').first().locator('.corsa-info-extra').first();
  await expect(extraLive).toContainText('Live');
  const testoConfidenza = await extraLive.textContent();
  const confidenza = Number((/conf\. (\d+)%/.exec(testoConfidenza) || [])[1]);
  expect(confidenza).toBeGreaterThan(60);
  expect(confidenza).toBeLessThan(92);
  // Una corsa su due ha un ritardo noto: niente verdetto, ma la copertura
  // dichiarata, così «in orario» non viene promesso per tutto il viaggio.
  const meta = page.locator('.riep-meta');
  await expect(meta).toContainText('1 corsa su 2 con dati in tempo reale');
  await expect(meta).not.toContainText('in orario');
  await expect(meta).not.toContainText('ritardi in corso');
});

test('il ritardo del treno arriva in scheda e pesa su tutto il viaggio', async ({ page }) => {
  await percorsoFisso(page, [
    { tipo: 2, linea: 'REG', da: 'TRN001', a: 'TRN010', partenza: 32700, arrivo: 34000, fermate: 2, attesa: 0, camminoPrima: null, forma: 0 }
  ]);
  await senzaRete(page, { treni: true });
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  const live = page.locator('#live-percorso');
  await expect(live).toContainText('5 min di ritardo', { timeout: 20000 });
  // Il ritardo non resta sulla riga del treno: entra nel verdetto del viaggio.
  await expect(page.locator('.riep-meta')).toContainText('qualche ritardo');
});

test('alla stazione gli orari dei treni arrivano da ViaggiaTreno', async ({ page }) => {
  await senzaRete(page, { treniStazione: true });
  await page.goto('/?fermata=TRN001');
  const live = page.locator('.arrivo[data-live="1"]');
  await expect(live.filter({ hasText: 'Roma Termini' })).toHaveCount(1, { timeout: 20000 });
  await expect(live.filter({ hasText: 'Milano Centrale' })).toHaveCount(1);
  await expect(page.locator('.arrivo[data-linea-arrivo="FR"]')).toHaveCount(1);
});

test('senza risposta live il ritardo arriva dallo storico ed è dichiarato stimato', async ({ page }) => {
  await percorsoFisso(page, null, { stesseLinee: true });
  await page.addInitScript(() => {
    const osservazioni = [];
    for (let i = 0; i < 5; i += 1) {
      osservazioni.push({ linea: '25', giorno: 6, ora: 9, ritardo: 180, ts: 1795000000000 + i });
    }
    localStorage.setItem('tperzc_storico_ritardi_v3', JSON.stringify(osservazioni));
  });
  await senzaRete(page, { hellobusRisposta: () => 'TperHellobus: NESSUNA ALTRA CORSA' });
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  // Lo storico arriva dopo il primo risultato: si apre il dettaglio quando la
  // stima è già nello stato, non mentre il pannello sta ancora ricalcolando.
  await expect(page.locator('.riep-meta')).toContainText('ritardo stimato', { timeout: 20000 });
  await page.waitForTimeout(300);
  await expect(page.locator('[data-azione="dettagli"]')).toBeVisible({ timeout: 20000 });
  await page.locator('[data-azione="dettagli"]').click();
  const prima = page.locator('.dettaglio .corsa').first();
  // La mediana dello storico è 3 minuti: compare, ma come stima, non come live.
  await expect(prima).toContainText('+3 min', { timeout: 20000 });
  await expect(prima).toContainText('stimati');
  await expect(page.locator('.riep-meta')).toContainText('ritardo stimato');
  // Niente verdetto live su una corsa che non ha risposto.
  await expect(page.locator('.riep-meta')).not.toContainText('in orario');
  // I livelli 4 e 6 usano lo stesso storico: previsione con banda e uscita
  // consigliata, dichiarate come stima e non come dato live.
  const nota = page.locator('.riepilogo .nota-percorso');
  await expect(nota).toContainText('Arrivo previsto', { timeout: 20000 });
  await expect(nota).toContainText('fiducia');
  await expect(nota).toContainText('Esci alle 09:06 (1 min dopo)');
});

test('con un cambio a rischio la nota del percorso propone il Piano B', async ({ page }) => {
  await percorsoFisso(page, null, { pianoB: true });
  await senzaRete(page, {
    hellobusRisposta: (url) => {
      const target = decodeURIComponent(url);
      if (/fermata=10002(&|$)/.test(target) && /linea=25(&|$)/.test(target)) {
        return 'TperHellobus: 25 DaSatellite 09:08 (Bus 5151)';
      }
      return 'TperHellobus: NESSUNA ALTRA CORSA';
    }
  });
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.riepilogo .nota-percorso'))
    .toContainText('Piano B: linea 27 alle 09:06 (+7 min)', { timeout: 20000 });
});

test('una fermata NO_DATA vicina mostra Live non ancora disponibile invece di una stima live', async ({ page }) => {
  await percorsoFisso(page, [
    { tipo: 3, linea: '25', da: '10002', a: '1', partenza: 32700, arrivo: 33020, fermate: 3, attesa: 0, camminoPrima: null, forma: 0, capolineaId: '1' },
    { tipo: 3, linea: '27', da: '1', a: '4305', partenza: 33262, arrivo: 34000, fermate: 2, attesa: 242, camminoPrima: null, forma: 0 }
  ]);
  await senzaRete(page, {
    hellobusRisposta: (url) => {
      const target = decodeURIComponent(url);
      if (/fermata=10002(&|$)/.test(target) && /linea=25(&|$)/.test(target)) {
        return 'TperHellobus: 25 Previsto 09:05 (Bus 5151)';
      }
      return 'TperHellobus: NESSUNA ALTRA CORSA';
    }
  });
  await busOneNoData(page);
  await datiFermi(page);
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.riep-meta')).toContainText('live non ancora disponibile', { timeout: 20000 });
  await expect(page.locator('.riep-meta')).not.toContainText('in orario');
  const riquadro = page.locator('#live-percorso');
  await expect(riquadro.locator('.tag-orario')).toHaveText('ORARIO');
  await expect(riquadro).toContainText('Live non ancora disponibile');
  await expect(riquadro).not.toContainText('LIVE');
  await page.locator('[data-azione="dettagli"]').click();
  const prima = page.locator('.dettaglio .corsa').first();
  await expect(prima.locator('.tratta-stato')).toHaveText('Live non ancora disponibile');
  await expect(prima.locator('.corsa-info-extra').first()).not.toContainText('Live');
});

test('una fermata NO_DATA lontana resta sull’orario previsto, senza etichetta live', async ({ page }) => {
  await percorsoFisso(page, [
    { tipo: 3, linea: '25', da: '10002', a: '1', partenza: 33600, arrivo: 33920, fermate: 3, attesa: 0, camminoPrima: null, forma: 0, capolineaId: '1' },
    { tipo: 3, linea: '27', da: '1', a: '4305', partenza: 34162, arrivo: 34900, fermate: 2, attesa: 362, camminoPrima: null, forma: 0 }
  ]);
  await senzaRete(page, {
    hellobusRisposta: (url) => {
      const target = decodeURIComponent(url);
      if (/fermata=10002(&|$)/.test(target) && /linea=25(&|$)/.test(target)) {
        return 'TperHellobus: 25 Previsto 09:20 (Bus 5151)';
      }
      return 'TperHellobus: NESSUNA ALTRA CORSA';
    }
  });
  await busOneNoData(page);
  await datiFermi(page);
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  const riquadro = page.locator('#live-percorso');
  await expect(riquadro).toContainText('Bus 25', { timeout: 20000 });
  await expect(riquadro).not.toContainText('Live non ancora disponibile');
  await expect(page.locator('.riep-meta')).not.toContainText('live non ancora disponibile');
  await page.locator('[data-azione="dettagli"]').click();
  const prima = page.locator('.dettaglio .corsa').first();
  await expect(prima.locator('.tratta-stato')).toHaveText('Orario previsto');
  await expect(prima.locator('.corsa-info-extra').first()).not.toContainText('Live');
});

test('nessun errore JavaScript sulle schermate principali', async ({ page }) => {
  const errori = [];
  page.on('pageerror', (errore) => errori.push(String((errore && errore.message) || errore)));
  await senzaRete(page, { hellobus: true });
  await page.goto('/?fermata=100');
  await expect(page.locator('#vista-orari')).toBeVisible();
  await page.waitForTimeout(1200);
  expect(errori).toEqual([]);
});

test('la proposta del push arriva alla terza volta la stessa fermata, una volta sola', async ({ page }) => {
  await senzaRete(page);
  const proposta = page.locator('#proposta-push');
  for (let giro = 0; giro < 3; giro += 1) {
    await page.goto('/?fermata=100');
    await expect(page.locator('#vista-orari')).toBeVisible();
  }
  await expect(proposta).toBeVisible({ timeout: 10000 });
  await expect(proposta).toContainText("anche con l'app chiusa");
  await page.locator('#proposta-push-no').click();
  await expect(proposta).toBeHidden();
  // «Non ora» è una risposta: alla quarta apertura non torna.
  await page.goto('/?fermata=100');
  await expect(page.locator('#vista-orari')).toBeVisible();
  await page.waitForTimeout(2000);
  await expect(proposta).toBeHidden();
});

// Diritto di accesso e cancellazione: il pannello deve mostrare davvero le
// chiavi scritte nel telefono, non un elenco decorativo.
test('i tuoi dati elenca le chiavi locali e le FAQ si cercano', async ({ page }) => {
  await page.goto('/');
  await chiudiOnboarding(page);
  await page.evaluate(() => localStorage.setItem('tperzc_prova_v1', 'prova'));
  await apriImpostazioni(page);
  await page.locator('#menu-dati').click();
  const pannello = page.locator('#pannello-dati');
  await expect(pannello).toBeVisible();
  await expect(pannello).toContainText('tperzc_prova_v1');
  await expect(page.locator('#dati-cancella')).toBeVisible();
  await pannello.locator('.impostazioni-testa button').click();
  await expect(pannello).toBeHidden();
  // Il pannello chiude le Impostazioni: per cercare nelle FAQ si riaprono.
  await apriImpostazioni(page);
  await page.locator('#menu-faq').click();
  await expect(page.locator('#pannello-faq')).toBeVisible();
  await page.locator('#faq-cerca').fill('offline');
  await expect(page.locator('#faq-elenco [data-voce]:not([hidden])')).toHaveCount(1);
});

// Harness di campo: GPS finto e feed BusOne registrato. Non è una simulazione
// del browser intero: il percorso resta quello vero del fixture, ma la
// posizione e il veicolo sono controllati dal test.
async function gpsFinto(page, puntoFisso) {
  await page.addInitScript((puntoFisso) => {
    const punto = {
      coords: {
        latitude: puntoFisso ? puntoFisso.lat : 44.5012,
        longitude: puntoFisso ? puntoFisso.lon : 11.3421,
        accuracy: 8
      },
      timestamp: Date.now()
    };
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (ok) => setTimeout(() => ok(punto), 50),
        watchPosition: (ok) => { setTimeout(() => ok(punto), 120); return 1; },
        clearWatch: () => {}
      }
    });
  }, puntoFisso || null);
}

async function datiFermi(page) {
  await page.addInitScript(() => {
    try { localStorage.setItem('tperzc_versione_dati_v1', 'prova-stabile'); } catch (errore) { /* storage pieno */ }
  });
  await page.route('**/data/versione.json*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ schema: 1, versione: 'prova-stabile', conteggi: null })
  }));
}

async function busOneNoData(page) {
  await page.route('**/app.min.js', async (route) => {
    const risposta = await route.fetch();
    const corpo = await risposta.text() + '\n' + [
      'Object.assign(window.BusOne, {',
      '  prepara: function () { return Promise.resolve({ fresco: true, veicoli: [], corse: [] }); },',
      '  incrociaDati: function (veicoli, corse, query) {',
      '    if (query && String(query.linea).indexOf("25") === 0) {',
      '      return { corsa: "t25", noData: true, gps: false, ritardo: null, ritardoArrivo: null, cancellata: false, lettoIl: Date.now() };',
      '    }',
      '    return null;',
      '  }',
      '});'
    ].join('\n');
    await route.fulfill({ status: 200, contentType: 'text/javascript', body: corpo });
  });
}

async function busOneFinto(page, opzioni) {
  const o = opzioni || {};
  await page.route('**/app.min.js', async (route) => {
    const risposta = await route.fetch();
    const corpo = await risposta.text() + '\n' + [
      'Object.assign(window.BusOne, {',
      '  prepara: function () { return Promise.resolve({ fresco: true, veicoli: [], corse: [] }); },',
      '  incrociaDati: function (veicoli, corse, query) {',
      '    if (' + JSON.stringify(o.soloLinea || null) + ' && query && query.linea !== ' + JSON.stringify(o.soloLinea || null) + ') return null;',
      '    return { gps: true, ritardo: ' + Number(o.ritardo != null ? o.ritardo : 120) + ', veicolo: { id: ' + JSON.stringify(o.veicoloId == null ? null : String(o.veicoloId)) + ', lat: 44.4985, lon: 11.3401, ts: Date.now() } };',
      '  }',
      '});'
    ].join('\n');
    await route.fulfill({ status: 200, contentType: 'text/javascript', body: corpo });
  });
}

test('HelloBus live: con il bus ID di BusOne vince la riga del bus giusto', async ({ page }) => {
  await percorsoFisso(page, [
    { tipo: 3, linea: '25', da: '10002', a: '1', partenza: 32700, arrivo: 33020, fermate: 3, attesa: 0, camminoPrima: null, forma: 0, capolineaId: '1' },
    { tipo: 3, linea: '27', da: '1', a: '4305', partenza: 33262, arrivo: 34000, fermate: 2, attesa: 242, camminoPrima: null, forma: 0, capolineaId: '4305' }
  ], { stesseLinee: true });
  await senzaRete(page, {
    hellobusRisposta: (url) => {
      const target = decodeURIComponent(url);
      if (/fermata=10002(&|$)/.test(target) && /linea=25(&|$)/.test(target)) {
        // La riga più vicina alle 09:05 è Bus 5151, ma BusOne dice che questa
        // corsa è del bus 5200 (09:12): deve vincere il bus ID.
        return 'TperHellobus: 25 DaSatellite 09:07 (Bus 5151), 25 DaSatellite 09:12 (Bus 5200)';
      }
      return 'TperHellobus: NESSUNA ALTRA CORSA';
    }
  });
  await busOneFinto(page, { veicoloId: '5200', soloLinea: '25' });
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  const live = page.locator('#live-percorso');
  await expect(live).toContainText('ore 09:12', { timeout: 20000 });
  await expect(live).toContainText('tra 12 min');
  await expect(live).toContainText('7 min di ritardo');
  await expect(live).not.toContainText('ore 09:07');
  // Anche la tappa del percorso usa la riga del bus 5200: +7 min, non +2.
  await expect(page.locator('[data-azione="dettagli"]')).toBeVisible({ timeout: 20000 });
  await page.locator('[data-azione="dettagli"]').click();
  const prima = page.locator('.dettaglio .corsa').first();
  await expect(prima.locator('.tratta-stato')).toContainText('+7 min');
});

// GPS reale lungo un tracciato vero: il feed BusOne dichiara una corsa con le
// fermate della forma 0 e il veicolo su un suo vertice. La stima tocca la
// tabella fermata→vertice di data/tracciati.json, che usa indici numerici.
async function busOneCorsaGps(page, o) {
  await page.route('**/app.min.js', async (route) => {
    const risposta = await route.fetch();
    const corpo = await risposta.text() + '\n' + [
      'Object.assign(window.BusOne, {',
      '  prepara: function () { return Promise.resolve({ fresco: true, veicoli: [], corse: ' + JSON.stringify(o.corse) + ' }); },',
      '  incrociaDati: function () { return { corsa: ' + JSON.stringify(o.corsaId) + ', gps: true, ritardo: 0, ritardoArrivo: 0, cancellata: false, lettoIl: Date.now(), veicolo: { id: "B1", lat: ' + Number(o.lat) + ', lon: ' + Number(o.lon) + ', ts: Date.now() / 1000 } }; }',
      '});'
    ].join('\n');
    await route.fulfill({ status: 200, contentType: 'text/javascript', body: corpo });
  });
}

test('la stima GPS del bus usa gli indici numerici della tabella dei tracciati', async ({ page }) => {
  const fs = require('node:fs');
  const path = require('node:path');
  const { pathToFileURL } = require('node:url');
  const routing = (await import(pathToFileURL(path.join(__dirname, '..', 'routing.js')).href)).default;
  const orari = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'orari.json'), 'utf8'));
  const tracciati = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'tracciati.json'), 'utf8'));
  const fetchOriginale = global.fetch;
  global.fetch = async (url) => ({ ok: true, json: async () => (String(url) === 'tracciati-e2e' ? tracciati : orari) });
  try {
    await routing.carica('', 'orari-e2e');
    await routing.caricaTracciati('', 'tracciati-e2e');
  } finally {
    global.fetch = fetchOriginale;
  }
  const forma = 0;
  const geometria = routing.formaDettaglio(forma);
  const fermate = orari.fermate;
  const tappeForma = [];
  for (let k = 0; k + 1 < geometria.posizioni.length && tappeForma.length < 5; k += 2) {
    const id = fermate[geometria.posizioni[k]];
    const vertice = geometria.posizioni[k + 1];
    if (id != null) tappeForma.push({ id: String(id), vertice });
  }
  expect(tappeForma.length).toBeGreaterThanOrEqual(5);
  const [prima, secondo, , , quinta] = tappeForma;
  expect(routing.indiceFermata(prima.id)).toBe(geometria.posizioni[0]);
  // Orari finti ma coerenti: 09:00 + 5 minuti a fermata. Il veicolo è fermo al
  // secondo vertice, quindi la stima alla quinta fermata vale 15 minuti.
  const fermateCorsa = tappeForma.map((s, i) => ({
    id: s.id, arrivoSec: 32400 + i * 300, partenzaSec: 32400 + i * 300
  }));
  const punto = geometria.punti[secondo.vertice];
  await percorsoFisso(page, [
    { tipo: 3, linea: '25', da: prima.id, a: quinta.id, partenza: 32400, arrivo: 32400 + 4 * 300, fermate: 5, attesa: 0, camminoPrima: null, forma, capolineaId: quinta.id }
  ], { datiReali: true });
  await senzaRete(page);
  await busOneCorsaGps(page, {
    corsaId: 'corsa-gps-reale',
    corse: [{ id: 'corsa-gps-reale', fermate: fermateCorsa }],
    lat: punto[0], lon: punto[1]
  });
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  const live = page.locator('#live-percorso');
  await expect(live).toContainText('arrivo stimato tra 15 min (confidenza 90%)', { timeout: 20000 });
  await expect(live.locator('.tag-live')).toHaveText('LIVE');
});

test('il GPS finto avvia la navigazione e il bus live compare sulla mappa', async ({ page }) => {
  await percorsoFisso(page, [
    { tipo: 3, linea: '25', da: '10002', a: '1', partenza: 32700, arrivo: 33020, fermate: 3, attesa: 0, camminoPrima: null, forma: 0, capolineaId: '1' },
    { tipo: 3, linea: '27', da: '1', a: '4305', partenza: 33262, arrivo: 34000, fermate: 2, attesa: 242, camminoPrima: null, forma: 0 }
  ]);
  await senzaRete(page);
  await gpsFinto(page);
  await busOneFinto(page);
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.opzione-riga').first()).toBeVisible({ timeout: 20000 });
  await page.locator('[data-azione="avvia-navigazione"]').first().click();
  await expect(page.locator('#nav')).toBeVisible();
  await expect(page.locator('#nav-titolo')).not.toHaveText('Navigazione');
  await expect(page.locator('#nav-bus')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#nav-bus')).toContainText(/Bus \d+/);
  await expect(page.locator('.bus-nav-marker')).toBeVisible();
});

test('in navigazione l’offline resta visibile e non cancella il percorso', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page);
  await gpsFinto(page);
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.opzione-riga').first()).toBeVisible({ timeout: 20000 });
  await page.locator('[data-azione="avvia-navigazione"]').first().click();
  await expect(page.locator('#nav')).toBeVisible();
  await page.context().setOffline(true);
  await page.evaluate(() => window.dispatchEvent(new Event('offline')));
  await expect(page.locator('#nav-offline')).toBeVisible();
  await expect(page.locator('#nav')).toBeVisible();
  await page.context().setOffline(false);
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(page.locator('#nav-offline')).toBeHidden();
});

test('in navigazione un cantiere vicino alla corsa mostra l’avviso', async ({ page }) => {
  await percorsoFisso(page, [
    { tipo: 3, linea: '25', da: '10002', a: '1', partenza: 32700, arrivo: 33020, fermate: 3, attesa: 0, camminoPrima: null, forma: 0, capolineaId: '1' }
  ]);
  await senzaRete(page);
  await gpsFinto(page);
  await page.addInitScript(() => {
    try { localStorage.setItem('tperzc_avvisi_visivi_v1', '1'); } catch (errore) { /* storage pieno */ }
  });
  await page.route('**/data/cantieri.json*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      schema: 1,
      fonte: 'Comune di Bologna — Lavori pubblici',
      fonteUrl: 'https://example.test/cantieri',
      aggiornato: '2026-12-21',
      cantieri: [
        { id: 'nav-corsa', lat: 44.4829, lon: 11.389856, indirizzo: 'VIA DELLA CORSA', quartiere: 'Santo Stefano', stato: 'In corso', misura: 'Senso unico alternato', descrizione: '', note: '', inizio: '2020-01-01', fine: '2030-12-31' },
        { id: 'nav-senza', lat: 44.4829, lon: 11.389856, indirizzo: 'VIA SENZA MISURA', quartiere: 'Santo Stefano', stato: 'In corso', misura: '', descrizione: '', note: '', inizio: '2020-01-01', fine: '2030-12-31' },
        { id: 'nav-concluso', lat: 44.4829, lon: 11.389856, indirizzo: 'VIA DEL CANTIERE CONCLUSO', quartiere: 'Santo Stefano', stato: 'Concluso', misura: 'Divieto di transito veicolare', descrizione: '', note: '', inizio: '2020-01-01', fine: '2030-12-31' },
        { id: 'nav-lontano', lat: 44.62, lon: 11.2, indirizzo: 'VIA LONTANA', quartiere: 'Navile', stato: 'In corso', misura: 'Divieto di transito veicolare', descrizione: '', note: '', inizio: '2020-01-01', fine: '2030-12-31' }
      ]
    })
  }));
  await page.goto('/?da=10002&a=1&g=2026-11-28&o=09:00');
  await expect(page.locator('.opzione-riga').first()).toBeVisible({ timeout: 20000 });
  await page.locator('[data-azione="avvia-navigazione"]').first().click();
  await expect(page.locator('#nav')).toBeVisible();
  const avviso = page.locator('#avviso-visivo');
  await expect(avviso).toBeVisible({ timeout: 20000 });
  await expect(avviso).toHaveAttribute('data-tipo', 'cantiere');
  await expect(page.locator('#avviso-visivo-titolo')).toHaveText('Cantiere lungo il percorso');
  await expect(page.locator('#avviso-visivo-testo')).toContainText('VIA DELLA CORSA');
  await expect(page.locator('#avviso-visivo-testo')).toContainText('Senso unico alternato');
  await page.locator('#avviso-visivo-ok').click();
  await expect(avviso).toBeHidden();
  const banner = page.locator('#nav-cantiere');
  await expect(banner).toBeVisible();
  await expect(banner).toContainText('Cantiere · VIA DELLA CORSA');
  await expect(banner).toContainText('Senso unico alternato');
  await expect(page.locator('#nav')).not.toContainText('VIA SENZA MISURA');
  await expect(page.locator('#nav')).not.toContainText('VIA DEL CANTIERE CONCLUSO');
  await expect(page.locator('#nav')).not.toContainText('VIA LONTANA');
});

test('in navigazione un cantiere vicino al tratto a piedi mostra l’avviso', async ({ page }) => {
  await percorsoFisso(page, [
    { tipo: 3, linea: '25', da: '10002', a: '1', partenza: 32700, arrivo: 33020, fermate: 3, attesa: 0, camminoPrima: null, forma: 0, capolineaId: '1' }
  ], { camminoIniziale: 480 });
  await senzaRete(page);
  await gpsFinto(page);
  await page.addInitScript(() => {
    try { localStorage.setItem('tperzc_avvisi_visivi_v1', '1'); } catch (errore) { /* storage pieno */ }
  });
  await page.route('**/data/cantieri.json*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      schema: 1,
      fonte: 'Comune di Bologna — Lavori pubblici',
      fonteUrl: 'https://example.test/cantieri',
      aggiornato: '2026-12-21',
      cantieri: [
        { id: 'nav-cammino', lat: 44.487362, lon: 11.394816, indirizzo: 'VIA DEL CAMMINO', quartiere: 'Santo Stefano', stato: 'In corso', misura: 'Marciapiede chiuso', descrizione: '', note: '', inizio: '2020-01-01', fine: '2030-12-31' },
        { id: 'nav-corsa', lat: 44.4829, lon: 11.389856, indirizzo: 'VIA DELLA CORSA', quartiere: 'Santo Stefano', stato: 'In corso', misura: 'Senso unico alternato', descrizione: '', note: '', inizio: '2020-01-01', fine: '2030-12-31' },
        { id: 'nav-lontano', lat: 44.62, lon: 11.2, indirizzo: 'VIA LONTANA', quartiere: 'Navile', stato: 'In corso', misura: 'Divieto di transito veicolare', descrizione: '', note: '', inizio: '2020-01-01', fine: '2030-12-31' }
      ]
    })
  }));
  await page.goto('/?da=4305&a=1&g=2026-11-28&o=09:00');
  await expect(page.locator('.opzione-riga').first()).toBeVisible({ timeout: 20000 });
  await page.locator('[data-azione="avvia-navigazione"]').first().click();
  await expect(page.locator('#nav')).toBeVisible();
  await expect(page.locator('#nav-titolo')).toContainText('Cammina');
  const avviso = page.locator('#avviso-visivo');
  await expect(avviso).toBeVisible({ timeout: 20000 });
  await expect(avviso).toHaveAttribute('data-tipo', 'cantiere');
  await expect(page.locator('#avviso-visivo-testo')).toContainText('VIA DEL CAMMINO');
  await expect(page.locator('#avviso-visivo-testo')).toContainText('Marciapiede chiuso');
  await page.locator('#avviso-visivo-ok').click();
  const banner = page.locator('#nav-cantiere');
  await expect(banner).toBeVisible();
  await expect(banner).toContainText('Cantiere · VIA DEL CAMMINO');
  await expect(banner).toContainText('Marciapiede chiuso');
  await expect(banner).not.toContainText('VIA DELLA CORSA');
  await expect(banner).not.toContainText('VIA LONTANA');
});

test('le interruzioni verificate compaiono sulla mappa e offrono un’alternativa', async ({ page }) => {
  const oggi = new Date();
  const iso = oggi.getFullYear() + '-' + String(oggi.getMonth() + 1).padStart(2, '0') + '-' + String(oggi.getDate()).padStart(2, '0');
  await senzaRete(page);
  await page.route('**/data/avvisi.json*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      schema: 1,
      avvisi: [{
        id: 'test-interruzione',
        titolo: 'Linea 25 sospesa per guasto',
        testo: 'Tratto sospeso, usare la linea 27.',
        url: 'https://example.test/avviso',
        fonte: 'Test',
        validFrom: iso,
        validTo: iso,
        gravita: 'alta',
        verificato: true,
        linee: ['25'],
        fermate: ['10002']
      }]
    })
  }));
  await page.goto('/');
  await expect(page.locator('#btn-interruzioni')).toBeVisible({ timeout: 20000 });
  await page.locator('#btn-interruzioni').click();
  await expect(page.locator('#pannello-interruzioni')).toContainText('Linea 25 sospesa');
  await expect(page.locator('#pannello-interruzioni')).toContainText('Cerca alternativa senza 25');
});

test('lo stato live di accessibilità è nella scheda fermata e non è un dato verificato', async ({ page }) => {
  await senzaRete(page);
  await page.route('**/data/accessibilita-live.json*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      schema: 1,
      fonte: 'Test',
      stati: [{ id: '10002', ascensore: 'guasto', accesso: 'ok', fonte: 'Segnalazione di prova', ts: Date.now() }]
    })
  }));
  await page.goto('/?fermata=10002');
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#vista-orari')).toContainText('Accessibilità della fermata');
  await expect(page.locator('#vista-orari')).toContainText('Ascensore guasto');
  await expect(page.locator('#vista-orari')).toContainText('non sono verificate');
});

test('dal riepilogo si salva il viaggio feriale e il riepilogo settimanale compare nelle impostazioni', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page);
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.opzione-riga').first()).toBeVisible({ timeout: 20000 });
  await page.locator('.pendolarismo-salva').click();
  await expect(page.locator('#menu-pendolarismo-nota')).toContainText('→');
  await apriImpostazioni(page);
  await expect(page.locator('#menu-pendolarismo-nota')).toContainText('→');
  await expect(page.locator('#menu-pendolarismo-riepilogo')).toBeVisible();
});

test('un evento push apre la card del viaggio anche da un link', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page);
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00&evento=guardia-ritardo&titolo=Ritardo%20di%20prova&testo=Il%20bus%20%C3%A8%20in%20ritardo');
  await expect(page.locator('#avviso-visivo')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#avviso-visivo-titolo')).toHaveText('Ritardo di prova');
});

test('?debug=1 apre la diagnostica di campo senza cambiare la scheda', async ({ page }) => {
  await senzaRete(page);
  await page.goto('/?debug=1');
  await chiudiOnboarding(page);
  const pannello = page.locator('#debug-panel');
  await expect(pannello).toBeVisible();
  await expect(pannello).toContainText('relay:');
  await expect(pannello).toContainText('corse lette:');
  await expect(pannello).toContainText('feed:');
  await expect(pannello).toContainText('storico:');
});

test('la proposta consigliata ha il badge e il tocco apre il dettaglio', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page);
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  // In compatto si vedono tutte le soluzioni, senza il dettaglio del viaggio.
  // La consigliata si riconosce dal badge e il tocco apre le tappe.
  const soluzioni = page.locator('.opzione-riga');
  await expect(soluzioni.first()).toBeVisible({ timeout: 20000 });
  expect(await soluzioni.count()).toBeGreaterThan(1);
  await expect(page.locator('.dettaglio')).toBeHidden();
  const consigliata = page.locator('.opzione-riga[aria-current="true"]');
  await expect(consigliata).toHaveCount(1);
  await expect(consigliata.locator('.opzione-badge')).toHaveText('Consigliata');
  // Tirando su la tendina resta l'elenco di tutte le soluzioni, non il
  // dettaglio di una sola.
  await page.locator('#grab').click();
  await expect(page.locator('#sheet')).toHaveAttribute('data-stato', 'piena');
  await expect(page.locator('.dettaglio')).toBeHidden();
  await expect(page.locator('.torna-soluzioni')).toBeHidden();
  // In piena senza dettaglio si vede subito l'elenco: il riepilogo della
  // migliore (titolo, orari, linee, zone, avvisi, biglietto) resta nascosto.
  for (const selettore of ['.riep-titolo', '.riep-orari', '.riep-linee', '.zone-percorso', '.riep-meta', '.riep-compra', '.percorso-avvisi', '.biglietto', '.riep-fisso']) {
    await expect(page.locator(selettore)).toBeHidden();
  }
  await expect(page.locator('.opzioni')).toBeVisible();
  await expect(soluzioni.first()).toBeInViewport();
  expect(await page.locator('.opzione-riga:visible').count()).toBe(await soluzioni.count());
  // Toccando una soluzione si apre il suo dettaglio, con il ritorno esplicito
  // all'elenco di tutte le soluzioni.
  await soluzioni.nth(1).click();
  await expect(page.locator('#sheet')).toHaveAttribute('data-stato', 'piena');
  await expect(page.locator('#sheet')).toHaveAttribute('data-dettaglio', 'aperto');
  await expect(page.locator('.dettaglio')).toBeVisible();
  await expect(page.locator('.torna-soluzioni')).toBeVisible();
  await expect(page.locator('.opzione-riga:visible')).toHaveCount(1);
  await page.locator('.torna-soluzioni').click();
  await expect(page.locator('#sheet')).toHaveAttribute('data-stato', 'piena');
  await expect(page.locator('#sheet')).not.toHaveAttribute('data-dettaglio', 'aperto');
  await expect(page.locator('.dettaglio')).toBeHidden();
  await expect(page.locator('.riep-titolo')).toBeHidden();
  await expect(soluzioni.first()).toBeInViewport();
  expect(await page.locator('.opzione-riga:visible').count()).toBeGreaterThan(1);
});

test('nella tendina piena con l’elenco la barra delle azioni resta visibile e toccabile', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await percorsoFisso(page);
  await senzaRete(page);
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.opzione-riga').first()).toBeVisible({ timeout: 20000 });
  await page.locator('#grab').click();
  await expect(page.locator('#sheet')).toHaveAttribute('data-stato', 'piena');
  await expect(page.locator('.dettaglio')).toBeHidden();

  const verificaBarra = () => page.evaluate(() => {
    const barra = document.querySelector('.riep-azioni');
    const rect = barra.getBoundingClientRect();
    const stile = getComputedStyle(barra);
    const bottoni = Array.from(barra.querySelectorAll('.btn'))
      .filter((b) => getComputedStyle(b).display !== 'none')
      .map((b) => {
        const r = b.getBoundingClientRect();
        const x = r.left + r.width / 2;
        const y = r.top + r.height / 2;
        const sopra = document.elementFromPoint(x, y);
        return {
          testo: b.textContent.trim() || b.getAttribute('aria-label'),
          dentro: r.left >= -1 && r.right <= innerWidth + 1 && r.top >= 0 && r.bottom <= innerHeight + 1,
          colpito: !!sopra && (sopra === b || b.contains(sopra))
        };
      });
    return {
      visibile: stile.display !== 'none' && stile.visibility !== 'hidden'
        && rect.width > 0 && rect.height > 0,
      dentro: rect.left >= -1 && rect.right <= innerWidth + 1
        && rect.top >= 0 && rect.bottom <= innerHeight + 1,
      bottoni
    };
  });
  const verifica = async () => {
    const stato = await verificaBarra();
    expect(stato.visibile).toBe(true);
    expect(stato.dentro).toBe(true);
    expect(stato.bottoni.map((b) => b.testo)).toEqual([
      'Avvia', 'Salva', 'Condividi percorso, data e ora'
    ]);
    stato.bottoni.forEach((b) => {
      expect(b.dentro).toBe(true);
      expect(b.colpito).toBe(true);
    });
  };

  // La tendina si apre mentre la schermata è appena entrata: la barra deve
  // essere già in fondo allo schermo, non in fondo al lungo elenco.
  await page.waitForTimeout(450);
  await verifica();
  // Anche con l'animazione d'ingresso ancora attiva la barra non si muove.
  await expect(page.locator('#vista-percorso')).not.toHaveClass(/ingresso/);
  await page.evaluate(() => {
    document.getElementById('vista-percorso').classList.add('ingresso');
  });
  await page.waitForTimeout(700);
  await verifica();
  // Scorrendo l'elenco fino in fondo la barra resta ancorata e riceve il tocco.
  await page.locator('#sheet-corpo').evaluate((el) => { el.scrollTop = el.scrollHeight; });
  await page.waitForTimeout(100);
  await verifica();
});

test('la configurazione centrale mostra il banner e spegne le funzioni scelte', async ({ page }) => {
  await senzaRete(page);
  await page.route('https://muovi-bologna-push.zeno-astolfi12.workers.dev/config-app', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      banner: {
        attivo: true,
        testo: 'Linea 20 deviata domenica.',
        etichetta: 'Servizio',
        tipo: 'avviso',
        link: 'https://www.tper.it/avvisi'
      },
      manutenzione: { attiva: false, testo: '', finoA: '' },
      funzioni: {
        notizie: false, deviazioni: true, serviziSpeciali: true,
        meteo: true, zone: true, voce: true, accessibilita: true
      },
      predefiniti: { tema: 'auto', testo: 'grande', contrasto: 'auto' }
    })
  }));
  await page.goto('/');
  await expect(page.locator('#config-banner')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#config-banner')).toContainText('Linea 20 deviata domenica.');
  await expect(page.locator('#config-banner')).toContainText('Servizio');
  await expect(page.locator('html')).toHaveAttribute('data-funzione-notizie', 'off');
  await expect(page.locator('html')).toHaveAttribute('data-testo', 'grande');
  await apriImpostazioni(page);
  await expect(page.locator('#menu-notizie')).toBeHidden();
  await expect(page.locator('#menu-deviazioni')).toBeVisible();
});

test('il menu ha il tasto Aggiorna dati e mostra l’esito', async ({ page }) => {
  await senzaRete(page);
  await page.goto('/');
  await expect(page.locator('#avvio')).toBeHidden({ timeout: 20000 });
  await apriImpostazioni(page);
  const pulsante = page.locator('#menu-aggiorna-dati');
  await expect(pulsante).toBeVisible();
  await expect(pulsante).toContainText('Aggiorna dati');
  await pulsante.click();
  await expect(page.locator('#menu-aggiorna-dati-nota')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#menu-aggiorna-dati-nota')).toContainText(/aggiornat/i);
});

test('la linea MEX legge il tempo reale dal sito Marconi Express', async ({ page }) => {
  await senzaRete(page, { mex: true });
  await page.goto('/?linea=MEX');
  const live = page.locator('#mex-live');
  await expect(live).toContainText('dalla Stazione FS tra 1 min', { timeout: 20000 });
  await expect(live).toContainText("dall'Aeroporto tra 2 min");
});

test('avvisi e deviazioni compaiono nel percorso scelto con motivo e alternativa', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page);
  // La versione dati resta ferma: il controllo in sottofondo non deve
  // ricalcolare il percorso con le linee successive della fixture.
  await page.addInitScript(() => {
    try { localStorage.setItem('tperzc_versione_dati_v1', 'prova-stabile'); } catch (errore) { /* storage pieno */ }
  });
  await page.route('**/data/versione.json*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ schema: 1, versione: 'prova-stabile', conteggi: null })
  }));
  await page.route('**/data/avvisi.json*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      schema: 1,
      avvisi: [{
        id: 'prova-25',
        titolo: 'Linea 25 sospesa per guasto',
        testo: 'Tratto sospeso, usare la linea 27.',
        url: 'https://example.test/avviso-25',
        fonte: 'Test',
        validFrom: '2026-10-01',
        validTo: '2026-12-31',
        gravita: 'alta',
        verificato: true,
        linee: ['25'],
        fermate: ['10002']
      }]
    })
  }));
  await page.route('**/api/feed/**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      items: [{
        title: 'Deviazione linea 27 zona Casaralta',
        link: 'https://t.me/TperInfoViabilita/777',
        isoDate: '2026-10-27T10:00:00+00:00',
        contentSnippet: 'Linea 27 deviata per lavori serali.',
        sourceTitle: 'Telegram'
      }]
    })
  }));
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.riepilogo')).toBeVisible({ timeout: 20000 });
  const riepilogo = page.locator('.percorso-avvisi');
  await expect(riepilogo).toContainText('Avviso grave · 25', { timeout: 15000 });
  await expect(riepilogo).toContainText('Linea 25 sospesa per guasto');
  await expect(riepilogo).toContainText('Tratto sospeso, usare la linea 27.');
  // La deviazione non è più una card: al suo posto un'icona accanto al badge
  // della linea 27, che apre il testo solo al tocco.
  await expect(riepilogo).not.toContainText('Deviazione');
  await expect(page.locator('.percorso-avviso.deviazione')).toHaveCount(0);
  const iconaDeviazione = page.locator('.riep-linee .deviazione-icona[data-deviazione="27"]');
  await expect(iconaDeviazione).toBeVisible();
  await expect(page.locator('.riep-linee .deviazione-icona[data-deviazione="25"]')).toHaveCount(0);
  await iconaDeviazione.click();
  const dettaglioDeviazione = page.locator('.riepilogo .deviazione-dettaglio');
  await expect(dettaglioDeviazione).toBeVisible();
  await expect(dettaglioDeviazione).toContainText('Deviazione · 27');
  await expect(dettaglioDeviazione).toContainText('Deviazione linea 27 zona Casaralta');
  await expect(dettaglioDeviazione).toContainText('Linea 27 deviata per lavori serali.');
  await expect(dettaglioDeviazione.locator('a')).toContainText('Dettagli');
  await expect(dettaglioDeviazione.locator('.percorso-avviso-alt')).toContainText('Alternativa senza linea');
  const alternative = riepilogo.locator('.percorso-avviso-alt');
  await expect(alternative.first()).toBeVisible();
  await expect(alternative.first()).toContainText('Alternativa senza linea');

  // Il dettaglio del viaggio non ripete la card: stessa icona accanto al
  // badge della tratta; il tocco apre il testo della deviazione.
  const consigliata = page.locator('.opzione-riga[aria-current="true"]');
  await consigliata.click();
  await expect(page.locator('.dettaglio')).toBeVisible();
  const avvisoTratta = page.locator('.dettaglio .tratta-avviso.grave');
  await expect(avvisoTratta).toContainText('Avviso grave');
  await expect(avvisoTratta).toContainText('Linea 25 sospesa per guasto');
  await expect(page.locator('.dettaglio .tratta-avviso.deviazione')).toHaveCount(0);
  const iconaTratta = page.locator('.dettaglio .corsa-badge-gruppo .deviazione-icona');
  await expect(iconaTratta).toHaveCount(1);
  await expect(page.locator('.dettaglio .deviazione-dettaglio')).toBeHidden();
  // L'icona sta sul bordo del badge della linea, non in cima alla tratta.
  const aggancio = await iconaTratta.evaluate((icona) => {
    const gruppo = icona.closest('.corsa-badge-gruppo');
    const badge = gruppo.querySelector('.corsa-badge');
    const i = icona.getBoundingClientRect();
    const b = badge.getBoundingClientRect();
    return { dy: Math.abs((i.top + i.bottom) / 2 - (b.top + b.bottom) / 2), sovrapposizione: b.right - i.left };
  });
  expect(aggancio.dy).toBeLessThan(24);
  expect(aggancio.sovrapposizione).toBeGreaterThan(0);
  await iconaTratta.click();
  const devTratta = page.locator('.dettaglio .deviazione-dettaglio');
  await expect(devTratta).toBeVisible();
  await expect(devTratta).toContainText('Deviazione linea 27 zona Casaralta');
  await expect(devTratta).toContainText('Dettagli');
  await expect(page.locator('.dettaglio .tratta-avviso-alt').first()).toBeVisible();
});

test('le righe delle soluzioni mostrano icone compatte di avvisi e deviazioni con il testo al tocco', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page);
  await page.addInitScript(() => {
    try { localStorage.setItem('tperzc_versione_dati_v1', 'prova-stabile'); } catch (errore) { /* storage pieno */ }
  });
  await page.route('**/data/versione.json*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ schema: 1, versione: 'prova-stabile', conteggi: null })
  }));
  await page.route('**/data/avvisi.json*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      schema: 1,
      avvisi: [{
        id: 'prova-25',
        titolo: 'Linea 25 sospesa per guasto',
        testo: 'Tratto sospeso, usare la linea 27.',
        url: 'https://example.test/avviso-25',
        fonte: 'Test',
        validFrom: '2026-10-01',
        validTo: '2026-12-31',
        gravita: 'alta',
        verificato: true,
        linee: ['25'],
        fermate: []
      }]
    })
  }));
  await page.route('**/api/feed/**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      items: [{
        title: 'Deviazione linea 27 zona Casaralta',
        link: 'https://t.me/TperInfoViabilita/777',
        isoDate: '2026-10-27T10:00:00+00:00',
        contentSnippet: 'Linea 27 deviata per lavori serali.',
        sourceTitle: 'Telegram'
      }]
    })
  }));
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  const righe = page.locator('.opzione-riga');
  await expect(righe.first()).toBeVisible({ timeout: 20000 });
  expect(await righe.count()).toBeGreaterThan(1);

  // Solo la soluzione con le linee 25 e 27 porta le due icone compatte.
  const prima = righe.first();
  const iconaAvviso = prima.locator('[data-segnala="avviso"]');
  const iconaDeviazione = prima.locator('[data-segnala="deviazione"]');
  await expect(iconaAvviso).toBeVisible();
  await expect(iconaDeviazione).toBeVisible();
  await expect(page.locator('.opzione-riga [data-segnala="avviso"]')).toHaveCount(1);
  await expect(page.locator('.opzione-riga [data-segnala="deviazione"]')).toHaveCount(1);
  await expect(righe.nth(1).locator('[data-segnala]')).toHaveCount(0);
  await expect(iconaAvviso).toHaveAttribute('aria-label', /Avviso/);
  await expect(iconaDeviazione).toHaveAttribute('aria-label', /Deviazione/);
  await expect(prima.locator('.deviazione-dettaglio')).toHaveCount(0);
  const misura = await iconaAvviso.boundingBox();
  expect(misura.width).toBeLessThanOrEqual(24);
  expect(misura.height).toBeLessThanOrEqual(24);

  // Il tocco mostra il testo dell'avviso senza aprire il dettaglio del viaggio.
  await iconaAvviso.click();
  const pannello = prima.locator('.deviazione-dettaglio');
  await expect(pannello).toBeVisible();
  await expect(pannello).toContainText('Avviso grave · 25');
  await expect(pannello).toContainText('Linea 25 sospesa per guasto');
  await expect(pannello).toContainText('Tratto sospeso, usare la linea 27.');
  await expect(page.locator('#sheet')).not.toHaveAttribute('data-dettaglio', 'aperto');
  await expect(page.locator('.dettaglio')).toBeHidden();
  await expect(iconaAvviso).toHaveAttribute('aria-expanded', 'true');

  // Passando alla deviazione il pannello mostra il suo testo; un secondo
  // tocco lo chiude.
  await iconaDeviazione.click();
  await expect(pannello).toContainText('Deviazione · 27');
  await expect(pannello).toContainText('Deviazione linea 27 zona Casaralta');
  await expect(pannello).toContainText('Linea 27 deviata per lavori serali.');
  await expect(iconaAvviso).toHaveAttribute('aria-expanded', 'false');
  await expect(iconaDeviazione).toHaveAttribute('aria-expanded', 'true');
  await iconaDeviazione.click();
  await expect(prima.locator('.deviazione-dettaglio')).toHaveCount(0);
  await expect(iconaDeviazione).toHaveAttribute('aria-expanded', 'false');

  // Il tocco sulla soluzione continua ad aprire il dettaglio delle tappe.
  await prima.locator('.opzione-scelta').click();
  await expect(page.locator('#sheet')).toHaveAttribute('data-dettaglio', 'aperto');
  await expect(page.locator('.dettaglio')).toBeVisible();
});

test('un cantiere vicino al percorso compare nel riepilogo e nella tratta', async ({ page }) => {
  await percorsoFisso(page, [
    { tipo: 3, linea: '25', da: '10002', a: '1', partenza: 32700, arrivo: 33020, fermate: 3, attesa: 0, camminoPrima: null, forma: 0 }
  ]);
  await senzaRete(page);
  await page.addInitScript(() => {
    try { localStorage.setItem('tperzc_versione_dati_v1', 'cantieri-stabile'); } catch (errore) { /* storage pieno */ }
  });
  await page.route('**/data/versione.json*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ schema: 1, versione: 'cantieri-stabile', conteggi: null })
  }));
  await page.route('**/data/cantieri.json*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      schema: 1,
      fonte: 'Comune di Bologna — Lavori pubblici',
      fonteUrl: 'https://example.test/cantieri',
      aggiornato: '2026-11-28',
      cantieri: [
        {
          id: 'vicino', lat: 44.4829, lon: 11.389856, indirizzo: 'VIA DI PROVA',
          quartiere: 'Santo Stefano', stato: 'In corso',
          misura: 'Divieto di transito veicolare', descrizione: 'Lavori in prova', note: '',
          inizio: '2026-11-01', fine: '2026-12-31'
        },
        {
          id: 'lontano', lat: 44.4949, lon: 11.3426, indirizzo: 'VIA LONTANA',
          quartiere: 'Santo Stefano', stato: 'In corso',
          misura: 'Divieto di transito veicolare', descrizione: 'Lontano dal percorso', note: '',
          inizio: '2026-11-01', fine: '2026-12-31'
        },
        {
          id: 'senza-restrizione', lat: 44.4829, lon: 11.389856, indirizzo: 'VIA SENZA RESTRIZIONE',
          quartiere: 'Santo Stefano', stato: 'In corso',
          misura: '', descrizione: 'Cantiere senza misura', note: '',
          inizio: '2026-11-01', fine: '2026-12-31'
        }
      ]
    })
  }));
  await page.goto('/?da=10002&a=1&g=2026-11-28&o=09:00');
  await expect(page.locator('.riepilogo')).toBeVisible({ timeout: 20000 });
  const avviso = page.locator('.percorso-avviso.cantiere');
  await expect(avviso).toHaveCount(1);
  await expect(avviso).toContainText('Cantiere');
  await expect(avviso).toContainText('VIA DI PROVA');
  await expect(avviso).toContainText('Divieto di transito veicolare');
  await expect(avviso).toContainText('Dettagli');
  await expect(page.locator('.percorso-avvisi')).not.toContainText('VIA LONTANA');
  await expect(page.locator('.percorso-avvisi')).not.toContainText('VIA SENZA RESTRIZIONE');

  await page.locator('.opzione-riga[aria-current="true"]').click();
  await expect(page.locator('.dettaglio')).toBeVisible();
  const tratta = page.locator('.dettaglio .tratta-avviso.cantiere');
  await expect(tratta).toHaveCount(1);
  await expect(tratta).toContainText('Cantiere');
  await expect(tratta).toContainText('VIA DI PROVA');
  await expect(tratta).toContainText('Divieto di transito veicolare');
});

test('i cantieri compaiono in mappa, aprono la scheda e sono in legenda', async ({ page }) => {
  await senzaRete(page);
  await page.route((url) => url.href.includes('tiles.openfreemap.org'), (route) => {
    const url = route.request().url();
    const headers = { 'access-control-allow-origin': '*' };
    if (url.includes('/styles/liberty')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: headers,
        body: JSON.stringify({
          version: 8,
          sources: { openmaptiles: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } },
          sprite: 'https://tiles.openfreemap.org/sprites/test/sprite',
          glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
          layers: [{ id: 'sfondo', type: 'background', paint: { 'background-color': '#ffffff' } }]
        })
      });
    }
    if (url.endsWith('/planet')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: headers,
        body: JSON.stringify({ tiles: ['https://tiles.openfreemap.org/tiles/{z}/{x}/{y}.pbf'] })
      });
    }
    return route.fulfill({ status: 200, headers: headers, body: '' });
  });
  await page.route('**/data/cantieri.json*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      schema: 1,
      fonte: 'Comune di Bologna — Lavori pubblici',
      fonteUrl: 'https://example.test/cantieri',
      aggiornato: '2026-12-20',
      cantieri: [{
        id: 'test-map', lat: 44.4937, lon: 11.343, indirizzo: 'PIAZZA DI PROVA',
        quartiere: 'Santo Stefano', stato: 'In corso',
        misura: 'Restringimenti della carreggiata', descrizione: 'Lavori in piazza', note: 'Note di prova',
        inizio: '2020-01-01', fine: '2099-12-31'
      }]
    })
  }));
  await page.goto('/');
  await chiudiOnboarding(page);
  const marker = page.locator('.marker-cantiere[data-cantiere="test-map"]');
  await expect(marker).toBeVisible({ timeout: 20000 });
  // Sullo stesso punto può esserci un marker rivendita reale: il clic va
  // mandato all'elemento del cantiere, non alle coordinate del centro.
  await marker.dispatchEvent('click');
  const scheda = page.locator('.cantiere-popup');
  await expect(scheda).toBeVisible();
  await expect(scheda).toContainText('PIAZZA DI PROVA');
  await expect(scheda).toContainText('Restringimenti della carreggiata');
  await expect(scheda).toContainText('Lavori in piazza');
  await expect(scheda).toContainText('Fonte: Comune di Bologna');

  await page.locator('#btn-menu').click();
  await page.locator('#menu-impostazioni').click();
  await page.locator('#btn-legenda').click();
  await expect(page.locator('#legenda-pin')).toContainText('Cantiere stradale');
});

test('le rivendite più vicine alla fermata compaiono in mappa con gli orari', async ({ page }) => {
  await senzaRete(page);
  await page.route((url) => url.href.includes('tiles.openfreemap.org'), (route) => {
    const url = route.request().url();
    const headers = { 'access-control-allow-origin': '*' };
    if (url.includes('/styles/liberty')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: headers,
        body: JSON.stringify({
          version: 8,
          sources: { openmaptiles: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } },
          sprite: 'https://tiles.openfreemap.org/sprites/test/sprite',
          glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
          layers: [{ id: 'sfondo', type: 'background', paint: { 'background-color': '#ffffff' } }]
        })
      });
    }
    if (url.endsWith('/planet')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: headers,
        body: JSON.stringify({ tiles: ['https://tiles.openfreemap.org/tiles/{z}/{x}/{y}.pbf'] })
      });
    }
    return route.fulfill({ status: 200, headers: headers, body: '' });
  });
  await page.route('**/data/rivendite.json*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      schema: 1,
      fonte: 'TPER — Rivendite',
      fonteUrl: 'https://example.test/rivendite',
      licenza: 'CC BY 4.0',
      aggiornato: '2026-12-21',
      rivendite: [
        { id: 'near-1', nome: 'TABACCHERIA DI PROVA', indirizzo: 'VIA DI PROVA 1', cap: '40121', comune: 'BOLOGNA', lat: 44.5052, lon: 11.3355, chiusura: 'DOM', mattino: '06:30 - 19:30', pomeriggio: '', sosta: true },
        { id: 'near-2', nome: 'EDICOLA VICINA', indirizzo: 'VIA VICINA 2', cap: '40121', comune: 'BOLOGNA', lat: 44.5085, lon: 11.3435, chiusura: '', mattino: '00:00 - 24:00', pomeriggio: '', sosta: false },
        { id: 'near-3', nome: 'BAR VICINO', indirizzo: 'VIA VICINA 3', cap: '40121', comune: 'BOLOGNA', lat: 44.5035, lon: 11.3470, chiusura: 'LUN,MAR,MER,GIO,VEN,SAB,DOM', mattino: '05:00 - 20:00', pomeriggio: '', sosta: false },
        { id: 'far-1', nome: 'RIVENDITA LONTANA', indirizzo: 'VIA LONTANA 9', cap: '40121', comune: 'BOLOGNA', lat: 44.4949, lon: 11.3426, chiusura: '', mattino: '', pomeriggio: '', sosta: false }
      ]
    })
  }));
  await page.goto('/?fermata=2');
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
  // Nella scheda della fermata c'è l'elenco delle rivendite vicine, con lo stato di apertura.
  const vicine = page.locator('#pannello-fermata-rivendite');
  await expect(vicine).toBeVisible({ timeout: 20000 });
  await expect(vicine.locator('.rivendita-voce')).toHaveCount(3);
  await expect(vicine).not.toContainText('RIVENDITA LONTANA');
  const vicina1 = vicine.locator('[data-rivendita-voce="near-1"]');
  await expect(vicina1).toContainText('TABACCHERIA DI PROVA');
  await expect(vicina1).toContainText('06:30 - 19:30');
  await expect(vicina1).toContainText('Vende anche titoli di sosta');
  await expect(vicina1).toContainText(/VIA DI PROVA 1 · \d+ m/);
  const vicina2 = vicine.locator('[data-rivendita-voce="near-2"]');
  await expect(vicina2).toContainText('Aperto fino alle 24:00');
  await expect(vicina2).toHaveAttribute('data-stato', 'aperto');
  const vicina3 = vicine.locator('[data-rivendita-voce="near-3"]');
  await expect(vicina3).toContainText('Chiuso oggi');
  await expect(vicina3).toHaveAttribute('data-stato', 'chiuso');
  const marker = page.locator('.marker-rivendita[data-rivendita="near-1"]');
  await expect(marker).toBeVisible({ timeout: 20000 });
  await expect(page.locator('.marker-rivendita')).toHaveCount(3);
  await expect(page.locator('.marker-rivendita[data-rivendita="far-1"]')).toHaveCount(0);
  await marker.dispatchEvent('click');
  const scheda = page.locator('.rivendita-popup');
  await expect(scheda).toBeVisible();
  await expect(scheda).toContainText('TABACCHERIA DI PROVA');
  await expect(scheda.locator('.rivendita-scheda-stato')).toContainText(/Aperto fino alle|Chiuso|Orari non indicati/);
  await expect(scheda).toContainText('VIA DI PROVA 1 · 40121 BOLOGNA');
  await expect(scheda).toContainText('Orari: 06:30 - 19:30');
  await expect(scheda).toContainText('Chiuso: DOM');
  await expect(scheda).toContainText('Vende anche titoli di sosta');
  await expect(scheda).toContainText('Fonte: Comune di Bologna');

  await page.locator('#btn-menu').click();
  await page.locator('#menu-impostazioni').click();
  await page.locator('#btn-legenda').click();
  await expect(page.locator('#legenda-pin')).toContainText('Rivendita TPER');
});

test('i cantieri attivi vicini alla fermata compaiono nella vista fermata', async ({ page }) => {
  await senzaRete(page);
  await page.route('**/data/cantieri.json*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      schema: 1,
      fonte: 'Comune di Bologna — Lavori pubblici',
      fonteUrl: 'https://example.test/cantieri',
      aggiornato: '2026-12-21',
      cantieri: [
        { id: 'near-1', lat: 44.5054, lon: 11.342558, indirizzo: 'VIA DEI LAVORI 1', quartiere: 'Porto-Saragozza', stato: 'In corso', misura: 'Senso unico alternato', descrizione: 'Lavori vicini', note: '', inizio: '2020-01-01', fine: '2030-12-31' },
        { id: 'near-2', lat: 44.5065, lon: 11.342558, indirizzo: 'VIA DEI LAVORI 2', quartiere: 'Porto-Saragozza', stato: 'In corso', misura: 'Divieto di transito veicolare', descrizione: 'Lavori a 150 metri', note: '', inizio: '2020-01-01', fine: '2030-12-31' },
        { id: 'senza-misura', lat: 44.5052, lon: 11.342558, indirizzo: 'VIA SENZA MISURA', quartiere: 'Porto-Saragozza', stato: 'In corso', misura: '', descrizione: '', note: '', inizio: '2020-01-01', fine: '2030-12-31' },
        { id: 'concluso', lat: 44.5052, lon: 11.342558, indirizzo: 'VIA DEL CANTIERE CONCLUSO', quartiere: 'Porto-Saragozza', stato: 'Concluso', misura: 'Divieto di transito veicolare', descrizione: '', note: '', inizio: '2020-01-01', fine: '2030-12-31' },
        { id: 'lontano', lat: 44.5205, lon: 11.342558, indirizzo: 'VIA LONTANA', quartiere: 'Navile', stato: 'In corso', misura: 'Divieto di transito veicolare', descrizione: '', note: '', inizio: '2020-01-01', fine: '2030-12-31' }
      ]
    })
  }));
  await page.goto('/?fermata=2');
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
  const vicine = page.locator('#pannello-fermata-cantieri');
  await expect(vicine).toBeVisible({ timeout: 20000 });
  await expect(vicine).toContainText('Cantieri attivi vicini');
  await expect(vicine.locator('[data-cantiere-voce]')).toHaveCount(2);
  for (const escluso of ['VIA SENZA MISURA', 'VIA DEL CANTIERE CONCLUSO', 'VIA LONTANA']) {
    await expect(vicine).not.toContainText(escluso);
  }
  const primo = vicine.locator('[data-cantiere-voce]').first();
  await expect(primo).toHaveAttribute('data-cantiere-voce', 'near-1');
  await expect(primo).toContainText('VIA DEI LAVORI 1');
  await expect(primo).toContainText(/\d+ m/);
  await expect(primo).toContainText('Senso unico alternato');
  await expect(primo).toContainText('fino al 31/12/2030');
  const secondo = vicine.locator('[data-cantiere-voce]').nth(1);
  await expect(secondo).toHaveAttribute('data-cantiere-voce', 'near-2');
  await expect(secondo).toContainText('VIA DEI LAVORI 2');
  await expect(secondo).toContainText('Divieto di transito veicolare');
});

test('le rivendite più vicine compaiono anche per partenza e destinazione del viaggio', async ({ page }) => {
  await percorsoFisso(page, [
    { tipo: 3, linea: '25', da: '10002', a: '4305', partenza: 32700, arrivo: 33020, fermate: 3, attesa: 0, camminoPrima: null, forma: 0 }
  ]);
  await senzaRete(page);
  await page.route((url) => url.href.includes('tiles.openfreemap.org'), (route) => {
    const url = route.request().url();
    const headers = { 'access-control-allow-origin': '*' };
    if (url.includes('/styles/liberty')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: headers,
        body: JSON.stringify({
          version: 8,
          sources: { openmaptiles: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } },
          sprite: 'https://tiles.openfreemap.org/sprites/test/sprite',
          glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
          layers: [{ id: 'sfondo', type: 'background', paint: { 'background-color': '#ffffff' } }]
        })
      });
    }
    if (url.endsWith('/planet')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: headers,
        body: JSON.stringify({ tiles: ['https://tiles.openfreemap.org/tiles/{z}/{x}/{y}.pbf'] })
      });
    }
    return route.fulfill({ status: 200, headers: headers, body: '' });
  });
  await page.route('**/data/rivendite.json*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      schema: 1, fonte: 'TPER — Rivendite', fonteUrl: 'https://example.test/rivendite',
      licenza: 'CC BY 4.0', aggiornato: '2026-12-21',
      rivendite: [
        { id: 'da-1', nome: 'VICINO PARTENZA 1', indirizzo: 'VIA A 1', cap: '40068', comune: 'SAN LAZZARO', lat: 44.4601, lon: 11.4365, chiusura: '', mattino: '07:00 - 13:00', pomeriggio: '', sosta: false },
        { id: 'da-2', nome: 'VICINO PARTENZA 2', indirizzo: 'VIA A 2', cap: '40068', comune: 'SAN LAZZARO', lat: 44.4603, lon: 11.4369, chiusura: '', mattino: '', pomeriggio: '', sosta: false },
        { id: 'a-1', nome: 'VICINO ARRIVO 1', indirizzo: 'VIA B 1', cap: '40127', comune: 'BOLOGNA', lat: 44.5147, lon: 11.3531, chiusura: '', mattino: '08:00 - 19:30', pomeriggio: '', sosta: false },
        { id: 'a-2', nome: 'VICINO ARRIVO 2', indirizzo: 'VIA B 2', cap: '40127', comune: 'BOLOGNA', lat: 44.5150, lon: 11.3534, chiusura: '', mattino: '', pomeriggio: '15:00 - 19:00', sosta: false }
      ]
    })
  }));
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.riepilogo')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('.marker-rivendita')).toHaveCount(4, { timeout: 20000 });
  await expect(page.locator('.marker-rivendita[data-rivendita="da-1"]')).toBeVisible();
  await expect(page.locator('.marker-rivendita[data-rivendita="a-1"]')).toBeVisible();
});

test('niente età dei dati né Riprova: in home resta solo la pillola offline', async ({ page }) => {
  await senzaRete(page);
  await datiVecchi(page);
  await page.goto('/');
  await chiudiOnboarding(page);
  const pannello = page.locator('#home-pannello');
  await expect(pannello).not.toContainText('Dati al');
  await expect(pannello).not.toContainText('Riprova');
  await expect(page.locator('.contesto-ricerca .stato-dati-home')).toHaveCount(0);

  // La pillola offline resta «Offline» ma è anche un tasto Riprova.
  await page.context().setOffline(true);
  await page.evaluate(() => window.dispatchEvent(new Event('offline')));
  const pillola = page.locator('#pill-offline');
  await expect(pillola).toHaveText('Offline');
  await expect(pillola).toHaveAttribute('role', 'button');
  await pillola.click();
  await expect(page.locator('#riga-stato')).toContainText(/offline/i);
  await page.context().setOffline(false);
  await page.evaluate(() => window.dispatchEvent(new Event('online')));

  // Fermata: nessuna legenda, età o data dei dati accanto ai passaggi.
  await page.goto('/?fermata=10002');
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
  const orari = page.locator('#vista-orari');
  await expect(orari.locator('.fonte-riga')).toHaveCount(0);
  await expect(orari).not.toContainText('Ultimo dato');
  await expect(orari).not.toContainText('Dati del');
  await expect(orari).not.toContainText('Riprova');
});

test('il riepilogo del viaggio mostra la scorciatoia Compra biglietto', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page);
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.riepilogo')).toBeVisible({ timeout: 20000 });
  const compra = page.locator('.riep-compra');
  await expect(compra).toBeVisible({ timeout: 5000 });
  await expect(compra).toHaveText('Compra biglietto');
  const href = await compra.getAttribute('href');
  assert.match(href, /^https:\/\//);
  await expect(compra).toHaveAttribute('target', '_blank');
});

test('la navigazione a piedi mostra le manovre e avanza al punto di svolta', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page);
  await page.route('https://valhalla1.openstreetmap.de/route', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ trip: { legs: [{
      shape: 'odi{sAwymsTog@nr@_Xg^cb@bqB',
      maneuvers: [
        { type: 1, instruction: 'Svolta a destra in Via Indipendenza', street_names: ['Via Indipendenza'], begin_shape_index: 0, end_shape_index: 1 },
        { type: 2, instruction: 'Svolta a sinistra in Via Rizzoli', street_names: ['Via Rizzoli'], begin_shape_index: 1, end_shape_index: 2 },
        { type: 4, instruction: 'Arrivo', begin_shape_index: 2, end_shape_index: 3 }
      ]
    }] } })
  }));
  await page.addInitScript(() => {
    let watch = null;
    const punto = { coords: { latitude: 44.5012, longitude: 11.3421, accuracy: 8 }, timestamp: Date.now() };
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (ok) => setTimeout(() => ok(punto), 50),
        watchPosition: (ok) => { watch = ok; setTimeout(() => ok(punto), 120); return 1; },
        clearWatch: () => { watch = null; }
      }
    });
    window.__gpsMuovi = (lat, lon) => {
      if (watch) watch({ coords: { latitude: lat, longitude: lon, accuracy: 8 }, timestamp: Date.now() });
    };
  });
  await page.goto('/?da=500&a=1&g=2026-11-28&o=09:00');
  await expect(page.locator('.avviso-app-info')).toBeVisible({ timeout: 20000 });
  await page.locator('[data-azione="avvia-navigazione"]').first().click();
  await expect(page.locator('#nav')).toBeVisible();
  await expect(page.locator('#nav-titolo')).toHaveText('Svolta a destra in Via Indipendenza', { timeout: 10000 });
  await expect(page.locator('#nav-sotto')).toContainText('A piedi ·');
  await expect(page.locator('#nav-distanza')).toContainText('m');
  const salvato = await page.evaluate(() => JSON.parse(localStorage.getItem('tperzc_piedi_v4') || '[]'));
  assert.equal(salvato.length, 1);
  assert.equal(salvato[0][1].manovre.length, 2);
  await page.evaluate(() => window.__gpsMuovi(44.5048, 11.3445));
  await expect(page.locator('#nav-titolo')).toHaveText('Svolta a sinistra in Via Rizzoli');
});

test('la navigazione in bici parte e avvisa dei cantieri sul percorso', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page);
  await gpsFinto(page);
  await page.addInitScript(() => {
    try { localStorage.setItem('tperzc_avvisi_visivi_v1', '1'); } catch (errore) { /* storage pieno */ }
  });
  await page.route('https://valhalla1.openstreetmap.de/route', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ trip: { summary: { time: 1900 }, legs: [{ shape: 'i_sxsAs~_yTets@bcpAmau@bzpA' }] } })
  }));
  await page.route('**/data/cantieri.json*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      schema: 1, fonte: 'Comune di Bologna — Lavori pubblici', fonteUrl: 'https://example.test/cantieri', aggiornato: '2026-12-21',
      cantieri: [{ id: 'bici-1', lat: 44.487, lon: 11.395, indirizzo: 'VIA DELLA BICI', quartiere: 'Santo Stefano', stato: 'In corso', misura: 'Pista chiusa', descrizione: '', note: '', inizio: '2020-01-01', fine: '2030-12-31' }]
    })
  }));
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  const bici = page.locator('[data-opzione="bici"]');
  await expect(bici).toBeVisible({ timeout: 20000 });
  // Il controllo dati in sottofondo (dopo 1,5 s) ricalcola il percorso e
  // riporta al riepilogo: si aspetta che finisca prima di scegliere la bici.
  await page.waitForFunction(() => !!localStorage.getItem('tperzc_versione_dati_v1'), null, { timeout: 30000 });
  await bici.click();
  const avvia = page.locator('.avviso-app-info [data-azione="avvia-navigazione"]');
  await expect(avvia).toBeVisible({ timeout: 20000 });
  await avvia.click();
  await expect(page.locator('#nav')).toBeVisible();
  await expect(page.locator('#nav-titolo')).toHaveText('In bici fino a');
  await expect(page.locator('#nav-sotto')).toContainText('Casaralta');
  const avviso = page.locator('#avviso-visivo');
  await expect(avviso).toBeVisible({ timeout: 20000 });
  await expect(avviso).toHaveAttribute('data-tipo', 'cantiere');
  await expect(page.locator('#avviso-visivo-testo')).toContainText('VIA DELLA BICI');
  await page.locator('#avviso-visivo-ok').click();
  await expect(page.locator('#nav-cantiere')).toBeVisible();
  await expect(page.locator('#nav-cantiere')).toContainText('Cantiere · VIA DELLA BICI');
});

test('l’aggiornamento dei dati in sottofondo non annulla la scelta della bici', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page);
  await page.route('https://valhalla1.openstreetmap.de/route', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ trip: { summary: { time: 1900 }, legs: [{ shape: 'i_sxsAs~_yTets@bcpAmau@bzpA' }] } })
  }));
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  const bici = page.locator('[data-opzione="bici"]');
  await expect(bici).toBeVisible({ timeout: 20000 });
  // Il controllo dati all'avvio (dopo 1,5 s) deve finire prima di scegliere.
  await page.waitForFunction(() => !!localStorage.getItem('tperzc_versione_dati_v1'), null, { timeout: 30000 });
  await bici.click();
  await expect(page.locator('#vista-risultato .avviso-app-info')).toContainText('In bici:', { timeout: 20000 });
  // Un altro aggiornamento ricalcola il percorso: la scelta resta.
  await apriImpostazioni(page);
  await page.locator('#menu-aggiorna-dati').click();
  await expect(page.locator('#menu-aggiorna-dati-nota')).toContainText(/aggiornat/i, { timeout: 20000 });
  await expect(page.locator('#menu-aggiorna-dati')).toBeEnabled({ timeout: 20000 });
  await page.locator('#impostazioni-chiudi').click();
  await expect(page.locator('#impostazioni')).toBeHidden();
  await expect(page.locator('#vista-risultato .avviso-app-info')).toContainText('In bici:');
});

test('i filtri dei layer della mappa restano dopo il ricaricamento', async ({ page }) => {
  await senzaRete(page);
  await page.goto('/');
  await chiudiOnboarding(page);
  await apriImpostazioni(page);
  await expect(page.locator('#menu-layer-bus')).toBeChecked();
  await expect(page.locator('#menu-layer-cantieri')).toBeChecked();
  await expect(page.locator('#menu-layer-rivendite')).toBeChecked();
  await page.locator('label[for="menu-layer-cantieri"]').click();
  await page.locator('label[for="menu-layer-rivendite"]').click();
  await expect(page.locator('#menu-layer-cantieri')).not.toBeChecked();
  await expect(page.locator('#menu-layer-rivendite')).not.toBeChecked();
  await page.reload();
  await chiudiOnboarding(page);
  await apriImpostazioni(page);
  await expect(page.locator('#menu-layer-bus')).toBeChecked();
  await expect(page.locator('#menu-layer-cantieri')).not.toBeChecked();
  await expect(page.locator('#menu-layer-rivendite')).not.toBeChecked();
  const salvati = await page.evaluate(() => JSON.parse(localStorage.getItem('tperzc_livelli_mappa_v1') || '{}'));
  assert.deepEqual(salvati, { bus: true, cantieri: false, rivendite: false });
});

test('in navigazione l’accessibilità mostra l’avviso e la barra', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page);
  await gpsFinto(page);
  await page.addInitScript(() => {
    try { localStorage.setItem('tperzc_avvisi_visivi_v1', '1'); } catch (errore) { /* storage pieno */ }
  });
  await page.route('**/data/cantieri.json*', (route) => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ schema: 1, fonte: 'Test', fonteUrl: 'https://example.test', aggiornato: '2026-12-21', cantieri: [] })
  }));
  await page.route('**/data/accessibilita.json*', (route) => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ schema: 2, aggiornato: '2026-12-01', fermate: [
      { id: '10002', nome: 'San Lazzaro di Savena - Idice', livello: 'non-accessibile', fonte: 'Comune di Bologna', fonteUrl: 'https://example.test', verificato: '2026-11-30', caratteristiche: {} },
      { id: '1', nome: 'Bologna - Stazione Centrale', livello: 'accessibile', fonte: 'Comune di Bologna', fonteUrl: 'https://example.test', verificato: '2026-11-30', caratteristiche: {} }
    ] })
  }));
  await page.route('**/data/accessibilita-live.json*', (route) => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ schema: 1, fonte: 'Test', stati: [
      { id: '10002', ascensore: 'guasto', accesso: 'ok', fonte: 'Segnalazione di prova', ts: Date.now() },
      { id: '1', ascensore: 'guasto', accesso: 'ok', fonte: 'Segnalazione di prova', ts: Date.now() }
    ] })
  }));
  await page.goto('/?da=10002&a=1&g=2026-11-28&o=09:00');
  await expect(page.locator('.opzione-riga').first()).toBeVisible({ timeout: 20000 });
  await page.locator('.riep-azioni [data-azione="avvia-navigazione"]').click();
  await expect(page.locator('#nav')).toBeVisible();
  const avviso = page.locator('#avviso-visivo');
  await expect(avviso).toBeVisible({ timeout: 20000 });
  await expect(avviso).toHaveAttribute('data-tipo', 'accessibilita');
  await expect(page.locator('#avviso-visivo-titolo')).toHaveText('Accessibilità del percorso');
  const testo = page.locator('#avviso-visivo-testo');
  await expect(testo).toContainText('Accessibilità ·');
  await expect(testo).toContainText('Fermata di salita non accessibile · San Lazzaro di Savena - Idice');
  await expect(testo).toContainText('Ascensore o accesso guasto alla salita');
  await expect(testo).toContainText('Ascensore o accesso guasto alla discesa · Bologna - Stazione Centrale');
  await page.locator('#avviso-visivo-ok').click();
  const banner = page.locator('#nav-accessibilita');
  await expect(banner).toBeVisible();
  await expect(banner).toContainText('Accessibilità · Fermata di salita non accessibile');
  await expect(banner).toContainText('Ascensore o accesso guasto alla discesa');
});

test('la scorciatoia PWA Prossimi passaggi apre gli arrivi della fermata vicina', async ({ page }) => {
  await senzaRete(page);
  await gpsFinto(page);
  await page.goto('/?vai=prossimi');
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#pannello-fermata-linee')).toBeVisible();
  await expect(page.locator('.orari-nome')).not.toBeEmpty();
});

test('Prossimi passaggi senza GPS ripiega sulla fermata di Casa', async ({ page }) => {
  await senzaRete(page);
  await page.addInitScript(() => {
    localStorage.setItem('tperzc_preferiti_v1', JSON.stringify({
      casa: {
        id: '100', nome: 'Bologna - Piazza Maggiore', indirizzo: 'Piazza Re Enzo',
        lat: 44.494, lon: 11.343, zona: '500', tipo: 'bus', genere: 'luogo', categoria: 'Fermata'
      }
    }));
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (ok, errore) => setTimeout(() => errore({ code: 1 }), 20),
        watchPosition: () => 1,
        clearWatch: () => {}
      }
    });
  });
  await page.goto('/?vai=prossimi');
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('.orari-nome')).toContainText('Piazza Maggiore');
});

test('l’avviso di accessibilità in navigazione offre l’alternativa step-free più vicina', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page);
  await gpsFinto(page);
  await page.addInitScript(() => {
    try { localStorage.setItem('tperzc_avvisi_visivi_v1', '1'); } catch (errore) { /* storage pieno */ }
  });
  await page.route('**/data/cantieri.json*', (route) => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ schema: 1, fonte: 'Test', fonteUrl: 'https://example.test', aggiornato: '2026-12-21', cantieri: [] })
  }));
  const completa = (id, nome, livello) => ({
    id: id, nome: nome, livello: livello, fonte: 'Comune di Bologna',
    fonteUrl: 'https://example.test', verificato: '2026-11-30', caratteristiche: {}
  });
  await page.route('**/data/accessibilita.json*', (route) => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ schema: 2, aggiornato: '2026-12-01', fermate: [
      completa('10002', 'San Lazzaro di Savena - Idice', 'non-accessibile'),
      completa('1', 'Bologna - Stazione Centrale', 'accessibile'),
      completa('463', 'Bologna - Mille', 'accessibile'),
      completa('7', 'Bologna - Stazione Centrale', 'accessibile')
    ] })
  }));
  await page.route('**/data/accessibilita-live.json*', (route) => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ schema: 1, fonte: 'Test', stati: [
      { id: '10002', ascensore: 'guasto', accesso: 'ok', fonte: 'Segnalazione di prova', ts: Date.now() }
    ] })
  }));
  await page.goto('/?da=10002&a=1&g=2026-11-28&o=09:00');
  await expect(page.locator('.opzione-riga').first()).toBeVisible({ timeout: 20000 });
  await page.locator('.riep-azioni [data-azione="avvia-navigazione"]').click();
  await expect(page.locator('#nav')).toBeVisible();
  const azione = page.locator('#avviso-accessibile');
  await expect(azione).toBeVisible({ timeout: 20000 });
  await expect(azione).toHaveText('Cerca alternativa accessibile');
  await azione.click();
  const pannello = page.locator('#pannello-accessibile');
  await expect(pannello).toBeVisible();
  await expect(pannello).toContainText('Alternativa accessibile');
  await expect(pannello).toContainText('Mille');
  await expect(pannello).toContainText('Stazione Centrale');
  await expect(pannello).toContainText('step-free verificato');
  await page.locator('#accessibile-usa').click();
  await expect.poll(async () => page.evaluate(() => localStorage.getItem('tperzc_step_free_v1'))).toBe('1');
  await expect(page.locator('#pannello-accessibile')).toHaveCount(0);
  await expect.poll(async () => page.evaluate(() => decodeURIComponent(location.search))).toContain('da=463');
});

test('la navigazione in bici usa le manovre, le preferenze e la cache locale', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page);
  await gpsFinto(page);
  await page.addInitScript(() => {
    try {
      localStorage.setItem('tperzc_bici_pref_v1', JSON.stringify({ evitaScalini: true, evitaSanPietrini: true, evitaStradeAffollate: true }));
      localStorage.setItem('tperzc_avvisi_visivi_v1', '1');
    } catch (errore) { /* storage pieno */ }
  });
  let corpoBici = null;
  await page.route('https://valhalla1.openstreetmap.de/route', async (route) => {
    corpoBici = route.request().postDataJSON();
    await route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ trip: { summary: { time: 1900 }, legs: [{
        shape: 'odi{sAwymsTog@nr@_Xg^cb@bqB',
        maneuvers: [
          { type: 1, instruction: 'Svolta a destra in Via Indipendenza', street_names: ['Via Indipendenza'], begin_shape_index: 0, end_shape_index: 1 },
          { type: 2, instruction: 'Svolta a sinistra in Via Rizzoli', street_names: ['Via Rizzoli'], begin_shape_index: 1, end_shape_index: 2 },
          { type: 4, instruction: 'Arrivo', begin_shape_index: 2, end_shape_index: 3 }
        ]
      }] } })
    });
  });
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  const bici = page.locator('[data-opzione="bici"]');
  await expect(bici).toBeVisible({ timeout: 20000 });
  await page.waitForFunction(() => !!localStorage.getItem('tperzc_versione_dati_v1'), null, { timeout: 30000 });
  await apriImpostazioni(page);
  await expect(page.locator('#impostazioni')).toContainText('Preferenze bici');
  await expect(page.locator('#bici-evita-scalini')).toBeChecked();
  await page.locator('#impostazioni-chiudi').click();
  await expect(page.locator('#impostazioni')).toBeHidden();
  await bici.click();
  await expect.poll(() => !!corpoBici).toBe(true);
  assert.equal(corpoBici.costing, 'bicycle');
  assert.equal(corpoBici.costing_options.bicycle.steps_factor, 1000);
  assert.equal(corpoBici.costing_options.bicycle.avoid_bad_surfaces, 0.9);
  assert.equal(corpoBici.costing_options.bicycle.use_roads, 0.1);
  const cache = await page.evaluate(() => JSON.parse(localStorage.getItem('tperzc_bici_v2') || '[]'));
  assert.ok(cache.length >= 1);
  assert.equal(cache[0][1].manovre.length, 2);
  const avvia = page.locator('.avviso-app-info [data-azione="avvia-navigazione"]');
  await expect(avvia).toBeVisible({ timeout: 20000 });
  await avvia.click();
  await expect(page.locator('#nav')).toBeVisible();
  await expect(page.locator('#nav-titolo')).toHaveText('Svolta a destra in Via Indipendenza', { timeout: 10000 });
  await expect(page.locator('#nav-sotto')).toContainText('In bici ·');
});

test('Salva per offline conserva percorso, istruzioni, orari, biglietto e riapre il viaggio', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page);
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.riepilogo')).toBeVisible({ timeout: 20000 });
  const salva = page.locator('#offline-salva');
  await expect(salva).toBeVisible();
  await expect(salva).toHaveText('Salva per offline');
  await salva.click();
  await expect.poll(async () => page.evaluate(() => {
    const packs = JSON.parse(localStorage.getItem('tperzc_offline_pack_v1') || '[]');
    return packs.length;
  })).toBe(1);
  const pack = await page.evaluate(() => JSON.parse(localStorage.getItem('tperzc_offline_pack_v1'))[0]);
  assert.ok(pack.esito && pack.esito.tappe.length >= 2);
  assert.ok(Array.isArray(pack.orari) && pack.orari.length >= 1);
  assert.ok(pack.biglietto && pack.biglietto.testo);
  assert.ok(pack.passi.length >= 1);
  await apriImpostazioni(page);
  await expect(page.locator('#impostazioni')).toContainText('Viaggi offline');
  await expect(page.locator('#impostazioni')).toContainText('Preferenze bici');
  const apri = page.locator('[data-pack-apri]').first();
  await expect(apri).toBeVisible();
  await apri.click();
  await expect(page.locator('#impostazioni')).toBeHidden();
  await expect(page.locator('.riepilogo')).toBeVisible({ timeout: 10000 });
  await expect.poll(async () => page.evaluate(() => decodeURIComponent(location.search))).toContain('da=10002');
});

test('l’affollamento confermato compare nel viaggio e nella fermata', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page);
  await page.addInitScript(() => {
    try {
      localStorage.setItem('tperzc_affollamento_dati_v1', JSON.stringify([
        { fermata: '10002', linea: '25', livello: 'pieno', ts: Date.now(), conferme: 3 }
      ]));
    } catch (errore) { /* storage pieno */ }
  });
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.riepilogo')).toBeVisible({ timeout: 20000 });
  const riga = page.locator('#affollamento-percorso');
  await expect(riga).toBeVisible();
  await expect(riga).toContainText('Pieno');
  await expect(riga).toContainText('3 conferme');
  await expect(page.locator('.affollamento-opzione').first()).toBeVisible();
  await page.goto('/?fermata=10002');
  await expect(page.locator('#extra-fermata')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#extra-fermata')).toContainText('Affollamento confermato · linea 25: Pieno');
  const report = page.locator('#extra-fermata [data-affollamento="in-piedi"]');
  await expect(report).toBeVisible();
  const lineaReport = await report.getAttribute('data-linea');
  await report.click();
  await expect.poll(async () => page.evaluate((linea) => {
    const dati = JSON.parse(localStorage.getItem('tperzc_affollamento_dati_v1') || '[]');
    return dati.some((v) => v && v.fermata === '10002' && String(v.linea).toUpperCase() === String(linea).toUpperCase() && v.livello === 'in-piedi');
  }, lineaReport)).toBe(true);
});

test('gli ostacoli attivi compaiono nel riepilogo, in mappa e nella navigazione a piedi', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page);
  await page.addInitScript(() => {
    try {
      localStorage.setItem('tperzc_ostacoli_dati_v1', JSON.stringify([
        { id: 'test-asc', tipo: 'ascensore', lat: 44.505762, lon: 11.343174, fermata: '1', nota: 'prova', ts: Date.now(), scadenza: Date.now() + 86400000, conferme: 1 }
      ]));
      localStorage.setItem('tperzc_avvisi_visivi_v1', '1');
    } catch (errore) { /* storage pieno */ }
  });
  await gpsFinto(page);
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.riepilogo')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('.riepilogo')).toContainText('Ascensore guasto');
  await expect(page.locator('.ostacolo-marker')).toHaveCount(1);
  await page.route('https://valhalla1.openstreetmap.de/route', (route) => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ trip: { legs: [{
      shape: 'odi{sAwymsTog@nr@_Xg^cb@bqB',
      maneuvers: [
        { type: 1, instruction: 'Svolta a destra in Via Indipendenza', begin_shape_index: 0, end_shape_index: 1 },
        { type: 2, instruction: 'Svolta a sinistra in Via Rizzoli', begin_shape_index: 1, end_shape_index: 2 },
        { type: 4, instruction: 'Arrivo', begin_shape_index: 2, end_shape_index: 3 }
      ]
    }] } })
  }));
  await page.goto('/?da=500&a=1&g=2026-11-28&o=09:00');
  await expect(page.locator('.avviso-app-info')).toBeVisible({ timeout: 20000 });
  await page.locator('[data-azione="avvia-navigazione"]').first().click();
  await expect(page.locator('#nav')).toBeVisible();
  const avviso = page.locator('#avviso-visivo');
  await expect(avviso).toBeVisible({ timeout: 10000 });
  await expect(avviso).toHaveAttribute('data-tipo', 'ostacolo');
  await page.locator('#avviso-visivo-ok').click();
  const barra = page.locator('#nav-ostacolo');
  await expect(barra).toBeVisible();
  await expect(barra).toContainText('Ascensore guasto');
});

test('la lingua araba carica il bundle separato e applica il layout da destra a sinistra', async ({ page }) => {
  await senzaRete(page, { inglese: true });
  await page.addInitScript(() => {
    try {
      localStorage.setItem('tperzc_lingua_v1', 'ar');
      localStorage.setItem('tperzc_onboarding_visto_v1', '1');
    } catch (errore) { /* storage pieno */ }
  });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await page.locator('#btn-menu').click();
  await expect(page.locator('#drawer')).toContainText('الإعدادات', { timeout: 10000 });
  await page.locator('#menu-impostazioni').click();
  const impostazioni = page.locator('#impostazioni');
  await expect(impostazioni).toBeVisible();
  await expect(page.locator('#menu-lingua-scelta')).toBeVisible();
  await expect(page.locator('#menu-lingua-scelta')).toHaveValue('ar');
  await expect(impostazioni).toContainText('رحلات دون اتصال');
  await expect(page.locator('#bici-evita-scalini')).toBeVisible();
});

test('a fine viaggio il feedback chiede ascensore e affollamento e aggiorna le segnalazioni', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page);
  await page.route('https://muovi-bologna-push.zeno-astolfi12.workers.dev/**', async (route) => {
    const url = route.request().url();
    const metodo = route.request().method();
    let corpo = {};
    try { corpo = route.request().postDataJSON() || {}; } catch (errore) { corpo = {}; }
    if (url.endsWith('/affollamento') && metodo === 'GET') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ segnalazioni: [] }) });
    if (url.endsWith('/affollamento') && metodo === 'POST') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, segnalazione: { fermata: corpo.fermata, linea: corpo.linea, livello: corpo.livello, ts: Date.now(), conferme: 2 } }) });
    if (url.endsWith('/ostacoli') && metodo === 'GET') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ostacoli: [] }) });
    if (url.endsWith('/accessibilita') && metodo === 'POST') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) });
    if (url.endsWith('/accessibilita')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ stati: [] }) });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) });
  });
  await page.route('**/data/accessibilita.json*', (route) => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ schema: 2, aggiornato: '2026-12-01', fermate: [
      { id: '10002', nome: 'San Lazzaro di Savena - Idice', livello: 'accessibile', fonte: 'Comune di Bologna', fonteUrl: 'https://example.test', verificato: '2026-11-30', caratteristiche: { ascensore: true } }
    ] })
  }));
  await page.route('**/data/accessibilita-live.json*', (route) => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ schema: 1, fonte: 'Test', stati: [] })
  }));
  await page.addInitScript(() => {
    try { localStorage.setItem('tperzc_avvisi_visivi_v1', '1'); } catch (errore) { /* storage pieno */ }
    let watch = null;
    const punto = { coords: { latitude: 44.5012, longitude: 11.3421, accuracy: 8 }, timestamp: Date.now() };
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (ok) => setTimeout(() => ok(punto), 50),
        watchPosition: (ok) => { watch = ok; setTimeout(() => ok(punto), 100); return 1; },
        clearWatch: () => { watch = null; }
      }
    });
    window.__gpsMuovi = (lat, lon) => {
      if (watch) watch({ coords: { latitude: lat, longitude: lon, accuracy: 8 }, timestamp: Date.now() });
    };
  });
  await page.goto('/?da=10002&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.riepilogo')).toBeVisible({ timeout: 20000 });
  await page.locator('.riep-azioni [data-azione="avvia-navigazione"]').click();
  await expect(page.locator('#nav')).toBeVisible();
  await page.evaluate(() => window.__gpsMuovi(44.505762, 11.343174));
  await page.waitForTimeout(400);
  await page.evaluate(() => window.__gpsMuovi(44.514687, 11.353094));
  await expect(page.locator('#nav-titolo')).toHaveText('Sei arrivato', { timeout: 10000 });
  for (let i = 0; i < 4; i += 1) {
    await page.waitForTimeout(350);
    if (await page.locator('#avviso-visivo').isVisible().catch(() => false)) await page.locator('#avviso-visivo-ok').click();
  }
  const feedback = page.locator('#feedback-viaggio');
  await expect(feedback).toBeVisible();
  const testoFeedback = await feedback.innerText();
  assert.match(testoFeedback, /L'ascensore di .+ funzionava\?/);
  const trovataLinea = testoFeedback.match(/Il bus della linea (\S+) era pieno\?/);
  assert.ok(trovataLinea);
  const lineaBus = trovataLinea[1];
  await feedback.locator('[data-feedback="ascensore-no"]').click();
  await feedback.locator('[data-feedback="bus-pieno"]').click();
  await expect.poll(async () => page.evaluate(() => {
    const live = JSON.parse(localStorage.getItem('tperzc_accessibilita_live_v1') || '{}');
    return !!(live.dati && live.dati.stati && live.dati.stati.some((v) => v.id === '10002' && v.stato === 'guasto'));
  })).toBe(true);
  await expect.poll(async () => page.evaluate((linea) => {
    const dati = JSON.parse(localStorage.getItem('tperzc_affollamento_dati_v1') || '[]');
    return dati.some((v) => v && v.fermata === '10002' && String(v.linea).toUpperCase() === String(linea).toUpperCase() && v.livello === 'pieno');
  }, lineaBus)).toBe(true);
});

test('data vuota, stesso luogo e link alla fermata rotto danno messaggi chiari', async ({ page }) => {
  await percorsoFisso(page);
  await senzaRete(page);
  await page.goto('/?da=100&a=100&g=2026-11-28&o=09:00');
  await expect(page.locator('#vista-percorso')).toContainText('Partenza e destinazione coincidono: scegli due luoghi diversi.', { timeout: 20000 });

  await page.goto('/?da=100&a=4305&g=2026-11-28&o=09:00');
  await expect(page.locator('.riepilogo')).toBeVisible({ timeout: 20000 });
  await page.locator('#btn-quando').click();
  await expect(page.locator('#quando-modale')).toBeVisible();
  await page.locator('#qm-data').fill('');
  await page.locator('#qm-imposta').click();
  const errore = page.locator('#qm-errore');
  await expect(errore).toBeVisible();
  await expect(errore).toContainText('Scegli una data');
  await expect(errore).toHaveAttribute('role', 'alert');
  await expect(page.locator('#qm-data')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#qm-data')).toBeFocused();
  await page.locator('#qm-annulla').click();
  await expect(page.locator('#quando-modale')).toBeHidden();

  await page.goto('/?da=NON-ESISTE&a=2&g=2026-11-28&o=09:00');
  await expect(page.locator('#riga-stato')).toContainText('Fermata non trovata: il link non è valido', { timeout: 10000 });
});

test('la ricerca tollera errori multiparola e le impostazioni offrono Compra biglietto', async ({ page }) => {
  await senzaRete(page);
  await page.goto('/');
  await expect(page.locator('#btn-menu')).toBeVisible({ timeout: 20000 });
  await page.locator('#barra-percorso').click();
  await expect(page.locator('#cerca')).toBeVisible();
  await page.locator('#cerca-input').fill('piazza magiore');
  await expect(page.locator('#overlay-lista')).toContainText('Piazza Maggiore', { timeout: 10000 });
  await page.locator('#cerca-indietro').click();
  await expect(page.locator('#cerca')).toBeHidden();
  await page.locator('#btn-menu').click();
  await page.locator('#menu-impostazioni').click();
  await expect(page.locator('#impostazioni')).toBeVisible();
  await expect(page.locator('#menu-lingua-scelta')).toBeVisible();
  await expect(page.locator('#menu-lingua-riga')).toBeHidden();
  const extra = page.locator('#extra-impostazioni');
  await expect(extra).toBeVisible({ timeout: 6000 });
  const compra = extra.locator('a.btn-primario', { hasText: 'Compra biglietto' });
  await expect(compra).toBeVisible();
  await expect(compra).toHaveAttribute('href', 'https://rogerapp.it/');
});

test('la fermata Idice mostra le linee ufficiali e il riquadro affollamento anche senza corse live', async ({ page }) => {
  await senzaRete(page);
  await page.goto('/?fermata=10002');
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('.chips-linea .chip-filtro[data-linea="19"]').first()).toBeVisible();
  const extra = page.locator('#extra-fermata');
  await expect(extra).toBeVisible();
  await expect(extra).toContainText('come è il bus?');
  await expect(extra.locator('[data-affollamento="in-piedi"]').first()).toBeVisible();
});

test('cercare tabaccheria o rivendite porta a Compra biglietto e alle rivendite', async ({ page }) => {
  await senzaRete(page);
  await page.route((url) => url.href.includes('tiles.openfreemap.org'), (route) => {
    const url = route.request().url();
    const headers = { 'access-control-allow-origin': '*' };
    if (url.includes('/styles/liberty')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers,
        body: JSON.stringify({
          version: 8,
          sources: { openmaptiles: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } },
          sprite: 'https://tiles.openfreemap.org/sprites/test/sprite',
          glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
          layers: [{ id: 'sfondo', type: 'background', paint: { 'background-color': '#ffffff' } }]
        })
      });
    }
    if (url.endsWith('/planet')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers,
        body: JSON.stringify({ tiles: ['https://tiles.openfreemap.org/tiles/{z}/{x}/{y}.pbf'] })
      });
    }
    return route.fulfill({ status: 200, headers, body: '' });
  });
  await page.route('**/data/rivendite.json*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      schema: 1, fonte: 'TPER — Rivendite', fonteUrl: 'https://example.test/rivendite',
      licenza: 'CC BY 4.0', aggiornato: '2026-12-21',
      rivendite: [
        { id: 'centro-1', nome: 'TABACCHERIA CENTRO', indirizzo: 'VIA CENTRO 1', cap: '40121', comune: 'BOLOGNA', lat: 44.4949, lon: 11.3426, chiusura: '', mattino: '07:00 - 19:30', pomeriggio: '', sosta: true },
        { id: 'centro-2', nome: 'EDICOLA CENTRO', indirizzo: 'VIA CENTRO 2', cap: '40121', comune: 'BOLOGNA', lat: 44.4952, lon: 11.3430, chiusura: '', mattino: '', pomeriggio: '', sosta: false },
        { id: 'centro-3', nome: 'BAR CENTRO', indirizzo: 'VIA CENTRO 3', cap: '40121', comune: 'BOLOGNA', lat: 44.4945, lon: 11.3420, chiusura: '', mattino: '', pomeriggio: '', sosta: false },
        { id: 'lontana', nome: 'RIVENDITA LONTANA', indirizzo: 'VIA LONTANA 9', cap: '40121', comune: 'BOLOGNA', lat: 44.6, lon: 11.5, chiusura: '', mattino: '', pomeriggio: '', sosta: false }
      ]
    })
  }));
  await page.goto('/');
  await expect(page.locator('#btn-menu')).toBeVisible({ timeout: 20000 });
  await page.locator('#barra-percorso').click();
  await expect(page.locator('#cerca')).toBeVisible();
  const lista = page.locator('#overlay-lista');
  await page.locator('#cerca-input').fill('tabaccheria');
  const compra = lista.locator('a[data-servizio="biglietti"]');
  await expect(compra).toBeVisible({ timeout: 10000 });
  await expect(compra).toHaveText(/Compra biglietto/);
  await expect(compra).toHaveAttribute('href', 'https://rogerapp.it/');
  await expect(compra).toHaveAttribute('target', '_blank');
  await expect(lista.locator('[data-servizio="rivendite"]')).toContainText('Rivendite TPER vicine');
  await expect(lista).not.toContainText('Nessun risultato');
  await page.locator('#cerca-input').fill('rivendite');
  await expect(lista.locator('a[data-servizio="biglietti"]')).toBeVisible({ timeout: 10000 });
  await expect(lista.locator('[data-servizio="rivendite"]')).toBeVisible();
  await lista.locator('[data-servizio="rivendite"]').click();
  await expect(page.locator('#cerca')).toBeHidden();
  await expect(page.locator('#menu-layer-rivendite')).toBeChecked();
  await expect(page.locator('.marker-rivendita[data-rivendita="centro-1"]')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('.marker-rivendita')).toHaveCount(3);
  await expect(page.locator('.marker-rivendita[data-rivendita="lontana"]')).toHaveCount(0);
});
