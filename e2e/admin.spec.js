'use strict';

/* Pagina di amministrazione: accesso, servizi speciali e notifica a tutti.
 * Il Worker è finto con page.route: qui si prova la pagina, non Cloudflare. */

const { test, expect } = require('@playwright/test');
const { verificaAccessibilita } = require('./accessibilita-helper');

const WORKER = 'https://muovi-bologna-push.zeno-astolfi12.workers.dev';

function servizioProva() {
  return {
    id: 'prova-evento',
    enabled: false,
    name: 'PROVA EXPRESS',
    color: '#0B6B3A',
    badge: 'X',
    window: { from: '12-01', to: '12-31' },
    stops: 'all',
    runs: [{ departure: '12-24T10:00', note: 'prova' }],
    note: 'Servizio di prova.'
  };
}

function configProva() {
  return {
    banner: { attivo: false, testo: '', etichetta: '', tipo: 'info', link: '' },
    manutenzione: { attiva: false, testo: '', finoA: '' },
    funzioni: {
      notizie: true, deviazioni: true, serviziSpeciali: true,
      meteo: true, zone: true, voce: true, accessibilita: true
    },
    predefiniti: { tema: 'auto', testo: 'normale', contrasto: 'auto' }
  };
}

function quadroProva(storico) {
  const giorni = [];
  for (let i = 13; i >= 0; i -= 1) {
    giorni.push({
      giorno: new Date(Date.now() - i * 86400000).toISOString().slice(0, 10),
      n: i === 13 ? 1 : (i < 3 ? 2 : 0)
    });
  }
  return {
    generato: Date.now(),
    push: {
      iscritti: 3, letti: 3, campione: false, conPromemoria: 1, promemoria: 2,
      consegne: 7, conErrori: 0, senzaInvii: 1, nuovi7: 2, nuovi30: 3,
      ultimoInvio: Date.now() - 3600000,
      linee: [{ nome: '25', n: 2 }, { nome: '27', n: 1 }],
      fermate: [{ nome: '100', n: 2 }, { nome: '200', n: 1 }],
      giorni: giorni
    },
    dati: {
      data: '2026-12-10', giorni: 1, versione: 'v1',
      conteggi: { fermate: 10, linee: 2, corse: 20, servizi: 5, forme: 3, indirizzi: 100 },
      file: { totale: 4, byte: 12345 },
      avvisi: { totale: 1 }, notizie: { totale: 2 },
      accessibilita: { totale: 3, noti: 1, sconosciuti: 2 },
      accessibilitaLive: { totale: 1 }, serviziSpeciali: { totale: 1, attivi: 1 },
      salute: { differenze: 0, lineeSenzaCorse: 1, lineeGtfsAssenti: 0 }
    },
    config: configProva(),
    notifiche: storico,
    sistema: {
      vapid: true, admin: true, origin: ['https://app.test'],
      serviziAggiornato: null, configAggiornato: Date.now()
    }
  };
}

async function fintaWorker(page) {
  const chiamate = {
    login: 0, salvataggi: [], notifiche: 0, config: configProva(),
    salvataggiConfig: 0, storico: []
  };
  await page.route(WORKER + '/**', async (route) => {
    const richiesta = route.request();
    const percorso = new URL(richiesta.url()).pathname;
    const corpo = richiesta.postData() ? JSON.parse(richiesta.postData()) : null;
    const risposta = (status, dati) => route.fulfill({
      status: status,
      contentType: 'application/json',
      body: JSON.stringify(dati)
    });
    if (percorso === '/admin/login') {
      chiamate.login += 1;
      const giusta = !!corpo && corpo.password === 'segreta';
      return risposta(giusta ? 200 : 401, giusta ? { ok: true } : { errore: 'password' });
    }
    if (percorso === '/admin/stato') {
      return risposta(200, { iscritti: 3, conPromemoria: 1, serviziAggiornato: null, vapid: true });
    }
    if (percorso === '/admin/quadro') {
      return risposta(200, quadroProva(chiamate.storico));
    }
    if (percorso === '/admin/config' && richiesta.method() === 'GET') {
      return risposta(200, chiamate.config);
    }
    if (percorso === '/admin/config' && richiesta.method() === 'PUT') {
      chiamate.salvataggiConfig += 1;
      chiamate.config = corpo.config;
      return risposta(200, { ok: true, config: chiamate.config });
    }
    if (percorso === '/admin/servizi' && richiesta.method() === 'GET') {
      return risposta(200, { origine: 'file', aggiornato: null, servizi: [servizioProva()] });
    }
    if (percorso === '/admin/servizi' && richiesta.method() === 'PUT') {
      chiamate.salvataggi.push(corpo);
      return risposta(200, { ok: true, aggiornato: Date.now(), servizi: corpo.servizi.length });
    }
    if (percorso === '/admin/notifica') {
      chiamate.notifiche += 1;
      return risposta(200, { inviati: 2, falliti: 0, rimossi: 0, cursore: null });
    }
    if (percorso === '/admin/notifiche' && richiesta.method() === 'GET') {
      return risposta(200, { notifiche: chiamate.storico });
    }
    if (percorso === '/admin/notifiche' && richiesta.method() === 'POST') {
      chiamate.storico.unshift(Object.assign({ id: 'n-' + Date.now(), quando: Date.now() }, corpo));
      return risposta(200, { ok: true, notifiche: chiamate.storico });
    }
    if (percorso === '/admin/notifiche' && richiesta.method() === 'DELETE') {
      chiamate.storico.length = 0;
      return risposta(200, { ok: true, notifiche: [] });
    }
    return risposta(404, { errore: 'rotta' });
  });
  return chiamate;
}

async function entra(page) {
  await page.goto('/admin.html');
  await page.locator('#password').fill('segreta');
  await page.locator('#entra').click();
  await expect(page.locator('#pannello')).toBeVisible();
}

test('la pagina admin chiede la password e rifiuta quella sbagliata', async ({ page }) => {
  const chiamate = await fintaWorker(page);
  await page.goto('/admin.html');
  await expect(page.locator('#pannello')).toBeHidden();
  await page.locator('#password').fill('sbagliata');
  await page.locator('#entra').click();
  await expect(page.locator('#esito-accesso')).toContainText('Password errata');
  await expect(page.locator('#pannello')).toBeHidden();
  expect(chiamate.login).toBe(1);
  await page.locator('#password').fill('segreta');
  await page.locator('#entra').click();
  await expect(page.locator('#pannello')).toBeVisible();
  await expect(page.locator('#stato-iscritti')).toHaveText('3');
});

test('salva i servizi speciali modificati', async ({ page }) => {
  const chiamate = await fintaWorker(page);
  await entra(page);
  await page.getByRole('tab', { name: 'Servizi speciali' }).click();
  const riga = page.locator('#servizi-lista .servizio').first();
  await expect(riga).toBeVisible();
  await expect(page.locator('#servizi-salva')).toBeDisabled();
  await riga.locator('summary').first().click();
  await riga.locator('[data-campo="name"]').fill('PROVA CAMBIATA');
  await riga.locator('[data-campo="enabled"]').check();
  await expect(page.locator('#servizi-salva')).toBeEnabled();
  await page.locator('#servizi-salva').click();
  await expect(page.locator('#servizi-esito')).toContainText('Salvato');
  expect(chiamate.salvataggi.length).toBe(1);
  const inviato = chiamate.salvataggi[0].servizi[0];
  expect(inviato.name).toBe('PROVA CAMBIATA');
  expect(inviato.enabled).toBe(true);
});

test('l’app usa i servizi speciali salvati dalla pagina admin', async ({ page }) => {
  const servizio = servizioProva();
  servizio.enabled = true;
  servizio.name = 'PROVA ADMIN EXPRESS';
  servizio.window = { from: '01-01', to: '12-31' };
  servizio.note = 'Servizio pubblicato dalla pagina admin.';
  await page.route(WORKER + '/servizi**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ aggiornato: Date.now(), servizi: [servizio] })
  }));
  await page.goto('/?linea=PROVA%20ADMIN%20EXPRESS');
  const vista = page.locator('#vista-linea');
  await expect(vista).toBeVisible({ timeout: 20000 });
  await expect(vista).toContainText('Servizio pubblicato dalla pagina admin');
});

test('la notifica a tutti chiede conferma e mostra l’esito', async ({ page }) => {
  const chiamate = await fintaWorker(page);
  await entra(page);
  await page.getByRole('tab', { name: 'Notifica a tutti' }).click();
  await page.locator('#notifica-titolo').fill('Avviso di prova');
  await page.locator('#notifica-testo').fill('Testo della notifica');
  page.on('dialog', (dialogo) => dialogo.accept());
  await page.locator('#notifica-invia').click();
  await expect(page.locator('#notifica-esito')).toContainText('Fatto: 2 inviate');
  expect(chiamate.notifiche).toBe(1);
  await expect(page.locator('#notifiche-storico')).toContainText('Avviso di prova');
  await expect(page.locator('#notifiche-storico')).toContainText('inviati 2');
});

test('la panoramica mostra i numeri aggregati e le classifiche', async ({ page }) => {
  await fintaWorker(page);
  await entra(page);
  await expect(page.locator('#stato-iscritti')).toHaveText('3');
  await expect(page.locator('#stato-consegne')).toHaveText('7');
  await expect(page.locator('#stato-nuovi7')).toHaveText('2');
  await expect(page.locator('#top-linee')).toContainText('25');
  await expect(page.locator('#top-fermate')).toContainText('100');
  await expect(page.locator('#grafico-iscritti .giorno')).toHaveCount(14);
  await page.getByRole('tab', { name: 'Dati e sistema' }).click();
  await expect(page.locator('#dati-stato')).toContainText('Fermate');
  await expect(page.locator('#dati-salute')).toContainText('Linee senza corse');
  await expect(page.locator('#sistema-dettagli')).toContainText('Configurate');
});

test('il centro di controllo mostra priorità, anteprime e filtri', async ({ page }) => {
  await fintaWorker(page);
  await entra(page);
  await expect(page.locator('#stato-generale')).toHaveText('Attenzione');
  await expect(page.locator('#da-controllare')).toContainText('1 linea senza corse');
  await expect(page.locator('#stato-nuovi30')).toHaveText('3');

  await page.getByRole('tab', { name: 'Notifica a tutti' }).click();
  await expect(page.locator('#scheda-notifica')).toBeVisible();
  await expect(page.locator('#notifica-destinatari')).toContainText('3');
  await page.locator('#notifica-titolo').fill('Prova anteprima');
  await expect(page.locator('#notifica-anteprima-titolo')).toHaveText('Prova anteprima');
  await expect(page.locator('#notifica-titolo-conteggio')).toHaveText('15/120');

  await page.getByRole('tab', { name: 'Configurazione' }).click();
  // Senza modifiche Salva è disattivato e la barra azioni non è sticky.
  await expect(page.locator('#config-salva')).toBeDisabled();
  expect(await page.locator('#scheda-config .barra-salva').evaluate((el) => getComputedStyle(el).position)).not.toBe('sticky');
  await page.locator('#config-banner-attivo').check();
  await expect(page.locator('#config-salva')).toBeEnabled();
  await page.locator('#config-banner-testo').fill('Messaggio di prova');
  await expect(page.locator('#config-anteprima-testo')).toHaveText('Messaggio di prova');
  await expect(page.locator('#config-modifiche')).toHaveText('Modifiche non salvate');
  page.on('dialog', (dialogo) => dialogo.accept());
  await page.locator('#config-annulla').click();
  await expect(page.locator('#config-anteprima-testo')).toHaveText('Il messaggio non è attivo.');
  await expect(page.locator('#config-modifiche')).toHaveText('Nessuna modifica');

  await page.getByRole('tab', { name: 'Servizi speciali' }).click();
  await expect(page.locator('#servizi-salva')).toBeDisabled();
  await expect(page.locator('#servizi-conteggio')).toContainText('1 servizi');
  await page.locator('#servizi-cerca').fill('zzz');
  await expect(page.locator('#servizi-lista .servizio').first()).toBeHidden();
  await expect(page.locator('#servizi-cerca-nota')).toContainText('Nessun servizio');
  await page.locator('#servizi-cerca').fill('');
  await expect(page.locator('#servizi-lista .servizio').first()).toBeVisible();

  await page.getByRole('tab', { name: 'Dati e sistema' }).click();
  await expect(page.locator('#dati-giudizio')).toHaveText('Da verificare');
  await expect(page.locator('#dati-stato')).toContainText('12,1 KB');
});

test('admin: controlli automatici di accessibilità e layout su login e schede', async ({ page }) => {
  await fintaWorker(page);
  await page.goto('/admin.html');
  await expect(page.locator('#accesso')).toBeVisible();
  await verificaAccessibilita(page, 'admin login');
  await entra(page);
  await expect(page.locator('#stato-iscritti')).toHaveText('3');
  await verificaAccessibilita(page, 'admin panoramica');
  const schede = [
    ['Configurazione', '#scheda-config', 'admin configurazione'],
    ['Servizi speciali', '#scheda-servizi', 'admin servizi speciali'],
    ['Notifica a tutti', '#scheda-notifica', 'admin notifica'],
    ['Dati e sistema', '#scheda-dati', 'admin dati e sistema']
  ];
  for (const [nome, selettore, contesto] of schede) {
    await page.getByRole('tab', { name: nome }).click();
    await expect(page.locator(selettore)).toBeVisible();
    await verificaAccessibilita(page, contesto);
  }
});

test('salva la configurazione centrale e le funzioni spente', async ({ page }) => {
  const chiamate = await fintaWorker(page);
  await entra(page);
  await page.getByRole('tab', { name: 'Configurazione' }).click();
  await page.locator('#config-banner-attivo').check();
  await page.locator('#config-banner-testo').fill('Linea 20 deviata domenica.');
  await page.locator('#config-banner-tipo').selectOption('avviso');
  await page.locator('#config-banner-link').fill('https://www.tper.it/avvisi');
  await page.locator('#config-manutenzione-attiva').check();
  await page.locator('#config-manutenzione-testo').fill('Dati in aggiornamento.');
  await page.locator('[data-config-funzione="notizie"]').uncheck();
  await page.locator('#config-predefinito-tema').selectOption('scuro');
  await page.locator('#config-salva').click();
  await expect(page.locator('#config-esito')).toContainText('Salvato');
  expect(chiamate.salvataggiConfig).toBe(1);
  expect(chiamate.config.banner.testo).toBe('Linea 20 deviata domenica.');
  expect(chiamate.config.banner.tipo).toBe('avviso');
  expect(chiamate.config.manutenzione.attiva).toBe(true);
  expect(chiamate.config.funzioni.notizie).toBe(false);
  expect(chiamate.config.predefiniti.tema).toBe('scuro');
});
