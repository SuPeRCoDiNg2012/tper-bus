'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { caricaRouting, polilinea } = require('./helpers');
const TPERRouting = require('../routing');

const GIORNO = new Date(2026, 10, 23, 8, 0, 0); // lunedì 23 novembre 2026
const DOMENICA = new Date(2026, 10, 22, 8, 0, 0);
const TUTTI = [[127, 20260101, 20261231]];

function dati(orari, servizi) {
  return {
    fermate: ['A', 'B', 'C', 'D', 'E'],
    linee: [['L1', 3], ['L2', 3], ['T1', 2]],
    servizi: servizi || TUTTI,
    eccezioni: {},
    corse: orari
  };
}

test('percorso diretto e cambio con attesa', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600],       // L1 A 08:00 → B 08:10
    [1, 0, 1, 29700, 1, 600]        // L2 B 08:15 → C 08:25
  ]));

  const esito = routing.calcola('A', 'C', GIORNO, { maxCambi: 3 });
  assert.equal(esito.cambi, 1);
  assert.deepEqual(esito.tappe.map((t) => t.linea), ['L1', 'L2']);
  assert.equal(esito.partenza, 28800);
  assert.equal(esito.arrivo, 30300);
  assert.equal(esito.tappe[1].attesa, 300);
  assert.equal(esito.tappe[0].fermate, 1);
  assert.equal(esito.tappe[1].fermate, 1);
});

test('ricarica sostituisce il dataset e ricostruisce gli indici', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600]
  ]));
  assert.equal(routing.calcola('A', 'B', GIORNO, { maxCambi: 0 }).arrivo, 29400);

  const nuovi = dati([
    [0, 0, 0, 30000, 1, 600]
  ]);
  global.fetch = async () => ({ ok: true, json: async () => nuovi });
  await routing.ricarica('', 'orari-ricaricati');

  const esito = routing.calcola('A', 'B', GIORNO, { maxCambi: 0 });
  assert.equal(esito.partenza, 30000);
  assert.equal(esito.arrivo, 30600);
});

test('maxCambi rispettato: diretto a zero, cambio a uno', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600],
    [1, 0, 1, 29700, 1, 600]
  ]));

  assert.equal(routing.calcola('A', 'B', GIORNO, { maxCambi: 0 }).cambi, 0);
  assert.equal(routing.calcola('A', 'C', GIORNO, { maxCambi: 0 }), null);
  assert.equal(routing.calcola('A', 'C', GIORNO, { maxCambi: 1 }).cambi, 1);
});

test('cambio a piedi tra paline vicine non consuma un cambio', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600],       // A → B
    [2, 0, 3, 30000, 1, 600]        // D → E
  ]));
  routing.impostaCammini([['B', 'D', 120]]);

  // Il tratto a piedi non è un cambio, ma serve un round per raggiungere la
  // palina successiva: con maxCambi 1 il viaggio ha un solo cambio di linea.
  const esito = routing.calcola('A', 'E', GIORNO, { maxCambi: 1 });
  assert.ok(esito);
  assert.equal(esito.cambi, 1);
  assert.deepEqual(esito.tappe[1].camminoPrima, { da: 'B', secondi: 120 });
  assert.equal(esito.tappe[1].da, 'D');
  assert.equal(esito.arrivo, 30600);
});

test('la soglia a piedi limita i cambi a piedi', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600],       // A → B
    [2, 0, 3, 30000, 1, 600]        // D → E
  ]));
  routing.impostaCammini([['B', 'D', 120]]);

  // Con 2 minuti concessi il cambio a piedi è possibile.
  assert.ok(routing.calcola('A', 'E', GIORNO, { maxCambi: 1, camminoMax: 120 }));
  // Con 3 minuti di soglia… anche; con 1 minuto no.
  assert.equal(routing.calcola('A', 'E', GIORNO, { maxCambi: 1, camminoMax: 60 }), null);
});

test('il cambio vuole margine: 3 min tra bus, 4 con il treno, 30 s stessa linea', async () => {
  // Bus in arrivo a B alle 08:10. Due minuti non bastano per un cambio di
  // linea (buffer 180 s), tre sì; con un treno servono banchina e scale, quindi
  // quattro minuti.
  const dueMinuti = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600],       // L1 A 08:00 → B 08:10
    [1, 0, 1, 29520, 1, 600]        // L2 B 08:12 → C 08:22
  ]));
  assert.equal(dueMinuti.calcola('A', 'C', GIORNO, { maxCambi: 3 }), null);

  const treMinuti = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600],       // L1 A 08:00 → B 08:10
    [1, 0, 1, 29580, 1, 600]        // L2 B 08:13 → C 08:23
  ]));
  const esito = treMinuti.calcola('A', 'C', GIORNO, { maxCambi: 3 });
  assert.ok(esito);
  assert.deepEqual(esito.tappe.map((t) => t.linea), ['L1', 'L2']);

  const busTreno = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600],       // L1 A 08:00 → B 08:10
    [2, 0, 1, 29580, 1, 600]        // T1 B 08:13 → C 08:23
  ]));
  assert.equal(busTreno.calcola('A', 'C', GIORNO, { maxCambi: 3 }), null);

  // Stessa linea alla stessa fermata: è un'attesa, bastano 30 secondi.
  const stessaLinea = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 300],       // L1 A 08:00 → B 08:05
    [0, 0, 1, 30600, 1, 600]        // L1 B 08:30 → C 08:40
  ]));
  const attesa = stessaLinea.calcola('A', 'C', GIORNO, { maxCambi: 1 });
  assert.ok(attesa);
  assert.deepEqual(attesa.tappe.map((t) => t.linea), ['L1', 'L1']);
});

test('i treni si chiamano REG o RV, mai con la sigla SFM', () => {
  assert.equal(TPERRouting.etichettaTreno('RV'), 'RV');
  assert.equal(TPERRouting.etichettaTreno('Regionale Veloce'), 'RV');
  assert.equal(TPERRouting.etichettaTreno('REG'), 'REG');
  // Anche i suburbani SFM sono regionali: S1A non deve comparire nel badge.
  assert.equal(TPERRouting.etichettaTreno('S2A'), 'REG');
  assert.equal(TPERRouting.etichettaTreno('s1a'), 'REG');
  assert.equal(TPERRouting.etichettaTreno('S4B'), 'REG');
  assert.equal(TPERRouting.etichettaTreno('S5'), 'REG');
  // Il people mover non è un regionale: sulla scheda deve restare MEX.
  assert.equal(TPERRouting.etichettaTreno('MEX'), 'MEX');
  assert.equal(TPERRouting.etichettaTreno(null), 'REG');
});

test('vietando la linea diretta emerge un percorso alternativo', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 480, 1, 420],   // L1 A 08:00 → B 08:08 → C 08:15, diretto
    [1, 0, 0, 28800, 1, 300],       // L2 A 08:00 → B 08:05
    [2, 0, 1, 29400, 1, 600]        // T1 B 08:10 → C 08:20
  ]));

  const diretto = routing.calcola('A', 'C', GIORNO, { maxCambi: 3 });
  assert.deepEqual(diretto.tappe.map((t) => t.linea), ['L1']);
  assert.equal(diretto.arrivo, 29700);

  const alternativa = routing.calcola('A', 'C', GIORNO, { maxCambi: 3, vietate: ['L1'] });
  assert.ok(alternativa);
  // La linea T1 è un treno (tipo 2): in scheda si chiama REG, non col nome GTFS,
  // ma la linea reale resta disponibile per la proposta successiva.
  assert.deepEqual(alternativa.tappe.map((t) => t.linea), ['L2', 'REG']);
  assert.equal(alternativa.tappe[1].lineaGtfs, 'T1');
  assert.equal(alternativa.cambi, 1);
  assert.equal(alternativa.arrivo, 30000);
});

test('cammino iniziale e finale vengono sommati al porta-a-porta', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600],
    [1, 0, 1, 29700, 1, 600]
  ]));

  const esito = routing.calcola(
    [{ id: 'A', cammino: 120 }],
    [{ id: 'C', cammino: 300 }],
    new Date(2026, 10, 23, 7, 50, 0),
    { maxCambi: 3 }
  );
  assert.equal(esito.camminoIniziale, 120);
  assert.equal(esito.camminoFinale, 300);
  assert.equal(esito.partenza, 28800);
  assert.equal(esito.arrivo, 30300);
  assert.equal(esito.durata, 2100);
});

test('stessa fermata e assenza di corse', async () => {
  const routing = await caricaRouting(dati([[0, 0, 0, 28800, 1, 600]]));
  assert.deepEqual(routing.calcola('A', 'A', GIORNO), { errore: 'stessa-fermata' });
  assert.equal(routing.calcola('A', 'B', new Date(2026, 10, 23, 23, 0, 0)), null);
  assert.deepEqual(routing.calcola('Z', 'B', GIORNO), { errore: 'senza-orari' });
});

test('dopo mezzanotte usa la corsa serale del giorno precedente', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 88200, 1, 600]        // 24:30 → 24:40
  ]));

  const esito = routing.calcola('A', 'B', new Date(2026, 10, 24, 0, 10, 0), { maxCambi: 3 });
  assert.ok(esito);
  assert.equal(esito.richiesta, 87000);
  assert.equal(esito.partenza, 88200);
  assert.equal(esito.arrivo, 88800);
  assert.equal(esito.durata, 1800);
  assert.equal(esito.chiave, '20261123');
});

test('dopo mezzanotte sceglie la corsa che arriva prima, non quella del giorno dopo', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 1200, 1, 600],        // 00:20 → 00:30 (servizio di oggi)
    [0, 0, 0, 88200, 1, 600]        // 24:30 → 24:40 (servizio di ieri)
  ]));

  const esito = routing.calcola('A', 'B', new Date(2026, 10, 24, 0, 10, 0), { maxCambi: 3 });
  assert.ok(esito);
  assert.equal(esito.richiesta, 600);
  assert.equal(esito.partenza, 1200);
  assert.equal(esito.arrivo, 1800);
  assert.equal(esito.durata, 1200);
});

test('calendario: giorno attivo, domenica e eccezioni', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600]
  ], [[1, 20260101, 20261231]])); // solo lunedì

  assert.ok(routing.calcola('A', 'B', GIORNO, { maxCambi: 3 }));
  assert.equal(routing.calcola('A', 'B', DOMENICA, { maxCambi: 3 }), null);

  routing.impostaCammini([]);
  const conAggiunta = await caricaRouting({
    fermate: ['A', 'B'],
    linee: [['L1', 3]],
    servizi: [[1, 20260101, 20261231]],
    eccezioni: { '20261122': { a: [0], r: [] } },
    corse: [[0, 0, 0, 28800, 1, 600]]
  });
  assert.ok(conAggiunta.calcola('A', 'B', DOMENICA, { maxCambi: 3 }));

  const conRimozione = await caricaRouting({
    fermate: ['A', 'B'],
    linee: [['L1', 3]],
    servizi: [[1, 20260101, 20261231]],
    eccezioni: { '20261123': { a: [], r: [0] } },
    corse: [[0, 0, 0, 28800, 1, 600]]
  });
  assert.equal(conRimozione.calcola('A', 'B', GIORNO, { maxCambi: 3 }), null);
});

test('giorni di servizio distinti: feriale e domenica', async () => {
  // Maschera 31 = lun–ven, 64 = domenica. La corsa del feriale non deve
  // comparire la domenica, e viceversa.
  const routing = await caricaRouting({
    fermate: ['A', 'B'],
    linee: [['L1', 3], ['L2', 3]],
    servizi: [[31, 20260101, 20261231], [64, 20260101, 20261231]],
    eccezioni: {},
    corse: [
      [0, 0, 0, 28800, 1, 600],   // L1 08:00, solo feriale
      [1, 1, 0, 32400, 1, 600]    // L2 09:00, solo domenica
    ]
  });

  assert.equal(routing.calcola('A', 'B', GIORNO, { maxCambi: 0 }).tappe[0].linea, 'L1');
  assert.equal(routing.calcola('A', 'B', DOMENICA, { maxCambi: 0 }).tappe[0].linea, 'L2');
});

test('tratta taglia la geometria tra le fermate, in [lon, lat]', async () => {
  const tracciati = {
    forme: [polilinea([[44.5, 11.3], [44.51, 11.31], [44.52, 11.32]])],
    posizioni: [[0, 0, 1, 1, 2, 2]],
    corse: [0]
  };
  const routing = await caricaRouting({
    fermate: ['A', 'B', 'C'],
    linee: [['L1', 3]],
    servizi: TUTTI,
    eccezioni: {},
    corse: [[0, 0, 0, 28800, 1, 600, 1, 600]]
  }, tracciati);

  assert.deepEqual(routing.tratta(0, 'A', 'C', [0, 1, 2]), [
    [11.3, 44.5], [11.31, 44.51], [11.32, 44.52]
  ]);
  assert.deepEqual(routing.tratta(0, 'A', 'B', [0, 1]), [[11.3, 44.5], [11.31, 44.51]]);
  assert.deepEqual(routing.tratta(0, 'B', 'C', [1, 2]), [[11.31, 44.51], [11.32, 44.52]]);
  assert.deepEqual(routing.tratta(0, 'A', 'C'), [
    [11.3, 44.5], [11.31, 44.51], [11.32, 44.52]
  ]);
  assert.equal(routing.tratta(-1, 'A', 'C'), null);
  assert.equal(routing.tratta(1, 'A', 'C'), null);
});

test('indiceFermata dà l’indice numerico usato dalle tabelle dei tracciati', async () => {
  const routing = await caricaRouting({
    fermate: ['120103', '122115', '122104'],
    linee: [['L1', 3]],
    servizi: TUTTI,
    eccezioni: {},
    corse: [[0, 0, 0, 28800, 1, 600, 1, 600]]
  });

  assert.equal(routing.indiceFermata('120103'), 0);
  assert.equal(routing.indiceFermata('122104'), 2);
  assert.equal(routing.indiceFermata('non-esiste'), undefined);
});

test('le fermate escluse non sono salita, discesa o cambio', async () => {
  const routing = await caricaRouting({
    fermate: ['A', 'B', 'C', 'D', 'E'],
    linee: [['L1', 3], ['L2', 3], ['L3', 3], ['L4', 3]],
    servizi: TUTTI,
    eccezioni: {},
    corse: [
      [0, 0, 0, 28800, 1, 300],       // A 08:00 → B 08:05
      [1, 0, 1, 29400, 1, 300],       // B 08:10 → C 08:15
      [2, 0, 0, 28800, 3, 600],       // A 08:00 → D 08:10
      [3, 0, 3, 29700, -1, 300]       // D 08:15 → C 08:20
    ]
  });

  const normale = routing.calcola('A', 'C', GIORNO, { maxCambi: 3 });
  assert.deepEqual(normale.tappe.map((t) => t.linea), ['L1', 'L2']);
  assert.equal(normale.arrivo, 29700);

  const senzaB = routing.calcola('A', 'C', GIORNO, {
    maxCambi: 3, escludiFermate: ['B']
  });
  assert.ok(senzaB, 'la fermata B esclusa deve lasciare il percorso via D');
  assert.deepEqual(senzaB.tappe.map((t) => t.linea), ['L3', 'L4']);
  assert.equal(senzaB.arrivo, 30000);
  assert.equal(senzaB.tappe.some((t) => t.da === 'B' || t.a === 'B'), false);

  // Se anche l'unica alternativa è esclusa, non si inventa un percorso.
  assert.equal(routing.calcola('A', 'C', GIORNO, {
    maxCambi: 3, escludiFermate: ['B', 'D']
  }), null);
});

test('fermate disponibili e disponibilità del motore', async () => {
  const routing = await caricaRouting(dati([]));
  assert.equal(routing.disponibile(), true);
  assert.deepEqual(routing.fermateDisponibili(), ['A', 'B', 'C', 'D', 'E']);
});

/* ------------------------------------------------------------------ *
 * Criteri "veloce" e "ottimizzato"
 * ------------------------------------------------------------------ */

function tappaFinta(linea, partenza, arrivo, fermate, attesa) {
  return { linea: linea, partenza: partenza, arrivo: arrivo, fermate: fermate, attesa: attesa };
}

// Esito minimo con i soli campi che il punteggio usa: il pool dei test è
// costruito a mano, così i numeri sono leggibili e non dipendono dal dataset.
function esitoFinto(tappe, extra) {
  const base = extra || {};
  const esito = {
    richiesta: base.richiesta != null ? base.richiesta : 0,
    partenza: tappe[0].partenza,
    arrivo: tappe[tappe.length - 1].arrivo,
    camminoIniziale: base.camminoIniziale || 0,
    camminoFinale: base.camminoFinale || 0,
    cambi: tappe.length - 1,
    tappe: tappe
  };
  return esito;
}

test('veloce restituisce sempre l\'arrivo minore', () => {
  const routing = require('../routing');
  const veloce = esitoFinto([
    tappaFinta('20', 600, 1200, 6, 600),
    tappaFinta('25', 1500, 2100, 4, 300)
  ]);
  const lento = esitoFinto([tappaFinta('27', 600, 3000, 8, 600)]);

  assert.equal(routing.migliore([lento, veloce]), veloce);
  assert.equal(routing.graduatoria([lento, veloce])[0], veloce);
  assert.equal(veloce.punteggio.tempoTotale, 2100);
  assert.equal(veloce.punteggio.numeroCambi, 1);
});

test('il percorso migliore riduce i cambi a parità di tempi ragionevoli', () => {
  const routing = require('../routing');
  // Veloce: 2000 s con due cambi. Ottimizzato: 2200 s (+10%) con un cambio.
  const dueCambi = esitoFinto([
    tappaFinta('20', 600, 1100, 4, 300),
    tappaFinta('25', 1200, 1700, 4, 600),
    tappaFinta('27', 1800, 2000, 4, 600)
  ]);
  const unCambio = esitoFinto([
    tappaFinta('20', 600, 1100, 6, 300),
    tappaFinta('27', 1200, 2200, 6, 60 + 600)
  ]);

  assert.equal(routing.migliore([dueCambi, unCambio]), unCambio);
  assert.equal(routing.migliore([unCambio, dueCambi]), unCambio);
});

test('il percorso migliore scarta la soluzione oltre il +15%', () => {
  const routing = require('../routing');
  const veloce = esitoFinto([
    tappaFinta('20', 600, 1100, 4, 300),
    tappaFinta('25', 1200, 2000, 4, 600)
  ]);
  // 2500 s = +25%: comoda (zero cambi) ma fuori soglia.
  const comoda = esitoFinto([tappaFinta('27', 600, 2500, 12, 60 + 600)]);

  assert.equal(routing.migliore([veloce, comoda]), veloce);
});

test('cambi uguali: a parità di attrito vince il tempo minore', () => {
  const routing = require('../routing');
  const prima = esitoFinto([
    tappaFinta('20', 600, 1100, 5, 300),
    tappaFinta('27', 1200, 2000, 5, 600)
  ]);
  const dopo = esitoFinto([
    tappaFinta('20', 600, 1100, 5, 300),
    tappaFinta('27', 1200, 2100, 5, 600)
  ]);

  assert.equal(routing.migliore([dopo, prima]), prima);
});

test('la penalità del cambio corto batte il cambio in meno', () => {
  const routing = require('../routing');
  // Due cambi, tutti con attese tranquille (150 s: sopra la soglia di rischio).
  const sicuro = esitoFinto([
    tappaFinta('20', 600, 1100, 4, 150),
    tappaFinta('25', 1250, 1750, 4, 150),
    tappaFinta('27', 1900, 2100, 4, 150)
  ]);
  // Un cambio solo, ma con 60 s di coincidenza (rischio connessione).
  const rischioso = esitoFinto([
    tappaFinta('20', 600, 1100, 4, 300),
    tappaFinta('27', 1400, 2100, 4, 60)
  ]);

  assert.equal(routing.migliore([sicuro, rischioso]), sicuro);
  assert.equal(routing.migliore([rischioso, sicuro]), sicuro);
  assert.equal(rischioso.punteggio.cambioRischioso, true);
  assert.equal(sicuro.punteggio.cambioRischioso, false);
});

test('alternative e migliore restano coerenti con calcola', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600],       // L1 A 08:00 → B 08:10
    [1, 0, 1, 29700, 1, 600]        // L2 B 08:15 → C 08:25
  ]));

  const esito = routing.calcola('A', 'C', GIORNO, { maxCambi: 3 });
  const pool = routing.alternative('A', 'C', GIORNO, { maxCambi: 3 });

  assert.ok(esito.punteggio);
  assert.ok(Array.isArray(pool));
  assert.ok(pool.length >= 1);
  // Il percorso migliore del pool è quello che calcola restituisce da solo.
  assert.equal(routing.migliore(pool.concat([esito])).arrivo, esito.arrivo);
});

test('la scelta non dipende da opzioni lasciate dall\u2019esterno', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600],
    [1, 0, 1, 29700, 1, 600]
  ]));
  const semplice = routing.calcola('A', 'C', GIORNO, { maxCambi: 3 });
  const conOpzione = routing.calcola('A', 'C', GIORNO, { maxCambi: 3, criterio: 'ottimizzato' });
  assert.equal(semplice.arrivo, conOpzione.arrivo);
  assert.equal(semplice.punteggio.costoOttimizzato, conOpzione.punteggio.costoOttimizzato);
});

test('partenzeFermata elenca tutte le corse del giorno, senza i capolinea', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600, 1, 600],   // L1 A 08:00 → B → C 08:20
    [0, 0, 0, 32400, 1, 600, 1, 600],   // L1 A 09:00 → B → C 09:20
    [1, 0, 1, 29100, 1, 300]            // L2 B 08:05 → C
  ]));

  const partenze = routing.partenzeFermata('A', GIORNO);
  assert.deepEqual(partenze.map((p) => p.orario), [28800, 32400]);
  assert.deepEqual(partenze.map((p) => p.linea), ['L1', 'L1']);
  assert.equal(partenze[0].capolinea, 'C');
  // La variante usa una chiave stabile, non l'indice della corsa.
  assert.match(partenze[0].chiave, /^[0-9a-f]{16}$/);
  assert.ok(Number.isInteger(partenze[0].indice));
  // A C il bus arriva e non riparte: non è una partenza.
  assert.deepEqual(routing.partenzeFermata('C', GIORNO), []);
  // A B compaiono anche le corse che proseguono verso C, in ordine di orario.
  const aB = routing.partenzeFermata('B', GIORNO);
  assert.deepEqual(aB.map((p) => p.linea), ['L2', 'L1', 'L1']);
  assert.deepEqual(aB.map((p) => p.orario), [29100, 29400, 33000]);
  assert.deepEqual(routing.partenzeFermata('Z', GIORNO), []);
});

test('la chiave della corsa resta la stessa quando cambiano gli indici', async () => {
  const originale = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600, 1, 600]   // L1 A 08:00 → B → C
  ]));
  const prima = originale.partenzeFermata('A', GIORNO)[0];

  const spostato = await caricaRouting(dati([
    [0, 0, 0, 25200, 1, 600, 1, 600],  // corsa nuova alle 07:00
    [0, 0, 0, 28800, 1, 600, 1, 600]   // stessa corsa, ora indice 1
  ]));
  const dopo = spostato.partenzeFermata('A', GIORNO).filter(
    (partenza) => partenza.orario === 28800)[0];

  assert.equal(dopo.chiave, prima.chiave);
  assert.notEqual(dopo.indice, prima.indice);
});

test('il peso del cammino cambia solo il costo ottimizzato', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600],       // L1 A 08:00 → B 08:10
    [1, 0, 1, 29700, 1, 600]        // L2 B 08:15 → C 08:25
  ]));
  // Cammino finale di 300 s: l'arrivo non cambia, il costo sì.
  const destinazioni = [{ id: 'C', cammino: 300 }];

  routing.impostaPesoCammino(1);
  const asciutto = routing.calcola('A', destinazioni, GIORNO, { maxCambi: 3 });
  routing.impostaPesoCammino(2);
  const pioggia = routing.calcola('A', destinazioni, GIORNO, { maxCambi: 3 });

  assert.equal(pioggia.arrivo, asciutto.arrivo);
  assert.equal(pioggia.punteggio.costoVeloce, asciutto.punteggio.costoVeloce);
  assert.ok(pioggia.punteggio.costoOttimizzato > asciutto.punteggio.costoOttimizzato);

  // Fuori scala e valori non numerici tornano ai pesi normali.
  routing.impostaPesoCammino(99);
  assert.ok(routing.calcola('A', destinazioni, GIORNO, { maxCambi: 3 }).punteggio);
  routing.impostaPesoCammino('boh');
  assert.ok(routing.calcola('A', destinazioni, GIORNO, { maxCambi: 3 }).punteggio);
});

test('il criterio combinato usa ritardo, ora e pesi dell’intelligenza', async () => {
  const routing = await caricaRouting(dati([]));
  const intelligenza = require('../intelligenza');
  routing.impostaIntelligenza(intelligenza);

  const puntuale = esitoFinto([
    tappaFinta('20', 600, 1100, 4, 300),
    tappaFinta('27', 1200, 2000, 4, 600)
  ]);
  const inRitardo = esitoFinto([
    tappaFinta('20', 600, 1100, 4, 300),
    tappaFinta('27', 1200, 1990, 4, 600)
  ]);
  // Il secondo arriva 10 secondi prima, ma la corsa che lo porta è mezz'ora
  // indietro: il criterio storico lo sceglie, quello combinato no.
  inRitardo.tappe[1].ritardoLive = 1800;

  routing.punteggio(inRitardo);
  routing.punteggio(puntuale);
  assert.equal(inRitardo.punteggio.ritardoCascata, 1800);
  assert.equal(inRitardo.punteggio.arrivoStimato, inRitardo.arrivo + 1800);
  assert.ok(inRitardo.punteggio.costoCombinato > puntuale.punteggio.costoCombinato);

  assert.equal(routing.migliore([inRitardo, puntuale]), inRitardo);
  assert.equal(routing.migliore([inRitardo, puntuale], { criterio: 'combinato' }), puntuale);
  assert.equal(routing.graduatoria([inRitardo, puntuale], { criterio: 'combinato' })[0], puntuale);
});

test('l\'affidabilità storica guida la scelta anche senza dati live', async () => {
  const routing = await caricaRouting(dati([]));
  routing.impostaIntelligenza(require('../intelligenza'));

  const puntuale = esitoFinto([
    tappaFinta('20', 600, 1100, 4, 300),
    tappaFinta('27', 1200, 2000, 4, 600)
  ]);
  // Firma diversa, altrimenti il pool considera le due soluzioni la stessa.
  const incerta = esitoFinto([
    tappaFinta('20', 600, 1100, 4, 300),
    tappaFinta('25', 1200, 2000, 4, 600)
  ]);
  puntuale.affidabilitaStorica = 0.9;
  incerta.affidabilitaStorica = 0.35;
  // Nessun dato live: il punteggio deve usare la stima storica, non ignorarla.
  routing.punteggio(puntuale);
  routing.punteggio(incerta);
  assert.ok(incerta.punteggio.costoCombinato > puntuale.punteggio.costoCombinato);
  assert.equal(routing.migliore([incerta, puntuale], { criterio: 'combinato' }), puntuale);
});

test('il criterio affidabile sceglie l\'alternativa storica migliore entro il 15%', async () => {
  const routing = await caricaRouting(dati([]));
  routing.impostaIntelligenza(require('../intelligenza'));
  const puntuale = esitoFinto([
    tappaFinta('20', 600, 1100, 4, 300),
    tappaFinta('27', 1200, 2000, 4, 600)
  ]);
  const incerta = esitoFinto([
    tappaFinta('20', 600, 1100, 4, 300),
    tappaFinta('25', 1200, 2030, 4, 630)
  ]);
  puntuale.affidabilitaStorica = 0.9;
  incerta.affidabilitaStorica = 0.3;
  routing.punteggio(puntuale);
  routing.punteggio(incerta);
  // 30 secondi in più su circa 23 minuti: dentro la soglia del 15%.
  assert.equal(routing.graduatoria([incerta, puntuale], { criterio: 'affidabile' })[0], puntuale);

  const moltoPiuLenta = esitoFinto([
    tappaFinta('20', 600, 1100, 4, 300),
    tappaFinta('25', 1200, 2600, 4, 1200)
  ]);
  moltoPiuLenta.affidabilitaStorica = 0.99;
  routing.punteggio(moltoPiuLenta);
  assert.equal(routing.graduatoria([moltoPiuLenta, puntuale], { criterio: 'affidabile' })[0], puntuale);
});

test('la fascia di punta pesa solo nel criterio combinato', async () => {
  const routing = await caricaRouting(dati([]));
  routing.impostaIntelligenza(require('../intelligenza'));

  // Stesso viaggio, stesso tempo: alle 08:00 i due cambi costano 60 secondi
  // in più nel criterio combinato. Il costo storico non si muove.
  const tappe = (base) => [
    tappaFinta('20', base, base + 300, 4, 300),
    tappaFinta('25', base + 600, base + 900, 4, 300),
    tappaFinta('27', base + 1200, base + 1500, 4, 300)
  ];
  const punta = sincePunteggio(routing, tappe(28800), 28800);
  const tranquilla = sincePunteggio(routing, tappe(43200), 43200);

  assert.equal(punta.costoOttimizzato, tranquilla.costoOttimizzato);
  assert.equal(punta.aggiustamentoOra - tranquilla.aggiustamentoOra, 60);
  assert.equal(punta.costoCombinato - tranquilla.costoCombinato, 60);
});

function sincePunteggio(routing, tappe, richiesta) {
  return routing.punteggio(esitoFinto(tappe, { richiesta: richiesta }));
}

test('senza il modulo dell’intelligenza il criterio combinato non inventa pesi', async () => {
  const routing = await caricaRouting(dati([]));
  routing.impostaIntelligenza(null);
  const uno = esitoFinto([tappaFinta('20', 600, 1100, 4, 300), tappaFinta('27', 1200, 2000, 4, 600)]);
  const due = esitoFinto([tappaFinta('20', 600, 1100, 4, 300), tappaFinta('27', 1200, 1990, 4, 600)]);
  const misure = routing.punteggio(due);
  assert.equal(misure.costoCombinato, misure.costoOttimizzato);
  assert.equal(misure.ritardoCascata, 0);
  assert.equal(routing.migliore([uno, due], { criterio: 'combinato' }), due);
});

test('senza orari caricati i servizi del giorno sono un elenco vuoto', () => {
  // Primo tocco su una fermata prima che gli orari siano in memoria: il motore
  // non deve lanciare un errore, o la scheda della fermata non si apre.
  assert.equal(TPERRouting.disponibile(), false);
  assert.deepEqual(TPERRouting.serviziDelGiorno('20261210'), []);
});

test('il criterio «meno cammino» usa i metri a piedi, non il costo combinato', () => {
  const corto = { punteggio: { tempoTotale: 900, metriCammino: 120, costoOttimizzato: 500, costoCombinato: 480 } };
  const lungo = { punteggio: { tempoTotale: 880, metriCammino: 900, costoOttimizzato: 450, costoCombinato: 430 } };
  assert.equal(TPERRouting.costoDi(corto, 'cammino'), 120);
  assert.equal(TPERRouting.costoDi(lungo, 'cammino'), 900);
  assert.ok(TPERRouting.costoDi(corto, 'cammino') < TPERRouting.costoDi(lungo, 'cammino'));
});

test('salta solo la corsa cancellata e riprende la stessa linea nel verso giusto', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600, 1, 600],       // L1 A 08:00 → B 08:10 → C 08:20
    [0, 0, 0, 29400, 1, 600, 3, 600],       // L1 A 08:10 → B 08:20 → E 08:30 (altro verso)
    [0, 0, 0, 30000, 1, 600, 1, 600],       // L1 A 08:20 → B 08:30 → C 08:40 (stesso verso)
    [0, 0, 2, 29100, -1, 600, -1, 600]      // L1 C 08:05 → B 08:15 → A 08:25 (ritorno)
  ]));

  const prima = routing.calcola('A', 'C', new Date(2026, 10, 23, 7, 55), { maxCambi: 0 });
  assert.equal(prima.partenza, 28800);
  assert.equal(String(prima.tappe[0].capolineaId), 'C');
  assert.ok(prima.tappe[0].chiave);

  const dopo = routing.calcola('A', 'C', new Date(2026, 10, 23, 7, 55), {
    maxCambi: 0,
    saltaCorse: [prima.tappe[0].chiave]
  });
  assert.ok(dopo);
  assert.equal(dopo.partenza, 30000);
  assert.deepEqual(dopo.tappe.map((tappa) => tappa.linea), ['L1']);
  assert.equal(String(dopo.tappe[0].capolineaId), 'C');
});
