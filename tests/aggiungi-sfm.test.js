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

test('aggiungi-sfm.py: riconosce la validità in copertina dei PDF SFMBO reali', () => {
  const comando = python();
  assert.ok(comando, 'serve Python per verificare scripts/aggiungi-sfm.py');
  const codice = [
    'import datetime, importlib.util, importlib.machinery, sys',
    "loader = importlib.machinery.SourceFileLoader('sfm', sys.argv[1])",
    "spec = importlib.util.spec_from_loader('sfm', loader)",
    'mod = importlib.util.module_from_spec(spec); loader.exec_module(mod)',
    'invernale = "IN TRENO ORARIO REGIONALE DIGITALE Emilia Romagna REGIONALE DIGITAL TIMETABLE 2026-2027 Aggiornato e valido dal 12/12/2026 13 dicembre-12 giugno I 13th December -12th June Edizione Invernale I Winter Edition"',
    'estiva_s2b = "IN TRENO ORARIO REGIONALE DIGITALE Emilia Romagna REGIONALE DIGITAL TIMETABLE 2026 Aggiornato e valido dal 14/11/2026 14 giugno-12 dicembre I 14th June-12thDecember Edizione Estiva I Summer Edition"',
    "inverno = {'inizio': 20261213, 'fine': 20270612}",
    "estate = {'inizio': 20260614, 'fine': 20261212}",
    'assert mod.estrai_validita(invernale) == inverno, mod.estrai_validita(invernale)',
    'assert mod.estrai_validita(estiva_s2b) == estate, mod.estrai_validita(estiva_s2b)',
    "assert mod.estrai_validita('') is None",
    "assert mod.estrai_validita('Legge 12 giugno 1990 n. 146') is None",
    'dichiarate = [mod.estrai_validita(testo) for testo in [invernale] * 6 + [estiva_s2b]]',
    'assert all(voce for voce in dichiarate), dichiarate',
    'assert mod.periodo_dichiarato(dichiarate) == inverno, mod.periodo_dichiarato(dichiarate)',
    "periodo, aggiornato, origine, edizione = mod.scegli_periodo(inverno, mod.periodo_dichiarato(dichiarate), datetime.date(2027, 1, 2))",
    "assert periodo == inverno and aggiornato is False and origine == 'pdf' and edizione == 'corrente', (periodo, aggiornato, origine, edizione)",
    "assert mod.periodo_dichiarato([None, None]) is None",
    "assert mod.periodo_dichiarato([estate, inverno]) == inverno, 'a parità di voti vince il più recente'",
    "print('OK')"
  ].join('\n');
  const esito = spawnSync(comando, ['-c', codice, path.join(RADICE, 'scripts', 'aggiungi-sfm.py')], { encoding: 'utf8' });
  assert.equal(esito.status, 0, esito.stderr || esito.stdout);
  assert.match(esito.stdout, /OK/);
});

test('aggiungi-sfm.py: compatta forme e servizi orfani e riusa le forme esistenti', () => {
  const comando = python();
  assert.ok(comando, 'serve Python per verificare scripts/aggiungi-sfm.py');
  const codice = [
    'import importlib.util, importlib.machinery, json, sys',
    "loader = importlib.machinery.SourceFileLoader('sfm', sys.argv[1])",
    "spec = importlib.util.spec_from_loader('sfm', loader)",
    'mod = importlib.util.module_from_spec(spec); loader.exec_module(mod)',
    "orari = {'fermate': ['A', 'B', 'C'], 'servizi': [[1, 1, 1], [2, 2, 2], [3, 3, 3]], 'corse': [[0, 2, 0, 0], [0, 2, 1, 0]], 'eccezioni': {'20260101': {'a': [2, 1], 'r': []}}}",
    "tracciati = {'forme': ['F0', 'F1', 'F2'], 'posizioni': [[0, 0, 1, 1], [0, 0, 2, 1], [1, 0, 2, 1]], 'corse': [0, 2]}",
    'forma = mod.indice_forme_per_sequenza(orari, tracciati)',
    "assert forma[('A', 'B')] == 0 and forma[('B', 'C')] == 2",
    'assert mod.compatta_servizi(orari) == 2',
    'assert orari["servizi"] == [[3, 3, 3]]',
    'assert [c[1] for c in orari["corse"]] == [0, 0]',
    "assert orari['eccezioni'] == {'20260101': {'a': [0], 'r': []}}",
    'assert mod.compatta_tracciati(tracciati) == 1',
    "assert tracciati['forme'] == ['F0', 'F2']",
    "assert tracciati['posizioni'] == [[0, 0, 1, 1], [1, 0, 2, 1]]",
    "assert tracciati['corse'] == [0, 1]",
    'assert mod.compatta_servizi(orari) == 0',
    'assert mod.compatta_tracciati(tracciati) == 0',
    "print('OK')"
  ].join('\n');
  const esito = spawnSync(comando, ['-c', codice, path.join(RADICE, 'scripts', 'aggiungi-sfm.py')], { encoding: 'utf8' });
  assert.equal(esito.status, 0, esito.stderr);
  assert.match(esito.stdout, /OK/);
});

test('aggiungi-sfm.py: il rerun riusa forme e servizi, elimina orfani e non duplica linee o corse', () => {
  const comando = python();
  assert.ok(comando, 'serve Python per verificare scripts/aggiungi-sfm.py');
  const cartella = fs.mkdtempSync(path.join(os.tmpdir(), 'sfm-rerun-'));
  const script = path.join(cartella, 'prova.py');
  fs.writeFileSync(script, `
import contextlib
import copy
import datetime
import importlib.machinery
import importlib.util
import io
import json
import os
import sys

loader = importlib.machinery.SourceFileLoader('sfm', sys.argv[1])
spec = importlib.util.spec_from_loader('sfm', loader)
mod = importlib.util.module_from_spec(spec)
loader.exec_module(mod)

base = sys.argv[2]
os.makedirs(os.path.join(base, 'data'), exist_ok=True)
mod.FILE_ORARI = os.path.join(base, 'data', 'orari.json')
mod.FILE_TRACCIATI = os.path.join(base, 'data', 'tracciati.json')
mod.FILE_FERMATE = os.path.join(base, 'data', 'fermate.json')
mod.FILE_LINEE = os.path.join(base, 'data', 'linee-per-fermata.json')
mod.PERIODI_FILE = os.path.join(base, 'periodi-validita.json')
mod.CARTELLA_PDF = os.path.join(base, 'pdf')

oggi = datetime.date.today()
periodo = mod.periodo_stagionale(oggi)
with open(mod.PERIODI_FILE, 'w', encoding='utf-8') as file:
    json.dump({'SFM': periodo}, file)

ids = [voce[0] for voce in mod.STAZIONI.values()]
indice_id = {identificativo: i for i, identificativo in enumerate(ids)}

S5 = ['Bologna Centrale', "Anzola dell'Emilia", 'Samoggia', 'Castelfranco d\\'Emilia', 'Modena']
S1B = [
    'Bologna Centrale', 'Bologna S. Vitale', 'Bologna Mazzini', 'Bologna S. Ruffillo',
    'Rastignano', 'Musiano-Pian di M.', 'Pianoro', 'Monzuno-Vado', 'Grizzana',
    'S.Benedetto S.-C.P.'
]

def corsa(linea, servizio, nomi, partenza, passo):
    indici = [indice_id[mod.STAZIONI[nome][0]] for nome in nomi]
    voce = [linea, servizio, indici[0], partenza * 60]
    for i in range(1, len(indici)):
        voce.extend([indici[i] - indici[i - 1], passo * 60])
    return voce

tabella_s5 = []
for posizione, nome in enumerate(S5):
    tabella_s5.extend([indice_id[mod.STAZIONI[nome][0]], posizione])

orari = {
    'fermate': ids,
    'linee': [['S5', 2]],
    'servizi': [[127, periodo['inizio'], periodo['fine']], [1, 20200101, 20200102]],
    'corse': [corsa(0, 1, S5, 5 * 60, 5)],
    'eccezioni': {'20260101': {'a': [0, 1], 'r': []}, '20260102': {'a': [1], 'r': []}},
    'aggiornato': '2026-12-13'
}
tracciati = {
    'forme': ['FORMA_ESISTENTE', 'FORMA_ORFANA'],
    'posizioni': [tabella_s5, [0, 0, 1, 1]],
    'corse': [0],
    'aggiornato': '2026-12-13'
}
fermate = {
    'fermate': [
        {'id': identificativo, 'nome': identificativo, 'tipo': 'treno', 'zona': '500', 'lat': 44.5, 'lon': 11.3}
        for identificativo in ids
    ],
    'aggiornato': '2026-12-13',
    'fonte': 'base'
}
linee = {'linee': {}, 'aggiornato': '2026-12-13', 'fonte': 'base'}

def scrivi(percorso, dati):
    with open(percorso, 'w', encoding='utf-8') as file:
        json.dump(dati, file, ensure_ascii=False)

scrivi(mod.FILE_ORARI, orari)
scrivi(mod.FILE_TRACCIATI, tracciati)
scrivi(mod.FILE_FERMATE, fermate)
scrivi(mod.FILE_LINEE, linee)

def finto_scarica(nome_file, url):
    os.makedirs(mod.CARTELLA_PDF, exist_ok=True)
    percorso = os.path.join(mod.CARTELLA_PDF, nome_file)
    with open(percorso, 'wb') as file:
        file.write(b'x')
    return percorso

mod.scarica_pdf = finto_scarica
mod.testo_pdf = lambda percorso: '13 dicembre 2026 - 12 giugno 2027'
mod.estrai_validita = lambda testo: copy.deepcopy(periodo)

def finto_estrai(pdf, fermate, minimo, capolinea, obbligatorie=(), codici='treni'):
    nome = os.path.basename(pdf)
    if nome.startswith('S5_'):
        return {'90010': [(fermata, 6 * 60 + i * 5) for i, fermata in enumerate(S5)]}
    if nome.startswith('S1B_'):
        return {'90001': [(fermata, 7 * 60 + i * 4) for i, fermata in enumerate(S1B)]}
    return {}

mod.estrai = finto_estrai

def leggi_stato():
    return {
        'orari': json.load(open(mod.FILE_ORARI, encoding='utf-8')),
        'tracciati': json.load(open(mod.FILE_TRACCIATI, encoding='utf-8')),
        'fermate': json.load(open(mod.FILE_FERMATE, encoding='utf-8')),
        'linee': json.load(open(mod.FILE_LINEE, encoding='utf-8'))
    }

def corse_per_nome(stato):
    orari = stato['orari']
    risultato = {}
    for corsa in orari['corse']:
        nome = orari['linee'][corsa[0]][0]
        risultato[nome] = risultato.get(nome, 0) + 1
    return risultato

with contextlib.redirect_stdout(io.StringIO()):
    mod.main()
primo = leggi_stato()

corse = corse_per_nome(primo)
assert corse == {'S1B': 1, 'S5': 1, 'S1A': 1}, corse
nomi_linee = [linea[0] for linea in primo['orari']['linee']]
assert nomi_linee.count('S1B') == 1 and nomi_linee.count('S5') == 1 and nomi_linee.count('S1A') == 1, nomi_linee
assert len(primo['tracciati']['forme']) == len(primo['tracciati']['posizioni']) == 3
assert len(primo['tracciati']['corse']) == len(primo['orari']['corse']) == 3
assert 'FORMA_ORFANA' not in primo['tracciati']['forme']
assert primo['tracciati']['forme'][0] == 'FORMA_ESISTENTE'

for corsa in primo['orari']['corse']:
    if primo['orari']['linee'][corsa[0]][0] == 'S5':
        forma = primo['tracciati']['corse'][primo['orari']['corse'].index(corsa)]
        assert forma == 0, forma
        assert primo['tracciati']['forme'][forma] == 'FORMA_ESISTENTE'

assert primo['orari']['servizi'] == [[127, periodo['inizio'], periodo['fine']]]
assert primo['orari']['eccezioni'] == {'20260101': {'a': [0], 'r': []}}
assert primo['fermate']['fonte'] == 'base; orari SFMBO (PDF ufficiali)'
assert primo['linee']['fonte'] == 'base; linee SFM aggiunte dai PDF SFMBO'

with contextlib.redirect_stdout(io.StringIO()):
    mod.main()
secondo = leggi_stato()

assert secondo == primo, 'il secondo rerun deve lasciare il dataset identico'
assert corse_per_nome(secondo) == {'S1B': 1, 'S5': 1, 'S1A': 1}
assert len(secondo['tracciati']['forme']) == 3
assert len(secondo['orari']['servizi']) == 1
print('OK')
`, 'utf8');
  try {
    const esito = spawnSync(comando, [script, path.join(RADICE, 'scripts', 'aggiungi-sfm.py'), cartella], { encoding: 'utf8' });
    assert.equal(esito.status, 0, esito.stderr || esito.stdout);
    assert.match(esito.stdout, /OK/);
  } finally {
    fs.rmSync(cartella, { recursive: true, force: true });
  }
});
