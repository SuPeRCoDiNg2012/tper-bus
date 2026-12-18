'use strict';

// Contratto React dell'app: una sola radice, montata da src/app/main.jsx sotto
// body. I contenitori dinamici (Shell.jsx, viste di app.js, pannelli) non devono
// creare altre radici: usano portali o slot della radice principale.
// Admin, pagine legali e changelog sono pagine HTML separate e restano fuori.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const radice = path.join(__dirname, '..');

function leggi(relativo) {
  return fs.readFileSync(path.join(radice, relativo), 'utf8');
}

function sorgenti(cartella) {
  const trovati = [];
  const base = path.join(radice, cartella);
  (function visita(dir) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach((voce) => {
      const pieno = path.join(dir, voce.name);
      if (voce.isDirectory()) visita(pieno);
      else if (/\.(js|jsx)$/.test(voce.name)) trovati.push(pieno);
    });
  })(base);
  return trovati;
}

function creaRadice(codice) {
  return /\b(?:createRoot|hydrateRoot)\s*\(/.test(codice) ||
    /from\s+['"]react-dom\/client['"]/.test(codice);
}

test('l’app usa una sola radice React: createRoot solo in src/app/main.jsx', () => {
  const file = [
    path.join(radice, 'app.js'),
    ...sorgenti('src/app'),
    ...sorgenti('src/pannelli')
  ];
  const conRadice = file
    .filter((pieno) => creaRadice(fs.readFileSync(pieno, 'utf8')))
    .map((pieno) => path.relative(radice, pieno).replace(/\\/g, '/'));
  assert.deepEqual(conRadice, ['src/app/main.jsx'],
    'createRoot può stare solo in src/app/main.jsx: i contenitori devono usare portali o slot');

  const main = leggi('src/app/main.jsx');
  assert.equal((main.match(/\bcreateRoot\s*\(/g) || []).length, 1);
  assert.match(main, /document\.body/);
  assert.match(main, /root\.render\s*\(/);
  assert.match(main, /<ErrorBoundary>[\s\S]*<Shell\s*\/>[\s\S]*<\/ErrorBoundary>/);
  assert.match(main, /<ErrorBoundary>[\s\S]*<Portali\s*\/>[\s\S]*<\/ErrorBoundary>/);
});

test('le viste e i pannelli restano nella radice unica, senza createRoot', () => {
  const viste = leggi('src/app/viste.jsx');
  assert.doesNotMatch(viste, /\b(?:createRoot|hydrateRoot)\s*\(/);
  assert.match(viste, /createPortal/);
  assert.match(viste, /SlotInterfaccia/);

  const shell = leggi('src/app/Shell.jsx');
  assert.doesNotMatch(shell, /\b(?:createRoot|hydrateRoot)\s*\(/);

  const pannelli = leggi('src/pannelli/main.jsx');
  assert.doesNotMatch(pannelli, /\b(?:createRoot|hydrateRoot)\s*\(/);
  assert.match(pannelli, /window\.Interfaccia\.monta/);
});

test('nessun innerHTML o markup iniettato direttamente e globali solo nei punti previsti', () => {
  const file = [
    path.join(radice, 'app.js'),
    ...sorgenti('src/app'),
    ...sorgenti('src/pannelli')
  ];
  file.forEach((pieno) => {
    const codice = fs.readFileSync(pieno, 'utf8');
    const relativo = path.relative(radice, pieno).replace(/\\/g, '/');
    assert.doesNotMatch(codice, /\.(?:innerHTML|outerHTML)\s*=/, relativo + ' scrive innerHTML/outerHTML');
    assert.doesNotMatch(codice, /document\.write\s*\(/, relativo + ' usa document.write');
    assert.doesNotMatch(codice, /dangerouslySetInnerHTML/, relativo + ' inietta HTML con React');
  });
  const globali = new Set();
  file.forEach((pieno) => {
    const codice = fs.readFileSync(pieno, 'utf8');
    const regex = /window\.([A-Za-z_$][\w$]*)\s*=(?!=)/g;
    let trovato;
    while ((trovato = regex.exec(codice))) globali.add(trovato[1]);
  });
  assert.deepEqual(Array.from(globali).sort(), ['Interfaccia', 'Pannelli', 'installaApp']);
});

test('menu, impostazioni e pannelli passano dallo stato React, senza data-involucro', () => {
  const shell = leggi('src/app/Shell.jsx');
  const stato = leggi('src/app/statoInterfaccia.js');
  const viste = leggi('src/app/viste.jsx');
  const css = leggi('src/app/app.css');
  const app = leggi('app.js');
  assert.match(shell, /useStatoInterfaccia\(\)/);
  assert.match(shell, /stato\.menuAperto/);
  assert.match(shell, /stato\.impostazioniAperte/);
  assert.match(viste, /PannelliFlottanti/);
  assert.match(viste, /useStatoInterfaccia\(\)/);
  assert.match(stato, /flushSync/);
  assert.doesNotMatch(shell, /data-involucro/);
  assert.doesNotMatch(viste, /data-involucro/);
  assert.doesNotMatch(css, /data-involucro/);
  assert.doesNotMatch(app, /drawer\.classList\.(?:add|remove)/);
  assert.doesNotMatch(app, /\$\('impostazioni'\)\.hidden\s*=/);
});
