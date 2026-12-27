'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Piedi = require('../piedi');
const Lingua = require('../lingua');

const da = [11.3, 44.5];
const a = [11.31, 44.51];

test('il corpo bici senza preferenze resta uguale a prima', () => {
  const corpo = JSON.parse(Piedi.corpoBici(da, a));
  assert.equal(corpo.costing, 'bicycle');
  assert.equal(corpo.costing_options, undefined);
});

test('le preferenze bici chiedono di evitare scalini, sanpietrini e strade trafficate', () => {
  const corpo = JSON.parse(Piedi.corpoBici(da, a, 'it', {
    evitaScalini: true,
    evitaSanPietrini: true,
    evitaStradeAffollate: true
  }));
  const opzioni = corpo.costing_options.bicycle;
  assert.equal(opzioni.steps_factor, 1000);
  assert.equal(opzioni.avoid_bad_surfaces, 0.9);
  assert.equal(opzioni.use_roads, 0.1);
  assert.equal(opzioni.use_living_streets, 0.9);
  const soloScalini = JSON.parse(Piedi.corpoBici(da, a, 'it', { evitaScalini: true }));
  assert.deepEqual(Object.keys(soloScalini.costing_options.bicycle), ['steps_factor']);
});

test('le nuove lingue hanno dizionari locali e ricadono sull’inglese', () => {
  assert.equal(Lingua.traduci('Impostazioni', 'ar'), 'الإعدادات');
  assert.equal(Lingua.traduci('Salva per offline', 'ro'), 'Salvează pentru offline');
  assert.equal(Lingua.traduci('Cerca alternativa accessibile', 'ur'), 'قابل رسائی متبادل تلاش کریں');
  assert.equal(Lingua.traduci('Preferenze bici', 'zh'), '自行车偏好');
  assert.equal(Lingua.traduci('Linea 20 · 09:15 · come è il bus?', 'ar'),
    'الخط 20 · 09:15 · كيف حال الحافلة؟');
  assert.equal(Lingua.traduci('Aggiorna app', 'ar'), 'تحديث التطبيق');
  // Una voce ancora fuori dai dizionari locali ricade sull'inglese.
  assert.equal(Lingua.traduci('Cambio · 4 min', 'ar'), 'Change · 4 min');
  assert.equal(Lingua.traduci('Impostazioni', 'en'), 'Settings');
  assert.ok(Lingua.lingue.includes('ar') && Lingua.lingue.includes('ur'));
  assert.ok(Lingua.rtl.includes('ar') && Lingua.rtl.includes('ur'));
});
