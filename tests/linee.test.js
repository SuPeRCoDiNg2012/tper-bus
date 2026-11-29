const test = require('node:test');
const assert = require('node:assert');
const Linee = require('../linee');

// Corse compatte come in data/orari.json: [linea, servizio, fermata, ora, …].
const orari = {
  fermate: ['A', 'B', 'C', 'D'],
  linee: [['20', 3]],
  servizi: [[127, 20260101, 20261231]],
  corse: [
    [0, 0, 0, 36000, 1, 300, 1, 300],   // A 10:00 → B 10:05 → C 10:10
    [0, 0, 0, 37800, 1, 300, 1, 300],   // A 10:30 → B 10:35 → C 10:40
    [0, 0, 2, 39600, -1, 300, -1, 300]  // C 11:00 → B 11:05 → A 11:10
  ]
};

test('l\'indice raggruppa le corse per linea e per sequenza', () => {
  const indice = Linee.indice(orari);
  assert.equal(indice.size, 1);
  const linea = Linee.lineaDi(indice, '20');
  assert.equal(linea.nome, '20');
  assert.equal(linea.tipo, 3);
  assert.equal(linea.gruppi.size, 2);
});

test('la ricerca accetta il numero, «linea 20» e i prefissi', () => {
  const indice = Linee.indice(orari);
  assert.equal(Linee.cerca(indice, '20').length, 1);
  assert.equal(Linee.cerca(indice, 'linea 20').length, 1);
  assert.equal(Linee.cerca(indice, 'linea').length, 0);
  assert.equal(Linee.cerca(indice, '99').length, 0);
  assert.equal(Linee.cerca(indice, '').length, 0);
});

test('i versi sono i capolinea, con le fermate nel verso giusto', () => {
  const linea = Linee.lineaDi(Linee.indice(orari), '20');
  const versi = Linee.versi(linea).map((v) => v.capolinea).sort();
  assert.deepEqual(versi, ['A', 'C']);
  assert.deepEqual(Linee.fermateVerso(linea, 'C'), ['A', 'B', 'C']);
  assert.deepEqual(Linee.fermateVerso(linea, 'A'), ['C', 'B', 'A']);
});

test('la direzione scelta funziona anche con capolinea numerici', () => {
  // La tendina restituisce una stringa, i gruppi del GTFS usano numeri.
  const linea = {
    gruppi: new Map([
      [3056, { capolinea: 3056, fermate: ['A', 'B'], corse: [], offsets: [0, 300] }],
      [455, { capolinea: 455, fermate: ['X', 'Y'], corse: [], offsets: [0, 300] }]
    ])
  };
  assert.deepEqual(Linee.fermateVerso(linea, '455'), ['X', 'Y']);
  assert.deepEqual(Linee.fermateVerso(linea, 455), ['X', 'Y']);
  assert.equal(Linee.gruppoPrincipale(linea, '455').capolinea, 455);
});

test('le partenze rispettano il servizio attivo e scartano l\'ultima fermata', () => {
  const linea = Linee.lineaDi(Linee.indice(orari), '20');
  const oggi = Linee.partenze(linea, 'C', [0], 0);
  assert.deepEqual(oggi.map((p) => p.secondi), [36000, 37800]);
  assert.deepEqual(Linee.partenze(linea, 'C', [1], 0), []);
  // Alla fermata B la corsa passa, non parte: resta valida, ma all'ultima no.
  assert.deepEqual(Linee.partenze(linea, 'C', [0], 2), []);
});

test('l\'ultima corsa è quella che parte più tardi, anche da una fermata', () => {
  const linea = Linee.lineaDi(Linee.indice(orari), '20');
  assert.equal(Linee.ultima(linea, 'C', [0]).secondi, 37800);
  assert.equal(Linee.ultima(linea, 'A', [0]).secondi, 39600);
  assert.equal(Linee.ultimaAllaFermata(linea, 'C', 'B', [0]).secondi, 38100);
  assert.equal(Linee.ultimaAllaFermata(linea, 'C', 'C', [0]), null);
});

test('l\'indice regge orari vuoti o incompleti', () => {
  assert.equal(Linee.cerca(Linee.indice(null), '20').length, 0);
  assert.deepEqual(Linee.versi(null), []);
  assert.deepEqual(Linee.fermateVerso(null, 'C'), []);
  assert.deepEqual(Linee.partenze(null, 'C', null, 0), []);
  assert.equal(Linee.ultima(null, 'C', null), null);
});

test('i tragitti di una fermata tengono tutti i versi e le varianti', () => {
  const indice = Linee.indice(orari);
  const tragitti = Linee.tragittiAllaFermata(indice, 'B');
  assert.equal(tragitti.length, 2);
  assert.deepEqual(tragitti.map((t) => t.capolinea).sort(), ['A', 'C']);
  assert.deepEqual(tragitti.map((t) => t.base), ['20', '20']);
  tragitti.forEach((t) => {
    assert.equal(typeof t.corsa, 'number');
    assert.ok(Array.isArray(t.fermate));
    assert.ok(t.fermate.indexOf('B') >= 0);
    assert.ok(t.corse > 0);
  });
  assert.equal(Linee.base('S1A'), 'S1');
  assert.equal(Linee.base('N5'), 'N5');
  // Una fermata che non esiste non inventa linee.
  assert.deepEqual(Linee.tragittiAllaFermata(indice, 'Z'), []);
  assert.deepEqual(Linee.tragittiAllaFermata(indice, 'B', 1).length, 1);
});

test('le varianti SFM restano tutte, ma sulla stessa chiave di linea', () => {
  const dati = {
    fermate: ['A', 'B', 'C', 'D'],
    linee: [['S1A', 2], ['S1B', 2]],
    servizi: [[127, 20260101, 20261231]],
    corse: [
      [0, 0, 0, 36000, 1, 300, 1, 300],  // S1A: A → B → C
      [1, 0, 0, 36000, 1, 300, 2, 300]   // S1B: A → B → D
    ]
  };
  const tragitti = Linee.tragittiAllaFermata(Linee.indice(dati), 'B');
  assert.equal(tragitti.length, 2);
  assert.deepEqual(tragitti.map((t) => t.nome).sort(), ['S1A', 'S1B']);
  assert.deepEqual(tragitti.map((t) => t.base), ['S1', 'S1']);
});

test('le linee affiancate si scostano senza cambiare forma', () => {
  // Una linea retta verso est: la corsia positiva finisce a nord, quella
  // negativa a sud, con la stessa longitudine e gli stessi vertici.
  const punti = [[11.34, 44.49], [11.35, 44.49], [11.36, 44.49]];
  const sopra = Linee.scosta(punti, 20);
  const sotto = Linee.scosta(punti, -20);
  assert.equal(sopra.length, punti.length);
  assert.equal(sotto.length, punti.length);
  assert.deepEqual(sopra.map((p) => p[0]), punti.map((p) => p[0]));
  assert.ok(sopra[1][1] > punti[1][1]);
  assert.ok(sotto[1][1] < punti[1][1]);
  // Lo scostamento è simmetrico: la via di mezzo resta quella originale.
  assert.ok(Math.abs((sopra[1][1] + sotto[1][1]) / 2 - punti[1][1]) < 1e-9);
  // Senza offset, o con una linea degenere, non si inventa niente.
  assert.deepEqual(Linee.scosta(punti, 0), punti);
  assert.deepEqual(Linee.scosta([[11.34, 44.49]], 20), [[11.34, 44.49]]);
  assert.deepEqual(Linee.scosta(null, 20), []);
});

test('l\'elenco della fermata segue le linee che hanno corse', () => {
  // Il caso della Stazione Centrale: il dataset ufficiale ha 77 e FBV, gli
  // orari hanno N5. L'elenco deve coincidere con quello che la mappa disegna.
  assert.deepEqual(
    Linee.allineaLinee(['21', '25', '30', '61', '62', '77', 'FBV'], ['N5', '21', '25', '30', '61', '62']),
    ['21', '25', '30', '61', '62', 'N5']
  );
  // Senza linee negli orari non si svuota una fermata che il dato ufficiale
  // conosce: si tiene l'elenco ufficiale.
  assert.deepEqual(Linee.allineaLinee(['77', 'FBV'], []), ['77', 'FBV']);
  assert.deepEqual(Linee.allineaLinee([], ['N5']), ['N5']);
});

test('andata e ritorno della stessa linea restano sulla stessa corsia', () => {
  // La stessa via percorsa nei due sensi: lo scostamento normalizzato deve
  // portare entrambe le forme dallo stesso lato, non su due righe opposte.
  const est = [[11.34, 44.49], [11.35, 44.49], [11.36, 44.49]];
  const ovest = est.slice().reverse();
  const andata = Linee.scostaCorsia(est, 20);
  const ritorno = Linee.scostaCorsia(ovest, 20).reverse();
  andata.forEach((punto, indice) => {
    assert.ok(Math.abs(punto[0] - ritorno[indice][0]) < 1e-9);
    assert.ok(Math.abs(punto[1] - ritorno[indice][1]) < 1e-9);
  });
});

test('le forme lunghe si semplificano senza spostare i capi', () => {
  const retta = [[11.34, 44.49], [11.35, 44.49], [11.36, 44.49]];
  assert.deepEqual(Linee.semplifica(retta, 1), [retta[0], retta[2]]);
  const curva = [[11.34, 44.49], [11.35, 44.4905], [11.36, 44.49]];
  assert.equal(Linee.semplifica(curva, 10).length, 3);
  assert.deepEqual(Linee.semplifica(curva, 0), curva);
});

test('un ramo che piega in basso resta sulla stessa corsia del tronco', () => {
  // Andata a est, ritorno a ovest e un ramo che, dopo il tronco, scende a sud:
  // gli estremi del ramo sono più verticali che orizzontali, quindi il vecchio
  // segno preso dagli estremi lo avrebbe messo dalla parte opposta. Con la
  // fermata come ancora il lato si decide sul tronco, dove passano tutti.
  const andataPunti = [[11.34, 44.49], [11.35, 44.49], [11.36, 44.49]];
  const ritornoPunti = andataPunti.slice().reverse();
  const ramoPunti = andataPunti.concat([[11.36, 44.46]]);
  const ancora = [11.35, 44.49];

  const andata = Linee.scostaCorsia(andataPunti, 20, ancora);
  const ritorno = Linee.scostaCorsia(ritornoPunti, 20, ancora).reverse();
  const ramo = Linee.scostaCorsia(ramoPunti, 20, ancora);

  // Il tratto condiviso sta a nord della via originale per tutte e tre le forme.
  [andata[1], ritorno[1], ramo[1]].forEach((punto) => {
    assert.ok(punto[1] > 44.49, 'corsia finita dal lato opposto: ' + punto[1]);
  });
  assert.ok(Math.abs(ramo[1][1] - andata[1][1]) < 1e-9);
  assert.ok(ramoPunti[ramoPunti.length - 1][1] < 44.49, 'il ramo deve piegare a sud');

  // La mappa usa lo stesso segno per lo scostamento in pixel: andata e ramo
  // hanno lo stesso valore, il ritorno ha il segno opposto e finisce dallo
  // stesso lato fisico.
  const segnoAndata = Linee.latoCorsia(andataPunti, ancora);
  const segnoRitorno = Linee.latoCorsia(ritornoPunti, ancora);
  const segnoRamo = Linee.latoCorsia(ramoPunti, ancora);
  assert.equal(segnoAndata, 1);
  assert.equal(segnoRitorno, -1);
  assert.equal(segnoRamo, segnoAndata);
  assert.equal(20 * segnoRitorno, -20 * segnoAndata);
});
