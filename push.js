/* Muovi Bologna — notifiche push vere (ad app chiusa).
 *
 * La pagina iscrive il browser al servizio push e consegna al Worker l'elenco
 * dei promemoria; il Worker li spedisce col suo cron. Senza ENDPOINT valido
 * tutto resta spento e l'app continua con le notifiche locali, senza chiedere
 * permessi in più.
 *
 * Per accenderlo: `node push/genera-chiavi.js`, deploy di push/wrangler.toml,
 * poi incolla qui l'URL del Worker. Vedi il CHANGELOG.
 */
const Modulo = (function (globale) {
  'use strict';

  // Base del Worker, senza slash finale. Vuota = funzione spenta.
  const ENDPOINT = 'https://muovi-bologna-push.zeno-astolfi12.workers.dev';
  const K_ATTIVO = 'tperzc_push_v1';
  // Tetto dell'elenco consegnato al Worker. Con i controlli di ritardo ogni
  // preferito aggiunge una voce: 40 lasciava fuori il promemoria feriale.
  const LIMITE_PROMEMORIA = 48;
  const SILENZIO_DEFAULT = { da: '23:00', a: '06:00' };

  let chiaveCache = null;
  let promemoriaInCoda = [];
  let preferitiInCoda = { linee: [], fermate: [] };
  let silenzioInCoda = { da: SILENZIO_DEFAULT.da, a: SILENZIO_DEFAULT.a };

  function normalizzaSilenzio(valore) {
    const scelte = valore && typeof valore === 'object' ? valore : {};
    const valido = (testo) => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(testo || ''));
    return {
      da: valido(scelte.da) ? String(scelte.da) : SILENZIO_DEFAULT.da,
      a: valido(scelte.a) ? String(scelte.a) : SILENZIO_DEFAULT.a
    };
  }

  function minutiDaOrario(testo) {
    const parti = String(testo || '').split(':');
    return (Number(parti[0]) || 0) * 60 + (Number(parti[1]) || 0);
  }

  function normalizzaPreferiti(preferiti) {
    const p = preferiti || {};
    return {
      linee: Array.isArray(p.linee)
        ? Array.from(new Set(p.linee.map((voce) => String(voce).trim().toUpperCase())
          .filter((voce) => /^[A-Z0-9]{1,5}$/.test(voce)))).slice(0, 24)
        : [],
      fermate: Array.isArray(p.fermate)
        ? Array.from(new Set(p.fermate.map((voce) => String(voce).trim())
          .filter(Boolean))).slice(0, 24)
        : []
    };
  }

  function base() {
    return String(ENDPOINT).replace(/\/+$/, '');
  }

  function configurato() {
    return !!base();
  }

  function supportato() {
    return typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      typeof window !== 'undefined' &&
      'PushManager' in window &&
      typeof Notification !== 'undefined';
  }

  function attivo() {
    if (!configurato() || !supportato()) return false;
    if (Notification.permission !== 'granted') return false;
    try {
      return localStorage.getItem(K_ATTIVO) === '1';
    } catch (errore) {
      return false;
    }
  }

  function b64uToBytes(testo) {
    const base64 = String(testo).replace(/-/g, '+').replace(/_/g, '/');
    const riempimento = base64.length % 4 === 0 ? '' : '='.repeat(4 - (base64.length % 4));
    const binario = atob(base64 + riempimento);
    const byte = new Uint8Array(binario.length);
    for (let i = 0; i < binario.length; i += 1) byte[i] = binario.charCodeAt(i);
    return byte;
  }

  async function chiavePubblica() {
    if (chiaveCache) return chiaveCache;
    const risposta = await fetch(base() + '/config', { cache: 'no-store' });
    if (!risposta.ok) throw new Error('config ' + risposta.status);
    const dati = await risposta.json();
    if (!dati || !dati.chiave) throw new Error('chiave mancante');
    chiaveCache = b64uToBytes(dati.chiave);
    return chiaveCache;
  }

  async function chiama(rotta, corpo) {
    const risposta = await fetch(base() + rotta, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(corpo)
    });
    if (!risposta.ok) {
      // Lo stato HTTP serve all'interfaccia per distinguere «troppe prove»,
      // «Worker spento» e «sottoscrizione scaduta»: senza, ogni errore
      // diventava lo stesso generico «riprova».
      const errore = new Error('push ' + rotta + ' ' + risposta.status);
      errore.status = Number(risposta.status) || 0;
      errore.rotta = rotta;
      throw errore;
    }
    return risposta.json().catch(() => ({}));
  }

  function esitoErrore(errore, rotta) {
    const status = Number(errore && errore.status) || 0;
    if (status === 404 || status === 410) {
      return { esito: 'scaduta', status: status, rotta: rotta };
    }
    if (status === 429) return { esito: 'troppo-frequente', status: status, rotta: rotta };
    if (status === 503) return { esito: 'non-configurato', status: status, rotta: rotta };
    return {
      esito: 'errore',
      status: status,
      rotta: rotta,
      dettaglio: String(errore && errore.message ? errore.message : errore)
    };
  }

  async function sottoscrizione() {
    const registrazione = await navigator.serviceWorker.ready;
    return registrazione.pushManager.getSubscription();
  }

  async function attiva(silenzio) {
    if (silenzio) silenzioInCoda = normalizzaSilenzio(silenzio);
    if (!configurato()) return { esito: 'non-configurato' };
    if (!supportato()) return { esito: 'non-supportato' };
    const permesso = await Notification.requestPermission();
    if (permesso !== 'granted') return { esito: permesso };
    let sotto;
    try {
      const chiave = await chiavePubblica();
      sotto = await sottoscrizione();
      if (!sotto) {
        const registrazione = await navigator.serviceWorker.ready;
        sotto = await registrazione.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: chiave
        });
      }
      await chiama('/iscrizione', {
        sottoscrizione: sotto.toJSON(),
        promemoria: promemoriaInCoda,
        preferiti: preferitiInCoda,
        silenzio: silenzioInCoda
      });
    } catch (errore) {
      return { esito: 'errore', dettaglio: String(errore && errore.message ? errore.message : errore) };
    }
    try {
      localStorage.setItem(K_ATTIVO, '1');
    } catch (e) {
      // Safari in navigazione privata: l'iscrizione vale per questa sessione.
    }
    return { esito: 'ok' };
  }

  async function spegni() {
    try {
      localStorage.removeItem(K_ATTIVO);
    } catch (e) { /* nulla da fare */ }
    const sotto = await sottoscrizione();
    if (!sotto) return { esito: 'ok' };
    try {
      await chiama('/disiscrizione', { sottoscrizione: sotto.toJSON() });
    } catch (errore) { /* il server la scarterà da solo */ }
    await sotto.unsubscribe();
    return { esito: 'ok' };
  }

  /**
   * Elenco dei promemoria da tenere sul Worker. Quando la funzione è attiva
   * l'elenco viene sincronizzato subito, così quello che l'app sa (l'ultima
   * corsa di stasera) arriva anche se poi l'app viene chiusa.
   */
  async function sincronizza(elenco, preferiti, silenzio) {
    // Si tengono i promemoria più vicini, non i primi arrivati: con i controlli
    // di ritardo in coda, un taglio per ordine di inserimento poteva lasciare
    // fuori proprio quelli di oggi.
    promemoriaInCoda = Array.isArray(elenco)
      ? elenco
        .filter((voce) => voce && Number.isFinite(Number(voce.quando)))
        .sort((a, b) => Number(a.quando) - Number(b.quando))
        .slice(0, LIMITE_PROMEMORIA)
      : [];
    preferitiInCoda = normalizzaPreferiti(preferiti || preferitiInCoda);
    if (silenzio) silenzioInCoda = normalizzaSilenzio(silenzio);
    if (!attivo()) return { esito: 'spento' };
    const sotto = await sottoscrizione();
    if (!sotto) return { esito: 'senza-sottoscrizione' };
    try {
      await chiama('/promemoria', {
        sottoscrizione: sotto.toJSON(),
        promemoria: promemoriaInCoda,
        preferiti: preferitiInCoda,
        silenzio: silenzioInCoda
      });
      return { esito: 'ok', quanti: promemoriaInCoda.length };
    } catch (errore) {
      return { esito: 'errore' };
    }
  }

  function preferiti() {
    return { linee: preferitiInCoda.linee.slice(), fermate: preferitiInCoda.fermate.slice() };
  }

  /**
   * Dalle partenze di una fermata (orario GTFS già letto dall'app) ai
   * promemoria da consegnare al Worker. Ogni voce ha `quando` = partenza meno
   * la soglia per uscire, quindi il Worker non calcola niente: spedisce e
   * basta. Quella che partirebbe prima che si possa uscire non serve più, e
   * oltre la finestra non ha senso tenerla perché l'app risincronizza la
   * prossima volta che si apre.
   */
  function pianificaPartenze(partenze, adessoMs, opzioni) {
    const scelte = opzioni || {};
    const soglia = Math.max(0, Number(scelte.sogliaMinuti) || 0);
    const quanti = Math.max(1, Number(scelte.quanti) || 1);
    const finestra = Math.max(1, Number(scelte.finestraOre) || 12) * 3600 * 1000;
    // Alla stessa fermata passano più linee quasi insieme: senza una distanza
    // minima sarebbero tre notifiche in tre minuti.
    const distanza = Math.max(0, Number(scelte.distanzaMinima) || 0) * 60000;
    const adesso = Number(adessoMs) || Date.now();
    const visti = new Set();
    const ordinate = (Array.isArray(partenze) ? partenze : [])
      .filter((voce) => voce && Number.isFinite(Number(voce.quando)))
      .map((voce) => ({
        linea: String(voce.linea || ''),
        orario: Number(voce.orario) || 0,
        partenza: Number(voce.quando),
        quando: Number(voce.quando) - soglia * 60000
      }))
      .filter((voce) => voce.quando > adesso && voce.quando - adesso <= finestra)
      .sort((a, b) => a.quando - b.quando)
      .filter((voce) => {
        // La stessa corsa può comparire due volte (servizio di mezzanotte).
        const chiave = voce.linea + '@' + voce.quando;
        if (visti.has(chiave)) return false;
        visti.add(chiave);
        return true;
      });
    const tenute = [];
    for (const voce of ordinate) { // eslint-disable-line no-restricted-syntax
      const precedente = tenute[tenute.length - 1];
      if (precedente && distanza && voce.quando - precedente.quando < distanza) continue;
      tenute.push(voce);
      if (tenute.length >= quanti) break;
    }
    return tenute;
  }

  /**
   * Un controllo di ritardo per la prossima corsa di oggi. Il Worker lo
   * esegue `anticipoMinuti` prima della partenza: chiede a HelloBus se quella
   * corsa è in ritardo e avvisa solo sopra i due minuti. Fuori dal giorno
   * indicato non si programma niente.
   */
  function pianificaControlloRitardo(corsa, adessoMs, opzioni) {
    const scelte = opzioni || {};
    if (!corsa || !corsa.linea) return null;
    const partenza = Number(corsa.partenza);
    if (!Number.isFinite(partenza)) return null;
    const adesso = Number(adessoMs) || Date.now();
    const anticipo = Math.max(0, Number(scelte.anticipoMinuti) || 8) * 60000;
    const quando = partenza - anticipo;
    if (quando <= adesso) return null;
    const data = new Date(partenza);
    const giorno = data.getFullYear() + '-' +
      String(data.getMonth() + 1).padStart(2, '0') + '-' +
      String(data.getDate()).padStart(2, '0');
    if (scelte.soloGiorno && giorno !== scelte.soloGiorno) return null;
    return {
      id: 'ritardo-' + String(scelte.slot || '') + '-' + Math.round(partenza / 1000),
      quando: quando,
      // Il testo vero lo compone il Worker col ritardo letto: qui resta un
      // segnaposto, così la voce è valida anche prima di sapere il numero.
      titolo: 'Ritardo linea ' + String(corsa.linea),
      corpo: '',
      fermata: String(scelte.fermata || ''),
      tag: String(scelte.tag || ('ritardo-' + String(corsa.linea))),
      tipo: 'ritardo',
      linea: String(corsa.linea),
      partenza: data.getHours() * 3600 + data.getMinutes() * 60,
      giorno: giorno,
      luogo: String(scelte.luogo || '')
    };
  }

  function orarioDaSecondi(secondi) {
    const s = ((Math.round(Number(secondi) || 0) % 86400) + 86400) % 86400;
    return String(Math.floor(s / 3600)).padStart(2, '0') + ':' +
      String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  }

  function secondiDelGiorno(ms) {
    const d = new Date(Number(ms));
    return d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
  }

  /** Minuti prima della partenza: cammino reale, un minuto di margine e pioggia. */
  function minutiUscita(camminoSec, pioggiaProbabilita) {
    const cammino = Math.max(0, Number(camminoSec) || 0);
    const base = Math.max(5, Math.ceil(cammino / 60) + 1);
    return base + minutiPioggia(pioggiaProbabilita);
  }

  /**
   * «Esci ora» per la prima corsa del viaggio. Il testo è già composto qui:
   * il Worker deve solo spedirlo, senza ricalcolare il cammino a piedi.
   */
  function pianificaUscita(corsa, adessoMs, opzioni) {
    const scelte = opzioni || {};
    if (!corsa || !corsa.linea || !Number.isFinite(Number(corsa.partenza))) return null;
    const partenza = Number(corsa.partenza);
    const adesso = Number(adessoMs) || Date.now();
    const pioggia = Number(scelte.pioggiaProbabilita) || 0;
    const minuti = minutiUscita(scelte.camminoSecondi, pioggia);
    const quando = partenza - minuti * 60000;
    if (quando <= adesso + 1000) return null;
    const orario = Number.isFinite(Number(corsa.orario)) ? Number(corsa.orario) : secondiDelGiorno(partenza);
    const linea = String(corsa.linea);
    const luogo = String(corsa.luogo || '');
    const cammino = Math.max(0, Math.ceil((Number(scelte.camminoSecondi) || 0) / 60));
    const dettagli = [];
    if (cammino) dettagli.push('a piedi ' + cammino + ' min');
    if (pioggia >= 50) dettagli.push('pioggia ' + Math.round(pioggia) + '%');
    const corpo = ('Linea ' + linea + ' alle ' + orarioDaSecondi(orario) +
      (luogo ? ' da ' + luogo : '') +
      (dettagli.length ? ' · ' + dettagli.join(' · ') : '') + '.').slice(0, 220);
    const chiave = String(scelte.giorno || '') + '-' + linea + '-' + Math.round(partenza / 60000);
    return {
      id: 'guardia-uscita-' + chiave,
      quando: quando,
      titolo: 'Esci ora: linea ' + linea + ' alle ' + orarioDaSecondi(orario),
      corpo: corpo,
      fermata: String(scelte.fermata || ''),
      tag: 'guardia-uscita-' + chiave,
      tipo: 'guardia-uscita'
    };
  }

  /**
   * Controllo prima dell'arrivo al cambio. Il Worker leggerà il ritardo della
   * corsa che arriva e avviserà solo se il margine scende sotto il minimo.
   */
  function pianificaCambio(corsa, adessoMs, opzioni) {
    const scelte = opzioni || {};
    if (!corsa || !corsa.linea || !Number.isFinite(Number(corsa.partenza))) return null;
    const partenza = Number(corsa.partenza);
    const arrivo = Number(corsa.arrivo);
    if (!Number.isFinite(arrivo)) return null;
    const buffer = Number.isFinite(Number(corsa.bufferSecondi))
      ? Number(corsa.bufferSecondi)
      : (Number(corsa.prossimaPartenza) - arrivo) / 1000;
    if (!Number.isFinite(buffer) || buffer <= 0) return null;
    const adesso = Number(adessoMs) || Date.now();
    const anticipo = Math.max(1, Number(scelte.anticipoMinuti) || 8) * 60000;
    const quando = Math.max(partenza + 60000, arrivo - anticipo);
    if (quando <= adesso + 1000 || quando >= arrivo) return null;
    const minimo = Math.max(30, Number(scelte.minimoSecondi) || 90);
    const giorno = String(scelte.giorno || '');
    const suffisso = scelte.indice != null ? '-' + String(scelte.indice) : '';
    const chiave = giorno + '-' + String(corsa.linea) + '-' + Math.round(partenza / 60000) + suffisso;
    return {
      id: 'guardia-cambio-' + chiave,
      quando: quando,
      // Il testo definitivo lo compone il Worker col ritardo letto.
      titolo: 'Cambio a rischio: linea ' + corsa.linea,
      corpo: '',
      fermata: String(scelte.fermata || ''),
      tag: 'guardia-cambio-' + chiave,
      tipo: 'guardia-cambio',
      tipoCorsa: scelte.tipoCorsa === 'treno' ? 'treno' : 'bus',
      linea: String(corsa.linea),
      partenza: secondiDelGiorno(partenza),
      giorno: giorno,
      capolinea: String(scelte.capolinea || ''),
      buffer: Math.round(buffer),
      minimo: Math.round(minimo),
      prossimaLinea: String(scelte.prossimaLinea || ''),
      alternativa: String(scelte.alternativa || '').slice(0, 120)
    };
  }

  /**
   * Controllo di cancellazione della prima corsa. Parte abbastanza prima da
   * lasciare il tempo di prendere l'alternativa già scelta dall'app.
   */
  function pianificaCancellazione(corsa, adessoMs, opzioni) {
    const scelte = opzioni || {};
    if (!corsa || !corsa.linea || !Number.isFinite(Number(corsa.partenza))) return null;
    const partenza = Number(corsa.partenza);
    const arrivo = Number.isFinite(Number(corsa.arrivo)) ? Number(corsa.arrivo) : null;
    const adesso = Number(adessoMs) || Date.now();
    const anticipo = Math.max(5, Number(scelte.anticipoMinuti) || 20) * 60000;
    const quando = partenza - anticipo;
    if (quando <= adesso + 1000) return null;
    const orario = Number.isFinite(Number(corsa.orario)) ? Number(corsa.orario) : secondiDelGiorno(partenza);
    const giorno = String(scelte.giorno || '');
    const suffisso = scelte.indice != null ? '-' + String(scelte.indice) : '';
    const chiave = giorno + '-' + String(corsa.linea) + '-' + Math.round(partenza / 60000) + suffisso;
    return {
      id: 'guardia-cancellazione-' + chiave,
      quando: quando,
      titolo: 'Controllo corsa linea ' + corsa.linea,
      corpo: '',
      fermata: String(scelte.fermata || ''),
      tag: 'guardia-cancellazione-' + chiave,
      tipo: 'guardia-cancellazione',
      tipoCorsa: scelte.tipoCorsa === 'treno' ? 'treno' : 'bus',
      linea: String(corsa.linea),
      partenza: secondiDelGiorno(partenza),
      arrivo: arrivo == null ? null : secondiDelGiorno(arrivo),
      giorno: giorno,
      capolinea: String(scelte.capolinea || ''),
      a: String(scelte.a || ''),
      luogo: String(scelte.luogo || ''),
      inizioCorsa: scelte.inizioCorsa != null && Number.isFinite(Number(scelte.inizioCorsa))
        ? Number(scelte.inizioCorsa) : null,
      corsaId: String(scelte.corsaId || '').slice(0, 120),
      alternativa: String(scelte.alternativa || '').slice(0, 120)
    };
  }

  /**
   * Controllo del ritardo per una gamba senza cambio successivo. Serve
   * soprattutto all'ultima corsa del viaggio: le gambe precedenti hanno già
   * il controllo del cambio, ma senza questa voce un ritardo sull'ultima
   * corsa non produrrebbe nessun avviso.
   */
  function pianificaRitardoGuardia(corsa, adessoMs, opzioni) {
    const scelte = opzioni || {};
    if (!corsa || !corsa.linea || !Number.isFinite(Number(corsa.partenza))) return null;
    const partenza = Number(corsa.partenza);
    const adesso = Number(adessoMs) || Date.now();
    const anticipo = Math.max(1, Number(scelte.anticipoMinuti) || 8) * 60000;
    const quando = partenza - anticipo;
    if (quando <= adesso + 1000) return null;
    const orario = Number.isFinite(Number(corsa.orario)) ? Number(corsa.orario) : secondiDelGiorno(partenza);
    const giorno = String(scelte.giorno || '');
    const suffisso = scelte.indice != null ? '-' + String(scelte.indice) : '';
    const chiave = giorno + '-' + String(corsa.linea) + '-' + Math.round(partenza / 60000) + suffisso;
    const arrivo = Number.isFinite(Number(corsa.arrivo)) ? Number(corsa.arrivo) : null;
    return {
      id: 'guardia-ritardo-' + chiave,
      quando: quando,
      titolo: 'Controllo ritardo linea ' + corsa.linea,
      corpo: '',
      fermata: String(scelte.fermata || ''),
      tag: 'guardia-ritardo-' + chiave,
      tipo: 'guardia-ritardo',
      tipoCorsa: scelte.tipoCorsa === 'treno' ? 'treno' : 'bus',
      linea: String(corsa.linea),
      partenza: secondiDelGiorno(partenza),
      arrivo: arrivo == null ? null : secondiDelGiorno(arrivo),
      giorno: giorno,
      capolinea: String(scelte.capolinea || ''),
      a: String(scelte.a || ''),
      luogo: String(scelte.luogo || ''),
      inizioCorsa: scelte.inizioCorsa != null && Number.isFinite(Number(scelte.inizioCorsa))
        ? Number(scelte.inizioCorsa) : null,
      corsaId: String(scelte.corsaId || '').slice(0, 120)
    };
  }

  /**
   * Guardie dell'intero percorso: uscita per la prima gamba, un controllo del
   * cambio per ogni coppia di gambe e una cancellazione per ogni gamba.
   * `tappe` usa partenza/arrivo in secondi del giorno e `baseMs` è la
   * mezzanotte del giorno del viaggio; le date vengono ricostruite qui perché
   * il Worker non deve interpretare la struttura del percorso.
   */
  function pianificaGuardiePercorso(tappe, adessoMs, opzioni) {
    const scelte = opzioni || {};
    const adesso = Number(adessoMs) || Date.now();
    const base = Number(scelte.baseMs);
    if (!Number.isFinite(base) || !Array.isArray(tappe)) return [];
    const valide = tappe
      .filter((tappa) => tappa && tappa.linea &&
        Number.isFinite(Number(tappa.partenza)) && Number.isFinite(Number(tappa.arrivo)))
      .slice(0, 6);
    if (!valide.length) return [];

    const giorno = String(scelte.giorno || '');
    const alternativa = String(scelte.alternativa || '').slice(0, 120);
    const tipoCorsa = (tappa) => (tappa.tipo === 1 || tappa.tipo === 2 ? 'treno' : 'bus');
    const elenco = [];
    const prima = valide[0];
    const primaPartenza = base + Number(prima.partenza) * 1000;
    const uscita = pianificaUscita({
      linea: prima.linea,
      partenza: primaPartenza,
      orario: prima.partenza,
      fermata: prima.da,
      luogo: prima.daNome
    }, adesso, {
      giorno: giorno,
      camminoSecondi: scelte.camminoSecondi,
      pioggiaProbabilita: scelte.pioggiaProbabilita
    });
    if (uscita) elenco.push(uscita);

    valide.forEach((tappa, indice) => {
      const partenza = base + Number(tappa.partenza) * 1000;
      const arrivo = base + Number(tappa.arrivo) * 1000;
      const successiva = valide[indice + 1];
      if (successiva) {
        const cambio = pianificaCambio({
          linea: tappa.linea,
          partenza: partenza,
          arrivo: arrivo,
          bufferSecondi: Number(successiva.partenza) - Number(tappa.arrivo)
        }, adesso, {
          giorno: giorno,
          fermata: tappa.da,
          tipoCorsa: tipoCorsa(tappa),
          capolinea: tappa.capolineaId,
          prossimaLinea: successiva.linea,
          alternativa: alternativa,
          anticipoMinuti: scelte.anticipoCambioMinuti == null ? 8 : scelte.anticipoCambioMinuti,
          minimoSecondi: scelte.minimoSecondi,
          indice: indice
        });
        if (cambio) elenco.push(cambio);
      } else {
        const ritardo = pianificaRitardoGuardia({
          linea: tappa.linea,
          partenza: partenza,
          orario: tappa.partenza,
          arrivo: arrivo
        }, adesso, {
          giorno: giorno,
          fermata: tappa.da,
          a: tappa.a,
          capolinea: tappa.capolineaId,
          tipoCorsa: tipoCorsa(tappa),
          luogo: tappa.daNome,
          inizioCorsa: tappa.inizioCorsa,
          corsaId: tappa.corsaId,
          anticipoMinuti: scelte.anticipoCambioMinuti == null ? 8 : scelte.anticipoCambioMinuti,
          indice: indice
        });
        if (ritardo) elenco.push(ritardo);
      }

      const cancellazione = pianificaCancellazione({
        linea: tappa.linea,
        partenza: partenza,
        orario: tappa.partenza,
        arrivo: arrivo
      }, adesso, {
        giorno: giorno,
        fermata: tappa.da,
        a: tappa.a,
        capolinea: tappa.capolineaId,
        tipoCorsa: tipoCorsa(tappa),
        luogo: tappa.daNome,
        inizioCorsa: tappa.inizioCorsa,
        corsaId: tappa.corsaId,
        alternativa: alternativa,
        anticipoMinuti: scelte.anticipoCancellazioneMinuti == null ? 20 : scelte.anticipoCancellazioneMinuti,
        indice: indice
      });
      if (cancellazione) elenco.push(cancellazione);
    });
    // La sessione lega le notifiche del Worker allo stesso viaggio locale: al
    // tocco l'app può riaprire la card di reroute invece di una fermata a caso.
    const sessione = String(scelte.sessione || '').slice(0, 64);
    return elenco.map((voce) => Object.assign({}, voce, {
      sessione: sessione,
      evento: String(voce.tag || '').slice(0, 64)
    }));
  }

  // Silenzio scelto per i push. La stessa regola vive nel Worker: qui serve
  // mentre l'app calcola i promemoria da consegnare. Ultima corsa e feriale
  // restano fuori: sono a un'ora scelta dall'utente.
  function inSilenzio(quandoMs, tag, silenzio) {
    const categoria = String(tag || '');
    if (categoria.indexOf('ultima') === 0 || categoria.indexOf('feriale') === 0) return false;
    const scelte = normalizzaSilenzio(silenzio);
    const da = minutiDaOrario(scelte.da);
    const a = minutiDaOrario(scelte.a);
    if (da === a) return false;
    const data = new Date(Number(quandoMs));
    const minuto = data.getHours() * 60 + data.getMinutes();
    return da < a ? minuto >= da && minuto < a : minuto >= da || minuto < a;
  }

  // Con il bagnato previsto si esce un po' prima: il cammino dichiarato è
  // asciutto, e sotto l'acqua il passo rallenta davvero.
  function minutiPioggia(probabilita) {
    return Number(probabilita) >= 50 ? 4 : 0;
  }

  async function stato() {
    const sotto = await sottoscrizione();
    if (!sotto) return { esito: 'senza-sottoscrizione' };
    try {
      return await chiama('/stato', { sottoscrizione: sotto.toJSON() });
    } catch (errore) {
      return esitoErrore(errore, '/stato');
    }
  }

  async function prova() {
    const sotto = await sottoscrizione();
    if (!sotto) return { esito: 'senza-sottoscrizione' };
    try {
      const risposta = await chiama('/prova', { sottoscrizione: sotto.toJSON() });
      return { esito: 'ok', stato: risposta && risposta.stato };
    } catch (errore) {
      return esitoErrore(errore, '/prova');
    }
  }

  // Stato live di accessibilità condiviso: il Worker conserva le segnalazioni
  // recenti per fermata. Non è un dato verificato dall'operatore.
  async function statoAccessibilita() {
    if (!configurato()) return { esito: 'non-configurato', stati: [] };
    try {
      const risposta = await fetch(base() + '/accessibilita', { cache: 'no-store' });
      if (!risposta.ok) throw new Error('accessibilita ' + risposta.status);
      const dati = await risposta.json();
      return { esito: 'ok', stati: dati && Array.isArray(dati.stati) ? dati.stati : [] };
    } catch (errore) {
      return { esito: 'errore', stati: [], dettaglio: String(errore && errore.message ? errore.message : errore) };
    }
  }

  async function segnalaAccessibilita(fermata, stato) {
    if (!configurato()) return { esito: 'non-configurato' };
    try {
      const risposta = await chiama('/accessibilita', { fermata: String(fermata || ''), stato: String(stato || '') });
      return Object.assign({ esito: 'ok' }, risposta || {});
    } catch (errore) {
      return esitoErrore(errore, '/accessibilita');
    }
  }

  // Affollamento e ostacoli: il Worker conserva solo dati recenti e aggregati.
  async function statoAffollamento() {
    if (!configurato()) return { esito: 'non-configurato', segnalazioni: [] };
    try {
      const risposta = await fetch(base() + '/affollamento', { cache: 'no-store' });
      if (!risposta.ok) throw new Error('affollamento ' + risposta.status);
      const dati = await risposta.json();
      return { esito: 'ok', segnalazioni: dati && Array.isArray(dati.segnalazioni) ? dati.segnalazioni : [] };
    } catch (errore) {
      return { esito: 'errore', segnalazioni: [], dettaglio: String(errore && errore.message ? errore.message : errore) };
    }
  }

  async function segnalaAffollamento(fermata, linea, livello, dispositivo) {
    if (!configurato()) return { esito: 'non-configurato' };
    try {
      const risposta = await chiama('/affollamento', {
        fermata: String(fermata || ''), linea: String(linea || ''),
        livello: String(livello || ''), dispositivo: String(dispositivo || '')
      });
      return Object.assign({ esito: 'ok' }, risposta || {});
    } catch (errore) {
      return esitoErrore(errore, '/affollamento');
    }
  }

  async function statoOstacoli() {
    if (!configurato()) return { esito: 'non-configurato', ostacoli: [] };
    try {
      const risposta = await fetch(base() + '/ostacoli', { cache: 'no-store' });
      if (!risposta.ok) throw new Error('ostacoli ' + risposta.status);
      const dati = await risposta.json();
      return { esito: 'ok', ostacoli: dati && Array.isArray(dati.ostacoli) ? dati.ostacoli : [] };
    } catch (errore) {
      return { esito: 'errore', ostacoli: [], dettaglio: String(errore && errore.message ? errore.message : errore) };
    }
  }

  async function segnalaOstacolo(ostacolo) {
    if (!configurato()) return { esito: 'non-configurato' };
    try {
      const corpo = Object.assign({}, ostacolo || {});
      const risposta = await chiama('/ostacoli', corpo);
      return Object.assign({ esito: 'ok' }, risposta || {});
    } catch (errore) {
      return esitoErrore(errore, '/ostacoli');
    }
  }

  const API = {
    configurato: configurato,
    supportato: supportato,
    attivo: attivo,
    attiva: attiva,
    spegni: spegni,
    sincronizza: sincronizza,
    statoAccessibilita: statoAccessibilita,
    segnalaAccessibilita: segnalaAccessibilita,
    statoAffollamento: statoAffollamento,
    segnalaAffollamento: segnalaAffollamento,
    statoOstacoli: statoOstacoli,
    segnalaOstacolo: segnalaOstacolo,
    preferiti: preferiti,
    pianificaPartenze: pianificaPartenze,
    pianificaControlloRitardo: pianificaControlloRitardo,
    pianificaUscita: pianificaUscita,
    pianificaCambio: pianificaCambio,
    pianificaCancellazione: pianificaCancellazione,
    pianificaRitardoGuardia: pianificaRitardoGuardia,
    pianificaGuardiePercorso: pianificaGuardiePercorso,
    minutiUscita: minutiUscita,
    normalizzaSilenzio: normalizzaSilenzio,
    inSilenzio: inSilenzio,
    minutiPioggia: minutiPioggia,
    stato: stato,
    prova: prova
  };

  
  if (typeof window !== 'undefined') window.Push = API;
  return API;
})(typeof window !== 'undefined' ? window : globalThis);

export default Modulo;
export const configurato = Modulo.configurato;
export const supportato = Modulo.supportato;
export const attivo = Modulo.attivo;
export const attiva = Modulo.attiva;
export const spegni = Modulo.spegni;
export const sincronizza = Modulo.sincronizza;
export const statoAccessibilita = Modulo.statoAccessibilita;
export const segnalaAccessibilita = Modulo.segnalaAccessibilita;
export const statoAffollamento = Modulo.statoAffollamento;
export const segnalaAffollamento = Modulo.segnalaAffollamento;
export const statoOstacoli = Modulo.statoOstacoli;
export const segnalaOstacolo = Modulo.segnalaOstacolo;
export const preferiti = Modulo.preferiti;
export const pianificaPartenze = Modulo.pianificaPartenze;
export const pianificaControlloRitardo = Modulo.pianificaControlloRitardo;
export const pianificaUscita = Modulo.pianificaUscita;
export const pianificaCambio = Modulo.pianificaCambio;
export const pianificaCancellazione = Modulo.pianificaCancellazione;
export const pianificaRitardoGuardia = Modulo.pianificaRitardoGuardia;
export const pianificaGuardiePercorso = Modulo.pianificaGuardiePercorso;
export const minutiUscita = Modulo.minutiUscita;
export const normalizzaSilenzio = Modulo.normalizzaSilenzio;
export const inSilenzio = Modulo.inSilenzio;
export const minutiPioggia = Modulo.minutiPioggia;
export const stato = Modulo.stato;
export const prova = Modulo.prova;
