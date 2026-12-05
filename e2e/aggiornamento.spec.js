'use strict';

/* Aggiornamento del dataset senza ripubblicare l'app.
 *
 * L'app nativa aggiorna fermate e linee leggendo la copia pubblicata: una sola
 * richiesta a data/versione.json per la firma e i conteggi, un GET solo se la
 * firma è cambiata. Qui la rete è tutta finta: manifest e JSON arrivano da
 * `route.fulfill`, e il resto delle richieste esterne viene annullato.
 * L'orologio è fermo e si fa avanzare a mano, così online, ritorno in primo
 * piano e mezzanotte non dipendono dal momento in cui gira il test.
 *
 * Il caso che conta davvero è quello che non produce errori: una regressione
 * qui non rompe la schermata, lascia solo i dati vecchi. Per questo ogni test
 * guarda anche cosa è finito in localStorage, non solo cosa si vede.
 */

const { test, expect } = require('@playwright/test');
const assert = require('node:assert/strict');

const PORTA = Number(process.env.PORTA_E2E || 8124);
const ORIGINE = 'http://127.0.0.1:' + PORTA;
const DATI = 'https://tper-bus.vercel.app/data/';

const K_FERMATE = 'tperzc_fermate_v2';
const K_LINEE = 'tperzc_linee_v2';
const K_COLORI = 'tperzc_colori_v1';
const K_VERSIONE = 'tperzc_versione_dati_v1';

const VERSIONE_VECCHIA = 'versione-vecchia-2026-12-01';
const VERSIONE_NUOVA = 'versione-nuova-2026-12-03';

const FERMATE_VECCHIE = {
  fermate: [{ id: 'TEST1', nome: 'Fermata Vecchia', tipo: 'bus', zona: '500', lat: 44.49, lon: 11.34 }],
  aggiornato: '2026-12-01'
};
const LINEE_VECCHIE = { linee: { TEST1: ['20'] }, aggiornato: '2026-12-01' };
const FERMATE_NUOVE = {
  fermate: [{ id: 'TEST1', nome: 'Fermata Nuova', tipo: 'bus', zona: '501', lat: 44.49, lon: 11.34 }],
  aggiornato: '2026-12-03'
};
const LINEE_NUOVE = { linee: { TEST1: ['21'] }, aggiornato: '2026-12-03' };
const COLORI = { linee: { '20': ['#112233', '#ffffff'], '21': ['#445566', '#ffffff'] } };

function fermateFinte(quante, prefisso) {
  return {
    fermate: Array.from({ length: quante }, (_, indice) => ({
      id: (prefisso || 'TEST') + indice,
      nome: 'Fermata ' + indice,
      tipo: 'bus',
      zona: '500',
      lat: 44.49,
      lon: 11.34
    })),
    aggiornato: '2026-12-03'
  };
}

function lineeFinte(quante, prefisso) {
  const linee = {};
  for (let indice = 0; indice < quante; indice += 1) {
    linee[(prefisso || 'TEST') + indice] = ['21'];
  }
  return { linee: linee, aggiornato: '2026-12-03' };
}

function leggiCache(page, chiave) {
  return page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), chiave);
}

function impostaVersione(page, valore) {
  return page.evaluate(([k, v]) => localStorage.setItem(k, v), [K_VERSIONE, valore]);
}

// La stessa firma che calcola firmaDatiPubblicati: una GET al manifesto, non
// due HEAD. Così il test non dipende da come Playwright normalizza gli header.
function firma(page) {
  return page.evaluate(async (base) => {
    const r = await fetch(base + 'versione.json?controllo=' + Date.now(), { cache: 'no-store' });
    const dati = await r.json();
    return dati.versione;
  }, DATI);
}

/* Un telefono con la copia locale già piena. Le opzioni coprono solo ciò che
 * cambia il flusso: l'ora di partenza (mezzanotte), l'assenza di rete, i file
 * che rispondono male e le dimensioni dei dataset (per le guardie sui cali).
 * I contatori dicono quante richieste sono partite davvero. */
async function prepara(page, opzioni = {}) {
  const stato = {
    versione: VERSIONE_VECCHIA,
    conteggi: Object.assign({ fermate: 1, fermateConLinee: 1 }, opzioni.conteggi || {}),
    offline: opzioni.offline === true,
    errore: opzioni.errore || null,
    richieste: { versione: 0, fermate: 0, linee: 0 }
  };
  const ora = opzioni.ora || new Date(2026, 11, 3, 12, 0, 0);
  const fermateVecchie = opzioni.vecchie || FERMATE_VECCHIE;
  const lineeVecchie = opzioni.lineeVecchie || LINEE_VECCHIE;
  const fermateNuove = opzioni.nuove || FERMATE_NUOVE;
  const lineeNuove = opzioni.lineeNuove || LINEE_NUOVE;

  await page.clock.install({ time: ora });
  await page.addInitScript(({ fermate, linee, colori }) => {
    try {
      localStorage.setItem('tperzc_lingua_v1', 'it');
      localStorage.setItem('tperzc_onboarding_visto_v1', '1');
      localStorage.setItem('tperzc_fermate_v2', JSON.stringify(fermate));
      localStorage.setItem('tperzc_linee_v2', JSON.stringify(linee));
      localStorage.setItem('tperzc_colori_v1', JSON.stringify(colori));
      // L'app legge questa proprietà per capire di girare dentro l'APK: da qui
      // usa l'origine pubblicata invece dei file locali.
      window.androidBridge = {};
    } catch (errore) { /* storage negato */ }
  }, { fermate: fermateVecchie, linee: lineeVecchie, colori: COLORI });

  if (stato.offline) {
    await page.addInitScript(() => {
      try {
        Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => false });
      } catch (errore) { /* il test offline resta valido anche senza la pillola */ }
    });
  }

  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin === ORIGINE) return route.continue();
    if (stato.offline || !url.href.startsWith(DATI)) return route.abort();

    const nome = url.pathname.split('/').pop();
    const cors = { 'access-control-allow-origin': '*' };
    if (nome === 'versione.json') {
      stato.richieste.versione += 1;
      if (stato.errore === 'head') return route.fulfill({ status: 500, headers: cors });
      return route.fulfill({
        status: 200,
        headers: Object.assign({ 'content-type': 'application/json' }, cors),
        body: JSON.stringify({
          schema: 1,
          versione: stato.versione,
          data: '2026-12-03',
          conteggi: Object.assign({
            fermate: 1,
            fermateConLinee: 1,
            corse: 100,
            servizi: 10,
            forme: 20
          }, stato.conteggi)
        })
      });
    }
    if (nome === 'fermate.json') {
      stato.richieste.fermate += 1;
      if (stato.errore === 'http') return route.fulfill({ status: 404, headers: cors });
      return route.fulfill({
        status: 200,
        headers: Object.assign({ 'content-type': 'application/json' }, cors),
        body: stato.errore === 'json' ? '{ fermate: ' : JSON.stringify(fermateNuove)
      });
    }
    if (nome === 'linee-per-fermata.json') {
      stato.richieste.linee += 1;
      if (stato.errore === 'http') return route.fulfill({ status: 404, headers: cors });
      return route.fulfill({
        status: 200,
        headers: Object.assign({ 'content-type': 'application/json' }, cors),
        body: JSON.stringify(lineeNuove)
      });
    }
    if (nome === 'linee-colori.json') {
      if (stato.errore === 'http') return route.fulfill({ status: 404, headers: cors });
      return route.fulfill({
        status: 200,
        headers: Object.assign({ 'content-type': 'application/json' }, cors),
        body: JSON.stringify(COLORI)
      });
    }
    // orari e tracciati: il motore ha il fallback sui file locali.
    return route.abort();
  });

  await page.goto('/?fermata=TEST1');
  await expect(page.locator('#vista-orari')).toBeVisible({ timeout: 15000 });
  await expect(page.locator('#vista-orari .orari-nome'))
    .toHaveText(opzioni.nomeAtteso || 'Fermata Vecchia', { timeout: 15000 });
  // La scheda può comparire prima che `avvia` arrivi ad armare il controllo di
  // versione: si dà al timer il tempo di esistere prima di far avanzare l'orologio.
  await page.waitForTimeout(250);
  return stato;
}

test('stessa versione: nessun download e resta la cache', async ({ page }) => {
  const stato = await prepara(page);
  const versione = await firma(page);
  await impostaVersione(page, versione);
  stato.richieste.versione = 0;

  await page.clock.fastForward(2000);
  await expect.poll(() => stato.richieste.versione, { timeout: 10000 }).toBeGreaterThanOrEqual(1);
  await page.waitForTimeout(400);

  assert.equal(stato.richieste.fermate, 0, 'fermate.json non deve essere scaricato');
  assert.equal(stato.richieste.linee, 0, 'linee-per-fermata.json non deve essere scaricato');
  assert.equal(await page.evaluate((k) => localStorage.getItem(k), K_VERSIONE), versione);
  assert.equal((await leggiCache(page, K_FERMATE)).fermate[0].nome, 'Fermata Vecchia');
  await expect(page.locator('#vista-orari .orari-nome')).toHaveText('Fermata Vecchia');
});

test('versione nuova: scarica, applica e ridisegna', async ({ page }) => {
  const stato = await prepara(page);
  const vecchia = await firma(page);
  await impostaVersione(page, vecchia);
  stato.versione = VERSIONE_NUOVA;

  await page.clock.fastForward(2000);
  await expect(page.locator('#vista-orari .orari-nome'))
    .toHaveText('Fermata Nuova', { timeout: 15000 });

  assert.ok(stato.richieste.fermate > 0, 'fermate.json doveva essere scaricato');
  assert.ok(stato.richieste.linee > 0, 'linee-per-fermata.json doveva essere scaricato');
  const cache = await leggiCache(page, K_FERMATE);
  assert.equal(cache.fermate[0].nome, 'Fermata Nuova');
  assert.equal(cache.aggiornato, '2026-12-03');
  assert.deepEqual((await leggiCache(page, K_LINEE)).linee.TEST1, ['21']);
  // La versione viene scritta subito dopo il ridisegno: si aspetta la stessa
  // catena, invece di leggerla nel frame in cui il nome è già cambiato.
  await expect.poll(() => page.evaluate((k) => localStorage.getItem(k), K_VERSIONE), { timeout: 5000 })
    .not.toBe(vecchia);
});

// Senza firma la versione pubblicata resta sconosciuta: l'app non può dire
// «è la stessa», quindi deve scaricare e applicare il dataset. Se smettesse di
// farlo, un manifesto rotto (proxy, WAF, file non servito) bloccherebbe gli
// aggiornamenti per sempre.
test('firma non disponibile: scarica e applica comunque', async ({ page }) => {
  const stato = await prepara(page, { errore: 'head' });
  await impostaVersione(page, 'versione-vecchia');

  await page.clock.fastForward(2000);
  await expect(page.locator('#vista-orari .orari-nome'))
    .toHaveText('Fermata Nuova', { timeout: 15000 });

  assert.ok(stato.richieste.versione >= 1, 'il manifesto va tentato');
  assert.ok(stato.richieste.fermate > 0, 'senza firma il dataset va scaricato');
  assert.ok(stato.richieste.linee > 0);
  const cache = await leggiCache(page, K_FERMATE);
  assert.equal(cache.fermate[0].nome, 'Fermata Nuova');
  assert.equal(cache.aggiornato, '2026-12-03');
  assert.deepEqual((await leggiCache(page, K_LINEE)).linee.TEST1, ['21']);
  assert.notEqual(await page.evaluate((k) => localStorage.getItem(k), K_VERSIONE), 'versione-vecchia');
});

// Due guasti diversi, stesso contratto: si tenta il download, fallisce e la
// copia precedente resta intatta, versione compresa.
for (const [titolo, errore] of [
  ['download fallito: il vecchio dataset resta intatto', 'http'],
  ['JSON malformato: il vecchio dataset resta intatto', 'json']
]) {
  test(titolo, async ({ page }) => {
    const stato = await prepara(page, { errore });
    const vecchia = await firma(page);
    await impostaVersione(page, vecchia);
    stato.versione = VERSIONE_NUOVA;

    await page.clock.fastForward(2000);
    await expect.poll(() => stato.richieste.fermate, { timeout: 10000 }).toBeGreaterThan(0);
    // Il tentativo è partito: si lascia finire la catena fetch/parse.
    await page.waitForTimeout(600);

    assert.equal((await leggiCache(page, K_FERMATE)).fermate[0].nome, 'Fermata Vecchia');
    assert.deepEqual((await leggiCache(page, K_LINEE)).linee.TEST1, ['20']);
    assert.equal(await page.evaluate((k) => localStorage.getItem(k), K_VERSIONE), vecchia);
    await expect(page.locator('#vista-orari .orari-nome')).toHaveText('Fermata Vecchia');
  });
}

test('dataset troncato: i conteggi del manifesto non tornano e non viene applicato', async ({ page }) => {
  const stato = await prepara(page, {
    conteggi: { fermate: 10, fermateConLinee: 1 }
  });
  const vecchia = await firma(page);
  await impostaVersione(page, vecchia);
  stato.versione = VERSIONE_NUOVA;

  await page.clock.fastForward(2000);
  await expect.poll(() => stato.richieste.fermate, { timeout: 10000 }).toBeGreaterThan(0);
  await page.waitForTimeout(600);

  assert.equal((await leggiCache(page, K_FERMATE)).fermate[0].nome, 'Fermata Vecchia',
    'un dataset con meno fermate del manifesto non deve sostituire la copia locale');
  assert.equal(await page.evaluate((k) => localStorage.getItem(k), K_VERSIONE), vecchia);
});

test('calo oltre il 10%: la copia locale resta anche se il manifesto è coerente', async ({ page }) => {
  const stato = await prepara(page, {
    vecchie: fermateFinte(100),
    lineeVecchie: lineeFinte(100),
    nuove: fermateFinte(50),
    lineeNuove: lineeFinte(50),
    conteggi: { fermate: 50, fermateConLinee: 50 },
    nomeAtteso: 'Fermata 1'
  });
  const vecchia = await firma(page);
  await impostaVersione(page, vecchia);
  stato.versione = VERSIONE_NUOVA;

  await page.clock.fastForward(2000);
  await expect.poll(() => stato.richieste.fermate, { timeout: 10000 }).toBeGreaterThan(0);
  await page.waitForTimeout(600);

  assert.equal((await leggiCache(page, K_FERMATE)).fermate.length, 100);
  assert.equal((await leggiCache(page, K_FERMATE)).fermate[1].nome, 'Fermata 1');
  assert.equal(await page.evaluate((k) => localStorage.getItem(k), K_VERSIONE), vecchia);
});

test('avvio offline: usa il dataset in localStorage', async ({ page }) => {
  const stato = await prepara(page, { offline: true });

  await expect(page.locator('#pill-offline')).toBeVisible();
  await expect(page.locator('#pill-offline')).toHaveText('Offline');
  assert.equal((await leggiCache(page, K_FERMATE)).fermate[0].nome, 'Fermata Vecchia');

  // Anche il controllo di versione parte e fallisce: il dataset non si muove.
  await page.clock.fastForward(2000);
  await page.waitForTimeout(400);
  assert.equal((await leggiCache(page, K_FERMATE)).fermate[0].nome, 'Fermata Vecchia');
  assert.equal(stato.richieste.fermate, 0);
  await expect(page.locator('#vista-orari .orari-nome')).toHaveText('Fermata Vecchia');
});

test('evento online: ricontrolla e applica', async ({ page }) => {
  const stato = await prepara(page);
  const vecchia = await firma(page);
  await impostaVersione(page, vecchia);
  stato.richieste.versione = 0;

  await page.clock.fastForward(2000);
  await expect.poll(() => stato.richieste.versione, { timeout: 10000 }).toBeGreaterThanOrEqual(1);
  await page.waitForTimeout(300);

  stato.versione = VERSIONE_NUOVA;
  // Il controllo è limitato a uno ogni 5 minuti: senza il salto l'evento non
  // farebbe partire nessuna richiesta e il test non proverebbe il listener.
  await page.clock.fastForward(5 * 60 * 1000 + 1000);
  await page.evaluate(() => window.dispatchEvent(new Event('online')));

  await expect(page.locator('#vista-orari .orari-nome'))
    .toHaveText('Fermata Nuova', { timeout: 15000 });
  assert.ok(stato.richieste.fermate > 0);
});

test('tornando in primo piano ricontrolla e applica', async ({ page }) => {
  const stato = await prepara(page);
  const vecchia = await firma(page);
  await impostaVersione(page, vecchia);
  stato.richieste.versione = 0;

  await page.clock.fastForward(2000);
  await expect.poll(() => stato.richieste.versione, { timeout: 10000 }).toBeGreaterThanOrEqual(1);
  await page.waitForTimeout(300);

  stato.versione = VERSIONE_NUOVA;
  await page.clock.fastForward(5 * 60 * 1000 + 1000);
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));

  await expect(page.locator('#vista-orari .orari-nome'))
    .toHaveText('Fermata Nuova', { timeout: 15000 });
  assert.ok(stato.richieste.fermate > 0);
});

test('a mezzanotte ricontrolla e applica', async ({ page }) => {
  const stato = await prepara(page, { ora: new Date(2026, 11, 3, 23, 59, 50) });
  const vecchia = await firma(page);
  await impostaVersione(page, vecchia);
  stato.richieste.versione = 0;

  await page.clock.fastForward(2000);
  await expect.poll(() => stato.richieste.versione, { timeout: 10000 }).toBeGreaterThanOrEqual(1);
  await page.waitForTimeout(300);

  stato.versione = VERSIONE_NUOVA;
  // Il timer è alle 00:00:03: da 23:59:52 bastano 11 secondi.
  await page.clock.fastForward(11000);

  await expect(page.locator('#vista-orari .orari-nome'))
    .toHaveText('Fermata Nuova', { timeout: 15000 });
  assert.ok(stato.richieste.fermate > 0);
});
