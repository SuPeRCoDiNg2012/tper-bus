'use strict';

// Contratto del service worker. Non avvia un browser: verifica le proprietà che
// rendono sicuro un aggiornamento (una sola versione in uso, cache mappa
// intatta, nuova versione non forzata a metà navigazione).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');

test('il manifest offre le scorciatoie Casa, Lavoro e Prossimi passaggi', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'manifest.json'), 'utf8'));
  const url = manifest.shortcuts.map((voce) => voce.url);
  ['/?vai=casa', '/?vai=lavoro', '/?vai=prossimi'].forEach((atteso) => {
    assert.ok(url.some((voce) => voce.endsWith(atteso)), 'manca ' + atteso);
  });
  manifest.shortcuts.forEach((voce) => {
    assert.ok(voce.name && voce.short_name, 'nome mancante');
    assert.ok(Array.isArray(voce.icons) && voce.icons.length, 'icona mancante per ' + voce.name);
  });
});

test('sw.js è sintatticamente valido', () => {
  assert.doesNotThrow(() => new vm.Script(sw, { filename: 'sw.js' }));
});

test('statica e dati condividono la stessa versione', () => {
  const statica = sw.match(/muovi-bologna-static-v(\d+)/);
  const dati = sw.match(/muovi-bologna-data-v(\d+)/);
  assert.ok(statica && dati);
  assert.equal(statica[1], dati[1]);
});

test('la cache della mappa non è versionata e non viene cancellata', () => {
  assert.match(sw, /CACHE_MAPPA = 'muovi-bologna-mappa'/);
  const attivazione = sw.slice(sw.indexOf("addEventListener('activate'"));
  assert.ok(attivazione.includes('n !== CACHE_MAPPA'));
});

test('la nuova versione non prende il controllo durante l’installazione', () => {
  const installazione = sw.slice(sw.indexOf("addEventListener('install'"), sw.indexOf("addEventListener('message'"));
  assert.doesNotMatch(installazione, /skipWaiting/);
  assert.match(sw, /SKIP_WAITING/);
});

test('la potatura non cancella i file nuovi ma toglie quelli spariti', () => {
  assert.match(sw, /PATH_STATICI/);
  assert.match(sw, /!PATH_STATICI\.has/);
  assert.match(sw, /versioneCache\(n\) < attuale - 1/);
});

test('il service worker gestisce push e tocco sulla notifica', () => {
  assert.match(sw, /addEventListener\('push'/);
  assert.match(sw, /addEventListener\('notificationclick'/);
  assert.match(sw, /renotify: !\/\^\(ultima\|guardia\)-\//);
  assert.equal((sw.match(/data: \{/g) || []).length, 1, 'un solo blocco data: linea non deve essere sovrascritta');
  assert.match(sw, /linea: dati\.linea \|\| ''/);
  assert.match(sw, /\?linea=/);
});

test('i file dell’app sono in precache e in network-first', () => {
  ['app.min.js', 'ui/app.js', 'ui/app.css', 'ui/pannelli.js', 'vendor/maplibre-gl.js', 'vendor/maplibre-gl.css', 'index.html']
    .forEach((file) => {
      assert.ok(sw.includes("'./" + file + "'"), file + ' non è in precache');
    });
  assert.match(sw, /url\.pathname\.endsWith\('\/app\.min\.js'\)/);
  assert.match(sw, /url\.pathname\.endsWith\('\/ui\/app\.js'\)/);
  assert.match(sw, /url\.pathname\.endsWith\('\/vendor\/maplibre-gl\.js'\)/);
  assert.ok(sw.includes("'./data/cantieri.json'"));
  assert.ok(sw.includes("'./data/rivendite.json'"));
  assert.ok(sw.includes("'./data/zone-30.json'"));
  assert.ok(sw.includes("'./data/traffico.json'"));
  // I sorgenti dei moduli non sono più caricati uno per uno: il motore è nel bundle.
  ['utilita.js', 'hellobus.js', 'avvisi.js', 'accessibilita.js', 'voce.js', 'push.js',
    'stato-servizi.js', 'deviazioni.js', 'linee-testo.js', 'mappa-cache.js']
    .forEach((file) => {
      assert.equal(sw.includes("'./" + file + "'"), false, file + ' non deve più essere in precache');
    });
});
