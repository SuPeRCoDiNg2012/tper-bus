'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const API = require('../scripts/prova-fonti.js');

test('prova fonti: host leggibile anche con URL non valido', () => {
  assert.equal(API.hostDi('https://solweb.tper.it/web/x'), 'solweb.tper.it');
  assert.equal(API.hostDi('non un url'), '?');
});

test('prova fonti: 403 e 429 sono blocchi, 4xx e 5xx errori', () => {
  assert.equal(API.classifica(200, 'application/json', 'json'), 'ok');
  assert.equal(API.classifica(403, 'text/html', 'json'), 'bloccato');
  assert.equal(API.classifica(429, '', 'json'), 'bloccato');
  assert.equal(API.classifica(404, '', 'json'), 'errore');
  assert.equal(API.classifica(503, '', 'json'), 'errore');
  assert.equal(API.classifica(0, '', 'json'), 'errore');
});

test('prova fonti: una pagina HTML al posto del file è sospetta', () => {
  assert.equal(API.classifica(200, 'text/html; charset=utf-8', 'json'), 'sospetto');
  assert.equal(API.classifica(200, 'text/html', 'pdf'), 'sospetto');
  assert.equal(API.classifica(200, 'application/pdf', 'pdf'), 'ok');
  assert.equal(API.classifica(200, 'application/octet-stream', 'pdf'), 'ok');
  assert.equal(API.classifica(200, 'text/xml; charset=utf-8', 'xml'), 'ok');
  assert.equal(API.classifica(200, '', 'json'), 'ok', 'tipo non dichiarato: non si segnala');
});

test('prova fonti: elenco predefinito e override da ambiente', () => {
  const predefinite = API.elencoFonti({});
  assert.equal(predefinite.length, 7);
  assert.equal(new Set(predefinite.map((voce) => voce.gruppo)).size, 4);
  const host = predefinite.map((voce) => API.hostDi(voce.url));
  assert.ok(host.includes('opendata.comune.bologna.it'));
  assert.ok(host.includes('dati.emilia-romagna.it'));
  assert.ok(host.includes('solwsweb.tper.it'));
  assert.ok(host.includes('solweb.tper.it'));
  assert.ok(host.includes('www.sfmbo.it'));

  const conOverride = API.elencoFonti({
    URL_FERMATE: 'https://esempio.test/fermate.json',
    URL_PDF_TRENI: 'https://esempio.test/s2a.pdf',
    URL_PDF_S1: 'https://esempio.test/s1.pdf'
  });
  assert.equal(conOverride.length, 4);
  assert.equal(conOverride[0].url, 'https://esempio.test/fermate.json');
  assert.equal(conOverride[2].url, 'https://esempio.test/s2a.pdf');
  assert.equal(conOverride[3].url, 'https://esempio.test/s1.pdf');
});

test('prova fonti: le alternative delle fermate contano come un solo gruppo', () => {
  const esiti = [
    { fonte: 'ODS v2.1', gruppo: 'fermate', esito: 'bloccato' },
    { fonte: 'ODS v2', gruppo: 'fermate', esito: 'bloccato' },
    { fonte: 'CKAN', gruppo: 'fermate', esito: 'errore' },
    { fonte: 'TPER XML', gruppo: 'fermate', esito: 'ok' },
    { fonte: 'SolWeb', gruppo: 'solweb', esito: 'ok' },
    { fonte: 'PDF S2A', gruppo: 'pdf-s2a', esito: 'ok' },
    { fonte: 'PDF S1', gruppo: 'pdf-s1', esito: 'ok' }
  ];
  assert.deepEqual(API.gruppiFalliti(esiti), []);
  assert.equal(API.superaSoglia(esiti, 2), false);

  esiti[4].esito = 'bloccato';
  esiti[5].esito = 'bloccato';
  assert.deepEqual(API.gruppiFalliti(esiti), ['solweb', 'pdf-s2a']);
  assert.equal(API.superaSoglia(esiti, 2), true);
});

test('prova fonti: la tabella riporta HTTP e latenza', () => {
  const md = API.tabella([
    {
      fonte: 'Fermate', host: 'esempio.test', url: 'https://esempio.test/a',
      stato: 200, ms: 123, esito: 'ok', byte: 2048
    },
    {
      fonte: 'PDF', host: 'esempio.test', url: 'https://esempio.test/b',
      stato: 403, ms: 45, esito: 'bloccato', motivo: 'HTTP 403 (blocco o limite)'
    }
  ]);
  assert.match(md, /\| Fonte \| Host \| HTTP \| TTFB \| Esito \|/);
  assert.match(md, /\| Fermate \| esempio\.test \| 200 \| 123 ms \| 2 KB \|/);
  assert.match(md, /\| PDF \| esempio\.test \| 403 \| 45 ms \| bloccato · HTTP 403/);
});

function rispostaFinta(stato, tipo, byte) {
  return {
    status: stato,
    url: 'https://esempio.test/dati',
    headers: {
      get: (nome) => {
        const valori = {
          'content-type': tipo,
          'content-length': byte == null ? null : String(byte)
        };
        return valori[String(nome).toLowerCase()] ?? null;
      }
    },
    body: { cancel: async () => {} }
  };
}

test('prova fonti: una risposta valida diventa ok, senza scaricare il corpo', async () => {
  let annullato = false;
  const risposta = rispostaFinta(200, 'application/json', 2048);
  risposta.body.cancel = async () => { annullato = true; };

  const esito = await API.prova(
    { fonte: 'Fermate', url: 'https://esempio.test/dati', atteso: 'json' },
    async () => risposta,
    1000
  );
  assert.equal(esito.stato, 200);
  assert.equal(esito.esito, 'ok');
  assert.equal(esito.byte, 2048);
  assert.ok(esito.ms >= 0);
  assert.equal(annullato, true);
});

test('prova fonti: un errore di rete diventa una riga, non un crash', async () => {
  const esito = await API.prova(
    { fonte: 'Fermate', url: 'https://esempio.test/dati', atteso: 'json' },
    async () => { throw new TypeError('fetch failed'); },
    1000
  );
  assert.equal(esito.stato, 0);
  assert.equal(esito.esito, 'errore');
  assert.match(esito.motivo, /fetch failed/);
});
