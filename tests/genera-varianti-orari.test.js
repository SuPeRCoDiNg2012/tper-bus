'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const RADICE = path.join(__dirname, '..');

function python() {
  const candidati = [process.env.PYTHON, 'python3', 'python', 'py'].filter(Boolean);
  for (const comando of candidati) {
    const prova = spawnSync(comando, ['--version'], { encoding: 'utf8' });
    if (prova.status === 0) return comando;
  }
  return null;
}

function scrivi(file, contenuto) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, contenuto);
}

test('varianti BusOne: abbina le corse con i nuovi codici fermata (stop_code)', () => {
  const comando = python();
  assert.ok(comando, 'serve Python per eseguire scripts/genera-varianti-orari.py');
  const cartella = fs.mkdtempSync(path.join(os.tmpdir(), 'varianti-orari-'));
  try {
    const orari = path.join(cartella, 'orari.json');
    scrivi(orari, JSON.stringify({
      aggiornato: '2026-12-29',
      fermate: ['101', '102', '103'],
      linee: [['19', 3]],
      servizi: [[63, 20260101, 20261231]],
      eccezioni: {},
      corse: [
        // fermata 101 indice 0, ore 08:00, poi +1 fermata (102) dopo 300 s
        [0, 0, 0, 8 * 3600, 1, 300]
      ]
    }));
    const gtfs = path.join(cartella, 'gtfs');
    scrivi(path.join(gtfs, 'routes.txt'),
      'route_id,route_short_name\nr1,19A\n');
    scrivi(path.join(gtfs, 'trips.txt'),
      'route_id,service_id,trip_id\nr1,s1,trip1\n');
    scrivi(path.join(gtfs, 'stops.txt'), [
      'stop_id,stop_code,stop_name,stop_lat,stop_lon',
      'f999001,101,FERMATA A,44.49,11.34',
      'b999002,102,FERMATA B,44.50,11.35',
      'f999003,,FERMATA C,44.51,11.36',
      ''
    ].join('\n'));
    scrivi(path.join(gtfs, 'stop_times.txt'), [
      'trip_id,arrival_time,departure_time,stop_id,stop_sequence',
      'trip1,08:00:00,08:00:00,f999001,1',
      'trip1,08:05:00,08:05:00,b999002,2',
      ''
    ].join('\n'));
    const uscita = path.join(cartella, 'varianti-orari.json');
    const esito = spawnSync(comando, [
      path.join(RADICE, 'scripts', 'genera-varianti-orari.py'),
      '--gtfs', gtfs, '--orari', orari, '--uscita', uscita
    ], { encoding: 'utf8' });
    assert.equal(esito.status, 0, esito.stderr || esito.stdout);

    // Stessa chiave FNV usata da routing.js: "19|28800|101,102".
    const routing = require('../routing');
    const attesa = routing.chiaveCorsa('19', 8 * 3600, ['101', '102']);
    const dati = JSON.parse(fs.readFileSync(uscita, 'utf8'));
    assert.equal(dati.schema, 2);
    assert.equal(dati.orariAggiornato, '2026-12-29');
    assert.equal(dati.chiavi[attesa], '19A');
    assert.equal(Object.keys(dati.chiavi).length, 1);
    assert.match(esito.stdout, /1 chiavi con variante \(1 dal GTFS/);
  } finally {
    fs.rmSync(cartella, { recursive: true, force: true });
  }
});
