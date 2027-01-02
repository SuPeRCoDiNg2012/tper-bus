/* Muovi Bologna — Worker delle notifiche push.
 *
 * Serve perché l'app è statica: la pagina consegna al Worker la sottoscrizione
 * del browser e l'elenco dei promemoria, il cron li spedisce anche ad app
 * chiusa. Nessun dato personale oltre alla sottoscrizione e all'orario: non
 * c'è alcun profilo utente.
 *
 * Deploy:  npx wrangler deploy --config push/wrangler.toml
 * Segreti: npx wrangler secret put VAPID_PRIVATE_JWK --config push/wrangler.toml
 *          npx wrangler secret put VAPID_SUBJECT     --config push/wrangler.toml
 *          npx wrangler secret put ADMIN_PASSWORD    --config push/wrangler.toml
 * La pagina admin.html usa la password solo per firmare le richieste: non è
 * mai scritta nel codice e non viene salvata oltre la scheda del browser.
 * Variabile pubblica VAPID_PUBLIC e ORIGIN stanno in wrangler.toml (non sono
 * segreti: la chiave pubblica è per definizione pubblica).
 *
 * Quote: il piano gratuito dà 1.000 `list`, 100.000 letture e 1.000 scritture
 * al giorno. Con un giro al minuto una `list` per volta erano 1.440 list al
 * giorno, quindi il cron si spegneva a metà giornata; per questo il cron legge
 * **una sola chiave** (`indice`, id → prossima scadenza) e tocca solo i record
 * che hanno davvero qualcosa da spedire. La stessa ragione per cui
 * `/promemoria` non riscrive niente quando l'elenco non è cambiato: l'app
 * sincronizza ogni minuto mentre è aperta.
 */

import { inviaPush } from './crypto.mjs';
import { ritardoDellaCorsa, orarioDaSecondi } from './ritardi.mjs';

const LIMITE_PROMEMORIA = 48;
// Un avviso di ritardo parte solo se il bus è almeno due minuti indietro:
// sotto è rumore, e due notifiche per lo stesso bus fanno spegnere il push.
const RITARDO_MINIMO = 120;
// Tetto giornaliero per telefono: oltre, l'avviso non è più un servizio.
const RITARDI_MAX_GIORNO = 3;
// La guardia del viaggio è più utile di un avviso generico, ma non può
// diventare una raffica: uscita, cambi, cancellazioni e ritardo dell'ultima
// gamba condividono lo stesso tetto giornaliero. Un percorso di sei gambe ha
// al massimo tredici guardie (una uscita, cinque cambi, sei cancellazioni e un
// ritardo finale), quindi sedici lascia spazio senza diventare una raffica.
// I vecchi controlli di ritardo restano separati.
const GUARDIE_MAX_GIORNO = 16;
// Un percorso di sei gambe può produrre al massimo undici guardie che
// richiedono un'azione immediata: cinque cambi a rischio e sei cancellazioni.
// Quei posti restano riservati: l'uscita e il ritardo dell'ultima gamba non
// possono consumarli mentre il viaggio è ancora in corso. Le guardie
// prioritarie possono invece usare l'intero tetto.
const GUARDIE_RISERVATE = 11;
const GUARDIE_ORDINARIE_MAX = GUARDIE_MAX_GIORNO - GUARDIE_RISERVATE;
const CAMBIO_MINIMO = 90;
// Avvisi di servizio: solo quelli gravi e verificati. Il controllo gira ogni
// quarto d'ora; due notifiche al giorno per telefono sono il tetto, perché un
// avviso che arriva dopo il viaggio è solo rumore.
const AVVISI_OGNI = 15 * 60 * 1000;
const AVVISI_MAX_GIORNO = 2;
// Deviazioni: lo stesso feed RSSmixer del pannello dell'app. Il feed non ha
// fermate, quindi si confrontano solo le linee nominate nel testo. Il tetto è
// lo stesso degli avvisi: anche una deviazione fuori orario è rumore.
const DEVIAZIONI_FEED = 'https://rs-smixer.vercel.app/api/feed/154d98e1-ebb3-4e6f-9f63-0e57603b017f?format=json';
const DEVIAZIONI_CACHE = 10 * 60 * 1000;
const DEVIAZIONI_ETA = 3 * 24 * 3600 * 1000;

/** Le guardie che cambiano davvero il viaggio hanno la precedenza. */
function guardiaPrioritaria(voce) {
  const tipo = String(voce && voce.tipo || '');
  return tipo === 'guardia-cancellazione' || tipo === 'guardia-cambio';
}

/** Posti disponibili per una guardia, tenendo libera la riserva alta. */
function limiteGuardia(voce) {
  return guardiaPrioritaria(voce) ? GUARDIE_MAX_GIORNO : GUARDIE_ORDINARIE_MAX;
}
const TPER_FEED = 'https://proxy.busone.app/tper/gtfs-rt/trip-updates.json';
const TRENI_FEED = 'https://proxy.busone.app/trenitalia/gtfs-rt/trip-updates.json';
// Indice statico generato dal GTFS Trenitalia: serve quando il feed pubblica
// una cancellazione totale senza fermate e l'app non ha ancora visto il trip.
const TRENI_INDICE = 'data/treni-corse.json';
const TOLLERANZA_INDICE = 120;
// Una notifica di prova è utile una volta, non dieci: il limite vive anche sul
// Worker perché il cooldown dell'interfaccia si aggira ricaricando la pagina.
const PROVA_MINIMA = 60 * 1000;
// Amministrazione: la password vive in un segreto del Worker, mai nella pagina.
// Le iscrizioni si spediscono in blocchi perché il piano gratuito concede 50
// sottorichieste per richiesta: una per KV, una per push, più la lista.
const SERVIZI_KEY = 'servizi-speciali';
const CONFIG_KEY = 'config-app';
const NOTIFICHE_KEY = 'notifiche-admin';
const NOTIFICHE_MAX = 30;
// Il piano gratuito ha poco tempo CPU per richiesta: il quadro legge un
// campione dichiarato invece di scorrere tutti gli iscritti.
const STATISTICHE_MAX = 500;
const NOTIFICA_MAX = 15;
const ADMIN_TENTATIVI = 5;
const ADMIN_FINESTRA = 5 * 60 * 1000;
const HELLOBUS = 'https://hellobuswsweb.tper.it/web-services/hellobus.asmx/QueryHellobus';
const GIORNO = 24 * 3600 * 1000;
// Outbox: un errore di rete o un 5xx non deve consumare la guardia. Si
// ritenta con attese crescenti, senza toccare i tag già inviati.
const OUTBOX_MAX = 16;
const OUTBOX_MAX_TENTATIVI = 5;
const OUTBOX_ATTESE = [60, 120, 300, 600, 1200]; // secondi
const INDICE = 'indice';
const ACCESSIBILITA_KEY = 'accessibilita-live';
const AFFOLLAMENTO_KEY = 'affollamento-live';
const OSTACOLI_KEY = 'ostacoli-live';
const AFFOLLAMENTO_TTL = 20 * 60 * 1000;
const OSTACOLI_DURATA = { marciapiede: 24 * 3600 * 1000, ascensore: 24 * 3600 * 1000, rampa: 24 * 3600 * 1000, lavori: 72 * 3600 * 1000 };

function dispositivoValido(valore) {
  return /^[A-Za-z0-9_-]{8,64}$/.test(String(valore || ''));
}

async function improntaDispositivo(dispositivo) {
  return (await improntaTesto('dispositivo:' + String(dispositivo))).slice(0, 20);
}

function numeroValido(valore, limite) {
  if (valore === null || valore === undefined || valore === '') return null;
  const n = Number(valore);
  return Number.isFinite(n) && Math.abs(n) <= limite ? n : null;
}
// Silenzio dei push: la fascia è scelta dall'app, questa è solo la default
// per i telefoni che non l'hanno ancora inviata. L'ultima corsa e il
// promemoria feriale restano eccezioni: sono a un'ora scelta.
const SILENZIO_DEFAULT = { da: '23:00', a: '06:00' };
// Freno locale alle raffiche: 60 richieste al minuto per IP *dentro un isolate*.
// Misurato: 65 richieste di fila nella produzione hanno passato tutte, perché
// Cloudflare distribuisce le richieste su isolate diversi e questa mappa non è
// condivisa. Non è una protezione globale: quella vera è una regola di rate
// limiting di Cloudflare davanti al Worker (si configura dalla dashboard, il
// piano gratuito ne concede una). Qui resta perché una raffica che capita
// sullo stesso isolate la ferma, e non costa niente.
const LIMITE_RICHIESTE = 60;
const FINESTRA_LIMITE = 60000;
const contatori = new Map();
const cacheEsterne = new Map();
// Tabellone treni alla stazione: ViaggiaTreno risponde solo in HTTP e senza
// CORS, quindi lo chiede il Worker. La cache è per isolate, un minuto basta.
const VIAGGIATRENO_PARTENZE = 'http://www.viaggiatreno.it/infomobilita/resteasy/viaggiatreno/partenze';
const VIAGGIATRENO_ANDAMENTO = 'http://www.viaggiatreno.it/infomobilita/resteasy/viaggiatreno/andamentoTreno';
const VIAGGIATRENO_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const VIAGGIATRENO_HEADERS = {
  'user-agent': VIAGGIATRENO_UA,
  'accept': 'application/json, text/javascript, */*; q=0.01',
  'accept-language': 'it-IT,it;q=0.9,en;q=0.8',
  'referer': 'http://www.viaggiatreno.it/infomobilita/index.jsp',
  'x-requested-with': 'XMLHttpRequest'
};
// Da Cloudflare ViaggiaTreno risponde 403 (IP del datacenter). Il tabellone e
// gli arrivi pubblici di Treniamo sono un ripiego con gli stessi dati
// ViaggiaTreno, usato solo quando la chiamata diretta è bloccata.
const TRENIAMO_API = 'https://treniamo.it/api/v1';
const TRENI_CACHE_MS = 30000;
const cacheTreni = new Map();
const cachePartenze = new Map();
const cacheTreniamo = new Map();
const treniamoInCorso = new Map();
const cacheCorse = new Map();
let statoUltimoViaggiaTreno = 0;

function origineConsentita(env, richiesta) {
  const consentite = String(env.ORIGIN || '')
    .split(',')
    .map((voce) => voce.trim())
    .filter(Boolean);
  if (!consentite.length) return true; // sviluppo locale senza configurazione
  const origine = richiesta.headers.get('Origin') || '';
  return consentite.indexOf(origine) !== -1;
}

function intestazioni(env) {
  return {
    // La lettura è pubblica e le scritture restano protette da
    // `origineConsentita`: `*` evita che il secondo dominio dell'app
    // (GitHub Pages) resti fuori solo perché il primo è Vercel.
    'access-control-allow-origin': '*',
    // Il browser legge l'ora dal Date delle risposte live solo se è esposto.
    'access-control-expose-headers': 'Date',
    'access-control-allow-methods': 'GET, POST, PUT, OPTIONS',
    'access-control-allow-headers': 'content-type, authorization',
    'access-control-max-age': '86400',
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store'
  };
}

function json(corpo, stato, env) {
  return new Response(JSON.stringify(corpo), { status: stato || 200, headers: intestazioni(env) });
}

async function impronta(endpoint) {
  const byte = new TextEncoder().encode(endpoint);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', byte));
  return Array.from(digest.slice(0, 12))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/** Hash esadecimale completo: la password non si confronta in chiaro. */
async function improntaTesto(testo) {
  const byte = new TextEncoder().encode(String(testo == null ? '' : testo));
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', byte));
  return Array.from(digest).map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Confronto a tempo costante tra due hash della stessa lunghezza. */
function stessaImpronta(a, b) {
  const uno = String(a);
  const due = String(b);
  let scarto = uno.length ^ due.length;
  for (let i = 0; i < uno.length; i += 1) {
    scarto |= uno.charCodeAt(i) ^ due.charCodeAt(i);
  }
  return scarto === 0;
}

async function passwordGiusta(env, password) {
  const attesa = String(env.ADMIN_PASSWORD || '');
  if (!attesa || !password) return false;
  const [uno, due] = await Promise.all([improntaTesto(password), improntaTesto(attesa)]);
  return stessaImpronta(uno, due);
}

/** La password arriva nell'intestazione: non finisce nell'URL né nei log. */
async function autore(env, richiesta) {
  const dato = String(richiesta.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  return dato ? passwordGiusta(env, dato) : false;
}

// Tentativi di accesso sbagliati per IP: cinque in cinque minuti, poi si
// aspetta. Come il resto dei contatori vive nell'isolate, non è un registro.
const tentativiAdmin = new Map();

function adminTroppoFrequente(richiesta) {
  const ip = richiesta.headers.get('cf-connecting-ip') || 'locale';
  const voce = tentativiAdmin.get(ip);
  if (!voce) return false;
  if (Date.now() - voce.inizio > ADMIN_FINESTRA) {
    tentativiAdmin.delete(ip);
    return false;
  }
  return voce.n >= ADMIN_TENTATIVI;
}

function segnaTentativoAdmin(richiesta, giusto) {
  const ip = richiesta.headers.get('cf-connecting-ip') || 'locale';
  if (giusto) {
    tentativiAdmin.delete(ip);
    return;
  }
  const voce = tentativiAdmin.get(ip);
  if (!voce || Date.now() - voce.inizio > ADMIN_FINESTRA) {
    tentativiAdmin.set(ip, { inizio: Date.now(), n: 1 });
    if (tentativiAdmin.size > 5000) tentativiAdmin.clear();
    return;
  }
  voce.n += 1;
}

/**
 * Un servizio speciale modificato dalla pagina admin deve restare leggibile
 * dall'app: si tengono i campi che l'app usa e si scartano quelli rotti.
 * In caso di dubbio si rifiuta tutto, non si salva metà elenco.
 */
/** MM-GG con mese e giorno reali: «13-01» non è una finestra valida. */
function dataMMGG(testo) {
  const trovato = /^(\d{2})-(\d{2})$/.exec(String(testo));
  if (!trovato) return false;
  const mese = Number(trovato[1]);
  const giorno = Number(trovato[2]);
  return mese >= 1 && mese <= 12 && giorno >= 1 && giorno <= 31;
}

/** Configurazione pubblica dell'app: valori semplici, nessun segreto. */
function normalizzaConfig(voce) {
  const v = voce && typeof voce === 'object' ? voce : {};
  const banner = v.banner && typeof v.banner === 'object' ? v.banner : {};
  const manutenzione = v.manutenzione && typeof v.manutenzione === 'object' ? v.manutenzione : {};
  const funzioni = v.funzioni && typeof v.funzioni === 'object' ? v.funzioni : {};
  const predefiniti = v.predefiniti && typeof v.predefiniti === 'object' ? v.predefiniti : {};
  const testo = (valore, massimo) => String(valore == null ? '' : valore).trim().slice(0, massimo);
  const tipo = ['info', 'avviso', 'urgente'].indexOf(banner.tipo) !== -1 ? banner.tipo : 'info';
  const link = /^https:\/\/[^\s]+$/i.test(String(banner.link || ''))
    ? String(banner.link).slice(0, 300) : '';
  return {
    schema: 1,
    aggiornato: Number(v.aggiornato) || null,
    banner: {
      attivo: banner.attivo === true,
      testo: testo(banner.testo, 180),
      etichetta: testo(banner.etichetta, 30),
      tipo: tipo,
      link: link
    },
    manutenzione: {
      attiva: manutenzione.attiva === true,
      testo: testo(manutenzione.testo, 220),
      finoA: testo(manutenzione.finoA, 40)
    },
    funzioni: {
      notizie: funzioni.notizie !== false,
      deviazioni: funzioni.deviazioni !== false,
      serviziSpeciali: funzioni.serviziSpeciali !== false,
      meteo: funzioni.meteo !== false,
      zone: funzioni.zone !== false,
      voce: funzioni.voce !== false,
      accessibilita: funzioni.accessibilita !== false
    },
    predefiniti: {
      tema: ['auto', 'chiaro', 'scuro'].indexOf(predefiniti.tema) !== -1 ? predefiniti.tema : 'auto',
      testo: ['normale', 'grande', 'molto-grande'].indexOf(predefiniti.testo) !== -1 ? predefiniti.testo : 'normale',
      contrasto: ['auto', 'normale', 'alto'].indexOf(predefiniti.contrasto) !== -1 ? predefiniti.contrasto : 'auto'
    }
  };
}

async function leggiConfig(env) {
  const salvato = await env.PUSH_KV.get(CONFIG_KEY, 'json');
  return normalizzaConfig(salvato);
}

/** Una finestra MM-GG che attraversa il capodanno resta valida. */
function dentroFinestra(finestra, mmgg) {
  if (!finestra || !dataMMGG(finestra.from) || !dataMMGG(finestra.to)) return true;
  const from = String(finestra.from);
  const to = String(finestra.to);
  return from <= to
    ? (mmgg >= from && mmgg <= to)
    : (mmgg >= from || mmgg <= to);
}

function topPreferiti(mappa) {
  return Array.from(mappa, ([nome, n]) => ({ nome: nome, n: n }))
    .sort((a, b) => b.n - a.n || a.nome.localeCompare(b.nome, 'it'))
    .slice(0, 8);
}

/** Statistiche push aggregate: nessun endpoint o chiave personale esce. */
async function statistichePush(env) {
  const adesso = Date.now();
  const giorni = {};
  for (let i = 13; i >= 0; i -= 1) {
    const giorno = giornoLocale(adesso - i * GIORNO).slice(0, 10);
    giorni[giorno] = 0;
  }
  let iscritti = 0;
  let letti = 0;
  let conPromemoria = 0;
  let promemoria = 0;
  let consegne = 0;
  let conErrori = 0;
  let senzaInvii = 0;
  let nuovi7 = 0;
  let nuovi30 = 0;
  let ultimoInvio = null;
  const linee = new Map();
  const fermate = new Map();
  let cursore;
  const chiavi = [];
  for (let giro = 0; giro < 20; giro += 1) { // eslint-disable-line no-restricted-syntax
    const pagina = await env.PUSH_KV.list({ prefix: 'sub:', limit: 1000, cursor: cursore });
    iscritti += pagina.keys.length;
    for (const chiave of pagina.keys) { // eslint-disable-line no-restricted-syntax
      if (chiavi.length < STATISTICHE_MAX) chiavi.push(chiave.name);
    }
    if (pagina.list_complete || !pagina.cursor) break;
    cursore = pagina.cursor;
  }
  // Letture a blocchi: 3.000 get una alla volta supererebbero il tempo utile
  // della richiesta. Il piano gratuito non ama nemmeno troppe operazioni
  // insieme, quindi il blocco resta piccolo.
  for (let inizio = 0; inizio < chiavi.length; inizio += 25) {
    const blocco = await Promise.all(chiavi.slice(inizio, inizio + 25).map(async (chiave) => {
      const record = await env.PUSH_KV.get(chiave, 'json');
      return { record: record };
    }));
    for (const voce of blocco) { // eslint-disable-line no-restricted-syntax
      letti += 1;
      const record = voce.record;
      if (!record) continue;
      const lista = Array.isArray(record.promemoria) ? record.promemoria : [];
      if (lista.length) {
        conPromemoria += 1;
        promemoria += lista.length;
      }
      const spedite = Number(record.consegne) || 0;
      consegne += spedite;
      if (!spedite) senzaInvii += 1;
      if (record.ultimoErrore) conErrori += 1;
      const invio = Number(record.ultimoInvio) || 0;
      if (invio && (!ultimoInvio || invio > ultimoInvio)) ultimoInvio = invio;
      const creato = Number(record.creato) || 0;
      if (creato && adesso - creato <= 7 * GIORNO) nuovi7 += 1;
      if (creato && adesso - creato <= 30 * GIORNO) nuovi30 += 1;
      if (creato) {
        const giorno = giornoLocale(creato).slice(0, 10);
        if (giorno in giorni) giorni[giorno] += 1;
      }
      const preferiti = record.preferiti && typeof record.preferiti === 'object' ? record.preferiti : {};
      (Array.isArray(preferiti.linee) ? preferiti.linee : []).forEach((nome) => {
        linee.set(nome, (linee.get(nome) || 0) + 1);
      });
      (Array.isArray(preferiti.fermate) ? preferiti.fermate : []).forEach((nome) => {
        fermate.set(nome, (fermate.get(nome) || 0) + 1);
      });
    }
  }
  return {
    iscritti: iscritti,
    letti: letti,
    campione: letti < iscritti,
    conPromemoria: conPromemoria,
    promemoria: promemoria,
    consegne: consegne,
    conErrori: conErrori,
    senzaInvii: senzaInvii,
    nuovi7: nuovi7,
    nuovi30: nuovi30,
    ultimoInvio: ultimoInvio,
    linee: topPreferiti(linee),
    fermate: topPreferiti(fermate),
    giorni: Object.keys(giorni).map((giorno) => ({ giorno: giorno, n: giorni[giorno] }))
  };
}

/** Statistiche del dataset pubblicato: conteggi e date, non stime. */
async function statisticheDati(env) {
  const [versione, salute, avvisi, notizie, accessibilita, live, servizi] = await Promise.all([
    jsonApp(env, 'data/versione.json'),
    jsonApp(env, 'data/salute-dati.json'),
    jsonApp(env, 'data/avvisi.json'),
    jsonApp(env, 'data/notizie.json'),
    jsonApp(env, 'data/accessibilita.json'),
    jsonApp(env, 'data/accessibilita-live.json'),
    jsonApp(env, 'data/servizi-speciali.json')
  ]);
  const conteggi = versione && versione.conteggi && typeof versione.conteggi === 'object'
    ? versione.conteggi : {};
  const elencoServizi = servizi && Array.isArray(servizi.servizi) ? servizi.servizi : [];
  const mmgg = giornoLocale(Date.now()).slice(5, 10);
  const attivi = elencoServizi.filter((voce) => voce && voce.enabled !== false &&
    dentroFinestra(voce.window, mmgg)).length;
  const fermateAccess = accessibilita && Array.isArray(accessibilita.fermate)
    ? accessibilita.fermate : [];
  const noti = fermateAccess.filter((voce) => voce && voce.livello && voce.livello !== 'sconosciuto').length;
  const file = versione && versione.file && typeof versione.file === 'object'
    ? Object.keys(versione.file) : [];
  const byte = file.reduce((somma, nome) => somma + (Number(versione.file[nome].byte) || 0), 0);
  const data = versione && versione.data ? String(versione.data) : null;
  const giorni = data ? Math.max(0, Math.floor((Date.now() - new Date(data + 'T12:00:00Z').getTime()) / GIORNO)) : null;
  return {
    data: data,
    giorni: Number.isFinite(giorni) ? giorni : null,
    versione: versione && versione.versione ? String(versione.versione) : null,
    conteggi: {
      fermate: Number(conteggi.fermate) || 0,
      linee: Number(conteggi.linee) || 0,
      corse: Number(conteggi.corse) || 0,
      servizi: Number(conteggi.servizi) || 0,
      forme: Number(conteggi.forme) || 0,
      indirizzi: Number(conteggi.indirizzi) || 0
    },
    file: { totale: file.length, byte: byte },
    avvisi: { totale: avvisi && Array.isArray(avvisi.avvisi) ? avvisi.avvisi.length : 0, aggiornato: avvisi && avvisi.aggiornato || null },
    notizie: { totale: notizie && Array.isArray(notizie.notizie) ? notizie.notizie.length : 0, aggiornato: notizie && notizie.aggiornato || null },
    accessibilita: { totale: fermateAccess.length, noti: noti, sconosciuti: fermateAccess.length - noti },
    accessibilitaLive: { totale: live && Array.isArray(live.stati) ? live.stati.length : 0, aggiornato: live && live.aggiornato || null },
    serviziSpeciali: {
      totale: elencoServizi.length,
      attivi: attivi,
      aggiornato: servizi && servizi.aggiornato || null
    },
    salute: {
      differenze: Number(salute && salute.differenze) || 0,
      lineeSenzaCorse: salute && Array.isArray(salute.lineeSenzaCorse) ? salute.lineeSenzaCorse.length : 0,
      lineeGtfsAssenti: salute && Array.isArray(salute.lineeGtfsAssenti) ? salute.lineeGtfsAssenti.length : 0
    }
  };
}

async function leggiNotifiche(env) {
  const salvato = await env.PUSH_KV.get(NOTIFICHE_KEY, 'json');
  return Array.isArray(salvato) ? salvato.filter((voce) => voce && typeof voce === 'object') : [];
}

async function aggiungiNotifica(env, voce) {
  const elenco = await leggiNotifiche(env);
  elenco.unshift(voce);
  await env.PUSH_KV.put(NOTIFICHE_KEY, JSON.stringify(elenco.slice(0, NOTIFICHE_MAX)));
}

function normalizzaServizi(elenco) {
  if (!Array.isArray(elenco) || elenco.length > 60) return null;
  const visti = new Set();
  const servizi = [];
  for (const voce of elenco) { // eslint-disable-line no-restricted-syntax
    if (!voce || typeof voce !== 'object') return null;
    const id = String(voce.id == null ? '' : voce.id).trim();
    if (!/^[a-z0-9][a-z0-9-]{0,31}$/.test(id) || visti.has(id)) return null;
    visti.add(id);
    const nome = String(voce.name == null ? '' : voce.name).trim();
    if (!nome) return null;
    const finestra = voce.window && typeof voce.window === 'object' ? voce.window : {};
    const from = String(finestra.from == null ? '' : finestra.from);
    const to = String(finestra.to == null ? '' : finestra.to);
    if (!dataMMGG(from) || !dataMMGG(to)) return null;
    const stops = voce.stops === 'all'
      ? 'all'
      : (Array.isArray(voce.stops) ? voce.stops.map((fermata) => String(fermata).trim()).filter(Boolean).slice(0, 500) : null);
    if (!stops) return null;
    const destination = String(voce.destination == null ? '' : voce.destination).trim().slice(0, 80);
    const origin = String(voce.origin == null ? '' : voce.origin).trim().slice(0, 80);
    const originStop = String(voce.originStop == null ? '' : voce.originStop).trim().slice(0, 24);
    const keywords = Array.isArray(voce.keywords)
      ? Array.from(new Set(voce.keywords.map((parola) => String(parola).trim().slice(0, 24)).filter(Boolean))).slice(0, 12)
      : [];
    let destinationStop = null;
    if (voce.destinationStop && typeof voce.destinationStop === 'object') {
      const fermata = voce.destinationStop;
      const idFermata = String(fermata.id == null ? '' : fermata.id).trim();
      const nomeFermata = String(fermata.nome == null ? '' : fermata.nome).trim();
      const lat = Number(fermata.lat);
      const lon = Number(fermata.lon);
      if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/.test(idFermata) || !nomeFermata ||
          !Number.isFinite(lat) || !Number.isFinite(lon) ||
          lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;
      destinationStop = {
        id: idFermata,
        nome: nomeFermata.slice(0, 80),
        tipo: ['bus', 'treno', 'entrambi'].indexOf(fermata.tipo) !== -1 ? fermata.tipo : 'bus',
        zona: String(fermata.zona == null ? '' : fermata.zona).trim().slice(0, 8),
        lat: lat,
        lon: lon,
        indirizzo: String(fermata.indirizzo == null ? '' : fermata.indirizzo).trim().slice(0, 120),
        speciale: true
      };
    }
    const runs = (Array.isArray(voce.runs) ? voce.runs : [])
      .filter((corsa) => corsa && /^\d{2}-\d{2}T\d{2}:\d{2}$/.test(String(corsa.departure || '')))
      .slice(0, 12)
      .map((corsa) => {
        const pulita = { departure: String(corsa.departure) };
        if (corsa.note) pulita.note = String(corsa.note).slice(0, 80);
        if (corsa.arrivo) pulita.arrivo = String(corsa.arrivo).slice(0, 5);
        return pulita;
      });
    servizi.push(Object.assign({}, voce, {
      id: id,
      enabled: voce.enabled === true,
      name: nome.slice(0, 60),
      color: /^#[0-9A-Fa-f]{6}$/.test(String(voce.color)) ? String(voce.color) : '#C1121F',
      badge: String(voce.badge || nome.charAt(0)).slice(0, 2),
      window: { from: from, to: to },
      stops: stops,
      destination: destination,
      origin: origin,
      originStop: originStop,
      destinationStop: destinationStop,
      keywords: keywords,
      runs: runs,
      note: String(voce.note == null ? '' : voce.note).slice(0, 220)
    }));
  }
  return servizi;
}

function vapidDi(env) {
  if (!env.VAPID_PRIVATE_JWK || !env.VAPID_PUBLIC || !env.VAPID_SUBJECT) return null;
  let chiave;
  try {
    chiave = JSON.parse(env.VAPID_PRIVATE_JWK);
  } catch (errore) {
    return null;
  }
  return { chiavePrivata: chiave, chiavePubblica: env.VAPID_PUBLIC, soggetto: env.VAPID_SUBJECT };
}

/** Minuti dopo la mezzanotte di Bologna: il cron gira in UTC. */
function minutiLocali(ms) {
  try {
    const parti = new Intl.DateTimeFormat('it-IT', {
      timeZone: 'Europe/Rome',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    }).formatToParts(new Date(ms));
    const ora = Number((parti.find((parte) => parte.type === 'hour') || {}).value) % 24;
    const minuto = Number((parti.find((parte) => parte.type === 'minute') || {}).value);
    if (Number.isFinite(ora) && Number.isFinite(minuto)) return ora * 60 + minuto;
  } catch (errore) { /* si usa l'ora UTC, come prima di Intl */ }
  // Cloudflare esegue in UTC: l'ora locale di Bologna è UTC+1 (ora solare).
  const data = new Date(ms);
  return ((data.getUTCHours() + 1) % 24) * 60 + data.getUTCMinutes();
}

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

function inSilenzio(ms, tag, silenzio) {
  const categoria = String(tag || '');
  // Ultima corsa e promemoria feriale sono a un'ora scelta: si rispettano.
  if (categoria.indexOf('ultima') === 0 || categoria.indexOf('feriale') === 0) return false;
  const scelte = normalizzaSilenzio(silenzio);
  const da = minutiDaOrario(scelte.da);
  const a = minutiDaOrario(scelte.a);
  // Una fascia vuota equivale a silenzio spento.
  if (da === a) return false;
  const ora = minutiLocali(ms);
  return da < a ? ora >= da && ora < a : ora >= da || ora < a;
}

function troppoTaffrico(richiesta) {
  const ip = richiesta.headers.get('cf-connecting-ip') || 'locale';
  const adesso = Date.now();
  const voce = contatori.get(ip);
  if (!voce || adesso - voce.inizio > FINESTRA_LIMITE) {
    contatori.set(ip, { inizio: adesso, n: 1 });
    // La memoria è dell'isolate: se cresce troppo si riparte, non è un registro.
    if (contatori.size > 5000) contatori.clear();
    return false;
  }
  voce.n += 1;
  return voce.n > LIMITE_RICHIESTE;
}

function normalizzaPreferiti(preferiti) {
  const linee = Array.isArray(preferiti && preferiti.linee)
    ? Array.from(new Set(preferiti.linee.map((voce) => String(voce).trim().toUpperCase())
      .filter((voce) => /^[A-Z0-9]{1,5}$/.test(voce)))).slice(0, 24)
    : [];
  const fermate = Array.isArray(preferiti && preferiti.fermate)
    ? Array.from(new Set(preferiti.fermate.map((voce) => String(voce).trim())
      .filter(Boolean))).slice(0, 24)
    : [];
  return { linee: linee, fermate: fermate };
}

function normalizzaPromemoria(elenco) {
  if (!Array.isArray(elenco)) return [];
  const tipi = new Set([
    'ritardo', 'guardia-uscita', 'guardia-cambio', 'guardia-cancellazione',
    'guardia-ritardo'
  ]);
  return elenco
    .filter((voce) => voce && Number.isFinite(Number(voce.quando)) && String(voce.titolo || ''))
    .slice(0, LIMITE_PROMEMORIA)
    .map((voce) => ({
      id: String(voce.id || 'p' + Number(voce.quando)).slice(0, 64),
      quando: Number(voce.quando),
      titolo: String(voce.titolo).slice(0, 120),
      corpo: String(voce.corpo || '').slice(0, 220),
      fermata: String(voce.fermata || '').slice(0, 24),
      // Stesso tag della notifica locale: se arrivano tutte e due, la seconda
      // sostituisce la prima invece di lasciare due avvisi uguali.
      tag: String(voce.tag || '').slice(0, 48),
      // I controlli live hanno un tipo; gli altri promemoria restano com'erano
      // e il Worker li spedisce alla data indicata.
      tipo: tipi.has(String(voce.tipo || '')) ? String(voce.tipo) : '',
      tipoCorsa: voce.tipoCorsa === 'treno' ? 'treno' : 'bus',
      linea: String(voce.linea || '').slice(0, 8),
      partenza: Number.isFinite(Number(voce.partenza)) ? Number(voce.partenza) : null,
      arrivo: Number.isFinite(Number(voce.arrivo)) ? Number(voce.arrivo) : null,
      giorno: /^\d{4}-\d{2}-\d{2}$/.test(String(voce.giorno || '')) ? String(voce.giorno) : '',
      luogo: String(voce.luogo || '').slice(0, 60),
      a: String(voce.a || '').slice(0, 24),
      capolinea: String(voce.capolinea || '').slice(0, 24),
      inizioCorsa: voce.inizioCorsa != null && Number.isFinite(Number(voce.inizioCorsa))
        ? Number(voce.inizioCorsa) : null,
      corsaId: String(voce.corsaId || '').slice(0, 120),
      buffer: Number.isFinite(Number(voce.buffer)) ? Math.max(0, Number(voce.buffer)) : null,
      minimo: Number.isFinite(Number(voce.minimo)) ? Math.max(30, Number(voce.minimo)) : null,
      prossimaLinea: String(voce.prossimaLinea || '').slice(0, 8),
      alternativa: String(voce.alternativa || '').slice(0, 120),
      sessione: String(voce.sessione || '').slice(0, 64),
      evento: String(voce.evento || voce.tag || '').slice(0, 64),
      indice: Number.isInteger(Number(voce.indice)) ? Number(voce.indice) : null
    }))
    .sort((a, b) => a.quando - b.quando);
}

function sottoscrizioneValida(sottoscrizione) {
  return !!(
    sottoscrizione &&
    typeof sottoscrizione.endpoint === 'string' &&
    sottoscrizione.endpoint.indexOf('https://') === 0 &&
    sottoscrizione.keys &&
    sottoscrizione.keys.p256dh &&
    sottoscrizione.keys.auth
  );
}

async function leggi(env, id) {
  const salvato = await env.PUSH_KV.get('sub:' + id, 'json');
  return salvato && sottoscrizioneValida(salvato.sottoscrizione) ? salvato : null;
}

async function scrivi(env, id, record) {
  record.aggiornato = Date.now();
  await env.PUSH_KV.put('sub:' + id, JSON.stringify(record));
}

/**
 * L'indice delle scadenze: `{ id: prossimaScadenzaMs }`. Una chiave sola,
 * quindi una lettura per giro di cron invece di una `list` (che sul piano
 * gratuito si esaurisce: 1.000 al giorno contro 1.440 giri).
 */
async function leggiIndice(env) {
  const salvato = await env.PUSH_KV.get(INDICE, 'json');
  return salvato && typeof salvato === 'object' && !Array.isArray(salvato) ? salvato : {};
}

async function scriviIndice(env, indice) {
  await env.PUSH_KV.put(INDICE, JSON.stringify(indice));
}

function prossimaScadenza(record) {
  let minore = null;
  const considera = (voce, campo) => {
    const quando = Number(voce && voce[campo]);
    if (!Number.isFinite(quando)) return;
    if (minore == null || quando < minore) minore = quando;
  };
  (Array.isArray(record && record.promemoria) ? record.promemoria : [])
    .forEach((voce) => considera(voce, 'quando'));
  (Array.isArray(record && record.outbox) ? record.outbox : [])
    .forEach((voce) => considera(voce, 'riprovaA'));
  // Number(null) è 0: senza il controllo esplicito un record senza avvisi
  // resterebbe "scaduto" per sempre e il cron lo leggerebbe ogni minuto.
  const avvisi = record && record.prossimoAvvisi != null
    ? Number(record.prossimoAvvisi) : NaN;
  if (Number.isFinite(avvisi) && avvisi > 0 && (minore == null || avvisi < minore)) minore = avvisi;
  return minore;
}

/** Copia un promemoria fallito nell'outbox, con il prossimo tentativo. */
function preparaOutbox(voce, tentativi, errore, adesso) {
  if (tentativi >= OUTBOX_MAX_TENTATIVI) return null;
  const indice = Math.min(Math.max(0, tentativi - 1), OUTBOX_ATTESE.length - 1);
  return Object.assign({}, voce, {
    tentativi: tentativi,
    riprovaA: adesso + OUTBOX_ATTESE[indice] * 1000,
    ultimoErrore: String(errore || 'rete').slice(0, 40)
  });
}

// Giorno locale di Bologna: un controllo rimasto in coda non deve parlare di
// un bus di ieri solo perché il cron è passato dopo mezzanotte.
function giornoLocale(ms) {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Rome',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date(ms));
  } catch (errore) {
    const data = new Date(ms);
    return data.getUTCFullYear() + '-' +
      String(data.getUTCMonth() + 1).padStart(2, '0') + '-' +
      String(data.getUTCDate()).padStart(2, '0');
  }
}

async function testoHellobus(voce) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const url = HELLOBUS + '?fermata=' + encodeURIComponent(voce.fermata) +
      '&linea=' + encodeURIComponent(voce.linea) +
      '&oraHHMM=' + encodeURIComponent(orarioDaSecondi(voce.partenza));
    const risposta = await fetch(url, { signal: controller.signal });
    if (!risposta.ok) return null;
    return await risposta.text();
  } catch (errore) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function jsonEsterno(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const risposta = await fetch(url, { signal: controller.signal });
    if (!risposta.ok) return null;
    return await risposta.json();
  } catch (errore) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function originiApp(env) {
  return String(env && env.ORIGIN || '')
    .split(',')
    .map((voce) => voce.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

async function jsonApp(env, file) {
  const basi = originiApp(env);
  if (!basi.length) return null;
  const adesso = Date.now();
  const percorso = String(file).replace(/^\/+/, '');
  for (const base of basi) { // eslint-disable-line no-restricted-syntax
    const url = base + '/' + percorso;
    const salvato = cacheEsterne.get(url);
    if (salvato && adesso - salvato.ts < 6 * 3600 * 1000) return salvato.dati;
    const dati = await jsonEsterno(url);
    if (dati != null) {
      cacheEsterne.set(url, { ts: adesso, dati: dati });
      return dati;
    }
  }
  return null;
}

async function feedConCache(url, durata) {
  const adesso = Date.now();
  const salvato = cacheEsterne.get(url);
  if (salvato && adesso - salvato.ts < durata) return salvato.dati;
  const dati = await jsonEsterno(url);
  if (dati != null) cacheEsterne.set(url, { ts: adesso, dati: dati });
  return dati;
}

function testoBreve(valore, massimo) {
  const pulito = String(valore == null ? '' : valore).replace(/\s+/g, ' ').trim();
  return pulito ? pulito.slice(0, massimo) : '';
}

/** Categoria ViaggiaTreno, ricavata anche da «FR 8806» quando manca il campo. */
function categoriaViaggiaTreno(voce) {
  if (!voce || typeof voce !== 'object') return '';
  let categoria = testoBreve(voce.categoria, 12) || testoBreve(voce.categoriaDescrizione, 12);
  if (!categoria) {
    const sigla = testoBreve(voce.compNumeroTreno, 16).split(' ')[0] || '';
    categoria = /^[A-Za-z]+$/.test(sigla) ? sigla : '';
  }
  return categoria.toUpperCase();
}

// Le linee SFM dell'app (S1A, S2A, ...) viaggiano come regionali per ViaggiaTreno.
function lineaCompatibileViaggiaTreno(linea, categoria) {
  if (!linea || !categoria) return true;
  if (linea === categoria) return true;
  if (/^S\d+[A-Z]?$/.test(linea)) {
    return categoria === 'REG' || categoria === 'SFM' || categoria === 'R';
  }
  return false;
}

/** Una partenza ViaggiaTreno ridotta ai soli campi che l'app mostra. */
function normalizzaTrenoViaggiaTreno(voce) {
  if (!voce || typeof voce !== 'object') return null;
  const orario = Number(voce.orarioPartenza);
  if (!Number.isFinite(orario) || orario <= 0) return null;
  const destinazione = testoBreve(voce.destinazione, 80);
  if (!destinazione) return null;
  const ritardo = Number(voce.ritardo);
  const categoria = categoriaViaggiaTreno(voce) || 'Treno';
  return {
    categoria: categoria.toUpperCase(),
    destinazione: destinazione,
    orario: Math.round(orario),
    ritardo: Number.isFinite(ritardo) && ritardo > 0 ? Math.min(600, Math.round(ritardo)) : 0,
    cancellato: Number(voce.provvedimento) === 1
  };
}

// Tabellone grezzo delle partenze: serve sia a /treni-stazione (normalizzato)
// sia a /treni-corsa, che deve leggere codOrigine e dataPartenzaTreno.
async function partenzeViaggiaTreno(codice, istante) {
  const adesso = istante || Date.now();
  const salvato = cachePartenze.get(codice);
  if (salvato && adesso - salvato.ts < TRENI_CACHE_MS) return salvato.elenco;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    // La data nel formato di Java ("Sat Dec 19 2026 ... GMT+0000 (...)")
    // è quella che ViaggiaTreno accetta; l'epoch in millisecondi dà 400.
    const url = VIAGGIATRENO_PARTENZE + '/' + codice + '/' +
      encodeURIComponent(new Date(adesso).toString());
    const risposta = await fetch(url, {
      signal: controller.signal,
      headers: VIAGGIATRENO_HEADERS
    });
    if (risposta.status === 204) {
      statoUltimoViaggiaTreno = 200;
      if (cachePartenze.size > 200) cachePartenze.clear();
      cachePartenze.set(codice, { ts: adesso, elenco: [] });
      return [];
    }
    if (!risposta.ok) {
      statoUltimoViaggiaTreno = risposta.status;
      return null;
    }
    const dati = await risposta.json();
    if (!Array.isArray(dati)) return null;
    statoUltimoViaggiaTreno = 200;
    if (cachePartenze.size > 200) cachePartenze.clear();
    cachePartenze.set(codice, { ts: adesso, elenco: dati });
    return dati;
  } catch (errore) {
    statoUltimoViaggiaTreno = -1;
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function treniamoJson(url) {
  const adesso = Date.now();
  const salvato = cacheTreniamo.get(url);
  if (salvato && adesso - salvato.ts < TRENI_CACHE_MS) return salvato.dati;
  if (treniamoInCorso.has(url)) return treniamoInCorso.get(url);
  const richiesta = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const risposta = await fetch(url, {
        signal: controller.signal,
        headers: { 'user-agent': VIAGGIATRENO_UA, 'accept': 'application/json' }
      });
      if (!risposta.ok) return null;
      const dati = await risposta.json();
      if (!dati || typeof dati !== 'object') return null;
      if (cacheTreniamo.size > 200) cacheTreniamo.clear();
      cacheTreniamo.set(url, { ts: Date.now(), dati: dati });
      return dati;
    } catch (errore) {
      return null;
    } finally {
      clearTimeout(timer);
    }
  })();
  treniamoInCorso.set(url, richiesta);
  try {
    return await richiesta;
  } finally {
    treniamoInCorso.delete(url);
  }
}

async function treniStazioneTreniamo(codice) {
  const dati = await treniamoJson(TRENIAMO_API + '/stations/' + codice + '/departures?limit=50');
  if (!dati || !Array.isArray(dati.departures)) return null;
  return dati.departures.map((voce) => {
    if (!voce || typeof voce !== 'object' || !voce.train) return null;
    const orarioPartenza = Date.parse(voce.scheduled);
    if (!Number.isFinite(orarioPartenza)) return null;
    return normalizzaTrenoViaggiaTreno({
      categoria: voce.train.category || voce.train.type,
      destinazione: voce.destination,
      orarioPartenza: orarioPartenza,
      ritardo: voce.delay,
      provvedimento: /cancel|soppress/i.test(String(voce.status || '')) ? 1 : 0
    });
  }).filter(Boolean);
}

async function treniStazioneViaggiaTreno(codice) {
  const adesso = Date.now();
  const salvato = cacheTreni.get(codice);
  if (salvato && adesso - salvato.ts < TRENI_CACHE_MS) return { treni: salvato.treni };
  const dati = await partenzeViaggiaTreno(codice, adesso);
  if (!dati) {
    if (statoUltimoViaggiaTreno === 403) {
      const treni = await treniStazioneTreniamo(codice);
      if (treni) {
        if (cacheTreni.size > 200) cacheTreni.clear();
        cacheTreni.set(codice, { ts: adesso, treni: treni });
        return { treni: treni };
      }
    }
    return null;
  }
  const treni = dati.map(normalizzaTrenoViaggiaTreno).filter(Boolean);
  if (cacheTreni.size > 200) cacheTreni.clear();
  cacheTreni.set(codice, { ts: adesso, treni: treni });
  return { treni: treni };
}

/** Mezzanotte a Roma (epoch ms) della data di un orario ViaggiaTreno. */
function mezzanotteRoma(valore) {
  const n = Number(valore);
  if (!Number.isFinite(n) || n <= 0) return null;
  try {
    const parti = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date(n)).forEach((parte) => {
      if (parte.type !== 'literal') parti[parte.type] = parte.value;
    });
    const mezzUtc = Date.UTC(Number(parti.year), Number(parti.month) - 1, Number(parti.day));
    const scartoRoma = (istante) => {
      const p = {};
      new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
      }).formatToParts(new Date(istante)).forEach((parte) => {
        if (parte.type !== 'literal') p[parte.type] = parte.value;
      });
      const comeUtc = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day),
        Number(p.hour) % 24, Number(p.minute), Number(p.second));
      return comeUtc - istante;
    };
    let mezzanotte = mezzUtc - scartoRoma(mezzUtc);
    mezzanotte = mezzUtc - scartoRoma(mezzanotte);
    return mezzanotte;
  } catch (errore) {
    return null;
  }
}

function numeroCinqueCifre(valore) {
  const trovato = /(\d{5})/.exec(String(valore == null ? '' : valore));
  return trovato ? trovato[1] : null;
}

/** Secondi del giorno a Roma da un timestamp ViaggiaTreno (epoch ms). */
function secondiViaggiaTreno(valore) {
  const n = Number(valore);
  if (!Number.isFinite(n)) return null;
  return secondiLocali(n > 1e11 ? n / 1000 : n);
}

/**
 * Riduce andamentoTreno di ViaggiaTreno alla forma usata da treni-live.js.
 * Gli orari teorici sono epoch ms; i ritardi ViaggiaTreno sono minuti.
 */
function normalizzaCorsaViaggiaTreno(dati) {
  if (!dati || typeof dati !== 'object') return null;
  const numero = String(dati.numeroTreno != null ? dati.numeroTreno : (dati.compNumeroTreno || ''))
    .replace(/[^0-9]/g, '') || null;
  const cancellata = Number(dati.provvedimento) === 1;
  const minutiValidi = (valore) => {
    if (valore == null || valore === '') return null;
    const n = Number(valore);
    return Number.isFinite(n) ? Math.max(0, Math.round(n * 60)) : null;
  };
  const fermate = (Array.isArray(dati.fermate) ? dati.fermate : []).map((fermata) => {
    if (!fermata || typeof fermata !== 'object') return null;
    const rf = numeroCinqueCifre(fermata.id != null ? fermata.id : fermata.codiceStazione);
    if (!rf) return null;
    const arrivoMs = fermata.arrivo_teorico != null ? fermata.arrivo_teorico : fermata.arrivoTeorico;
    const partenzaMs = fermata.partenza_teorica != null ? fermata.partenza_teorica : fermata.partenzaTeorica;
    const arrivo = arrivoMs != null ? secondiViaggiaTreno(arrivoMs) : null;
    const partenza = partenzaMs != null ? secondiViaggiaTreno(partenzaMs) : null;
    const orario = partenza != null ? partenza : arrivo;
    if (orario == null) return null;
    const minutiArrivo = minutiValidi(fermata.ritardoArrivo);
    const minutiPartenza = minutiValidi(fermata.ritardoPartenza);
    const ritardoArrivo = minutiArrivo != null ? minutiArrivo : (minutiPartenza != null ? minutiPartenza : 0);
    const ritardoPartenza = minutiPartenza != null ? minutiPartenza : ritardoArrivo;
    return {
      rf: rf,
      orario: orario,
      orarioArrivo: arrivo,
      ritardoArrivo: Math.min(600 * 60, ritardoArrivo),
      ritardoPartenza: Math.min(600 * 60, ritardoPartenza),
      cancellata: cancellata
    };
  }).filter(Boolean);
  if (fermate.length < 2 && !cancellata) return null;
  return {
    id: numero || 'viaggiatreno',
    numero: numero,
    fermate: fermate,
    cancellata: cancellata
  };
}

async function treniCorsaViaggiaTreno(parametri) {
  const da = parametri && parametri.da;
  const partenza = Number(parametri && parametri.partenza);
  const linea = testoBreve(parametri && parametri.linea, 12).toUpperCase();
  const numeroRichiesto = String((parametri && parametri.numero) || '').replace(/[^0-9]/g, '');
  const adesso = Date.now();
  const chiave = da + '|' + numeroRichiesto + '|' +
    (Number.isFinite(partenza) ? partenza : '') + '|' + linea;
  const salvato = cacheCorse.get(chiave);
  if (salvato && adesso - salvato.ts < TRENI_CACHE_MS) return { corsa: salvato.corsa };
  const salva = (corsa) => {
    if (cacheCorse.size > 300) cacheCorse.clear();
    cacheCorse.set(chiave, { ts: adesso, corsa: corsa });
    return { corsa: corsa };
  };
  try {
    const elenco = await partenzeViaggiaTreno(da, adesso);
    if (!elenco) return null;
    // andamentoTreno vuole l'origine della corsa e l'epoch a mezzanotte della
    // data di partenza, non la stazione di salita né la data come testo.
    let migliore = null;
    elenco.forEach((voce) => {
      if (!voce || typeof voce !== 'object') return;
      const numeroVoce = String(voce.numeroTreno != null ? voce.numeroTreno : (voce.compNumeroTreno || ''))
        .replace(/[^0-9]/g, '');
      if (!numeroVoce) return;
      if (numeroRichiesto && numeroVoce !== numeroRichiesto) return;
      const orario = secondiViaggiaTreno(voce.orarioPartenza);
      const categoria = categoriaViaggiaTreno(voce);
      if (!numeroRichiesto) {
        if (orario == null) return;
        if (!lineaCompatibileViaggiaTreno(linea, categoria)) return;
        if (Number.isFinite(partenza) && distanzaOraria(orario, partenza) > 180) return;
      }
      const scarto = Number.isFinite(partenza) && orario != null
        ? distanzaOraria(orario, partenza) : 0;
      if (!migliore || scarto < migliore.scarto ||
        (scarto === migliore.scarto && linea && categoria === linea && migliore.categoria !== linea)) {
        migliore = { voce: voce, numero: numeroVoce, scarto: scarto, categoria: categoria };
      }
    });
    if (!migliore) return salva(null);
    const voce = migliore.voce;
    const codiceOrigine = String(voce.codOrigine || '').trim();
    const origine = /^S\d{5}$/.test(codiceOrigine)
      ? codiceOrigine
      : (numeroCinqueCifre(codiceOrigine) ? 'S' + numeroCinqueCifre(codiceOrigine) : da);
    const dataPartenzaTreno = Number(voce.dataPartenzaTreno);
    const dataPartenza = Number.isFinite(dataPartenzaTreno) && dataPartenzaTreno > 0
      ? dataPartenzaTreno : mezzanotteRoma(voce.orarioPartenza);
    if (!dataPartenza) return salva(null);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const urlAndamento = VIAGGIATRENO_ANDAMENTO + '/' + origine + '/' +
        encodeURIComponent(migliore.numero) + '/' + encodeURIComponent(String(dataPartenza));
      const risposta = await fetch(urlAndamento, {
        signal: controller.signal,
        headers: VIAGGIATRENO_HEADERS
      });
      if (risposta.status === 204) return salva(null);
      if (!risposta.ok) return null;
      const dati = await risposta.json();
      return salva(normalizzaCorsaViaggiaTreno(dati));
    } finally {
      clearTimeout(timer);
    }
  } catch (errore) {
    return null;
  }
}

function rigaTreniamo(valore) {
  if (!valore || typeof valore !== 'object' || !valore.train) return null;
  const numero = String(valore.train.number || '').replace(/[^0-9]/g, '');
  if (!numero) return null;
  const scheduledMs = Date.parse(valore.scheduled);
  if (!Number.isFinite(scheduledMs)) return null;
  const orario = secondiViaggiaTreno(scheduledMs);
  if (orario == null) return null;
  const minuti = valore.delay != null && valore.delay !== '' ? Number(valore.delay) : null;
  const delay = minuti != null && Number.isFinite(minuti)
    ? Math.min(600 * 60, Math.max(0, Math.round(minuti * 60))) : 0;
  const status = String(valore.status || '').toLowerCase();
  return {
    numero: numero,
    scheduledMs: scheduledMs,
    orario: orario,
    categoria: testoBreve(valore.train.category || valore.train.type, 12).toUpperCase(),
    delay: delay,
    cancellata: /cancel|soppress/.test(status),
    destinationId: /^S\d{5}$/.test(String(valore.destinationId || ''))
      ? String(valore.destinationId) : null
  };
}

async function treniCorsaTreniamo(parametri) {
  const da = parametri && parametri.da;
  const arrivoRichiesto = parametri && /^S\d{5}$/.test(String(parametri.arrivo || ''))
    ? String(parametri.arrivo) : null;
  const rfDa = numeroCinqueCifre(da);
  if (!rfDa) return { corsa: null };
  const partenza = Number(parametri && parametri.partenza);
  const linea = testoBreve(parametri && parametri.linea, 12).toUpperCase();
  const numeroRichiesto = String((parametri && parametri.numero) || '').replace(/[^0-9]/g, '');
  const adesso = Date.now();
  const chiave = 'treniamo|' + da + '|' + arrivoRichiesto + '|' + numeroRichiesto + '|' +
    (Number.isFinite(partenza) ? partenza : '') + '|' + linea;
  const salvato = cacheCorse.get(chiave);
  if (salvato && adesso - salvato.ts < TRENI_CACHE_MS) return { corsa: salvato.corsa };
  const salva = (corsa) => {
    if (cacheCorse.size > 300) cacheCorse.clear();
    cacheCorse.set(chiave, { ts: adesso, corsa: corsa });
    return { corsa: corsa };
  };
  const datiPartenze = await treniamoJson(TRENIAMO_API + '/stations/' + da + '/departures?limit=50');
  if (!datiPartenze || !Array.isArray(datiPartenze.departures)) return null;
  const candidati = datiPartenze.departures.map(rigaTreniamo).filter(Boolean)
    .filter((voce) => {
      if (numeroRichiesto) return voce.numero === numeroRichiesto;
      if (!lineaCompatibileViaggiaTreno(linea, voce.categoria)) return false;
      return !Number.isFinite(partenza) || distanzaOraria(voce.orario, partenza) <= 180;
    })
    .map((voce) => Object.assign({}, voce, {
      scarto: Number.isFinite(partenza) ? distanzaOraria(voce.orario, partenza) : 0
    }))
    .sort((a, b) => a.scarto - b.scarto);
  if (!candidati.length) return salva(null);
  // Senza arrivo esplicito (chiamata manuale) si usa il capolinea del treno.
  let arrivo = arrivoRichiesto;
  if (!arrivo) {
    const conDestinazione = candidati.find((voce) => voce.destinationId && voce.destinationId !== da);
    if (!conDestinazione) return salva(null);
    arrivo = conDestinazione.destinationId;
  }
  const rfA = numeroCinqueCifre(arrivo);
  if (!rfA || rfA === rfDa) return salva(null);
  const datiArrivi = await treniamoJson(TRENIAMO_API + '/stations/' + arrivo + '/arrivals?limit=50');
  if (!datiArrivi || !Array.isArray(datiArrivi.arrivals)) return null;
  const arrivi = datiArrivi.arrivals.map(rigaTreniamo).filter(Boolean);
  for (const dep of candidati) {
    const possibili = arrivi.filter((a) => a.numero === dep.numero &&
      a.scheduledMs >= dep.scheduledMs - 5 * 60 * 1000 &&
      a.scheduledMs <= dep.scheduledMs + 12 * 3600 * 1000)
      .sort((a, b) => a.scheduledMs - b.scheduledMs);
    const arr = possibili[0] || null;
    if (!arr && !dep.cancellata) continue;
    const cancellata = !!dep.cancellata || !!(arr && arr.cancellata);
    const fermate = [
      {
        rf: rfDa,
        orario: dep.orario,
        orarioArrivo: null,
        ritardoArrivo: 0,
        ritardoPartenza: dep.delay,
        cancellata: !!dep.cancellata
      },
      {
        rf: rfA,
        orario: arr ? arr.orario : dep.orario,
        orarioArrivo: arr ? arr.orario : null,
        ritardoArrivo: arr ? arr.delay : dep.delay,
        ritardoPartenza: arr ? arr.delay : dep.delay,
        cancellata: cancellata
      }
    ];
    return salva({ id: dep.numero, numero: dep.numero, fermate: fermate, cancellata: cancellata });
  }
  return salva(null);
}

function svuotaCache() {
  cacheEsterne.clear();
  cacheTreni.clear();
  cachePartenze.clear();
  cacheTreniamo.clear();
  treniamoInCorso.clear();
  cacheCorse.clear();
  statoUltimoViaggiaTreno = 0;
}

function chiaveLinea(nome) {
  return String(nome == null ? '' : nome)
    .toUpperCase()
    .replace(/\s+/g, '')
    .replace(/[^0-9A-Z]+$/g, '')
    .replace(/[A-Z]$/g, '');
}

/** Forma stabile del trip_id: BusOne cambia l'hash della variante nel feed. */
function baseCorsa(id) {
  return String(id || '').replace(/(\d+-\d+)-[0-9A-Z]+-\d+/g, '$1');
}

function normalizzaFermata(valore) {
  return String(valore == null ? '' : valore).trim().replace(/^[fb](?=\d)/i, '');
}

function distanzaOraria(a, b) {
  const d = Math.abs(a - b) % 86400;
  return d > 43200 ? 86400 - d : d;
}

/** Secondi del giorno a Bologna, anche quando il feed usa un timestamp epoch. */
function secondiLocali(valore) {
  const n = Number(valore);
  if (!Number.isFinite(n)) return null;
  if (n > 86400 * 2) {
    const data = new Date(n * 1000);
    try {
      const testo = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Rome',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).format(data);
      const parti = testo.split(':').map((parte) => Number(parte));
      return (parti[0] % 24) * 3600 + parti[1] * 60 + parti[2];
    } catch (errore) {
      return data.getUTCHours() * 3600 + data.getUTCMinutes() * 60 + data.getUTCSeconds();
    }
  }
  return ((Math.round(n) % 86400) + 86400) % 86400;
}

function oraStazione(stop) {
  return secondiLocali((stop.arrival && stop.arrival.time) ||
    (stop.departure && stop.departure.time));
}

/** «16:20:00» o «16:20» del feed TPER, non un timestamp. */
function secondiDaTesto(valore) {
  const trovato = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(String(valore == null ? '' : valore));
  if (!trovato) return null;
  return (Number(trovato[1]) % 24) * 3600 + Number(trovato[2]) * 60 +
    Number(trovato[3] || 0);
}

function giornoFeed(trip) {
  return String((trip && (trip.start_date || trip.startDate)) || '').replace(/[^0-9]/g, '');
}

function giornoCoerente(voce, trip) {
  const data = giornoFeed(trip);
  if (!data || !voce.giorno) return true;
  return data === String(voce.giorno).replace(/[^0-9]/g, '');
}

function haOrarioVicino(fermate, target, tolleranza) {
  if (target == null) return false;
  return fermate.some((stop) => {
    const quando = oraStazione(stop);
    return quando != null && distanzaOraria(quando, target) <= tolleranza;
  });
}

function ritardoDelloStop(stop, trip) {
  const valori = [
    stop.arrival && stop.arrival.delay,
    stop.departure && stop.departure.delay,
    trip && trip.delay
  ];
  for (const valore of valori) {
    if (valore != null && Number.isFinite(Number(valore))) return Number(valore);
  }
  return null;
}

async function lineeBusOne(env) {
  const dati = await jsonApp(env, 'data/busone-linee.json');
  return dati && dati.linee && typeof dati.linee === 'object' ? dati.linee : null;
}

async function mappaTreni(env) {
  const dati = await jsonApp(env, 'data/treni-rt.json');
  return dati && dati.fermate && typeof dati.fermate === 'object' ? dati.fermate : null;
}

async function indiceTreni(env) {
  const dati = await jsonApp(env, TRENI_INDICE);
  return dati && dati.corse && typeof dati.corse === 'object' ? dati : null;
}

/** Giorno YYYY-MM-DD su cui verificare il calendario del servizio. */
function dataGiornoIndice(giorno) {
  const trovato = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(giorno || ''));
  if (!trovato) return null;
  const data = new Date(Date.UTC(Number(trovato[1]), Number(trovato[2]) - 1, Number(trovato[3])));
  return Number.isNaN(data.getTime()) ? null : data;
}

/** Un servizio GTFS è attivo nel giorno della guardia? */
function servizioAttivoIndice(indice, numero, giorno) {
  const servizio = indice && indice.servizi && indice.servizi[numero];
  if (!Array.isArray(servizio)) return false;
  const data = dataGiornoIndice(giorno);
  // Senza un giorno valido non si scarta il candidato: la guardia esiste già
  // e il confronto su partenza, arrivo e coppia di stazioni resta stretto.
  if (!data) return true;
  const numeroGiorno = Number(String(giorno).replace(/-/g, ''));
  const settimana = (data.getUTCDay() + 6) % 7; // 0 = lunedì, come il GTFS
  let attivo = (Number(servizio[0]) & (1 << settimana)) !== 0 &&
    numeroGiorno >= Number(servizio[1]) && numeroGiorno <= Number(servizio[2]);
  const eccezioni = indice.eccezioni && indice.eccezioni[String(numeroGiorno)];
  if (eccezioni) {
    if (Array.isArray(eccezioni.a) && eccezioni.a.indexOf(numero) !== -1) attivo = true;
    if (Array.isArray(eccezioni.r) && eccezioni.r.indexOf(numero) !== -1) attivo = false;
  }
  return attivo;
}

/**
 * Ritrova il trip_id dalla coppia di stazioni e dagli orari programmati.
 * L'arrivo, quando presente, evita di scegliere un treno diverso partito
 * nello stesso minuto; senza arrivo si accetta solo un'ipotesi unica.
 */
function corsaDaIndice(indice, voce, da, a) {
  if (!indice || !indice.corse || !da || !a || !voce) return '';
  const elenco = indice.corse[da + '|' + a];
  if (!Array.isArray(elenco) || !elenco.length) return '';
  const partenza = Number(voce.partenza);
  if (!Number.isFinite(partenza)) return '';
  const arrivo = voce.arrivo != null && Number.isFinite(Number(voce.arrivo))
    ? Number(voce.arrivo) : null;
  const candidati = [];
  elenco.forEach((riga) => {
    if (!Array.isArray(riga) || riga.length < 4) return;
    const quando = Number(riga[0]);
    const fine = Number(riga[1]);
    const tripId = String(riga[2] || '');
    const servizio = Number(riga[3]);
    if (!Number.isFinite(quando) || !tripId) return;
    if (!servizioAttivoIndice(indice, servizio, voce.giorno)) return;
    const scarto = distanzaOraria(quando, partenza);
    if (scarto > TOLLERANZA_INDICE) return;
    const scartoArrivo = arrivo != null && Number.isFinite(fine)
      ? distanzaOraria(fine, arrivo) : null;
    if (scartoArrivo != null && scartoArrivo > TOLLERANZA_INDICE * 2) return;
    candidati.push({ tripId: tripId, scarto: scarto, scartoArrivo: scartoArrivo });
  });
  if (!candidati.length) return '';
  candidati.sort((a, b) => a.scarto - b.scarto ||
    (a.scartoArrivo == null ? 9999 : a.scartoArrivo) -
    (b.scartoArrivo == null ? 9999 : b.scartoArrivo));
  if (arrivo == null) {
    const unici = new Set(candidati.map((voce) => voce.tripId));
    if (unici.size > 1) return '';
  }
  return candidati[0].tripId;
}

async function datiBus(env) {
  const [feed, linee] = await Promise.all([
    feedConCache(TPER_FEED, 60000),
    lineeBusOne(env)
  ]);
  return { feed: feed, linee: linee };
}

async function cancellataBus(env, voce) {
  const { feed, linee } = await datiBus(env);
  if (!feed || !linee || voce.partenza == null) return false;
  const linea = chiaveLinea(voce.linea);
  const fermata = normalizzaFermata(voce.fermata);
  const capolinea = voce.capolinea ? normalizzaFermata(voce.capolinea) : '';
  const target = Number(voce.partenza);
  const inizio = voce.inizioCorsa == null ? null : Number(voce.inizioCorsa);
  if (!linea || !fermata || !Number.isFinite(target)) return false;
  const entita = Array.isArray(feed.entity) ? feed.entity : [];
  for (const voceFeed of entita) {
    const aggiornamento = voceFeed && voceFeed.trip_update;
    const trip = aggiornamento && aggiornamento.trip;
    if (!trip || chiaveLinea(linee[trip.route_id]) !== linea) continue;
    if (!giornoCoerente(voce, trip)) continue;
    const fermate = Array.isArray(aggiornamento.stop_time_update)
      ? aggiornamento.stop_time_update : [];
    // BusOne/TPER pubblica le corse cancellate come un trip_update senza
    // fermate, con start_time della prima fermata. L'app conserva proprio
    // quell'orario in `inizioCorsa`: senza questo ramo la cancellazione reale
    // non veniva mai riconosciuta.
    if (trip.schedule_relationship === 'CANCELED') {
      const partenzaCorsa = secondiDaTesto(trip.start_time);
      if (inizio != null && partenzaCorsa != null &&
        distanzaOraria(partenzaCorsa, inizio) <= 120) return true;
    }
    const ultima = fermate.length ? normalizzaFermata(fermate[fermate.length - 1].stop_id) : '';
    if (capolinea && ultima && ultima !== capolinea) continue;
    for (const stop of fermate) {
      if (normalizzaFermata(stop.stop_id) !== fermata) continue;
      const cancellata = trip.schedule_relationship === 'CANCELED' ||
        stop.schedule_relationship === 'CANCELED' ||
        stop.schedule_relationship === 'SKIPPED';
      if (!cancellata) continue;
      // Prima si identifica la corsa giusta con l'orario, poi si guarda se è
      // cancellata: sulla stessa linea passano più corse nella stessa fermata.
      const quando = oraStazione(stop);
      if (quando != null) {
        if (distanzaOraria(quando, target) <= 420) return true;
        continue;
      }
      // Anche la fermata cancellata può arrivare senza orario: in quel caso
      // basta una fermata vicina della stessa corsa per identificarla.
      if (haOrarioVicino(fermate, target, 1200)) return true;
    }
  }
  return false;
}

async function ritardoBusFeed(env, voce) {
  if (!voce || voce.partenza == null) return null;
  const { feed, linee } = await datiBus(env);
  if (!feed || !linee) return null;
  const linea = chiaveLinea(voce.linea);
  const fermata = normalizzaFermata(voce.fermata);
  const capolinea = voce.capolinea ? normalizzaFermata(voce.capolinea) : '';
  const target = Number(voce.partenza);
  if (!linea || !fermata || !Number.isFinite(target)) return null;
  let migliore = null;
  for (const voceFeed of (Array.isArray(feed.entity) ? feed.entity : [])) {
    const aggiornamento = voceFeed && voceFeed.trip_update;
    const trip = aggiornamento && aggiornamento.trip;
    if (!trip || trip.schedule_relationship === 'CANCELED') continue;
    if (chiaveLinea(linee[trip.route_id]) !== linea || !giornoCoerente(voce, trip)) continue;
    const fermate = Array.isArray(aggiornamento.stop_time_update)
      ? aggiornamento.stop_time_update : [];
    const ultima = fermate.length ? normalizzaFermata(fermate[fermate.length - 1].stop_id) : '';
    if (capolinea && ultima && ultima !== capolinea) continue;
    for (const stop of fermate) {
      if (normalizzaFermata(stop.stop_id) !== fermata) continue;
      const quando = oraStazione(stop);
      if (quando == null) continue;
      const distanza = distanzaOraria(quando, target);
      if (distanza > 420) continue;
      const ritardo = ritardoDelloStop(stop, trip);
      if (ritardo == null) continue;
      if (!migliore || distanza < migliore.distanza) {
        migliore = { distanza: distanza, ritardo: ritardo };
      }
    }
  }
  return migliore ? migliore.ritardo : null;
}

async function cancellataTreno(env, voce) {
  // L'indice serve solo quando l'app non ha già il trip_id live: evita di
  // scaricare il file statico per ogni controllo di una corsa già agganciata.
  const indiceInCorso = voce.a && !voce.corsaId ? indiceTreni(env) : Promise.resolve(null);
  const [feed, mappa, indice] = await Promise.all([
    feedConCache(TRENI_FEED, 60000),
    mappaTreni(env),
    indiceInCorso
  ]);
  if (!feed || !mappa || voce.partenza == null) return false;
  const da = mappa[voce.fermata] && mappa[voce.fermata].rf;
  const a = mappa[voce.a] && mappa[voce.a].rf;
  const target = Number(voce.partenza);
  if (!da || !Number.isFinite(target)) return false;
  const entita = Array.isArray(feed.entity) ? feed.entity : [];
  for (const voceFeed of entita) {
    const aggiornamento = voceFeed && voceFeed.tripUpdate;
    if (!aggiornamento) continue;
    const trip = aggiornamento.trip || {};
    if (!giornoCoerente(voce, trip)) continue;
    const fermate = Array.isArray(aggiornamento.stopTimeUpdate)
      ? aggiornamento.stopTimeUpdate : [];
    let partenza = -1;
    let arrivo = -1;
    fermate.forEach((stop, posizione) => {
      const rf = String(stop.stopId || '').split(':')[0];
      if (rf === da && partenza < 0) partenza = posizione;
      if (partenza >= 0 && a && rf === a && arrivo < 0) arrivo = posizione;
    });
    const corsaId = String(voce.corsaId || corsaDaIndice(indice, voce, da, a) || '');
    const corsaEsatta = !!corsaId && !!trip.tripId &&
      (String(trip.tripId) === corsaId || baseCorsa(trip.tripId) === baseCorsa(corsaId));
    // Se l'app ha riconosciuto il trip_id, una cancellazione totale non ha
    // bisogno di fermate: il feed Trenitalia le omette proprio in questo caso.
    if (corsaEsatta && trip.scheduleRelationship === 'CANCELED') return true;
    if (partenza < 0) continue;
    const stopPartenza = fermate[partenza];
    const stopArrivo = arrivo > partenza ? fermate[arrivo] : null;
    const cancellata = trip.scheduleRelationship === 'CANCELED' ||
      stopPartenza.scheduleRelationship === 'CANCELED' ||
      stopPartenza.scheduleRelationship === 'SKIPPED' ||
      (stopArrivo && (stopArrivo.scheduleRelationship === 'CANCELED' ||
        stopArrivo.scheduleRelationship === 'SKIPPED'));
    if (!cancellata) continue;
    if (corsaEsatta) return true;
    const quando = oraStazione(stopPartenza);
    if (quando != null) {
      if (distanzaOraria(quando, target) <= 180) return true;
      continue;
    }
    // Una fermata saltata può non avere orario: la corsa si riconosce dalle
    // fermate vicine, purché l'orario previsto cada nella stessa finestra.
    if (haOrarioVicino(fermate, target, 1200)) return true;
  }
  return false;
}

async function cancellataCorsa(env, voce) {
  return voce.tipoCorsa === 'treno'
    ? cancellataTreno(env, voce)
    : cancellataBus(env, voce);
}

async function ritardoTreno(env, voce) {
  const [feed, mappa] = await Promise.all([
    feedConCache(TRENI_FEED, 60000),
    mappaTreni(env)
  ]);
  if (!feed || !mappa || voce.partenza == null) return null;
  const da = mappa[voce.fermata] && mappa[voce.fermata].rf;
  const target = Number(voce.partenza);
  if (!da || !Number.isFinite(target)) return null;
  const entita = Array.isArray(feed.entity) ? feed.entity : [];
  for (const voceFeed of entita) {
    const aggiornamento = voceFeed && voceFeed.tripUpdate;
    if (!aggiornamento || !Array.isArray(aggiornamento.stopTimeUpdate)) continue;
    const stop = aggiornamento.stopTimeUpdate.find((fermata) =>
      String(fermata.stopId || '').split(':')[0] === da);
    if (!stop) continue;
    const quando = oraStazione(stop);
    if (quando == null || distanzaOraria(quando, target) > 180) continue;
    const ritardo = Number((stop.departure && stop.departure.delay) != null
      ? stop.departure.delay
      : ((stop.arrival && stop.arrival.delay) != null ? stop.arrival.delay : aggiornamento.delay));
    return Number.isFinite(ritardo) ? ritardo : null;
  }
  return null;
}

async function ritardoCorsa(env, voce) {
  if (voce.tipoCorsa === 'treno') return ritardoTreno(env, voce);
  // Il feed BusOne/TPER ha il ritardo per fermata anche quando HelloBus
  // risponde solo «Previsto»: si usa prima quello, con HelloBus come fallback
  // per i bus non ancora presenti nel feed.
  const dalFeed = await ritardoBusFeed(env, voce);
  if (dalFeed != null) return dalFeed;
  const testo = await testoHellobus(voce);
  const scarto = ritardoDellaCorsa(testo, voce.linea, voce.partenza);
  return Number.isFinite(scarto) ? scarto : null;
}

/**
 * Controlla una corsa salvata e avvisa se è in ritardo. Non lancia mai: un
 * HelloBus muto deve consumare il controllo, non bloccare gli altri.
 */
async function controllaRitardo(env, id, record, voce, vapid, adesso) {
  const esito = { inviato: false, scaduta: false, ritentare: false };
  if (!voce.fermata || !voce.linea || voce.partenza == null) return esito;
  if (voce.giorno && voce.giorno !== giornoLocale(adesso)) return esito;
  if (inSilenzio(adesso, voce.tag, record.silenzio)) return esito;
  const giorno = giornoLocale(adesso);
  const stato = record.ritardi && record.ritardi.giorno === giorno
    ? record.ritardi : { giorno: giorno, n: 0 };
  if (stato.n >= RITARDI_MAX_GIORNO) return esito;
  const testo = await testoHellobus(voce);
  const scarto = ritardoDellaCorsa(testo, voce.linea, voce.partenza);
  if (scarto == null || scarto < RITARDO_MINIMO) return esito;
  const minuti = Math.round(scarto / 60);
  let risposta;
  try {
    risposta = await inviaPush({
      sottoscrizione: record.sottoscrizione,
      payload: JSON.stringify({
        titolo: 'Linea ' + voce.linea + ' in ritardo di ' + minuti + ' min',
        corpo: (voce.luogo ? 'Da ' + voce.luogo + ' · ' : '') +
          'corsa delle ' + orarioDaSecondi(voce.partenza) +
          ' prevista alle ' + orarioDaSecondi(voce.partenza + scarto),
        fermata: voce.fermata,
        tag: voce.tag
      }),
      vapid
    });
  } catch (errore) {
    record.ultimoErrore = 'rete';
    esito.ritentare = true;
    return esito;
  }
  if (risposta.status === 404 || risposta.status === 410) {
    // Sottoscrizione revocata: si toglie tutto, come fa il giro normale.
    await env.PUSH_KV.delete('sub:' + id);
    const indice = await leggiIndice(env);
    if (id in indice) {
      delete indice[id];
      await scriviIndice(env, indice);
    }
    esito.scaduta = true;
    return esito;
  }
  if (!risposta.ok) {
    record.ultimoErrore = 'http ' + risposta.status;
    esito.ritentare = true;
    return esito;
  }
  record.ritardi = { giorno: giorno, n: stato.n + 1 };
  record.consegne = (Number(record.consegne) || 0) + 1;
  record.ultimoInvio = adesso;
  record.ultimoErrore = null;
  esito.inviato = true;
  return esito;
}

/**
 * Guardia del viaggio: uscita, cambio a rischio, ritardo dell'ultima gamba e
 * corsa cancellata. I tipi condividono tetto giornaliero, tag e silenzio
 * notturno. Il testo del cambio, del ritardo e della cancellazione si compone
 * qui, perché solo il Worker conosce il dato live al momento giusto.
 */
async function controllaGuardia(env, id, record, voce, vapid, adesso) {
  const esito = { inviato: false, scaduta: false, ritentare: false };
  const giorno = giornoLocale(adesso);
  const stato = record.guardie && record.guardie.giorno === giorno
    ? record.guardie : { giorno: giorno, n: 0 };
  const usate = Math.max(0, Number(stato.n) || 0);
  // Le ordinarie non possono occupare la riserva delle guardie che cambiano
  // davvero il viaggio, anche se arrivano prima nel calendario.
  if (usate >= limiteGuardia(voce)) return esito;
  const inviate = record.inviate && record.inviate.giorno === giorno
    ? (record.inviate.tags || {}) : {};
  // La stessa guardia può essere risincronizzata dall'app mentre il cron sta
  // partendo: il tag già inviato oggi non deve produrre un secondo avviso.
  if (voce.tag && inviate[voce.tag]) return esito;

  let titolo = String(voce.titolo || '');
  let corpo = String(voce.corpo || '');
  if (voce.tipo === 'guardia-cambio') {
    if (!voce.linea || voce.partenza == null || !Number.isFinite(Number(voce.buffer))) return esito;
    const ritardo = await ritardoCorsa(env, voce);
    // Anche un minuto può bruciare un cambio già stretto: decide il margine
    // residuo, non una soglia fissa di ritardo.
    if (ritardo == null || ritardo <= 0) return esito;
    const restante = Number(voce.buffer) - ritardo;
    const minimo = Math.max(30, Number(voce.minimo) || CAMBIO_MINIMO);
    if (restante >= minimo) return esito;
    const minuti = Math.round(ritardo / 60);
    titolo = 'Cambio a rischio: linea ' + voce.linea;
    corpo = 'Linea ' + voce.linea + ' in ritardo di ' + minuti + ' min. ' +
      (restante <= 0
        ? 'Il cambio con la linea ' + (voce.prossimaLinea || 'successiva') + ' è perso.'
        : 'Restano ' + Math.ceil(restante / 60) + ' min per la linea ' +
          (voce.prossimaLinea || 'successiva') + '.');
    if (voce.alternativa) corpo += ' Alternativa: ' + voce.alternativa;
  } else if (voce.tipo === 'guardia-ritardo') {
    if (!voce.linea || !voce.fermata || voce.partenza == null) return esito;
    const ritardo = await ritardoCorsa(env, voce);
    if (ritardo == null || ritardo < RITARDO_MINIMO) return esito;
    const minuti = Math.round(ritardo / 60);
    titolo = 'Linea ' + voce.linea + ' in ritardo di ' + minuti + ' min';
    corpo = (voce.luogo ? 'Da ' + voce.luogo + ' · ' : '') +
      'corsa delle ' + orarioDaSecondi(voce.partenza) +
      ' prevista alle ' + orarioDaSecondi(voce.partenza + ritardo) + '.';
  } else if (voce.tipo === 'guardia-cancellazione') {
    if (!voce.linea || voce.partenza == null) return esito;
    const cancellata = await cancellataCorsa(env, voce);
    if (!cancellata) return esito;
    titolo = 'Corsa cancellata: linea ' + voce.linea;
    corpo = 'La corsa delle ' + orarioDaSecondi(voce.partenza) +
      (voce.luogo ? ' da ' + voce.luogo : '') + ' non parte. ' +
      (voce.alternativa ? 'Alternativa: ' + voce.alternativa + '.' : 'Cerca un\'altra soluzione nell\'app.');
  } else if (!titolo) {
    return esito;
  }

  titolo = titolo.slice(0, 120);
  corpo = corpo.slice(0, 220);
  let risposta;
  try {
    risposta = await inviaPush({
      sottoscrizione: record.sottoscrizione,
      payload: JSON.stringify({
        titolo: titolo,
        corpo: corpo,
        fermata: voce.fermata,
        tag: voce.tag,
        evento: voce.evento || voce.tag,
        sessione: voce.sessione || '',
        tipo: voce.tipo || '',
        linea: voce.linea || '',
        prossimaLinea: voce.prossimaLinea || '',
        indice: voce.indice == null ? null : voce.indice
      }),
      vapid
    });
  } catch (errore) {
    record.ultimoErrore = 'rete';
    esito.ritentare = true;
    return esito;
  }
  if (risposta.status === 404 || risposta.status === 410) {
    await env.PUSH_KV.delete('sub:' + id);
    const indice = await leggiIndice(env);
    if (id in indice) {
      delete indice[id];
      await scriviIndice(env, indice);
    }
    esito.scaduta = true;
    return esito;
  }
  if (!risposta.ok) {
    record.ultimoErrore = 'http ' + risposta.status;
    esito.ritentare = true;
    return esito;
  }
  record.guardie = { giorno: giorno, n: usate + 1 };
  const tags = Object.assign({}, inviate);
  if (voce.tag) tags[voce.tag] = adesso;
  const recenti = Object.keys(tags).sort((a, b) => Number(tags[b]) - Number(tags[a])).slice(0, 20);
  record.inviate = { giorno: giorno, tags: recenti.reduce((acc, chiave) => {
    acc[chiave] = tags[chiave];
    return acc;
  }, {}) };
  record.consegne = (Number(record.consegne) || 0) + 1;
  record.ultimoInvio = adesso;
  record.ultimoErrore = null;
  esito.inviato = true;
  return esito;
}

/** Esegue il tipo giusto di promemoria e distingue un errore temporaneo. */
async function provaPromemoria(env, id, record, voce, vapid, adesso) {
  if (voce.tipo === 'ritardo') {
    return controllaRitardo(env, id, record, voce, vapid, adesso);
  }
  if (voce.tipo && voce.tipo.indexOf('guardia-') === 0) {
    return controllaGuardia(env, id, record, voce, vapid, adesso);
  }
  let risposta;
  try {
    risposta = await inviaPush({
      sottoscrizione: record.sottoscrizione,
      payload: JSON.stringify({
        titolo: voce.titolo,
        corpo: voce.corpo,
        fermata: voce.fermata,
        tag: voce.tag
      }),
      vapid
    });
  } catch (errore) {
    record.ultimoErrore = 'rete';
    return { inviato: false, scaduta: false, ritentare: true };
  }
  if (risposta.status === 404 || risposta.status === 410) {
    await env.PUSH_KV.delete('sub:' + id);
    const indice = await leggiIndice(env);
    if (id in indice) {
      delete indice[id];
      await scriviIndice(env, indice);
    }
    return { inviato: false, scaduta: true, ritentare: false };
  }
  if (!risposta.ok) {
    record.ultimoErrore = 'http ' + risposta.status;
    return { inviato: false, scaduta: false, ritentare: true };
  }
  record.consegne = (Number(record.consegne) || 0) + 1;
  record.ultimoInvio = adesso;
  record.ultimoErrore = null;
  return { inviato: true, scaduta: false, ritentare: false };
}

function baseLinea(nome) {
  const testo = String(nome == null ? '' : nome).trim().toUpperCase();
  const variante = /^(\d+)(?:[A-Z]+|\/)$/.exec(testo);
  return variante ? variante[1] : testo;
}

// Stesso parser di linee-testo.js: il Worker non può caricare il file della
// pagina (è un modulo del browser), quindi tiene qui la parte che serve.
const PREFISSO_LINEE = /\b(?:line[ae]|bus|tram)\b\s*:?\s*/gi;
const CODICE_LINEE = /^(?:\d{1,4}[A-Z]?|[A-Z][0-9]?)$/;
const ELENCO_LINEE = /^((?:[A-Za-z0-9]{1,4})(?:(?:\s*(?:,|;|\/|-)\s*|\s+(?:e|ed)\s+)[A-Za-z0-9]{1,4})*)/;
// Più alto del limite delle tessere nell'app (16): qui non si mostra, si
// confronta con i preferiti, e una linea in fondo all'elenco non deve sfuggire.
const LINEE_MASSIME = 64;

/** Il testo del feed arriva in HTML: si tolgono i tag prima di cercare le linee. */
function senzaHtml(valore) {
  return String(valore == null ? '' : valore)
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(p|div|li)>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/LEGGI TUTTO/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Le linee nominate in una deviazione, nell'ordine in cui compaiono. */
function estraiLineeDeviazione(testo) {
  const t = senzaHtml(testo);
  const viste = [];
  const gia = Object.create(null);
  PREFISSO_LINEE.lastIndex = 0;
  let trovato;
  while ((trovato = PREFISSO_LINEE.exec(t)) !== null) {
    // Salta le parole minuscole fra «linea» e il numero: «extraurbana 345».
    const coda = t.slice(trovato.index + trovato[0].length).replace(/^(?:[a-zà-ù]+\s+){0,3}/, '');
    const elenco = ELENCO_LINEE.exec(coda);
    if (!elenco) continue;
    elenco[1].split(/\s*(?:,|;|\/|-)\s*|\s+(?:e|ed)\s+/).forEach((codice) => {
      // Solo numeri o sigle maiuscole: «PEN» e altre parole restano fuori.
      if (!CODICE_LINEE.test(codice) || gia[codice]) return;
      gia[codice] = true;
      viste.push(codice);
    });
    if (viste.length >= LINEE_MASSIME) break;
  }
  return viste.slice(0, LINEE_MASSIME);
}

function testoDeviazione(voce) {
  return senzaHtml([
    voce && voce.title,
    voce && voce.content,
    voce && voce.contentSnippet
  ].filter(Boolean).join(' '));
}

function titoloDeviazione(voce) {
  const t = senzaHtml(voce && voce.title ? voce.title : '')
    .replace(/^#\s*/, '')
    .replace(/\s*\.{3,}\s*$/, '…');
  return t || 'Deviazione TPER';
}

function sommarioDeviazione(voce) {
  const titolo = titoloDeviazione(voce);
  let t = senzaHtml(voce && (voce.content || voce.contentSnippet) || '');
  if (t.indexOf(titolo) === 0) t = t.slice(titolo.length).replace(/^[\s:–-]+/, '');
  return (t || titolo).slice(0, 220);
}

function dataDeviazione(voce) {
  const quando = Date.parse(String(voce && (voce.isoDate || voce.pubDate) || ''));
  return Number.isFinite(quando) ? quando : null;
}

function linkDeviazione(voce) {
  const valore = String(voce && voce.link || '').trim();
  return /^https:\/\//i.test(valore) ? valore : '';
}

/**
 * Confronta gli avvisi attivi con le linee/fermate dei preferiti e spedisce
 * solo gli avvisi gravi e verificati. Una notifica sola per avviso: il tag è
 * l'id dell'avviso, quindi un secondo controllo non la ripete.
 */
async function controllaAvvisi(env, id, record, adesso, vapid, datiAvvisi) {
  const preferiti = normalizzaPreferiti(record && record.preferiti);
  if (!preferiti.linee.length && !preferiti.fermate.length) {
    return { cambiato: false, inviati: 0, scaduta: false };
  }
  const dati = datiAvvisi || await jsonApp(env, 'data/avvisi.json');
  const elenco = dati && Array.isArray(dati.avvisi) ? dati.avvisi : [];
  const oggi = giornoLocale(adesso);
  const inviate = record.avvisiInviate && record.avvisiInviate.giorno === oggi
    ? record.avvisiInviate : { giorno: oggi, tags: {} };
  const tags = inviate.tags && typeof inviate.tags === 'object' ? inviate.tags : {};
  const giaInviate = Object.keys(tags).length;
  let inviati = 0;
  for (const avviso of elenco) { // eslint-disable-line no-restricted-syntax
    if (giaInviate + inviati >= AVVISI_MAX_GIORNO) break;
    if (!avviso || avviso.verificato !== true || avviso.gravita !== 'alta') continue;
    if (String(avviso.validFrom || '') > oggi || String(avviso.validTo || '') < oggi) continue;
    const linee = Array.isArray(avviso.linee) ? avviso.linee : [];
    const fermate = Array.isArray(avviso.fermate) ? avviso.fermate : [];
    const globale = !linee.length && !fermate.length;
    const linea = linee.find((voce) => preferiti.linee.some((scelta) => baseLinea(scelta) === baseLinea(voce)));
    const fermata = fermate.find((voce) => preferiti.fermate.indexOf(String(voce)) !== -1);
    if (!globale && !linea && !fermata) continue;
    const tag = 'avviso-' + String(avviso.id || impronta(avviso.titolo || '')).slice(0, 48);
    if (tags[tag]) continue;
    if (inSilenzio(adesso, tag, record.silenzio)) continue;
    let risposta;
    try {
      risposta = await inviaPush({
        sottoscrizione: record.sottoscrizione,
        payload: JSON.stringify({
          titolo: ('Avviso: ' + String(avviso.titolo || 'servizio TPER')).slice(0, 120),
          corpo: String(avviso.testo || avviso.titolo || '').slice(0, 220),
          fermata: fermata ? String(fermata) : '',
          linea: linea ? String(linea) : '',
          tag: tag
        }),
        vapid
      });
    } catch (errore) {
      record.ultimoErrore = 'rete-avvisi';
      continue;
    }
    if (risposta.status === 404 || risposta.status === 410) {
      await env.PUSH_KV.delete('sub:' + id);
      const indice = await leggiIndice(env);
      if (id in indice) {
        delete indice[id];
        await scriviIndice(env, indice);
      }
      return { cambiato: false, inviati: inviati, scaduta: true };
    }
    if (!risposta.ok) {
      record.ultimoErrore = 'avvisi http ' + risposta.status;
      continue;
    }
    tags[tag] = adesso;
    inviati += 1;
    record.consegne = (Number(record.consegne) || 0) + 1;
    record.ultimoInvio = adesso;
    record.ultimoErrore = null;
  }
  record.avvisiInviate = { giorno: oggi, tags: tags };
  record.prossimoAvvisi = adesso + AVVISI_OGNI;
  return { cambiato: true, inviati: inviati, scaduta: false };
}

/**
 * Una deviazione recente che nomina una linea scelta manda una notifica sola.
 * Il tag è l'impronta del link: lo stesso avviso non riparte al controllo
 * successivo, anche se il feed lo ripubblica. Il tetto è quello degli avvisi.
 */
async function controllaDeviazioni(env, id, record, adesso, vapid, datiDeviazioni) {
  const preferiti = normalizzaPreferiti(record && record.preferiti);
  if (!preferiti.linee.length) return { cambiato: false, inviati: 0, scaduta: false };
  const dati = datiDeviazioni || await feedConCache(DEVIAZIONI_FEED, DEVIAZIONI_CACHE);
  const elenco = dati && Array.isArray(dati.items) ? dati.items : [];
  if (!elenco.length) return { cambiato: false, inviati: 0, scaduta: false };
  const oggi = giornoLocale(adesso);
  const inviate = record.avvisiInviate && record.avvisiInviate.giorno === oggi
    ? record.avvisiInviate : { giorno: oggi, tags: {} };
  const tags = inviate.tags && typeof inviate.tags === 'object' ? inviate.tags : {};
  const giaInviate = Object.keys(tags).length;
  let inviati = 0;
  let cambiato = false;
  const visti = new Set();
  for (const voce of elenco) { // eslint-disable-line no-restricted-syntax
    if (giaInviate + inviati >= AVVISI_MAX_GIORNO) break;
    if (!voce || typeof voce !== 'object') continue;
    const quando = dataDeviazione(voce);
    if (quando == null || quando > adesso + GIORNO || adesso - quando > DEVIAZIONI_ETA) continue;
    const link = linkDeviazione(voce);
    const titolo = titoloDeviazione(voce);
    const chiave = link || (titolo + '|' + String(voce.isoDate || voce.pubDate || ''));
    if (visti.has(chiave)) continue;
    visti.add(chiave);
    const linee = estraiLineeDeviazione(testoDeviazione(voce));
    if (!linee.length) continue;
    const scelta = preferiti.linee.find((preferenza) =>
      linee.some((linea) => baseLinea(preferenza) === baseLinea(linea)));
    if (!scelta) continue;
    const tag = 'deviazione-' + (await impronta(chiave));
    if (tags[tag]) continue;
    if (inSilenzio(adesso, tag, record.silenzio)) continue;
    let risposta;
    try {
      risposta = await inviaPush({
        sottoscrizione: record.sottoscrizione,
        payload: JSON.stringify({
          titolo: ('Deviazione: ' + titolo).slice(0, 120),
          corpo: sommarioDeviazione(voce),
          fermata: '',
          linea: scelta,
          tag: tag
        }),
        vapid
      });
    } catch (errore) {
      record.ultimoErrore = 'rete-deviazioni';
      cambiato = true;
      continue;
    }
    if (risposta.status === 404 || risposta.status === 410) {
      await env.PUSH_KV.delete('sub:' + id);
      const indice = await leggiIndice(env);
      if (id in indice) {
        delete indice[id];
        await scriviIndice(env, indice);
      }
      return { cambiato: false, inviati: inviati, scaduta: true };
    }
    if (!risposta.ok) {
      record.ultimoErrore = 'deviazioni http ' + risposta.status;
      cambiato = true;
      continue;
    }
    tags[tag] = adesso;
    inviati += 1;
    cambiato = true;
    record.consegne = (Number(record.consegne) || 0) + 1;
    record.ultimoInvio = adesso;
    record.ultimoErrore = null;
  }
  if (cambiato) record.avvisiInviate = { giorno: oggi, tags: tags };
  return { cambiato: cambiato, inviati: inviati, scaduta: false };
}

async function consegna(env) {
  const vapid = vapidDi(env);
  if (!vapid) return { inviati: 0, scartati: 0, motivo: 'vapid-non-configurato' };
  const adesso = Date.now();
  const indice = await leggiIndice(env);
  const idDovuti = Object.keys(indice).filter((id) => Number(indice[id]) <= adesso + 1);
  if (!idDovuti.length) return { inviati: 0, scartati: 0 };
  let inviati = 0;
  let scartati = 0;
  let indiceCambiato = false;
  let avvisiDati;
  let avvisiCaricati = false;
  for (const id of idDovuti) {
    const record = await leggi(env, id);
    if (!record) {
      delete indice[id];
      indiceCambiato = true;
      continue;
    }
    const promemoria = Array.isArray(record.promemoria) ? record.promemoria : [];
    const validi = promemoria.filter((voce) => {
      const quando = Number(voce.quando);
      return Number.isFinite(quando) && (quando > adesso || adesso - quando < GIORNO);
    });
    const dovuti = validi.filter((voce) => Number(voce.quando) <= adesso);
    const futuri = validi.filter((voce) => Number(voce.quando) > adesso);
    const outbox = Array.isArray(record.outbox) ? record.outbox : [];
    const outboxValidi = outbox.filter((voce) => {
      const riprovaA = Number(voce.riprovaA);
      const quando = Number(voce.quando);
      return Number.isFinite(riprovaA) &&
        (!Number.isFinite(quando) || adesso - quando < GIORNO);
    });
    const outboxDovuti = outboxValidi.filter((voce) => Number(voce.riprovaA) <= adesso);
    let outboxFuturi = outboxValidi.filter((voce) => Number(voce.riprovaA) > adesso);
    let spenta = false;
    let cambiato = dovuti.length > 0 || validi.length !== promemoria.length ||
      outboxDovuti.length > 0 || outboxValidi.length !== outbox.length ||
      outbox.length > OUTBOX_MAX;

    const lavora = async (voce, daOutbox) => {
      if (spenta) return;
      // In silenzio notturno si scarta invece di rimandare: rinviandolo
      // arriverebbe alle 6 un «Bus 13 tra 5 min» di tre ore prima.
      if (inSilenzio(adesso, voce.tag, record.silenzio)) {
        scartati += 1;
        return;
      }
      const controllo = await provaPromemoria(env, id, record, voce, vapid, adesso);
      if (controllo.scaduta) {
        spenta = true;
        return;
      }
      if (controllo.inviato) {
        inviati += 1;
        return;
      }
      if (!controllo.ritentare) {
        // Condizione non più vera, tag già inviato o silenzio: il tentativo
        // è concluso e non va tenuto in outbox.
        scartati += 1;
        return;
      }
      const tentativi = daOutbox ? Math.max(1, Number(voce.tentativi) || 1) + 1 : 1;
      const nuovo = preparaOutbox(voce, tentativi, record.ultimoErrore, adesso);
      if (nuovo) outboxFuturi.push(nuovo);
      else scartati += 1;
    };

    for (const voce of dovuti) await lavora(voce, false);
    for (const voce of outboxDovuti) await lavora(voce, true);
    if (spenta) continue;
    // Lo stesso indice fa da sveglia per gli avvisi: il controllo costa una
    // lettura ogni quarto d'ora, non un polling al minuto.
    const preferiti = normalizzaPreferiti(record.preferiti);
    if (preferiti.linee.length || preferiti.fermate.length) {
      // Avvisi e deviazioni usano la stessa sveglia: si controllano quando
      // scade `prossimoAvvisi`, non a ogni promemoria. Senza questo controllo
      // un promemoria ogni pochi minuti sposterebbe la scadenza in avanti e
      // le deviazioni non arriverebbero mai.
      const avvisiDovuti = record.prossimoAvvisi == null ||
        Number(record.prossimoAvvisi) <= adesso;
      if (avvisiDovuti) {
        if (!avvisiCaricati) {
          avvisiDati = await jsonApp(env, 'data/avvisi.json');
          avvisiCaricati = true;
        }
        const esitoAvvisi = await controllaAvvisi(env, id, record, adesso, vapid, avvisiDati);
        if (esitoAvvisi.scaduta) continue;
        if (esitoAvvisi.inviati) inviati += esitoAvvisi.inviati;
        if (esitoAvvisi.cambiato) cambiato = true;
        if (preferiti.linee.length) {
          const esitoDeviazioni = await controllaDeviazioni(env, id, record, adesso, vapid);
          if (esitoDeviazioni.scaduta) continue;
          if (esitoDeviazioni.inviati) inviati += esitoDeviazioni.inviati;
          if (esitoDeviazioni.cambiato) cambiato = true;
        }
      }
    }
    if (cambiato) {
      outboxFuturi = outboxFuturi
        .sort((a, b) => Number(a.riprovaA) - Number(b.riprovaA))
        .slice(-OUTBOX_MAX);
      const prossima = prossimaScadenza({
        promemoria: futuri,
        outbox: outboxFuturi,
        prossimoAvvisi: record.prossimoAvvisi
      });
      if (prossima == null) delete indice[id];
      else indice[id] = prossima;
      indiceCambiato = true;
      await scrivi(env, id, { ...record, promemoria: futuri, outbox: outboxFuturi });
    }
  }
  if (indiceCambiato) await scriviIndice(env, indice);
  return { inviati, scartati };
}

export default {
  async fetch(richiesta, env) {
    const url = new URL(richiesta.url);
    if (richiesta.method === 'OPTIONS') return new Response(null, { status: 204, headers: intestazioni(env) });
    if (url.pathname === '/' || url.pathname === '/salute') {
      return json({ ok: true, vapid: !!vapidDi(env) }, 200, env);
    }
    // La chiave pubblica serve al browser per iscriversi: è pubblica apposta.
    if (url.pathname === '/config') {
      return json({ chiave: env.VAPID_PUBLIC || '' }, 200, env);
    }
    // Override dei servizi speciali pubblicato dalla pagina admin. È pubblico
    // e non contiene dati personali: l'app lo usa al posto del file incluso.
    // Tabellone treni alla stazione (ViaggiaTreno): lettura pubblica, solo
    // codici stazione Sxxxxx. La richiesta al sito Trenitalia parte da qui:
    // il browser non può (HTTP da pagina HTTPS, nessun CORS).
    if (url.pathname === '/treni-stazione') {
      if (richiesta.method !== 'GET') return json({ errore: 'metodo' }, 405, env);
      const stazione = String(url.searchParams.get('stazione') || '').trim();
      if (!/^S\d{5}$/.test(stazione)) return json({ errore: 'stazione' }, 400, env);
      const esito = await treniStazioneViaggiaTreno(stazione);
      if (!esito) return json({ errore: 'viaggiatreno' }, 502, env);
      return json({ ok: true, stazione: stazione, treni: esito.treni }, 200, env);
    }
    // Andamento di una corsa (ViaggiaTreno andamentoTreno): serve a
    // treni-live.js per il ritardo in salita e in discesa della tappa.
    if (url.pathname === '/treni-corsa') {
      if (richiesta.method !== 'GET') return json({ errore: 'metodo' }, 405, env);
      const da = String(url.searchParams.get('da') || '').trim();
      if (!/^S\d{5}$/.test(da)) return json({ errore: 'stazione' }, 400, env);
      const numero = String(url.searchParams.get('numero') || '').trim().replace(/[^0-9]/g, '');
      const partenza = Number(url.searchParams.get('partenza'));
      const linea = String(url.searchParams.get('linea') || '').trim();
      const arrivo = String(url.searchParams.get('arrivo') || '').trim();
      if (arrivo && !/^S\d{5}$/.test(arrivo)) return json({ errore: 'stazione' }, 400, env);
      const parametriCorsa = { da: da, arrivo: arrivo, numero: numero, partenza: partenza, linea: linea };
      let esito = await treniCorsaViaggiaTreno(parametriCorsa);
      if (!esito && statoUltimoViaggiaTreno === 403) {
        esito = await treniCorsaTreniamo(parametriCorsa);
      }
      if (!esito) return json({ errore: 'viaggiatreno' }, 502, env);
      return json({ ok: true, corsa: esito.corsa }, 200, env);
    }
    if (url.pathname === '/servizi') {
      if (richiesta.method !== 'GET') return json({ errore: 'metodo' }, 405, env);
      const salvato = await env.PUSH_KV.get(SERVIZI_KEY, 'json');
      if (!salvato || !Array.isArray(salvato.servizi)) return json({ errore: 'nessuno' }, 404, env);
      return json({ aggiornato: salvato.aggiornato || null, servizi: salvato.servizi }, 200, env);
    }
    // Configurazione pubblica dell'app: messaggio globale, manutenzione,
    // funzioni accese/spente e valori predefiniti. Nessun segreto.
    if (url.pathname === '/config-app') {
      if (richiesta.method !== 'GET') return json({ errore: 'metodo' }, 405, env);
      return json(await leggiConfig(env), 200, env);
    }
    // ---- Amministrazione ----
    // La password non lascia mai il Worker: la pagina la manda una volta per
    // controllo e la tiene in sessionStorage, mai in un file o nell'URL.
    if (url.pathname === '/admin/login') {
      if (richiesta.method !== 'POST') return json({ errore: 'metodo' }, 405, env);
      if (!env.ADMIN_PASSWORD) return json({ errore: 'admin-non-configurato' }, 503, env);
      if (!origineConsentita(env, richiesta)) return json({ errore: 'origine' }, 403, env);
      if (adminTroppoFrequente(richiesta)) return json({ errore: 'troppi-tentativi' }, 429, env);
      let corpo = null;
      try { corpo = await richiesta.json(); } catch (errore) { return json({ errore: 'json' }, 400, env); }
      const giusta = await passwordGiusta(env, String(corpo && corpo.password || ''));
      segnaTentativoAdmin(richiesta, giusta);
      if (!giusta) return json({ errore: 'password' }, 401, env);
      return json({ ok: true }, 200, env);
    }
    if (url.pathname.indexOf('/admin/') === 0) {
      if (!env.ADMIN_PASSWORD) return json({ errore: 'admin-non-configurato' }, 503, env);
      if (!origineConsentita(env, richiesta)) return json({ errore: 'origine' }, 403, env);
      if (!(await autore(env, richiesta))) return json({ errore: 'password' }, 401, env);
      if (troppoTaffrico(richiesta)) return json({ errore: 'troppe-richieste' }, 429, env);

      if (url.pathname === '/admin/quadro') {
        if (richiesta.method !== 'GET') return json({ errore: 'metodo' }, 405, env);
        const [push, dati, config, notifiche, serviziSalvati] = await Promise.all([
          statistichePush(env),
          statisticheDati(env),
          leggiConfig(env),
          leggiNotifiche(env),
          env.PUSH_KV.get(SERVIZI_KEY, 'json')
        ]);
        return json({
          generato: Date.now(),
          push: push,
          dati: dati,
          config: config,
          notifiche: notifiche.slice(0, 10),
          sistema: {
            vapid: !!vapidDi(env),
            admin: !!env.ADMIN_PASSWORD,
            origin: originiApp(env),
            serviziAggiornato: serviziSalvati && serviziSalvati.aggiornato || null,
            configAggiornato: config.aggiornato || null
          }
        }, 200, env);
      }

      if (url.pathname === '/admin/config') {
        if (richiesta.method === 'GET') return json(await leggiConfig(env), 200, env);
        if (richiesta.method !== 'PUT') return json({ errore: 'metodo' }, 405, env);
        let corpo = null;
        try { corpo = await richiesta.json(); } catch (errore) { return json({ errore: 'json' }, 400, env); }
        const config = normalizzaConfig(corpo && corpo.config ? corpo.config : corpo);
        config.aggiornato = Date.now();
        await env.PUSH_KV.put(CONFIG_KEY, JSON.stringify(config));
        return json({ ok: true, config: config }, 200, env);
      }

      if (url.pathname === '/admin/notifiche') {
        if (richiesta.method === 'DELETE') {
          await env.PUSH_KV.put(NOTIFICHE_KEY, JSON.stringify([]));
          return json({ ok: true, notifiche: [] }, 200, env);
        }
        if (richiesta.method === 'POST') {
          let corpo = null;
          try { corpo = await richiesta.json(); } catch (errore) { return json({ errore: 'json' }, 400, env); }
          const titolo = String(corpo && corpo.titolo || '').trim().slice(0, 120);
          if (!titolo) return json({ errore: 'titolo' }, 400, env);
          const numero = (valore) => Math.max(0, Math.min(100000, Math.round(Number(valore) || 0)));
          await aggiungiNotifica(env, {
            id: 'n-' + Date.now(),
            quando: Date.now(),
            titolo: titolo,
            corpo: String(corpo && corpo.corpo || '').trim().slice(0, 220),
            fermata: String(corpo && corpo.fermata || '').trim().slice(0, 24),
            linea: String(corpo && corpo.linea || '').trim().slice(0, 8),
            inviati: numero(corpo && corpo.inviati),
            falliti: numero(corpo && corpo.falliti),
            rimossi: numero(corpo && corpo.rimossi),
            tag: String(corpo && corpo.tag || '').slice(0, 64)
          });
          return json({ ok: true, notifiche: await leggiNotifiche(env) }, 200, env);
        }
        if (richiesta.method !== 'GET') return json({ errore: 'metodo' }, 405, env);
        return json({ notifiche: await leggiNotifiche(env) }, 200, env);
      }

      if (url.pathname === '/admin/stato') {
        if (richiesta.method !== 'GET') return json({ errore: 'metodo' }, 405, env);
        let iscritti = 0;
        let cursore;
        for (let giro = 0; giro < 20; giro += 1) { // eslint-disable-line no-restricted-syntax
          const pagina = await env.PUSH_KV.list({ prefix: 'sub:', limit: 1000, cursor: cursore });
          iscritti += pagina.keys.length;
          if (pagina.list_complete || !pagina.cursor) break;
          cursore = pagina.cursor;
        }
        const indice = await leggiIndice(env);
        const salvato = await env.PUSH_KV.get(SERVIZI_KEY, 'json');
        return json({
          iscritti: iscritti,
          conPromemoria: Object.keys(indice).length,
          serviziAggiornato: salvato && salvato.aggiornato || null,
          vapid: !!vapidDi(env)
        }, 200, env);
      }

      if (url.pathname === '/admin/servizi') {
        if (richiesta.method === 'GET') {
          const salvato = await env.PUSH_KV.get(SERVIZI_KEY, 'json');
          if (salvato && Array.isArray(salvato.servizi)) {
            return json({ origine: 'admin', aggiornato: salvato.aggiornato || null, servizi: salvato.servizi }, 200, env);
          }
          const file = await jsonApp(env, 'data/servizi-speciali.json');
          if (file && Array.isArray(file.servizi)) {
            return json({ origine: 'file', aggiornato: null, servizi: file.servizi }, 200, env);
          }
          return json({ errore: 'servizi-non-disponibili' }, 502, env);
        }
        if (richiesta.method !== 'PUT') return json({ errore: 'metodo' }, 405, env);
        let corpo = null;
        try { corpo = await richiesta.json(); } catch (errore) { return json({ errore: 'json' }, 400, env); }
        const servizi = normalizzaServizi(corpo && corpo.servizi);
        if (!servizi) return json({ errore: 'servizi' }, 400, env);
        const aggiornato = Date.now();
        await env.PUSH_KV.put(SERVIZI_KEY, JSON.stringify({ aggiornato: aggiornato, servizi: servizi }));
        return json({ ok: true, aggiornato: aggiornato, servizi: servizi.length }, 200, env);
      }

      if (url.pathname === '/admin/notifica') {
        if (richiesta.method !== 'POST') return json({ errore: 'metodo' }, 405, env);
        const vapid = vapidDi(env);
        if (!vapid) return json({ errore: 'vapid-non-configurato' }, 503, env);
        let corpo = null;
        try { corpo = await richiesta.json(); } catch (errore) { return json({ errore: 'json' }, 400, env); }
        const titolo = String(corpo && corpo.titolo || '').trim().slice(0, 120);
        if (!titolo) return json({ errore: 'titolo' }, 400, env);
        const testo = String(corpo && corpo.corpo || '').trim().slice(0, 220);
        const fermata = String(corpo && corpo.fermata || '').trim().slice(0, 24);
        const linea = String(corpo && corpo.linea || '').trim().slice(0, 8);
        // Un tag per invio: due giri della stessa notifica non si accavallano
        // sul telefono, mentre due invii diversi restano distinti.
        const tag = 'admin-' + (String(corpo && corpo.tag || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32) || Date.now());
        const pagina = await env.PUSH_KV.list({
          prefix: 'sub:',
          limit: NOTIFICA_MAX,
          cursor: corpo && corpo.cursore ? String(corpo.cursore) : undefined
        });
        let inviati = 0;
        let falliti = 0;
        let rimossi = 0;
        const tolti = [];
        for (const chiave of pagina.keys) { // eslint-disable-line no-restricted-syntax
          const record = await env.PUSH_KV.get(chiave.name, 'json');
          if (!record || !sottoscrizioneValida(record.sottoscrizione)) {
            await env.PUSH_KV.delete(chiave.name);
            rimossi += 1;
            tolti.push(chiave.name.replace(/^sub:/, ''));
            continue;
          }
          let risposta;
          try {
            risposta = await inviaPush({
              sottoscrizione: record.sottoscrizione,
              payload: JSON.stringify({ titolo: titolo, corpo: testo, fermata: fermata, linea: linea, tag: tag }),
              vapid: vapid
            });
          } catch (errore) {
            falliti += 1;
            continue;
          }
          if (risposta.status === 404 || risposta.status === 410) {
            await env.PUSH_KV.delete(chiave.name);
            rimossi += 1;
            tolti.push(chiave.name.replace(/^sub:/, ''));
            continue;
          }
          if (!risposta.ok) {
            falliti += 1;
            continue;
          }
          inviati += 1;
          record.consegne = (Number(record.consegne) || 0) + 1;
          record.ultimoInvio = Date.now();
          record.ultimoErrore = null;
          await scrivi(env, chiave.name.replace(/^sub:/, ''), record);
        }
        if (tolti.length) {
          const indice = await leggiIndice(env);
          let cambiato = false;
          tolti.forEach((id) => {
            if (id in indice) {
              delete indice[id];
              cambiato = true;
            }
          });
          if (cambiato) await scriviIndice(env, indice);
        }
        return json({
          inviati: inviati,
          falliti: falliti,
          rimossi: rimossi,
          cursore: pagina.list_complete ? null : pagina.cursor
        }, 200, env);
      }

      return json({ errore: 'rotta' }, 404, env);
    }
    // Affollamento segnalato dai passeggeri: un livello per fermata e linea,
    // con scadenza breve e conferme di dispositivi distinti.
    if (url.pathname === '/affollamento') {
      if (richiesta.method === 'GET') {
        const salvato = await env.PUSH_KV.get(AFFOLLAMENTO_KEY, 'json');
        const adesso = Date.now();
        const voci = salvato && salvato.voci && typeof salvato.voci === 'object'
          ? Object.values(salvato.voci) : [];
        const segnalazioni = voci
          .filter((voce) => voce && voce.fermata && voce.linea && voce.livello &&
            Number(voce.ts) > adesso - AFFOLLAMENTO_TTL)
          .map((voce) => ({
            fermata: voce.fermata,
            linea: voce.linea,
            livello: voce.livello,
            ts: Number(voce.ts) || 0,
            conferme: voce.dispositivi && typeof voce.dispositivi === 'object'
              ? Object.keys(voce.dispositivi).length : (Number(voce.conferme) || 0)
          }));
        return json({ segnalazioni: segnalazioni }, 200, env);
      }
      if (richiesta.method !== 'POST') return json({ errore: 'metodo' }, 405, env);
      if (!origineConsentita(env, richiesta)) return json({ errore: 'origine' }, 403, env);
      if (troppoTaffrico(richiesta)) return json({ errore: 'troppe-richieste' }, 429, env);
      let corpo;
      try { corpo = await richiesta.json(); } catch (errore) { return json({ errore: 'json' }, 400, env); }
      const fermata = String(corpo && corpo.fermata || '').trim().slice(0, 32);
      const linea = String(corpo && corpo.linea || '').trim().toUpperCase().slice(0, 8);
      const livello = String(corpo && corpo.livello || '').trim().toLowerCase();
      const dispositivo = String(corpo && corpo.dispositivo || '').trim();
      if (!/^[A-Za-z0-9_-]{1,32}$/.test(fermata)) return json({ errore: 'fermata' }, 400, env);
      if (!/^[A-Za-z0-9]{1,8}$/.test(linea)) return json({ errore: 'linea' }, 400, env);
      if (['liberi', 'in-piedi', 'pieno'].indexOf(livello) === -1) return json({ errore: 'livello' }, 400, env);
      if (!dispositivoValido(dispositivo)) return json({ errore: 'dispositivo' }, 400, env);
      const impronta = await improntaDispositivo(dispositivo);
      const salvato = await env.PUSH_KV.get(AFFOLLAMENTO_KEY, 'json');
      const adesso = Date.now();
      const voci = salvato && salvato.voci && typeof salvato.voci === 'object'
        ? Object.assign({}, salvato.voci) : {};
      // Una sola voce attiva per dispositivo, fermata e linea: cambiare idea
      // sostituisce il livello precedente invece di confermarlo due volte.
      Object.keys(voci).forEach((chiave) => {
        const voce = voci[chiave];
        if (!voce || voce.fermata !== fermata || voce.linea !== linea) return;
        if (!voce.dispositivi || typeof voce.dispositivi !== 'object') return;
        if (voce.dispositivi[impronta] != null) {
          const copia = Object.assign({}, voce.dispositivi);
          delete copia[impronta];
          if (!Object.keys(copia).length) delete voci[chiave];
          else voci[chiave] = Object.assign({}, voce, { dispositivi: copia });
        }
      });
      const chiave = fermata + '|' + linea + '|' + livello;
      const esistente = voci[chiave] && voci[chiave].dispositivi ? voci[chiave] : null;
      const dispositivi = esistente ? Object.assign({}, esistente.dispositivi) : {};
      if (dispositivoValido(dispositivo)) {
        if (!dispositivi[impronta]) dispositivi[impronta] = adesso;
      }
      voci[chiave] = {
        fermata: fermata,
        linea: linea,
        livello: livello,
        ts: adesso,
        dispositivi: dispositivi
      };
      const recenti = Object.values(voci)
        .filter((voce) => voce && Number(voce.ts) > adesso - AFFOLLAMENTO_TTL)
        .sort((a, b) => Number(b.ts) - Number(a.ts))
        .slice(0, 200);
      const compattate = {};
      recenti.forEach((voce) => { compattate[voce.fermata + '|' + voce.linea + '|' + voce.livello] = voce; });
      await env.PUSH_KV.put(AFFOLLAMENTO_KEY, JSON.stringify({ aggiornato: adesso, voci: compattate }));
      const voce = compattate[chiave];
      return json({ ok: true, segnalazione: {
        fermata: voce.fermata, linea: voce.linea, livello: voce.livello,
        ts: voce.ts, conferme: Object.keys(voce.dispositivi).length
      } }, 200, env);
    }
    // Ostacoli sul percorso: segnalazione con scadenza e conferma di un
    // altro dispositivo. La lettura è pubblica, la scrittura controllata.
    if (url.pathname === '/ostacoli') {
      if (richiesta.method === 'GET') {
        const salvato = await env.PUSH_KV.get(OSTACOLI_KEY, 'json');
        const adesso = Date.now();
        const mappa = salvato && salvato.ostacoli && typeof salvato.ostacoli === 'object'
          ? Object.values(salvato.ostacoli) : [];
        const ostacoli = mappa.filter((voce) => voce && Number(voce.scadenza) > adesso)
          .map((voce) => ({
            id: voce.id, tipo: voce.tipo, lat: voce.lat, lon: voce.lon,
            fermata: voce.fermata || '', nota: voce.nota || '',
            ts: Number(voce.ts) || 0, scadenza: Number(voce.scadenza) || 0,
            conferme: Number(voce.conferme) || 1
          }));
        return json({ ostacoli: ostacoli }, 200, env);
      }
      if (richiesta.method !== 'POST') return json({ errore: 'metodo' }, 405, env);
      if (!origineConsentita(env, richiesta)) return json({ errore: 'origine' }, 403, env);
      if (troppoTaffrico(richiesta)) return json({ errore: 'troppe-richieste' }, 429, env);
      let corpo;
      try { corpo = await richiesta.json(); } catch (errore) { return json({ errore: 'json' }, 400, env); }
      const dispositivo = String(corpo && corpo.dispositivo || '').trim();
      if (!dispositivoValido(dispositivo)) return json({ errore: 'dispositivo' }, 400, env);
      const impronta = await improntaDispositivo(dispositivo);
      const salvato = await env.PUSH_KV.get(OSTACOLI_KEY, 'json');
      const adesso = Date.now();
      const mappa = salvato && salvato.ostacoli && typeof salvato.ostacoli === 'object'
        ? Object.assign({}, salvato.ostacoli) : {};
      Object.keys(mappa).forEach((id) => {
        if (!mappa[id] || !(Number(mappa[id].scadenza) > adesso)) delete mappa[id];
      });
      const idConferma = String(corpo && corpo.id || '').trim().slice(0, 80);
      if (corpo && (corpo.conferma === true || idConferma && corpo.conferma !== false)) {
        const esistente = mappa[idConferma];
        if (!esistente) return json({ errore: 'non-trovato' }, 404, env);
        const dispositivoGia = Array.isArray(esistente.dispositivi) && esistente.dispositivi.indexOf(impronta) >= 0;
        if (!dispositivoGia) {
          esistente.dispositivi = (Array.isArray(esistente.dispositivi) ? esistente.dispositivi : []).concat([impronta]).slice(-20);
          esistente.conferme = Math.min(20, (Number(esistente.conferme) || 1) + 1);
        }
        await env.PUSH_KV.put(OSTACOLI_KEY, JSON.stringify({ aggiornato: adesso, ostacoli: mappa }));
        return json({ ok: true, ostacolo: esistente }, 200, env);
      }
      const tipo = String(corpo && corpo.tipo || '').trim().toLowerCase();
      if (!OSTACOLI_DURATA[tipo]) return json({ errore: 'tipo' }, 400, env);
      const lat = numeroValido(corpo && corpo.lat, 85);
      const lon = numeroValido(corpo && corpo.lon, 180);
      if (lat == null || lon == null) return json({ errore: 'coordinate' }, 400, env);
      const fermata = String(corpo && corpo.fermata || '').trim().slice(0, 32);
      const nota = String(corpo && corpo.nota || '').trim().slice(0, 160);
      // Stessa segnalazione dello stesso dispositivo ravvicinata: si aggiorna
      // invece di crearne una nuova a ogni tocco.
      let trovato = null;
      Object.values(mappa).forEach((voce) => {
        if (trovato || !voce || voce.tipo !== tipo) return;
        if (Array.isArray(voce.dispositivi) && voce.dispositivi.indexOf(impronta) >= 0 &&
            Math.abs(Number(voce.lat) - lat) < 0.0003 && Math.abs(Number(voce.lon) - lon) < 0.0003) {
          trovato = voce;
        }
      });
      if (trovato) {
        trovato.ts = adesso;
        trovato.scadenza = adesso + OSTACOLI_DURATA[tipo];
        if (nota) trovato.nota = nota;
        await env.PUSH_KV.put(OSTACOLI_KEY, JSON.stringify({ aggiornato: adesso, ostacoli: mappa }));
        return json({ ok: true, ostacolo: trovato }, 200, env);
      }
      const id = 'ost-' + adesso.toString(36) + '-' + impronta.slice(0, 6) + '-' + Math.random().toString(36).slice(2, 6);
      const ostacolo = {
        id: id, tipo: tipo, lat: lat, lon: lon, fermata: fermata, nota: nota,
        ts: adesso, scadenza: adesso + OSTACOLI_DURATA[tipo],
        conferme: 1, dispositivi: [impronta]
      };
      mappa[id] = ostacolo;
      const recenti = Object.values(mappa)
        .filter((voce) => voce && Number(voce.scadenza) > adesso)
        .sort((a, b) => Number(b.ts) - Number(a.ts))
        .slice(0, 200);
      const compattati = {};
      recenti.forEach((voce) => { compattati[voce.id] = voce; });
      await env.PUSH_KV.put(OSTACOLI_KEY, JSON.stringify({ aggiornato: adesso, ostacoli: compattati }));
      return json({ ok: true, ostacolo: ostacolo }, 200, env);
    }
    // Accessibilità live condivisa: stato recente per fermata. Non richiede
    // una sottoscrizione push, ma resta sullo stesso Worker e nello stesso KV.
    if (url.pathname === '/accessibilita') {
      // La lettura è pubblica e senza sottoscrizione: non contiene dati
      // personali. La scrittura resta legata all'origine consentita.
      if (richiesta.method === 'GET') {
        const salvato = await env.PUSH_KV.get(ACCESSIBILITA_KEY, 'json');
        const stati = salvato && salvato.stati && typeof salvato.stati === 'object'
          ? Object.values(salvato.stati) : [];
        return json({ stati: stati.filter((voce) => voce && typeof voce === 'object') }, 200, env);
      }
      if (richiesta.method !== 'POST') return json({ errore: 'metodo' }, 405, env);
      if (!origineConsentita(env, richiesta)) return json({ errore: 'origine' }, 403, env);
      if (troppoTaffrico(richiesta)) return json({ errore: 'troppe-richieste' }, 429, env);
      let corpo;
      try { corpo = await richiesta.json(); } catch (errore) { return json({ errore: 'json' }, 400, env); }
      const fermata = String(corpo && corpo.fermata || '').trim().slice(0, 32);
      const stato = String(corpo && corpo.stato || '').trim().toLowerCase();
      if (!/^[A-Za-z0-9_-]{1,32}$/.test(fermata)) return json({ errore: 'fermata' }, 400, env);
      if (['ok', 'guasto', 'manutenzione'].indexOf(stato) === -1) {
        return json({ errore: 'stato' }, 400, env);
      }
      const salvato = await env.PUSH_KV.get(ACCESSIBILITA_KEY, 'json');
      const stati = salvato && salvato.stati && typeof salvato.stati === 'object'
        ? Object.assign({}, salvato.stati) : {};
      const adesso = Date.now();
      stati[fermata] = {
        id: fermata,
        stato: stato,
        ascensore: stato,
        fonte: 'Segnalazione della comunità',
        ts: adesso,
        conferme: Math.min(20, (Number(stati[fermata] && stati[fermata].conferme) || 0) + 1)
      };
      const recenti = Object.values(stati)
        .filter((voce) => voce && Number(voce.ts) > adesso - 7 * 24 * 3600 * 1000)
        .sort((a, b) => Number(b.ts) - Number(a.ts))
        .slice(0, 200);
      const compattati = {};
      recenti.forEach((voce) => { compattati[voce.id] = voce; });
      await env.PUSH_KV.put(ACCESSIBILITA_KEY, JSON.stringify({ aggiornato: adesso, stati: compattati }));
      return json({ ok: true, stato: compattati[fermata] }, 200, env);
    }
    if (richiesta.method !== 'POST') return json({ errore: 'metodo' }, 405, env);
    if (!origineConsentita(env, richiesta)) return json({ errore: 'origine' }, 403, env);
    if (troppoTaffrico(richiesta)) return json({ errore: 'troppe-richieste' }, 429, env);
    let corpo;
    try {
      corpo = await richiesta.json();
    } catch (errore) {
      return json({ errore: 'json' }, 400, env);
    }
    if (!sottoscrizioneValida(corpo && corpo.sottoscrizione)) {
      return json({ errore: 'sottoscrizione' }, 400, env);
    }
    const id = await impronta(corpo.sottoscrizione.endpoint);
    if (url.pathname === '/iscrizione' || url.pathname === '/promemoria') {
      const precedente = await leggi(env, id);
      const promemoria = normalizzaPromemoria(corpo.promemoria);
      // L'app sincronizza ogni minuto mentre è aperta: senza questo confronto
      // le scritture (1.000 al giorno sul piano gratuito) finirebbero in poche
      // ore di app aperta.
      const preferiti = normalizzaPreferiti(corpo.preferiti || (precedente && precedente.preferiti));
      const silenzio = normalizzaSilenzio(corpo.silenzio || (precedente && precedente.silenzio));
      const uguale = precedente &&
        JSON.stringify(precedente.promemoria || []) === JSON.stringify(promemoria) &&
        JSON.stringify(precedente.preferiti || { linee: [], fermate: [] }) === JSON.stringify(preferiti) &&
        JSON.stringify(normalizzaSilenzio(precedente.silenzio)) === JSON.stringify(silenzio) &&
        JSON.stringify(precedente.sottoscrizione) === JSON.stringify(corpo.sottoscrizione);
      if (uguale) {
        return json({ id, promemoria: promemoria.length, invariato: true }, 200, env);
      }
      const record = {
        sottoscrizione: corpo.sottoscrizione,
        promemoria,
        // L'outbox non è un promemoria dell'app: una sincronizzazione mentre
        // un invio è fallito non deve cancellare il tentativo da ripetere.
        outbox: precedente && Array.isArray(precedente.outbox) ? precedente.outbox : [],
        creato: precedente ? precedente.creato : Date.now(),
        consegne: precedente ? Number(precedente.consegne) || 0 : 0,
        ultimoInvio: precedente ? precedente.ultimoInvio || null : null,
        ultimoErrore: precedente ? precedente.ultimoErrore || null : null,
        provaUltima: precedente ? precedente.provaUltima || null : null,
        // Il tetto giornaliero vive qui: se la sincronizzazione lo azzerasse,
        // l'app aperta ogni minuto lo rimetterebbe a zero e il limite non
        // esisterebbe più.
        ritardi: precedente ? precedente.ritardi || null : null,
        guardie: precedente ? precedente.guardie || null : null,
        inviate: precedente ? precedente.inviate || null : null,
        // Preferiti per gli avvisi di servizio: linee e fermate, mai coordinate.
        preferiti: normalizzaPreferiti(corpo.preferiti || (precedente && precedente.preferiti)),
        // Fascia scelta dall'utente per non ricevere push automatici.
        silenzio: silenzio,
        avvisiInviate: precedente ? precedente.avvisiInviate || null : null,
        prossimoAvvisi: null
      };
      record.prossimoAvvisi = preferiti.linee.length || preferiti.fermate.length
        ? Date.now() + AVVISI_OGNI : null;
      await scrivi(env, id, record);
      const indice = await leggiIndice(env);
      const prossima = prossimaScadenza(record);
      if (prossima == null) delete indice[id];
      else indice[id] = prossima;
      await scriviIndice(env, indice);
      return json({ id, promemoria: promemoria.length }, 200, env);
    }
    if (url.pathname === '/stato') {
      const record = await leggi(env, id);
      if (!record) return json({ iscritto: false }, 200, env);
      return json({
        iscritto: true,
        consegne: Number(record.consegne) || 0,
        ultimoInvio: record.ultimoInvio || null,
        ultimoErrore: record.ultimoErrore || null,
        provaUltima: record.provaUltima || null,
        guardie: record.guardie || null,
        inviateOggi: record.inviate && record.inviate.giorno === giornoLocale(Date.now())
          ? Object.keys(record.inviate.tags || {}).length : 0,
        promemoria: (record.promemoria || []).length,
        preferiti: normalizzaPreferiti(record.preferiti),
        silenzio: normalizzaSilenzio(record.silenzio),
        prossimo: prossimaScadenza(record)
      }, 200, env);
    }
    if (url.pathname === '/disiscrizione') {
      await env.PUSH_KV.delete('sub:' + id);
      const indice = await leggiIndice(env);
      if (id in indice) {
        delete indice[id];
        await scriviIndice(env, indice);
      }
      return json({ ok: true }, 200, env);
    }
    if (url.pathname === '/prova') {
      const vapid = vapidDi(env);
      if (!vapid) return json({ errore: 'vapid-non-configurato' }, 503, env);
      const record = await leggi(env, id);
      const adesso = Date.now();
      if (record && record.provaUltima && adesso - Number(record.provaUltima) < PROVA_MINIMA) {
        const attendi = Math.ceil((PROVA_MINIMA - (adesso - Number(record.provaUltima))) / 1000);
        return json({ errore: 'prova-ravvicinata', attendi: attendi }, 429, env);
      }
      const risposta = await inviaPush({
        sottoscrizione: corpo.sottoscrizione,
        payload: JSON.stringify({
          titolo: 'Muovi Bologna',
          corpo: 'Notifiche attive anche ad app chiusa.',
          fermata: ''
        }),
        vapid
      });
      if (risposta.status === 404 || risposta.status === 410) {
        // La sottoscrizione è stata revocata dal browser: tenerla ancora
        // significa continuare a dire «iscritto» a un telefono che non riceve.
        await env.PUSH_KV.delete('sub:' + id);
        const indice = await leggiIndice(env);
        if (id in indice) {
          delete indice[id];
          await scriviIndice(env, indice);
        }
        return json({ stato: risposta.status, scaduta: true, errore: 'sottoscrizione-scaduta' }, 410, env);
      }
      if (record) {
        record.provaUltima = adesso;
        if (risposta.ok) {
          record.ultimoInvio = adesso;
          record.consegne = (Number(record.consegne) || 0) + 1;
          record.ultimoErrore = null;
        } else {
          record.ultimoErrore = 'prova http ' + risposta.status;
        }
        await scrivi(env, id, record);
      }
      return json({ stato: risposta.status, registrata: !!record }, risposta.ok ? 200 : 502, env);
    }
    return json({ errore: 'rotta' }, 404, env);
  },

  async scheduled(evento, env, ctx) {
    ctx.waitUntil(
      consegna(env).catch((errore) => {
        // Un cron che fallisce in silenzio non si scopre mai: almeno resta nel log.
        console.error('consegna fallita', errore && errore.message ? errore.message : errore);
        return undefined;
      })
    );
  }
};

// Esportati per i test Node: il cron resta l'unico ingresso in produzione.
export {
  consegna, controllaGuardia, controllaAvvisi, controllaDeviazioni,
  estraiLineeDeviazione, normalizzaPreferiti,
  cancellataBus, cancellataTreno, ritardoBusFeed, ritardoCorsa,
  ritardoTreno, normalizzaPromemoria, normalizzaSilenzio, svuotaCache, inSilenzio, secondiDaTesto,
  corsaDaIndice, servizioAttivoIndice, baseCorsa, guardiaPrioritaria, limiteGuardia
};
