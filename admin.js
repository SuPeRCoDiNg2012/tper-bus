/* Muovi Bologna — pagina di amministrazione.
 *
 * La password non è nel codice: si manda al Worker, che la confronta con il
 * segreto ADMIN_PASSWORD. Qui resta in sessionStorage, quindi sparisce alla
 * chiusura della scheda.
 *
 * Sezioni: quadro generale, configurazione pubblica dell'app, servizi
 * speciali, notifiche e dati del sistema. I numeri arrivano dal Worker e dai
 * file pubblicati: la pagina non inventa statistiche.
 */
(function () {
  'use strict';

  const WORKER = 'https://muovi-bologna-push.zeno-astolfi12.workers.dev';
  const CHIAVE = 'tperzc_admin_v1';
  // Ogni giro di notifica manda al massimo 15 push: 200 giri sono già
  // migliaia di iscritti, oltre conviene rilanciare a mano.
  const LIMITE_GIRI = 200;
  const SCHEDE = ['panoramica', 'config', 'servizi', 'notifica', 'dati'];
  // La panoramica si ricontrolla da sola ogni 5 minuti, e solo se la scheda
  // è visibile: ogni giro sono letture KV del piano gratuito del Worker.
  const INTERVALLO_AUTO = 5 * 60 * 1000;

  const stato = {
    servizi: [], config: null, configOriginale: null,
    serviziOriginale: null, filtroServizi: '',
    quadro: null, scheda: 'panoramica'
  };
  let timerAuto = null;

  const $ = (id) => document.getElementById(id);

  function esc(valore) {
    return String(valore == null ? '' : valore).replace(/[&<>"']/g, (carattere) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[carattere]));
  }

  function dataOra(ms) {
    const data = new Date(Number(ms));
    if (Number.isNaN(data.getTime())) return '–';
    return data.toLocaleString('it-IT', {
      day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
    });
  }

  function oraBreve(ms) {
    const data = new Date(Number(ms));
    if (Number.isNaN(data.getTime())) return '–';
    return data.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  }

  function dataGiorno(iso) {
    const parti = String(iso || '').split('-');
    if (parti.length !== 3) return '–';
    return parti[2] + '/' + parti[1] + '/' + parti[0];
  }

  function numero(valore) {
    return Number(valore) || 0;
  }

  function plurale(n, singolare, plurale) {
    return n === 1 ? singolare : plurale;
  }

  function byteLeggibili(valore) {
    const byte = numero(valore);
    if (byte < 1024) return byte + ' B';
    if (byte < 1024 * 1024) return (byte / 1024).toFixed(1).replace('.', ',') + ' KB';
    return (byte / (1024 * 1024)).toFixed(1).replace('.', ',') + ' MB';
  }

  function password() {
    try { return sessionStorage.getItem(CHIAVE) || ''; } catch (errore) { return ''; }
  }

  function salvaPassword(valore) {
    try {
      if (valore) sessionStorage.setItem(CHIAVE, valore);
      else sessionStorage.removeItem(CHIAVE);
    } catch (errore) { /* modalità privata senza storage */ }
  }

  function esito(elemento, testo, errore) {
    if (!elemento) return;
    elemento.textContent = testo || '';
    elemento.classList.toggle('ok', !!testo && !errore);
    elemento.classList.toggle('errore', !!errore);
  }

  function messaggio(codice) {
    if (codice === 0) return 'Worker non raggiungibile. Controlla la rete.';
    if (codice === 401) return 'Password errata.';
    if (codice === 403) return 'Origine non consentita: controlla ORIGIN nel Worker.';
    if (codice === 404) return 'Risorsa non disponibile.';
    if (codice === 429) return 'Troppi tentativi. Aspetta cinque minuti.';
    if (codice === 503) return 'Worker non configurato: manca la password di amministrazione.';
    if (codice === 502) return 'Servizi non leggibili: controlla ORIGIN nel Worker e che l\'app sia online.';
    return 'Errore ' + codice + '.';
  }

  async function chiama(percorso, opzioni) {
    const o = opzioni || {};
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), o.timeout || 20000);
    const intestazioni = {};
    if (o.corpo) intestazioni['content-type'] = 'application/json';
    const pass = o.password != null ? o.password : password();
    if (pass) intestazioni.authorization = 'Bearer ' + pass;
    try {
      const risposta = await fetch(WORKER + percorso, {
        method: o.metodo || 'GET',
        headers: intestazioni,
        body: o.corpo ? JSON.stringify(o.corpo) : undefined,
        signal: controller.signal
      });
      let dati = null;
      try { dati = await risposta.json(); } catch (errore) { dati = null; }
      return { stato: risposta.status, dati: dati };
    } catch (errore) {
      return { stato: 0, dati: null };
    } finally {
      clearTimeout(timer);
    }
  }

  function blocca(testo) {
    salvaPassword('');
    stato.servizi = [];
    stato.config = null;
    stato.configOriginale = null;
    stato.serviziOriginale = null;
    stato.quadro = null;
    fermaAutoAggiornamento();
    $('pannello').hidden = true;
    $('barra-azioni').hidden = true;
    $('accesso').hidden = false;
    $('password').value = '';
    esito($('esito-accesso'), testo || '');
  }

  function schedaDaIndirizzo() {
    const nome = String(location.hash || '').replace(/^#/, '');
    return SCHEDE.indexOf(nome) === -1 ? 'panoramica' : nome;
  }

  function mostraScheda(nome, carica) {
    if (SCHEDE.indexOf(nome) === -1) nome = 'panoramica';
    stato.scheda = nome;
    document.querySelectorAll('[data-scheda]').forEach((pulsante) => {
      const scelto = pulsante.getAttribute('data-scheda') === nome;
      pulsante.setAttribute('aria-selected', scelto ? 'true' : 'false');
      pulsante.tabIndex = scelto ? 0 : -1;
      $('scheda-' + pulsante.getAttribute('data-scheda')).hidden = !scelto;
    });
    if (location.hash !== '#' + nome) {
      try { history.replaceState(null, '', '#' + nome); } catch (errore) { /* file locale */ }
    }
    if (carica) {
      if (nome === 'panoramica' || nome === 'dati') caricaQuadro();
      if (nome === 'config' && !configModificata()) caricaConfig();
      if (nome === 'servizi' && !serviziModificati()) caricaServizi();
      if (nome === 'notifica') caricaNotifiche();
    }
    if (nome === 'panoramica') avviaAutoAggiornamento();
    else fermaAutoAggiornamento();
  }

  function apri() {
    $('accesso').hidden = true;
    $('pannello').hidden = false;
    $('barra-azioni').hidden = false;
    mostraScheda(schedaDaIndirizzo(), false);
    caricaTutto();
  }

  async function caricaTutto() {
    const pulsante = $('aggiorna-tutto');
    if (pulsante) {
      pulsante.disabled = true;
      pulsante.textContent = 'Aggiorno…';
    }
    await Promise.all([
      caricaQuadro(), caricaConfig(), caricaServizi(), caricaNotifiche()
    ]);
    if (pulsante) {
      pulsante.disabled = false;
      pulsante.textContent = 'Aggiorna tutto';
    }
  }

  function avviaAutoAggiornamento() {
    fermaAutoAggiornamento();
    timerAuto = setInterval(() => {
      if (document.visibilityState === 'visible' && stato.scheda === 'panoramica' && !$('pannello').hidden) {
        caricaQuadro();
      }
    }, INTERVALLO_AUTO);
  }

  function fermaAutoAggiornamento() {
    if (timerAuto) clearInterval(timerAuto);
    timerAuto = null;
  }

  /* ------------------------------------------------------------------ *
   * Stato e quadro
   * ------------------------------------------------------------------ */

  async function caricaQuadro() {
    const r = await chiama('/admin/quadro', { timeout: 30000 });
    if (r.stato === 401) { blocca('Password non più valida: rientra.'); return; }
    if (r.stato !== 200 || !r.dati) {
      esito($('stato-esito'), messaggio(r.stato), true);
      return;
    }
    stato.quadro = r.dati;
    disegnaQuadro();
    disegnaDati();
  }

  function problemiQuadro() {
    const q = stato.quadro;
    if (!q) return [];
    const push = q.push || {};
    const sistema = q.sistema || {};
    const dati = q.dati || {};
    const salute = dati.salute || {};
    const problemi = [];

    if (!sistema.admin) {
      problemi.push({ livello: 'urgente', titolo: 'Password admin mancante', testo: 'Il Worker non può proteggere questa pagina.', azione: 'dati' });
    }
    if (!sistema.vapid) {
      problemi.push({ livello: 'urgente', titolo: 'Notifiche push non configurate', testo: 'Manca la chiave VAPID: gli invii non possono partire.', azione: 'dati' });
    }
    if (numero(push.conErrori) > 0) {
      problemi.push({ livello: 'attenzione', titolo: numero(push.conErrori) + ' iscritti con errori', testo: 'Alcune consegne recenti non sono andate a buon fine.', azione: 'panoramica' });
    }
    if (dati.giorni == null) {
      problemi.push({ livello: 'attenzione', titolo: 'Data del dataset assente', testo: 'Il quadro non riesce a leggere l\'età dei dati pubblicati.', azione: 'dati' });
    } else if (numero(dati.giorni) > 5) {
      problemi.push({ livello: 'urgente', titolo: 'Dataset fermo da ' + numero(dati.giorni) + ' giorni', testo: 'Controlla il workflow di aggiornamento dei dati.', azione: 'dati' });
    } else if (numero(dati.giorni) > 2) {
      problemi.push({ livello: 'attenzione', titolo: 'Dataset non aggiornato da ' + numero(dati.giorni) + ' giorni', testo: 'Il prossimo aggiornamento dovrebbe arrivare a breve.', azione: 'dati' });
    }
    if (numero(salute.lineeSenzaCorse) > 0) {
      problemi.push({ livello: 'attenzione', titolo: numero(salute.lineeSenzaCorse) + ' linee senza corse', testo: 'Il report segnala linee presenti senza corse collegate.', azione: 'dati' });
    }
    if (numero(salute.lineeGtfsAssenti) > 0) {
      problemi.push({ livello: 'attenzione', titolo: numero(salute.lineeGtfsAssenti) + ' linee GTFS assenti', testo: 'Alcune linee del dataset non hanno una corrispondenza GTFS.', azione: 'dati' });
    }
    if (numero(salute.differenze) > 0) {
      problemi.push({ livello: 'attenzione', titolo: numero(salute.differenze) + ' differenze nelle fermate', testo: 'Il confronto tra le fonti delle fermate non è vuoto.', azione: 'dati' });
    }
    return problemi;
  }

  function disegnaProblemi() {
    const box = $('da-controllare');
    if (!box) return;
    const problemi = problemiQuadro();
    const conteggio = $('conteggio-problemi');
    if (conteggio) {
      conteggio.textContent = problemi.length;
      conteggio.className = 'badge-neutro' +
        (problemi.some((voce) => voce.livello === 'urgente') ? ' urgente' :
          problemi.length ? ' attenzione' : '');
    }
    if (!problemi.length) {
      box.innerHTML = '<div class="problema vuoto"><span class="segno"></span><div><b>Nessun problema rilevato</b>' +
        '<span>I controlli automatici non hanno trovato cose da sistemare.</span></div></div>';
      return;
    }
    box.innerHTML = problemi.map((voce) =>
      '<div class="problema ' + esc(voce.livello) + '">' +
      '<span class="segno"></span>' +
      '<div><b>' + esc(voce.titolo) + '</b><span>' + esc(voce.testo) + '</span></div>' +
      '<button type="button" data-vai="' + esc(voce.azione) + '">Apri</button></div>'
    ).join('');
  }

  function aggiornaBarra() {
    const q = stato.quadro;
    const nodo = $('stato-generale');
    if (!nodo) return;
    if (!q) {
      nodo.className = 'pillola attenzione';
      nodo.textContent = 'Caricamento…';
      return;
    }
    const problemi = problemiQuadro();
    const urgente = problemi.some((voce) => voce.livello === 'urgente');
    const attenzione = problemi.some((voce) => voce.livello === 'attenzione');
    nodo.className = 'pillola' + (urgente ? ' urgente' : attenzione ? ' attenzione' : '');
    nodo.textContent = urgente ? 'Da controllare' : attenzione ? 'Attenzione' : 'Tutto ok';
    $('ultimo-aggiornamento').textContent = q.generato
      ? 'Controllato alle ' + oraBreve(q.generato)
      : 'Mai aggiornato';
  }

  function disegnaQuadro() {
    const q = stato.quadro;
    if (!q) return;
    const push = q.push || {};
    const sistema = q.sistema || {};
    const dati = q.dati || {};
    $('stato-iscritti').textContent = numero(push.iscritti);
    $('stato-promemoria').textContent = numero(push.conPromemoria);
    $('stato-consegne').textContent = numero(push.consegne);
    $('stato-errori').textContent = numero(push.conErrori);
    $('stato-nuovi7').textContent = numero(push.nuovi7);
    $('stato-nuovi30').textContent = numero(push.nuovi30);
    $('stato-ultimo-invio').textContent = push.ultimoInvio ? dataOra(push.ultimoInvio) : 'Nessuno';
    $('stato-vapid').textContent = sistema.vapid ? 'Sì' : 'No';
    $('stato-servizi').textContent = sistema.serviziAggiornato ? dataOra(sistema.serviziAggiornato) : 'File incluso';
    $('stato-config').textContent = sistema.configAggiornato ? dataOra(sistema.configAggiornato) : 'Mai salvata';
    $('stato-dataset').textContent = dati.giorni == null ? '–' : numero(dati.giorni);
    $('stato-dataset-nota').textContent = dati.giorni == null
      ? 'data non disponibile'
      : (numero(dati.giorni) === 0 ? 'aggiornato oggi' : 'giorni dall\'aggiornamento');
    $('kpi-errori').className = 'kpi' + (numero(push.conErrori) ? ' attenzione' : '');
    $('panoramica-sottotitolo').textContent = numero(push.iscritti) + ' iscritti · ' +
      numero(push.nuovi7) + ' nuovi negli ultimi 7 giorni · dataset ' +
      (dati.data ? dataGiorno(dati.data) : 'non disponibile');
    esito($('stato-esito'), '');

    const giorni = Array.isArray(push.giorni) ? push.giorni : [];
    const massimo = Math.max(1, ...giorni.map((voce) => numero(voce.n)));
    $('grafico-iscritti').innerHTML = giorni.length
      ? giorni.map((voce) => {
        const n = numero(voce.n);
        const altezza = n ? Math.max(4, Math.round(n / massimo * 100)) : 2;
        const etichetta = String(voce.giorno || '').slice(8, 10) + '/' + String(voce.giorno || '').slice(5, 7);
        return '<div class="giorno" title="' + esc(etichetta + ': ' + n + ' nuovi') + '">' +
          '<div class="barra" style="height:' + altezza + '%"></div>' +
          '<span>' + esc(etichetta) + '</span></div>';
      }).join('')
      : '<span class="vuoto">Nessun dato disponibile.</span>';
    $('grafico-nota').textContent = push.campione
      ? 'Calcolato su ' + numero(push.letti) + ' iscritti su ' + numero(push.iscritti) + ': il resto non è stato letto per non consumare il limite del piano.'
      : 'Calcolato su ' + numero(push.letti) + ' iscritti.';

    disegnaClassifica($('top-linee'), push.linee);
    disegnaClassifica($('top-fermate'), push.fermate);
    disegnaProblemi();
    aggiornaBarra();
    aggiornaNotificaStato();
  }

  function disegnaClassifica(box, elenco) {
    if (!box) return;
    const lista = Array.isArray(elenco) ? elenco : [];
    if (!lista.length) {
      box.innerHTML = '<span class="vuoto">Nessun dato disponibile.</span>';
      return;
    }
    const massimo = Math.max(1, ...lista.map((voce) => numero(voce.n)));
    box.innerHTML = lista.map((voce) => {
      const n = numero(voce.n);
      return '<div class="voce-classifica"><span>' + esc(voce.nome || '–') + '</span>' +
        '<span class="barra-classifica" style="width:' + Math.max(3, Math.round(n / massimo * 100)) + '%"></span>' +
        '<b>' + esc(n) + '</b></div>';
    }).join('');
  }

  /* ------------------------------------------------------------------ *
   * Configurazione
   * ------------------------------------------------------------------ */

  function configVuota() {
    return {
      banner: { attivo: false, testo: '', etichetta: '', tipo: 'info', link: '' },
      manutenzione: { attiva: false, testo: '', finoA: '' },
      funzioni: { notizie: true, deviazioni: true, serviziSpeciali: true, meteo: true, zone: true, voce: true, accessibilita: true },
      predefiniti: { tema: 'auto', testo: 'normale', contrasto: 'auto' }
    };
  }

  async function caricaConfig() {
    const r = await chiama('/admin/config');
    if (r.stato === 401) { blocca('Password non più valida: rientra.'); return; }
    if (r.stato !== 200 || !r.dati) {
      esito($('config-esito'), messaggio(r.stato), true);
      return;
    }
    stato.config = r.dati.config || r.dati;
    disegnaConfig();
  }

  function disegnaConfig() {
    const c = stato.config || configVuota();
    const banner = c.banner || {};
    const manutenzione = c.manutenzione || {};
    const funzioni = c.funzioni || {};
    const predefiniti = c.predefiniti || {};
    $('config-banner-attivo').checked = banner.attivo === true;
    $('config-banner-testo').value = banner.testo || '';
    $('config-banner-tipo').value = banner.tipo || 'info';
    $('config-banner-etichetta').value = banner.etichetta || '';
    $('config-banner-link').value = banner.link || '';
    $('config-manutenzione-attiva').checked = manutenzione.attiva === true;
    $('config-manutenzione-testo').value = manutenzione.testo || '';
    $('config-manutenzione-fino').value = manutenzione.finoA || '';
    document.querySelectorAll('[data-config-funzione]').forEach((campo) => {
      campo.checked = funzioni[campo.getAttribute('data-config-funzione')] !== false;
    });
    $('config-predefinito-tema').value = predefiniti.tema || 'auto';
    $('config-predefinito-testo').value = predefiniti.testo || 'normale';
    $('config-predefinito-contrasto').value = predefiniti.contrasto || 'auto';
    aggiornaAnteprimaConfig();
    aggiornaConteggiConfig();
    stato.configOriginale = JSON.stringify(leggiConfigForm());
    aggiornaStatoConfig();
    esito($('config-esito'), '');
  }

  function aggiornaConteggiConfig() {
    const banner = $('config-banner-testo');
    const manutenzione = $('config-manutenzione-testo');
    if (banner) $('config-banner-conteggio').textContent = banner.value.length + '/180';
    if (manutenzione) $('config-manutenzione-conteggio').textContent = manutenzione.value.length + '/220';
  }

  function aggiornaAnteprimaConfig() {
    const box = $('config-anteprima');
    if (!box) return;
    const c = leggiConfigForm();
    const banner = c.banner;
    const etichette = { info: 'Informazione', avviso: 'Avviso', urgente: 'Urgente' };
    box.className = 'anteprima-banner' + (banner.tipo === 'avviso' ? ' avviso' : banner.tipo === 'urgente' ? ' urgente' : '');
    $('config-anteprima-etichetta').textContent = banner.attivo
      ? (banner.etichetta || etichette[banner.tipo] || 'Informazione')
      : 'Messaggio non attivo';
    const testo = $('config-anteprima-testo');
    testo.textContent = banner.attivo
      ? (banner.testo || 'Scrivi il testo del messaggio.')
      : 'Il messaggio non è attivo.';
    testo.classList.toggle('anteprima-vuota', !banner.attivo || !banner.testo);
    const link = $('config-anteprima-link');
    const linkValido = banner.attivo && /^https?:\/\//i.test(banner.link);
    link.hidden = !linkValido;
    if (linkValido) link.href = banner.link;
  }

  function configModificata() {
    return stato.configOriginale != null &&
      JSON.stringify(leggiConfigForm()) !== stato.configOriginale;
  }

  function aggiornaStatoConfig() {
    const modificata = configModificata();
    const pillola = $('config-modifiche');
    const testo = $('config-stato-modifiche');
    if (pillola) {
      pillola.textContent = modificata ? 'Modifiche non salvate' : 'Nessuna modifica';
      pillola.className = 'pillola-soft' + (modificata ? ' attenzione' : '');
    }
    if (testo) {
      testo.textContent = modificata ? 'Ci sono modifiche da salvare' : 'Nessuna modifica da salvare';
      testo.className = modificata ? 'modificato' : '';
    }
  }

  function leggiConfigForm() {
    const funzioni = {};
    document.querySelectorAll('[data-config-funzione]').forEach((campo) => {
      funzioni[campo.getAttribute('data-config-funzione')] = campo.checked;
    });
    return {
      banner: {
        attivo: $('config-banner-attivo').checked,
        testo: $('config-banner-testo').value.trim(),
        etichetta: $('config-banner-etichetta').value.trim(),
        tipo: $('config-banner-tipo').value,
        link: $('config-banner-link').value.trim()
      },
      manutenzione: {
        attiva: $('config-manutenzione-attiva').checked,
        testo: $('config-manutenzione-testo').value.trim(),
        finoA: $('config-manutenzione-fino').value.trim()
      },
      funzioni: funzioni,
      predefiniti: {
        tema: $('config-predefinito-tema').value,
        testo: $('config-predefinito-testo').value,
        contrasto: $('config-predefinito-contrasto').value
      }
    };
  }

  async function salvaConfig() {
    const config = leggiConfigForm();
    if (config.banner.attivo && !config.banner.testo) {
      esito($('config-esito'), 'Scrivi il testo del messaggio globale.', true);
      return;
    }
    if (config.manutenzione.attiva && !config.manutenzione.testo) {
      esito($('config-esito'), 'Scrivi il testo della manutenzione.', true);
      return;
    }
    $('config-salva').disabled = true;
    esito($('config-esito'), 'Salvo…');
    const r = await chiama('/admin/config', { metodo: 'PUT', corpo: { config: config } });
    $('config-salva').disabled = false;
    if (r.stato === 401) { blocca('Password non più valida: rientra.'); return; }
    if (r.stato !== 200) { esito($('config-esito'), messaggio(r.stato), true); return; }
    stato.config = r.dati.config || config;
    disegnaConfig();
    esito($('config-esito'), 'Salvato. L\'app lo applica alla prossima apertura.');
    caricaQuadro();
  }

  /* ------------------------------------------------------------------ *
   * Servizi speciali
   * ------------------------------------------------------------------ */

  function stopsValore(servizio) {
    if (!servizio || servizio.stops === 'all') return 'all';
    return Array.isArray(servizio.stops) ? servizio.stops.join(', ') : 'all';
  }

  function corsaHTML(corsa, indiceCorsa) {
    const c = corsa || {};
    return '<div class="corsa" data-corsa="' + indiceCorsa + '">' +
      '<div class="corsa-testa"><span>Corsa ' + (indiceCorsa + 1) + '</span>' +
      '<button type="button" class="rimuovi" data-rimuovi-corsa>Rimuovi</button></div>' +
      '<div class="riga">' +
      '<div><label>Partenza (MM-GGTHH:MM)</label><input data-corsa-campo="departure" maxlength="11" value="' + esc(c.departure) + '"></div>' +
      '<div><label>Arrivo (HH:MM)</label><input data-corsa-campo="arrivo" maxlength="5" value="' + esc(c.arrivo) + '"></div>' +
      '</div>' +
      '<label>Nota corsa</label><input data-corsa-campo="note" maxlength="80" value="' + esc(c.note) + '">' +
      '</div>';
  }

  function servizioHTML(servizio, indice) {
    const ds = servizio.destinationStop && typeof servizio.destinationStop === 'object'
      ? servizio.destinationStop : {};
    const corse = Array.isArray(servizio.runs) ? servizio.runs : [];
    return '<details class="servizio" data-indice="' + indice + '">' +
      '<summary>' +
      '<span class="badge" style="background:' + esc(servizio.color) + '">' + esc(servizio.badge) + '</span>' +
      '<span class="spazio">' + esc(servizio.name) + '</span>' +
      (servizio.enabled ? '' : '<span class="spento">spento</span>') +
      '</summary>' +
      '<div class="corpo">' +
      '<div class="riga">' +
      '<div><label class="inline"><input type="checkbox" data-campo="enabled"' + (servizio.enabled ? ' checked' : '') + '> Attivo</label></div>' +
      '<div><label>ID</label><input data-campo="id" maxlength="32" value="' + esc(servizio.id) + '"></div>' +
      '<div><label>Badge</label><input data-campo="badge" maxlength="2" value="' + esc(servizio.badge) + '"></div>' +
      '<div><label>Colore</label><input data-campo="color" type="color" value="' + esc(servizio.color) + '"></div>' +
      '</div>' +
      '<label>Nome</label><input data-campo="name" maxlength="60" value="' + esc(servizio.name) + '">' +
      '<div class="riga">' +
      '<div><label>Dal (MM-GG)</label><input data-campo="from" maxlength="5" value="' + esc(servizio.window && servizio.window.from) + '"></div>' +
      '<div><label>Al (MM-GG)</label><input data-campo="to" maxlength="5" value="' + esc(servizio.window && servizio.window.to) + '"></div>' +
      '</div>' +
      '<label>Nota pubblica</label><textarea data-campo="note" maxlength="220">' + esc(servizio.note) + '</textarea>' +
      '<div class="riga">' +
      '<div><label>Destinazione</label><input data-campo="destination" maxlength="80" value="' + esc(servizio.destination) + '"></div>' +
      '<div><label>Origine</label><input data-campo="origin" maxlength="80" value="' + esc(servizio.origin) + '"></div>' +
      '<div><label>Fermata di origine</label><input data-campo="originStop" maxlength="24" value="' + esc(servizio.originStop) + '"></div>' +
      '</div>' +
      '<label>Parole chiave (separate da virgola)</label>' +
      '<input data-campo="keywords" value="' + esc((Array.isArray(servizio.keywords) ? servizio.keywords : []).join(', ')) + '">' +
      '<label>Fermate: «all» oppure ID separati da virgola</label>' +
      '<input data-campo="stops" value="' + esc(stopsValore(servizio)) + '">' +
      '<details class="avanzate"><summary>Fermata di destinazione (facoltativa)</summary>' +
      '<div class="riga">' +
      '<div><label>ID fermata</label><input data-ds="id" maxlength="32" value="' + esc(ds.id) + '"></div>' +
      '<div><label>Nome</label><input data-ds="nome" maxlength="80" value="' + esc(ds.nome) + '"></div>' +
      '<div><label>Tipo</label><select data-ds="tipo">' +
      '<option value="bus"' + (ds.tipo === 'bus' || !ds.tipo ? ' selected' : '') + '>Bus</option>' +
      '<option value="treno"' + (ds.tipo === 'treno' ? ' selected' : '') + '>Treno</option>' +
      '<option value="entrambi"' + (ds.tipo === 'entrambi' ? ' selected' : '') + '>Entrambi</option>' +
      '</select></div>' +
      '<div><label>Zona</label><input data-ds="zona" maxlength="8" value="' + esc(ds.zona) + '"></div>' +
      '</div>' +
      '<div class="riga">' +
      '<div><label>Latitudine</label><input data-ds="lat" inputmode="decimal" value="' + esc(ds.lat) + '"></div>' +
      '<div><label>Longitudine</label><input data-ds="lon" inputmode="decimal" value="' + esc(ds.lon) + '"></div>' +
      '<div><label>Indirizzo</label><input data-ds="indirizzo" maxlength="120" value="' + esc(ds.indirizzo) + '"></div>' +
      '</div></details>' +
      '<div class="corse">' +
      '<div class="testa-sezione"><b>Corse simboliche</b><button type="button" class="secondario mini" data-aggiungi-corsa>+ Corsa</button></div>' +
      '<div data-corse>' + corse.map((corsa, indiceCorsa) => corsaHTML(corsa, indiceCorsa)).join('') + '</div>' +
      '</div>' +
      '<p><button type="button" class="rimuovi" data-rimuovi-servizio>Rimuovi servizio</button></p>' +
      '</div></details>';
  }

  function disegnaServizi() {
    const lista = $('servizi-lista');
    if (!lista) return;
    lista.innerHTML = stato.servizi.length
      ? stato.servizi.map(servizioHTML).join('')
      : '<p class="nota-piccola">Nessun servizio. Aggiungine uno per iniziare.</p>';
    aggiornaConteggioServizi();
    filtraServizi();
    aggiornaStatoServizi();
  }

  function aggiornaConteggioServizi() {
    const righe = Array.from(document.querySelectorAll('#servizi-lista .servizio'));
    const attivi = righe.filter((riga) => {
      const campo = riga.querySelector('[data-campo="enabled"]');
      return campo && campo.checked;
    }).length;
    const corse = righe.reduce((totale, riga) => totale + riga.querySelectorAll('[data-corsa]').length, 0);
    const nodo = $('servizi-conteggio');
    if (nodo) nodo.textContent = righe.length + ' ' + plurale(righe.length, 'servizio', 'servizi') + ' · ' +
      attivi + ' ' + plurale(attivi, 'attivo', 'attivi') + ' · ' +
      corse + ' ' + plurale(corse, 'corsa', 'corse');
  }

  function filtraServizi() {
    const query = String(stato.filtroServizi || '').trim().toLowerCase();
    const righe = Array.from(document.querySelectorAll('#servizi-lista .servizio'));
    let visibili = 0;
    righe.forEach((riga) => {
      const trovato = !query || riga.textContent.toLowerCase().indexOf(query) !== -1;
      riga.hidden = !trovato;
      if (trovato) visibili += 1;
    });
    const nota = $('servizi-cerca-nota');
    if (nota) {
      nota.textContent = query
        ? (visibili ? visibili + ' di ' + righe.length + ' servizi corrispondono alla ricerca.' : 'Nessun servizio corrisponde alla ricerca.')
        : '';
    }
  }

  function serviziModificati() {
    return stato.serviziOriginale != null &&
      JSON.stringify(leggiServizi()) !== stato.serviziOriginale;
  }

  function aggiornaStatoServizi() {
    const nodo = $('servizi-modifiche');
    if (!nodo) return;
    const modificati = serviziModificati();
    nodo.textContent = modificati ? 'Ci sono modifiche da salvare' : 'Nessuna modifica da salvare';
    nodo.className = modificati ? 'modificato' : '';
  }

  async function caricaServizi() {
    esito($('servizi-esito'), '');
    const r = await chiama('/admin/servizi');
    if (r.stato === 401) { blocca('Password non più valida: rientra.'); return; }
    if (r.stato !== 200 || !r.dati) {
      $('servizi-origine').textContent = messaggio(r.stato);
      return;
    }
    stato.servizi = Array.isArray(r.dati.servizi) ? r.dati.servizi : [];
    $('servizi-origine').textContent = (r.dati.origine === 'admin'
      ? 'Salvati da questa pagina' + (r.dati.aggiornato ? ' il ' + dataOra(r.dati.aggiornato) : '')
      : 'File incluso nell\'app: il primo salvataggio crea la copia modificabile') +
      ' · ' + stato.servizi.length + ' ' + plurale(stato.servizi.length, 'servizio', 'servizi');
    disegnaServizi();
    stato.serviziOriginale = JSON.stringify(leggiServizi());
    aggiornaStatoServizi();
  }

  function leggiServizi() {
    const righe = Array.from(document.querySelectorAll('#servizi-lista .servizio'));
    return righe.map((riga) => {
      const servizio = Object.assign({}, stato.servizi[Number(riga.getAttribute('data-indice'))] || {});
      const campo = (nome) => riga.querySelector('[data-campo="' + nome + '"]');
      const valore = (nome) => campo(nome) ? campo(nome).value.trim() : '';
      servizio.enabled = campo('enabled') ? campo('enabled').checked : false;
      servizio.id = valore('id');
      servizio.name = valore('name');
      servizio.window = { from: valore('from'), to: valore('to') };
      servizio.badge = valore('badge');
      servizio.color = valore('color');
      servizio.note = valore('note');
      servizio.destination = valore('destination');
      servizio.origin = valore('origin');
      servizio.originStop = valore('originStop');
      servizio.keywords = valore('keywords').split(',').map((parola) => parola.trim()).filter(Boolean);
      const fermate = valore('stops');
      servizio.stops = fermate.toLowerCase() === 'all' || !fermate
        ? 'all'
        : fermate.split(',').map((fermata) => fermata.trim()).filter(Boolean);
      const ds = (nome) => {
        const nodo = riga.querySelector('[data-ds="' + nome + '"]');
        return nodo ? nodo.value.trim() : '';
      };
      if (ds('id') || ds('nome')) {
        servizio.destinationStop = {
          id: ds('id'),
          nome: ds('nome'),
          tipo: ds('tipo') || 'bus',
          zona: ds('zona'),
          lat: Number(ds('lat')),
          lon: Number(ds('lon')),
          indirizzo: ds('indirizzo')
        };
      } else {
        delete servizio.destinationStop;
      }
      servizio.runs = Array.from(riga.querySelectorAll('[data-corsa]')).map((corsa) => {
        const valoreCorsa = (nome) => {
          const nodo = corsa.querySelector('[data-corsa-campo="' + nome + '"]');
          return nodo ? nodo.value.trim() : '';
        };
        const voce = { departure: valoreCorsa('departure') };
        if (valoreCorsa('note')) voce.note = valoreCorsa('note');
        if (valoreCorsa('arrivo')) voce.arrivo = valoreCorsa('arrivo');
        return voce;
      }).filter((corsa) => corsa.departure);
      return servizio;
    });
  }

  function serviziValidi(elenco) {
    const visti = new Set();
    return elenco.every((servizio) => {
      if (!servizio.name || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/.test(servizio.id) || visti.has(servizio.id)) return false;
      visti.add(servizio.id);
      if (!/^\d{2}-\d{2}$/.test(servizio.window.from) || !/^\d{2}-\d{2}$/.test(servizio.window.to)) return false;
      if (servizio.runs.some((corsa) => !/^\d{2}-\d{2}T\d{2}:\d{2}$/.test(corsa.departure))) return false;
      if (servizio.destinationStop) {
        const ds = servizio.destinationStop;
        if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/.test(ds.id) || !ds.nome ||
            !Number.isFinite(ds.lat) || !Number.isFinite(ds.lon)) return false;
      }
      return true;
    });
  }

  async function salvaServizi() {
    const servizi = leggiServizi();
    if (!serviziValidi(servizi)) {
      esito($('servizi-esito'), 'Controlla ID univoci, date MM-GG, corse MM-GGTHH:MM e coordinate della fermata.', true);
      return;
    }
    $('servizi-salva').disabled = true;
    esito($('servizi-esito'), 'Salvo…');
    const r = await chiama('/admin/servizi', { metodo: 'PUT', corpo: { servizi: servizi } });
    $('servizi-salva').disabled = false;
    if (r.stato === 401) { blocca('Password non più valida: rientra.'); return; }
    if (r.stato !== 200) { esito($('servizi-esito'), messaggio(r.stato), true); return; }
    stato.servizi = servizi;
    stato.serviziOriginale = JSON.stringify(servizi);
    aggiornaStatoServizi();
    esito($('servizi-esito'), 'Salvato. L\'app lo usa alla prossima apertura.');
    caricaQuadro();
  }

  function aggiungiServizio() {
    stato.servizi = leggiServizi();
    const numeroNuovo = stato.servizi.length + 1;
    stato.servizi.push({
      id: 'nuovo-servizio-' + numeroNuovo,
      enabled: false,
      name: 'NUOVO SERVIZIO',
      color: '#C1121F',
      badge: 'N',
      window: { from: '01-01', to: '12-31' },
      stops: 'all',
      destination: '',
      origin: '',
      originStop: '',
      keywords: [],
      runs: [],
      note: ''
    });
    disegnaServizi();
  }

  /* ------------------------------------------------------------------ *
   * Notifiche
   * ------------------------------------------------------------------ */

  function aggiornaConteggiNotifica() {
    const titolo = $('notifica-titolo');
    const testo = $('notifica-testo');
    if (titolo) $('notifica-titolo-conteggio').textContent = titolo.value.length + '/120';
    if (testo) $('notifica-testo-conteggio').textContent = testo.value.length + '/220';
  }

  function aggiornaAnteprimaNotifica() {
    const titolo = $('notifica-titolo') ? $('notifica-titolo').value.trim() : '';
    const testo = $('notifica-testo') ? $('notifica-testo').value.trim() : '';
    const linea = $('notifica-linea') ? $('notifica-linea').value.trim() : '';
    const fermata = $('notifica-fermata') ? $('notifica-fermata').value.trim() : '';
    $('notifica-anteprima-titolo').textContent = titolo || 'Titolo della notifica';
    $('notifica-anteprima-testo').textContent = testo || 'Qui compare il testo del messaggio.';
    const meta = [];
    if (linea) meta.push('Linea ' + linea);
    if (fermata) meta.push('Fermata ' + fermata);
    $('notifica-anteprima-meta').textContent = (meta.length ? meta.join(' · ') + ' · ' : '') + 'Muovi Bologna · adesso';
    aggiornaConteggiNotifica();
  }

  function aggiornaNotificaStato() {
    const q = stato.quadro;
    const vapid = q ? !!(q.sistema && q.sistema.vapid) : true;
    const avviso = $('notifica-avviso');
    if (avviso) {
      avviso.hidden = vapid;
      avviso.textContent = vapid ? '' : 'Le notifiche push non sono configurate: manca la chiave VAPID nel Worker. L\'invio non può partire.';
    }
    const destinatari = q ? numero(q.push && q.push.iscritti) : null;
    const nodo = $('notifica-destinatari');
    if (nodo) nodo.textContent = destinatari == null ? 'Destinatari: –' : 'Destinatari: ' + destinatari;
    const pulsante = $('notifica-invia');
    if (pulsante && !pulsante.dataset.invio) pulsante.disabled = !vapid;
  }

  async function caricaNotifiche() {
    const r = await chiama('/admin/notifiche');
    if (r.stato === 401) { blocca('Password non più valida: rientra.'); return; }
    if (r.stato !== 200 || !r.dati) return;
    const notifiche = Array.isArray(r.dati.notifiche) ? r.dati.notifiche : [];
    disegnaStorico($('notifiche-recenti'), notifiche);
    disegnaStorico($('notifiche-storico'), notifiche);
    aggiornaNotificaStato();
  }

  function disegnaStorico(box, elenco) {
    if (!box) return;
    const lista = Array.isArray(elenco) ? elenco : [];
    if (!lista.length) {
      box.innerHTML = '<span class="vuoto">Nessun invio registrato.</span>';
      return;
    }
    box.innerHTML = lista.map((voce) => {
      const meta = [
        'inviati ' + numero(voce.inviati),
        'falliti ' + numero(voce.falliti),
        'rimossi ' + numero(voce.rimossi)
      ];
      if (voce.linea) meta.push('linea ' + voce.linea);
      if (voce.fermata) meta.push('fermata ' + voce.fermata);
      return '<div class="voce"><div class="voce-testa"><b>' + esc(voce.titolo || 'Senza titolo') + '</b>' +
        '<span>' + esc(dataOra(voce.quando)) + '</span></div>' +
        '<div class="voce-meta">' + esc(meta.join(' · ')) + '</div>' +
        (voce.corpo ? '<div class="voce-meta">' + esc(voce.corpo) + '</div>' : '') +
        '</div>';
    }).join('');
  }

  async function inviaNotifica(corpo) {
    const pulsante = $('notifica-invia');
    pulsante.dataset.invio = '1';
    pulsante.disabled = true;
    const tag = 'admin-' + Date.now();
    let inviati = 0;
    let falliti = 0;
    let rimossi = 0;
    let cursore = null;
    let giri = 0;
    try {
      do {
        const richiesta = Object.assign({ tag: tag }, corpo);
        if (cursore) richiesta.cursore = cursore;
        const r = await chiama('/admin/notifica', { metodo: 'POST', corpo: richiesta });
        if (r.stato === 401) { blocca('Password non più valida: rientra.'); return; }
        if (r.stato !== 200 || !r.dati) {
          esito($('notifica-esito'), messaggio(r.stato), true);
          return;
        }
        inviati += r.dati.inviati || 0;
        falliti += r.dati.falliti || 0;
        rimossi += r.dati.rimossi || 0;
        cursore = r.dati.cursore || null;
        giri += 1;
        esito($('notifica-esito'), 'Inviati ' + inviati + '…');
      } while (cursore && giri < LIMITE_GIRI);
      esito($('notifica-esito'),
        'Fatto: ' + inviati + ' inviate, ' + falliti + ' fallite' +
        (rimossi ? ', ' + rimossi + ' iscrizioni scadute rimosse' : '') + '.' +
        (cursore ? ' Restano altri iscritti: premi di nuovo per continuare.' : ''));
      $('form-notifica').reset();
      aggiornaAnteprimaNotifica();
      // Lo storico è un dato utile per la pagina, non per il telefono: si
      // registra solo dopo che l'invio è davvero finito.
      await chiama('/admin/notifiche', {
        metodo: 'POST',
        corpo: {
          titolo: corpo.titolo,
          corpo: corpo.corpo,
          fermata: corpo.fermata,
          linea: corpo.linea,
          inviati: inviati,
          falliti: falliti,
          rimossi: rimossi,
          tag: tag
        }
      });
      caricaNotifiche();
      caricaQuadro();
    } finally {
      delete pulsante.dataset.invio;
      aggiornaNotificaStato();
    }
  }

  /* ------------------------------------------------------------------ *
   * Dati e sistema
   * ------------------------------------------------------------------ */

  function disegnaDati() {
    const q = stato.quadro;
    if (!q) return;
    const dati = q.dati || {};
    const conteggi = dati.conteggi || {};
    const sistema = q.sistema || {};
    const salute = dati.salute || {};
    const problemiDati = [];
    if (!sistema.admin || !sistema.vapid) problemiDati.push('urgente');
    if (dati.giorni == null || numero(dati.giorni) > 5) problemiDati.push('urgente');
    else if (numero(dati.giorni) > 2) problemiDati.push('attenzione');
    if (numero(salute.differenze) || numero(salute.lineeSenzaCorse) || numero(salute.lineeGtfsAssenti)) {
      problemiDati.push('attenzione');
    }
    const giudizio = $('dati-giudizio');
    if (giudizio) {
      const urgente = problemiDati.indexOf('urgente') !== -1;
      giudizio.className = 'pillola' + (urgente ? ' urgente' : problemiDati.length ? ' attenzione' : '');
      giudizio.textContent = urgente ? 'Da controllare' : problemiDati.length ? 'Da verificare' : 'Dati in ordine';
    }
    $('dati-stato').innerHTML = [
      ['Versione dataset', dati.versione || '–'],
      ['Data dataset', dati.data ? dataGiorno(dati.data) : '–'],
      ['Giorni dall\'aggiornamento', dati.giorni == null ? '–' : dati.giorni],
      ['Fermate', conteggi.fermate],
      ['Linee', conteggi.linee],
      ['Corse', conteggi.corse],
      ['Forme', conteggi.forme],
      ['Indirizzi', conteggi.indirizzi],
      ['File pubblicati', dati.file && dati.file.totale],
      ['Byte totali', byteLeggibili(dati.file && dati.file.byte)]
    ].map((voce) => '<div><b>' + esc(voce[1] == null ? '–' : voce[1]) + '</b><span>' + esc(voce[0]) + '</span></div>').join('');

    $('dati-salute').innerHTML = [
      ['Differenze fermate', salute.differenze],
      ['Linee senza corse', salute.lineeSenzaCorse],
      ['Linee GTFS assenti', salute.lineeGtfsAssenti],
      ['Avvisi attivi', dati.avvisi && dati.avvisi.totale],
      ['Notizie', dati.notizie && dati.notizie.totale],
      ['Accessibilità note', dati.accessibilita && dati.accessibilita.noti],
      ['Accessibilità sconosciute', dati.accessibilita && dati.accessibilita.sconosciute],
      ['Stati accessibilità live', dati.accessibilitaLive && dati.accessibilitaLive.totale]
    ].map((voce) => '<div><b>' + esc(numero(voce[1])) + '</b><span>' + esc(voce[0]) + '</span></div>').join('');

    $('sistema-dettagli').innerHTML = [
      ['VAPID', sistema.vapid ? 'Configurate' : 'Mancanti'],
      ['Password admin', sistema.admin ? 'Configurata' : 'Mancante'],
      ['Origini consentite', Array.isArray(sistema.origin) ? sistema.origin.join(', ') || 'Nessuna' : '–'],
      ['Configurazione salvata', sistema.configAggiornato ? dataOra(sistema.configAggiornato) : 'Mai'],
      ['Servizi salvati', sistema.serviziAggiornato ? dataOra(sistema.serviziAggiornato) : 'File incluso']
    ].map((voce) => '<div><b>' + esc(voce[1]) + '</b><span>' + esc(voce[0]) + '</span></div>').join('');
  }

  /* ------------------------------------------------------------------ *
   * Eventi
   * ------------------------------------------------------------------ */

  $('form-accesso').addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const valore = $('password').value.trim();
    if (!valore) return;
    $('entra').disabled = true;
    esito($('esito-accesso'), 'Controllo…');
    const r = await chiama('/admin/login', { metodo: 'POST', corpo: { password: valore }, password: '' });
    $('entra').disabled = false;
    if (r.stato !== 200) {
      esito($('esito-accesso'), messaggio(r.stato), true);
      return;
    }
    salvaPassword(valore);
    esito($('esito-accesso'), '');
    apri();
  });

  document.querySelectorAll('[data-scheda]').forEach((pulsante) => {
    pulsante.addEventListener('click', () => {
      mostraScheda(pulsante.getAttribute('data-scheda'), true);
    });
    pulsante.addEventListener('keydown', (evento) => {
      if (evento.key !== 'ArrowDown' && evento.key !== 'ArrowUp' && evento.key !== 'ArrowRight' && evento.key !== 'ArrowLeft') return;
      evento.preventDefault();
      const avanti = evento.key === 'ArrowDown' || evento.key === 'ArrowRight';
      const elenco = Array.from(document.querySelectorAll('[data-scheda]'));
      const indice = elenco.indexOf(pulsante);
      const prossimo = elenco[(indice + (avanti ? 1 : -1) + elenco.length) % elenco.length];
      prossimo.focus();
      mostraScheda(prossimo.getAttribute('data-scheda'), true);
    });
  });

  document.addEventListener('click', (evento) => {
    const vai = evento.target.closest('[data-vai]');
    if (!vai) return;
    const scheda = vai.getAttribute('data-vai');
    mostraScheda(scheda, true);
    const tab = $('tab-' + scheda);
    if (tab) tab.focus();
  });

  $('mostra-password').addEventListener('click', () => {
    const campo = $('password');
    const mostra = campo.type === 'password';
    campo.type = mostra ? 'text' : 'password';
    $('mostra-password').textContent = mostra ? 'Nascondi' : 'Mostra';
    $('mostra-password').setAttribute('aria-pressed', mostra ? 'true' : 'false');
  });

  $('aggiorna-tutto').addEventListener('click', () => {
    if ((configModificata() || serviziModificati()) &&
        !window.confirm('Ci sono modifiche non salvate. Ricaricare i dati e perderle?')) return;
    caricaTutto();
  });
  $('config-salva').addEventListener('click', salvaConfig);
  $('config-annulla').addEventListener('click', () => {
    if (configModificata() && !window.confirm('Annullare le modifiche non salvate?')) return;
    disegnaConfig();
  });
  $('servizi-salva').addEventListener('click', salvaServizi);
  $('servizio-aggiungi').addEventListener('click', aggiungiServizio);
  $('servizi-ricarica').addEventListener('click', () => {
    if (serviziModificati() && !window.confirm('Ci sono modifiche non salvate. Ricaricare i servizi e perderle?')) return;
    caricaServizi();
  });
  $('storico-aggiorna').addEventListener('click', caricaNotifiche);

  $('scheda-config').addEventListener('input', () => {
    aggiornaAnteprimaConfig();
    aggiornaConteggiConfig();
    aggiornaStatoConfig();
  });
  $('scheda-config').addEventListener('change', () => {
    aggiornaAnteprimaConfig();
    aggiornaStatoConfig();
  });

  $('servizi-cerca').addEventListener('input', () => {
    stato.filtroServizi = $('servizi-cerca').value;
    filtraServizi();
  });
  $('servizi-lista').addEventListener('input', () => {
    aggiornaConteggioServizi();
    aggiornaStatoServizi();
  });
  $('servizi-lista').addEventListener('change', () => {
    aggiornaConteggioServizi();
    aggiornaStatoServizi();
  });

  ['notifica-titolo', 'notifica-testo', 'notifica-fermata', 'notifica-linea'].forEach((id) => {
    $(id).addEventListener('input', aggiornaAnteprimaNotifica);
  });

  $('servizi-lista').addEventListener('click', (evento) => {
    const rimuovi = evento.target.closest('[data-rimuovi-servizio]');
    if (rimuovi) {
      if (!window.confirm('Rimuovere questo servizio? Il salvataggio è definitivo.')) return;
      const riga = rimuovi.closest('.servizio');
      const indice = Number(riga.getAttribute('data-indice'));
      stato.servizi = leggiServizi();
      stato.servizi.splice(indice, 1);
      disegnaServizi();
      return;
    }
    const aggiungiCorsa = evento.target.closest('[data-aggiungi-corsa]');
    if (aggiungiCorsa) {
      const servizio = aggiungiCorsa.closest('.servizio');
      const indice = Number(servizio.getAttribute('data-indice'));
      stato.servizi = leggiServizi();
      const corse = Array.isArray(stato.servizi[indice].runs) ? stato.servizi[indice].runs : [];
      corse.push({ departure: '', note: '', arrivo: '' });
      stato.servizi[indice].runs = corse;
      disegnaServizi();
      return;
    }
    const rimuoviCorsa = evento.target.closest('[data-rimuovi-corsa]');
    if (rimuoviCorsa) {
      const servizio = rimuoviCorsa.closest('.servizio');
      const indiceServizio = Number(servizio.getAttribute('data-indice'));
      const corsa = rimuoviCorsa.closest('[data-corsa]');
      const indiceCorsa = Number(corsa.getAttribute('data-corsa'));
      stato.servizi = leggiServizi();
      stato.servizi[indiceServizio].runs.splice(indiceCorsa, 1);
      disegnaServizi();
    }
  });

  $('storico-svuota').addEventListener('click', async () => {
    if (!window.confirm('Svuotare lo storico delle notifiche? I telefoni non cambiano.')) return;
    const r = await chiama('/admin/notifiche', { metodo: 'DELETE' });
    if (r.stato === 401) { blocca('Password non più valida: rientra.'); return; }
    if (r.stato !== 200) { esito($('notifica-esito'), messaggio(r.stato), true); return; }
    disegnaStorico($('notifiche-recenti'), []);
    disegnaStorico($('notifiche-storico'), []);
    esito($('notifica-esito'), 'Storico svuotato.');
  });

  $('form-notifica').addEventListener('submit', (evento) => {
    evento.preventDefault();
    const titolo = $('notifica-titolo').value.trim();
    if (!titolo) return;
    if (stato.quadro && stato.quadro.sistema && !stato.quadro.sistema.vapid) {
      esito($('notifica-esito'), 'Le notifiche push non sono configurate: manca la chiave VAPID.', true);
      return;
    }
    if (!window.confirm('Inviare la notifica a tutti gli iscritti? Non si può annullare.')) return;
    inviaNotifica({
      titolo: titolo,
      corpo: $('notifica-testo').value.trim(),
      fermata: $('notifica-fermata').value.trim(),
      linea: $('notifica-linea').value.trim()
    });
  });

  $('esci').addEventListener('click', () => blocca('Sei uscito.'));

  aggiornaAnteprimaNotifica();

  // Riapertura della scheda: la password c'è ancora, ma va verificata.
  (async () => {
    if (!password()) return;
    const r = await chiama('/admin/stato');
    if (r.stato === 200) apri();
    else if (r.stato === 401) blocca('La password non è più valida: rientra.');
    else if (r.stato === 0) esito($('esito-accesso'), messaggio(0), true);
  })();
})();
