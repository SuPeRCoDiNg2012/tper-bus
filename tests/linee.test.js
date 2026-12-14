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

test('la ricerca REG e RV trova le ferrovie per categoria, non per sigla', () => {
  const dati = {
    fermate: ['A', 'B'],
    linee: [['S1A', 2], ['S2A', 2], ['RV', 1], ['MEX', 1], ['20', 3]],
    servizi: [[127, 20260101, 20261231]],
    corse: [
      [0, 0, 0, 36000, 1, 300],
      [1, 0, 0, 36100, 1, 300],
      [2, 0, 0, 36200, 1, 300],
      [3, 0, 0, 36300, 1, 300],
      [4, 0, 0, 36400, 1, 300]
    ]
  };
  const indice = Linee.indice(dati);
  assert.deepEqual(Linee.cerca(indice, 'REG').map((v) => v.nome), ['S1A', 'S2A']);
  assert.deepEqual(Linee.cerca(indice, 'regionale').map((v) => v.nome), ['S1A', 'S2A']);
  assert.deepEqual(Linee.cerca(indice, 'RV').map((v) => v.nome), ['RV']);
  assert.deepEqual(Linee.cerca(indice, 'Regionale Veloce').map((v) => v.nome), ['RV']);
  assert.deepEqual(Linee.cerca(indice, 'MEX').map((v) => v.nome), ['MEX']);
  // La sigla interna continua a funzionare per URL e orari.
  assert.deepEqual(Linee.cerca(indice, 'S2A').map((v) => v.nome), ['S2A']);
  assert.equal(Linee.cerca(indice, '20').length, 1);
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
  assert.equal(Linee.base('19A'), '19');
  assert.equal(Linee.base('19/'), '19');
  assert.equal(Linee.base('N5'), 'N5');
  // Una fermata che non esiste non inventa linee.
  assert.deepEqual(Linee.tragittiAllaFermata(indice, 'Z'), []);
  assert.deepEqual(Linee.tragittiAllaFermata(indice, 'B', 1).length, 1);
});

test('il tragitto contestuale parte dalla fermata scelta e ha gli orari della corsa', () => {
  const linea = Linee.lineaDi(Linee.indice(orari), '20');
  const tragitto = Linee.tragittoAllaFermata(linea, 'C', 'B');
  assert.ok(tragitto);
  assert.deepEqual(tragitto.fermate, ['A', 'B', 'C']);
  const partenze = Linee.partenzeDaTragitto(tragitto, 'B', [0]);
  assert.deepEqual(partenze.map((p) => p.secondi), [36300, 38100]);
  assert.equal(Linee.partenzeDaTragitto(tragitto, 'C', [0]).length, 0);
  assert.equal(Linee.tragittoAllaFermata(linea, 'Z', 'B'), null);
  const corsa = Linee.dettaglioCorsa(orari, 0);
  assert.deepEqual(corsa.fermate, ['A', 'B', 'C']);
  assert.deepEqual(corsa.tempi, [36000, 36300, 36600]);
  assert.equal(Linee.dettaglioCorsa(orari, 99), null);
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

test('le forme lunghe si semplificano senza spostare i capi', () => {
  const retta = [[11.34, 44.49], [11.35, 44.49], [11.36, 44.49]];
  assert.deepEqual(Linee.semplifica(retta, 1), [retta[0], retta[2]]);
  const curva = [[11.34, 44.49], [11.35, 44.4905], [11.36, 44.49]];
  assert.equal(Linee.semplifica(curva, 10).length, 3);
  assert.deepEqual(Linee.semplifica(curva, 0), curva);
});
