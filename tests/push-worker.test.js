'use strict';

// Il Worker è il pezzo che promette «anche ad app chiusa». Qui si prova la
// rotta /prova senza Cloudflare: KV e servizio push sono finti, ma la richiesta
// HTTP, la crittografia VAPID e l'aggiornamento della diagnostica sono reali.
const test = require('node:test');
const assert = require('node:assert/strict');

let Worker;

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

function richiesta(corpo, origine) {
  return new Request('https://worker.example/prova', {
    method: 'POST',
    headers: Object.assign(
      { 'content-type': 'application/json' },
      origine ? { origin: origine } : {}
    ),
    body: JSON.stringify(corpo)
  });
}

test.before(async () => {
  Worker = (await import('../push/worker.js')).default;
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
