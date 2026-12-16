/* Muovi Bologna — indice indirizzi offline
   Fonte: numeri civici del Comune di Bologna (CC BY 4.0).
   Il file data/indirizzi.json è compatto: le coordinate sono interi in metri
   rispetto a un'origine fissa, così 77.000 civici restano sotto pochi MB.
   Qui non c'è DOM: il modulo si può provare con Node e caricare nel browser. */
const Modulo = (function (globale) {
  'use strict';

  const URL_INDICE = './data/indirizzi.json';
  const ORIGINE_LAT = 44.4;
  const ORIGINE_LON = 11.2;
  const METRI_LAT = 111320;
  const METRI_LON = 79350;
  const MIN_QUERY = 2;
  const MAX_RISULTATI = 8;

  // Stesse regole della ricerca dell'app: maiuscole e accenti non devono
  // cambiare il risultato ("S.Orsola" e "s orsola" devono incontrarsi).
  function normalizza(testo) {
    return String(testo == null ? '' : testo)
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // "VIA DELL'INDIPENDENZA" → "Via dell'Indipendenza": sulle paline e nelle
  // mappe i nomi sono in maiuscolo, ma in un risultato di ricerca è più leggibile
  // il nome proprio. Le particelle restano minuscole, anche dopo l'apostrofo.
  const MINUSCOLE = new Set([
    'di', 'del', 'dell', 'della', 'dello', 'dei', 'degli', 'delle', 'da', 'dal', 'dall',
    'dalla', 'dalle', 'in', 'su', 'sul', 'sulla', 'per', 'con', 'e', 'ed',
    'a', 'al', 'alla', 'ai', 'agli', 'alle', 'la', 'il', 'lo', 'le', 'gli',
    'l', 'un', 'una', 'uno'
  ]);

  function maiuscola(parola) {
    if (!parola) return parola;
    return parola.charAt(0).toUpperCase() + parola.slice(1);
  }

  function bellaVia(via) {
    const parole = String(via || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    return parole.map((parola, indice) => {
      const pezzi = parola.split(/(['’])/);
      return pezzi.map((pezzo, posizione) => {
        if (posizione % 2 === 1) return pezzo;
        if (!pezzo) return pezzo;
        if (posizione > 0 && MINUSCOLE.has(pezzo)) return pezzo;
        if (indice > 0 && posizione === 0 && MINUSCOLE.has(pezzo)) return pezzo;
        return maiuscola(pezzo);
      }).join('');
    }).join(' ');
  }

  function numeroCivico(civico, sub) {
    const base = String(civico == null ? '' : civico);
    return sub ? base + '/' + String(sub) : base;
  }

  function coordinate(x, y) {
    return {
      lat: ORIGINE_LAT + (Number(y) || 0) / METRI_LAT,
      lon: ORIGINE_LON + (Number(x) || 0) / METRI_LON
    };
  }

  function testoGruppo(via, cap, zona) {
    return normalizza([via, cap, zona].filter(Boolean).join(' '));
  }

  /**
   * Prepara l'indice. `dati` è il JSON grezzo (array di vie); le coordinate
   * restano intere finché non si costruisce un risultato.
   */
  function crea(dati) {
    if (!dati || dati.schema !== 1 || !Array.isArray(dati.vie)) {
      throw new Error('indice indirizzi: schema non riconosciuto');
    }
    const gruppi = [];
    const perVia = new Map();
    dati.vie.forEach((via) => {
      if (!Array.isArray(via) || via.length < 4) return;
      const nome = String(via[0] || '').trim();
      const cap = String(via[1] || '').trim();
      const zona = String(via[2] || '').trim();
      const civici = Array.isArray(via[3]) ? via[3] : [];
      if (!nome || !civici.length) return;
      const gruppo = {
        via: nome,
        cap: cap,
        zona: zona,
        civici: civici,
        testo: testoGruppo(nome, cap, zona),
        lat: 0,
        lon: 0,
        sommaLat: 0,
        sommaLon: 0,
        conteggio: 0
      };
      civici.forEach((civico) => {
        if (!Array.isArray(civico) || civico.length < 3) return;
        const punto = coordinate(civico[civico.length - 2], civico[civico.length - 1]);
        gruppo.sommaLat += punto.lat;
        gruppo.sommaLon += punto.lon;
        gruppo.conteggio += 1;
      });
      if (!gruppo.conteggio) return;
      gruppo.lat = gruppo.sommaLat / gruppo.conteggio;
      gruppo.lon = gruppo.sommaLon / gruppo.conteggio;
      gruppi.push(gruppo);
      const precedente = perVia.get(normalizza(nome));
      // Per la ricerca di sola via basta un punto: si tiene il gruppo con più
      // civici, non una media che cadrebbe fuori dal quartiere.
      if (!precedente || gruppo.conteggio > precedente.conteggio) perVia.set(normalizza(nome), gruppo);
    });
    return {
      schema: 1,
      fonte: String(dati.fonte || ''),
      fonteUrl: String(dati.fonteUrl || ''),
      licenza: String(dati.licenza || ''),
      aggiornato: String(dati.aggiornato || ''),
      gruppi: gruppi,
      perVia: perVia
    };
  }

  // Una parola deve iniziare una parola del testo: "dell" non deve valere per
  // "della", altrimenti "via dell'indipendenza" pesca mezzo quartiere.
  function iniziaParola(testo, parola) {
    return new RegExp('(^| )' + parola.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(testo);
  }

  function punteggioVia(gruppo, query, parole) {
    if (!parole.length) return 0;
    const nome = normalizza(gruppo.via);
    // Tutte le parole della via devono comparire: chi cerca "via zamboni" non
    // deve vedere "via abruzzo" solo perché contiene "via".
    if (!parole.every((parola) => iniziaParola(gruppo.testo, parola))) return 0;
    let punteggio = 35;
    if (nome === query) punteggio += 100;
    else if (nome.indexOf(query) === 0) punteggio += 75;
    else if (nome.indexOf(query) >= 0) punteggio += 50;
    parole.forEach((parola) => {
      if (gruppo.testo.indexOf(parola) === 0) punteggio += 4;
      else if (gruppo.testo.indexOf(' ' + parola) >= 0) punteggio += 2;
    });
    return punteggio;
  }

  function risultato(gruppo, civico, punto) {
    const civicoTesto = civico == null ? '' : numeroCivico(civico[0], civico[1]);
    return {
      // L'app riconosce gli indirizzi da `genere`, non dalla sorgente.
      id: 'geo:' + punto.lat.toFixed(5) + ',' + punto.lon.toFixed(5),
      nome: bellaVia(gruppo.via) + (civicoTesto ? ' ' + civicoTesto : ''),
      indirizzo: ['Bologna', gruppo.cap, gruppo.zona].filter(Boolean).join(' · '),
      lat: punto.lat,
      lon: punto.lon,
      genere: 'indirizzo',
      categoria: 'Indirizzo',
      importanza: 0.4,
      fonte: 'Comune di Bologna'
    };
  }

  /** Cerca nell'indice già costruito. Restituisce [] se non è caricato. */
  function cerca(indice, testo, opzioni) {
    // Due forme: `cerca(indice, query)` per i test e `cerca(query, opzioni)`
    // per l'app, che usa l'indice già caricato dal modulo.
    if (typeof indice === 'string') {
      opzioni = testo && typeof testo === 'object' ? testo : {};
      testo = indice;
      indice = indiceCaricato;
    }
    if (!indice || !Array.isArray(indice.gruppi)) return [];
    const query = normalizza(testo);
    if (query.length < MIN_QUERY) return [];
    const limite = Math.max(1, Math.min(20, Number(opzioni && opzioni.limite) || MAX_RISULTATI));
    const parole = query.split(' ').filter(Boolean);
    // "Via 2 Agosto" è una via, non il civico 2: il numero conta solo se è
    // l'ultima parola, come in "Via Zamboni 33".
    const conNumero = /^\d+$/.test(parole[parole.length - 1] || '');
    const paroleVia = parole.filter((parola) => !/^\d+$/.test(parola));

    if (!conNumero) {
      // Solo il nome della via: un risultato per via, non una raffica di
      // civici tutti con lo stesso nome. Il centro è il gruppo più popoloso.
      const perVia = new Map();
      indice.perVia.forEach((gruppo, chiave) => {
        const punteggio = punteggioVia(gruppo, query, paroleVia);
        if (punteggio <= 0) return;
        const precedente = perVia.get(chiave);
        if (!precedente || punteggio > precedente.punteggio) {
          perVia.set(chiave, { gruppo: gruppo, punteggio: punteggio });
        }
      });
      return Array.from(perVia.values())
        .sort((a, b) => b.punteggio - a.punteggio || a.gruppo.via.localeCompare(b.gruppo.via, 'it'))
        .slice(0, limite)
        .map((voce) => risultato(voce.gruppo, null, { lat: voce.gruppo.lat, lon: voce.gruppo.lon }));
    }

    // Con un numero civico si cercano gli indirizzi veri. Il numero può essere
    // attaccato alla via ("zamboni33") o separato; il testo normalizzato lo
    // rende comunque una parola a sé.
    const trovati = [];
    const visti = new Set();
    indice.gruppi.forEach((gruppo) => {
      const base = punteggioVia(gruppo, query, paroleVia);
      if (!base) return;
      gruppo.civici.forEach((civico) => {
        if (!Array.isArray(civico) || civico.length < 3) return;
        const numero = String(civico[0]);
        // Il civico deve essere una parola esatta della ricerca: così "33"
        // non trova anche il 133 o il 330.
        if (parole.indexOf(numero) < 0) return;
        const sub = civico.length > 3 ? String(civico[1] || '') : '';
        const chiave = normalizza(gruppo.via) + '|' + numero + '|' + sub;
        if (visti.has(chiave)) return;
        visti.add(chiave);
        const punto = coordinate(civico[civico.length - 2], civico[civico.length - 1]);
        trovati.push({
          gruppo: gruppo,
          civico: [civico[0], sub],
          punto: punto,
          punteggio: base + 30
        });
      });
    });
    return trovati
      .sort((a, b) => b.punteggio - a.punteggio ||
        a.gruppo.via.localeCompare(b.gruppo.via, 'it') ||
        Number(a.civico[0]) - Number(b.civico[0]))
      .slice(0, limite)
      .map((voce) => risultato(voce.gruppo, voce.civico, voce.punto));
  }

  // Caricamento una volta sola: la ricerca può partire prima che il JSON sia
  // arrivato, ma non deve scaricarlo a ogni tasto.
  let indiceCaricato = null;
  let caricamento = null;

  function carica(url) {
    if (indiceCaricato) return Promise.resolve(indiceCaricato);
    if (caricamento) return caricamento;
    const indirizzo = url || URL_INDICE;
    caricamento = fetch(indirizzo, { headers: { Accept: 'application/json' } })
      .then((risposta) => {
        if (!risposta.ok) throw new Error('indice indirizzi: HTTP ' + risposta.status);
        return risposta.json();
      })
      .then((dati) => {
        indiceCaricato = crea(dati);
        return indiceCaricato;
      })
      .catch((errore) => {
        caricamento = null;
        throw errore;
      });
    return caricamento;
  }

  function pronto() {
    return !!indiceCaricato;
  }

  function meta() {
    if (!indiceCaricato) return null;
    return {
      fonte: indiceCaricato.fonte,
      fonteUrl: indiceCaricato.fonteUrl,
      licenza: indiceCaricato.licenza,
      aggiornato: indiceCaricato.aggiornato,
      vie: indiceCaricato.gruppi.length
    };
  }

  const API = {
    URL_INDICE,
    ORIGINE_LAT,
    ORIGINE_LON,
    METRI_LAT,
    METRI_LON,
    normalizza,
    bellaVia,
    numeroCivico,
    crea,
    cerca,
    carica,
    pronto,
    meta
  };

  
  if (typeof window !== 'undefined') window.Indirizzi = API;
  return API;
})(typeof window !== 'undefined' ? window : globalThis);

export default Modulo;
export const URL_INDICE = Modulo.URL_INDICE;
export const ORIGINE_LAT = Modulo.ORIGINE_LAT;
export const ORIGINE_LON = Modulo.ORIGINE_LON;
export const METRI_LAT = Modulo.METRI_LAT;
export const METRI_LON = Modulo.METRI_LON;
export const normalizza = Modulo.normalizza;
export const bellaVia = Modulo.bellaVia;
export const numeroCivico = Modulo.numeroCivico;
export const crea = Modulo.crea;
export const cerca = Modulo.cerca;
export const carica = Modulo.carica;
export const pronto = Modulo.pronto;
export const meta = Modulo.meta;
