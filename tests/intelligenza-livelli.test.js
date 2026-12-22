'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const I = require('../intelligenza.js');

test('lo storico ripiega sul giorno e poi sulla linea, non su una sola osservazione', () => {
  const elenco = [
    { linea: '25', giorno: 6, ora: 9, ritardo: 600 },
    { linea: '25', giorno: 6, ora: 12, ritardo: 60 },
    { linea: '25', giorno: 6, ora: 15, ritardo: 60 },
    { linea: '25', giorno: 6, ora: 18, ritardo: 60 },
    { linea: '25', giorno: 6, ora: 21, ritardo: 60 },
    { linea: '25', giorno: 3, ora: 9, ritardo: 60 },
    { linea: '25', giorno: 4, ora: 9, ritardo: 60 }
  ];
  const fascia = I.statisticheLinea(elenco, '25', 6, 9);
  assert.equal(fascia.livello, 'giorno');
  assert.equal(fascia.mediana, 60);
  assert.equal(fascia.n, 5);
  // Con abbastanza dati della stessa fascia si usa il livello più preciso.
  const piena = elenco.concat([1, 2, 3, 4].map((g) => ({ linea: '25', giorno: 6, ora: 9, ritardo: 600 + g })));
  const precisa = I.statisticheLinea(piena, '25', 6, 9);
  assert.equal(precisa.livello, 'fascia');
  assert.ok(precisa.mediana >= 600);
});

test('la probabilità di cambio usa la distribuzione osservata', () => {
  const p = I.probabilitaCambio(120, { distribuzione: [0, 30, 60, 300, 600] });
  assert.ok(p > 0.35 && p < 0.5, 'p ' + p);
  assert.ok(p < I.probabilitaCambio(90));
  const bassa = I.probabilitaCambio(120, { distribuzione: [0, 30, 60] });
  assert.ok(bassa < p);
});

test('il margine di accessibilità live allarga il rischio del cambio', () => {
  const senza = I.rischioCambi([
    { arrivo: 1000, ritardoLive: 0 },
    { partenza: 1200 }
  ]);
  assert.equal(senza.length, 0);
  const con = I.rischioCambi([
    { arrivo: 1000, ritardoLive: 0, margineAccessibilita: 120 },
    { partenza: 1200 }
  ]);
  assert.equal(con.length, 1);
  assert.match(con[0].motivo, /accessibilità/);
  assert.equal(con[0].margineAccessibilita, 120);
});

test('propagaRitardi porta il ritardo a destinazione con recupero e dato di discesa', () => {
  const tappe = [
    { arrivo: 1000, partenza: 900, linea: '13' },
    { arrivo: 1500, partenza: 1400, linea: '14' }
  ];
  const esito = I.propagaRitardi(tappe, [600], {});
  assert.equal(esito[0].ritardoPartenza, 600);
  assert.equal(esito[0].ritardoArrivo, 570);
  assert.equal(esito[0].arrivoStimato, 1570);
  assert.equal(esito[0].stato, 'live');
  const conDiscesa = I.propagaRitardi(tappe, [600], { ritardiArrivo: [120] });
  assert.equal(conDiscesa[0].ritardoArrivo, 120);
  assert.equal(conDiscesa[0].arrivoStimato, 1120);
});

test('il tetto per linea non cancella le altre linee', () => {
  let elenco = [];
  const adesso = 1000000000;
  for (let i = 0; i < 510; i += 1) {
    elenco = I.registraOsservazione(elenco, { linea: '20', giorno: 3, ora: 8, ritardo: 60 }, adesso + i);
  }
  for (let i = 0; i < 10; i += 1) {
    elenco = I.registraOsservazione(elenco, { linea: '30', giorno: 3, ora: 8, ritardo: 120 }, adesso + i);
  }
  const venti = elenco.filter((o) => o.linea === '20').length;
  const trenta = elenco.filter((o) => o.linea === '30').length;
  assert.ok(venti <= 500);
  assert.equal(trenta, 10);
});

test('la memoria direzionale separa le due direzioni della stessa linea', () => {
  const elenco = [];
  for (let i = 0; i < 5; i += 1) elenco.push({ linea: '25', direzione: 'A', giorno: 6, ora: 9, ritardo: 600 });
  for (let i = 0; i < 5; i += 1) elenco.push({ linea: '25', direzione: 'B', giorno: 6, ora: 9, ritardo: 60 });
  const a = I.statisticheLinea(elenco, '25', 6, 9, { direzione: 'A' });
  const b = I.statisticheLinea(elenco, '25', 6, 9, { direzione: 'B' });
  assert.equal(a.mediana, 600);
  assert.equal(a.livello, 'direzione');
  assert.equal(b.mediana, 60);
  const mista = I.statisticheLinea(elenco, '25', 6, 9, { direzione: 'C' });
  assert.equal(mista.livello, 'giorno');
  assert.equal(mista.n, 10);
  assert.equal(mista.mediana, 330);
});

test('il giudizio di affidabilità usa la direzione quando c’è', () => {
  const elenco = [];
  for (let i = 0; i < 5; i += 1) elenco.push({ linea: '25', direzione: 'A', giorno: 6, ora: 9, ritardo: 60 });
  for (let i = 0; i < 5; i += 1) elenco.push({ linea: '25', direzione: 'B', giorno: 6, ora: 9, ritardo: 600 });
  const tappe = [{ tipo: 3, linea: '25', partenza: 9 * 3600, direzione: 'A' }];
  assert.equal(I.giudizioAffidabilita(elenco, tappe, 6).testo, 'Di solito in orario');
});

test('l’uscita consigliata parte dal live, poi dallo storico con prudenza', () => {
  const base = { partenza: 28800, cammino: 300 };
  const tardi = I.pianoUscita(Object.assign({}, base, { ritardoLive: 240 }));
  assert.equal(tardi.minuti, 2);
  assert.equal(tardi.prima, false);
  assert.equal(tardi.uscita, 28620);
  assert.equal(tardi.fonte, 'live');
  const puntuale = I.pianoUscita(Object.assign({}, base, { ritardoLive: 0 }));
  assert.equal(puntuale.minuti, -2);
  assert.equal(puntuale.prima, true);
  assert.equal(puntuale.uscita, 28380);
  const storico = I.pianoUscita(Object.assign({}, base, {
    statistiche: { n: 5, mediana: 300, mad: 60, affidabilita: 0.75 }
  }));
  assert.equal(storico.minuti, 2);
  assert.equal(storico.fonte, 'storico');
  assert.equal(I.pianoUscita(base), null);
  assert.equal(I.pianoUscita(Object.assign({}, base, {
    statistiche: { n: 2, mediana: 300, mad: 60 }
  })), null);
});

test('la previsione d’arrivo dichiara banda e fiducia senza inventare dati', () => {
  const live = I.previsioneViaggio({
    arrivo: 36000, ritardo: 120,
    tappe: [{ ritardoLive: 60, confidenzaStima: 0.9 }, { ritardoLive: 120, confidenzaStima: 0.85 }]
  });
  assert.equal(live.fonte, 'live');
  assert.equal(live.centro, 36120);
  assert.ok(live.basso < live.centro && live.alto > live.centro);
  assert.equal(live.livello, 'alta');
  const misto = I.previsioneViaggio({
    arrivo: 36000, ritardo: 60, rischi: 1,
    tappe: [{ ritardoLive: 60, confidenzaStima: 0.85 }, { ritardoPrevisto: 180, madStorico: 120 }]
  });
  assert.equal(misto.fonte, 'misto');
  assert.ok(misto.larghezza > live.larghezza);
  const storico = I.previsioneViaggio({
    arrivo: 36000, ritardo: 180, affidabilitaStorica: 0.8,
    tappe: [{ ritardoPrevisto: 180, madStorico: 600 }]
  });
  assert.equal(storico.fonte, 'storico');
  assert.equal(storico.livello, 'media');
  assert.ok(storico.larghezza >= 600);
  assert.equal(I.previsioneViaggio({ arrivo: 36000, tappe: [{ linea: '25' }] }), null);
  assert.equal(I.previsioneViaggio({ arrivo: 36000, tappe: [] }), null);
});

test('il piano B compare solo se la scelta ha un rischio e l’alternativa lo riduce', () => {
  const scelta = { tappe: [{ linea: '25' }], rischi: [{ motivo: 'cambio stretto' }], punteggio: { costoCombinato: 2000 } };
  const buona = { tappe: [{ linea: '27' }], rischi: [], punteggio: { costoCombinato: 2150 } };
  const rischiosa = { tappe: [{ linea: '30' }], rischi: [{ motivo: 'cambio stretto' }], punteggio: { costoCombinato: 1500 } };
  const esito = I.pianoRiserva(scelta, [rischiosa, scelta, buona]);
  assert.equal(esito.indice, 2);
  assert.equal(esito.opzione, buona);
  assert.equal(esito.minuti, 3);
  assert.equal(I.pianoRiserva(buona, [scelta, buona, rischiosa]), null);
  const troppoCara = { tappe: [{ linea: '27' }], rischi: [], punteggio: { costoCombinato: 3000 } };
  assert.equal(I.pianoRiserva(scelta, [scelta, troppoCara]), null);
});
