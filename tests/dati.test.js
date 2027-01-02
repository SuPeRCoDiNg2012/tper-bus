'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const cartella = path.join(__dirname, '..', 'data');
const leggi = (nome) => JSON.parse(fs.readFileSync(path.join(cartella, nome), 'utf8'));

const orari = leggi('orari.json');
const tracciati = leggi('tracciati.json');
const fermate = leggi('fermate.json');
const lineePerFermata = leggi('linee-per-fermata.json');
const variantiOrari = leggi('varianti-orari.json');
const treniRt = leggi('treni-rt.json');
const treniCorse = leggi('treni-corse.json');
const versione = leggi('versione.json');
const Linee = require('../linee');
const TPERRouting = require('../routing');
const { caricaRouting } = require('./helpers');

function fermateCorsaTper(corsa) {
  const ids = [String(orari.fermate[corsa[2]]).replace(/^[bf](?=\d)/, '')];
  let posizione = corsa[2];
  for (let i = 4; i < corsa.length; i += 2) {
    posizione += corsa[i];
    ids.push(String(orari.fermate[posizione]).replace(/^[bf](?=\d)/, ''));
  }
  return ids;
}

function chiaveCorsaTper(corsa) {
  return TPERRouting.chiaveCorsa(orari.linee[corsa[0]][0], corsa[3], fermateCorsaTper(corsa));
}

test('manifesto: hash, byte e conteggi corrispondono ai file pubblicati', () => {
  assert.equal(versione.schema, 1);
  assert.match(versione.versione, /^[0-9a-f]{32}$/);
  assert.equal(versione.data, orari.aggiornato);
  assert.match(orari.gtfs, /^\d{8}$/);
  assert.equal(versione.gtfs, orari.gtfs, 'la versione GTFS del manifesto deve essere quella di orari.json');
  Object.entries(versione.file).forEach(([nome, voce]) => {
    const contenuto = fs.readFileSync(path.join(cartella, nome));
    assert.equal(voce.byte, contenuto.length, 'byte diversi per ' + nome);
    assert.equal(voce.sha256, crypto.createHash('sha256').update(contenuto).digest('hex'),
      'sha256 diverso per ' + nome);
  });
  assert.equal(versione.conteggi.fermate, fermate.fermate.length);
  assert.equal(versione.conteggi.fermateConLinee, Object.keys(lineePerFermata.linee).length);
  assert.equal(versione.conteggi.corse, orari.corse.length);
  assert.equal(versione.conteggi.servizi, orari.servizi.length);
  assert.equal(versione.conteggi.forme, tracciati.forme.length);
});

test('varianti orari: ogni chiave stabile appartiene a una corsa e alla sua linea base', () => {
  const voci = Object.entries(variantiOrari.chiavi || {});
  assert.equal(variantiOrari.schema, 2);
  assert.equal(variantiOrari.varianti, undefined, 'il mapping non deve tornare agli indici');
  // Le chiavi stabili uniscono le corse identiche ripetute su più servizi:
  // il numero è inferiore a quello dei vecchi indici, non è una perdita.
  assert.ok(voci.length >= 4500, 'mapping troppo piccolo: ' + voci.length);
  assert.match(variantiOrari.aggiornato, /^\d{4}-\d{2}-\d{2}$/);
  // La data è informativa: la chiave resta valida anche se il file viene
  // rigenerato dopo un aggiornamento di orari.json.
  assert.match(variantiOrari.orariAggiornato, /^\d{4}-\d{2}-\d{2}$/);

  const chiaviOrari = new Map();
  orari.corse.forEach((corsa) => {
    chiaviOrari.set(chiaveCorsaTper(corsa), Linee.base(orari.linee[corsa[0]][0]));
  });

  voci.forEach(([chiave, variante]) => {
    assert.match(chiave, /^[0-9a-f]{16}$/, 'chiave non valida: ' + chiave);
    const base = chiaviOrari.get(chiave);
    assert.ok(base, 'chiave senza corsa TPER: ' + chiave);
    assert.equal(Linee.base(variante), base, 'variante ' + variante + ' non appartiene a ' + base);
    assert.notEqual(String(variante), String(base), 'la variante non deve essere la base');
  });
  assert.ok(voci.some(([, variante]) => /^19[A-Z/]$/.test(variante)),
    'mancano le varianti della 19');
});

function dataAttiva(servizio) {
  const datiServizio = orari.servizi[servizio];
  if (!datiServizio) return null;
  const data = new Date(
    Math.floor(datiServizio[1] / 10000),
    (Math.floor(datiServizio[1] / 100) % 100) - 1,
    datiServizio[1] % 100,
    12, 0, 0
  );
  for (let i = 0; i < 14; i += 1) {
    const numero = Number(String(data.getFullYear()) +
      String(data.getMonth() + 1).padStart(2, '0') +
      String(data.getDate()).padStart(2, '0'));
    const bit = 1 << ((data.getDay() + 6) % 7);
    const eccezioni = orari.eccezioni[String(numero)] || {};
    const rimossa = (eccezioni.r || []).indexOf(servizio) !== -1;
    if ((datiServizio[0] & bit) && numero >= datiServizio[1] &&
        numero <= datiServizio[2] && !rimossa) return new Date(data);
    data.setDate(data.getDate() + 1);
  }
  return null;
}

test('il mapping resta corretto dopo un aggiornamento che sposta gli indici', async () => {
  // Simula il caso reale: un aggiornamento aggiunge una corsa in testa a
  // orari.corse, quindi tutti gli indici successivi aumentano di uno.
  const corse = [orari.corse[0]].concat(orari.corse);
  const aggiornati = Object.assign({}, orari, { corse: corse });
  const routing = await caricaRouting(aggiornati);

  const info = new Map();
  orari.corse.forEach((corsa, indice) => {
    if (corsa.length < 6) return;
    const chiave = chiaveCorsaTper(corsa);
    if (!info.has(chiave)) {
      info.set(chiave, {
        indice: indice,
        servizio: corsa[1],
        fermata: fermateCorsaTper(corsa)[0]
      });
    }
  });

  for (const [chiave, variante] of Object.entries(variantiOrari.chiavi)) {
    const voce = info.get(chiave);
    if (!voce) continue;
    const quando = dataAttiva(voce.servizio);
    if (!quando) continue;
    const partenze = routing.partenzeFermata(voce.fermata, quando);
    const dopo = partenze.filter((partenza) =>
      partenza.chiave === chiave && partenza.indice === voce.indice + 1)[0];
    if (!dopo) continue;

    assert.equal(dopo.chiave, chiave);
    assert.equal(variantiOrari.chiavi[dopo.chiave], variante);
    assert.notEqual(dopo.indice, voce.indice);
    return;
  }

  assert.fail('nessuna corsa con variante trovata per il test');
});

test('treni in tempo reale: la mappa usa fermate e codici RF validi', () => {
  const ids = new Set(fermate.fermate.map((f) => f.id));
  const rf = new Set();
  Object.entries(treniRt.fermate).forEach(([id, voce]) => {
    assert.ok(ids.has(id), 'stazione assente da fermate.json: ' + id);
    assert.match(String(voce.rf), /^\d{5}$/, 'codice RF non valido: ' + id);
    assert.equal(rf.has(voce.rf), false, 'codice RF duplicato: ' + voce.rf);
    rf.add(voce.rf);
  });
  assert.ok(Object.keys(treniRt.fermate).length >= 20);
  assert.match(treniRt.aggiornato, /^\d{4}-\d{2}-\d{2}$/);
});

test('indice statico treni: trip_id, coppie e servizi coerenti', () => {
  assert.match(treniCorse.aggiornato, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(Array.isArray(treniCorse.servizi) && treniCorse.servizi.length > 400);
  assert.ok(treniCorse.corse && typeof treniCorse.corse === 'object');
  let voci = 0;
  Object.entries(treniCorse.corse).forEach(([chiave, elenco]) => {
    assert.match(chiave, /^\d{5}\|\d{5}$/, 'coppia stazioni non valida: ' + chiave);
    assert.ok(Array.isArray(elenco) && elenco.length, 'coppia senza corse: ' + chiave);
    elenco.forEach((voce) => {
      assert.ok(Array.isArray(voce) && voce.length === 4, 'voce indice malformata');
      assert.ok(Number.isInteger(voce[0]) && voce[0] >= 0 && voce[0] < 48 * 3600);
      assert.ok(Number.isInteger(voce[1]) && voce[1] >= voce[0] && voce[1] < 48 * 3600);
      // Il feed rimuove il prefisso IT::VehicleJourney:railTRENITALIA: e
      // accorcia l'hash della variante (es. 680083_0_68-8802_68-8802).
      assert.match(String(voce[2]), /^\d+_\d+_/);
      assert.ok(Number.isInteger(voce[3]) && voce[3] >= 0 && voce[3] < treniCorse.servizi.length);
      voci += 1;
    });
  });
  assert.ok(voci >= 2500, 'indice troppo piccolo: ' + voci);
  assert.ok(treniCorse.corse['05043|05054'], 'manca Bologna–Imola');
  Object.entries(treniCorse.eccezioni || {}).forEach(([giorno, voce]) => {
    assert.match(giorno, /^\d{8}$/);
    ['a', 'r'].forEach((tipo) => (voce[tipo] || []).forEach((indice) => {
      assert.ok(Number.isInteger(indice) && indice >= 0 && indice < treniCorse.servizi.length);
    }));
  });
});

test('fermata 2: elenco e mappa mostrano le stesse linee', () => {
  const ufficiali = lineePerFermata.linee['2'] || [];
  const indice = Linee.indice(orari);
  const daOrari = [...new Set(Linee.tragittiAllaFermata(indice, '2').map((t) => t.nome))];
  const allineate = Linee.allineaLinee(ufficiali, daOrari);
  assert.deepEqual(allineate.slice().sort(), daOrari.slice().sort());
});

test('fermate: id unici, coordinate e tipi validi', () => {
  const ids = new Set();
  fermate.fermate.forEach((f) => {
    assert.ok(f.id, 'fermata senza id');
    assert.equal(ids.has(f.id), false, 'id duplicato: ' + f.id);
    ids.add(f.id);
    assert.ok(f.lat >= 43.5 && f.lat <= 45.2, 'latitudine fuori regione: ' + f.id);
    assert.ok(f.lon >= 9.5 && f.lon <= 12.5, 'longitudine fuori regione: ' + f.id);
    assert.ok(['bus', 'treno', 'entrambi'].includes(f.tipo), 'tipo non valido: ' + f.id);
    assert.match(String(f.zona), /^\d{3}$/, 'zona non valida: ' + f.id);
  });
  assert.ok(ids.size > 6000);
  assert.ok(ids.has('TRN001') && ids.has('TRN010') && ids.has('TRN011'));
});

test('orari: fermate, linee e servizi coerenti', () => {
  const ids = new Set(fermate.fermate.map((f) => f.id));
  const idOrari = new Set();
  orari.fermate.forEach((id) => {
    assert.ok(ids.has(id), 'fermata degli orari assente da fermate.json: ' + id);
    assert.equal(idOrari.has(id), false, 'fermata duplicata negli orari: ' + id);
    idOrari.add(id);
  });
  orari.linee.forEach((linea) => {
    assert.ok(Array.isArray(linea) && linea.length >= 2);
    assert.ok(typeof linea[0] === 'string' && linea[0].length > 0);
    assert.ok([1, 2, 3].includes(linea[1]), 'tipo linea non valido: ' + linea[0]);
  });
  assert.match(orari.aggiornato, /^\d{4}-\d{2}-\d{2}$/);
  orari.servizi.forEach((servizio) => {
    assert.ok(Array.isArray(servizio) && servizio.length === 3);
    assert.ok(Number.isInteger(servizio[0]) && servizio[0] >= 0 && servizio[0] <= 127);
    assert.match(String(servizio[1]), /^\d{8}$/);
    assert.match(String(servizio[2]), /^\d{8}$/);
    assert.ok(servizio[1] <= servizio[2]);
  });
  Object.keys(orari.eccezioni).forEach((data) => {
    assert.match(data, /^\d{8}$/);
    const voce = orari.eccezioni[data];
    ['a', 'r'].forEach((tipo) => (voce[tipo] || []).forEach((indice) => {
      assert.ok(indice >= 0 && indice < orari.servizi.length, 'eccezione con servizio inesistente');
    }));
  });
});

test('orari: ogni corsa è decodificabile e non va nel passato', () => {
  const errori = [];
  orari.corse.forEach((corsa, indice) => {
    if (corsa.length < 4 || (corsa.length - 4) % 2 !== 0) {
      errori.push('corsa ' + indice + ' malformata');
      return;
    }
    if (corsa[0] < 0 || corsa[0] >= orari.linee.length) errori.push('corsa ' + indice + ' linea fuori range');
    if (corsa[1] < 0 || corsa[1] >= orari.servizi.length) errori.push('corsa ' + indice + ' servizio fuori range');
    let fermata = corsa[2];
    let tempo = corsa[3];
    if (fermata < 0 || fermata >= orari.fermate.length) errori.push('corsa ' + indice + ' fermata iniziale fuori range');
    for (let k = 4; k < corsa.length; k += 2) {
      fermata += corsa[k];
      tempo += corsa[k + 1];
      // Il formato comprime gli indici: il delta può essere negativo quando
      // una corsa torna su una fermata precedente (anelli e deviazioni).
      if (!Number.isInteger(corsa[k])) errori.push('corsa ' + indice + ' delta fermata non intero');
      if (corsa[k + 1] < 0) errori.push('corsa ' + indice + ' delta tempo negativo');
      if (fermata < 0 || fermata >= orari.fermate.length) errori.push('corsa ' + indice + ' fermata fuori range');
    }
    if (tempo < 0) errori.push('corsa ' + indice + ' tempo negativo');
  });
  assert.deepEqual(errori.slice(0, 10), []);
  assert.ok(orari.corse.length > 25000);
});

test('tracciati: corse allineate, forme e posizioni valide', () => {
  assert.equal(tracciati.corse.length, orari.corse.length);
  assert.ok(tracciati.forme.length > 1600);
  tracciati.corse.forEach((forma, indice) => {
    assert.ok(forma === -1 || (forma >= 0 && forma < tracciati.forme.length), 'forma fuori range alla corsa ' + indice);
  });
  // Regola dichiarata: una forma inutilizzabile diventa assente (''), la corsa
  // resta e la mappa disegna la retta tratteggiata. Le forme assenti non devono
  // però diventare la norma: se crescono, la fonte ha un problema.
  let assenti = 0;
  tracciati.forme.forEach((forma, indice) => {
    if (forma === '') {
      assenti += 1;
      assert.deepEqual(tracciati.posizioni[indice], [], 'forma assente ma con posizioni: ' + indice);
      return;
    }
    assert.ok(typeof forma === 'string' && forma.length > 0);
  });
  assert.ok(assenti < tracciati.forme.length / 20, 'troppe forme assenti: ' + assenti);
  tracciati.posizioni.forEach((tabella, indice) => {
    assert.equal(tabella.length % 2, 0, 'tabella posizioni dispari: ' + indice);
    let ultimo = -1;
    for (let k = 0; k < tabella.length; k += 2) {
      assert.ok(tabella[k] >= 0 && tabella[k] < orari.fermate.length, 'fermata fuori range nella forma ' + indice);
      assert.ok(tabella[k + 1] >= ultimo, 'posizione non monotona nella forma ' + indice);
      ultimo = tabella[k + 1];
    }
  });
});

test('tracciati: fermate vicine alla linea e treni sulla rete ferroviaria', () => {
  const coordinate = new Map(fermate.fermate.map((f) => [f.id, [f.lon, f.lat]]));
  const distanza = (a, b) => Math.hypot(
    (a[0] - b[0]) * 111320 * Math.cos((a[1] * Math.PI) / 180),
    (a[1] - b[1]) * 111320
  );
  const decodifica = (testo) => {
    const punti = [];
    let indice = 0;
    let lat = 0;
    let lon = 0;
    const numero = () => {
      let risultato = 0;
      let shift = 0;
      let byte;
      do {
        byte = testo.charCodeAt(indice++) - 63;
        risultato |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);
      return (risultato & 1) ? ~(risultato >> 1) : (risultato >> 1);
    };
    while (indice < testo.length) {
      lat += numero();
      lon += numero();
      punti.push([lon / 1e5, lat / 1e5]);
    }
    return punti;
  };

  let scartoMassimo = 0;
  tracciati.posizioni.forEach((tabella, indice) => {
    const punti = decodifica(tracciati.forme[indice]);
    for (let k = 0; k < tabella.length; k += 2) {
      const fermata = coordinate.get(orari.fermate[tabella[k]]);
      const vertice = punti[tabella[k + 1]];
      if (!fermata || !vertice) continue;
      scartoMassimo = Math.max(scartoMassimo, distanza(fermata, vertice));
    }
  });
  assert.ok(scartoMassimo <= 300, 'fermata troppo lontana dalla linea: ' + Math.round(scartoMassimo) + ' m');

  const formeTreno = new Set();
  orari.corse.forEach((corsa, indice) => {
    if (orari.linee[corsa[0]][1] === 2) formeTreno.add(tracciati.corse[indice]);
  });
  formeTreno.forEach((forma) => {
    const punti = decodifica(tracciati.forme[forma]);
    assert.ok(punti.length >= 50, 'forma treno troppo rada: ' + forma + ' (' + punti.length + ' punti)');
    let saltoMassimo = 0;
    for (let i = 1; i < punti.length; i += 1) saltoMassimo = Math.max(saltoMassimo, distanza(punti[i - 1], punti[i]));
    assert.ok(saltoMassimo <= 3000, 'salto ferroviario assurdo nella forma ' + forma + ': ' + Math.round(saltoMassimo) + ' m');
  });
});

test('treni: stazioni, linee e corse con geometria', () => {
  const stazioni = orari.fermate.filter((id) => id.startsWith('TRN'));
  const attese = ['TRN001', 'TRN003', 'TRN004'];
  for (let n = 7; n <= 80; n += 1) attese.push('TRN' + String(n).padStart(3, '0'));
  assert.deepEqual(stazioni.sort(), attese);
  const lineeTreno = orari.linee.filter((linea) => linea[1] === 2);
  assert.deepEqual(lineeTreno.map((linea) => linea[0]).sort(), [
    'MEX', 'REG', 'RV', 'S1A', 'S1B', 'S2A', 'S3', 'S4A', 'S4B', 'S5'
  ]);

  const corseTreno = [];
  orari.corse.forEach((corsa, indice) => {
    if (orari.linee[corsa[0]][1] !== 2) return;
    corseTreno.push({ corsa, indice });
  });
  assert.equal(corseTreno.length, 4164);
  corseTreno.forEach(({ corsa, indice }) => {
    const fermateCorsa = [];
    let fermata = corsa[2];
    fermateCorsa.push(fermata);
    for (let k = 4; k < corsa.length; k += 2) {
      fermata += corsa[k];
      fermateCorsa.push(fermata);
    }
    assert.ok(fermateCorsa.length >= 2, 'corsa treno con meno di due fermate');
    fermateCorsa.forEach((indiceFermata) => {
      assert.ok(orari.fermate[indiceFermata].startsWith('TRN'), 'corsa treno su fermata non ferroviaria');
    });
    assert.notEqual(tracciati.corse[indice], -1, 'corsa treno senza geometria');
  });
});

test('treni SFM: 542 corse (453 treni + 89 bus S2B), un servizio e nessun duplicato', () => {
  const lineeSfm = new Set(['S1A', 'S1B', 'S2B', 'S3', 'S4A', 'S4B', 'S5']);
  const viste = new Map();
  const duplicati = [];
  let corseSfm = 0;
  const serviziSfm = new Set();
  orari.corse.forEach((corsa, indice) => {
    const nome = orari.linee[corsa[0]][0];
    if (!lineeSfm.has(nome)) return;
    corseSfm += 1;
    serviziSfm.add(corsa[1]);
    let fermata = corsa[2];
    let tempo = corsa[3];
    const firma = [orari.fermate[fermata], tempo];
    for (let k = 4; k < corsa.length; k += 2) {
      fermata += corsa[k];
      tempo += corsa[k + 1];
      firma.push(orari.fermate[fermata], tempo);
    }
    const chiave = nome + '|' + orari.servizi[corsa[1]].join(',') + '|' + firma.join('|');
    if (viste.has(chiave)) duplicati.push(chiave);
    else viste.set(chiave, indice);
  });
  assert.equal(corseSfm, 542, 'SFM: numero corse inatteso');
  assert.equal(serviziSfm.size, 1, 'SFM deve usare un solo servizio');
  assert.deepEqual(orari.servizi[[...serviziSfm][0]], [127, 20261213, 20270612]);
  assert.deepEqual(duplicati.slice(0, 5), []);
});

test('Marconi Express: corse MEX, fermate e calendario ufficiale', () => {
  const indiceLinea = orari.linee.findIndex((linea) => linea[0] === 'MEX');
  assert.ok(indiceLinea >= 0, 'linea MEX assente');
  const corse = [];
  orari.corse.forEach((corsa, indice) => {
    if (corsa[0] !== indiceLinea) return;
    let fermata = corsa[2];
    let tempo = corsa[3];
    const fermateCorsa = [orari.fermate[fermata]];
    const tempi = [tempo];
    for (let k = 4; k < corsa.length; k += 2) {
      fermata += corsa[k];
      tempo += corsa[k + 1];
      fermateCorsa.push(orari.fermate[fermata]);
      tempi.push(tempo);
    }
    corse.push({ indice, fermate: fermateCorsa, tempi, servizio: corsa[1] });
  });
  assert.equal(corse.length, 3591);
  const andata = ['TRN001', 'TRN043', 'TRN044'];
  const ritorno = andata.slice().reverse();
  corse.forEach(({ indice, fermate: f, tempi, servizio }) => {
    assert.ok(f.join('|') === andata.join('|') || f.join('|') === ritorno.join('|'), 'sequenza MEX inattesa: ' + f.join('→'));
    for (let i = 1; i < tempi.length; i += 1) {
      assert.ok(tempi[i] > tempi[i - 1], 'orari MEX non crescenti alla corsa ' + indice);
    }
    assert.ok(servizio >= 0 && servizio < orari.servizi.length, 'servizio MEX fuori range');
    assert.equal(orari.servizi[servizio][0], 0, 'MEX usa una maschera settimanale inventata');
    assert.ok(tracciati.corse[indice] >= 0, 'corsa MEX senza geometria');
  });
  assert.ok(corse.some((c) => c.fermate[0] === 'TRN001'));
  assert.ok(corse.some((c) => c.fermate[0] === 'TRN044'));
  assert.ok(orari.eccezioni['20261123'].a.some((indice) => indice >= 0));
});

test('treni S2A: corse Vignola validate, servizi e geometria', () => {
  const indiceLinea = orari.linee.findIndex((linea) => linea[0] === 'S2A');
  assert.ok(indiceLinea >= 0);
  const andata = [
    'TRN001', 'TRN012', 'TRN013', 'TRN004', 'TRN014', 'TRN015', 'TRN016',
    'TRN017', 'TRN018', 'TRN019', 'TRN020', 'TRN021', 'TRN022', 'TRN023',
    'TRN024', 'TRN025', 'TRN026', 'TRN009'
  ];
  const ritorno = andata.slice().reverse();
  const corse = [];
  orari.corse.forEach((corsa, indice) => {
    if (corsa[0] !== indiceLinea) return;
    let fermata = corsa[2];
    let tempo = corsa[3];
    const fermateCorsa = [orari.fermate[fermata]];
    const tempi = [tempo];
    for (let k = 4; k < corsa.length; k += 2) {
      fermata += corsa[k];
      tempo += corsa[k + 1];
      fermateCorsa.push(orari.fermate[fermata]);
      tempi.push(tempo);
    }
    corse.push({ indice, fermate: fermateCorsa, tempi, servizio: corsa[1] });
  });
  assert.equal(corse.length, 46);
  assert.ok(corse.some((c) => c.fermate.length === 18), 'manca una corsa completa Bologna–Vignola');
  corse.forEach(({ indice, fermate: f, tempi, servizio }) => {
    assert.ok(f.length >= 2, 'corsa S2A con meno di due fermate');
    f.forEach((id) => assert.ok(id.startsWith('TRN'), 'corsa S2A su fermata non ferroviaria: ' + id));
    for (let i = 1; i < tempi.length; i += 1) {
      assert.ok(tempi[i] > tempi[i - 1], 'orari S2A non crescenti alla corsa ' + indice);
    }
    assert.ok(f[0] === 'TRN001' || f[f.length - 1] === 'TRN001', 'corsa S2A senza capolinea Bologna');
    const canonica = f[0] === 'TRN001' ? andata : ritorno;
    let j = 0;
    f.forEach((id) => {
      while (j < canonica.length && canonica[j] !== id) j += 1;
      assert.ok(j < canonica.length, 'fermata S2A fuori sequenza: ' + id);
    });
    assert.ok(servizio >= 0 && servizio < orari.servizi.length, 'servizio S2A fuori range');
    assert.notEqual(tracciati.corse[indice], -1, 'corsa S2A senza geometria');
  });
  const serviziUsati = [...new Set(corse.map((c) => c.servizio))];
  assert.equal(serviziUsati.length, 1, 'S2A deve usare un solo servizio');
  assert.deepEqual(orari.servizi[serviziUsati[0]], [127, 20261213, 20270612],
    'S2A deve essere attiva tutti i giorni del periodo');
});

test('treni S1A: 117 corse (56 Porretta, 61 Pianoro), un servizio e geometria', () => {
  const indiceLinea = orari.linee.findIndex((linea) => linea[0] === 'S1A');
  assert.ok(indiceLinea >= 0, 'linea S1A assente');
  const porrettaAndata = [
    'TRN001', 'TRN012', 'TRN013', 'TRN004', 'TRN027', 'TRN028', 'TRN029',
    'TRN007', 'TRN030', 'TRN008', 'TRN031', 'TRN032', 'TRN033', 'TRN034',
    'TRN035', 'TRN036', 'TRN037'
  ];
  const pianoroAndata = [
    'TRN001', 'TRN038', 'TRN039', 'TRN040', 'TRN041', 'TRN042', 'TRN011'
  ];
  const leggi = (corsa, indice) => {
    let fermata = corsa[2];
    let tempo = corsa[3];
    const fermateCorsa = [orari.fermate[fermata]];
    const tempi = [tempo];
    for (let k = 4; k < corsa.length; k += 2) {
      fermata += corsa[k];
      tempo += corsa[k + 1];
      fermateCorsa.push(orari.fermate[fermata]);
      tempi.push(tempo);
    }
    return { indice, fermate: fermateCorsa, tempi, servizio: corsa[1] };
  };
  const tutte = [];
  orari.corse.forEach((corsa, indice) => {
    if (corsa[0] === indiceLinea) tutte.push(leggi(corsa, indice));
  });
  const porretta = tutte.filter((c) => c.fermate.includes('TRN037'));
  const pianoro = tutte.filter((c) => !c.fermate.includes('TRN037'));
  assert.equal(tutte.length, 117, 'S1A: numero corse inatteso');
  assert.equal(porretta.length, 56, 'S1A Porretta: numero corse inatteso');
  assert.equal(pianoro.length, 61, 'S1A Pianoro: numero corse inatteso');
  const serviziUsati = [...new Set(tutte.map((c) => c.servizio))];
  assert.equal(serviziUsati.length, 1, 'S1A deve usare un solo servizio');
  assert.deepEqual(orari.servizi[serviziUsati[0]], [127, 20261213, 20270612]);
  const valida = (corse, canonicaAndata, nome) => {
    corse.forEach(({ indice, fermate: f, tempi, servizio }) => {
      assert.ok(f.length >= 2, nome + ': corsa con meno di due fermate');
      assert.ok(f[0] === 'TRN001' || f[f.length - 1] === 'TRN001', nome + ': corsa senza capolinea Bologna');
      f.forEach((id) => assert.ok(id.startsWith('TRN'), nome + ': fermata non ferroviaria ' + id));
      for (let i = 1; i < tempi.length; i += 1) {
        assert.ok(tempi[i] > tempi[i - 1], nome + ': orari non crescenti alla corsa ' + indice);
      }
      const canonica = f[0] === 'TRN001' ? canonicaAndata : canonicaAndata.slice().reverse();
      let j = 0;
      f.forEach((id) => {
        while (j < canonica.length && canonica[j] !== id) j += 1;
        assert.ok(j < canonica.length, nome + ': fermata fuori sequenza ' + id);
      });
      assert.ok(servizio >= 0 && servizio < orari.servizi.length, nome + ': servizio fuori range');
      assert.deepEqual(orari.servizi[servizio], [127, 20261213, 20270612]);
      assert.notEqual(tracciati.corse[indice], -1, nome + ': corsa senza geometria');
      assert.ok(tracciati.forme[tracciati.corse[indice]].length > 0, nome + ': geometria vuota');
    });
  };
  assert.equal(porretta.filter((c) => c.fermate[0] === 'TRN001').length, 23);
  assert.equal(porretta.filter((c) => c.fermate[c.fermate.length - 1] === 'TRN001').length, 33);
  valida(porretta, porrettaAndata, 'S1A Porretta');
  valida(pianoro, pianoroAndata, 'S1A Pianoro');
  pianoro.forEach((c) => assert.ok(c.fermate.includes('TRN011'), 'corsa S1A Pianoro senza Pianoro'));
});

test('treni: tutte le fermate delle linee Bologna–Vignola, Bologna–Porretta e Bologna–Pianoro', () => {
  const perId = new Map(fermate.fermate.map((f) => [f.id, f]));
  const linee = {
    'Bologna–Vignola': [
      'TRN001', 'TRN012', 'TRN013', 'TRN004', 'TRN014', 'TRN015', 'TRN016',
      'TRN017', 'TRN018', 'TRN019', 'TRN020', 'TRN021', 'TRN022', 'TRN023',
      'TRN024', 'TRN025', 'TRN026', 'TRN009'
    ],
    'Bologna–Porretta': [
      'TRN001', 'TRN012', 'TRN013', 'TRN004', 'TRN027', 'TRN028', 'TRN029',
      'TRN007', 'TRN030', 'TRN008', 'TRN031', 'TRN032', 'TRN033', 'TRN034',
      'TRN035', 'TRN036', 'TRN037'
    ],
    'Bologna–Pianoro': [
      'TRN001', 'TRN038', 'TRN039', 'TRN040', 'TRN041', 'TRN042', 'TRN011'
    ]
  };
  Object.entries(linee).forEach(([nome, ids]) => {
    ids.forEach((id) => {
      const fermata = perId.get(id);
      assert.ok(fermata, nome + ': fermata mancante ' + id);
      assert.ok(fermata.tipo === 'treno' || fermata.tipo === 'entrambi', nome + ': tipo non ferroviario ' + id);
      assert.ok(Number.isFinite(fermata.lat) && Number.isFinite(fermata.lon), nome + ': coordinate mancanti ' + id);
    });
  });
});

test('treni SFM: 453 corse, un servizio, capolinea, orari e geometria', () => {
  const capolinee = {
    S1A: ['TRN001'],
    S1B: ['TRN001', 'TRN064'],
    S3: ['TRN001', 'TRN057'],
    S4A: ['TRN001', 'TRN046'],
    S4B: ['TRN001', 'TRN010'],
    S5: ['TRN001', 'TRN061']
  };
  const corseAttese = { S1A: 117, S1B: 103, S3: 76, S4A: 51, S4B: 53, S5: 53 };
  let corseSfm = 0;
  const serviziSfm = new Set();
  Object.entries(capolinee).forEach(([nome, attesi]) => {
    const indiceLinea = orari.linee.findIndex((linea) => linea[0] === nome);
    assert.ok(indiceLinea >= 0, 'linea ' + nome + ' assente');
    const corse = orari.corse.filter((corsa) => corsa[0] === indiceLinea);
    assert.equal(corse.length, corseAttese[nome], nome + ': numero corse inatteso');
    corseSfm += corse.length;
    corse.forEach((corsa, indice) => {
      serviziSfm.add(corsa[1]);
      let fermata = corsa[2];
      let tempo = corsa[3];
      const fermateCorsa = [orari.fermate[fermata]];
      const tempi = [tempo];
      for (let k = 4; k < corsa.length; k += 2) {
        fermata += corsa[k];
        tempo += corsa[k + 1];
        fermateCorsa.push(orari.fermate[fermata]);
        tempi.push(tempo);
      }
      assert.ok(fermateCorsa.length >= 2, nome + ': corsa troppo corta');
      assert.ok(attesi.every((id) => fermateCorsa.includes(id)), nome + ': capolinea mancante');
      assert.ok(fermateCorsa.includes('TRN001'), nome + ': corsa senza Bologna');
      for (let i = 1; i < tempi.length; i += 1) {
        assert.ok(tempi[i] > tempi[i - 1], nome + ': orari non crescenti alla corsa ' + indice);
      }
      assert.notEqual(tracciati.corse[orari.corse.indexOf(corsa)], -1, nome + ': corsa senza geometria');
    });
  });
  assert.equal(corseSfm, 453, 'SFM treni: numero corse inatteso');
  assert.equal(serviziSfm.size, 1, 'SFM treni: servizi inattesi');
  assert.deepEqual(orari.servizi[[...serviziSfm][0]], [127, 20261213, 20270612]);
});

test('S2B: bus sostitutivi con fermate, orari e geometria', () => {
  const indiceLinea = orari.linee.findIndex((linea) => linea[0] === 'S2B');
  assert.ok(indiceLinea >= 0, 'linea S2B assente');
  assert.equal(orari.linee[indiceLinea][1], 3, 'S2B non deve essere presentata come treno');
  const corse = orari.corse.filter((corsa) => corsa[0] === indiceLinea);
  assert.equal(corse.length, 89, 'S2B: numero corse inatteso');
  const serviziUsati = [...new Set(corse.map((corsa) => corsa[1]))];
  assert.equal(serviziUsati.length, 1, 'S2B deve usare un solo servizio');
  assert.deepEqual(orari.servizi[serviziUsati[0]], [127, 20261213, 20270612]);
  corse.forEach((corsa) => {
    let fermata = corsa[2];
    let tempo = corsa[3];
    assert.ok(orari.fermate[fermata].startsWith('TRN'), 'S2B su fermata non ferroviaria');
    for (let k = 4; k < corsa.length; k += 2) {
      fermata += corsa[k];
      const precedente = tempo;
      tempo += corsa[k + 1];
      assert.ok(tempo > precedente, 'orari S2B non crescenti');
      assert.ok(orari.fermate[fermata].startsWith('TRN'), 'S2B su fermata non ferroviaria');
    }
    assert.notEqual(tracciati.corse[orari.corse.indexOf(corsa)], -1, 'corsa S2B senza geometria');
  });
});

test('linee-per-fermata non contiene fermate inesistenti', () => {
  const ids = new Set(fermate.fermate.map((f) => f.id));
  const mancanti = Object.keys(lineePerFermata.linee || {}).filter((id) => !ids.has(id));
  assert.deepEqual(mancanti.slice(0, 5), []);
});
