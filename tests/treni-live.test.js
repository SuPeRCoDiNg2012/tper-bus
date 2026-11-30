const test = require('node:test');
const assert = require('node:assert/strict');

const TL = require('../treni-live.js');

function epoch(ore, minuti) {
  return Math.floor(new Date(2026, 10, 29, ore, minuti, 0).getTime() / 1000);
}

const MAPPA = {
  fermate: {
    TRN001: { rf: '05043', nome: 'Bologna C.le/AV', m: 0 },
    TRN010: { rf: '05054', nome: 'Imola', m: 0 },
    TRN011: { rf: '05131', nome: 'Pianoro', m: 0 }
  }
};

function feed(entita) {
  return { header: { timestamp: epoch(8, 0) }, entity: entita };
}

function corsa(id, partenza, arrivo, ritardo, extra) {
  return {
    tripUpdate: {
      trip: { tripId: id },
      stopTimeUpdate: [
        {
          stopId: '05043:platform:1',
          departure: { time: epoch(8, partenza), delay: ritardo },
          arrival: { time: epoch(8, partenza), delay: ritardo }
        },
        {
          stopId: '05054',
          departure: { time: epoch(8, arrivo), delay: ritardo + 60 },
          arrival: { time: epoch(8, arrivo), delay: ritardo + 60 }
        }
      ]
    },
    ...extra
  };
}

test('il feed GTFS-RT si aggancia alla tappa per stazione e orario', async () => {
  global.fetch = async (url) => ({
    ok: true,
    json: async () => (String(url).includes('treni-rt') ? MAPPA : feed([
      corsa('REG 1234', 2, 32, 240)
    ]))
  });
  TL.dimentica();
  await TL.prepara();

  const elenco = TL.indice(feed([corsa('REG 1234', 2, 32, 240)]));
  const trovato = TL.trova(elenco, {
    tipo: 1, da: 'TRN001', a: 'TRN010', partenza: 8 * 3600
  });
  assert.equal(trovato.corsa, 'REG 1234');
  assert.equal(trovato.partenza, 240);
  // Il ritardo all'arrivo è quello della fermata di discesa, non della salita.
  assert.equal(trovato.arrivo, 300);
  assert.equal(trovato.cancellata, false);

  // Stessa rotta ma un altro treno, 10 minuti dopo: non è quello della tappa.
  assert.equal(TL.trova(elenco, {
    tipo: 2, da: 'TRN001', a: 'TRN010', partenza: 8 * 3600 + 600
  }), null);
  // Stazione non mappata: nessun dato, nessun ritardo inventato.
  assert.equal(TL.trova(elenco, {
    tipo: 1, da: 'TRN999', a: 'TRN010', partenza: 8 * 3600
  }), null);
});

test('una corsa cancellata si riconosce e non diventa un ritardo', async () => {
  await TL.prepara();
  const cancellata = corsa('REG 9', 10, 40, 0);
  cancellata.tripUpdate.stopTimeUpdate[0].scheduleRelationship = 'CANCELED';
  const elenco = TL.indice(feed([cancellata]));
  const trovato = TL.trova(elenco, {
    tipo: 1, da: 'TRN001', a: 'TRN010', partenza: 8 * 3600 + 480
  });
  assert.equal(trovato.cancellata, true);
  assert.equal(trovato.partenza, 0);
});
