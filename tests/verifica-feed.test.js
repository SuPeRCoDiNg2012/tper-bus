'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { controllaFeed } = require('../scripts/verifica-feed.js');

const ADESSO = 1796132242000;
const FEED = {
  header: { gtfs_realtime_version: '2.0', timestamp: 1796132242 },
  entity: [{
    trip_update: {
      trip: { trip_id: 't1', route_id: 'r25' },
      stop_time_update: [{ stop_id: 'f100', arrival: { delay: 60 } }]
    }
  }]
};

function risposta(corpo, stato, intestazioni) {
  return new Response(typeof corpo === 'string' ? corpo : JSON.stringify(corpo), {
    status: stato == null ? 200 : stato,
    headers: intestazioni || { 'content-type': 'application/json' }
  });
}

test('il verificatore feed legge forma e timestamp da una risposta reale', async () => {
  const esito = await controllaFeed(
    { id: 'tper', nome: 'Aggiornamenti TPER', url: 'https://feed.test/tper' },
    ADESSO,
    async () => risposta(FEED)
  );
  assert.equal(esito.stato, 'ok');
  assert.equal(esito.ok, true);
  assert.equal(esito.entita, 1);
  assert.equal(esito.valide, 1);
  assert.equal(esito.etaSec, 0);
  assert.equal(esito.http, 200);
});

test('il verificatore feed distingue HTTP, JSON e schema non validi', async () => {
  const voce = { id: 'busone', nome: 'Posizioni BusOne', url: 'https://feed.test/busone' };
  const http = await controllaFeed(voce, ADESSO, async () => risposta('', 503));
  assert.equal(http.stato, 'offline');
  assert.match(http.motivo, /HTTP 503/);

  const json = await controllaFeed(voce, ADESSO, async () => risposta('<html>', 200));
  assert.equal(json.stato, 'degradato');
  assert.equal(json.motivo, 'JSON non valido');

  const schema = await controllaFeed(voce, ADESSO, async () =>
    risposta({ header: { gtfs_realtime_version: '2.0', timestamp: 1796132242 }, entity: [] })
  );
  assert.equal(schema.stato, 'degradato');
  assert.match(schema.motivo, /feed vuoto/);
});
