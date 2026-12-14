'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Vista = require('../vista-percorso');

function corsa(extra) {
  return Object.assign({
    linea: 'RV',
    tipo: 2,
    da: 'TRN001',
    a: 'TRN010',
    partenza: 16 * 3600 + 34 * 60,
    arrivo: 16 * 3600 + 54 * 60,
    fermate: 1,
    camminoPrima: null,
    attesa: 0
  }, extra);
}

function viaggio(extra, tappa) {
  return Object.assign({
    camminoIniziale: 0,
    camminoFinale: 0,
    partenza: 16 * 3600 + 34 * 60,
    arrivo: 16 * 3600 + 54 * 60,
    cambi: 0,
    tappe: [tappa || corsa()]
  }, extra);
}

function render(e) {
  return Vista.esito({
    stato: 'ok',
    esito: e,
    opzioni: [e],
    modo: 'partenza',
    aperto: 0
  }, (id) => id);
}

test('un treno mostra “Treno”, non “1 fermata”', () => {
  const html = render(viaggio());
  assert.match(html, /Treno · 20 min/);
  assert.doesNotMatch(html, /1 fermata/);
  assert.match(html, /16:34/);
  assert.match(html, /16:54/);
  assert.match(html, /RV/);
});

test('il people mover MEX si chiama People mover, non Treno', () => {
  const html = render(viaggio({}, corsa({ linea: 'MEX', tipo: 2, da: 'TRN001', a: 'TRN044' })));
  assert.match(html, /People mover · 20 min/);
  assert.doesNotMatch(html, /Treno · 20 min/);
  assert.match(html, /MEX/);
});

test('un bus continua a mostrare il numero di fermate', () => {
  const html = render(viaggio({}, corsa({ linea: '20', tipo: 3, fermate: 1 })));
  assert.match(html, /1 fermata/);
  assert.doesNotMatch(html, /Treno · /);
});

test('il dettaglio non propone più la segnalazione controllore', () => {
  const html = render(viaggio({}, corsa({ linea: '20', tipo: 3, fermate: 3 })));
  assert.doesNotMatch(html, /data-controllore/i);
  assert.doesNotMatch(html, /Ho visto il controllore/i);
});

test('tempi a piedi e totale porta-a-porta', () => {
  const e = viaggio({
    camminoIniziale: 8 * 60,
    camminoFinale: 5 * 60,
    partenza: 8 * 3600 + 10 * 60,
    arrivo: 9 * 3600
  }, corsa({
    linea: '20',
    tipo: 3,
    partenza: 8 * 3600 + 10 * 60,
    arrivo: 9 * 3600,
    fermate: 3
  }));
  const html = render(e);
  assert.match(html, /A piedi <b>8 min<\/b>/);
  assert.match(html, /A piedi <b>5 min<\/b> fino a destinazione/);
  // Si esce di casa alle 08:02 (bus alle 08:10 meno 8 min) e si arriva alle 09:05.
  assert.match(html, /08:02/);
  assert.match(html, /09:05/);
  // Oltre l'ora il totale passa a ore e minuti, non resta «63 min».
  assert.match(html, /1h e 3min/);
  assert.doesNotMatch(html, /63 min/);
});

test('nomi e linee vengono sempre escapati', () => {
  const html = render(viaggio({}, corsa({ linea: '<script>', da: '<partenza>', a: '&arrivo' })));
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /&lt;partenza&gt;/);
  assert.match(html, /&amp;arrivo/);
});

test('l’opzione compatta elenca le linee e i minuti a piedi una sola volta', () => {
  const e = viaggio({
    camminoIniziale: 5 * 60,
    camminoFinale: 4 * 60,
    tappe: [corsa({ linea: '20', tipo: 3, fermate: 4 })]
  });
  const html = render(e);
  const testa = html.slice(0, html.indexOf('opzione-corpo'));
  assert.match(testa, /opzione-linea[^>]*>20</);
  // I minuti a piedi stanno solo nel riepilogo, senza badge ripetuti.
  assert.match(testa, /9 min a piedi/);
  assert.doesNotMatch(testa, /opzione-piedi/);
  assert.equal(testa.match(/9 min a piedi/g).length, 1);
});

test('bus + treno restano distinti nella sequenza dei modi', () => {
  const e = viaggio({
    camminoIniziale: 2 * 60,
    camminoFinale: 3 * 60,
    tappe: [
      corsa({ linea: '27', tipo: 3, da: 'A', a: 'B', fermate: 5 }),
      corsa({ linea: 'REG', tipo: 2, da: 'B', a: 'C', camminoPrima: { da: 'B', secondi: 60 } })
    ]
  });
  const html = render(e);
  assert.match(html, /opzione-linea[^>]*>27</);
  assert.match(html, /opzione-linea treno[^>]*>REG</);
  assert.ok(html.indexOf('>27<') < html.indexOf('>REG<'));
});

test('orari oltre 24 ore vengono mostrati sul quadrante 00–23', () => {
  const html = render(viaggio({
    partenza: 88200,
    arrivo: 88800,
    tappe: [corsa({ partenza: 88200, arrivo: 88800 })]
  }));
  assert.match(html, /00:30/);
  assert.match(html, /00:40/);
});

test('messaggi per stazione senza orari, nessun viaggio e percorso a piedi', () => {
  const senzaOrari = Vista.esito({ stato: 'messaggio', esito: { errore: 'senza-orari' } }, (id) => id);
  assert.match(senzaOrari, /Nessuna fermata con orari entro 10 min a piedi/);

  const nessuno = Vista.esito({ stato: 'nessuno', modo: 'partenza' }, (id) => id);
  assert.match(nessuno, /Nessun viaggio a quest'ora/);

  const piedi = Vista.esito({ stato: 'piedi', piedi: { metri: 326, minuti: 6 } }, (id) => id);
  assert.match(piedi, /326 m/);
  assert.match(piedi, /6 min/);
});

test('controlli data e ora cambiano etichetta in modalità arrivo', () => {
  const partenza = Vista.controlli('2026-11-23', '08:00', 'partenza');
  assert.match(partenza, /Parti alle/);
  assert.match(partenza, /Adesso/);
  const arrivo = Vista.controlli('2026-11-23', '08:00', 'arrivo');
  assert.match(arrivo, /Arriva entro/);
  assert.match(arrivo, /Tra 1 ora/);
});

test('il percorso calcolato offre il pulsante per avviare la navigazione', () => {
  const html = render(viaggio());
  assert.match(html, /data-azione="avvia-navigazione"/);
  assert.match(html, /Avvia navigazione/);
  // Anche un tragitto tutto a piedi si può seguire sulla mappa.
  const piedi = Vista.esito({ stato: 'piedi', piedi: { metri: 326, minuti: 6 } }, (id) => id);
  assert.match(piedi, /data-azione="avvia-navigazione"/);
});

test('il percorso riserva un riquadro all’orario reale', () => {
  const html = render(viaggio());
  // Il riquadro nasce vuoto e nascosto: lo riempie l'app con il passaggio
  // reale del primo bus, quando TPER lo fornisce.
  assert.match(html, /id="live-percorso" hidden/);
  // Niente spiegazioni sotto la scheda: la riga «Orari programmati…» è stata
  // tolta per lasciare parlare i dati.
  assert.doesNotMatch(html, /Orari programmati;/);
});

test('gli arrivi uniscono tempo reale e orari programmati in un solo elenco', () => {
  const adesso = 8 * 60;   // 08:00
  const uniti = Vista.arriviUniti(
    [{ linea: '20', ora: '08:10', tipo: 'live', bus: '4412' }],
    [
      { linea: '19', ora: '08:32', destinazione: 'Casteldebole' },
      { linea: '20', ora: '08:10', destinazione: 'Normandia' },
      { linea: '23', ora: '08:50', destinazione: 'Normandia' }
    ],
    adesso
  );
  // Un solo elenco, in ordine di quanto manca: 10, 32, 50 minuti.
  assert.deepEqual(uniti.map((v) => v.linea + '@' + v.ora), ['20@08:10', '19@08:32', '23@08:50']);
  assert.deepEqual(uniti.map((v) => v.minuti), [10, 32, 50]);
  // La stessa corsa da due fonti resta una: vince quella con il bus reale,
  // e la direzione arriva comunque dal GTFS.
  assert.equal(uniti[0].tipo, 'live');
  assert.equal(uniti[0].bus, '4412');
  assert.equal(uniti[0].destinazione, 'Normandia');
  assert.equal(uniti[1].tipo, 'orario');
});

test('una corsa live in anticipo prende il capolinea dalla corsa programmata vicina', () => {
  // HelloBus dice 13 min, il GTFS ha la stessa linea a 20 min: è lo stesso bus
  // in anticipo, quindi resta una riga sola con il capolinea «Pilastro».
  const uniti = Vista.arriviUniti(
    [{ linea: '20', ora: '08:13', tipo: 'live', bus: '5554' }],
    [{ linea: '20', ora: '08:20', destinazione: 'Pilastro' }],
    8 * 60
  );
  assert.equal(uniti.length, 1);
  assert.equal(uniti[0].tipo, 'live');
  assert.equal(uniti[0].ora, '08:13');
  assert.equal(uniti[0].destinazione, 'Pilastro');
});

test('il bus successivo resta anche se quello prima è in ritardo', () => {
  // Live alle 08:17: è la corsa delle 08:10 in ritardo, non quella delle 08:22.
  const uniti = Vista.arriviUniti(
    [{ linea: '20', ora: '08:17', tipo: 'live', bus: '4412' }],
    [
      { linea: '20', ora: '08:10', destinazione: 'Normandia' },
      { linea: '20', ora: '08:22', destinazione: 'Normandia' }
    ],
    8 * 60
  );
  assert.deepEqual(uniti.map((v) => v.ora), ['08:17', '08:22']);
  assert.equal(uniti[0].tipo, 'live');
  assert.equal(uniti[1].tipo, 'orario');
});

test('«Previsto» e «DaSatellite» dello stesso passaggio danno una riga sola', () => {
  const uniti = Vista.arriviUniti(
    [
      { linea: '20', ora: '08:10', tipo: 'orario' },
      { linea: '20', ora: '08:12', tipo: 'live', bus: '4412' }
    ],
    [{ linea: '20', ora: '08:10', destinazione: 'Normandia' }],
    8 * 60
  );
  assert.equal(uniti.length, 1);
  assert.equal(uniti[0].tipo, 'live');
  assert.equal(uniti[0].destinazione, 'Normandia');
});

test('un live non nasconde due corse della stessa linea', () => {
  // Linea ogni 6 minuti: il live copre la corsa più vicina, quella dopo resta.
  const uniti = Vista.arriviUniti(
    [{ linea: '20', ora: '08:10', tipo: 'live', bus: '4412' }],
    [
      { linea: '20', ora: '08:14', destinazione: 'Normandia' },
      { linea: '20', ora: '08:20', destinazione: 'Normandia' }
    ],
    8 * 60
  );
  assert.deepEqual(uniti.map((v) => v.ora), ['08:10', '08:20']);
  assert.equal(uniti[0].tipo, 'live');
});

test('la finestra si adatta alla frequenza: sulla linea ogni 6 minuti il bus prima resta', () => {
  // Bus ogni 6 minuti: il live delle 08:11 è la corsa delle 08:11, non quella
  // delle 08:05 in ritardo. Con la vecchia finestra fissa da 8 minuti la 08:05
  // sarebbe sparita.
  const uniti = Vista.arriviUniti(
    [{ linea: '20', ora: '08:11', tipo: 'live', bus: '4412' }],
    [
      { linea: '20', ora: '08:05', destinazione: 'Normandia' },
      { linea: '20', ora: '08:11', destinazione: 'Normandia' },
      { linea: '20', ora: '08:17', destinazione: 'Normandia' }
    ],
    8 * 60
  );
  assert.deepEqual(uniti.map((v) => v.ora), ['08:05', '08:11', '08:17']);
  assert.equal(uniti[1].tipo, 'live');
});

test('su una linea diradata la finestra resta ampia', () => {
  // Ogni 30 minuti: un ritardo di 7 minuti è ancora la corsa delle 08:00.
  const uniti = Vista.arriviUniti(
    [{ linea: '19', ora: '08:07', tipo: 'live', bus: '4412' }],
    [
      { linea: '19', ora: '08:00', destinazione: 'Casteldebole' },
      { linea: '19', ora: '08:30', destinazione: 'Casteldebole' }
    ],
    8 * 60
  );
  assert.deepEqual(uniti.map((v) => v.ora), ['08:07', '08:30']);
});

test('senza orari sufficienti la finestra resta quella massima', () => {
  // Una sola corsa programmata: nessun passo da misurare, vale il tetto di 8.
  const uniti = Vista.arriviUniti(
    [{ linea: '20', ora: '08:08', tipo: 'live', bus: '4412' }],
    [{ linea: '20', ora: '08:00', destinazione: 'Normandia' }],
    8 * 60
  );
  assert.deepEqual(uniti.map((v) => v.ora), ['08:08']);
});

test('il passo si misura solo dentro la linea', () => {
  // La 20 passa ogni 30 minuti, la 19 ogni 5: la finestra della 20 non deve
  // restringersi per colpa delle corse della 19.
  const uniti = Vista.arriviUniti(
    [{ linea: '20', ora: '08:07', tipo: 'live', bus: '4412' }],
    [
      { linea: '20', ora: '08:00', destinazione: 'Normandia' },
      { linea: '20', ora: '08:30', destinazione: 'Normandia' },
      { linea: '19', ora: '08:05', destinazione: 'Casteldebole' },
      { linea: '19', ora: '08:10', destinazione: 'Casteldebole' },
      { linea: '19', ora: '08:15', destinazione: 'Casteldebole' }
    ],
    8 * 60
  );
  assert.deepEqual(uniti.map((v) => v.ora), ['08:05', '08:07', '08:10', '08:15', '08:30']);
});

test('la variante della linea non duplica la corsa programmata', () => {
  // HelloBus dice 13A, il GTFS dice 13: è lo stesso bus, una riga sola.
  const uniti = Vista.arriviUniti(
    [{ linea: '13A', ora: '07:06', tipo: 'live', bus: '6114' }],
    [{ linea: '13', ora: '07:06', destinazione: 'Borgo Panigale' }],
    7 * 60
  );
  assert.equal(uniti.length, 1);
  assert.equal(uniti[0].tipo, 'live');
  assert.equal(uniti[0].destinazione, 'Borgo Panigale');
  assert.equal(Vista.chiaveLinea('T1'), 'T1');
});

test('una variante prevista resta accanto al bus della linea base', () => {
  // Il 19 in tempo reale non deve nascondere il 19C previsto un minuto dopo:
  // sono due corse diverse, e la variante è il nome che l'utente deve leggere.
  const uniti = Vista.arriviUniti(
    [
      { linea: '19', ora: '08:10', tipo: 'live', bus: '947' },
      { linea: '19C', ora: '08:12', tipo: 'orario' }
    ],
    [
      { linea: '19', ora: '08:10', destinazione: 'Stazione' },
      { linea: '19', ora: '08:12', destinazione: 'Pertini' }
    ],
    8 * 60
  );
  assert.deepEqual(uniti.map((v) => v.linea + '@' + v.ora), ['19@08:10', '19C@08:12']);
  assert.equal(uniti[1].destinazione, 'Pertini');
  assert.equal(Vista.chiaveLinea('19C'), '19');
  assert.equal(Vista.chiaveLinea('19/'), '19');
});

test('la variante programmata dà il nome alla corsa live allo stesso orario', () => {
  // Il bus è localizzato come 19, ma allo stesso minuto il GTFS conosce la
  // 19C: la riga deve mostrare la variante, non la linea base.
  const uniti = Vista.arriviUniti(
    [{ linea: '19', ora: '08:10', tipo: 'live', bus: '947', pedana: true }],
    [{ linea: '19C', ora: '08:10', destinazione: 'San Lazzaro' }],
    8 * 60
  );
  assert.equal(uniti.length, 1);
  assert.equal(uniti[0].linea, '19C');
  assert.equal(uniti[0].tipo, 'live');
  assert.equal(uniti[0].bus, '947');
  assert.equal(uniti[0].pedana, true);
  assert.equal(uniti[0].destinazione, 'San Lazzaro');
});

test('gli arrivi scartano le corse già passate', () => {
  const elenco = Vista.arriviUniti([], [
    { linea: '20', ora: '07:55' },
    { linea: '20', ora: '08:05' }
  ], 8 * 60);
  assert.deepEqual(elenco.map((v) => v.ora), ['08:05']);
});

test('di default l’elenco tiene tutta la giornata, non solo le prossime ore', () => {
  const elenco = Vista.arriviUniti([], [
    { linea: '20', ora: '08:05' },
    { linea: '21', ora: '20:00' }
  ], 8 * 60);
  assert.deepEqual(elenco.map((v) => v.ora), ['08:05', '20:00']);
  // Con un tetto esplicito la corsa lontana si può escludere.
  assert.equal(Vista.arriviUniti([], [{ linea: '21', ora: '20:00' }], 8 * 60, { massimo: 360 }).length, 0);
});

test('i minuti degli arrivi reggono la mezzanotte', () => {
  assert.equal(Vista.minutiA('00:10', 23 * 60 + 50), 20);
  assert.equal(Vista.minutiA('23:50', 10), -20);
  // Soglia dell'avviso a 2 minuti, anche a cavallo della mezzanotte.
  assert.equal(Vista.minutiA('08:02', 8 * 60), 2);
  assert.equal(Vista.minutiA('00:01', 23 * 60 + 59), 2);
});

test('la scheda espone quanto si è disposti a camminare, da 3 a 25 minuti', () => {
  const html = Vista.controlli('2026-11-24', '08:00', 'partenza', 15);
  assert.match(html, /id="input-camminata"/);
  assert.match(html, /type="range"/);
  assert.match(html, /min="3"/);
  assert.match(html, /max="25"/);
  assert.match(html, /value="15"/);
  assert.match(html, /15 min/);

  // Fuori scala si riporta nei limiti consentiti.
  assert.match(Vista.controlli('2026-11-24', '08:00', 'partenza', 99), /value="25"/);
  assert.match(Vista.controlli('2026-11-24', '08:00', 'partenza', 1), /value="3"/);
  assert.match(Vista.controlli('2026-11-24', '08:00', 'partenza', undefined), /value="10"/);
});

test('il filtro per linea usa la linea base: «13» tiene anche le 13A', () => {
  const elenco = [
    { linea: '13', ora: '08:00' },
    { linea: '13A', ora: '08:10' },
    { linea: '20', ora: '08:20' },
    { linea: 'T1', ora: '08:30' }
  ];
  assert.deepEqual(Vista.filtraLinea(elenco, '13').map((v) => v.linea), ['13', '13A']);
  // Anche chiedendo la variante si filtra sulla base.
  assert.deepEqual(Vista.filtraLinea(elenco, '13A').map((v) => v.ora), ['08:00', '08:10']);
  assert.deepEqual(Vista.filtraLinea(elenco, '20').map((v) => v.linea), ['20']);
  // Nessun filtro = elenco intero, non lo stesso array (chi chiama può mutarlo).
  const tutti = Vista.filtraLinea(elenco, null);
  assert.equal(tutti.length, 4);
  assert.notEqual(tutti, elenco);
  assert.deepEqual(Vista.filtraLinea(null, '13'), []);
  // Le corse senza linea non finiscono sotto una chip.
  assert.deepEqual(Vista.filtraLinea([{ ora: '08:00' }], '13'), []);
});

test('le chip mostrano una linea sola per famiglia', () => {
  const elenco = [{ linea: '13' }, { linea: '13A' }, { linea: '20' }, { linea: 'T1' }, { linea: '13' }];
  assert.deepEqual(Vista.lineeElenco(elenco), ['13', '20', 'T1']);
  assert.deepEqual(Vista.lineeElenco([]), []);
  assert.deepEqual(Vista.lineeElenco(null), []);
});

test('un cambio mangiato dal ritardo si vede come «a rischio» con il motivo', () => {
  const viaggioRischioso = viaggio({
    cambi: 1,
    tappe: [
      corsa({ linea: '25', tipo: 3, da: '10002', a: '1', partenza: 9 * 3600 + 300, arrivo: 9 * 3600 + 620 }),
      corsa({ linea: '27', tipo: 3, da: '1', a: '4305', partenza: 9 * 3600 + 862, arrivo: 9 * 3600 + 1600, attesa: 242 })
    ],
    rischi: [{ indice: 0, motivo: 'ritardo di 3 min sulla corsa che arriva' }]
  });
  const html = Vista.dettaglio(viaggioRischioso, (id) => id);
  assert.match(html, /class="cambio cambio-rischio"/);
  assert.match(html, /a rischio/);
  assert.match(html, /ritardo di 3 min sulla corsa che arriva/);
});

test('l’accessibilità della tratta mostra salita e discesa verificate', () => {
  const tratta = {
    livello: 'accessibile',
    etichetta: 'Accessibile',
    copertura: 'completa'
  };
  const html = Vista.dettaglio(viaggio({}, corsa({
    accessibilita: {
      da: { livello: 'accessibile', etichetta: 'Accessibile', fonte: 'Comune di Bologna', verificato: '2026-11-30' },
      a: { livello: 'accessibile', etichetta: 'Accessibile', fonte: 'Comune di Bologna', verificato: '2026-11-30' },
      tratta: tratta
    }
  })), (id) => id);
  assert.match(html, /class="corsa-access buona"/);
  assert.match(html, /Fermate: Accessibile/);
  assert.match(html, /Fonte salita: Comune di Bologna/);
});

test('una fermata senza dato resta «non verificata», non accessibile', () => {
  const html = Vista.dettaglio(viaggio({}, corsa({
    accessibilita: {
      da: { livello: 'accessibile', etichetta: 'Accessibile' },
      a: null,
      tratta: { livello: 'accessibile', etichetta: 'Accessibile', copertura: 'parziale' }
    }
  })), (id) => id);
  assert.match(html, /class="corsa-access sconosciuta"/);
  assert.match(html, /Fermate: salita Accessibile · discesa non verificata/);
  assert.doesNotMatch(html, /Fermate: Accessibile</);
});

test('un guasto live rende rossa la tratta anche se il dato statico è buono', () => {
  const html = Vista.dettaglio(viaggio({}, corsa({
    accessibilita: {
      da: { livello: 'accessibile', etichetta: 'Accessibile' },
      a: { livello: 'accessibile', etichetta: 'Accessibile' },
      tratta: { livello: 'accessibile', etichetta: 'Accessibile', copertura: 'completa' },
      liveA: { stepFree: false }
    }
  })), (id) => id);
  assert.match(html, /class="corsa-access scarsa"/);
  assert.match(html, /ascensore o accesso guasto alla discesa/);
});

test('la curva tiene solo punti validi, ordina e sceglie l’arrivo più presto', () => {
  const curva = Vista.curvaPunti([
    { partenza: 8 * 3600 + 30 * 60, arrivo: 9 * 3600 },
    { partenza: 8 * 3600 + 10 * 60, arrivo: 9 * 3600 + 5 * 60 },
    { partenza: 8 * 3600 + 30 * 60, arrivo: 9 * 3600 - 5 * 60 },
    { partenza: 8 * 3600 + 20 * 60, arrivo: 8 * 3600 + 50 * 60 },
    { partenza: 'x', arrivo: 9 * 3600 },
    null
  ]);
  assert.deepEqual(curva.punti.map((p) => p.partenza), [8 * 3600 + 10 * 60, 8 * 3600 + 20 * 60, 8 * 3600 + 30 * 60]);
  assert.equal(curva.consigliata.partenza, 8 * 3600 + 20 * 60);
  assert.equal(curva.consigliata.arrivo, 8 * 3600 + 50 * 60);
  // Meno di due punti: nessuna curva inventata.
  assert.equal(Vista.curvaPunti([{ partenza: 1, arrivo: 2 }]).punti.length, 0);
  assert.equal(Vista.curvaPunti(null).consigliata, null);
});

test('la curva disegna solo con almeno due punti e indica quando uscire', () => {
  const html = Vista.curvaHTML([
    { partenza: 8 * 3600 + 10 * 60, arrivo: 8 * 3600 + 40 * 60 },
    { partenza: 8 * 3600 + 20 * 60, arrivo: 8 * 3600 + 35 * 60 },
    { partenza: 8 * 3600 + 30 * 60, arrivo: 8 * 3600 + 45 * 60 }
  ]);
  assert.match(html, /Quando conviene partire/);
  assert.match(html, /Esci alle 08:20 e arrivi alle 08:35/);
  assert.match(html, /Orari GTFS, non tempo reale/);
  assert.match(html, /curva-punto-consigliato/);
  assert.equal(Vista.curvaHTML([{ partenza: 1, arrivo: 2 }]), '');
  assert.equal(Vista.curvaHTML([]), '');
});

test('ogni tratta mostra il proprio stato live e una corsa cancellata propone la successiva', () => {
  const tappa = corsa({
    linea: '20',
    tipo: 3,
    da: 'A',
    a: 'C',
    partenza: 8 * 3600,
    arrivo: 8 * 3600 + 1200,
    capolineaId: 'C',
    chiave: 'corsa-cancellata',
    cancellataLive: true,
    prossimaCorsa: { linea: '20', nome: '20A', orario: 8 * 3600 + 1200, capolinea: 'C' }
  });
  const html = Vista.dettaglio(viaggio({}, tappa), (id) => id);
  assert.match(html, /tratta-stato cancellata[^>]*>Cancellata/);
  assert.match(html, /La prossima <b>20A<\/b>/);
  assert.match(html, /passa alle <b>08:20<\/b>/);
  assert.match(html, /data-azione="corsa-successiva"/);
  assert.match(html, /data-corsa="corsa-cancellata"/);
});

test('la proposta viene calcolata per ogni tratta cancellata e il pulsante salta tutte le corse sparite', () => {
  const tappe = [
    corsa({ linea: '20', tipo: 3, da: 'A', a: 'B', partenza: 8 * 3600, arrivo: 8 * 3600 + 600, chiave: 'prima', cancellataLive: true }),
    corsa({ linea: '25', tipo: 3, da: 'B', a: 'C', partenza: 8 * 3600 + 900, arrivo: 8 * 3600 + 1500, attesa: 300, chiave: 'seconda', mancanteLive: true }),
    corsa({ linea: '30', tipo: 3, da: 'C', a: 'D', partenza: 8 * 3600 + 1800, arrivo: 8 * 3600 + 2400, attesa: 300, chiave: 'regolare' })
  ];
  const chieste = [];
  Vista.preparaProposteTratte(tappe, (tappa) => {
    chieste.push(tappa.chiave);
    return {
      linea: tappa.linea,
      nome: tappa.linea + 'A',
      orario: tappa.partenza + 600,
      capolinea: tappa.a
    };
  });
  assert.deepEqual(chieste, ['prima', 'seconda']);
  assert.equal(tappe[2].prossimaCorsa, undefined);

  const html = Vista.dettaglio(viaggio({ tappe: tappe }), (id) => id);
  assert.match(html, /La prossima <b>20A<\/b>/);
  assert.match(html, /La prossima <b>25A<\/b>/);
  assert.match(html, /data-corsa="prima"/);
  assert.match(html, /data-corsa="seconda"/);
  assert.equal((html.match(/data-azione="corsa-successiva"/g) || []).length, 2);

  assert.deepEqual(Vista.chiaviDaSaltare(tappe, 'prima'), ['prima', 'seconda']);
  assert.deepEqual(Vista.chiaviDaSaltare(tappe, 'seconda'), ['seconda', 'prima']);
  assert.deepEqual(Vista.chiaviDaSaltare([tappe[2]], 'regolare'), ['regolare']);
});

test('senza orari o capolinea la proposta è neutra, non «Nessun’altra corsa oggi»', () => {
  const base = {
    linea: '20', tipo: 3, da: 'A', a: 'C',
    partenza: 8 * 3600, arrivo: 8 * 3600 + 600,
    chiave: 'corsa-cancellata', cancellataLive: true
  };
  const casi = [
    corsa(Object.assign({}, base, { capolineaId: null })),
    corsa(Object.assign({}, base, { capolineaId: 'C' })) // orari non caricati
  ];
  casi.forEach((tappa) => {
    const html = Vista.dettaglio(viaggio({ tappe: [tappa] }), (id) => id);
    assert.match(html, /Corsa successiva non disponibile/);
    assert.doesNotMatch(html, /Nessun['’]altra corsa oggi/);
    assert.doesNotMatch(html, /data-azione="corsa-successiva"/);
  });
});

test('una tratta in orario e una in ritardo hanno stati distinti', () => {
  const tappe = [
    corsa({ linea: '20', tipo: 3, da: 'A', a: 'B', partenza: 8 * 3600, arrivo: 8 * 3600 + 600, datoLive: true }),
    corsa({ linea: '25', tipo: 3, da: 'B', a: 'C', partenza: 8 * 3600 + 900, arrivo: 8 * 3600 + 1500, attesa: 300, datoLive: true })
  ];
  const html = Vista.dettaglio(viaggio({ ritardi: [0, 180], tappe: tappe }), (id) => id);
  assert.match(html, /tratta-stato ok[^>]*>In orario/);
  assert.match(html, /tratta-stato ritardo[^>]*>\+3 min/);
});

test('«In orario» compare solo con un dato live, non con l’orario programmato', () => {
  const live = corsa({
    linea: '20', tipo: 3, da: 'A', a: 'B',
    partenza: 8 * 3600, arrivo: 8 * 3600 + 600, datoLive: true
  });
  const liveHtml = Vista.dettaglio(viaggio({ ritardi: [0] }, live), (id) => id);
  assert.match(liveHtml, /tratta-stato ok[^>]*>In orario/);

  const programmata = corsa({
    linea: '20', tipo: 3, da: 'A', a: 'B',
    partenza: 8 * 3600, arrivo: 8 * 3600 + 600, datoLive: false
  });
  const programmataHtml = Vista.dettaglio(viaggio({ ritardi: [0] }, programmata), (id) => id);
  assert.match(programmataHtml, /tratta-stato previsto[^>]*>Orario previsto/);
  assert.doesNotMatch(programmataHtml, /In orario/);
});

test('un passaggio previsto con uno scarto resta Orario previsto', () => {
  const programmata = corsa({
    linea: '20', tipo: 3, da: 'A', a: 'B',
    partenza: 8 * 3600, arrivo: 8 * 3600 + 600, datoLive: false
  });
  const html = Vista.dettaglio(viaggio({ ritardi: [180] }, programmata), (id) => id);
  assert.match(html, /tratta-stato previsto[^>]*>Orario previsto/);
  assert.doesNotMatch(html, /In orario|tratta-stato ritardo/);
});

test('una corsa cancellata propone il treno successivo della stessa linea e verso', () => {
  const tappa = corsa({
    linea: 'REG',
    lineaGtfs: 'S1A',
    tipo: 2,
    da: 'TRN011',
    a: 'TRN001',
    partenza: 8 * 3600,
    arrivo: 8 * 3600 + 1200,
    capolineaId: 'TRN001',
    chiave: 'treno-cancellato',
    cancellataLive: true
  });
  const partenze = [
    { linea: 'REG', lineaGtfs: 'S2A', orario: 8 * 3600 + 120, capolineaId: 'TRN001' },
    { linea: 'REG', lineaGtfs: 'S1A', orario: 8 * 3600 + 180, capolineaId: 'TRN010' },
    { linea: 'REG', lineaGtfs: 'S1A', orario: 8 * 3600 + 300, capolinea: 'Bologna Centrale', capolineaId: 'TRN001' },
    { linea: 'REG', lineaGtfs: 'S1A', orario: 8 * 3600 + 600, capolineaId: 'TRN001' }
  ];

  const dopo = Vista.prossimaCorsaStessaLinea(partenze, tappa);
  assert.ok(dopo);
  assert.equal(dopo.orario, 8 * 3600 + 300);
  assert.equal(dopo.capolineaId, 'TRN001');
  // Senza capolinea GTFS non si può scegliere il verso: nessuna proposta.
  assert.equal(Vista.prossimaCorsaStessaLinea(partenze, Object.assign({}, tappa, { capolineaId: null })), null);

  Vista.preparaProposteTratte([tappa], () => ({
    linea: dopo.linea,
    nome: dopo.linea,
    orario: dopo.orario,
    capolinea: dopo.capolinea
  }));
  const html = Vista.dettaglio(viaggio({ tappe: [tappa] }), (id) => id);
  assert.match(html, /La prossima <b>REG<\/b>/);
  assert.match(html, /passa alle <b>08:05<\/b>/);
  assert.match(html, /data-corsa="treno-cancellato"/);
});

test('la prossima corsa di una linea con due direzioni resta nel verso giusto', () => {
  const tappa = corsa({
    linea: '20',
    tipo: 3,
    da: 'A',
    partenza: 8 * 3600,
    capolineaId: 'C'
  });
  const partenze = [
    { linea: '20', orario: 8 * 3600 + 120, capolinea: 'E', capolineaId: 'E' },
    { linea: '20A', orario: 8 * 3600 + 300, capolinea: 'C', capolineaId: 'C' },
    { linea: '20', orario: 8 * 3600 + 600, capolinea: 'C', capolineaId: 'C' }
  ];

  const dopo = Vista.prossimaCorsaStessaLinea(partenze, tappa);
  assert.ok(dopo);
  assert.equal(dopo.linea, '20A');
  assert.equal(dopo.capolineaId, 'C');
  assert.equal(dopo.orario, 8 * 3600 + 300);
  // Senza una corsa nello stesso verso non si propone quella opposta.
  assert.equal(Vista.prossimaCorsaStessaLinea([partenze[0]], tappa), null);
});
