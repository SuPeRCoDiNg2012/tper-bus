/* Muovi Bologna — aria, pollini, meteo orario e allerta meteo.
 *
 * Tutto viene letto direttamente dal browser, senza chiavi API:
 *   - Open-Meteo Air Quality per aria e pollini;
 *   - Open-Meteo Forecast per il meteo orario del viaggio;
 *   - ARPAE per lo stato ufficiale dell'allerta meteo.
 * Le funzioni sono pure: normalizzano le risposte e scelgono l'ora o la zona
 * giusta per una qualunque coordinata della rete TPER.
 */
import ZoneAllerta from './zone-allerta.js';

const Modulo = (function () {
  'use strict';

  const URL_ARIA = 'https://air-quality-api.open-meteo.com/v1/air-quality';
  const URL_METEO = 'https://api.open-meteo.com/v1/forecast';
  const URL_ALLERTA = 'https://allertameteo.regione.emilia-romagna.it/o/get-stato-allerta';
  const BASE_ALLERTA = 'https://allertameteo.regione.emilia-romagna.it';
  const FONTE_OPEN_METEO = 'Open-Meteo';
  const FONTE_ARPAE = 'ARPAE — Allerta Meteo';
  const FONTE_ARPAE_URL = BASE_ALLERTA + '/';

  const POLLINI = [
    ['alder_pollen', 'ontano', 'Ontano'],
    ['birch_pollen', 'betulla', 'Betulla'],
    ['grass_pollen', 'graminacee', 'Graminacee'],
    ['mugwort_pollen', 'artemisia', 'Artemisia'],
    ['olive_pollen', 'olivo', 'Olivo'],
    ['ragweed_pollen', 'ambrosia', 'Ambrosia']
  ];

  const FENOMENI = {
    ghiaccio_pioggia_gela: 'Pioggia che gela',
    idraulica: 'Piene dei fiumi',
    idrogeologica: 'Frane e piene dei corsi minori',
    mareggiate: 'Mareggiate',
    neve: 'Neve',
    temperature_estreme: 'Temperature estreme',
    temporali: 'Temporali',
    vento: 'Vento'
  };

  const LIVELLI = {
    green: { chiave: 'verde', ordine: 0, etichetta: 'Nessuna allerta', fenomeno: 'verde' },
    yellow: { chiave: 'gialla', ordine: 1, etichetta: 'Allerta gialla', fenomeno: 'giallo' },
    orange: { chiave: 'arancione', ordine: 2, etichetta: 'Allerta arancione', fenomeno: 'arancione' },
    red: { chiave: 'rossa', ordine: 3, etichetta: 'Allerta rossa', fenomeno: 'rosso' }
  };

  function numero(valore) {
    if (valore == null || valore === '') return null;
    const n = Number(valore);
    return Number.isFinite(n) ? n : null;
  }

  function testo(valore) {
    return String(valore == null ? '' : valore).replace(/\s+/g, ' ').trim();
  }

  function arrotonda(valore, decimali) {
    const n = numero(valore);
    if (n == null) return null;
    const f = Math.pow(10, decimali == null ? 0 : decimali);
    return Math.round(n * f) / f;
  }

  /* ----------------------------- Aria e pollini ---------------------------- */

  function livelloAria(eaqi) {
    const v = numero(eaqi);
    if (v == null) return { chiave: 'sconosciuta', etichetta: 'Dato non disponibile', classe: 'sconosciuta' };
    if (v <= 20) return { chiave: 'buona', etichetta: 'Buona', classe: 'buona' };
    if (v <= 40) return { chiave: 'discreta', etichetta: 'Discreta', classe: 'buona' };
    if (v <= 60) return { chiave: 'media', etichetta: 'Media', classe: 'media' };
    if (v <= 80) return { chiave: 'scarsa', etichetta: 'Scarsa', classe: 'scarsa' };
    if (v <= 100) return { chiave: 'molto-scarsa', etichetta: 'Molto scarsa', classe: 'scarsa' };
    return { chiave: 'estrema', etichetta: 'Estrema', classe: 'scarsa' };
  }

  function livelloPolline(valore) {
    const v = numero(valore);
    if (v == null) return { chiave: 'sconosciuto', etichetta: 'Dato non disponibile', classe: 'sconosciuta' };
    if (v <= 0) return { chiave: 'assente', etichetta: 'Assenti', classe: 'buona' };
    if (v <= 10) return { chiave: 'basso', etichetta: 'Bassa', classe: 'buona' };
    if (v <= 50) return { chiave: 'medio', etichetta: 'Media', classe: 'media' };
    if (v <= 100) return { chiave: 'alto', etichetta: 'Alta', classe: 'scarsa' };
    return { chiave: 'molto-alto', etichetta: 'Molto alta', classe: 'scarsa' };
  }

  function normalizzaAria(dati) {
    const corrente = dati && dati.current && typeof dati.current === 'object' ? dati.current : {};
    const eaqi = arrotonda(corrente.european_aqi);
    const pm10 = arrotonda(corrente.pm10, 1);
    const pm25 = arrotonda(corrente.pm2_5, 1);
    const pollini = POLLINI.map(function (voce) {
      const valore = arrotonda(corrente[voce[0]], 1);
      const livello = livelloPolline(valore);
      return {
        chiave: voce[1],
        nome: voce[2],
        valore: valore,
        livello: livello
      };
    }).filter(function (voce) { return voce.valore != null; });
    return {
      tempo: testo(corrente.time),
      eaqi: eaqi,
      livello: livelloAria(eaqi),
      pm10: pm10,
      pm25: pm25,
      pollini: pollini,
      fonte: FONTE_OPEN_METEO,
      fonteUrl: 'https://open-meteo.com/'
    };
  }

  function testoPollini(aria) {
    if (!aria || !Array.isArray(aria.pollini) || !aria.pollini.length) return 'Dato non disponibile';
    const presenti = aria.pollini.filter(function (voce) {
      return voce.valore != null && voce.valore > 0;
    });
    if (!presenti.length) return 'Assenti';
    return presenti.map(function (voce) {
      return voce.nome + ' ' + voce.livello.etichetta.toLowerCase() + ' (' + voce.valore + ')';
    }).join(' · ');
  }

  function testoAria(aria) {
    if (!aria) return '';
    const pezzi = [];
    if (aria.eaqi != null) pezzi.push('Qualità ' + aria.livello.etichetta.toLowerCase() + ' (EAQI ' + aria.eaqi + ')');
    if (aria.pm10 != null) pezzi.push('PM10 ' + String(aria.pm10).replace('.', ',') + ' µg/m³');
    if (aria.pm25 != null) pezzi.push('PM2.5 ' + String(aria.pm25).replace('.', ',') + ' µg/m³');
    return pezzi.join(' · ');
  }

  /* ------------------------- Meteo orario del viaggio ---------------------- */

  function meteoInfo(codice) {
    const c = numero(codice);
    if (c == null) return null;
    if (c === 0 || c === 1) return { icona: 'sun', nome: 'sereno' };
    if (c === 2) return { icona: 'cloud-sun', nome: 'parzialmente nuvoloso' };
    if (c === 3) return { icona: 'cloud', nome: 'nuvoloso' };
    if (c === 45 || c === 48) return { icona: 'cloud-fog', nome: 'nebbia' };
    if (c >= 51 && c <= 57) return { icona: 'cloud-rain', nome: 'pioviggine' };
    if ((c >= 61 && c <= 67) || (c >= 80 && c <= 82)) return { icona: 'cloud-rain', nome: 'pioggia' };
    if ((c >= 71 && c <= 77) || c === 85 || c === 86) return { icona: 'cloud-snow', nome: 'neve' };
    if (c >= 95 && c <= 99) return { icona: 'cloud-lightning', nome: 'temporale' };
    return { icona: 'cloud', nome: 'nuvoloso' };
  }

  function normalizzaMeteoOrario(dati) {
    const h = dati && dati.hourly && typeof dati.hourly === 'object' ? dati.hourly : {};
    const tempi = Array.isArray(h.time) ? h.time : [];
    const ore = [];
    tempi.forEach(function (tempo, indice) {
      const ora = {
        iso: testo(tempo),
        temperatura: arrotonda(h.temperature_2m && h.temperature_2m[indice]),
        percepita: arrotonda(h.apparent_temperature && h.apparent_temperature[indice]),
        probPioggia: arrotonda(h.precipitation_probability && h.precipitation_probability[indice]),
        mm: arrotonda(h.precipitation && h.precipitation[indice], 1),
        codice: numero(h.weather_code && h.weather_code[indice]),
        vento: arrotonda(h.wind_speed_10m && h.wind_speed_10m[indice]),
        raffiche: arrotonda(h.wind_gusts_10m && h.wind_gusts_10m[indice]),
        uv: arrotonda(h.uv_index && h.uv_index[indice], 1)
      };
      ora.info = meteoInfo(ora.codice) || { icona: 'cloud', nome: 'nuvoloso' };
      ore.push(ora);
    });
    return {
      timezone: testo(dati && dati.timezone),
      ore: ore,
      fonte: FONTE_OPEN_METEO,
      fonteUrl: 'https://open-meteo.com/'
    };
  }

  // Voce oraria per giorno (YYYY-MM-DD) e ora (HH:MM o HH). null fuori previsione.
  function voceMeteo(meteo, giorno, ora) {
    if (!meteo || !Array.isArray(meteo.ore) || !giorno) return null;
    const parti = /^(\d{2}):(\d{2})/.exec(String(ora || ''));
    const oraIntera = parti ? parti[1] : '12';
    const chiave = String(giorno) + 'T' + oraIntera + ':00';
    const trovata = meteo.ore.find(function (voce) { return voce.iso.slice(0, 16) === chiave; });
    return trovata || null;
  }

  function testoMeteo(voce) {
    if (!voce) return '';
    const pezzi = [];
    if (voce.temperatura != null) pezzi.push(voce.temperatura + '°C');
    if (voce.percepita != null && voce.percepita !== voce.temperatura) pezzi.push('percepiti ' + voce.percepita + '°C');
    if (voce.probPioggia != null) pezzi.push('pioggia ' + voce.probPioggia + '%');
    if (voce.mm != null && voce.mm > 0) pezzi.push(String(voce.mm).replace('.', ',') + ' mm');
    if (voce.vento != null) pezzi.push('vento ' + voce.vento + ' km/h');
    if (voce.uv != null && voce.uv >= 3) pezzi.push('UV ' + String(voce.uv).replace('.', ','));
    return pezzi.join(' · ');
  }

  /* --------------------------- Allerta meteo ARPAE ------------------------- */

  function normalizzaLivello(valore) {
    const chiave = testo(valore).toLowerCase();
    const italiano = { verde: 'green', giallo: 'yellow', gialla: 'yellow', arancione: 'orange', rosso: 'red', rossa: 'red' };
    return LIVELLI[italiano[chiave] || chiave] || LIVELLI.green;
  }

  // ARPAE manda date nel formato «Jan 2, 2027 12:00:00 AM», che Safari non
  // legge con Date.parse: si convertono a mano nell'ora locale.
  function dataAllerta(valore) {
    const grezzo = testo(valore);
    if (!grezzo) return { testo: '', ms: null };
    const ms = Date.parse(grezzo);
    if (Number.isFinite(ms)) return { testo: grezzo, ms: ms };
    const m = /^([A-Za-z]{3})\s+(\d{1,2}),\s*(\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i.exec(grezzo);
    if (!m) return { testo: grezzo, ms: null };
    const mesi = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
    const mese = mesi[m[1].toLowerCase()];
    if (mese == null) return { testo: grezzo, ms: null };
    let ore = Number(m[4]);
    const suffisso = (m[7] || '').toUpperCase();
    if (suffisso === 'AM' && ore === 12) ore = 0;
    if (suffisso === 'PM' && ore < 12) ore += 12;
    const msLocale = new Date(Number(m[3]), mese, Number(m[2]), ore, Number(m[5]), Number(m[6] || 0)).getTime();
    return { testo: grezzo, ms: Number.isFinite(msLocale) ? msLocale : null };
  }

  function formattaData(ms) {
    if (!Number.isFinite(ms)) return '';
    const d = new Date(ms);
    const p = function (n) { return ('0' + n).slice(-2); };
    return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() +
      ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function normalizzaAllerta(dati) {
    if (!dati || typeof dati !== 'object') return null;
    const zone = {};
    let peggiore = LIVELLI.green;
    Object.keys(dati).forEach(function (codice) {
      const voce = dati[codice];
      if (!voce || typeof voce !== 'object' || !/^[A-H][1-3]$/.test(codice)) return;
      const fenomeni = [];
      let livelloZona = LIVELLI.green;
      Object.keys(FENOMENI).forEach(function (chiave) {
        const livello = voce[chiave] == null || testo(voce[chiave]) === '' ? null : normalizzaLivello(voce[chiave]);
        if (!livello) return;
        if (livello.ordine > 0) {
          fenomeni.push({
            chiave: chiave,
            nome: FENOMENI[chiave],
            livello: livello,
            etichetta: livello.fenomeno
          });
        }
        if (livello.ordine > livelloZona.ordine) livelloZona = livello;
      });
      zone[codice] = {
        codice: codice,
        livello: livelloZona,
        etichetta: 'Zona ' + codice,
        fenomeni: fenomeni
      };
      if (livelloZona.ordine > peggiore.ordine) peggiore = livelloZona;
    });
    const inizio = dataAllerta(dati.dataInizio);
    const fine = dataAllerta(dati.dataFine);
    const emissione = dataAllerta(dati.dataEmissione);
    const link = /^https?:\/\//i.test(testo(dati.link))
      ? testo(dati.link)
      : (testo(dati.link) ? BASE_ALLERTA + (testo(dati.link).charAt(0) === '/' ? '' : '/') + testo(dati.link) : '');
    return {
      titolo: testo(dati.titolo) || 'Allerta meteo Emilia-Romagna',
      link: link,
      dataEmissione: emissione.testo,
      dataInizio: inizio.testo,
      dataFine: fine.testo,
      inizioMs: inizio.ms,
      fineMs: fine.ms,
      tendenza: testo(dati.tendenza),
      descrizione: testo(dati.descrizionemeteo),
      zone: zone,
      livello: peggiore,
      fonte: FONTE_ARPAE,
      fonteUrl: FONTE_ARPAE_URL
    };
  }

  function allertaAttiva(allerta, adesso) {
    if (!allerta) return false;
    const ora = adesso == null ? Date.now() : Number(adesso);
    if (!Number.isFinite(ora)) return true;
    if (allerta.fineMs != null && ora > allerta.fineMs) return false;
    if (allerta.inizioMs != null && ora < allerta.inizioMs - 6 * 3600 * 1000) return false;
    return true;
  }

  function zonaAllerta(lat, lon) {
    return ZoneAllerta.zonaPerPunto(lat, lon);
  }

  // Allerta per uno o più punti del viaggio: unisce le zone, con i ruoli.
  // `punti`: [{ ruolo, lat, lon }].
  function allertaPerPunti(allerta, punti, adesso) {
    if (!allerta) return null;
    if (!allertaAttiva(allerta, adesso)) {
      return {
        attiva: false,
        livello: LIVELLI.green,
        zone: [],
        titolo: allerta.titolo,
        link: allerta.link,
        fonte: allerta.fonte,
        fonteUrl: allerta.fonteUrl
      };
    }
    const perZona = new Map();
    (Array.isArray(punti) ? punti : []).forEach(function (punto) {
      if (!punto || punto.lat == null || punto.lon == null) return;
      const codice = zonaAllerta(punto.lat, punto.lon);
      if (!codice) return;
      const zona = allerta.zone && allerta.zone[codice];
      if (!zona) return;
      const esistente = perZona.get(codice);
      if (esistente) {
        if (punto.ruolo && esistente.ruoli.indexOf(punto.ruolo) === -1) esistente.ruoli.push(punto.ruolo);
        return;
      }
      perZona.set(codice, {
        codice: codice,
        etichetta: zona.etichetta,
        livello: zona.livello,
        fenomeni: zona.fenomeni.slice(),
        ruoli: punto.ruolo ? [punto.ruolo] : []
      });
    });
    const zone = Array.from(perZona.values()).sort(function (a, b) {
      return b.livello.ordine - a.livello.ordine || a.codice.localeCompare(b.codice);
    });
    let peggiore = LIVELLI.green;
    zone.forEach(function (zona) {
      if (zona.livello.ordine > peggiore.ordine) peggiore = zona.livello;
    });
    return {
      attiva: true,
      livello: peggiore,
      zone: zone,
      titolo: allerta.titolo,
      link: allerta.link,
      dataInizio: allerta.dataInizio,
      dataFine: allerta.dataFine,
      inizio: formattaData(allerta.inizioMs),
      fine: formattaData(allerta.fineMs),
      descrizione: allerta.descrizione,
      fonte: allerta.fonte,
      fonteUrl: allerta.fonteUrl
    };
  }

  return {
    URL_ARIA: URL_ARIA,
    URL_METEO: URL_METEO,
    URL_ALLERTA: URL_ALLERTA,
    BASE_ALLERTA: BASE_ALLERTA,
    FONTE_OPEN_METEO: FONTE_OPEN_METEO,
    FONTE_ARPAE: FONTE_ARPAE,
    FONTE_ARPAE_URL: FONTE_ARPAE_URL,
    POLLINI: POLLINI,
    FENOMENI: FENOMENI,
    LIVELLI: LIVELLI,
    livelloAria: livelloAria,
    livelloPolline: livelloPolline,
    normalizzaAria: normalizzaAria,
    testoPollini: testoPollini,
    testoAria: testoAria,
    meteoInfo: meteoInfo,
    normalizzaMeteoOrario: normalizzaMeteoOrario,
    voceMeteo: voceMeteo,
    testoMeteo: testoMeteo,
    normalizzaAllerta: normalizzaAllerta,
    allertaAttiva: allertaAttiva,
    zonaAllerta: zonaAllerta,
    allertaPerPunti: allertaPerPunti,
    formattaData: formattaData
  };
})();

export default Modulo;
export const URL_ARIA = Modulo.URL_ARIA;
export const URL_METEO = Modulo.URL_METEO;
export const URL_ALLERTA = Modulo.URL_ALLERTA;
export const BASE_ALLERTA = Modulo.BASE_ALLERTA;
export const FONTE_OPEN_METEO = Modulo.FONTE_OPEN_METEO;
export const FONTE_ARPAE = Modulo.FONTE_ARPAE;
export const FONTE_ARPAE_URL = Modulo.FONTE_ARPAE_URL;
export const POLLINI = Modulo.POLLINI;
export const FENOMENI = Modulo.FENOMENI;
export const LIVELLI = Modulo.LIVELLI;
export const livelloAria = Modulo.livelloAria;
export const livelloPolline = Modulo.livelloPolline;
export const normalizzaAria = Modulo.normalizzaAria;
export const testoPollini = Modulo.testoPollini;
export const testoAria = Modulo.testoAria;
export const meteoInfo = Modulo.meteoInfo;
export const normalizzaMeteoOrario = Modulo.normalizzaMeteoOrario;
export const voceMeteo = Modulo.voceMeteo;
export const testoMeteo = Modulo.testoMeteo;
export const normalizzaAllerta = Modulo.normalizzaAllerta;
export const allertaAttiva = Modulo.allertaAttiva;
export const zonaAllerta = Modulo.zonaAllerta;
export const allertaPerPunti = Modulo.allertaPerPunti;
export const formattaData = Modulo.formattaData;
