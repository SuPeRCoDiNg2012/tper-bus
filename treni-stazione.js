import Tempo from './tempo.js';
import Rete from './rete.js';
const URL_MAPPA = 'data/treni-rt.json';
  const BASE_WORKER = 'https://muovi-bologna-push.zeno-astolfi12.workers.dev';
  const DURATA_CACHE = 45000;      // nuova richiesta al massimo ogni 45 s
  const DURATA_USO = 10 * 60000;   // offline: si riusa l'ultimo tabellone 10 min
  const FRESCHEZZA_MS = 120000;    // oltre, non vale come dato live
  const TIMEOUT_MS = 8000;
  const TOLLERANZA_MINUTI = 20;    // scarto massimo fra GTFS e ViaggiaTreno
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
  const cache = new Map();      // id fermata -> { ts, lettoIl, giorno, treni }
  const richieste = new Map();  // id fermata -> promessa in corso
  const sospensione = Rete.creaSospensione({ soglia: 3, pausaMs: 60000 });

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
    return Tempo.iso();
  }

  function prepara(url) {
    if (url) urlMappa = url;
    if (mappa) return Promise.resolve(mappa);
    if (mappaInCorso) return mappaInCorso;
    mappaInCorso = Rete.fetchConTimeout(urlMappa, { cache: 'default' }, TIMEOUT_MS)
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
    const adesso = Tempo.adesso();
    const salvato = cache.get(chiave);
    if (salvato && salvato.giorno === giorno && adesso - salvato.ts < DURATA_CACHE &&
        adesso >= salvato.ts) {
      return salvato.treni;
    }
    if (richieste.has(chiave)) return richieste.get(chiave);
    if (!sospensione.ammessa(adesso)) {
      if (salvato && salvato.giorno === giorno && adesso - salvato.ts < DURATA_USO) return salvato.treni;
      return null;
    }
    const richiesta = Rete.fetchConTimeout(BASE_WORKER + '/treni-stazione?stazione=' + encodeURIComponent(codiceStazione), {
      cache: 'no-store',
      credentials: 'omit'
    }, TIMEOUT_MS)
      .then((risposta) => {
        if (!risposta.ok) throw new Error('Treni stazione ' + risposta.status);
        return risposta.json();
      })
      .then((dati) => {
        const treni = normalizzaElenco(dati && dati.treni);
        if (!treni) throw new Error('Tabellone treni non valido');
        const lettoIl = Tempo.adesso();
        treni.lettoIl = lettoIl;
        treni.giorno = giorno;
        cache.set(chiave, { ts: lettoIl, lettoIl: lettoIl, giorno: giorno, treni: treni });
        sospensione.riuscita();
        return treni;
      })
      .catch(() => {
        sospensione.fallita();
        const vecchio = cache.get(chiave);
        if (vecchio && vecchio.giorno === giorno && Tempo.adesso() - vecchio.ts < DURATA_USO) {
          return vecchio.treni;
        }
        return null;
      })
      .finally(() => { richieste.delete(chiave); });
    richieste.set(chiave, richiesta);
    return richiesta;
  }

  /** Ultimo tabellone fresco per la fermata. Oltre la scadenza non è live. */
  function dati(id) {
    if (!id || !mappa) return null;
    if (!codice(id)) return null;
    const salvato = cache.get(String(id));
    if (!salvato || salvato.giorno !== oggi()) return null;
    const adesso = Tempo.adesso();
    if (adesso - salvato.ts > FRESCHEZZA_MS || adesso < salvato.ts) return null;
    return salvato.treni;
  }

  function minutiDiData(ms) {
    const d = new Date(ms);
    const tempo = d.getTime();
    if (!Number.isFinite(tempo)) return null;
    return Tempo.minutiGiorno(tempo);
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

  function paroleDestinazione(valore) {
    return String(valore || '').toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .split(/\s+/)
      .filter((p) => p.length >= 3 && !['porta', 'nuova', 'centrale', 'stazione', 's', 'san', 'santa'].includes(p));
  }

  function destinazioniCompatibili(a, b) {
    const pa = paroleDestinazione(a);
    const pb = paroleDestinazione(b);
    if (!pa.length || !pb.length) return true;
    return pa.some((p) => pb.includes(p));
  }

  function categoriaCompatibile(programmato, categoria) {
    const base = String(programmato && programmato.linea || '').trim().toUpperCase();
    const cat = String(categoria || '').trim().toUpperCase();
    if (base !== 'REG' && base !== 'RV') return false;
    if (cat === base) return true;
    return (base === 'REG' || base === 'RV') && (cat === 'REG' || cat === 'RV');
  }

  /**
   * Unisce il tabellone ViaggiaTreno agli orari GTFS della fermata.
   * Ogni corsa del tabellone prende il posto della corsa programmata che
   * corrisponde per categoria, orario e destinazione. Le corse programmate
   * non riconosciute restano; le cancellate diventano righe «soppresso».
   */
  function unisci(programmati, treniVT, adessoMinuti, opzioni) {
    const base = Array.isArray(programmati) ? programmati.slice() : [];
    if (!Array.isArray(treniVT) || !treniVT.length) return { programmati: base, treni: [] };
    const validi = treniVT.map(normalizzaVoce).filter(Boolean);
    if (!validi.length) return { programmati: base, treni: [] };
    const usati = new Set();
    const treni = [];
    validi.forEach((voce) => {
      const minutiVT = minutiDiData(voce.orario);
      if (minutiVT == null) return;
      let migliore = -1;
      let scartoMigliore = Infinity;
      base.forEach((p, indice) => {
        if (usati.has(indice)) return;
        if (!categoriaCompatibile(p, voce.categoria)) return;
        const minutiP = minutiDiOra(p && p.ora);
        if (minutiP == null) return;
        const scarto = Math.abs(((minutiP - minutiVT + 720 + 1440) % 1440) - 720);
        if (scarto > TOLLERANZA_MINUTI) return;
        if (!destinazioniCompatibili(p.destinazione, voce.destinazione)) return;
        if (scarto < scartoMigliore) { scartoMigliore = scarto; migliore = indice; }
      });
      if (migliore >= 0) usati.add(migliore);
      const partenza = voce.cancellato ? minutiVT : minutiVT + voce.ritardo;
      const ora = orarioDiMinuti(partenza);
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
        ritardo: voce.cancellato ? 0 : voce.ritardo,
        cancellato: voce.cancellato,
        stato: voce.cancellato ? 'soppresso' : 'live',
        fonte: 'viaggiatreno',
        lettoIl: opzioni && opzioni.lettoIl ? opzioni.lettoIl : null
      });
    });
    const restanti = base.filter((voce, indice) => !usati.has(indice));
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
    sospensione.dimentica();
  }

  
const API = { dati, perFermata, unisci, combina };
if (typeof window !== 'undefined') window.Trenistazione = API;
export default API;
export { prepara, codice, dati, perFermata, normalizzaVoce, nomeDestinazione, unisci, combina, dimentica };
