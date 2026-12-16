/* Muovi Bologna — quali linee nomina un avviso
 * Notizie e deviazioni scrivono «linea 29», «linee 14, 25 e 36»: qui si
 * leggono solo i numeri scritti dopo la parola linea, così le tessere colorate
 * mostrano dati veri e mai linee inventate.
 */
const Modulo = (function (globale) {
  'use strict';

  // «linee 14, 25 e 36», «linea 345», «linee A e T2», «bus 27». Il prefisso può
  // stare dopo qualche parola («linea extraurbana 345»): si salta quella coda.
  const PREFISSO = /\b(?:line[ae]|bus|tram)\b\s*:?\s*/gi;
  const CODICE = /^(?:\d{1,4}[A-Z]?|[A-Z][0-9]?)$/;
  const ELENCO = /^((?:[A-Za-z0-9]{1,4})(?:(?:\s*(?:,|;|\/|-)\s*|\s+(?:e|ed)\s+)[A-Za-z0-9]{1,4})*)/;
  const MASSIME = 16;

  /** Le linee nominate nel testo, nell'ordine in cui compaiono. */
  function linee(testo) {
    const t = String(testo == null ? '' : testo).replace(/\s+/g, ' ');
    const viste = [];
    const gia = Object.create(null);
    PREFISSO.lastIndex = 0;
    let trovato;
    while ((trovato = PREFISSO.exec(t)) !== null) {
      // Salta le parole minuscole fra «linea» e il numero: «extraurbana 345».
      const coda = t.slice(trovato.index + trovato[0].length).replace(/^(?:[a-zà-ù]+\s+){0,3}/, '');
      const elenco = ELENCO.exec(coda);
      if (!elenco) continue;
      elenco[1].split(/\s*(?:,|;|\/|-)\s*|\s+(?:e|ed)\s+/).forEach((codice) => {
        // Solo numeri o sigle maiuscole: «PEN», «linea» e altre parole restano fuori.
        if (!CODICE.test(codice) || gia[codice]) return;
        gia[codice] = true;
        viste.push(codice);
      });
      if (viste.length >= MASSIME) break;
    }
    return viste.slice(0, MASSIME);
  }

  const API = { linee: linee };
  
  if (typeof window !== 'undefined') window.LineeTesto = API;
  return API;
})(typeof window !== 'undefined' ? window : globalThis);

export default Modulo;
export const linee = Modulo.linee;
