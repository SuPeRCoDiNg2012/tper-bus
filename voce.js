/* Muovi Bologna — voce della navigazione.
 *
 * Costruisce solo testo: la sintesi vocale resta nel browser (Web Speech API).
 * La frase è breve e contiene una sola azione: chi ascolta sta camminando.
 */
const Modulo = (function (globale) {
  'use strict';

  const TESTI = {
    it: {
      camminaFermata: 'Cammina fino alla fermata {nome}.',
      cammina: 'A piedi fino a {nome}.',
      inBici: 'In bici fino a {nome}.',
      manovra: 'Tra {metri}: {istruzione}',
      metri: '{n} metri',
      km: '{n} km',
      sali: 'Sali sul {mezzo} {linea} alla fermata {nome}.',
      scendi: 'Scendi a {nome} tra {fermate}. {mezzo} {linea} da {salita}.',
      scendiUna: 'Scendi alla prossima fermata: {nome}. {mezzo} {linea} da {salita}.',
      scendiSenzaSalita: 'Scendi a {nome} tra {fermate}. {mezzo} {linea}.',
      discesa: 'Scendi alla prossima fermata: {nome}.',
      arrivato: 'Sei arrivato a {nome}.',
      percorso: 'Percorso da {partenza} a {destinazione}. {dettagli}',
      dettagli: 'Arrivo previsto alle {eta}.',
      condividiTitolo: 'Il mio arrivo previsto',
      condividiTesto: 'Muovi Bologna: {partenza} → {destinazione}. Arrivo previsto alle {eta}, {data}.',
      bus: 'bus',
      treno: 'treno',
      fermata: 'fermata',
      fermate: 'fermate'
    },
    en: {
      camminaFermata: 'Walk to the stop {nome}.',
      cammina: 'Walk to {nome}.',
      inBici: 'Cycle to {nome}.',
      manovra: 'In {metri}: {istruzione}',
      metri: '{n} metres',
      km: '{n} km',
      sali: 'Take {mezzo} {linea} at {nome}.',
      scendi: 'Get off at {nome} in {fermate}. {mezzo} {linea} from {salita}.',
      scendiUna: 'Get off at the next stop: {nome}. {mezzo} {linea} from {salita}.',
      scendiSenzaSalita: 'Get off at {nome} in {fermate}. {mezzo} {linea}.',
      discesa: 'Get off at the next stop: {nome}.',
      arrivato: 'You have arrived at {nome}.',
      percorso: 'Route from {partenza} to {destinazione}. {dettagli}',
      dettagli: 'Expected arrival at {eta}.',
      condividiTitolo: 'My expected arrival',
      condividiTesto: 'Muovi Bologna: {partenza} → {destinazione}. Expected arrival at {eta}, {data}.',
      bus: 'bus',
      treno: 'train',
      fermata: 'stop',
      fermate: 'stops'
    }
  };
  const MESI = {
    it: ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno',
      'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'],
    en: ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December']
  };

  function scelta(lingua) {
    return lingua === 'en' ? 'en' : 'it';
  }

  function nomeFermata(valore) {
    const nome = valore && typeof valore === 'object' ? valore.nome : valore;
    return String(nome == null ? '' : nome)
      .replace(/^Bologna\s+-\s+/i, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function riempi(modello, valori) {
    return String(modello).replace(/\{(\w+)\}/g, (intero, chiave) =>
      Object.prototype.hasOwnProperty.call(valori, chiave) ? String(valori[chiave]) : intero);
  }

  function mezzo(passo, testi) {
    if (passo && passo.modo === 'treno') return testi.treno;
    return testi.bus;
  }

  /** Una frase per il passo corrente; `stato.arrivato` vince su tutto. */
  function frasePasso(passo, lingua, stato) {
    const testi = TESTI[scelta(lingua)];
    if (!passo) return '';
    if (stato && stato.arrivato) {
      return riempi(testi.arrivato, { nome: nomeFermata(passo.nome) });
    }
    if (passo.modo === 'bici') {
      return riempi(testi.inBici, { nome: nomeFermata(passo.nome) });
    }
    if (passo.azione !== 'corsa' || passo.modo === 'piedi') {
      return riempi(passo.fermata ? testi.camminaFermata : testi.cammina, {
        nome: nomeFermata(passo.nome)
      });
    }
    if (passo.allaSalita) {
      return riempi(testi.sali, {
        mezzo: mezzo(passo, testi),
        linea: passo.linea || '',
        nome: nomeFermata(passo.nomeSalita || passo.nome)
      });
    }
    const quante = Number(passo.fermate) || 0;
    const fermate = quante > 1
      ? quante + ' ' + testi.fermate
      : testi.fermata;
    if (passo.nomeSalita) {
      return riempi(quante === 1 ? testi.scendiUna : testi.scendi, {
        nome: nomeFermata(passo.nome),
        fermate: fermate,
        mezzo: mezzo(passo, testi),
        linea: passo.linea || '',
        salita: nomeFermata(passo.nomeSalita)
      });
    }
    return riempi(testi.scendiSenzaSalita, {
      nome: nomeFermata(passo.nome),
      fermate: fermate,
      mezzo: mezzo(passo, testi),
      linea: passo.linea || ''
    });
  }

  function fraseDiscesa(passo, lingua) {
    const testi = TESTI[scelta(lingua)];
    return passo ? riempi(testi.discesa, { nome: nomeFermata(passo.nome) }) : '';
  }

  function metriVoce(metri, lingua) {
    const m = Number(metri);
    if (!isFinite(m) || m <= 0) return '';
    const testi = TESTI[scelta(lingua)];
    if (m < 950) return riempi(testi.metri, { n: Math.max(10, Math.round(m / 10) * 10) });
    const km = (m / 1000).toFixed(1).replace('.', scelta(lingua) === 'en' ? '.' : ',');
    return riempi(testi.km, { n: km });
  }

  // Istruzione di svolta pronta per la voce: «Tra 50 metri: Svolta a destra…».
  function fraseManovra(manovra, lingua, metri) {
    const istruzione = manovra && typeof manovra.istruzione === 'string'
      ? manovra.istruzione.replace(/\s+/g, ' ').trim() : '';
    if (!istruzione) return '';
    const misura = metriVoce(metri, lingua);
    if (!misura) return istruzione;
    return riempi(TESTI[scelta(lingua)].manovra, { metri: misura, istruzione: istruzione });
  }

  function dataEstesa(iso, lingua) {
    const parti = String(iso || '').split('-').map(Number);
    if (parti.length !== 3 || !parti[0]) return '';
    return parti[2] + ' ' + MESI[scelta(lingua)][parti[1] - 1] + ' ' + parti[0];
  }

  function riepilogo(viaggio, lingua) {
    const testi = TESTI[scelta(lingua)];
    const v = viaggio || {};
    return riempi(testi.percorso, {
      partenza: nomeFermata(v.partenza) || (scelta(lingua) === 'en' ? 'start' : 'partenza'),
      destinazione: nomeFermata(v.destinazione) || (scelta(lingua) === 'en' ? 'destination' : 'destinazione'),
      dettagli: v.eta
        ? riempi(testi.dettagli, { eta: v.eta })
        : ''
    }).replace(/\s+/g, ' ').trim();
  }

  function testoCondivisione(viaggio, lingua) {
    const testi = TESTI[scelta(lingua)];
    const v = viaggio || {};
    return riempi(testi.condividiTesto, {
      partenza: nomeFermata(v.partenza),
      destinazione: nomeFermata(v.destinazione),
      eta: v.eta || '—',
      data: dataEstesa(v.data, lingua)
    }).replace(/\s+/g, ' ').trim();
  }

  const API = {
    lingua: scelta,
    nomeFermata: nomeFermata,
    frasePasso: frasePasso,
    fraseDiscesa: fraseDiscesa,
    fraseManovra: fraseManovra,
    riepilogo: riepilogo,
    dataEstesa: dataEstesa,
    testoCondivisione: testoCondivisione
  };
  
  if (typeof window !== 'undefined') window.Voce = API;
  return API;
})(typeof window !== 'undefined' ? window : globalThis);

export default Modulo;
export const lingua = Modulo.lingua;
export const nomeFermata = Modulo.nomeFermata;
export const frasePasso = Modulo.frasePasso;
export const fraseDiscesa = Modulo.fraseDiscesa;
export const fraseManovra = Modulo.fraseManovra;
export const riepilogo = Modulo.riepilogo;
export const dataEstesa = Modulo.dataEstesa;
export const testoCondivisione = Modulo.testoCondivisione;
