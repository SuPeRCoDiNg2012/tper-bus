'use strict';

/* Pagina di amministrazione: accesso, servizi speciali e notifica a tutti.
 * Il Worker è finto con page.route: qui si prova la pagina, non Cloudflare. */

const { test, expect } = require('@playwright/test');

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

async function fintaWorker(page) {
  const chiamate = { login: 0, salvataggi: [], notifiche: 0 };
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
  await riga.locator('summary').click();
  await riga.locator('[data-campo="name"]').fill('PROVA CAMBIATA');
  await riga.locator('[data-campo="enabled"]').check();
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
});
