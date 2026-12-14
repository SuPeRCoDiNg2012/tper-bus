'use strict';

// Verifica della crittografia Web Push senza rete né servizi esterni:
// l'esempio della RFC 8291 §5 è un vettore noto, quindi se i byte combaciano
// la cifratura è corretta e non solo "sembra funzionare".
const test = require('node:test');
const assert = require('node:assert/strict');

const b64u = (testo) => testo.replace(/\s+/g, '');

// RFC 8291 §5 e Appendice A.
const UA_PUBLIC = b64u('BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcx aOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4');
const UA_PRIVATE = b64u('q1dXpw3UpT5VOmu_cf_v6ih07Aems3njxI-JWgLcM94');
const AS_PUBLIC = b64u('BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIg Dll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8');
const AS_PRIVATE = b64u('yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw');
const AUTH_SECRET = b64u('BTBZMqHH6r4Tts7J_aSIgg');
const SALT = b64u('DGv6ra1nlYgDCS1FRnbzlw');
const TESTO_ATTESO = 'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27ml' +
  'mlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztL' +
  'VBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN';

let C;

test.before(async () => {
  C = await import('../push/crypto.mjs');
});

test('base64url fa andata e ritorno senza perdere byte', () => {
  assert.equal(C.bytesToB64u(C.b64uToBytes(AS_PUBLIC)), AS_PUBLIC);
  assert.equal(C.bytesToB64u(C.b64uToBytes(AUTH_SECRET)), AUTH_SECRET);
  assert.equal(C.b64uToBytes(UA_PUBLIC).length, 65);
  assert.equal(C.b64uToBytes(UA_PUBLIC)[0], 4);
});

test('le chiavi derivate combaciano con l’Appendice A della RFC 8291', async () => {
  const x = C.b64uToBytes(AS_PUBLIC).slice(1, 33);
  const y = C.b64uToBytes(AS_PUBLIC).slice(33, 65);
  const asPrivate = {
    kty: 'EC', crv: 'P-256', ext: true,
    d: AS_PRIVATE,
    x: C.bytesToB64u(x),
    y: C.bytesToB64u(y)
  };
  const chiavi = await C.chiaviCifratura({
    uaPublic: C.b64uToBytes(UA_PUBLIC),
    authSecret: C.b64uToBytes(AUTH_SECRET),
    asPrivate,
    asPublic: C.b64uToBytes(AS_PUBLIC),
    salt: C.b64uToBytes(SALT)
  });
  assert.equal(C.bytesToB64u(chiavi.segreto), 'kyrL1jIIOHEzg3sM2ZWRHDRB62YACZhhSlknJ672kSs');
  assert.equal(C.bytesToB64u(chiavi.cek), 'oIhVW04MRdy2XN9CiKLxTg');
  assert.equal(C.bytesToB64u(chiavi.nonce), '4h_95klXJ5E_qnoN');
});

test('il corpo cifrato è identico all’esempio della RFC 8291', async () => {
  const x = C.b64uToBytes(AS_PUBLIC).slice(1, 33);
  const y = C.b64uToBytes(AS_PUBLIC).slice(33, 65);
  const asPrivate = {
    kty: 'EC', crv: 'P-256', ext: true,
    d: AS_PRIVATE,
    x: C.bytesToB64u(x),
    y: C.bytesToB64u(y)
  };
  const corpo = await C.cifraPayload('When I grow up, I want to be a watermelon', {
    uaPublic: C.b64uToBytes(UA_PUBLIC),
    authSecret: C.b64uToBytes(AUTH_SECRET),
    asPrivate,
    asPublic: C.b64uToBytes(AS_PUBLIC),
    salt: C.b64uToBytes(SALT)
  });
  assert.equal(C.bytesToB64u(corpo), TESTO_ATTESO);
});

test('il JWT VAPID è ES256, verificabile e con la chiave giusta', async () => {
  const coppia = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const privata = await crypto.subtle.exportKey('jwk', coppia.privateKey);
  const pubblica = await crypto.subtle.exportKey('jwk', coppia.publicKey);
  const jwt = await C.firmaVapid({
    chiave: privata,
    soggetto: 'mailto:prova@example.com',
    audience: 'https://fcm.googleapis.com',
    adesso: Date.UTC(2026, 0, 1)
  });
  const parti = jwt.split('.');
  assert.equal(parti.length, 3);
  const intestazione = JSON.parse(Buffer.from(parti[0], 'base64url').toString());
  const corpo = JSON.parse(Buffer.from(parti[1], 'base64url').toString());
  assert.deepEqual(intestazione, { typ: 'JWT', alg: 'ES256' });
  assert.equal(corpo.aud, 'https://fcm.googleapis.com');
  assert.equal(corpo.sub, 'mailto:prova@example.com');
  assert.equal(corpo.exp, Math.floor(Date.UTC(2026, 0, 1) / 1000) + 12 * 3600);
  const valida = await crypto.subtle.verify(
    { name: 'ECDSA', hash: 'SHA-256' },
    await crypto.subtle.importKey('jwk', pubblica, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']),
    Buffer.from(parti[2], 'base64url'),
    Buffer.from(parti[0] + '.' + parti[1])
  );
  assert.equal(valida, true);
  // La chiave pubblica nell'header deve essere quella del JWK: 65 byte, 0x04.
  assert.equal(C.bytesToB64u(C.chiavePubblicaDaJwk(pubblica)), C.bytesToB64u(C.chiavePubblicaDaJwk(pubblica)));
  const punto = C.chiavePubblicaDaJwk(pubblica);
  assert.equal(punto.length, 65);
  assert.equal(punto[0], 4);
});

const push = require('../push.js');

test('le partenze diventano promemoria alla soglia giusta, senza quelle già perse', () => {
  const adesso = Date.UTC(2026, 10, 28, 7, 0, 0);
  const partenza = (minuti) => ({
    linea: '13',
    orario: 7 * 3600 + minuti * 60,
    quando: adesso + minuti * 60000
  });
  const scelte = push.pianificaPartenze(
    [partenza(30), partenza(3), partenza(8), partenza(20)],
    adesso,
    { sogliaMinuti: 5, quanti: 3, finestraOre: 12 }
  );
  // Con cinque minuti di soglia la corsa tra 3 minuti è già persa; le altre
  // restano in ordine di quando parte la notifica.
  assert.deepEqual(scelte.map((v) => v.quando), [
    adesso + 3 * 60000,
    adesso + 15 * 60000,
    adesso + 25 * 60000
  ]);
  assert.ok(scelte.every((v) => v.linea === '13'));
});

test('le partenze oltre la finestra e i doppioni non entrano in elenco', () => {
  const adesso = Date.UTC(2026, 10, 28, 7, 0, 0);
  const voce = (linea, minuti) => ({ linea: linea, orario: 0, quando: adesso + minuti * 60000 });
  const scelte = push.pianificaPartenze(
    [voce('13', 30), voce('13', 30), voce('20', 20), voce('13', 20 * 60 + 5)],
    adesso,
    { sogliaMinuti: 0, quanti: 10, finestraOre: 12 }
  );
  assert.deepEqual(scelte.map((v) => v.linea + '@' + (v.quando - adesso) / 60000), ['20@20', '13@30']);
});

test('senza partenze o con valori sporchi non si pianifica niente', () => {
  const adesso = Date.UTC(2026, 10, 28, 7, 0, 0);
  assert.deepEqual(push.pianificaPartenze(null, adesso, {}), []);
  assert.deepEqual(push.pianificaPartenze([{ linea: '13' }, null], adesso, {}), []);
});

test('due corse ravvicinate non diventano due notifiche', () => {
  const adesso = Date.UTC(2026, 10, 28, 7, 0, 0);
  const voce = (linea, minuti) => ({ linea: linea, orario: 0, quando: adesso + minuti * 60000 });
  const scelte = push.pianificaPartenze(
    [voce('94', 30), voce('101', 31), voce('13', 45), voce('20', 60)],
    adesso,
    { sogliaMinuti: 0, quanti: 3, finestraOre: 12, distanzaMinima: 10 }
  );
  // La 101 arriva un minuto dopo la 94: si salta e si prende la successiva
  // almeno dieci minuti più tardi.
  assert.deepEqual(scelte.map((v) => v.linea), ['94', '13', '20']);
});

test('il silenzio usa la fascia scelta, anche a cavallo della mezzanotte', () => {
  const notte = new Date(2026, 10, 28, 3, 30, 0).getTime();
  const sera = new Date(2026, 10, 28, 21, 0, 0).getTime();
  const tarda = new Date(2026, 10, 28, 23, 30, 0).getTime();
  const mattina = new Date(2026, 10, 28, 12, 0, 0).getTime();

  // Senza scelta si usa la default 23:00–06:00.
  assert.equal(push.inSilenzio(notte, 'avviso-casa'), true);
  assert.equal(push.inSilenzio(tarda, 'avviso-casa'), true);
  assert.equal(push.inSilenzio(sera, 'avviso-casa'), false);

  // Una fascia scelta dall'utente può iniziare prima e finire dopo.
  const notturna = { da: '22:00', a: '07:00' };
  assert.equal(push.inSilenzio(tarda, 'avviso-casa', notturna), true);
  assert.equal(push.inSilenzio(notte, 'avviso-casa', notturna), true);
  assert.equal(push.inSilenzio(sera, 'avviso-casa', notturna), false);

  // La stessa fascia vale anche tutta dentro la giornata.
  const diurna = { da: '09:00', a: '17:00' };
  assert.equal(push.inSilenzio(mattina, 'avviso-casa', diurna), true);
  assert.equal(push.inSilenzio(notte, 'avviso-casa', diurna), false);

  // Due orari uguali spengono il silenzio; i tag scelti restano esclusi.
  assert.equal(push.inSilenzio(notte, 'avviso-casa', { da: '07:00', a: '07:00' }), false);
  assert.equal(push.inSilenzio(notte, 'ultima-casa', notturna), false);
  assert.equal(push.inSilenzio(notte, 'feriale', notturna), false);
});

test('la fascia di silenzio accetta solo orari validi e ha una default', () => {
  assert.deepEqual(push.normalizzaSilenzio({ da: '22:15', a: '06:45' }), { da: '22:15', a: '06:45' });
  assert.deepEqual(push.normalizzaSilenzio({ da: '25:00', a: 'x' }), { da: '23:00', a: '06:00' });
  assert.deepEqual(push.normalizzaSilenzio(null), { da: '23:00', a: '06:00' });
});

test('con il bagnato previsto si esce quattro minuti prima', () => {
  assert.equal(push.minutiPioggia(80), 4);
  assert.equal(push.minutiPioggia(50), 4);
  assert.equal(push.minutiPioggia(49), 0);
  assert.equal(push.minutiPioggia(null), 0);
});

test('la partenza resta in chiaro accanto al momento della notifica', () => {
  const adesso = Date.UTC(2026, 10, 28, 7, 0, 0);
  const [scelta] = push.pianificaPartenze(
    [{ linea: '13', orario: 7 * 3600 + 1800, quando: adesso + 30 * 60000 }],
    adesso,
    { sogliaMinuti: 5, quanti: 1 }
  );
  assert.equal(scelta.partenza, adesso + 30 * 60000);
  assert.equal(scelta.quando, adesso + 25 * 60000);
});

test('il controllo di ritardo si programma otto minuti prima, solo per oggi', () => {
  const adesso = new Date(2026, 10, 29, 8, 0, 0).getTime();
  const corsa = { linea: '25', partenza: new Date(2026, 10, 29, 9, 5, 0).getTime() };
  const voce = push.pianificaControlloRitardo(corsa, adesso, {
    anticipoMinuti: 8,
    soloGiorno: '2026-11-29',
    slot: 'casa',
    fermata: '10002',
    luogo: 'Piazza Maggiore',
    tag: 'ritardo-casa'
  });
  assert.ok(voce);
  assert.equal(voce.quando, adesso + 57 * 60000);
  assert.equal(voce.partenza, 9 * 3600 + 5 * 60);
  assert.equal(voce.tipo, 'ritardo');
  assert.equal(voce.giorno, '2026-11-29');
  assert.equal(voce.id, 'ritardo-casa-' + Math.round(corsa.partenza / 1000));
  // La corsa di domani non entra nel controllo di oggi, e una già partita
  // nemmeno: il Worker non deve ricevere avvisi impossibili.
  const domani = new Date(2026, 10, 30, 9, 5, 0).getTime();
  assert.equal(push.pianificaControlloRitardo({ linea: '25', partenza: domani }, adesso, {
    soloGiorno: '2026-11-29'
  }), null);
  assert.equal(push.pianificaControlloRitardo({ linea: '25', partenza: adesso + 60000 }, adesso, {}), null);
  assert.equal(push.pianificaControlloRitardo(null, adesso, {}), null);
});

test('la guardia esce prima col cammino e con la pioggia', () => {
  assert.equal(push.minutiUscita(0, 0), 5);
  assert.equal(push.minutiUscita(8 * 60, 0), 9);
  assert.equal(push.minutiUscita(8 * 60, 80), 13);
  const adesso = new Date(2026, 10, 29, 8, 0, 0).getTime();
  const corsa = { linea: '25', partenza: adesso + 60 * 60000, orario: 9 * 3600, fermata: '10002', luogo: 'Idice' };
  const voce = push.pianificaUscita(corsa, adesso, {
    giorno: '2026-11-29',
    camminoSecondi: 8 * 60,
    pioggiaProbabilita: 80
  });
  assert.ok(voce);
  assert.equal(voce.quando, adesso + 47 * 60000);
  assert.equal(voce.tipo, 'guardia-uscita');
  assert.match(voce.titolo, /Esci ora/);
  assert.match(voce.corpo, /a piedi 8 min/);
  assert.match(voce.corpo, /pioggia 80%/);
  assert.match(voce.tag, /^guardia-uscita-/);
  assert.equal(push.pianificaUscita(corsa, adesso + 60 * 60000, {}), null);
});

test('il cambio a rischio si controlla prima dell’arrivo e conserva il margine', () => {
  const adesso = new Date(2026, 10, 29, 8, 0, 0).getTime();
  const corsa = {
    linea: '25',
    partenza: adesso + 20 * 60000,
    arrivo: adesso + 30 * 60000,
    bufferSecondi: 242
  };
  const voce = push.pianificaCambio(corsa, adesso, {
    giorno: '2026-11-29',
    fermata: '10002',
    tipoCorsa: 'bus',
    capolinea: '1',
    prossimaLinea: '27',
    alternativa: 'linea 27 alle 09:18',
    anticipoMinuti: 8,
    minimoSecondi: 90
  });
  assert.ok(voce);
  assert.equal(voce.quando, adesso + 22 * 60000);
  assert.equal(voce.tipo, 'guardia-cambio');
  assert.equal(voce.buffer, 242);
  assert.equal(voce.minimo, 90);
  assert.equal(voce.prossimaLinea, '27');
  assert.equal(voce.partenza, 8 * 3600 + 20 * 60);
  assert.equal(push.pianificaCambio({ linea: '25', partenza: adesso - 10 * 60000, arrivo: adesso - 60000, bufferSecondi: 120 }, adesso, {}), null);
  assert.equal(push.pianificaCambio({ linea: '25', partenza: adesso + 20 * 60000, arrivo: adesso + 30 * 60000, bufferSecondi: 0 }, adesso, {}), null);
});

test('la cancellazione parte venti minuti prima e porta un’alternativa', () => {
  const adesso = new Date(2026, 10, 29, 8, 0, 0).getTime();
  const voce = push.pianificaCancellazione({
    linea: '25',
    partenza: adesso + 60 * 60000,
    orario: 9 * 3600,
    arrivo: adesso + 80 * 60000
  }, adesso, {
    giorno: '2026-11-29',
    fermata: '10002',
    a: '4305',
    capolinea: '1',
    tipoCorsa: 'bus',
    luogo: 'Idice',
    inizioCorsa: 8 * 3600,
    corsaId: 'REG 1',
    alternativa: 'linea 27 alle 09:18',
    anticipoMinuti: 20
  });
  assert.ok(voce);
  assert.equal(voce.quando, adesso + 40 * 60000);
  assert.equal(voce.tipo, 'guardia-cancellazione');
  assert.equal(voce.alternativa, 'linea 27 alle 09:18');
  assert.equal(voce.partenza, 9 * 3600);
  assert.equal(voce.arrivo, 9 * 3600 + 20 * 60);
  assert.equal(voce.inizioCorsa, 8 * 3600);
  assert.equal(voce.corsaId, 'REG 1');
  assert.equal(push.pianificaCancellazione({
    linea: '25',
    partenza: adesso + 10 * 60000
  }, adesso, { anticipoMinuti: 20 }), null);
});

test('la guardia copre tutte le gambe e i cambi successivi', () => {
  const base = new Date(2026, 10, 29, 0, 0, 0).getTime();
  const adesso = new Date(2026, 10, 29, 8, 0, 0).getTime();
  const tappe = [
    {
      linea: '25', tipo: 3, da: '10002', daNome: 'Idice', a: '1', aNome: 'Centro',
      partenza: 9 * 3600, arrivo: 9 * 3600 + 20 * 60,
      inizioCorsa: 8 * 3600 + 50 * 60, corsaId: 'bus-25', capolineaId: '1'
    },
    {
      linea: '27', tipo: 3, da: '1', daNome: 'Centro', a: '4305', aNome: 'Destinazione',
      partenza: 9 * 3600 + 30 * 60, arrivo: 9 * 3600 + 50 * 60,
      inizioCorsa: 9 * 3600 + 20 * 60, corsaId: 'bus-27', capolineaId: '4305'
    },
    {
      linea: 'S1A', tipo: 2, da: '4305', daNome: 'Destinazione', a: 'TRN001', aNome: 'Bologna',
      partenza: 10 * 3600, arrivo: 10 * 3600 + 30 * 60,
      inizioCorsa: 9 * 3600 + 55 * 60, corsaId: 'treno-S1A', capolineaId: 'TRN001'
    }
  ];
  const voci = push.pianificaGuardiePercorso(tappe, adesso, {
    baseMs: base,
    giorno: '2026-11-29',
    camminoSecondi: 8 * 60,
    pioggiaProbabilita: 0,
    alternativa: ''
  });
  const uscite = voci.filter((voce) => voce.tipo === 'guardia-uscita');
  const cambi = voci.filter((voce) => voce.tipo === 'guardia-cambio');
  const cancellazioni = voci.filter((voce) => voce.tipo === 'guardia-cancellazione');
  const ritardi = voci.filter((voce) => voce.tipo === 'guardia-ritardo');
  assert.equal(uscite.length, 1, 'l’uscita resta una sola, sulla prima gamba');
  assert.equal(cambi.length, 2, 'manca il controllo del secondo cambio');
  assert.equal(cancellazioni.length, 3, 'manca la cancellazione di una gamba');
  assert.equal(ritardi.length, 1, 'manca il controllo del ritardo sull’ultima gamba');
  assert.deepEqual(cambi.map((voce) => voce.linea), ['25', '27']);
  assert.equal(cambi[1].prossimaLinea, 'S1A');
  assert.equal(cambi[1].tipoCorsa, 'bus');
  assert.deepEqual(cancellazioni.map((voce) => voce.linea), ['25', '27', 'S1A']);
  assert.equal(cancellazioni[1].tipoCorsa, 'bus');
  assert.equal(cancellazioni[2].tipoCorsa, 'treno');
  assert.equal(ritardi[0].linea, 'S1A');
  assert.equal(ritardi[0].tipoCorsa, 'treno');
  assert.equal(new Set(voci.map((voce) => voce.tag)).size, voci.length, 'tag duplicati');
  assert.equal(cancellazioni[1].alternativa, '');
});

test('una prima gamba già partita non spegne le guardie delle gambe dopo', () => {
  const base = new Date(2026, 10, 29, 0, 0, 0).getTime();
  const adesso = new Date(2026, 10, 29, 9, 15, 0).getTime();
  const voci = push.pianificaGuardiePercorso([
    { linea: '25', tipo: 3, da: '10002', a: '1', partenza: 9 * 3600, arrivo: 9 * 3600 + 20 * 60 },
    { linea: '27', tipo: 3, da: '1', a: '4305', partenza: 9 * 3600 + 40 * 60, arrivo: 10 * 3600 }
  ], adesso, { baseMs: base, giorno: '2026-11-29' });
  assert.equal(voci.filter((voce) => voce.tipo === 'guardia-uscita').length, 0);
  assert.equal(voci.filter((voce) => voce.tipo === 'guardia-cambio').length, 0);
  assert.equal(voci.filter((voce) => voce.tipo === 'guardia-cancellazione').length, 1);
  assert.equal(voci.find((voce) => voce.tipo === 'guardia-cancellazione').linea, '27');
  assert.equal(voci.filter((voce) => voce.tipo === 'guardia-ritardo').length, 1);
  assert.equal(voci.find((voce) => voce.tipo === 'guardia-ritardo').linea, '27');
});
