'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const TS = require('../treni-stazione.js');

const MAPPA = {
  fermate: {
    TRN001: { rf: '05043', nome: 'Bologna C.le/AV', m: 0 },
    TRN010: { rf: '05054', nome: 'Imola', m: 0 },
    TRN999: { rf: '', nome: 'Senza codice', m: 0 }
  }
};

function ep(ore, minuti) {
  return new Date(2026, 11, 19, ore, minuti, 0).getTime();
}

test('il codice ViaggiaTreno si ricava dal codice RF della stazione', async () => {
  global.fetch = async () => ({ ok: true, json: async () => MAPPA });
  TS.dimentica();
  await TS.prepara();
  assert.equal(TS.codice('TRN001'), 'S05043');
  assert.equal(TS.codice('TRN010'), 'S05054');
  assert.equal(TS.codice('TRN999'), null);
  assert.equal(TS.codice('TRN404'), null);
});

test('il tabellone arriva dal Worker, si mette in cache e non inventa nulla', async () => {
  const chiamate = [];
  global.fetch = async (url) => {
    const testo = String(url);
    chiamate.push(testo);
    if (testo.includes('treni-rt')) return { ok: true, json: async () => MAPPA };
    return {
      ok: true,
      json: async () => ({
        ok: true,
        stazione: 'S05043',
        treni: [
          { categoria: 'REG', destinazione: 'PORRETTA  TERME', orario: ep(8, 10), ritardo: 0, cancellato: false },
          { categoria: 'FR', destinazione: 'ROMA TERMINI', orario: ep(8, 20), ritardo: 5, cancellato: false }
        ]
      })
    };
  };
  try {
    TS.dimentica();
    const treni = await TS.perFermata('TRN001');
    assert.equal(treni.length, 2);
    assert.equal(treni[0].destinazione, 'PORRETTA TERME');
    assert.equal(treni[1].ritardo, 5);
    const richiesta = chiamate.find((url) => url.includes('treni-stazione'));
    assert.match(richiesta, /\/treni-stazione\?stazione=S05043$/);
    assert.equal(TS.dati('TRN001').length, 2);
    // Seconda lettura entro 45 s: nessuna nuova richiesta di rete.
    const prima = chiamate.length;
    await TS.perFermata('TRN001');
    assert.equal(chiamate.length, prima);
    // Fermata senza codice RF: nessuna richiesta al Worker.
    assert.equal(await TS.perFermata('TRN999'), null);
    assert.equal(chiamate.length, prima);
    assert.equal(TS.dati('TRN999'), null);
  } finally {
    TS.dimentica();
  }
});

test('senza Worker il tabellone non c’è e l’app resta sugli orari GTFS', async () => {
  global.fetch = async (url) => {
    const testo = String(url);
    if (testo.includes('treni-rt')) return { ok: true, json: async () => MAPPA };
    return { ok: false, status: 502, json: async () => ({ errore: 'viaggiatreno' }) };
  };
  TS.dimentica();
  assert.equal(await TS.perFermata('TRN001'), null);
  assert.equal(TS.dati('TRN001'), null);
  // Anche una risposta malformata non diventa un tabellone vuoto.
  global.fetch = async (url) => {
    const testo = String(url);
    if (testo.includes('treni-rt')) return { ok: true, json: async () => MAPPA };
    return { ok: true, json: async () => ({ ok: true, treni: 'rotta' }) };
  };
  TS.dimentica();
  assert.equal(await TS.perFermata('TRN010'), null);
  TS.dimentica();
});

test('ViaggiaTreno sostituisce i regionali nella finestra e aggiunge le altre categorie', () => {
  const programmati = [
    { linea: 'REG', ora: '07:00', destinazione: 'Porretta Terme' },
    { linea: 'REG', ora: '07:10', destinazione: 'Verona' },
    { linea: 'MEX', ora: '07:05', destinazione: 'Bologna Aeroporto' },
    { linea: 'REG', ora: '09:30', destinazione: 'Milano' },
    { linea: 'RV', ora: '09:45', destinazione: 'Venezia' }
  ];
  const treniVT = [
    { categoria: 'REG', destinazione: 'PORRETTA  TERME', orario: ep(7, 0), ritardo: 0, cancellato: false },
    { categoria: 'REG', destinazione: 'VERONA PORTA NUOVA', orario: ep(7, 10), ritardo: 5, cancellato: false },
    { categoria: 'REG', destinazione: 'VENEZIA S.LUCIA', orario: ep(7, 10), ritardo: 0, cancellato: false },
    { categoria: 'FR', destinazione: 'ROMA TERMINI', orario: ep(7, 12), ritardo: 0, cancellato: false },
    { categoria: 'REG', destinazione: 'ANCONA', orario: ep(7, 20), ritardo: 0, cancellato: true }
  ];
  const esito = TS.unisci(programmati, treniVT, 6 * 60 + 55);
  // Restano il people mover e le corse fuori dalla finestra del tabellone.
  assert.deepEqual(esito.programmati.map((v) => v.linea + ' ' + v.ora), ['MEX 07:05', 'REG 09:30', 'RV 09:45']);
  // Le due corse REG delle 07:10 restano distinte; il ritardo sposta l'orario.
  // La cancellata resta come riga soppressa: non sparisce dal tabellone.
  assert.equal(esito.treni.length, 5);
  const verona = esito.treni.find((v) => v.destinazione === 'Verona Porta Nuova');
  assert.equal(verona.ora, '07:15');
  assert.equal(verona.minuti, 20);
  assert.equal(verona.tipo, 'live');
  assert.equal(verona.ritardo, 5);
  const venezia = esito.treni.find((v) => v.destinazione === 'Venezia S.Lucia');
  assert.equal(venezia.ora, '07:10');
  const roma = esito.treni.find((v) => v.linea === 'FR');
  assert.equal(roma.destinazione, 'Roma Termini');
  assert.equal(roma.minuti, 17);
  // La corsa cancellata esplicita resta, dichiarata soppressa.
  const ancona = esito.treni.find((v) => v.destinazione === 'Ancona');
  assert.ok(ancona);
  assert.equal(ancona.cancellato, true);
  assert.equal(ancona.stato, 'soppresso');
  // Una corsa già partita (qui 06:55 con adesso 07:20) viene scartata.
  const tardi = TS.unisci([], [
    { categoria: 'REG', destinazione: 'IMOLA', orario: ep(6, 55), ritardo: 0, cancellato: false },
    { categoria: 'REG', destinazione: 'FIRENZE', orario: ep(7, 30), ritardo: 0, cancellato: false }
  ], 7 * 60 + 20);
  assert.deepEqual(tardi.treni.map((v) => v.destinazione), ['Firenze']);
  // Senza tabellone (o tabellone non valido) non si tocca il GTFS.
  assert.deepEqual(TS.unisci(programmati, [], 400), { programmati: programmati, treni: [] });
  assert.deepEqual(TS.unisci(programmati, null, 400), { programmati: programmati, treni: [] });
});

test('l’elenco finale unisce modulo e tabellone ordinando per attesa', () => {
  const uniti = [
    { linea: 'MEX', ora: '08:05', minuti: 30, tipo: 'orario', destinazione: 'Bologna Aeroporto' },
    { linea: 'REG', ora: '09:30', minuti: -5, tipo: 'orario', destinazione: 'Milano' }
  ];
  const treni = [
    { linea: 'REG', ora: '07:35', minuti: 10, tipo: 'live', destinazione: 'Porretta Terme' },
    { linea: 'FR', ora: '07:50', minuti: 25, tipo: 'live', destinazione: 'Roma Termini' }
  ];
  const elenco = TS.combina(uniti, treni);
  assert.deepEqual(elenco.map((v) => v.linea + ' ' + v.ora), ['REG 07:35', 'FR 07:50', 'MEX 08:05']);
  assert.equal(elenco[0].tipo, 'live');
});

test('i nomi ViaggiaTreno diventano leggibili senza toccare quelli già misti', () => {
  assert.equal(TS.nomeDestinazione('MILANO CENTRALE'), 'Milano Centrale');
  assert.equal(TS.nomeDestinazione('S.PIETRO IN CASALE'), 'S.Pietro in Casale');
  assert.equal(TS.nomeDestinazione('PORRETTA  TERME'), 'Porretta Terme');
  assert.equal(TS.nomeDestinazione('VENEZIA S.LUCIA'), 'Venezia S.Lucia');
  assert.equal(TS.nomeDestinazione('S.BENEDETTO SAMBRO-CASTIGLIONE PEPOLI'), 'S.Benedetto Sambro-Castiglione Pepoli');
  assert.equal(TS.nomeDestinazione('LECCE'), 'Lecce');
  assert.equal(TS.nomeDestinazione('Già Scritto Così'), 'Già Scritto Così');
  assert.equal(TS.nomeDestinazione(''), '');
});

test('il Worker espone /treni-stazione con validazione, normalizzazione e cache', async () => {
  const modulo = await import('../push/worker.js');
  const Worker = modulo.default;
  const chiamate = [];
  const fetchOriginale = global.fetch;
  modulo.svuotaCache();
  global.fetch = async (url, init) => {
    chiamate.push({ url: String(url), init: init || {} });
    return new Response(JSON.stringify([
      { numeroTreno: 9401, categoria: '', categoriaDescrizione: ' FR', compNumeroTreno: ' FR 9401',
        destinazione: 'ROMA TERMINI', orarioPartenza: ep(8, 0), ritardo: 5, provvedimento: 0 },
      { numeroTreno: 1234, categoria: 'REG', destinazione: 'IMOLA',
        orarioPartenza: ep(8, 10), ritardo: -2, provvedimento: 0 },
      { numeroTreno: 77, categoria: 'REG', destinazione: 'ANCONA',
        orarioPartenza: ep(8, 20), ritardo: 0, provvedimento: 1 },
      { numeroTreno: 88, categoria: 'REG', destinazione: '', orarioPartenza: ep(8, 30) }
    ]), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  try {
    const risposta = await Worker.fetch(
      new Request('https://worker.example/treni-stazione?stazione=S05043'),
      { ORIGIN: '' }
    );
    assert.equal(risposta.status, 200);
    const corpo = await risposta.json();
    assert.equal(corpo.ok, true);
    assert.equal(corpo.stazione, 'S05043');
    assert.deepEqual(corpo.treni, [
      { categoria: 'FR', destinazione: 'ROMA TERMINI', orario: ep(8, 0), ritardo: 5, cancellato: false },
      { categoria: 'REG', destinazione: 'IMOLA', orario: ep(8, 10), ritardo: 0, cancellato: false },
      { categoria: 'REG', destinazione: 'ANCONA', orario: ep(8, 20), ritardo: 0, cancellato: true }
    ]);
    assert.match(chiamate[0].url, /^http:\/\/www\.viaggiatreno\.it\/infomobilita\/resteasy\/viaggiatreno\/partenze\/S05043\//);
    assert.match(String(chiamate[0].init.headers['user-agent']), /Mozilla\/5\.0/);
    // Seconda richiesta entro 30 s: risponde la cache del Worker.
    const seconda = await Worker.fetch(
      new Request('https://worker.example/treni-stazione?stazione=S05043'),
      { ORIGIN: '' }
    );
    assert.equal((await seconda.json()).treni.length, 3);
    assert.equal(chiamate.length, 1);
  } finally {
    global.fetch = fetchOriginale;
    modulo.svuotaCache();
  }
});

test('il Worker rifiuta stazioni non valide e risponde 502 se ViaggiaTreno non risponde', async () => {
  const modulo = await import('../push/worker.js');
  const Worker = modulo.default;
  const fetchOriginale = global.fetch;
  let chiamate = 0;
  global.fetch = async () => {
    chiamate += 1;
    return new Response('', { status: 500 });
  };
  try {
    const brutta = await Worker.fetch(
      new Request('https://worker.example/treni-stazione?stazione=S05043%2F..%2FandamentoTreno'),
      { ORIGIN: '' }
    );
    assert.equal(brutta.status, 400);
    assert.equal(chiamate, 0);
    const rotta = await Worker.fetch(
      new Request('https://worker.example/treni-stazione?stazione=S99994'),
      { ORIGIN: '' }
    );
    assert.equal(rotta.status, 502);
    assert.equal(chiamate, 1);
    const metodo = await Worker.fetch(
      new Request('https://worker.example/treni-stazione?stazione=S05043', { method: 'POST' }),
      { ORIGIN: '' }
    );
    assert.equal(metodo.status, 405);
  } finally {
    global.fetch = fetchOriginale;
    modulo.svuotaCache();
  }
});
