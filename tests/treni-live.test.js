const test = require('node:test');
const assert = require('node:assert/strict');

const TL = require('../treni-live.js');

function epoch(ore, minuti) {
  return Math.floor(new Date(2026, 10, 29, ore, minuti, 0).getTime() / 1000);
}

const MAPPA = {
  fermate: {
    TRN001: { rf: '05043', nome: 'Bologna C.le/AV', m: 0 },
    TRN010: { rf: '05054', nome: 'Imola', m: 0 },
    TRN011: { rf: '05131', nome: 'Pianoro', m: 0 }
  }
};

function feed(entita) {
  return { header: { timestamp: epoch(8, 0) }, entity: entita };
}

function corsa(id, partenza, arrivo, ritardo, extra) {
  return {
    tripUpdate: {
      trip: { tripId: id },
      stopTimeUpdate: [
        {
          stopId: '05043:platform:1',
          departure: { time: epoch(8, partenza), delay: ritardo },
          arrival: { time: epoch(8, partenza), delay: ritardo }
        },
        {
          stopId: '05054',
          departure: { time: epoch(8, arrivo), delay: ritardo + 60 },
          arrival: { time: epoch(8, arrivo), delay: ritardo + 60 }
        }
      ]
    },
    ...extra
  };
}

test('il feed GTFS-RT si aggancia alla tappa per stazione e orario', async () => {
  global.fetch = async (url) => ({
    ok: true,
    json: async () => (String(url).includes('treni-rt') ? MAPPA : feed([
      corsa('REG 1234', 2, 32, 240)
    ]))
  });
  TL.dimentica();
  await TL.prepara();

  const elenco = TL.indice(feed([corsa('REG 1234', 2, 32, 240)]));
  const trovato = TL.trova(elenco, {
    tipo: 1, da: 'TRN001', a: 'TRN010', partenza: 8 * 3600
  });
  assert.equal(trovato.corsa, 'REG 1234');
  assert.equal(trovato.partenza, 240);
  // Il ritardo all'arrivo è quello della fermata di discesa, non della salita.
  assert.equal(trovato.arrivo, 300);
  assert.equal(trovato.cancellata, false);

  // Stessa rotta ma un altro treno, 10 minuti dopo: non è quello della tappa.
  assert.equal(TL.trova(elenco, {
    tipo: 2, da: 'TRN001', a: 'TRN010', partenza: 8 * 3600 + 600
  }), null);
  // Stazione non mappata: nessun dato, nessun ritardo inventato.
  assert.equal(TL.trova(elenco, {
    tipo: 1, da: 'TRN999', a: 'TRN010', partenza: 8 * 3600
  }), null);
});

test('una corsa cancellata si riconosce e non diventa un ritardo', async () => {
  await TL.prepara();
  const cancellata = corsa('REG 9', 10, 40, 0);
  cancellata.tripUpdate.stopTimeUpdate[0].scheduleRelationship = 'CANCELED';
  const elenco = TL.indice(feed([cancellata]));
  const trovato = TL.trova(elenco, {
    tipo: 1, da: 'TRN001', a: 'TRN010', partenza: 8 * 3600 + 480
  });
  assert.equal(trovato.cancellata, true);
  assert.equal(trovato.partenza, 0);
});

test('una cancellazione senza fermate resta nell’indice e si aggancia al trip_id noto', async () => {
  await TL.prepara();
  const id = '10083_0_1-17821-12BC-0083';
  const elenco = TL.indice(feed([{
    id: 'trip-' + id,
    tripUpdate: {
      trip: { tripId: id, routeId: '10083_x', startDate: '20261220', scheduleRelationship: 'CANCELED' }
    }
  }]));
  assert.equal(elenco.length, 1);
  assert.equal(elenco[0].id, id);
  assert.equal(elenco[0].cancellata, true);
  assert.equal(elenco[0].fermate.length, 0);
  assert.equal(elenco[0].numero, '10083');

  const tappa = { tipo: 1, da: 'TRN001', a: 'TRN010', partenza: 8 * 3600, corsaId: id };
  const trovato = TL.trova(elenco, tappa);
  assert.ok(trovato);
  assert.equal(trovato.cancellata, true);
  assert.equal(trovato.corsa, id);
  assert.equal(trovato.partenza, 0);
  assert.equal(trovato.arrivo, 0);

  // Lo stesso treno con un hash di variante diverso resta riconoscibile.
  const variante = TL.indice(feed([{
    id: 'trip-10083_0_1-17821-ZZZZ-0083',
    tripUpdate: {
      trip: { tripId: '10083_0_1-17821-ZZZZ-0083', scheduleRelationship: 'CANCELED' }
    }
  }]));
  const conVariante = TL.trova(variante, tappa);
  assert.ok(conVariante);
  assert.equal(conVariante.cancellata, true);
});

test('una cancellazione senza fermate si riconosce dall’indice statico delle corse', async () => {
  const indice = {
    servizi: [[127, 20260101, 20261231]],
    eccezioni: {},
    corse: { '05043|05054': [[8 * 3600, 8 * 3600 + 1800, '10083_0_1-17821_1-17821', 0]] }
  };
  const id = '10083_0_1-17821-12BC-0083';
  const entita = {
    id: 'trip-' + id,
    tripUpdate: { trip: { tripId: id, scheduleRelationship: 'CANCELED' } }
  };
  await TL.prepara();
  const elenco = TL.indice(feed([entita]));
  const tappa = {
    tipo: 1, da: 'TRN001', a: 'TRN010',
    partenza: 8 * 3600, arrivo: 8 * 3600 + 1800, giorno: '2026-11-29'
  };
  const trovato = TL.trova(elenco, tappa, indice);
  assert.ok(trovato);
  assert.equal(trovato.cancellata, true);
  assert.equal(trovato.corsa, id);

  const originale = global.fetch;
  const urls = [];
  global.fetch = async (url) => {
    const testo = String(url);
    urls.push(testo);
    const corpo = testo.includes('treni-rt') ? MAPPA
      : (testo.includes('treni-corse') ? indice : feed([entita]));
    return { ok: true, json: async () => corpo };
  };
  TL.dimentica();
  try {
    const viaPerTappa = await TL.perTappa(tappa);
    assert.ok(viaPerTappa);
    assert.equal(viaPerTappa.cancellata, true);
    assert.ok(urls.some((u) => u.includes('treni-corse')));
  } finally {
    global.fetch = originale;
    TL.dimentica();
  }
});

test('una corsa da cancellata torna programmata senza restare cancellata', async () => {
  await TL.prepara();
  const id = '10083_0_1-17821-12BC-0083';
  const cancellata = {
    id: 'trip-' + id,
    tripUpdate: { trip: { tripId: id, scheduleRelationship: 'CANCELED' } }
  };
  const programmata = corsa(id, 0, 30, 120);
  const tappa = { tipo: 1, da: 'TRN001', a: 'TRN010', partenza: 8 * 3600 };
  const prima = TL.indice(feed([cancellata]));
  const conId = TL.trova(prima, Object.assign({}, tappa, { corsaId: id }));
  assert.ok(conId);
  assert.equal(conId.cancellata, true);

  const dopoLista = TL.indice(feed([programmata]));
  assert.equal(dopoLista.length, 1);
  assert.equal(dopoLista[0].cancellata, false);
  assert.equal(dopoLista[0].fermate.length, 2);
  const dopo = TL.trova(dopoLista, Object.assign({}, tappa, { corsaId: id }));
  assert.ok(dopo);
  assert.equal(dopo.cancellata, false);
  assert.equal(dopo.corsa, id);
  assert.equal(dopo.partenza, 120);
  assert.equal(dopo.arrivo, 180);

  const doppia = TL.indice(feed([cancellata, programmata]));
  assert.equal(doppia.length, 1);
  assert.equal(doppia[0].cancellata, false);
});

test('TreniLive usa ViaggiaTreno dal Worker e non ripiega su BusOne', async () => {
  const originale = global.fetch;
  const urls = [];
  global.fetch = async (url) => {
    const testo = String(url);
    urls.push(testo);
    if (testo.includes('treni-rt')) return { ok: true, json: async () => MAPPA };
    if (testo.includes('/treni-corsa')) {
      return {
        ok: true,
        json: async () => ({
          ok: true,
          corsa: {
            id: '3970',
            numero: '3970',
            fermate: [
              { rf: '05043', orario: 8 * 3600, orarioArrivo: null,
                ritardoPartenza: 240, ritardoArrivo: 0, cancellata: false },
              { rf: '05054', orario: 8 * 3600 + 30 * 60, orarioArrivo: 8 * 3600 + 29 * 60,
                ritardoPartenza: 300, ritardoArrivo: 360, cancellata: false }
            ]
          }
        })
      };
    }
    if (testo.includes('trip-updates')) throw new Error('BusOne non deve essere chiamato');
    return { ok: false, status: 404, json: async () => ({}) };
  };
  TL.dimentica();
  try {
    const tappa = { tipo: 1, da: 'TRN001', a: 'TRN010', partenza: 8 * 3600, linea: 'REG' };
    const trovato = await TL.perTappa(tappa);
    assert.ok(trovato);
    assert.equal(trovato.fonte, 'viaggiatreno');
    assert.equal(trovato.corsa, '3970');
    assert.equal(trovato.partenza, 240);
    assert.equal(trovato.arrivo, 360);
    const richiesta = urls.find((u) => u.includes('/treni-corsa'));
    assert.match(richiesta, /da=S05043/);
    assert.match(richiesta, /arrivo=S05054/);
    assert.match(richiesta, /partenza=28800/);
    assert.match(richiesta, /linea=REG/);
    assert.equal(urls.some((u) => u.includes('trip-updates')), false);

    // Un corsaId BusOne rimasto da un giro precedente non scarta il treno
    // ViaggiaTreno, che ha un id numerico diverso dal trip_id del feed.
    const stale = await TL.perTappa(Object.assign({}, tappa, {
      corsaId: '10083_0_1-17821-12BC-0083'
    }));
    assert.ok(stale);
    assert.equal(stale.fonte, 'viaggiatreno');
    assert.equal(urls.some((u) => u.includes('trip-updates')), false);
  } finally {
    global.fetch = originale;
    TL.dimentica();
  }
});
