'use strict';

// Contratto dell'interfaccia: gli elementi che il codice cerca devono esistere,
// e ogni azione scritta nell'HTML deve avere un ramo che la esegue. Non sostituisce
// un test nel browser, ma intercetta i «pulsanti fantasma» visti nell'audit.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const radice = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(radice, 'index.html'), 'utf8') + '\n' +
  fs.readFileSync(path.join(radice, 'src', 'app', 'Shell.jsx'), 'utf8');
const app = fs.readFileSync(path.join(radice, 'app.js'), 'utf8');

test('gli ID critici cercati dall’app esistono nell’HTML', () => {
  const critici = [
    'menu-push', 'menu-push-nota', 'menu-push-prova', 'menu-push-ritardi',
    'menu-push-silenzio', 'menu-push-silenzio-da', 'menu-push-silenzio-a',
    'menu-push-silenzio-nota', 'menu-notifiche-stato', 'menu-mappa-nota', 'menu-mappa-salva', 'menu-mappa-svuota',
    'mappa-avviso', 'menu-stato-servizio', 'menu-notizie', 'menu-deviazioni', 'riga-stato',
    'barra-percorso', 'menu-aggiorna-dati', 'menu-aggiorna-dati-nota'
  ];
  critici.forEach((id) => {
    assert.ok(html.includes('id="' + id + '"'), 'manca #' + id);
  });
});

test('i moduli del motore sono importati da app.js e serviti dal bundle', () => {
  ['push', 'stato-servizi', 'mappa-cache'].forEach((nome) => {
    assert.match(app, new RegExp("import [A-Za-z]+ from '\\./" + nome + "\\.js';"));
    assert.equal(html.includes('src="./' + nome + '.js"'), false,
      nome + '.js non deve più essere caricato da index.html');
  });
  const vendor = html.indexOf('src="./vendor/maplibre-gl.js"');
  const appMin = html.indexOf('src="./app.min.js"');
  assert.ok(vendor >= 0 && appMin >= 0 && vendor < appMin);
});

test('il pulsante della notifica di prova ha un gestore e un limite', () => {
  assert.match(app, /menu-push-prova/);
  assert.match(app, /provaNotificaPush/);
  assert.match(app, /secondiProvaPush/);
  assert.match(app, /K_PUSH_PROVA/);
});

test('la fascia di silenzio push è salvata e sincronizzata', () => {
  assert.match(app, /K_PUSH_SILENZIO/);
  assert.match(app, /Push\.sincronizza\([^;]*silenzioPush\(\)/s);
  assert.match(app, /menu-push-silenzio-da/);
  assert.match(app, /menu-push-silenzio-a/);
});

test('lo stato del servizio non dichiara valido un HelloBus qualsiasi', () => {
  assert.match(app, /TperHellobus:/);
  assert.doesNotMatch(app, /indexOf\('HellobusHelp'\) === -1 \|\| true/);
});

test('le azioni statiche dell’HTML hanno un ramo nell’app', () => {
  const azioni = new Set();
  const espressione = /data-azione="([a-z0-9-]+)"/g;
  let trovata;
  while ((trovata = espressione.exec(html))) azioni.add(trovata[1]);
  while ((trovata = espressione.exec(app))) azioni.add(trovata[1]);
  const gestite = new Set();
  const ramo = /azione === '([a-z0-9-]+)'/g;
  while ((trovata = ramo.exec(app))) gestite.add(trovata[1]);
  // I preferiti sono instradati da azionePreferito, che non ripete un if per
  // ogni voce; le azioni della navigazione hanno un gestore dedicato nel
  // registro azioni React (window.Interfaccia.registra).
  const prefissi = ['pref-'];
  const eccezioni = new Set([
    'avvia-navigazione', 'ferma-navigazione', 'centra-navigazione', 'modifica-recenti',
    'voce-navigazione', 'perso-bus', 'reroute-accetta', 'reroute-ignora', 'segui-bus-scendi'
  ]);
  const mancanti = [...azioni].filter((azione) =>
    !gestite.has(azione) &&
    !eccezioni.has(azione) &&
    !prefissi.some((prefisso) => azione.indexOf(prefisso) === 0)
  );
  assert.deepEqual(mancanti, []);
});

test('le azioni della navigazione hanno un gestore dedicato', () => {
  ['avvia-navigazione', 'ferma-navigazione', 'centra-navigazione'].forEach((azione) => {
    assert.ok(app.includes("'" + azione + "'"), azione);
  });
});

test('c’è una sola ricerca e un solo interruttore per le zone', () => {
  // La barra in alto non duplica la ricerca della scheda né un pannello di
  // livelli: resta un solo ingresso per ciascuna funzione.
  ['barra-cerca', 'btn-livelli', 'livelli', 'livello-zone', 'livello-fermate'].forEach((id) => {
    assert.ok(!html.includes('id="' + id + '"'), 'l’interfaccia contiene ancora #' + id);
    assert.ok(!app.includes("'" + id + "'"), 'l’app cerca ancora #' + id);
  });
  assert.equal((html.match(/id="menu-zone"/g) || []).length, 1);
  assert.ok(html.includes('id="btn-menu"'));
  assert.ok(html.includes('id="btn-menu-destra"'));
});
