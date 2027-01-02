'use strict';

/**
 * pdf-in-treno.js
 *
 * Legge le tabelle del nuovo layout «IN TRENO» dei PDF orari regionali
 * (pdftotext -table di Xpdf). Ogni blocco ha una riga di simboli (L, o, M, K,
 * 0, ...), una riga di codici treno, una o più righe di note, la riga Km e le
 * righe delle stazioni con gli orari allineati alle colonne dei codici.
 *
 * Il modulo restituisce, per ogni colonna con almeno una fermata riconosciuta:
 *   { pagina, codice, simbolo, note, fermate: [{ nome, minuti }, ...] }
 * con le fermate nell'ordine delle righe della tabella (cioè del viaggio).
 * Non valida le corse: la validazione resta nei singoli script di import.
 */

const SIMBOLI = new Set(['L', 'o', 'M', 'K', '0', '¥', '¦', '¡', '±', '&', '$', 'B', 'D', 'A', 'C', 'I']);
const SIMBOLI_TRENO = new Set(['L', 'o', 'M', 'K']);
const SIMBOLI_BUS = new Set(['0']);
const CODICE = /^B?\d{4,6}$/;
const ORARIO = /\b(\d{1,2})\.(\d{2})\b/;

function normalizza(testo) {
  return String(testo == null ? '' : testo)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function tokenizza(riga) {
  const risultati = [];
  const regex = /\S+/g;
  let match;
  while ((match = regex.exec(riga))) {
    risultati.push({ posizione: match.index, testo: match[0] });
  }
  return risultati;
}

function posizioniCodici(riga) {
  return tokenizza(riga)
    .filter((voce) => CODICE.test(voce.testo))
    .map((voce) => ({ posizione: voce.posizione, codice: voce.testo }));
}

function posizioniSimboli(riga) {
  return tokenizza(riga)
    .filter((voce) => Array.from(voce.testo).length === 1 && SIMBOLI.has(voce.testo))
    .map((voce) => ({ posizione: voce.posizione + 0.5, simbolo: voce.testo }));
}

function centroCodice(posizione, codice) {
  return posizione + codice.length / 2;
}

function fineBlocco(righe, km) {
  for (let j = km + 1; j < righe.length; j += 1) {
    if (ORARIO.test(righe[j])) continue;
    if (posizioniCodici(righe[j]).length < 2) continue;
    for (let z = j + 1; z < Math.min(righe.length, j + 21); z += 1) {
      if (/\bKm\b/.test(righe[z])) return j;
    }
  }
  return righe.length;
}

function noteColonna(righe, da, a, codice) {
  const centro = centroCodice(codice.posizione, codice.codice);
  let note = '';
  for (let r = da; r <= a; r += 1) {
    const regex = /(?<!\S)(\d{1,3})(?!\S)/g;
    let match;
    while ((match = regex.exec(righe[r]))) {
      const centroNota = match.index + match[0].length / 2;
      if (Math.abs(centroNota - centro) <= 5) note += match[1];
    }
  }
  return note;
}

function simboloColonna(simboli, codice) {
  if (!simboli.length) return '?';
  const centro = centroCodice(codice.posizione, codice.codice);
  let migliore = null;
  simboli.forEach((voce) => {
    const distanza = Math.abs(voce.posizione - centro);
    if (!migliore || distanza < migliore.distanza) migliore = { distanza, simbolo: voce.simbolo };
  });
  return migliore && migliore.distanza <= 9 ? migliore.simbolo : '?';
}

/**
 * Estrae le colonne orario dal testo `pdftotext -table`.
 * `nomiFermate` sono i nomi come nel PDF (anche con punteggiatura diversa:
 * il confronto ignora spazi, accenti e maiuscole).
 */
function estraiColonne(testo, nomiFermate) {
  const bersagli = (nomiFermate || [])
    .map((nome) => ({ nome, chiave: normalizza(nome) }))
    .filter((voce) => voce.chiave)
    .sort((a, b) => b.chiave.length - a.chiave.length);
  if (!bersagli.length) return [];

  const colonne = [];
  const pagine = String(testo || '').replace(/\r/g, '').split('\f');

  pagine.forEach((pagina, indicePagina) => {
    const righe = pagina.split('\n');
    if (!righe.some((riga) => /\bKm\b/.test(riga))) return;
    let i = 0;
    while (i < righe.length) {
      const riga = righe[i];
      if (ORARIO.test(riga)) { i += 1; continue; }
      const codici = posizioniCodici(riga);
      if (codici.length < 2) { i += 1; continue; }
      let km = -1;
      for (let k = i + 1; k < Math.min(righe.length, i + 21); k += 1) {
        if (/\bKm\b/.test(righe[k])) { km = k; break; }
      }
      if (km < 0) { i += 1; continue; }

      let rigaSimboli = null;
      for (let k = i - 1; k >= Math.max(0, i - 4); k -= 1) {
        if (righe[k].trim()) { rigaSimboli = righe[k]; break; }
      }
      const simboli = rigaSimboli ? posizioniSimboli(rigaSimboli) : [];
      const posKm = righe[km].indexOf('Km');
      const fine = fineBlocco(righe, km);

      const blocco = codici.map((codice) => ({
        pagina: indicePagina + 1,
        codice: codice.codice,
        posizione: codice.posizione,
        simbolo: simboloColonna(simboli, codice),
        note: noteColonna(righe, i + 1, km, codice),
        fermate: []
      }));
      const viste = blocco.map(() => new Set());

      for (let r = km + 1; r < fine; r += 1) {
        const linea = righe[r];
        if (!linea.trim()) continue;
        const parte = linea.slice(Math.max(0, posKm - 3));
        const testa = /^\s*(\d{1,3}|-)\s+(.*)$/.exec(parte);
        if (!testa) continue;
        const normalizzato = normalizza(testa[2]);
        const bersaglio = bersagli.find((voce) => normalizzato.startsWith(voce.chiave));
        if (!bersaglio) continue;

        const orario = /\b(\d{1,2})\.(\d{2})\b/g;
        let match;
        while ((match = orario.exec(linea))) {
          const centroTempo = match.index + match[0].length / 2;
          let migliore = null;
          blocco.forEach((colonna, indice) => {
            const distanza = Math.abs(centroTempo - (colonna.posizione + 2.5));
            if (!migliore || distanza < migliore.distanza) migliore = { distanza, indice };
          });
          if (!migliore || migliore.distanza > 9) continue;
          const indice = migliore.indice;
          const nome = bersaglio.nome;
          if (viste[indice].has(nome)) continue;
          viste[indice].add(nome);
          blocco[indice].fermate.push({
            nome,
            minuti: Number(match[1]) * 60 + Number(match[2])
          });
        }
      }

      blocco.forEach((colonna) => {
        if (colonna.fermate.length) {
          delete colonna.posizione;
          colonne.push(colonna);
        }
      });
      i = Math.max(km + 1, fine);
    }
  });

  return colonne;
}

/**
 * Converte le fermate (minuti dal mezzogiorno del giorno) in secondi,
 * continuando il conteggio dopo mezzanotte. Restituisce null se gli orari
 * non crescono (salvo un salto di almeno 6 ore, che è il cambio di giorno).
 */
function tempiSecondi(fermate) {
  const valori = [];
  let precedente = -1;
  for (const voce of fermate) {
    let secondi = Number(voce.minuti) * 60;
    if (!Number.isFinite(secondi)) return null;
    if (precedente >= 0 && secondi <= precedente) {
      if (precedente - secondi >= 6 * 3600) secondi += 86400;
      else return null;
    }
    if (secondi <= precedente) return null;
    valori.push(secondi);
    precedente = secondi;
  }
  return valori;
}

module.exports = {
  SIMBOLI,
  SIMBOLI_TRENO,
  SIMBOLI_BUS,
  normalizza,
  estraiColonne,
  tempiSecondi
};
