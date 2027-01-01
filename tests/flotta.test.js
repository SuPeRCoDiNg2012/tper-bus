'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Flotta = require('../flotta.js');
const Scraper = require('../scripts/aggiorna-flotta.js');

const radice = path.join(__dirname, '..');
const dati = JSON.parse(fs.readFileSync(path.join(radice, 'data', 'flotta.json'), 'utf8'));

test('la matricola viene ripulita da qualsiasi formato HelloBus', () => {
  assert.equal(Flotta.normalizzaMatricola('B7015'), 7015);
  assert.equal(Flotta.normalizzaMatricola('BUS 1120'), 1120);
  assert.equal(Flotta.normalizzaMatricola(' 5921 '), 5921);
  assert.equal(Flotta.normalizzaMatricola('12A34'), 1234);
  assert.equal(Flotta.normalizzaMatricola(7015), 7015);
  assert.equal(Flotta.normalizzaMatricola(''), null);
  assert.equal(Flotta.normalizzaMatricola('Previsto'), null);
  assert.equal(Flotta.normalizzaMatricola('BUS'), null);
  assert.equal(Flotta.normalizzaMatricola('0'), null);
  assert.equal(Flotta.normalizzaMatricola(null), null);
});

test('il lookup distingue serie attiva, esclusa e altro operatore', () => {
  const serie = [{
    min: 395, max: 400, escluse: [395, 396, 397, 398, 400],
    modello: 'Prova', tipo: 'Autobus 12m', alimentazione: 'Elettrico', servizio: 'Urbano'
  }];
  assert.equal(Flotta.cerca(serie, 'B399').stato, 'ok');
  assert.equal(Flotta.cerca(serie, 399).modello, 'Prova');
  const esclusa = Flotta.cerca(serie, 'B395');
  assert.equal(esclusa.stato, 'non-disponibile');
  assert.equal(esclusa.serie, null);
  assert.equal(Flotta.cerca(serie, 401).stato, 'altro-operatore');
  assert.equal(Flotta.cerca(serie, 'Previsto'), null);
});

test('con intervalli sovrapposti vince il più stretto, esclusioni comprese', () => {
  const serie = [
    { min: 1, max: 9999, modello: 'Largo', tipo: 'Autobus 12m', alimentazione: 'Diesel', servizio: 'Urbano' },
    { min: 7001, max: 7060, escluse: [7015], modello: 'Stretto', tipo: 'Autobus 12m', alimentazione: 'Elettrico', servizio: 'Urbano' }
  ];
  assert.equal(Flotta.cerca(serie, 7020).modello, 'Stretto');
  assert.equal(Flotta.cerca(serie, 7015).stato, 'non-disponibile');
  assert.equal(Flotta.cerca(serie, 8000).modello, 'Largo');
});

test('la scheda aggiunge etichetta, icona, colore e lunghezza', () => {
  const serie = [
    { min: 7001, max: 7060, modello: 'Solaris Urbino IV 12 Hydrogen', tipo: 'Autobus 12m', alimentazione: 'Idrogeno', servizio: 'Urbano', foto: 'icons/flotta/prova.jpg' },
    { min: 4001, max: 4070, modello: 'IIA Menarini Citymood 12 LNG', tipo: 'Autobus 12m', alimentazione: 'Metano Liquido (LNG)', servizio: 'Suburbano/Interurbano' },
    { min: 8001, max: 8070, modello: 'Iveco Crealis Neo 18', tipo: 'Filosnodato 18m', alimentazione: 'Filobus / Elettrico', servizio: 'Filobus' },
    { min: 9001, max: 9070, modello: 'Iveco Bus Crossway', tipo: 'Autobus 12m', alimentazione: 'Diesel', servizio: 'Suburbano/Interurbano' }
  ];
  const idrogeno = Flotta.scheda(serie, 'B7015');
  assert.equal(idrogeno.etichetta, 'Idrogeno');
  assert.equal(idrogeno.lunghezza, '12m');
  assert.equal(idrogeno.icona, 'droplet');
  assert.equal(idrogeno.colore, 'elettrico');
  assert.equal(idrogeno.foto, 'icons/flotta/prova.jpg');
  assert.equal(Flotta.scheda(serie, 'B4001').etichetta, 'LNG');
  assert.equal(Flotta.scheda(serie, 'B4001').colore, 'metano');
  const filobus = Flotta.scheda(serie, 'B8001');
  assert.equal(filobus.etichetta, 'Filobus');
  assert.equal(filobus.icona, 'plug');
  assert.equal(filobus.colore, 'ibrido');
  assert.equal(filobus.lunghezza, '18m');
  assert.equal(Flotta.scheda(serie, 'B9001').colore, 'diesel');
  const mancante = Flotta.scheda(serie, 'B123');
  assert.equal(mancante.stato, 'altro-operatore');
  assert.equal(mancante.matricola, '123');
  assert.equal(mancante.modello, undefined);
});

test('il caricatore della flotta riprova dopo un errore o una risposta vuota', async () => {
  let chiamate = 0;
  const caricatore = Flotta.creaCaricatore(async () => {
    chiamate += 1;
    if (chiamate === 1) throw new Error('rete assente');
    if (chiamate === 2) return null;
    return {
      serie: [{ min: 399, max: 399, modello: 'Prova', tipo: 'Autobus 12m', alimentazione: 'Elettrico', servizio: 'Urbano' }]
    };
  });
  assert.equal(await caricatore.carica(), null);
  assert.equal(caricatore.caricato(), false);
  assert.equal(await caricatore.carica(), null);
  assert.equal(chiamate, 2);
  const serie = await caricatore.carica();
  assert.equal(chiamate, 3);
  assert.equal(serie.length, 1);
  assert.equal(serie[0].modello, 'Prova');
  assert.equal(caricatore.caricato(), true);
  await caricatore.carica();
  assert.equal(chiamate, 3);
});

test('il dataset della flotta rispetta schema, campi, esclusioni e foto', () => {
  assert.equal(dati.schema, 1);
  assert.equal(dati.fonti.length, 3);
  assert.ok(dati.serie.length > 50);
  const tipi = new Set(Scraper.TIPI);
  const alimentazioni = new Set(Scraper.ALIMENTAZIONI);
  const servizi = new Set(['Urbano', 'Suburbano/Interurbano', 'Filobus']);
  const intervalli = [];
  dati.serie.forEach((voce) => {
    assert.ok(Number.isInteger(voce.min) && voce.min > 0, 'min non valido: ' + JSON.stringify(voce));
    assert.ok(Number.isInteger(voce.max) && voce.max >= voce.min, 'max non valido: ' + JSON.stringify(voce));
    assert.ok(tipi.has(voce.tipo), 'tipo sconosciuto: ' + voce.tipo);
    assert.ok(alimentazioni.has(voce.alimentazione), 'alimentazione sconosciuta: ' + voce.alimentazione);
    assert.ok(servizi.has(voce.servizio), 'servizio sconosciuto: ' + voce.servizio);
    assert.equal(typeof voce.modello, 'string');
    assert.ok(voce.modello.trim().length > 0, 'modello vuoto in ' + voce.min + '-' + voce.max);
    (voce.escluse || []).forEach((n) => {
      assert.ok(Number.isInteger(n) && n >= voce.min && n <= voce.max, 'esclusa fuori intervallo: ' + n);
    });
    if (voce.foto) {
      assert.match(voce.foto, /^icons\/flotta\/[a-z0-9-]+\.jpg$/);
      const file = path.join(radice, voce.foto);
      assert.ok(fs.existsSync(file), 'foto mancante: ' + voce.foto);
      const testa = fs.readFileSync(file).subarray(0, 2);
      assert.deepEqual([...testa], [0xFF, 0xD8], 'foto non JPEG: ' + voce.foto);
    }
    intervalli.push(voce);
  });
  assert.equal(Scraper.valida(dati).length, 0);
  // Nessuna sovrapposizione attiva nel dataset pubblicato.
  const ordinate = intervalli.slice().sort((a, b) => a.min - b.min);
  for (let i = 1; i < ordinate.length; i += 1) {
    assert.ok(ordinate[i].min > ordinate[i - 1].max,
      'intervalli sovrapposti: ' + ordinate[i - 1].min + '-' + ordinate[i - 1].max +
      ' e ' + ordinate[i].min + '-' + ordinate[i].max);
  }
  // Tutte le foto presenti in icons/flotta sono referenziate dal JSON.
  const cartella = path.join(radice, 'icons', 'flotta');
  const suDisco = fs.readdirSync(cartella).filter((f) => /\.jpg$/i.test(f));
  const riferite = new Set(intervalli.filter((v) => v.foto).map((v) => path.basename(v.foto)));
  assert.deepEqual(suDisco.sort(), Array.from(riferite).sort());
});

test('il validatore dello script rifiuta sovrapposizioni e campi fuori schema', () => {
  const base = {
    schema: 1,
    fonti: ['https://www.tplitalia.it/TPER/TPER_AutobusUrbani.php',
      'https://www.tplitalia.it/TPER/TPER_AutobusSubIntNCC.php',
      'https://www.tplitalia.it/TPER/TPER_Filobus.php'],
    serie: [{ min: 7001, max: 7060, modello: 'Solaris', tipo: 'Autobus 12m', alimentazione: 'Idrogeno', servizio: 'Urbano' }]
  };
  assert.equal(Scraper.valida(base).length, 0);
  const doppia = {
    ...base,
    serie: base.serie.concat([{ min: 7050, max: 7080, modello: 'Altro', tipo: 'Autobus 12m', alimentazione: 'Diesel', servizio: 'Urbano' }])
  };
  assert.ok(Scraper.valida(doppia).some((errore) => /sovrapp/.test(errore)));
  const schema = { ...base, serie: [{ ...base.serie[0], min: 80, max: 70 }] };
  assert.ok(Scraper.valida(schema).length > 0);
  const esclusa = { ...base, serie: [{ ...base.serie[0], escluse: [9999] }] };
  assert.ok(Scraper.valida(esclusa).length > 0);
});
