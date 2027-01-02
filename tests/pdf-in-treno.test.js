'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const { estraiColonne, tempiSecondi } = require('../scripts/pdf-in-treno.js');
const { estraiCorse: estraiS1 } = require('../scripts/aggiungi-s1.js');
const { estraiCorse: estraiS2 } = require('../scripts/aggiungi-treni-locali.js');
const RADICE = path.join(__dirname, '..');

function metti(pezzi, lunghezza = 0) {
  const fine = Math.max(lunghezza, ...pezzi.map(([pos, testo]) => pos + testo.length));
  const riga = new Array(fine).fill(' ');
  pezzi.forEach(([pos, testo]) => {
    for (let i = 0; i < testo.length; i += 1) riga[pos + i] = testo[i];
  });
  return riga.join('').replace(/\s+$/, '');
}

// Ricostruisce un blocco «IN TRENO» con simboli, codici, note, riga Km e
// fermate allineate alle colonne. `noteKm` sono le note sulla riga Km.
function creaTesto({ simboli, codici, note, noteKm, righe }) {
  const posKm = 6;
  const maxNome = Math.max(...righe.map((r) => r.nome.length));
  const inizio = posKm + 2 + maxNome + 2;
  const pos = codici.map((_, i) => inizio + i * 9);
  const out = [];
  out.push(metti(codici.map((_, i) => (simboli[i] ? [pos[i], simboli[i]] : null)).filter(Boolean)));
  out.push(metti(codici.map((c, i) => [pos[i], c])));
  if (note) {
    out.push(metti(note.map((n, i) => (n ? [Math.round(pos[i] + 2.5 - n.length / 2), n] : null)).filter(Boolean)));
  }
  const km = [[posKm, 'Km']];
  if (noteKm) {
    noteKm.forEach((n, i) => {
      if (n) km.push([Math.round(pos[i] + 2.5 - n.length / 2), n]);
    });
  }
  out.push(metti(km));
  righe.forEach((r) => {
    const pezzi = [[5, String(r.km)], [8, r.nome]];
    r.orari.forEach((o, i) => {
      if (o) pezzi.push([pos[i], o]);
    });
    out.push(metti(pezzi));
  });
  return out.join('\n');
}

function python() {
  const candidati = [process.env.PYTHON, 'python3', 'python', 'py'].filter(Boolean);
  for (const comando of candidati) {
    const prova = spawnSync(comando, ['--version'], { encoding: 'utf8' });
    if (prova.status === 0) return comando;
  }
  return null;
}

test('pdf-in-treno: legge simboli, colonne, note multi-cifra e note sulla riga Km', () => {
  const testo = creaTesto({
    simboli: ['L', '0', '¥'],
    codici: ['90001', 'B5001', '90002'],
    note: ['48', null, '123'],
    noteKm: [null, '7', null],
    righe: [
      { km: 0, nome: 'Alfa', orari: ['05.30', '06.00', '07.00'] },
      { km: 10, nome: 'Beta', orari: ['05.45', '06.20', '07.15'] },
      { km: 20, nome: 'Gamma', orari: ['06.00', '06.35', '07.30'] }
    ]
  });
  const colonne = estraiColonne(testo, ['Alfa', 'Beta', 'Gamma']);
  assert.equal(colonne.length, 3);
  assert.deepEqual(colonne.map((c) => [c.codice, c.simbolo, c.note, c.pagina]), [
    ['90001', 'L', '48', 1],
    ['B5001', '0', '7', 1],
    ['90002', '¥', '123', 1]
  ]);
  assert.deepEqual(colonne[0].fermate, [
    { nome: 'Alfa', minuti: 330 },
    { nome: 'Beta', minuti: 345 },
    { nome: 'Gamma', minuti: 360 }
  ]);
  assert.deepEqual(colonne[2].fermate.map((f) => f.minuti), [420, 435, 450]);
});

test('pdf-in-treno: i tempi continuano dopo mezzanotte solo con salto ampio', () => {
  assert.deepEqual(tempiSecondi([
    { minuti: 23 * 60 + 50 },
    { minuti: 5 },
    { minuti: 20 }
  ]), [85800, 86700, 87600]);
  assert.equal(tempiSecondi([{ minuti: 5 * 60 + 50 }, { minuti: 5 * 60 + 40 }]), null);
});

test('S1A: importa tutte le colonne L valide (nota 8 compresa) e deduplica le copie', () => {
  const testoAndata = creaTesto({
    simboli: ['L', 'L', '0'],
    codici: ['90001', '90002', 'B5001'],
    note: ['8', '8', null],
    noteKm: [null, null, null],
    righe: [
      { km: 0, nome: 'Bologna Centrale', orari: ['06.00', '06.00', '06.10'] },
      { km: 45, nome: 'Porretta Terme', orari: ['07.30', '07.30', '07.40'] }
    ]
  });
  const testoRitorno = creaTesto({
    simboli: ['L', 'L'],
    codici: ['90003', '90004'],
    note: ['8', '8'],
    noteKm: [null, null],
    righe: [
      { km: 45, nome: 'Porretta Terme', orari: ['08.00', '08.00'] },
      { km: 0, nome: 'Bologna Centrale', orari: ['09.30', '09.30'] }
    ]
  });
  const testo = testoAndata + '\n' + testoRitorno;
  const esito = estraiS1(testo);
  assert.equal(esito.scartate.length, 0);
  assert.equal(esito.lette, 4);
  assert.equal(esito.corse.length, 2);
  assert.equal(esito.corse.filter((c) => c.direzione === 'andata').length, 1);
  assert.equal(esito.corse.filter((c) => c.direzione === 'ritorno').length, 1);
  const andata = esito.corse.find((c) => c.direzione === 'andata');
  assert.deepEqual(andata.fermate, ['TRN001', 'TRN037']);
  assert.deepEqual(andata.tempi, [21600, 27000]);
});

test('S2A: importa le colonne L e ignora i bus sostitutivi 0', () => {
  const testo = creaTesto({
    simboli: ['L', '0'],
    codici: ['90001', 'B5001'],
    note: [null, null],
    noteKm: [null, null],
    righe: [
      { km: 0, nome: 'Bologna Centrale', orari: ['06.00', '06.10'] },
      { km: 20, nome: 'Vignola', orari: ['06.20', '06.30'] }
    ]
  });
  const esito = estraiS2(testo);
  assert.equal(esito.scartate.length, 0);
  assert.equal(esito.corse.length, 1);
  assert.equal(esito.corse[0].direzione, 'andata');
  assert.deepEqual(esito.corse[0].fermate, ['TRN001', 'TRN009']);
  assert.deepEqual(esito.corse[0].passaggi.map((p) => p.secondi), [21600, 22800]);
});

test('aggiungi-sfm.py: estrai_colonne dà lo stesso risultato del parser JS', () => {
  const comando = python();
  assert.ok(comando, 'serve Python per verificare scripts/aggiungi-sfm.py');
  const testo = creaTesto({
    simboli: ['L', '0'],
    codici: ['90001', 'B5001'],
    note: ['48', null],
    noteKm: [null, '7'],
    righe: [
      { km: 0, nome: 'Alfa', orari: ['05.30', '06.00'] },
      { km: 10, nome: 'Beta', orari: ['05.45', '06.20'] }
    ]
  });
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'sfm-parser-')), 'fixture.txt');
  try {
    fs.writeFileSync(file, testo);
    const codice = [
      'import importlib.util, importlib.machinery, json, sys',
      "loader = importlib.machinery.SourceFileLoader('sfm', sys.argv[1])",
      "spec = importlib.util.spec_from_loader('sfm', loader)",
      'mod = importlib.util.module_from_spec(spec); loader.exec_module(mod)',
      "colonne = mod.estrai_colonne(open(sys.argv[2], encoding='utf-8').read(), sys.argv[3:])",
      'print(json.dumps(colonne))'
    ].join('\n');
    const esito = spawnSync(comando, [
      '-c', codice, path.join(RADICE, 'scripts', 'aggiungi-sfm.py'), file, 'Alfa', 'Beta'
    ], { encoding: 'utf8' });
    assert.equal(esito.status, 0, esito.stderr);
    const colonne = JSON.parse(esito.stdout);
    assert.deepEqual(colonne.map((c) => [c.codice, c.simbolo, c.note, c.pagina]), [
      ['90001', 'L', '48', 1],
      ['B5001', '0', '7', 1]
    ]);
    assert.deepEqual(colonne[0].fermate, [['Alfa', 330], ['Beta', 345]]);
  } finally {
    fs.rmSync(path.dirname(file), { recursive: true, force: true });
  }
});
