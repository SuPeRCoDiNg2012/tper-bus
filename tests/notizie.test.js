'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Notizie = require('../scripts/aggiorna-notizie');

test('il riassunto toglie «LEGGI TUTTO» e taglia a una parola intera', () => {
  const testo = 'Una notizia importante sulla linea 29. ' +
    'x'.repeat(260) + ' LEGGI TUTTO';
  const breve = Notizie.riassunto(testo);
  assert.ok(breve.length <= 221, 'riassunto troppo lungo: ' + breve.length);
  assert.ok(breve.endsWith('…'));
  assert.doesNotMatch(breve, /LEGGI TUTTO/);
  assert.equal(Notizie.riassunto('Testo breve.'), 'Testo breve.');
});

test('la descrizione toglie titolo, autore, data e CSS del feed', () => {
  const titolo = 'Sciopero di prova';
  const testo = 'Sciopero di prova paolo.mezzetti... Mar, 11/24/2026 - 11:49 Servizi non garantiti.';
  assert.equal(Notizie.descrizionePulita(testo, titolo), 'Servizi non garantiti.');
  assert.equal(Notizie.descrizionePulita('Testo .tper-page { color: red; }', ''), '');
  assert.equal(Notizie.descrizionePulita('', 'Titolo'), '');
});

test('le categorie in fondo alla descrizione non restano nel sommario', () => {
  const html = 'Testo <a href="https://www.tper.it/categoria-della-news/bologna">Bologna</a> ' +
    '<a href="/taxonomy/term/5">Scioperi</a>';
  assert.equal(Notizie.togliCategorie('Testo notizia Bologna Scioperi', html), 'Testo notizia');
});

test('i link accettati sono solo https e su tper.it', () => {
  assert.equal(Notizie.linkSicuro('https://www.tper.it/news/prova'), 'https://www.tper.it/news/prova');
  assert.equal(Notizie.linkSicuro('https://tper.it/'), 'https://tper.it/');
  assert.equal(Notizie.linkSicuro('http://www.tper.it/news/prova'), '');
  assert.equal(Notizie.linkSicuro('https://example.com/news'), '');
  assert.equal(Notizie.linkSicuro('javascript:alert(1)'), '');
  assert.equal(Notizie.linkSicuro(''), '');
});

test('una notizia senza titolo o con link esterno non entra', () => {
  const fonte = { id: 'bologna', nome: 'Bologna' };
  assert.equal(Notizie.normalizza({ titolo: '', link: 'https://www.tper.it/a', pubblicato: '2026-12-01' }, fonte), null);
  assert.equal(Notizie.normalizza({ titolo: 'Titolo', link: 'https://example.com/a', pubblicato: '2026-12-01' }, fonte), null);
  const valida = Notizie.normalizza({
    titolo: 'Titolo  valido',
    link: 'https://www.tper.it/news/a',
    pubblicato: '2026-12-01',
    descrizioneTesto: 'Testo'
  }, fonte);
  assert.equal(valida.fonte, 'Bologna');
  assert.equal(valida.titolo, 'Titolo valido');
  assert.equal(valida.data, '2026-12-01');
});

test('i feed vengono uniti senza doppioni e in ordine di data', () => {
  const esiti = [
    {
      id: 'bologna', nome: 'Bologna', url: 'https://www.tper.it/taxonomy/term/33/all/rss.xml',
      ok: true, errore: '',
      notizie: [
        { id: '1', titolo: 'Vecchia', link: 'https://www.tper.it/vecchia', data: '2026-11-01', fonte: 'Bologna', fonteId: 'bologna', sommario: '' },
        { id: '2', titolo: 'Nuova', link: 'https://www.tper.it/nuova', data: '2026-12-01', fonte: 'Bologna', fonteId: 'bologna', sommario: '' }
      ]
    },
    {
      id: 'prima-pagina', nome: 'Prima pagina', url: 'https://www.tper.it/rss.xml',
      ok: true, errore: '',
      notizie: [
        { id: '3', titolo: 'Nuova', link: 'https://www.tper.it/nuova', data: '2026-12-01', fonte: 'Prima pagina', fonteId: 'prima-pagina', sommario: '' }
      ]
    }
  ];
  const dati = Notizie.unisci(esiti, null, { oggi: '2026-12-10', limite: 10 });
  assert.equal(dati.notizie.length, 2);
  assert.equal(dati.notizie[0].titolo, 'Nuova');
  assert.equal(dati.notizie[0].fonte, 'Bologna', 'la fonte specifica vince sulla prima pagina');
  assert.equal(dati.notizie[1].titolo, 'Vecchia');
  assert.equal(dati.notizie.length <= 10, true);
});

test('un feed non raggiungibile conserva le sue notizie precedenti', () => {
  const precedente = {
    notizie: [
      { id: 'vecchia', titolo: 'Notizia di Ferrara', link: 'https://www.tper.it/ferrara', data: '2026-11-20', fonte: 'Ferrara', fonteId: 'ferrara', sommario: '' }
    ]
  };
  const esiti = [
    { id: 'bologna', nome: 'Bologna', url: 'https://www.tper.it/taxonomy/term/33/all/rss.xml', ok: true, errore: '', notizie: [] },
    { id: 'ferrara', nome: 'Ferrara', url: 'https://www.tper.it/taxonomy/term/34/all/rss.xml', ok: false, errore: 'HTTP 503', notizie: [] },
    { id: 'ferrovia', nome: 'Linee ferroviarie', url: 'https://www.tper.it/linee-ferroviarie/rss.xml', ok: true, errore: '', notizie: [] },
    { id: 'prima-pagina', nome: 'Prima pagina', url: 'https://www.tper.it/rss.xml', ok: true, errore: '', notizie: [] }
  ];
  const dati = Notizie.unisci(esiti, precedente, { oggi: '2026-12-10' });
  assert.equal(dati.notizie.length, 1);
  assert.equal(dati.notizie[0].titolo, 'Notizia di Ferrara');
  const ferrara = dati.fonti.find((voce) => voce.id === 'ferrara');
  assert.equal(ferrara.ok, false);
  assert.match(ferrara.errore, /503/);
});

test('se le notizie non cambiano la data resta quella precedente', () => {
  const esiti = [
    {
      id: 'bologna', nome: 'Bologna', url: 'https://www.tper.it/taxonomy/term/33/all/rss.xml', ok: true, errore: '',
      notizie: [{ id: 'tper-a', titolo: 'Notizia', link: 'https://www.tper.it/a', data: '2026-12-01', fonte: 'Bologna', fonteId: 'bologna', sommario: '' }]
    },
    { id: 'ferrara', nome: 'Ferrara', url: 'https://www.tper.it/taxonomy/term/34/all/rss.xml', ok: true, errore: '', notizie: [] },
    { id: 'ferrovia', nome: 'Linee ferroviarie', url: 'https://www.tper.it/linee-ferroviarie/rss.xml', ok: true, errore: '', notizie: [] },
    { id: 'prima-pagina', nome: 'Prima pagina', url: 'https://www.tper.it/rss.xml', ok: true, errore: '', notizie: [] }
  ];
  const primo = Notizie.unisci(esiti, null, { oggi: '2026-12-01' });
  const secondo = Notizie.unisci(esiti, primo, { oggi: '2026-12-10' });
  assert.equal(primo.aggiornato, '2026-12-01');
  assert.equal(secondo.aggiornato, '2026-12-01');
  assert.equal(secondo.notizie.length, 1);
});

test('il workflow aggiorna le notizie anche quando i dati falliscono', () => {
  const file = path.join(__dirname, '..', '.github', 'workflows', 'aggiorna-dati.yml');
  const testo = fs.readFileSync(file, 'utf8');
  const inizio = testo.indexOf('\n  notizie:');
  assert.ok(inizio > 0, 'manca il job notizie');
  const blocco = testo.slice(inizio);
  assert.match(blocco, /needs: aggiorna/);
  assert.match(blocco, /if: always\(\)/);
  assert.match(blocco, /scripts\/aggiorna-notizie\.js/);
  assert.match(blocco, /git add data\/notizie\.json sw\.js/);
});
