/* Muovi Bologna — deviazioni e aggiornamenti TPER
 * La pagina tper.it/node/20517 mostra un widget RSSmixer che unisce il canale
 * Telegram TperInfoViabilita e il feed TPER delle deviazioni. Lo stesso widget
 * espone i contenuti in JSON con CORS: qui si puliscono, si ordinano e si
 * tengono solo i link sicuri. Meglio nessuna voce che una voce inventata.
 */
(function (globale) {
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
      voci.push({
        titolo: titoloPulito,
        link: href,
        istante: quando.getTime(),
        iso: quando.toISOString(),
        fonte: etichetta,
        sommario: sommario(testoIntero, !!voce.content && etichetta === 'Telegram')
      });
    });

    voci.sort((a, b) => b.istante - a.istante);
    return {
      aggiornato: new Date().toISOString(),
      deviazioni: voci.slice(0, MASSIME)
    };
  }

  globale.Deviazioni = {
    API: API,
    MASSIME: MASSIME,
    titolo: titolo,
    sommario: sommario,
    link: link,
    dataOra: dataOra,
    fonte: fonte,
    normalizza: normalizza
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = globale.Deviazioni;
})(typeof window !== 'undefined' ? window : globalThis);
