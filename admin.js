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

  const stato = { servizi: [], config: null, quadro: null, notifiche: [] };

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

  function dataGiorno(iso) {
    const parti = String(iso || '').split('-');
    if (parti.length !== 3) return '–';
    return parti[2] + '/' + parti[1] + '/' + parti[0];
  }

  function numero(valore) {
    return Number(valore) || 0;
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
    stato.quadro = null;
    stato.notifiche = [];
    $('pannello').hidden = true;
    $('accesso').hidden = false;
    $('password').value = '';
    esito($('esito-accesso'), testo || '');
  }

  function apri() {
    $('accesso').hidden = true;
    $('pannello').hidden = false;
    caricaStato();
    caricaQuadro();
    caricaConfig();
    caricaServizi();
    caricaNotifiche();
  }

  /* ------------------------------------------------------------------ *
   * Stato e quadro
   * ------------------------------------------------------------------ */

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

  async function caricaQuadro() {
    const r = await chiama('/admin/quadro', { timeout: 30000 });
    if (r.stato === 401) { blocca('Password non più valida: rientra.'); return; }
    if (r.stato !== 200 || !r.dati) {
      esito($('stato-esito'), messaggio(r.stato), true);
      return;
    }
    stato.quadro = r.dati;
    stato.notifiche = Array.isArray(r.dati.notifiche) ? r.dati.notifiche : [];
    disegnaQuadro();
    disegnaDati();
    disegnaStorico($('notifiche-recenti'), stato.notifiche);
    disegnaStorico($('notifiche-storico'), stato.notifiche);
  }

  function disegnaQuadro() {
    const q = stato.quadro;
    if (!q) return;
    const push = q.push || {};
    const sistema = q.sistema || {};
    $('stato-iscritti').textContent = numero(push.iscritti);
    $('stato-promemoria').textContent = numero(push.conPromemoria);
    $('stato-consegne').textContent = numero(push.consegne);
    $('stato-errori').textContent = numero(push.conErrori);
    $('stato-nuovi7').textContent = numero(push.nuovi7);
    $('stato-vapid').textContent = sistema.vapid ? 'Sì' : 'No';
    $('stato-servizi').textContent = sistema.serviziAggiornato ? dataOra(sistema.serviziAggiornato) : 'File incluso';
    $('stato-config').textContent = sistema.configAggiornato ? dataOra(sistema.configAggiornato) : 'Mai salvata';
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

    $('push-dettagli').innerHTML = [
      ['Consegne totali', push.consegne],
      ['Senza alcun invio', push.senzaInvii],
      ['Con errori recenti', push.conErrori],
      ['Promemoria attivi', push.promemoria],
      ['Nuovi negli ultimi 30 giorni', push.nuovi30],
      ['Ultimo invio', push.ultimoInvio ? dataOra(push.ultimoInvio) : 'Nessuno']
    ].map((voce) => '<div><b>' + esc(voce[1]) + '</b><span>' + esc(voce[0]) + '</span></div>').join('');

    disegnaClassifica($('top-linee'), push.linee);
    disegnaClassifica($('top-fermate'), push.fermate);
    disegnaRiepilogoDati(q.dati);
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

  function disegnaRiepilogoDati(dati) {
    const box = $('dati-riepilogo');
    if (!box) return;
    if (!dati) {
      box.innerHTML = '<span class="vuoto">Dati non disponibili.</span>';
      return;
    }
    const conteggi = dati.conteggi || {};
    const access = dati.accessibilita || {};
    const servizi = dati.serviziSpeciali || {};
    box.innerHTML = [
      ['Fermate', conteggi.fermate],
      ['Linee', conteggi.linee],
      ['Corse', conteggi.corse],
      ['Avvisi', dati.avvisi && dati.avvisi.totale],
      ['Notizie', dati.notizie && dati.notizie.totale],
      ['Accessibilità note', access.noti],
      ['Servizi speciali attivi', servizi.attivi]
    ].map((voce) => '<div><b>' + esc(numero(voce[1])) + '</b><span>' + esc(voce[0]) + '</span></div>').join('') +
      '<div><b>' + esc(dati.data ? dataGiorno(dati.data) : '–') + '</b><span>ultimo aggiornamento dataset</span></div>';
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
    esito($('config-esito'), '');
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
      ' · ' + stato.servizi.length + ' servizi';
    disegnaServizi();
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

  async function caricaNotifiche() {
    const r = await chiama('/admin/notifiche');
    if (r.stato === 401) { blocca('Password non più valida: rientra.'); return; }
    if (r.stato !== 200 || !r.dati) return;
    stato.notifiche = Array.isArray(r.dati.notifiche) ? r.dati.notifiche : [];
    disegnaStorico($('notifiche-recenti'), stato.notifiche);
    disegnaStorico($('notifiche-storico'), stato.notifiche);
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
    const barra = $('notifica-progresso');
    pulsante.disabled = true;
    if (barra) barra.hidden = false;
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
      pulsante.disabled = false;
      if (barra) barra.hidden = true;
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

    const salute = dati.salute || {};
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

    $('dati-file').innerHTML = '<table class="tabella"><thead><tr><th>Voce</th><th>Valore</th></tr></thead><tbody>' +
      [
        ['File nel manifesto', dati.file && dati.file.totale],
        ['Byte nel manifesto', byteLeggibili(dati.file && dati.file.byte)],
        ['Servizi speciali', dati.serviziSpeciali && dati.serviziSpeciali.totale],
        ['Servizi attivi oggi', dati.serviziSpeciali && dati.serviziSpeciali.attivi],
        ['Notizie', dati.notizie && dati.notizie.totale],
        ['Avvisi', dati.avvisi && dati.avvisi.totale]
      ].map((voce) => '<tr><td>' + esc(voce[0]) + '</td><td>' + esc(numero(voce[1])) + '</td></tr>').join('') +
      '</tbody></table>';

    $('sistema-dettagli').innerHTML = [
      ['Worker', 'Raggiungibile'],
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
      document.querySelectorAll('[data-scheda]').forEach((altro) => {
        const scelto = altro === pulsante;
        altro.setAttribute('aria-selected', scelto ? 'true' : 'false');
        $('scheda-' + altro.getAttribute('data-scheda')).hidden = !scelto;
      });
      const scheda = pulsante.getAttribute('data-scheda');
      if (scheda === 'panoramica' || scheda === 'dati') caricaQuadro();
      if (scheda === 'config') caricaConfig();
      if (scheda === 'servizi') caricaServizi();
      if (scheda === 'notifica') caricaNotifiche();
    });
  });

  $('aggiorna-stato').addEventListener('click', () => { caricaStato(); caricaQuadro(); });
  $('aggiorna-dati').addEventListener('click', caricaQuadro);
  $('config-salva').addEventListener('click', salvaConfig);
  $('servizi-salva').addEventListener('click', salvaServizi);
  $('servizio-aggiungi').addEventListener('click', aggiungiServizio);
  $('notifiche-aggiorna').addEventListener('click', caricaNotifiche);
  $('storico-aggiorna').addEventListener('click', caricaNotifiche);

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
    stato.notifiche = [];
    disegnaStorico($('notifiche-recenti'), []);
    disegnaStorico($('notifiche-storico'), []);
    esito($('notifica-esito'), 'Storico svuotato.');
  });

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
