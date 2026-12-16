'use strict';
/*
 * Rigenera i dati della pagina changelog leggendo i commit del repository,
 * raggruppati per giorno, poi ricostruisce il bundle ui/changelog.js con Vite.
 * Uso: npm run changelog
 *
 * I messaggi troppo telegrafici si riscrivono in `sostituzioni`:
 * chiave = oggetto esatto del commit, valore = testo da mostrare nella pagina.
 * I commit non elencati compaiono con il loro oggetto originale.
 */
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const radice = path.resolve(__dirname, '..');
const out = path.join(radice, 'src', 'changelog', 'dati.json');

const sostituzioni = {
  'TPER Zone Calc: PWA per zone, prezzi e percorso bus a Bologna':
    'Primo commit: TPER Zone Calc, una PWA per zone, prezzi e percorso bus a Bologna',
  v3: 'Aggiunge treni, tariffe e tempi a piedi, con i primi test automatici',
  'Aggiunge promemoria feriale, voce, mappa offline e preferiti personali':
    'Aggiunge promemoria feriale, ricerca a voce, mappa offline e preferiti personali',
  'Chiarisce nel menu che le notifiche non sono push a app chiusa':
    'Chiarisce nel menu che le notifiche non sono push ad app chiusa',
  'Unisci arrivi live e programmati in un solo elenco con i minuti':
    'Unisce gli arrivi live e programmati in un solo elenco con i minuti',
  'Correggi prima fermata, arrivo dopo mezzanotte e rotazione':
    'Corregge prima fermata, arrivo dopo mezzanotte e rotazione',
  'Rigenera la trascrizione del progetto con uno script':
    'Rigenera con uno script la trascrizione del progetto (documentazione interna)',
  "Aggiungi l'indice completo delle funzioni":
    "Aggiunge FUNZIONI.md, l'indice completo delle funzioni (documentazione interna)",
  'Completa il paragrafo C: prestazioni, PWA, accessibilita e primo avvio':
    'Completa il paragrafo C della relazione: prestazioni, PWA, accessibilità e primo avvio (documentazione interna)',
  'Correggi il buffer bus-bus nel changelog':
    'Corregge il buffer bus-bus nel changelog (documentazione)',
  'Pagina admin: stato iscrizioni, servizi speciali e notifica a tutti':
    'Aggiunge la pagina admin: accesso con segreto, stato iscrizioni, servizi speciali e notifica a tutti',
  'Carica gli orari in sottofondo dopo il primo disegno':
    'Scarica gli orari in sottofondo dopo il primo disegno, così la fermata è pronta al primo tocco',
  'Pannello servizi: controlla Valhalla al posto del vecchio OSRM':
    'Corregge il pannello servizi: i percorsi a piedi ora controllano Valhalla, non più OSRM'
};

const mesi = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno',
  'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];

const righe = execFileSync('git', ['log', '--date=short', '--pretty=format:%ad%x1f%h%x1f%s'], {
  cwd: radice, encoding: 'utf8'
}).trim().split('\n').filter(Boolean).map((riga) => {
  const [data, hash, soggetto] = riga.split('\x1f');
  return { data, hash, soggetto };
});

if (!righe.length) {
  throw new Error('nessun commit trovato in ' + radice);
}

const usate = new Set();
for (const c of righe) {
  if (Object.prototype.hasOwnProperty.call(sostituzioni, c.soggetto)) {
    usate.add(c.soggetto);
    c.testo = sostituzioni[c.soggetto];
  } else {
    c.testo = c.soggetto;
  }
}
for (const chiave of Object.keys(sostituzioni)) {
  if (!usate.has(chiave)) {
    console.warn('nota: sostituzione mai usata -> ' + chiave);
  }
}

function giorno(iso) {
  const [a, m, g] = iso.split('-').map(Number);
  return g + ' ' + mesi[m - 1] + ' ' + a;
}

/* "dal 22 al 28 novembre 2026" quando mese e anno coincidono, altrimenti le date per esteso. */
function intervallo(prima, ultima) {
  if (prima === ultima) return giorno(prima);
  const [a1, m1, g1] = prima.split('-').map(Number);
  const [a2, m2, g2] = ultima.split('-').map(Number);
  if (a1 === a2 && m1 === m2) return g1 + ' al ' + g2 + ' ' + mesi[m1 - 1] + ' ' + a1;
  return giorno(prima) + ' al ' + giorno(ultima);
}

const perGiorno = new Map();
for (const c of righe) {
  if (!perGiorno.has(c.data)) perGiorno.set(c.data, []);
  perGiorno.get(c.data).push(c);
}

const prima = righe[righe.length - 1].data;
const ultima = righe[0].data;
const dati = {
  totale: righe.length,
  intervallo: intervallo(prima, ultima),
  giorni: [...perGiorno.entries()].map(([data, voci]) => ({
    titolo: giorno(data),
    voci: voci.map((v) => ({ testo: v.testo, hash: v.hash }))
  }))
};

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(dati, null, 2) + '\n');
console.log('scritto ' + path.relative(radice, out) + ' con ' + dati.totale + ' voci');

/* Il bundle committato in ui/ va aggiornato insieme ai dati: la pagina legge
 * solo ui/changelog.js, non il JSON a runtime. */
const viteBin = path.join(radice, 'node_modules', 'vite', 'bin', 'vite.js');
if (fs.existsSync(viteBin)) {
  execFileSync(process.execPath, [viteBin, 'build', '--config', 'vite.changelog.config.mjs'], {
    cwd: radice, stdio: 'inherit'
  });
} else {
  console.warn('nota: Vite non installato, esegui npm install e npm run build:changelog');
}
