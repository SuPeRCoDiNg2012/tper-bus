'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const API = require('../scripts/issue-guasto.js');

test('issue: estrae la fase dal log della pipeline', () => {
  assert.equal(
    API.estraiFase('== Treni\nPipeline interrotta nella fase "treni": HTTP 403\n'),
    'treni'
  );
  assert.equal(API.estraiFase('niente da estrarre'), null);
  assert.equal(
    API.estraiFase('Pipeline interrotta nella fase "fermate bus": x\nPipeline interrotta nella fase "treni": y'),
    'treni',
    'tiene l\'ultima fase'
  );
});

test('issue: prende solo le ultime righe del log', () => {
  const log = Array.from({ length: 200 }, (_, indice) => 'riga ' + indice).join('\n');
  const ultime = API.ultimeRighe(log, 150);
  assert.match(ultime, /^riga 50/);
  assert.match(ultime, /riga 199$/);
  assert.equal(API.ultimeRighe('', 10), '');
  assert.equal(API.ultimeRighe('a\nb\n\n', 10), 'a\nb');
});

test('issue: il corpo del guasto contiene fase, log, sonda e freschezza', () => {
  const corpo = API.corpoGuasto({
    tipo: 'pipeline',
    oggi: '2026-12-03',
    runUrl: 'https://github.test/owner/repo/actions/runs/1',
    log: '== Treni\nPipeline interrotta nella fase "treni": HTTP 403\n',
    probe: '| Fonte | Host | HTTP |\n| --- | --- | --- |\n| PDF S2A | s3 | 403 |',
    statoFermate: { ultimoSuccesso: '2026-12-02' },
    statoFonti: { 'gtfs-tper': { ultimoSuccesso: '2026-12-01' } }
  });
  assert.match(corpo, /Fase:\*\* treni/);
  assert.match(corpo, /HTTP 403/);
  assert.match(corpo, /PDF S2A \| s3 \| 403/);
  assert.match(corpo, /Fermate bus \| 2026-12-02/);
  assert.match(corpo, /GTFS TPER \| 2026-12-01/);
  assert.match(corpo, /actions\/runs\/1/);
  assert.match(corpo, /muovi-bologna-guasto-pipeline/);
});

test('issue: il corpo del feed non parla della fase della pipeline', () => {
  const corpo = API.corpoGuasto({
    tipo: 'feed',
    oggi: '2026-12-03',
    log: '✗ tper · vecchio · feed 900 s fa'
  });
  assert.match(corpo, /feed GTFS-RT/);
  assert.match(corpo, /900 s fa/);
  assert.doesNotMatch(corpo, /Pipeline interrotta/);
  assert.match(corpo, /muovi-bologna-guasto-feed/);
});

test('issue: il promemoria delle scadenze spiega come rinnovare i periodi', () => {
  const corpo = API.corpoGuasto({
    tipo: 'scadenze',
    oggi: '2026-12-03',
    log: '| PDF S2A | 2026-12-12 | +9 | avviso |'
  });
  assert.match(corpo, /periodi di validità/);
  assert.match(corpo, /periodo-pdf/);
  assert.match(corpo, /fasce stagionali/);
  assert.match(corpo, /muovi-bologna-guasto-scadenze/);
});

test('issue: la sonda delle fonti allega la tabella e non parla di pipeline', () => {
  const corpo = API.corpoGuasto({
    tipo: 'fonti',
    oggi: '2026-12-03',
    probe: '| Fonte | HTTP |\n| PDF S2A | 403 |',
    log: 'PDF S2A: 403'
  });
  assert.match(corpo, /Più gruppi di fonti/);
  assert.match(corpo, /PDF S2A \| 403/);
  assert.doesNotMatch(corpo, /Pipeline interrotta/);
  assert.match(corpo, /muovi-bologna-guasto-fonti/);
});

test('issue: il rientro spiega cosa si è chiuso', () => {
  const testo = API.corpoRientro('pipeline', 'https://github.test/owner/repo/actions/runs/2', '2026-12-04');
  assert.match(testo, /pipeline notturna è tornata verde/);
  assert.match(testo, /2026-12-04/);
  assert.match(testo, /actions\/runs\/2/);
  assert.match(API.corpoRientro('scadenze'), /periodi di validità sono stati rinnovati/);
  assert.match(API.corpoRientro('fonti'), /tutte le fonti della sonda/);
});

test('issue: la tabella di freschezza segna le fonti mai viste', () => {
  const md = API.tabellaFreschezza(null, {}, '2026-12-03');
  assert.match(md, /Fermate bus \| — \| —/);
  assert.match(md, /GTFS TPER \| — \| —/);
  assert.match(md, /PDF S2A \| — \| —/);
});

test('issue: il corpo viene troncato sotto il limite di GitHub', () => {
  const corpo = API.limita('x'.repeat(70000));
  assert.ok(corpo.length <= API.LIMITE_CARATTERI);
  assert.match(corpo, /troncato/);
});
