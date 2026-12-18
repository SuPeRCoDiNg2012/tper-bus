'use strict';

// Budget di prestazioni: i bundle che l'app scarica all'avvio non devono
// crescere oltre i limiti in scripts/verifica-budget.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const radice = path.join(__dirname, '..');

test('i bundle rispettano il budget di prestazioni', () => {
  const esito = spawnSync(process.execPath, [path.join(radice, 'scripts', 'verifica-budget.js')], {
    cwd: radice,
    encoding: 'utf8'
  });
  assert.equal(esito.status, 0, (esito.stderr || '') + (esito.stdout || ''));
  assert.match(esito.stdout, /Budget prestazioni ok/);
});
