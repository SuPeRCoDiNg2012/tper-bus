/* Muovi Bologna — tabellone dei treni alla stazione (ViaggiaTreno)
 * Chiede al Worker il tabellone delle partenze di oggi per le stazioni con
 * codice RF in data/treni-rt.json (codice ViaggiaTreno = 'S' + RF). Le corse
 * regionali nella finestra del tabellone sostituiscono quelle GTFS; il resto
 * della giornata resta l'orario programmato. Senza rete o senza Worker la
 * risposta è null e l'app continua a mostrare il solo GTFS.
 */
const Modulo = (function () {
  'use strict';

  const URL_MAPPA = 'data/treni-rt.json';
  const BASE_WORKER = 'https://muovi-bologna-push.zeno-astolfi12.workers.dev';
  const DURATA_CACHE = 45000;      // nuova richiesta al massimo ogni 45 s
  const DURATA_USO = 10 * 60000;   // offline: si riusa l'ultimo tabellone 10 min
  const RITARDO_MASSIMO = 600;     // minuti: un valore oltre è un dato rotto
  const MINUSCOLE = new Set([
    'a', 'al', 'alla', 'alle', 'agli', 'ai', 'allo', 'con', 'da', 'dal', 'dalla',
    'dalle', 'dagli', 'dai', 'dallo', 'dei', 'del', 'dell', 'della', 'delle',
    'degli', 'dello', 'di', 'e', 'ed', 'fra', 'in', 'nel', 'nella', 'nelle',
    'negli', 'nei', 'nello', 'per', 'su', 'sul', 'sulla', 'sulle', 'sugli',
    'sui', 'sullo', 'tra'
  ]);

  let mappa = null;
  let mappaInCorso = null;
  let urlMappa = URL_MAPPA;
  const cache = new Map();      // id fermata -> { ts, giorno, treni }
  const richieste = new Map();  // id fermata -> promessa in corso

  function numero(valore) {
    if (valore == null || valore === '') return null;
    const n = Number(valore);
    return Number.isFinite(n) ? n : null;
  }

  function testo(valore, massimo) {
    const pulito = String(valore == null ? '' : valore).replace(/\s+/g, ' ').trim();
    return pulito ? pulito.slice(0, massimo) : '';
  }

  function due(n) {
    return String(n).padStart(2, '0');
  }

  function oggi() {
    const d = new Date();
    return d.getFullYear() + '-' + due(d.getMonth() + 1) + '-' + due(d.getDate());
  }

  function prepara(url) {
    if (url) urlMappa = url;
    if (mappa) return Promise.resolve(mappa);
    if (mappaInCorso) return mappaInCorso;
    mappaInCorso = fetch(urlMappa, { cache: 'default' })
      .then((risposta) => {
        if (!risposta.ok) throw new Error('Mappa treni ' + risposta.status);
        return risposta.json();
      })
      .then((dati) => {
        mappa = (dati && dati.fermate) || {};
        return mappa;
      })
      .finally(() => { mappaInCorso = null; });
    return mappaInCorso;
  }

  /** Codice ViaggiaTreno della fermata (es. TRN001 -> S05043), se mappata. */
  function codice(id) {
    const voce = mappa && mappa[String(id)];
    const rf = voce && String(voce.rf == null ? '' : voce.rf).trim();
    return rf && /^\d{5}$/.test(rf) ? 'S' + rf : null;
  }

  function normalizzaVoce(voce) {
    if (!voce || typeof voce !== 'object') return null;
    const orario = numero(voce.orario);
    if (!(orario > 0)) return null;
    const destinazione = testo(voce.destinazione, 80);
    if (!destinazione) return null;
    const ritardo = numero(voce.ritardo);
    return {
      categoria: (testo(voce.categoria, 12) || 'Treno').toUpperCase(),
      destinazione: destinazione,
      orario: Math.round(orario),
      ritardo: ritardo != null && ritardo > 0 ? Math.min(RITARDO_MASSIMO, Math.round(ritardo)) : 0,
      cancellato: voce.cancellato === true
    };
  }

  function normalizzaElenco(elenco) {
    if (!Array.isArray(elenco)) return null;
    return elenco.map(normalizzaVoce).filter(Boolean);
  }

  async function perFermata(id) {
    if (!id) return null;
    await prepara();
    const chiave = String(id);
    const codiceStazione = codice(chiave);
    if (!codiceStazione) return null;
    const giorno = oggi();
    const adesso = Date.now();
    const salvato = cache.get(chiave);
    if (salvato && salvato.giorno === giorno && adesso - salvato.ts < DURATA_CACHE) {
      return salvato.treni;
    }
    if (richieste.has(chiave)) return richieste.get(chiave);
    const richiesta = fetch(BASE_WORKER + '/treni-stazione?stazione=' + encodeURIComponent(codiceStazione), {
      cache: 'no-store',
      credentials: 'omit'
    })
      .then((risposta) => {
        if (!risposta.ok) throw new Error('Treni stazione ' + risposta.status);
        return risposta.json();
      })
      .then((dati) => {
        const treni = normalizzaElenco(dati && dati.treni);
        if (!treni) throw new Error('Tabellone treni non valido');
        cache.set(chiave, { ts: Date.now(), giorno: giorno, treni: treni });
        return treni;
      })
      .catch(() => {
        const vecchio = cache.get(chiave);
        if (vecchio && vecchio.giorno === giorno && Date.now() - vecchio.ts < DURATA_USO) {
          return vecchio.treni;
        }
        return null;
      })
      .finally(() => { richieste.delete(chiave); });
    richieste.set(chiave, richiesta);
    return richiesta;
  }

  /** Ultimo tabellone non scaduto per la fermata, senza rete. */
  function dati(id) {
    if (!id || !mappa) return null;
    if (!codice(id)) return null;
    const salvato = cache.get(String(id));
    if (!salvato || salvato.giorno !== oggi()) return null;
    if (Date.now() - salvato.ts > DURATA_USO) return null;
    return salvato.treni;
  }

  function minutiDiData(ms) {
    const d = new Date(ms);
    const tempo = d.getTime();
    if (!Number.isFinite(tempo)) return null;
    return d.getHours() * 60 + d.getMinutes();
  }

  function minutiDiOra(ora) {
    const parti = String(ora == null ? '' : ora).split(':');
    if (parti.length < 2) return null;
    const ore = parseInt(parti[0], 10);
    const min = parseInt(parti[1], 10);
    if (!Number.isFinite(ore) || !Number.isFinite(min)) return null;
    return ((ore % 24) * 60 + min + 1440) % 1440;
  }

  function minutiVerso(ora, adessoMinuti) {
    const target = minutiDiOra(ora);
    if (target == null) return 0;
    const adesso = ((Number(adessoMinuti) % 1440) + 1440) % 1440;
    return ((target - adesso + 720 + 1440) % 1440) - 720;
  }

  function orarioDiMinuti(minuti) {
    const m = ((Math.round(minuti) % 1440) + 1440) % 1440;
    return due(Math.floor(m / 60)) + ':' + due(m % 60);
  }

  /** Nomi ViaggiaTreno in maiuscolo: «MILANO CENTRALE» -> «Milano Centrale». */
  function nomeDestinazione(valore) {
    const pulito = testo(valore, 120);
    if (!pulito) return '';
    if (pulito !== pulito.toUpperCase()) return pulito;
    return pulito.toLowerCase().split(' ').map((parola, indice) => {
      if (indice > 0 && MINUSCOLE.has(parola)) return parola;
      return parola.replace(/(^|[-.'’(])([a-zàèéìíòóùú])/g, (intero, prima, lettera) =>
        prima + lettera.toUpperCase());
    }).join(' ');
  }

  /**
   * Unisce il tabellone ViaggiaTreno agli orari GTFS della fermata.
   * Restituisce i programmati senza le corse regionali nella finestra coperta
   * dal tabellone (MEX e bus restano) e le righe live dei treni VT, con
   * l'orario spostato del ritardo. Le corse cancellate non diventano righe.
   */
  function unisci(programmati, treniVT, adessoMinuti) {
    const base = Array.isArray(programmati) ? programmati : [];
    if (!Array.isArray(treniVT) || !treniVT.length) return { programmati: base, treni: [] };
    const validi = treniVT.map(normalizzaVoce).filter(Boolean);
    if (!validi.length) return { programmati: base, treni: [] };
    let primo = Infinity;
    let ultimo = -Infinity;
    validi.forEach((voce) => {
      const minuti = minutiDiData(voce.orario);
      if (minuti == null) return;
      if (minuti < primo) primo = minuti;
      if (minuti > ultimo) ultimo = minuti;
    });
    if (!Number.isFinite(primo) || !Number.isFinite(ultimo)) return { programmati: base, treni: [] };
    const inFinestra = (minuti) => primo <= ultimo
      ? (minuti >= primo && minuti <= ultimo)
      : (minuti >= primo || minuti <= ultimo);
    const restanti = base.filter((voce) => {
      const linea = String(voce && voce.linea || '').trim().toUpperCase();
      if (linea !== 'REG' && linea !== 'RV') return true;
      const minuti = minutiDiOra(voce && voce.ora);
      if (minuti == null) return true;
      return !inFinestra(minuti);
    });
    const treni = [];
    validi.forEach((voce) => {
      if (voce.cancellato) return;
      const partenza = minutiDiData(voce.orario);
      if (partenza == null) return;
      const ora = orarioDiMinuti(partenza + voce.ritardo);
      const minuti = minutiVerso(ora, adessoMinuti);
      if (minuti < -1) return;
      treni.push({
        linea: voce.categoria,
        ora: ora,
        tipo: 'live',
        bus: null,
        pedana: null,
        destinazione: nomeDestinazione(voce.destinazione),
        minuti: minuti,
        ritardo: voce.ritardo
      });
    });
    return { programmati: restanti, treni: treni };
  }

  /** Elenco finale: corse del modulo più tabellone, ordinate per attesa. */
  function combina(uniti, treni) {
    const elenco = (Array.isArray(uniti) ? uniti : [])
      .concat(Array.isArray(treni) ? treni : []);
    return elenco
      .filter((voce) => voce && voce.minuti >= -1)
      .sort((a, b) => a.minuti - b.minuti);
  }

  function dimentica() {
    cache.clear();
    richieste.clear();
    mappa = null;
    mappaInCorso = null;
    urlMappa = URL_MAPPA;
  }

  const API = {
    prepara: prepara,
    codice: codice,
    dati: dati,
    perFermata: perFermata,
    normalizzaVoce: normalizzaVoce,
    nomeDestinazione: nomeDestinazione,
    unisci: unisci,
    combina: combina,
    dimentica: dimentica
  };
  return API;
})();

export default Modulo;
export const prepara = Modulo.prepara;
export const codice = Modulo.codice;
export const dati = Modulo.dati;
export const perFermata = Modulo.perFermata;
export const normalizzaVoce = Modulo.normalizzaVoce;
export const nomeDestinazione = Modulo.nomeDestinazione;
export const unisci = Modulo.unisci;
export const combina = Modulo.combina;
export const dimentica = Modulo.dimentica;
