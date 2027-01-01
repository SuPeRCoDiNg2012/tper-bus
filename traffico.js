/* Muovi Bologna — indice di traffico e stima dei tempi di percorrenza.
 *
 * Dati: Comune di Bologna, dataset annuali «Rilevazione flusso veicoli tramite
 * spire» + «Accuratezza spire». `scripts/aggiorna-traffico.js` costruisce
 * `data/traffico.json` filtrando accuratezza >= 80%, separando i profili
 * Feriale / Sabato / Festivo, salvando anche i profili per giorno dell'anno e
 * normalizzando tutto sul 95° percentile (indice 0-100). L'indice cittadino
 * usa il profilo dello stesso giorno dell'anno solo se quel giorno ha lo
 * stesso tipo (feriale/sabato/festivo); i sensori usano sempre il loro profilo
 * del tipo di giorno. La durata stimata cresce in modo lineare con l'indice,
 * al massimo del 15%.
 *
 * Il dataset `traffico-viali` è un aggregato dei soli viali senza `id_uni` né
 * `accuratezza`: non permette i filtri richiesti. I dati annuali delle spire
 * coprono gli stessi viali e tutte le strade con sensori.
 *
 * Il modulo è puro: nessuna rete, nessuno stato. L'app gli passa i dati già
 * normalizzati e un oggetto Date.
 */
import Zone30 from './zone30.js';

const Modulo = (function () {
  'use strict';

  const SCHEMA = 1;
  const FONTE_URL = 'https://opendata.comune.bologna.it/explore/dataset/rilevazione-flusso-veicoli-tramite-spire-anno-2026/';
  const PROFILI = ['feriale', 'sabato', 'festivo'];
  const NOMI_PROFILI = { feriale: 'Feriale', sabato: 'Sabato', festivo: 'Festivo' };
  const RAGGIO_SENSORE_M = 700;
  const MAX_SENSORI = 3;
  const MAX_FATTORE_TRAFFICO = 1.15;

  function testo(valore) {
    return String(valore == null ? '' : valore).replace(/\s+/g, ' ').trim();
  }

  function numero(valore) {
    const n = Number(valore);
    return Number.isFinite(n) ? n : null;
  }

  function limitaIndice(valore) {
    const n = numero(valore);
    if (n == null) return null;
    return Math.max(0, Math.min(100, Math.round(n)));
  }

  function profiloArray(valore) {
    if (!Array.isArray(valore) || valore.length !== 24) return null;
    return valore.map(limitaIndice);
  }

  function normalizzaSensore(voce) {
    if (!voce || typeof voce !== 'object') return null;
    const lat = numero(voce.lat);
    const lon = numero(voce.lon);
    const id = testo(voce.id);
    if (!id || lat == null || lon == null) return null;
    const profili = {};
    let almenoUno = false;
    PROFILI.forEach((nome) => {
      const arr = profiloArray(voce.profili && voce.profili[nome]);
      if (arr && arr.some((v) => v != null && v > 0)) almenoUno = true;
      profili[nome] = arr || new Array(24).fill(null);
    });
    if (!almenoUno) return null;
    return {
      id: id,
      via: testo(voce.via),
      dir: testo(voce.dir),
      lat: lat,
      lon: lon,
      profili: profili
    };
  }

  function normalizzaGiorni(valore) {
    const giorni = {};
    if (!valore || typeof valore !== 'object') return giorni;
    Object.keys(valore).forEach((chiave) => {
      if (!/^\d{2}-\d{2}$/.test(chiave)) return;
      const voce = valore[chiave];
      if (!voce || typeof voce !== 'object' || Array.isArray(voce)) return;
      if (PROFILI.indexOf(voce.tipo) < 0) return;
      const arr = profiloArray(voce.ore);
      if (arr && arr.some((v) => v != null && v > 0)) {
        giorni[chiave] = { tipo: voce.tipo, ore: arr };
      }
    });
    return giorni;
  }

  function normalizza(dati) {
    const sorgente = dati && typeof dati === 'object' ? dati : {};
    const sensori = (Array.isArray(sorgente.sensori) ? sorgente.sensori : [])
      .map(normalizzaSensore).filter(Boolean);
    const profili = {};
    PROFILI.forEach((nome) => {
      const arr = profiloArray(sorgente.profili && sorgente.profili[nome]);
      profili[nome] = arr || new Array(24).fill(null);
    });
    return {
      schema: SCHEMA,
      fonte: testo(sorgente.fonte) || 'Comune di Bologna — Spire e accuratezza del traffico',
      fonteUrl: testo(sorgente.fonteUrl) || FONTE_URL,
      licenza: testo(sorgente.licenza) || 'CC BY 4.0',
      aggiornato: testo(sorgente.aggiornato),
      anno: numero(sorgente.anno),
      p95: numero(sorgente.p95),
      giorni: normalizzaGiorni(sorgente.giorni),
      profili: profili,
      sensori: sensori
    };
  }

  /* --- Calendario: Feriale / Sabato / Festivo ------------------------------ */

  function pasqua(anno) {
    const a = anno % 19;
    const b = Math.floor(anno / 100);
    const c = anno % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mese = Math.floor((h + l - 7 * m + 114) / 31);
    const giorno = ((h + l - 7 * m + 114) % 31) + 1;
    return [mese, giorno];
  }

  const FESTIVI_FISSI = [
    '1-1', '1-6', '4-25', '5-1', '6-2', '8-15', '11-1', '12-8', '12-25', '12-26'
  ];

  function festivo(data) {
    if (!(data instanceof Date) || Number.isNaN(data.getTime())) return false;
    if (data.getDay() === 0) return true;
    const anno = data.getFullYear();
    const mese = data.getMonth() + 1;
    const giorno = data.getDate();
    if (FESTIVI_FISSI.indexOf(mese + '-' + giorno) >= 0) return true;
    const p = pasqua(anno);
    const differenza = Date.UTC(anno, mese - 1, giorno) - Date.UTC(anno, p[0] - 1, p[1]);
    return differenza === 0 || differenza === 86400000;
  }

  function profiloGiorno(data) {
    const giorno = data instanceof Date ? data : new Date(data);
    if (Number.isNaN(giorno.getTime())) return 'feriale';
    if (festivo(giorno)) return 'festivo';
    return giorno.getDay() === 6 ? 'sabato' : 'feriale';
  }

  function oraDelGiorno(data) {
    const giorno = data instanceof Date ? data : new Date(data);
    return Number.isNaN(giorno.getTime()) ? 0 : giorno.getHours();
  }

  function chiaveGiorno(data) {
    const giorno = data instanceof Date ? data : new Date(data);
    if (Number.isNaN(giorno.getTime())) return '';
    const mese = String(giorno.getMonth() + 1).padStart(2, '0');
    const numero = String(giorno.getDate()).padStart(2, '0');
    return mese + '-' + numero;
  }

  function nomeProfilo(profilo) {
    return NOMI_PROFILI[profilo] || NOMI_PROFILI.feriale;
  }

  /* --- Indice di traffico -------------------------------------------------- */

  function livello(indice) {
    const n = numero(indice);
    if (n != null && n >= 70) return { chiave: 'intenso', etichetta: 'Traffico intenso' };
    if (n != null && n >= 45) return { chiave: 'sostenuto', etichetta: 'Traffico sostenuto' };
    return { chiave: 'scorrevole', etichetta: 'Traffico scorrevole' };
  }

  function distanzaMetri(a, b) {
    const lat = ((a[1] + b[1]) / 2) * Math.PI / 180;
    const dx = (a[0] - b[0]) * 111320 * Math.cos(lat);
    const dy = (a[1] - b[1]) * 110540;
    return Math.hypot(dx, dy);
  }

  function coord(punto) {
    if (Array.isArray(punto)) {
      const lon = Number(punto[0]);
      const lat = Number(punto[1]);
      return Number.isFinite(lon) && Number.isFinite(lat) ? [lon, lat] : null;
    }
    if (punto && punto.lat != null && punto.lon != null) {
      const lon = Number(punto.lon);
      const lat = Number(punto.lat);
      return Number.isFinite(lon) && Number.isFinite(lat) ? [lon, lat] : null;
    }
    return null;
  }

  /**
   * Indice 0-100 per un istante e, se c'è un punto, per i sensori più vicini
   * entro 700 m. Senza sensori vicini usa il profilo cittadino.
   */
  function indice(dati, quando, punto) {
    const norm = dati && dati.profili ? dati : normalizza(dati);
    const adesso = quando instanceof Date ? quando : new Date(quando);
    if (Number.isNaN(adesso.getTime())) return null;
    const profilo = profiloGiorno(adesso);
    const ora = oraDelGiorno(adesso);
    const giornoAnno = norm.giorni ? norm.giorni[chiaveGiorno(adesso)] : null;
    // Lo stesso giorno dell'anno vale solo per il profilo cittadino e solo se
    // quel giorno ha lo stesso tipo (feriale/sabato/festivo) del giorno chiesto:
    // la data da sola, senza anno, può cadere in un altro tipo di giorno.
    const valoreGiorno = giornoAnno && giornoAnno.tipo === profilo
      ? giornoAnno.ore[ora] : null;
    const citta = norm.profili[profilo];
    const valoreCitta = citta && citta[ora];
    const coordinate = coord(punto);
    if (coordinate && norm.sensori.length) {
      const vicini = [];
      norm.sensori.forEach((sensore) => {
        const valore = sensore.profili[profilo] && sensore.profili[profilo][ora];
        if (valore == null) return;
        const d = distanzaMetri(coordinate, [sensore.lon, sensore.lat]);
        if (d <= RAGGIO_SENSORE_M) vicini.push({ d: d, valore: valore });
      });
      if (vicini.length) {
        vicini.sort((a, b) => a.d - b.d);
        const scelti = vicini.slice(0, MAX_SENSORI);
        let somma = 0;
        let pesi = 0;
        scelti.forEach((v) => {
          const peso = 1 / (v.d + 100);
          somma += v.valore * peso;
          pesi += peso;
        });
        if (pesi > 0) return limitaIndice(somma / pesi);
      }
    }
    if (valoreGiorno != null) return limitaIndice(valoreGiorno);
    return limitaIndice(valoreCitta != null ? valoreCitta : 0);
  }

  /** Indice medio su più punti del percorso (per esempio le fermate). */
  function indicePercorso(dati, quando, punti) {
    const elenco = Array.isArray(punti) ? punti.filter((p) => coord(p)) : [];
    if (!elenco.length) return indice(dati, quando);
    const passo = Math.max(1, Math.ceil(elenco.length / 12));
    let somma = 0;
    let quanti = 0;
    for (let i = 0; i < elenco.length; i += passo) {
      const valore = indice(dati, quando, elenco[i]);
      if (valore != null) { somma += valore; quanti += 1; }
    }
    if (!quanti) return indice(dati, quando);
    return limitaIndice(somma / quanti);
  }

  /* --- Stima della tratta -------------------------------------------------- */

  function lunghezzaMetri(punti) {
    let totale = 0;
    for (let i = 1; i < punti.length; i += 1) {
      totale += distanzaMetri(coord(punti[i - 1]), coord(punti[i]));
    }
    return totale;
  }

  function puntiTappa(tappa) {
    const punti = [];
    const aggiungi = (p) => {
      const c = coord(p);
      if (c && !punti.some((v) => v[0] === c[0] && v[1] === c[1])) punti.push(c);
    };
    if (Array.isArray(tappa.stops)) tappa.stops.forEach(aggiungi);
    aggiungi(tappa.da);
    aggiungi(tappa.a);
    return punti;
  }

  /**
   * Stima la durata di un viaggio via bus: per ogni tratta calcola l'indice
   * del traffico nella fascia oraria, considera il limite di velocità delle
   * zone attraversate e ricava un tempo stimato e una velocità commerciale.
   * Restituisce null se non ci sono tratte bus o dati di traffico.
   */
  function stimaViaggio(dati, zoneDati, esito, quando) {
    if (!esito || !Array.isArray(esito.tappe) || !esito.tappe.length) return null;
    const norm = dati && dati.profili ? dati : normalizza(dati);
    const adesso = quando instanceof Date ? quando : new Date(quando);
    if (Number.isNaN(adesso.getTime())) return null;
    const profilo = profiloGiorno(adesso);
    const ora = oraDelGiorno(adesso);
    const dettagli = [];
    let baseSecondi = 0;
    let stimaSecondi = 0;
    let indicePesato = 0;
    let distanzaTotale = 0;
    let limiteMinimo = null;
    esito.tappe.forEach((tappa, posizione) => {
      if (!tappa) return;
      if (tappa.tipo === 1 || tappa.tipo === 2) return;
      if (String(tappa.linea || '').toUpperCase() === 'MEX') return;
      const partenza = Number(tappa.partenza);
      const arrivo = Number(tappa.arrivo);
      if (!Number.isFinite(partenza) || !Number.isFinite(arrivo) || arrivo <= partenza) return;
      const durata = arrivo - partenza;
      const punti = puntiTappa(tappa);
      const indiceTratta = indicePercorso(norm, adesso, punti);
      if (indiceTratta == null) return;
      let limite = null;
      if (zoneDati) {
        punti.forEach((punto) => {
          const valore = Zone30.limite(punto, zoneDati);
          if (valore != null && (limite == null || valore < limite)) limite = valore;
        });
      }
      // Andamento lineare: indice 0 = nessun aumento, indice 100 = +15%.
      const fattore = Math.min(MAX_FATTORE_TRAFFICO,
        1 + (MAX_FATTORE_TRAFFICO - 1) * (indiceTratta / 100));
      const stimati = durata * fattore;
      const distanza = lunghezzaMetri(punti) * 1.25;
      const velocita = distanza > 0 && stimati > 0
        ? Math.round(distanza / stimati * 3.6) : null;
      baseSecondi += durata;
      stimaSecondi += stimati;
      indicePesato += indiceTratta * durata;
      distanzaTotale += distanza;
      if (limite != null && (limiteMinimo == null || limite < limiteMinimo)) limiteMinimo = limite;
      dettagli.push({
        posizione: posizione,
        linea: String(tappa.linea || ''),
        minutiBase: Math.max(1, Math.round(durata / 60)),
        minutiStimati: Math.max(1, Math.round(stimati / 60)),
        indice: indiceTratta,
        livello: livello(indiceTratta).chiave,
        limite: limite,
        velocitaKmh: velocita
      });
    });
    if (!dettagli.length || baseSecondi <= 0) return null;
    const indiceViaggio = limitaIndice(indicePesato / baseSecondi);
    const minutiBase = Math.max(1, Math.round(baseSecondi / 60));
    const minutiStimati = Math.max(minutiBase, Math.round(stimaSecondi / 60));
    const livelloViaggio = livello(indiceViaggio);
    return {
      indice: indiceViaggio,
      profilo: profilo,
      profiloNome: nomeProfilo(profilo),
      ora: ora,
      livello: livelloViaggio.chiave,
      etichetta: livelloViaggio.etichetta,
      minutiBase: minutiBase,
      minutiStimati: minutiStimati,
      ritardoMinuti: Math.max(0, minutiStimati - minutiBase),
      velocitaKmh: distanzaTotale > 0 && stimaSecondi > 0
        ? Math.round(distanzaTotale / stimaSecondi * 3.6) : null,
      limite: limiteMinimo,
      tappe: dettagli
    };
  }

  return {
    SCHEMA: SCHEMA,
    FONTE_URL: FONTE_URL,
    PROFILI: PROFILI,
    NOMI_PROFILI: NOMI_PROFILI,
    RAGGIO_SENSORE_M: RAGGIO_SENSORE_M,
    MAX_FATTORE_TRAFFICO: MAX_FATTORE_TRAFFICO,
    normalizza: normalizza,
    pasqua: pasqua,
    festivo: festivo,
    profiloGiorno: profiloGiorno,
    oraDelGiorno: oraDelGiorno,
    chiaveGiorno: chiaveGiorno,
    nomeProfilo: nomeProfilo,
    livello: livello,
    indice: indice,
    indicePercorso: indicePercorso,
    stimaViaggio: stimaViaggio
  };
})();

export default Modulo;
export const SCHEMA = Modulo.SCHEMA;
export const FONTE_URL = Modulo.FONTE_URL;
export const PROFILI = Modulo.PROFILI;
export const NOMI_PROFILI = Modulo.NOMI_PROFILI;
export const RAGGIO_SENSORE_M = Modulo.RAGGIO_SENSORE_M;
export const MAX_FATTORE_TRAFFICO = Modulo.MAX_FATTORE_TRAFFICO;
export const chiaveGiorno = Modulo.chiaveGiorno;
export const normalizza = Modulo.normalizza;
export const pasqua = Modulo.pasqua;
export const festivo = Modulo.festivo;
export const profiloGiorno = Modulo.profiloGiorno;
export const oraDelGiorno = Modulo.oraDelGiorno;
export const nomeProfilo = Modulo.nomeProfilo;
export const livello = Modulo.livello;
export const indice = Modulo.indice;
export const indicePercorso = Modulo.indicePercorso;
export const stimaViaggio = Modulo.stimaViaggio;
