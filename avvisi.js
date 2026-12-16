/* Muovi Bologna — avvisi di servizio.
 *
 * Un solo contratto per tre fonti: RSS TPER normalizzato dal pipeline,
 * redazione manuale e futuro GTFS-RT alerts. La UI non deve conoscere il
 * formato della fonte: riceve sempre `{ avvisi: [...] }` e chiede solo gli
 * avvisi attivi nel giorno locale.
 *
 * Regole non negoziabili:
 *   - un avviso senza fonte, link, validFrom e validTo non entra;
 *   - un avviso scaduto non viene restituito;
 *   - `verificato: false` significa «da verificare», non «falso»;
 *   - la linea 13 e la 13A sono la stessa linea per il matching.
 */
const Modulo = (function (globale) {
  'use strict';

  const SCHEMA = 1;

  function due(valore) { return String(valore).padStart(2, '0'); }

  function giornoDi(quando) {
    if (typeof quando === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(quando)) return quando;
    const data = quando instanceof Date ? quando : new Date(quando == null ? Date.now() : quando);
    if (Number.isNaN(data.getTime())) return giornoDi(new Date());
    return data.getFullYear() + '-' + due(data.getMonth() + 1) + '-' + due(data.getDate());
  }

  function dataValida(valore) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(valore || ''))) return false;
    const [anno, mese, giorno] = String(valore).split('-').map(Number);
    const data = new Date(anno, mese - 1, giorno);
    return data.getFullYear() === anno && data.getMonth() === mese - 1 && data.getDate() === giorno;
  }

  function testo(valore) {
    return String(valore == null ? '' : valore)
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function chiaveLinea(linea) {
    const valore = String(linea == null ? '' : linea).trim().toUpperCase();
    const variante = /^(\d+)(?:[A-Z]+|\/)$/.exec(valore);
    return variante ? variante[1] : valore;
  }

  function coincideLinea(a, b) {
    const uno = chiaveLinea(a);
    const due = chiaveLinea(b);
    return !!uno && !!due && uno === due;
  }

  function lineeDi(avviso) {
    return Array.isArray(avviso && avviso.linee)
      ? avviso.linee.map((linea) => String(linea).trim().toUpperCase()).filter(Boolean)
      : [];
  }

  function fermateDi(avviso) {
    return Array.isArray(avviso && avviso.fermate)
      ? avviso.fermate.map((id) => String(id).trim()).filter(Boolean)
      : [];
  }

  function normalizzaAvviso(avviso) {
    if (!avviso || typeof avviso !== 'object') return null;
    const titolo = testo(avviso.titolo || avviso.header || '');
    const url = String(avviso.url || avviso.link || '').trim();
    const fonte = String(avviso.fonte || '').trim();
    const validoDal = String(avviso.validFrom || avviso.dal || '').trim();
    const validoAl = String(avviso.validTo || avviso.al || '').trim();
    if (!titolo || !url || !fonte || !dataValida(validoDal) || !dataValida(validoAl)) return null;
    if (validoDal > validoAl) return null;
    return {
      id: String(avviso.id || url),
      titolo: titolo,
      testo: testo(avviso.testo || avviso.description || ''),
      url: url,
      fonte: fonte,
      fonteUrl: String(avviso.fonteUrl || avviso.feed || '').trim(),
      categorie: Array.isArray(avviso.categorie)
        ? avviso.categorie.map((voce) => testo(voce)).filter(Boolean)
        : [],
      tipo: String(avviso.tipo || 'servizio'),
      gravita: ['alta', 'media', 'bassa'].includes(avviso.gravita) ? avviso.gravita : 'media',
      linee: lineeDi(avviso),
      fermate: fermateDi(avviso),
      validFrom: validoDal,
      validTo: validoAl,
      pubblicato: String(avviso.pubblicato || '').trim(),
      aggiornato: String(avviso.aggiornato || '').trim(),
      verificato: avviso.verificato === true,
      certezza: ['alta', 'media', 'bassa'].includes(avviso.certezza) ? avviso.certezza : 'bassa',
      nota: testo(avviso.nota || '')
    };
  }

  /** Restituisce il contratto normalizzato, scartando le voci malformate. */
  function normalizza(dati) {
    const origine = dati && typeof dati === 'object' ? dati : {};
    const elenco = Array.isArray(origine.avvisi) ? origine.avvisi : [];
    const avvisi = [];
    const visti = new Set();
    elenco.forEach((voce) => {
      const pulito = normalizzaAvviso(voce);
      if (!pulito) return;
      if (visti.has(pulito.id)) return;
      visti.add(pulito.id);
      avvisi.push(pulito);
    });
    return {
      schema: Number(origine.schema) || SCHEMA,
      aggiornato: String(origine.aggiornato || ''),
      fonte: String(origine.fonte || ''),
      feed: String(origine.feed || ''),
      avvisi: avvisi
    };
  }

  function attivo(avviso, adesso) {
    const oggi = giornoDi(adesso);
    return !!avviso && dataValida(avviso.validFrom) && dataValida(avviso.validTo) &&
      avviso.validFrom <= oggi && oggi <= avviso.validTo;
  }

  function futuro(avviso, adesso, giorni) {
    const oggi = giornoDi(adesso);
    if (!avviso || !dataValida(avviso.validFrom)) return false;
    if (avviso.validFrom <= oggi) return false;
    if (giorni == null) return true;
    const limite = new Date(oggi + 'T12:00:00');
    limite.setDate(limite.getDate() + Math.max(0, Number(giorni) || 0));
    return avviso.validFrom <= giornoDi(limite);
  }

  function scaduto(avviso, adesso) {
    return !!avviso && dataValida(avviso.validTo) && avviso.validTo < giornoDi(adesso);
  }

  /** Avvisi attivi oggi, dal più grave al più recente. */
  function attivi(dati, adesso) {
    const contratto = normalizza(dati);
    const peso = { alta: 0, media: 1, bassa: 2 };
    return contratto.avvisi
      .filter((avviso) => attivo(avviso, adesso))
      .sort((a, b) => (peso[a.gravita] - peso[b.gravita]) ||
        String(b.pubblicato).localeCompare(String(a.pubblicato)));
  }

  function prossimi(dati, adesso, giorni) {
    const contratto = normalizza(dati);
    return contratto.avvisi.filter((avviso) => futuro(avviso, adesso, giorni));
  }

  function globale(avviso) {
    return lineeDi(avviso).length === 0 && fermateDi(avviso).length === 0;
  }

  function perLinea(dati, linea, adesso) {
    if (!linea) return attivi(dati, adesso);
    return attivi(dati, adesso).filter((avviso) =>
      globale(avviso) || lineeDi(avviso).some((voce) => coincideLinea(voce, linea))
    );
  }

  function perFermata(dati, fermata, linee, adesso) {
    const id = fermata && typeof fermata === 'object' ? String(fermata.id || '') : String(fermata || '');
    const elencoLinee = Array.isArray(linee) ? linee : [];
    return attivi(dati, adesso).filter((avviso) => {
      if (globale(avviso)) return true;
      if (id && fermateDi(avviso).indexOf(id) !== -1) return true;
      return lineeDi(avviso).some((voce) =>
        elencoLinee.some((linea) => coincideLinea(voce, linea))
      );
    });
  }

  /** Avvisi attivi che toccano almeno una delle linee indicate. */
  function perLinee(dati, linee, adesso) {
    const elenco = (Array.isArray(linee) ? linee : []).map(chiaveLinea).filter(Boolean);
    if (!elenco.length) return [];
    return attivi(dati, adesso).filter((avviso) =>
      globale(avviso) || lineeDi(avviso).some((voce) => elenco.indexOf(chiaveLinea(voce)) !== -1)
    );
  }

  /** Avvisi attivi che toccano almeno una delle fermate indicate. */
  function perFermate(dati, fermate, adesso) {
    const elenco = (Array.isArray(fermate) ? fermate : [])
      .map((id) => String(id == null ? '' : id).trim()).filter(Boolean);
    if (!elenco.length) return [];
    return attivi(dati, adesso).filter((avviso) =>
      globale(avviso) || fermateDi(avviso).some((id) => elenco.indexOf(id) !== -1)
    );
  }

  /**
   * Filtro per il banner: in home si mostrano gli avvisi che cambiano il
   * viaggio (alta gravità o sciopero), non ogni notizia di servizio.
   */
  function perContesto(dati, contesto, adesso) {
    const c = contesto || {};
    if (c.linea) return perLinea(dati, c.linea, adesso);
    if (c.fermata) return perFermata(dati, c.fermata, c.linee, adesso);
    return attivi(dati, adesso).filter((avviso) =>
      avviso.gravita === 'alta' || avviso.tipo === 'sciopero'
    );
  }

  function etichettaValidita(avviso, adesso) {
    if (!avviso) return '';
    const oggi = giornoDi(adesso);
    if (avviso.validFrom === avviso.validTo) {
      return avviso.validFrom === oggi ? 'Oggi' : 'Solo ' + dataBreve(avviso.validFrom);
    }
    if (avviso.validTo === oggi) return 'Fino a oggi';
    return 'Dal ' + dataBreve(avviso.validFrom) + ' al ' + dataBreve(avviso.validTo);
  }

  const MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];

  function dataBreve(iso) {
    const parti = String(iso || '').split('-');
    if (parti.length !== 3) return String(iso || '');
    const mese = MESI[Number(parti[1]) - 1] || parti[1];
    return Number(parti[2]) + ' ' + mese;
  }

  function testoBreve(avviso, massimo) {
    const limite = Math.max(20, Number(massimo) || 120);
    const frase = testo(avviso && (avviso.titolo || avviso.testo));
    return frase.length > limite ? frase.slice(0, limite - 1).trim() + '…' : frase;
  }

  function daVerificare(avviso) {
    return !!avviso && avviso.verificato !== true;
  }

  function link(avviso) {
    return avviso && /^https?:\/\//i.test(String(avviso.url || '')) ? String(avviso.url) : '';
  }

  function stato(dati) {
    if (!dati || !Array.isArray(dati.avvisi)) return 'non-disponibile';
    return dati.avvisi.length ? 'ok' : 'vuoto';
  }

  const API = {
    SCHEMA: SCHEMA,
    giornoDi: giornoDi,
    dataValida: dataValida,
    testo: testo,
    chiaveLinea: chiaveLinea,
    coincideLinea: coincideLinea,
    normalizzaAvviso: normalizzaAvviso,
    normalizza: normalizza,
    attivo: attivo,
    futuro: futuro,
    scaduto: scaduto,
    attivi: attivi,
    prossimi: prossimi,
    globale: globale,
    perLinea: perLinea,
    perLinee: perLinee,
    perFermata: perFermata,
    perFermate: perFermate,
    perContesto: perContesto,
    etichettaValidita: etichettaValidita,
    dataBreve: dataBreve,
    testoBreve: testoBreve,
    daVerificare: daVerificare,
    link: link,
    stato: stato
  };
  // In Electron (anteprima desktop) `module` può esistere anche nella pagina:
  // il controllo su `window` evita di esportare solo per Node e di lasciare
  // l'app senza `Avvisi` nel browser.
  
  if (typeof window !== 'undefined') window.Avvisi = API;
  return API;
})(typeof window !== 'undefined' ? window : globalThis);

export default Modulo;
export const SCHEMA = Modulo.SCHEMA;
export const giornoDi = Modulo.giornoDi;
export const dataValida = Modulo.dataValida;
export const testo = Modulo.testo;
export const chiaveLinea = Modulo.chiaveLinea;
export const coincideLinea = Modulo.coincideLinea;
export const normalizzaAvviso = Modulo.normalizzaAvviso;
export const normalizza = Modulo.normalizza;
export const attivo = Modulo.attivo;
export const futuro = Modulo.futuro;
export const scaduto = Modulo.scaduto;
export const attivi = Modulo.attivi;
export const prossimi = Modulo.prossimi;
export const globale = Modulo.globale;
export const perLinea = Modulo.perLinea;
export const perLinee = Modulo.perLinee;
export const perFermata = Modulo.perFermata;
export const perFermate = Modulo.perFermate;
export const perContesto = Modulo.perContesto;
export const etichettaValidita = Modulo.etichettaValidita;
export const dataBreve = Modulo.dataBreve;
export const testoBreve = Modulo.testoBreve;
export const daVerificare = Modulo.daVerificare;
export const link = Modulo.link;
export const stato = Modulo.stato;
