'use strict';

// Le rotte /admin/* del Worker: password, servizi speciali e notifica a tutti.
// KV, push e rete sono finti; la logica e la crittografia sono quelle vere.
const test = require('node:test');
const assert = require('node:assert/strict');

let Worker;

const PASSWORD = 'prova-segreta';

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
      endpoint: 'https://push.example.test/' + Math.random().toString(36).slice(2),
      keys: { p256dh: b64u(p256dh), auth: b64u(crypto.getRandomValues(new Uint8Array(16))) }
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

/** KV finta con list(): le rotte admin contano le iscrizioni e le mandano a blocchi. */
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
    },
    async list(opzioni) {
      const o = opzioni || {};
      const chiavi = Array.from(mappa.keys())
        .filter((chiave) => !o.prefix || chiave.indexOf(o.prefix) === 0)
        .sort();
      const inizio = o.cursor ? Number(o.cursor) : 0;
      const limite = o.limit || 1000;
      const pagina = chiavi.slice(inizio, inizio + limite);
      const fine = inizio + pagina.length >= chiavi.length;
      return {
        keys: pagina.map((nome) => ({ name: nome })),
        list_complete: fine,
        cursor: fine ? undefined : String(inizio + pagina.length)
      };
    }
  };
}

function chiamata(metodo, percorso, opzioni) {
  const o = opzioni || {};
  const intestazioni = {};
  if (o.corpo) intestazioni['content-type'] = 'application/json';
  if (o.password) intestazioni.authorization = 'Bearer ' + o.password;
  if (o.origine) intestazioni.origin = o.origine;
  return new Request('https://worker.example' + percorso, {
    method: metodo,
    headers: intestazioni,
    body: o.corpo ? JSON.stringify(o.corpo) : undefined
  });
}

function servizioValido(extra) {
  return Object.assign({
    id: 'prova-evento',
    enabled: true,
    name: 'PROVA EXPRESS',
    color: '#0B6B3A',
    badge: 'X',
    window: { from: '12-01', to: '12-31' },
    stops: 'all',
    runs: [{ departure: '12-24T10:00', note: 'prova' }],
    note: 'Servizio di prova.'
  }, extra || {});
}

test.before(async () => {
  const modulo = await import('../push/worker.js');
  Worker = modulo.default;
});

test('senza ADMIN_PASSWORD le rotte admin dicono che il Worker non è configurato', async () => {
  const env = { PUSH_KV: kvFinta({}) };
  const login = await Worker.fetch(chiamata('POST', '/admin/login', { corpo: { password: PASSWORD } }), env);
  assert.equal(login.status, 503);
  assert.equal((await login.json()).errore, 'admin-non-configurato');
  const stato = await Worker.fetch(chiamata('GET', '/admin/stato', { password: PASSWORD }), env);
  assert.equal(stato.status, 503);
});

test('la password sbagliata è rifiutata, quella giusta apre la sessione', async () => {
  const env = { PUSH_KV: kvFinta({}), ADMIN_PASSWORD: PASSWORD };
  const sbagliata = await Worker.fetch(chiamata('POST', '/admin/login', { corpo: { password: 'nope' } }), env);
  assert.equal(sbagliata.status, 401);
  const giusta = await Worker.fetch(chiamata('POST', '/admin/login', { corpo: { password: PASSWORD } }), env);
  assert.equal(giusta.status, 200);
  assert.equal((await giusta.json()).ok, true);

  const senza = await Worker.fetch(chiamata('GET', '/admin/stato'), env);
  assert.equal(senza.status, 401);
  const conChiaveSbagliata = await Worker.fetch(chiamata('GET', '/admin/stato', { password: 'nope' }), env);
  assert.equal(conChiaveSbagliata.status, 401);
  const conChiave = await Worker.fetch(chiamata('GET', '/admin/stato', { password: PASSWORD }), env);
  assert.equal(conChiave.status, 200);
});

test('i servizi salvati sostituiscono il file e l’app li legge senza password', async () => {
  const env = { PUSH_KV: kvFinta({}), ADMIN_PASSWORD: PASSWORD };
  const servizio = servizioValido();

  const rotto = await Worker.fetch(chiamata('PUT', '/admin/servizi', {
    password: PASSWORD,
    corpo: { servizi: [servizioValido({ window: { from: '13-01', to: '12-31' } })] }
  }), env);
  assert.equal(rotto.status, 400, 'una finestra con mese 13 va rifiutata');

  const salva = await Worker.fetch(chiamata('PUT', '/admin/servizi', {
    password: PASSWORD,
    corpo: { servizi: [servizio] }
  }), env);
  assert.equal(salva.status, 200);
  assert.equal((await salva.json()).servizi, 1);

  const pubblico = await Worker.fetch(chiamata('GET', '/servizi'), env);
  assert.equal(pubblico.status, 200);
  const dati = await pubblico.json();
  assert.equal(dati.servizi.length, 1);
  assert.equal(dati.servizi[0].name, 'PROVA EXPRESS');
  assert.ok(dati.aggiornato > 0);

  const admin = await Worker.fetch(chiamata('GET', '/admin/servizi', { password: PASSWORD }), env);
  assert.equal(admin.status, 200);
  assert.equal((await admin.json()).origine, 'admin');
});

test('la notifica a tutti parte in blocchi e toglie le iscrizioni scadute', async () => {
  const { sottoscrizione, env } = await chiaviProva();
  env.ADMIN_PASSWORD = PASSWORD;
  const seconda = (await chiaviProva()).sottoscrizione;
  const morta = (await chiaviProva()).sottoscrizione;

  const idUno = 'aaaa1111';
  const idDue = 'bbbb2222';
  const idMorta = 'cccc3333';
  const kv = kvFinta({
    ['sub:' + idUno]: JSON.stringify({ sottoscrizione: sottoscrizione, promemoria: [], consegne: 1 }),
    ['sub:' + idDue]: JSON.stringify({ sottoscrizione: seconda, promemoria: [] }),
    ['sub:' + idMorta]: JSON.stringify({ sottoscrizione: morta, promemoria: [] }),
    ['sub:rotta']: JSON.stringify({ promemoria: [] }),
    indice: JSON.stringify({ [idUno]: 1, [idMorta]: 1 })
  });
  env.PUSH_KV = kv;

  const fetchOriginale = global.fetch;
  let invii = 0;
  global.fetch = async (url) => {
    invii += 1;
    return new Response('', { status: String(url).indexOf(morta.endpoint) !== -1 ? 410 : 201 });
  };
  try {
    const risposta = await Worker.fetch(chiamata('POST', '/admin/notifica', {
      password: PASSWORD,
      corpo: { titolo: 'Avviso di prova', corpo: 'Testo', fermata: '100' }
    }), env);
    assert.equal(risposta.status, 200);
    const esito = await risposta.json();
    assert.equal(esito.inviati, 2);
    assert.equal(esito.rimossi, 2);
    assert.equal(invii, 3);
    assert.equal(esito.cursore, null);
    assert.equal(await kv.get('sub:' + idMorta), null);
    assert.equal(await kv.get('sub:rotta'), null);
    const indice = JSON.parse(kv.mappa.get('indice'));
    assert.ok(indice[idUno]);
    assert.equal(indice[idMorta], undefined);
  } finally {
    global.fetch = fetchOriginale;
  }
});

test('una notifica senza titolo non parte', async () => {
  const { env } = await chiaviProva();
  env.ADMIN_PASSWORD = PASSWORD;
  env.PUSH_KV = kvFinta({});
  const risposta = await Worker.fetch(chiamata('POST', '/admin/notifica', {
    password: PASSWORD,
    corpo: { corpo: 'Solo testo' }
  }), env);
  assert.equal(risposta.status, 400);
  assert.equal((await risposta.json()).errore, 'titolo');
});
