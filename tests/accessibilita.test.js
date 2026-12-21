'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Accessibilita = require('../accessibilita');

const recordValido = {
  id: 'F1',
  nome: 'Fermata di prova',
  livello: 'accessibile',
  fonte: 'Comune di Bologna',
  fonteUrl: 'https://example.org/accessibilita',
  verificato: '2026-11-30',
  caratteristiche: { banchina: true, rampa: false },
  note: 'Banchina piena'
};

test('senza fonte, link o data il livello resta sconosciuto', () => {
  ['fonte', 'fonteUrl', 'verificato'].forEach((campo) => {
    const voce = Object.assign({}, recordValido);
    delete voce[campo];
    const pulito = Accessibilita.normalizzaFermata(voce);
    assert.equal(pulito.livello, 'sconosciuto', 'campo mancante: ' + campo);
  });
});

test('un link non http(s) non vale come fonte verificata', () => {
  const voce = Object.assign({}, recordValido, { fonteUrl: 'javascript:alert(1)' });
  assert.equal(Accessibilita.normalizzaFermata(voce).livello, 'sconosciuto');
});

test('un record verificato conserva livello, fonte e data', () => {
  const pulito = Accessibilita.normalizzaFermata(recordValido);
  assert.equal(pulito.livello, 'accessibile');
  assert.equal(pulito.fonte, 'Comune di Bologna');
  assert.equal(pulito.verificato, '2026-11-30');
  assert.equal(pulito.caratteristiche.banchina, true);
  assert.equal(pulito.caratteristiche.rampa, false);
  // Una caratteristica non indicata non diventa «no»: resta sconosciuta.
  assert.equal(pulito.caratteristiche.ascensore, null);
});

test('il default per una fermata assente è sconosciuto, non accessibile', () => {
  const dati = Accessibilita.normalizza({ schema: 2, fermate: [recordValido] });
  const assente = Accessibilita.record(dati, 'MAI-VISTA');
  assert.equal(assente.livello, 'sconosciuto');
  assert.equal(assente.sconosciuto, true);
  assert.equal(Accessibilita.etichetta(assente.livello, 'it'), 'Accessibilità sconosciuta');
  assert.match(Accessibilita.descrizione(assente, 'it'), /Non significa che non sia accessibile/);
});

test('riepilogo: le sconosciute non vengono spacciate per accessibili', () => {
  const dati = Accessibilita.normalizza({ schema: 2, fermate: [recordValido] });
  const risultato = Accessibilita.riepilogo(dati, ['F1', 'F1', 'F2']);
  assert.equal(risultato.totale, 2);
  assert.equal(risultato.accessibili, 1);
  assert.equal(risultato.sconosciuti, 1);
  assert.deepEqual(risultato.fermateSconosciute, ['F2']);
  assert.equal(risultato.livello, 'sconosciuto');
});

test('una fermata non accessibile rende il riepilogo non accessibile', () => {
  const dati = Accessibilita.normalizza({
    schema: 2,
    fermate: [recordValido, Object.assign({}, recordValido, {
      id: 'F2', livello: 'non-accessibile'
    })]
  });
  const risultato = Accessibilita.riepilogo(dati, ['F1', 'F2']);
  assert.equal(risultato.livello, 'non-accessibile');
  assert.deepEqual(risultato.fermateNonAccessibili, ['F2']);
  assert.equal(risultato.sconosciuti, 0);
});

test('dettagli stazione: elenchi e Sala Blu restano opzionali', () => {
  const pulito = Accessibilita.normalizzaFermata(Object.assign({}, recordValido, {
    stazione: {
      ingressi: [{ nome: 'Ingresso 1', accessibile: true }],
      binari: [{ nome: 'Binario 1', accessibile: null }],
      ascensori: ['Ascensore A'],
      uscite: [],
      salaBlu: { disponibile: true, telefono: '800 123 456' },
      stepFree: false,
      note: 'Rampa sul lato ovest',
      fonte: 'RFI',
      fonteUrl: 'https://www.rfi.it/',
      verificato: '2026-11-30'
    }
  }));
  assert.equal(pulito.stazione.ingressi[0].nome, 'Ingresso 1');
  assert.equal(pulito.stazione.ascensori[0].accessibile, null);
  assert.equal(pulito.stazione.salaBlu.telefono, '800 123 456');
  assert.equal(pulito.stazione.stepFree, false);
  assert.equal(Accessibilita.stepFreePronto({ schema: 2, fermate: [pulito] }), false);
});

test('tratta: una fermata senza dato non viene spacciata per accessibile', () => {
  const dati = Accessibilita.normalizza({ schema: 2, fermate: [recordValido] });
  const soloUna = Accessibilita.tratta(Accessibilita.record(dati, 'F1'), null);
  // La tratta intera non è verificata: il livello resta sconosciuto, con la
  // copertura parziale che dice quante fermate sono note.
  assert.equal(soloUna.livello, 'sconosciuto');
  assert.equal(soloUna.copertura, 'parziale');
  assert.equal(soloUna.noti, 1);
  assert.equal(soloUna.a, null);
  assert.equal(Accessibilita.tratta(null, null), null);
});

test('tratta: vince il livello peggiore fra salita e discesa', () => {
  const dati = Accessibilita.normalizza({
    schema: 2,
    fermate: [
      recordValido,
      Object.assign({}, recordValido, { id: 'F2', livello: 'parziale' }),
      Object.assign({}, recordValido, { id: 'F3', livello: 'non-accessibile' })
    ]
  });
  const parziale = Accessibilita.tratta(Accessibilita.record(dati, 'F1'), Accessibilita.record(dati, 'F2'));
  assert.equal(parziale.livello, 'parziale');
  assert.equal(parziale.copertura, 'completa');
  assert.equal(parziale.etichetta, 'Parzialmente accessibile');
  const nonAccessibile = Accessibilita.tratta(Accessibilita.record(dati, 'F1'), Accessibilita.record(dati, 'F3'));
  assert.equal(nonAccessibile.livello, 'non-accessibile');
  // Le due fonti coincidono: la tratta può mostrarle insieme.
  assert.equal(nonAccessibile.fonte, 'Comune di Bologna');
  assert.equal(nonAccessibile.verificato, '2026-11-30');
});

test('copertura e link di segnalazione sono calcolabili', () => {
  const dati = Accessibilita.normalizza({ schema: 2, fermate: [recordValido] });
  const copertura = Accessibilita.copertura(dati, ['F1', 'F2']);
  assert.equal(copertura.noti, 1);
  assert.equal(copertura.sconosciuti, 1);
  assert.equal(copertura.percentuale, 0.5);
  const url = Accessibilita.urlSegnalazione(Accessibilita.record(dati, 'F1'), 'Fermata di prova');
  assert.match(url, /^https:\/\/github\.com\/.+\/issues\/new\?title=/);
  assert.match(url, /Accessibilit%C3%A0%20da%20verificare/);
});

test('problemi: fermate non accessibili e guasti live, divisi tra salita e discesa', () => {
  const nomi = { da: 'Ugo Bassi', a: 'Stazione' };
  const tratta = {
    da: { livello: 'non-accessibile' },
    a: { livello: 'accessibile' },
    liveDa: { stepFree: false },
    liveA: { stepFree: true }
  };
  const elenco = Accessibilita.problemi(tratta, nomi);
  assert.equal(elenco.length, 2);
  assert.ok(elenco.every((voce) => voce.fase === 'salita'));
  assert.equal(elenco[0].testo, 'Fermata di salita non accessibile · Ugo Bassi');
  assert.equal(elenco[1].testo, 'Ascensore o accesso guasto alla salita · Ugo Bassi');
  const discesa = Accessibilita.problemi({
    da: { livello: 'accessibile' }, a: { livello: 'non-accessibile' }, liveDa: null, liveA: { stepFree: false }
  }, nomi);
  assert.equal(discesa.length, 2);
  assert.ok(discesa.every((voce) => voce.fase === 'discesa'));
  assert.equal(discesa[0].testo, 'Fermata di discesa non accessibile · Stazione');
  assert.equal(discesa[1].testo, 'Ascensore o accesso guasto alla discesa · Stazione');
  assert.deepEqual(Accessibilita.problemi(null, null), []);
  assert.deepEqual(Accessibilita.problemi({ da: { livello: 'accessibile' }, a: null }, nomi), []);
  const senzaNomi = Accessibilita.problemi({ da: { livello: 'non-accessibile' } }, {});
  assert.equal(senzaNomi[0].testo, 'Fermata di salita non accessibile · fermata di salita');
});
