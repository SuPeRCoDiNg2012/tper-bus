/* Logica riusabile del centro di controllo: chiamate al Worker, formattazione,
 * configurazione, servizi speciali e problemi del quadro. */

export const WORKER = 'https://muovi-bologna-push.zeno-astolfi12.workers.dev';
export const CHIAVE = 'tperzc_admin_v1';
// Ogni giro di notifica manda al massimo 15 push: 200 giri sono già
// migliaia di iscritti, oltre conviene rilanciare a mano.
export const LIMITE_GIRI = 200;
export const SCHEDE = ['panoramica', 'config', 'servizi', 'notifica', 'dati'];
// La panoramica si ricontrolla da sola ogni 5 minuti, e solo se la scheda
// è visibile: ogni giro sono letture KV del piano gratuito del Worker.
export const INTERVALLO_AUTO = 5 * 60 * 1000;

export const FUNZIONI = [
  ['notizie', 'Notizie TPER'],
  ['deviazioni', 'Deviazioni'],
  ['serviziSpeciali', 'Servizi speciali'],
  ['meteo', 'Meteo nel percorso'],
  ['zone', 'Zone tariffarie'],
  ['voce', 'Voce di navigazione'],
  ['accessibilita', 'Accessibilità']
];

export function numero(valore) {
  return Number(valore) || 0;
}

export function plurale(n, singolare, pluraleForma) {
  return n === 1 ? singolare : pluraleForma;
}

export function dataOra(ms) {
  const data = new Date(Number(ms));
  if (Number.isNaN(data.getTime())) return '–';
  return data.toLocaleString('it-IT', {
    day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
  });
}

export function oraBreve(ms) {
  const data = new Date(Number(ms));
  if (Number.isNaN(data.getTime())) return '–';
  return data.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
}

export function dataGiorno(iso) {
  const parti = String(iso || '').split('-');
  if (parti.length !== 3) return '–';
  return parti[2] + '/' + parti[1] + '/' + parti[0];
}

export function byteLeggibili(valore) {
  const byte = numero(valore);
  if (byte < 1024) return byte + ' B';
  if (byte < 1024 * 1024) return (byte / 1024).toFixed(1).replace('.', ',') + ' KB';
  return (byte / (1024 * 1024)).toFixed(1).replace('.', ',') + ' MB';
}

export function password() {
  try { return sessionStorage.getItem(CHIAVE) || ''; } catch (errore) { return ''; }
}

export function salvaPassword(valore) {
  try {
    if (valore) sessionStorage.setItem(CHIAVE, valore);
    else sessionStorage.removeItem(CHIAVE);
  } catch (errore) { /* modalità privata senza storage */ }
}

export function messaggio(codice) {
  if (codice === 0) return 'Worker non raggiungibile. Controlla la rete.';
  if (codice === 401) return 'Password errata.';
  if (codice === 403) return 'Origine non consentita: controlla ORIGIN nel Worker.';
  if (codice === 404) return 'Risorsa non disponibile.';
  if (codice === 429) return 'Troppi tentativi. Aspetta cinque minuti.';
  if (codice === 503) return 'Worker non configurato: manca la password di amministrazione.';
  if (codice === 502) return 'Servizi non leggibili: controlla ORIGIN nel Worker e che l\'app sia online.';
  return 'Errore ' + codice + '.';
}

export async function chiama(percorso, opzioni) {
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

export function schedaDaIndirizzo() {
  const nome = String(location.hash || '').replace(/^#/, '');
  return SCHEDE.indexOf(nome) === -1 ? 'panoramica' : nome;
}

/* ------------------------------------------------------------------ *
 * Configurazione
 * ------------------------------------------------------------------ */

export function configVuota() {
  return {
    banner: { attivo: false, testo: '', etichetta: '', tipo: 'info', link: '' },
    manutenzione: { attiva: false, testo: '', finoA: '' },
    funzioni: {
      notizie: true, deviazioni: true, serviziSpeciali: true,
      meteo: true, zone: true, voce: true, accessibilita: true
    },
    predefiniti: { tema: 'auto', testo: 'normale', contrasto: 'auto' }
  };
}

export function configDaServer(raw) {
  const c = raw || {};
  const banner = c.banner || {};
  const manutenzione = c.manutenzione || {};
  const funzioni = c.funzioni || {};
  const predefiniti = c.predefiniti || {};
  const out = configVuota();
  out.banner = {
    attivo: banner.attivo === true,
    testo: banner.testo || '',
    etichetta: banner.etichetta || '',
    tipo: banner.tipo || 'info',
    link: banner.link || ''
  };
  out.manutenzione = {
    attiva: manutenzione.attiva === true,
    testo: manutenzione.testo || '',
    finoA: manutenzione.finoA || ''
  };
  FUNZIONI.forEach(([chiave]) => {
    out.funzioni[chiave] = funzioni[chiave] !== false;
  });
  out.predefiniti = {
    tema: predefiniti.tema || 'auto',
    testo: predefiniti.testo || 'normale',
    contrasto: predefiniti.contrasto || 'auto'
  };
  return out;
}

export function normalizzaConfig(c) {
  const funzioni = {};
  FUNZIONI.forEach(([chiave]) => {
    funzioni[chiave] = c && c.funzioni ? c.funzioni[chiave] !== false : true;
  });
  const banner = (c && c.banner) || {};
  const manutenzione = (c && c.manutenzione) || {};
  const predefiniti = (c && c.predefiniti) || {};
  return {
    banner: {
      attivo: banner.attivo === true,
      testo: String(banner.testo == null ? '' : banner.testo).trim(),
      etichetta: String(banner.etichetta == null ? '' : banner.etichetta).trim(),
      tipo: banner.tipo || 'info',
      link: String(banner.link == null ? '' : banner.link).trim()
    },
    manutenzione: {
      attiva: manutenzione.attiva === true,
      testo: String(manutenzione.testo == null ? '' : manutenzione.testo).trim(),
      finoA: String(manutenzione.finoA == null ? '' : manutenzione.finoA).trim()
    },
    funzioni,
    predefiniti: {
      tema: predefiniti.tema || 'auto',
      testo: predefiniti.testo || 'normale',
      contrasto: predefiniti.contrasto || 'auto'
    }
  };
}

export const ETICHETTE_BANNER = { info: 'Informazione', avviso: 'Avviso', urgente: 'Urgente' };

/* ------------------------------------------------------------------ *
 * Servizi speciali
 * ------------------------------------------------------------------ */

export function stopsValore(servizio) {
  if (!servizio || servizio.stops === 'all') return 'all';
  return Array.isArray(servizio.stops) ? servizio.stops.join(', ') : 'all';
}

export function servizioDaModifica(raw) {
  const s = raw || {};
  const win = s.window || {};
  const ds = s.destinationStop && typeof s.destinationStop === 'object' ? s.destinationStop : {};
  const extra = {};
  Object.keys(s).forEach((chiave) => {
    if ([
      'id', 'enabled', 'name', 'color', 'badge', 'window', 'stops', 'runs', 'note',
      'destination', 'origin', 'originStop', 'keywords', 'destinationStop'
    ].indexOf(chiave) === -1) extra[chiave] = s[chiave];
  });
  return {
    id: s.id || '',
    enabled: s.enabled === true,
    name: s.name || '',
    color: s.color || '#000000',
    badge: s.badge || '',
    from: win.from || '',
    to: win.to || '',
    note: s.note || '',
    destination: s.destination || '',
    origin: s.origin || '',
    originStop: s.originStop || '',
    keywords: Array.isArray(s.keywords) ? s.keywords.join(', ') : '',
    stops: stopsValore(s),
    dsId: ds.id || '',
    dsNome: ds.nome || '',
    dsTipo: ds.tipo || 'bus',
    dsZona: ds.zona || '',
    dsLat: ds.lat == null ? '' : String(ds.lat),
    dsLon: ds.lon == null ? '' : String(ds.lon),
    dsIndirizzo: ds.indirizzo || '',
    runs: Array.isArray(s.runs)
      ? s.runs.map((corsa) => ({
        departure: (corsa && corsa.departure) || '',
        arrivo: (corsa && corsa.arrivo) || '',
        note: (corsa && corsa.note) || ''
      }))
      : [],
    extra
  };
}

export function servizioNormalizzato(m) {
  const servizio = Object.assign({}, m.extra || {});
  servizio.enabled = m.enabled === true;
  servizio.id = String(m.id || '').trim();
  servizio.name = String(m.name || '').trim();
  servizio.window = {
    from: String(m.from || '').trim(),
    to: String(m.to || '').trim()
  };
  servizio.badge = String(m.badge || '').trim();
  servizio.color = String(m.color || '').trim();
  servizio.note = String(m.note || '').trim();
  servizio.destination = String(m.destination || '').trim();
  servizio.origin = String(m.origin || '').trim();
  servizio.originStop = String(m.originStop || '').trim();
  servizio.keywords = String(m.keywords || '')
    .split(',').map((parola) => parola.trim()).filter(Boolean);
  const fermate = String(m.stops || '').trim();
  servizio.stops = fermate.toLowerCase() === 'all' || !fermate
    ? 'all'
    : fermate.split(',').map((fermata) => fermata.trim()).filter(Boolean);
  const dsId = String(m.dsId || '').trim();
  const dsNome = String(m.dsNome || '').trim();
  if (dsId || dsNome) {
    servizio.destinationStop = {
      id: dsId,
      nome: dsNome,
      tipo: String(m.dsTipo || '').trim() || 'bus',
      zona: String(m.dsZona || '').trim(),
      lat: Number(m.dsLat),
      lon: Number(m.dsLon),
      indirizzo: String(m.dsIndirizzo || '').trim()
    };
  } else {
    delete servizio.destinationStop;
  }
  servizio.runs = (Array.isArray(m.runs) ? m.runs : []).map((corsa) => {
    const r = corsa || {};
    const voce = { departure: String(r.departure || '').trim() };
    const nota = String(r.note || '').trim();
    const arrivo = String(r.arrivo || '').trim();
    if (nota) voce.note = nota;
    if (arrivo) voce.arrivo = arrivo;
    return voce;
  }).filter((corsa) => corsa.departure);
  return servizio;
}

export function serviziNormalizzati(elenco) {
  return (Array.isArray(elenco) ? elenco : []).map(servizioNormalizzato);
}

export function serviziValidi(elenco) {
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

export function nuovoServizio(elenco) {
  return {
    id: 'nuovo-servizio-' + (elenco.length + 1),
    enabled: false,
    name: 'NUOVO SERVIZIO',
    color: '#C1121F',
    badge: 'N',
    from: '01-01',
    to: '12-31',
    note: '',
    destination: '',
    origin: '',
    originStop: '',
    keywords: '',
    stops: 'all',
    dsId: '',
    dsNome: '',
    dsTipo: 'bus',
    dsZona: '',
    dsLat: '',
    dsLon: '',
    dsIndirizzo: '',
    runs: [],
    extra: {}
  };
}

export function testoServizio(s) {
  const parti = [
    s.name, s.id, s.badge, s.note, s.destination, s.origin, s.originStop,
    s.keywords, s.stops, s.dsId, s.dsNome, s.dsTipo, s.dsZona, s.dsLat, s.dsLon, s.dsIndirizzo,
    'Attivo ID Badge Colore Nome Dal Al Nota pubblica Destinazione Origine Fermata di origine',
    'Parole chiave Fermate Fermata di destinazione ID fermata Nome Tipo Bus Treno Entrambi Zona',
    'Latitudine Longitudine Indirizzo Corse simboliche Corsa Rimuovi servizio Partenza Arrivo Nota corsa spento'
  ];
  (s.runs || []).forEach((corsa) => {
    parti.push(corsa.departure, corsa.arrivo, corsa.note);
  });
  return parti.join(' ').toLowerCase();
}

/* ------------------------------------------------------------------ *
 * Problemi del quadro
 * ------------------------------------------------------------------ */

export function problemiQuadro(q) {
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
    const senzaCorse = numero(salute.lineeSenzaCorse);
    problemi.push({ livello: 'attenzione', titolo: senzaCorse + ' ' + plurale(senzaCorse, 'linea senza corse', 'linee senza corse'), testo: 'Il report segnala linee presenti senza corse collegate.', azione: 'dati' });
  }
  if (numero(salute.lineeGtfsAssenti) > 0) {
    problemi.push({ livello: 'attenzione', titolo: numero(salute.lineeGtfsAssenti) + ' linee GTFS assenti', testo: 'Alcune linee del dataset non hanno una corrispondenza GTFS.', azione: 'dati' });
  }
  if (numero(salute.differenze) > 0) {
    problemi.push({ livello: 'attenzione', titolo: numero(salute.differenze) + ' differenze nelle fermate', testo: 'Il confronto tra le fonti delle fermate non è vuoto.', azione: 'dati' });
  }
  return problemi;
}

export function problemiDati(q) {
  if (!q) return [];
  const dati = q.dati || {};
  const sistema = q.sistema || {};
  const salute = dati.salute || {};
  const problemi = [];
  if (!sistema.admin || !sistema.vapid) problemi.push('urgente');
  if (dati.giorni == null || numero(dati.giorni) > 5) problemi.push('urgente');
  else if (numero(dati.giorni) > 2) problemi.push('attenzione');
  if (numero(salute.differenze) || numero(salute.lineeSenzaCorse) || numero(salute.lineeGtfsAssenti)) {
    problemi.push('attenzione');
  }
  return problemi;
}
