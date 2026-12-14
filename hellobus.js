/* Muovi Bologna — parser di HelloBus.
 *
 * Vive fuori da app.js perché è una regola sui dati, non sulla schermata:
 * `CON PEDANA` è l'unica cosa che TPER dichiara. Se la risposta non lo dice,
 * il valore resta `null` (non disponibile): non è un «no».
 *
 * Esempio:
 *   TperHellobus: 20 DaSatellite 08:12 (Bus 4412 CON PEDANA), ...
 */
(function (globale) {
  'use strict';

  function minutiA(ora, adessoMinuti) {
    const parti = String(ora || '').split(':');
    const ore = parseInt(parti[0], 10);
    const minuti = parseInt(parti[1], 10);
    if (!isFinite(ore) || !isFinite(minuti)) return 0;
    const target = ((ore % 24) * 60 + minuti) % 1440;
    let adesso = Number(adessoMinuti);
    if (!Number.isFinite(adesso)) {
      const oraLocale = new Date();
      adesso = oraLocale.getHours() * 60 + oraLocale.getMinutes();
    }
    adesso = ((adesso % 1440) + 1440) % 1440;
    return ((target - adesso + 720 + 1440) % 1440) - 720;
  }

  /**
   * Legge il corpo TperHellobus e restituisce una voce per corsa.
   * `pedana`: true solo con «CON PEDANA», false solo con un «no» esplicito,
   * altrimenti null. Non si deduce mai dal tipo di corsa o dalla linea.
   */
  function parse(testo, adessoMinuti) {
    const trovato = String(testo || '').match(/TperHellobus:\s*([\s\S]*?)(?:<\/string>|<|$)/i);
    if (!trovato) return [];
    const corpo = trovato[1].replace(/<\/?[^>]+>/g, '').replace(/^\(x[^)]*\)\s*/, '').trim();
    if (!corpo || /NESSUNA ALTRA CORSA/i.test(corpo)) return [];
    const arrivi = [];
    corpo.split(/,\s*/).forEach((pezzo) => {
      // La barra è una variante vera (19/), non un separatore: senza, la
      // corsa non veniva riconosciuta e spariva dall'elenco.
      const m = pezzo.match(/([A-Za-z0-9/]{1,5})\s+(DaSatellite|Previsto)\s+(\d{1,2}):(\d{2})(?:\s*\((.*?)\))?/i);
      if (!m) return;
      const extra = m[5] || '';
      const bus = (extra.match(/Bus\s*(\d+)/i) || [])[1] || null;
      const ora = String(parseInt(m[3], 10) % 24).padStart(2, '0') + ':' + m[4];
      let pedana = null;
      if (/CON PEDANA/i.test(extra)) pedana = true;
      else if (/(SENZA|NO|NON)\s+PEDANA/i.test(extra)) pedana = false;
      arrivi.push({
        linea: m[1].toUpperCase(),
        tipo: /dasatellite/i.test(m[2]) ? 'live' : 'orario',
        ora: ora,
        bus: bus,
        pedana: pedana,
        minuti: minutiA(ora, adessoMinuti)
      });
    });
    return arrivi;
  }

  const API = { parse: parse, minutiA: minutiA };
  // Vedi avvisi.js: in Electron `module` può esistere nella pagina, quindi
  // l'export per Node si fa solo fuori dal browser.
  if (typeof module !== 'undefined' && module.exports && typeof window === 'undefined') module.exports = API;
  if (typeof globale !== 'undefined') globale.Hellobus = API;
  if (typeof window !== 'undefined') window.Hellobus = API;
})(typeof window !== 'undefined' ? window : globalThis);
