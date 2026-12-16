/* Muovi Bologna — deviazioni e aggiornamenti TPER
 * La pagina tper.it/node/20517 mostra un widget RSSmixer che unisce il canale
 * Telegram TperInfoViabilita e il feed TPER delle deviazioni. Lo stesso widget
 * espone i contenuti in JSON con CORS: qui si puliscono, si ordinano e si
 * tengono solo i link sicuri. Meglio nessuna voce che una voce inventata.
 */
const Modulo = (function (globale) {
  'use strict';

  const API = 'https://rs-smixer.vercel.app/api/feed/154d98e1-ebb3-4e6f-9f63-0e57603b017f?format=json';
  const MASSIME = 40;
  const SOMMARIO_MAX = 260;

  function testo(valore) {
    return String(valore == null ? '' : valore);
  }

  /** Telegram mette «# » davanti alla località e il widget tronca con «...». */
  function titolo(valore) {
    let t = testo(valore).replace(/\s+/g, ' ').trim();
    t = t.replace(/^#\s*/, '');
    t = t.replace(/\s*\.{3,}\s*$/, '…');
    return t;
  }

  /**
   * Il testo del widget è HTML. Nei post Telegram la prima riga ripete il
   * titolo: si toglie, così la scheda non lo mostra due volte.
   */
  function sommario(valore, haTitoloInTesta) {
    const righe = testo(valore)
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li)>/gi, '\n')
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&quot;/gi, '"')
      .replace(/&#0?39;/g, "'")
      .replace(/LEGGI TUTTO/gi, ' ')
      .split(/\n+/)
      .map((riga) => riga.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    if (haTitoloInTesta && righe.length > 1) righe.shift();
    let t = righe.join(' ').replace(/\*/g, ' ').replace(/\s+/g, ' ').trim();
    if (t.length <= SOMMARIO_MAX) return t;
    const tagliato = t.slice(0, SOMMARIO_MAX);
    const spazio = tagliato.lastIndexOf(' ');
    const base = spazio > 40 ? tagliato.slice(0, spazio) : tagliato;
    return base.replace(/[.,;:!?…-]+$/, '') + '…';
  }

  const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno',
    'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];

  /**
   * L'ultimo giorno scritto nel testo («fino al 13 dicembre»). Serve solo a
   * mettere in fondo le voci finite: se il testo non lo dice, resta vuoto.
   */
  const DATA = '(\\d{1,2})\\s+(gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)(?:\\s+(\\d{4}))?';

  function scadenza(valore) {
    const t = testo(valore).replace(/\s+/g, ' ');
    // «fino al 13 dicembre», «entro il 13 dicembre», «dal 1 al 13 dicembre».
    const trovato = new RegExp('\\b(?:fino\\s+a(?:ll?[\'’]?)?|entro)\\s*(?:il\\s+)?' + DATA, 'i').exec(t) ||
      new RegExp('\\bdal\\s+\\d{1,2}(?:\\s+(?:gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre))?\\s+al\\s+' + DATA, 'i').exec(t);
    if (!trovato) return '';
    const giorno = parseInt(trovato[1], 10);
    const mese = MESI.indexOf(trovato[2].toLowerCase());
    if (mese < 0 || giorno < 1 || giorno > 31) return '';
    const anno = trovato[3] ? parseInt(trovato[3], 10) : new Date().getFullYear();
    const data = new Date(anno, mese, giorno);
    if (Number.isNaN(data.getTime()) || data.getFullYear() !== anno ||
        data.getMonth() !== mese || data.getDate() !== giorno) return '';
    return data.getFullYear() + '-' + String(data.getMonth() + 1).padStart(2, '0') +
      '-' + String(data.getDate()).padStart(2, '0');
  }

  const paroleVuote = ['chiusa', 'chiuso', 'chiusura', 'per', 'lavori', 'deviazione',
    'deviazioni', 'deviati', 'bus', 'in', 'e', 'di', 'del', 'della', 'dalle', 'dalla',
    'manifestazione', 'urgenti', 'sensounico', 'senso', 'unico'];

  /** La prima via o piazza nominata: serve a riconoscere lo stesso evento. */
  function localita(testoAvviso) {
    const t = testo(testoAvviso).replace(/\s+/g, ' ');
    const trovato = /\b(via|viale|piazza|piazzale|strada|rotonda|porta|ponte|vicolo)\s+([a-zà-ù' ]{3,28})/i.exec(t);
    if (!trovato) return '';
    const parole = trovato[2].toLowerCase().replace(/[^a-zà-ù' ]/g, ' ').split(/\s+/)
      .filter((parola) => parola && paroleVuote.indexOf(parola) < 0);
    if (!parole.length) return '';
    return (trovato[1] + ' ' + parole.slice(0, 2).join(' ')).toLowerCase();
  }

  function paroleChiave(testoAvviso) {
    return new Set(testo(testoAvviso).toLowerCase()
      .replace(/[^a-zà-ù0-9 ]/g, ' ').split(/\s+/)
      .filter((parola) => parola.length > 3));
  }

  /** Quanto due titoli si somigliano, da 0 a 1. */
  function somiglianza(a, b) {
    const uno = paroleChiave(a);
    const due = paroleChiave(b);
    if (!uno.size || !due.size) return 0;
    let comuni = 0;
    uno.forEach((parola) => { if (due.has(parola)) comuni += 1; });
    return comuni / (uno.size + due.size - comuni);
  }

  /**
   * Telegram e il feed TPER raccontano lo stesso cantiere con parole diverse.
   * Si uniscono solo se coincidono strada, periodo (quattro giorni) e almeno
   * un terzo delle parole: meglio un doppione che due avvisi diversi fusi.
   */
  function unisciDoppioni(voci) {
    const gruppi = [];
    voci.forEach((voce) => {
      const luogo = localita(voce.titolo + ' ' + voce.sommario);
      const doppia = luogo ? gruppi.find((altra) => altra.luogo === luogo &&
        Math.abs(altra.voce.istante - voce.istante) <= 4 * 86400000 &&
        somiglianza(altra.voce.titolo + ' ' + altra.voce.sommario,
          voce.titolo + ' ' + voce.sommario) >= 0.34) : null;
      if (!doppia) {
        gruppi.push({ voce: voce, luogo: luogo });
        return;
      }
      // Resta la voce più recente, con le linee lette da entrambi i testi.
      doppia.voce.testoUnito = (doppia.voce.testoUnito ||
        doppia.voce.titolo + ' ' + doppia.voce.sommario) + ' ' + voce.titolo + ' ' + voce.sommario;
      doppia.voce.sommario = doppia.voce.sommario || voce.sommario;
    });
    return gruppi.map((gruppo) => gruppo.voce);
  }

  /** Solo https verso il canale Telegram o un dominio TPER. */
  function link(valore) {
    try {
      const url = new URL(testo(valore));
      if (url.protocol !== 'https:') return '';
      const host = url.hostname.toLowerCase();
      if (host !== 't.me' && host !== 'tper.it' && !/\.tper\.it$/.test(host)) return '';
      return url.href;
    } catch (e) {
      return '';
    }
  }

  function istante(valore) {
    const data = new Date(testo(valore));
    if (Number.isNaN(data.getTime())) return null;
    return data;
  }

  function dataOra(valore) {
    const data = istante(valore);
    if (!data) return '';
    try {
      return data.toLocaleString('it-IT', {
        day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
    } catch (e) {
      return '';
    }
  }

  function fonte(valore) {
    return /telegram/i.test(testo(valore)) ? 'Telegram' : 'TPER';
  }

  /**
   * Prende la risposta del widget e restituisce solo voci complete, senza
   * doppioni, dalla più recente. `aggiornato` è il momento della lettura.
   */
  function normalizza(dati) {
    const visti = Object.create(null);
    const voci = [];
    const elenco = dati && Array.isArray(dati.items) ? dati.items : [];

    elenco.forEach((voce) => {
      if (!voce) return;
      const href = link(voce.link);
      const titoloPulito = titolo(voce.title);
      const quando = istante(voce.isoDate || voce.pubDate);
      if (!href || !titoloPulito || !quando) return;
      if (visti[href]) return;
      visti[href] = true;
      const etichetta = fonte(voce.sourceTitle);
      const testoIntero = voce.content || voce.contentSnippet;
      const riassunto = sommario(testoIntero, !!voce.content && etichetta === 'Telegram');
      voci.push({
        titolo: titoloPulito,
        link: href,
        istante: quando.getTime(),
        iso: quando.toISOString(),
        fonte: etichetta,
        sommario: riassunto,
        scadenza: scadenza(titoloPulito + ' ' + riassunto)
      });
    });

    voci.sort((a, b) => b.istante - a.istante);
    return {
      aggiornato: new Date().toISOString(),
      deviazioni: unisciDoppioni(voci).slice(0, MASSIME)
    };
  }

  const Risultato = {
    API: API,
    MASSIME: MASSIME,
    titolo: titolo,
    sommario: sommario,
    link: link,
    dataOra: dataOra,
    fonte: fonte,
    scadenza: scadenza,
    localita: localita,
    somiglianza: somiglianza,
    normalizza: normalizza
  };
  
  if (typeof window !== 'undefined') window.Deviazioni = Risultato;
  return Risultato;
})(typeof window !== 'undefined' ? window : globalThis);

export default Modulo;
export const API = Modulo.API;
export const MASSIME = Modulo.MASSIME;
export const titolo = Modulo.titolo;
export const sommario = Modulo.sommario;
export const link = Modulo.link;
export const dataOra = Modulo.dataOra;
export const fonte = Modulo.fonte;
export const scadenza = Modulo.scadenza;
export const localita = Modulo.localita;
export const somiglianza = Modulo.somiglianza;
export const normalizza = Modulo.normalizza;
