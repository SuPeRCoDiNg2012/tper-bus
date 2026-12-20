'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Intelligenza = require('../intelligenza.js');
const Realtime = require('../realtime.js');

test('la confidenza live scende con l’anticipo: vicino 56–59 s, lontano 87–93 s', () => {
  const vicino = Intelligenza.confidenzaLive({ leadSecondi: 30, etaSecondi: 0 });
  const medio = Intelligenza.confidenzaLive({ leadSecondi: 90, etaSecondi: 0 });
  const lontano = Intelligenza.confidenzaLive({ leadSecondi: 300, etaSecondi: 0 });
  const moltoLontano = Intelligenza.confidenzaLive({ leadSecondi: 600, etaSecondi: 0 });
  assert.ok(vicino > medio && medio > lontano);
  assert.ok(vicino <= 0.92, 'nessuna riga live arriva al 100%');
  assert.ok(vicino > 0.85 && lontano < 0.78);
  assert.ok(lontano >= 0.7);
  assert.ok(moltoLontano < 0.75);
  assert.ok(Intelligenza.confidenzaLive({}) < 0.75);
  assert.ok(Intelligenza.confidenzaLive({}) >= 0.35);
});

test('l’età del feed riduce la confidenza, soprattutto vicino all’arrivo', () => {
  const vicinoFresco = Intelligenza.confidenzaLive({ leadSecondi: 90, etaSecondi: 0 });
  const vicinoVecchio = Intelligenza.confidenzaLive({ leadSecondi: 90, etaSecondi: 90 });
  const lontanoFresco = Intelligenza.confidenzaLive({ leadSecondi: 300, etaSecondi: 0 });
  const lontanoVecchio = Intelligenza.confidenzaLive({ leadSecondi: 300, etaSecondi: 90 });
  assert.ok(vicinoVecchio < vicinoFresco);
  assert.ok(lontanoVecchio < lontanoFresco);
  assert.ok(vicinoFresco - vicinoVecchio > lontanoFresco - lontanoVecchio);
  assert.ok(Intelligenza.erroreAttesoSecondi(90, 90) > Intelligenza.erroreAttesoSecondi(90, 0));
  assert.ok(Intelligenza.erroreAttesoSecondi(90, 15) === Intelligenza.erroreAttesoSecondi(90, 0),
    'sotto i 30 s il feed è ancora fresco');
});

test('propagaRitardi calibra le tappe live e lascia storico e programmato', () => {
  const tappe = [
    { arrivo: 1000, partenza: 900 },
    { arrivo: 1500, partenza: 1400 },
    { arrivo: 2000, partenza: 1900 }
  ];
  const esito = Intelligenza.propagaRitardi(tappe, [120, 60, null], {
    leadSecondi: [60, 450, null],
    etaSecondi: [0, 90, null]
  });
  assert.equal(esito[0].stato, 'live');
  assert.equal(esito[1].stato, 'live');
  assert.ok(esito[0].confidenza > esito[1].confidenza);
  assert.ok(esito[0].confidenza < 0.92);
  assert.ok(esito[1].confidenza < 0.8);
  const storico = Intelligenza.propagaRitardi([
    { arrivo: 1000, partenza: 900, ritardoPrevisto: 180 }
  ], [null], {});
  assert.equal(storico[0].stato, 'stimato');
  assert.equal(storico[0].confidenza, 0.5);
  const programmato = Intelligenza.propagaRitardi([{ arrivo: 1000, partenza: 900 }], [null], {});
  assert.equal(programmato[0].stato, 'programmato');
  assert.equal(programmato[0].confidenza, 0.6);
});

test('creaStima usa la confidenza calibrata per le fonti live', () => {
  const vicino = Realtime.creaStima({ valore: 60, fonte: 'busone', leadSecondi: 60, etaSecondi: 0 });
  const lontano = Realtime.creaStima({ valore: 60, fonte: 'busone', leadSecondi: 420, etaSecondi: 0 });
  assert.ok(vicino.confidenza > lontano.confidenza);
  assert.ok(vicino.confidenza <= 0.92);
  assert.ok(lontano.confidenza < 0.8);
  const senzaAnticipo = Realtime.creaStima({ valore: 60, fonte: 'hellobus' });
  assert.ok(senzaAnticipo.confidenza < 0.8);
  const esplicita = Realtime.creaStima({ valore: 60, fonte: 'hellobus', confidenza: 0.8 });
  assert.equal(esplicita.confidenza, 0.8);
});
