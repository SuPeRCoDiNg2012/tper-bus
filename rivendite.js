/* Muovi Bologna — rivendite TPER.
 *
 * I dati arrivano dal dataset open data `rivendite-tper`, normalizzato in
 * `data/rivendite.json` dallo script `scripts/aggiorna-rivendite.js`.
 * La UI chiede solo le rivendite più vicine a una partenza, a una destinazione
 * o a una fermata, con gli orari di apertura.
 */
const Modulo = (function () {
  'use strict';

  const SCHEMA = 1;
  const MAX_VICINE = 3;
  const FONTE_URL = 'https://opendata.comune.bologna.it/explore/dataset/rivendite-tper/';

  function testo(valore) {
    return String(valore == null ? '' : valore).replace(/\s+/g, ' ').trim();
  }

  function numero(valore) {
    const n = Number(valore);
    return Number.isFinite(n) ? n : null;
  }

  // «6.30 - 13.00» e «08:00 - 19:30» diventano «06:30 - 13:00», «08:00 - 19:30».
  // Un intervallo incompleto o malformato (es. «07:00 - 0») non diventa un orario.
  function orario(valore) {
    const pulito = testo(valore);
    if (!pulito) return '';
    const parti = pulito.split(/\s*[-–]\s*/);
    if (parti.length !== 2) return '';
    const ora = (parte) => {
      const trovata = /^(\d{1,2})[.:](\d{2})$/.exec(String(parte || '').trim());
      if (!trovata) return '';
      const ore = Number(trovata[1]), minuti = Number(trovata[2]);
      if (minuti > 59 || ore > 24 || (ore === 24 && minuti !== 0)) return '';
      return ('0' + ore).slice(-2) + ':' + trovata[2];
    };
    const inizio = ora(parti[0]);
    const fine = ora(parti[1]);
    return inizio && fine ? inizio + ' - ' + fine : '';
  }

  function normalizzaRivendita(voce) {
    if (!voce || typeof voce !== 'object') return null;
    const punto = voce.coordinate || {};
    const lat = numero(voce.lat != null ? voce.lat : punto.lat);
    const lon = numero(voce.lon != null ? voce.lon : punto.lon);
    if (lat == null || lon == null) return null;
    const id = testo(voce.id != null ? voce.id : voce.codice);
    if (!id) return null;
    return {
      id: id,
      nome: testo(voce.nome != null ? voce.nome : voce.ragione_sociale),
      indirizzo: testo(voce.indirizzo != null ? voce.indirizzo : voce.indirizzo_ubicazione),
      cap: testo(voce.cap != null ? voce.cap : voce.cap_indirizzo_ubicazione),
      comune: testo(voce.comune != null ? voce.comune : voce.comune_indirizzo_ubicazione),
      lat: lat,
      lon: lon,
      chiusura: testo(voce.chiusura != null ? voce.chiusura : voce.giorno_chiusura),
      mattino: orario(voce.mattino != null ? voce.mattino : voce.orari_mattino),
      pomeriggio: orario(voce.pomeriggio != null ? voce.pomeriggio : voce.orari_pomeriggio),
      sosta: voce.sosta != null ? !!voce.sosta
        : Number(voce.rivenditore_titoli_sosta) === 1
    };
  }

  function normalizza(dati) {
    const elenco = Array.isArray(dati)
      ? dati
      : (dati && Array.isArray(dati.rivendite) ? dati.rivendite : []);
    const rivendite = elenco.map(normalizzaRivendita).filter(Boolean);
    return {
      schema: SCHEMA,
      fonte: (dati && testo(dati.fonte)) || 'TPER — Rivendite',
      fonteUrl: (dati && testo(dati.fonteUrl)) || FONTE_URL,
      licenza: (dati && testo(dati.licenza)) || 'CC BY 4.0',
      aggiornato: (dati && testo(dati.aggiornato)) || '',
      rivendite: rivendite
    };
  }

  function coordinate(punto) {
    if (!punto) return null;
    if (Array.isArray(punto)) {
      const lon = numero(punto[0]);
      const lat = numero(punto[1]);
      return lat == null || lon == null ? null : { lat: lat, lon: lon };
    }
    const lat = numero(punto.lat);
    const lon = numero(punto.lon);
    return lat == null || lon == null ? null : { lat: lat, lon: lon };
  }

  function distanzaMetri(a, b) {
    const x = coordinate(a);
    const y = coordinate(b);
    if (!x || !y) return Infinity;
    const lat = ((x.lat + y.lat) / 2) * Math.PI / 180;
    const dx = (x.lon - y.lon) * 111320 * Math.cos(lat);
    const dy = (x.lat - y.lat) * 110540;
    return Math.hypot(dx, dy);
  }

  function orariDi(rivendita) {
    if (!rivendita) return [];
    return [orario(rivendita.mattino), orario(rivendita.pomeriggio)].filter(Boolean);
  }

  function testoOrari(rivendita) {
    return orariDi(rivendita).join(' · ');
  }

  const GIORNI = ['DOM', 'LUN', 'MAR', 'MER', 'GIO', 'VEN', 'SAB'];
  const MIN_POMERIGGIO = 13 * 60;

  function minuti(hhmm) {
    const trovato = /^(\d{2}):(\d{2})$/.exec(String(hhmm || ''));
    return trovato ? Number(trovato[1]) * 60 + Number(trovato[2]) : null;
  }

  function oreMinuti(valore) {
    const n = Math.max(0, Math.round(Number(valore) || 0));
    if (n === 1440) return '24:00';
    return ('0' + Math.floor((n % 1440) / 60)).slice(-2) + ':' + ('0' + (n % 60)).slice(-2);
  }

  // «LUN MATT» o «DOM POM»: chiusa quel giorno, o solo al mattino o al
  // pomeriggio. Il pomeriggio comincia alle 13:00.
  function chiusuraGiorno(chiusura, giorno) {
    const sigla = GIORNI[((Number(giorno) % 7) + 7) % 7];
    const esito = { tutto: false, mattina: false, pomeriggio: false };
    testo(chiusura).toUpperCase().split(/[,;]+/).forEach((voce) => {
      const parti = voce.trim().split(/\s+/);
      if (parti[0] !== sigla) return;
      if (parti.length < 2) esito.tutto = true;
      else if (parti[1] === 'POM') esito.pomeriggio = true;
      else if (parti[1] === 'MATT') esito.mattina = true;
    });
    return esito;
  }

  // Stato di apertura per un giorno della settimana (0 = domenica) e minuti
  // dalla mezzanotte. Le ore oltre la mezzanotte restano aperte fino a quel
  // minuto dello stesso giorno; «POM» chiude dalle 13:00, «MATT» apre dalle 13:00.
  function statoOra(rivendita, giorno, minutiOra) {
    const sconosciuto = { stato: 'sconosciuto', fino: '', apre: '', oggiChiuso: false };
    if (!rivendita) return sconosciuto;
    const adessoMin = Math.max(0, Math.min(1439, Math.floor(Number(minutiOra) || 0)));
    const g = Number(giorno);
    const chiuso = chiusuraGiorno(rivendita.chiusura, Number.isFinite(g) ? g : 0);
    if (chiuso.tutto) return { stato: 'chiuso', fino: '', apre: '', oggiChiuso: true };
    const fasce = orariDi(rivendita);
    const oggi = [];
    fasce.forEach((fascia) => {
      const pezzi = fascia.split(' - ');
      const inizio = minuti(pezzi[0]);
      let fine = minuti(pezzi[1]);
      if (inizio == null || fine == null) return;
      if (fine <= inizio) fine = fine === 0 ? 1440 : fine + 1440;
      const fineUscita = Math.min(fine, chiuso.pomeriggio ? MIN_POMERIGGIO : 1440);
      const inizioUscita = chiuso.mattina ? Math.max(inizio, MIN_POMERIGGIO) : inizio;
      if (fineUscita > inizioUscita) {
        oggi.push({
          inizio: inizioUscita,
          fine: fineUscita,
          fineMostrata: chiuso.pomeriggio ? Math.min(fine, MIN_POMERIGGIO) : fine
        });
      }
    });
    if (!oggi.length) {
      return fasce.length
        ? { stato: 'chiuso', fino: '', apre: '', oggiChiuso: true }
        : sconosciuto;
    }
    for (let i = 0; i < oggi.length; i += 1) {
      if (adessoMin >= oggi[i].inizio && adessoMin < oggi[i].fine) {
        return { stato: 'aperto', fino: oreMinuti(oggi[i].fineMostrata), apre: '', oggiChiuso: false };
      }
    }
    const dopo = oggi.filter((f) => f.inizio > adessoMin)
      .sort((a, b) => a.inizio - b.inizio)[0];
    return { stato: 'chiuso', fino: '', apre: dopo ? oreMinuti(dopo.inizio) : '', oggiChiuso: false };
  }

  // Le più vicine a un punto: `{ rivendita, distanza }` ordinate per distanza.
  function vicine(punto, rivendite, opzioni) {
    const scelte = opzioni || {};
    const massimo = Number(scelte.max) > 0 ? Number(scelte.max) : MAX_VICINE;
    const raggio = scelte.raggio != null ? Number(scelte.raggio) : Infinity;
    const elenco = Array.isArray(rivendite) ? rivendite : [];
    const trovati = [];
    elenco.forEach((voce) => {
      const rivendita = voce && voce.id !== undefined ? voce : normalizzaRivendita(voce);
      if (!rivendita) return;
      const distanza = distanzaMetri(punto, rivendita);
      if (distanza <= raggio) trovati.push({ rivendita: rivendita, distanza: distanza });
    });
    return trovati.sort((a, b) =>
      a.distanza - b.distanza || String(a.rivendita.id).localeCompare(String(b.rivendita.id))
    ).slice(0, massimo);
  }

  // Unione delle più vicine a più riferimenti (partenza, destinazione, fermata).
  // `punti`: [{ ruolo, lat, lon }]. Deduplica per id e somma i ruoli.
  function vicinePerPunti(punti, rivendite, opzioni) {
    const scelte = opzioni || {};
    const quanti = Number(scelte.perPunto) > 0 ? Number(scelte.perPunto) : MAX_VICINE;
    const mappa = new Map();
    (Array.isArray(punti) ? punti : []).forEach((punto) => {
      if (!punto) return;
      vicine(punto, rivendite, Object.assign({}, scelte, { max: quanti })).forEach((voce) => {
        const esistente = mappa.get(voce.rivendita.id);
        if (!esistente) {
          mappa.set(voce.rivendita.id, Object.assign({}, voce, {
            ruoli: punto.ruolo ? [punto.ruolo] : []
          }));
          return;
        }
        if (voce.distanza < esistente.distanza) {
          esistente.distanza = voce.distanza;
          esistente.rivendita = voce.rivendita;
        }
        if (punto.ruolo && esistente.ruoli.indexOf(punto.ruolo) === -1) {
          esistente.ruoli.push(punto.ruolo);
        }
      });
    });
    return Array.from(mappa.values()).sort((a, b) =>
      a.distanza - b.distanza || String(a.rivendita.id).localeCompare(String(b.rivendita.id)));
  }

  return {
    SCHEMA: SCHEMA,
    MAX_VICINE: MAX_VICINE,
    FONTE_URL: FONTE_URL,
    testo: testo,
    orario: orario,
    normalizzaRivendita: normalizzaRivendita,
    normalizza: normalizza,
    coordinate: coordinate,
    distanzaMetri: distanzaMetri,
    orariDi: orariDi,
    testoOrari: testoOrari,
    statoOra: statoOra,
    vicine: vicine,
    vicinePerPunti: vicinePerPunti
  };
})();

export default Modulo;
export const SCHEMA = Modulo.SCHEMA;
export const MAX_VICINE = Modulo.MAX_VICINE;
export const FONTE_URL = Modulo.FONTE_URL;
export const testo = Modulo.testo;
export const orario = Modulo.orario;
export const normalizzaRivendita = Modulo.normalizzaRivendita;
export const normalizza = Modulo.normalizza;
export const coordinate = Modulo.coordinate;
export const distanzaMetri = Modulo.distanzaMetri;
export const orariDi = Modulo.orariDi;
export const testoOrari = Modulo.testoOrari;
export const statoOra = Modulo.statoOra;
export const vicine = Modulo.vicine;
export const vicinePerPunti = Modulo.vicinePerPunti;
