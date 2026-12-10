/* Muovi Bologna — pagina di amministrazione.
 *
 * La password non è nel codice: si manda al Worker, che la confronta con il
 * segreto ADMIN_PASSWORD. Qui resta in sessionStorage, quindi sparisce alla
 * chiusura della scheda.
 *
 * Tre sezioni: stato delle iscrizioni, servizi speciali (override pubblicato
 * sul Worker, l'app lo legge al posto del file incluso) e notifica a tutti,
 * spedita in blocchi perché il Worker ha un tetto di sottorichieste.
 */
(function () {
  'use strict';

  const WORKER = 'https://muovi-bologna-push.zeno-astolfi12.workers.dev';
  const CHIAVE = 'tperzc_admin_v1';
  // Ogni giro di notifica manda al massimo 15 push: 200 giri sono già
  // migliaia di iscritti, oltre conviene rilanciare a mano.
  const LIMITE_GIRI = 200;

  const stato = { servizi: [] };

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
    elemento.textContent = testo || '';
    elemento.classList.toggle('ok', !!testo && !errore);
    elemento.classList.toggle('errore', !!errore);
  }

  function messaggio(codice) {
    if (codice === 0) return 'Worker non raggiungibile. Controlla la rete.';
    if (codice === 401) return 'Password errata.';
    if (codice === 429) return 'Troppi tentativi. Aspetta cinque minuti.';
    if (codice === 503) return 'Worker non configurato: manca la password di amministrazione.';
    if (codice === 502) return 'Servizi non leggibili: controlla ORIGIN nel Worker e che l\'app sia online.';
    return 'Errore ' + codice + '.';
  }

  async function chiama(percorso, opzioni) {
    const o = opzioni || {};
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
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
    $('pannello').hidden = true;
    $('accesso').hidden = false;
    $('password').value = '';
    esito($('esito-accesso'), testo || '');
  }

  function apri() {
    $('accesso').hidden = true;
    $('pannello').hidden = false;
    caricaStato();
    caricaServizi();
  }

  async function caricaStato() {
    esito($('stato-esito'), 'Aggiorno…');
    const r = await chiama('/admin/stato');
    if (r.stato === 401) { blocca('Password non più valida: rientra.'); return; }
    if (r.stato !== 200 || !r.dati) { esito($('stato-esito'), messaggio(r.stato), true); return; }
    $('stato-iscritti').textContent = r.dati.iscritti;
    $('stato-promemoria').textContent = r.dati.conPromemoria;
    $('stato-vapid').textContent = r.dati.vapid ? 'Sì' : 'No';
    $('stato-servizi').textContent = r.dati.serviziAggiornato ? dataOra(r.dati.serviziAggiornato) : 'File incluso';
    esito($('stato-esito'), '');
  }

  function disegnaServizi() {
    $('servizi-lista').innerHTML = stato.servizi.map((servizio, indice) => {
      const corsa = Array.isArray(servizio.runs) && servizio.runs[0] ? servizio.runs[0] : null;
      return '<details class="servizio" data-indice="' + indice + '">' +
        '<summary>' +
        '<span class="badge" style="background:' + esc(servizio.color) + '">' + esc(servizio.badge) + '</span>' +
        '<span class="spazio">' + esc(servizio.name) + '</span>' +
        (servizio.enabled ? '' : '<span class="spento">spento</span>') +
        '</summary>' +
        '<div class="corpo">' +
        '<label><input type="checkbox" data-campo="enabled"' + (servizio.enabled ? ' checked' : '') + '> Attivo</label>' +
        '<label>Nome<input data-campo="name" maxlength="60" value="' + esc(servizio.name) + '"></label>' +
        '<div class="riga">' +
        '<div><label>Dal (MM-GG)<input data-campo="from" maxlength="5" value="' + esc(servizio.window && servizio.window.from) + '"></div>' +
        '<div><label>Al (MM-GG)<input data-campo="to" maxlength="5" value="' + esc(servizio.window && servizio.window.to) + '"></div>' +
        '<div><label>Badge<input data-campo="badge" maxlength="2" value="' + esc(servizio.badge) + '"></div>' +
        '<div><label>Colore<input data-campo="color" type="color" value="' + esc(servizio.color) + '"></div>' +
        '</div>' +
        '<label>Nota<input data-campo="note" maxlength="220" value="' + esc(servizio.note) + '"></label>' +
        (corsa ? '<label>Corsa simbolica (MM-GGTHH:MM)<input data-campo="departure" maxlength="11" value="' + esc(corsa.departure) + '"></label>' : '') +
        '<p class="nota-piccola">Fermate: ' + (servizio.stops === 'all' ? 'tutte' : (servizio.stops || []).length) + ' · id ' + esc(servizio.id) + '</p>' +
        '</div></details>';
    }).join('');
  }

  async function caricaServizi() {
    esito($('servizi-esito'), '');
    const r = await chiama('/admin/servizi');
    if (r.stato === 401) { blocca('Password non più valida: rientra.'); return; }
    if (r.stato !== 200 || !r.dati) {
      $('servizi-origine').textContent = messaggio(r.stato);
      return;
    }
    stato.servizi = r.dati.servizi;
    $('servizi-origine').textContent = (r.dati.origine === 'admin'
      ? 'Salvati da questa pagina' + (r.dati.aggiornato ? ' il ' + dataOra(r.dati.aggiornato) : '')
      : 'File incluso nell\'app: il primo salvataggio crea la copia modificabile') +
      ' · ' + r.dati.servizi.length + ' servizi';
    disegnaServizi();
  }

  function leggiServizi() {
    const elenco = stato.servizi.map((servizio) => Object.assign({}, servizio));
    document.querySelectorAll('#servizi-lista .servizio').forEach((riga) => {
      const servizio = elenco[Number(riga.getAttribute('data-indice'))];
      if (!servizio) return;
      const campo = (nome) => riga.querySelector('[data-campo="' + nome + '"]');
      servizio.enabled = campo('enabled').checked;
      servizio.name = campo('name').value.trim();
      servizio.window = { from: campo('from').value.trim(), to: campo('to').value.trim() };
      servizio.badge = campo('badge').value.trim();
      servizio.color = campo('color').value.trim();
      servizio.note = campo('note').value.trim();
      const partenza = campo('departure');
      if (partenza && Array.isArray(servizio.runs) && servizio.runs[0]) {
        servizio.runs[0] = Object.assign({}, servizio.runs[0], { departure: partenza.value.trim() });
      }
    });
    return elenco;
  }

  function serviziValidi(elenco) {
    return elenco.every((servizio) => {
      const corsa = Array.isArray(servizio.runs) ? servizio.runs[0] : null;
      return !!servizio.name &&
        /^\d{2}-\d{2}$/.test(servizio.window.from) &&
        /^\d{2}-\d{2}$/.test(servizio.window.to) &&
        (!corsa || /^\d{2}-\d{2}T\d{2}:\d{2}$/.test(corsa.departure));
    });
  }

  async function salvaServizi() {
    const servizi = leggiServizi();
    if (!serviziValidi(servizi)) {
      esito($('servizi-esito'), 'Controlla le date: MM-GG e corsa MM-GGTHH:MM.', true);
      return;
    }
    $('servizi-salva').disabled = true;
    esito($('servizi-esito'), 'Salvo…');
    const r = await chiama('/admin/servizi', { metodo: 'PUT', corpo: { servizi: servizi } });
    $('servizi-salva').disabled = false;
    if (r.stato === 401) { blocca('Password non più valida: rientra.'); return; }
    if (r.stato !== 200) { esito($('servizi-esito'), messaggio(r.stato), true); return; }
    stato.servizi = servizi;
    esito($('servizi-esito'), 'Salvato. L\'app lo usa alla prossima apertura.');
  }

  async function inviaNotifica(corpo) {
    const pulsante = $('notifica-invia');
    const barra = $('notifica-progresso');
    pulsante.disabled = true;
    if (barra) barra.hidden = false;
    let inviati = 0;
    let falliti = 0;
    let rimossi = 0;
    let cursore = null;
    let giri = 0;
    try {
      do {
        const richiesta = Object.assign({}, corpo);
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
    } finally {
      pulsante.disabled = false;
      if (barra) barra.hidden = true;
    }
  }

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
      document.querySelectorAll('[data-scheda]').forEach((altro) => {
        const scelto = altro === pulsante;
        altro.setAttribute('aria-selected', scelto ? 'true' : 'false');
        $('scheda-' + altro.getAttribute('data-scheda')).hidden = !scelto;
      });
      if (pulsante.getAttribute('data-scheda') === 'stato') caricaStato();
      if (pulsante.getAttribute('data-scheda') === 'servizi') caricaServizi();
    });
  });

  $('aggiorna-stato').addEventListener('click', caricaStato);
  $('servizi-salva').addEventListener('click', salvaServizi);

  $('form-notifica').addEventListener('submit', (evento) => {
    evento.preventDefault();
    const titolo = $('notifica-titolo').value.trim();
    if (!titolo) return;
    if (!window.confirm('Inviare la notifica a tutti gli iscritti? Non si può annullare.')) return;
    inviaNotifica({
      titolo: titolo,
      corpo: $('notifica-testo').value.trim(),
      fermata: $('notifica-fermata').value.trim(),
      linea: $('notifica-linea').value.trim()
    });
  });

  $('esci').addEventListener('click', () => blocca('Sei uscito.'));

  // Riapertura della scheda: la password c'è ancora, ma va verificata.
  (async () => {
    if (!password()) return;
    const r = await chiama('/admin/stato');
    if (r.stato === 200) apri();
    else if (r.stato === 401) blocca('La password non è più valida: rientra.');
    else if (r.stato === 0) esito($('esito-accesso'), messaggio(0), true);
  })();
})();
