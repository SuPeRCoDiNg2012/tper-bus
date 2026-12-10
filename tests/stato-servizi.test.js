'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Stato = require('../stato-servizi');

test('un servizio appena registrato è online e conserva latenza e orario', () => {
  const registro = Stato.crea();
  Stato.registra(registro, 'hellobus', {
    ok: true,
    latenza: 420,
    quando: 1000
  }, 1000);
  const voce = Stato.statoCorrente(registro, 'hellobus', 1000);
  assert.equal(voce.stato, 'ok');
  assert.equal(voce.latenza, 420);
  assert.equal(voce.ultimoSuccesso, 1000);
  assert.equal(Stato.riepilogo(registro, 1000).stato, 'sconosciuto');
});

test('un errore non cancella l’ultimo successo ma cambia lo stato', () => {
  const registro = Stato.crea();
  Stato.registra(registro, 'busone', { ok: true, quando: 1000 }, 1000);
  Stato.registra(registro, 'busone', { ok: false, errore: 'HTTP 503', http: 503 }, 5000);
  const voce = Stato.statoCorrente(registro, 'busone', 5000);
  assert.equal(voce.stato, 'offline');
  assert.equal(voce.ultimoSuccesso, 1000);
  assert.equal(voce.errore, 'HTTP 503');
  assert.equal(voce.tentativi, 1);
});

test('un dato fermo da troppo tempo diventa vecchio, non verde', () => {
  const registro = Stato.crea();
  Stato.registra(registro, 'hellobus', { ok: true, quando: 0 }, 0);
  const voce = Stato.statoCorrente(registro, 'hellobus', 5 * 60000);
  assert.equal(voce.stato, 'vecchio');
  assert.equal(voce.eta, 5 * 60000);
});

test('degradato e offline sono distinti nel riepilogo', () => {
  const registro = Stato.crea();
  Stato.registra(registro, 'hellobus', { ok: true, stato: 'degradato', errore: 'contenuto' }, 1000);
  assert.equal(Stato.riepilogo(registro, 1000).stato, 'degradato');
  assert.equal(Stato.etichetta('degradato'), 'degradato');
  assert.match(Stato.messaggio(Stato.riepilogo(registro, 1000)), /dati non validi/);
});

test('il backoff cresce e si ferma al tetto', () => {
  assert.equal(Stato.attesaRetry(0, 30000, 600000), 30000);
  assert.equal(Stato.attesaRetry(1, 30000, 600000), 60000);
  assert.equal(Stato.attesaRetry(4, 30000, 600000), 480000);
  assert.equal(Stato.attesaRetry(99, 30000, 600000), 600000);
});

test('i percorsi a piedi sono controllati su Valhalla, non sul vecchio OSRM', () => {
  const piedi = Stato.SERVIZI.find((voce) => voce.id === 'piedi');
  assert.ok(piedi, 'manca il servizio piedi');
  assert.match(piedi.nome, /Valhalla/);
  assert.equal(Stato.SERVIZI.some((voce) => voce.id === 'osrm'), false);
});

test('un registro vuoto non finge che vada tutto bene', () => {
  const r = Stato.riepilogo(Stato.crea(), 1000);
  assert.equal(r.stato, 'sconosciuto');
  assert.ok(r.voci.every((voce) => voce.stato === 'sconosciuto'));
  assert.match(Stato.messaggio(r), /non ancora verificato/);
});

function feedTper(timestamp) {
  return {
    header: { gtfs_realtime_version: '2.0', timestamp: timestamp },
    entity: [{
      trip_update: {
        trip: { trip_id: 't1', route_id: 'r25', start_date: '20261201' },
        stop_time_update: [{
          stop_id: 'f100',
          arrival: { delay: 60, time: timestamp }
        }]
      }
    }]
  };
}

function feedTreni(timestamp) {
  return {
    header: { gtfsRealtimeVersion: '2.0', timestamp: String(timestamp) },
    entity: [{
      tripUpdate: {
        trip: { tripId: '0083_10083_0', routeId: 'r1', startDate: '20261201' },
        stopTimeUpdate: [{
          stopId: '01020',
          arrival: { delay: 0, time: String(timestamp) }
        }]
      }
    }]
  };
}

function feedBusone(timestamp) {
  return {
    header: { gtfs_realtime_version: '2.0', timestamp: timestamp },
    entity: [{
      vehicle: {
        trip: { trip_id: 't1', route_id: 'r98' },
        position: { latitude: 44.49, longitude: 11.34 },
        timestamp: timestamp
      }
    }]
  };
}

test('feed TPER e Trenitalia: forma reale e freschezza', () => {
  const adesso = 1796132242000;
  const tper = Stato.analizzaFeed('tper', feedTper(1796132242), adesso);
  assert.equal(tper.stato, 'ok');
  assert.equal(tper.ok, true);
  assert.equal(tper.entita, 1);
  assert.equal(tper.valide, 1);
  assert.equal(tper.etaSec, 0);
  assert.equal(tper.fonteTempo, 'header.timestamp');

  const treni = Stato.analizzaFeed('treni', feedTreni(1796132242), adesso);
  assert.equal(treni.stato, 'ok');
  assert.equal(treni.valide, 1);
  assert.equal(treni.fonteTempo, 'header.timestamp');
});

test('feed fermo: il timestamp vecchio diventa «vecchio»', () => {
  const vecchio = 1796132242;
  const esito = Stato.analizzaFeed('tper', feedTper(vecchio), (vecchio + 6 * 60) * 1000);
  assert.equal(esito.stato, 'vecchio');
  assert.equal(esito.ok, false);
  assert.match(esito.motivo, /feed fermo/);
});

test('cambio di schema: trip o posizione mancanti non passano per validi', () => {
  const adesso = 1796132242000;
  const rotto = {
    header: { gtfs_realtime_version: '2.0', timestamp: 1796132242 },
    entity: [{ trip_update: { trip: {} } }]
  };
  const esito = Stato.analizzaFeed('tper', rotto, adesso);
  assert.equal(esito.stato, 'degradato');
  assert.equal(esito.valide, 0);
  assert.match(esito.motivo, /nessuna entità/);

  const senzaEntity = { header: { gtfs_realtime_version: '2.0', timestamp: 1796132242 } };
  assert.equal(Stato.analizzaFeed('treni', senzaEntity, adesso).stato, 'degradato');
  assert.equal(Stato.analizzaFeed('busone', senzaEntity, adesso).stato, 'degradato');
});

test('BusOne: accetta le posizioni reali e scarta coordinate impossibili', () => {
  const adesso = 1796132242000;
  const valido = Stato.analizzaFeed('busone', feedBusone(1796132242), adesso);
  assert.equal(valido.stato, 'ok');
  assert.equal(valido.valide, 1);

  const rotto = feedBusone(1796132242);
  rotto.entity[0].vehicle.position.latitude = 200;
  const esito = Stato.analizzaFeed('busone', rotto, adesso);
  assert.equal(esito.stato, 'degradato');
  assert.equal(esito.valide, 0);
});
