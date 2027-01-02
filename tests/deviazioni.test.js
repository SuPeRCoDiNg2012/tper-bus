'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('../deviazioni');

test('i titoli perdono cancelletto e puntini di troncamento', () => {
  assert.equal(D.titolo('# Bologna - chiusura di prova ...'), 'Bologna - chiusura di prova…');
  assert.equal(D.titolo('  Deviazione   linea 29 '), 'Deviazione linea 29');
  assert.equal(D.titolo('#Baricella, chiusura'), 'Baricella, chiusura');
  assert.equal(D.titolo(''), '');
});

test('il sommario toglie «LEGGI TUTTO» e taglia a una parola intera', () => {
  const breve = D.sommario('Linea 29 deviata per lavori. LEGGI TUTTO');
  assert.equal(breve, 'Linea 29 deviata per lavori.');
  const lungo = D.sommario('Testo ' + 'x'.repeat(260) + ' LEGGI TUTTO');
  assert.ok(lungo.length <= 261, 'sommario troppo lungo: ' + lungo.length);
  assert.ok(lungo.endsWith('…'));
  assert.doesNotMatch(lungo, /LEGGI TUTTO/);
});

test('il sommario usa il testo intero e toglie il titolo ripetuto', () => {
  const telegram = '<b># Bologna - prova*</b><br /> <br />Linee 29<br />Causa lavori, i bus deviano.';
  assert.equal(D.sommario(telegram, true), 'Linee 29 Causa lavori, i bus deviano.');
  const tper = '<p>Primo paragrafo.</p><br><p>Secondo paragrafo.</p>';
  assert.equal(D.sommario(tper, false), 'Primo paragrafo. Secondo paragrafo.');
});

test('i link accettati sono solo https verso Telegram o TPER', () => {
  assert.equal(D.link('https://t.me/TperInfoViabilita/1612'), 'https://t.me/TperInfoViabilita/1612');
  assert.equal(D.link('https://www.tper.it/content/deviazione-345'), 'https://www.tper.it/content/deviazione-345');
  assert.equal(D.link('https://tper.it/'), 'https://tper.it/');
  assert.equal(D.link('http://www.tper.it/news/prova'), '');
  assert.equal(D.link('https://example.com/x'), '');
  assert.equal(D.link('javascript:alert(1)'), '');
  assert.equal(D.link(''), '');
});

test('la data mostra giorno e ora, o resta vuota', () => {
  assert.equal(D.dataOra('non-data'), '');
  assert.match(D.dataOra('2026-12-10T12:10:44+00:00'), /2026/);
  assert.match(D.dataOra('2026-12-10T12:10:44+00:00'), /\d{1,2}:\d{2}/);
});

test('le voci si ordinano, non si duplicano e hanno la fonte giusta', () => {
  const dati = D.normalizza({
    items: [
      {
        title: '# Bologna - vecchia ...', link: 'https://t.me/TperInfoViabilita/1',
        isoDate: '2026-12-09T10:00:00+00:00', contentSnippet: 'Vecchia.', sourceTitle: 'Telegram'
      },
      {
        title: 'Deviazione linea 345', link: 'https://www.tper.it/content/345',
        isoDate: '2026-12-10T10:00:00+00:00', contentSnippet: 'Nuova.', sourceTitle: 'Feed Tper Deviazioni'
      },
      {
        title: 'Doppione', link: 'https://t.me/TperInfoViabilita/1',
        isoDate: '2026-12-10T11:00:00+00:00', contentSnippet: 'Doppio.', sourceTitle: 'Telegram'
      },
      {
        title: 'Link non sicuro', link: 'https://example.com/x',
        isoDate: '2026-12-10T11:00:00+00:00', contentSnippet: 'No.', sourceTitle: 'Telegram'
      },
      { title: '', link: 'https://t.me/TperInfoViabilita/2', isoDate: '2026-12-10T11:00:00+00:00' }
    ]
  });
  assert.equal(dati.deviazioni.length, 2);
  assert.equal(dati.deviazioni[0].titolo, 'Deviazione linea 345');
  assert.equal(dati.deviazioni[0].fonte, 'TPER');
  assert.equal(dati.deviazioni[1].titolo, 'Bologna - vecchia…');
  assert.equal(dati.deviazioni[1].fonte, 'Telegram');
  assert.ok(!Number.isNaN(new Date(dati.aggiornato).getTime()));
});

test('trova l’ultimo giorno solo quando il testo lo scrive', () => {
  assert.equal(D.scadenza('Lavori fino al 13 dicembre 2026 in via Roma'), '2026-12-13');
  assert.equal(D.scadenza('Chiuso fino all’8 dicembre'), new Date().getFullYear() + '-12-08');
  assert.equal(D.scadenza('Deviazione in via Roma'), '');
  assert.equal(D.scadenza('Lavori dal 1 al 13 dicembre 2026'), '2026-12-13');
  assert.equal(D.scadenza('Lavori fino al 13 dicembre, poi si riapre'), new Date().getFullYear() + '-12-13');
  assert.equal(D.scadenza('Lavori fino al 31 febbraio'), '');
});

test('unisce lo stesso cantiere raccontato da Telegram e dal feed', () => {
  const dati = D.normalizza({
    items: [
      { title: 'Via Matteotti chiusa per lavori', link: 'https://t.me/TperInfoViabilita/1', isoDate: '2026-12-10T10:00:00+00:00', contentSnippet: 'Bus deviati in via Matteotti per lavori urgenti.', sourceTitle: 'Telegram' },
      { title: 'Deviazione via Matteotti per lavori urgenti', link: 'https://www.tper.it/content/matteotti', isoDate: '2026-12-09T10:00:00+00:00', contentSnippet: 'Bus deviati in via Matteotti per lavori urgenti.', sourceTitle: 'Feed Tper Deviazioni' },
      { title: 'Via Indipendenza chiusa per manifestazione', link: 'https://www.tper.it/content/indipendenza', isoDate: '2026-12-10T09:00:00+00:00', contentSnippet: 'Bus deviati in via Indipendenza.', sourceTitle: 'Feed Tper Deviazioni' }
    ]
  });
  assert.equal(dati.deviazioni.length, 2);
  assert.equal(dati.deviazioni[0].link, 'https://t.me/TperInfoViabilita/1');
});

test('il limite è di 40 voci, dalla più recente', () => {
  const items = Array.from({ length: 45 }, (_, i) => ({
    title: 'Voce ' + i,
    link: 'https://t.me/TperInfoViabilita/' + i,
    isoDate: '2026-12-10T12:' + String(i).padStart(2, '0') + ':00+00:00',
    contentSnippet: 'Testo ' + i,
    sourceTitle: 'Telegram'
  }));
  const dati = D.normalizza({ items: items });
  assert.equal(dati.deviazioni.length, 40);
  assert.equal(dati.deviazioni[0].titolo, 'Voce 44');
});
