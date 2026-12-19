'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const TL = require('../treni-live.js');
const Tempo = require('../tempo.js');

function epoch(ora) {
  return Math.floor(Tempo.istanteDaGiornoOra('2026-11-29', ora) / 1000);
}

const MAPPA = {
  fermate: {
    TRN001: { rf: '05043', nome: 'Bologna C.le/AV', m: 0 },
    TRN010: { rf: '05054', nome: 'Imola', m: 0 }
  }
};

function corsa(id, orario, ritardo) {
  return {
    tripUpdate: {
      trip: { tripId: id },
      stopTimeUpdate: [
        { stopId: '05043', departure: { time: epoch(orario) + ritardo, delay: ritardo }, arrival: { time: epoch(orario) + ritardo, delay: ritardo } },
        { stopId: '05054', departure: { time: epoch('08:30') + ritardo + 60, delay: ritardo + 60 }, arrival: { time: epoch('08:30') + ritardo + 60, delay: ritardo + 60 } }
      ]
    }
  };
}

async function prepara() {
  const originale = global.fetch;
  global.fetch = async (url) => ({
    ok: true,
    json: async () => (String(url).includes('treni-rt') ? MAPPA : { header: { timestamp: epoch('08:00') }, entity: [] })
  });
  TL.dimentica();
  await TL.prepara();
  global.fetch = originale;
}

test('TreniLive con 10 minuti di ritardo confronta l’orario di tabella', async () => {
  await prepara();
  const elenco = TL.indice({ header: { timestamp: epoch('08:00') }, entity: [corsa('REG 1234', '08:00', 600)] });
  const trovato = TL.trova(elenco, { tipo: 1, da: 'TRN001', a: 'TRN010', partenza: 8 * 3600 });
  assert.ok(trovato);
  assert.equal(trovato.corsa, 'REG 1234');
  assert.equal(trovato.partenza, 600);
  assert.equal(trovato.arrivo, 660);
});

test('TreniLive usa il numero treno e rifiuta i casi ambigui', async () => {
  await prepara();
  const elenco = TL.indice({
    header: { timestamp: epoch('08:00') },
    entity: [corsa('REG 1234', '08:00', 120), corsa('REG 9999', '08:00', 60)]
  });
  assert.equal(TL.trova(elenco, { tipo: 1, da: 'TRN001', a: 'TRN010', partenza: 8 * 3600 }), null);
  const scelto = TL.trova(elenco, {
    tipo: 1, da: 'TRN001', a: 'TRN010', partenza: 8 * 3600, numeroTreno: '1234'
  });
  assert.ok(scelto);
  assert.equal(scelto.corsa, 'REG 1234');
  assert.equal(scelto.partenza, 120);
});

test('TreniLive riconosce la cancellazione dell’intera corsa', async () => {
  await prepara();
  const annullata = corsa('REG 77', '08:00', 0);
  annullata.tripUpdate.trip.schedule_relationship = 'CANCELED';
  const elenco = TL.indice({ header: { timestamp: epoch('08:00') }, entity: [annullata] });
  const trovato = TL.trova(elenco, { tipo: 1, da: 'TRN001', a: 'TRN010', partenza: 8 * 3600 });
  assert.ok(trovato);
  assert.equal(trovato.cancellata, true);
  assert.equal(trovato.partenza, 0);
});
