'use strict';

// Il Worker è il pezzo che promette «anche ad app chiusa». Qui si prova la
// rotta /prova senza Cloudflare: KV e servizio push sono finti, ma la richiesta
// HTTP, la crittografia VAPID e l'aggiornamento della diagnostica sono reali.
const test = require('node:test');
const assert = require('node:assert/strict');

let Worker;
let consegna;
let controllaAvvisi;
let controllaDeviazioni;
let estraiLineeDeviazione;
let normalizzaPreferiti;
let controllaGuardia;
let guardiaPrioritaria;
let limiteGuardia;
let normalizzaPromemoria;
let normalizzaSilenzio;
let svuotaCache;
let cancellataBus;
let cancellataTreno;
let ritardoBusFeed;
let ritardoTreno;

function b64u(buffer) {
  return Buffer.from(buffer).toString('base64url');
}

async function chiaviProva() {
  const ua = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const uaJwk = await crypto.subtle.exportKey('jwk', ua.publicKey);
  const vapid = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const vapidJwk = await crypto.subtle.exportKey('jwk', vapid.privateKey);
  const vapidPub = await crypto.subtle.exportKey('jwk', vapid.publicKey);
  const p256dh = Buffer.concat([
    Buffer.from([4]),
    Buffer.from(uaJwk.x, 'base64url'),
    Buffer.from(uaJwk.y, 'base64url')
  ]);
  return {
    sottoscrizione: {
      endpoint: 'https://push.example.test/abc123',
      keys: {
        p256dh: b64u(p256dh),
        auth: b64u(crypto.getRandomValues(new Uint8Array(16)))
      }
    },
    env: {
      VAPID_PRIVATE_JWK: JSON.stringify(vapidJwk),
      VAPID_PUBLIC: b64u(Buffer.concat([
        Buffer.from([4]),
        Buffer.from(vapidPub.x, 'base64url'),
        Buffer.from(vapidPub.y, 'base64url')
      ])),
      VAPID_SUBJECT: 'mailto:prova@example.com'
    }
  };
}

async function idDi(endpoint) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(endpoint)));
  return Array.from(digest.slice(0, 12)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function kvFinta(iniziale) {
  const mappa = new Map(Object.entries(iniziale || {}));
  return {
    mappa: mappa,
    async get(chiave, tipo) {
      if (!mappa.has(chiave)) return null;
      const valore = mappa.get(chiave);
      if (tipo === 'json') {
        try { return JSON.parse(valore); } catch (errore) { return null; }
      }
      return valore;
    },
    async put(chiave, valore) {
      mappa.set(chiave, String(valore));
    },
    async delete(chiave) {
      mappa.delete(chiave);
    }
  };
}

function richiesta(corpo, origine, percorso) {
  return new Request('https://worker.example/' + (percorso || 'prova'), {
    method: 'POST',
    headers: Object.assign(
      { 'content-type': 'application/json' },
      origine ? { origin: origine } : {}
    ),
    body: JSON.stringify(corpo)
  });
}

test.before(async () => {
  const modulo = await import('../push/worker.js');
  Worker = modulo.default;
  consegna = modulo.consegna;
  controllaAvvisi = modulo.controllaAvvisi;
  controllaDeviazioni = modulo.controllaDeviazioni;
  estraiLineeDeviazione = modulo.estraiLineeDeviazione;
  normalizzaPreferiti = modulo.normalizzaPreferiti;
  controllaGuardia = modulo.controllaGuardia;
  guardiaPrioritaria = modulo.guardiaPrioritaria;
  limiteGuardia = modulo.limiteGuardia;
  normalizzaPromemoria = modulo.normalizzaPromemoria;
  normalizzaSilenzio = modulo.normalizzaSilenzio;
  svuotaCache = modulo.svuotaCache;
  cancellataBus = modulo.cancellataBus;
  cancellataTreno = modulo.cancellataTreno;
  ritardoBusFeed = modulo.ritardoBusFeed;
  ritardoTreno = modulo.ritardoTreno;
});

test('la notifica di prova aggiorna consegne e ultimo invio sul Worker', async () => {
  const { sottoscrizione, env } = await chiaviProva();
  const id = await idDi(sottoscrizione.endpoint);
  const record = {
    sottoscrizione: sottoscrizione,
    promemoria: [],
    creato: 1,
    consegne: 2,
    ultimoInvio: null,
    ultimoErrore: 'vecchio',
    ritardi: null
  };
  const kv = kvFinta({ ['sub:' + id]: JSON.stringify(record) });
  env.PUSH_KV = kv;
  const fetchOriginale = global.fetch;
  let chiamate = 0;
  global.fetch = async () => {
    chiamate += 1;
    return new Response('', { status: 201 });
  };
  try {
    const risposta = await Worker.fetch(richiesta({ sottoscrizione: sottoscrizione }), env);
    assert.equal(risposta.status, 200);
    assert.equal(chiamate, 1);
    const aggiornato = JSON.parse(kv.mappa.get('sub:' + id));
    assert.equal(aggiornato.consegne, 3);
    assert.ok(aggiornato.ultimoInvio > 0);
    assert.equal(aggiornato.ultimoErrore, null);
    assert.ok(aggiornato.provaUltima > 0);
  } finally {
    global.fetch = fetchOriginale;
  }
});

test('due prove ravvicinate non producono due notifiche', async () => {
  const { sottoscrizione, env } = await chiaviProva();
  const id = await idDi(sottoscrizione.endpoint);
  const kv = kvFinta({
    ['sub:' + id]: JSON.stringify({
      sottoscrizione: sottoscrizione,
      promemoria: [],
      consegne: 1,
      provaUltima: Date.now()
    })
  });
  env.PUSH_KV = kv;
  const fetchOriginale = global.fetch;
  let chiamate = 0;
  global.fetch = async () => { chiamate += 1; return new Response('', { status: 201 }); };
  try {
    const risposta = await Worker.fetch(richiesta({ sottoscrizione: sottoscrizione }), env);
    assert.equal(risposta.status, 429);
    assert.equal(chiamate, 0);
    const corpo = await risposta.json();
    assert.equal(corpo.errore, 'prova-ravvicinata');
    assert.ok(corpo.attendi > 0);
  } finally {
    global.fetch = fetchOriginale;
  }
});

test('una sottoscrizione scaduta viene rimossa e non resta “iscritta”', async () => {
  const { sottoscrizione, env } = await chiaviProva();
  const id = await idDi(sottoscrizione.endpoint);
  const kv = kvFinta({
    ['sub:' + id]: JSON.stringify({
      sottoscrizione: sottoscrizione,
      promemoria: [],
      consegne: 4
    })
  });
  env.PUSH_KV = kv;
  const fetchOriginale = global.fetch;
  global.fetch = async () => new Response('', { status: 410 });
  try {
    const risposta = await Worker.fetch(richiesta({ sottoscrizione: sottoscrizione }), env);
    assert.equal(risposta.status, 410);
    assert.equal(await kv.get('sub:' + id), null);
    const corpo = await risposta.json();
    assert.equal(corpo.scaduta, true);
  } finally {
    global.fetch = fetchOriginale;
  }
});

test('senza chiavi VAPID la prova dice che il Worker non è configurato', async () => {
  const { sottoscrizione } = await chiaviProva();
  const kv = kvFinta({});
  const risposta = await Worker.fetch(richiesta({ sottoscrizione: sottoscrizione }), { PUSH_KV: kv });
  assert.equal(risposta.status, 503);
  assert.equal((await risposta.json()).errore, 'vapid-non-configurato');
});

function giornoBologna(ms) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(new Date(ms));
}

async function recordGuardia(sottoscrizione, extra) {
  return Object.assign({
    sottoscrizione: sottoscrizione,
    promemoria: [],
    consegne: 0,
    ultimoInvio: null,
    ultimoErrore: null,
    guardie: null,
    inviate: null
  }, extra || {});
}

function vapidProva(env) {
  return {
    chiavePrivata: JSON.parse(env.VAPID_PRIVATE_JWK),
    chiavePubblica: env.VAPID_PUBLIC,
    soggetto: env.VAPID_SUBJECT
  };
}

function voceDeviazione(quando, extra) {
  return Object.assign({
    title: 'Deviazione linea 20',
    link: 'https://t.me/TperInfoViabilita/1',
    isoDate: new Date(quando).toISOString(),
    contentSnippet: 'Lavori in via Matteotti.',
    sourceTitle: 'Telegram'
  }, extra || {});
}

test('la guardia di uscita parte una volta e rispetta il tetto giornaliero', async () => {
  const { sottoscrizione, env } = await chiaviProva();
  env.ORIGIN = 'https://app.test/uscita';
  const record = await recordGuardia(sottoscrizione);
  const fetchOriginale = global.fetch;
  let invii = 0;
  global.fetch = async () => { invii += 1; return new Response('', { status: 201 }); };
  try {
    const voce = {
      tipo: 'guardia-uscita',
      titolo: 'Esci ora: linea 25 alle 09:05',
      corpo: 'Linea 25 alle 09:05 da Idice · a piedi 8 min.',
      fermata: '10002',
      tag: 'guardia-uscita-2026-11-29-25-540'
    };
    const primo = await controllaGuardia(env, 'test', record, voce, vapidProva(env), Date.now());
    assert.equal(primo.inviato, true);
    assert.equal(invii, 1);
    assert.equal(record.guardie.n, 1);
    const secondo = await controllaGuardia(env, 'test', record, voce, vapidProva(env), Date.now());
    assert.equal(secondo.inviato, false);
    assert.equal(invii, 1, 'lo stesso tag non deve partire due volte');

    const pieno = await recordGuardia(sottoscrizione, {
      guardie: { giorno: giornoBologna(Date.now()), n: 16 }
    });
    const bloccata = await controllaGuardia(env, 'test', pieno, {
      tipo: 'guardia-uscita',
      titolo: 'Esci ora',
      corpo: 'Test',
      tag: 'guardia-uscita-tetto'
    }, vapidProva(env), Date.now());
    assert.equal(bloccata.inviato, false);
    assert.equal(invii, 1, 'il tetto giornaliero deve fermare il diciassettesimo avviso');
  } finally {
    global.fetch = fetchOriginale;
  }
});

test('il tetto riserva i posti alle cancellazioni e ai cambi a rischio', async () => {
  assert.equal(guardiaPrioritaria({ tipo: 'guardia-cancellazione' }), true);
  assert.equal(guardiaPrioritaria({ tipo: 'guardia-cambio' }), true);
  assert.equal(guardiaPrioritaria({ tipo: 'guardia-uscita' }), false);
  assert.equal(guardiaPrioritaria({ tipo: 'guardia-ritardo' }), false);
  assert.equal(limiteGuardia({ tipo: 'guardia-cancellazione' }), 16);
  assert.equal(limiteGuardia({ tipo: 'guardia-cambio' }), 16);
  // Uscita e ritardo finale possono usare solo i posti non riservati.
  assert.equal(limiteGuardia({ tipo: 'guardia-uscita' }), 5);
  assert.equal(limiteGuardia({ tipo: 'guardia-ritardo' }), 5);
});

test('una guardia ordinaria non consuma la riserva delle prioritarie', async () => {
  const { sottoscrizione, env } = await chiaviProva();
  const record = await recordGuardia(sottoscrizione, {
    guardie: { giorno: giornoBologna(Date.now()), n: 5 }
  });
  const fetchOriginale = global.fetch;
  let invii = 0;
  global.fetch = async () => { invii += 1; return new Response('', { status: 201 }); };
  try {
    const esito = await controllaGuardia(env, 'test', record, {
      tipo: 'guardia-uscita',
      titolo: 'Esci ora: linea 25 alle 09:05',
      corpo: 'Linea 25 alle 09:05 da Idice.',
      fermata: '10002',
      tag: 'guardia-uscita-riserva'
    }, vapidProva(env), Date.now());
    assert.equal(esito.inviato, false);
    assert.equal(invii, 0);
    assert.equal(record.guardie.n, 5, 'la guardia bloccata non consuma un posto');
  } finally {
    global.fetch = fetchOriginale;
  }
});

test('un errore push temporaneo mette la guardia in outbox e il retry la consegna', async () => {
  const { sottoscrizione, env } = await chiaviProva();
  const id = await idDi(sottoscrizione.endpoint);
  const adesso = Date.now();
  const voce = {
    tipo: 'guardia-uscita',
    quando: adesso - 1000,
    titolo: 'Esci ora: linea 25 alle 09:05',
    corpo: 'Linea 25 alle 09:05 da Idice · a piedi 8 min.',
    fermata: '10002',
    tag: 'guardia-uscita-outbox'
  };
  const record = await recordGuardia(sottoscrizione, { promemoria: [voce] });
  const kv = kvFinta({
    ['sub:' + id]: JSON.stringify(record),
    indice: JSON.stringify({ [id]: adesso - 1000 })
  });
  env.PUSH_KV = kv;
  const fetchOriginale = global.fetch;
  let invii = 0;
  global.fetch = async () => {
    invii += 1;
    return new Response('', { status: 503 });
  };
  try {
    await consegna(env);
    assert.equal(invii, 1);
    const dopoErrore = JSON.parse(kv.mappa.get('sub:' + id));
    assert.deepEqual(dopoErrore.promemoria, []);
    assert.equal(dopoErrore.outbox.length, 1);
    assert.equal(dopoErrore.outbox[0].tentativi, 1);
    assert.equal(dopoErrore.outbox[0].tag, voce.tag);
    assert.ok(dopoErrore.outbox[0].riprovaA > adesso + 45000);
    assert.equal(dopoErrore.guardie, null, 'un fallimento non consuma il tetto');
    assert.equal(dopoErrore.inviate, null, 'un fallimento non marca il tag come inviato');
    const indiceDopoErrore = JSON.parse(kv.mappa.get('indice'));
    assert.equal(indiceDopoErrore[id], dopoErrore.outbox[0].riprovaA);

    // Il cron successivo trova l'outbox scaduto e ritenta lo stesso tag.
    dopoErrore.outbox[0].riprovaA = Date.now() - 1;
    kv.mappa.set('sub:' + id, JSON.stringify(dopoErrore));
    kv.mappa.set('indice', JSON.stringify({ [id]: dopoErrore.outbox[0].riprovaA }));
    global.fetch = async () => {
      invii += 1;
      return new Response('', { status: 201 });
    };
    await consegna(env);
    assert.equal(invii, 2);
    const dopoRetry = JSON.parse(kv.mappa.get('sub:' + id));
    assert.deepEqual(dopoRetry.outbox, []);
    assert.equal(dopoRetry.guardie.n, 1);
    assert.ok(dopoRetry.inviate.tags[voce.tag]);
    assert.equal(JSON.parse(kv.mappa.get('indice'))[id], undefined);
  } finally {
    global.fetch = fetchOriginale;
  }
});

test('il cambio a rischio usa il ritardo live e il margine reale', async () => {
  const { sottoscrizione, env } = await chiaviProva();
  env.ORIGIN = 'https://app.test/cambio';
  svuotaCache();
  const record = await recordGuardia(sottoscrizione);
  const fetchOriginale = global.fetch;
  let invii = 0;
  global.fetch = async (url) => {
    const testo = String(url);
    if (testo.indexOf('hellobuswsweb') >= 0) {
      return new Response('TperHellobus: 25 DaSatellite 09:08 (Bus 5151)', {
        status: 200, headers: { 'content-type': 'text/plain' }
      });
    }
    // Struttura reale BusOne/TPER: il ritardo è nella fermata, non in HelloBus.
    if (testo.indexOf('/tper/gtfs-rt/trip-updates.json') >= 0) {
      return new Response(JSON.stringify({
        entity: [{
          trip_update: {
            trip: { trip_id: 't1', route_id: 'r25', start_date: '20261130' },
            stop_time_update: [{
              stop_id: 'b10002', arrival: { time: 9 * 3600 + 8 * 60, delay: 300 }
            }]
          }
        }]
      }), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    if (testo.indexOf('/data/busone-linee.json') >= 0) {
      return new Response(JSON.stringify({ linee: { r25: '25' } }), {
        status: 200, headers: { 'content-type': 'application/json' }
      });
    }
    invii += 1;
    return new Response('', { status: 201 });
  };
  try {
    const esito = await controllaGuardia(env, 'test', record, {
      tipo: 'guardia-cambio',
      linea: '25',
      partenza: 9 * 3600 + 5 * 60,
      fermata: '10002',
      buffer: 242,
      minimo: 90,
      prossimaLinea: '27',
      alternativa: 'linea 27 alle 09:18',
      tag: 'guardia-cambio-2026-11-29-25-545'
    }, vapidProva(env), Date.now());
    assert.equal(esito.inviato, true);
    assert.equal(invii, 1);
    assert.equal(record.guardie.n, 1);
  } finally {
    global.fetch = fetchOriginale;
  }
});

test('un ritardo sull’ultima gamba produce un avviso anche senza cambio', async () => {
  const { sottoscrizione, env } = await chiaviProva();
  env.ORIGIN = 'https://app.test/ritardo-finale';
  svuotaCache();
  const record = await recordGuardia(sottoscrizione);
  const fetchOriginale = global.fetch;
  let invii = 0;
  global.fetch = async (url) => {
    const testo = String(url);
    if (testo.indexOf('/data/busone-linee.json') >= 0) {
      return new Response(JSON.stringify({ linee: { r27: '27' } }), {
        status: 200, headers: { 'content-type': 'application/json' }
      });
    }
    if (testo.indexOf('/tper/gtfs-rt/trip-updates.json') >= 0) {
      return new Response(JSON.stringify({
        entity: [{
          trip_update: {
            trip: { trip_id: 't27', route_id: 'r27' },
            stop_time_update: [
              { stop_id: 'b1', arrival: { time: 9 * 3600 + 47 * 60, delay: 420 } },
              { stop_id: 'b4305', arrival: { time: 10 * 3600 + 7 * 60, delay: 420 } }
            ]
          }
        }]
      }), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    invii += 1;
    return new Response('', { status: 201 });
  };
  try {
    const esito = await controllaGuardia(env, 'test', record, {
      tipo: 'guardia-ritardo',
      tipoCorsa: 'bus',
      linea: '27',
      partenza: 9 * 3600 + 40 * 60,
      fermata: '1',
      capolinea: '4305',
      a: '4305',
      luogo: 'Centro',
      tag: 'guardia-ritardo-2026-11-29-27-580-1'
    }, vapidProva(env), Date.now());
    assert.equal(esito.inviato, true);
    assert.equal(invii, 1);
    assert.equal(record.guardie.n, 1);
  } finally {
    global.fetch = fetchOriginale;
  }
});

test('la corsa cancellata dal feed BusOne produce un avviso con alternativa', async () => {
  const { sottoscrizione, env } = await chiaviProva();
  env.ORIGIN = 'https://app.test/cancellazione';
  svuotaCache();
  // Le cinque guardie ordinarie hanno già preso i loro posti: la
  // cancellazione deve comunque passare grazie alla riserva prioritaria.
  const record = await recordGuardia(sottoscrizione, {
    guardie: { giorno: giornoBologna(Date.now()), n: 5 }
  });
  const fetchOriginale = global.fetch;
  let invii = 0;
  global.fetch = async (url) => {
    const testo = String(url);
    if (testo.indexOf('/data/busone-linee.json') >= 0) {
      return new Response(JSON.stringify({ linee: { r25: '25' } }), {
        status: 200, headers: { 'content-type': 'application/json' }
      });
    }
    if (testo.indexOf('trip-updates.json') >= 0) {
      return new Response(JSON.stringify({
        entity: [{
          trip_update: {
            trip: { route_id: 'r25' },
            stop_time_update: [
              { stop_id: 'b10002', arrival: { time: 9 * 3600 }, schedule_relationship: 'CANCELED' },
              { stop_id: 'b1', arrival: { time: 9 * 3600 + 600 } }
            ]
          }
        }]
      }), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    invii += 1;
    return new Response('', { status: 201 });
  };
  try {
    const esito = await controllaGuardia(env, 'test', record, {
      tipo: 'guardia-cancellazione',
      tipoCorsa: 'bus',
      linea: '25',
      partenza: 9 * 3600,
      fermata: '10002',
      capolinea: '1',
      a: '4305',
      luogo: 'Idice',
      alternativa: 'linea 27 alle 09:18',
      tag: 'guardia-cancellazione-2026-11-29-25-540'
    }, vapidProva(env), Date.now());
    assert.equal(esito.inviato, true);
    assert.equal(invii, 1);
    assert.equal(record.guardie.n, 6);
  } finally {
    global.fetch = fetchOriginale;
  }
});

test('una corsa regionale cancellata viene riconosciuta dal feed treni', async () => {
  const { env } = await chiaviProva();
  env.ORIGIN = 'https://app.test/treni';
  svuotaCache();
  const fetchOriginale = global.fetch;
  global.fetch = async (url) => {
    const testo = String(url);
    if (testo.indexOf('/data/treni-rt.json') >= 0) {
      return new Response(JSON.stringify({
        fermate: { TRN001: { rf: '05043' }, TRN010: { rf: '05054' } }
      }), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    if (testo.indexOf('trenitalia/gtfs-rt/trip-updates.json') >= 0) {
      return new Response(JSON.stringify({
        entity: [{
          tripUpdate: {
            trip: { tripId: 'REG 1' },
            stopTimeUpdate: [
              { stopId: '05043:platform:1', departure: { time: 9 * 3600 }, scheduleRelationship: 'CANCELED' },
              { stopId: '05054', departure: { time: 9 * 3600 + 1200 } }
            ]
          }
        }]
      }), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    return new Response('', { status: 201 });
  };
  try {
    assert.equal(await cancellataTreno(env, {
      tipoCorsa: 'treno',
      fermata: 'TRN001',
      a: 'TRN010',
      partenza: 9 * 3600
    }), true);
  } finally {
    global.fetch = fetchOriginale;
  }
});

test('una cancellazione Trenitalia senza fermate si riconosce dall’indice statico', async () => {
  const { env } = await chiaviProva();
  env.ORIGIN = 'https://app.test/treni-indice';
  svuotaCache();
  const tripId = '0083_10083_0_v_1-16343_v_1-16343';
  const tripIdFeed = '0083_10083_0_v_1-16343-317A-0083_v_1-16343-317A-0083';
  const indice = {
    aggiornato: '2026-11-30',
    servizi: [[127, 20261121, 20271211]],
    eccezioni: {},
    corse: {
      '05043|05054': [[9 * 3600, 9 * 3600 + 1200, tripId, 0]]
    }
  };
  const fetchOriginale = global.fetch;
  global.fetch = async (url) => {
    const testo = String(url);
    if (testo.indexOf('/data/treni-rt.json') >= 0) {
      return new Response(JSON.stringify({
        fermate: { TRN001: { rf: '05043' }, TRN010: { rf: '05054' } }
      }), { status: 200 });
    }
    if (testo.indexOf('/data/treni-corse.json') >= 0) {
      return new Response(JSON.stringify(indice), { status: 200 });
    }
    if (testo.indexOf('trenitalia/gtfs-rt/trip-updates.json') >= 0) {
      // Struttura reale del feed: nel caso di cancellazione totale manca
      // interamente stopTimeUpdate; BusOne cambia anche l'hash della
      // variante, quindi il confronto usa la parte stabile del trip_id.
      return new Response(JSON.stringify({
        header: { timestamp: 1764500000 },
        entity: [{
          id: 'e-cancel-train',
          tripUpdate: {
            trip: { tripId: tripIdFeed, startDate: '20261130', scheduleRelationship: 'CANCELED' }
          }
        }]
      }), { status: 200 });
    }
    return new Response('', { status: 201 });
  };
  try {
    assert.equal(await cancellataTreno(env, {
      tipoCorsa: 'treno',
      fermata: 'TRN001',
      a: 'TRN010',
      partenza: 9 * 3600,
      arrivo: 9 * 3600 + 1200,
      giorno: '2026-11-30'
    }), true);
  } finally {
    global.fetch = fetchOriginale;
  }
});

test('una cancellazione TPER senza fermate si riconosce dall’inizio corsa', async () => {
  const { env } = await chiaviProva();
  env.ORIGIN = 'https://app.test/tper-cancel';
  svuotaCache();
  const fetchOriginale = global.fetch;
  global.fetch = async (url) => {
    const testo = String(url);
    if (testo.indexOf('/data/busone-linee.json') >= 0) {
      return new Response(JSON.stringify({ linee: { r2z: '25' } }), { status: 200 });
    }
    if (testo.indexOf('/tper/gtfs-rt/trip-updates.json') >= 0) {
      // Forma reale osservata il 30/11/2026: la corsa cancellata non ha
      // stop_time_update, ma conserva route_id, start_time e start_date.
      return new Response(JSON.stringify({
        entity: [{
          id: 'phantom_t2ffw_20261130',
          trip_update: {
            trip: {
              trip_id: 't2ffw',
              route_id: 'r2z',
              start_time: '16:20:00',
              start_date: '20261130',
              schedule_relationship: 'CANCELED'
            },
            delay: 290
          }
        }]
      }), { status: 200 });
    }
    return new Response('', { status: 201 });
  };
  try {
    assert.equal(await cancellataBus(env, {
      tipoCorsa: 'bus',
      linea: '25',
      fermata: '10002',
      partenza: 16 * 3600 + 30 * 60,
      inizioCorsa: 16 * 3600 + 20 * 60,
      giorno: '2026-11-30'
    }), true);
  } finally {
    global.fetch = fetchOriginale;
  }
});

test('il ritardo TPER arriva dal feed BusOne anche se HelloBus dice Previsto', async () => {
  const { env } = await chiaviProva();
  env.ORIGIN = 'https://app.test/tper-delay';
  svuotaCache();
  const fetchOriginale = global.fetch;
  global.fetch = async (url) => {
    const testo = String(url);
    if (testo.indexOf('/data/busone-linee.json') >= 0) {
      return new Response(JSON.stringify({ linee: { r2: '101' } }), { status: 200 });
    }
    if (testo.indexOf('/tper/gtfs-rt/trip-updates.json') >= 0) {
      return new Response(JSON.stringify({
        entity: [{
          trip_update: {
            trip: { trip_id: 't25w2', route_id: 'r2', start_date: '20261130' },
            stop_time_update: [{
              stop_id: 'b10002',
              arrival: { time: 16 * 3600 + 56 * 60, delay: 188 }
            }]
          }
        }]
      }), { status: 200 });
    }
    return new Response('TperHellobus: 101 Previsto 16:56', { status: 200 });
  };
  try {
    assert.equal(await ritardoBusFeed(env, {
      tipoCorsa: 'bus',
      linea: '101',
      fermata: '10002',
      partenza: 16 * 3600 + 56 * 60
    }), 188);
  } finally {
    global.fetch = fetchOriginale;
  }
});

test('il ritardo Trenitalia si legge dal camelCase reale del feed', async () => {
  const { env } = await chiaviProva();
  env.ORIGIN = 'https://app.test/treni-delay';
  svuotaCache();
  const fetchOriginale = global.fetch;
  global.fetch = async (url) => {
    const testo = String(url);
    if (testo.indexOf('/data/treni-rt.json') >= 0) {
      return new Response(JSON.stringify({ fermate: { TRN001: { rf: '05043' } } }), { status: 200 });
    }
    if (testo.indexOf('trenitalia/gtfs-rt/trip-updates.json') >= 0) {
      return new Response(JSON.stringify({
        entity: [{
          tripUpdate: {
            trip: { tripId: 'REG 1', startDate: '20261130' },
            stopTimeUpdate: [{
              stopId: '05043',
              departure: { time: String(14 * 3600 + 15 * 60), delay: 300 }
            }]
          }
        }]
      }), { status: 200 });
    }
    return new Response('', { status: 201 });
  };
  try {
    assert.equal(await ritardoTreno(env, {
      tipoCorsa: 'treno',
      fermata: 'TRN001',
      partenza: 14 * 3600 + 15 * 60,
      giorno: '2026-11-30'
    }), 300);
  } finally {
    global.fetch = fetchOriginale;
  }
});

test('una fermata treno saltata senza orario si riconosce dalla fermata vicina', async () => {
  const { env } = await chiaviProva();
  env.ORIGIN = 'https://app.test/treni-skip';
  svuotaCache();
  const fetchOriginale = global.fetch;
  global.fetch = async (url) => {
    const testo = String(url);
    if (testo.indexOf('/data/treni-rt.json') >= 0) {
      return new Response(JSON.stringify({ fermate: { TRN001: { rf: '05043' }, TRN010: { rf: '05054' } } }), { status: 200 });
    }
    if (testo.indexOf('trenitalia/gtfs-rt/trip-updates.json') >= 0) {
      return new Response(JSON.stringify({
        entity: [{
          tripUpdate: {
            trip: { tripId: 'REG 2', startDate: '20261130' },
            stopTimeUpdate: [
              { stopId: '05043', scheduleRelationship: 'SKIPPED' },
              { stopId: '05054', arrival: { time: 9 * 3600 + 10 * 60 } }
            ]
          }
        }]
      }), { status: 200 });
    }
    return new Response('', { status: 201 });
  };
  try {
    assert.equal(await cancellataTreno(env, {
      tipoCorsa: 'treno',
      fermata: 'TRN001',
      a: 'TRN010',
      partenza: 9 * 3600 + 5 * 60,
      giorno: '2026-11-30'
    }), true);
  } finally {
    global.fetch = fetchOriginale;
  }
});

test('una cancellazione totale Trenitalia si riconosce dal trip_id già noto', async () => {
  const { env } = await chiaviProva();
  env.ORIGIN = 'https://app.test/treni-cancel-id';
  svuotaCache();
  const fetchOriginale = global.fetch;
  global.fetch = async (url) => {
    const testo = String(url);
    if (testo.indexOf('/data/treni-rt.json') >= 0) {
      return new Response(JSON.stringify({ fermate: { TRN001: { rf: '05043' }, TRN010: { rf: '05054' } } }), { status: 200 });
    }
    if (testo.indexOf('trenitalia/gtfs-rt/trip-updates.json') >= 0) {
      return new Response(JSON.stringify({
        entity: [{
          tripUpdate: {
            trip: { tripId: 'REG 3', startDate: '20261130', scheduleRelationship: 'CANCELED' }
          }
        }]
      }), { status: 200 });
    }
    return new Response('', { status: 201 });
  };
  try {
    assert.equal(await cancellataTreno(env, {
      tipoCorsa: 'treno',
      fermata: 'TRN001',
      a: 'TRN010',
      partenza: 9 * 3600,
      giorno: '2026-11-30',
      corsaId: 'REG 3'
    }), true);
  } finally {
    global.fetch = fetchOriginale;
  }
});

test('gli avvisi gravi e verificati raggiungono solo i preferiti che li riguardano', async () => {
  const { sottoscrizione, env } = await chiaviProva();
  const record = await recordGuardia(sottoscrizione, {
    preferiti: { linee: ['20', '21'], fermate: ['10002'] }
  });
  const adesso = new Date(2026, 11, 4, 9, 0, 0).getTime();
  const avviso = {
    id: 'a1',
    titolo: 'Deviazione linee 20 e 21',
    testo: 'Le linee 20 e 21 sono deviate.',
    fonte: 'TPER',
    url: 'https://www.tper.it/a1',
    validFrom: '2026-12-04',
    validTo: '2026-12-04',
    gravita: 'alta',
    tipo: 'deviazione',
    verificato: true,
    linee: ['20'],
    fermate: []
  };
  const fetchOriginale = global.fetch;
  let invii = 0;
  global.fetch = async () => { invii += 1; return new Response('', { status: 201 }); };
  try {
    const primo = await controllaAvvisi(env, 'test', record, adesso, vapidProva(env), { avvisi: [avviso] });
    assert.equal(primo.inviati, 1);
    assert.equal(invii, 1);
    assert.ok(record.avvisiInviate.tags['avviso-a1']);
    // Lo stesso avviso non riparte al controllo successivo.
    const secondo = await controllaAvvisi(env, 'test', record, adesso + 15 * 60000, vapidProva(env), { avvisi: [avviso] });
    assert.equal(secondo.inviati, 0);
    assert.equal(invii, 1);
    // Un avviso non verificato, scaduto o di gravità bassa non parte.
    const nonVerificato = Object.assign({}, avviso, { id: 'a2', verificato: false });
    const scaduto = Object.assign({}, avviso, { id: 'a3', validTo: '2026-12-03' });
    const lieve = Object.assign({}, avviso, { id: 'a4', gravita: 'media' });
    const terzo = await controllaAvvisi(env, 'test', record, adesso + 30 * 60000, vapidProva(env), {
      avvisi: [nonVerificato, scaduto, lieve]
    });
    assert.equal(terzo.inviati, 0);
    assert.equal(invii, 1);
  } finally {
    global.fetch = fetchOriginale;
  }
});

test('gli avvisi globali arrivano a tutti e il tetto giornaliero li ferma', async () => {
  const { sottoscrizione, env } = await chiaviProva();
  const record = await recordGuardia(sottoscrizione, {
    preferiti: { linee: [], fermate: ['10002'] }
  });
  const adesso = new Date(2026, 11, 4, 9, 0, 0).getTime();
  const globale = {
    id: 'sciopero',
    titolo: 'Sciopero generale',
    testo: 'Servizio non garantito.',
    fonte: 'TPER',
    url: 'https://www.tper.it/sciopero',
    validFrom: '2026-12-04',
    validTo: '2026-12-04',
    gravita: 'alta',
    tipo: 'sciopero',
    verificato: true,
    linee: [],
    fermate: []
  };
  const fetchOriginale = global.fetch;
  let invii = 0;
  global.fetch = async () => { invii += 1; return new Response('', { status: 201 }); };
  try {
    const esito = await controllaAvvisi(env, 'test', record, adesso, vapidProva(env), { avvisi: [globale] });
    assert.equal(esito.inviati, 1);
    assert.equal(invii, 1);
    const pieno = Object.assign({}, record, {
      avvisiInviate: {
        giorno: giornoBologna(adesso),
        tags: { 'avviso-uno': adesso, 'avviso-due': adesso }
      }
    });
    const bloccato = await controllaAvvisi(env, 'test', pieno, adesso, vapidProva(env), {
      avvisi: [Object.assign({}, globale, { id: 'terzo' })]
    });
    assert.equal(bloccato.inviati, 0);
    assert.equal(invii, 1);
  } finally {
    global.fetch = fetchOriginale;
  }
});

test('le deviazioni leggono solo le linee nominate nel testo', () => {
  assert.deepEqual(estraiLineeDeviazione('Deviazione linee 20 e 21 per lavori'), ['20', '21']);
  assert.deepEqual(estraiLineeDeviazione('Linea extraurbana 345 deviata'), ['345']);
  assert.deepEqual(estraiLineeDeviazione('Bus 13A e tram T2'), ['13A', 'T2']);
  assert.deepEqual(estraiLineeDeviazione('<p>Linea 20</p><p>Linea 99</p>'), ['20', '99']);
  assert.deepEqual(estraiLineeDeviazione('Nessuna linea indicata'), []);
});

test('una deviazione che nomina una linea scelta manda una notifica sola', async () => {
  const { sottoscrizione, env } = await chiaviProva();
  const adesso = new Date(2026, 11, 4, 9, 0, 0).getTime();
  const record = await recordGuardia(sottoscrizione, {
    preferiti: { linee: ['20', '21'], fermate: [] },
    avvisiInviate: { giorno: giornoBologna(adesso), tags: {} }
  });
  const feed = { items: [
    voceDeviazione(adesso),
    voceDeviazione(adesso, {
      title: 'Deviazione linea 99',
      link: 'https://t.me/TperInfoViabilita/2'
    })
  ] };
  const fetchOriginale = global.fetch;
  let invii = 0;
  global.fetch = async () => { invii += 1; return new Response('', { status: 201 }); };
  try {
    const primo = await controllaDeviazioni(env, 'test', record, adesso, vapidProva(env), feed);
    assert.equal(primo.inviati, 1);
    assert.equal(invii, 1);
    const tag = Object.keys(record.avvisiInviate.tags)[0];
    assert.ok(/^deviazione-/.test(tag));
    // Lo stesso link non riparte al controllo successivo.
    const secondo = await controllaDeviazioni(env, 'test', record, adesso + 15 * 60000, vapidProva(env), feed);
    assert.equal(secondo.inviati, 0);
    assert.equal(invii, 1);
  } finally {
    global.fetch = fetchOriginale;
  }
});

test('la variante 13A corrisponde alla linea 13 nominata nella deviazione', async () => {
  const { sottoscrizione, env } = await chiaviProva();
  const adesso = new Date(2026, 11, 4, 9, 0, 0).getTime();
  const record = await recordGuardia(sottoscrizione, {
    preferiti: { linee: ['13A'], fermate: [] },
    avvisiInviate: { giorno: giornoBologna(adesso), tags: {} }
  });
  const feed = { items: [voceDeviazione(adesso, { title: 'Linea 13 deviata' })] };
  const fetchOriginale = global.fetch;
  let invii = 0;
  global.fetch = async () => { invii += 1; return new Response('', { status: 201 }); };
  try {
    const esito = await controllaDeviazioni(env, 'test', record, adesso, vapidProva(env), feed);
    assert.equal(esito.inviati, 1);
    assert.equal(invii, 1);
  } finally {
    global.fetch = fetchOriginale;
  }
});

test('il tetto giornaliero degli avvisi ferma anche le deviazioni', async () => {
  const { sottoscrizione, env } = await chiaviProva();
  const adesso = new Date(2026, 11, 4, 9, 0, 0).getTime();
  const record = await recordGuardia(sottoscrizione, {
    preferiti: { linee: ['20'], fermate: [] },
    avvisiInviate: {
      giorno: giornoBologna(adesso),
      tags: { 'avviso-uno': adesso, 'avviso-due': adesso }
    }
  });
  const fetchOriginale = global.fetch;
  let invii = 0;
  global.fetch = async () => { invii += 1; return new Response('', { status: 201 }); };
  try {
    const esito = await controllaDeviazioni(env, 'test', record, adesso, vapidProva(env), {
      items: [voceDeviazione(adesso)]
    });
    assert.equal(esito.inviati, 0);
    assert.equal(invii, 0);
  } finally {
    global.fetch = fetchOriginale;
  }
});

test('una deviazione con sottoscrizione scaduta la toglie dal Worker', async () => {
  const { sottoscrizione, env } = await chiaviProva();
  const id = await idDi(sottoscrizione.endpoint);
  const adesso = new Date(2026, 11, 4, 9, 0, 0).getTime();
  const record = await recordGuardia(sottoscrizione, {
    preferiti: { linee: ['20'], fermate: [] },
    avvisiInviate: { giorno: giornoBologna(adesso), tags: {} }
  });
  const kv = kvFinta({
    ['sub:' + id]: JSON.stringify(record),
    indice: JSON.stringify({ [id]: adesso })
  });
  env.PUSH_KV = kv;
  const fetchOriginale = global.fetch;
  global.fetch = async () => new Response('', { status: 410 });
  try {
    const esito = await controllaDeviazioni(env, id, record, adesso, vapidProva(env), {
      items: [voceDeviazione(adesso)]
    });
    assert.equal(esito.scaduta, true);
    assert.equal(await kv.get('sub:' + id), null);
    assert.equal(JSON.parse(kv.mappa.get('indice'))[id], undefined);
  } finally {
    global.fetch = fetchOriginale;
  }
});

test('un avviso inviato riprogramma il controllo anche senza promemoria', async () => {
  const { sottoscrizione, env } = await chiaviProva();
  const id = await idDi(sottoscrizione.endpoint);
  const adesso = Date.now();
  const record = await recordGuardia(sottoscrizione, {
    preferiti: { linee: ['20'], fermate: [] },
    prossimoAvvisi: adesso - 1,
    avvisiInviate: { giorno: giornoBologna(adesso), tags: {} }
  });
  const kv = kvFinta({
    ['sub:' + id]: JSON.stringify(record),
    indice: JSON.stringify({ [id]: adesso - 1 })
  });
  env.PUSH_KV = kv;
  env.ORIGIN = 'https://app.test/avvisi-cron';
  svuotaCache();
  const fetchOriginale = global.fetch;
  global.fetch = async (url) => {
    if (String(url).indexOf('/data/avvisi.json') >= 0) {
      return new Response(JSON.stringify({
        avvisi: [{
          id: 'a-cron',
          titolo: 'Deviazione linea 20',
          testo: 'Deviazione.',
          fonte: 'TPER',
          url: 'https://www.tper.it/a-cron',
          validFrom: giornoBologna(adesso),
          validTo: giornoBologna(adesso),
          gravita: 'alta',
          tipo: 'deviazione',
          verificato: true,
          linee: ['20'],
          fermate: []
        }]
      }), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    return new Response('', { status: 201 });
  };
  try {
    await consegna(env);
    const indiceDopo = JSON.parse(kv.mappa.get('indice'));
    assert.ok(indiceDopo[id] > adesso + 14 * 60000, 'il prossimo controllo avvisi deve restare in indice');
    const recordDopo = JSON.parse(kv.mappa.get('sub:' + id));
    assert.ok(recordDopo.avvisiInviate.tags['avviso-a-cron']);
  } finally {
    global.fetch = fetchOriginale;
  }
});

test('il cron manda la deviazione della linea scelta anche senza avvisi', async () => {
  const { sottoscrizione, env } = await chiaviProva();
  const id = await idDi(sottoscrizione.endpoint);
  const adesso = new Date(2026, 11, 4, 9, 0, 0).getTime();
  const record = await recordGuardia(sottoscrizione, {
    preferiti: { linee: ['20'], fermate: [] },
    prossimoAvvisi: adesso - 1,
    avvisiInviate: { giorno: giornoBologna(adesso), tags: {} }
  });
  const kv = kvFinta({
    ['sub:' + id]: JSON.stringify(record),
    indice: JSON.stringify({ [id]: adesso - 1 })
  });
  env.PUSH_KV = kv;
  env.ORIGIN = 'https://app.test/deviazioni-cron';
  svuotaCache();
  const adessoOriginale = Date.now;
  const fetchOriginale = global.fetch;
  let invii = 0;
  Date.now = () => adesso;
  global.fetch = async (url) => {
    const testo = String(url);
    if (testo.indexOf('/data/avvisi.json') >= 0) {
      return new Response(JSON.stringify({ avvisi: [] }), {
        status: 200,
        headers: { 'content-type': 'application/json' }
      });
    }
    if (testo.indexOf('rs-smixer.vercel.app') >= 0) {
      return new Response(JSON.stringify({ items: [voceDeviazione(adesso)] }), {
        status: 200,
        headers: { 'content-type': 'application/json' }
      });
    }
    invii += 1;
    return new Response('', { status: 201 });
  };
  try {
    await consegna(env);
    assert.equal(invii, 1);
    const recordDopo = JSON.parse(kv.mappa.get('sub:' + id));
    assert.ok(Object.keys(recordDopo.avvisiInviate.tags).some((tag) => /^deviazione-/.test(tag)));
    const indiceDopo = JSON.parse(kv.mappa.get('indice'));
    assert.ok(indiceDopo[id] > adesso + 14 * 60000, 'il prossimo controllo resta in indice');
  } finally {
    Date.now = adessoOriginale;
    global.fetch = fetchOriginale;
  }
});

test('una sincronizzazione senza promemoria non resta appesa nell’indice', async () => {
  const { sottoscrizione } = await chiaviProva();
  const id = await idDi(sottoscrizione.endpoint);
  const kv = kvFinta({});
  const risposta = await Worker.fetch(
    richiesta({ sottoscrizione: sottoscrizione, promemoria: [], preferiti: { linee: [], fermate: [] } }, 'https://app.test', 'promemoria'),
    { PUSH_KV: kv, ORIGIN: 'https://app.test' }
  );
  assert.equal(risposta.status, 200);
  const indice = kv.mappa.has('indice') ? JSON.parse(kv.mappa.get('indice')) : {};
  assert.equal(indice[id], undefined, 'senza promemoria e senza preferiti non c’è una sveglia da tenere');
});

test('normalizzaPreferiti toglie duplicati e valori non validi', () => {
  assert.deepEqual(normalizzaPreferiti({
    linee: ['20', '20', '13A', '!!', 'N3'],
    fermate: ['10002', '10002', '']
  }), { linee: ['20', '13A', 'N3'], fermate: ['10002'] });
});

test('la guardia rispetta il silenzio scelto e normalizza i campi live', async () => {
  const notte = new Date(2026, 10, 29, 3, 30, 0).getTime();
  const sera = new Date(2026, 10, 29, 21, 0, 0).getTime();
  const { inSilenzio } = await import('../push/worker.js');
  assert.equal(inSilenzio(notte, 'guardia-uscita-x'), true);
  assert.equal(inSilenzio(notte, 'guardia-uscita-x', { da: '22:00', a: '07:00' }), true);
  assert.equal(inSilenzio(sera, 'guardia-uscita-x', { da: '22:00', a: '07:00' }), false);
  assert.equal(inSilenzio(notte, 'guardia-uscita-x', { da: '09:00', a: '17:00' }), false);
  assert.equal(inSilenzio(notte, 'guardia-uscita-x', { da: '07:00', a: '07:00' }), false);
  assert.deepEqual(normalizzaSilenzio({ da: '25:00', a: 'x' }), { da: '23:00', a: '06:00' });
  const normalizzati = normalizzaPromemoria([{
    id: 'g1',
    quando: Date.now() + 60000,
    titolo: 'Controllo',
    tipo: 'guardia-cambio',
    linea: '25',
    arrivo: '65400',
    buffer: '242',
    minimo: '90',
    tipoCorsa: 'treno',
    alternativa: 'linea 27',
    inizioCorsa: '61200',
    corsaId: 'REG 1'
  }]);
  assert.equal(normalizzati.length, 1);
  assert.equal(normalizzati[0].tipo, 'guardia-cambio');
  assert.equal(normalizzati[0].arrivo, 65400);
  assert.equal(normalizzati[0].buffer, 242);
  assert.equal(normalizzati[0].minimo, 90);
  assert.equal(normalizzati[0].tipoCorsa, 'treno');
  assert.equal(normalizzati[0].inizioCorsa, 61200);
  assert.equal(normalizzati[0].corsaId, 'REG 1');
});

test('la sessione e l’evento arrivano al payload della guardia', () => {
  const normalizzati = normalizzaPromemoria([{
    id: 'g2',
    quando: Date.now() + 60000,
    titolo: 'Controllo',
    tipo: 'guardia-cancellazione',
    linea: '25',
    sessione: 'v1-abc',
    evento: 'guardia-cancellazione-25',
    indice: 1
  }]);
  assert.equal(normalizzati[0].sessione, 'v1-abc');
  assert.equal(normalizzati[0].evento, 'guardia-cancellazione-25');
  assert.equal(normalizzati[0].indice, 1);
});

test('il Worker salva la fascia di silenzio scelta e la mostra in /stato', async () => {
  const { sottoscrizione, env } = await chiaviProva();
  const id = await idDi(sottoscrizione.endpoint);
  const kv = kvFinta({});
  env.PUSH_KV = kv;
  env.ORIGIN = 'https://app.test';
  const risposta = await Worker.fetch(
    richiesta({
      sottoscrizione: sottoscrizione,
      promemoria: [],
      preferiti: { linee: [], fermate: [] },
      silenzio: { da: '22:30', a: '07:15' }
    }, 'https://app.test', 'promemoria'),
    env
  );
  assert.equal(risposta.status, 200);
  const record = JSON.parse(kv.mappa.get('sub:' + id));
  assert.deepEqual(record.silenzio, { da: '22:30', a: '07:15' });

  // Cambiare solo la fascia deve aggiornare il record: l'app manda lo stesso
  // elenco di promemoria e preferiti, quindi il confronto deve guardare anche
  // il silenzio.
  const secondo = await Worker.fetch(
    richiesta({
      sottoscrizione: sottoscrizione,
      promemoria: [],
      preferiti: { linee: [], fermate: [] },
      silenzio: { da: '22:00', a: '06:30' }
    }, 'https://app.test', 'promemoria'),
    env
  );
  assert.equal(secondo.status, 200);
  assert.deepEqual(JSON.parse(kv.mappa.get('sub:' + id)).silenzio, { da: '22:00', a: '06:30' });

  const stato = await Worker.fetch(
    richiesta({ sottoscrizione: sottoscrizione }, 'https://app.test', 'stato'),
    env
  );
  assert.equal(stato.status, 200);
  assert.deepEqual((await stato.json()).silenzio, { da: '22:00', a: '06:30' });
});

test('il cron scarta i push dentro la fascia di silenzio scelta', async () => {
  const { sottoscrizione, env } = await chiaviProva();
  const id = await idDi(sottoscrizione.endpoint);
  const adesso = new Date(2026, 11, 4, 3, 0, 0).getTime();
  const record = await recordGuardia(sottoscrizione, {
    silenzio: { da: '00:00', a: '23:59' },
    promemoria: [{
      id: 'bus-silenzio',
      quando: adesso - 1000,
      titolo: 'Bus 13 tra 5 min',
      corpo: 'Casa · 13',
      fermata: '10002',
      tag: 'avviso-casa'
    }]
  });
  const kv = kvFinta({
    ['sub:' + id]: JSON.stringify(record),
    indice: JSON.stringify({ [id]: adesso - 1000 })
  });
  env.PUSH_KV = kv;
  const adessoOriginale = Date.now;
  const fetchOriginale = global.fetch;
  let invii = 0;
  Date.now = () => adesso;
  global.fetch = async () => { invii += 1; return new Response('', { status: 201 }); };
  try {
    await consegna(env);
    assert.equal(invii, 0, 'dentro la fascia non deve partire nessun push');
    const dopo = JSON.parse(kv.mappa.get('sub:' + id));
    assert.deepEqual(dopo.promemoria, []);
    assert.deepEqual(dopo.outbox, []);
    assert.equal(JSON.parse(kv.mappa.get('indice'))[id], undefined);
  } finally {
    Date.now = adessoOriginale;
    global.fetch = fetchOriginale;
  }
});

test('accessibilità live: POST salva, GET restituisce senza sottoscrizione', async () => {
  const kv = kvFinta();
  const env = { PUSH_KV: kv };
  const post = await Worker.fetch(richiesta({ fermata: '10002', stato: 'guasto' }, null, 'accessibilita'), env);
  assert.equal(post.status, 200);
  const salvato = JSON.parse(kv.mappa.get('accessibilita-live'));
  assert.equal(salvato.stati['10002'].ascensore, 'guasto');
  const get = await Worker.fetch(new Request('https://worker.example/accessibilita'), env);
  assert.equal(get.status, 200);
  const corpo = await get.json();
  assert.equal(corpo.stati.length, 1);
  assert.equal(corpo.stati[0].id, '10002');
});

test('affollamento: serve un dispositivo valido e due conferme distinte', async () => {
  const kv = kvFinta();
  const env = { PUSH_KV: kv };
  const base = { fermata: '10002', linea: '20', livello: 'pieno' };
  const senza = await Worker.fetch(richiesta(base, null, 'affollamento'), env);
  assert.equal(senza.status, 400);
  const uno = await Worker.fetch(richiesta(Object.assign({ dispositivo: 'dispositivo-uno' }, base), null, 'affollamento'), env);
  assert.equal(uno.status, 200);
  const primo = await uno.json();
  assert.equal(primo.segnalazione.conferme, 1);
  // Lo stesso dispositivo non conferma due volte.
  const ancora = await Worker.fetch(richiesta(Object.assign({ dispositivo: 'dispositivo-uno' }, base), null, 'affollamento'), env);
  assert.equal((await ancora.json()).segnalazione.conferme, 1);
  const due = await Worker.fetch(richiesta(Object.assign({ dispositivo: 'dispositivo-due' }, base), null, 'affollamento'), env);
  assert.equal((await due.json()).segnalazione.conferme, 2);
  const get = await Worker.fetch(new Request('https://worker.example/affollamento'), env);
  const corpo = await get.json();
  assert.equal(corpo.segnalazioni.length, 1);
  assert.equal(corpo.segnalazioni[0].conferme, 2);
  assert.equal(corpo.segnalazioni[0].livello, 'pieno');
});

test('affollamento: le segnalazioni vecchie spariscono', async () => {
  const kv = kvFinta();
  const env = { PUSH_KV: kv };
  const adesso = 1000000;
  const originale = Date.now;
  Date.now = () => adesso;
  try {
    const post = await Worker.fetch(richiesta({ fermata: '1', linea: '25', livello: 'liberi', dispositivo: 'dispositivo-uno' }, null, 'affollamento'), env);
    assert.equal(post.status, 200);
  } finally { Date.now = originale; }
  const get = await Worker.fetch(new Request('https://worker.example/affollamento'), env);
  assert.equal((await get.json()).segnalazioni.length, 0);
});

test('ostacoli: creazione con scadenza, conferma distinta e filtro dei tipi', async () => {
  const kv = kvFinta();
  const env = { PUSH_KV: kv };
  const cattivo = await Worker.fetch(richiesta({ tipo: 'buco', lat: 44.5, lon: 11.34, dispositivo: 'dispositivo-uno' }, null, 'ostacoli'), env);
  assert.equal(cattivo.status, 400);
  const post = await Worker.fetch(richiesta({ tipo: 'ascensore', lat: 44.5, lon: 11.34, fermata: '1', dispositivo: 'dispositivo-uno' }, null, 'ostacoli'), env);
  assert.equal(post.status, 200);
  const creato = await post.json();
  assert.ok(creato.ostacolo.scadenza > Date.now());
  assert.equal(creato.ostacolo.conferme, 1);
  const conferma = await Worker.fetch(richiesta({ id: creato.ostacolo.id, conferma: true, dispositivo: 'dispositivo-due' }, null, 'ostacoli'), env);
  assert.equal(conferma.status, 200);
  assert.equal((await conferma.json()).ostacolo.conferme, 2);
  const get = await Worker.fetch(new Request('https://worker.example/ostacoli'), env);
  const corpo = await get.json();
  assert.equal(corpo.ostacoli.length, 1);
  assert.equal(corpo.ostacoli[0].conferme, 2);
});

test('ostacoli: una segnalazione scaduta non viene restituita', async () => {
  const kv = kvFinta();
  const env = { PUSH_KV: kv };
  const adesso = 2000000;
  const originale = Date.now;
  Date.now = () => adesso;
  try {
    const post = await Worker.fetch(richiesta({ tipo: 'rampa', lat: 44.5, lon: 11.34, dispositivo: 'dispositivo-uno' }, null, 'ostacoli'), env);
    assert.equal(post.status, 200);
  } finally { Date.now = originale; }
  const get = await Worker.fetch(new Request('https://worker.example/ostacoli'), env);
  assert.equal((await get.json()).ostacoli.length, 0);
});
