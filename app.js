import Utilita from './utilita.js';
import Hellobus from './hellobus.js';
import Avvisi from './avvisi.js';
import Accessibilita from './accessibilita.js';
import Affollamento from './affollamento.js';
import Ostacoli from './ostacoli.js';
import Cantieri from './cantieri.js';
import Rivendite from './rivendite.js';
import Zone30 from './zone30.js';
import Traffico from './traffico.js';
import Migliorie from './migliorie.js';
import Indirizzi from './indirizzi.js';
import PlusCode from './pluscode.js';
import Voce from './voce.js';
import Intelligenza from './intelligenza.js';
import TPERRouting from './routing.js';
import Posizioni from './posizioni.js';
import BusOne from './busone.js';
import SeguiBus from './segui-bus.js';
import Linee from './linee.js';
import Icone from './icone.js';
import VistaPercorso from './vista-percorso.js';
import Tariffe from './tariffe.js';
import Piedi from './piedi.js';
import Push from './push.js';
import StatoServizi from './stato-servizi.js';
import MappaCache from './mappa-cache.js';
import TreniLive from './treni-live.js';
import TreniStazione from './treni-stazione.js';
import ServiziSpeciali from './servizi-speciali.js';
import Deviazioni from './deviazioni.js';
import LineeTesto from './linee-testo.js';
import Tempo from './tempo.js';
import Flotta from './flotta.js';
import Ambiente from './ambiente.js';
import Mobilita from './mobilita.js';

/* Muovi Bologna — logica dell'app
   Dati fermate: open data TPER/Regione Emilia-Romagna
   Orari in tempo reale: web service pubblico HelloBus di TPER */
  // Le logiche pure vivono in moduli separati, così sono testabili a parte.
  const registroServizi = StatoServizi ? StatoServizi.crea() : null;
  // Criterio unico della scelta: «combinato» usa i pesi di intelligenza.js
  // (cambi, cammino, attesa, ora, ritardo a cascata) dentro la stessa soglia
  // del 15% sul tempo minimo. Senza il modulo resta il costo storico.
  const CRITERIO_PERCORSO = 'combinato';
  if (typeof TPERRouting !== 'undefined' && TPERRouting.impostaIntelligenza && window.Intelligenza) {
    TPERRouting.impostaIntelligenza(window.Intelligenza);
  }
  function aggiornaShell(patch) {
    if (window.Interfaccia && window.Interfaccia.shell) window.Interfaccia.shell(patch);
  }
  let menuAperto = false;
  let legendaAperta = false;

  /* ------------------------------------------------------------------ *
   * Configurazione
   * ------------------------------------------------------------------ */
  const URL_FERMATE = './data/fermate.json';
  const URL_LINEE = './data/linee-per-fermata.json';
  const URL_COLORI = './data/linee-colori.json';
  // L'APK incorpora il dataset: per aggiornarlo senza ripubblicare l'app si
  // legge la copia online e la si salva in localStorage. La PWA usa la propria
  // origine, così continua a funzionare anche su un altro dominio.
  const ORIGINE_DATI_REMOTA = 'https://tper-bus.vercel.app/data/';
  const APP_NATIVA = (function () {
    try {
      if (window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function') {
        return window.Capacitor.isNativePlatform();
      }
      if (window.Capacitor && window.Capacitor.platform) return window.Capacitor.platform !== 'web';
      return !!window.androidBridge;
    } catch (errore) {
      return false;
    }
  })();
  // Timeout per tipo di chiamata: i JSON grandi hanno più tempo, Nominatim ne
  // ha meno perché la ricerca deve restare reattiva mentre si scrive.
  const TIMEOUT_FETCH = 10000;
  const TIMEOUT_ORARI = 15000;
  const TIMEOUT_NOMINATIM = 5000;
  const TIMEOUT_OSRM = 8000;
  const K_FERMATE = 'tperzc_fermate_v2';
  const K_LINEE = 'tperzc_linee_v2';
  const K_COLORI = 'tperzc_colori_v1';
  const K_VERSIONE_DATI = 'tperzc_versione_dati_v1';
  const K_RECENTI = 'tperzc_recenti_v2';
  const K_TRATTA = 'tperzc_tratta_v2';
  const K_QUANDO = 'tperzc_quando_v1';
  const K_CAMMINATA = 'tperzc_camminata_v1';
  const K_MAX_CAMBI = 'tperzc_max_cambi_v1';
  const K_MENO_CAMMINO = 'tperzc_meno_cammino_v1';
  const K_AFFIDABILE = 'tperzc_affidabile_v1';
  const K_FERMATE_EVITATE = 'tperzc_fermate_evitate_v1';
  const K_ABBONAMENTO = 'tperzc_abbonamento_v1';
  const K_BIGLIETTO = 'tperzc_biglietto_v1';
  const K_EVITATE = 'tperzc_linee_evitate_v1';
  const K_PROXY = 'tperzc_proxy';
  const K_RELAY = 'tperzc_relay';
  const K_ONBOARDING = 'tperzc_onboarding_visto_v1';
  const K_PREFERITI = 'tperzc_preferiti_v1';
  const K_AVVISI = 'tperzc_avvisi_v1';
  const K_AVVISI_DATI = 'tperzc_avvisi_dati_v1';
  const AVVISI_TTL = 10 * 60 * 1000;
  const K_CANTIERI_DATI = 'tperzc_cantieri_dati_v1';
  const CANTIERI_TTL = 6 * 60 * 60 * 1000;
  const K_RIVENDITE_DATI = 'tperzc_rivendite_dati_v1';
  const RIVENDITE_TTL = 24 * 60 * 60 * 1000;
  const K_ZONE30_DATI = 'tperzc_zone30_dati_v1';
  const ZONE30_TTL = 7 * 24 * 60 * 60 * 1000;
  const K_TRAFFICO_DATI = 'tperzc_traffico_dati_v1';
  const TRAFFICO_TTL = 7 * 24 * 60 * 60 * 1000;
  // Accessibilità verificata: il dataset è vuoto di proposito finché non ci
  // sono fonti. La preferenza non trasforma mai uno «sconosciuto» in un «no».
  const K_ACCESSIBILITA = 'tperzc_accessibilita_v1';
  const K_ACCESSIBILITA_DATI = 'tperzc_accessibilita_dati_v1';
  const K_VOCE = 'tperzc_voce_navigazione_v1';
  const K_AVVISI_VISIVI = 'tperzc_avvisi_visivi_v1';
  const K_INVITO_AVVISI = 'tperzc_invito_avvisi_v1';
  const K_FEEDBACK_AVVISI = 'tperzc_feedback_avvisi_v1';
  const K_STEP_FREE = 'tperzc_step_free_v1';
  const K_ACCESSIBILITA_LIVE = 'tperzc_accessibilita_live_v1';
  const K_SESSIONE = 'tperzc_sessione_viaggio_v1';
  const ACCESSIBILITA_TTL = 6 * 60 * 60 * 1000;
  const ACCESSIBILITA_LIVE_TTL = 10 * 60 * 1000;
  const K_INDIRIZZI = 'tperzc_indirizzi_v2';
  // Storico delle osservazioni live: linea, giorno, ora e ritardo. La v2
  // teneva solo una media per linea e resta nel telefono come dato vecchio.
  const K_STORICO = 'tperzc_storico_ritardi_v3';
  const K_FISSE = 'tperzc_fermate_fisse_v1';
  const K_VIAGGI = 'tperzc_viaggi_salvati_v1';
  // Ultime tratte aperte: si salvano da sole per riaprirle con un tocco dalla
  // home, senza doverle salvare a mano. Restano nel telefono.
  const K_TRATTE_RECENTI = 'tperzc_tratte_recenti_v1';
  const K_ERRORI = 'tperzc_errori_v1';
  const K_TEMA = 'tperzc_tema_v1';
  const K_APERTE = 'tperzc_fermate_aperte_v1';
  const K_PUSH_PROPOSTO = 'tperzc_push_proposto_v1';
  const K_PUSH_RITARDI = 'tperzc_push_ritardi_v1';
  const K_PUSH_SILENZIO = 'tperzc_push_silenzio_v1';
  const K_PUSH_PROVA = 'tperzc_push_prova_v1';
  const K_GUARDIA = 'tperzc_guardia_v1';
  const K_FERIALE = 'tperzc_feriale_v1';
  const K_BRIEFING = 'tperzc_briefing_v1';
  const K_NAV = 'tperzc_navigazione_v1';
  const K_MAPPA_AGGIORNATA = 'tperzc_mappa_aggiornata_v1';
  const K_BICI = 'tperzc_bici_v2';
  const K_BICI_PREF = 'tperzc_bici_pref_v1';
  const K_OFFLINE = 'tperzc_offline_pack_v1';
  const K_DISPOSITIVO = 'tperzc_dispositivo_v1';
  const K_AFFOLLAMENTO_DATI = 'tperzc_affollamento_dati_v1';
  const K_OSTACOLI_DATI = 'tperzc_ostacoli_dati_v1';
  const K_BICI_NON_PRONTO = 'tperzc_bici_lingua_v1';
  // Livello delle zone: l'unica scelta di visualizzazione che l'utente fa a
  // mano. Resta nel telefono, senza account.
  const K_ZONE = 'tperzc_zone_v1';
  const K_LIVELLI_MAPPA = 'tperzc_livelli_mappa_v1';
  const K_TESTO = 'tperzc_testo_v1';
  const K_CONTRASTO = 'tperzc_alto_contrasto_v1';
  const K_FONT_LEGGIBILE = 'tperzc_dislessia_v1';
  const K_SEMPLICE = 'tperzc_semplice_v1';
  // Preferenze dei vecchi criteri di percorso, non più lette dall'app. Le
  // versioni con e senza prefisso coprono anche installazioni molto vecchie.
  const CHIAVI_CRITERI_OBSOLETI = [
    'tperzc_criterio_v1',
    'tperzc_criterio_default_v1',
    'tperzc_criterio_scelte_v1',
    'tperzc_criterio_proposto_v1',
    'criterio_v1',
    'criterio_default',
    'criterio_scelte',
    'criterio_proposto'
  ];
  const HELLOBUS = 'https://hellobuswsweb.tper.it/web-services/hellobus.asmx/QueryHellobus';
  const RELAY_PREDEFINITO = 'https://api.allorigins.win/raw?url=';
  // Worker Cloudflare personale per il relay CORS verso HelloBus. Se un giorno
  // viene rinominato, questo è l'unico punto da toccare in app.js.
  const RELAY_WORKER = 'https://hellobus-proxy.zeno-astolfi12.workers.dev/?url=';
  const INTERVALLO_LIVE = 30000;
  const NOMINATIM = 'https://nominatim.openstreetmap.org/search';
  const NOMINATIM_PAUSA = 1100;      // ms tra due richieste: è la policy d'uso di OSM
  const LUOGHI_MIN = 3;              // caratteri minimi prima di cercare un luogo o indirizzo
  const LUOGHI_MAX = 10;             // risultati Nominatim da chiedere e mostrare
  // Area servita dal bacino TPER: Bologna, Porretta, Vignola, Imola, Ferrara.
  // Un riquadro solo su Bologna tagliava fuori Porretta e la Val Samoggia.
  const NOMINATIM_VIEWBOX = '10.95,44.90,11.90,44.05';
  // Meteo attuale per la zona di partenza: open-meteo non chiede chiavi e
  // risponde in JSON. Si chiede una volta ogni quarto d'ora, mai bloccante.
  const METEO_URL = 'https://api.open-meteo.com/v1/forecast';
  const METEO_TTL = 15 * 60 * 1000;


  const FERMATE_FALLBACK = [
    { id: 'BO0001', nome: 'Bologna - Piazza Maggiore', tipo: 'bus', zona: '500', lat: 44.494373, lon: 11.343674 },
    { id: 'BO0003', nome: 'Bologna - Stazione Centrale', tipo: 'entrambi', zona: '500', lat: 44.5058, lon: 11.3426 },
    { id: 'BO0010', nome: 'San Lazzaro di Savena - Centro', tipo: 'bus', zona: '501', lat: 44.4735, lon: 11.4053 },
    { id: 'BO0016', nome: 'Casalecchio di Reno - Centro', tipo: 'bus', zona: '507', lat: 44.4775, lon: 11.2827 },
    { id: 'BO0021', nome: 'Zola Predosa - Centro', tipo: 'bus', zona: '571', lat: 44.4919, lon: 11.2199 },
    { id: 'BO0028', nome: 'Sasso Marconi - Centro', tipo: 'bus', zona: '581', lat: 44.4006, lon: 11.2467 },
    { id: 'BO0033', nome: 'Imola - Stazione', tipo: 'treno', zona: '510', lat: 44.3575, lon: 11.7165 }
  ];

  const PRINCIPALI = ['100', '2', '3', '601', '463', '397', 'TRN001', '500135', '500131'];

  /* ------------------------------------------------------------------ *
   * Stato
   * ------------------------------------------------------------------ */
  let fermate = [];
  let lineePerFermata = {};
  // `stato`: idle | ok | errore. In errore senza cache il banner dice
  // «non disponibili» invece di far credere che non ci siano avvisi.
  const avvisiStato = { stato: 'idle', dati: null, ts: 0, errore: null };
  const cantieriStato = { stato: 'idle', dati: null, ts: 0, errore: null };
  const rivenditeStato = { stato: 'idle', dati: null, ts: 0, errore: null };
  // Aria, pollini, meteo orario e allerta ARPAE: dati live per il punto aperto.
  const AMBIENTE_TTL_ARIA = 30 * 60 * 1000;
  const AMBIENTE_TTL_METEO = 30 * 60 * 1000;
  const AMBIENTE_TTL_ALLERTA = 15 * 60 * 1000;
  const ambienteStato = {
    chiave: '', lat: null, lon: null, luogo: '', aria: null, meteo: null,
    tsAria: 0, tsMeteo: 0, erroreAria: null, erroreMeteo: null
  };
  const cacheAmbiente = new Map();
  const allertaGlobale = { dati: null, ts: 0, errore: null };
  const richiesteAmbiente = {};
  let timerRenderAmbiente = null;
  const zone30Stato = { stato: 'idle', dati: null, ts: 0, errore: null };
  const trafficoStato = { stato: 'idle', dati: null, ts: 0, errore: null };
  const accessibilitaStato = { stato: 'idle', dati: null, ts: 0, errore: null, live: null, liveTs: 0, liveErrore: null };
  const affollamentoStato = { stato: 'idle', segnalazioni: [], ts: 0 };
  const ostacoliStato = { stato: 'idle', elenco: [], ts: 0 };
  let ostacoliMarker = [];
  let biciCache = null;
  const biciPreferenze = { evitaScalini: false, evitaSanPietrini: false, evitaStradeAffollate: false };
  const voceNavigazione = { ultimo: null };
  let coloriLinee = {};
  let aggiornato = null;
  // Oltre tre giorni senza aggiornamento il dato non è più affidabile per gli
  // orari: l'avviso resta, senza contare i giorni.
  const GIORNI_DATI_VECCHI = 3;

  function giorniDa(iso) {
    const parti = String(iso || '').split('-').map(Number);
    if (parti.length !== 3 || !parti[0] || !parti[1] || !parti[2]) return null;
    const quando = Date.UTC(parti[0], parti[1] - 1, parti[2]);
    const oggi = new Date();
    const adesso = Date.UTC(oggi.getFullYear(), oggi.getMonth(), oggi.getDate());
    return Math.round((adesso - quando) / 86400000);
  }

  const sel = { partenza: null, destinazione: null };
  // Riconoscimento vocale in corso: chiudere la ricerca deve fermare il microfono.
  let voceAscolto = null;

  // Lingua attiva: stessa regola di lingua.js (scelta salvata, altrimenti la
  // lingua del telefono). Serve anche quando il dizionario inglese non è ancora
  // caricato: ui/lingua.js arriva solo se la lingua è inglese.
  const K_LINGUA = 'tperzc_lingua_v1';
  const LINGUE_APP = ['it', 'en', 'ar', 'ro', 'ur', 'zh'];
  function linguaScelta() {
    try {
      const salvata = localStorage.getItem(K_LINGUA);
      if (LINGUE_APP.indexOf(salvata) >= 0) return salvata;
    } catch (errore) { /* storage negato: si resta in italiano */ }
    const nav = (typeof navigator !== 'undefined' && (navigator.language || '')) || '';
    const base = nav.toLowerCase().split(/[-_]/)[0];
    if (LINGUE_APP.indexOf(base) >= 0) return base;
    return /^en\b/i.test(nav) ? 'en' : 'it';
  }

  // La lingua non italiana (inglese o arabo, romeno, urdu, cinese) arriva da
  // ui/lingua.js solo quando serve: l'avvio in italiano non la scarica.
  function avviaLingua() {
    const scelta = linguaScelta();
    const rtl = scelta === 'ar' || scelta === 'ur';
    document.documentElement.setAttribute('lang', scelta);
    document.documentElement.setAttribute('dir', rtl ? 'rtl' : 'ltr');
    const riga = document.getElementById('menu-lingua');
    if (riga && !riga.dataset.linguaCollegata) {
      riga.dataset.linguaCollegata = '1';
      riga.checked = scelta === 'en';
      riga.addEventListener('change', () => {
        cambiaLingua(riga.checked ? 'en' : 'it');
      });
    }
    collegaSceltaLingua();
    if (scelta === 'it' || (window.Lingua && typeof window.Lingua.traduci === 'function')) return;
    const script = document.createElement('script');
    script.type = 'module';
    script.src = './ui/lingua.js';
    script.onload = () => { if (window.Lingua && window.Lingua.avvia) { try { window.Lingua.avvia(); } catch (e) { /* già avviato */ } } };
    document.head.appendChild(script);
  }

  function cambiaLingua(valore) {
    const scelta = LINGUE_APP.indexOf(valore) >= 0 ? valore : 'it';
    try { localStorage.setItem(K_LINGUA, scelta); } catch (errore) { /* niente storage */ }
    location.reload();
  }

  function collegaSceltaLingua() {
    const riga = $('menu-lingua-riga');
    if (!riga) return;
    let scelta = $('menu-lingua-scelta');
    if (!scelta) {
      scelta = document.createElement('select');
      scelta.id = 'menu-lingua-scelta';
      scelta.setAttribute('aria-label', 'Lingua');
      scelta.style.cssText = 'width:100%;padding:10px 12px;border-radius:12px;border:1px solid currentColor;background:transparent;color:inherit;font:inherit;margin:6px 0;';
      [['it', 'Italiano'], ['en', 'English'], ['ar', 'العربية'], ['ro', 'Română'], ['ur', 'اردو'], ['zh', '中文']].forEach((voce) => {
        const opzione = document.createElement('option');
        opzione.value = voce[0];
        opzione.textContent = voce[1];
        scelta.appendChild(opzione);
      });
      scelta.addEventListener('change', () => cambiaLingua(scelta.value));
      riga.parentNode.insertBefore(scelta, riga);
    }
    const attuale = linguaScelta();
    if (scelta.value !== attuale) scelta.value = attuale;
    const checkbox = $('menu-lingua');
    if (checkbox) {
      checkbox.checked = attuale === 'en';
      const rigaLabel = checkbox.closest('label');
      if (rigaLabel) rigaLabel.style.display = 'none';
    }
  }

  // Le finestre di sistema (prompt) non passano dal dizionario del DOM.
  function testoUI(italiano, inglese) {
    try {
      const lingua = linguaScelta();
      if (lingua === 'it') return italiano;
      if (lingua === 'en') return inglese;
      if (window.Lingua && typeof window.Lingua.traduci === 'function' && typeof window.Lingua.traduceTesto === 'function') {
        return window.Lingua.traduceTesto(italiano) || inglese;
      }
      return italiano;
    } catch (errore) {
      return italiano;
    }
  }
  // L'abbonamento urbano è una preferenza che vale per tutti i viaggi, non una
  // scelta del singolo percorso: come i minuti a piedi sopravvive al ricarico.
  let abbonamento = leggi(K_ABBONAMENTO) === '1';

  // Una sola porta per la preferenza: stato e localStorage restano allineati
  // anche quando si arriva dalla scheda del biglietto o dal menu.
  function impostaAbbonamento(valore) {
    abbonamento = valore === true;
    scrivi(K_ABBONAMENTO, abbonamento ? '1' : '0');
  }
  // Quanto è disposto a camminare l'utente: da 3 a 25 minuti. È il tetto per i
  // tratti a piedi che il pianificatore può proporre (fermate vicine e cambi).
  const CAMMINATA_MIN = 3;
  const CAMMINATA_MAX = 25;
  const CAMMINATA_DEFAULT = 10;
  const PASSO_METRI_SECONDO = 1.25;   // passo medio, lo stesso della navigazione

  function leggiCamminata() {
    const salvato = parseInt(leggiJSON(K_CAMMINATA), 10);
    if (!isFinite(salvato)) return CAMMINATA_DEFAULT;
    return Math.min(CAMMINATA_MAX, Math.max(CAMMINATA_MIN, salvato));
  }

  let camminata = leggiCamminata();

  // Il percorso migliore lo sceglie il motore: qui non c'è nessuna preferenza
  // da salvare né due criteri da confrontare.

  function raggioCamminata() {
    return Math.round(camminata * 60 * PASSO_METRI_SECONDO);
  }

  // Linee che l'utente non vuole più vedere proposte: si passano al motore
  // come "vietate" in ogni ricerca, alternative comprese. Il motore le salta
  // in salita, quindi non compaiono nemmeno come cambio intermedio.
  function lineeEvitate() {
    const elenco = leggiJSON(K_EVITATE);
    if (!Array.isArray(elenco)) return [];
    return elenco.map((voce) => String(voce).toUpperCase()).filter(Boolean);
  }

  // Preferenze di percorso: massimo cambi, meno cammino e fermate da evitare.
  // Sono scelte dell'utente, non euristiche del motore: restano salvate e
  // vengono passate a ogni ricerca, alternative comprese.
  const MAX_CAMBI_DEFAULT = 3;

  function maxCambiPreferito() {
    const salvato = parseInt(leggiJSON(K_MAX_CAMBI), 10);
    if (!isFinite(salvato)) return MAX_CAMBI_DEFAULT;
    return Math.min(MAX_CAMBI_DEFAULT, Math.max(0, salvato));
  }

  function impostaMaxCambi(valore) {
    const scelto = Math.min(MAX_CAMBI_DEFAULT, Math.max(0, parseInt(valore, 10) || 0));
    scrivi(K_MAX_CAMBI, String(scelto));
    routing.chiave = null;
    if (sel.partenza && sel.destinazione) calcolaPercorso();
  }

  function menoCammino() {
    return leggi(K_MENO_CAMMINO) === '1';
  }

  function impostaMenoCammino(attivo) {
    scrivi(K_MENO_CAMMINO, attivo ? '1' : '0');
    if (attivo) scrivi(K_AFFIDABILE, '0');
    const check = $('check-affidabile');
    if (check && check.checked) check.checked = false;
    routing.chiave = null;
    if (sel.partenza && sel.destinazione) calcolaPercorso();
  }

  // La preferenza per l'affidabilità non è un verdetto: sceglie, tra i
  // percorsi entro il 15% dal più veloce, quello con lo storico migliore.
  // Senza osservazioni sufficienti il costo resta neutro.
  function affidabilePreferito() {
    return leggi(K_AFFIDABILE) === '1';
  }

  function impostaAffidabile(attivo) {
    scrivi(K_AFFIDABILE, attivo ? '1' : '0');
    if (attivo) scrivi(K_MENO_CAMMINO, '0');
    const check = $('check-meno-cammino');
    if (check && check.checked) check.checked = false;
    routing.chiave = null;
    if (sel.partenza && sel.destinazione) calcolaPercorso();
    mostraToast(attivo
      ? 'Priorità alle corse più affidabili, entro il 15% di tempo in più'
      : 'Criterio equilibrato ripristinato');
  }

  function criterioPercorso() {
    if (affidabilePreferito()) return 'affidabile';
    return menoCammino() ? 'cammino' : CRITERIO_PERCORSO;
  }

  function fermateEvitate() {
    const elenco = leggiJSON(K_FERMATE_EVITATE);
    if (!Array.isArray(elenco)) return [];
    return elenco.map((voce) => String(voce)).filter(Boolean).slice(0, 20);
  }

  function renderFermateEvitate() {
    const box = $('menu-fermate-evitate-lista');
    if (!box) return;
    const fermate = fermateEvitate().map((id) => {
      const fermata = fermataPerId(id);
      return { id, nome: fermata ? nomeLuogo(fermata) : id };
    });
    window.Interfaccia.monta(box, 'ListaFermateEvitate', { fermate });
  }

  function impostaFermateEvitate(elenco) {
    const pulite = [];
    (elenco || []).forEach((voce) => {
      const id = String(voce || '').trim();
      if (id && pulite.indexOf(id) < 0) pulite.push(id);
    });
    scrivi(K_FERMATE_EVITATE, JSON.stringify(pulite.slice(0, 20)));
    routing.chiave = null;
    renderFermateEvitate();
    if (sel.partenza && sel.destinazione) calcolaPercorso();
  }

  function alternaFermataEvitata(id) {
    if (!id) return;
    const elenco = fermateEvitate();
    const gia = elenco.indexOf(id) >= 0;
    impostaFermateEvitate(gia ? elenco.filter((voce) => voce !== id) : elenco.concat(id));
    const fermata = fermataPerId(id);
    mostraToast(gia
      ? (fermata ? nomeLuogo(fermata) : id) + ' di nuovo proposta'
      : (fermata ? nomeLuogo(fermata) : id) + ' esclusa dai percorsi');
    if (vistaAttiva === 'orari') renderLive();
  }

  function vietatePer(extra) {
    const elenco = lineeEvitate();
    (extra || []).forEach((voce) => {
      const linea = String(voce).toUpperCase();
      if (elenco.indexOf(linea) < 0) elenco.push(linea);
    });
    return elenco;
  }

  function renderEvitate() {
    const box = $('menu-evitate-lista');
    if (!box) return;
    window.Interfaccia.monta(box, 'ListaEvitate', { linee: lineeEvitate() });
  }

  // Una sola porta per la preferenza: salva, ridisegna il menu e ricalcola il
  // percorso già aperto, così l'effetto si vede subito.
  function impostaLineeEvitate(elenco) {
    const pulite = [];
    (elenco || []).forEach((voce) => {
      const linea = String(voce || '').trim().toUpperCase();
      if (linea && /^[A-Z0-9]{1,5}$/.test(linea) && pulite.indexOf(linea) < 0) pulite.push(linea);
    });
    scrivi(K_EVITATE, JSON.stringify(pulite.slice(0, 20)));
    routing.chiave = null;
    renderEvitate();
    if (sel.partenza && sel.destinazione) calcolaPercorso();
  }
  let mappa = null;
  let mappa3d = false;
  // I filtri delle fermate vanno riapplicati quando lo stile finisce di
  // caricare: durante il caricamento MapLibre può non accettarli.
  let visibilitaDaAggiornare = false;
  let timerScala = null;
  const marker = { partenza: null, destinazione: null, fermata: null };
  let statoSheet = 'meta';
  let dettaglioAperto = false;
  let contestoSheet = 'ricerca';
  let vistaAttiva = 'percorso';
  // Home a un quarto: due linguette compatte e un'espansione esplicita.
  let homeLinguetta = null;
  let homeTutte = false;
  // L'overlay di ricerca è un livello vero: il tasto indietro lo chiude prima
  // di toccare il viaggio o uscire dall'app.
  let overlayStoria = false;
  let overlayTorna = false;
  let campoAttivo = null;
  let stopLiveRuolo = 'partenza';
  let miniFermata = null;
  let posizioneUtente = null;
  // Ultimo meteo letto: `camminoPesante` è quello che passa al motore.
  const meteo = {
    ts: 0, pioggia: false, neve: 0, mm: 0, vento: 0, codice: null,
    temperatura: null, luogo: '', camminoPesante: false, caricamento: false, errore: null
  };
  // Codici WMO che significano strada bagnata (pioggia, rovesci, temporale,
  // neve): con questi il cammino pesa il doppio.
  const METEO_BAGNATO = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85, 86, 95, 96, 99];

  // Navigazione guidata: posizione continua, passo corrente, mappa in follow.
  const navigazione = {
    attiva: false, watchId: null, ultima: null, precisione: null,
    passi: [], indice: 0, follow: true, inquadrato: false, ultimoVolo: 0, arrivo: null,
    manovra: 0, manovraPasso: -1,
    discesaAvvisata: null, cambioAvvisato: null, avvisiFatti: {}
  };
  // Una sola proposta di reroute per evento: il percorso non cambia finché
  // l'utente non preme «Accetta». `ignorati` evita di riproporre lo stesso
  // evento per tutta la navigazione.
  const reroute = { proposto: null, ignorati: {}, calcolo: false, inAttesa: null };
  let timerReroute = null;
  let timerReroutePrimo = null;
  // Un avviso alla volta, senza timer che lo facciano sparire: la coda serve
  // solo quando due eventi arrivano insieme.
  const avvisoVisivoStato = { corrente: null, coda: [], tag: null, focus: null };
  let eventoPushInAttesa = null;
  let eventoPushTentativi = 0;
  let timerFeedbackAvviso = null;
  let ultimoAvvisoConfermato = null;
  let markerBusNavigazione = null;
  let markerUtente = null;
  let markerUtenteAggiunto = false;
  let gpsWatch = null;
  let popupPunto = null;
  let sopprimiTapMappa = false;
  let eventoInstallazione = null;
  let liveAbort = null;
  let timerLive = null;
  let trascinando = false;
  let sopprimiClick = false;
  const indirizziCache = new Map();
  let indirizziAbort = null;
  let ultimaRichiestaIndirizzi = 0;
  const suggerimenti = { token: 0, campo: null, query: '', gruppi: [], indirizzi: [], linee: [], caricamento: false, errore: false, modifica: false, area: null };
  // Linea aperta nella vista dedicata e provenienza della vista orari.
  const lineaVista = { nome: null, variante: null, capolinea: null, fermata: null, ora: null, corsa: null, precedenti: false };
  // I servizi speciali (easter egg stagionali) arrivano da
  // data/servizi-speciali.json: decide la finestra, non il nome della linea.
  let serviziSpeciali = [];
  const K_SERVIZI = 'tperzc_servizi_speciali_v1';
  const K_CONFIG_APP = 'tperzc_config_app_v1';
  // Override pubblicato dalla pagina admin: se c'è, vince sul file incluso.
  const URL_SERVIZI_ADMIN = 'https://muovi-bologna-push.zeno-astolfi12.workers.dev/servizi';
  const URL_CONFIG_APP = 'https://muovi-bologna-push.zeno-astolfi12.workers.dev/config-app';
  // Configurazione centrale: banner, manutenzione, funzioni e predefiniti.
  // Se il Worker non risponde si usa la copia salvata, poi i valori di base.
  let configRemota = null;
  let promessaConfigApp = null;

  function configAppDefault() {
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

  function normalizzaConfigApp(dati) {
    const base = configAppDefault();
    const v = dati && typeof dati === 'object' ? dati : {};
    const banner = v.banner && typeof v.banner === 'object' ? v.banner : {};
    const manutenzione = v.manutenzione && typeof v.manutenzione === 'object' ? v.manutenzione : {};
    const funzioni = v.funzioni && typeof v.funzioni === 'object' ? v.funzioni : {};
    const predefiniti = v.predefiniti && typeof v.predefiniti === 'object' ? v.predefiniti : {};
    const tipo = ['info', 'avviso', 'urgente'].indexOf(banner.tipo) !== -1 ? banner.tipo : 'info';
    const link = /^https:\/\/[^\s]+$/i.test(String(banner.link || '')) ? String(banner.link).slice(0, 300) : '';
    return {
      banner: {
        attivo: banner.attivo === true,
        testo: String(banner.testo || '').slice(0, 180),
        etichetta: String(banner.etichetta || '').slice(0, 30),
        tipo: tipo,
        link: link
      },
      manutenzione: {
        attiva: manutenzione.attiva === true,
        testo: String(manutenzione.testo || '').slice(0, 220),
        finoA: String(manutenzione.finoA || '').slice(0, 40)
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
        tema: ['auto', 'chiaro', 'scuro'].indexOf(predefiniti.tema) !== -1 ? predefiniti.tema : base.predefiniti.tema,
        testo: ['normale', 'grande', 'molto-grande'].indexOf(predefiniti.testo) !== -1 ? predefiniti.testo : base.predefiniti.testo,
        contrasto: ['auto', 'normale', 'alto'].indexOf(predefiniti.contrasto) !== -1 ? predefiniti.contrasto : base.predefiniti.contrasto
      }
    };
  }

  function configFunzione(nome) {
    if (!configRemota || !configRemota.funzioni) return true;
    return configRemota.funzioni[nome] !== false;
  }

  function aggiornaBannerConfig() {
    const c = configRemota || configAppDefault();
    const manutenzione = c.manutenzione || {};
    const banner = c.banner || {};
    let tipo = '';
    let testo = '';
    let etichetta = '';
    let link = '';
    let nota = '';
    // La manutenzione vince sul messaggio normale: è la comunicazione più
    // importante e non deve sparire dietro un avviso promozionale.
    if (manutenzione.attiva && manutenzione.testo) {
      tipo = 'urgente';
      etichetta = 'Manutenzione';
      testo = manutenzione.testo;
      nota = manutenzione.finoA ? 'Fino a ' + manutenzione.finoA : '';
    } else if (banner.attivo && banner.testo) {
      tipo = banner.tipo || 'info';
      etichetta = banner.etichetta || (tipo === 'info' ? 'Avviso' : 'Attenzione');
      testo = banner.testo;
      link = banner.link || '';
    }
    aggiornaShell({ bannerConfig: testo ? { tipo, etichetta, testo, nota, link } : null });
  }

  function applicaPredefinitiConfig() {
    if (!configRemota) return;
    const predefiniti = configRemota.predefiniti || {};
    if (!leggi(K_TEMA) && (predefiniti.tema === 'chiaro' || predefiniti.tema === 'scuro')) {
      applicaTema(predefiniti.tema === 'scuro', false);
    }
    if (!leggi(K_TESTO) && (predefiniti.testo === 'grande' || predefiniti.testo === 'molto-grande')) {
      applicaTesto(predefiniti.testo, false);
    }
    if (!leggi(K_CONTRASTO) && (predefiniti.contrasto === 'normale' || predefiniti.contrasto === 'alto')) {
      applicaContrasto(predefiniti.contrasto === 'alto', false);
    }
  }

  function applicaConfigApp() {
    const funzioni = configRemota ? configRemota.funzioni : configAppDefault().funzioni;
    aggiornaShell({ aspetto: { funzioni: {
      notizie: funzioni.notizie === false ? 'off' : 'on',
      deviazioni: funzioni.deviazioni === false ? 'off' : 'on',
      serviziSpeciali: funzioni.serviziSpeciali === false ? 'off' : 'on',
      zone: funzioni.zone === false ? 'off' : 'on',
      meteo: funzioni.meteo === false ? 'off' : 'on',
      voce: funzioni.voce === false ? 'off' : 'on',
      accessibilita: funzioni.accessibilita === false ? 'off' : 'on'
    } } });
    if (funzioni.voce === false) spegniVoce();
    applicaPredefinitiConfig();
    aggiornaBannerConfig();
  }

  function caricaConfigApp() {
    if (promessaConfigApp) return promessaConfigApp;
    promessaConfigApp = (async () => {
      let dati = null;
      try {
        const risposta = await fetchConTimeout(URL_CONFIG_APP, 3500, { tentativi: 1, cache: 'no-store' });
        if (risposta.ok) dati = await risposta.json().catch(() => null);
      } catch (errore) {
        dati = null;
      }
      if (!dati) {
        const salvato = leggiJSON(K_CONFIG_APP);
        if (salvato) dati = salvato;
      }
      configRemota = normalizzaConfigApp(dati);
      if (dati) scrivi(K_CONFIG_APP, JSON.stringify(configRemota));
      applicaConfigApp();
      return configRemota;
    })().finally(() => { promessaConfigApp = null; });
    return promessaConfigApp;
  }
  // Easter egg per il Primo Aprile
  const APRIL_FOOLS = {
    nome: 'APRIL FOOLS BUS',
    piazza: 'APRIL',
    polo: 'APRIL-FOOL',
    partenza: 0,
    arrivo: 15 * 60
  };
  const APRIL_FOOLS_STOP = {
    id: 'APRIL-FOOL',
    nome: 'Polo April Fools',
    tipo: 'bus',
    zona: '000',
    lat: 44.494373,
    lon: 11.343674,
    indirizzo: 'Via delle Burle'
  };
  // Easter egg per Halloween
  const HALLWEEN = {
    nome: 'HALLOWEEN EXPRESS',
    piazza: '100',
    polo: 'HALLOWEEN-TOWER',
    partenza: 0,
    arrivo: 15 * 60
  };
  const HALLWEEN_STOP = {
    id: 'HALLOWEEN-TOWER',
    nome: 'Torre Stregata',
    tipo: 'bus',
    zona: '999',
    lat: 91,
    lon: 0,
    indirizzo: 'Castello di Halloween'
  };
  // Easter egg per Capodanno
  const CAPODANNO = {
    nome: 'CAPODANNO BUS',
    piazza: '100',
    polo: 'CAPODANNO-SOLE',
    partenza: 0,
    arrivo: 15 * 60
  };
  const CAPODANNO_STOP = {
    id: 'CAPODANNO-SOLE',
    nome: 'Sole di Mezzanotte',
    tipo: 'bus',
    zona: '999',
    lat: 95,
    lon: 0,
    indirizzo: 'Piazza del Capodanno'
  };
  let vistaRitorno = null;
  // Pannello del percorso com'era prima di aprire linea o orari: tornando
  // indietro si ritrova la stessa posizione, non sempre il pannello a metà.
  let statoPercorsoSospeso = null;
  // Diagnostica di campo: il caricamento dati alimenta il log errori, relay,
  // latenza e storico alimentano il pannello ?debug=1.
  const diagnostica = { caricamentoMs: null, relay: null, ms: null, corse: 0, conRitardo: 0, tappe: 0, storico: null, ts: null, salute: null, saluteReport: null };
  // Durante il ripristino da un tasto indietro non si aggiungono altre voci.
  let ripristinandoStoria = false;
  let lineeInCaricamento = false;

  const live = { items: [], ts: 0, lettoIl: 0, fonte: '', stantio: false, parziale: false, stato: 'idle', caricamento: false, errore: null, stopId: null, avviso: '', fermata: null, avvisa: null };
  // Varianti BusOne per la fermata aperta: gli orari GTFS hanno solo la linea
  // base, il feed delle corse dice anche 19C, 94/ e così via.
  const variantiBusOne = { chiave: null, ts: 0, perFermata: new Map(), token: 0 };
  // Puntini dei bus sulla mappa mentre si guarda una fermata: posizione
  // stimata dall'orario o dal tempo reale, mai un GPS che non abbiamo.
  const busMappa = {
    marker: [], elementi: [], token: 0, fermata: null, ultimi: [], inquadrata: null, ts: 0,
    // Mezzi di tutta la rete: strato separato dai bus di una fermata.
    tuttiAttivo: false, tuttiMarker: [], tuttiVeicoli: [], tuttiTimer: null,
    tuttiCaricando: false, tuttiUltimoDisegno: 0
  };

  const $ = (id) => document.getElementById(id);
  // Set unico di icone: Lucide inline, nessuna CDN e nessun font esterno.
  // Le icone nuove restano compatibili con un service worker precedente che
  // servisse ancora il vecchio icone.js: in quel caso si usa «info» invece di
  // far fallire il primo disegno.
  function iconaSicura(nome, dimensione) {
    try {
      return Icone.svg(nome, dimensione);
    } catch (errore) {
      return Icone.svg('info', dimensione);
    }
  }
  // Funzioni pure (contrasto, cache, inviti) verificate da tests/utilita.test.js.
  const MENO_MOVIMENTO = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // Con "riduci movimento" attivo la mappa salta invece di volare.
  function durataMovimento(ms) { return MENO_MOVIMENTO ? 0 : ms; }

  // Feedback tattile leggero sui comandi: 8 ms, non un avviso. Dove l'API non
  // c'è (iPhone) o il sistema la blocca non succede niente.
  function vibraTocco() {
    if (typeof navigator === 'undefined' || !navigator.vibrate) return;
    try { navigator.vibrate(8); } catch (errore) { /* niente */ }
  }

  document.addEventListener('pointerdown', (evento) => {
    const bersaglio = evento.target;
    if (!bersaglio || typeof bersaglio.closest !== 'function') return;
    if (bersaglio.closest('button, [role="tab"], select, input[type="range"], #grab')) vibraTocco();
  }, { passive: true });

  /* ------------------------------------------------------------------ *
   * Utility
   * ------------------------------------------------------------------ */
  function esc(valore) {
    return String(valore == null ? '' : valore)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function leggi(chiave) {
    try { return localStorage.getItem(chiave); } catch (e) { return null; }
  }
  function scrivi(chiave, valore) {
    try { localStorage.setItem(chiave, valore); } catch (e) { /* storage non disponibile */ }
  }
  function leggiJSON(chiave) {
    try { return JSON.parse(localStorage.getItem(chiave) || 'null'); } catch (e) { return null; }
  }
  // Una passata sola all'avvio: dopo la prima esecuzione le chiavi non ci sono
  // più, quindi le aperture successive non tolgono niente. Non serve un
  // marcatore "già pulito", che sarebbe un'altra chiave da dichiarare.
  function pulisciCriteriObsoleti() {
    try {
      CHIAVI_CRITERI_OBSOLETI.forEach((chiave) => localStorage.removeItem(chiave));
    } catch (e) { /* storage non disponibile */ }
  }
  function normalizza(testo) {
    return (testo || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  function due(valore) { return String(valore).padStart(2, '0'); }
  // "0,00 €" non deve comparire da nessuna parte: zero significa che il viaggio
  // è coperto dall'abbonamento, e va detto così.
  function euro(valore) {
    if (valore == null) return '';
    return valore === 0 ? 'Incluso' : valore.toFixed(2).replace('.', ',') + ' €';
  }
  function tipoEtichetta(tipo) {
    return tipo === 'treno' ? 'Treno' : tipo === 'entrambi' ? 'Bus e treno' : 'Bus';
  }
  function classeTipo(tipo) {
    return tipo === 'treno' ? 'treno' : 'bus';
  }
  function debounce(fn, ms) {
    let t = null;
    return function () {
      const args = arguments;
      clearTimeout(t);
      t = setTimeout(() => fn.apply(null, args), ms);
    };
  }
  function orarioCorto(data) {
    return new Date(data).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  }
  // Le linee davvero presenti negli orari per fermata, calcolate una volta
  // per indice: servono ad allineare la scheda fermata alla mappa.
  let cacheLineeFermata = { indice: null, mappa: new Map() };
  function lineeDaOrariAllaFermata(fermata) {
    const indice = lineeIndice();
    if (!indice || typeof Linee === 'undefined') return null;
    if (cacheLineeFermata.indice !== indice) {
      const perFermata = new Map();
      indice.forEach((linea) => {
        linea.gruppi.forEach((gruppo) => {
          gruppo.fermate.forEach((id) => {
            const chiave = String(id);
            let set = perFermata.get(chiave);
            if (!set) { set = new Set(); perFermata.set(chiave, set); }
            set.add(linea.nome);
          });
        });
      });
      cacheLineeFermata = { indice: indice, mappa: perFermata };
    }
    const set = cacheLineeFermata.mappa.get(String(fermata.id));
    return set ? Array.from(set) : [];
  }

  function lineaDi(fermata) {
    const ufficiali = lineePerFermata[fermata.id] || [];
    const daOrari = (lineeDaOrariAllaFermata(fermata) || []).filter((nome) => !servizioSpecialePerNome(nome));
    if (!daOrari.length || typeof Linee.allineaLinee !== 'function') return ufficiali;
    return Linee.allineaLinee(ufficiali, daOrari);
  }

  // La chiave condivisa da mappa, chip e filtri: S1A/S1B sono la stessa S1,
  // mentre N5 resta N5 (la lettera finale non sempre è una variante).
  function baseLineaMappa(nome) {
    if (typeof Linee !== 'undefined' && typeof Linee.base === 'function') return Linee.base(nome);
    return lineaBase(nome);
  }

  // Il nome interno resta S1A per orari, ricerca e filtri; quello che si legge
  // è la categoria del treno: REG, RV o MEX.
  function etichettaLinea(nome, tipo) {
    if ((tipo === 1 || tipo === 2) && typeof TPERRouting !== 'undefined' &&
        typeof TPERRouting.etichettaTreno === 'function') {
      return TPERRouting.etichettaTreno(nome);
    }
    return nome;
  }

  function lineeDellaFermata(fermata) {
    const viste = new Set();
    const elenco = [];
    (lineaDi(fermata) || []).forEach((nome) => {
      const base = baseLineaMappa(nome);
      if (!base || viste.has(base)) return;
      viste.add(base);
      elenco.push({ nome: nome, base: base });
    });
    return elenco;
  }

  function nomeCapolinea(id) {
    const f = fermataPerId(id);
    return f ? nomeFermataBreve(f.nome, f.tipo) : String(id == null ? '' : id);
  }

  function secondiAdesso() {
    return Tempo.secondiGiorno();
  }

  // La fermata mostra sempre il giorno e l'ora reali: niente macchina del tempo.
  function mappaAdesso() {
    return true;
  }

  function giornoMappa() {
    return oggiISO();
  }

  function oraMappa() {
    return oraAdesso();
  }

  function secondiMappa() {
    return secondiAdesso();
  }

  function dataMappa() {
    return dataDaGiornoEOra(giornoMappa(), oraMappa());
  }

  /**
   * Tutto quello che serve a una riga di linea nella fermata: capolinea,
   * prossime fermate, prossima corsa e stato rispetto all'ora attuale.
   */
  function infoLineaFermata(fermata, base) {
    const indice = lineeIndice();
    if (!indice || !Linee.tragittiAllaFermata) return null;
    const voci = Linee.tragittiAllaFermata(indice, fermata.id)
      .filter((voce) => voce.base === base)
      .sort((a, b) => (b.corse || 0) - (a.corse || 0));
    if (!voci.length) return null;
    const tipo = voci[0].tipo;
    const capolinea = [];
    const visti = new Set();
    voci.forEach((voce) => {
      const id = String(voce.capolinea == null ? '' : voce.capolinea);
      if (!id || visti.has(id)) return;
      visti.add(id);
      capolinea.push({ id: voce.capolinea, nome: nomeCapolinea(voce.capolinea) });
    });
    const fermate = (voci[0].fermate || []).slice();
    const posizione = fermate.findIndex((id) => String(id) === String(fermata.id));
    const prossime = posizione >= 0 ? fermate.slice(posizione + 1, posizione + 4) : [];
    const adesso = secondiMappa();
    const tutte = partenzeDelGiorno(fermata)
      .filter((partenza) => baseLineaMappa(partenza.linea) === base);
    const partenze = tutte.filter((partenza) => partenza.orario >= adesso - 60);
    const prossima = partenze[0] || null;
    const attesa = prossima ? Math.max(0, Math.round((prossima.orario - adesso) / 60)) : null;
    // Una riga per direzione, non una sola corsa scelta a caso: l'utente deve
    // vedere sia "verso Beolco" sia "verso San Sisto", compresa l'ultima corsa
    // quando la giornata sta finendo.
    const perDirezione = new Map();
    capolinea.forEach((capo) => {
      perDirezione.set(String(capo.id), { id: capo.id, nome: capo.nome, corse: [] });
    });
    tutte.forEach((partenza) => {
      const chiave = String(partenza.capolineaId == null ? partenza.capolinea : partenza.capolineaId);
      if (!chiave) return;
      if (!perDirezione.has(chiave)) {
        perDirezione.set(chiave, {
          id: partenza.capolineaId,
          nome: nomeCapolinea(partenza.capolineaId) || partenza.capolinea || 'Capolinea',
          corse: []
        });
      }
      perDirezione.get(chiave).corse.push(partenza);
    });
    const direzioni = Array.from(perDirezione.values()).map((direzione) => {
      const future = direzione.corse.filter((partenza) => partenza.orario >= adesso - 60);
      const ultima = direzione.corse.length ? direzione.corse[direzione.corse.length - 1] : null;
      const prossimaDirezione = future[0] || null;
      const attesaDirezione = prossimaDirezione
        ? Math.max(0, Math.round((prossimaDirezione.orario - adesso) / 60))
        : null;
      return {
        id: direzione.id,
        nome: direzione.nome,
        corse: direzione.corse.length,
        prossima: prossimaDirezione,
        ultima: ultima,
        attesa: attesaDirezione,
        attiva: attesaDirezione != null && attesaDirezione <= 60
      };
    }).sort((a, b) => {
      const oa = a.prossima ? a.prossima.orario : 86400;
      const ob = b.prossima ? b.prossima.orario : 86400;
      return oa - ob || a.nome.localeCompare(b.nome, 'it');
    });
    return {
      base: base,
      tipo: tipo,
      nome: voci[0].nome,
      colore: coloreLinea(voci[0].nome),
      capolinea: capolinea,
      fermate: fermate,
      prossime: prossime.map((id) => ({ id: id, nome: nomeCapolinea(id) })),
      prossima: prossima,
      direzioni: direzioni,
      partenze: partenze.map((partenza) => ({
        orario: partenza.orario,
        capolineaId: partenza.capolineaId,
        capolinea: partenza.capolinea
      })),
      attesa: attesa,
      attiva: direzioni.some((direzione) => direzione.attiva)
    };
  }

  function lineeSpeciali(fermata) {
    const visibili = new Set(lineeDellaFermata(fermata).map((voce) => voce.base));
    const viste = new Set();
    return (lineePerFermata[fermata.id] || []).filter((nome) => {
      const base = baseLineaMappa(nome);
      if (visibili.has(base) || viste.has(base)) return false;
      viste.add(base);
      return true;
    });
  }

  // Colore ufficiale della linea dal GTFS TPER (route_color): lo stesso sulla
  // scheda viaggio e sul tracciato in mappa.
  function coloreLinea(nome) {
    if (nome == null) return null;
    const testo = String(nome).trim();
    const chiavi = [testo, testo.toUpperCase()];
    // HelloBus aggiunge la variante alla linea (es. 60A, 20A), mentre il GTFS
    // colora la linea base (60, 20): senza questo il badge reale restava rosso.
    const variante = /^(\d+)(?:[A-Za-z]+|\/)$/.exec(testo);
    if (variante) chiavi.push(variante[1]);
    for (let i = 0; i < chiavi.length; i += 1) {
      const chiave = chiavi[i];
      if (!Object.prototype.hasOwnProperty.call(coloriLinee, chiave)) continue;
      const voce = coloriLinee[chiave];
      if (Array.isArray(voce) && voce[0]) return voce;
    }
    return null;
  }

  // Sul basemap chiaro i colori ufficiali molto chiari si perdono: per la
  // linea in mappa si scuriscono appena, il badge resta quello ufficiale.
  function coloreTracciato(nome) {
    const voce = coloreLinea(nome);
    if (!voce) return null;
    const hex = voce[0].replace('#', '');
    const canali = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
    if (canali.some((c) => !isFinite(c))) return voce[0];
    const luminanza = (0.2126 * canali[0] + 0.7152 * canali[1] + 0.0722 * canali[2]) / 255;
    if (luminanza <= 0.62) return voce[0];
    return '#' + canali.map((c) => Math.round(c * 0.66).toString(16).padStart(2, '0')).join('');
  }

  // Le tappe del percorso portano il colore della propria linea già pronte per
  // il disegno: la scheda e la mappa leggono lo stesso dato.
  function coloraTappe(esito) {
    if (!esito || !Array.isArray(esito.tappe)) return;
    esito.tappe.forEach((tappa) => {
      if (tappa.tipo === 1 || tappa.tipo === 2) return;   // i treni restano neutri
      const voce = coloreLinea(tappa.linea);
      if (!voce) return;
      tappa.colore = voce[0];
      tappa.coloreTesto = voce[1] || '#FFFFFF';
    });
  }
  function metaFermata(f) {
    // Palina e zona restano nel dettaglio: in ricerca bastano le linee.
    // Gli easter egg (servizi speciali) non compaiono nelle righe delle
    // fermate: restano visibili solo nella scheda della singola fermata.
    return lineaDi(f)
      .filter((nome) => !servizioSpecialePerNome(nome))
      .slice(0, 4)
      .join(' · ');
  }

  function eIndirizzo(luogo) {
    return !!luogo && luogo.tipo === 'indirizzo';
  }

  // I luoghi trovati su OpenStreetMap hanno tipo 'indirizzo' per continuare a
  // usare coordinate e percorso esatti; genere e categoria sono solo per la UI.
  function etichettaGenere(luogo) {
    if (!luogo) return '';
    return luogo.genere === 'luogo'
      ? (luogo.categoria || 'Luogo') + ' · zona ' + luogo.zona
      : 'Indirizzo · zona ' + luogo.zona;
  }

  // Codice palina e riferimento breve: servono a riconoscere la fermata sul posto.
  function riferimentoFermata(f) {
    if (!f) return '';
    // Le fermate simboliche dei servizi speciali dichiarano il proprio testo.
    if (f.speciale) return f.indirizzo || f.nome || 'Servizio speciale';
    if (eIndirizzo(f)) return f.indirizzo || f.nome || 'Indirizzo';
    // Il codice palina resta nell'URL e nei dettagli, non sotto ogni nome.
    return dettaglioFermata(f) || f.indirizzo || '';
  }
  // Niente toast: i messaggi vivono in una riga dentro il pannello.
  function mostraToast(messaggio, durata) {
    if (!$('riga-stato')) return;
    aggiornaShell({ toast: { visibile: true, testo: messaggio } });
    clearTimeout(mostraToast._timer);
    mostraToast._timer = setTimeout(() => { aggiornaShell({ toast: { visibile: false } }); }, durata || 3200);
  }

  /* ------------------------------------------------------------------ *
   * Dati fermate
   * ------------------------------------------------------------------ */
  /**
   * Fetch con timeout e retry a passi crescenti (1 s, 3 s): un 502 momentaneo
   * del relay non deve bruciare il caricamento. `cache: 'no-cache'` obbliga a
   * rivalidare i JSON dati, che altrimenti possono arrivare vecchi.
   */
  async function fetchConTimeout(url, ms, opzioni) {
    const o = opzioni || {};
    const tentativi = o.tentativi == null ? 3 : Math.max(1, o.tentativi);
    let ultimo = null;
    for (let i = 0; i < tentativi; i += 1) {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), ms || TIMEOUT_FETCH);
      try {
        const risposta = await fetch(url, {
          signal: controller.signal,
          cache: o.cache || 'no-cache',
          method: o.method || 'GET'
        });
        // Solo le risposte di rete fresche sono un riferimento orario: i JSON
        // statici possono arrivare dalla cache con un header Date vecchio.
        if (o.cache === 'no-store') Tempo.aggiornaDaRisposta(risposta);
        // 4xx non si ritenta: è la richiesta a essere sbagliata.
        if (!risposta.ok && risposta.status >= 500 && i + 1 < tentativi) {
          throw new Error('HTTP ' + risposta.status);
        }
        return risposta;
      } catch (errore) {
        ultimo = errore;
        if (i + 1 < tentativi) {
          aggiornaAvvio('Riprovo…');
          await new Promise((risolvi) => setTimeout(risolvi, i === 0 ? 1000 : 3000));
        }
      } finally {
        clearTimeout(id);
      }
    }
    throw ultimo || new Error('rete non disponibile');
  }

  // Un segnale che scade da solo, da unire a quello di una ricerca annullata.
  function segnaleConTimeout(esterno, ms) {
    if (typeof AbortController !== 'function') return esterno;
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), ms);
    controller.signal.addEventListener('abort', () => clearTimeout(id), { once: true });
    if (esterno) {
      if (esterno.aborted) controller.abort();
      else esterno.addEventListener('abort', () => controller.abort(), { once: true });
    }
    return controller.signal;
  }

  /* ------------------------------------------------------------------ *
   * Avvio: splash e placeholder della mappa
   * ------------------------------------------------------------------ */
  function aggiornaAvvio(testo) {
    if (testo) aggiornaShell({ avvioStato: testo });
  }

  // Lo splash resta almeno mezzo secondo: se i dati sono in cache l'apertura
  // finisce in un lampo e l'animazione non si vedrebbe.
  const avvioInizio = Date.now();
  const AVVIO_MINIMO = 520;
  let avvioChiudendo = false;
  let attesaChiusa = false;

  function chiudiAvvio() {
    const avvio = $('avvio');
    if (!avvio || avvioChiudendo) return;
    avvioChiudendo = true;
    const attesa = MENO_MOVIMENTO ? 0 : Math.max(0, AVVIO_MINIMO - (Date.now() - avvioInizio));
    setTimeout(() => {
      aggiornaShell({ avvio: 'fuori', bodyClassi: { appEntrata: true } });
      // La schermata si presenta mentre lo splash se ne va: la cascata fatta
      // sotto lo splash sarebbe già finita.
      const vista = $('vista-' + vistaAttiva);
      if (vista) animaIngresso(vista, 'avvio:' + vistaAttiva);
      setTimeout(() => { aggiornaShell({ avvio: 'nascosto' }); }, MENO_MOVIMENTO ? 0 : 320);
    }, attesa);
  }

  function chiudiAttesaMappa() {
    if (!$('mappa-attesa') || attesaChiusa) return;
    attesaChiusa = true;
    aggiornaShell({ attesa: 'fuori' });
    setTimeout(() => { aggiornaShell({ attesa: 'nascosto' }); }, MENO_MOVIMENTO ? 0 : 320);
  }

  /* ------------------------------------------------------------------ *
   * Errori: ultimi 50 in locale, per capire cosa non va senza analytics
   * ------------------------------------------------------------------ */
  function registraErrore(tipo, messaggio, stack) {
    try {
      const elenco = leggiJSON(K_ERRORI) || [];
      elenco.unshift({
        ts: Date.now(),
        tipo: String(tipo || 'errore'),
        messaggio: String(messaggio || '').slice(0, 300),
        stack: String(stack || '').slice(0, 500)
      });
      scrivi(K_ERRORI, JSON.stringify(elenco.slice(0, 50)));
    } catch (errore) { /* quota piena: pazienza */ }
  }

  function collegaErrori() {
    window.addEventListener('error', (evento) => {
      registraErrore('errore', evento.message || 'errore sconosciuto',
        evento.error && evento.error.stack ? evento.error.stack : (evento.filename || ''));
    });
    window.addEventListener('unhandledrejection', (evento) => {
      const motivo = evento.reason || {};
      registraErrore('promise', motivo.message || String(motivo), motivo.stack || '');
    });
  }

  /* ------------------------------------------------------------------ *
   * Spazio nel localStorage: le cache rigenerabili si svuotano da sole
   * ------------------------------------------------------------------ */
  function pulisciCacheSeNecessario() {
    try {
      const misure = {};
      let totale = 0;
      for (let i = 0; i < localStorage.length; i += 1) {
        const chiave = localStorage.key(i);
        if (!chiave) continue;
        const peso = chiave.length + (localStorage.getItem(chiave) || '').length;
        misure[chiave] = peso;
        totale += peso;
      }
      if (totale <= Utilita.SOGLIA_CACHE) return [];
      const svuotate = Utilita.cacheDaSvuotare(misure, Utilita.SOGLIA_CACHE);
      svuotate.forEach((chiave) => localStorage.removeItem(chiave));
      if (svuotate.length) piediCache = null;
      return svuotate;
    } catch (errore) {
      return [];
    }
  }

  async function caricaDati() {
    const inizioCaricamento = performance.now();
    aggiornaAvvio('Carico le fermate…');
    // La copia salvata è già pronta: si parte subito e l'aggiornamento
    // controlla la versione pubblicata in sottofondo. Senza questo, un avvio
    // offline o lento resterebbe fermo sul dataset incorporato nell'APK.
    const fermateSalvate = leggiJSON(K_FERMATE);
    if (fermateSalvate && Array.isArray(fermateSalvate.fermate) && fermateSalvate.fermate.length) {
      const lineeSalvate = leggiJSON(K_LINEE);
      const coloriSalvati = leggiJSON(K_COLORI);
      fermate = fermateSalvate.fermate;
      lineePerFermata = (lineeSalvate && lineeSalvate.linee) || {};
      aggiornato = fermateSalvate.aggiornato || null;
      if (coloriSalvati && coloriSalvati.linee) coloriLinee = coloriSalvati.linee;
      diagnostica.caricamentoMs = Math.round(performance.now() - inizioCaricamento);
      aggiornaAvvio('Preparo la mappa…');
      return;
    }
    try {
      const [rispostaFermate, risposteLinee, rispostaColori] = await Promise.all([
        fetchConTimeout(URL_FERMATE, TIMEOUT_FETCH),
        fetchConTimeout(URL_LINEE, TIMEOUT_FETCH),
        // I colori sono un di più: se non arrivano l'app funziona lo stesso.
        fetchConTimeout(URL_COLORI, TIMEOUT_FETCH).catch(() => null)
      ]);
      if (!rispostaFermate.ok || !risposteLinee.ok) throw new Error('Risposta non valida');
      const datiFermate = await rispostaFermate.json();
      aggiornaAvvio('Carico le linee…');
      const datiLinee = await risposteLinee.json();
      fermate = datiFermate.fermate || [];
      lineePerFermata = datiLinee.linee || {};
      aggiornato = datiFermate.aggiornato || null;
      // Riscrivere più di due megabyte a ogni avvio, quando il dataset non è
      // cambiato, è lavoro inutile sul thread principale: si confronta la
      // versione già salvata e si salta la riscrittura.
      const cacheFermateVecchie = leggiJSON(K_FERMATE);
      const cacheLineeVecchie = leggiJSON(K_LINEE);
      if (!cacheFermateVecchie || cacheFermateVecchie.aggiornato !== aggiornato) {
        scrivi(K_FERMATE, JSON.stringify(datiFermate));
      }
      if (!cacheLineeVecchie || cacheLineeVecchie.aggiornato !== aggiornato) {
        datiLinee.aggiornato = aggiornato;
        scrivi(K_LINEE, JSON.stringify(datiLinee));
      }
      if (rispostaColori && rispostaColori.ok) {
        const datiColori = await rispostaColori.json().catch(() => null);
        if (datiColori && datiColori.linee) {
          coloriLinee = datiColori.linee;
          scrivi(K_COLORI, JSON.stringify(datiColori));
        }
      }
      if (!Object.keys(coloriLinee).length) {
        const cacheColori = leggiJSON(K_COLORI);
        if (cacheColori && cacheColori.linee) coloriLinee = cacheColori.linee;
      }
      aggiornaAvvio('Preparo la mappa…');
    } catch (errore) {
      registraErrore('dati', errore && errore.message, errore && errore.stack);
      const cacheFermate = leggiJSON(K_FERMATE);
      const cacheLinee = leggiJSON(K_LINEE);
      const cacheColori = leggiJSON(K_COLORI);
      if (cacheColori && cacheColori.linee) coloriLinee = cacheColori.linee;
      if (cacheFermate && cacheFermate.fermate && cacheFermate.fermate.length) {
        fermate = cacheFermate.fermate;
        lineePerFermata = (cacheLinee && cacheLinee.linee) || {};
        aggiornato = cacheFermate.aggiornato || null;
        mostraToast('Offline: uso l\'ultimo elenco fermate salvato');
      } else {
        fermate = FERMATE_FALLBACK;
        lineePerFermata = {};
        mostraToast('Elenco fermate ridotto.');
      }
    } finally {
      diagnostica.caricamentoMs = Math.round(performance.now() - inizioCaricamento);
    }
  }

  /* ------------------------------------------------------------------ *
   * Aggiornamento giornaliero dei dati (orari e fermate)
   * ------------------------------------------------------------------ */
  // La versione pubblicata vive in data/versione.json: un solo file piccolo
  // invece di due HEAD, con i conteggi per verificare il download.
  let aggiornamentoDatiInCorso = null;
  let ultimoControlloVersione = 0;
  let timerMezzanotte = null;
  let timerRitentativiMezzanotte = [];

  function baseDatiAggiornamento() {
    return APP_NATIVA ? ORIGINE_DATI_REMOTA : './data/';
  }

  async function firmaDatiPubblicati() {
    const base = baseDatiAggiornamento();
    const controllo = '?controllo=' + Date.now();
    const risposta = await fetchConTimeout(base + 'versione.json' + controllo, 8000, {
      tentativi: 1,
      cache: 'no-store'
    });
    if (!risposta.ok) throw new Error('HTTP ' + risposta.status);
    const manifesto = await risposta.json().catch(() => null);
    if (!manifesto || !manifesto.versione) throw new Error('versione non valida');
    return {
      firma: String(manifesto.versione),
      conteggi: manifesto.conteggi || null
    };
  }

  // Il manifesto dichiara quanti elementi contiene il dataset pubblicato. La
  // tolleranza del 10% lascia passare una crescita reale ma ferma un file
  // troncato, una pagina HTML diventata JSON o un download mescolato.
  function conteggioValido(atteso, ottenuto) {
    const numero = Number(atteso);
    if (!Number.isFinite(numero) || numero <= 0) return true;
    return Number.isFinite(ottenuto) && ottenuto >= Math.floor(numero * 0.9) &&
      ottenuto <= Math.ceil(numero * 1.1);
  }

  function riduzioneAmmessa(precedente, nuovo) {
    if (!Number.isFinite(precedente) || precedente <= 0) return true;
    return Number.isFinite(nuovo) && nuovo >= Math.floor(precedente * 0.9);
  }

  // Stessa regola della pipeline, applicata lato client: un dataset che perde
  // più del 10% delle fermate o delle linee non sostituisce quello locale.
  function datasetAccettabile(datiFermate, datiLinee, conteggi, cacheFermate, cacheLinee) {
    const fermateNuove = Array.isArray(datiFermate.fermate) ? datiFermate.fermate.length : 0;
    const lineeNuove = datiLinee && datiLinee.linee ? Object.keys(datiLinee.linee).length : 0;
    if (!fermateNuove || !lineeNuove) return false;
    if (conteggi && !conteggioValido(conteggi.fermate, fermateNuove)) return false;
    if (conteggi && !conteggioValido(conteggi.fermateConLinee, lineeNuove)) return false;
    const fermateVecchie = cacheFermate && Array.isArray(cacheFermate.fermate)
      ? cacheFermate.fermate.length : 0;
    const lineeVecchie = cacheLinee && cacheLinee.linee
      ? Object.keys(cacheLinee.linee).length : 0;
    if (!riduzioneAmmessa(fermateVecchie, fermateNuove)) return false;
    return riduzioneAmmessa(lineeVecchie, lineeNuove);
  }

  async function scaricaDatiPubblicati() {
    const base = baseDatiAggiornamento();
    const controllo = '?aggiorna=' + Date.now();
    const [rispostaFermate, rispostaLinee, rispostaColori] = await Promise.all([
      fetchConTimeout(base + 'fermate.json' + controllo, TIMEOUT_ORARI, { tentativi: 2 }),
      fetchConTimeout(base + 'linee-per-fermata.json' + controllo, TIMEOUT_ORARI, { tentativi: 2 }),
      fetchConTimeout(base + 'linee-colori.json' + controllo, TIMEOUT_FETCH, { tentativi: 1 }).catch(() => null)
    ]);
    if (!rispostaFermate.ok || !rispostaLinee.ok) throw new Error('Dati non disponibili');
    const datiFermate = await rispostaFermate.json();
    const datiLinee = await rispostaLinee.json();
    const datiColori = rispostaColori && rispostaColori.ok
      ? await rispostaColori.json().catch(() => null) : null;
    if (!datiFermate || !Array.isArray(datiFermate.fermate) ||
        !datiLinee || !datiLinee.linee) {
      throw new Error('Formato dati inatteso');
    }
    return { datiFermate: datiFermate, datiLinee: datiLinee, datiColori: datiColori };
  }

  function applicaDatiPubblicati(datiFermate, datiLinee, datiColori) {
    fermate = datiFermate.fermate;
    lineePerFermata = datiLinee.linee;
    aggiornato = datiFermate.aggiornato || aggiornato;
    if (datiColori && datiColori.linee) coloriLinee = datiColori.linee;
    scrivi(K_FERMATE, JSON.stringify(datiFermate));
    datiLinee.aggiornato = aggiornato;
    scrivi(K_LINEE, JSON.stringify(datiLinee));
    if (datiColori && datiColori.linee) scrivi(K_COLORI, JSON.stringify(datiColori));
    cacheLineeFermata = { indice: null, mappa: new Map() };
    camminiRaggio = 0;
    if (sel.partenza) sel.partenza = fermataPerId(sel.partenza.id) || sel.partenza;
    if (sel.destinazione) sel.destinazione = fermataPerId(sel.destinazione.id) || sel.destinazione;
    if (live.fermata) live.fermata = fermataPerId(live.fermata.id) || live.fermata;
  }

  async function ricaricaMotoreDati() {
    if (typeof TPERRouting === 'undefined' || !TPERRouting.ricarica) return;
    try {
      await TPERRouting.ricarica(URL_ORARI_GZ, URL_ORARI);
    } catch (errore) {
      // Nell'APK il primo tentativo è la copia online: senza rete si continua
      // con il dataset incorporato, invece di lasciare il percorso vuoto.
      if (!APP_NATIVA) throw errore;
      await TPERRouting.ricarica(URL_ORARI_LOCALE_GZ, URL_ORARI_LOCALE);
    }
    // Il percorso precedente apparteneva al dataset appena sostituito: senza
    // azzerare la chiave, il ricalcolo verrebbe saltato come se fosse valido.
    routing.chiave = null;
  }

  function ridisegnaDopoAggiornamento() {
    assicuraQuando();
    if (typeof TPERRouting !== 'undefined' && TPERRouting.disponibile &&
        TPERRouting.disponibile() && fermate.length) {
      preparaCammini(true);
    }
    aggiornaFermateMappa();
    aggiornaMarker();
    if (vistaAttiva === 'orari' && fermataLive()) {
      renderLive();
      caricaLive(true);
    } else if (vistaAttiva === 'linea') {
      renderLinea();
      disegnaLineaMappa();
    } else {
      renderPercorso();
      if (sel.partenza && sel.destinazione) calcolaPercorso();
    }
    aggiornaBarra();
  }

  async function aggiornaDatiGiornalieri(forza, riscarica) {
    if (aggiornamentoDatiInCorso) return aggiornamentoDatiInCorso;
    if (!forza && Date.now() - ultimoControlloVersione < 5 * 60 * 1000) return 'attesa';
    ultimoControlloVersione = Date.now();
    aggiornamentoDatiInCorso = (async () => {
      try {
        let versione = null;
        let conteggi = null;
        try {
          const pubblicata = await firmaDatiPubblicati();
          versione = pubblicata.firma;
          conteggi = pubblicata.conteggi;
        } catch (errore) {
          versione = null;
        }
        const salvata = leggi(K_VERSIONE_DATI);
        const cachePresente = leggiJSON(K_FERMATE);
        const cacheLineePresenti = leggiJSON(K_LINEE);
        // Versione già scaricata: non si tocca la rete né la copia locale. Se
        // però la cache è stata svuotata per spazio, va ricostruita lo stesso.
        // Il tasto manuale riscarica anche a versione uguale: serve a
        // recuperare una copia locale corrotta o un download interrotto.
        if (!riscarica && versione && salvata === versione && cachePresente &&
            Array.isArray(cachePresente.fermate) && cachePresente.fermate.length) {
          return 'aggiornato-gia';
        }
        try {
          const dati = await scaricaDatiPubblicati();
          if (!datasetAccettabile(dati.datiFermate, dati.datiLinee, conteggi,
              cachePresente, cacheLineePresenti)) {
            registraErrore('dati', 'dataset rifiutato: conteggi incoerenti con il manifesto o calo oltre il 10%');
            return 'rifiutato';
          }
          applicaDatiPubblicati(dati.datiFermate, dati.datiLinee, dati.datiColori);
          await ricaricaMotoreDati();
          ridisegnaDopoAggiornamento();
          scrivi(K_VERSIONE_DATI, versione || ('giorno:' + oggiISO()));
          void caricaFlotta();
          mostraToast('Orari e fermate aggiornati');
          return 'aggiornato';
        } catch (errore) {
          // Rete assente o file non ancora pubblicati: si tiene la copia locale.
          return 'errore';
        }
      } finally {
        aggiornamentoDatiInCorso = null;
      }
    })();
    return aggiornamentoDatiInCorso;
  }

  async function aggiornaDatiManuale() {
    const pulsante = $('menu-aggiorna-dati');
    if (!pulsante || pulsante.disabled) return;
    aggiornaShell({ aggiornaDati: { disabilitato: true, nota: 'Controllo…', notaVisibile: true } });
    try {
      const esito = await aggiornaDatiGiornalieri(true, true);
      let messaggio = 'Rete non disponibile';
      if (esito === 'aggiornato') {
        messaggio = 'Aggiornato';
      } else if (esito === 'aggiornato-gia') {
        messaggio = 'Già aggiornato';
        mostraToast('Dati già aggiornati');
      } else if (esito === 'rifiutato') {
        messaggio = 'Dati non validi';
        mostraToast('I nuovi dati non sono validi: tengo quelli attuali');
      } else {
        mostraToast('Aggiornamento non riuscito');
      }
      aggiornaShell({ aggiornaDati: { nota: messaggio } });
    } finally {
      aggiornaShell({ aggiornaDati: { disabilitato: false } });
      setTimeout(() => {
        aggiornaShell({ aggiornaDati: { nota: '', notaVisibile: false } });
      }, 8000);
    }
  }

  /* ------------------------------------------------------------------ *
   * Avvisi di servizio (RSS TPER normalizzato, redazione, GTFS-RT)
   * ------------------------------------------------------------------ */
  function avvisiValidi(dati) {
    return !!(Avvisi && dati && Number(dati.schema) === Avvisi.SCHEMA && Array.isArray(dati.avvisi));
  }

  function leggiAvvisiSalvati() {
    const salvato = leggiJSON(K_AVVISI_DATI);
    if (!salvato || !avvisiValidi(salvato.dati)) return null;
    return salvato;
  }

  async function caricaAvvisi(forza) {
    if (!Avvisi) return;
    const salvato = leggiAvvisiSalvati();
    if (salvato) {
      avvisiStato.dati = Avvisi.normalizza(salvato.dati);
      avvisiStato.ts = Number(salvato.ts) || 0;
      avvisiStato.stato = 'ok';
      aggiornaBannerAvvisi();
      aggiornaInterruzioni();
    }
    if (!forza && salvato && Date.now() - (Number(salvato.ts) || 0) < AVVISI_TTL) return;
    try {
      const risposta = await fetchConTimeout(baseDatiAggiornamento() + 'avvisi.json?aggiorna=' + Date.now(),
        TIMEOUT_FETCH, { tentativi: 1, cache: 'no-store' });
      if (!risposta.ok) throw new Error('HTTP ' + risposta.status);
      const dati = await risposta.json();
      if (!avvisiValidi(dati)) throw new Error('formato avvisi inatteso');
      avvisiStato.dati = Avvisi.normalizza(dati);
      avvisiStato.stato = 'ok';
      avvisiStato.errore = null;
      avvisiStato.ts = Date.now();
      scrivi(K_AVVISI_DATI, JSON.stringify({ ts: avvisiStato.ts, dati: avvisiStato.dati }));
    } catch (errore) {
      // Rete assente: resta la copia in localStorage, se c'è. Senza copia lo
      // stato diventa «non disponibile», non «nessun avviso».
      avvisiStato.errore = errore && errore.message ? errore.message : String(errore);
      if (!avvisiStato.dati) avvisiStato.stato = 'errore';
    }
    aggiornaBannerAvvisi();
    aggiornaInterruzioni();
    // Lo stato della linea e gli avvisi della fermata leggono questo stesso
    // stato: se arriva dopo il primo disegno, la vista aperta si aggiorna.
    if (vistaAttiva === 'linea') renderLinea();
    else if (vistaAttiva === 'orari') renderLive();
    else if (vistaAttiva === 'percorso' && routing.stato === 'ok') aggiornaSegnalazioniPercorso();
  }

  /* ------------------------------------------------------------------ *
   * Cantieri stradali (open data Comune di Bologna)
   * ------------------------------------------------------------------ */
  function cantieriValidi(dati) {
    return !!(Cantieri && dati && Number(dati.schema) === Cantieri.SCHEMA && Array.isArray(dati.cantieri));
  }

  function leggiCantieriSalvati() {
    const salvato = leggiJSON(K_CANTIERI_DATI);
    if (!salvato || !cantieriValidi(salvato.dati)) return null;
    return salvato;
  }

  function aggiornaDopoCantieri() {
    aggiornaCantieriMappa();
    if (navigazione.attiva) aggiornaCantiereNav();
    if (vistaAttiva === 'orari') renderLive();
    else if (vistaAttiva === 'percorso' && Array.isArray(routing.opzioni) && routing.opzioni.length) {
      aggiornaSegnalazioniPercorso();
    }
  }

  async function caricaCantieri(forza) {
    if (!Cantieri) return;
    const salvato = leggiCantieriSalvati();
    if (salvato) {
      cantieriStato.dati = Cantieri.normalizza(salvato.dati);
      cantieriStato.ts = Number(salvato.ts) || 0;
      cantieriStato.stato = 'ok';
      aggiornaDopoCantieri();
    }
    if (!forza && salvato && Date.now() - (Number(salvato.ts) || 0) < CANTIERI_TTL) return;
    try {
      const risposta = await fetchConTimeout(baseDatiAggiornamento() + 'cantieri.json?aggiorna=' + Date.now(),
        TIMEOUT_FETCH, { tentativi: 1, cache: 'no-store' });
      if (!risposta.ok) throw new Error('HTTP ' + risposta.status);
      const dati = await risposta.json();
      if (!cantieriValidi(dati)) throw new Error('formato cantieri inatteso');
      cantieriStato.dati = Cantieri.normalizza(dati);
      cantieriStato.stato = 'ok';
      cantieriStato.errore = null;
      cantieriStato.ts = Date.now();
      scrivi(K_CANTIERI_DATI, JSON.stringify({ ts: cantieriStato.ts, dati: cantieriStato.dati }));
    } catch (errore) {
      cantieriStato.errore = errore && errore.message ? errore.message : String(errore);
      if (!cantieriStato.dati) cantieriStato.stato = 'errore';
    }
    aggiornaDopoCantieri();
  }

  // Cantieri attivi più vicini alla fermata, con distanza e misura.
  function cantieriViciniDati(fermata) {
    const dati = cantieriStato && cantieriStato.dati;
    const elenco = dati && Array.isArray(dati.cantieri) ? dati.cantieri : [];
    if (!fermata || !elenco.length || !Cantieri) return [];
    return Cantieri.viciniAlPunto(fermata, elenco, { oggi: oggiISO() }).map((voce) => {
      const c = voce.cantiere;
      return {
        id: c.id,
        indirizzo: c.indirizzo || 'Cantiere stradale',
        misura: c.misura || '',
        fine: formattaGiornoCantiere(c.fine),
        distanza: distanzaTesto(voce.distanza)
      };
    });
  }

  /* ------------------------------------------------------------------ *
   * Rivendite TPER (open data Comune di Bologna)
   * ------------------------------------------------------------------ */
  function rivenditeValide(dati) {
    return !!(Rivendite && dati && Number(dati.schema) === Rivendite.SCHEMA && Array.isArray(dati.rivendite));
  }

  function leggiRivenditeSalvate() {
    const salvato = leggiJSON(K_RIVENDITE_DATI);
    if (!salvato || !rivenditeValide(salvato.dati)) return null;
    return salvato;
  }

  async function caricaRivendite(forza) {
    if (!Rivendite) return;
    const salvato = leggiRivenditeSalvate();
    if (salvato) {
      rivenditeStato.dati = Rivendite.normalizza(salvato.dati);
      rivenditeStato.ts = Number(salvato.ts) || 0;
      rivenditeStato.stato = 'ok';
      aggiornaDopoRivendite();
    }
    if (!forza && salvato && Date.now() - (Number(salvato.ts) || 0) < RIVENDITE_TTL) return;
    try {
      const risposta = await fetchConTimeout(baseDatiAggiornamento() + 'rivendite.json?aggiorna=' + Date.now(),
        TIMEOUT_FETCH, { tentativi: 1, cache: 'no-store' });
      if (!risposta.ok) throw new Error('HTTP ' + risposta.status);
      const dati = await risposta.json();
      if (!rivenditeValide(dati)) throw new Error('formato rivendite inatteso');
      rivenditeStato.dati = Rivendite.normalizza(dati);
      rivenditeStato.stato = 'ok';
      rivenditeStato.errore = null;
      rivenditeStato.ts = Date.now();
      scrivi(K_RIVENDITE_DATI, JSON.stringify({ ts: rivenditeStato.ts, dati: rivenditeStato.dati }));
    } catch (errore) {
      rivenditeStato.errore = errore && errore.message ? errore.message : String(errore);
      if (!rivenditeStato.dati) rivenditeStato.stato = 'errore';
    }
    aggiornaDopoRivendite();
  }

  /* ------------------------------------------------------------------ *
   * Zone 30, Area T-Days e traffico spire (open data Comune di Bologna)
   * ------------------------------------------------------------------ */
  function zone30Valide(dati) {
    return !!(Zone30 && dati && Number(dati.schema) === Zone30.SCHEMA && Array.isArray(dati.zone));
  }

  function leggiZone30Salvate() {
    const salvato = leggiJSON(K_ZONE30_DATI);
    if (!salvato || !zone30Valide(salvato.dati)) return null;
    return salvato;
  }

  function areaTAttiva() {
    return !!(Zone30 && zone30Stato.dati && Zone30.weekend(new Date(Tempo.adesso())) &&
      Zone30.areaT(zone30Stato.dati).length);
  }

  function testoAreaTWeekend() {
    return 'Sabato e domenica è attiva l\'Area T-Days: i viali intorno al centro sono chiusi al traffico privato e alcune linee bus sono deviate. Controlla gli avvisi del percorso.';
  }

  function aggiornaAreaTMappa() {
    const attiva = areaTAttiva();
    aggiornaShell({ mappa: { areaT: attiva ? testoAreaTWeekend() : '' } });
    if (!mappa || typeof maplibregl === 'undefined') return;
    if (typeof mappa.isStyleLoaded === 'function' && !mappa.isStyleLoaded()) return;
    try {
      if (!attiva) {
        ['area-t-bordo', 'area-t-fill'].forEach((id) => {
          if (mappa.getLayer(id)) mappa.removeLayer(id);
        });
        if (mappa.getSource('area-t')) mappa.removeSource('area-t');
        return;
      }
      const dati = Zone30.featureCollection(zone30Stato.dati, { tipo: 'T' });
      if (mappa.getSource('area-t')) {
        mappa.getSource('area-t').setData(dati);
      } else {
        mappa.addSource('area-t', { type: 'geojson', data: dati });
      }
      if (!mappa.getLayer('area-t-fill')) {
        mappa.addLayer({
          id: 'area-t-fill',
          type: 'fill',
          source: 'area-t',
          paint: { 'fill-color': '#D9480F', 'fill-opacity': 0.14 }
        });
      }
      if (!mappa.getLayer('area-t-bordo')) {
        mappa.addLayer({
          id: 'area-t-bordo',
          type: 'line',
          source: 'area-t',
          paint: { 'line-color': '#D9480F', 'line-width': 2, 'line-dasharray': [2, 2] }
        });
      }
    } catch (errore) { /* lo stile si ricarica e ridisegna al prossimo load */ }
  }

  function aggiornaDopoZone30() {
    aggiornaAreaTMappa();
    if (vistaAttiva === 'orari') renderLive();
    else if (vistaAttiva === 'percorso' && routing.stato === 'ok') renderPercorso();
  }

  async function caricaZone30(forza) {
    if (!Zone30) return;
    const salvato = leggiZone30Salvate();
    if (salvato) {
      zone30Stato.dati = Zone30.normalizza(salvato.dati);
      zone30Stato.ts = Number(salvato.ts) || 0;
      zone30Stato.stato = 'ok';
      aggiornaDopoZone30();
    }
    if (!forza && salvato && Date.now() - (Number(salvato.ts) || 0) < ZONE30_TTL) return;
    try {
      const risposta = await fetchConTimeout(baseDatiAggiornamento() + 'zone-30.json?aggiorna=' + Date.now(),
        TIMEOUT_FETCH, { tentativi: 1, cache: 'no-store' });
      if (!risposta.ok) throw new Error('HTTP ' + risposta.status);
      const dati = await risposta.json();
      if (!zone30Valide(dati)) throw new Error('formato zone 30 inatteso');
      zone30Stato.dati = Zone30.normalizza(dati);
      zone30Stato.stato = 'ok';
      zone30Stato.errore = null;
      zone30Stato.ts = Date.now();
      scrivi(K_ZONE30_DATI, JSON.stringify({ ts: zone30Stato.ts, dati: zone30Stato.dati }));
    } catch (errore) {
      zone30Stato.errore = errore && errore.message ? errore.message : String(errore);
      if (!zone30Stato.dati) zone30Stato.stato = 'errore';
    }
    aggiornaDopoZone30();
  }

  function trafficoValido(dati) {
    return !!(Traffico && dati && Number(dati.schema) === Traffico.SCHEMA && Array.isArray(dati.sensori));
  }

  function leggiTrafficoSalvato() {
    const salvato = leggiJSON(K_TRAFFICO_DATI);
    if (!salvato || !trafficoValido(salvato.dati)) return null;
    return salvato;
  }

  function aggiornaDopoTraffico() {
    if (vistaAttiva === 'orari') renderLive();
    else if (vistaAttiva === 'percorso' && routing.stato === 'ok') renderPercorso();
  }

  async function caricaTraffico(forza) {
    if (!Traffico) return;
    const salvato = leggiTrafficoSalvato();
    if (salvato) {
      trafficoStato.dati = Traffico.normalizza(salvato.dati);
      trafficoStato.ts = Number(salvato.ts) || 0;
      trafficoStato.stato = 'ok';
      aggiornaDopoTraffico();
    }
    if (!forza && salvato && Date.now() - (Number(salvato.ts) || 0) < TRAFFICO_TTL) return;
    try {
      const risposta = await fetchConTimeout(baseDatiAggiornamento() + 'traffico.json?aggiorna=' + Date.now(),
        TIMEOUT_FETCH, { tentativi: 1, cache: 'no-store' });
      if (!risposta.ok) throw new Error('HTTP ' + risposta.status);
      const dati = await risposta.json();
      if (!trafficoValido(dati)) throw new Error('formato traffico inatteso');
      trafficoStato.dati = Traffico.normalizza(dati);
      trafficoStato.stato = 'ok';
      trafficoStato.errore = null;
      trafficoStato.ts = Date.now();
      scrivi(K_TRAFFICO_DATI, JSON.stringify({ ts: trafficoStato.ts, dati: trafficoStato.dati }));
    } catch (errore) {
      trafficoStato.errore = errore && errore.message ? errore.message : String(errore);
      if (!trafficoStato.dati) trafficoStato.stato = 'errore';
    }
    aggiornaDopoTraffico();
  }

  /* ------------------------------------------------------------------ *
   * Accessibilità verificata (fermate e stazioni)
   * ------------------------------------------------------------------ */
  // Questo modulo può solo ripetere ciò che è nel dataset: nessun livello
  // viene dedotto dalla linea, dalla pedana o dal nome della fermata.
  function accessibilitaValida(dati) {
    return !!(Accessibilita && dati && Number(dati.schema) === Accessibilita.SCHEMA &&
      Array.isArray(dati.fermate));
  }

  function leggiAccessibilitaSalvata() {
    const salvato = leggiJSON(K_ACCESSIBILITA_DATI);
    if (!salvato || !accessibilitaValida(salvato.dati)) return null;
    return salvato;
  }

  async function caricaAccessibilita(forza) {
    if (!Accessibilita) return;
    const salvato = leggiAccessibilitaSalvata();
    if (salvato) {
      accessibilitaStato.dati = Accessibilita.normalizza(salvato.dati);
      accessibilitaStato.ts = Number(salvato.ts) || 0;
      accessibilitaStato.stato = 'ok';
    }
    if (!forza && salvato && Date.now() - (Number(salvato.ts) || 0) < ACCESSIBILITA_TTL) return;
    try {
      const risposta = await fetchConTimeout(baseDatiAggiornamento() + 'accessibilita.json?aggiorna=' + Date.now(),
        TIMEOUT_FETCH, { tentativi: 1, cache: 'no-store' });
      if (!risposta.ok) throw new Error('HTTP ' + risposta.status);
      const dati = await risposta.json();
      if (!accessibilitaValida(dati)) throw new Error('formato accessibilità inatteso');
      accessibilitaStato.dati = Accessibilita.normalizza(dati);
      accessibilitaStato.stato = 'ok';
      accessibilitaStato.errore = null;
      accessibilitaStato.ts = Date.now();
      scrivi(K_ACCESSIBILITA_DATI, JSON.stringify({ ts: accessibilitaStato.ts, dati: accessibilitaStato.dati }));
    } catch (errore) {
      accessibilitaStato.errore = errore && errore.message ? errore.message : String(errore);
      if (!accessibilitaStato.dati && accessibilitaStato.stato !== 'ok') accessibilitaStato.stato = 'errore';
    }
    if (navigazione.attiva && routing.esito) {
      annotaAccessibilitaPercorso(routing.esito);
      aggiornaAccessibilitaNav();
    }
    // I dati sono arrivati dopo il primo disegno: le schede aperte si aggiornano.
    if (vistaAttiva === 'orari') renderLive();
    else if (vistaAttiva === 'percorso' && (sel.partenza || sel.destinazione)) {
      // Il percorso può essere stato calcolato prima che il dataset arrivasse:
      // con il filtro attivo va rifatto, altrimenti le fermate escluse restano
      // nella soluzione solo perché il dato non era ancora in memoria.
      if (accessibilitaPreferita() && fermateNonAccessibili().length) routing.chiave = null;
      renderPercorso();
    }
  }

  function accessibilitaPreferita() {
    if (!configFunzione('accessibilita')) return false;
    return leggi(K_ACCESSIBILITA) === '1';
  }

  function fermateNonAccessibili() {
    if (!Accessibilita || !accessibilitaStato.dati) return [];
    return accessibilitaStato.dati.fermate
      .filter((voce) => voce.livello === 'non-accessibile')
      .map((voce) => voce.id);
  }

  function stepFreePreferito() {
    if (!configFunzione('accessibilita')) return false;
    return leggi(K_STEP_FREE) === '1';
  }

  function statoAccessibilitaLive(id) {
    if (!Migliorie || !accessibilitaStato.live) return null;
    return Migliorie.statoLive(accessibilitaStato.live, id, Date.now(), ACCESSIBILITA_LIVE_TTL);
  }

  function fermateLiveNonStepFree() {
    if (!Migliorie || !accessibilitaStato.live) return [];
    return accessibilitaStato.live.stati
      .filter((voce) => Migliorie.stepFree(Migliorie.statoLive(accessibilitaStato.live, voce.id, Date.now(), ACCESSIBILITA_LIVE_TTL)) === false)
      .map((voce) => voce.id);
  }

  function accessibilitaLiveValida(dati) {
    return !!(Migliorie && dati && (Array.isArray(dati.stati) || Array.isArray(dati.fermate)));
  }

  function leggiAccessibilitaLiveSalvata() {
    const salvato = leggiJSON(K_ACCESSIBILITA_LIVE);
    if (!salvato || !accessibilitaLiveValida(salvato.dati)) return null;
    return salvato;
  }

  async function caricaAccessibilitaLive(forza) {
    if (!Migliorie) return;
    const salvato = leggiAccessibilitaLiveSalvata();
    if (salvato && !forza) {
      accessibilitaStato.live = Migliorie.normalizzaAccessibilitaLive(salvato.dati);
      accessibilitaStato.liveTs = Number(salvato.ts) || 0;
      if (Date.now() - accessibilitaStato.liveTs < ACCESSIBILITA_LIVE_TTL) return;
    }
    const stati = [];
    try {
      const risposta = await fetchConTimeout(baseDatiAggiornamento() + 'accessibilita-live.json?aggiorna=' + Date.now(),
        TIMEOUT_FETCH, { tentativi: 1, cache: 'no-store' });
      if (risposta.ok) {
        const dati = await risposta.json();
        if (accessibilitaLiveValida(dati)) {
          Migliorie.normalizzaAccessibilitaLive(dati).stati.forEach((voce) => stati.push(voce));
        }
      }
    } catch (errore) { /* il feed operatore può mancare */ }
    // Le segnalazioni della comunità arrivano dal Worker: non sostituiscono il
    // feed, lo integrano. In caso di conflitto vince il dato più recente.
    if (window.Push && typeof Push.statoAccessibilita === 'function' && Push.configurato()) {
      try {
        const esito = await Push.statoAccessibilita();
        const elenco = esito && Array.isArray(esito.stati) ? esito.stati : [];
        if (elenco.length) {
          Migliorie.normalizzaAccessibilitaLive({ stati: elenco }).stati.forEach((voce) => stati.push(voce));
        }
      } catch (errore) { /* senza Worker resta il feed operatore */ }
    }
    const perId = new Map();
    stati.forEach((voce) => {
      const precedente = perId.get(voce.id);
      if (!precedente || Number(voce.ts || 0) >= Number(precedente.ts || 0)) perId.set(voce.id, voce);
    });
    accessibilitaStato.live = Migliorie.normalizzaAccessibilitaLive({
      aggiornato: new Date().toISOString(),
      fonte: 'Dati operatore e segnalazioni della comunità',
      stati: Array.from(perId.values())
    });
    accessibilitaStato.liveTs = Date.now();
    accessibilitaStato.liveErrore = null;
    try { scrivi(K_ACCESSIBILITA_LIVE, JSON.stringify({ ts: accessibilitaStato.liveTs, dati: accessibilitaStato.live })); } catch (errore) { /* storage pieno */ }
    if (navigazione.attiva && routing.esito) {
      annotaAccessibilitaPercorso(routing.esito);
      aggiornaAccessibilitaNav();
    }
    if (vistaAttiva === 'orari' && fermataLive()) renderLive();
    else if (vistaAttiva === 'percorso' && (stepFreePreferito() || accessibilitaPreferita()) &&
      (sel.partenza || sel.destinazione)) renderPercorso();
  }

  function impostaStepFree(attivo) {
    scrivi(K_STEP_FREE, attivo ? '1' : '0');
    const check = $('check-step-free');
    if (check && check.checked !== !!attivo) check.checked = !!attivo;
    if (sel.partenza && sel.destinazione) {
      routing.chiave = null;
      routing.recupero = null;
      routing.recuperoChiave = null;
      calcolaPercorso();
    } else renderPercorso();
    mostraToast(attivo
      ? 'Percorsi step-free: escluse le fermate con guasto live o dato non accessibile'
      : 'Filtro step-free spento');
  }

  async function segnalaAccessibilita(fermata, stato) {
    if (!fermata || !window.Push || typeof Push.segnalaAccessibilita !== 'function') {
      mostraToast('Segnalazioni live non disponibili: manca il collegamento al servizio');
      return;
    }
    try {
      const esito = await Push.segnalaAccessibilita(fermata.id, stato);
      // Un Worker vecchio risponde 404 e la vecchia interfaccia lo scambiava per
      // un invio riuscito: lo stato locale si aggiorna solo dopo un vero ok.
      if (!esito || (esito.esito !== 'ok' && esito.ok !== true)) throw new Error('segnalazione non inviata');
      const voce = {
        id: String(fermata.id), stato: stato, ascensore: stato,
        fonte: 'Segnalazione della comunità', ts: Date.now(), conferme: 1
      };
      const elenco = (accessibilitaStato.live ? accessibilitaStato.live.stati.slice() : [])
        .filter((v) => v.id !== voce.id).concat([voce]);
      accessibilitaStato.live = Migliorie.normalizzaAccessibilitaLive({ stati: elenco });
      accessibilitaStato.liveTs = Date.now();
      try { scrivi(K_ACCESSIBILITA_LIVE, JSON.stringify({ ts: accessibilitaStato.liveTs, dati: accessibilitaStato.live })); } catch (errore) { /* pieno */ }
      renderLive();
      mostraToast(stato === 'guasto' ? 'Ascensore segnalato guasto' : 'Ascensore segnalato funzionante');
    } catch (errore) {
      mostraToast('Segnalazione non inviata: riprova quando sei online');
    }
  }

  // Solo le fermate dichiarate non accessibili vengono escluse. Quelle
  // sconosciute restano neutrali: manca il dato, non la possibilità di salire.
  function esclusioniPercorso() {
    const base = (accessibilitaPreferita() || stepFreePreferito()) ? fermateNonAccessibili() : [];
    if (!stepFreePreferito()) return base;
    return base.concat(fermateLiveNonStepFree(), fermateOstacolate());
  }

  function opzioniFermate() {
    const scelte = [sel.partenza, sel.destinazione]
      .filter(Boolean)
      .map((luogo) => String(luogo.id || ''));
    const escluse = esclusioniPercorso().concat(fermateEvitate())
      // Una fermata scelta come partenza o arrivo resta utilizzabile: il
      // divieto vale per i cambi, non per il punto da cui si parte.
      .filter((id, indice, tutte) => id && scelte.indexOf(id) < 0 && tutte.indexOf(id) === indice);
    return escluse.length ? { escludiFermate: escluse } : {};
  }

  // Una fermata senza livello verificato non entra nel dato: meglio
  // «non verificata» che un «accessibile» inventato.
  function accessibilitaFermata(id) {
    if (!Accessibilita) return null;
    const record = Accessibilita.record(accessibilitaStato.dati, id);
    if (!record || record.livello === 'sconosciuto') return null;
    return {
      livello: record.livello,
      etichetta: Accessibilita.etichetta(record.livello, 'it'),
      fonte: record.fonte,
      fonteUrl: record.fonteUrl,
      verificato: record.verificato
    };
  }

  function accessibilitaLiveFermata(id) {
    const live = statoAccessibilitaLive(id);
    if (!live) return null;
    return {
      stepFree: Migliorie && typeof Migliorie.stepFree === 'function'
        ? Migliorie.stepFree(live) : null,
      ts: live.ts || 0
    };
  }

  function annotaAccessibilitaPercorso(esito) {
    if (!configFunzione('accessibilita')) return;
    if (!esito || !Array.isArray(esito.tappe)) return;
    esito.tappe.forEach((tappa) => {
      if (!tappa) return;
      const da = accessibilitaFermata(tappa.da);
      const a = accessibilitaFermata(tappa.a);
      const liveDa = accessibilitaLiveFermata(tappa.da);
      const liveA = accessibilitaLiveFermata(tappa.a);
      if (!da && !a && !liveDa && !liveA) {
        delete tappa.accessibilita;
        return;
      }
      tappa.accessibilita = {
        da: da,
        a: a,
        liveDa: liveDa,
        liveA: liveA,
        tratta: Accessibilita && typeof Accessibilita.tratta === 'function'
          ? Accessibilita.tratta(da, a) : null
      };
    });
  }

  function idsPercorso(esito) {
    const ids = [];
    const aggiungi = (valore) => {
      const id = valore && typeof valore === 'object' ? valore.id : valore;
      if (id && ids.indexOf(id) < 0) ids.push(id);
    };
    (esito && esito.tappe || []).forEach((tappa) => { aggiungi(tappa.da); aggiungi(tappa.a); });
    if (esito) { aggiungi(esito.da); aggiungi(esito.a); }
    return ids;
  }

  function accessibilitaPercorsoTesto(esito) {
    if ((!accessibilitaPreferita() && !stepFreePreferito()) || !Accessibilita) return null;
    const ids = idsPercorso(esito);
    if (!ids.length) return null;
    const riepilogo = Accessibilita.riepilogo(accessibilitaStato.dati, ids);
    const liveGuaste = ids.filter((id) => {
      const live = statoAccessibilitaLive(id);
      return live && Migliorie && Migliorie.stepFree(live) === false;
    });
    let testo;
    if (!riepilogo.noti) {
      testo = 'Filtro attivo, ma nessuna fermata del percorso ha un dato verificato: non è stata esclusa nessuna fermata sconosciuta.';
    } else if (riepilogo.sconosciuti) {
      testo = riepilogo.noti + ' fermate su ' + riepilogo.totale + ' hanno un dato verificato. ' +
        riepilogo.sconosciuti + (riepilogo.sconosciuti === 1 ? ' fermata sconosciuta non è stata esclusa' : ' fermate sconosciute non sono state escluse') +
        ': manca il dato, non la possibilità di usarla.';
    } else {
      testo = 'Tutte le fermate del percorso hanno un dato verificato (' +
        Accessibilita.etichetta(riepilogo.livello) + ').';
    }
    if (liveGuaste.length) {
      testo += ' Step-free: ' + liveGuaste.length +
        (liveGuaste.length === 1 ? ' fermata con ascensore o accesso guasto.' : ' fermate con ascensore o accesso guasto.');
    } else if (stepFreePreferito()) {
      testo += ' Step-free: nessun guasto live recente sulle fermate del percorso; le fermate senza dato restano neutre.';
    }
    const ostacoli = typeof ostacoliPercorso === 'function' ? ostacoliPercorso(esito) : [];
    if (ostacoli.length) {
      testo += ' Ostacoli attivi sul percorso: ' + ostacoli.slice(0, 3).map((o) => Ostacoli.testoBreve(o)).join('; ') +
        (ostacoli.length > 3 ? ' e altri ' + (ostacoli.length - 3) : '') + '.';
    }
    return testo;
  }

  function impostaAccessibilita(attiva) {
    scrivi(K_ACCESSIBILITA, attiva ? '1' : '0');
    const check = $('check-accessibilita');
    if (check && check.checked !== !!attiva) check.checked = !!attiva;
    const menu = $('menu-accessibilita');
    if (menu && menu.checked !== !!attiva) menu.checked = !!attiva;
    if (sel.partenza && sel.destinazione) {
      routing.chiave = null;
      routing.recupero = null;
      routing.recuperoChiave = null;
      calcolaPercorso();
    } else {
      renderPercorso();
    }
    mostraToast(attiva
      ? 'Percorsi senza fermate dichiarate non accessibili'
      : 'Filtro accessibilità spento');
  }

  function contestoAvvisi() {
    if (!Avvisi || !avvisiStato.dati) return { tipo: 'home' };
    if (vistaAttiva === 'orari' && fermataLive()) {
      const fermata = fermataLive();
      return {
        tipo: 'fermata',
        fermata: fermata,
        linee: lineeDellaFermata(fermata).map((voce) => voce.base)
      };
    }
    if (vistaAttiva === 'linea' && lineaVista.nome) {
      return { tipo: 'linea', linea: lineaVista.nome };
    }
    return { tipo: 'home' };
  }

  // Le linee e le fermate che l'utente usa davvero: quelle dei viaggi
  // salvati, dei preferiti e delle fermate fissate. Servono solo ad avvisi e
  // notifiche, non cambiano il calcolo del percorso.
  function mieLinee() {
    const linee = [];
    const aggiungi = (nome) => {
      const pulita = String(nome == null ? '' : nome).trim().toUpperCase();
      if (pulita && linee.indexOf(pulita) < 0) linee.push(pulita);
    };
    viaggiSalvati().forEach((voce) => (voce.linee || []).forEach(aggiungi));
    const fermate = mieFermate().map(fermataPerId).filter(Boolean);
    fermate.forEach((fermata) => lineeDellaFermata(fermata).forEach((voce) => aggiungi(voce.nome)));
    return linee;
  }

  function mieFermate() {
    const ids = [];
    const aggiungi = (id) => {
      const pulito = String(id == null ? '' : id).trim();
      if (pulito && ids.indexOf(pulito) < 0) ids.push(pulito);
    };
    preferitiValidi().forEach((voce) => {
      if (voce.luogo && !eIndirizzo(voce.luogo)) aggiungi(voce.luogo.id);
    });
    fermateFisse().forEach((fermata) => aggiungi(fermata.id));
    return ids;
  }

  // Avvisi che riguardano le mie linee o le mie fermate. I globali restano
  // fuori: sono già nel banner di tutti, non sono una cosa personale.
  function avvisiMiei() {
    if (!Avvisi || !avvisiStato.dati) return [];
    const visti = new Set();
    const elenco = [];
    const aggiungi = (voce) => {
      if (!voce || Avvisi.globale(voce) || visti.has(voce.id)) return;
      visti.add(voce.id);
      elenco.push(voce);
    };
    const linee = mieLinee();
    if (linee.length && typeof Avvisi.perLinee === 'function') {
      Avvisi.perLinee(avvisiStato.dati, linee).forEach(aggiungi);
    }
    const fermate = mieFermate();
    if (fermate.length && typeof Avvisi.perFermate === 'function') {
      Avvisi.perFermate(avvisiStato.dati, fermate).forEach(aggiungi);
    }
    return elenco;
  }

  function avvisiRilevanti() {
    if (!Avvisi || !avvisiStato.dati) return [];
    const contesto = contestoAvvisi();
    if (contesto.tipo === 'fermata') {
      return Avvisi.perFermata(avvisiStato.dati, contesto.fermata, contesto.linee);
    }
    if (contesto.tipo === 'linea') return Avvisi.perLinea(avvisiStato.dati, contesto.linea);
    // In home il viaggio non ha un contesto: oltre agli avvisi gravi si
    // mostrano quelli delle mie linee, anche se sono di gravità media o bassa.
    const base = Avvisi.perContesto(avvisiStato.dati, null);
    const visti = new Set(base.map((voce) => voce.id));
    return base.concat(avvisiMiei().filter((voce) => !visti.has(voce.id)));
  }

  function aggiornaBannerAvvisi() {
    const contesto = contestoAvvisi();
    if (avvisiStato.stato === 'errore' && !avvisiStato.dati) {
      aggiornaShell({ bannerAvvisi: { errore: true } });
      return;
    }
    const elenco = avvisiRilevanti();
    if (!elenco.length) {
      aggiornaShell({ bannerAvvisi: null });
      return;
    }
    const primo = elenco[0];
    const resto = elenco.length - 1;
    const miei = contesto.tipo === 'home'
      ? new Set(avvisiMiei().map((voce) => voce.id)) : new Set();
    aggiornaShell({ bannerAvvisi: {
      grave: primo.gravita === 'alta',
      avvisoId: primo.id,
      icona: primo.tipo === 'sciopero' ? 'triangle-alert' : 'info',
      titolo: Avvisi.testoBreve(primo, 92),
      dettaglio: (miei.has(primo.id) ? 'Per te · ' : '') +
        Avvisi.etichettaValidita(primo) + ' · ' + primo.fonte +
        (Avvisi.daVerificare(primo) ? ' · da verificare' : '') +
        (resto > 0 ? ' · altri ' + resto : '')
    } });
  }

  function apriAvvisi() {
    const contesto = contestoAvvisi();
    const elenco = avvisiRilevanti();
    const miei = contesto.tipo === 'home'
      ? new Set(avvisiMiei().map((voce) => voce.id)) : new Set();
    const contenitore = apriPannelloReattivo('pannello-avvisi', 'Avvisi di servizio');
    if (avvisiStato.stato === 'errore' && !elenco.length) {
      window.Pannelli.avvisiServizio(contenitore, { errore: true, elenco: [] });
      return;
    }
    if (!elenco.length) {
      const dove = contesto.tipo === 'fermata' ? 'questa fermata' : (contesto.tipo === 'linea' ? 'questa linea' : 'oggi');
      window.Pannelli.avvisiServizio(contenitore, {
        errore: false,
        vuoto: 'Nessun avviso attivo per ' + dove + '.',
        elenco: []
      });
      return;
    }
    const voci = elenco.map((avviso) => {
      const linee = Array.isArray(avviso.linee) ? avviso.linee : [];
      const fermate = Array.isArray(avviso.fermate) ? avviso.fermate : [];
      return {
        id: avviso.id,
        grave: avviso.gravita === 'alta',
        titolo: avviso.titolo || '',
        testo: avviso.testo || '',
        linee: linee,
        fermate: fermate,
        perTe: miei.has(avviso.id),
        daVerificare: !!Avvisi.daVerificare(avviso),
        meta: Avvisi.etichettaValidita(avviso) + ' · fonte ' + avviso.fonte +
          (avviso.aggiornato ? ' · aggiornato ' + dataEstesa(avviso.aggiornato) : ''),
        nota: avviso.nota || '',
        link: Avvisi.link(avviso) || ''
      };
    });
    window.Pannelli.avvisiServizio(contenitore, { errore: false, elenco: voci });
  }

  function programmaAggiornamentoMezzanotte() {
    clearTimeout(timerMezzanotte);
    const adesso = new Date();
    const prossima = new Date(adesso.getFullYear(), adesso.getMonth(),
      adesso.getDate() + 1, 0, 0, 3, 0);
    const attesa = Math.max(1000, prossima.getTime() - adesso.getTime());
    timerMezzanotte = setTimeout(() => {
      // Il giorno cambia anche se il nuovo dataset non è ancora arrivato.
      assicuraQuando();
      if (vistaAttiva === 'percorso') {
        if (sel.partenza && sel.destinazione) calcolaPercorso();
        else renderPercorso();
      }
      aggiornaDatiGiornalieri(true);
      caricaAvvisi(true);
      caricaAccessibilita(true);
      // GitHub può impiegare qualche minuto a pubblicare il commit: si
      // ricontrolla la versione senza riscaricare se non è cambiata.
      timerRitentativiMezzanotte.forEach(clearTimeout);
      timerRitentativiMezzanotte = [30 * 60 * 1000, 90 * 60 * 1000].map((ritardo) =>
        setTimeout(() => aggiornaDatiGiornalieri(true), ritardo)
      );
      programmaAggiornamentoMezzanotte();
    }, attesa);
  }

  function serviziAttivi() {
    if (!configFunzione('serviziSpeciali')) return [];
    return typeof ServiziSpeciali === 'undefined'
      ? []
      : ServiziSpeciali.attivi(serviziSpeciali, new Date());
  }

  function servizioSpecialePerNome(nome) {
    const pulito = String(nome == null ? '' : nome).trim().toUpperCase();
    return serviziAttivi().filter((voce) => voce.name === pulito)[0] || null;
  }

  function serviziAllaFermata(fermata) {
    if (!fermata) return [];
    return serviziAttivi().filter((voce) =>
      ServiziSpeciali.perFermata(voce, fermata.id) ||
      (voce.destinationStop && voce.destinationStop.id === fermata.id));
  }

  // La lista delle fermate si costruisce una volta per dataset: stops «all»
  // vale per tutte le fermate reali, più l'eventuale fermata simbolica.
  let fermateServiziCache = { fonte: null, per: new Map() };
  function fermateServizio(servizio) {
    if (!servizio) return [];
    if (fermateServiziCache.fonte !== serviziSpeciali) {
      fermateServiziCache = { fonte: serviziSpeciali, per: new Map() };
    }
    const salvata = fermateServiziCache.per.get(servizio.id);
    if (salvata) return salvata;
    const visti = new Set();
    const elenco = [];
    const aggiungi = (id) => {
      if (!id || visti.has(id)) return;
      visti.add(id);
      elenco.push(id);
    };
    if (servizio.stops === 'all') (fermate || []).forEach((f) => { if (f) aggiungi(f.id); });
    else if (Array.isArray(servizio.stops)) servizio.stops.forEach(aggiungi);
    if (servizio.destinationStop) aggiungi(servizio.destinationStop.id);
    fermateServiziCache.per.set(servizio.id, elenco);
    return elenco;
  }

  let promessaServiziSpeciali = null;
  function caricaServiziSpeciali() {
    if (!configFunzione('serviziSpeciali')) return Promise.resolve([]);
    if (promessaServiziSpeciali) return promessaServiziSpeciali;
    promessaServiziSpeciali = (async () => {
      let dati = null;
      try {
        const risposta = await fetchConTimeout(URL_SERVIZI_ADMIN, 4000, { tentativi: 1, cache: 'no-store' });
        if (risposta.ok) dati = await risposta.json().catch(() => null);
      } catch (errore) {
        dati = null;
      }
      if (!dati || !Array.isArray(dati.servizi)) {
        try {
          const base = baseDatiAggiornamento();
          const risposta = await fetchConTimeout(base + 'servizi-speciali.json?aggiorna=' + Date.now(), TIMEOUT_FETCH, { tentativi: 1 });
          if (risposta.ok) dati = await risposta.json().catch(() => null);
        } catch (errore) {
          dati = null;
        }
      }
      if (!dati || !Array.isArray(dati.servizi)) {
        const salvato = leggiJSON(K_SERVIZI);
        if (salvato && Array.isArray(salvato.servizi)) dati = salvato;
      }
      if (dati && Array.isArray(dati.servizi)) {
        serviziSpeciali = dati.servizi;
        scrivi(K_SERVIZI, JSON.stringify({ servizi: dati.servizi }));
        // La ricerca può essere già aperta mentre i servizi arrivano: senza
        // questo aggiornamento la linea stagionale restava fuori dai risultati
        // fino alla prima modifica del testo.
        if (suggerimenti.query && $('cerca') && !$('cerca').hidden) {
          suggerimenti.linee = lineeSuggerite(suggerimenti.query);
          disegnaSuggerimenti();
        }
      }
      return serviziSpeciali;
    })().finally(() => { promessaServiziSpeciali = null; });
    return promessaServiziSpeciali;
  }

  function fermataPerId(id) {
    if (id != null) {
      for (const servizio of serviziAttivi()) {
        const fermata = servizio.destinationStop;
        if (fermata && fermata.id === id) return fermata;
      }
    }
    return fermate.find((f) => f.id === id) || null;
  }

  function cercaFermate(query) {
    const espanso = Utilita.espandi ? Utilita.espandi(query) : query;
    const q = normalizza(espanso);
    if (q.length < 2) return [];
    const inizio = [];
    const dentro = [];
    const tolleranti = [];
    const paroleQ = q.split(' ').filter((p) => p.length >= 3);
    fermate.forEach((f) => {
      const nome = normalizza(f.nome);
      if (nome.startsWith(q)) inizio.push(f);
      else if (nome.includes(q)) dentro.push(f);
      // Un errore di battitura o un'abbreviazione non devono dare «nessun
      // risultato»: la distanza di edit resta confinata a chi non ha già
      // trovato la fermata per prefisso o sottostringa. Vale anche per i
      // nomi di più parole («piazza magiore»).
      else if (Utilita.vicina && q.length >= 4 && (Utilita.vicina(nome, q) ||
        (paroleQ.length > 1 && paroleQ.some((p) => p.length >= 4) &&
          paroleQ.every((p) => nome.split(' ').some((n) => n.startsWith(p) || (p.length >= 4 && Utilita.vicina(n, p))))))) tolleranti.push(f);
    });
    // Le fermate simboliche non stanno nel dataset: si cercano solo quando
    // il loro servizio è dentro la finestra.
    serviziAttivi().forEach((servizio) => {
      const simbolica = servizio.destinationStop;
      if (!simbolica) return;
      if (inizio.some((voce) => voce.id === simbolica.id)) return;
      const testo = normalizza([simbolica.nome, simbolica.indirizzo, ServiziSpeciali.chiaviRicerca(servizio)].join(' '));
      if (testo.includes(q)) inizio.unshift(simbolica);
    });
    return inizio.concat(dentro, tolleranti).slice(0, 14);
  }

  function fermatePrincipali() {
    const trovate = PRINCIPALI.map(fermataPerId).filter(Boolean);
    return trovate.length ? trovate : fermate.slice(0, 8);
  }

  function distanzaMetri(a, b) {
    const R = 6371000;
    const rad = Math.PI / 180;
    const dLat = (b.lat - a.lat) * rad;
    const dLon = (b.lon - a.lon) * rad;
    const s = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(s));
  }

  function fermateVicine(lat, lon, quantita, escludiId) {
    return fermate
      .filter((f) => f.lat != null && f.lon != null && f.id !== escludiId)
      .map((f) => ({ f: f, d: distanzaMetri({ lat: lat, lon: lon }, f) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, quantita || 6)
      .map((voce) => voce.f);
  }

  // Due pali della stessa fermata hanno lo stesso nome: nell'elenco ne basta uno.
  // La chiave però include il comune: due fermate omonime in comuni diversi
  // (una "Stazione" a Bologna e una a Imola) non sono la stessa fermata.
  function senzaDoppioni(elenco) {
    const visti = new Set();
    return elenco.filter((f) => {
      const chiave = normalizza(f.nome) + '|' + normalizza(f.comune || f.zona || '');
      if (visti.has(chiave)) return false;
      visti.add(chiave);
      return true;
    });
  }

  // Lo stesso nome può arrivare da fermate diverse (o da alias): in ricerca
  // basta la prima variante, con il comune come discriminante.
  function senzaOmonimi(elenco) {
    const mappa = new Map();
    elenco.forEach((f) => {
      const chiave = normalizza(nomeFermataBreve(f.nome, f.tipo)) + '|' +
        normalizza(f.comune || f.zona || '');
      if (!mappa.has(chiave)) mappa.set(chiave, f);
    });
    return Array.from(mappa.values());
  }

  function recenti() {
    const ids = leggiJSON(K_RECENTI) || [];
    return ids.map(fermataPerId).filter(Boolean).slice(0, 5);
  }

  function aggiungiRecente(f) {
    const ids = (leggiJSON(K_RECENTI) || []).filter((id) => id !== f.id);
    ids.unshift(f.id);
    scrivi(K_RECENTI, JSON.stringify(ids.slice(0, 8)));
  }

  /* ------------------------------------------------------------------ *
   * Mappa
   * ------------------------------------------------------------------ */
  function creaPin(ruolo) {
    return window.Interfaccia.ospite('MarkerPin', {
      ruolo,
      scuro: temaScuro(),
      onApri: () => { if (sel[ruolo]) apriMini(sel[ruolo]); }
    });
  }

  /* ------------------------------------------------------------------ *
   * Stile della mappa
   * ------------------------------------------------------------------ */
  // «liberty» è lo stile chiaro di OpenFreeMap; «dark» è il corrispettivo
  // scuro, stesso fornitore e stesse attribuzioni. Cambiare stile butta via
  // sorgenti e livelli aggiunti a mano: si ricostruiscono su `style.load`.
  const STILE_MAPPA_CHIARO = 'https://tiles.openfreemap.org/styles/liberty';
  const STILE_MAPPA_SCURO = 'https://tiles.openfreemap.org/styles/dark';
  let stileAttuale = '';

  function stileMappa() {
    return document.documentElement.getAttribute('data-tema') === 'scuro' ? STILE_MAPPA_SCURO : STILE_MAPPA_CHIARO;
  }

  // Lo stile scuro di OpenFreeMap e' quasi nero. Si alzano i soli colori di
  // base, senza toccare i livelli dell'app: il percorso resta il piu' chiaro.
  function schiarisciMappaScura() {
    if (!mappa || !temaScuro() || typeof mappa.getStyle !== 'function') return;
    const stile = mappa.getStyle();
    if (!stile || !Array.isArray(stile.layers)) return;
    const schiarisci = (colore) => {
      if (typeof colore !== 'string') return null;
      const m = /^rgba?\(([^)]+)\)$/i.exec(colore);
      let r; let g; let b; let alfa = null;
      if (m) {
        const p = m[1].split(',').map((x) => x.trim());
        r = Number(p[0]); g = Number(p[1]); b = Number(p[2]);
        if (p[3] != null) alfa = Number(p[3]);
      } else if (/^#[0-9a-f]{6}$/i.test(colore)) {
        r = parseInt(colore.slice(1, 3), 16);
        g = parseInt(colore.slice(3, 5), 16);
        b = parseInt(colore.slice(5, 7), 16);
      } else {
        return null;
      }
      if (![r, g, b].every((x) => isFinite(x))) return null;
      if (Math.max(r, g, b) / 255 > 0.2) return null;
      const alza = (x) => Math.max(0, Math.min(255, Math.round(x + 16)));
      return 'rgba(' + alza(r) + ',' + alza(g) + ',' + alza(b) + ',' + (alfa == null ? 1 : alfa) + ')';
    };
    stile.layers.forEach((layer) => {
      const paint = layer.paint || {};
      Object.keys(paint).forEach((chiave) => {
        if (!/color$/i.test(chiave)) return;
        const nuovo = schiarisci(paint[chiave]);
        if (!nuovo) return;
        try { mappa.setPaintProperty(layer.id, chiave, nuovo); } catch (errore) { /* layer non pronto */ }
      });
    });
  }

  function temaScuro() {
    return document.documentElement.getAttribute('data-tema') === 'scuro';
  }

  // Il blu della posizione non è il rosso del marchio: sulle mappe è il colore
  // che dice «sei qui». In tema scuro sale di luminosità per restare visibile.
  function coloreUtente() {
    return temaScuro() ? '#5AA7FF' : '#1A73E8';
  }

  function cambiaStileMappa() {
    const nuovo = stileMappa();
    if (!mappa || nuovo === stileAttuale) return;
    stileAttuale = nuovo;
    mappa.once('style.load', () => {
      schiarisciMappaScura();
      aggiungiLivelliPercorso();
      disegnaPercorso();
      disegnaTracciato();
      const zone = $('menu-zone');
      if (zone && zone.checked) mostraZone(true);
      aggiornaMarker();
      aggiornaCantieriMappa();
      aggiornaRivenditeMappa();
      aggiornaPuntiMappaAttivi();
      aggiornaAreaTMappa();
      aggiornaVisibilitaFermate();
    });
    mappa.setStyle(nuovo, { diff: false });
  }

  let timerAvvisoMappa = null;

  // Una sola riga di stato sopra la mappa: mappa e servizi esterni scrivono
  // qui il proprio problema. La riga dice poco, i dettagli si aprono al tocco:
  // due riquadri impilati spingevano giù il pannello e il prossimo bus.
  const statoRiga = { mappa: '', servizi: '' };

  function rigaStatoBreve() {
    if (statoRiga.mappa && statoRiga.servizi) return 'Mappa non disponibile · orari da tabella';
    if (statoRiga.mappa) return 'Mappa non disponibile';
    if (statoRiga.servizi) return 'Solo orari da tabella';
    return '';
  }

  function aggiornaRigaStato() {
    aggiornaShell({ avvisoMappa: rigaStatoBreve() });
  }

  // I dettagli: cosa non va e cosa resta. Il tasto porta allo stato dei
  // servizi, dove ogni voce è provata davvero.
  function apriDettagliStato() {
    const parti = [];
    if (statoRiga.mappa) {
      parti.push('La mappa non si carica. Fermate, orari e percorsi restano negli elenchi.');
    }
    if (statoRiga.servizi) {
      parti.push(statoRiga.servizi);
    }
    if (!parti.length) return;
    const contenitore = apriPannelloReattivo('pannello-avvisi-stato', 'Stato dell\'app');
    const mostraAzione = !!(StatoServizi && registroServizi);
    window.Pannelli.statoApp(contenitore, {
      parti: parti,
      mostraAzione: mostraAzione,
      onControlla: () => {
        const pannello = contenitore.closest('.impostazioni');
        if (pannello && pannello.id) window.Interfaccia.pannello(pannello.id, null, false);
        apriStatoServizio();
      }
    });
  }

  function mostraAvvisoMappa() {
    statoRiga.mappa = 'La mappa non si carica.';
    aggiornaRigaStato();
    if (timerAvvisoMappa) clearTimeout(timerAvvisoMappa);
    timerAvvisoMappa = setTimeout(() => {
      timerAvvisoMappa = null;
      statoRiga.mappa = '';
      aggiornaRigaStato();
    }, 12000);
  }

  function nascondiAvvisoMappa() {
    if (timerAvvisoMappa) { clearTimeout(timerAvvisoMappa); timerAvvisoMappa = null; }
    if (!statoRiga.mappa) return;
    statoRiga.mappa = '';
    aggiornaRigaStato();
  }

  function initMappa() {
    const elemento = $('mappa');
    if (!window.maplibregl) {
      aggiornaShell({ mappa: { senzaMappa: true, strumenti: false, scalaNascosta: true } });
      window.Interfaccia.monta(elemento, 'MappaNonDisponibile');
      chiudiAttesaMappa();
      mostraAvvisoMappa();
      return;
    }
    mappa = new maplibregl.Map({
      container: elemento,
      style: stileMappa(),
      center: [11.3426, 44.4949],
      zoom: 13,
      attributionControl: false,
      dragRotate: false,
      pitchWithRotate: false
    });
    // MapLibre crea il canvas con il nome inglese «Map»: lo localizziamo per
    // chi usa uno screen reader e arriva sulla mappa con il Tab.
    const telaMappa = elemento.querySelector('canvas.maplibregl-canvas');
    if (telaMappa) telaMappa.setAttribute('aria-label', testoUI('Mappa delle fermate', 'Stops map'));
    let mappaPronta = false;
    // Un errore di una tessera mentre lo stile sta ancora arrivando non
    // significa che la mappa non si disegnerà: aspettiamo il load o un timeout.
    const timerMappa = setTimeout(() => {
      if (mappaPronta) return;
      chiudiAttesaMappa();
      mostraAvvisoMappa();
    }, 3000);
    stileAttuale = stileMappa();
    if (mappa.touchZoomRotate) mappa.touchZoomRotate.disableRotation();
    // Le attribuzioni (OpenFreeMap / OpenMapTiles / OpenStreetMap) arrivano già dallo stile.
    mappa.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left');
    aggiornaStato3D();
    mappa.on('dragstart', () => {
      // Durante la navigazione la mappa segue l'utente: chi la sposta sta
      // guardando altrove e può ricentrare con il pulsante dedicato.
      if (navigazione.attiva) {
        if (navigazione.follow) {
          navigazione.follow = false;
          aggiornaNavFollow();
        }
        return;
      }
      if (statoSheet !== 'peek') impostaSheet('peek');
    });
    mappa.on('click', chiudiOverlay);
    mappa.on('click', chiudiRivenditaScelta);
    // Pressione lunga: un punto qualsiasi diventa partenza o destinazione senza
    // passare dalla ricerca. Il tocco breve resta libero per le fermate.
    let attesaPressione = null;
    const fermaPressione = () => { if (attesaPressione) { clearTimeout(attesaPressione); attesaPressione = null; } };
    const avviaPressione = (punto) => {
      fermaPressione();
      attesaPressione = setTimeout(() => {
        attesaPressione = null;
        sopprimiTapMappa = true;
        menuPunto(punto);
      }, 550);
    };
    mappa.on('mousedown', (evento) => avviaPressione(evento.lngLat));
    mappa.on('touchstart', (evento) => {
      if (!evento.points || evento.points.length !== 1) { fermaPressione(); return; }
      avviaPressione(evento.lngLat);
    });
    ['mouseup', 'touchend', 'touchcancel', 'dragstart', 'zoomstart', 'movestart'].forEach((nome) => mappa.on(nome, fermaPressione));
    mappa.on('error', (evento) => {
      // Se lo stile o le tessere non arrivano, la mappa resta vuota: gli orari
      // sotto devono continuare a funzionare e va detto, senza un riquadro
      // bianco muto. Un errore di una singola tessera è già una rete debole.
      const messaggio = String((evento && evento.error && (evento.error.message || evento.error)) || '');
      // Prima del load l'assenza di stile è normale; il timeout sopra decide.
      if (!mappaPronta) return;
      if (/fetch|network|tile/i.test(messaggio)) {
        mostraAvvisoMappa('Mappa parzialmente non disponibile.');
      }
    });
    mappa.on('load', () => {
      mappaPronta = true;
      clearTimeout(timerMappa);
      chiudiAttesaMappa();
      nascondiAvvisoMappa();
      schiarisciMappaScura();
      aggiungiLivelliPercorso();
      aggiornaMarker();
      aggiornaOstacoliMappa();
      aggiornaInterruzioni();
      aggiornaCantieriMappa();
      aggiornaRivenditeMappa();
      aggiornaPuntiMappaAttivi();
      aggiornaAreaTMappa();
      inquadra(false);
      disegnaTracciato();
      aggiornaShell({ mappa: { scalaNascosta: false } });
      aggiornaScala();
      aggiornaBussola();
      aggiornaCercaArea();
    });
    mappa.on('zoom', aggiornaScala);
    mappa.on('move', aggiornaScala);
    mappa.on('rotate', aggiornaBussola);
    mappa.on('moveend', disponiMarkerBus);
    mappa.on('moveend', programmaAggiornamentoPuntiMappa);
    mappa.on('resize', disponiMarkerBus);
    mappa.on('style.load', () => {
      schiarisciMappaScura();
      aggiungiLivelliPercorso();
      aggiornaAreaTMappa();
    });
    mappa.on('styledata', nascondiPoiTransito);
    mappa.on('idle', aggiungiLivelliPercorso);
  }

  // Scala metrica: una barra lunga circa 80 px, con una distanza tonda. Non
  // usa il controllo MapLibre perché deve seguire il bordo del pannello e il
  // tema dell'app.
  function aggiornaScala() {
    if (!mappa || !mappa.getCenter) return;
    const lat = mappa.getCenter().lat;
    const metriPerPixel = 156543.03392 * Math.cos(lat * Math.PI / 180) / Math.pow(2, mappa.getZoom());
    if (!isFinite(metriPerPixel) || metriPerPixel <= 0) return;
    const grezzo = metriPerPixel * 80;
    const base = Math.pow(10, Math.floor(Math.log10(grezzo)));
    let scelto = base;
    [1, 2, 5, 10].forEach((fattore) => {
      const candidato = fattore * base;
      if (Math.abs(candidato - grezzo) < Math.abs(scelto - grezzo)) scelto = candidato;
    });
    const testo = scelto >= 1000
      ? (scelto / 1000).toFixed(scelto >= 10000 ? 0 : 1).replace('.', ',') + ' km'
      : Math.round(scelto) + ' m';
    // La scala è un'informazione di contesto, non un mobile fisso: compare
    // mentre si muove la mappa e poi si ritira.
    aggiornaShell({ mappa: {
      scalaNascosta: false,
      scalaVisibile: true,
      scalaLarghezza: Math.max(24, Math.round(scelto / metriPerPixel)),
      scalaTesto: testo
    } });
    if (timerScala) clearTimeout(timerScala);
    timerScala = setTimeout(() => {
      aggiornaShell({ mappa: { scalaVisibile: false } });
      timerScala = null;
    }, 1600);
  }

  function aggiornaBussola() {
    if (!mappa) return;
    const bearing = mappa.getBearing ? mappa.getBearing() : 0;
    aggiornaShell({ mappa: {
      bussola: !!mappa3d || Math.abs(bearing) >= 0.5,
      rotazione: -bearing
    } });
  }

  function aggiornaStato3D() {
    aggiornaShell({ mappa: { treD: !!mappa3d } });
    aggiornaBussola();
  }

  function imposta3D(attivo) {
    if (!mappa) return;
    mappa3d = !!attivo;
    if (mappa3d) {
      if (mappa.dragRotate) mappa.dragRotate.enable();
      if (mappa.touchZoomRotate) mappa.touchZoomRotate.enableRotation();
      mappa.easeTo({ pitch: 50, duration: durataMovimento(450) });
    } else {
      if (mappa.dragRotate) mappa.dragRotate.disable();
      if (mappa.touchZoomRotate) mappa.touchZoomRotate.disableRotation();
      mappa.easeTo({ pitch: 0, bearing: 0, duration: durataMovimento(450) });
    }
    aggiornaStato3D();
    mostraToast(mappa3d ? 'Vista 3D attiva' : 'Vista 2D');
  }

  function aggiornaMarker() {
    if (!mappa) return;
    ['partenza', 'destinazione'].forEach((ruolo) => {
      const f = sel[ruolo];
      // In home il pin rosso della partenza non c'è: la partenza è la posizione
      // attuale e sulla mappa devono restare solo le fermate. Compare quando
      // c'è una destinazione, cioè quando il viaggio esiste davvero.
      if (ruolo === 'partenza' && !sel.destinazione) {
        if (marker[ruolo]) { marker[ruolo].remove(); marker[ruolo] = null; }
        return;
      }
      if (!f || f.lat == null || f.lon == null) {
        if (marker[ruolo]) { marker[ruolo].remove(); marker[ruolo] = null; }
        return;
      }
      if (marker[ruolo]) {
        marker[ruolo].setLngLat([f.lon, f.lat]);
        return;
      }
      marker[ruolo] = new maplibregl.Marker({ element: creaPin(ruolo), anchor: 'bottom' })
        .setLngLat([f.lon, f.lat])
        .addTo(mappa);
    });
    aggiornaRivenditeMappa();
  }

  function inquadra(animato) {
    // In navigazione la camera appartiene all'utente, non al viaggio.
    if (navigazione.attiva) return;
    if (!mappa) return;
    const punti = [];
    if (sel.partenza && sel.partenza.lat != null) punti.push([sel.partenza.lon, sel.partenza.lat]);
    if (sel.destinazione && sel.destinazione.lat != null) punti.push([sel.destinazione.lon, sel.destinazione.lat]);
    // Il pannello inferiore copre metà schermo: tengo i pin nella parte alta.
    const copertura = Math.min(430, Math.round(window.innerHeight * 0.52));
    // In orizzontale i 205 px fissi in alto più la copertura del pannello
    // superavano l'altezza dello schermo e fitBounds perdeva il viaggio.
    const sopra = Math.min(205, Math.round(window.innerHeight * 0.24));
    const durata = animato === false ? 0 : durataMovimento(600);
    if (punti.length === 2) {
      const limiti = new maplibregl.LngLatBounds();
      punti.forEach((punto) => limiti.extend(punto));
      mappa.fitBounds(limiti, {
        padding: { top: sopra, bottom: copertura, left: 50, right: 50 },
        maxZoom: 15,
        duration: durata
      });
    } else if (punti.length === 1) {
      mappa.easeTo({
        center: punti[0],
        zoom: 15,
        duration: durata,
        offset: [0, -Math.round(copertura / 2) + 40]
      });
    }
  }

  /* ------------------------------------------------------------------ *
   * Tracciato delle linee sulla mappa
   * ------------------------------------------------------------------ */
  let inquadratoPerFermate = null;
  let ultimeFeatures = [];

  // Idempotente e senza dipendere da un singolo evento: lo stile può finire di
  // caricarsi dopo il primo disegno, e isStyleLoaded() non è affidabile qui.
  // Le icone dei punti d'interesse dello stile affollano la mappa e le fermate
  // dell'OSM duplicano i nostri pin, che sono anche toccabili: si tengono solo
  // strade, edifici e nomi. Lo stile può finire di caricarsi dopo il primo
  // tentativo, quindi si ritenta a ogni cambio di stile.
  const LIVELLI_POI = ['poi_transit', 'poi_r20', 'poi_r7', 'poi_r1'];
  function nascondiPoiTransito() {
    if (!mappa) return;
    LIVELLI_POI.forEach((id) => {
      try {
        if (!mappa.getLayer(id)) return;
        if (mappa.getLayoutProperty(id, 'visibility') === 'none') return;
        mappa.setLayoutProperty(id, 'visibility', 'none');
      } catch (errore) { /* riproverà al prossimo cambio di stile */ }
    });
  }

  function aggiungiLivelliPercorso() {
    nascondiPoiTransito();
    if (!mappa || mappa.getSource('percorso')) return;
    try {
      creaLivelliPercorso();
    } catch (errore) { return; /* stile non pronto: si riproverà */ }
    aggiornaFermateMappa();
    aggiornaVisibilitaFermate();
  }

  // Le fermate sulla mappa servono a cercare: quando un percorso è scelto o la
  // navigazione è in corso coprirebbero solo il viaggio appena disegnato.
  function aggiornaPinFermataScelta() {
    if (!mappa) return;
    const f = vistaAttiva === 'orari' && !navigazione.attiva ? fermataLive() : null;
    if (!f || eIndirizzo(f) || f.lat == null || f.lon == null) {
      if (marker.fermata) { marker.fermata.remove(); marker.fermata = null; }
      return;
    }
    if (!marker.fermata) {
      marker.fermata = new maplibregl.Marker({ element: creaPin('fermata'), anchor: 'bottom' });
    }
    marker.fermata.setLngLat([f.lon, f.lat]).addTo(mappa);
  }

  function aggiornaVisibilitaFermate() {
    // Prima che lo stile sia pronto i layer non esistono ancora: se lo stile
    // sta caricando si riprova al primo idle. I filtri, non la proprietà
    // visibility, accendono e spengono i gruppi: setLayoutProperty durante un
    // aggiornamento dello stile può fallire dentro MapLibre.
    if (!mappa) return;
    if (!mappa.isStyleLoaded()) {
      visibilitaDaAggiornare = true;
      return;
    }
    visibilitaDaAggiornare = false;
    try {
      // Sulla scheda di una fermata le altre fermate sono rumore: resta solo
      // il pin di quella scelta, oltre ai bus in arrivo.
      const sola = vistaAttiva === 'orari' && !navigazione.attiva;
      const visibili = !navigazione.attiva &&
        !(sel.partenza && sel.destinazione) && !sola;
      const filtroFermate = visibili
        ? ['!', ['has', 'point_count']]
        : ['==', ['get', 'point_count'], -1];
      if (mappa.getLayer('fermate-punti')) mappa.setFilter('fermate-punti', filtroFermate);
      if (mappa.getLayer('fermate-nomi')) mappa.setFilter('fermate-nomi', filtroFermate);
      // Con l'overlay delle zone acceso i cerchi dei raggruppamenti coprono
      // proprio le aree che si vogliono leggere: restano le fermate singole.
      const voceZone = $('menu-zone');
      const clusterVisibile = visibili && !(voceZone && voceZone.checked);
      const filtroCluster = clusterVisibile
        ? ['has', 'point_count']
        : ['==', ['get', 'point_count'], -1];
      ['fermate-cluster-punto', 'fermate-cluster', 'fermate-cluster-numero'].forEach((id) => {
        if (mappa.getLayer(id)) mappa.setFilter(id, filtroCluster);
      });
    } catch (errore) {
      // Lo stile può cambiare mentre si itera: si riprova al prossimo idle.
      visibilitaDaAggiornare = true;
    }
    aggiornaPinFermataScelta();
    aggiornaRivenditeMappa();
  }

  // Tutte le fermate del dataset su un solo GeoJSON: punti piccoli da vicino,
  // nome solo ad alta zoom. Sono 9.600, quindi niente simboli pesanti.
  function aggiornaFermateMappa() {
    if (!mappa) return;
    const sorgente = mappa.getSource('fermate-mappa');
    if (!sorgente || !fermate.length) return;
    const features = fermate
      .filter((f) => f.lat != null && f.lon != null)
      .map((f) => ({
        type: 'Feature',
        properties: {
          id: f.id,
          nome: nomeFermataBreve(f.nome, f.tipo),
          treno: f.tipo === 'treno' || f.tipo === 'entrambi' ? 1 : 0
        },
        geometry: { type: 'Point', coordinates: [f.lon, f.lat] }
      }));
    sorgente.setData({ type: 'FeatureCollection', features: features });
    aggiornaVisibilitaFermate();
    aggiornaZonaIndicatore();
  }

  /* --- Zone tariffarie ----------------------------------------------------
   * I confini ufficiali TPER non sono pubblicati. L'Area Urbana di Bologna
   * (500 + zone neutre 501–509) viene disegnata come un bersaglio: disco
   * centrale per la 500 e una corona divisa in spicchi nella direzione delle
   * fermate per le neutre. Così non restano buchi tra una zona e l'altra e
   * la successione si legge a colpo d'occhio. Le zone extraurbane, che non
   * formano un anello attorno alla città, restano cerchi locali attorno alle
   * loro fermate. Tutto è una stima, non un confine ufficiale.
   */

  const MARGINE_ZONA = 1200;       // metri oltre la fermata "tipica"
  const RAGGIO_ZONA_MIN = 1600;    // una zona con poche fermate resta visibile
  const RAGGIO_ZONA_MAX = 12000;
  let popupZona = null;
  let zonaScelta = null;           // zona evidenziata, se c'è
  let zonePerZona = new Map();     // zona → feature della sua area

  function raggioZona(punti, centro, quantile) {
    const c = { lat: centro[1], lon: centro[0] };
    const distanze = punti
      .map((p) => distanzaMetri(c, { lat: p[1], lon: p[0] }))
      .sort((a, b) => a - b);
    if (!distanze.length) return RAGGIO_ZONA_MIN;
    const q = quantile == null ? 0.9 : quantile;
    const indice = Math.floor((distanze.length - 1) * q);
    return Math.max(RAGGIO_ZONA_MIN, Math.min(RAGGIO_ZONA_MAX, distanze[indice] + MARGINE_ZONA));
  }

  // Punto a `raggio` metri e `angolo` radianti (0 = nord, senso orario).
  function puntoPolare(centro, raggio, angolo) {
    const R = 6371000;
    const lat1 = (centro[1] * Math.PI) / 180;
    const lon1 = (centro[0] * Math.PI) / 180;
    const d = raggio / R;
    const lat2 = Math.asin(
      Math.sin(lat1) * Math.cos(d) +
      Math.cos(lat1) * Math.sin(d) * Math.cos(angolo)
    );
    const lon2 = lon1 + Math.atan2(
      Math.sin(angolo) * Math.sin(d) * Math.cos(lat1),
      Math.cos(d) - Math.sin(lat1) * Math.sin(lat2)
    );
    return [(lon2 * 180) / Math.PI, (lat2 * 180) / Math.PI];
  }

  function settoreAnulare(centro, interno, esterno, da, a, passi) {
    const n = Math.max(6, Math.round(passi || 24));
    const anello = [];
    for (let i = 0; i <= n; i += 1) {
      anello.push(puntoPolare(centro, esterno, da + ((a - da) * i) / n));
    }
    for (let i = n; i >= 0; i -= 1) {
      anello.push(puntoPolare(centro, interno, da + ((a - da) * i) / n));
    }
    return anello;
  }

  // Direzione in radianti del punto rispetto al centro (0 = nord).
  function angoloVento(centro, punto) {
    const lat1 = (centro[1] * Math.PI) / 180;
    const lat2 = (punto[1] * Math.PI) / 180;
    const dLon = ((punto[0] - centro[0]) * Math.PI) / 180;
    const y = Math.sin(dLon) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
    return (Math.atan2(y, x) + 2 * Math.PI) % (2 * Math.PI);
  }

  function datiZone() {
    const perZona = new Map();
    fermate.forEach((f) => {
      if (f.zona == null || f.lat == null || f.lon == null) return;
      const zona = String(f.zona);
      if (!perZona.has(zona)) perZona.set(zona, []);
      perZona.get(zona).push([f.lon, f.lat]);
    });
    const voci = [];
    perZona.forEach((punti, zona) => {
      const centro = Utilita.centroide(punti);
      if (!centro) return;
      voci.push({
        zona: zona,
        punti: punti,
        centro: centro,
        etichetta: Tariffe.etichettaZona(zona),
        famiglia: zona === '500' ? 'urbana' : (Tariffe.isZonaUrbana(zona) ? 'neutra' : 'extraurbana')
      });
    });
    const aree = [];
    const areeUrbane = [];
    const etichette = [];
    zonePerZona = new Map();
    const registra = (voce, anello, centroEtichetta, extra) => {
      if (!anello || anello.length < 3) return;
      const forma = {
        type: 'Feature',
        id: 'zona-' + voce.zona,
        properties: Object.assign({
          zona: voce.zona,
          famiglia: voce.famiglia,
          titolo: voce.etichetta.titolo,
          nota: voce.etichetta.nota
        }, extra || {}),
        geometry: { type: 'Polygon', coordinates: [anello.concat([anello[0]])] }
      };
      (voce.famiglia === 'extraurbana' ? aree : areeUrbane).push(forma);
      zonePerZona.set(voce.zona, [forma]);
      etichette.push({
        type: 'Feature',
        properties: {
          zona: voce.zona,
          famiglia: voce.famiglia,
          titolo: voce.etichetta.titolo,
          nota: voce.etichetta.nota
        },
        geometry: { type: 'Point', coordinates: centroEtichetta }
      });
    };

    const urbana = voci.find((v) => v.zona === '500');
    const neutre = voci.filter((v) => v.famiglia === 'neutra');
    const extraurbane = voci.filter((v) => v.famiglia === 'extraurbana');

    // Le zone fuori dall'area urbana restano cerchi locali, disegnati sotto
    // il bersaglio di Bologna.
    extraurbane.forEach((voce) => {
      const raggio = raggioZona(voce.punti, voce.centro, 0.9);
      registra(voce, Utilita.cerchio(voce.centro, raggio, 64), voce.centro, { raggio: Math.round(raggio) });
    });

    if (urbana) {
      const centro = urbana.centro;
      const r500 = raggioZona(urbana.punti, centro, 0.5);
      registra(urbana, Utilita.cerchio(centro, r500, 64), centro, { raggio: Math.round(r500) });
      if (neutre.length) {
        const distanze = neutre.map((v) => distanzaMetri(
          { lat: centro[1], lon: centro[0] },
          { lat: v.centro[1], lon: v.centro[0] }
        ));
        const r1 = Math.max(r500 + 2600, Math.max.apply(null, distanze) + 1400);
        const ordinate = neutre.map((v) => ({
          voce: v,
          angolo: angoloVento(centro, v.centro)
        })).sort((a, b) => a.angolo - b.angolo);
        ordinate.forEach((voce, i) => {
          const n = ordinate.length;
          const precedente = i === 0 ? ordinate[n - 1].angolo - 2 * Math.PI : ordinate[i - 1].angolo;
          const successivo = i === n - 1 ? ordinate[0].angolo + 2 * Math.PI : ordinate[i + 1].angolo;
          const da = (precedente + voce.angolo) / 2;
          const a = (voce.angolo + successivo) / 2;
          const etichetta = puntoPolare(centro, (r500 + r1) / 2, (da + a) / 2);
          registra(
            voce.voce,
            settoreAnulare(centro, r500, r1, da, a, 28),
            etichetta,
            { raggio: Math.round(r1) }
          );
        });
      }
    } else {
      // Dati senza la 500: le neutre restano cerchi, invece di sparire.
      neutre.forEach((voce) => {
        const raggio = raggioZona(voce.punti, voce.centro, 0.9);
        registra(voce, Utilita.cerchio(voce.centro, raggio, 64), voce.centro, { raggio: Math.round(raggio) });
      });
    }

    // Nel gruppo urbano la corona neutra sta sotto il disco 500; le aree
    // extraurbane hanno un livello tutto loro, così non attraversano il
    // bersaglio di Bologna con i loro bordi.
    const priorita = (f) => (f.properties.zona === '500' ? 2 : (f.properties.famiglia === 'neutra' ? 1 : 0));
    areeUrbane.sort((a, b) => (priorita(a) - priorita(b)) || (b.properties.raggio - a.properties.raggio));
    return {
      aree: { type: 'FeatureCollection', features: aree },
      areeUrbane: { type: 'FeatureCollection', features: areeUrbane },
      etichette: { type: 'FeatureCollection', features: etichette }
    };
  }

  // L'evidenziazione è una sorgente a parte con le sole aree della zona
  // scelta: si svuota e si riempie, senza feature-state (che con le aree
  // annidate di MapLibre lasciava espressioni a metà).
  function evidenziaZona(zona) {
    if (!mappa || !mappa.getSource('zone-scelta')) return;
    mappa.getSource('zone-scelta').setData({
      type: 'FeatureCollection',
      features: (zona != null && zonePerZona.get(zona)) || []
    });
  }

  // Toglie l'evidenziazione e la scheda: si torna a vedere la mappa com'era.
  function spegniZonaScelta() {
    evidenziaZona(null);
    zonaScelta = null;
    if (popupZona) { popupZona.remove(); popupZona = null; }
  }

  // Zona della fermata più vicina al centro della mappa: è la stessa regola
  // con cui l'app assegna la zona a un indirizzo, quindi i due non si
  // contraddicono.
  function zonaAlCentro() {
    if (!mappa) return null;
    const centro = mappa.getCenter();
    const vicina = fermateVicine(centro.lat, centro.lng, 1)[0];
    return vicina && vicina.zona != null ? String(vicina.zona) : null;
  }

  // Pillola sotto la barra: dice che zona si sta guardando senza aprire nulla.
  function aggiornaZonaIndicatore() { /* la pillola zona non fa più parte dell'involucro */ }

  function mostraZone(attivo) {
    if (!mappa) return;
    // Il controllo su isStyleLoaded() da solo è troppo severo: con una tile
    // lenta la mappa è già disegnata ma l'evento load non arriva mai. Se lo
    // stile ha i suoi livelli si può aggiungere l'overlay; altrimenti si
    // riprova sia su load sia su idle, invece di perdere il tocco.
    const stile = mappa.getStyle && mappa.getStyle();
    if (!stile || !stile.layers || !stile.layers.length) {
      if (attivo) {
        const riprova = () => {
          const voce = $('menu-zone');
          if (voce && voce.checked && !mappa.getLayer('zone-fill')) mostraZone(true);
        };
        mappa.once('load', riprova);
        mappa.once('idle', riprova);
      }
      return;
    }
    if (mappa.getLayer('zone-fill')) {
      ['zone-fill', 'zone-bordo', 'zone-urbana-fill', 'zone-urbana-bordo', 'zone-fill-scelta', 'zone-bordo-scelta', 'zone-etichette', 'zone-etichette-extra', 'zone-etichette-scelta'].forEach((id) => {
        if (mappa.getLayer(id)) mappa.setLayoutProperty(id, 'visibility', attivo ? 'visible' : 'none');
      });
      if (!attivo) spegniZonaScelta();
      aggiornaZonaIndicatore();
      aggiornaVisibilitaFermate();
      return;
    }
    if (!attivo) return;
    try {
      // Sopra la cartografia ma sotto i livelli dell'app (partendo dall'alone
      // del GPS, che è il più in basso): fermate e percorso restano leggibili.
      const sotto = mappa.getLayer('utente-precisione') ? 'utente-precisione' : undefined;
      const dati = datiZone();
      mappa.addSource('zone', { type: 'geojson', data: dati.aree });
      mappa.addSource('zone-urbana', { type: 'geojson', data: dati.areeUrbane });
      mappa.addSource('zone-etichette', { type: 'geojson', data: dati.etichette });
      // Extraurbane: un velo e un confine leggero, senza invadere il
      // bersaglio di Bologna con cento cerchi in primo piano.
      mappa.addLayer({
        id: 'zone-fill',
        type: 'fill',
        source: 'zone',
        minzoom: 9.5,
        paint: {
          'fill-color': '#6B6B6B',
          'fill-opacity': 0.025
        }
      }, sotto);
      mappa.addLayer({
        id: 'zone-bordo',
        type: 'line',
        source: 'zone',
        minzoom: 10.5,
        layout: { 'line-join': 'round' },
        paint: {
          'line-color': '#6B6B6B',
          'line-width': 0.8,
          'line-opacity': 0.22
        }
      }, sotto);
      // Area urbana: disco 500 e corona delle neutre, sopra le extraurbane.
      mappa.addLayer({
        id: 'zone-urbana-fill',
        type: 'fill',
        source: 'zone-urbana',
        minzoom: 9.5,
        paint: {
          'fill-color': ['match', ['get', 'famiglia'], 'urbana', '#C1121F', '#C25B4A'],
          'fill-opacity': ['match', ['get', 'famiglia'], 'urbana', 0.14, 0.06]
        }
      }, sotto);
      mappa.addLayer({
        id: 'zone-urbana-bordo',
        type: 'line',
        source: 'zone-urbana',
        minzoom: 9.5,
        layout: { 'line-join': 'round' },
        paint: {
          'line-color': ['match', ['get', 'famiglia'], 'urbana', '#C1121F', '#C25B4A'],
          'line-width': ['match', ['get', 'famiglia'], 'urbana', 2, 1.2],
          'line-opacity': ['match', ['get', 'famiglia'], 'urbana', 0.9, 0.65]
        }
      }, sotto);
      // La zona toccata, sopra le altre e sotto le etichette.
      mappa.addSource('zone-scelta', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] }
      });
      mappa.addLayer({
        id: 'zone-fill-scelta',
        type: 'fill',
        source: 'zone-scelta',
        paint: {
          'fill-color': ['match', ['get', 'famiglia'], 'urbana', '#C1121F', 'extraurbana', '#6B6B6B', '#C25B4A'],
          'fill-opacity': 0.16
        }
      }, sotto);
      mappa.addLayer({
        id: 'zone-bordo-scelta',
        type: 'line',
        source: 'zone-scelta',
        layout: { 'line-join': 'round' },
        paint: {
          'line-color': ['match', ['get', 'famiglia'], 'urbana', '#C1121F', 'extraurbana', '#6B6B6B', '#C25B4A'],
          'line-width': 2.5,
          'line-opacity': 0.95
        }
      }, sotto);
      // La zona toccata tiene il suo numero sopra il velo, anche quando le
      // altre etichette si nascondono per non coprirsi.
      mappa.addLayer({
        id: 'zone-etichette-scelta',
        type: 'symbol',
        source: 'zone-scelta',
        layout: {
          'text-field': ['get', 'zona'],
          'text-font': ['Noto Sans Regular'],
          'text-size': 15,
          'text-allow-overlap': true
        },
        paint: {
          'text-color': ['match', ['get', 'famiglia'], 'urbana', '#C1121F', 'extraurbana', '#6B6B6B', '#C25B4A'],
          'text-halo-color': '#FFFFFF',
          'text-halo-width': 2
        }
      });
      mappa.addLayer({
        id: 'zone-etichette',
        type: 'symbol',
        source: 'zone-etichette',
        minzoom: 11.5,
        filter: ['!=', ['get', 'famiglia'], 'extraurbana'],
        layout: {
          'text-field': ['get', 'zona'],
          'text-font': ['Noto Sans Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 11.5, 11, 14, 13],
          'text-allow-overlap': false,
          'text-optional': true,
          'text-padding': 4
        },
        paint: {
          'text-color': ['match', ['get', 'famiglia'], 'urbana', '#C1121F', '#6B6B6B'],
          'text-halo-color': '#FFFFFF',
          'text-halo-width': 1.8,
          'text-halo-blur': 0.3
        }
      });
      mappa.addLayer({
        id: 'zone-etichette-extra',
        type: 'symbol',
        source: 'zone-etichette',
        minzoom: 12,
        filter: ['==', ['get', 'famiglia'], 'extraurbana'],
        layout: {
          'text-field': ['get', 'zona'],
          'text-font': ['Noto Sans Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 12, 11, 14, 12],
          'text-allow-overlap': false,
          'text-optional': true,
          'text-padding': 4
        },
        paint: {
          'text-color': '#6B6B6B',
          'text-halo-color': '#FFFFFF',
          'text-halo-width': 1.4,
          'text-halo-blur': 0.3
        }
      });
      aggiornaZonaIndicatore();
      aggiornaVisibilitaFermate();
    } catch (errore) {
      mostraToast('Zone non disponibili con questi dati');
      const voce = $('menu-zone');
      if (voce) voce.checked = false;
    }
  }

  // Accende o spegne le zone e, quando serve, ricorda la scelta: usata sia dal
  // menu sia all'avvio, così le due strade non divergono.
  function applicaZone(attivo, salva) {
    if (attivo && !configFunzione('zone')) attivo = false;
    const voce = $('menu-zone');
    if (voce) voce.checked = !!attivo;
    mostraZone(!!attivo);
    if (salva && voce) scrivi(K_ZONE, voce.checked ? '1' : '0');
  }

  // Livelli della mappa scelti dall'utente: bus, cantieri, rivendite, bici e
  // colonnine. Le scelte restano in locale e valgono anche dopo il ricaricamento.
  const LIVELLI_MAPPA = ['bus', 'cantieri', 'rivendite', 'bici', 'colonnine'];

  function livelliMappa() {
    const salvato = leggiJSON(K_LIVELLI_MAPPA);
    const esito = {};
    LIVELLI_MAPPA.forEach((chiave) => {
      const predefinito = chiave === 'bici' || chiave === 'colonnine' ? false : true;
      esito[chiave] = !salvato || typeof salvato[chiave] !== 'boolean'
        ? predefinito
        : salvato[chiave];
    });
    return esito;
  }

  function livelloMappaAttivo(chiave) {
    return livelliMappa()[chiave] !== false;
  }

  function impostaLivelloMappa(chiave, attivo) {
    if (LIVELLI_MAPPA.indexOf(chiave) < 0) return;
    const scelte = livelliMappa();
    scelte[chiave] = !!attivo;
    scrivi(K_LIVELLI_MAPPA, JSON.stringify(scelte));
    const input = $('menu-layer-' + chiave);
    if (input) input.checked = !!attivo;
    if (chiave === 'cantieri') {
      if (attivo) aggiornaCantieriMappa();
      else { pulisciCantieriMappa(); chiudiCantiereScelto(); }
    } else if (chiave === 'rivendite') {
      rivenditeMappaChiave = '';
      if (attivo) aggiornaRivenditeMappa();
      else { pulisciRivenditeMappa(); chiudiRivenditaScelta(); }
    } else if (chiave === 'bici' || chiave === 'colonnine') {
      if (attivo) aggiornaPuntiMappa(chiave);
      else { pulisciPuntiMappa(chiave); chiudiPopupPuntoMappa(); }
      const altra = chiave === 'bici' ? 'colonnine' : 'bici';
      if (livelloMappaAttivo(altra)) aggiornaPuntiMappa(altra, true);
    } else if (chiave === 'bus') {
      if (!attivo) { rimuoviBusTutti(); rimuoviMarkerBus(); }
      else {
        if (busMappa.tuttiAttivo && vistaAttiva === 'percorso') aggiornaBusTutti();
        if (vistaAttiva === 'orari' && fermataLive()) aggiornaBusMappa(fermataLive());
      }
    }
  }

  function applicaStatoLivelliMappa() {
    const scelte = livelliMappa();
    LIVELLI_MAPPA.forEach((chiave) => {
      const input = $('menu-layer-' + chiave);
      if (input) input.checked = scelte[chiave];
    });
  }

  // Dalla ricerca «tabaccheria» / «rivendite»: chiude la ricerca e accende il
  // livello delle rivendite. Senza partenza o destinazione usa la posizione
  // dell'utente o il centro della mappa (vedi riferimentiRivendite).
  function apriRivendite() {
    chiudiOverlay();
    impostaLivelloMappa('rivendite', true);
    caricaRivendite();
  }

  // Dalla ricerca «bici» o «colonnine»: chiude la ricerca e accende il livello.
  function apriPuntiMappa(tipo) {
    chiudiOverlay();
    impostaLivelloMappa(tipo, true);
  }

  // Scheda della zona toccata: due righe, senza aprire il pannello. L'area si
  // accende e resta accesa finché non si tocca altrove.
  function mostraZonaToccata(feature, punto) {
    if (!mappa || !feature) return;
    const proprieta = feature.properties || {};
    const zona = String(proprieta.zona || '');
    if (!zona) return;
    if (zonaScelta !== zona) spegniZonaScelta();
    zonaScelta = zona;
    evidenziaZona(zona);
    const nodo = window.Interfaccia.ospite('ZonaScheda', {
      titolo: proprieta.titolo || ('Zona ' + zona),
      nota: proprieta.nota || ''
    });
    if (popupZona) { popupZona.remove(); popupZona = null; }
    popupZona = new maplibregl.Popup({ closeButton: false, closeOnClick: true, offset: 6, className: 'zona-popup' })
      .setLngLat(punto)
      .setDOMContent(nodo)
      .addTo(mappa);
  }

  // Il pin delle fermate è un'immagine disegnata una volta su canvas: sui
  // display retina resta nitida grazie al pixelRatio 2x.
  const ICONA_PIN_FERMATA = 'pin-fermata';
  const ICONA_PIN_TRENO = 'pin-fermata-treno';

  // Il segno della fermata è un cerchio morbido, non una goccia con la punta.
  // Le fermate normali sono neutre: il rosso resta per quella scelta. I treni
  // usano la variante scura (chiara in tema scuro).
  function immaginePinFermata(treno) {
    const scala = 2;
    const lato = 26;
    const tela = document.createElement('canvas');
    tela.width = lato * scala;
    tela.height = lato * scala;
    const ctx = tela.getContext('2d');
    if (!ctx) return null;
    ctx.scale(scala, scala);
    const centro = lato / 2;
    const raggio = 9.1;
    const scuro = temaScuro();
    const colore = treno
      ? (scuro ? '#F3F3F3' : '#1A1A1A')
      : (scuro ? '#C9C9C9' : '#5F5F5F');
    // L'ombra sta solo sotto il disco: dà profondità senza disegnare un gambo.
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.26)';
    ctx.shadowBlur = 3;
    ctx.shadowOffsetY = 1.5;
    ctx.beginPath();
    ctx.arc(centro, centro, raggio, 0, Math.PI * 2);
    ctx.fillStyle = colore;
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(centro, centro, raggio, 0, Math.PI * 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();
    // Foro bianco al centro, come il resto dei segni dell'app.
    ctx.beginPath();
    ctx.arc(centro, centro, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    return { immagine: ctx.getImageData(0, 0, tela.width, tela.height), scala: scala };
  }

  function creaLivelliPercorso() {
    const vuoto = { type: 'FeatureCollection', features: [] };
    const scuro = temaScuro();
    const bluUtente = coloreUtente();
    // Precisione del GPS: sta sotto tutto, è solo un alone.
    mappa.addSource('utente', { type: 'geojson', data: vuoto });
    mappa.addLayer({
      id: 'utente-precisione', type: 'fill', source: 'utente',
      paint: { 'fill-color': bluUtente, 'fill-opacity': 0.10 }
    });
    mappa.addLayer({
      id: 'utente-precisione-bordo', type: 'line', source: 'utente',
      paint: { 'line-color': bluUtente, 'line-opacity': 0.35, 'line-width': 1 }
    });
    // Fermate: sotto i livelli del percorso, così il tracciato resta sopra.
    // A zoom basso si raggruppano in un cerchio con il numero di fermate.
    mappa.addSource('fermate-mappa', {
      type: 'geojson',
      data: vuoto,
      cluster: true,
      clusterRadius: 38,
      // I gruppi restano fino a zoom 15: sotto quella soglia non mostrano
      // numeri, così le strade restano libere.
      clusterMaxZoom: 15
    });
    // Sotto lo zoom 15 i gruppi sono solo puntini: i cerchi grandi con il
    // numero coprivano le strade e sembravano fermate singole.
    mappa.addLayer({
      id: 'fermate-cluster-punto',
      type: 'circle',
      source: 'fermate-mappa',
      maxzoom: 15,
      filter: ['has', 'point_count'],
      paint: {
        'circle-opacity': 0.9,
        'circle-color': scuro ? '#1F1F1F' : '#F4F4F4',
        'circle-radius': 3.2,
        'circle-stroke-color': scuro ? '#8C8C8C' : '#A8A8A8',
        'circle-stroke-width': 0.8
      }
    });
    mappa.addLayer({
      id: 'fermate-cluster',
      type: 'circle',
      source: 'fermate-mappa',
      minzoom: 15,
      maxzoom: 16,
      filter: ['has', 'point_count'],
      paint: {
        'circle-opacity': 0.9,
        'circle-color': scuro ? '#1F1F1F' : '#F4F4F4',
        'circle-radius': ['step', ['get', 'point_count'], 12, 25, 15, 120, 19],
        'circle-stroke-color': scuro ? '#8C8C8C' : '#A8A8A8',
        'circle-stroke-width': 1.2
      }
    });
    mappa.addLayer({
      id: 'fermate-cluster-numero',
      type: 'symbol',
      source: 'fermate-mappa',
      // Il numero del gruppo compare solo ingrandendo: a scala di città
      // coprirebbe le strade e sembrerebbe il numero di una linea.
      minzoom: 15,
      maxzoom: 16,
      filter: ['has', 'point_count'],
      layout: {
        'text-field': ['get', 'point_count_abbreviated'],
        'text-font': ['Noto Sans Regular'],
        'text-size': 11
      },
      paint: { 'text-color': scuro ? '#E6E6E6' : '#4A4A4A' }
    });
    [[ICONA_PIN_FERMATA, false], [ICONA_PIN_TRENO, true]].forEach(([nome, treno]) => {
      if (mappa.hasImage(nome)) return;
      const pin = immaginePinFermata(treno);
      if (!pin) return;
      try {
        mappa.addImage(nome, pin.immagine, { pixelRatio: pin.scala });
      } catch (errore) { /* immagine non accettata: resta il pallino */ }
    });
    mappa.addLayer(mappa.hasImage(ICONA_PIN_FERMATA) && mappa.hasImage(ICONA_PIN_TRENO) ? {
      id: 'fermate-punti',
      type: 'symbol',
      source: 'fermate-mappa',
      minzoom: 12.5,
      filter: ['!', ['has', 'point_count']],
      layout: {
        'icon-image': ['case', ['==', ['get', 'treno'], 1], ICONA_PIN_TRENO, ICONA_PIN_FERMATA],
        'icon-anchor': 'center',
        // Crescono con lo zoom ma restano leggibili da lontano: sono anche il
        // bersaglio del tocco, quindi il pin è più grande di un simbolo
        // decorativo.
        'icon-allow-overlap': true,
        'icon-ignore-placement': true,
        'icon-size': ['interpolate', ['linear'], ['zoom'], 12.5, 0.68, 14, 0.88, 16, 1.08]
      }
    } : {
      id: 'fermate-punti',
      type: 'circle',
      source: 'fermate-mappa',
      minzoom: 12.5,
      filter: ['!', ['has', 'point_count']],
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 12.5, 3.2, 16, 7],
        'circle-color': ['case', ['==', ['get', 'treno'], 1], '#1A1A1A', '#FFFFFF'],
        'circle-stroke-color': ['case', ['==', ['get', 'treno'], 1], '#FFFFFF', '#1A1A1A'],
        'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 12.5, 1.4, 16, 2]
      }
    });
    mappa.addLayer({
      id: 'fermate-nomi',
      type: 'symbol',
      source: 'fermate-mappa',
      minzoom: 15.5,
      filter: ['!', ['has', 'point_count']],
      layout: {
        'text-field': ['get', 'nome'],
        'text-font': ['Noto Sans Regular'],
        'text-size': 11,
        'text-offset': [0, 1.55],
        'text-anchor': 'top',
        'text-optional': true,
        'text-padding': 4
      },
      paint: {
        'text-color': scuro ? '#F3F3F3' : '#1A1A1A',
        'text-halo-color': scuro ? '#121212' : '#FFFFFF',
        'text-halo-width': 1.2
      }
    });
    mappa.addSource('percorso', { type: 'geojson', data: vuoto });
    mappa.addSource('percorso-fermate', { type: 'geojson', data: vuoto });
    mappa.addSource('percorso-nodi', { type: 'geojson', data: vuoto });
    // Un bordo chiaro separa il tratteggio pedonale dallo sfondo e dalle linee
    // del bus, soprattutto quando il cammino è breve e vicino alle fermate.
    mappa.addLayer({
      id: 'percorso-piedi-bordo',
      type: 'line',
      source: 'percorso',
      filter: ['==', ['get', 'modo'], 'piedi'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#FFFFFF', 'line-width': 7, 'line-opacity': 0.72 }
    });
    mappa.addLayer({
      id: 'percorso-piedi',
      type: 'line',
      source: 'percorso',
      filter: ['==', ['get', 'modo'], 'piedi'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#1A1A1A', 'line-width': 3, 'line-opacity': 0.72, 'line-dasharray': [1.5, 1.6] }
    });
    mappa.addLayer({
      id: 'percorso-bici-bordo',
      type: 'line',
      source: 'percorso',
      filter: ['==', ['get', 'modo'], 'bici'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#FFFFFF', 'line-width': 8, 'line-opacity': 0.9 }
    });
    mappa.addLayer({
      id: 'percorso-bici',
      type: 'line',
      source: 'percorso',
      filter: ['==', ['get', 'modo'], 'bici'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#0F766E', 'line-width': 4 }
    });
    mappa.addLayer({
      id: 'percorso-bordo',
      type: 'line',
      source: 'percorso',
      filter: ['all', ['==', ['get', 'modo'], 'bus'], ['!=', ['get', 'ufficiale'], false]],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#FFFFFF', 'line-width': 11, 'line-opacity': 1 }
    });
    mappa.addLayer({
      id: 'percorso-linea',
      type: 'line',
      source: 'percorso',
      filter: ['all', ['==', ['get', 'modo'], 'bus'], ['!=', ['get', 'ufficiale'], false]],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      // Ogni tratto porta il colore della sua linea; il rosso TPER resta il
      // colore di riserva per le linee senza colore nel GTFS.
      paint: { 'line-color': ['coalesce', ['get', 'colore'], '#C1121F'], 'line-width': 5.5 }
    });
    // Il badge della linea scritto sopra il tratto: dice quale bus si prende,
    // non solo dove passa. Testo scuro con alone chiaro su ogni colore.
    mappa.addLayer({
      id: 'percorso-linee-etichette',
      type: 'symbol',
      source: 'percorso',
      // Le sigle delle linee compaiono solo ingrandendo: a scala di città
      // coprivano le strade del percorso.
      minzoom: 15,
      filter: ['all', ['==', ['get', 'modo'], 'bus'], ['!=', ['get', 'ufficiale'], false], ['has', 'linea']],
      layout: {
        'symbol-placement': 'line',
        'symbol-spacing': 220,
        'text-field': ['get', 'linea'],
        'text-font': ['Noto Sans Regular'],
        'text-size': 12,
        'text-allow-overlap': true,
        'text-ignore-placement': true,
        'text-padding': 6
      },
      paint: { 'text-color': '#1A1A1A', 'text-halo-color': '#FFFFFF', 'text-halo-width': 2 }
    });
    // Tratti senza geometria GTFS: linea diritta tratteggiata, così si vede
    // subito che non è il percorso reale del bus.
    mappa.addLayer({
      id: 'percorso-supplenza-bordo',
      type: 'line',
      source: 'percorso',
      filter: ['all', ['==', ['get', 'modo'], 'bus'], ['==', ['get', 'ufficiale'], false]],
      layout: { 'line-cap': 'butt', 'line-join': 'round' },
      paint: { 'line-color': '#FFFFFF', 'line-width': 7, 'line-opacity': 0.9, 'line-dasharray': [2, 1.6] }
    });
    mappa.addLayer({
      id: 'percorso-supplenza',
      type: 'line',
      source: 'percorso',
      filter: ['all', ['==', ['get', 'modo'], 'bus'], ['==', ['get', 'ufficiale'], false]],
      layout: { 'line-cap': 'butt', 'line-join': 'round' },
      paint: { 'line-color': ['coalesce', ['get', 'colore'], '#C1121F'], 'line-width': 3.5, 'line-dasharray': [2, 1.6] }
    });
    mappa.addLayer({
      id: 'percorso-fermate-punti',
      type: 'circle',
      source: 'percorso-fermate',
      paint: {
        'circle-radius': 3.4,
        'circle-color': ['coalesce', ['get', 'colore'], '#C1121F'],
        'circle-stroke-color': '#FFFFFF',
        'circle-stroke-width': 1.6
      }
    });
    // Nodi del viaggio: partenza rossa, arrivo nero, cambio come anello bianco
    // con corona esterna, così non si confonde con i pallini delle fermate.
    mappa.addLayer({
      id: 'percorso-nodi-alone',
      type: 'circle',
      source: 'percorso-nodi',
      paint: { 'circle-radius': 9, 'circle-color': '#FFFFFF', 'circle-opacity': 0.92 }
    });
    mappa.addLayer({
      id: 'percorso-nodi-corona',
      type: 'circle',
      source: 'percorso-nodi',
      filter: ['==', ['get', 'ruolo'], 'cambio'],
      paint: {
        'circle-radius': 10.5,
        'circle-color': 'rgba(0,0,0,0)',
        'circle-stroke-color': '#C1121F',
        'circle-stroke-width': 1.6,
        'circle-stroke-opacity': 0.55
      }
    });
    mappa.addLayer({
      id: 'percorso-nodi-punti',
      type: 'circle',
      source: 'percorso-nodi',
      paint: {
        'circle-radius': ['match', ['get', 'ruolo'], 'cambio', 5.5, 6.5],
        'circle-color': ['match', ['get', 'ruolo'], 'partenza', '#C1121F', 'arrivo', '#1A1A1A', '#FFFFFF'],
        'circle-stroke-width': ['match', ['get', 'ruolo'], 'cambio', 3, 2.5],
        'circle-stroke-color': ['match', ['get', 'ruolo'], 'partenza', '#FFFFFF', 'arrivo', '#FFFFFF', '#C1121F']
      }
    });
    // Frecce lungo il tracciato: indicano il verso di percorrenza dei bus.
    if (!mappa.hasImage('freccia-percorso')) {
      const freccia = immagineFreccia();
      if (freccia) {
        try { mappa.addImage('freccia-percorso', freccia, { pixelRatio: 2 }); } catch (errore) { /* niente frecce */ }
      }
    }
    // Ricreare i livelli dell'app manda via le zone: se erano accese tornano.
    const voceZone = $('menu-zone');
    if (voceZone && voceZone.checked && !mappa.getLayer('zone-fill')) mostraZone(true);
    if (mappa.hasImage('freccia-percorso')) {
      mappa.addLayer({
        id: 'percorso-frecce',
        type: 'symbol',
        source: 'percorso',
        filter: ['all', ['==', ['get', 'modo'], 'bus'], ['!=', ['get', 'ufficiale'], false]],
        layout: {
          'symbol-placement': 'line',
          'symbol-spacing': 110,
          'icon-image': 'freccia-percorso',
          'icon-size': 0.6,
          'icon-rotation-alignment': 'map',
          'icon-allow-overlap': true,
          'icon-ignore-placement': true
        }
      });
    }
    // Le fermate seguono la scelta delle zone: con le zone accese restano i
    // pin singoli, senza i cerchi dei raggruppamenti.
    aggiornaVisibilitaFermate();
  }

  // Freccia disegnata su canvas e ruotata da MapLibre lungo la linea.
  function immagineFreccia() {
    const scala = 2;
    const lato = 16;
    const tela = document.createElement('canvas');
    tela.width = lato * scala;
    tela.height = lato * scala;
    const ctx = tela.getContext('2d');
    if (!ctx) return null;
    ctx.scale(scala, scala);
    ctx.beginPath();
    ctx.moveTo(lato / 2, 2);
    ctx.lineTo(lato - 3.5, lato - 3);
    ctx.lineTo(lato / 2, lato - 6);
    ctx.lineTo(3.5, lato - 3);
    ctx.closePath();
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(26,26,26,.55)';
    ctx.lineWidth = 1;
    ctx.fill();
    ctx.stroke();
    return ctx.getImageData(0, 0, tela.width, tela.height);
  }

  function segmento(modo, coordinate, ufficiale, colore, linea) {
    const proprieta = { modo: modo, ufficiale: ufficiale !== false };
    if (colore) proprieta.colore = colore;
    if (linea != null) proprieta.linea = String(linea);
    return {
      type: 'Feature',
      properties: proprieta,
      geometry: { type: 'LineString', coordinates: coordinate }
    };
  }

  function nodo(ruolo, coordinate) {
    return { type: 'Feature', properties: { ruolo: ruolo }, geometry: { type: 'Point', coordinates: coordinate } };
  }

  function coordinateFermata(id) {
    const f = fermataPerId(id);
    return f && f.lat != null && f.lon != null ? [f.lon, f.lat] : null;
  }

  // Proietta una fermata sulla polilinea disegnata: il pallino sta sulla linea
  // del bus, non a fianco. Si porta il punto nel piano locale (lon scalata sul
  // coseno della latitudine), si cerca il segmento più vicino e si restituisce
  // il punto di proiezione, così la fermata resta quella reale ma agganciata
  // al tracciato.
  const PROIEZIONE_MAX = 60;   // metri: oltre, la geometria è sbagliata, non si sposta il pallino

  function proiettaSuLinea(punto, linea) {
    if (!punto || !Array.isArray(linea) || linea.length < 2) return punto;
    const coseno = Math.cos((punto[1] * Math.PI) / 180);
    const px = punto[0] * coseno;
    const py = punto[1];
    let proiezione = null;
    let minima = Infinity;
    for (let i = 1; i < linea.length; i += 1) {
      const a = linea[i - 1];
      const b = linea[i];
      if (!a || !b) continue;
      const ax = a[0] * coseno;
      const ay = a[1];
      const dx = b[0] * coseno - ax;
      const dy = b[1] - ay;
      const lunghezza2 = dx * dx + dy * dy;
      let t = lunghezza2 ? ((px - ax) * dx + (py - ay) * dy) / lunghezza2 : 0;
      t = Math.max(0, Math.min(1, t));
      const distanza = Math.hypot(ax + t * dx - px, ay + t * dy - py);
      if (distanza < minima) {
        minima = distanza;
        proiezione = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
      }
    }
    // Se la linea passa troppo lontano, il tracciato di quella corsa non
    // descrive davvero la fermata: meglio il punto reale che un pallino
    // teletrasportato su un altro ramo.
    if (!proiezione || minima * 111000 > PROIEZIONE_MAX) return punto;
    return proiezione;
  }

  // Percorsi pedonali: Valhalla pubblico FOSSGIS, profilo pedestrian. Le coordinate
  // vengono inviate solo per calcolare il tratto a piedi; il risultato resta
  // in cache locale e, se il servizio non risponde, si usa il segmento diritto.
  const K_PIEDI = 'tperzc_piedi_v4';
  const PIEDI_MAX_METRI = 2500;   // nessun tratto pedonale dell'app è più lungo
  let piediCache = null;
  const piediInCorso = new Set();
  const piediFalliti = new Set();

  function piediCaricati() {
    if (piediCache) return piediCache;
    piediCache = new Map();
    const salvate = leggiJSON(K_PIEDI);
    if (Array.isArray(salvate)) salvate.forEach((voce) => {
      // Butta le geometrie vecchie o impossibili: una cache con coordinate
      // invertite o un percorso lungo decine di chilometri rovinava la mappa.
      if (!voce || !voce[0]) return;
      const valore = voce[1];
      const punti = Array.isArray(valore) ? valore : (valore && valore.punti);
      if (!Piedi.valida(punti, PIEDI_MAX_METRI)) return;
      const manovre = valore && Array.isArray(valore.manovre) ? valore.manovre.filter((m) =>
        m && typeof m.istruzione === 'string' && Array.isArray(m.punto) && m.punto.length === 2) : [];
      piediCache.set(voce[0], { punti: punti, manovre: manovre });
    });
    return piediCache;
  }

  function piediSalvati() {
    if (!piediCache) return;
    const voci = Array.from(piediCache.entries()).slice(-100);
    const testo = JSON.stringify(voci);
    if (testo.length < 1200000) scrivi(K_PIEDI, testo);
  }

  function linguaPiedi() {
    return linguaScelta() === 'en' ? 'en' : 'it';
  }

  function piediChiave(da, a) {
    return Piedi.chiave(da, a) + (linguaPiedi() === 'en' ? '|en' : '');
  }

  function piediVoce(da, a) {
    if (!da || !a || distanzaTra(da, a) < 25) return null;
    return piediCaricati().get(piediChiave(da, a)) || null;
  }

  function geometriaPiedi(da, a) {
    if (!da || !a) return null;
    if (distanzaTra(da, a) < 25) return [da, a];
    const voce = piediVoce(da, a);
    return voce && Piedi.valida(voce.punti, PIEDI_MAX_METRI) ? voce.punti : null;
  }

  function manovrePiedi(da, a) {
    const voce = piediVoce(da, a);
    return voce && Array.isArray(voce.manovre) ? voce.manovre : [];
  }

  // Valhalla pedonale è un servizio pubblico con limiti d'uso: un percorso chiede
  // una decina di tratti tutti insieme e il server risponde 429 (visto nei log).
  // Qui le richieste passano da una coda con una sola attiva e un secondo di
  // distanza, come chiede la policy del servizio demo; a un 429 si svuota la
  // coda per qualche secondo. I tratti restano diritti finché la geometria
  // arriva: nessun percorso si blocca per colpa del cammino.
  const piediCoda = { coda: [], attive: 0, massimo: 1, pausa: 0, sospesoFino: 0, timer: null };
  const PIEDI_INTERVALLO = 1000;   // ms fra due richieste Valhalla
  const PIEDI_RIPROVA = 20000;     // ms dopo cui un errore di rete si può ritentare

  function accodaPiedi(chiave, esegui) {
    piediCoda.coda.push({ chiave, esegui });
    svuotaCodaPiedi();
  }

  function svuotaCodaPiedi() {
    if (!piediCoda.coda.length || piediCoda.attive >= piediCoda.massimo) return;
    const ora = Date.now();
    const attesa = Math.max(piediCoda.pausa - ora, piediCoda.sospesoFino - ora, 0);
    if (attesa > 0) {
      if (!piediCoda.timer) {
        piediCoda.timer = setTimeout(() => {
          piediCoda.timer = null;
          svuotaCodaPiedi();
        }, attesa);
      }
      return;
    }
    const voce = piediCoda.coda.shift();
    piediCoda.attive += 1;
    piediCoda.pausa = ora + PIEDI_INTERVALLO;
    Promise.resolve()
      .then(voce.esegui)
      .catch(() => { piediFalliti.add(voce.chiave); })
      .finally(() => {
        piediCoda.attive -= 1;
        svuotaCodaPiedi();
      });
    svuotaCodaPiedi();
  }

  function chiediPiedi(da, a) {
    if (!da || !a || !navigator.onLine) return;
    const chiave = piediChiave(da, a);
    if (distanzaTra(da, a) > PIEDI_MAX_METRI) {
      piediFalliti.add(chiave);
      return;
    }
    if (piediInCorso.has(chiave) || piediFalliti.has(chiave) || piediCaricati().has(chiave)) return;
    piediInCorso.add(chiave);
    accodaPiedi(chiave, () => scaricaPiedi(da, a, chiave));
  }

  function scaricaPiedi(da, a, chiave) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_OSRM);
    return fetch(Piedi.url(da, a), {
      method: 'POST',
      headers: Piedi.intestazioni(),
      body: Piedi.corpo(da, a, linguaPiedi()),
      signal: controller.signal
    })
      .then((risposta) => {
        if (risposta.status === 429) {
          // Troppe richieste: per un po' non si insiste, la coda si svuota.
          piediCoda.sospesoFino = Date.now() + 8000;
          piediCoda.coda.forEach((voce) => piediFalliti.add(voce.chiave));
          piediCoda.coda.length = 0;
          throw new Error('Valhalla 429');
        }
        if (!risposta.ok) throw new Error('Valhalla HTTP ' + risposta.status);
        return risposta.json();
      })
      .then((dati) => {
        const percorso = Piedi.percorsoRisposta(dati);
        const coordinate = percorso ? percorso.geometria : null;
        if (!coordinate || !Piedi.valida(coordinate, PIEDI_MAX_METRI)) {
          piediFalliti.add(chiave);
          return;
        }
        // Valhalla restituisce una polyline lat/lon: il modulo la riporta
        // in [lon, lat], lo stesso ordine usato dall'app. Le manovre restano
        // con la geometria, così la navigazione le legge dalla cache.
        piediCaricati().set(chiave, { punti: coordinate, manovre: percorso.manovre || [] });
        piediSalvati();
        // Un percorso composto solo da cammino non ha tappe bus: aggiorna
        // distanza e tempo con la geometria vera, poi ridisegna anche la riga.
        if (routing.stato === 'piedi' && routing.piedi && routing.piedi.chiave === chiave) {
          routing.piedi.metri = Math.round(Piedi.lunghezza(coordinate));
          routing.piedi.minuti = minuti(routing.piedi.metri * 1.3 / 1.2);
          disegnaPercorso();
        } else if (routing.stato === 'ok') {
          disegnaTracciato();
        }
        if (navigazione.attiva) disegnaNavigazione();
      })
      .catch((errore) => {
        // Un 429 o una rete caduta non sono un verdetto sul tratto: si segna
        // fallito per non insistere subito, ma fra poco si potrà ritentare.
        piediFalliti.add(chiave);
        const transitorio = !errore || errore.name === 'AbortError' || /429|rate limit/i.test(errore.message || '');
        if (transitorio) setTimeout(() => piediFalliti.delete(chiave), PIEDI_RIPROVA);
      })
      .finally(() => {
        clearTimeout(timer);
        piediInCorso.delete(chiave);
      });
  }

  // Un tratto a piedi usa la geometria pedonale se è già in cache; altrimenti
  // disegna subito il segmento diritto e lo sostituisce appena arriva OSRM.
  function segmentoPiedi(da, a) {
    if (!da || !a) return null;
    const geometria = geometriaPiedi(da, a);
    if (!geometria) chiediPiedi(da, a);
    return segmento('piedi', geometria || [da, a]);
  }

  function distanzaTra(a, b) {
    return Math.hypot((a[0] - b[0]) * 83000, (a[1] - b[1]) * 111000);
  }

  // La linea deve toccare le fermate di salita e discesa, anche quando la
  // geometria GTFS si ferma qualche metro prima.
  const ESTENSIONE_MAX = 60;   // metri: oltre, il raccordo diritto taglierebbe la strada

  function estendiAgliEstremi(linea, da, a) {
    const copia = linea.slice();
    if (da && distanzaTra(copia[0], da) <= ESTENSIONE_MAX) copia.unshift(da);
    if (a && distanzaTra(copia[copia.length - 1], a) <= ESTENSIONE_MAX) copia.push(a);
    return copia;
  }

  // Restituisce, per ogni tratta, i punti e se vengono dal GTFS o sono la
  // supplenza diritta tra le due fermate.
  function geometrieUfficiali(tappe) {
    return tappe.map((tappa) => {
      const geometria = typeof TPERRouting !== 'undefined'
        ? TPERRouting.tratta(tappa.forma, tappa.da, tappa.a, tappa.sequenza)
        : null;
      if (geometria && geometria.length > 1) return { punti: geometria, ufficiale: true };
      const da = coordinateFermata(tappa.da);
      const a = coordinateFermata(tappa.a);
      return da && a ? { punti: [da, a], ufficiale: false } : null;
    });
  }

  // Disegna il percorso con le geometrie ufficiali GTFS: niente map matching
  // stradale, la linea sulla mappa è quella che fa davvero il bus.
  function disegnaTracciato() {
    if (!mappa) return;
    // Lo stile può finire di caricarsi dopo il primo disegno: i livelli si
    // aggiungono qui appena è pronto, senza dipendere da un solo evento.
    if (!mappa.getSource('percorso')) aggiungiLivelliPercorso();
    const sorgente = mappa.getSource('percorso');
    if (!sorgente) return;
    const sorgenteFermate = mappa.getSource('percorso-fermate');

    const esito = routing.stato === 'ok' ? routing.esito : null;
    const features = [];
    const fermate = [];
    const nodi = [];
    let senzaTracciato = 0;
    // Un viaggio molto breve è tutto a piedi: non passa dal pianificatore bus,
    // ma deve comunque avere la sua linea sulla mappa.
    if (routing.stato === 'piedi' && routing.piedi &&
        sel.partenza && sel.destinazione &&
        sel.partenza.lat != null && sel.partenza.lon != null &&
        sel.destinazione.lat != null && sel.destinazione.lon != null) {
      const da = [sel.partenza.lon, sel.partenza.lat];
      const a = [sel.destinazione.lon, sel.destinazione.lat];
      const tratto = segmentoPiedi(da, a);
      if (tratto) features.push(tratto);
      nodi.push(nodo('partenza', da));
      nodi.push(nodo('arrivo', a));
    }
    // Percorso in bici: geometria Valhalla quando c'è, altrimenti la linea
    // dritta dichiarata come stima. Colore distinto dal cammino e dal bus.
    if (routing.stato === 'bici' && routing.bici &&
        sel.partenza && sel.destinazione &&
        sel.partenza.lat != null && sel.partenza.lon != null &&
        sel.destinazione.lat != null && sel.destinazione.lon != null) {
      const da = [sel.partenza.lon, sel.partenza.lat];
      const a = [sel.destinazione.lon, sel.destinazione.lat];
      const geometria = routing.bici.geometria && routing.bici.geometria.length > 1
        ? routing.bici.geometria : [da, a];
      features.push(segmento('bici', geometria, true, '#0F766E'));
      nodi.push(nodo('partenza', da));
      nodi.push(nodo('arrivo', a));
    }
    if (esito && esito.tappe && esito.tappe.length) {
      const tappe = esito.tappe;
      const ufficiali = geometrieUfficiali(tappe);
      if (sel.partenza && sel.partenza.lat != null && esito.camminoIniziale > 0) {
        const prima = coordinateFermata(tappe[0].da);
        const tratto = prima ? segmentoPiedi([sel.partenza.lon, sel.partenza.lat], prima) : null;
        if (tratto) features.push(tratto);
      }
      tappe.forEach((tappa, indice) => {
        const voce = ufficiali[indice];
        // Forma GTFS così com'è: è il percorso reale della linea.
        const geometria = voce && voce.punti;
        const ufficiale = !!(voce && voce.ufficiale);
        if (tappa.camminoPrima) {
          const da = coordinateFermata(tappa.camminoPrima.da);
          const a = coordinateFermata(tappa.da);
          const tratto = da && a ? segmentoPiedi(da, a) : null;
          if (tratto) features.push(tratto);
        }
        let disegnata = null;
        // Treno e bus hanno colori distinti anche nei pallini intermedi:
        // altrimenti una fermata del treno sembrava una fermata del bus.
        // I treni sono rossi come i badge: prima erano grigi e sulla mappa
        // sembravano un tratto senza linea.
        const coloreLinea = (tappa.tipo === 1 || tappa.tipo === 2) ? '#C1121F' : coloreTracciato(tappa.linea);
        if (geometria && geometria.length > 1) {
          disegnata = estendiAgliEstremi(geometria, coordinateFermata(tappa.da), coordinateFermata(tappa.a));
          features.push(segmento('bus', disegnata, ufficiale, coloreLinea, tappa.linea));
          if (!ufficiale) senzaTracciato += 1;
        } else {
          senzaTracciato += 1;
        }
        const mezzo = tappa.stops || [];
        mezzo.forEach((id, posizione) => {
          if (posizione === 0 || posizione === mezzo.length - 1) return;
          const punto = coordinateFermata(id);
          if (punto) {
            fermate.push({
              type: 'Feature',
              // Il pallino della fermata intermedia prende il colore della linea.
              properties: { colore: coloreLinea },
              geometry: { type: 'Point', coordinates: proiettaSuLinea(punto, disegnata) }
            });
          }
        });
      });
      if (sel.destinazione && sel.destinazione.lat != null && esito.camminoFinale > 0) {
        const ultima = coordinateFermata(tappe[tappe.length - 1].a);
        const tratto = ultima ? segmentoPiedi([ultima[0], ultima[1]], [sel.destinazione.lon, sel.destinazione.lat]) : null;
        if (tratto) features.push(tratto);
      }

      // Punti da evidenziare: partenza, ogni cambio e arrivo (una volta sola).
      const primo = coordinateFermata(tappe[0].da);
      const arrivo = coordinateFermata(tappe[tappe.length - 1].a);
      const uguali = (a, b) => !!a && !!b && Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6;
      if (primo) nodi.push(nodo('partenza', primo));
      tappe.forEach((tappa, indice) => {
        if (indice === 0) return;
        const cambio = coordinateFermata(tappa.da);
        if (!cambio || uguali(cambio, arrivo) || uguali(cambio, primo)) return;
        if (nodi.some((n) => n.properties.ruolo === 'cambio' && uguali(n.geometry.coordinates, cambio))) return;
        nodi.push(nodo('cambio', cambio));
      });
      if (arrivo && !uguali(arrivo, primo)) nodi.push(nodo('arrivo', arrivo));

    }
    ultimeFeatures = features;
    sorgente.setData({ type: 'FeatureCollection', features: features });
    if (sorgenteFermate) sorgenteFermate.setData({ type: 'FeatureCollection', features: fermate });
    const sorgenteNodi = mappa.getSource('percorso-nodi');
    if (sorgenteNodi) sorgenteNodi.setData({ type: 'FeatureCollection', features: nodi });
    if (!features.length || !sel.partenza || !sel.destinazione) {
      inquadratoPerFermate = null;
      return;
    }
    const chiave = sel.partenza.id + '|' + sel.destinazione.id;
    if (inquadratoPerFermate === chiave) return;
    inquadraPercorso(700);
    inquadratoPerFermate = chiave;
  }

  // Inquadra il percorso disegnato lasciando libera la parte coperta dal
  // pannello: i margini seguono l'altezza reale della finestra.
  function inquadraPercorso(durata) {
    if (navigazione.attiva) return;
    if (!mappa || !ultimeFeatures.length) return;
    const limiti = new maplibregl.LngLatBounds();
    ultimeFeatures.forEach((f) => f.geometry.coordinates.forEach((punto) => limiti.extend(punto)));
    const altezza = window.innerHeight;
    const sotto = Math.round(Math.min(Math.min(430, altezza * 0.52), altezza * 0.5));
    const sopra = Math.round(Math.min(200, altezza * 0.2));
    mappa.fitBounds(limiti, {
      padding: { top: sopra, bottom: sotto, left: 44, right: 44 },
      maxZoom: 16,
      duration: durata == null ? 500 : durata
    });
  }

  // Tornare alla schermata iniziale azzera la navigazione: la tratta smette di
  // essere scelta, il percorso sparisce dalla mappa e il pannello si riduce.
  // Senza questo le linee del vecchio viaggio restavano disegnate sopra la
  // mappa come se la ricerca fosse ancora aperta.
  function azzeraNavigazione() {
    if (navigazione.attiva) fermaNavigazione(true);
    chiudiMini();
    sel.destinazione = null;
    // Il viaggio è stato abbandonato: la guardia non deve più avvisare.
    try { localStorage.removeItem(K_GUARDIA); } catch (errore) { /* storage negato */ }
    impostaInput('destinazione');
    aggiornaMarker();
    salvaTratta();
    // Una risposta ancora in volo non deve ridisegnare il viaggio appena chiuso.
    routing.richiesta += 1;
    routing.chiave = null;
    routing.identita = null;
    routing.stato = 'idle';
    routing.esito = null;
    routing.opzioni = [];
    routing.piedi = null;
    routing.opzionePiedi = null;
    routing.bici = null;
    routing.opzioneBici = null;
    routing.biciRichiesta += 1;
    routing.candidatiDestinazione = null;
    routing.suggerimento = null;
    routing.avvisoRitardo = '';
    routing.recupero = null;
    routing.recuperoCaricamento = false;
    routing.recuperoChiave = null;
    routing.aperto = -1;
    livePercorso.chiave = null;
    livePercorso.corsa = null;
    livePercorso.stato = 'idle';
    livePercorso.caricamento = false;
    livePercorso.mex = null;
    livePercorso.treno = null;
    livePercorso.busOne = null;
    if (livePercorsoAbort) {
      livePercorsoAbort.abort();
      livePercorsoAbort = null;
    }
    // Anche i ritardi delle altre tappe sono del viaggio appena chiuso.
    liveTappe.chiave = null;
    liveTappe.valori = [];
    liveTappe.esito = null;
    if (liveTappeAbort) {
      liveTappeAbort.abort();
      liveTappeAbort = null;
    }
    ultimeFeatures = [];
    inquadratoPerFermate = null;
    statoPercorsoSospeso = null;
    ultimaChiaveRiepilogo = '';
    if (mappa) {
      ['percorso', 'percorso-fermate', 'percorso-nodi'].forEach((id) => {
        const sorgente = mappa.getSource(id);
        if (sorgente && typeof sorgente.setData === 'function') {
          sorgente.setData({ type: 'FeatureCollection', features: [] });
        }
      });
    }
    mostraVista('percorso');
    renderPercorso();
    impostaSheet('peek');
    inquadra();
    aggiornaUrl('replace');
  }

  /* ------------------------------------------------------------------ *
   * Navigazione guidata
   * ------------------------------------------------------------------ */
  const NAV_SOGLIA = 35;              // metri: sotto questa distanza il passo è raggiunto
  const NAV_SOGLIA_SALITA = 45;       // metri: sotto questa distanza sei alla fermata di salita
  const NAV_VELOCITA_PIEDI = 1.25;    // m/s, passo medio di una persona
  const NAV_ZOOM = 16.4;
  const NAV_ZOOM_GUIDA = 16.3;        // più vicino mentre si segue il percorso
  const NAV_ROTAZIONE_VELOCITA = 2.2; // m/s: sotto questa soglia la mappa resta a nord
  const NAV_INCLINAZIONE = 34;        // gradi di inclinazione durante la corsa

  // Icona dell'arrivo: una spunta, non un mezzo.
  const ICONA_FINE = Icone.svg('check', 22, '', { strokeWidth: 2.6 });

  // Lo schermo deve restare acceso: senza wake lock il telefono si spegne e il
  // GPS smette di aggiornare proprio mentre si cammina.
  let svegliaNavigazione = null;

  function accendiSveglia() {
    if (!navigator.wakeLock || svegliaNavigazione) return;
    navigator.wakeLock.request('screen').then((blocco) => {
      svegliaNavigazione = blocco;
      blocco.addEventListener('release', () => { svegliaNavigazione = null; });
    }).catch(() => { /* browser che non lo consente: si prosegue */ });
  }

  function spegniSveglia() {
    if (!svegliaNavigazione) return;
    try { svegliaNavigazione.release(); } catch (errore) { /* già rilasciata */ }
    svegliaNavigazione = null;
  }

  // Tornando sull'app la sveglia va richiesta di nuovo: il browser la scioglie
  // quando la scheda va in background.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !navigazione.attiva) return;
    accendiSveglia();
    // Tornando sull'app si ricontrolla subito il viaggio: l'intervallo in
    // background può essere stato sospeso dal sistema.
    void controllaReroute();
  });

  function coordinataDi(luogo) {
    return luogo && luogo.lat != null && luogo.lon != null ? [luogo.lon, luogo.lat] : null;
  }

  function distanzaInMetri(punto, coordinate) {
    if (!punto || !coordinate) return null;
    return distanzaMetri(punto, { lat: coordinate[1], lon: coordinate[0] });
  }

  function metriTesto(metri) {
    if (metri == null || !isFinite(metri)) return '';
    if (metri < 950) return Math.max(10, Math.round(metri / 10) * 10) + ' m';
    const km = metri / 1000;
    return km.toFixed(km < 9.95 ? 1 : 0).replace('.', ',') + ' km';
  }

  // Passi da seguire: cammino, corse (con la fermata di discesa) e cammino
  // finale. Non rifà il routing: usa il percorso già calcolato.
  function passiNavigazione() {
    const passi = [];
    const destinazione = coordinataDi(sel.destinazione);
    const nomeDestinazione = sel.destinazione ? sel.destinazione.nome : '';
    if (routing.stato === 'piedi') {
      if (destinazione) {
        passi.push({ modo: 'piedi', azione: 'cammina', nome: nomeDestinazione, punto: destinazione, da: coordinataDi(sel.partenza) });
      }
      return passi;
    }
    if (routing.stato === 'bici' && routing.bici) {
      if (destinazione) {
        passi.push({ modo: 'bici', azione: 'pedala', nome: nomeDestinazione, punto: destinazione, da: coordinataDi(sel.partenza) });
      }
      return passi;
    }
    const esito = routing.esito;
    if (!esito || !esito.tappe || !esito.tappe.length) return passi;
    if (esito.camminoIniziale > 0) {
      const prima = esito.tappe[0].da ? coordinateFermata(esito.tappe[0].da) : null;
      if (prima) {
        passi.push({ modo: 'piedi', azione: 'cammina', fermata: true, nome: nomeFermata(esito.tappe[0].da), punto: prima, da: coordinataDi(sel.partenza) });
      }
    }
    esito.tappe.forEach((tappa, indiceTappa) => {
      const arrivo = coordinateFermata(tappa.a);
      if (!arrivo) return;
      const salita = tappa.da ? coordinateFermata(tappa.da) : null;
      const treno = tappa.tipo === 1 || tappa.tipo === 2;
      if (tappa.camminoPrima && tappa.camminoPrima.da != null && salita) {
        const cambioDa = coordinateFermata(tappa.camminoPrima.da);
        if (cambioDa) {
          passi.push({ modo: 'piedi', azione: 'cammina', fermata: true,
            nome: nomeFermata(tappa.da), punto: salita, da: cambioDa });
        }
      }
      passi.push({
        modo: treno ? 'treno' : 'bus',
        azione: 'corsa',
        linea: tappa.linea,
        fermate: tappa.fermate,
        salita: salita,
        nomeSalita: tappa.da != null ? nomeFermata(tappa.da) : '',
        nome: nomeFermata(tappa.a),
        punto: arrivo,
        // Servono al controllo del viaggio: identificano la corsa esatta
        // senza doverla cercare di nuovo per linea e orario.
        tappaIndice: indiceTappa,
        daId: tappa.da,
        aId: tappa.a,
        partenza: tappa.partenza,
        arrivo: tappa.arrivo
      });
    });
    if (esito.camminoFinale > 0 && destinazione) {
      const ultimaTappa = esito.tappe[esito.tappe.length - 1];
      const partenzaFinale = ultimaTappa && ultimaTappa.a != null ? coordinateFermata(ultimaTappa.a) : null;
      passi.push({ modo: 'piedi', azione: 'cammina', nome: nomeDestinazione, punto: destinazione, da: partenzaFinale });
    }
    return passi;
  }

  function manovreDelPasso(passo) {
    if (!passo) return [];
    if (passo.modo === 'bici') {
      if (routing.bici && Array.isArray(routing.bici.manovre) && routing.bici.manovre.length) {
        return routing.bici.manovre;
      }
      if (passo.da && passo.punto) {
        const voce = biciVoce(passo.da, passo.punto);
        return voce && Array.isArray(voce.manovre) ? voce.manovre : [];
      }
      return [];
    }
    if (passo.azione !== 'cammina' || !passo.da || !passo.punto) return [];
    return manovrePiedi(passo.da, passo.punto);
  }

  function manovraCorrente(passo) {
    const manovre = manovreDelPasso(passo);
    const indice = navigazione.manovraPasso === navigazione.indice ? navigazione.manovra : 0;
    return indice >= 0 && indice < manovre.length ? manovre[indice] : null;
  }

  // La manovra corrente avanza quando si arriva vicini al suo punto finale;
  // la prossima viene mostrata e letta subito dopo.
  function aggiornaManovra(punto) {
    if (!punto || !navigazione.attiva) return;
    const passi = navigazione.passi || [];
    const indice = Math.min(navigazione.indice, passi.length - 1);
    const passo = passi[indice];
    if (!passo || (passo.azione !== 'cammina' && passo.modo !== 'bici')) return;
    const manovre = manovreDelPasso(passo);
    if (!manovre.length) return;
    if (navigazione.manovraPasso !== navigazione.indice) {
      navigazione.manovraPasso = navigazione.indice;
      navigazione.manovra = 0;
    }
    while (navigazione.manovra < manovre.length) {
      const distanza = distanzaInMetri(punto, manovre[navigazione.manovra].punto);
      if (distanza == null || distanza > NAV_SOGLIA) break;
      navigazione.manovra += 1;
    }
  }

  // Geometrie delle parti del passo corrente: il cammino a piedi (cache
  // pedonale o segmento diritto), la bici e la corsa (tracciato GTFS o retta
  // tra le fermate), compreso il cammino prima di salire.
  function geometrieCantierePasso(passo) {
    const geometrie = [];
    const aggiungi = (linea) => { if (Array.isArray(linea) && linea.length > 1) geometrie.push(linea); };
    if (!passo) return geometrie;
    if (passo.modo === 'bici') {
      const bici = routing.bici && routing.bici.geometria;
      if (Array.isArray(bici) && bici.length > 1) aggiungi(bici);
      else if (passo.da && passo.punto) aggiungi([passo.da, passo.punto]);
      return geometrie;
    }
    if (passo.azione === 'corsa') {
      const tappa = routing.esito && Array.isArray(routing.esito.tappe)
        ? routing.esito.tappe[passo.tappaIndice] : null;
      if (!tappa) return geometrie;
      if (tappa.camminoPrima) {
        const da = coordinateFermata(tappa.camminoPrima.da);
        const a = coordinateFermata(tappa.da);
        if (da && a) aggiungi(geometriaPiedi(da, a) || [da, a]);
      }
      let linea = typeof TPERRouting !== 'undefined' && typeof TPERRouting.tratta === 'function'
        ? TPERRouting.tratta(tappa.forma, tappa.da, tappa.a, tappa.sequenza)
        : null;
      if (!linea || linea.length < 2) {
        const da = coordinateFermata(tappa.da);
        const a = coordinateFermata(tappa.a);
        linea = da && a ? [da, a] : null;
      }
      aggiungi(linea);
      return geometrie;
    }
    if (passo.da && passo.punto) {
      aggiungi(geometriaPiedi(passo.da, passo.punto) || [passo.da, passo.punto]);
    }
    return geometrie;
  }

  // Cantieri attivi vicini alle geometrie del passo, ordinati per distanza.
  function cantieriPasso(passo) {
    const dati = cantieriStato && cantieriStato.dati;
    const elenco = dati && Array.isArray(dati.cantieri) ? dati.cantieri : [];
    if (!passo || !elenco.length || typeof Cantieri === 'undefined' ||
        typeof Cantieri.viciniPerLinee !== 'function') return [];
    return Cantieri.viciniPerLinee(geometrieCantierePasso(passo), elenco, {
      raggio: Cantieri.RAGGIO_METRI, oggi: oggiISO()
    });
  }

  // Avviso cantieri durante la navigazione: una riga nella barra di guida e,
  // una volta per passo, l'avviso di viaggio (o vibrazione/notifica se gli
  // avvisi visivi sono spenti).
  function aggiornaCantiereNav() {
    if (!navigazione.attiva) return;
    const passi = navigazione.passi || [];
    const passo = passi[Math.min(navigazione.indice, passi.length - 1)];
    const vicini = cantieriPasso(passo);
    if (!vicini.length) {
      aggiornaShell({ nav: { conCantiere: false, cantiere: { visibile: false, testo: '' } } });
      return;
    }
    const c = vicini[0].cantiere;
    const testo = 'Cantiere · ' + (c.indirizzo || 'Cantiere stradale') +
      (c.misura ? ' · ' + Cantieri.testoBreve(c.misura, 80) : '');
    aggiornaShell({ nav: { conCantiere: true, cantiere: { visibile: true, testo } } });
    const chiave = 'cantiere-' + navigazione.indice;
    if (navigazione.avvisiFatti[chiave]) return;
    const titolo = 'Cantiere lungo il percorso';
    const dettaglio = [c.indirizzo || 'Cantiere stradale', c.misura || ''].filter(Boolean).join(' · ');
    const mostrato = avvisoViaggio('cantiere', titolo, dettaglio,
      'Resta finché non tocchi «Ho capito».', chiave);
    navigazione.avvisiFatti[chiave] = true;
    if (mostrato) return;
    if (!avvisiSilenziati() && navigator.vibrate) {
      try { navigator.vibrate([180, 80, 180]); } catch (errore) { /* niente */ }
    }
    if (document.hidden && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      void mostraNotifica(titolo, dettaglio, '', 'cantiere-' + chiave);
    }
  }

  // Avviso accessibilità durante la navigazione: barra e avviso di viaggio una
  // volta per passo, con lo stesso modello dei cantieri.
  function aggiornaAccessibilitaNav() {
    if (!navigazione.attiva) return;
    const passi = navigazione.passi || [];
    const indice = Math.min(navigazione.indice, passi.length - 1);
    const passo = passi[indice];
    const esito = routing.esito;
    const tappe = esito && Array.isArray(esito.tappe) ? esito.tappe : [];
    const senza = { nav: { conAccessibilita: false, accessibilita: { visibile: false, testo: '' } } };
    const haAccessibilita = typeof Accessibilita !== 'undefined' && typeof Accessibilita.problemi === 'function';
    const problemiDi = (tappa, soloSalita) => {
      if (!haAccessibilita) return [];
      if (!tappa || !tappa.accessibilita) return [];
      const elenco = Accessibilita.problemi(tappa.accessibilita, {
        da: tappa.da != null ? nomeFermata(tappa.da) : '',
        a: tappa.a != null ? nomeFermata(tappa.a) : ''
      });
      return soloSalita ? elenco.filter((p) => p.fase === 'salita') : elenco;
    };
    let problemi = [];
    let ostacoliNav = [];
    if (passo && (passo.azione === 'cammina' || passo.modo === 'bici')) {
      const geometrie = typeof geometrieCantierePasso === 'function' ? geometrieCantierePasso(passo) : [];
      geometrie.forEach((g) => {
        if (Array.isArray(g) && g.length) ostacoliNav = ostacoliNav.concat(Ostacoli.lungoPercorso(ostacoliStato.elenco, g, 35, Date.now()));
      });
      if (Array.isArray(passo.punto)) ostacoliNav = ostacoliNav.concat(Ostacoli.viciniA(ostacoliStato.elenco, { lat: passo.punto[1], lon: passo.punto[0] }, 45, Date.now()));
    }
    if (passo && passo.azione === 'corsa') {
      const tappa = tappe[passo.tappaIndice];
      const precedente = passi[indice - 1];
      const soloDiscesa = !!(precedente && precedente.azione === 'cammina');
      const elenco = problemiDi(tappa, false);
      problemi = soloDiscesa ? elenco.filter((p) => p.fase === 'discesa') : elenco;
      if (tappa) {
        [tappa.da, tappa.a].forEach((ref) => {
          const f = typeof ref === 'object' ? ref : fermataPerId(ref);
          if (f) ostacoliNav = ostacoliNav.concat(Ostacoli.perFermata(ostacoliStato.elenco, f, 60, Date.now()));
        });
      }
    } else if (passo && passo.azione === 'cammina' && passo.punto) {
      // Cammino verso una fermata: avvisa dei problemi di salita solo se la
      // fermata di arrivo del cammino è quella di salita della corsa dopo.
      for (let i = indice + 1; i < passi.length; i += 1) {
        const dopo = passi[i];
        if (dopo.azione !== 'corsa') continue;
        const salita = dopo.salita;
        if (salita && salita[0] === passo.punto[0] && salita[1] === passo.punto[1]) {
          problemi = problemiDi(tappe[dopo.tappaIndice], true);
        }
        break;
      }
    }
    const vistiOst = [];
    ostacoliNav.forEach((o) => { if (o && !vistiOst.some((v) => v.id === o.id)) vistiOst.push(o); });
    if (!problemi.length && !vistiOst.length) {
      aggiornaShell(senza);
      mostraAzioneAccessibile(false);
      return;
    }
    const parti = problemi.map((p) => p.testo);
    vistiOst.forEach((o) => parti.push('Ostacolo · ' + Ostacoli.testoBreve(o)));
    const testo = 'Accessibilità · ' + parti.join(' · ');
    aggiornaShell({ nav: { conAccessibilita: true, accessibilita: { visibile: true, testo: testo } } });
    mostraAzioneAccessibile(true);
    if (!problemi.length) return;
    const chiave = 'accessibilita-' + navigazione.indice;
    if (navigazione.avvisiFatti[chiave]) return;
    const titolo = 'Accessibilità del percorso';
    const mostrato = avvisoViaggio('accessibilita', titolo, 'Accessibilità · ' + problemi.map((p) => p.testo).join(' · '),
      'Resta finché non tocchi «Ho capito».', chiave);
    navigazione.avvisiFatti[chiave] = true;
    if (mostrato) return;
    if (!avvisiSilenziati() && navigator.vibrate) {
      try { navigator.vibrate([180, 80, 180]); } catch (errore) { /* niente */ }
    }
    if (document.hidden && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      void mostraNotifica(titolo, testo, '', 'accessibilita-' + chiave);
    }
  }

  // Orario di arrivo previsto: quello del viaggio scelto; per un tragitto
  // tutto a piedi o in bici si stima dalla distanza che resta.
  function arrivoPrevisto(passi) {
    if (routing.stato === 'piedi' && routing.piedi) {
      const diretta = passi.length ? distanzaInMetri(posizioneUtente, passi[0].punto) : null;
      const metri = diretta == null ? routing.piedi.metri : diretta;
      const ora = new Date();
      const secondi = ora.getHours() * 3600 + ora.getMinutes() * 60 + ora.getSeconds() + metri / NAV_VELOCITA_PIEDI;
      return hhmm(secondi);
    }
    if (routing.stato === 'bici' && routing.bici) {
      const diretta = passi.length ? distanzaInMetri(posizioneUtente, passi[0].punto) : null;
      const metri = diretta == null ? routing.bici.metri : diretta;
      const ora = new Date();
      const secondi = ora.getHours() * 3600 + ora.getMinutes() * 60 + ora.getSeconds() + metri / BICI_VELOCITA_MS;
      return hhmm(secondi);
    }
    if (routing.stato === 'ok' && routing.esito && routing.esito.arrivo != null) {
      return hhmm(routing.esito.arrivo + (routing.esito.camminoFinale || 0));
    }
    return null;
  }

  function creaMarkerUtente() {
    if (!mappa || !window.maplibregl) return null;
    if (markerUtente) return markerUtente;
    const elemento = window.Interfaccia.ospite('PinUtente');
    markerUtente = new maplibregl.Marker({ element: elemento, anchor: 'center' });
    return markerUtente;
  }

  // Cerchio di precisione attorno al punto GPS: 48 vertici bastano e non
  // pesano sul disegno. Il raggio è quello dichiarato dal fix, entro limiti
  // sensati (sotto i 20 m è rumore, sopra i 300 m è inutile).
  function cerchioPrecisione(lat, lon, raggio) {
    const punti = [];
    const latRad = (lat * Math.PI) / 180;
    for (let i = 0; i <= 48; i += 1) {
      const angolo = (i / 48) * Math.PI * 2;
      const dLat = (raggio * Math.cos(angolo)) / 111320;
      const dLon = (raggio * Math.sin(angolo)) / (111320 * Math.cos(latRad) || 1);
      punti.push([lon + dLon, lat + dLat]);
    }
    return { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [punti] } };
  }

  // Il pallino dell'utente resta sulla mappa finché il GPS è attivo: non solo
  // durante la navigazione, così ci si orienta anche prima di partire.
  function mostraPosizioneUtente(posizione) {
    const coords = posizione && posizione.coords;
    if (!coords) return;
    posizioneUtente = { lat: coords.latitude, lon: coords.longitude, precisione: coords.accuracy, ts: Date.now() };
    if (!mappa) return;
    const segnaposto = creaMarkerUtente();
    if (segnaposto) {
      segnaposto.setLngLat([coords.longitude, coords.latitude]);
      if (!markerUtenteAggiunto) { segnaposto.addTo(mappa); markerUtenteAggiunto = true; }
    }
    const sorgente = mappa.getSource('utente');
    if (sorgente) {
      const raggio = Math.max(20, Math.min(coords.accuracy || 30, 300));
      sorgente.setData({ type: 'FeatureCollection', features: [cerchioPrecisione(coords.latitude, coords.longitude, raggio)] });
    }
  }

  function avviaGps() {
    if (!navigator.geolocation || gpsWatch != null) return;
    gpsWatch = navigator.geolocation.watchPosition(
      mostraPosizioneUtente,
      () => { /* permesso negato: si resta senza pallino */ },
      { enableHighAccuracy: true, maximumAge: 15000, timeout: 20000 }
    );
  }

  // Un punto scelto a mano vale come un indirizzo: coordinate esatte per il
  // percorso, zona della fermata più vicina per il prezzo.
  function menuPunto(latlng) {
    if (!mappa || !window.maplibregl || !latlng) return;
    const lat = latlng.lat;
    const lon = latlng.lng;
    const vicina = fermateVicine(lat, lon, 1)[0];
    const nodo = window.Interfaccia.ospite('MenuPunto', {
      onScegli: (ruolo) => {
        if (popupPunto) { popupPunto.remove(); popupPunto = null; }
        selezionaFermata(ruolo, {
          id: 'geo:' + lat.toFixed(5) + ',' + lon.toFixed(5),
          nome: 'Punto sulla mappa',
          indirizzo: lat.toFixed(5) + ', ' + lon.toFixed(5),
          lat: lat,
          lon: lon,
          zona: vicina ? vicina.zona : '500',
          tipo: 'indirizzo',
          genere: 'indirizzo',
          categoria: 'Punto sulla mappa'
        });
      }
    });
    if (popupPunto) popupPunto.remove();
    popupPunto = new maplibregl.Popup({ closeButton: false, closeOnClick: true, offset: 4, className: 'punto-popup' })
      .setLngLat([lon, lat])
      .setDOMContent(nodo)
      .addTo(mappa);
  }

  function aggiornaNavFollow() {
    aggiornaShell({ nav: { centra: !navigazione.follow } });
  }

  // Segue il punto GPS. Se ci si muove abbastanza velocemente la mappa si
  // orienta nella direzione di marcia e si inclina, come nelle app di mappe;
  // a passo d'uomo resta a nord, così i nomi delle strade non girano.
  function inquadraNavigazione(punto, coords) {
    if (!mappa || !punto) return;
    const velocita = coords && isFinite(coords.speed) ? coords.speed : 0;
    const direzione = coords && coords.heading != null && isFinite(coords.heading) ? coords.heading : null;
    const guida = velocita > NAV_ROTAZIONE_VELOCITA && direzione != null;
    mappa.easeTo({
      center: [punto.lon, punto.lat],
      zoom: navigazione.inquadrato ? mappa.getZoom() : NAV_ZOOM_GUIDA,
      bearing: guida ? direzione : 0,
      pitch: guida ? NAV_INCLINAZIONE : 0,
      duration: navigazione.inquadrato ? 850 : 650
    });
    navigazione.inquadrato = true;
    navigazione.ultimoVolo = Date.now();
  }

  function centraNavigazione() {
    navigazione.follow = true;
    navigazione.inquadrato = false;
    navigazione.ultimoVolo = 0;
    aggiornaNavFollow();
    if (navigazione.ultima) inquadraNavigazione(navigazione.ultima, null);
    disegnaNavigazione();
  }

  // Segmenti del percorso sotto la barra: quanti passi sono fatti e quanti ne
  // restano, senza inventare una progressione metrica che non conosciamo.
  function segmentiProgresso() {
    const passi = navigazione.passi || [];
    if (passi.length < 2) {
      aggiornaShell({ nav: { progresso: { totale: 0, fatti: 0 } } });
      return;
    }
    const fatti = navigazione.arrivato ? passi.length : navigazione.indice;
    aggiornaShell({ nav: { progresso: { totale: passi.length, fatti } } });
  }

  /* --- Voce della navigazione --------------------------------------- */
  // Web Speech API: nessun audio registrato, nessun dato inviato. Se il
  // browser non la supporta la navigazione resta muta senza rompersi.
  // Attiva di default: la navigazione è guidata anche a voce. Chi non la
  // vuole la spegne dal menu o dal pulsante durante il viaggio; la scelta
  // resta salvata.
  function vocePreferita() {
    if (!configFunzione('voce')) return false;
    return leggi(K_VOCE) !== '0';
  }

  function linguaVoce() {
    return linguaScelta() === 'en' ? 'en' : 'it';
  }

  function spegniVoce() {
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (errore) { /* API assente o bloccata */ }
    voceNavigazione.ultimo = null;
  }

  function parla(testo) {
    if (!testo || !vocePreferita() || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    try {
      window.speechSynthesis.cancel();
      const frase = new window.SpeechSynthesisUtterance(testo);
      frase.lang = linguaVoce() === 'en' ? 'en-GB' : 'it-IT';
      frase.rate = 0.95;
      const voci = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      const adatta = voci.filter((voce) => String(voce.lang || '').toLowerCase().indexOf(frase.lang.slice(0, 2)) === 0)[0];
      if (adatta) frase.voice = adatta;
      window.speechSynthesis.speak(frase);
    } catch (errore) { /* la sintesi non deve fermare la navigazione */ }
  }

  function aggiornaControlliVoce() {
    const attivo = vocePreferita();
    aggiornaShell({ nav: { voce: { attivo, icona: attivo ? 'volume-2' : 'volume-x' } } });
    const menu = $('menu-voce');
    if (menu) menu.checked = attivo;
  }

  function impostaVoce(attiva) {
    scrivi(K_VOCE, attiva ? '1' : '0');
    if (!attiva) spegniVoce();
    aggiornaControlliVoce();
    if (attiva) {
      if (!window.speechSynthesis) mostraToast('Questo browser non supporta la voce');
      else mostraToast('Voce della navigazione attiva');
    } else {
      mostraToast('Voce della navigazione spenta');
    }
  }

  /* ------------------------------------------------------------------ *
   * Avvisi visivi e aptici, separati dalla voce
   * ------------------------------------------------------------------ */
  function avvisiVisiviAttivi() {
    return leggi(K_AVVISI_VISIVI) === '1';
  }

  function notaAvvisiVisivi() {
    const ua = navigator.userAgent || '';
    const ios = /iPhone|iPad|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (ios) {
      return 'Su iPhone vibrazione e notifiche in background funzionano solo con l\'app aggiunta alla Home e aperta. ' +
        'Il banner resta la garanzia visiva; a schermo spento il sistema può sospendere la vibrazione.';
    }
    return 'Banner e vibrazione restano finché non confermi. A schermo spento il sistema può sospendere la vibrazione: ' +
      'la notifica persistente resta, nei limiti del browser.';
  }

  function aggiornaAvvisiVisiviToggle() {
    const riga = $('menu-avvisi-visivi');
    if (riga) riga.checked = avvisiVisiviAttivi();
    aggiornaShell({ notifiche: { avvisiNota: notaAvvisiVisivi() } });
  }

  async function impostaAvvisiVisivi(attivo, silenzioso) {
    scrivi(K_AVVISI_VISIVI, attivo ? '1' : '0');
    aggiornaAvvisiVisiviToggle();
    if (!attivo) {
      chiudiAvvisoVisivo(true);
      if (!silenzioso) mostraToast('Avvisi visivi e vibrazione spenti');
      return;
    }
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      try { await Notification.requestPermission(); } catch (errore) { /* resta il banner */ }
    }
    if (!silenzioso) {
      if (typeof Notification !== 'undefined' && Notification.permission === 'denied') {
        mostraToast('Avvisi visivi attivi. Notifiche bloccate: resta il banner.');
      } else {
        mostraToast('Avvisi visivi e vibrazione attivi');
      }
    }
  }

  function patternAvviso(tipo) {
    if (tipo === 'cambio') return [260, 100, 260, 100, 260];
    if (tipo === 'cancellata') return [450, 150, 450, 150, 450];
    if (tipo === 'ritardo') return [120, 60, 120, 60, 120];
    if (tipo === 'chiusura') return [350, 100, 350];
    if (tipo === 'reroute') return [300, 120, 300];
    return [180, 80, 180];
  }

  function iconaAvviso(tipo) {
    if (tipo === 'cambio') return 'arrow-up-down';
    if (tipo === 'ritardo') return 'clock';
    if (tipo === 'cancellata') return 'circle-x';
    if (tipo === 'chiusura' || tipo === 'cantiere') return 'triangle-alert';
    if (tipo === 'accessibilita') return 'accessibility';
    if (tipo === 'reroute') return 'navigation';
    return 'map-pin';
  }

  function chiudiNotificaAvviso(tag) {
    if (!tag || !navigator.serviceWorker || !navigator.serviceWorker.ready) return;
    navigator.serviceWorker.ready.then((registrazione) =>
      registrazione.getNotifications({ tag: tag })
    ).then((elenco) => {
      (elenco || []).forEach((notifica) => { try { notifica.close(); } catch (errore) { /* già chiusa */ } });
    }).catch(() => { /* il browser può non esporre getNotifications */ });
  }

  function statoFeedbackAvvisi() {
    const salvato = leggiJSON(K_FEEDBACK_AVVISI);
    return Migliorie ? Migliorie.normalizzaFeedback(salvato) : (salvato || {});
  }

  function salvaFeedbackAvvisi(stato) {
    try { scrivi(K_FEEDBACK_AVVISI, JSON.stringify(stato)); } catch (errore) { /* storage pieno */ }
    aggiornaNotaFeedbackAvvisi();
  }

  function avvisiSilenziati() {
    return !!(Migliorie && Migliorie.silenzioAttivo(statoFeedbackAvvisi(), Date.now()));
  }

  function registraFeedbackAvviso(esito, tipo, chiave) {
    if (!Migliorie) return;
    salvaFeedbackAvvisi(Migliorie.registraFeedback(statoFeedbackAvvisi(), tipo, esito, chiave, Date.now()));
  }

  function mostraFeedbackAvviso() {
    if (!$('feedback-avviso') || !ultimoAvvisoConfermato) return;
    aggiornaShell({ feedbackAvviso: {
      testo: 'Era corretto? «' + (ultimoAvvisoConfermato.titolo || 'Avviso') + '»'
    } });
    clearTimeout(timerFeedbackAvviso);
    timerFeedbackAvviso = setTimeout(() => {
      aggiornaShell({ feedbackAvviso: null });
      ultimoAvvisoConfermato = null;
    }, 12000);
  }

  function rispondiFeedbackAvviso(corretto) {
    if (!ultimoAvvisoConfermato) return;
    registraFeedbackAvviso(corretto ? 'corretto' : 'errato', ultimoAvvisoConfermato.tipo, ultimoAvvisoConfermato.chiave);
    aggiornaShell({ feedbackAvviso: null });
    ultimoAvvisoConfermato = null;
    clearTimeout(timerFeedbackAvviso);
    mostraToast(corretto ? 'Grazie: avviso confermato' : 'Grazie: segnalazione registrata');
  }

  function silenziaAvvisi(minuti) {
    if (!Migliorie) return;
    salvaFeedbackAvvisi(Migliorie.silenzia(statoFeedbackAvvisi(), minuti || 15, Date.now()));
    // Anche gli avvisi già in coda rispettano il silenzio: non devono uscire
    // uno dopo l'altro appena l'utente ha chiesto una pausa.
    if (avvisoVisivoStato.coda) avvisoVisivoStato.coda.length = 0;
    aggiornaShell({ feedbackAvviso: null });
    ultimoAvvisoConfermato = null;
    mostraToast('Avvisi visivi in pausa per ' + (minuti || 15) + ' minuti');
  }

  function aggiornaNotaFeedbackAvvisi() {
    if (!$('menu-avvisi-feedback-nota') || !Migliorie) return;
    aggiornaShell({ notifiche: { feedbackNota: Migliorie.riepilogoFeedback(statoFeedbackAvvisi()).testo } });
    const attivo = Migliorie.silenzioAttivo(statoFeedbackAvvisi(), Date.now());
    aggiornaShell({ notifiche: {
      silenziaTesto: attivo ? 'Avvisi in pausa' : 'Silenzia 15 minuti',
      silenziaDisabilitato: attivo
    } });
  }

  // Un avviso alla volta: se ne arriva un secondo mentre il primo è aperto,
  // aspetta il suo turno invece di sovrascriverlo. Nessun timer lo cancella.
  function avvisoViaggio(tipo, titolo, testo, nota, chiave) {
    if (!avvisiVisiviAttivi() || avvisiSilenziati()) return false;
    const k = chiave || (tipo + ':' + titolo);
    if (navigazione.avvisiFatti[k]) return false;
    navigazione.avvisiFatti[k] = true;
    avvisoVisivo({ tipo: tipo, titolo: titolo, testo: testo, nota: nota, chiave: k });
    return true;
  }

  function avvisoVisivo(opzioni) {
    if (!opzioni) return;
    if (avvisoVisivoStato.corrente) {
      const chiave = opzioni.chiave || opzioni.titolo;
      const giaInCoda = avvisoVisivoStato.coda.some((voce) =>
        (voce.chiave || voce.titolo) === chiave);
      if (!giaInCoda) avvisoVisivoStato.coda.push(opzioni);
      return;
    }
    mostraAvvisoVisivo(opzioni);
  }

  function mostraAvvisoVisivo(opzioni) {
    const overlay = $('avviso-visivo');
    if (!overlay) return;
    registraFeedbackAvviso('mostrato', opzioni.tipo, opzioni.chiave || opzioni.titolo);
    avvisoVisivoStato.corrente = opzioni;
    // Con più avvisi in coda il focus originale non va perso: il pulsante
    // dell'avviso precedente sta per sparire.
    const attivo = document.activeElement;
    if (!attivo || !overlay.contains(attivo)) avvisoVisivoStato.focus = attivo;
    const nota = opzioni.nota || 'Resta finché non tocchi «Ho capito».';
    aggiornaShell({ avvisoVisivo: {
      tipo: opzioni.tipo || 'info',
      icona: iconaAvviso(opzioni.tipo),
      titolo: opzioni.titolo || 'Avviso',
      testo: opzioni.testo || '',
      nota: nota
    } });
    if (navigator.vibrate) {
      try { navigator.vibrate(patternAvviso(opzioni.tipo)); } catch (errore) { /* niente */ }
    }
    const tag = 'viaggio-' + (opzioni.chiave || opzioni.tipo || 'avviso');
    avvisoVisivoStato.tag = tag;
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      void mostraNotifica(opzioni.titolo || 'Avviso di viaggio',
        [opzioni.testo, nota].filter(Boolean).join(' · '), '', tag,
        { requireInteraction: true, silent: true, renotify: true });
    }
    const ok = $('avviso-visivo-ok');
    setTimeout(() => {
      const contenitore = document.querySelector('#avviso-visivo .avviso-visivo-box');
      const vecchio = $('avviso-accessibile');
      if (vecchio) vecchio.remove();
      if (!contenitore || !$('avviso-visivo') || $('avviso-visivo').hidden) return;
      if (opzioni.tipo === 'accessibilita' || opzioni.tipo === 'ostacolo') {
        const azione = creaNodo('button', 'margin-top:8px;width:100%;border:0;border-radius:12px;padding:11px 12px;font-weight:800;font-size:14px;cursor:pointer;background:#0b6b3a;color:#fff;', 'Cerca alternativa accessibile');
        azione.type = 'button';
        azione.id = 'avviso-accessibile';
        azione.addEventListener('click', () => {
          chiudiAvvisoVisivo(true);
          mostraAlternativaAccessibile();
        });
        contenitore.appendChild(azione);
      }
    }, 30);
    if (ok) {
      setTimeout(() => {
        if ($('avviso-visivo').hidden) return;
        try { ok.focus(); } catch (errore) { /* niente */ }
      }, 30);
    }
  }

  function confermaAvvisoVisivo() {
    chiudiNotificaAvviso(avvisoVisivoStato.tag);
    aggiornaShell({ avvisoVisivo: null });
    const confermato = avvisoVisivoStato.corrente;
    if (confermato && confermato.chiave) {
      registraFeedbackAvviso('confermato', confermato.tipo, confermato.chiave);
      ultimoAvvisoConfermato = {
        tipo: confermato.tipo,
        chiave: confermato.chiave,
        titolo: confermato.titolo || 'Avviso'
      };
      mostraFeedbackAvviso();
    }
    const focus = avvisoVisivoStato.focus;
    avvisoVisivoStato.corrente = null;
    avvisoVisivoStato.tag = null;
    avvisoVisivoStato.focus = null;
    const prossimo = avvisoVisivoStato.coda.shift();
    if (prossimo) setTimeout(() => mostraAvvisoVisivo(prossimo), 150);
    else riportaFocus(elementoFocusabile(focus) ? focus : $('btn-menu'));
  }

  function chiudiAvvisoVisivo(tutto) {
    chiudiNotificaAvviso(avvisoVisivoStato.tag);
    aggiornaShell({ avvisoVisivo: null });
    const focus = avvisoVisivoStato.focus;
    avvisoVisivoStato.corrente = null;
    avvisoVisivoStato.tag = null;
    avvisoVisivoStato.focus = null;
    if (tutto) {
      avvisoVisivoStato.coda = [];
      riportaFocus(elementoFocusabile(focus) ? focus : $('btn-menu'));
      return;
    }
    const prossimo = avvisoVisivoStato.coda.shift();
    if (prossimo) setTimeout(() => mostraAvvisoVisivo(prossimo), 150);
    else riportaFocus(elementoFocusabile(focus) ? focus : $('btn-menu'));
  }

  function annunciaNavigazione(passo, allaSalita, arrivato, manovra, distanzaManovra) {
    if (!navigazione.attiva || !vocePreferita() || !passo) return;
    const chiave = [navigazione.indice, arrivato ? 'arrivo' : 'passo', allaSalita ? 'salita' : '',
      manovra ? 'm' + navigazione.manovra : ''].join('|');
    if (voceNavigazione.ultimo === chiave) return;
    voceNavigazione.ultimo = chiave;
    if (manovra) {
      parla(Voce.fraseManovra(manovra, linguaVoce(), distanzaManovra));
      return;
    }
    const perVoce = Object.assign({}, passo, { allaSalita: !!allaSalita });
    parla(Voce.frasePasso(perVoce, linguaVoce(), { arrivato: !!arrivato }));
  }

  // La barra in alto parla come un navigatore: cosa fare adesso, dove, quanto
  // manca. Per i mezzi il numero di fermate conta più dei metri in linea d'aria.
  function disegnaNavigazione() {
    if (!navigazione.attiva) return;
    const passi = navigazione.passi;
    const indice = Math.min(navigazione.indice, passi.length - 1);
    const passo = passi[indice];
    if (!passo) return;
    const distanza = distanzaInMetri(navigazione.ultima, passo.punto);
    const ultimo = indice >= passi.length - 1;
    const arrivato = ultimo && navigazione.ultima != null && distanza != null && distanza < NAV_SOGLIA;
    if (!arrivato && passo.azione === 'cammina') aggiornaManovra(navigazione.ultima);
    const passoBici = passo.modo === 'bici';
    if (!arrivato && passoBici) aggiornaManovra(navigazione.ultima);
    const manovra = !arrivato && (passo.azione === 'cammina' || passoBici) ? manovraCorrente(passo) : null;
    const distanzaManovra = manovra ? distanzaInMetri(navigazione.ultima, manovra.punto) : null;
    const inCorsa = passo.azione === 'corsa';
    const distanzaSalita = inCorsa && passo.salita && navigazione.ultima
      ? distanzaInMetri(navigazione.ultima, passo.salita)
      : null;
    const allaSalita = distanzaSalita != null && distanzaSalita < NAV_SOGLIA_SALITA;
    if (inCorsa && allaSalita) {
      // Se il cambio è già perso, non si dice di salire: il controllo del
      // viaggio proporrà l'alternativa da quella fermata.
      const infoCambio = ritardiPercorso();
      const cambioPersoQui = !!(infoCambio && infoCambio.cambioPerso &&
        String(infoCambio.cambioDa) === String(passo.daId));
      if (!cambioPersoQui) avvisaCambioLinea(passo, passi[indice - 1]);
    }

    let titolo;
    let sotto;
    let destra;
    let icona;
    if (arrivato) {
      titolo = 'Sei arrivato';
      sotto = nomeFermataBreve(passo.nome, passo.modo);
      destra = '0 m';
      icona = { nome: 'check', dim: 22, strokeWidth: 2.6 };
      if (!navigazione.arrivato) {
        navigazione.arrivato = true;
        if (navigator.vibrate) { try { navigator.vibrate([90, 60, 90]); } catch (errore) { /* niente */ } }
      }
      if (!navigazione.feedbackMostrato) {
        navigazione.feedbackMostrato = true;
        setTimeout(() => { if (navigazione.attiva) mostraFeedbackViaggio(); }, 500);
      }
    } else if (passoBici) {
      if (manovra) {
        titolo = manovra.istruzione;
        sotto = 'In bici · ' + nomeFermataBreve(passo.nome, passo.modo);
        destra = navigazione.ultima ? metriTesto(distanzaManovra) : '…';
      } else {
        titolo = 'In bici fino a';
        sotto = nomeFermataBreve(passo.nome, passo.modo);
        destra = navigazione.ultima ? metriTesto(distanza) : '…';
      }
      icona = { nome: 'bike', dim: 20 };
    } else if (!inCorsa) {
      if (manovra) {
        titolo = manovra.istruzione;
        sotto = 'A piedi · ' + nomeFermataBreve(passo.nome, passo.modo);
        destra = navigazione.ultima ? metriTesto(distanzaManovra) : '…';
        icona = { nome: 'footprints', dim: 20 };
      } else {
        titolo = passo.fermata ? 'Cammina fino alla fermata' : 'A piedi fino a';
        sotto = nomeFermataBreve(passo.nome, passo.modo);
        destra = navigazione.ultima ? metriTesto(distanza) : '…';
        icona = { nome: 'person-standing', dim: 20 };
      }
    } else if (allaSalita) {
      titolo = 'Sali sul ' + (passo.modo === 'treno' ? 'treno ' : '') + passo.linea;
      sotto = 'Fermata ' + nomeFermataBreve(passo.nomeSalita, passo.modo);
      destra = 'Ora';
      icona = passo.modo === 'treno'
        ? { nome: 'train-front', dim: 18 }
        : { nome: 'bus-front', dim: 18 };
    } else {
      titolo = 'Scendi a ' + nomeFermataBreve(passo.nome, passo.modo);
      const conto = passo.fermate > 1 ? passo.fermate + ' fermate' : '1 fermata';
      // La fermata di salita resta nel sottotitolo: se si è saliti da poco
      // aiuta a riconoscere la corsa giusta, senza ripetere "4 fermate".
      sotto = (passo.modo === 'treno' ? 'Treno ' : 'Bus ') + passo.linea +
        (passo.nomeSalita ? ' · da ' + nomeFermataBreve(passo.nomeSalita, passo.modo) : '');
      destra = conto;
      icona = passo.modo === 'treno'
        ? { nome: 'train-front', dim: 18 }
        : { nome: 'bus-front', dim: 18 };
    }

    aggiornaShell({ nav: {
      ico: {
        classe: 'nav-ico ' + (arrivato ? 'fine' : passo.modo),
        nome: icona.nome,
        dim: icona.dim,
        strokeWidth: icona.strokeWidth || 2
      },
      titolo,
      sotto,
      distanza: destra
    } });
    segmentiProgresso();

    // Arrivo previsto: a piedi si ricalcola dal punto in cui sei, con i mezzi
    // resta l'orario del viaggio scelto (è quello che conta per non perderlo).
    let minuti = null;
    const aPiedi = routing.stato === 'piedi';
    const inBici = routing.stato === 'bici' && !!routing.bici;
    if ((aPiedi || inBici) && navigazione.ultima && distanza != null) {
      minuti = Math.max(1, Math.round(distanza / (aPiedi ? NAV_VELOCITA_PIEDI : BICI_VELOCITA_MS) / 60));
      const adesso = new Date();
      const arrivoOra = new Date(adesso.getTime() + minuti * 60000);
      navigazione.arrivo = hhmm(arrivoOra.getHours() * 3600 + arrivoOra.getMinutes() * 60);
    } else if (routing.stato === 'ok' && routing.esito && routing.esito.arrivo != null) {
      const adesso = new Date();
      const ora = adesso.getHours() * 3600 + adesso.getMinutes() * 60 + adesso.getSeconds();
      minuti = Math.max(0, Math.round((routing.esito.arrivo + (routing.esito.camminoFinale || 0) - ora) / 60));
    }
    // A piedi si sa anche quanto manca: utile quando l'arrivo è vicino e il
    // tempo da solo non dice nulla.
    const resto = aPiedi || inBici ? distanzaInMetri(navigazione.ultima, coordinataDi(sel.destinazione)) : null;
    const quando = minuti == null ? '' : ' · ' + (minuti < 1 ? 'meno di 1 min' : Utilita.durata(minuti));
    const quanto = resto == null ? '' : ' · ' + metriTesto(resto);
    aggiornaShell({ nav: {
      eta: arrivato ? 'Arrivato' : (navigazione.arrivo || '—'),
      restanti: arrivato
        ? nomeLuogo(sel.destinazione)
        : 'arrivo previsto' + quando + quanto
    } });
    annunciaNavigazione(passo, allaSalita, arrivato, manovra, distanzaManovra);
    aggiornaBusNav();
    aggiornaCantiereNav();
    aggiornaAccessibilitaNav();
    aggiornaOstacoliNav(passo);
    try {
      scrivi(K_NAV, JSON.stringify({
        attiva: true,
        indice: navigazione.indice,
        ts: Date.now(),
        da: routing.esito ? idLuogoGuardia(routing.esito.da) : '',
        a: routing.esito ? idLuogoGuardia(routing.esito.a) : ''
      }));
    } catch (errore) { /* storage pieno */ }
  }

  function offriRipresaNavigazione() {
    const salvato = leggiJSON(K_NAV);
    if (!salvato || !salvato.attiva || Date.now() - (Number(salvato.ts) || 0) > 4 * 3600 * 1000) return;
    if (navigazione.attiva) return;
    aggiornaShell({ riprendiNav: true });
  }

  function riprendiNavigazione() {
    aggiornaShell({ riprendiNav: false });
    if (navigazione.attiva) return;
    if (!sel.partenza || !sel.destinazione) {
      ripristinaTratta();
      aggiornaMarker();
    }
    if (!sel.partenza || !sel.destinazione) {
      mostraToast('Scegli di nuovo partenza e destinazione');
      return;
    }
    routing.giorno = oggiISO();
    routing.orario = oraAdesso();
    routing.modo = 'partenza';
    routing.adesso = true;
    routing.chiave = null;
    calcolaPercorso();
    setTimeout(() => {
      if (routing.stato === 'ok') avviaNavigazione();
      else mostraToast('Percorso non più disponibile: ricalcola il viaggio');
    }, 1800);
  }

  // Un passo alla volta: un fix solo non deve bruciare due istruzioni come
  // faceva il ciclo precedente, che poteva saltare una tappa intera.
  function avanzaPassi(punto) {
    const passi = navigazione.passi;
    const passo = passi[navigazione.indice];
    if (!passo) return;
    const distanza = distanzaInMetri(punto, passo.punto);
    if (distanza == null || distanza > NAV_SOGLIA) return;
    if (navigazione.indice < passi.length - 1) {
      navigazione.indice += 1;
      navigazione.arrivato = false;
      navigazione.manovra = 0;
      navigazione.manovraPasso = -1;
    }
  }

  function aggiornaNavigazione(posizione) {
    if (!navigazione.attiva) return;
    const punto = { lat: posizione.coords.latitude, lon: posizione.coords.longitude };
    navigazione.precisione = isFinite(posizione.coords.accuracy) ? Math.round(posizione.coords.accuracy) : null;
    navigazione.ultima = punto;
    posizioneUtente = { lat: punto.lat, lon: punto.lon, ts: Date.now() };
    const marcatore = creaMarkerUtente();
    if (marcatore && mappa) {
      marcatore.setLngLat([punto.lon, punto.lat]).addTo(mappa);
      markerUtenteAggiunto = true;
      const sorgente = mappa.getSource('utente');
      if (sorgente && navigazione.precisione) {
        sorgente.setData({
          type: 'FeatureCollection',
          features: [cerchioPrecisione(punto.lat, punto.lon, Math.max(20, Math.min(navigazione.precisione, 300)))]
        });
      }
    }
    avanzaPassi(punto);
    avvisaDiscesa(punto);
    if (mappa && navigazione.follow) {
      const adesso = Date.now();
      // La mappa si muove solo quando serve: un easeTo a ogni fix GPS
      // renderebbe il trascinamento impossibile.
      if (!navigazione.inquadrato || adesso - navigazione.ultimoVolo > 1200) {
        inquadraNavigazione(punto, posizione.coords);
      }
    }
    disegnaNavigazione();
    aggiornaBusNav();
  }

  // Una fermata prima della discesa: vibrazione breve e testo per chi usa il
  // lettore di schermo. Ripetuta una volta sola per ogni fermata di discesa.
  function avvisaDiscesa(punto) {
    const passo = navigazione.passi[navigazione.indice];
    if (!passo || passo.azione !== 'corsa' || !passo.punto) return;
    const distanza = distanzaInMetri(punto, passo.punto);
    if (distanza == null || distanza > 250) return;
    const chiave = passo.linea + '@' + passo.nome;
    if (navigazione.discesaAvvisata === chiave) return;
    navigazione.discesaAvvisata = chiave;
    const breve = nomeFermataBreve(passo.nome, passo.modo);
    aggiornaShell({ nav: { sotto: 'Scendi alla prossima: ' + breve } });
    if (vocePreferita()) parla(Voce.fraseDiscesa(passo, linguaVoce()));
    if (avvisiVisiviAttivi()) {
      avvisoViaggio('discesa', 'Scendi alla prossima',
        breve + ' · ' + (passo.modo === 'treno' ? 'treno ' : 'bus ') + passo.linea,
        'Resta finché non tocchi «Ho capito».', 'discesa-' + chiave);
      return;
    }
    // Senza la modalità visiva resta la vibrazione breve: è l'unico canale
    // aptico disponibile anche quando lo schermo è in tasca.
    if (navigator.vibrate) {
      try { navigator.vibrate([90, 60, 90]); } catch (errore) { /* niente vibrazione */ }
    }
    // A schermo spento o app in background la vibrazione da sola non basta.
    if (document.hidden && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      void mostraNotifica('Scendi alla prossima',
        breve + ' · ' + (passo.modo === 'treno' ? 'treno ' : 'bus ') + passo.linea,
        '', 'discesa-' + chiave);
    }
  }

  // Al cambio di linea l'avviso arriva quando ci si avvicina alla salita
  // successiva, non quando la corsa precedente è già finita.
  function avvisaCambioLinea(passo, precedente) {
    if (!navigazione.attiva || !passo || passo.azione !== 'corsa') return;
    if (!precedente || precedente.azione !== 'corsa') return;
    if (String(precedente.linea) === String(passo.linea)) return;
    const chiave = navigazione.indice + '@' + passo.linea;
    if (navigazione.cambioAvvisato === chiave) return;
    navigazione.cambioAvvisato = chiave;
    const nome = nomeFermataBreve(passo.nomeSalita || passo.nome, passo.modo);
    const testo = 'Scendi dalla ' + precedente.linea + ' e prendi ' +
      (passo.modo === 'treno' ? 'il treno ' : 'la ') + passo.linea +
      (passo.partenza != null ? ' alle ' + hhmm(passo.partenza) : '') + ' da ' + nome + '.';
    avvisoViaggio('cambio', 'Cambia linea', testo,
      'Resta finché non tocchi «Ho capito».', 'cambio-' + chiave);
  }

  /* ------------------------------------------------------------------ *
   * Segui questo bus: una corsa live BusOne seguita senza percorso completo.
   * Prossima fermata, arrivo previsto e avviso di discesa circa 250 m prima.
   * ------------------------------------------------------------------ */
  const seguiCorsa = {
    attivo: false, linea: '', corsaId: '', indiceSalita: 0, fermataDiscesaId: '', matricola: '',
    avvisata: false, timer: null, corsa: null, veicolo: null,
    oraCercata: '', fermataCercata: '', tentativi: 0, assenze: 0, inCorso: false
  };
  const SEGUI_INTERVALLO_MS = 5000;
  const SEGUI_VUOTO = { attivo: false, linea: '', prossima: '', arrivo: '', scendi: '', scendiArrivo: '', nota: '', avviso: '', fermate: [], mezzo: null };

  function nomeFermataSeguita(id) {
    const idPulito = SeguiBus ? SeguiBus.normalizzaFermata(id) : String(id || '');
    const f = fermataPerId(idPulito) || fermataPerId(id);
    return f ? nomeFermataBreve(f.nome, f.tipo) : String(id || '');
  }

  function testoArrivoSeguito(secondi, adessoSec) {
    if (secondi == null) return 'orario non disponibile';
    const delta = SeguiBus.deltaOrario(secondi, adessoSec);
    return hhmm(secondi) + ' · ' + (delta <= 45 ? 'in arrivo' : 'tra ' + Math.ceil(delta / 60) + ' min');
  }

  function avvisoDiscesaSeguita(nome, distanza) {
    const dettaglio = nome + ' · bus ' + seguiCorsa.linea +
      (distanza != null ? ' · circa ' + metriTesto(distanza) : '');
    const chiave = 'segui-discesa-' + seguiCorsa.corsaId + '-' + seguiCorsa.fermataDiscesaId;
    if (avvisoViaggio('discesa', 'Scendi alla prossima', dettaglio,
      'Resta finché non tocchi «Ho capito».', chiave)) return;
    if (navigator.vibrate) {
      try { navigator.vibrate([90, 60, 90]); } catch (errore) { /* niente vibrazione */ }
    }
    if (document.hidden && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      void mostraNotifica('Scendi alla prossima', dettaglio, '', chiave);
    }
  }

  function aggiornaSeguiCorsa(corsa, veicolo) {
    seguiCorsa.corsa = corsa || null;
    seguiCorsa.veicolo = veicolo || null;
    if (!corsa) return;
    const adessoSec = secondiAdesso();
    const fermate = Array.isArray(corsa.fermate) ? corsa.fermate : [];
    const iNext = SeguiBus.prossimaFermata(corsa, seguiCorsa.indiceSalita, adessoSec);
    const next = iNext >= 0 ? fermate[iNext] : null;
    const prossima = 'Prossima fermata: ' + nomeFermataSeguita(next && next.id);
    const arrivo = testoArrivoSeguito(iNext >= 0 ? SeguiBus.orarioStimato(corsa, iNext) : null, adessoSec);
    let scendi = '';
    let scendiArrivo = '';
    let avviso = '';
    let nota = veicolo ? '' : 'Posizione GPS non disponibile: uso gli orari BusOne.';
    let elenco = [];
    if (seguiCorsa.fermataDiscesaId) {
      scendi = nomeFermataSeguita(seguiCorsa.fermataDiscesaId);
      const iDiscesa = fermate.findIndex((s) => s && SeguiBus.normalizzaFermata(s.id) ===
        SeguiBus.normalizzaFermata(seguiCorsa.fermataDiscesaId));
      const secDiscesa = iDiscesa >= 0 ? SeguiBus.orarioStimato(corsa, iDiscesa) : null;
      scendiArrivo = iDiscesa >= 0 ? testoArrivoSeguito(secDiscesa, adessoSec) : '';
      const f = fermataPerId(seguiCorsa.fermataDiscesaId);
      const distanza = veicolo && f && f.lat != null && f.lon != null
        ? SeguiBus.distanzaMetri({ lat: veicolo.lat, lon: veicolo.lon }, { lat: f.lat, lon: f.lon }) : null;
      const deltaDiscesa = secDiscesa != null ? SeguiBus.deltaOrario(secDiscesa, adessoSec) : null;
      // Con il GPS decide la distanza (circa 250 m); senza GPS l'orario BusOne.
      const pronto = distanza != null
        ? SeguiBus.deveAvvisare(distanza)
        : (deltaDiscesa != null && deltaDiscesa <= 60);
      if (pronto && !seguiCorsa.avvisata) {
        seguiCorsa.avvisata = true;
        avvisoDiscesaSeguita(scendi, distanza);
      }
      if (seguiCorsa.avvisata) avviso = 'Scendi alla prossima: ' + scendi;
      if (iDiscesa >= 0 && iDiscesa < iNext) nota = 'Il bus ha superato la fermata scelta.';
    }
    elenco = SeguiBus.fermateDopo(corsa, seguiCorsa.indiceSalita)
      .map((voce) => ({ id: voce.id, nome: nomeFermataSeguita(voce.id) }));
    aggiornaShell({ seguiBus: {
      attivo: true,
      linea: String(seguiCorsa.linea || corsa.linea || ''),
      prossima: prossima,
      arrivo: arrivo,
      scendi: scendi,
      scendiArrivo: scendiArrivo,
      nota: nota,
      avviso: avviso,
      fermate: elenco,
      mezzo: mezzoDaMatricola(seguiCorsa.matricola, veicolo && veicolo.id)
    } });
  }

  function fermaTimerSegui() {
    if (seguiCorsa.timer) { clearTimeout(seguiCorsa.timer); seguiCorsa.timer = null; }
  }

  function fermaSeguiBus() {
    const era = seguiCorsa.attivo;
    fermaTimerSegui();
    Object.assign(seguiCorsa, {
      attivo: false, linea: '', corsaId: '', indiceSalita: 0, fermataDiscesaId: '', matricola: '',
      avvisata: false, timer: null, corsa: null, veicolo: null,
      oraCercata: '', fermataCercata: '', tentativi: 0, assenze: 0, inCorso: false
    });
    if (era) aggiornaShell({ seguiBus: SEGUI_VUOTO });
  }

  function scegliDiscesaSeguita(id) {
    if (!seguiCorsa.attivo || !id) return;
    seguiCorsa.fermataDiscesaId = String(id);
    seguiCorsa.avvisata = false;
    delete navigazione.avvisiFatti['segui-discesa-' + seguiCorsa.corsaId + '-' + seguiCorsa.fermataDiscesaId];
    if (seguiCorsa.corsa) aggiornaSeguiCorsa(seguiCorsa.corsa, seguiCorsa.veicolo);
  }

  function cambiaFermataSeguita() {
    if (!seguiCorsa.attivo) return;
    seguiCorsa.fermataDiscesaId = '';
    seguiCorsa.avvisata = false;
    if (seguiCorsa.corsa) aggiornaSeguiCorsa(seguiCorsa.corsa, seguiCorsa.veicolo);
  }

  async function aggiornaSeguiBus() {
    if (!seguiCorsa.attivo || seguiCorsa.inCorso) return;
    if (typeof BusOne === 'undefined' || typeof BusOne.prepara !== 'function') return;
    seguiCorsa.inCorso = true;
    let dati = null;
    try { dati = await BusOne.prepara(); } catch (errore) { dati = null; }
    seguiCorsa.inCorso = false;
    if (!seguiCorsa.attivo || !dati) return;
    let corsa = null;
    if (seguiCorsa.corsaId) {
      corsa = (dati.corse || []).find((voce) => voce && String(voce.id) === seguiCorsa.corsaId) || null;
      if (!corsa || corsa.cancellata) {
        seguiCorsa.assenze += (corsa && corsa.cancellata) ? 3 : 1;
        if (seguiCorsa.assenze >= 3) {
          fermaSeguiBus();
          mostraToast('Il bus seguito non è più in servizio');
        }
        return;
      }
      seguiCorsa.assenze = 0;
    } else {
      const trovato = SeguiBus.trovaCorsa(dati, {
        linea: seguiCorsa.linea, fermataId: seguiCorsa.fermataCercata,
        ora: seguiCorsa.oraCercata, adessoMs: Tempo.adesso()
      });
      if (!trovato) {
        seguiCorsa.tentativi += 1;
        if (seguiCorsa.tentativi >= 6) {
          fermaSeguiBus();
          mostraToast('Nessun bus live da seguire su questa corsa');
        }
        return;
      }
      corsa = trovato.corsa;
      seguiCorsa.corsaId = String(corsa.id);
      seguiCorsa.linea = String(corsa.linea || seguiCorsa.linea || '');
      seguiCorsa.indiceSalita = trovato.indice;
    }
    const veicolo = (dati.veicoli || []).find((voce) => voce && voce.tripId != null &&
      String(voce.tripId) === seguiCorsa.corsaId && SeguiBus.veicoloFresco(voce, Tempo.adesso())) || null;
    aggiornaSeguiCorsa(corsa, veicolo);
  }

  function avviaTimerSegui() {
    fermaTimerSegui();
    seguiCorsa.timer = setTimeout(() => {
      seguiCorsa.timer = null;
      if (!seguiCorsa.attivo) return;
      if (typeof document === 'undefined' || document.visibilityState !== 'hidden') void aggiornaSeguiBus();
      avviaTimerSegui();
    }, SEGUI_INTERVALLO_MS);
  }

  async function avviaSeguiBus(linea, ora, fermataId, matricola) {
    if (!SeguiBus || typeof BusOne === 'undefined' || typeof BusOne.prepara !== 'function') {
      mostraToast('Posizioni live dei bus non disponibili');
      return;
    }
    const fermata = fermataPerId(fermataId) || fermataLive();
    if (!fermata) { mostraToast('Scegli una fermata da seguire'); return; }
    fermaSeguiBus();
    seguiCorsa.attivo = true;
    seguiCorsa.linea = String(linea || '');
    seguiCorsa.oraCercata = ora || '';
    seguiCorsa.fermataCercata = fermata.id;
    seguiCorsa.matricola = matricola || '';
    aggiornaShell({ seguiBus: Object.assign({}, SEGUI_VUOTO, {
      attivo: true, linea: String(linea || ''), prossima: 'Cerco il bus…'
    }) });
    await aggiornaSeguiBus();
    if (seguiCorsa.attivo) avviaTimerSegui();
  }

  function minutiAllaPartenza(tappa) {
    if (!tappa || tappa.partenza == null) return null;
    let secondi = Number(tappa.partenza) - secondiAdesso();
    if (secondi < -12 * 3600) secondi += 24 * 3600;
    return secondi / 60;
  }

  // Entro dieci minuti dalla partenza il feed dovrebbe avere una previsione:
  // se la fermata è ancora NO_DATA si mostra l'attesa, non una stima live.
  const LEAD_ATTESA_LIVE_MIN = 10;
  function finestraAttesaLive(tappa) {
    const minuti = minutiAllaPartenza(tappa);
    return minuti != null && minuti <= LEAD_ATTESA_LIVE_MIN && minuti >= -10;
  }

  function tappaCorrenteNavigazione() {
    if (!routing.esito || !Array.isArray(routing.esito.tappe)) return null;
    for (let i = navigazione.indice; i < navigazione.passi.length; i += 1) {
      const passo = navigazione.passi[i];
      if (passo && passo.azione === 'corsa' && passo.tappaIndice != null) {
        return routing.esito.tappe[passo.tappaIndice] || null;
      }
    }
    return null;
  }

  function origineReroute(tappa) {
    const corrente = tappaCorrenteNavigazione();
    const sullaCorsa = !!(tappa && corrente && tappa === corrente);
    if (sullaCorsa && posizioneUtente) {
      return { id: 'posizione', nome: 'La tua posizione', tipo: 'entrambi',
        lat: posizioneUtente.lat, lon: posizioneUtente.lon };
    }
    if (tappa && tappa.da) {
      const fermata = fermataPerId(tappa.da);
      if (fermata) return fermata;
    }
    if (posizioneUtente) {
      return { id: 'posizione', nome: 'La tua posizione', tipo: 'entrambi',
        lat: posizioneUtente.lat, lon: posizioneUtente.lon };
    }
    return sel.partenza;
  }

  function disturboPercorso() {
    if (!Avvisi || !avvisiStato.dati || !routing.esito) return null;
    const tappe = routing.esito.tappe || [];
    const linee = tappe.map((tappa) => String(tappa.linea));
    const fermate = [];
    tappe.forEach((tappa) => {
      if (tappa.da) fermate.push(String(tappa.da));
      if (tappa.a) fermate.push(String(tappa.a));
    });
    const attivi = Avvisi.attivi(avvisiStato.dati);
    return attivi.filter((avviso) => {
      if (avviso.gravita !== 'alta') return false;
      const testo = String(avviso.titolo || '') + ' ' + String(avviso.testo || '');
      if (!/chius|sospes|soppress|non effettuat|deviat/i.test(testo)) return false;
      const fermataColpita = (avviso.fermate || []).some((id) => fermate.indexOf(String(id)) !== -1);
      const lineaColpita = (avviso.linee || []).some((linea) =>
        linee.some((nostra) => Avvisi.coincideLinea(linea, nostra)));
      return fermataColpita || lineaColpita;
    })[0] || null;
  }

  // Rileva un solo evento per volta. Il cambio perso ha la precedenza perché
  // è già un fatto misurato; poi la cancellazione, la chiusura e il ritardo.
  function rilevaEventoReroute() {
    if (!routing.esito || !Array.isArray(routing.esito.tappe)) return null;
    const tappe = routing.esito.tappe;
    const info = ritardiPercorso();
    if (info && info.cambioPerso && info.cambioDa) {
      const tappaPersa = tappe.filter((tappa) => String(tappa.linea) === String(info.lineaPersa))[0];
      const origine = fermataPerId(info.cambioDa);
      if (origine) {
        return {
          tipo: 'cambio',
          chiave: 'cambio-perso-' + info.lineaPersa + '-' + (tappaPersa ? tappaPersa.partenza : ''),
          titolo: 'Cambio perso',
          testo: 'La coincidenza per la ' + info.lineaPersa + ' non ti aspetta con il ritardo attuale.',
          origine: origine,
          vietate: [info.lineaPersa],
          escludi: []
        };
      }
    }
    const corrente = tappaCorrenteNavigazione();
    for (let indice = 0; indice < tappe.length; indice += 1) {
      const tappa = tappe[indice];
      if (!tappa || (!tappa.cancellataLive && !tappa.mancanteLive)) continue;
      // Per un bus la sparizione vale solo vicino alla partenza: lontano nel
      // tempo può essere solo un feed che non lo elenca ancora.
      const esplicita = !!tappa.cancellataLive;
      const allaPartenza = minutiAllaPartenza(tappa);
      if (!esplicita && allaPartenza != null && (allaPartenza > 45 || allaPartenza < -10)) continue;
      // Una cancellazione esplicita su una gamba già passata non serve più,
      // a meno che sia proprio la corsa su cui siamo.
      if (esplicita && tappa !== corrente && allaPartenza != null && allaPartenza < -10) continue;
      const origine = origineReroute(tappa);
      if (!origine) continue;
      return {
        tipo: 'cancellata',
        chiave: 'cancellata-' + indice + '-' + tappa.linea + '-' + tappa.partenza,
        titolo: esplicita ? 'Corsa cancellata' : 'Corsa non disponibile',
        testo: 'La ' + tappa.linea + ' delle ' + hhmm(tappa.partenza) +
          (esplicita ? ' è cancellata.' : ' non risulta più in servizio.'),
        origine: origine,
        vietate: [tappa.linea],
        escludi: []
      };
    }
    const prima = tappe[0];
    if (prima && corrente === prima && prima.tipo !== 1 && prima.tipo !== 2 &&
        livePercorso.stato === 'nessuna-corsa' && livePercorso.mancanteDa &&
        Date.now() - livePercorso.mancanteDa >= 45000 &&
        minutiAllaPartenza(prima) <= 45 && minutiAllaPartenza(prima) >= -10) {
      const origine = origineReroute(prima);
      if (origine) {
        return {
          tipo: 'cancellata',
          chiave: 'mancante-' + prima.linea + '-' + prima.partenza,
          titolo: 'Corsa non disponibile',
          testo: 'La ' + prima.linea + ' delle ' + hhmm(prima.partenza) + ' non risulta più in servizio.',
          origine: origine,
          vietate: [prima.linea],
          escludi: []
        };
      }
    }
    const disturbo = disturboPercorso();
    if (disturbo) {
      const tappa = tappe.filter((voce) =>
        (disturbo.fermate || []).indexOf(String(voce.da)) !== -1 ||
        (disturbo.fermate || []).indexOf(String(voce.a)) !== -1)[0] || tappe[0];
      const origine = origineReroute(tappa);
      if (origine) {
        const fermataChiusa = (disturbo.fermate || []).filter((id) =>
          tappe.some((voce) => String(voce.da) === String(id) || String(voce.a) === String(id)))[0];
        const nome = fermataChiusa ? nomeLuogo(fermataPerId(fermataChiusa)) : '';
        return {
          tipo: 'chiusura',
          chiave: 'disturbo-' + disturbo.id,
          titolo: fermataChiusa ? 'Fermata chiusa' : 'Linea interrotta',
          testo: fermataChiusa
            ? 'La fermata ' + nome + ' è chiusa o non servita.'
            : 'La linea ' + (disturbo.linee || []).join(', ') + ' è sospesa o deviata.',
          origine: origine,
          vietate: disturbo.linee || [],
          escludi: disturbo.fermate || []
        };
      }
    }
    // Anche un ritardo grave su una gamba intermedia merita l'avviso, non solo
    // l'ultima: si guardano le corse non ancora concluse.
    const indiceCorrente = corrente ? tappe.indexOf(corrente) : -1;
    if (indiceCorrente >= 0 && liveTappe.esito === routing.esito) {
      let grave = null;
      tappe.forEach((tappa, indice) => {
        if (indice < indiceCorrente) return;
        const valore = (liveTappe.valori || [])[indice];
        if (valore != null && valore >= 600 && (!grave || valore > grave.ritardo)) {
          grave = { tappa: tappa, ritardo: valore };
        }
      });
      if (grave) {
        return {
          tipo: 'ritardo',
          chiave: 'ritardo-grave',
          titolo: 'Ritardo grave',
          testo: 'La ' + grave.tappa.linea + ' accumula ' + Math.round(grave.ritardo / 60) + ' minuti di ritardo.',
          soloAvviso: true
        };
      }
    }
    if (info && info.ultimo >= 600) {
      const ultima = tappe[tappe.length - 1];
      return {
        tipo: 'ritardo',
        chiave: 'ritardo-grave',
        titolo: 'Ritardo grave',
        testo: 'L\'arrivo è previsto con ' + Math.round(info.ultimo / 60) + ' minuti di ritardo.',
        soloAvviso: true
      };
    }
    if (livePercorso.stato === 'ok' && livePercorso.ritardo >= 600 && prima && corrente === prima) {
      return {
        tipo: 'ritardo',
        chiave: 'ritardo-grave',
        titolo: 'Ritardo grave',
        testo: 'La ' + prima.linea + ' accumula ' + Math.round(livePercorso.ritardo / 60) + ' minuti di ritardo.',
        soloAvviso: true
      };
    }
    return null;
  }

  async function calcolaAlternativaReroute(evento) {
    if (!evento || !evento.origine || !sel.destinazione) return null;
    if (typeof TPERRouting === 'undefined') return null;
    try {
      if (typeof TPERRouting.disponibile === 'function' && !TPERRouting.disponibile()) await caricaOrari();
      const da = candidatiPercorso(evento.origine);
      const a = routing.candidatiDestinazione || candidatiPercorso(sel.destinazione);
      if (!da.length || !a.length) return null;
      const opzioni = Object.assign({
        maxCambi: maxCambiPreferito(),
        camminoMax: camminata * 60,
        vietate: evento.vietate || []
      }, opzioniFermate());
      if (evento.escludi && evento.escludi.length) {
        opzioni.escludiFermate = (opzioni.escludiFermate || []).concat(evento.escludi);
      }
      const esito = TPERRouting.calcola(da, a, new Date(), opzioni);
      if (!esito || esito.errore || !Array.isArray(esito.tappe) || !esito.tappe.length) return null;
      // Se il motore ha ancora in cache la linea appena cancellata, la scarta:
      // meglio nessuna proposta che una proposta inutilizzabile.
      if ((evento.vietate || []).some((linea) =>
        esito.tappe.some((tappa) => String(tappa.linea) === String(linea)))) return null;
      const arrivo = esito.arrivo + (esito.camminoFinale || 0);
      const arrivoAttuale = routing.esito ? routing.esito.arrivo + (routing.esito.camminoFinale || 0) : null;
      if (arrivoAttuale != null && arrivo - arrivoAttuale > 1800) return null;
      return esito;
    } catch (errore) {
      return null;
    }
  }

  function testoAlternativaReroute(esito) {
    const prima = esito && esito.tappe && esito.tappe[0];
    if (!prima) return '';
    const linea = String(prima.linea);
    const mezzo = prima.tipo === 1 || prima.tipo === 2 ? 'il treno '
      : (linea.toUpperCase() === 'MEX' ? 'il people mover ' : 'la ');
    const da = prima.da ? nomeLuogo(fermataPerId(prima.da)) : '';
    const arrivo = esito.arrivo + (esito.camminoFinale || 0);
    const arrivoAttuale = routing.esito ? routing.esito.arrivo + (routing.esito.camminoFinale || 0) : null;
    let confronto = 'arrivi alle ' + hhmm(arrivo);
    if (arrivoAttuale != null) {
      const delta = arrivo - arrivoAttuale;
      if (delta <= -60) confronto = 'arrivi ' + Math.abs(Math.round(delta / 60)) + ' min prima';
      else if (delta < 60) confronto = 'arrivi allo stesso orario';
      else confronto = 'arrivi ' + Utilita.durata(Math.round(delta / 60)) + ' dopo';
    }
    const attesa = minutiAllaPartenza(prima);
    const quando = attesa != null && attesa >= 1 && attesa <= 30
      ? 'tra ' + Math.max(1, Math.round(attesa)) + ' min'
      : 'alle ' + hhmm(prima.partenza);
    return 'Prendi ' + mezzo + linea + ' ' + quando +
      (da ? ' da ' + da : '') + ': ' + confronto + '.';
  }

  function mostraReroute() {
    const proposta = reroute.proposto;
    if (!proposta) return;
    aggiornaShell({ nav: { reroute: {
      visibile: true,
      motivo: proposta.evento.titolo + ': ' + proposta.evento.testo,
      dettaglio: proposta.dettaglio
    } } });
  }

  function nascondiReroute() {
    aggiornaShell({ nav: { reroute: { visibile: false } } });
  }

  function eventoPushNormalizzato(dati) {
    if (!Migliorie) return dati || null;
    return Migliorie.eventoDaPayload(dati || {});
  }

  function pulisciQueryEvento() {
    if (!window.history || !history.replaceState) return;
    const url = new URL(location.href);
    ['evento', 'sessione', 'tipo', 'titolo', 'testo', 'corpo', 'nota', 'linea', 'prossimaLinea', 'fermata', 'indice', 'alternativa']
      .forEach((chiave) => url.searchParams.delete(chiave));
    history.replaceState(history.state, '', url.pathname + (url.search ? url.search : '') + url.hash);
  }

  // Il tocco su una notifica del Worker porta qui: se riguarda un cambio o una
  // cancellazione si ricostruisce una sola alternativa con la stessa card del
  // reroute locale; gli altri avvisi restano avvisi persistenti.
  async function elaboraEventoPushInAttesa() {
    const evento = eventoPushInAttesa;
    if (!evento || !evento.evento || !Migliorie) return;
    if (routing.stato !== 'ok' || !routing.esito || !sel.destinazione || reroute.calcolo) {
      // La notifica può arrivare prima che percorso e sessione siano pronti:
      // riprova per qualche secondo invece di perdere il tocco.
      if (eventoPushTentativi < 5) {
        eventoPushTentativi += 1;
        setTimeout(elaboraEventoPushInAttesa, 2000);
      }
      return;
    }
    eventoPushTentativi = 0;
    eventoPushInAttesa = null;
    const guardia = leggiJSON(K_GUARDIA);
    const sessione = Migliorie.eventoDellaSessione(evento, guardia);
    if (!sessione.valido) {
      mostraAvvisoVisivo({
        tipo: 'info',
        titolo: evento.titolo || 'Avviso di viaggio',
        testo: evento.testo || 'Questo avviso riguarda un altro viaggio.',
        nota: 'Aggiorna il percorso per vedere le alternative di adesso.',
        chiave: 'push-sessione-' + evento.evento
      });
      pulisciQueryEvento();
      return;
    }
    const tappe = routing.esito.tappe || [];
    const indice = Number.isInteger(evento.indice) && evento.indice >= 0 && evento.indice < tappe.length
      ? evento.indice
      : tappe.findIndex((tappa) => String(tappa.linea) === String(evento.linea));
    const tappa = indice >= 0 ? tappe[indice] : null;
    const tipoTesto = String(evento.tipo || '') + ' ' + String(evento.titolo || '') + ' ' + String(evento.testo || '');
    const eCancellazione = /guardia-cancell|cancell|non disponibile|non parte/i.test(tipoTesto);
    const eCambio = /guardia-cambio|cambio/i.test(tipoTesto);
    if ((eCancellazione || eCambio) && tappa) {
      const origine = eCambio ? (fermataPerId(tappa.a) || origineReroute(tappa)) : origineReroute(tappa);
      const vietate = [];
      if (eCancellazione && evento.linea) vietate.push(evento.linea);
      if (eCambio) {
        const successiva = tappe[indice + 1];
        const lineaDaEvitare = evento.prossimaLinea || (successiva && successiva.linea);
        if (lineaDaEvitare) vietate.push(lineaDaEvitare);
      }
      const eventoReroute = {
        tipo: eCambio ? 'cambio' : 'cancellata',
        chiave: 'push:' + evento.evento,
        titolo: evento.titolo || (eCambio ? 'Cambio a rischio' : 'Corsa cancellata'),
        testo: evento.testo || 'Il viaggio salvato non è più percorribile.',
        origine: origine || sel.partenza,
        vietate: vietate,
        escludi: []
      };
      if (!reroute.ignorati[eventoReroute.chiave] && eventoReroute.origine) {
        reroute.calcolo = true;
        const esito = await calcolaAlternativaReroute(eventoReroute);
        reroute.calcolo = false;
        if (esito) {
          reroute.proposto = {
            evento: eventoReroute,
            esito: esito,
            dettaglio: testoAlternativaReroute(esito),
            esterno: true
          };
          mostraReroute();
          pulisciQueryEvento();
          return;
        }
      }
      mostraAvvisoVisivo({
        tipo: 'cancellata',
        titolo: evento.titolo || 'Corsa non disponibile',
        testo: evento.testo || 'Nessuna alternativa trovata da questa fermata.',
        nota: 'Il percorso attuale non è cambiato. Ricalcola per cercare un\'altra soluzione.',
        chiave: 'push-senza-alternativa-' + evento.evento
      });
      pulisciQueryEvento();
      return;
    }
    const chiave = 'push:' + evento.evento;
    if (navigazione.avvisiFatti[chiave]) {
      pulisciQueryEvento();
      return;
    }
    navigazione.avvisiFatti[chiave] = true;
    const opzioni = {
      tipo: evento.tipo.indexOf('cambio') >= 0 ? 'cambio' : (evento.tipo.indexOf('ritardo') >= 0 ? 'ritardo' : 'info'),
      titolo: evento.titolo || 'Avviso di viaggio',
      testo: evento.testo || '',
      nota: evento.nota || 'Resta finché non tocchi «Ho capito».',
      chiave: chiave
    };
    if (avvisoVisivoStato.corrente) avvisoVisivoStato.coda.push(opzioni);
    else mostraAvvisoVisivo(opzioni);
    pulisciQueryEvento();
  }

  function riceviEventoPush(dati) {
    const evento = eventoPushNormalizzato(dati);
    if (!evento || !evento.evento) return;
    eventoPushInAttesa = evento;
    eventoPushTentativi = 0;
    if (routing.stato === 'ok') void elaboraEventoPushInAttesa();
    else setTimeout(elaboraEventoPushInAttesa, 2000);
  }

  async   function aggiornaStatoRete() {
    const offline = typeof navigator.onLine === 'boolean' && !navigator.onLine;
    aggiornaShell({ navOffline: offline && navigazione.attiva, barra: { mostraPillola: offline } });
  }

  async function controllaReroute() {
    if (!navigazione.attiva || reroute.calcolo || reroute.proposto) return;
    // In tunnel non si chiede niente e non si dichiara un cambio perso: si
    // riprova al ritorno della rete, con lo stesso percorso salvato.
    if (typeof navigator.onLine === 'boolean' && !navigator.onLine) {
      aggiornaStatoRete();
      return;
    }
    if (routing.stato !== 'ok' || !routing.esito) return;
    try {
      await Promise.all([caricaLivePercorso(true), caricaLiveTappe(true)]);
    } catch (errore) { /* senza rete si resta sul percorso attuale */ }
    if (!navigazione.attiva) return;
    const evento = rilevaEventoReroute();
    if (!evento || reroute.ignorati[evento.chiave]) return;
    if (evento.soloAvviso) {
      avvisoViaggio(evento.tipo, evento.titolo, evento.testo,
        'Resta finché non tocchi «Ho capito».', evento.chiave);
      return;
    }
    avvisoViaggio(evento.tipo, evento.titolo, evento.testo,
      'Resta finché non tocchi «Ho capito».', evento.chiave);
    reroute.calcolo = true;
    const esito = await calcolaAlternativaReroute(evento);
    reroute.calcolo = false;
    if (!navigazione.attiva || !esito) return;
    const dettaglio = testoAlternativaReroute(esito);
    if (!dettaglio) return;
    reroute.proposto = { evento: evento, esito: esito, dettaglio: dettaglio };
    mostraReroute();
  }

  function avviaControlloReroute() {
    fermaControlloReroute();
    timerReroute = setInterval(() => { void controllaReroute(); }, 45000);
    timerReroutePrimo = setTimeout(() => { void controllaReroute(); }, 12000);
  }

  function fermaControlloReroute() {
    if (timerReroute) { clearInterval(timerReroute); timerReroute = null; }
    if (timerReroutePrimo) { clearTimeout(timerReroutePrimo); timerReroutePrimo = null; }
  }

  function accettaReroute() {
    const proposta = reroute.proposto;
    if (!proposta) return;
    const origine = proposta.evento.origine;
    if (!origine) return;
    if (navigazione.attiva) fermaNavigazione(true);
    sel.partenza = origine;
    impostaInput('partenza');
    aggiornaMarker();
    salvaTratta();
    routing.giorno = oggiISO();
    routing.orario = oraAdesso();
    routing.adesso = true;
    routing.modo = 'partenza';
    salvaQuando();
    routing.stato = 'ok';
    routing.esito = proposta.esito;
    routing.opzioni = [proposta.esito];
    routing.aperto = 0;
    routing.errore = null;
    routing.chiave = sel.partenza.id + '|' + sel.destinazione.id + '|' + routing.giorno + '|' + routing.orario + '|' + routing.modo;
    routing.suggerimento = null;
    routing.avvisoRitardo = '';
    routing.recupero = null;
    routing.recuperoChiave = null;
    routing.recuperoCaricamento = false;
    liveTappe.chiave = null;
    liveTappe.valori = [];
    liveTappe.esito = null;
    reroute.proposto = null;
    nascondiReroute();
    renderPercorso();
    disegnaPercorso();
    avviaNavigazione();
    mostraToast('Nuovo percorso attivo');
  }

  function ignoraReroute() {
    const proposta = reroute.proposto;
    if (!proposta) return;
    reroute.ignorati[proposta.evento.chiave] = true;
    reroute.proposto = null;
    nascondiReroute();
    mostraToast('Percorso invariato');
  }

  function erroreNavigazione(errore) {
    if (!navigazione.attiva) return;
    // Permesso negato (codice 1): senza posizione la navigazione non ha senso.
    if (errore && errore.code === 1) {
      fermaNavigazione(true);
      mostraToast('Posizione negata: consenti l\'accesso per navigare');
      return;
    }
    aggiornaShell({ nav: { sotto: 'Cerco di nuovo la posizione…' } });
  }

  function avviaNavigazione() {
    if (navigazione.attiva) return;
    if (!sel.partenza || !sel.destinazione) {
      mostraToast('Scegli partenza e destinazione per avviare la navigazione');
      return;
    }
    if (!navigator.geolocation) {
      mostraToast('Geolocalizzazione non supportata da questo browser');
      return;
    }
    const passi = passiNavigazione();
    if (!passi.length) {
      mostraToast('Nessun percorso da seguire: ricalcola il viaggio');
      return;
    }
    if (seguiCorsa.attivo) fermaSeguiBus();
    navigazione.attiva = true;
    aggiornaShell({ riprendiNav: false });
    navigazione.passi = passi;
    navigazione.indice = 0;
    navigazione.manovra = 0;
    navigazione.manovraPasso = -1;
    voceNavigazione.ultimo = null;
    // Navigazione nuova, avviso nuovo: anche se la fermata di discesa è la
    // stessa del viaggio precedente, la vibrazione deve rifarsi sentire.
    navigazione.discesaAvvisata = null;
    navigazione.cambioAvvisato = null;
    navigazione.avvisiFatti = {};
    reroute.proposto = null;
    reroute.ignorati = {};
    reroute.calcolo = false;
    chiudiAvvisoVisivo(true);
    nascondiReroute();
    navigazione.follow = true;
    navigazione.inquadrato = false;
    // Se il GPS ha già un fix si parte da lì, senza aspettare il primo
    // aggiornamento per vedere la mappa centrata e la distanza giusta.
    navigazione.ultima = posizioneUtente ? { lat: posizioneUtente.lat, lon: posizioneUtente.lon } : null;
    navigazione.ultimoVolo = 0;
    navigazione.arrivato = false;
    navigazione.feedbackMostrato = false;
    navigazione.arrivo = arrivoPrevisto(passi);
    if (routing.esito) annotaAccessibilitaPercorso(routing.esito);
    chiudiOverlay();
    chiudiFeedbackViaggio();
    aggiornaShell({ bodyClassi: { inNavigazione: true } });
    impostaContesto('navigazione');
    // La scheda è nascosta: FAB, sfumatura e attribution seguono il pannello.
    aggiornaShell({ hSheet: '128px', nav: { visibile: true, fondo: true } });
    aggiornaControlliVoce();
    aggiornaNavFollow();
    disegnaNavigazione();
    if (navigazione.ultima) inquadraNavigazione(navigazione.ultima, null);
    aggiornaVisibilitaFermate();
    accendiSveglia();
    navigazione.watchId = navigator.geolocation.watchPosition(aggiornaNavigazione, erroreNavigazione, {
      enableHighAccuracy: true, timeout: 15000, maximumAge: 2000
    });
    avviaControlloReroute();
    aggiornaStatoRete();
    mostraInvitoAvvisi();
  }

  // L'invito arriva dove serve davvero: all'avvio della prima navigazione,
  // non all'apertura dell'app. «Non ora» non lo ripete.
  function mostraInvitoAvvisi() {
    if (avvisiVisiviAttivi() || leggi(K_INVITO_AVVISI) === '1') return;
    aggiornaShell({ invitoAvvisi: true });
  }

  function chiudiInvitoAvvisi(perSempre) {
    aggiornaShell({ invitoAvvisi: false });
    if (perSempre) scrivi(K_INVITO_AVVISI, '1');
  }

  function provaAvviso() {
    const prova = {
      tipo: 'prova',
      titolo: 'Prova avviso',
      testo: 'Se vedi questo banner e senti la vibrazione, gli avvisi di viaggio funzionano.',
      nota: 'Questa è solo una prova: non cambia il percorso.',
      chiave: 'prova-' + Date.now()
    };
    if (avvisoVisivoStato.corrente) avvisoVisivoStato.coda.push(prova);
    else mostraAvvisoVisivo(prova);
    chiudiInvitoAvvisi(true);
  }

  function fermaNavigazione(silenzioso) {
    if (!navigazione.attiva) return;
    navigazione.attiva = false;
    spegniSveglia();
    if (navigazione.watchId != null) {
      try { navigator.geolocation.clearWatch(navigazione.watchId); } catch (e) { /* già fermo */ }
      navigazione.watchId = null;
    }
    if (markerUtente) {
      markerUtente.remove();
      markerUtente = null;
    }
    navigazione.passi = [];
    navigazione.indice = 0;
    navigazione.manovra = 0;
    navigazione.manovraPasso = -1;
    navigazione.discesaAvvisata = null;
    navigazione.cambioAvvisato = null;
    fermaControlloReroute();
    reroute.proposto = null;
    reroute.calcolo = false;
    nascondiReroute();
    chiudiAvvisoVisivo(true);
    chiudiFeedbackViaggio();
    mostraAzioneAccessibile(false);
    const nodoOstacoloNav = $('nav-ostacolo');
    if (nodoOstacoloNav) nodoOstacoloNav.hidden = true;
    spegniVoce();
    navigazione.arrivato = false;
    navigazione.inquadrato = false;
    aggiornaShell({
      bodyClassi: { inNavigazione: false },
      navOffline: false,
      nav: {
        visibile: false,
        fondo: false,
        conBus: false,
        bus: { visibile: false, testo: '' },
        conCantiere: false,
        cantiere: { visibile: false, testo: '' },
        conAccessibilita: false,
        accessibilita: { visibile: false, testo: '' },
        reroute: { visibile: false }
      }
    });
    impostaContesto(sel.partenza && sel.destinazione ? 'viaggio' : 'ricerca');
    if (busNavMarker) { try { busNavMarker.remove(); } catch (errore) { /* già rimosso */ } busNavMarker = null; }
    try { localStorage.removeItem(K_NAV); } catch (errore) { /* storage negato */ }
    segmentiProgresso();
    // La mappa torna piana e a nord: inclinazione e rotazione erano solo per
    // la guida. Anche il 3D manuale si spegne, così i gesti tornano quelli
    // normali e la bussola non resta accesa.
    mappa3d = false;
    if (mappa && mappa.dragRotate) mappa.dragRotate.disable();
    if (mappa && mappa.touchZoomRotate) mappa.touchZoomRotate.disableRotation();
    if (mappa) mappa.easeTo({ bearing: 0, pitch: 0, duration: durataMovimento(400) });
    aggiornaStato3D();
    impostaSheet(statoSheet);
    aggiornaVisibilitaFermate();
    if (!silenzioso) mostraToast('Navigazione terminata');
  }

  /* ------------------------------------------------------------------ *
   * Ricerca e selettore fermate
   * ------------------------------------------------------------------ */
  // Il motivo per cui una fermata è suggerita: "a 200 m da te". Un
  // suggerimento senza spiegazione è solo una lista più lunga.
  function motivoVoce(f, titolo, indice) {
    if (titolo === 'Vicine a te' && posizioneUtente) {
      return 'a ' + metriTesto(distanzaMetri(posizioneUtente, f)) + ' da te';
    }
    if (titolo === 'Vicine alla partenza' && sel.partenza) {
      return 'a ' + metriTesto(distanzaMetri(sel.partenza, f)) + ' dalla partenza';
    }
    return '';
  }

  // Il comune davanti al nome è lo stesso per metà lista e mangia lo spazio
  // utile: si toglie dal nome della maggioranza dei risultati, e resta intero
  // sulle righe di comuni diversi, che altrimenti non si distinguerebbero.
  function prefissoComune(nome) {
    const i = String(nome).indexOf(' - ');
    return i > 0 ? String(nome).slice(0, i) : '';
  }

  // Il nome completo del dataset è «Comune - Nome della fermata»: per le
  // fermate bus in elenco interessa solo la parte specifica, mentre il comune
  // resta nel dettaglio. Per le stazioni il nome davanti è parte del nome
  // (Casteldebole - Stazione), quindi si tiene tutto.
  function nomeFermataBreve(nome, tipo) {
    const testo = String(nome || '');
    // Il tipo manca nei passi a piedi e nei vecchi salvataggi: il suffisso
    // «- Stazione» basta a riconoscere una stazione anche in quei casi.
    if (tipo === 'treno' || tipo === 'entrambi' || /\s-\sStazione\s*$/i.test(testo)) return testo;
    const i = testo.indexOf(' - ');
    return i > 0 ? testo.slice(i + 3) : testo;
  }

  function dettaglioFermata(f) {
    if (!f || eIndirizzo(f)) return f ? (f.indirizzo || '') : '';
    return [prefissoComune(f.nome), f.indirizzo].filter(Boolean).join(' · ');
  }

  function nomeLuogo(luogo) {
    if (!luogo) return '';
    return eIndirizzo(luogo) ? luogo.nome : nomeFermataBreve(luogo.nome, luogo.tipo);
  }

  function nomiCompatti(items) {
    const mappa = new Map();
    items.forEach((f) => mappa.set(f.id, nomeFermataBreve(f.nome, f.tipo)));
    return mappa;
  }

  function gruppiSuggerimenti(campo) {
    const gruppi = [];
    const usate = senzaOmonimi(recenti());
    if (usate.length) gruppi.push({ titolo: 'Recenti', items: usate });
    let vicine = [];
    if (campo === 'destinazione' && sel.partenza && sel.partenza.lat != null) {
      vicine = fermateVicine(sel.partenza.lat, sel.partenza.lon, 6, sel.partenza.id);
    } else if (posizioneUtente) {
      vicine = fermateVicine(posizioneUtente.lat, posizioneUtente.lon, 6);
    }
    vicine = senzaOmonimi(vicine);
    if (vicine.length) {
      gruppi.push({ titolo: campo === 'destinazione' && sel.partenza ? 'Vicine alla partenza' : 'Vicine a te', items: vicine });
    }
    if (!gruppi.length) gruppi.push({ titolo: 'Fermate principali', items: senzaOmonimi(fermatePrincipali()) });
    return gruppi;
  }

  function gruppiFermate(query, campo) {
    const risultati = senzaOmonimi(cercaFermate(query));
    const centro = centroRicerca(campo);
    if (centro && risultati.length) {
      const espanso = Utilita.espandi ? Utilita.espandi(query) : query;
      const q = normalizza(espanso);
      // Il dataset antepone il comune ("Porretta Terme - Berzantina"): per la
      // ricerca conta il nome breve, altrimenti ogni fermata del comune
      // sembrerebbe cercata per nome. Il nome completo vale solo se coincide.
      const prefisso = (f) => normalizza(nomeLuogo(f)).indexOf(q) === 0 ||
        normalizza(f.nome) === q;
      const vicini = risultati
        .map((f) => ({ f: f, d: distanzaMetri(centro, f), prima: prefisso(f) }))
        // Le fermate che contengono la parola ma stanno dall'altra parte della
        // regione non aiutano: restano solo quelle vicine, mentre una fermata
        // cercata per nome resta trovabile anche se è lontana.
        .filter((voce) => voce.prima || voce.d <= 25000)
        .sort((a, b) => (Number(b.prima) - Number(a.prima)) || a.d - b.d)
        .slice(0, 6)
        .map((voce) => voce.f);
      return vicini.length ? [{ titolo: 'Fermate', items: vicini }] : [];
    }
    return risultati.length ? [{ titolo: 'Fermate', items: risultati }] : [];
  }

  /* --- Luoghi e indirizzi: pertinenza e vicinanza -------------------
   * Nominatim non ha un "vicino a me": si cerca prima in un riquadro
   * attorno alla partenza, al GPS o al centro della mappa e, solo se non
   * trova nulla, si allarga all'area servita dal bacino TPER. Così
   * "farmacia" restituisce le farmacie vicine, mentre "Porretta Terme"
   * continua a funzionare anche cercando da Bologna. I risultati vengono
   * poi riordinati per corrispondenza e distanza, non nell'ordine grezzo
   * del servizio.
   */
  function normalizzaRicerca(testo) {
    return normalizza(testo).replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function centroRicerca(campo) {
    if (campo === 'destinazione' && sel.partenza && sel.partenza.lat != null && sel.partenza.lon != null) {
      return { lat: sel.partenza.lat, lon: sel.partenza.lon };
    }
    if (posizioneUtente && posizioneUtente.lat != null && posizioneUtente.lon != null &&
        (!posizioneUtente.ts || Date.now() - posizioneUtente.ts < 10 * 60 * 1000)) {
      return { lat: posizioneUtente.lat, lon: posizioneUtente.lon };
    }
    if (mappa && typeof mappa.getCenter === 'function') {
      const centro = mappa.getCenter();
      if (centro && isFinite(centro.lat) && isFinite(centro.lng)) {
        return { lat: centro.lat, lon: centro.lng };
      }
    }
    return null;
  }

  function viewboxLocale(centro) {
    const lat = 0.09;
    const lon = 0.12;
    return [centro.lon - lon, centro.lat + lat, centro.lon + lon, centro.lat - lat].join(',');
  }

  // Pertinenza testuale (nome, indirizzo, categoria) + vicinanza. Un nome
  // esatto batte un risultato generico lontano; a parità, vince il più vicino.
  function punteggioLuogo(luogo, queryNorm, centro) {
    const nome = normalizzaRicerca(luogo.nome);
    const contesto = normalizzaRicerca(luogo.indirizzo);
    const categoria = normalizzaRicerca(luogo.categoria);
    const testo = nome + ' ' + contesto + ' ' + categoria;
    let punteggio = 0;
    if (categoria === queryNorm) {
      // Ricerca per categoria ("farmacia", "bar", "parco"): conta soprattutto
      // la vicinanza, non il nome del singolo esercizio. È la differenza tra
      // una lista di nomi in ordine alfabetico e i risultati di Maps.
      if (nome === queryNorm) punteggio += 4;
      else if (nome.indexOf(queryNorm) === 0) punteggio += 2;
      else if (nome.indexOf(queryNorm) >= 0) punteggio += 1;
      punteggio += 40;
    } else {
      if (nome === queryNorm) punteggio += 120;
      else if (nome.indexOf(queryNorm) === 0) punteggio += 80;
      else if (nome.indexOf(queryNorm) >= 0) punteggio += 45;
      if (contesto.indexOf(queryNorm) >= 0) punteggio += 25;
      if (categoria.indexOf(queryNorm) >= 0) punteggio += 20;
    }
    const parole = queryNorm.split(' ').filter(Boolean);
    if (parole.length) {
      const coperte = parole.filter((parola) => testo.indexOf(parola) >= 0).length;
      punteggio += (coperte / parole.length) * 25;
    }
    if (/\d/.test(queryNorm) && luogo.genere === 'indirizzo') punteggio += 12;
    punteggio += Math.min(15, (Number(luogo.importanza) || 0) * 15);
    if (centro && luogo.distanza != null && isFinite(luogo.distanza)) {
      punteggio += Math.max(0, 30 - luogo.distanza / 150);
    }
    return punteggio;
  }

  function stessaVoceLuogo(a, b) {
    if (!a || !b || a.lat == null || a.lon == null || b.lat == null || b.lon == null) return false;
    const distanza = distanzaMetri(a, b);
    if (distanza < 8) return true;
    if (normalizzaRicerca(a.nome) !== normalizzaRicerca(b.nome)) return false;
    if (a.genere === 'indirizzo' && b.genere === 'indirizzo') return distanza < 300;
    return distanza < 50;
  }

  function ordinaLuoghi(luoghi, testo, campo) {
    const elenco = Array.isArray(luoghi) ? luoghi : [];
    const centro = centroRicerca(campo);
    const queryNorm = normalizzaRicerca(testo);
    const copia = elenco.map((luogo) => {
      const distanza = centro && luogo.lat != null && luogo.lon != null
        ? Math.round(distanzaMetri(centro, { lat: luogo.lat, lon: luogo.lon }))
        : (Number.isFinite(luogo.distanza) ? luogo.distanza : null);
      return Object.assign({}, luogo, { distanza: distanza });
    });
    copia.forEach((luogo) => { luogo.punteggio = punteggioLuogo(luogo, queryNorm, centro); });
    copia.sort((a, b) => (
      b.punteggio - a.punteggio ||
      (a.distanza == null ? Infinity : a.distanza) - (b.distanza == null ? Infinity : b.distanza)
    ));
    const unici = [];
    copia.forEach((luogo) => {
      if (unici.some((altro) => stessaVoceLuogo(altro, luogo))) return;
      unici.push(luogo);
    });
    return unici.slice(0, LUOGHI_MAX).map((luogo) => {
      const pulito = Object.assign({}, luogo);
      delete pulito.punteggio;
      return pulito;
    });
  }

  // Etichette italiane per i risultati Nominatim. Il tipo OSM è più preciso
  // della categoria: "pharmacy" diventa Farmacia, "park" diventa Parco.
  const CATEGORIE_NOMINATIM = {
    marketplace: 'Mercato', restaurant: 'Ristorante', fast_food: 'Fast food',
    cafe: 'Caffè', bar: 'Bar', pub: 'Pub', pharmacy: 'Farmacia',
    hospital: 'Ospedale', clinic: 'Ambulatorio', doctors: 'Studio medico',
    dentist: 'Dentista', school: 'Scuola', university: 'Università',
    college: 'Università', kindergarten: 'Asilo', library: 'Biblioteca',
    bank: 'Banca', atm: 'Bancomat', fuel: 'Distributore', parking: 'Parcheggio',
    bus_station: 'Stazione bus', station: 'Stazione', theatre: 'Teatro',
    cinema: 'Cinema', museum: 'Museo', hotel: 'Hotel', hostel: 'Ostello',
    supermarket: 'Supermercato', mall: 'Centro commerciale', bakery: 'Panetteria',
    butcher: 'Macelleria', place_of_worship: 'Luogo di culto', police: 'Polizia',
    post_office: 'Ufficio postale', townhall: 'Municipio', sports_centre: 'Centro sportivo',
    park: 'Parco', garden: 'Giardino', playground: 'Parco giochi', attraction: 'Attrazione',
    viewpoint: 'Panorama', monument: 'Monumento', memorial: 'Memoriale', artwork: 'Opera'
  };
  const CATEGORIE_GENERICHE = {
    shop: 'Negozio', tourism: 'Luogo turistico', leisure: 'Tempo libero',
    historic: 'Luogo storico', amenity: 'Servizio', building: 'Edificio',
    office: 'Ufficio', craft: 'Artigianato', healthcare: 'Salute',
    place: 'Luogo', highway: 'Strada', boundary: 'Area', natural: 'Luogo naturale',
    waterway: 'Corso d\'acqua', railway: 'Ferrovia', man_made: 'Luogo'
  };

  function nomeNominatim(voce) {
    const dettagli = voce.namedetails || {};
    return dettagli['name:it'] || dettagli.name || voce.name || '';
  }

  function genereNominatim(voce) {
    if (!nomeNominatim(voce)) return 'indirizzo';
    const categoria = String(voce.category || '').toLowerCase();
    const tipo = String(voce.type || '').toLowerCase();
    if (categoria === 'place') return ['house', 'road', 'postcode'].includes(tipo) ? 'indirizzo' : 'luogo';
    if (['highway', 'boundary', 'waterway', 'railway', 'natural', 'landuse'].includes(categoria)) return 'indirizzo';
    return 'luogo';
  }

  function categoriaNominatim(voce) {
    const tipo = String(voce.type || '').toLowerCase();
    const categoria = String(voce.category || '').toLowerCase();
    return CATEGORIE_NOMINATIM[tipo] || CATEGORIE_GENERICHE[categoria] || 'Luogo';
  }

  // Luogo o indirizzo trovato su Nominatim: usa la zona della fermata più vicina
  // per il prezzo, mentre il percorso parte e arriva dalle coordinate esatte.
  function luogoDati(luogo, ruolo) {
    const genere = luogo.genere === 'luogo' ? 'luogo' : 'indirizzo';
    const categoria = luogo.categoria || (genere === 'luogo' ? 'Luogo' : 'Indirizzo');
    const distanza = luogo.distanza != null && isFinite(luogo.distanza) ? metriTesto(luogo.distanza) : '';
    const meta = [categoria, distanza, luogo.zona ? 'zona ' + luogo.zona : ''].filter(Boolean).join(' · ');
    return {
      lat: luogo.lat, lon: luogo.lon, nome: luogo.nome, indirizzo: luogo.indirizzo || '',
      genere, categoria, ruolo, meta, distanza
    };
  }

  // Cose che esistono davvero a Bologna, per quando la ricerca non trova nulla.
  const CHIP_RICERCA = ['Piazza Maggiore', 'Stazione Centrale', 'via Zamboni', "Ospedale Sant'Orsola"];

  // Alias per chi cerca un biglietto senza aprire prima un percorso:
  // «tabaccheria», «rivendite», «biglietti» mostrano il link di acquisto e
  // l'accesso alle rivendite sulla mappa.
  function serviziRicerca(testo) {
    const q = normalizza(testo);
    if (q.length < 3) return [];
    const parole = q.split(/\s+/);
    const risultati = [];
    if (parole.some((parola) => /^(tab|rivend|bigliett|ticket|tobac)/.test(parola))) {
      risultati.push(
        { id: 'biglietti', nome: 'Compra biglietto', dettaglio: 'Biglietti', meta: 'rogerapp.it',
          icona: 'credit-card', link: 'https://rogerapp.it/' },
        { id: 'rivendite', nome: 'Rivendite TPER vicine', dettaglio: 'Rivendite sulla mappa',
          icona: 'map-pin' }
      );
    }
    if (parole.some((parola) => /^(bici|bike|bikesharing|monopattin|colonnin|ricaric|elettric)/.test(parola))) {
      if (parole.some((parola) => /^(bici|bike|bikesharing|monopattin)/.test(parola))) {
        risultati.push({ id: 'bici', nome: 'Bici in condivisione sulla mappa', dettaglio: 'OpenStreetMap', icona: 'bike' });
      }
      if (parole.some((parola) => /^(colonnin|ricaric|elettric|ev)/.test(parola))) {
        risultati.push({ id: 'colonnine', nome: 'Colonnine di ricarica sulla mappa', dettaglio: 'OpenStreetMap', icona: 'zap' });
      }
    }
    return risultati;
  }

  function disegnaSuggerimenti() {
    const lista = $('overlay-lista');
    if (!lista) return;
    aggiornaShell({ cerca: { caricamento: !!suggerimenti.caricamento } });
    const campo = suggerimenti.campo || 'destinazione';
    const gruppi = suggerimenti.gruppi.map((gruppo) => {
      const recenti = gruppo.titolo === 'Recenti';
      const modifica = recenti && suggerimenti.modifica;
      const nomi = nomiCompatti(gruppo.items);
      return {
        titolo: gruppo.titolo,
        recenti,
        modifica,
        items: gruppo.items.map((f, indice) => ({
          id: String(f.id),
          ruolo: campo,
          classe: classeTipo(f.tipo),
          treno: f.tipo === 'treno',
          nome: f.nome,
          mostrato: nomi.get(f.id) || nomeLuogo(f),
          nomeBreve: nomeFermataBreve(f.nome, f.tipo),
          dettaglio: dettaglioFermata(f),
          meta: metaFermata(f),
          motivo: motivoVoce(f, gruppo.titolo, indice),
          rimuovi: modifica
        }))
      };
    });
    const linee = suggerimenti.linee.map((linea) => ({
      nome: linea.nome,
      etichetta: etichettaLinea(linea.nome, linea.tipo),
      treno: linea.tipo === 1 || linea.tipo === 2,
      direzioni: linea.capolinea.slice(0, 3).join(' · ') +
        (linea.capolinea.length > 3 ? ' · +' + (linea.capolinea.length - 3) : '') || 'Nessuna direzione'
    }));
    const luoghi = suggerimenti.indirizzi.filter((luogo) => luogo.genere === 'luogo')
      .map((luogo) => luogoDati(luogo, campo));
    const indirizzi = suggerimenti.indirizzi.filter((luogo) => luogo.genere !== 'luogo')
      .map((luogo) => luogoDati(luogo, campo));
    window.Interfaccia.monta(lista, 'SuggerimentiRicerca', {
      campo,
      partenza: campo === 'partenza',
      posizioneUtente: !!posizioneUtente,
      gruppi,
      servizi: serviziRicerca(suggerimenti.query),
      linee,
      luoghi,
      indirizzi,
      caricamento: suggerimenti.caricamento,
      errore: suggerimenti.errore,
      query: suggerimenti.query,
      chip: CHIP_RICERCA
    });
  }

  function urlNominatim(testo, viewbox) {
    return NOMINATIM + '?format=jsonv2&addressdetails=1&namedetails=1&limit=' + LUOGHI_MAX +
      '&dedupe=1&accept-language=it&countrycodes=it' +
      '&viewbox=' + viewbox + '&bounded=1&q=' + encodeURIComponent(testo);
  }

  async function scaricaNominatim(url, token) {
    // Nominatim consente una richiesta al secondo: si aspetta il turno e si
    // annulla la richiesta precedente appena parte una ricerca nuova.
    const attesa = Math.max(0, ultimaRichiestaIndirizzi + NOMINATIM_PAUSA - Date.now());
    if (attesa) await new Promise((risolvi) => setTimeout(risolvi, attesa));
    if (token !== suggerimenti.token) return null;
    ultimaRichiestaIndirizzi = Date.now();
    if (indirizziAbort) indirizziAbort.abort();
    indirizziAbort = new AbortController();
    const risposta = await fetch(url, {
      signal: segnaleConTimeout(indirizziAbort.signal, TIMEOUT_NOMINATIM),
      headers: { Accept: 'application/json' }
    });
    if (!risposta.ok) throw new Error('Nominatim: ' + risposta.status);
    const elenco = await risposta.json();
    return Array.isArray(elenco) ? elenco : [];
  }

  // Area visibile della mappa: serve sia alla ricerca «in quest'area» sia
  // alle coordinate incollate, che non devono passare da un servizio.
  function areaMappa() {
    if (!mappa || !mappa.getBounds) return null;
    try {
      const b = mappa.getBounds();
      return { west: b.getWest(), south: b.getSouth(), east: b.getEast(), north: b.getNorth() };
    } catch (errore) { return null; }
  }

  function dentroArea(luogo, area) {
    if (!area || !luogo || luogo.lat == null || luogo.lon == null) return true;
    return luogo.lat >= area.south && luogo.lat <= area.north &&
      luogo.lon >= area.west && luogo.lon <= area.east;
  }

  function viewboxArea(area) {
    return [area.west, area.north, area.east, area.south].join(',');
  }

  function coordinateDaTesto(testo) {
    const trovato = String(testo || '').trim()
      .match(/^(-?\d{1,2}(?:[.,]\d+))\s*[,; ]\s*(-?\d{1,3}(?:[.,]\d+))$/);
    if (!trovato) return null;
    const lat = Number(trovato[1].replace(',', '.'));
    const lon = Number(trovato[2].replace(',', '.'));
    if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 85 || Math.abs(lon) > 180) return null;
    return { lat: lat, lon: lon };
  }

  // Un codice Plus completo o una coppia di coordinate non sono un nome da
  // mandare a Nominatim: sono già un punto esatto.
  function puntoDaTesto(testo) {
    const codice = PlusCode && PlusCode.sembra(testo) ? PlusCode.decodifica(testo) : null;
    if (codice) {
      const luogo = luogoDaCoordinate(codice.lat, codice.lon, codice.codice);
      luogo.genere = 'indirizzo';
      luogo.categoria = 'Plus Code';
      luogo.indirizzo = testoUI('circa ', 'about ') + codice.precisione + ' m';
      return luogo;
    }
    const coordinate = coordinateDaTesto(testo);
    if (!coordinate) return null;
    const nome = coordinate.lat.toFixed(5) + ', ' + coordinate.lon.toFixed(5);
    const luogo = luogoDaCoordinate(coordinate.lat, coordinate.lon, nome);
    luogo.genere = 'indirizzo';
    luogo.categoria = 'Coordinate';
    luogo.indirizzo = '';
    return luogo;
  }

  // Indirizzi del Comune di Bologna: sono già sul dispositivo, quindi si
  // vedono subito e restano anche senza rete. Nominatim arriva dopo, per i
  // luoghi (farmacie, negozi, fermate fuori Bologna) e come arricchimento.
  function indirizziLocaliPronti(testo) {
    if (!Indirizzi || !Indirizzi.pronto()) return [];
    return Indirizzi.cerca(testo, { limite: suggerimenti.area ? 24 : 6 })
      .filter((luogo) => dentroArea(luogo, suggerimenti.area))
      .map((luogo) => {
        const vicina = fermateVicine(luogo.lat, luogo.lon, 1)[0];
        return Object.assign({}, luogo, { zona: vicina ? vicina.zona : '500' });
      });
  }

  function indirizziLocali(testo, token) {
    if (!Indirizzi) return Promise.resolve([]);
    if (Indirizzi.pronto()) return Promise.resolve(indirizziLocaliPronti(testo));
    return Indirizzi.carica()
      .then(() => token === suggerimenti.token ? indirizziLocaliPronti(testo) : [])
      .catch(() => []);
  }

  // Nei risultati già in cache locale la rete non viene interrogata: se
  // l'indice indirizzi non era ancora pronto, i suoi risultati arrivano qui
  // appena finisce il caricamento, senza cancellare quelli già mostrati.
  function completaConLocali(testo, token, base) {
    if (!Indirizzi) return;
    indirizziLocali(testo, token).then((locali) => {
      if (token !== suggerimenti.token || !locali.length) return;
      suggerimenti.indirizzi = ordinaLuoghi(unisciLuoghi(locali, base), testo, suggerimenti.campo);
      disegnaSuggerimenti();
    });
  }

  function unisciLuoghi(primo, secondo) {
    const uniti = [];
    (primo || []).concat(secondo || []).forEach((luogo) => {
      if (!luogo || luogo.lat == null || luogo.lon == null) return;
      const doppio = uniti.some((altro) => distanzaMetri(altro, luogo) < 15);
      if (!doppio) uniti.push(luogo);
    });
    return uniti;
  }

  async function chiediIndirizzi(testo, token) {
    const area = suggerimenti.area;
    const centro = centroRicerca(suggerimenti.campo);
    // Prima il quartiere: è quello che rende la ricerca simile a Maps quando
    // si cerca "farmacia" o "bar". Se il riquadro locale non ha nulla
    // (per esempio "Porretta Terme" cercata da Bologna), si allarga. Se
    // l'utente ha scelto «in quest'area», il riquadro è quello e non si esce.
    let elenco = area
      ? await scaricaNominatim(urlNominatim(testo, viewboxArea(area)), token)
      : (centro ? await scaricaNominatim(urlNominatim(testo, viewboxLocale(centro)), token) : []);
    if (elenco === null) return null;
    if (!area && !elenco.length) {
      elenco = await scaricaNominatim(urlNominatim(testo, NOMINATIM_VIEWBOX), token);
      if (elenco === null) return null;
    }
    const visti = new Set();
    const trovati = [];
    elenco.forEach((voce) => {
      const lat = parseFloat(voce.lat);
      const lon = parseFloat(voce.lon);
      if (!isFinite(lat) || !isFinite(lon)) return;
      const chiave = lat.toFixed(5) + ',' + lon.toFixed(5);
      if (visti.has(chiave)) return;
      visti.add(chiave);
      const indirizzo = voce.address || {};
      const via = indirizzo.road || indirizzo.pedestrian || indirizzo.footway || indirizzo.square || indirizzo.neighbourhood || '';
      const civico = indirizzo.house_number ? ' ' + indirizzo.house_number : '';
      const nome = nomeNominatim(voce) || ((via + civico).trim() || String(voce.display_name || '').split(',')[0].trim());
      const genere = genereNominatim(voce);
      const categoria = genere === 'luogo' ? categoriaNominatim(voce) : 'Indirizzo';
      // Per un POI il nome è già il titolo: sotto si mostra via e città, non
      // l'indirizzo completo ripetuto. Per un indirizzo resta il contesto via/città.
      const contesto = [via && (via + civico), indirizzo.suburb, indirizzo.city || indirizzo.town || indirizzo.village, indirizzo.postcode]
        .filter(Boolean)
        .filter((parte) => normalizza(parte) !== normalizza(nome))
        .filter((parte, indice, tutte) => tutte.indexOf(parte) === indice)
        .join(' · ');
      const vicina = fermateVicine(lat, lon, 1)[0];
      trovati.push({
        id: 'geo:' + chiave,
        nome: nome || 'Luogo',
        indirizzo: contesto,
        lat: lat,
        lon: lon,
        zona: vicina ? vicina.zona : '500',
        tipo: 'indirizzo',
        genere: genere,
        categoria: categoria,
        importanza: Number(voce.importance) || 0
      });
    });
    return ordinaLuoghi(trovati.filter((luogo) => dentroArea(luogo, area)), testo, suggerimenti.campo);
  }

  function cercaIndirizzi(testo) {
    const area = suggerimenti.area;
    const chiave = normalizzaRicerca(testo) + (area
      ? '|' + [area.west, area.south, area.east, area.north].map((v) => Number(v).toFixed(4)).join(',')
      : '');
    const token = suggerimenti.token + 1;
    suggerimenti.token = token;
    suggerimenti.errore = false;
    if (indirizziAbort) { indirizziAbort.abort(); indirizziAbort = null; }
    // Un Plus Code o una coppia di coordinate sono già un punto: nessun
    // servizio esterno, nessuna ambiguità e funzionano anche offline.
    const punto = puntoDaTesto(testo);
    if (punto) {
      suggerimenti.indirizzi = [punto];
      suggerimenti.caricamento = false;
      suggerimenti.errore = false;
      disegnaSuggerimenti();
      return;
    }
    if (indirizziCache.has(chiave)) {
      const locali = indirizziLocaliPronti(testo);
      suggerimenti.indirizzi = ordinaLuoghi(unisciLuoghi(locali, indirizziCache.get(chiave)), testo, suggerimenti.campo);
      suggerimenti.caricamento = false;
      disegnaSuggerimenti();
      completaConLocali(testo, token, indirizziCache.get(chiave));
      return;
    }
    // Cache su disco: un indirizzo già cercato torna subito, anche offline,
    // senza una nuova richiesta al servizio gratuito di OpenStreetMap.
    const salvati = leggiIndirizziCache(chiave);
    if (salvati) {
      indirizziCache.set(chiave, salvati);
      const locali = indirizziLocaliPronti(testo);
      suggerimenti.indirizzi = ordinaLuoghi(unisciLuoghi(locali, salvati), testo, suggerimenti.campo);
      suggerimenti.caricamento = false;
      disegnaSuggerimenti();
      completaConLocali(testo, token, salvati);
      return;
    }
    suggerimenti.indirizzi = [];
    suggerimenti.caricamento = true;
    disegnaSuggerimenti();
    // Prima l'indice locale: per un indirizzo di Bologna non serve mandare il
    // testo a Nominatim. La rete entra solo quando l'indice non ha risultati,
    // così la ricerca resta offline e la privacy non peggiora.
    const completaOnline = () => chiediIndirizzi(testo, token).then((esiti) => {
      if (esiti === null || token !== suggerimenti.token) return;
      indirizziCache.set(chiave, esiti);
      salvaIndirizziCache(chiave, esiti);
      suggerimenti.indirizzi = ordinaLuoghi(unisciLuoghi([], esiti), testo, suggerimenti.campo);
      suggerimenti.errore = false;
    }).catch(() => {
      if (token === suggerimenti.token) suggerimenti.errore = true;
    }).finally(() => {
      if (token !== suggerimenti.token) return;
      suggerimenti.caricamento = false;
      disegnaSuggerimenti();
    });
    indirizziLocali(testo, token).then((trovati) => {
      if (token !== suggerimenti.token) return;
      if (!trovati.length) {
        completaOnline();
        return;
      }
      suggerimenti.indirizzi = ordinaLuoghi(trovati, testo, suggerimenti.campo);
      suggerimenti.caricamento = false;
      suggerimenti.errore = false;
      disegnaSuggerimenti();
    });
  }

  function muoviFocusSuggerimenti(direzione) {
    const lista = $('overlay-lista');
    if (!lista) return;
    const voci = Array.prototype.slice.call(lista.querySelectorAll(
      'button[data-voce], button[data-linea], button[data-indirizzo], button[data-posizione], [data-servizio]'
    ));
    if (!voci.length) return;
    const attuale = voci.indexOf(document.activeElement);
    const prossimo = direzione > 0
      ? (attuale < 0 ? 0 : Math.min(voci.length - 1, attuale + 1))
      : (attuale <= 0 ? voci.length - 1 : attuale - 1);
    voci[prossimo].focus();
  }

  function campoRicerca(ruolo) {
    return $(ruolo === 'partenza' ? 'cerca-partenza' : 'cerca-input');
  }

  function sincronizzaCampiRicerca() {
    const partenza = campoRicerca('partenza');
    const destinazione = campoRicerca('destinazione');
    if (partenza) partenza.value = sel.partenza ? nomeLuogo(sel.partenza) : '';
    if (destinazione) destinazione.value = sel.destinazione ? nomeLuogo(sel.destinazione) : '';
  }

  // La ricerca è una schermata intera: due campi, uno attivo alla volta. Non
  // duplica il pannello, lo sostituisce mentre si sceglie.
  function apriCerca(ruolo) {
    campoAttivo = ruolo;
    const schermo = $('cerca');
    const input = campoRicerca(ruolo);
    if (!schermo || !input) return;
    const eraChiuso = schermo.hidden;
    // Ogni nuova ricerca parte senza il vincolo dell'area: l'utente lo
    // riattiva quando vuole, non se lo ritrova da una ricerca precedente.
    suggerimenti.area = null;
    sincronizzaCampiRicerca();
    input.placeholder = ruolo === 'partenza' ? 'Da dove parti?' : 'Dove vai?';
    // L'indice locale si scalda appena si apre la ricerca, non al primo tasto:
    // quando la query arriva è già pronto e non serve aspettare il download.
    if (Indirizzi && !Indirizzi.pronto()) Indirizzi.carica().catch(() => {});
    aggiornaShell({ cerca: { aperta: true } });
    // Una voce di storia per l'overlay: il back lo chiude, non porta via dalla
    // schermata che c'era sotto.
    if (eraChiuso && window.history && history.pushState) {
      try {
        history.pushState({ overlay: true }, '', location.href);
        overlayStoria = true;
      } catch (errore) { /* la ricerca funziona anche senza storia */ }
    }
    aggiornaPulisci();
    apriSuggerimenti(ruolo, input.value);
    preparaLinee();
    setTimeout(() => { input.focus(); input.select(); }, 30);
  }

  function apriSuggerimenti(campo, query) {
    campoAttivo = campo;
    const testo = (query || '').trim();
    suggerimenti.campo = campo;
    suggerimenti.query = testo;
    aggiornaShell({ cerca: { preferiti: testo.length === 0 } });
    suggerimenti.indirizzi = [];
    suggerimenti.errore = false;
    suggerimenti.caricamento = false;
    suggerimenti.linee = testo.length >= 1 ? lineeSuggerite(testo) : [];
    if (testo.length >= 1) preparaLinee();
    if (categoriaRicercaLinee(testo)) {
      // Solo le linee ferroviarie: «REG» non deve pescare «Regina» o «Regione».
      suggerimenti.gruppi = [];
    } else if (testo.length >= 2) {
      suggerimenti.gruppi = gruppiFermate(testo, campo);
    } else {
      suggerimenti.gruppi = gruppiSuggerimenti(campo);
    }
    if (testo.length >= LUOGHI_MIN) {
      cercaIndirizzi(testo);
    } else {
      // Anche con due caratteri una richiesta precedente va annullata: altrimenti
      // i risultati di "via" arriverebbero mentre l'utente ha già scritto "vi".
      suggerimenti.token += 1;
      if (indirizziAbort) { indirizziAbort.abort(); indirizziAbort = null; }
      disegnaSuggerimenti();
    }
  }

  function chiudiOverlay(opzioni) {
    const daStoria = !!(opzioni && opzioni.daStoria === true);
    const gestisciStoria = overlayStoria && !daStoria;
    overlayStoria = false;
    preferitoInCorso = null;
    suggerimenti.area = null;
    aggiornaCercaArea();
    if (voceAscolto) {
      try { voceAscolto.abort(); } catch (errore) { /* già fermo */ }
      voceAscolto = null;
    }
    suggerimenti.token += 1;
    if (indirizziAbort) { indirizziAbort.abort(); indirizziAbort = null; }
    aggiornaShell({ cerca: { aperta: false } });
    const input = $('cerca-input');
    if (input) input.blur();
    const partenza = $('cerca-partenza');
    if (partenza) partenza.blur();
    if (gestisciStoria && window.history && history.back) {
      overlayTorna = true;
      history.back();
    }
  }

  /* --- Impostazioni tecniche ---------------------------------------------
   * Non stanno nel menu: si aprono solo scrivendo «admin» nella ricerca, che
   * è la stessa per partenza e destinazione.
   */
  function apriAdmin() {
    if (!$('admin')) return;
    campoAttivo = null;
    const proxy = $('input-proxy');
    if (proxy) proxy.value = leggi(K_PROXY) || '';
    renderEvitate();
    renderFermateEvitate();
    aggiornaShell({ admin: true });
    const chiudi = $('admin-chiudi');
    if (chiudi) chiudi.focus();
  }

  function chiudiAdmin() {
    aggiornaShell({ admin: false });
  }

  // Le stesse azioni servono al menu e al pannello tecnico: una sola copia.
  function rimuoviLineaEvitata(linea) {
    if (!linea) return;
    impostaLineeEvitate(lineeEvitate().filter((voce) => voce !== linea));
    mostraToast('Linea ' + linea + ' di nuovo proposta');
  }

  function aggiungiLineaEvitata() {
    const campo = $('input-evita');
    const valore = (campo && campo.value ? campo.value : '').trim().toUpperCase();
    if (!valore) return;
    if (!/^[A-Z0-9]{1,5}$/.test(valore)) {
      mostraToast('Numero di linea non valido');
      return;
    }
    impostaLineeEvitate(lineeEvitate().concat(valore));
    if (campo) campo.value = '';
    mostraToast('Linea ' + valore + ' esclusa dai percorsi');
  }

  function salvaProxy() {
    const campo = $('input-proxy');
    const valore = (campo && campo.value ? campo.value : '').trim();
    if (valore) scrivi(K_PROXY, valore); else localStorage.removeItem(K_PROXY);
    live.items = []; live.ts = 0; live.stato = 'idle';
    mostraToast(valore ? 'Relay salvato' : 'Relay predefinito ripristinato');
    caricaLive(true);
  }

  function aggiornaPulisci() {
    const input = campoRicerca(campoAttivo) || $('cerca-input');
    aggiornaShell({ cerca: { pulisci: !!(input && input.value && campoAttivo !== 'partenza') } });
    if (input && !input.value.trim()) suggerimenti.area = null;
    aggiornaCercaArea();
  }

  function aggiornaCercaArea() {
    const input = campoRicerca(campoAttivo) || $('cerca-input');
    if (!$('cerca-area-riga') || !$('cerca-area') || !input) return;
    const disponibile = !!(mappa && mappa.getBounds) && input.value.trim().length >= 2;
    if (!disponibile) {
      aggiornaShell({ cerca: { area: false } });
      return;
    }
    const attiva = !!suggerimenti.area;
    aggiornaShell({ cerca: {
      area: true,
      areaAttiva: attiva,
      areaAria: attiva
        ? testoUI('Cerca in tutta la città', 'Search everywhere')
        : testoUI("Limita la ricerca all'area visibile", 'Limit the search to the visible area'),
      areaEtichetta: attiva ? testoUI('Ovunque', 'Anywhere') : testoUI('In area', 'In area')
    } });
  }

  // I campi del pannello mostrano il valore scelto: non sono input, quindi
  // nessuna tastiera si apre quando si guarda la tratta.
  function impostaInput(ruolo) { /* i campi della scheda sono resi dai componenti React */ }

  function selezionaFermata(ruolo, f) {
    // Una nuova scelta è una nuova ricerca: il riepilogo va riportato a fuoco
    // quando arriva il risultato, anche se la chiave coincide con la precedente.
    ultimaChiaveRiepilogo = '';
    if (navigazione.attiva) fermaNavigazione(true);
    // Una scelta dal PEEK della fermata diventa un viaggio: il PEEK non deve
    // restare sopra il pannello appena appare il percorso.
    if (miniFermata) chiudiMini();
    // Se si sceglie una fermata dagli orari o dalla linea, si torna al
    // percorso: l'URL non deve portarsi dietro la vista precedente.
    if (vistaAttiva !== 'percorso') mostraVista('percorso');
    sel[ruolo] = f;
    impostaInput(ruolo);
    if (!eIndirizzo(f)) aggiungiRecente(f);
    // Scelta fatta nella ricerca: la voce dell'overlay diventa la voce del
    // viaggio, senza lasciare un livello vuoto nella cronologia.
    const daOverlay = overlayStoria;
    chiudiOverlay(daOverlay ? { daStoria: true } : undefined);
    aggiornaMarker();
    aggiornaVisibilitaFermate();
    salvaTratta();
    // Una voce di cronologia per ogni scelta: il tasto indietro ripristina la
    // ricerca di prima (solo partenza, oppure il viaggio precedente).
    aggiornaUrl(daOverlay ? 'replace' : 'push');
    live.fermata = null;
    live.items = [];
    live.ts = 0;
    live.stato = 'idle';
    if (!sel.partenza || !sel.destinazione) {
      impostaSheet('meta');
      renderPercorso();
      setTimeout(() => apriCerca(sel.partenza ? 'destinazione' : 'partenza'), 160);
      return;
    }
    stopLiveRuolo = ruolo;
    salvaQuando();
    mostraVista('percorso');
    impostaSheet('meta');
    inquadra();
    renderPercorso();
    calcolaPercorso();
    const corpo = $('sheet-corpo');
    if (corpo) corpo.scrollTop = 0;
  }

  // Dalla mappa della fermata al pianificatore con partenza, destinazione e
  // ora già compilate. Non passa da due `selezionaFermata`: la seconda
  // scelta lancerebbe una ricerca intermedia e due voci di cronologia.
  function apriViaggioDaFermata(id) {
    const partenza = fermataLive();
    const destinazione = fermataPerId(id);
    if (!partenza || !destinazione || eIndirizzo(partenza)) return;
    sel.partenza = partenza;
    sel.destinazione = destinazione;
    impostaInput('partenza');
    impostaInput('destinazione');
    aggiungiRecente(partenza);
    aggiungiRecente(destinazione);
    routing.giorno = giornoMappa();
    routing.orario = oraMappa();
    routing.adesso = mappaAdesso();
    routing.modo = 'partenza';
    routing.chiave = null;
    routing.stato = 'idle';
    routing.esito = null;
    routing.opzioni = [];
    routing.aperto = -1;
    salvaQuando();
    salvaTratta();
    mostraVista('percorso');
    impostaSheet('meta');
    aggiornaMarker();
    aggiornaUrl('push');
    renderPercorso();
    calcolaPercorso();
    const corpo = $('sheet-corpo');
    if (corpo) corpo.scrollTop = 0;
  }

  // La notifica può aprire l'app da spenta: la guardia salvata contiene ancora
  // partenza, arrivo, giorno e prima corsa del viaggio a cui si riferisce.
  function riprendiGuardiaInSessione() {
    if (sel.partenza && sel.destinazione) return true;
    const guardia = leggiJSON(K_GUARDIA);
    if (!guardia || !Array.isArray(guardia.tappe) || !guardia.tappe.length) return false;
    const prima = guardia.tappe[0];
    const ultima = guardia.tappe[guardia.tappe.length - 1];
    const partenza = fermataPerId(prima.da);
    const destinazione = fermataPerId(ultima.a);
    if (!partenza || !destinazione) return false;
    sel.partenza = partenza;
    sel.destinazione = destinazione;
    impostaInput('partenza');
    impostaInput('destinazione');
    routing.giorno = guardia.giorno || oggiISO();
    routing.orario = hhmm(Number(prima.partenza) || 0);
    routing.modo = 'partenza';
    routing.adesso = false;
    routing.chiave = null;
    routing.stato = 'idle';
    routing.esito = null;
    routing.opzioni = [];
    routing.aperto = -1;
    salvaQuando();
    salvaTratta();
    aggiornaMarker();
    return true;
  }

  // Le fermate si salvano per id, gli indirizzi per coordinate (l'id è finto).
  function luogoSalvato(luogo) {
    if (!luogo) return null;
    // Le coordinate del GPS non si salvano: si salvano solo fermate, indirizzi
    // e punti scelti a mano (privacy, come da vincoli).
    if (luogo.gps) return null;
    return {
      id: luogo.id, nome: luogo.nome, indirizzo: luogo.indirizzo || '',
      lat: luogo.lat, lon: luogo.lon, zona: luogo.zona, tipo: luogo.tipo,
      genere: luogo.genere || '', categoria: luogo.categoria || ''
    };
  }

  function luogoRipristinato(salvato) {
    if (!salvato) return null;
    if (typeof salvato === 'string') return fermataPerId(salvato);
    if (salvato.lat == null || salvato.lon == null) return fermataPerId(salvato.id);
    return salvato;
  }

  function salvaTratta() {
    scrivi(K_TRATTA, JSON.stringify({
      partenza: luogoSalvato(sel.partenza),
      destinazione: luogoSalvato(sel.destinazione)
    }));
  }

  function ripristinaTratta() {
    const salvata = leggiJSON(K_TRATTA);
    if (salvata) {
      sel.partenza = luogoRipristinato(salvata.partenza);
      sel.destinazione = luogoRipristinato(salvata.destinazione);
    }
    if (!sel.partenza && !sel.destinazione) {
      const predefinita = fermataPerId('100') || fermate.find((f) => /piazza maggiore/i.test(f.nome)) || fermate[0];
      if (predefinita) sel.partenza = predefinita;
    }
    impostaInput('partenza');
    impostaInput('destinazione');
  }

  // Viaggi completi salvati dall'utente: partenza, destinazione, ora e modo.
  // Restano locali, come preferiti e fermate fissate.
  function viaggiSalvati() {
    const elenco = leggiJSON(K_VIAGGI);
    return Array.isArray(elenco) ? elenco.filter((voce) => voce && voce.destinazione) : [];
  }

  function etichettaViaggio(voce) {
    const da = voce.partenza ? nomeLuogo(voce.partenza) : 'La mia posizione';
    return da + ' → ' + nomeLuogo(voce.destinazione);
  }

  // La soluzione scelta o proposta: la stessa per prezzi, linee e barra viste.
  function percorsoScelto() {
    return (routing.opzioni && routing.opzioni.length)
      ? (routing.opzioni[routing.aperto >= 0 ? routing.aperto : 0] || routing.esito)
      : routing.esito;
  }

  // Le linee vere del percorso scelto: si salvano con il viaggio, così il
  // filtro «Le mie linee» può usarle senza indovinare.
  function lineeDelPercorso() {
    const scelta = percorsoScelto();
    const insieme = new Set();
    (scelta && Array.isArray(scelta.tappe) ? scelta.tappe : []).forEach((tappa) => {
      if (!tappa || !tappa.linea) return;
      // solo i mezzi che compaiono negli avvisi: bus, tram e people mover
      if (tappa.tipo === 1) return;
      if (tappa.tipo === 2 && String(tappa.linea).toUpperCase() !== 'MEX') return;
      insieme.add(String(tappa.linea).toUpperCase());
    });
    return Array.from(insieme);
  }

  function salvaViaggio() {
    if (!sel.partenza || !sel.destinazione) {
      mostraToast('Scegli partenza e destinazione prima di salvare');
      return;
    }
    const partenza = luogoSalvato(sel.partenza);
    const destinazione = luogoSalvato(sel.destinazione);
    if (!destinazione) {
      mostraToast('Questa destinazione non si può salvare');
      return;
    }
    const voce = {
      id: Date.now().toString(36),
      partenza: partenza,
      destinazione: destinazione,
      orario: routing.orario || oraAdesso(),
      modo: routing.modo === 'arrivo' ? 'arrivo' : 'partenza',
      linee: lineeDelPercorso()
    };
    const elenco = viaggiSalvati().filter((salvato) =>
      (salvato.destinazione.id !== destinazione.id) ||
      ((salvato.partenza && salvato.partenza.id) || '') !== ((partenza && partenza.id) || '') ||
      salvato.orario !== voce.orario || salvato.modo !== voce.modo);
    elenco.unshift(voce);
    scrivi(K_VIAGGI, JSON.stringify(elenco.slice(0, 5)));
    sincronizzaMenu();
    mostraToast('Viaggio salvato');
  }

  function rimuoviViaggio(id) {
    scrivi(K_VIAGGI, JSON.stringify(viaggiSalvati().filter((voce) => voce.id !== id)));
    sincronizzaMenu();
    if (vistaAttiva === 'percorso') renderPercorso();
  }

  function renderViaggi() {
    const box = $('menu-viaggi');
    if (!box) return;
    const elenco = viaggiSalvati();
    aggiornaShell({ menu: { viaggiVisibile: !!elenco.length } });
    window.Interfaccia.monta(box, 'ListaViaggi', {
      viaggi: elenco.map((voce) => ({
        id: voce.id,
        etichetta: etichettaViaggio(voce),
        modo: voce.modo,
        orario: voce.orario
      }))
    });
  }

  // Ultime tratte A→B: si ricordano da sole quando un percorso è pronto.
  // Niente coordinate GPS (come per i viaggi salvati): una tratta con
  // partenza dalla posizione attuale non entra nelle recenti.
  function tratteRecenti() {
    const elenco = leggiJSON(K_TRATTE_RECENTI);
    return Array.isArray(elenco) ? elenco.filter((voce) => voce && voce.destinazione) : [];
  }

  function etichettaTrattaRecente(voce) {
    return etichettaViaggio(voce);
  }

  function chiaveTrattaRecente(voce) {
    const da = voce.partenza ? (voce.partenza.id || voce.partenza.nome || '') : '';
    const a = voce.destinazione ? (voce.destinazione.id || voce.destinazione.nome || '') : '';
    return da + '|' + a;
  }

  function aggiungiTrattaRecente() {
    if (!sel.partenza || !sel.destinazione) return;
    const partenza = luogoSalvato(sel.partenza);
    const destinazione = luogoSalvato(sel.destinazione);
    if (!partenza || !destinazione) return;
    const voce = { partenza: partenza, destinazione: destinazione, linee: lineeDelPercorso() };
    const elenco = tratteRecenti();
    // Stesso A→B: si aggiorna e torna in cima, senza duplicati né riscritture
    // inutili a ogni aggiornamento live dello stesso percorso.
    if (elenco.length && chiaveTrattaRecente(elenco[0]) === chiaveTrattaRecente(voce) &&
        JSON.stringify(elenco[0].linee || []) === JSON.stringify(voce.linee)) return;
    const filtrato = elenco.filter((salvata) => chiaveTrattaRecente(salvata) !== chiaveTrattaRecente(voce));
    filtrato.unshift(voce);
    scrivi(K_TRATTE_RECENTI, JSON.stringify(filtrato.slice(0, 5)));
  }

  function apriTrattaRecente(indice) {
    const voce = tratteRecenti()[Number(indice)];
    if (!voce) return;
    const partenza = luogoRipristinato(voce.partenza);
    const destinazione = luogoRipristinato(voce.destinazione);
    if (!destinazione) return;
    sel.partenza = partenza;
    sel.destinazione = destinazione;
    impostaInput('partenza');
    impostaInput('destinazione');
    aggiornaMarker();
    salvaTratta();
    // Una tratta recente si riapre da adesso: l'ora di ieri non serve per
    // ripetere il viaggio oggi.
    routing.modo = 'partenza';
    routing.giorno = oggiISO();
    routing.orario = oraAdesso();
    routing.adesso = true;
    routing.chiave = null;
    salvaQuando();
    mostraVista('percorso');
    impostaSheet('meta');
    renderPercorso();
    inquadra();
    if (sel.partenza) calcolaPercorso();
    else setTimeout(partenzaDallaPosizione, 200);
  }

  function apriViaggioSalvato(id, opzioniViaggio) {
    const voce = viaggiSalvati().filter((salvato) => salvato.id === id)[0];
    if (!voce) return;
    // Il ritorno è lo stesso viaggio al contrario: un tocco dal riquadro dei
    // viaggi salvati, senza invertire i campi a mano.
    const ritorno = !!(opzioniViaggio && opzioniViaggio.ritorno);
    if (ritorno && !voce.partenza) {
      mostraToast('Il ritorno ha bisogno di una partenza salvata');
      return;
    }
    chiudiMenu();
    sel.partenza = luogoRipristinato(ritorno ? voce.destinazione : voce.partenza);
    sel.destinazione = luogoRipristinato(ritorno ? voce.partenza : voce.destinazione);
    if (!sel.destinazione) return;
    impostaInput('partenza');
    impostaInput('destinazione');
    aggiornaMarker();
    salvaTratta();
    routing.modo = voce.modo === 'arrivo' ? 'arrivo' : 'partenza';
    routing.giorno = oggiISO();
    routing.orario = voce.orario || oraAdesso();
    const quando = dataDaGiornoEOra(routing.giorno, routing.orario);
    if (quando.getTime() < Date.now() - 5 * 60000) {
      if (routing.modo === 'arrivo') {
        const traUnOra = new Date(Date.now() + 60 * 60000);
        traUnOra.setMinutes(Math.ceil(traUnOra.getMinutes() / 5) * 5, 0, 0);
        routing.giorno = isoDi(traUnOra);
        routing.orario = due(traUnOra.getHours()) + ':' + due(traUnOra.getMinutes());
      } else {
        routing.orario = oraAdesso();
      }
    }
    routing.adesso = routing.modo === 'partenza' && routing.orario === oraAdesso();
    routing.chiave = null;
    salvaQuando();
    mostraVista('percorso');
    impostaSheet('meta');
    renderPercorso();
    inquadra();
    if (sel.partenza) calcolaPercorso();
    else setTimeout(partenzaDallaPosizione, 200);
  }

  /* ------------------------------------------------------------------ *
   * Calcolo zone e prezzo
   * ------------------------------------------------------------------ */
  /* ------------------------------------------------------------------ *
   * Rendering: pannello percorso
   * ------------------------------------------------------------------ */
  // Quanto pannello resta visibile nella posizione ridotta: due campi, la
  // riga di data/ora e il pulsante di ricerca.
  // PEEK mostra i due campi e la riga data/ora interi: con i controlli a 44px
  // servono 168 + qualche pixel di margine.
  const PEEK_VISIBILE = 174;
  let quandoAperto = false;
  let qmAdesso = false;
  let deviazioneAperta = null;
  // Evita di riportare in cima al riepilogo a ogni aggiornamento live: lo fa
  // una volta per percorso, quando il risultato è appena arrivato.
  let ultimaChiaveRiepilogo = '';

  function quandoEtichetta() {
    const d = dataDaGiorno(routing.giorno);
    const oggi = routing.giorno === oggiISO();
    const giorno = oggi ? 'Oggi' : (d ? d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }) : routing.giorno);
    // La modalità vince sullo stato «adesso»: una scadenza non è una partenza,
    // anche se per un errore precedente i due valori fossero rimasti entrambi.
    if (routing.modo === 'arrivo') return 'Arrivo entro ' + giorno + ' ' + (routing.orario || oraAdesso());
    // "Adesso" implica già oggi: ripetere "Oggi" allunga l'etichetta senza dire nulla.
    if (routing.adesso) return routing.orario ? 'Adesso · ' + routing.orario : 'Adesso';
    return 'Partenza ' + giorno + ' ' + routing.orario;
  }

  function pannelloQuandoProps() {
    const escluse = esclusioniPercorso().length;
    return {
      etichetta: quandoEtichetta(),
      camminata,
      maxCambi: maxCambiPreferito(),
      menoCammino: menoCammino(),
      affidabile: affidabilePreferito(),
      accessibilita: {
        attiva: accessibilitaPreferita(),
        spiegazione: escluse
          ? 'Escluse ' + escluse + (escluse === 1 ? ' fermata dichiarata non accessibile.' : ' fermate dichiarate non accessibili.')
          : 'Nessuna fermata ha un dato «non accessibile»: le sconosciute restano neutrali e non vengono escluse.',
        stepFree: stepFreePreferito()
      }
    };
  }

  let qmModo = 'partenza';
  let qmData = '';
  let qmOra = '';
  let quandoFocusPrecedente = null;

  function aggiornaQmTabs() {
    aggiornaShell({ quando: { modo: qmModo } });
  }

  function apriSelettoreQuando() {
    if (!$('quando-modale') || !$('quando-velo') || !sel.partenza || !sel.destinazione) return;
    if ($('quando-modale').hidden) {
      const attivo = document.activeElement;
      quandoFocusPrecedente = attivo && attivo !== document.body ? attivo : null;
    }
    qmModo = routing.modo === 'arrivo' ? 'arrivo' : 'partenza';
    qmAdesso = routing.adesso === true && qmModo === 'partenza';
    qmData = routing.giorno || oggiISO();
    qmOra = routing.orario || oraAdesso();
    aggiornaShell({ quando: { aperta: true, modo: qmModo, data: qmData, ora: qmOra } });
    setTimeout(() => {
      const chiudi = $('qm-chiudi');
      if (chiudi && !$('quando-modale').hidden) chiudi.focus();
    }, 30);
  }

  function chiudiSelettoreQuando() {
    const errore = $('qm-errore'); if (errore) errore.remove();
    const campoData = $('qm-data'); if (campoData) campoData.removeAttribute('aria-invalid');
    aggiornaShell({ quando: { aperta: false } });
    const focus = quandoFocusPrecedente;
    quandoFocusPrecedente = null;
    riportaFocus(elementoFocusabile(focus) ? focus : $('btn-quando') || $('barra-percorso'));
  }

  function applicaSelettoreQuando() {
    const campo = $('qm-data');
    if (!qmData) {
      let errore = $('qm-errore');
      if (!errore && campo && campo.parentNode) {
        errore = creaNodo('p', 'margin:4px 0 0;font-size:12px;color:#b42318;', 'Scegli una data');
        errore.id = 'qm-errore';
        errore.setAttribute('role', 'alert');
        campo.parentNode.appendChild(errore);
      }
      if (campo) { campo.setAttribute('aria-invalid', 'true'); campo.focus(); }
      return;
    }
    chiudiSelettoreQuando();
    routing.modo = qmModo;
    // «Ripristina ora attuale» riporta la riga a «Adesso»: l'ora resta viva
    // e si aggiorna da sola, non diventa una partenza fissa a quel minuto.
    const adesso = qmAdesso && qmModo === 'partenza' && qmData === oggiISO();
    routing.adesso = adesso;
    aggiornaQuando(qmData, adesso ? oraAdesso() : (qmOra || oraAdesso()), adesso);
    renderPercorso();
  }

  function spostaGiornoQm(delta) {
    const base = dataDaGiorno(qmData) || new Date();
    base.setDate(base.getDate() + delta);
    const oggi = dataDaGiorno(oggiISO());
    if (oggi && base < oggi) base.setTime(oggi.getTime());
    qmData = isoDi(base);
    qmAdesso = false;
    aggiornaShell({ quando: { data: qmData } });
  }

  /* --- Preferiti ----------------------------------------------------- */
  // Casa e lavoro sono gli unici due posti che si ripetono ogni giorno: due
  // scorciatoie, non un elenco da gestire. Restano sul dispositivo.
  const PREFERITI_BASE = [
    { slot: 'casa', etichetta: 'Casa', icona: 'house', domanda: 'Dove è casa?' },
    { slot: 'lavoro', etichetta: 'Lavoro', icona: 'briefcase', domanda: 'Dove è il lavoro?' }
  ];
  const PREFERITI_MAX = 4;
  let preferitoInCorso = null;
  let preferitiModifica = false;

  function preferitiSalvati() {
    const salvati = leggiJSON(K_PREFERITI);
    return salvati && typeof salvati === 'object' ? salvati : {};
  }

  // Nomi, ordine e preferiti aggiunti stanno nella stessa voce (`_meta`): una
  // chiave in meno da dichiarare nella cookie policy e da portare nel backup.
  function preferitiMeta() {
    const meta = preferitiSalvati()._meta;
    const m = meta && typeof meta === 'object' ? meta : {};
    return {
      nomi: m.nomi && typeof m.nomi === 'object' ? m.nomi : {},
      ordine: Array.isArray(m.ordine) ? m.ordine.filter((slot) => typeof slot === 'string') : [],
      extra: Array.isArray(m.extra)
        ? m.extra.filter((voce) => voce && typeof voce.slot === 'string' && typeof voce.etichetta === 'string')
          .slice(0, PREFERITI_MAX)
        : []
    };
  }

  function scriviPreferitiMeta(meta) {
    const salvati = preferitiSalvati();
    salvati._meta = meta;
    scrivi(K_PREFERITI, JSON.stringify(salvati));
  }

  // Casa e lavoro sono i due posti di sempre; chi vuole può rinominarli e
  // aggiungerne altri, e l'ordine è quello scelto nel menu.
  function elencoPreferiti() {
    const meta = preferitiMeta();
    const base = PREFERITI_BASE.map((voce) => ({
      slot: voce.slot,
      etichetta: meta.nomi[voce.slot] || voce.etichetta,
      icona: voce.icona,
      domanda: voce.domanda
    }));
    const extra = meta.extra.map((voce) => ({
      slot: voce.slot,
      etichetta: voce.etichetta,
      icona: 'map-pin',
      domanda: 'Dove si trova ' + voce.etichetta + '?'
    }));
    const tutti = base.concat(extra);
    if (!meta.ordine.length) return tutti;
    const posizione = (slot) => {
      const indice = meta.ordine.indexOf(slot);
      return indice < 0 ? 999 : indice;
    };
    return tutti.slice().sort((a, b) => posizione(a.slot) - posizione(b.slot));
  }

  function vocePreferito(slot) {
    return elencoPreferiti().find((voce) => voce.slot === slot) || null;
  }

  // Solo quelli ancora risolvibili: una fermata sparita dal dataset non deve
  // lasciare un pulsante che non porta da nessuna parte.
  function preferitiValidi() {
    const salvati = preferitiSalvati();
    return elencoPreferiti()
      .map((voce) => ({ slot: voce.slot, etichetta: voce.etichetta, icona: voce.icona, luogo: luogoRipristinato(salvati[voce.slot]) }))
      .filter((voce) => voce.luogo && voce.luogo.lat != null);
  }

  function salvaPreferito(slot, luogo) {
    if (!vocePreferito(slot)) return false;
    const compatto = luogo ? luogoSalvato(luogo) : null;
    if (luogo && !compatto) {
      mostraToast('La posizione attuale cambia: scegli una fermata o un indirizzo');
      return false;
    }
    const salvati = preferitiSalvati();
    if (compatto) salvati[slot] = compatto;
    else {
      delete salvati[slot];
      // Un preferito aggiunto senza posto non ha senso: si toglie anche dal menu.
      const meta = preferitiMeta();
      if (meta.extra.some((voce) => voce.slot === slot)) {
        meta.extra = meta.extra.filter((voce) => voce.slot !== slot);
        meta.ordine = meta.ordine.filter((s) => s !== slot);
        delete meta.nomi[slot];
        salvati._meta = meta;
      }
    }
    scrivi(K_PREFERITI, JSON.stringify(salvati));
    renderPreferiti();
    return true;
  }

  function rinominaPreferito(slot) {
    const voce = vocePreferito(slot);
    if (!voce) return;
    const nome = typeof window.prompt === 'function'
      ? window.prompt(testoUI('Nome del preferito', 'Favourite name'), voce.etichetta) : null;
    if (nome == null) return;
    const pulito = String(nome).trim().slice(0, 20);
    if (!pulito) return;
    const meta = preferitiMeta();
    meta.nomi[slot] = pulito;
    scriviPreferitiMeta(meta);
    renderPreferiti();
  }

  function spostaPreferito(slot, direzione) {
    const ordine = elencoPreferiti().map((voce) => voce.slot);
    const indice = ordine.indexOf(slot);
    const destinazione = indice + direzione;
    if (indice < 0 || destinazione < 0 || destinazione >= ordine.length) return;
    ordine.splice(destinazione, 0, ordine.splice(indice, 1)[0]);
    const meta = preferitiMeta();
    meta.ordine = ordine;
    scriviPreferitiMeta(meta);
    renderPreferiti();
  }

  function aggiungiPreferito() {
    const elenco = elencoPreferiti();
    if (elenco.length >= PREFERITI_MAX) {
      mostraToast(testoUI('Al massimo ' + PREFERITI_MAX + ' preferiti',
        'At most ' + PREFERITI_MAX + ' favourites'));
      return;
    }
    const nome = typeof window.prompt === 'function'
      ? window.prompt(testoUI('Nome del nuovo preferito, per esempio «Università»',
        'Name of the new favourite, for example “University”'), '') : null;
    if (nome == null) return;
    const pulito = String(nome).trim().slice(0, 20);
    if (!pulito) return;
    if (elenco.some((voce) => voce.etichetta.toLowerCase() === pulito.toLowerCase())) {
      mostraToast(testoUI('Hai già un preferito con questo nome',
        'You already have a favourite with this name'));
      return;
    }
    const usati = elenco.map((voce) => voce.slot);
    let slot = '';
    for (let numero = 3; numero <= 9 && !slot; numero += 1) {
      if (usati.indexOf('p' + numero) < 0) slot = 'p' + numero;
    }
    if (!slot) return;
    const meta = preferitiMeta();
    meta.extra = meta.extra.concat([{ slot: slot, etichetta: pulito }]);
    meta.ordine = usati.concat(slot);
    scriviPreferitiMeta(meta);
    // Subito la ricerca: un preferito senza posto non serve a niente.
    apriCercaPreferito(slot);
  }

  // Il menu mostra sempre lo stato vero: nessun preferito "fantasma" se il
  // posto è stato rimosso o non si risolve più.
  function renderPreferiti() {
    const riquadro = $('menu-preferiti');
    if (riquadro) {
      const validi = preferitiValidi();
      const elenco = elencoPreferiti();
      // La modifica si accende dal titolo della sezione: una sola azione,
      // senza una riga di link in fondo all'elenco.
      window.Interfaccia.monta(riquadro, 'Preferiti', {
        voci: elenco.map((voce) => {
          const scelto = validi.find((v) => v.slot === voce.slot);
          return {
            slot: voce.slot,
            etichetta: voce.etichetta,
            icona: voce.icona,
            scelto: !!scelto,
            nomeBreve: scelto ? nomeBreve(scelto.luogo.nome) : '',
            acceso: !!(scelto && avvisoAttivo(voce.slot))
          };
        }),
        modifica: preferitiModifica,
        puoAggiungere: elenco.length < PREFERITI_MAX
      });
    }
    aggiornaShell({ menu: { preferitiModifica: !!preferitiModifica } });
    if (vistaAttiva === 'percorso' && !(sel.partenza && sel.destinazione)) renderPercorso();
  }

  /* --- Avvisi sul prossimo bus --------------------------------------- */
  // Notifica locale: non c'è un server, quindi parte solo mentre l'app è
  // aperta o in background recente. Con l'app chiusa del tutto servirebbe un
  // push con un backend, che qui non esiste.
  const AVVISO_MINUTI = 5;
  const AVVISO_INTERVALLO = 60000;
  const AVVISO_ARRIVO_MINUTI = 2;
  const AVVISO_ARRIVO_INTERVALLO = 15000;
  const PASSO_MINUTO_METRI = 75;      // 4,5 km/h: passo normale, semafori compresi
  let avvisiTimer = null;
  let avvisiArrivoTimer = null;
  const avvisiInviati = new Set();
  const avvisiArrivoInviati = new Set();

  function avvisiSalvati() {
    const salvati = leggiJSON(K_AVVISI);
    return salvati && typeof salvati === 'object' ? salvati : {};
  }

  function avvisoAttivo(slot) {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return false;
    return !!avvisiSalvati()[slot];
  }

  function scriviAvviso(slot, attivo) {
    const salvati = avvisiSalvati();
    if (attivo) salvati[slot] = true;
    else delete salvati[slot];
    scrivi(K_AVVISI, JSON.stringify(salvati));
  }

  async function mostraNotifica(titolo, corpo, fermataId, tag, extra) {
    // L'ultima corsa arriva anche dal Worker: lo stesso tag sostituisce la
    // notifica gemella, ma senza un secondo avviso sonoro.
    const deduplica = /^ultima-/.test(String(tag || ''));
    const opzioni = Object.assign({
      body: corpo,
      icon: './icons/icon-192.png',
      badge: './icons/icon-192.png',
      tag: tag || 'muovi-bologna-avviso',
      renotify: !deduplica,
      data: { fermata: fermataId || '' }
    }, extra || {});
    try {
      const registrazione = await navigator.serviceWorker.ready;
      if (registrazione && registrazione.showNotification) {
        await registrazione.showNotification(titolo, opzioni);
        return true;
      }
    } catch (errore) { /* si prova con la notifica diretta */ }
    try {
      // Su Android new Notification() non è ammesso: resta un ripiego desktop.
      new Notification(titolo, opzioni);
      return true;
    } catch (errore) {
      return false;
    }
  }

  // Fermata da interrogare per un preferito: per un indirizzo vale la palina
  // più vicina, come per il tempo reale della scheda fermata.
  function fermataPerAvviso(luogo) {
    if (!luogo) return null;
    if (!eIndirizzo(luogo) && lineeDaInterrogare(luogo).length) return palinaConLinee(luogo);
    if (luogo.lat == null || luogo.lon == null) return null;
    return fermateVicine(luogo.lat, luogo.lon, 1)[0] || null;
  }

  // Minuti a piedi da un indirizzo alla fermata: distanza in linea d'aria con
  // un 25% di allungo per le strade. È una stima, e la notifica lo dice.
  function minutiCammino(da, a) {
    if (!da || !a) return null;
    const km = Tariffe.distanzaKm(da, a);
    if (km == null) return null;
    return Math.max(1, Math.round((km * 1000 * 1.25) / PASSO_MINUTO_METRI));
  }

  // Da casa serve uscire prima: la soglia diventa il cammino più un minuto di
  // margine. Sotto i tre minuti la fermata è sotto casa e vale l'avviso fisso.
  function minutiPerUscire(luogo, fermata) {
    if (!luogo || !fermata || !eIndirizzo(luogo)) return null;
    const minuti = minutiCammino(luogo, fermata);
    return minuti != null && minuti >= 3 ? minuti : null;
  }

  async function controllaAvvisi() {
    const attivi = preferitiValidi().filter((voce) => avvisoAttivo(voce.slot));
    if (!attivi.length) return;
    const giorno = oggiISO();
    for (const voce of attivi) {
      const fermata = fermataPerAvviso(voce.luogo);
      if (!fermata) continue;
      const linea = lineeDaInterrogare(fermata)[0];
      if (!linea) continue;
      let arrivi = [];
      try {
        arrivi = parseHellobus(await queryHellobus(fermata.id, linea));
      } catch (errore) {
        continue;
      }
      // Da un indirizzo la soglia è il tempo a piedi: l'avviso serve a uscire
      // di casa, non a sapere che il bus passerà mentre sei ancora sul divano.
      const esci = minutiPerUscire(voce.luogo, fermata);
      const soglia = esci || AVVISO_MINUTI;
      const prossimo = arrivi
        .filter((a) => a.minuti != null && a.minuti >= 0 && a.minuti <= soglia)
        .sort((a, b) => a.minuti - b.minuti)[0];
      if (!prossimo) continue;
      const chiave = [voce.slot, prossimo.linea, prossimo.ora, giorno].join('|');
      if (avvisiInviati.has(chiave)) continue;
      avvisiInviati.add(chiave);
      const titolo = esci
        ? 'Esci ora: bus ' + prossimo.linea + ' tra ' + prossimo.minuti + ' min'
        : 'Bus ' + prossimo.linea + ' tra ' + prossimo.minuti + ' min';
      const corpo = esci
        ? voce.etichetta + ' · ' + esci + ' min a piedi fino a ' + nomeBreve(fermata.nome) +
          ' · bus alle ' + prossimo.ora
        : voce.etichetta + ' · ' + nomeBreve(voce.luogo.nome) + ' · ' + prossimo.ora;
      await mostraNotifica(titolo, corpo, fermata.id, esci ? 'esci-' + chiave : 'avviso-' + voce.slot);
      await avvisaUltimaCorsa(voce, fermata, giorno);
    }
    // I promemoria del Worker seguono quello che l'app ha appena calcolato.
    sincronizzaPush();
  }

  /* ------------------------------------------------------------------ *
   * Ultima corsa
   * ------------------------------------------------------------------ */
  // La sera l'errore che costa non è perdere un bus, è perdere l'ultimo. Una
  // notifica sola per fermata e per giorno, un quarto d'ora prima.
  const ULTIMA_SOGLIA = 15;
  const K_ULTIME = 'tperzc_ultime_v1';

  function ultimaCorsaDaFermata(fermata) {
    const indice = lineeIndice();
    if (!indice || !fermata) return null;
    const attive = serviziDelGiorno();
    let migliore = null;
    lineaDi(fermata).forEach((nome) => {
      const linea = Linee.lineaDi(indice, nome);
      if (!linea) return;
      // Senza capolinea si guardano tutte le direzioni: la domanda è «l'ultimo
      // bus che passa di qui stasera», non «l'ultimo verso una direzione».
      const ultima = Linee.ultimaAllaFermata(linea, null, fermata.id, attive);
      if (ultima && (!migliore || ultima.secondi > migliore.secondi)) {
        migliore = { secondi: ultima.secondi, corsa: ultima.corsa, linea: linea.nome };
      }
    });
    return migliore;
  }

  // La guardia è su disco: senza, ogni ricarica nella mezz'ora finale avrebbe
  // ripetuto la stessa notifica.
  function ultimaGiaAvvisata(chiave) {
    const salvate = leggiJSON(K_ULTIME) || {};
    return !!salvate[chiave];
  }

  function segnaUltimaAvvisata(chiave) {
    const salvate = leggiJSON(K_ULTIME) || {};
    salvate[chiave] = Date.now();
    // Bastano gli ultimi giorni: la chiave contiene già la data.
    Object.keys(salvate).forEach((voce) => {
      if (Date.now() - Number(salvate[voce]) > 8 * 24 * 3600 * 1000) delete salvate[voce];
    });
    scrivi(K_ULTIME, JSON.stringify(salvate));
  }

  // Con il push attivo il promemoria lo tiene il Worker: così l'ultima corsa
  // arriva anche se l'app è chiusa da ore. Venti minuti prima, una volta al
  // giorno, solo per le fermate con gli avvisi accesi.
  // Le partenze vere dei preferiti con gli avvisi accesi, lette dall'orario
  // GTFS e datate sul Worker: «Bus 13 tra 5 min» arriva anche con l'app chiusa,
  // con la stessa soglia della notifica locale (5 minuti, o il tempo a piedi
  // quando il preferito è un indirizzo). Oltre dodici ore non si va: tanto
  // l'app risincronizza la prossima volta che si apre.
  const PUSH_BUS_QUANTI = 6;
  const PUSH_BUS_FINESTRA_ORE = 7 * 24;
  const PUSH_BUS_DISTANZA_MIN = 10;

  // Pioggia prevista per l'ora della partenza: Open-Meteo dà le probabilità
  // orarie di una settimana in una chiamata sola, e si tiene per un'ora.
  // Senza rete non si inventa niente: il promemoria resta all'asciutto.
  const PIOGGIA_TTL = 3600 * 1000;
  const pioggiaPrevista = { ts: 0, ore: null, caricamento: false };

  async function caricaPioggia() {
    if (pioggiaPrevista.caricamento) return;
    if (pioggiaPrevista.ore && Date.now() - pioggiaPrevista.ts < PIOGGIA_TTL) return;
    pioggiaPrevista.caricamento = true;
    try {
      const risposta = await fetch(METEO_URL + '?latitude=44.4944&longitude=11.3437' +
        '&hourly=precipitation_probability&forecast_days=7&timezone=Europe%2FRome',
      { cache: 'no-store' });
      if (!risposta.ok) throw new Error('pioggia ' + risposta.status);
      const dati = await risposta.json();
      const orari = (dati.hourly && dati.hourly.time) || [];
      const valori = (dati.hourly && dati.hourly.precipitation_probability) || [];
      const mappa = {};
      orari.forEach((testo, indice) => {
        mappa[String(testo).slice(0, 13)] = Number(valori[indice]) || 0;
      });
      pioggiaPrevista.ore = mappa;
      pioggiaPrevista.ts = Date.now();
    } catch (errore) {
      pioggiaPrevista.ore = pioggiaPrevista.ore || null;
    } finally {
      pioggiaPrevista.caricamento = false;
    }
  }

  function probabilitaPioggia(quandoMs) {
    if (!pioggiaPrevista.ore) return 0;
    const d = new Date(Number(quandoMs));
    return pioggiaPrevista.ore[isoDi(d) + 'T' + due(d.getHours())] || 0;
  }

  // Gli avvisi di ritardo si spengono da soli: chi non li vuole non deve
  // rinunciare a tutti i promemoria. Default acceso.
  function avvisiRitardoAttivi() {
    return leggi(K_PUSH_RITARDI) !== '0';
  }

  // Fascia in cui i push automatici non devono suonare. La scelta vive nel
  // telefono e viene inviata al Worker; due orari uguali spengono il silenzio.
  const SILENZIO_PUSH_DEFAULT = { da: '23:00', a: '06:00' };

  function normalizzaSilenzioPush(valore) {
    const scelte = valore && typeof valore === 'object' ? valore : {};
    const valido = (testo) => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(testo || ''));
    return {
      da: valido(scelte.da) ? String(scelte.da) : SILENZIO_PUSH_DEFAULT.da,
      a: valido(scelte.a) ? String(scelte.a) : SILENZIO_PUSH_DEFAULT.a
    };
  }

  function silenzioPush() {
    return normalizzaSilenzioPush(leggiJSON(K_PUSH_SILENZIO));
  }

  function scriviSilenzioPush(scelte) {
    const normalizzate = normalizzaSilenzioPush(scelte);
    scrivi(K_PUSH_SILENZIO, JSON.stringify(normalizzate));
    return normalizzate;
  }

  function testoFasciaSilenzio(scelte) {
    return scelte.da + '–' + scelte.a;
  }

  function promemoriaProssimiBus() {
    const elenco = [];
    if (!window.Push || typeof Push.pianificaPartenze !== 'function') return elenco;
    if (typeof TPERRouting === 'undefined' || !TPERRouting.partenzeFermata) return elenco;
    preferitiValidi().filter((voce) => avvisoAttivo(voce.slot)).forEach((voce) => {
      const fermata = fermataPerAvviso(voce.luogo);
      if (!fermata) return;
      const esci = minutiPerUscire(voce.luogo, fermata);
      const soglia = esci || AVVISO_MINUTI;
      const partenze = [];
      // Oggi e domani: il servizio comincia alle 04:00, quindi una corsa dopo
      // mezzanotte appartiene al giorno prima.
      for (let scarto = 0; scarto <= 6; scarto += 1) {
        const giorno = new Date();
        giorno.setHours(12, 0, 0, 0);
        giorno.setDate(giorno.getDate() + scarto);
        const iso = isoDi(giorno);
        const base = dataDaGiornoEOra(iso, '04:00').getTime();
        let corse = [];
        try {
          corse = TPERRouting.partenzeFermata(fermata.id, dataDaGiornoEOra(iso, '04:00')) || [];
        } catch (errore) {
          corse = [];
        }
        corse.forEach((corsa) => {
          partenze.push({
            linea: corsa.linea,
            orario: corsa.orario,
            quando: base + (Number(corsa.orario) - 4 * 3600) * 1000
          });
        });
      }
      const tag = 'avviso-' + voce.slot;
      const prossime = Push.pianificaPartenze(partenze, Date.now(), {
        sogliaMinuti: soglia,
        quanti: PUSH_BUS_QUANTI,
        finestraOre: PUSH_BUS_FINESTRA_ORE,
        distanzaMinima: PUSH_BUS_DISTANZA_MIN
      });
      const silenzio = silenzioPush();
      prossime.forEach((corsa) => {
        // Se all'ora della partenza è previsto bagnato si esce prima.
        const extra = Push.minutiPioggia(probabilitaPioggia(corsa.partenza));
        const quando = corsa.quando - extra * 60000;
        if (Push.inSilenzio(quando, tag, silenzio)) return;
        const minutiUscita = soglia + extra;
        elenco.push({
          id: 'bus-' + voce.slot + '-' + corsa.linea + '-' + Math.round(corsa.quando / 60000),
          quando: quando,
          titolo: esci
            ? 'Esci ora: bus ' + corsa.linea + ' tra ' + minutiUscita + ' min'
            : 'Bus ' + corsa.linea + ' tra ' + minutiUscita + ' min',
          corpo: voce.etichetta + ' · ' + nomeBreve(fermata.nome) + ' · bus alle ' + hhmm(corsa.orario),
          fermata: fermata.id,
          tag: tag
        });
      });
      // Un solo controllo di ritardo per il primo bus di oggi: otto minuti
      // prima della partenza il Worker chiede a HelloBus se quel bus è in
      // ritardo. Fuori da oggi non si programma niente.
      if (avvisiRitardoAttivi() && prossime.length && typeof Push.pianificaControlloRitardo === 'function') {
        const controllo = Push.pianificaControlloRitardo(prossime[0], Date.now(), {
          anticipoMinuti: 8,
          soloGiorno: oggiISO(),
          slot: voce.slot,
          fermata: fermata.id,
          luogo: nomeBreve(fermata.nome),
          tag: 'ritardo-' + voce.slot
        });
        if (controllo) elenco.push(controllo);
      }
    });
    return elenco;
  }

  // Il viaggio calcolato viene conservato in forma minima: se l'app si chiude,
  // la guardia continua a vivere sul Worker anche senza la scheda aperta.
  function idLuogoGuardia(luogo) {
    if (luogo == null) return '';
    return String(typeof luogo === 'object' ? (luogo.id == null ? '' : luogo.id) : luogo);
  }

  function nomeLuogoGuardia(luogo) {
    if (luogo == null) return '';
    const nome = typeof luogo === 'object' ? luogo.nome : luogo;
    return nome ? nomeBreve(nome) : '';
  }

  function alternativaGuardia(esito) {
    const corrente = esito && esito.tappe && esito.tappe[0];
    if (!corrente) return '';
    const alternativa = (routing.opzioni || [])
      .filter((voce) => voce && voce !== esito && Array.isArray(voce.tappe) && voce.tappe.length)
      .filter((voce) => voce.tappe[0].linea !== corrente.linea ||
        Math.abs(Number(voce.tappe[0].partenza) - Number(corrente.partenza)) > 120)
      .sort((a, b) => Number(a.arrivo) - Number(b.arrivo))[0];
    if (!alternativa) return '';
    const prima = alternativa.tappe[0];
    return ('linea ' + prima.linea + ' alle ' + hhmm(prima.partenza) +
      ' (arrivo ' + hhmm(alternativa.arrivo) + ')').slice(0, 120);
  }

  function salvaGuardia() {
    if (routing.stato !== 'ok' || !routing.esito || !Array.isArray(routing.esito.tappe) ||
      !routing.esito.tappe.length) return;
    const base = dataDaGiorno(routing.giorno);
    if (!base) return;
    const tappe = routing.esito.tappe.slice(0, 6).map((tappa) => ({
      linea: String(tappa.linea || ''),
      tipo: Number(tappa.tipo) || 3,
      da: idLuogoGuardia(tappa.da),
      daNome: nomeLuogoGuardia(tappa.da),
      a: idLuogoGuardia(tappa.a),
      aNome: nomeLuogoGuardia(tappa.a),
      partenza: Number(tappa.partenza),
      arrivo: Number(tappa.arrivo),
      inizioCorsa: tappa.inizioCorsa != null && Number.isFinite(Number(tappa.inizioCorsa))
        ? Number(tappa.inizioCorsa) : null,
      corsaId: tappa.corsaId ? String(tappa.corsaId).slice(0, 120) : '',
      capolineaId: idLuogoGuardia(tappa.capolineaId)
    })).filter((tappa) => tappa.linea && Number.isFinite(tappa.partenza) && Number.isFinite(tappa.arrivo));
    if (!tappe.length) return;
    // Anche se la prima gamba è già partita, le gambe successive possono
    // ancora avere un cambio o una cancellazione da controllare: il
    // pianificatore scarta solo le voci che non sono più programmabili.
    const precedente = leggiJSON(K_GUARDIA);
    const sessione = precedente && precedente.sessione &&
      precedente.giorno === routing.giorno &&
      Date.now() - (Number(precedente.creato) || 0) < 12 * 3600 * 1000
      ? String(precedente.sessione)
      : (Migliorie ? Migliorie.nuovoIdSessione(Date.now()) : 'v' + Date.now().toString(36));
    const guardia = {
      creato: Date.now(),
      sessione: sessione,
      giorno: routing.giorno,
      etichetta: (nomeLuogoGuardia(routing.esito.da) || 'Partenza') + ' → ' +
        (nomeLuogoGuardia(routing.esito.a) || 'Destinazione'),
      camminoIniziale: Math.max(0, Number(routing.esito.camminoIniziale) || 0),
      alternativa: alternativaGuardia(routing.esito),
      tappe: tappe
    };
    try { scrivi(K_GUARDIA, JSON.stringify(guardia)); } catch (errore) { /* storage negato */ }
  }

  function promemoriaGuardia() {
    if (!window.Push || typeof Push.pianificaGuardiePercorso !== 'function') return [];
    const guardia = leggiJSON(K_GUARDIA);
    if (!guardia || !Array.isArray(guardia.tappe) || !guardia.tappe.length) return [];
    const base = dataDaGiorno(guardia.giorno);
    if (!base) return [];
    const tappe = guardia.tappe
      .filter((tappa) => tappa && tappa.linea && Number.isFinite(Number(tappa.partenza)))
      .slice(0, 6);
    if (!tappe.length) return [];
    const prima = tappe[0];
    const primaPartenza = base.getTime() + Number(prima.partenza) * 1000;
    const pioggia = probabilitaPioggia(primaPartenza);
    return Push.pianificaGuardiePercorso(tappe, Date.now(), {
      baseMs: base.getTime(),
      giorno: guardia.giorno,
      camminoSecondi: guardia.camminoIniziale,
      pioggiaProbabilita: pioggia,
      alternativa: guardia.alternativa,
      sessione: guardia.sessione
    });
  }

  async function promemoriaPush() {
    // Senza rete si va avanti lo stesso: l'elenco esce come prima.
    await caricaPioggia();
    const elenco = [];
    const inizio = new Date();
    inizio.setHours(0, 0, 0, 0);
    preferitiValidi().filter((voce) => avvisoAttivo(voce.slot)).forEach((voce) => {
      const fermata = fermataPerAvviso(voce.luogo);
      if (!fermata) return;
      const ultima = ultimaCorsaDaFermata(fermata);
      if (!ultima) return;
      const quando = inizio.getTime() + (ultima.secondi - 20 * 60) * 1000;
      if (quando <= Date.now()) return;
      elenco.push({
        id: 'ultima-' + voce.slot + '-' + oggiISO(),
        quando: quando,
        titolo: 'Ultima corsa alle ' + hhmm(ultima.secondi),
        corpo: 'Linea ' + ultima.linea + ' da ' + nomeBreve(fermata.nome) + ': dopo non passa più',
        fermata: fermata.id,
        tag: 'ultima-' + voce.slot
      });
    });
    return promemoriaProssimiBus().concat(elenco, promemoriaGuardia(), promemoriaFeriale());
  }

  // Linee e fermate dei preferiti: bastano al Worker per confrontare gli
  // avvisi attivi senza inviare né coordinate né nomi dei luoghi.
  function preferitiPush() {
    const linee = new Set();
    const fermate = new Set();
    preferitiValidi().forEach((voce) => {
      const fermata = fermataPerAvviso(voce.luogo);
      if (!fermata) return;
      fermate.add(fermata.id);
      lineeDellaFermata(fermata).forEach((linea) => {
        if (linea && linea.base) linee.add(linea.base);
      });
    });
    return { linee: Array.from(linee), fermate: Array.from(fermate) };
  }

  async function sincronizzaPush() {
    if (!window.Push || !Push.attivo()) return;
    try {
      await Push.sincronizza(await promemoriaPush(), preferitiPush(), silenzioPush());
    } catch (errore) {
      // Il Worker o la rete non rispondono: ci riprova il giro dopo.
    }
  }

  /* ------------------------------------------------------------------ *
   * Promemoria feriale
   * ------------------------------------------------------------------ */
  // «Ogni giorno feriale alle 7:35 dimmi quando passa il prossimo bus da
  // Casa». Con l'app aperta parte la notifica locale; con il push attivo lo
  // stesso promemoria viene datato sul Worker per i prossimi giorni feriali.
  function ferialeSalvato() {
    const salvato = leggiJSON(K_FERIALE);
    return salvato && typeof salvato === 'object' ? salvato : {};
  }

  function ferialeConfig() {
    const salvato = ferialeSalvato();
    const validi = preferitiValidi();
    const ora = /^\d{2}:\d{2}$/.test(String(salvato.ora || '')) ? String(salvato.ora) : '07:35';
    const slot = validi.some((voce) => voce.slot === salvato.slot) ? salvato.slot : (validi[0] || {}).slot || '';
    const viaggio = salvato.viaggio && salvato.viaggio.da && salvato.viaggio.a
      ? { da: String(salvato.viaggio.da), a: String(salvato.viaggio.a) }
      : null;
    return { attivo: !!salvato.attivo && !!slot, ora: ora, slot: slot, ultimo: String(salvato.ultimo || ''), viaggio: viaggio };
  }

  function scriviFeriale(valori) {
    const salvato = ferialeSalvato();
    Object.keys(valori).forEach((chiave) => { salvato[chiave] = valori[chiave]; });
    scrivi(K_FERIALE, JSON.stringify(salvato));
  }

  // Prima partenza dopo l'ora scelta, dal dataset del giorno: nessuna rete,
  // così il promemoria funziona anche con il telefono in tasca e lo schermo
  // spento da un pezzo (le notifiche locali partono dall'app aperta).
  function prossimoBusDa(fermata, giorno, oraSecondi) {
    if (!fermata || typeof TPERRouting === 'undefined' || !TPERRouting.partenzeFermata) return null;
    let elenco = [];
    try {
      elenco = TPERRouting.partenzeFermata(fermata.id, dataDaGiornoEOra(giorno, '04:00')) || [];
    } catch (errore) {
      return null;
    }
    const dopo = elenco
      .filter((voce) => voce.orario >= oraSecondi)
      .sort((a, b) => a.orario - b.orario);
    return dopo[0] || null;
  }

  function oraInSecondi(ora) {
    const trovata = /^(\d{2}):(\d{2})$/.exec(String(ora || ''));
    if (!trovata) return null;
    return parseInt(trovata[1], 10) * 3600 + parseInt(trovata[2], 10) * 60;
  }

  function testoCorsaBus(bus, fermata, voce) {
    if (!bus) return 'Apri l\'app per vedere il prossimo bus da ' + nomeBreve(fermata.nome);
    return 'Linea ' + bus.linea + ' alle ' + hhmm(bus.orario) + ' da ' + nomeBreve(fermata.nome) +
      ' · ' + voce.etichetta;
  }

  // I prossimi giorni feriali con l'orario del bus già dentro: il Worker non
  // deve calcolare niente, gli basta spedire alla data giusta.
  function promemoriaFeriale() {
    const config = ferialeConfig();
    if (!config.attivo) return [];
    const voce = preferitiValidi().find((p) => p.slot === config.slot);
    const fermata = voce ? fermataPerAvviso(voce.luogo) : null;
    const secondi = oraInSecondi(config.ora);
    if (!voce || !fermata || secondi == null) return [];
    const elenco = [];
    for (let scarto = 0; scarto <= 8 && elenco.length < 7; scarto += 1) {
      const giorno = new Date();
      giorno.setHours(12, 0, 0, 0);
      giorno.setDate(giorno.getDate() + scarto);
      const indice = (giorno.getDay() + 6) % 7; // 0 = lunedì
      if (indice > 4) continue;
      const iso = isoDi(giorno);
      const quando = dataDaGiornoEOra(iso, config.ora).getTime();
      if (quando <= Date.now()) continue;
      const bus = prossimoBusDa(fermata, iso, secondi);
      elenco.push({
        id: 'feriale-' + iso,
        quando: quando,
        titolo: 'Prossimo bus da ' + voce.etichetta,
        corpo: testoCorsaBus(bus, fermata, voce),
        fermata: fermata.id,
        tag: 'feriale'
      });
    }
    return elenco;
  }

  // Notifica locale all'ora scelta, dal lunedì al venerdì.
  async function controllaFeriale() {
    const config = ferialeConfig();
    if (!config.attivo) return;
    const adesso = new Date();
    if ((adesso.getDay() + 6) % 7 > 4) return;
    if (due(adesso.getHours()) + ':' + due(adesso.getMinutes()) !== config.ora) return;
    const giorno = oggiISO();
    if (config.ultimo === giorno) return;
    const voce = preferitiValidi().find((p) => p.slot === config.slot);
    const fermata = voce ? fermataPerAvviso(voce.luogo) : null;
    const secondi = oraInSecondi(config.ora);
    if (!voce || !fermata || secondi == null) return;
    const bus = prossimoBusDa(fermata, giorno, secondi);
    // Senza un bus (orari non ancora caricati, giorno senza servizio) non si
    // segna niente: al minuto dopo si riprova, invece di perdere il promemoria.
    if (!bus) return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    scriviFeriale({ ultimo: giorno });
    await mostraNotifica(
      'Prossimo bus da ' + voce.etichetta,
      testoCorsaBus(bus, fermata, voce),
      fermata.id,
      'feriale'
    );
  }

  function renderFeriale() {
    const riga = $('menu-feriale');
    if (!riga) return;
    const config = ferialeConfig();
    const validi = preferitiValidi();
    riga.checked = config.attivo;
    const campoOra = $('menu-feriale-ora');
    if (campoOra) campoOra.value = config.ora;
    const campoLuogo = $('menu-feriale-luogo');
    if (campoLuogo) {
      window.Interfaccia.monta(campoLuogo, 'OpzioniFeriale', {
        opzioni: validi.map((voce) => ({ slot: voce.slot, etichetta: voce.etichetta }))
      });
      if (config.slot) campoLuogo.value = config.slot;
      campoLuogo.disabled = !validi.length;
    }
    const voce = vocePreferito(config.slot);
    const nome = voce ? voce.etichetta : testoUI('casa', 'home');
    aggiornaShell({ menu: { ferialeNota: !validi.length
      ? testoUI('Imposta prima un preferito: il promemoria parte da lì.',
        'Set a favourite first: the reminder starts from there.')
      : config.attivo
        ? testoUI('Ogni giorno feriale alle ' + config.ora + ', dal lunedì al venerdì, il prossimo bus da ' + nome + '.',
          'Every weekday at ' + config.ora + ', Monday to Friday, the next bus from ' + nome + '.')
        : testoUI('Un promemoria al giorno, dal lunedì al venerdì, dal preferito scelto.',
          'One reminder a day, Monday to Friday, from the chosen favourite.') } });
  }

  async function impostaFeriale(attivo) {
    if (attivo) {
      const permesso = await permessoNotifiche();
      renderNotificheMenu();
      // Il promemoria resta salvato anche senza permesso: le notifiche si
      // possono attivare dopo, e con il push il Worker non dipende da questa
      // schermata. Senza permesso, però, non arriva niente.
      if (permesso !== 'granted') {
        mostraToast(permesso === 'denied'
          ? 'Notifiche bloccate: il promemoria resta salvato ma non arriva'
          : 'Notifiche non attivate: il promemoria resta salvato ma non arriva');
      }
    }
    scriviFeriale({ attivo: !!attivo });
    renderFeriale();
    avviaAvvisi();
    sincronizzaPush();
    mostraToast(attivo
      ? testoUI('Promemoria feriale attivo', 'Weekday reminder on')
      : testoUI('Promemoria feriale spento', 'Weekday reminder off'));
  }

  function salvaPendolarismo() {
    if (routing.stato !== 'ok' || !routing.esito) {
      mostraToast('Calcola prima il viaggio che fai ogni mattina');
      return;
    }
    const tappe = routing.esito.tappe || [];
    const prima = tappe[0];
    const ultima = tappe[tappe.length - 1];
    const da = prima && idLuogoGuardia(prima.da);
    const a = ultima && idLuogoGuardia(ultima.a);
    if (!da || !a) {
      mostraToast('Il viaggio deve partire e arrivare a una fermata');
      return;
    }
    scriviFeriale({ viaggio: { da: da, a: a }, attivo: true });
    // Il viaggio appena salvato non deve far comparire subito il briefing
    // del mattino sopra il pannello: si mostrerà dal prossimo giorno.
    scrivi(K_BRIEFING, oggiISO());
    renderFeriale();
    renderPendolarismo();
    sincronizzaPush();
    mostraToast('Viaggio feriale salvato: il briefing usa questa tratta');
  }

  function lineePendolarismo() {
    const config = ferialeConfig();
    if (config.viaggio && routing.stato === 'ok' && routing.esito) {
      const tappe = routing.esito.tappe || [];
      if (tappe.length && idLuogoGuardia(tappe[0].da) === config.viaggio.da) {
        return Migliorie ? Migliorie.lineeDiEsito(routing.esito) : [];
      }
    }
    const guardia = leggiJSON(K_GUARDIA);
    return guardia && Array.isArray(guardia.tappe)
      ? guardia.tappe.map((tappa) => tappa.linea).filter(Boolean)
      : [];
  }

  function renderPendolarismo() {
    if (!$('menu-pendolarismo-nota')) return;
    const config = ferialeConfig();
    if (!config.viaggio) {
      aggiornaShell({ menu: { pendolarismoNota: 'Nessun viaggio salvato: calcola la tratta Casa → Lavoro e tocca «Salva come viaggio feriale» nel riepilogo.' } });
      return;
    }
    const da = fermataPerId(config.viaggio.da);
    const a = fermataPerId(config.viaggio.a);
    const riepilogo = Migliorie
      ? Migliorie.riepilogoSettimana(storicoRitardi(), lineePendolarismo(), Date.now())
      : { testo: '' };
    aggiornaShell({ menu: { pendolarismoNota: (da ? nomeBreve(da.nome) : config.viaggio.da) + ' → ' +
      (a ? nomeBreve(a.nome) : config.viaggio.a) + '. ' + (riepilogo.testo || '') } });
    const box = $('menu-pendolarismo-riepilogo');
    if (box) {
      window.Interfaccia.monta(box, 'RiepilogoPendolarismo', { voci: riepilogo.perLinea || [] });
    }
  }

  // Il briefing del mattino è una card, non un'altra notifica: arriva una volta
  // al giorno, solo nei giorni feriali e se c'è un viaggio salvato.
  function forseBriefingPendolarismo() {
    const config = ferialeConfig();
    if (!config.attivo || !config.viaggio || !Migliorie) return;
    const adesso = new Date();
    if ((adesso.getDay() + 6) % 7 > 4) return;
    const ora = adesso.getHours();
    if (ora < 5 || ora > 11) return;
    const oggi = oggiISO();
    if (leggi(K_BRIEFING) === oggi) return;
    if (routing.stato !== 'ok' || !routing.esito) return;
    const tappe = routing.esito.tappe || [];
    if (!tappe.length || idLuogoGuardia(tappe[0].da) !== config.viaggio.da) return;
    const riepilogo = Migliorie.riepilogoSettimana(storicoRitardi(), lineePendolarismo(), Date.now());
    const testo = Migliorie.testoBriefingPendolarismo(routing.esito, riepilogo);
    scrivi(K_BRIEFING, oggi);
    mostraAvvisoVisivo({
      tipo: 'briefing',
      titolo: 'Buongiorno: il tuo viaggio',
      testo: testo,
      nota: 'Il briefing del mattino usa il viaggio feriale salvato e lo storico delle linee.',
      chiave: 'briefing-' + oggi
    });
  }

  /* ------------------------------------------------------------------ *
   * Interruzioni verificate e alternative sulla mappa
   * ------------------------------------------------------------------ */
  let interruzioniMarker = [];
  let cantieriMarker = [];
  let popupCantiere = null;

  function interruzioniAttive() {
    if (!Migliorie || !Avvisi) return [];
    const dati = avvisiStato.dati;
    const elenco = dati && Array.isArray(dati.avvisi) ? dati.avvisi : [];
    return Migliorie.interruzioni(elenco, oggiISO());
  }

  function aggiornaInterruzioni() {
    const elenco = interruzioniAttive();
    aggiornaShell({ mappa: {
      interruzioni: !!elenco.length,
      interruzioniBadge: elenco.length > 9 ? '9+' : String(elenco.length)
    } });
    if (elenco.length) disegnaInterruzioni(elenco, false);
    else pulisciInterruzioniMappa();
  }

  function pulisciInterruzioniMappa() {
    interruzioniMarker.forEach((marker) => { try { marker.remove(); } catch (errore) { /* già rimossi */ } });
    interruzioniMarker = [];
  }

  function disegnaInterruzioni(elenco, inquadra) {
    pulisciInterruzioniMappa();
    if (!mappa || typeof mappa.addTo !== 'function') return;
    const viste = new Set();
    (elenco || []).forEach((voce) => {
      (voce.fermate || []).forEach((id) => {
        if (viste.has(id)) return;
        const fermata = fermataPerId(id);
        if (!fermata || fermata.lat == null || fermata.lon == null) return;
        viste.add(id);
        const nodo = window.Interfaccia.ospite('MarkerInterruzione', {
          etichetta: 'Interruzione a ' + nomeBreve(fermata.nome),
          onApri: () => mostraInterruzioni()
        });
        const marker = new maplibregl.Marker({ element: nodo, anchor: 'center' })
          .setLngLat([fermata.lon, fermata.lat])
          .addTo(mappa);
        interruzioniMarker.push(marker);
      });
    });
    if (inquadra && interruzioniMarker.length) {
      const confini = interruzioniMarker.map((m) => m.getLngLat());
      const lng = confini.map((c) => c.lng);
      const lat = confini.map((c) => c.lat);
      mappa.fitBounds([[Math.min.apply(null, lng), Math.min.apply(null, lat)],
        [Math.max.apply(null, lng), Math.max.apply(null, lat)]], { padding: 70, maxZoom: 15 });
    }
  }

  function mostraInterruzioni() {
    const elenco = interruzioniAttive();
    const voci = elenco.map((voce, indice) => {
      const linee = Array.isArray(voce.linee) ? voce.linee : [];
      const fermate = (voce.fermate || []).map((id) => {
        const fermata = fermataPerId(id);
        return fermata ? { id: id, nome: nomeBreve(fermata.nome) } : null;
      }).filter(Boolean);
      return {
        chiave: voce.id || ('interruzione-' + indice),
        titolo: voce.titolo || '',
        testo: voce.testo || '',
        linee: linee,
        fermate: fermate,
        meta: (voce.fonte || 'Fonte non indicata') +
          (voce.aggiornato ? ' · ' + dataEstesa(voce.aggiornato) : ''),
        lineaAlternativa: linee.length ? linee[0] : '',
        fonteUrl: voce.fonteUrl || ''
      };
    });
    const contenitore = apriPannelloReattivo('pannello-interruzioni', 'Interruzioni sulla mappa');
    window.Pannelli.interruzioni(contenitore, { elenco: voci });
    disegnaInterruzioni(elenco, true);
  }

  /* ------------------------------------------------------------------ *
   * Cantieri stradali sulla mappa
   * ------------------------------------------------------------------ */
  function pulisciCantieriMappa() {
    cantieriMarker.forEach((marker) => { try { marker.remove(); } catch (errore) { /* già rimossi */ } });
    cantieriMarker = [];
  }

  function chiudiCantiereScelto() {
    if (!popupCantiere) return;
    try { popupCantiere.remove(); } catch (errore) { /* già chiuso */ }
    popupCantiere = null;
  }

  function aggiornaCantieriMappa() {
    if (!mappa || typeof maplibregl === 'undefined') return;
    pulisciCantieriMappa();
    if (!livelloMappaAttivo('cantieri')) return;
    const dati = cantieriStato && cantieriStato.dati;
    const elenco = dati && Array.isArray(dati.cantieri) ? dati.cantieri : [];
    if (!elenco.length || typeof Cantieri === 'undefined') return;
    const oggi = oggiISO();
    elenco.forEach((cantiere) => {
      if (!cantiere || cantiere.lat == null || cantiere.lon == null) return;
      if (typeof Cantieri.inCorso === 'function' && !Cantieri.inCorso(cantiere, oggi)) return;
      const indirizzo = cantiere.indirizzo || 'Cantiere stradale';
      const nodo = window.Interfaccia.ospite('MarkerCantiere', {
        id: cantiere.id,
        etichetta: 'Cantiere in ' + indirizzo,
        restrizione: !!cantiere.restrizione,
        onApri: () => mostraCantiereToccato(cantiere)
      });
      const marker = new maplibregl.Marker({ element: nodo, anchor: 'center' })
        .setLngLat([cantiere.lon, cantiere.lat])
        .addTo(mappa);
      cantieriMarker.push(marker);
    });
  }

  function formattaGiornoCantiere(iso) {
    const parti = String(iso || '').split('-');
    return parti.length === 3 ? parti[2] + '/' + parti[1] + '/' + parti[0] : '';
  }

  function mostraCantiereToccato(cantiere) {
    if (!mappa || !cantiere || typeof maplibregl === 'undefined') return;
    chiudiCantiereScelto();
    const dati = cantieriStato && cantieriStato.dati;
    const nodo = window.Interfaccia.ospite('CantiereScheda', {
      indirizzo: cantiere.indirizzo || 'Cantiere stradale',
      quartiere: cantiere.quartiere || '',
      stato: cantiere.stato || '',
      misura: cantiere.misura || '',
      descrizione: cantiere.descrizione || '',
      note: cantiere.note || '',
      fine: formattaGiornoCantiere(cantiere.fine),
      fonteUrl: (dati && dati.fonteUrl) || (typeof Cantieri !== 'undefined' ? Cantieri.FONTE_URL : '')
    });
    popupCantiere = new maplibregl.Popup({
      closeButton: false,
      closeOnClick: false,
      offset: 14,
      className: 'zona-popup cantiere-popup',
      maxWidth: '280px'
    }).setLngLat([cantiere.lon, cantiere.lat]).setDOMContent(nodo).addTo(mappa);
  }

  /* ------------------------------------------------------------------ *
   * Rivendite TPER sulla mappa
   * ------------------------------------------------------------------ */
  let rivenditeMarker = [];
  let popupRivendita = null;
  let rivenditeMappaChiave = '';

  function pulisciRivenditeMappa() {
    rivenditeMarker.forEach((marker) => { try { marker.remove(); } catch (errore) { /* già rimosse */ } });
    rivenditeMarker = [];
  }

  function chiudiRivenditaScelta() {
    if (!popupRivendita) return;
    try { popupRivendita.remove(); } catch (errore) { /* già chiuso */ }
    popupRivendita = null;
  }

  // Riferimenti per le rivendite più vicine: partenza e destinazione del
  // viaggio, oppure la fermata aperta negli orari.
  function riferimentiRivendite() {
    const punti = [];
    const aggiungi = (ruolo, luogo) => {
      if (!luogo || luogo.lat == null || luogo.lon == null) return;
      punti.push({ ruolo: ruolo, lat: Number(luogo.lat), lon: Number(luogo.lon) });
    };
    if (vistaAttiva === 'orari' && !navigazione.attiva) {
      aggiungi('fermata', fermataLive());
      return punti;
    }
    if (sel.destinazione) aggiungi('partenza', sel.partenza);
    aggiungi('destinazione', sel.destinazione);
    if (!punti.length) {
      if (posizioneUtente) aggiungi('posizione', posizioneUtente);
      else if (mappa && mappa.getCenter) {
        const centro = mappa.getCenter();
        aggiungi('mappa', { lat: centro.lat, lon: centro.lng });
      }
    }
    return punti;
  }

  function aggiornaRivenditeMappa() {
    if (!mappa || typeof maplibregl === 'undefined') return;
    if (!livelloMappaAttivo('rivendite')) {
      if (rivenditeMappaChiave) {
        rivenditeMappaChiave = '';
        pulisciRivenditeMappa();
        chiudiRivenditaScelta();
      }
      return;
    }
    const dati = rivenditeStato && rivenditeStato.dati;
    const elenco = dati && Array.isArray(dati.rivendite) ? dati.rivendite : [];
    const punti = riferimentiRivendite();
    const chiave = [dati ? dati.aggiornato : '', elenco.length,
      punti.map((p) => p.ruolo + ':' + p.lat + ',' + p.lon).join('|')].join('#');
    if (chiave === rivenditeMappaChiave) return;
    rivenditeMappaChiave = chiave;
    pulisciRivenditeMappa();
    chiudiRivenditaScelta();
    if (!elenco.length || !punti.length || typeof Rivendite === 'undefined') return;
    Rivendite.vicinePerPunti(punti, elenco, { perPunto: Rivendite.MAX_VICINE }).forEach((voce) => {
      const rivendita = voce.rivendita;
      const nodo = window.Interfaccia.ospite('MarkerRivendita', {
        id: rivendita.id,
        etichetta: 'Rivendita TPER ' + (rivendita.nome || rivendita.indirizzo || ''),
        onApri: () => mostraRivenditaToccata(rivendita)
      });
      const marker = new maplibregl.Marker({ element: nodo, anchor: 'center' })
        .setLngLat([rivendita.lon, rivendita.lat]).addTo(mappa);
      rivenditeMarker.push(marker);
    });
  }

  function distanzaTesto(distanza) {
    const metri = Math.round(Number(distanza) || 0);
    return metri < 1000 ? metri + ' m' : (metri / 1000).toFixed(1).replace('.', ',') + ' km';
  }

  // Testo dello stato di apertura calcolato con l'ora ufficiale dell'app.
  function statoRivenditaOra(rivendita) {
    const adesso = Tempo.adesso();
    const esito = Rivendite.statoOra(rivendita, Tempo.giornoSettimana(adesso), Tempo.minutiGiorno(adesso));
    let testo = 'Orari non indicati';
    if (esito.stato === 'aperto') testo = 'Aperto fino alle ' + esito.fino;
    else if (esito.stato === 'chiuso') {
      testo = esito.apre ? 'Chiuso · apre alle ' + esito.apre
        : (esito.oggiChiuso ? 'Chiuso oggi' : 'Chiuso');
    }
    return { stato: esito.stato, statoTesto: testo };
  }

  function rivenditeVicineDati(fermata) {
    const dati = rivenditeStato && rivenditeStato.dati;
    const elenco = dati && Array.isArray(dati.rivendite) ? dati.rivendite : [];
    if (!fermata || !elenco.length || !Rivendite) return [];
    return Rivendite.vicine(fermata, elenco, { max: Rivendite.MAX_VICINE }).map((voce) => {
      const r = voce.rivendita;
      const stato = statoRivenditaOra(r);
      return {
        id: r.id,
        nome: r.nome || 'Rivendita TPER',
        indirizzo: r.indirizzo || '',
        distanza: distanzaTesto(voce.distanza),
        orari: Rivendite.testoOrari(r),
        sosta: !!r.sosta,
        stato: stato.stato,
        statoTesto: stato.statoTesto
      };
    });
  }

  function aggiornaDopoRivendite() {
    aggiornaRivenditeMappa();
    if (vistaAttiva === 'orari') renderLive();
  }

  function mostraRivenditaToccata(rivendita) {
    if (!mappa || !rivendita || typeof maplibregl === 'undefined') return;
    chiudiRivenditaScelta();
    const dati = rivenditeStato && rivenditeStato.dati;
    const stato = statoRivenditaOra(rivendita);
    const nodo = window.Interfaccia.ospite('RivenditaScheda', {
      nome: rivendita.nome || 'Rivendita TPER',
      stato: stato.stato,
      statoTesto: stato.statoTesto,
      indirizzo: rivendita.indirizzo || '',
      cap: rivendita.cap || '',
      comune: rivendita.comune || '',
      orari: Rivendite.orariDi(rivendita),
      chiusura: rivendita.chiusura || '',
      sosta: !!rivendita.sosta,
      fonteUrl: (dati && dati.fonteUrl) || Rivendite.FONTE_URL
    });
    popupRivendita = new maplibregl.Popup({
      closeButton: false,
      closeOnClick: false,
      offset: 14,
      className: 'zona-popup rivendita-popup',
      maxWidth: '280px'
    }).setLngLat([rivendita.lon, rivendita.lat]).setDOMContent(nodo).addTo(mappa);
  }

  /* ------------------------------------------------------------------ *
   * Bici in condivisione e colonnine sulla mappa (OpenStreetMap/Overpass)
   * ------------------------------------------------------------------ */
  const PUNTI_TTL = 3 * 60 * 1000;
  const puntiMappaStato = {
    bici: { area: '', ts: 0, punti: [], caricando: '' },
    colonnine: { area: '', ts: 0, punti: [], caricando: '' }
  };
  const puntiMappaMarker = { bici: [], colonnine: [] };
  let popupPuntoMappa = null;
  let timerPuntiMappa = null;

  function pulisciPuntiMappa(tipo) {
    const tipi = tipo ? [tipo] : ['bici', 'colonnine'];
    tipi.forEach((chiave) => {
      (puntiMappaMarker[chiave] || []).forEach((marker) => {
        try { marker.remove(); } catch (errore) { /* già rimosso */ }
      });
      puntiMappaMarker[chiave] = [];
    });
  }

  function chiudiPopupPuntoMappa() {
    if (!popupPuntoMappa) return;
    try { popupPuntoMappa.remove(); } catch (errore) { /* già chiuso */ }
    popupPuntoMappa = null;
  }

  function areaPuntiMappa() {
    if (typeof Mobilita === 'undefined' || !mappa || !mappa.getBounds) return null;
    if (typeof mappa.getZoom === 'function' && mappa.getZoom() < 8.5) return null;
    try {
      const b = mappa.getBounds();
      return Mobilita.areaQuery({
        sud: b.getSouth(), ovest: b.getWest(), nord: b.getNorth(), est: b.getEast()
      });
    } catch (errore) {
      return null;
    }
  }

  function aggiornaPuntiMappaAttivi() {
    if (livelloMappaAttivo('bici')) aggiornaPuntiMappa('bici', true);
    else pulisciPuntiMappa('bici');
    if (livelloMappaAttivo('colonnine')) aggiornaPuntiMappa('colonnine', true);
    else pulisciPuntiMappa('colonnine');
  }

  function programmaAggiornamentoPuntiMappa() {
    if (!livelloMappaAttivo('bici') && !livelloMappaAttivo('colonnine')) return;
    if (timerPuntiMappa) clearTimeout(timerPuntiMappa);
    timerPuntiMappa = setTimeout(() => {
      timerPuntiMappa = null;
      aggiornaPuntiMappaAttivi();
    }, 650);
  }

  async function scaricaPuntiOverpass(tipo, area) {
    const corpo = 'data=' + encodeURIComponent(Mobilita.queryOverpass(area, tipo));
    let ultimo = null;
    const urlElenco = [Mobilita.ENDPOINT, Mobilita.FALLBACK];
    for (let i = 0; i < urlElenco.length; i += 1) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 12000);
      try {
        const risposta = await fetch(urlElenco[i], {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
          body: corpo,
          signal: controller.signal
        });
        if (!risposta.ok) throw new Error('HTTP ' + risposta.status);
        return Mobilita.normalizzaOverpass(await risposta.json(), tipo);
      } catch (errore) {
        ultimo = errore;
      } finally {
        clearTimeout(timer);
      }
    }
    throw ultimo || new Error('Overpass non disponibile');
  }

  // Con bici e colonnine accese insieme i simboli finiscono spesso sullo stesso
  // punto: si spostano di poco in diagonale, così restano tutti toccabili.
  function offsetPuntoMappa(tipo) {
    if (!livelloMappaAttivo('bici') || !livelloMappaAttivo('colonnine')) return [0, 0];
    return tipo === 'bici' ? [-9, -9] : [9, 9];
  }

  function disegnaPuntiMappa(tipo, punti) {
    if (!mappa || typeof maplibregl === 'undefined') return;
    pulisciPuntiMappa(tipo);
    if (!livelloMappaAttivo(tipo)) return;
    (Array.isArray(punti) ? punti : []).forEach((punto) => {
      const nodo = window.Interfaccia.ospite('MarkerPuntoMappa', {
        id: punto.id,
        tipo: punto.tipo,
        etichetta: (punto.tipo === 'bici' ? 'Bici in condivisione: ' : 'Colonnina di ricarica: ') + (punto.nome || ''),
        onApri: () => mostraPuntoToccato(punto)
      });
      const marker = new maplibregl.Marker({ element: nodo, anchor: 'center', offset: offsetPuntoMappa(tipo) })
        .setLngLat([punto.lon, punto.lat])
        .addTo(mappa);
      puntiMappaMarker[tipo].push(marker);
    });
  }

  function mostraPuntoToccato(punto) {
    if (!mappa || !punto || typeof maplibregl === 'undefined') return;
    chiudiPopupPuntoMappa();
    const nodo = window.Interfaccia.ospite('PuntoMobilitaScheda', {
      punto: {
        tipo: punto.tipo,
        nome: punto.nome,
        righe: Mobilita.testoDettagli(punto),
        fonteUrl: punto.fonteUrl || Mobilita.FONTE_URL
      }
    });
    popupPuntoMappa = new maplibregl.Popup({
      closeButton: false,
      closeOnClick: false,
      offset: 14,
      className: 'zona-popup mobilita-popup',
      maxWidth: '280px'
    }).setLngLat([punto.lon, punto.lat]).setDOMContent(nodo).addTo(mappa);
  }

  function aggiornaPuntiMappa(tipo, silenzioso) {
    if (typeof Mobilita === 'undefined' || !mappa || typeof maplibregl === 'undefined') return;
    if (tipo !== 'bici' && tipo !== 'colonnine') return;
    if (!livelloMappaAttivo(tipo)) { pulisciPuntiMappa(tipo); return; }
    const area = areaPuntiMappa();
    if (!area) {
      pulisciPuntiMappa(tipo);
      if (!silenzioso) mostraToast('Ingrandisci la mappa per vedere ' + (tipo === 'bici' ? 'le bici' : 'le colonnine'));
      return;
    }
    const chiave = Mobilita.chiaveArea(area);
    const stato = puntiMappaStato[tipo];
    if (stato.area === chiave && Date.now() - stato.ts < PUNTI_TTL) {
      disegnaPuntiMappa(tipo, stato.punti);
      return;
    }
    if (stato.caricando === chiave) return;
    stato.caricando = chiave;
    scaricaPuntiOverpass(tipo, area).then((risultato) => {
      stato.caricando = '';
      if (!livelloMappaAttivo(tipo)) return;
      const attuale = areaPuntiMappa();
      if (!attuale || Mobilita.chiaveArea(attuale) !== chiave) {
        aggiornaPuntiMappa(tipo, true);
        return;
      }
      stato.area = chiave;
      stato.ts = Date.now();
      stato.punti = risultato.punti || [];
      disegnaPuntiMappa(tipo, stato.punti);
      if (!stato.punti.length && !silenzioso) mostraToast('Nessun punto nell\'area visibile.');
    }).catch(() => {
      stato.caricando = '';
      if (!silenzioso) mostraToast(tipo === 'bici' ? 'Bici non disponibili ora.' : 'Colonnine non disponibili ora.');
    });
  }

  /* ------------------------------------------------------------------ *
   * Mappa offline della zona di casa
   * ------------------------------------------------------------------ */
  // I tasselli vettoriali della mappa sono l'unica parte che smette di
  // funzionare senza rete. Restano in una cache dedicata: quello che si è già
  // visto non si riscarica (meno dati) e la zona salvata si apre anche offline.
  const CACHE_MAPPA = 'muovi-bologna-mappa';
  const TASSELLI_MAX = 900;
  let mappaInSalvataggio = false;

  function mappaAggiornata() {
    const valore = Number(leggi(K_MAPPA_AGGIORNATA));
    return valore > 0 ? valore : 0;
  }

  // Lo stile dichiara dove stanno i tasselli: si leggono dal suo JSON invece di
  // scrivere a mano un indirizzo che il fornitore può cambiare.
  async function modelliMappa() {
    const risposta = await fetch(stileMappa(), { cache: 'force-cache' });
    if (!risposta.ok) throw new Error('stile non disponibile');
    const stile = await risposta.json();
    const modelli = [];
    const fonti = stile.sources || {};
    const nomi = Object.keys(fonti);
    for (let i = 0; i < nomi.length; i += 1) {
      const fonte = fonti[nomi[i]];
      // Solo i vettoriali: le fonti raster (natural earth) esistono a pochi
      // livelli di zoom e a 12–14 risponderebbero 404 per ogni tassello.
      if (!fonte || fonte.type !== 'vector') continue;
      let tilejson = fonte;
      if (fonte.url) {
        try {
          const dettaglio = await fetch(fonte.url, { cache: 'force-cache' });
          if (!dettaglio.ok) continue;
          tilejson = await dettaglio.json();
        } catch (errore) { continue; }
      }
      (tilejson.tiles || []).forEach((modello) => {
        if (modelli.indexOf(modello) < 0) modelli.push(modello);
      });
    }
    return { modelli: modelli, stile: stile };
  }

  function indirizzoTassello(modello, z, x, y) {
    const indirizzo = String(modello)
      .replace(/\{z\}/g, z).replace(/\{x\}/g, x).replace(/\{y\}/g, y);
    // Segnaposto che non conosciamo ({ratio}, {quadkey}): meglio saltarlo che
    // salvare in cache un 404.
    return /[{}]/.test(indirizzo) ? null : indirizzo;
  }

  function impostaPulsantiMappa(disabilitati) {
    ['menu-mappa-area', 'menu-mappa-salva', 'menu-mappa-corridoio'].forEach((id) => {
      const pulsante = $(id);
      if (pulsante) pulsante.disabled = disabilitati;
    });
  }

  async function salvaAreaVisibile() {
    if (typeof caches === 'undefined') {
      mostraToast('Mappa non salvabile.');
      return;
    }
    if (mappaInSalvataggio) return;
    const area = areaMappa();
    if (!area) {
      mostraToast('Mappa non disponibile.');
      return;
    }
    // A zoom basso un'area è troppo grande per stare nei tasselli salvati:
    // meglio dirlo che salvare una mappa che sembra completa e non lo è.
    if (mappa && mappa.getZoom && mappa.getZoom() < 12) {
      mostraToast('Ingrandisci la mappa per salvare un\'area più piccola');
      return;
    }
    const punti = [];
    for (let i = 0; i < 4; i += 1) {
      for (let j = 0; j < 4; j += 1) {
        punti.push({
          lat: area.south + (area.north - area.south) * (i / 3),
          lon: area.west + (area.east - area.west) * (j / 3)
        });
      }
    }
    await scaricaMappaZone(punti, 1, "l'area visibile", 'Area visibile salvata');
  }

  async function salvaMappaCasa() {
    if (typeof caches === 'undefined') {
      mostraToast('Mappa non salvabile.');
      return;
    }
    if (mappaInSalvataggio) return;
    const casa = preferitiValidi().find((voce) => voce.slot === 'casa');
    const centro = casa && casa.luogo ? casa.luogo
      : (mappa && mappa.getCenter ? { lat: mappa.getCenter().lat, lon: mappa.getCenter().lng } : null);
    if (!centro) {
      mostraToast('Imposta Casa o sposta la mappa.');
      return;
    }
    await scaricaMappaZone([centro], 2, 'la zona di casa', 'Zona di casa salvata');
  }

  function puntiViaggiSalvati() {
    const casa = preferitiValidi().find((voce) => voce.slot === 'casa');
    const partenzaCasa = casa && casa.luogo ? casa.luogo : null;
    const punti = [];
    viaggiSalvati().forEach((viaggio) => {
      const da = viaggio.partenza || partenzaCasa;
      const a = viaggio.destinazione;
      if (!da || !a || !MappaCache || !MappaCache.interpolaPercorso) return;
      MappaCache.interpolaPercorso(da, a, 9).forEach((punto) => punti.push(punto));
    });
    return punti;
  }

  async function salvaCorridoioViaggi() {
    if (typeof caches === 'undefined') {
      mostraToast('Mappa non salvabile.');
      return;
    }
    if (mappaInSalvataggio) return;
    const punti = puntiViaggiSalvati();
    if (!punti.length) {
      mostraToast('Salva un viaggio con partenza e destinazione, poi riprova');
      return;
    }
    await scaricaMappaZone(punti, 1, 'il corridoio dei viaggi salvati', 'Corridoio dei viaggi salvato');
  }

  async function scaricaMappaZone(punti, raggio, etichetta, esitoEtichetta) {
    mappaInSalvataggio = true;
    const nota = $('menu-mappa-nota');
    impostaPulsantiMappa(true);
    mostraToast('Salvo ' + etichetta + '…');
    let dati = null;
    try {
      dati = await modelliMappa();
    } catch (errore) {
      mappaInSalvataggio = false;
      impostaPulsantiMappa(false);
      mostraToast('Mappa non raggiungibile.');
      return;
    }
    const tasselli = MappaCache && MappaCache.tasselliPercorso
      ? MappaCache.tasselliPercorso(punti, raggio)
      : [];
    const indirizzi = [];
    const aggiungi = (indirizzo) => { if (indirizzo && indirizzi.indexOf(indirizzo) < 0) indirizzi.push(indirizzo); };
    tasselli.forEach((punto) => {
      dati.modelli.forEach((modello) => aggiungi(indirizzoTassello(modello, punto[0], punto[1], punto[2])));
    });
    // Senza stile, sprite e caratteri la mappa salvata non si disegna.
    aggiungi(stileMappa());
    if (dati.stile.sprite) {
      aggiungi(dati.stile.sprite + '.json');
      aggiungi(dati.stile.sprite + '.png');
    }
    if (dati.stile.glyphs) {
      const caratteri = [];
      (dati.stile.layers || []).forEach((livello) => {
        const font = livello && livello.layout && livello.layout['text-font'];
        if (Array.isArray(font) && font.length) {
          const nome = font.join(',');
          if (caratteri.indexOf(nome) < 0) caratteri.push(nome);
        }
      });
      caratteri.forEach((font) => {
        ['0-255', '256-511'].forEach((intervallo) => {
          aggiungi(String(dati.stile.glyphs)
            .replace('{fontstack}', encodeURIComponent(font))
            .replace('{range}', intervallo));
        });
      });
    }
    const cache = await caches.open(CACHE_MAPPA);
    const totale = Math.min(indirizzi.length, TASSELLI_MAX);
    let salvati = 0;
    let byteNoti = 0;
    let conByte = 0;
    let spazioFinito = false;
    const aggiornaNota = () => {
      if (!nota) return;
      const stima = MappaCache
        ? MappaCache.stimaDownload({ totale: totale, salvati: salvati, byteNoti: byteNoti, conByte: conByte })
        : null;
      nota.textContent = 'Salvo ' + etichetta + '… ' + salvati + '/' + totale +
        (stima ? ' · circa ' + MappaCache.byteLeggibili(stima) : '');
    };
    aggiornaNota();
    for (let i = 0; i < totale; i += 1) {
      const indirizzo = indirizzi[i];
      if (await cache.match(indirizzo)) {
        salvati += 1;
        if (salvati % 10 === 0) aggiornaNota();
        continue;
      }
      try {
        const risposta = await fetch(indirizzo, { cache: 'force-cache' });
        if (risposta && (risposta.ok || risposta.type === 'opaque')) {
          const lunghezza = Number(risposta.headers.get('content-length'));
          if (lunghezza > 0) { byteNoti += lunghezza; conByte += 1; }
          await cache.put(indirizzo, risposta);
          salvati += 1;
          if (salvati % 10 === 0) aggiornaNota();
        }
      } catch (errore) {
        // Un tassello mancante non ferma gli altri; una quota esaurita sì:
        // continuare a provare produce solo errori e nessun dato in più.
        if (errore && (errore.name === 'QuotaExceededError' || errore.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
          spazioFinito = true;
          break;
        }
      }
    }
    await potaMappa(cache);
    if (salvati > 0) {
      try { scrivi(K_MAPPA_AGGIORNATA, String(Date.now())); } catch (errore) { /* storage pieno */ }
    }
    mappaInSalvataggio = false;
    impostaPulsantiMappa(false);
    await renderMappa();
    if (spazioFinito) {
      mostraToast('Spazio esaurito: salvati ' + salvati + ' file. Libera spazio e riprova.');
    } else {
      mostraToast(salvati ? esitoEtichetta + ': ' + salvati + ' file' : 'Niente da salvare: controlla la connessione');
    }
  }

  async function potaMappa(cache) {
    const chiavi = await cache.keys();
    for (let i = 0; i < chiavi.length - TASSELLI_MAX; i += 1) await cache.delete(chiavi[i]);
  }

  async function statMappa() {
    if (typeof caches === 'undefined') return { file: 0, byte: 0 };
    const cache = await caches.open(CACHE_MAPPA);
    const chiavi = await cache.keys();
    // Il peso si misura su un campione: leggere 900 corpi a ogni apertura del
    // menu bloccherebbe il telefono per niente.
    const campione = chiavi.slice(0, 80);
    let byte = 0;
    for (let i = 0; i < campione.length; i += 1) {
      const risposta = await cache.match(campione[i]);
      if (!risposta) continue;
      const lunghezza = Number(risposta.headers.get('content-length'));
      if (lunghezza > 0) byte += lunghezza;
      else {
        try { byte += (await risposta.clone().blob()).size; } catch (errore) { /* nulla */ }
      }
    }
    if (chiavi.length > campione.length && campione.length) byte = byte / campione.length * chiavi.length;
    return { file: chiavi.length, byte: Math.round(byte) };
  }

  async function renderMappa() {
    if (!$('menu-mappa-nota')) return;
    const stat = await statMappa();
    const peso = stat.byte ? ' · ' + testoUI('circa ', 'about ') + (stat.byte / 1048576).toFixed(1) + ' MB' : '';
    const quando = mappaAggiornata();
    const salute = MappaCache
      ? MappaCache.statoCache({ file: stat.file, byte: stat.byte, aggiornato: quando })
      : { giorni: null, vecchia: false };
    const pulsante = $('menu-mappa-salva');
    if (pulsante) pulsante.disabled = mappaInSalvataggio;
    if (!stat.file) {
      aggiornaShell({ menu: { mappaNota: testoUI('I tasselli della mappa già visti restano sul telefono: non si riscaricano e la zona funziona senza rete.',
        'Map tiles you have already seen stay on your phone: they are not downloaded again and that area works offline.') } });
      return;
    }
    let testo = testoUI(stat.file + ' file della mappa sul telefono' + peso + '.',
      stat.file + (stat.file === 1 ? ' map file on your phone' : ' map files on your phone') + peso + '.');
    if (quando) {
      const data = new Date(quando);
      testo += testoUI(' Aggiornata il ' + due(data.getDate()) + '/' + due(data.getMonth() + 1) + '/' + data.getFullYear() + '.',
        ' Updated ' + due(data.getDate()) + '/' + due(data.getMonth() + 1) + '/' + data.getFullYear() + '.');
    }
    if (salute.vecchia) {
      testo += testoUI(' Sono passati ' + salute.giorni + ' giorni: riscarica la zona prima di partire senza rete.',
        ' It is ' + salute.giorni + ' days old: download the area again before travelling offline.');
    } else {
      testo += testoUI(' La zona salvata si apre anche senza rete.',
        ' The saved area opens even offline.');
    }
    aggiornaShell({ menu: { mappaNota: testo } });
  }

  async function svuotaMappa() {
    if (typeof caches !== 'undefined') await caches.delete(CACHE_MAPPA);
    try { localStorage.removeItem(K_MAPPA_AGGIORNATA); } catch (errore) { /* storage negato */ }
    await renderMappa();
    mostraToast('Mappa salvata cancellata');
  }

  async function avvisaUltimaCorsa(voce, fermata, giorno) {
    const ultima = ultimaCorsaDaFermata(fermata);
    if (!ultima) return;
    const mancano = Math.round((ultima.secondi - secondiAdesso()) / 60);
    if (mancano < 0 || mancano > ULTIMA_SOGLIA) return;
    const chiave = ['ultima', voce.slot, giorno, ultima.linea, ultima.secondi].join('|');
    if (ultimaGiaAvvisata(chiave)) return;
    segnaUltimaAvvisata(chiave);
    const quando = mancano <= 0 ? 'adesso' : 'tra ' + mancano + ' min';
    await mostraNotifica(
      'Ultima corsa ' + quando,
      'Linea ' + ultima.linea + ' alle ' + hhmm(ultima.secondi) + ' da ' + nomeBreve(fermata.nome) + ': dopo non passa più',
      fermata.id,
      'ultima-' + voce.slot
    );
  }

  function avviaAvvisi() {
    if (avvisiTimer) return;
    avvisiTimer = setInterval(() => { controllaAvvisi(); controllaFeriale(); }, AVVISO_INTERVALLO);
    controllaAvvisi();
    controllaFeriale();
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        controllaAvvisi();
        controllaAvvisoArrivo();
        controllaFeriale();
      }
    });
  }

  async function permessoNotifiche() {
    if (typeof Notification === 'undefined') return 'unsupported';
    if (Notification.permission === 'granted') return 'granted';
    if (Notification.permission === 'denied') return 'denied';
    try {
      return await Notification.requestPermission();
    } catch (errore) {
      return 'denied';
    }
  }

  let pushAttivoMenu = false;
  function renderNotificheMenu() {
    if (!$('menu-notifiche-stato')) return;
    let statoTesto = 'Attiva';
    if (typeof Notification === 'undefined') statoTesto = 'Non supportate';
    else if (Notification.permission === 'granted') statoTesto = 'Attive';
    else if (Notification.permission === 'denied') statoTesto = 'Bloccate';
    const pushAttivo = !!(window.Push && Push.attivo());
    const pronto = !!(window.Push && Push.configurato() && Push.supportato());
    const mostraRitardi = !!(pronto && pushAttivo);
    const riga = $('menu-push');
    if (riga) riga.checked = mostraRitardi;
    const rigaRitardi = $('menu-push-ritardi');
    if (rigaRitardi) rigaRitardi.checked = mostraRitardi && avvisiRitardoAttivi();
    const scelteSilenzio = silenzioPush();
    const silenzioDa = $('menu-push-silenzio-da');
    const silenzioA = $('menu-push-silenzio-a');
    if (silenzioDa) silenzioDa.value = scelteSilenzio.da;
    if (silenzioA) silenzioA.value = scelteSilenzio.a;
    const notaSilenzio = scelteSilenzio.da === scelteSilenzio.a
      ? 'Silenzio spento: la fascia non ha durata. I push arrivano anche di notte.'
      : 'I push automatici tacciono dalle ' + testoFasciaSilenzio(scelteSilenzio) +
        '. L\'ultima corsa e il promemoria feriale arrivano lo stesso.';
    const attesa = secondiProvaPush();
    pushAttivoMenu = !!(pronto && pushAttivo);
    aggiornaShell({ notifiche: {
      stato: statoTesto,
      pushPronto: pronto,
      notaPushVisibile: !!(pronto && pushAttivo),
      notaPushTesto: !!(pronto && pushAttivo) ? 'Leggo lo stato del Worker…' : '',
      ritardiVisibile: mostraRitardi,
      silenzioVisibile: mostraRitardi,
      silenzioNota: notaSilenzio,
      provaVisibile: mostraRitardi,
      provaDisabilitato: pushProvaInCorso || attesa > 0,
      provaEtichetta: attesa > 0 ? 'tra ' + attesa + 's' : 'Prova'
    } });
    // Con il push attivo la nota dice cosa ha fatto il Worker, non come si
    // accende: senza questo, «nessun promemoria dovuto» e «tutto rotto»
    // sembrano la stessa cosa.
    if (pronto && pushAttivo) {
      Push.stato().then((esito) => {
        if (pushAttivoMenu) aggiornaShell({ notifiche: { notaPushTesto: testoStatoPush(esito) } });
      }).catch(() => { /* resta il testo precedente */ });
    }
  }

  let pushProvaInCorso = false;
  let timerProvaPush = null;

  function secondiProvaPush() {
    const ultimo = Number(leggi(K_PUSH_PROVA));
    if (!ultimo) return 0;
    return Math.max(0, Math.ceil((60000 - (Date.now() - ultimo)) / 1000));
  }

  async function provaNotificaPush() {
    if (!window.Push || !Push.attivo()) {
      mostraToast('Attiva prima le notifiche ad app chiusa');
      return;
    }
    if (notificheSoloDaHome()) {
      mostraToast('Su iPhone aggiungi prima l\'app alla Home: Condividi → Aggiungi alla Home');
      return;
    }
    const attesa = secondiProvaPush();
    if (attesa > 0) {
      mostraToast('Aspetta ' + attesa + ' secondi prima di un\'altra prova');
      return;
    }
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') {
      mostraToast('Le notifiche sono bloccate dalle impostazioni del sito');
      return;
    }
    pushProvaInCorso = true;
    renderNotificheMenu();
    const notaProva = (testo) => aggiornaShell({ notifiche: { notaPushVisibile: true, notaPushTesto: testo } });
    notaProva('Invio la notifica di prova…');
    try {
      const esito = await Push.prova();
      if (esito && esito.esito === 'ok') {
        scrivi(K_PUSH_PROVA, String(Date.now()));
        notaProva('Prova inviata: la notifica arriva dal Worker, non dall\'app aperta.');
        mostraToast('Notifica di prova inviata: controlla il telefono');
      } else if (esito && esito.esito === 'senza-sottoscrizione') {
        notaProva('Questo telefono non ha più una sottoscrizione: spegni e riaccendi il push.');
        mostraToast('Sottoscrizione assente: spegni e riaccendi il push');
      } else if (esito && esito.esito === 'scaduta') {
        notaProva('La sottoscrizione è scaduta: spegni e riaccendi il push.');
        mostraToast('Sottoscrizione scaduta: spegni e riaccendi il push');
      } else if (esito && esito.esito === 'troppo-frequente') {
        mostraToast('Il Worker ha già inviato una prova da poco: riprova tra un minuto');
      } else if (esito && esito.esito === 'non-configurato') {
        mostraToast('Il Worker delle notifiche non è configurato');
      } else {
        notaProva('Il Worker non ha risposto: la prova non è partita.');
        mostraToast('Worker irraggiungibile: la prova non è partita');
      }
    } catch (errore) {
      notaProva('Il Worker non ha risposto: la prova non è partita.');
      mostraToast('Worker irraggiungibile: la prova non è partita');
    } finally {
      pushProvaInCorso = false;
      renderNotificheMenu();
      const attesa = secondiProvaPush();
      if (attesa > 0) {
        if (timerProvaPush) clearTimeout(timerProvaPush);
        timerProvaPush = setTimeout(() => { timerProvaPush = null; renderNotificheMenu(); }, attesa * 1000 + 150);
      }
    }
  }

  function testoStatoPush(esito) {
    if (!esito || esito.esito === 'errore') return 'Stato non disponibile: il Worker non risponde.';
    if (esito.esito === 'scaduta') return 'La sottoscrizione è scaduta: spegni e riaccendi il push.';
    if (esito.esito === 'troppo-frequente') return 'Il Worker ha ricevuto troppe prove ravvicinate: riprova tra un minuto.';
    if (esito.esito === 'non-configurato') return 'Il Worker delle notifiche non è configurato.';
    if (esito.esito === 'senza-sottoscrizione') {
      return 'Questo telefono non ha più una sottoscrizione: spegni e riaccendi il push.';
    }
    if (!esito.iscritto) return 'Questo telefono non risulta iscritto: spegni e riaccendi il push.';
    const pezzi = [esito.promemoria
      ? esito.promemoria + ' promemoria in coda'
      : 'nessun promemoria in coda'];
    if (esito.ultimoInvio) {
      const quando = new Date(esito.ultimoInvio);
      pezzi.push('ultima notifica ' + due(quando.getDate()) + '/' + due(quando.getMonth() + 1) +
        ' alle ' + due(quando.getHours()) + ':' + due(quando.getMinutes()));
    } else {
      pezzi.push('nessuna notifica inviata finora');
    }
    pezzi.push((Number(esito.consegne) || 0) + ' consegnate');
    if (esito.ultimoErrore) pezzi.push('ultimo errore: ' + esito.ultimoErrore);
    return pezzi.join(' · ') + '.';
  }

  async function attivaNotificheMenu() {
    renderNotificheMenu();
    if (notificheSoloDaHome()) {
      mostraToast('Su iPhone aggiungi prima l\'app alla Home: Condividi → Aggiungi alla Home');
      return;
    }
    const permesso = await permessoNotifiche();
    renderNotificheMenu();
    if (permesso === 'granted') {
      avviaAvvisi();
      mostraToast('Notifiche attive.');
    } else if (permesso === 'denied') {
      mostraToast('Notifiche bloccate: riattivale dalle impostazioni del sito');
    } else if (permesso === 'unsupported') {
      mostraToast('Questo browser non supporta le notifiche');
    } else {
      mostraToast('Notifiche non attivate');
    }
  }

  // Su iPhone le notifiche e il service worker esistono solo con l'app
  // aggiunta alla Home: senza dirlo, il permesso sembra semplicemente rotto.
  function notificheSoloDaHome() {
    const ua = navigator.userAgent || '';
    const ios = /iPhone|iPad|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (!ios) return false;
    const inHome = window.navigator.standalone === true ||
      !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
    return !inHome;
  }

  /* ------------------------------------------------------------------ *
   * Proposta del push
   * ------------------------------------------------------------------ */
  // Il push vive nelle impostazioni, dove nessuno lo cerca. Qui si propone nel
  // momento in cui serve: la terza volta che si aprono gli orari della stessa
  // fermata, una volta sola per installazione.
  const APERTE_PER_PROPOSTA = 3;
  const APERTE_MAX_RICORDE = 40;

  function apertureSalvate() {
    const salvate = leggiJSON(K_APERTE);
    return salvate && typeof salvate === 'object' ? salvate : {};
  }

  function contaApertura(id) {
    if (!id) return;
    const conteggi = apertureSalvate();
    conteggi[id] = (Number(conteggi[id]) || 0) + 1;
    // Solo le fermate più usate: una mappa che cresce a ogni palina vista
    // riempirebbe localStorage per niente.
    const chiavi = Object.keys(conteggi);
    if (chiavi.length > APERTE_MAX_RICORDE) {
      chiavi.sort((a, b) => (Number(conteggi[b]) || 0) - (Number(conteggi[a]) || 0));
      chiavi.slice(APERTE_MAX_RICORDE).forEach((chiave) => delete conteggi[chiave]);
    }
    scrivi(K_APERTE, JSON.stringify(conteggi));
  }

  function propostaPushTesto(soloHome) {
    return soloHome
      ? testoUI("Su iPhone le notifiche ad app chiusa arrivano solo con l'app aggiunta alla Home: Condividi → Aggiungi alla Home, poi riaprila da lì.",
        'On iPhone notifications arrive only with the app added to the Home screen: Share → Add to Home Screen, then open it from there.')
      : testoUI("Ti avviso quando il bus sta per passare, anche con l'app chiusa. Attivo?",
        'Shall I tell you when the bus is about to come, even with the app closed?');
  }

  let propostaPushSoloHome = false;
  function proponiPushSeServe() {
    const box = $('proposta-push');
    if (!box || !box.hidden) return;
    if (leggi(K_PUSH_PROPOSTO)) return;
    if (!window.Push || !Push.configurato() || Push.attivo()) return;
    const conteggi = apertureSalvate();
    let massimo = 0;
    Object.keys(conteggi).forEach((chiave) => {
      massimo = Math.max(massimo, Number(conteggi[chiave]) || 0);
    });
    if (massimo < APERTE_PER_PROPOSTA) return;
    const soloHome = notificheSoloDaHome();
    if (!soloHome && !Push.supportato()) return;
    propostaPushSoloHome = soloHome;
    aggiornaShell({ propostaPush: {
      testo: propostaPushTesto(soloHome),
      okTesto: soloHome ? testoUI('Come si fa', 'How to') : testoUI('Attiva', 'Turn on'),
      noTesto: 'Non ora'
    } });
    const ok = $('proposta-push-ok');
    if (ok) setTimeout(() => { if (!$('proposta-push').hidden) ok.focus(); }, 30);
    // Anche «Non ora» è una risposta: non si ripropone più.
    scrivi(K_PUSH_PROPOSTO, '1');
  }

  async function confermaPropostaPush() {
    aggiornaShell({ propostaPush: null });
    if (propostaPushSoloHome) {
      if (typeof window.installaApp === 'function' && eventoInstallazione) window.installaApp();
      else mostraToast("Condividi (□↑) → Aggiungi alla Home, poi apri l'app da lì");
      return;
    }
    const esito = await Push.attiva(silenzioPush());
    if (esito.esito !== 'ok') {
      mostraToast(esito.esito === 'denied'
        ? 'Notifiche bloccate dalle impostazioni del sito'
        : 'Iscrizione non riuscita, riprova dal menu');
      renderNotificheMenu();
      return;
    }
    renderNotificheMenu();
    await sincronizzaPush();
    mostraToast('Fatto: i promemoria arrivano anche ad app chiusa');
  }

  // Tema: scelta esplicita dell'utente, altrimenti quella del sistema.
  function temaPreferito() {
    const salvato = leggi(K_TEMA);
    if (salvato === 'scuro') return true;
    if (salvato === 'chiaro') return false;
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }

  function applicaTema(scuro, salva) {
    aggiornaShell({ aspetto: { tema: scuro ? 'scuro' : 'chiaro' } });
    const check = $('menu-tema');
    if (check) check.checked = scuro;
    // La mappa segue il tema: senza questo la scheda resta scura e la mappa
    // bianca, che è il punto in cui il tema sembrava rotto.
    cambiaStileMappa();
    if (salva) scrivi(K_TEMA, scuro ? 'scuro' : 'chiaro');
  }

  /* ------------------------------------------------------------------ *
   * Testo grande
   * ------------------------------------------------------------------ */
  // Sul bus, controsole e con le mani occupate, il testo da 12 px non si legge.
  // Si ingrandisce il contenuto del pannello e del menu, non la mappa.
  function testoGrande() {
    const salvato = leggi(K_TESTO);
    // 'sì' è il valore salvato dal vecchio interruttore "Testo grande".
    if (salvato === 'sì') return true;
    return salvato === 'grande' || salvato === 'molto-grande';
  }

  function applicaTesto(grande, salva) {
    // Tre livelli come chiesto: normale, grande, molto grande. Accetta anche
    // il vecchio booleano, così il valore salvato dai telefoni esistenti vale.
    const livello = grande === true ? 'grande'
      : grande === 'grande' || grande === 'molto-grande' ? grande
      : 'normale';
    aggiornaShell({ aspetto: { testo: livello } });
    const campo = $('menu-testo-livello');
    if (campo) campo.value = livello;
    if (salva) scrivi(K_TESTO, livello);
  }

  // Livello salvato; se non c'è, normale. Al primo avvio non tocchiamo il
  // livello di sistema: chi ha già ingrandito il testo lo ritrova.
  function testoPreferito() {
    const salvato = leggi(K_TESTO);
    if (salvato === 'grande' || salvato === 'molto-grande' || salvato === 'normale') return salvato;
    return salvato === 'sì' ? 'grande' : 'normale';
  }

  /* ------------------------------------------------------------------ *
   * Alto contrasto
   * ------------------------------------------------------------------ */
  // Bianco e nero, bordi al posto delle ombre. Se il sistema chiede più
  // contrasto e l'utente non ha mai scelto, lo accendiamo da soli.
  function contrastoDiSistema() {
    return !!(window.matchMedia && window.matchMedia('(prefers-contrast: more)').matches);
  }
  function applicaContrasto(alto, salva) {
    aggiornaShell({ aspetto: { contrasto: alto ? 'alto' : 'normale' } });
    const check = $('menu-contrasto');
    if (check) check.checked = !!alto;
    if (salva) scrivi(K_CONTRASTO, alto ? 'alto' : 'normale');
  }

  /* ------------------------------------------------------------------ *
   * Caratteri leggibili (dislessia)
   * ------------------------------------------------------------------ */
  function applicaFontLeggibile(attivo, salva) {
    aggiornaShell({ aspetto: { font: attivo ? 'leggibile' : '' } });
    const check = $('menu-dislessia');
    if (check) check.checked = !!attivo;
    if (salva) scrivi(K_FONT_LEGGIBILE, attivo ? 'sì' : 'no');
  }

  /* ------------------------------------------------------------------ *
   * Modalità semplice
   * ------------------------------------------------------------------ */
  // Non è un tema: è una promessa. Chi la accende vede ricerca, mappa e
  // "dove sono", e nient'altro che possa confonderlo.
  function applicaSemplice(attivo, salva) {
    const check = $('menu-semplice');
    if (check) check.checked = !!attivo;
    aggiornaShell({ aspetto: { semplice: attivo ? '1' : '0' }, menu: { semplice: !!attivo } });
    if (attivo) applicaTesto('grande', salva);
    if (salva) scrivi(K_SEMPLICE, attivo ? 'sì' : 'no');
  }

  /* ------------------------------------------------------------------ *
   * Pannelli informativi (stato, FAQ, 112)
   * ------------------------------------------------------------------ */
  // Un pannello solo, costruito la prima volta e riusato: stesso scheletro
  // delle impostazioni, così tastiera, screen reader e chiusura si comportano
  // come il resto dell'app senza altri stili da tenere allineati.
  // Focus trap per i dialoghi modali: il Tab non esce nella pagina sotto.
  function dialogoVisibile(el) {
    return !!el && !el.hidden && el.getClientRects().length > 0;
  }

  function elementoFocusabile(el) {
    return !!el && el.isConnected && !el.closest('[inert]') && !el.closest('[hidden]') &&
      el.getClientRects().length > 0 && typeof el.focus === 'function';
  }

  // Ripristina il focus all'elemento che ha aperto il dialogo. Riprova al
  // prossimo giro: React toglie inert con un effetto dopo il cambio di stato.
  function riportaFocus(el) {
    if (!el || typeof el.focus !== 'function') return;
    const prova = () => {
      if (!elementoFocusabile(el)) return;
      try { el.focus(); } catch (errore) { /* niente */ }
    };
    prova();
    setTimeout(prova, 0);
  }

  function dialogoModaleAperto() {
    const avviso = $('avviso-visivo');
    if (dialogoVisibile(avviso)) return avviso;
    const schermo = $('onboarding');
    if (dialogoVisibile(schermo)) return schermo;
    const quando = $('quando-modale');
    if (dialogoVisibile(quando)) return quando;
    const admin = $('admin');
    if (dialogoVisibile(admin)) return admin.querySelector('.admin-foglio') || admin;
    const pannelli = Array.from(document.querySelectorAll('.impostazioni'))
      .filter((el) => dialogoVisibile(el));
    if (pannelli.length) return pannelli[pannelli.length - 1];
    const drawer = $('drawer');
    if (drawer && menuAperto) return drawer;
    const proposta = $('proposta-push');
    if (dialogoVisibile(proposta)) return proposta;
    return null;
  }

  function intrappolaFocus(evento, contenitore) {
    const elementi = Array.prototype.filter.call(
      contenitore.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'),
      (el) => !el.hidden && !el.closest('[hidden]') && !el.closest('[inert]') && el.getClientRects().length > 0
    );
    if (!elementi.length) return;
    const primo = elementi[0];
    const ultimo = elementi[elementi.length - 1];
    const attivo = document.activeElement;
    if (!contenitore.contains(attivo)) {
      evento.preventDefault();
      (evento.shiftKey ? ultimo : primo).focus();
    } else if (evento.shiftKey && attivo === primo) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && attivo === ultimo) {
      evento.preventDefault();
      primo.focus();
    }
  }

  let pannelloFocusPrecedente = null;

  function apriPannello(id, titolo) {
    // Le voci che aprono un pannello stanno nel menu o nelle impostazioni:
    // chiudi quello che c'è sotto, o il pannello resta coperto.
    const attivo = document.activeElement;
    if (attivo && attivo !== document.body && typeof attivo.focus === 'function') {
      pannelloFocusPrecedente = { id: id, el: attivo };
    }
    chiudiMenu();
    if ($('impostazioni') && !$('impostazioni').hidden) chiudiImpostazioni();
    // La scheda del pannello vive nello stato React (PannelliFlottanti in
    // viste.jsx): qui si apre, si aggiorna il titolo e si collegano una volta
    // sola i gestori di chiusura e delle alternative.
    window.Interfaccia.pannello(id, titolo, true);
    const pannello = document.getElementById(id);
    if (!pannello) return null;
    const chiudi = pannello.querySelector('button');
    if (chiudi) chiudi.focus();
    return pannello;
  }

  // I pannelli migrati a React usano lo stesso scheletro, ma il contenuto lo
  // disegna il bundle ui/pannelli.js dentro .impostazioni-corpo.
  function apriPannelloReattivo(id, titolo) {
    const pannello = apriPannello(id, titolo);
    const corpo = pannello.querySelector('.impostazioni-corpo');
    if (window.Interfaccia && window.Interfaccia.smonta) window.Interfaccia.smonta(corpo);
    if (window.Pannelli && window.Pannelli.smonta) window.Pannelli.smonta(corpo);
    corpo.replaceChildren();
    corpo.dataset.reattivo = '1';
    return corpo;
  }

  // Un servizio è "online" solo se risponde con un HTTP valido **e** con il
  // contenuto che ci si aspetta. Un 200 con una pagina d'errore non è verde.
  function aggiornaAvvisoServizi() {
    if (!StatoServizi || !registroServizi) {
      statoRiga.servizi = '';
      aggiornaRigaStato();
      aggiornaShell({ statoNota: { visibile: false } });
      return;
    }
    const riepilogo = StatoServizi.riepilogo(registroServizi);
    aggiornaShell({ statoNota: {
      visibile: riepilogo.stato !== 'sconosciuto',
      testo: StatoServizi.etichetta(riepilogo.stato)
    } });
    statoRiga.servizi = riepilogo.stato === 'ok' || riepilogo.stato === 'sconosciuto'
      ? ''
      : StatoServizi.messaggio(riepilogo);
    aggiornaRigaStato();
  }

  function provaServizio(voce) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const inizio = Date.now();
    return fetch(voce.url, { signal: controller.signal, cache: 'no-store' })
      .then(async (risposta) => {
        let esito;
        if (!risposta.ok) {
          esito = {
            ok: false,
            stato: risposta.status >= 500 ? 'offline' : 'degradato',
            nota: 'HTTP ' + risposta.status,
            http: risposta.status
          };
        } else {
          const testo = await risposta.text();
          let analisiFeed = null;
          if (voce.feed && StatoServizi && StatoServizi.analizzaFeed) {
            try {
              analisiFeed = StatoServizi.analizzaFeed(voce.feed, JSON.parse(testo), Date.now(), {
                http: risposta.status,
                date: risposta.headers.get('date'),
                lastModified: risposta.headers.get('last-modified')
              });
            } catch (errore) {
              analisiFeed = {
                stato: 'degradato',
                ok: false,
                motivo: 'JSON non valido',
                entita: 0,
                valide: 0,
                scartate: 0
              };
            }
          }
          let valido = !voce.feed;
          if (!analisiFeed && voce.controllo) {
            try { valido = voce.controllo(testo) !== false; } catch (errore) { valido = false; }
          }
          esito = analisiFeed
            ? {
              ok: analisiFeed.ok,
              stato: analisiFeed.stato,
              nota: analisiFeed.motivo || '',
              http: risposta.status,
              feed: analisiFeed
            }
            : (valido
              ? { ok: true, stato: 'ok', nota: '', http: risposta.status }
              : { ok: false, stato: 'degradato', nota: 'contenuto non valido', http: risposta.status });
        }
        const quando = Date.now();
        const latenza = quando - inizio;
        if (StatoServizi && registroServizi) {
          StatoServizi.registra(registroServizi, voce.id, Object.assign({}, esito, {
            latenza: latenza,
            quando: quando
          }), quando);
          aggiornaAvvisoServizi();
        }
        return Object.assign({ id: voce.id, nome: voce.nome, latenza: latenza, quando: quando }, esito);
      })
      .catch((errore) => {
        const quando = Date.now();
        const esito = {
          ok: false,
          stato: 'offline',
          nota: errore && errore.name === 'AbortError' ? 'nessuna risposta' : 'irraggiungibile',
          http: 0
        };
        if (StatoServizi && registroServizi) {
          StatoServizi.registra(registroServizi, voce.id, Object.assign({}, esito, {
            latenza: quando - inizio,
            quando: quando
          }), quando);
          aggiornaAvvisoServizi();
        }
        return Object.assign({ id: voce.id, nome: voce.nome, latenza: quando - inizio, quando: quando }, esito);
      })
      .finally(() => clearTimeout(timer));
  }

  function apriStatoServizio() {
    const adesso = new Date();
    const hh = String(adesso.getHours()).padStart(2, '0');
    const mm = String(adesso.getMinutes()).padStart(2, '0');
    const hellobus = RELAY_WORKER + encodeURIComponent(
      'https://hellobuswsweb.tper.it/web-services/hellobus.asmx/QueryHellobus?fermata=100&linea=29&oraHHMM=' + hh + mm
    );
    const corpo = apriPannelloReattivo('pannello-stato-servizio', 'Stato del servizio');
    if (window.Pannelli) window.Pannelli.statoServizio(corpo, { caricamento: true });
    const voci = [
      { id: 'hellobus', nome: 'Orari in tempo reale (HelloBus)', url: hellobus, controllo: (t) => /TperHellobus:/i.test(t) },
      { id: 'tper', nome: 'Aggiornamenti TPER (BusOne)', url: 'https://proxy.busone.app/tper/gtfs-rt/trip-updates.json', feed: 'tper' },
      { id: 'busone', nome: 'Posizioni dei bus (BusOne)', url: 'https://proxy.busone.app/tper/gtfs-rt/vehicle-positions.json', feed: 'busone' },
      { id: 'treni', nome: 'Ritardi dei treni (ViaggiaTreno)', url: 'https://muovi-bologna-push.zeno-astolfi12.workers.dev/treni-stazione?stazione=S05043', controllo: (t) => JSON.parse(t).ok === true },
      { id: 'push', nome: 'Notifiche ad app chiusa (Worker)', url: 'https://muovi-bologna-push.zeno-astolfi12.workers.dev/', controllo: (t) => JSON.parse(t).ok === true },
      { id: 'meteo', nome: 'Meteo (Open-Meteo)', url: 'https://api.open-meteo.com/v1/forecast?latitude=44.49&longitude=11.34&current=temperature_2m', controllo: (t) => !!JSON.parse(t).current },
      { id: 'mappa', nome: 'Mappa (OpenFreeMap)', url: stileMappa(), controllo: (t) => !!(JSON.parse(t).sources) },
      { id: 'piedi', nome: 'Percorsi a piedi (Valhalla)', url: 'https://valhalla1.openstreetmap.de/status', controllo: (t) => !!JSON.parse(t).version }
    ];
    Promise.all(voci.map((voce) => provaServizio(voce))).then((esiti) => {
      const righe = esiti.map((esito) => {
        const corrente = StatoServizi
          ? StatoServizi.statoCorrente(registroServizi, esito.id, Date.now())
          : { stato: esito.stato, eta: null };
        const etichetta = StatoServizi ? StatoServizi.etichetta(corrente.stato) : (esito.ok ? 'online' : 'offline');
        const classe = corrente.stato === 'ok' ? 'ok' : (corrente.stato === 'degradato' ? 'degradato' : (corrente.stato === 'vecchio' ? 'vecchio' : 'ko'));
        const simbolo = corrente.stato === 'ok' ? '✓ ' : (corrente.stato === 'degradato' ? '~ ' : '✗ ');
        const dettagli = [];
        if (esito.latenza != null) dettagli.push(esito.latenza + ' ms');
        if (corrente.eta != null) dettagli.push('ultimo successo ' + Math.round(corrente.eta / 1000) + ' s fa');
        const feed = esito.feed || corrente.feed;
        if (feed && feed.entita != null) {
          dettagli.push(feed.valide + '/' + feed.entita + ' entità valide');
        }
        if (feed && feed.etaSec != null) {
          dettagli.push('feed ' + Math.max(0, Math.round(feed.etaSec)) + ' s fa');
        }
        if (corrente.prossimo && corrente.prossimo > Date.now()) {
          dettagli.push('nuovo tentativo tra ' + Math.ceil((corrente.prossimo - Date.now()) / 1000) + ' s');
        }
        if (esito.nota) dettagli.push(esito.nota);
        return { id: esito.id, nome: esito.nome, classe, simbolo, etichetta, dettagli };
      });
      if (window.Pannelli) window.Pannelli.statoServizio(corpo, { voci: righe });
    });
  }

  /* ------------------------------------------------------------------ *
   * Notizie TPER
   * ------------------------------------------------------------------ */
  // I feed RSS di tper.it non mandano CORS: la pipeline notturna ne salva
  // una copia in data/notizie.json. Qui si legge quella copia, con una
  // cache locale per quando il telefono è senza rete.
  const K_NOTIZIE = 'tperzc_notizie_v1';
  const K_NOTIZIE_VISTO = 'tperzc_notizie_visto_v1';
  const K_AVVISI_TENUTE = 'tperzc_avvisi_tenute_v1';
  const K_AVVISI_MIE = 'tperzc_avvisi_mie_linee_v1';
  const AVVISI_DURATA = 10 * 60 * 1000;
  const AVVISI_MASSIME = 40;
  // Se un pannello si apre mentre il pallino sta aggiornando la cache, il
  // pannello ha la precedenza: niente rete in sottofondo e niente pallino.
  let badgeSospeso = false;

  // La rete non serve per leggere le cache: si salta quando manca la
  // connessione o quando la persona ha attivato il risparmio dati.
  function reteConsentita() {
    if (navigator.onLine === false) return false;
    if (navigator.connection && navigator.connection.saveData) return false;
    return true;
  }

  function notiziaData(iso) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''))) return '';
    const data = new Date(iso + 'T12:00:00');
    if (Number.isNaN(data.getTime())) return '';
    try {
      return data.toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) {
      return iso;
    }
  }

  function linkNotizia(link) {
    try {
      const url = new URL(String(link || ''));
      if (url.protocol !== 'https:') return '';
      if (url.hostname !== 'tper.it' && !/\.tper\.it$/i.test(url.hostname)) return '';
      return url.href;
    } catch (e) {
      return '';
    }
  }

  function notizieSalvate() {
    const salvato = leggiJSON(K_NOTIZIE);
    if (!salvato || !salvato.dati || !Array.isArray(salvato.dati.notizie)) return null;
    return salvato;
  }

  // Le stesse voci per pannello e pallino: così il conteggio coincide.
  function vociNotizie(dati) {
    return (dati && Array.isArray(dati.notizie) ? dati.notizie : [])
      .filter((voce) => voce && voce.titolo)
      .slice(0, AVVISI_MASSIME);
  }

  function vociDeviazioni(dati) {
    return (dati && Array.isArray(dati.deviazioni) ? dati.deviazioni : [])
      .filter((voce) => voce && voce.titolo)
      .slice(0, AVVISI_MASSIME);
  }

  // Dati di una scheda avviso nello stile TPER: le tessere delle linee col
  // colore ufficiale e il tipo di mezzo. Il disegno è nel componente React.
  function tessereLineaDati(testo) {
    if (typeof LineeTesto === 'undefined') return [];
    const nomi = LineeTesto.linee(testo);
    if (!nomi.length) return [];
    const hex = /^#[0-9a-f]{3,8}$/i;
    return nomi.map((nome) => {
      const colore = coloreLinea(nome);
      const sfondo = colore && hex.test(colore[0]) ? colore[0] : '';
      // Il colore del testo GTFS non è sempre leggibile: su un verde chiaro
      // resta bianco e sparisce. Si sceglie bianco o nero in base al fondo.
      const inchiostro = sfondo
        ? (typeof Utilita !== 'undefined' && Utilita.testoSuColore
          ? Utilita.testoSuColore(sfondo, colore[1] || '#FFFFFF')
          : ((colore && hex.test(colore[1] || '')) ? colore[1] : '#FFFFFF'))
        : '#FFFFFF';
      return { nome: nome, sfondo: sfondo, inchiostro: inchiostro };
    });
  }

  // Le linee che contano per questa persona: quelle evitate, quelle delle
  // fermate preferite e quelle dei viaggi salvati. Restano sul telefono.
  function lineeMie() {
    const insieme = new Set();
    lineeEvitate().forEach((linea) => insieme.add(linea));
    preferitiValidi().forEach((voce) => {
      const fermata = fermataPerAvviso(voce.luogo);
      if (!fermata) return;
      lineeDellaFermata(fermata).forEach((linea) => {
        if (linea && linea.base) insieme.add(String(linea.base).toUpperCase());
      });
    });
    // Solo i viaggi che hanno salvato le linee vere del percorso scelto.
    // Un viaggio vecchio senza questo campo non aggiunge nulla.
    viaggiSalvati().forEach((viaggio) => {
      if (!Array.isArray(viaggio.linee)) return;
      viaggio.linee.forEach((linea) => {
        const nome = String(linea || '').toUpperCase();
        if (nome) insieme.add(nome);
      });
    });
    return Array.from(insieme);
  }

  function stessaLinea(a, b) {
    const pulisci = (valore) => String(valore || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const uno = pulisci(a);
    return !!uno && uno === pulisci(b);
  }

  function avvisiTenuti() {
    const salvati = leggiJSON(K_AVVISI_TENUTE);
    return salvati && typeof salvati === 'object' && !Array.isArray(salvati) ? salvati : {};
  }

  function chiaveAvviso(voce) {
    return String(voce.chiave || voce.link || voce.id || voce.titolo || '');
  }

  function alternaAvvisoTenuto(voce, tipo) {
    const salvati = avvisiTenuti();
    const chiave = chiaveAvviso(voce);
    if (salvati[chiave]) {
      delete salvati[chiave];
    } else {
      const chiavi = Object.keys(salvati);
      // I tenuti sono una nota personale, non un archivio: restano i più recenti.
      while (chiavi.length >= 30) delete salvati[chiavi.shift()];
      salvati[chiave] = {
        chiave: chiave,
        titolo: voce.titolo || '',
        sommario: voce.sommario || '',
        link: voce.link || '',
        iso: voce.iso || '',
        data: voce.data || '',
        fonte: voce.fonte || '',
        scadenza: voce.scadenza || '',
        tipo: tipo,
        salvato: Date.now()
      };
    }
    scrivi(K_AVVISI_TENUTE, JSON.stringify(salvati));
    return !!salvati[chiave];
  }

  function vociTenute(tipo, gia) {
    const salvati = avvisiTenuti();
    return Object.keys(salvati)
      .map((chiave) => salvati[chiave])
      .filter((voce) => voce && voce.tipo === tipo && !gia[chiaveAvviso(voce)])
      .sort((a, b) => Number(b.salvato || 0) - Number(a.salvato || 0));
  }

  function statoMieLinee() {
    return leggi(K_AVVISI_MIE) === '1';
  }

  function ascoltaTesto(testo) {
    if (!('speechSynthesis' in window) || !testo) {
      mostraToast('Questo telefono non ha la voce');
      return;
    }
    window.speechSynthesis.cancel();
    const frase = new SpeechSynthesisUtterance(testo);
    frase.lang = 'it-IT';
    window.speechSynthesis.speak(frase);
  }

  function schedaAvvisoDati(voce, cfg, scaduta, tenuta) {
    const testo = voce.testoUnito || ((voce.titolo || '') + ' ' + (voce.sommario || ''));
    const meta = cfg.meta(voce) || {};
    return {
      chiave: chiaveAvviso(voce),
      titolo: voce.titolo || '',
      href: cfg.href(voce) || '',
      sommario: voce.sommario || '',
      meta: { iso: meta.iso || '', testo: meta.testo || '', fonte: meta.fonte || '' },
      linee: tessereLineaDati(testo),
      scaduta: !!scaduta,
      tenuta: !!tenuta
    };
  }

  // Motore comune dei due pannelli: filtri, tenuti, scadute, tessere e voce.
  // Lo stato resta qui; disegno e interazioni sono nel componente React.
  function apriElencoAvvisi(cfg) {
    badgeSospeso = true;
    const contenitore = apriPannelloReattivo(cfg.id, cfg.titolo);
    const pannello = contenitore.closest('.impostazioni');
    const stato = {
      mie: statoMieLinee() && lineeMie().length > 0,
      citta: '',
      cerca: '',
      cercaTesto: ''
    };
    let dati = null;
    let nota = '';
    let letta = 0;
    let caricamento = false;
    let errore = false;
    let perChiave = {};
    let focusTieni = '';

    const calcola = () => {
      const mie = lineeMie();
      const voci = dati ? cfg.voci(dati) : [];
      const oggi = oggiISO();
      const attive = [];
      const scadute = [];
      const viste = {};
      perChiave = {};
      const tenuti = avvisiTenuti();
      const eTenuta = (voce) => !!tenuti[chiaveAvviso(voce)];

      const passa = (voce) => {
        const testo = voce.testoUnito || ((voce.titolo || '') + ' ' + (voce.sommario || ''));
        if (stato.mie && mie.length) {
          const nomi = typeof LineeTesto !== 'undefined' ? LineeTesto.linee(testo) : [];
          if (!nomi.some((nome) => mie.some((mia) => stessaLinea(nome, mia)))) return false;
        }
        if (stato.citta && testo.toLowerCase().indexOf(stato.citta) < 0) return false;
        if (stato.cerca && testo.toLowerCase().indexOf(stato.cerca) < 0) return false;
        return true;
      };

      voci.forEach((voce) => {
        viste[chiaveAvviso(voce)] = true;
        if (!passa(voce)) return;
        perChiave[chiaveAvviso(voce)] = voce;
        if (cfg.tipo === 'deviazioni' && voce.scadenza && voce.scadenza < oggi) scadute.push(voce);
        else attive.push(voce);
      });

      // Le voci tenute restano in cima anche se la cache del feed si svuota.
      const tenuteDisponibili = vociTenute(cfg.tipo, viste);
      const tenute = tenuteDisponibili.filter(passa);
      tenute.forEach((voce) => { perChiave[chiaveAvviso(voce)] = voce; });

      const righe = [];
      tenute.forEach((voce) => righe.push(schedaAvvisoDati(voce, cfg, false, true)));
      attive.forEach((voce) => righe.push(schedaAvvisoDati(voce, cfg, false, eTenuta(voce))));
      scadute.forEach((voce) => righe.push(schedaAvvisoDati(voce, cfg, true, eTenuta(voce))));

      const filtriAttivi = stato.mie || stato.citta || stato.cerca;
      const totale = voci.length + tenuteDisponibili.length;
      const visibili = righe.length;
      const riepilogo = filtriAttivi && visibili < totale
        ? ((visibili === 1 ? 'Resta 1 voce su ' : 'Restano ' + visibili + ' voci su ') + totale + '.')
        : '';
      const vuoto = righe.length
        ? ''
        : (filtriAttivi ? 'Nessun risultato con questi filtri.' : cfg.vuoto);
      return { mie: mie, righe: righe, riepilogo: riepilogo, vuoto: vuoto };
    };

    const disegna = () => {
      const calcolato = calcola();
      const quando = dati ? cfg.quando(dati) : '';
      const etaLettura = letta ? etaDato(letta) : '';
      window.Pannelli.elencoAvvisi(contenitore, {
        id: cfg.id,
        filtri: {
          mieCount: calcolato.mie.length,
          mie: stato.mie,
          citta: stato.citta,
          cercaTesto: stato.cercaTesto
        },
        stato: {
          caricamento: caricamento,
          errore: errore && !dati,
          quando: quando || '',
          nota: nota || '',
          lettura: etaLettura || '',
          testoCarico: cfg.testoCarico,
          testoErrore: cfg.testoErrore
        },
        righe: calcolato.righe,
        riepilogo: calcolato.riepilogo,
        vuoto: calcolato.vuoto,
        focusTieni: focusTieni,
        onCerca: (valore) => {
          stato.cercaTesto = valore;
          stato.cerca = valore.trim().toLowerCase();
          disegna();
        },
        onMie: () => {
          stato.mie = !stato.mie;
          scrivi(K_AVVISI_MIE, stato.mie ? '1' : '0');
          disegna();
        },
        onCitta: (valore) => {
          stato.citta = valore;
          disegna();
        },
        onTutte: () => {
          stato.mie = false;
          stato.citta = '';
          stato.cerca = '';
          stato.cercaTesto = '';
          scrivi(K_AVVISI_MIE, '0');
          disegna();
        },
        onRiprova: () => carica(),
        onTieni: (chiave) => {
          const voce = perChiave[chiave];
          if (!voce) return;
          const oraTenuta = alternaAvvisoTenuto(voce, cfg.tipo);
          mostraToast(oraTenuta ? 'Voce tenuta sul telefono' : 'Voce tolta dai tenuti');
          focusTieni = chiave;
          disegna();
        },
        onAscolta: (chiave) => {
          const voce = perChiave[chiave];
          if (voce) ascoltaTesto([voce.titolo, voce.sommario].filter(Boolean).join('. '));
        },
        onLinea: (nome) => {
          if (pannello && pannello.id) window.Interfaccia.pannello(pannello.id, null, false);
          apriLinea(nome);
        },
        onFocusFatto: () => { focusTieni = ''; }
      });
    };

    const segnaVistiOra = () => {
      if (dati) segnaVisti(cfg.visto, cfg.voci(dati));
    };

    const carica = () => {
      caricamento = true;
      errore = false;
      disegna();
      cfg.carica((nuovi, testoNota) => {
        dati = nuovi;
        nota = testoNota || '';
        const salvato = cfg.leggiCache ? cfg.leggiCache() : null;
        letta = salvato && salvato.letto ? Number(salvato.letto) || 0 : 0;
        caricamento = false;
        errore = false;
        disegna();
        segnaVistiOra();
      }, () => {
        if (dati) {
          nota = 'non aggiornato ora';
          caricamento = false;
          errore = false;
          disegna();
          return;
        }
        caricamento = false;
        errore = true;
        disegna();
      });
    };

    // Aprire il pannello vuol dire «ho visto»: il pallino sparisce e si
    // ricordano le chiavi delle voci presenti.
    mostraBadge(cfg.badge, 0);

    const salvato = cfg.leggiCache();
    if (salvato) {
      dati = salvato.dati;
      letta = salvato.letto ? Number(salvato.letto) || 0 : 0;
      disegna();
      segnaVistiOra();
      if (Date.now() - Number(salvato.letto) < AVVISI_DURATA) return;
    }
    carica();
  }

  // Un solo scaricatore per i due feed: cache, rete e ripiego restano uguali.
  function scaricaFeedAvvisi(opzioni, fatto, fallito) {
    const salvato = opzioni.cache();
    const usaSalvato = () => {
      if (!salvato) return false;
      fatto(salvato.dati, opzioni.notaSalvata);
      return true;
    };
    if (!reteConsentita()) {
      if (!usaSalvato()) fallito();
      return;
    }
    fetchConTimeout(opzioni.url, 8000, { tentativi: 1, cache: 'no-store' })
      .then((risposta) => {
        if (!risposta.ok) throw new Error('HTTP ' + risposta.status);
        return risposta.json();
      })
      .then((dati) => {
        const pulito = opzioni.normalizza(dati);
        if (!pulito) throw new Error('formato non valido');
        opzioni.salva(pulito);
        fatto(pulito, '');
      })
      .catch(() => {
        if (!usaSalvato()) fallito();
      });
  }

  function apriNotizie() {
    apriElencoAvvisi({
      id: 'pannello-notizie',
      badge: 'notizie-nuovi',
      visto: K_NOTIZIE_VISTO,
      tipo: 'notizie',
      titolo: 'Notizie TPER',
      vuoto: 'Nessuna notizia.',
      testoCarico: 'Carico le notizie…',
      testoErrore: 'Notizie non disponibili.',
      voci: vociNotizie,
      quando: (dati) => {
        const data = dati && notiziaData(dati.aggiornato);
        return data ? 'Aggiornate al ' + data : '';
      },
      meta: (voce) => ({
        iso: voce.data || '',
        testo: notiziaData(voce.data) || '',
        fonte: voce.fonte || ''
      }),
      href: (voce) => linkNotizia(voce.link),
      leggiCache: notizieSalvate,
      carica: (fatto, fallito) => scaricaFeedAvvisi({
        url: baseDatiAggiornamento() + 'notizie.json',
        cache: notizieSalvate,
        salva: (dati) => scrivi(K_NOTIZIE, JSON.stringify({ letto: Date.now(), dati: dati })),
        normalizza: (dati) => (dati && Array.isArray(dati.notizie) ? dati : null),
        notaSalvata: 'Notizie salvate: potrebbero non essere aggiornate.'
      }, fatto, fallito)
    });
  }

  /* ------------------------------------------------------------------ *
   * Deviazioni e aggiornamenti TPER
   * ------------------------------------------------------------------ */
  // La pagina tper.it/node/20517 usa un widget RSSmixer con CORS. Qui si
  // legge lo stesso JSON dal vivo, con una cache locale di dieci minuti.
  const K_DEVIAZIONI = 'tperzc_deviazioni_v1';
  const K_DEVIAZIONI_VISTO = 'tperzc_deviazioni_visto_v1';

  function deviazioniSalvate() {
    const salvato = leggiJSON(K_DEVIAZIONI);
    if (!salvato || !salvato.dati || !Array.isArray(salvato.dati.deviazioni)) return null;
    return salvato;
  }

  // Le deviazioni servono anche al percorso scelto, non solo al pannello:
  // si aggiornano in sottofondo quando c'è un viaggio, con la stessa cache
  // del pannello e senza ripetere la richiesta a ogni calcolo.
  let deviazioniCaricate = 0;
  let deviazioniInCorso = false;
  function caricaDeviazioniSottofondo(forza) {
    if (typeof Deviazioni === 'undefined' || deviazioniInCorso) return;
    if (!forza && deviazioniCaricate && Date.now() - deviazioniCaricate < 10 * 60 * 1000) return;
    if (typeof reteConsentita === 'function' && !reteConsentita()) return;
    deviazioniInCorso = true;
    fetchConTimeout(Deviazioni.API, 8000, { tentativi: 1, cache: 'no-store' })
      .then((risposta) => {
        if (!risposta.ok) throw new Error('HTTP ' + risposta.status);
        return risposta.json();
      })
      .then((dati) => {
        const pulito = Deviazioni.normalizza(dati);
        if (!pulito || !Array.isArray(pulito.deviazioni)) return;
        scrivi(K_DEVIAZIONI, JSON.stringify({ letto: Date.now(), dati: pulito }));
        deviazioniCaricate = Date.now();
        aggiornaSegnalazioniPercorso();
      })
      .catch(() => { /* si tiene la cache, se c'è */ })
      .finally(() => { deviazioniInCorso = false; });
  }

  function apriDeviazioni() {
    if (typeof Deviazioni === 'undefined') {
      const pannello = apriPannello('pannello-deviazioni', 'Deviazioni e aggiornamenti');
      const corpo = pannello && pannello.querySelector('.impostazioni-corpo');
      if (corpo) window.Interfaccia.monta(corpo, 'NotaPannello', { testo: 'Deviazioni non disponibili.' });
      return;
    }
    apriElencoAvvisi({
      id: 'pannello-deviazioni',
      badge: 'deviazioni-nuovi',
      visto: K_DEVIAZIONI_VISTO,
      tipo: 'deviazioni',
      titolo: 'Deviazioni e aggiornamenti',
      vuoto: 'Nessuna deviazione.',
      testoCarico: 'Carico le deviazioni…',
      testoErrore: 'Deviazioni non disponibili.',
      voci: vociDeviazioni,
      quando: (dati) => {
        const quando = dati && Deviazioni.dataOra(dati.aggiornato);
        return quando ? 'Aggiornate al ' + quando : '';
      },
      meta: (voce) => ({
        iso: voce.iso || '',
        testo: Deviazioni.dataOra(voce.iso) || '',
        fonte: voce.fonte || ''
      }),
      href: (voce) => Deviazioni.link(voce.link),
      leggiCache: deviazioniSalvate,
      carica: (fatto, fallito) => scaricaFeedAvvisi({
        url: Deviazioni.API,
        cache: deviazioniSalvate,
        salva: (dati) => scrivi(K_DEVIAZIONI, JSON.stringify({ letto: Date.now(), dati: dati })),
        normalizza: (dati) => (dati && Array.isArray(dati.items) ? Deviazioni.normalizza(dati) : null),
        notaSalvata: 'Deviazioni salvate: potrebbero non essere aggiornate.'
      }, fatto, fallito)
    });
  }

  // «Novità»: un pallino con quante voci non c'erano l'ultima volta che hai
  // aperto il pannello. Si tiene l'elenco delle chiavi viste, non un'ora: una
  // notizia senza orario non deve sfuggire solo perché è stata pubblicata
  // dopo mezzogiorno.
  const VISTE_MAX = 200;
  const CHIAVE_MAX = 200;

  function chiaviVoci(voci) {
    const viste = new Set();
    (Array.isArray(voci) ? voci : []).forEach((voce) => {
      const chiave = String(chiaveAvviso(voce) || '').slice(0, CHIAVE_MAX);
      if (chiave) viste.add(chiave);
    });
    return Array.from(viste).slice(0, VISTE_MAX);
  }

  function vociViste(chiave) {
    const salvato = leggiJSON(chiave);
    if (salvato && Array.isArray(salvato.voci)) {
      return {
        tipo: 'voci',
        voci: new Set(salvato.voci
          .map((voce) => String(voce).slice(0, CHIAVE_MAX))
          .filter(Boolean)
          .slice(0, VISTE_MAX))
      };
    }
    // Vecchio formato: un numero con l'istante dell'ultima apertura. Serve
    // solo alle installazioni che hanno già aperto il pannello prima di
    // questo aggiornamento; alla prima apertura si passa all'elenco.
    const quando = Number(salvato);
    if (Number.isFinite(quando) && quando > 0) {
      return { tipo: 'quando', quando: quando, voci: new Set() };
    }
    return { tipo: 'nessuno', voci: new Set() };
  }

  function segnaVisti(chiave, voci) {
    scrivi(chiave, JSON.stringify({ voci: chiaviVoci(voci), aggiornato: Date.now() }));
  }

  function mostraBadge(id, numero) {
    const stato = { visibile: numero > 0, testo: numero > 99 ? '99+' : String(numero) };
    if (id === 'notizie-nuovi') aggiornaShell({ badgeNotizie: stato });
    else if (id === 'deviazioni-nuovi') aggiornaShell({ badgeDeviazioni: stato });
  }

  function contaNuove(voci, visto, quando) {
    if (!visto || visto.tipo === 'nessuno') return 0;
    if (visto.tipo === 'voci') {
      return voci.filter((voce) => {
        const chiave = String(chiaveAvviso(voce) || '').slice(0, CHIAVE_MAX);
        return chiave && !visto.voci.has(chiave);
      }).length;
    }
    return voci.filter((voce) => {
      const istante = quando(voce);
      return istante > visto.quando;
    }).length;
  }

  let badgeAvvisiFatto = false;

  function mostraBadgeDaCache() {
    if (badgeSospeso) return;
    const salvatoNotizie = notizieSalvate();
    if (salvatoNotizie) {
      mostraBadge('notizie-nuovi', contaNuove(vociNotizie(salvatoNotizie.dati),
        vociViste(K_NOTIZIE_VISTO),
        (voce) => Date.parse(String(voce.data || '') + 'T12:00:00') || 0));
    }

    if (typeof Deviazioni === 'undefined') return;
    const salvatoDeviazioni = deviazioniSalvate();
    if (salvatoDeviazioni) {
      mostraBadge('deviazioni-nuovi', contaNuove(vociDeviazioni(salvatoDeviazioni.dati),
        vociViste(K_DEVIAZIONI_VISTO),
        (voce) => Date.parse(String(voce.iso || '')) || 0));
    }
  }

  // Aggiorna la cache in sottofondo, senza segnare le voci come viste: così il
  // pallino può contare quello che è arrivato dopo l'ultima apertura. Parte
  // solo se c'è già un'ultima apertura da confrontare e la rete è consentita.
  async function aggiornaBadgeAvvisi() {
    if (badgeSospeso) return;
    // La cache è già utile: il pallino compare subito, poi la rete lo aggiorna.
    mostraBadgeDaCache();
    const vistoNotizie = vociViste(K_NOTIZIE_VISTO);
    const vistoDeviazioni = vociViste(K_DEVIAZIONI_VISTO);
    const rete = reteConsentita();
    const richieste = [];

    if (rete && vistoNotizie.tipo !== 'nessuno') {
      richieste.push(
        fetchConTimeout(baseDatiAggiornamento() + 'notizie.json', 8000, {
          tentativi: 1, cache: 'no-store'
        })
          .then((risposta) => (risposta && risposta.ok ? risposta.json() : null))
          .then((dati) => {
            if (badgeSospeso || !dati || !Array.isArray(dati.notizie)) return;
            scrivi(K_NOTIZIE, JSON.stringify({ letto: Date.now(), dati: dati }));
          })
          .catch(() => {})
      );
    }

    if (rete && vistoDeviazioni.tipo !== 'nessuno' && typeof Deviazioni !== 'undefined') {
      richieste.push(
        fetchConTimeout(Deviazioni.API, 8000, { tentativi: 1, cache: 'no-store' })
          .then((risposta) => (risposta && risposta.ok ? risposta.json() : null))
          .then((dati) => {
            if (badgeSospeso || !dati || !Array.isArray(dati.items)) return;
            const pulito = Deviazioni.normalizza(dati);
            if (!pulito || !Array.isArray(pulito.deviazioni)) return;
            scrivi(K_DEVIAZIONI, JSON.stringify({ letto: Date.now(), dati: pulito }));
          })
          .catch(() => {})
      );
    }

    if (richieste.length) await Promise.all(richieste);
    mostraBadgeDaCache();
  }

  function preparaBadgeAvvisi() {
    if (badgeAvvisiFatto) return;
    badgeAvvisiFatto = true;
    aggiornaBadgeAvvisi().catch(() => {});
  }

  function apriFaq() {
    const corpo = apriPannelloReattivo('pannello-faq', 'Domande frequenti');
    if (window.Pannelli) window.Pannelli.faq(corpo);
  }

  /* ------------------------------------------------------------------ *
   * I tuoi dati
   * ------------------------------------------------------------------ */
  // Diritto di accesso e di cancellazione senza passare da un server: quello
  // che leggiamo è esattamente quello che c'è in localStorage.
  function apriDatiPersonali() {
    const chiavi = Object.keys(window.localStorage).filter((k) => k.indexOf('tperzc_') === 0).sort();
    const corpo = apriPannelloReattivo('pannello-dati', 'I tuoi dati');
    if (!window.Pannelli) return;
    window.Pannelli.dati(corpo, {
      chiavi: chiavi.map((k) => ({
        nome: k,
        byte: (window.localStorage.getItem(k) || '').length
      })),
      onEsporta: () => scaricaBackup(),
      onCancella: () => {
        if (!window.confirm(testoUI('Cancellare tutti i dati salvati su questo telefono? Preferiti, viaggi e impostazioni non tornano.',
          'Delete all data saved on this phone? Favourites, trips and settings cannot be recovered.'))) return;
        chiavi.forEach((k) => window.localStorage.removeItem(k));
        window.location.reload();
      }
    });
  }

  // 112: due passaggi, perché è un numero che non si compone per sbaglio.
  function chiamaSos() {
    // Senza permesso di posizione non inventiamo una fermata: chiediamo la via
    // e basta, che è quello che serve davvero all'operatore.
    if (!window.confirm(testoUI("Chiamare il 112 (emergenze)? Se puoi, leggi all'operatore la via in cui ti trovi.",
      'Call 112 (emergency)? If you can, tell the operator the street you are in.'))) return;
    window.location.href = 'tel:112';
  }

  /* ------------------------------------------------------------------ *
   * Backup dei dati locali
   * ------------------------------------------------------------------ */
  // Preferiti, viaggi, storico ritardi e impostazioni vivono solo in questo
  // telefono: cambiare dispositivo o svuotare i dati del sito li cancella.
  function scaricaBackup() {
    const pacchetto = Utilita.esportaDati(window.localStorage);
    if (!pacchetto.chiavi) {
      mostraToast('Nessun dato da esportare');
      return;
    }
    const blob = new Blob([JSON.stringify(pacchetto, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'muovi-bologna-' + oggiISO() + '.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    mostraToast('Backup pronto: ' + pacchetto.chiavi + ' voci');
  }

  async function ripristinaBackup(file) {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      mostraToast('File troppo grande per un backup');
      return;
    }
    let pacchetto = null;
    try {
      pacchetto = JSON.parse(await file.text());
    } catch (errore) {
      pacchetto = null;
    }
    if (!pacchetto || !pacchetto.dati) {
      mostraToast('File non valido');
      return;
    }
    if (!window.confirm(testoUI('Importare il backup? I dati attuali con lo stesso nome vengono sostituiti.',
      'Import the backup? Current data with the same name will be replaced.'))) return;
    const esito = Utilita.applicaDati(window.localStorage, pacchetto);
    if (esito.errore === 'spazio') {
      mostraToast('Spazio esaurito: il backup non è stato applicato, i dati attuali sono intatti');
      return;
    }
    if (!esito.scritte) {
      mostraToast('Nessun dato importato');
      return;
    }
    mostraToast('Ripristinate ' + esito.scritte + ' voci: ricarico');
    // Il backup porta i promemoria ma non la sottoscrizione del browser: dopo
    // un ripristino su un telefono nuovo il push va ricollegato, senza chiedere
    // un permesso che c'è già (altrimenti resta muto senza dirlo).
    if (window.Push && Push.configurato() && typeof Notification !== 'undefined' &&
        Notification.permission === 'granted') {
      try { await Push.attiva(silenzioPush()); } catch (errore) { /* si riprova dal menu */ }
    }
    setTimeout(() => location.reload(), 900);
  }

  // La corsa avvisata può essere in anticipo o in ritardo: se il tempo reale
  // della stessa corsa è in memoria (da meno di tre minuti), l'avviso lo segue
  // invece di fidarsi dell'orario di tabella.
  function corsaAvvisata() {
    if (!live.avvisa || !live.items || !live.items.length) return null;
    if (!live.ts || Date.now() - live.ts > 3 * 60000) return null;
    const programmato = minutiA(live.avvisa.ora);
    let migliore = null;
    live.items.forEach((voce) => {
      if (String(voce.linea).toUpperCase() !== live.avvisa.linea) return;
      if (voce.minuti == null) return;
      const scarto = voce.minuti - programmato;
      // Oltre venti minuti di distanza è un'altra corsa della stessa linea.
      if (Math.abs(scarto) > 20) return;
      if (!migliore || Math.abs(scarto) < Math.abs(migliore.scarto)) {
        migliore = { voce: voce, scarto: scarto };
      }
    });
    return migliore;
  }

  // Avviso a 2 minuti della corsa scelta negli orari: una sola notifica per
  // fermata, linea, ora e giorno, anche se il controllo gira ogni 15 secondi.
  function controllaAvvisoArrivo() {
    if (!live.avvisa || !live.fermata) return;
    if (routing.giorno && routing.giorno !== oggiISO()) return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    const trovata = corsaAvvisata();
    const reale = !!(trovata && trovata.voce.tipo === 'live');
    const minuti = trovata ? trovata.voce.minuti : minutiA(live.avvisa.ora);
    if (minuti == null || minuti < 0) return;
    const chiave = [oggiISO(), live.fermata.id, live.avvisa.linea, live.avvisa.ora].join('|');
    // Bus rallentato dopo la notifica: la corsa torna lontana, quindi l'avviso
    // si riarma e riparte davvero due minuti prima del passaggio reale.
    if (avvisiArrivoInviati.has(chiave) && minuti > AVVISO_ARRIVO_MINUTI + 2) {
      avvisiArrivoInviati.delete(chiave);
    }
    if (minuti > AVVISO_ARRIVO_MINUTI) return;
    if (avvisiArrivoInviati.has(chiave)) return;
    avvisiArrivoInviati.add(chiave);
    const quando = reale ? trovata.voce.ora : live.avvisa.ora;
    const titolo = 'Bus ' + live.avvisa.linea + ' tra ' + Math.max(0, minuti) + ' min' +
      (reale ? ' (tempo reale)' : '');
    const corpo = nomeLuogo(live.fermata) + ' · ore ' + quando;
    void mostraNotifica(titolo, corpo, live.fermata.id, 'arrivo-' + chiave);
  }

  function avviaAvvisiArrivo() {
    if (avvisiArrivoTimer) return;
    avvisiArrivoTimer = setInterval(() => { controllaAvvisoArrivo(); }, AVVISO_ARRIVO_INTERVALLO);
    controllaAvvisoArrivo();
  }

  async function alternaAvvisoArrivo(linea, ora) {
    if (live.avvisa && live.avvisa.linea === linea && live.avvisa.ora === ora) {
      live.avvisa = null;
      renderLive();
      mostraToast('Avviso rimosso');
      return;
    }
    live.avvisa = { linea: linea, ora: ora };
    renderLive();
    const permesso = await permessoNotifiche();
    renderNotificheMenu();
    if (permesso === 'granted') {
      avviaAvvisiArrivo();
      controllaAvvisoArrivo();
      mostraToast('Avviso 2 minuti prima.');
    } else if (permesso === 'denied') {
      mostraToast("Avviso solo nell'app: notifiche bloccate dalle impostazioni del sito");
    } else if (permesso === 'unsupported') {
      mostraToast("Avviso solo nell'app: questo browser non supporta le notifiche");
    } else {
      mostraToast("Avviso solo nell'app: notifiche non attivate");
    }
  }

  async function alternaAvviso(slot) {
    const voce = vocePreferito(slot);
    if (!voce) return;
    if (avvisoAttivo(slot)) {
      scriviAvviso(slot, false);
      renderPreferiti();
      mostraToast('Avvisi spenti per ' + voce.etichetta);
      return;
    }
    const permesso = await permessoNotifiche();
    renderNotificheMenu();
    if (permesso === 'unsupported') {
      mostraToast('Questo browser non supporta le notifiche');
      return;
    }
    if (permesso === 'denied') {
      mostraToast('Notifiche bloccate: riattivale dalle impostazioni del sito');
      return;
    }
    if (permesso !== 'granted') {
      mostraToast('Notifiche non attivate');
      return;
    }
    scriviAvviso(slot, true);
    renderPreferiti();
    avviaAvvisi();
    controllaAvvisi();
    const fermata = fermataPerAvviso(voce.luogo);
    const esci = minutiPerUscire(voce.luogo, fermata);
    mostraToast(esci
      ? 'Ti avviso quando devi uscire: circa ' + esci + ' min a piedi fino a ' + nomeBreve(fermata.nome)
      : 'Ti avviso 5 minuti prima del bus da ' + voce.etichetta +
        " (con l'app aperta o in background)");
  }

  function apriCercaPreferito(slot) {
    const voce = vocePreferito(slot);
    if (!voce) return;
    chiudiMenu();
    preferitoInCorso = slot;
    apriCerca('destinazione');
    const input = $('cerca-input');
    if (!input) return;
    sincronizzaCampiRicerca();
    input.value = '';
    input.placeholder = voce.domanda;
    aggiornaPulisci();
    apriSuggerimenti('destinazione', '');
  }

  // Azioni dei preferiti: le usano sia il pannello sia il menu, che hanno due
  // gestori diversi. Restituisce true quando l'azione è stata gestita qui.
  function azionePreferito(azione, pulsante) {
    if (azione === 'pref-vai') {
      const scelto = preferitiValidi().find((v) => v.slot === pulsante.getAttribute('data-slot'));
      // Il menu deve chiudersi prima della ricerca: altrimenti resta sotto e
      // ricompare quando si chiude l'overlay.
      chiudiMenu();
      if (scelto) selezionaFermata('destinazione', scelto.luogo);
      return true;
    }
    if (azione === 'pref-scegli') {
      apriCercaPreferito(pulsante.getAttribute('data-slot'));
      return true;
    }
    if (azione === 'pref-avviso') {
      alternaAvviso(pulsante.getAttribute('data-slot'));
      return true;
    }
    if (azione === 'pref-rimuovi') {
      const slot = pulsante.getAttribute('data-slot');
      scriviAvviso(slot, false);
      const voce = vocePreferito(slot);
      if (salvaPreferito(slot, null)) mostraToast((voce ? voce.etichetta : 'Preferito') + ' rimosso');
      return true;
    }
    if (azione === 'pref-rinomina') {
      rinominaPreferito(pulsante.getAttribute('data-slot'));
      return true;
    }
    if (azione === 'pref-su') {
      spostaPreferito(pulsante.getAttribute('data-slot'), -1);
      return true;
    }
    if (azione === 'pref-giu') {
      spostaPreferito(pulsante.getAttribute('data-slot'), 1);
      return true;
    }
    if (azione === 'pref-aggiungi') {
      aggiungiPreferito();
      return true;
    }
    if (azione === 'pref-modifica') {
      preferitiModifica = !preferitiModifica;
      renderPreferiti();
      return true;
    }
    if (azione === 'apri-preferiti') {
      apriMenu();
      const riquadro = $('menu-preferiti');
      if (riquadro) riquadro.scrollIntoView({ block: 'center' });
      return true;
    }
    return false;
  }

  // Scegliere una voce nella ricerca serve sia al percorso sia ai preferiti:
  // cambia solo cosa se ne fa.
  function scegliLuogo(ruolo, luogo) {
    if (!preferitoInCorso) {
      selezionaFermata(ruolo, luogo);
      return;
    }
    const slot = preferitoInCorso;
    preferitoInCorso = null;
    if (!salvaPreferito(slot, luogo)) return;
    chiudiOverlay();
    const voce = vocePreferito(slot);
    mostraToast((voce ? voce.etichetta : 'Preferito') + ' salvato');
  }

  // Configurazione iniziale: due strade, una sola volta. «Inizia subito»
  // lascia il profilo classico (nessuna funzione di accessibilità in più);
  // «Personalizza» accompagna passo passo tra le necessità scelte.
  const BISOGNI_ONBOARDING = [
    { id: 'vista', titolo: 'Vista', testo: 'Testo più grande, contrasto e caratteri leggibili.', icona: 'eye' },
    { id: 'udito', titolo: 'Voce facoltativa', testo: 'Legge ad alta voce i prossimi passi, se la attivi. Le informazioni restano sempre scritte.', icona: 'ear' },
    { id: 'accessibilita', titolo: 'Accessibilità', testo: 'Fermate accessibili e percorsi con meno cammino.', icona: 'accessibility' },
    { id: 'concentrazione', titolo: 'Concentrazione', testo: 'Interfaccia semplice, con meno opzioni intorno.', icona: 'sparkles' }
  ];
  const onboarding = { passo: 0, personalizza: false, bisogni: [], scelte: {}, riaperto: false };

  function scelteInizialiOnboarding() {
    return {
      testo: testoPreferito(),
      contrasto: leggi(K_CONTRASTO) ? leggi(K_CONTRASTO) === 'alto' : contrastoDiSistema(),
      font: leggi(K_FONT_LEGGIBILE) === 'sì',
      tema: document.documentElement.getAttribute('data-tema') === 'scuro',
      voce: !!window.speechSynthesis && vocePreferita(),
      avvisiVisivi: avvisiVisiviAttivi(),
      accessibilita: accessibilitaPreferita(),
      menoCammino: menoCammino(),
      semplice: leggi(K_SEMPLICE) === 'sì'
    };
  }

  function mostraOnboarding(riapri) {
    if (!riapri && leggi(K_ONBOARDING) === '1') return;
    const schermo = $('onboarding');
    if (!schermo) return;
    onboarding.passo = 0;
    onboarding.personalizza = false;
    onboarding.bisogni = [];
    onboarding.scelte = scelteInizialiOnboarding();
    onboarding.riaperto = !!riapri;
    const chiudi = $('ob-chiudi');
    aggiornaShell({ onboarding: { aperta: true, chiudi: !!onboarding.riaperto, slide: 'benvenuto' } });
    aggiornaOnboarding();
    if (onboarding.riaperto && chiudi) {
      chiudi.focus();
    } else {
      const primo = schermo.querySelector('.ob-scelta');
      if (primo) setTimeout(() => { if (!schermo.hidden) primo.focus(); }, 30);
    }
  }

  function passiOnboarding() {
    if (!onboarding.personalizza) return ['benvenuto'];
    const passi = ['benvenuto', 'bisogni'];
    BISOGNI_ONBOARDING.forEach((bisogno) => {
      if (onboarding.bisogni.indexOf(bisogno.id) !== -1) passi.push(bisogno.id);
    });
    passi.push('riepilogo');
    return passi;
  }

  function etichettaPassoOnboarding() {
    const totale = passiOnboarding().length;
    const numero = Math.min(onboarding.passo + 1, totale);
    return testoUI('Passo ' + numero + ' di ' + totale, 'Step ' + numero + ' of ' + totale);
  }

  function aggiornaOnboarding() {
    const passi = passiOnboarding();
    onboarding.passo = Math.max(0, Math.min(onboarding.passo, passi.length - 1));
    const id = passi[onboarding.passo];
    const contenuto = $('ob-contenuto');
    if (!contenuto) return;
    aggiornaShell({ onboarding: {
      slide: id,
      piede: id !== 'benvenuto',
      avanti: id === 'riepilogo' ? 'Inizia' : 'Avanti',
      passi: id === 'benvenuto' ? '' : etichettaPassoOnboarding(),
      passo: onboarding.passo,
      totale: passi.length,
      scelte: { ...onboarding.scelte },
      scelti: onboarding.bisogni.slice(),
      catalogo: BISOGNI_ONBOARDING,
      supportaVoce: !!window.speechSynthesis
    } });
  }

  function aggiornaStatoOnboarding() {
    aggiornaShell({ onboarding: {
      scelte: { ...onboarding.scelte },
      scelti: onboarding.bisogni.slice()
    } });
  }

  // Il profilo classico non accende nulla: niente filtro accessibilità,
  // niente modalità semplice, niente testo grande e voce spenta. Il contrasto
  // resta quello di sistema: è una preferenza del dispositivo, non una nostra
  // funzione aggiuntiva. È lo stesso profilo quando si tocca «Inizia subito»
  // o si arriva al riepilogo di «Personalizza» senza aver scelto necessità.
  function applicaProfiloMinimale() {
    applicaTesto('normale', true);
    applicaFontLeggibile(false, true);
    applicaSemplice(false, true);
    scrivi(K_ACCESSIBILITA, '0');
    scrivi(K_MENO_CAMMINO, '0');
    const accessibilita = $('menu-accessibilita');
    if (accessibilita) accessibilita.checked = false;
    const checkAccessibilita = $('check-accessibilita');
    if (checkAccessibilita) checkAccessibilita.checked = false;
    scrivi(K_VOCE, '0');
    spegniVoce();
    scrivi(K_AVVISI_VISIVI, '0');
    aggiornaAvvisiVisiviToggle();
    chiudiAvvisoVisivo(true);
    aggiornaControlliVoce();
  }

  function avviaProfiloPredefinito() {
    applicaProfiloMinimale();
    chiudiOnboarding();
    mostraToast('Profilo predefinito attivo');
  }

  function applicaScelteOnboarding() {
    const scelte = onboarding.scelte;
    const ha = (bisogno) => onboarding.bisogni.indexOf(bisogno) !== -1;
    // «Personalizza» senza necessità non deve lasciare acceso ciò che c'era
    // prima (per esempio la voce): equivale al profilo minimale di «Inizia
    // subito».
    if (!onboarding.bisogni.length) {
      applicaProfiloMinimale();
      if (scelte.avvisiVisivi) void impostaAvvisiVisivi(true, true);
      chiudiOnboarding();
      mostraToast('Profilo predefinito attivo');
      return;
    }
    if (ha('vista')) {
      applicaTesto(scelte.testo, true);
      applicaContrasto(scelte.contrasto, true);
      applicaFontLeggibile(scelte.font, true);
      applicaTema(scelte.tema, true);
    }
    if (ha('udito')) {
      scrivi(K_VOCE, scelte.voce ? '1' : '0');
      if (!scelte.voce) spegniVoce();
      aggiornaControlliVoce();
    }
    // Gli avvisi visivi si scelgono nel riepilogo per tutti, non solo per chi
    // ha dichiarato un bisogno uditivo.
    void impostaAvvisiVisivi(!!scelte.avvisiVisivi, true);
    if (ha('accessibilita')) {
      scrivi(K_ACCESSIBILITA, scelte.accessibilita ? '1' : '0');
      scrivi(K_MENO_CAMMINO, scelte.menoCammino ? '1' : '0');
      const menu = $('menu-accessibilita');
      if (menu) menu.checked = !!scelte.accessibilita;
      const check = $('check-accessibilita');
      if (check) check.checked = !!scelte.accessibilita;
      routing.chiave = null;
      if (sel.partenza && sel.destinazione) calcolaPercorso();
      else renderPercorso();
    }
    // Dopo testo e accessibilità: la modalità semplice forza il testo grande.
    if (ha('concentrazione')) applicaSemplice(scelte.semplice, true);
    chiudiOnboarding();
    mostraToast('Configurazione salvata');
  }

  function chiudiOnboarding() {
    aggiornaShell({ onboarding: { aperta: false, chiudi: false } });
    onboarding.riaperto = false;
    scrivi(K_ONBOARDING, '1');
  }

  // Riaperto dalle Impostazioni: chiudere non deve obbligare a rifare tutto.
  // Si torna al pannello da cui si è partiti, con il focus sulla voce giusta.
  function chiudiConfigurazioneRiaperta() {
    const schermo = $('onboarding');
    if (!schermo || !onboarding.riaperto) return;
    aggiornaShell({ onboarding: { aperta: false, chiudi: false } });
    onboarding.riaperto = false;
    apriImpostazioni();
    const voce = $('menu-onboarding');
    if (voce) {
      voce.focus();
      if (typeof voce.scrollIntoView === 'function') voce.scrollIntoView({ block: 'center' });
    }
  }

  /* ------------------------------------------------------------------ *
   * Tasto indietro del browser: chiude un livello invece di uscire
   * ------------------------------------------------------------------ */
  // Lo stato della storia può sopravvivere a un ricaricamento: il flag parte
  // da lì invece che sempre da false.
  let statoPercorsoInStoria = !!(window.history && history.state && history.state.tper);

  // Il viaggio appena calcolato deve avere una voce con i suoi parametri: se
  // l'URL non li contiene ancora (tratta ripristinata dal salvataggio) si
  // aggiunge qui. Se li contiene, la voce è già stata creata alla scelta
  // della fermata e non se ne aggiunge una doppia.
  function segnalaStoriaPercorso() {
    if (!window.history || !history.pushState) return;
    const p = new URLSearchParams(location.search);
    if (p.get('da') && p.get('a')) { statoPercorsoInStoria = true; return; }
    aggiornaUrl('push');
    statoPercorsoInStoria = true;
  }

  // La voce consumata dall'indietro non esiste più: senza riallineare il flag
  // il percorso successivo non aggiungeva la sua voce e il tasto indietro
  // usciva dall'app.
  function aggiornaVoceStoria() {
    statoPercorsoInStoria = !!(window.history && history.state && history.state.tper);
  }

  // C'è ancora qualcosa che l'indietro può chiudere?
  function restaUnLivello() {
    if ($('onboarding') && !$('onboarding').hidden) return true;
    if ($('impostazioni') && !$('impostazioni').hidden) return true;
    if (!$('cerca').hidden) return true;
    if (menuAperto) return true;
    if (statoSheet === 'piena' || statoSheet === 'meta') return true;
    return !!(sel.destinazione || miniFermata);
  }

  function indietroBrowser() {
    // La voce consumata era quella dell'overlay (chiuso dal suo X): niente
    // secondo livello da chiudere.
    if (overlayTorna) { overlayTorna = false; return; }
    if (!$('cerca').hidden) {
      chiudiOverlay({ daStoria: true });
      return;
    }
    // Voce nostra con i parametri: si ripristina la ricerca precedente (solo
    // partenza, viaggio prima, linea o orari), non solo un livello di pannello.
    if (window.history && history.state && history.state.tper) {
      applicaStatoUrl();
      return;
    }
    try {
      indietroLivelli();
    } finally {
      aggiornaVoceStoria();
      // La voce consumata copriva un solo livello: se ne restano altri si
      // ricrea subito, così il prossimo indietro chiude un altro livello
      // invece di far uscire dall'app.
      if (!statoPercorsoInStoria && restaUnLivello()) segnalaStoriaPercorso();
    }
  }

  // Un livello per volta: overlay, menu, dettaglio, metà, poi il percorso.
  function indietroLivelli() {
    if ($('onboarding') && !$('onboarding').hidden) { chiudiOnboarding(); return; }
    if ($('impostazioni') && !$('impostazioni').hidden) { chiudiImpostazioni(); apriMenu(); return; }
    if (!$('cerca').hidden) { chiudiOverlay(); return; }
    if (menuAperto) { chiudiMenu(); return; }
    if (miniFermata) { chiudiMini(); return; }
    if (statoSheet === 'piena') {
      if (contestoSheet === 'ricerca' && homeTutte) { chiudiHomeTutte(); return; }
      impostaSheet('meta'); return;
    }
    if (statoSheet === 'meta' && (sel.partenza || sel.destinazione)) { impostaSheet('peek'); return; }
    if (sel.destinazione) { azzeraNavigazione(); return; }
  }

  // Punto per le fermate vicine in home: la posizione GPS se c'è, altrimenti
  // l'ultima posizione nota, altrimenti il centro della mappa (o Bologna).
  function puntoFermateVicine() {
    if (posizioneUtente) {
      return {
        lat: posizioneUtente.lat,
        lon: posizioneUtente.lon,
        origine: posizioneUtente.ts && Date.now() - posizioneUtente.ts > 2 * 60000
          ? 'ultima' : 'gps'
      };
    }
    if (mappa && typeof mappa.getCenter === 'function') {
      const centro = mappa.getCenter();
      if (centro && isFinite(centro.lat) && isFinite(centro.lng)) {
        return { lat: centro.lat, lon: centro.lng, origine: 'mappa' };
      }
    }
    return { lat: 44.4949, lon: 11.3426, origine: 'mappa' };
  }

  // Home: a un quarto di schermo restano visibili due linguette (Recenti e
  // Vicine) e poche righe; «Vedi tutte» apre l'elenco completo senza rendere
  // la scheda trascinabile. Senza GPS le vicine usano il centro della mappa.
  function contestoRicercaProps() {
    const tutte = !!homeTutte;
    const listaTratte = tratteRecenti().slice(0, tutte ? 6 : 1);
    const conTratte = listaTratte.length > 0;
    const listaRecenti = senzaOmonimi(recenti()).slice(0, tutte ? 20 : 2);
    const giaMostrate = new Set(listaRecenti.map((f) => f.id));
    const puntoVicine = puntoFermateVicine();
    const gpsAttivo = puntoVicine.origine === 'gps';
    const listaVicine = senzaOmonimi(fermateVicine(puntoVicine.lat, puntoVicine.lon, 12))
      .filter((f) => !giaMostrate.has(f.id)).slice(0, tutte ? 12 : 3);
    const riga = (f, motivo) => {
      const nome = nomeFermataBreve(f.nome, f.tipo);
      const meta = [metaFermata(f), motivo].filter(Boolean).join(' · ');
      return {
        id: String(f.id),
        nome,
        classe: classeTipo(f.tipo),
        treno: f.tipo === 'treno',
        meta
      };
    };
    const tratte = listaTratte.map((voce, indice) => {
      const etichetta = etichettaTrattaRecente(voce);
      return {
        indice,
        etichetta,
        linee: voce.linee && voce.linee.length ? 'Linee ' + voce.linee.join(' · ') : ''
      };
    });
    const vociRecenti = listaRecenti.map((f) => riga(f));
    const vicine = listaVicine.map((f) => riga(f, 'a ' + metriTesto(distanzaMetri(puntoVicine, f))));
    const haRecenti = conTratte || vociRecenti.length > 0;
    const vicineVannoMostrate = vicine.length > 0 || !posizioneUtente;
    const linguetta = homeLinguetta || (haRecenti ? 'recenti' : 'vicine');
    return {
      tutte,
      conTratte,
      tratte,
      recenti: vociRecenti,
      vicine,
      haRecenti,
      linguetta,
      recentiAttiva: linguetta === 'recenti',
      vicineVannoMostrate,
      gpsAttivo
    };
  }

  // Unica sorgente del pannello: ricerca in home, riepilogo quando c'è un
  // viaggio, e gli strumenti del quando subito sotto il risultato.
  function renderPercorso() {
    const vista = $('vista-percorso');
    if (!vista) return;
    // Data e ora vanno normalizzate prima di comporre l'etichetta «Quando»:
    // un URL con `m=arrivo` ma senza `o` non deve mostrare «Adesso».
    assicuraQuando();
    const tratta = !!(sel.partenza && sel.destinazione);
    aggiornaShell({ conPercorso: tratta });
    const corpo = $('sheet-corpo');
    preparaScrollPannello(corpo);
    const scrollCorpo = scrollPannelloVoluto;
    const generazioneScroll = generazioneScrollPannello;
    if (scrollCorpo) bloccoScrollPannello = true;
    impostaContesto(tratta ? 'viaggio' : 'ricerca');
    if (tratta) {
      aggiornaShell({ quando: { etichetta: quandoEtichetta() } });
      window.Interfaccia.monta(vista, 'ControlliPercorso', {
        pannello: quandoAperto ? pannelloQuandoProps() : null
      });
    } else {
      window.Interfaccia.monta(vista, 'ContestoRicerca', contestoRicercaProps());
    }
    // Il parziale viene sostituito a ogni aggiornamento: conservare la
    // posizione evita che il pannello torni in cima mentre si leggono le
    // soluzioni (o mentre si aspetta un dato live). Il ripristino avviene
    // dopo il layout, altrimenti l'altezza ancora vuota lo riporta a zero.
    if (corpo && scrollCorpo) setTimeout(() => {
      if (generazioneScroll !== generazioneScrollPannello) return;
      if (corpo.isConnected) corpo.scrollTop = scrollCorpo;
      scrollPannelloVoluto = scrollCorpo;
      bloccoScrollPannello = false;
    }, 30);
    disegnaPercorso();
    // La riga del quando sta dentro la scheda: se il contenuto cambia mentre il
    // pannello è ridotto, il PEEK va rimisurato o taglia l'ultima riga.
    if (statoSheet === 'peek' && !trascinando) {
      requestAnimationFrame(() => applicaTrasformazione(traslazionePer('peek'), false));
    }
  }

  function totaleMinuti(e) {
    const uscita = Math.max(0, e.partenza - (e.camminoIniziale || 0));
    const arrivo = e.arrivo + (e.camminoFinale || 0);
    return Math.max(1, Math.round((arrivo - uscita) / 60));
  }

  // Sotto i 400 m il pianificatore usa solo il cammino: non serve un biglietto.
  function trattaAPiedi() {
    return !!(sel.partenza && sel.destinazione &&
      sel.partenza.lat != null && sel.partenza.lon != null &&
      sel.destinazione.lat != null && sel.destinazione.lon != null &&
      distanzaMetri(sel.partenza, sel.destinazione) < 400);
  }

  // Il prezzo dipende dal mezzo: se l'itinerario usa un treno vale la tariffa
  // regionale a km, altrimenti quella a zone.
  function trenoNellItinerario() {
    const scelta = (routing.opzioni && routing.opzioni.length)
      ? (routing.opzioni[routing.aperto >= 0 ? routing.aperto : 0] || routing.esito)
      : routing.esito;
    if (scelta && Array.isArray(scelta.tappe) && scelta.tappe.length) {
      const tappaTreno = scelta.tappe.filter((tappa) => tappa.tipo === 1 || tappa.tipo === 2)[0];
      return tappaTreno ? { treno: true, fer: !!tappaTreno.fer } : { treno: false, fer: false };
    }
    const fermate = [sel.partenza, sel.destinazione].filter(Boolean);
    return { treno: fermate.some((f) => f.tipo === 'treno'), fer: false };
  }

  // Il people mover ha una tariffa separata: se l'itinerario scelto usa MEX
  // non si applica né il biglietto urbano né la tariffa regionale a km.
  function tappaMex() {
    const scelta = (routing.opzioni && routing.opzioni.length)
      ? (routing.opzioni[routing.aperto >= 0 ? routing.aperto : 0] || routing.esito)
      : routing.esito;
    if (!scelta || !Array.isArray(scelta.tappe)) return null;
    return scelta.tappe.find((tappa) => String(tappa.linea).toUpperCase() === 'MEX') || null;
  }

  // Minuti da bordo a bordo: la validità del titolo decorre dalla prima
  // convalida e comprende anche l'attesa del cambio.
  function minutiInMezzo(e) {
    if (!e || !Array.isArray(e.tappe) || !e.tappe.length) return null;
    const prima = e.tappe[0];
    const ultima = e.tappe[e.tappe.length - 1];
    if (!prima || prima.partenza == null || !ultima || ultima.arrivo == null) return null;
    return Math.max(0, Math.round((ultima.arrivo - prima.partenza) / 60));
  }

  function tariffaCorrente() {
    if (!sel.partenza || !sel.destinazione) return null;
    const scelta = percorsoScelto();
    const tappa = tappaMex();
    let r = null;
    if (tappa) {
      // Il tratto MEX può essere raggiunto a piedi da una palina bus: per la
      // tariffa contano gli estremi della monorotaia, non quelli del cammino.
      const da = fermataPerId(tappa.da) || sel.partenza;
      const a = fermataPerId(tappa.a) || sel.destinazione;
      r = Tariffe.calcolaMex(da, a);
    }
    if (!r) r = Tariffe.calcola(sel.partenza, sel.destinazione, abbonamento, trenoNellItinerario());
    if (!r) return null;
    // Il biglietto giusto è anche la quantità giusta: oltre la validità, con
    // un cambio, il secondo titolo va comprato.
    r.minuti = minutiInMezzo(scelta);
    r.quantita = r.prezzo > 0
      ? Tariffe.contaBiglietti(r.validita, r.minuti, scelta ? scelta.cambi : 0)
      : 1;
    r.prezzoTotale = r.prezzo == null ? null : Math.round(r.prezzo * r.quantita * 100) / 100;
    return r;
  }

  function stileBadgeTappa(tappa) {
    const treno = tappa.tipo === 1 || tappa.tipo === 2;
    if (treno || !tappa.colore) return null;
    return { background: tappa.colore, color: Utilita.testoSuColore(tappa.colore, tappa.coloreTesto) };
  }

  function lineeBadgeDati(e) {
    return (e.tappe || []).map((tappa) => {
      let deviazione = null;
      if (tappa && tappa.deviazione) {
        const d = tappa.deviazione;
        deviazione = {
          chiave: String(tappa.linea || '').trim().toUpperCase(),
          linea: String(tappa.linea || ''),
          badge: 'Deviazione · ' + String(tappa.linea || ''),
          titolo: d.titolo || 'Linea deviata',
          testo: d.sommario && d.sommario !== d.titolo ? d.sommario : '',
          fino: d.fino || '',
          link: /^https?:\/\//i.test(String(d.link || '')) ? d.link : '',
          alternativa: alternativaPerLineaDati(e, tappa.linea)
        };
      }
      return {
        linea: tappa.linea,
        treno: tappa.tipo === 1 || tappa.tipo === 2,
        fer: !!tappa.fer,
        mex: String(tappa.linea).toUpperCase() === 'MEX',
        stile: stileBadgeTappa(tappa),
        deviazione: deviazione
      };
    });
  }

  // Le zone attraversate dal percorso, nell'ordine in cui si incontrano. Si
  // mostrano solo quando il confine esiste: una tratta urbana non ha bisogno
  // di una seconda riga che ripeta il biglietto.
  function zonePercorso(e) {
    const zone = [];
    const aggiungi = (f) => {
      if (!f || f.zona == null || f.zona === '') return;
      const z = String(f.zona);
      if (zone.indexOf(z) === -1) zone.push(z);
    };
    aggiungi(sel.partenza);
    (e && Array.isArray(e.tappe) ? e.tappe : []).forEach((tappa) => {
      aggiungi(fermataPerId(tappa.da));
      aggiungi(fermataPerId(tappa.a));
    });
    aggiungi(sel.destinazione);
    return zone;
  }

  function nomeZonaPill(zona) {
    const z = String(zona);
    if (z === '500') return 'Bologna urbana';
    return Tariffe.isZonaUrbana(z) ? 'Area urbana ' + z : 'Zona ' + z;
  }

  function quandoStimaPercorso(e) {
    const tappa = e && e.tappe && e.tappe[0];
    if (tappa && tappa.partenza != null && routing.giorno) {
      const data = dataDaGiornoEOra(routing.giorno, hhmm(tappa.partenza));
      if (data && isFinite(data.getTime())) return data;
    }
    return new Date(Tempo.adesso());
  }

  function stimaTrafficoPercorso(e) {
    if (!e || !Traffico || !trafficoStato.dati) return null;
    try {
      return Traffico.stimaViaggio(trafficoStato.dati, zone30Stato.dati, e, quandoStimaPercorso(e));
    } catch (errore) {
      return null;
    }
  }

  function trafficoBreve(stima) {
    if (!stima) return '';
    const etichetta = stima.etichetta ||
      (Traffico ? Traffico.livello(stima.indice).etichetta : 'Traffico');
    const minuti = stima.minutiBase < stima.minutiStimati
      ? stima.minutiBase + '-' + stima.minutiStimati + ' min'
      : stima.minutiStimati + ' min';
    return minuti + ' · ' + etichetta +
      (stima.limite != null && stima.limite <= 30 ? ' · zona ' + stima.limite : '');
  }

  function esitoConTraffico(esito) {
    if (!esito || !Array.isArray(esito.tappe) || !Traffico || !trafficoStato.dati) return esito;
    const stima = stimaTrafficoPercorso(esito);
    if (!stima) return esito;
    const perPosizione = new Map(stima.tappe.map((voce) => [voce.posizione, voce]));
    return Object.assign({}, esito, {
      tappe: esito.tappe.map((tappa, indice) => {
        const voce = perPosizione.get(indice);
        if (!voce) return tappa;
        const livello = Traffico.livello(voce.indice);
        return Object.assign({}, tappa, {
          traffico: Object.assign({}, voce, {
            etichetta: livello.etichetta,
            breve: trafficoBreve(voce)
          })
        });
      })
    });
  }

  function zonePercorsoDati(e, r) {
    const zone = zonePercorso(e);
    if (zone.length < 2) return null;
    return {
      aria: zone.join(', '),
      elenco: zone.map((z) => ({
        nome: nomeZonaPill(z),
        classe: Tariffe.isZonaUrbana(z) ? 'urbana' : (/^50[1-9]$/.test(z) ? 'neutra' : 'extra')
      })),
      biglietto: r && r.prezzo === 0
        ? 'Coperto dall\'abbonamento'
        : (r && r.prodotto ? r.prodotto : '')
    };
  }

  function riepilogoPercorsoProps(r) {
    if (routing.stato !== 'ok' || !routing.esito) return null;
    const e = routing.esito;
    const biglietto = bigliettoProps(r);
    const prezzo = r && r.prezzo != null
      ? (r.prezzo === 0 ? 'Incluso' : euro(r.prezzoTotale != null ? r.prezzoTotale : r.prezzo))
      : '';
    const arrivo = e.arrivo + (e.camminoFinale || 0);
    const uscita = Math.max(0, e.partenza - (e.camminoIniziale || 0));
    const tappa = e.tappe && e.tappe[0];
    const dettagli = [];
    if (!tappa) dettagli.push('A piedi');
    if (e.cambi) dettagli.push(e.cambi === 1 ? '1 cambio' : e.cambi + ' cambi');
    const piedi = Math.round(((e.camminoIniziale || 0) + (e.camminoFinale || 0)) / 60);
    if (piedi >= 1) dettagli.push('a piedi ' + piedi + ' min');
    const copertura = e.coperturaLive;
    if (e.affidabilita != null) {
      dettagli.push(e.affidabilita >= 0.75
        ? 'in orario'
        : e.affidabilita >= 0.5 ? 'qualche ritardo' : 'ritardi in corso');
    } else if (copertura && copertura.note > 0 && !copertura.completa) {
      const coperte = copertura.note === 1
        ? '1 corsa su ' + copertura.corse
        : copertura.note + ' corse su ' + copertura.corse;
      dettagli.push(coperte + ' con dati in tempo reale');
    }
    if (e.stimaStorico) dettagli.push('ritardo stimato');
    if ((e.tappe || []).some((tappa) => tappa && tappa.attesaLive)) {
      dettagli.push('live non ancora disponibile');
    }
    const sintesiFissa = (e.cambi === 0 ? 'diretto' : e.cambi === 1 ? '1 cambio' : e.cambi + ' cambi') +
      ' · arrivo ' + hhmm(arrivo);
    const ultima = e.tappe && e.tappe.length ? e.tappe[e.tappe.length - 1] : null;
    const ritardoArrivo = ultima && Number.isFinite(Number(ultima.arrivoStimato))
      ? Math.max(0, Number(ultima.arrivoStimato) - Number(ultima.arrivo || 0))
      : Math.max(0, Number(e.punteggio && e.punteggio.ritardoCascata) || 0);
    const rischi = (e.rischi || []).length || (e.punteggio && e.punteggio.cambioRischioso ? 1 : 0);
    const previsione = Intelligenza.previsioneViaggio({
      arrivo: arrivo, ritardo: ritardoArrivo, tappe: e.tappe || [],
      affidabilitaStorica: e.affidabilitaStorica, rischi: rischi,
      extra: meteo && (meteo.pioggia || meteo.neve) ? 60 : 0
    });
    const prima = e.tappe && e.tappe[0];
    let consiglio = null;
    if (prima) {
      const data = dataDaGiorno(routing.giorno);
      const giorno = data ? data.getDay() : new Date().getDay();
      const stats = Intelligenza.statisticheLinea(storicoRitardi(), prima.linea, giorno,
        Math.floor(prima.partenza / 3600) % 24,
        { direzione: direzioneTappa(prima), fermata: fermataIdDi(prima.da) });
      consiglio = Intelligenza.pianoUscita({
        partenza: prima.partenza, cammino: e.camminoIniziale || 0,
        ritardoLive: prima.ritardoLive, statistiche: stats
      });
    }
    const pianoB = Intelligenza.pianoRiserva(e, routing.opzioni);
    const analisi = [];
    if (previsione) {
      analisi.push('Arrivo previsto ' + hhmm(previsione.basso) + '–' + hhmm(previsione.alto) +
        ' · fiducia ' + previsione.livello);
    }
    if (consiglio) {
      analisi.push('Esci alle ' + hhmm(consiglio.uscita) + ' (' + Math.abs(consiglio.minuti) +
        ' min ' + (consiglio.prima ? 'prima' : 'dopo') + ')');
    }
    if (pianoB) {
      const lineeB = (pianoB.opzione.tappe || []).map((t) => t.linea).join('+');
      const uscitaB = Math.max(0, (pianoB.opzione.tappe[0].partenza || 0) - (pianoB.opzione.camminoIniziale || 0));
      analisi.push('Piano B: linea ' + lineeB + ' alle ' + hhmm(uscitaB) +
        (pianoB.minuti ? ' (' + (pianoB.minuti > 0 ? '+' : '') + pianoB.minuti + ' min)' : ''));
    }
    return {
      durata: Utilita.durata(totaleMinuti(e)),
      sintesiFissa,
      prezzo,
      incluso: prezzo === 'Incluso',
      cambioRischioso: !!(e.punteggio && e.punteggio.cambioRischioso),
      uscita: hhmm(uscita),
      arrivo: hhmm(arrivo),
      linee: lineeBadgeDati(e),
      zone: zonePercorsoDati(e, r),
      ambiente: ambientePropsPercorso(e),
      traffico: (function () {
        const stima = stimaTrafficoPercorso(e);
        return stima ? {
          chiave: stima.livello,
          breve: trafficoBreve(stima),
          minutiBase: stima.minutiBase,
          minutiStimati: stima.minutiStimati,
          ritardoMinuti: stima.ritardoMinuti,
          profiloNome: stima.profiloNome,
          limite: stima.limite
        } : null;
      })(),
      meta: dettagli.join(' · '),
      avvisi: avvisiPercorsoDati(e),
      alternative: alternativePercorsoModello(),
      accessibilita: accessibilitaPercorsoTesto(e),
      biglietto: biglietto,
      acquisto: biglietto ? biglietto.acquisto : null,
      suggerimenti: {
        avvisoRitardo: [routing.avvisoRitardo, analisi.join(' · ')].filter(Boolean).join(' '),
        suggerimento: routing.suggerimento || null
      }
    };
  }

  // Un tratto a piedi è "stimato" quando Valhalla non ha ancora dato la geometria:
  // il tempo viene dalla distanza in linea d'aria e va dichiarato, non spacciato
  // per un dato di strada. La geometria può arrivare dopo, e l'etichetta sparisce.
  function fermataDi(valore) {
    if (!valore) return null;
    return typeof valore === 'string' ? fermataPerId(valore) : valore;
  }

  function piediStimati(e) {
    if (!e) return false;
    const senzaGeometria = (da, a) => {
      const p = fermataDi(da);
      const q = fermataDi(a);
      if (!p || !q || p.lat == null || p.lon == null || q.lat == null || q.lon == null) return false;
      // La cache pedonale è per direzione, ma la lunghezza non cambia: un tratto
      // chiesto da destinazione a candidata vale anche al contrario.
      return !geometriaPiedi([p.lon, p.lat], [q.lon, q.lat]) &&
        !geometriaPiedi([q.lon, q.lat], [p.lon, p.lat]);
    };
    if ((e.camminoIniziale || 0) > 0 && senzaGeometria(sel.partenza, e.da)) return true;
    if ((e.camminoFinale || 0) > 0 && senzaGeometria(e.a, sel.destinazione)) return true;
    return (e.tappe || []).some((t) => t.camminoPrima && (t.camminoPrima.secondi || 0) > 0 &&
      senzaGeometria(t.camminoPrima.da, t.da));
  }

  function camminoPezzo(secondi) {
    const minuti = Math.round((Number(secondi) || 0) / 60);
    if (minuti < 1) return null;
    return { tipo: 'piedi', minuti };
  }

  function mezzoPezzo(tappa) {
    return {
      tipo: 'mezzo',
      treno: tappa.tipo === 1 || tappa.tipo === 2,
      mex: String(tappa.linea).toUpperCase() === 'MEX',
      linea: tappa.linea,
      stile: stileBadgeTappa(tappa)
    };
  }

  // Il percorso in una riga: piedi, linea, piedi, linea, piedi.
  function rigaPercorsoDati(e) {
    const pezzi = [];
    const iniziale = camminoPezzo(e.camminoIniziale);
    if (iniziale) pezzi.push(iniziale);
    (e.tappe || []).forEach((tappa, indice) => {
      if (indice > 0) {
        const cambio = camminoPezzo(tappa.camminoPrima && tappa.camminoPrima.secondi);
        if (cambio) pezzi.push(cambio);
      }
      pezzi.push(mezzoPezzo(tappa));
    });
    const finale = camminoPezzo(e.camminoFinale);
    if (finale) pezzi.push(finale);
    return pezzi;
  }

  // Le corse successive della stessa linea, dallo stesso verso: «anche orario
  // previsto». Se il dato non c'è, la riga non compare: meglio niente che un
  // orario di un'altra direzione.
  const cacheAltreCorse = new Map();
  function altreCorse(e) {
    const prima = e && e.tappe && e.tappe[0];
    const fermata = prima && (typeof prima.da === 'object' ? prima.da : fermataPerId(prima.da));
    if (!prima || !fermata || !fermata.id || !routing.giorno) return [];
    if (typeof TPERRouting === 'undefined' || !TPERRouting.partenzeFermata) return [];
    const capolinea = prima.capolineaId == null ? '' : String(prima.capolineaId);
    const chiave = routing.giorno + '|' + fermata.id + '|' + prima.linea + '|' + capolinea + '|' + prima.partenza;
    if (cacheAltreCorse.has(chiave)) return cacheAltreCorse.get(chiave);
    let elenco = [];
    try {
      elenco = TPERRouting.partenzeFermata(fermata.id, dataDaGiornoEOra(routing.giorno, hhmm(prima.partenza))) || [];
    } catch (errore) { elenco = []; }
    const orari = elenco.filter((voce) =>
      String(voce.linea) === String(prima.linea) &&
      (!capolinea || String(voce.capolineaId) === capolinea) &&
      voce.orario > prima.partenza + 60 &&
      voce.orario <= prima.partenza + 90 * 60
    ).map((voce) => hhmm(voce.orario)).slice(0, 2);
    if (cacheAltreCorse.size > 300) cacheAltreCorse.clear();
    cacheAltreCorse.set(chiave, orari);
    return orari;
  }

  function segnalazioniSoluzione(esito) {
    const trovate = segnalazioniEsito(esito);
    const deviazioni = trovate.deviazioni.map((d) => {
      const parti = [];
      if (d.sommario && d.sommario !== d.titolo) parti.push(d.sommario);
      if (d.fino) parti.push(d.fino);
      return {
        badge: 'Deviazione · ' + (d.linea || ''),
        titolo: d.titolo || 'Linea deviata',
        testo: parti.join(' · ')
      };
    });
    const avvisi = trovate.avvisi.map((a) => ({
      badge: (a.gravita === 'alta' || a.tipo === 'sciopero' ? 'Avviso grave' : 'Avviso') +
        (a.linea ? ' · ' + a.linea : ''),
      titolo: a.titolo || 'Avviso TPER',
      testo: a.testo && a.testo !== a.titolo ? a.testo : ''
    }));
    const gruppi = [];
    if (deviazioni.length) {
      gruppi.push({ tipo: 'deviazione', icona: 'route-off', etichetta: 'Deviazione', voci: deviazioni });
    }
    if (avvisi.length) {
      gruppi.push({ tipo: 'avviso', icona: 'triangle-alert', etichetta: 'Avviso', voci: avvisi });
    }
    return gruppi.length ? gruppi : null;
  }

  function alternativePercorsoModello() {
    const opzioni = routing.opzioni || [];
    if (opzioni.length < 2 && !routing.opzionePiedi && !routing.opzioneBici) return null;
    const scelto = routing.aperto >= 0 ? routing.aperto : 0;
    const righe = opzioni.map((e, indice) => {
      const scelta = indice === scelto;
      const consigliata = indice === 0;
      const uscita = Math.max(0, e.partenza - (e.camminoIniziale || 0));
      const arrivo = e.arrivo + (e.camminoFinale || 0);
      const margine = routing.modo === 'arrivo' && e.margine != null
        ? { minuti: Math.round(e.margine / 60), poco: e.margine < MARGINE_POCO } : null;
      const prima = e.tappe && e.tappe[0];
      const daNome = prima
        ? (typeof prima.da === 'object' ? prima.da.nome : nomeFermata(prima.da))
        : '';
      const durataSoluzione = totaleMinuti(e);
      const lineeSoluzione = (e.tappe || [])
        .filter((tappa) => tappa && tappa.linea)
        .map((tappa) => 'linea ' + tappa.linea);
      const piediSoluzione = Math.round(((e.camminoIniziale || 0) + (e.camminoFinale || 0)) / 60);
      let etichettaOpzione = 'Soluzione ' + (indice + 1) + ': dalle ' + hhmm(uscita) +
        ' alle ' + hhmm(arrivo) + ', ' + durataSoluzione +
        (durataSoluzione === 1 ? ' minuto' : ' minuti') +
        (piediSoluzione > 0 ? ', a piedi ' + piediSoluzione +
          (piediSoluzione === 1 ? ' minuto' : ' minuti') : '') +
        (lineeSoluzione.length ? ', ' + lineeSoluzione.join(', poi ') : '') +
        (e.cambi ? ', ' + (e.cambi === 1 ? '1 cambio' : e.cambi + ' cambi') : ', senza cambi') +
        (consigliata ? ', consigliata' : '');
      const affollamento = affollamentoEsito(e);
      if (affollamento) etichettaOpzione += ', affollamento ' + affollamento.etichetta;
      const stimaOpzione = stimaTrafficoPercorso(e);
      const base = {
        indice,
        scelta,
        consigliata,
        affollamento,
        traffico: stimaOpzione ? {
          chiave: stimaOpzione.livello,
          breve: trafficoBreve(stimaOpzione),
          ritardoMinuti: stimaOpzione.ritardoMinuti
        } : null,
        uscita: hhmm(uscita),
        arrivo: hhmm(arrivo),
        durataSoluzione,
        etichetta: etichettaOpzione,
        mostraMinuti: true,
        riga: rigaPercorsoDati(e),
        altre: scelta ? altreCorse(e) : [],
        margine,
        piediStimati: scelta && piediStimati(e),
        giudizio: scelta ? giudizioAffidabilita(e) : null,
        segnalazioni: segnalazioniSoluzione(e)
      };
      base.partenza = scelta && prima && hhmm(prima.partenza) !== hhmm(uscita)
        ? {
          ora: hhmm(prima.partenza),
          da: daNome,
          titolo: 'Orario previsto: ' + hhmm(prima.partenza) + (daNome ? ' da ' + daNome : '')
        }
        : null;
      return base;
    });
    const piediOfferta = routing.opzionePiedi;
    const biciOfferta = routing.opzioneBici;
    return {
      righe,
      piedi: piediOfferta ? {
        minuti: piediOfferta.minuti,
        distanza: distanzaBreve(piediOfferta.metri),
        etichetta: 'A piedi, ' + piediOfferta.minuti +
          (piediOfferta.minuti === 1 ? ' minuto, ' : ' minuti, ') + distanzaBreve(piediOfferta.metri),
        attivo: routing.stato === 'piedi'
      } : null,
      bici: biciOfferta ? {
        minuti: biciOfferta.minuti,
        distanza: distanzaBreve(biciOfferta.metri),
        stimato: !!biciOfferta.stimato,
        etichetta: 'In bici, ' + biciOfferta.minuti +
          (biciOfferta.minuti === 1 ? ' minuto, ' : ' minuti, ') + distanzaBreve(biciOfferta.metri),
        attivo: routing.stato === 'bici'
      } : null
    };
  }

  function mostraPiedi() {
    const offerta = routing.opzionePiedi;
    if (!offerta || !sel.partenza || !sel.destinazione) return;
    if (sel.partenza.lat == null || sel.destinazione.lat == null) return;
    routing.stato = 'piedi';
    routing.piedi = {
      metri: offerta.metri,
      minuti: offerta.minuti,
      chiave: piediChiave(
        [sel.partenza.lon, sel.partenza.lat],
        [sel.destinazione.lon, sel.destinazione.lat]
      )
    };
    routing.bici = null;
    chiediPiedi([sel.partenza.lon, sel.partenza.lat], [sel.destinazione.lon, sel.destinazione.lat]);
    disegnaPercorso();
  }

  // In bici: si vede subito la stima e la linea dritta, poi Valhalla porta la
  // geometria vera. Se il servizio non risponde resta la stima dichiarata.
  function mostraBici() {
    const offerta = routing.opzioneBici;
    if (!offerta || !sel.partenza || !sel.destinazione) return;
    if (sel.partenza.lat == null || sel.destinazione.lat == null) return;
    routing.stato = 'bici';
    const da = [sel.partenza.lon, sel.partenza.lat];
    const a = [sel.destinazione.lon, sel.destinazione.lat];
    const salvata = biciVoce(da, a);
    if (salvata) {
      const metri = Math.round(Piedi.lunghezza(salvata.punti));
      routing.bici = {
        metri: metri,
        minuti: Math.max(1, Math.round(metri / BICI_VELOCITA_MS / 60)),
        geometria: salvata.punti,
        manovre: salvata.manovre || [],
        stimato: false
      };
      routing.biciRichiesta += 1;
      disegnaPercorso();
      return;
    }
    routing.bici = {
      metri: offerta.metri,
      minuti: offerta.minuti,
      geometria: null,
      manovre: [],
      stimato: true
    };
    routing.biciRichiesta += 1;
    disegnaPercorso();
    caricaBiciPercorso(routing.biciRichiesta);
  }

  function caricaBiciPercorso(richiesta) {
    if (typeof Piedi === 'undefined' || !Piedi.corpoBici) return;
    const da = [sel.partenza.lon, sel.partenza.lat];
    const a = [sel.destinazione.lon, sel.destinazione.lat];
    const chiave = biciChiave(da, a);
    const applica = (punti, manovre, secondi) => {
      const metri = Math.round(Piedi.lunghezza(punti));
      routing.bici = {
        metri: metri,
        minuti: Math.max(1, Math.round((secondi > 0 ? secondi : metri / BICI_VELOCITA_MS) / 60)),
        geometria: punti,
        manovre: manovre || [],
        stimato: false
      };
      disegnaPercorso();
      if (navigazione.attiva) disegnaNavigazione();
    };
    const salvata = biciVoce(da, a);
    if (salvata) {
      if (richiesta === routing.biciRichiesta && routing.stato === 'bici') applica(salvata.punti, salvata.manovre, 0);
      return;
    }
    if (!navigator.onLine) return;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_OSRM);
    fetch(Piedi.url(), {
      method: 'POST',
      headers: Piedi.intestazioni(),
      body: Piedi.corpoBici(da, a, linguaPiedi(), biciPreferenze),
      signal: controller.signal
    })
      .then((risposta) => {
        if (!risposta.ok) throw new Error('Valhalla bici HTTP ' + risposta.status);
        return risposta.json();
      })
      .then((dati) => {
        const percorso = Piedi.percorsoRisposta(dati);
        const geometria = percorso ? percorso.geometria : null;
        if (!geometria || !Piedi.valida(geometria, BICI_MAX_METRI * 1.6)) return;
        const manovre = percorso.manovre || [];
        biciCaricati().set(chiave, { punti: geometria, manovre: manovre });
        biciSalvati();
        if (richiesta !== routing.biciRichiesta || routing.stato !== 'bici') return;
        const secondi = dati && dati.trip && dati.trip.summary && Number(dati.trip.summary.time);
        applica(geometria, manovre, secondi);
      })
      .catch(() => { /* resta la stima e il segmento dritto */ })
      .finally(() => clearTimeout(timer));
  }

  // Biglietto convalidato dall'utente: l'app non vende e non convalida, tiene
  // solo il conto alla rovescia. Il dato resta sul telefono.
  function bigliettoAttivo() {
    const salvato = leggiJSON(K_BIGLIETTO);
    if (!salvato || !salvato.expiresAt || !salvato.validatedAt) return null;
    return salvato;
  }

  function salvaBigliettoAttivo(r) {
    if (!r || !r.validita || !(r.prezzo > 0)) return null;
    const zone = [];
    [sel.partenza, sel.destinazione].forEach((f) => {
      if (f && f.zona != null && zone.indexOf(String(f.zona)) === -1) zone.push(String(f.zona));
    });
    const adesso = Date.now();
    const attivo = {
      title: r.prodotto || r.titolo || 'Biglietto',
      zones: zone,
      validatedAt: adesso,
      expiresAt: adesso + Number(r.validita) * 60000,
      validita: Number(r.validita),
      notified: false
    };
    scrivi(K_BIGLIETTO, JSON.stringify(attivo));
    return attivo;
  }

  function bigliettoTimerProps(r) {
    if (!r || !r.validita || !(r.prezzo > 0)) return null;
    const attivo = bigliettoAttivo();
    if (attivo && attivo.expiresAt > Date.now()) {
      const minuti = Math.max(0, Math.ceil((attivo.expiresAt - Date.now()) / 60000));
      return { stato: 'attivo', fino: orarioCorto(new Date(attivo.expiresAt)), minutiResta: minuti };
    }
    if (attivo) return { stato: 'scaduto' };
    return { stato: 'nuovo' };
  }

  function controllaScadenzaBiglietto() {
    const attivo = bigliettoAttivo();
    if (!attivo || attivo.notified) return;
    const resta = attivo.expiresAt - Date.now();
    if (resta <= 0 || resta > 5 * 60000) return;
    attivo.notified = true;
    scrivi(K_BIGLIETTO, JSON.stringify(attivo));
    const minuti = Math.max(1, Math.ceil(resta / 60000));
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      void mostraNotifica('Biglietto in scadenza', 'Scade tra ' + minuti + ' minuti', '', 'biglietto');
    } else {
      mostraToast('Biglietto in scadenza tra ' + minuti + ' minuti');
    }
  }

  function aggiornaBigliettoUI() {
    const props = bigliettoTimerProps(tariffaCorrente());
    aggiornaShell({ bigliettoTimer: props });
    controllaScadenzaBiglietto();
  }

  function convenienzaEsito(prezzoCorsa, corseSettimana, prezzoAbbonamento) {
    const conto = Tariffe.convenienza({
      corseSettimana,
      prezzoAbbonamento,
      prezzoCorsa
    });
    if (!conto) return 'Scrivi quante corse fai a settimana.';
    const testa = 'Con ' + conto.corseMese + ' corse al mese spendi ' + euro(conto.spesaMese) + ' in biglietti';
    if (conto.conviene === null) {
      return testa + '. Scrivi il prezzo dell\'abbonamento per il confronto.';
    }
    if (conto.conviene) {
      return testa + ': l\'abbonamento conviene già da ' + conto.sogliaCorse +
        ' corse al mese e con il tuo risparmi ' + euro(conto.risparmio) + '.';
    }
    return testa + ', meno dell\'abbonamento da ' + euro(prezzoAbbonamento) +
      ': per ora non conviene. Conviene da ' + conto.sogliaCorse + ' corse al mese.';
  }

  function bigliettoProps(r) {
    if (!r) return null;
    const nota = r.prezzo === 0 ? '' : (r.prezzoNota || '');
    const prodotto = r.prezzo === 0 ? 'Coperto dall\'abbonamento' : (r.prodotto || r.titolo);
    const validita = r.prezzo === 0
      ? ''
      : (r.validita
        ? r.validita + ' min'
        : (r.prodotto === 'Marconi Express' ? 'tariffa separata' : (r.acquisto && r.prezzo != null ? 'tariffa a km' : '')));
    return {
      nota,
      prodotto,
      operatore: r.prodotto === 'Marconi Express' ? 'marconi-express' : 'tper',
      validita,
      acquisto: r.acquisto && (r.prezzo == null || r.prezzo > 0)
        ? { url: r.acquisto.url, azione: r.acquisto.azione } : null,
      quantita: r.quantita > 1 ? euro(r.prezzoTotale) : null,
      timer: !!bigliettoTimerProps(r),
      convenienza: r.prezzo > 0 ? (corse, prezzo) => convenienzaEsito(Number(r.prezzo), corse, prezzo) : null,
      avviso: r.avviso || '',
      abbonamento: !!abbonamento,
      prezzo: r.prezzo || 0
    };
  }

  // Quando non c'è più nulla nella finestra di ricerca, il pulsante non deve
  // mandare l'utente a un orario arbitrario: si cerca la prima corsa utile
  // nelle prossime 24 ore, a passi di 15 minuti, e la si apre davvero.
  async function cercaProssimaCorsa() {
    if (!sel.partenza || !sel.destinazione) return;
    if (typeof TPERRouting === 'undefined') return;
    mostraToast('Cerco la prossima corsa…');
    try {
      if (!TPERRouting.disponibile()) await caricaOrari();
      const da = candidatiPercorso(sel.partenza);
      const a = candidatiPercorso(sel.destinazione);
      if (!da.length || !a.length) {
        mostraToast('Nessuna fermata con orari.');
        return;
      }
      let inizio = dataDaGiornoEOra(routing.giorno, routing.orario);
      if (!isFinite(inizio.getTime()) || inizio.getTime() < Date.now()) inizio = new Date();
      inizio.setSeconds(0, 0);
      inizio.setMinutes(Math.ceil(inizio.getMinutes() / 15) * 15);
      const scadenza = Date.now() + 4500;
      const limite = inizio.getTime() + 24 * 3600000;
      for (let quando = inizio; quando.getTime() <= limite; quando = new Date(quando.getTime() + 15 * 60000)) {
        if (Date.now() > scadenza) break;
        const esito = TPERRouting.calcola(da, a, quando, Object.assign({
          maxCambi: maxCambiPreferito(),
          vietate: vietatePer(),
          camminoMax: camminata * 60,
        }, opzioniFermate()));
        if (esito && !esito.errore) {
          // Il motore può restituire una corsa che parte molto dopo l'istante
          // di ricerca: si apre l'ora reale della prima corsa, non il minuto
          // da cui si è partiti a cercare.
          const prima = esito.tappe && esito.tappe[0];
          let uscita = quando;
          if (prima && prima.partenza != null) {
            const base = dataDaGiornoEOra(isoDi(quando), '00:00');
            const secondi = prima.partenza - (esito.camminoIniziale || 0) - 60;
            const calcolata = new Date(base.getTime() + secondi * 1000);
            if (isFinite(calcolata.getTime())) uscita = calcolata;
          }
          routing.modo = 'partenza';
          aggiornaQuando(isoDi(uscita), due(uscita.getHours()) + ':' + due(uscita.getMinutes()), false);
          mostraToast('Prima corsa utile: ' + due(uscita.getHours()) + ':' + due(uscita.getMinutes()));
          return;
        }
        const pausa = respira();
        if (pausa) await pausa;
      }
    } catch (errore) { /* si resta nello stato vuoto */ }
    mostraToast('Nessuna corsa nelle prossime 24 ore.');
  }

  function risultatoPercorsoProps(r) {
    const stato = routing.stato;
    const props = {
      stato,
      errore: routing.errore || '',
      piedi: routing.piedi || null,
      bici: routing.stato === 'bici' && routing.bici ? {
        metri: routing.bici.metri,
        distanza: distanzaBreve(routing.bici.metri),
        minuti: routing.bici.minuti,
        stimato: !!routing.bici.stimato
      } : null,
      camminata,
      mostraTornaBus: !!(routing.opzioni && routing.opzioni.length),
      esito: esitoConTraffico(routing.esito || null),
      etichettaFermata,
      stileTappa: stileBadgeTappa,
      riepilogo: riepilogoPercorsoProps(r),
      deviazioneAperta: deviazioneAperta
    };
    if (stato === 'errore' || stato === 'piedi' || (stato === 'bici' && props.bici)) {
      if (stato === 'errore' && routing.errore) props.errore = routing.errore;
      return props;
    }
    if (stato === 'ok' && routing.esito) {
      annotaAccessibilitaPercorso(routing.esito);
      return props;
    }
    if (stato === 'messaggio') {
      const codice = routing.esito && routing.esito.errore;
      props.errore = codice === 'senza-orari'
        ? 'Nessuna fermata con orari entro ' + camminata + ' min a piedi. Prova ad aumentare i minuti a piedi.'
        : codice === 'coincidono'
          ? 'Partenza e destinazione coincidono: scegli due luoghi diversi.'
          : 'Percorso non disponibile per queste fermate.';
      return props;
    }
    if (stato === 'nessuno') {
      const testo = routing.modo === 'arrivo'
        ? 'Nessun viaggio arriva entro le ' + routing.orario + ' con ' +
          Math.round(MARGINE_ARRIVO / 60) + ' minuti di margine.'
        : 'Nessun viaggio a quest\'ora.';
      const massimo = maxCambiPreferito();
      const limite = massimo < 3
        ? ' Il massimo è ' + massimo + (massimo === 1 ? ' cambio' : ' cambi') + ': prova ad aumentarlo.'
        : '';
      const evitate = lineeEvitate();
      props.errore = {
        testo: testo + limite,
        evitate: evitate.length ? evitate.join(', ') : ''
      };
    }
    return props;
  }

  // Fermate fissate: oltre a Casa e Lavoro, le due o tre che si usano ogni
  // giorno (scuola, palestra, stazione). Massimo tre, per non fare un secondo
  // elenco di preferiti.
  function fermateFisse() {
    const ids = leggiJSON(K_FISSE);
    return (Array.isArray(ids) ? ids : []).map(fermataPerId).filter(Boolean).slice(0, 3);
  }

  // Prossime partenze reali da una fermata, su tutte le linee del dataset.
  function prossimeAllaFermata(id, limite, secondi) {
    const indice = lineeIndice();
    if (!indice) return [];
    const attive = serviziDelGiorno();
    const ora = secondi != null ? secondi : secondiAdesso();
    const elenco = [];
    indice.forEach((linea) => {
      linea.gruppi.forEach((gruppo) => {
        const k = gruppo.fermate.lastIndexOf(id);
        if (k < 0 || k >= gruppo.fermate.length - 1) return;
        Linee.partenze(linea, gruppo.capolinea, attive, k).forEach((voce) => {
          if (voce.fermata === id && voce.secondi >= ora) {
            elenco.push({ linea: linea.nome, secondi: voce.secondi, capolinea: gruppo.capolinea });
          }
        });
      });
    });
    return elenco.sort((a, b) => a.secondi - b.secondi).slice(0, limite || 3);
  }

  // In alto a sinistra c'è un tasto solo: indietro quando c'è qualcosa da
  // chiudere (percorso o orari di una fermata), avatar e menu nella schermata
  // iniziale. Con la freccia il menu si sposta a destra.
  // Ogni pannello dichiara cosa sta mostrando: il CSS e la barra leggono lo
  // stesso attributo, così non ci sono due idee di "contesto" da tenere allineate.
  function impostaContesto(nome) {
    const precedente = contestoSheet;
    contestoSheet = nome || 'ricerca';
    // Tornando alla home da un'altra vista la scheda riparte a un quarto.
    if (contestoSheet === 'ricerca' && precedente !== 'ricerca') homeTutte = false;
    const etichette = {
      ricerca: 'Cosa vuoi fare',
      fermata: 'Fermata',
      linea: 'Linea',
      viaggio: 'Viaggio',
      navigazione: 'Navigazione'
    };
    aggiornaShell({ contesto: contestoSheet, sheetEtichetta: etichette[contestoSheet] || 'Percorso e orari' });
    aggiornaBarra();
    adattaAltezzaSheet();
  }

  function aggiornaBarra() {
    const haPercorso = !!(sel.partenza && sel.destinazione);
    // Anche una scelta incompleta deve poter essere annullata: con la sola
    // destinazione il tasto torna indietro, non sparisce lasciando l'utente
    // senza modo di chiudere la ricerca. La posizione automatica non conta:
    // in home il tasto resta il menu.
    const haScelta = !!sel.destinazione || !!(sel.partenza && !sel.partenza.gps);
    const torna = haScelta || vistaAttiva !== 'percorso';
    if (!$('barra')) return;
    // PEEK e HALF restano la barra di ricerca; solo il dettaglio a tutto
    // schermo diventa una testata con indietro e titolo.
    const dettaglio = statoSheet === 'piena' && contestoSheet !== 'ricerca' && !navigazione.attiva;
    // La ricerca sta sempre nella barra: cambia solo il testo. Con il percorso
    // aperto mostra i due capi su due righe, come una rotta già scelta.
    const conPercorso = vistaAttiva === 'percorso' && haPercorso;
    const primo = conPercorso ? 'Da ' + nomeLuogo(sel.partenza) : 'Dove vuoi andare?';
    const secondo = conPercorso ? 'a ' + nomeLuogo(sel.destinazione) : '';
    const nomi = { percorso: 'Percorso', orari: 'Fermata', linea: 'Linea' };
    aggiornaShell({
      barra: {
        stato: dettaglio ? 'dettaglio' : 'normale',
        torna: torna,
        conPercorso: conPercorso,
        primo: primo,
        secondo: secondo,
        mostraSecondo: !!secondo,
        titolo: dettaglio ? (nomi[vistaAttiva] || 'Dettaglio') : '',
        mostraTitolo: dettaglio
      }
    });
    // Il titolo si compone solo con entrambi i capi scelti: aprendo gli orari
    // di una fermata senza percorso il vecchio codice leggeva null.nome.
    document.title = (sel.partenza && sel.destinazione)
      ? nomeLuogo(sel.partenza) + ' → ' + nomeLuogo(sel.destinazione) + ' · Muovi Bologna'
      : 'Muovi Bologna';
    aggiornaVisibilitaFermate();
  }

  // Piccolo elenco di arrivi per il PEEK della fermata: le stesse partenze
  // del pannello orari, ma solo le prossime tre.
  function prossimiPassaggiProps(f) {
    const adesso = secondiAdesso();
    const elenco = prossimeAllaFermata(f.id, 3, adesso);
    return {
      fermataNome: nomeLuogo(f),
      lista: elenco.map((voce) => {
        const minuti = Math.max(0, Math.round((voce.secondi - adesso) / 60));
        return { linea: voce.linea, quando: minuti <= 0 ? 'ora' : minuti + ' min' };
      })
    };
  }

  /* PEEK della fermata: la scheda contestuale, non una seconda schermata. */
  function apriMini(f) {
    if (!f || !$('mini-fermata')) return;
    miniFermata = f;
    aggiornaShell({ mini: {
      visibile: true,
      nome: nomeLuogo(f),
      meta: metaFermata(f)
    }, bodyClassi: { contestoFermata: true } });
    const arrivi = $('mini-arrivi');
    if (arrivi) window.Interfaccia.monta(arrivi, 'ProssimiPassaggi', prossimiPassaggiProps(f));
    // Gli orari possono non essere ancora in memoria: la card si apre subito e
    // si riempie quando arrivano, invece di restare su «Orari non disponibili».
    if (arrivi && typeof TPERRouting !== 'undefined' && TPERRouting.disponibile &&
        !TPERRouting.disponibile()) {
      caricaOrari().then(() => {
        if (miniFermata === f) window.Interfaccia.monta(arrivi, 'ProssimiPassaggi', prossimiPassaggiProps(f));
      }).catch(() => { /* resta «Orari non disponibili» */ });
    }
    impostaContesto('fermata');
  }

  function chiudiMini() {
    const eraAperta = !!miniFermata;
    miniFermata = null;
    aggiornaShell({ mini: { visibile: false }, bodyClassi: { contestoFermata: false } });
    if (eraAperta) impostaContesto(sel.partenza && sel.destinazione ? 'viaggio' : 'ricerca');
  }

  function apriOrari(f, opzioni) {
    if (!f) return;
    sospendiStatoPercorso();
    chiudiMini();
    aggiornaShell({ bodyClassi: { contestoFermata: false } });
    // La stessa fermata che torna tre volte è il segnale giusto per proporre il
    // push: l'utente l'ha già dimostrato di usarla, non glielo si chiede a caso.
    contaApertura(f.id);
    // Chi apre una fermata solo per vedere gli orari la deve ritrovare in home.
    if (!eIndirizzo(f)) aggiungiRecente(f);
    setTimeout(proponiPushSeServe, 1200);
    const filtroLinea = opzioni && opzioni.linea ? baseLineaMappa(opzioni.linea) : null;
    live.fermata = f;
    live.stopId = null;
    live.items = [];
    live.ts = 0;
    live.stato = 'idle';
    live.avviso = '';
    live.avvisa = null;
    pulisciBusMappa();
    // Gli orari programmati arrivano dal GTFS: se non sono ancora in memoria
    // si caricano adesso e la vista si ridisegna da sola.
    caricaVariantiOrari();
    if (typeof TPERRouting !== 'undefined' && TPERRouting.carica &&
        !(typeof TPERRouting.disponibile === 'function' && TPERRouting.disponibile())) {
      caricaOrari().then(() => {
        if (vistaAttiva === 'orari' && fermataLive() === f) renderLive();
      }).catch(() => { /* resta il tempo reale */ });
    }
    mostraVista('orari');
    // Il filtro va applicato dopo il primo disegno: renderLive lo azzera
    // quando cambia fermata.
    if (filtroLinea) {
      orariGiorno.linea = filtroLinea;
      renderLive();
    }
    impostaContesto('fermata');
    // A metà schermo, non a tutto schermo: le linee della fermata stanno
    // sulla mappa e con il pannello alto resterebbero coperte, soprattutto
    // sul telefono. Chi vuole l'elenco completo trascina il pannello su.
    impostaSheet('meta');
    if (!opzioni || opzioni.storia !== false) aggiornaUrl('push');
    caricaLive(true);
  }
  /* ------------------------------------------------------------------ *
   * Percorso con gli orari programmati (GTFS TPER)
   * ------------------------------------------------------------------ */
  // Nell'APK i file locali non cambiano da soli: quando c'è rete il motore
  // legge la copia pubblicata online, che è quella aggiornata ogni notte.
  const URL_ORARI_GZ = APP_NATIVA ? ORIGINE_DATI_REMOTA + 'orari.json.gz' : './data/orari.json.gz';
  const URL_ORARI = APP_NATIVA ? ORIGINE_DATI_REMOTA + 'orari.json' : './data/orari.json';
  const URL_TRACC_GZ = APP_NATIVA ? ORIGINE_DATI_REMOTA + 'tracciati.json.gz' : './data/tracciati.json.gz';
  const URL_TRACC = APP_NATIVA ? ORIGINE_DATI_REMOTA + 'tracciati.json' : './data/tracciati.json';
  const URL_ORARI_LOCALE_GZ = './data/orari.json.gz';
  const URL_ORARI_LOCALE = './data/orari.json';
  const URL_VARIANTI = APP_NATIVA ? ORIGINE_DATI_REMOTA + 'varianti-orari.json' : './data/varianti-orari.json';
  const URL_FLOTTA = APP_NATIVA ? ORIGINE_DATI_REMOTA + 'flotta.json' : './data/flotta.json';
  let flottaDati = null;
  const URL_TRACC_LOCALE_GZ = './data/tracciati.json.gz';
  const URL_TRACC_LOCALE = './data/tracciati.json';

  function caricaOrari() {
    if (typeof TPERRouting === 'undefined' || !TPERRouting.carica) {
      return Promise.reject(new Error('motore dei percorsi non disponibile'));
    }
    return TPERRouting.carica(URL_ORARI_GZ, URL_ORARI)
      .catch(() => TPERRouting.carica(URL_ORARI_LOCALE_GZ, URL_ORARI_LOCALE));
  }

  // Gli orari sono il file più pesante e servono al primo tocco su una fermata.
  // Si scaricano mentre l'app è ferma, dopo il primo disegno: così arrivi e
  // percorsi sono pronti senza far aspettare l'utente.
  let orariInSottofondo = false;
  function caricaOrariInSottofondo() {
    caricaVariantiOrari();
    if (orariInSottofondo) return;
    if (typeof TPERRouting === 'undefined' || !TPERRouting.carica) return;
    if (typeof TPERRouting.disponibile === 'function' && TPERRouting.disponibile()) return;
    // Senza rete o con il risparmio dati attivo il download aspetta il tocco.
    if (!reteConsentita()) return;
    orariInSottofondo = true;
    const avvia = () => {
      caricaOrari().then(() => {
        // La home mostra le prossime partenze solo quando gli orari ci sono:
        // appena arrivano, si ridisegna senza aspettare un tocco.
        if (vistaAttiva === 'percorso' && !(sel.partenza && sel.destinazione)) renderPercorso();
      }).catch(() => { orariInSottofondo = false; });
    };
    if (typeof requestIdleCallback === 'function') requestIdleCallback(avvia, { timeout: 3000 });
    else setTimeout(avvia, 1500);
  }

  function caricaTracciati() {
    if (typeof TPERRouting === 'undefined' || !TPERRouting.caricaTracciati) {
      return Promise.reject(new Error('tracciati non disponibili'));
    }
    return TPERRouting.caricaTracciati(URL_TRACC_GZ, URL_TRACC)
      .catch(() => TPERRouting.caricaTracciati(URL_TRACC_LOCALE_GZ, URL_TRACC_LOCALE));
  }
  // Giorno e ora scelti sopravvivono al ricaricamento: senza, ogni apertura
  // riparte da "adesso" (e la domenica finisce su "nessun collegamento").

  // Una data vecchia non serve più: si riparte da oggi invece di riaprire su un
  // giorno passato con orari che non interessano.
  const GIORNI_RICORDATI = 7;

  // Il formato non basta: "2026-99-99" o "25:70" hanno la forma giusta ma non
  // esistono, quindi si verifica che la data torni indietro identica.
  function dataDaGiorno(valore) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valore || '');
    if (!m) return null;
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    const valida = d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3];
    return valida ? d : null;
  }


  function orarioValido(valore) {
    const m = /^(\d{2}):(\d{2})$/.exec(valore || '');
    return !!m && +m[1] < 24 && +m[2] < 60;
  }

  function leggiQuando() {
    const salvato = leggiJSON(K_QUANDO) || {};
    const data = dataDaGiorno(salvato.giorno);
    // Confronto per giorni di calendario, non per ore trascorse: altrimenti
    // "7 giorni fa" verrebbe scartato già la sera stessa.
    const mezzanotte = new Date();
    mezzanotte.setHours(0, 0, 0, 0);
    // Le date future restano (si può pianificare in anticipo); quelle più
    // vecchie di una settimana vengono lasciate perdere.
    // Arrotondato: nei giorni di cambio ora legale la differenza non è un
    // multiplo esatto di 24 ore.
    const recente = data && Math.round((mezzanotte - data) / 86400000) <= GIORNI_RICORDATI;
    const modo = salvato.modo === 'arrivo' ? 'arrivo' : 'partenza';
    return {
      giorno: recente ? salvato.giorno : '',
      orario: orarioValido(salvato.orario) ? salvato.orario : '',
      modo: modo,
      // Un salvataggio vecchio poteva avere insieme modo arrivo e adesso: la
      // scadenza non è mai «adesso» e va riallineata già all'avvio.
      adesso: modo === 'arrivo' ? false : (typeof salvato.adesso === 'boolean'
        ? salvato.adesso
        : !orarioValido(salvato.orario))
    };
  }

  function salvaQuando() {
    scrivi(K_QUANDO, JSON.stringify({
      giorno: routing.giorno || '',
      orario: routing.orario || '',
      modo: routing.modo,
      adesso: routing.adesso
    }));
  }

  const routing = {
    stato: 'idle', esito: null, errore: null, chiave: null, identita: null, richiesta: 0, piedi: null,
    bici: null, opzioneBici: null, biciRichiesta: 0,
    opzioni: [], aperto: -1, scadenza: null,
    // Recupero su cambio perso: proposta pronta, mai applicata da sola.
    recupero: null, recuperoCaricamento: false, recuperoChiave: null,
    ...leggiQuando()
  };

  function oraAdesso() {
    return Tempo.roma().oraHHMM;
  }

  function isoDi(d) {
    return d.getFullYear() + '-' + due(d.getMonth() + 1) + '-' + due(d.getDate());
  }

  function oggiISO() { return Tempo.iso(); }

  /* ------------------------------------------------------------------ *
   * Viaggio condivisibile: lo stato nei parametri dell'URL
   * ------------------------------------------------------------------ */
  // Una fermata si condivide per id; un indirizzo per coordinate e nome.
  function parametroLuogo(luogo) {
    if (!luogo) return null;
    // La posizione GPS non finisce negli URL condivisi: è un dato personale e
    // l'app non lo salva mai. La partenza da qui resta solo in memoria.
    if (luogo.gps) return null;
    if (luogo.id && !/^geo:/.test(luogo.id) && fermataPerId(luogo.id)) return luogo.id;
    if (luogo.lat == null || luogo.lon == null) return null;
    return [luogo.lat.toFixed(5), luogo.lon.toFixed(5), nomeBreve(luogo.nome || '')].join(',');
  }

  // `push` crea una voce vera di cronologia quando la ricerca cambia (scelta
  // di una fermata, linea o orari): il tasto indietro del browser torna al
  // viaggio precedente, non soltanto riscrive l'URL.
  function aggiornaUrl(modo) {
    if (!window.history || !history.replaceState) return;
    const p = new URLSearchParams();
    const da = parametroLuogo(sel.partenza);
    const a = parametroLuogo(sel.destinazione);
    if (da) p.set('da', da);
    if (a) p.set('a', a);
    if (routing.giorno) p.set('g', routing.giorno);
    if (!routing.adesso && routing.orario) p.set('o', routing.orario);
    if (routing.modo === 'arrivo') p.set('m', 'arrivo');
    // I parametri della linea valgono solo mentre la vista linea è aperta: una
    // fermata raggiunta da lì resta un URL di fermata pulito, e il tasto
    // indietro torna alla linea perché quella voce di cronologia li conserva.
    if (vistaAttiva === 'linea' && lineaVista.nome) {
      // L'URL porta la variante toccata (19C), non solo la base: chi riapre il
      // link ritrova lo stesso titolo. apriLinea sa ricondurla alla 19.
      p.set('linea', lineaVista.variante || lineaVista.nome);
      // La direzione fa parte dello stato: senza, tornando da una fermata la
      // linea ripartirebbe dal primo capolinea invece di quello scelto.
      if (lineaVista.capolinea != null) p.set('verso', String(lineaVista.capolinea));
      // La fermata di origine della scheda linea non è la fermata aperta:
      // senza un parametro suo, ricaricando si perdeva il contesto.
      if (lineaVista.fermata) p.set('lineaFermata', lineaVista.fermata);
      // La corsa scelta è parte dello stato: ricaricando si deve riaprire la
      // stessa partenza, non la prima corsa utile.
      if (lineaVista.ora) p.set('lineaOra', lineaVista.ora);
      if (lineaVista.corsa != null) p.set('lineaCorsa', String(lineaVista.corsa));
    }
    if (vistaAttiva === 'orari' && live.fermata) {
      p.set('fermata', live.fermata.id);
    }
    const q = p.toString();
    const indirizzo = location.pathname + (q ? '?' + q : '') + location.hash;
    try {
      if (modo === 'push' && !ripristinandoStoria) {
        const profondita = (history.state && history.state.tper ? history.state.profondita : 0) + 1;
        history.pushState({ tper: true, profondita: profondita }, '', indirizzo);
      } else {
        const stato = history.state && history.state.tper ? history.state : { tper: true, profondita: 0 };
        history.replaceState(stato, '', indirizzo);
      }
    } catch (errore) { /* alcuni browser limitano replaceState */ }
  }

  // Link con percorso, giorno e ora: chi lo apre ritrova la stessa tratta alla
  // stessa partenza, non «adesso» o un percorso diverso.
  function urlCondivisioneEta() {
    if (!sel.destinazione) return null;
    const e = routing.stato === 'ok' ? routing.esito : null;
    const p = new URLSearchParams();
    const da = parametroLuogo(sel.partenza);
    const a = parametroLuogo(sel.destinazione);
    if (da) p.set('da', da);
    if (a) p.set('a', a);
    const giorno = routing.giorno || oggiISO();
    p.set('g', giorno);
    if (e && e.tappe && e.tappe.length) {
      p.set('o', hhmm(Math.max(0, e.partenza - (e.camminoIniziale || 0))));
    } else if (!routing.adesso && routing.orario) {
      p.set('o', routing.orario);
    }
    if (routing.modo === 'arrivo') p.set('m', 'arrivo');
    const q = p.toString();
    return location.origin + location.pathname + (q ? '?' + q : '');
  }

  function etaPercorso() {
    const e = routing.stato === 'ok' ? routing.esito : null;
    if (!e) return null;
    return hhmm(e.arrivo + (e.camminoFinale || 0));
  }

  async function condividiTesto(dati, testo, url, messaggioCopia) {
    try {
      if (navigator.share) {
        await navigator.share({ title: dati.titolo, text: testo, url: url });
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(testo + '\n' + url);
        mostraToast(messaggioCopia);
        return;
      }
      mostraToast('Condivisione non disponibile');
    } catch (errore) {
      if (errore && errore.name === 'AbortError') return;
      mostraToast('Condivisione non riuscita');
    }
  }

  function condividiFermata(f) {
    if (!f) return;
    const url = location.origin + location.pathname + '?fermata=' + encodeURIComponent(f.id);
    condividiTesto({ titolo: nomeLuogo(f) }, nomeLuogo(f) + (metaFermata(f) ? ' · ' + metaFermata(f) : ''), url, 'Link della fermata copiato');
  }

  async function condividiEta() {
    if (!sel.partenza || !sel.destinazione) return;
    const url = urlCondivisioneEta();
    const eta = etaPercorso();
    if (!url || !eta) {
      mostraToast('Calcola prima un percorso da condividere');
      return;
    }
    const lingua = linguaScelta() === 'en' ? 'en' : 'it';
    const viaggio = {
      partenza: nomeLuogo(sel.partenza),
      destinazione: nomeLuogo(sel.destinazione),
      eta: eta,
      data: routing.giorno || oggiISO()
    };
    const testo = Voce.testoCondivisione(viaggio, lingua);
    const titolo = lingua === 'en' ? 'My expected arrival' : 'Il mio arrivo previsto';
    try {
      if (navigator.share) {
        await navigator.share({ title: titolo, text: testo, url: url });
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(testo + '\n' + url);
        mostraToast('Link copiato: percorso, data e ora');
        return;
      }
    } catch (errore) {
      // Annullare il pannello di condivisione non è un errore da mostrare.
      if (errore && errore.name === 'AbortError') return;
    }
    try {
      const area = document.createElement('textarea');
      area.value = testo + '\n' + url;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
      mostraToast('Link copiato: percorso, data e ora');
    } catch (errore) {
      mostraToast('Condivisione non disponibile');
    }
  }

  function luogoDaParam(valore) {
    if (!valore) return null;
    const fermata = fermataPerId(valore);
    if (fermata) return fermata;
    const pezzi = String(valore).split(',');
    if (pezzi.length < 2) return null;
    const lat = parseFloat(pezzi[0]);
    const lon = parseFloat(pezzi[1]);
    if (!isFinite(lat) || !isFinite(lon)) return null;
    const vicina = fermateVicine(lat, lon, 1)[0];
    return {
      id: 'geo:' + lat.toFixed(5) + ',' + lon.toFixed(5),
      nome: pezzi.slice(2).join(',') || 'Punto scelto',
      indirizzo: '',
      lat: lat, lon: lon,
      zona: vicina ? vicina.zona : '500',
      tipo: 'indirizzo', genere: 'indirizzo', categoria: 'Punto scelto'
    };
  }

  function luogoDaPosizione(posizione, nome) {
    const lat = Number(posizione.lat);
    const lon = Number(posizione.lon);
    const vicina = fermateVicine(lat, lon, 1)[0];
    return {
      id: 'geo:' + lat.toFixed(5) + ',' + lon.toFixed(5),
      nome: nome || 'La mia posizione',
      indirizzo: '',
      lat: lat,
      lon: lon,
      zona: vicina ? vicina.zona : '500',
      tipo: 'indirizzo',
      genere: 'indirizzo',
      categoria: 'Posizione attuale',
      gps: true
    };
  }

  function luogoDaCoordinate(lat, lon, nome) {
    const vicina = fermateVicine(lat, lon, 1)[0];
    return {
      id: 'geo:' + Number(lat).toFixed(5) + ',' + Number(lon).toFixed(5),
      nome: nome || 'Luogo condiviso',
      indirizzo: '',
      lat: lat,
      lon: lon,
      zona: vicina ? vicina.zona : '500',
      tipo: 'indirizzo',
      genere: 'luogo',
      categoria: 'Luogo condiviso'
    };
  }

  async function geocodificaCondivisione(testo) {
    const url = NOMINATIM + '?format=jsonv2&addressdetails=1&namedetails=1&limit=1&dedupe=1&accept-language=it&countrycodes=it' +
      '&q=' + encodeURIComponent(testo);
    const risposta = await fetch(url, {
      signal: segnaleConTimeout(null, TIMEOUT_NOMINATIM),
      headers: { Accept: 'application/json' }
    });
    if (!risposta.ok) return null;
    const elenco = await risposta.json();
    const voce = Array.isArray(elenco) ? elenco[0] : null;
    if (!voce) return null;
    const lat = parseFloat(voce.lat);
    const lon = parseFloat(voce.lon);
    if (!isFinite(lat) || !isFinite(lon)) return null;
    const indirizzo = voce.address || {};
    const via = indirizzo.road || indirizzo.pedestrian || indirizzo.footway || indirizzo.square || '';
    const civico = indirizzo.house_number ? ' ' + indirizzo.house_number : '';
    const nome = nomeNominatim(voce) || ((via + civico).trim() || String(voce.display_name || '').split(',')[0].trim());
    return {
      id: 'geo:' + lat.toFixed(5) + ',' + lon.toFixed(5),
      nome: nome || testo,
      indirizzo: voce.display_name || '',
      lat: lat,
      lon: lon,
      zona: (fermateVicine(lat, lon, 1)[0] || {}).zona || '500',
      tipo: 'indirizzo',
      genere: genereNominatim(voce),
      categoria: categoriaNominatim(voce)
    };
  }

  // Web Share Target: un luogo condiviso da Maps, WhatsApp o dal browser
  // diventa la destinazione. Se il link ha coordinate non serve geocodificare;
  // altrimenti si prova il nome della fermata e, solo dopo, Nominatim.
  async function gestisciCondivisione(parametri) {
    const titolo = parametri.get('title') || '';
    const testo = parametri.get('text') || '';
    const link = parametri.get('url') || '';
    const contenuto = [titolo, testo, link].filter(Boolean).join(' ');
    if (!contenuto) return;
    const coord = Utilita.coordinateCondivise(contenuto);
    let luogo = null;
    if (coord) {
      luogo = luogoDaCoordinate(coord.lat, coord.lon, Utilita.testoCondiviso(titolo || testo) || 'Luogo condiviso');
    } else {
      const query = Utilita.testoCondiviso(testo || titolo);
      if (query) {
        const fermata = cercaFermate(query)[0];
        if (fermata) luogo = fermata;
        else {
          try { luogo = await geocodificaCondivisione(query); } catch (errore) { luogo = null; }
        }
      }
    }
    if (!luogo) {
      mostraToast('Luogo condiviso non riconosciuto');
      return;
    }
    sel.destinazione = luogo;
    impostaInput('destinazione');
    aggiornaMarker();
    salvaTratta();
    routing.chiave = null;
    mostraVista('percorso');
    impostaSheet('meta');
    renderPercorso();
    aggiornaUrl('replace');
    if (sel.partenza) calcolaPercorso();
    else setTimeout(partenzaDallaPosizione, 150);
    mostraToast('Destinazione condivisa: ' + nomeBreve(luogo.nome));
  }

  // Letto una volta all'avvio: i parametri vincono sulla tratta salvata.
  function leggiUrl() {
    const p = new URLSearchParams(location.search);
    let usato = false;
    const daTesto = p.get('da');
    const aTesto = p.get('a');
    const da = luogoDaParam(daTesto);
    const a = luogoDaParam(aTesto);
    if ((daTesto && !da) || (aTesto && !a)) {
      setTimeout(() => mostraToast('Fermata non trovata: il link non è valido', 6000), 500);
    }
    if (da) { sel.partenza = da; usato = true; }
    if (a) { sel.destinazione = a; usato = true; }
    const g = p.get('g');
    if (/^\d{4}-\d{2}-\d{2}$/.test(g || '')) { routing.giorno = g; usato = true; }
    const o = p.get('o');
    if (/^\d{2}:\d{2}$/.test(o || '')) { routing.orario = o; routing.adesso = false; usato = true; }
    if (p.get('m') === 'arrivo') {
      routing.modo = 'arrivo';
      usato = true;
    } else if (p.has('m') || p.has('da') || p.has('a') || p.has('o')) {
      // Un URL di viaggio senza `m=arrivo` è una partenza. Senza questo, chi
      // apriva un link di andata mentre aveva una scadenza salvata vedeva
      // «Arriva entro» al posto dell'orario di partenza del link.
      routing.modo = 'partenza';
      usato = true;
    }
    if (routing.modo === 'arrivo') routing.adesso = false;
    if (usato) { routing.chiave = null; salvaQuando(); }
    // La voce corrente è nostra ma non ha un «prima»: all'avvio il tasto
    // indietro non deve riaprire un viaggio che non esiste.
    try { history.replaceState({ tper: true, profondita: 0 }, '', location.href); } catch (errore) { /* niente */ }
    return p;
  }

  // Fermata più vicina al luogo salvato in uno slot dei preferiti (Casa o
  // Lavoro): serve alle scorciatoie PWA.
  function fermataScorciatoiaSalvata(slot) {
    const scelto = preferitiValidi().filter((voce) => voce.slot === slot)[0];
    if (!scelto || !scelto.luogo) return null;
    if (eIndirizzo(scelto.luogo)) {
      return scelto.luogo.lat != null
        ? (fermateVicine(scelto.luogo.lat, scelto.luogo.lon, 1)[0] || null)
        : null;
    }
    return fermataPerId(scelto.luogo.id) || scelto.luogo;
  }

  // Scorciatoia «Prossimi passaggi»: apre gli arrivi della fermata più vicina
  // alla posizione; senza GPS ripiega sulla fermata di Casa o Lavoro.
  function apriProssimiPassaggi() {
    if (navigazione.attiva) return;
    const apriDa = (fermata) => {
      if (fermata) apriOrari(fermata, { storia: false });
      else mostraToast('Nessuna fermata vicina: scegli una fermata');
    };
    const daSalvata = () => apriDa(fermataScorciatoiaSalvata('casa') || fermataScorciatoiaSalvata('lavoro'));
    if (!navigator.geolocation) { daSalvata(); return; }
    navigator.geolocation.getCurrentPosition((posizione) => {
      const coords = posizione && posizione.coords;
      const vicina = coords ? fermateVicine(coords.latitude, coords.longitude, 1)[0] : null;
      if (vicina) apriDa(vicina);
      else daSalvata();
    }, daSalvata, { enableHighAccuracy: false, timeout: 6000, maximumAge: 60000 });
  }

  // Unico lettore dell'URL: lo usano l'avvio (iniziale = true) e il tasto
  // indietro (iniziale = false), così le due strade non divergono. All'avvio
  // la tratta l'ha già letta leggiUrl: l'URL senza `da`/`a` non vuol dire
  // «nessuna fermata», quindi lì non si tocca.
  function applicaStatoUrl(iniziale) {
    const p = new URLSearchParams(location.search);
    ripristinandoStoria = true;
    let scritto = false;
    try {
      if (navigazione.attiva) fermaNavigazione(true);
      // All'avvio questi pannelli non possono essere aperti per davvero: se
      // l'utente ha già toccato il menu durante il caricamento, chiuderlo qui
      // sarebbe una chiusura fantasma. Si chiudono solo tornando indietro.
      if (!iniziale) {
        if (!$('cerca').hidden) chiudiOverlay();
        if (menuAperto) chiudiMenu();
        if (miniFermata) chiudiMini();
      }
      if (!iniziale) {
        sel.partenza = luogoDaParam(p.get('da'));
        sel.destinazione = luogoDaParam(p.get('a'));
        impostaInput('partenza');
        impostaInput('destinazione');
        const g = p.get('g');
        routing.giorno = /^\d{4}-\d{2}-\d{2}$/.test(g || '') ? g : oggiISO();
        const o = p.get('o');
        routing.adesso = !/^\d{2}:\d{2}$/.test(o || '');
        routing.orario = routing.adesso ? oraAdesso() : o;
        routing.modo = p.get('m') === 'arrivo' ? 'arrivo' : 'partenza';
        if (routing.modo === 'arrivo') routing.adesso = false;
        // Una risposta ancora in volo per lo stato precedente non deve
        // sovrascrivere quello che il tasto indietro ha appena ripristinato.
        routing.richiesta += 1;
        routing.chiave = null;
        routing.identita = null;
        routing.stato = 'idle';
        routing.esito = null;
        routing.opzioni = [];
        routing.piedi = null;
        routing.opzionePiedi = null;
        routing.bici = null;
        routing.opzioneBici = null;
        routing.biciRichiesta += 1;
        routing.suggerimento = null;
        routing.avvisoRitardo = '';
        routing.aperto = -1;
        salvaQuando();
        aggiornaMarker();
        salvaTratta();
      } else {
        // Il pannello dietro la vista aperta dall'URL parte come in home.
        impostaSheet(sel.partenza && sel.destinazione ? 'meta' : 'peek');
      }
      const linea = p.get('linea');
      const fermata = fermataPerId(p.get('fermata'));
      // Scorciatoia «Casa» o «Lavoro»: apre subito gli arrivi della fermata
      // più vicina al luogo salvato, con il prossimo bus già visibile.
      const vai = p.get('vai');
      let fermataScorciatoia = null;
      if (vai === 'casa' || vai === 'lavoro') fermataScorciatoia = fermataScorciatoiaSalvata(vai);
      if (vai === 'prossimi' && iniziale) setTimeout(apriProssimiPassaggi, 150);
      // La vista linea si ricostruisce tutta in apriLinea: qui serve solo
      // sapere se l'URL la chiede, per la freccia che ci deve tornare.
      vistaRitorno = linea ? 'linea' : null;
      if (fermataScorciatoia) {
        apriOrari(fermataScorciatoia, { storia: false });
        scritto = true;
      } else if (fermata) {
        apriOrari(fermata, { storia: false });
        scritto = true;
      } else if (linea) {
        apriLinea(linea, {
          storia: false,
          verso: p.get('verso'),
          fermata: p.get('lineaFermata'),
          ora: p.get('lineaOra'),
          corsa: p.get('lineaCorsa')
        });
        scritto = true;
      } else {
        // Tornando da linea o orari si riprende il pannello com'era: se era
        // tutto aperto non deve richiudersi a metà solo per il cambio vista.
        const ritorno = statoPercorsoSospeso;
        statoPercorsoSospeso = null;
        vistaRitorno = null;
        mostraVista('percorso');
        if (sel.partenza && sel.destinazione) {
          // La vista percorso può essere rimasta com'era prima di aprire
          // linea o orari: ricomporla prima del calcolo evita etichette e
          // segmento della modalità precedente.
          renderPercorso();
          impostaSheet(ritorno || 'meta');
          calcolaPercorso();
        } else { renderPercorso(); impostaSheet('peek'); }
      }
    } finally {
      ripristinandoStoria = false;
    }
    // apriOrari e apriLinea scrivono già l'URL: all'avvio un replace qui
    // toglierebbe `linea` mentre i dati stanno ancora arrivando.
    if (!iniziale || !scritto) aggiornaUrl('replace');
    // Ripristinando una voce senza partenza (un link condiviso non contiene
    // mai il GPS) si riparte dalla posizione attuale, come in home.
    if (!sel.partenza && !p.get('da')) setTimeout(partenzaDallaPosizione, 250);
  }

  // Prima di disegnare o calcolare, data e ora devono avere un valore. In
  // modalità "adesso" l'ora segue il tempo reale a ogni ridisegno.
  function assicuraQuando() {
    if (!routing.giorno) routing.giorno = oggiISO();
    // In modalità arrivo l'orario è una scadenza, non «adesso»: normalizza lo
    // stato anche quando arriva da un URL o da un salvataggio precedente.
    if (routing.modo === 'arrivo') routing.adesso = false;
    if (routing.adesso) {
      // Dopo mezzanotte la data salvata è quella di ieri: in modalità "adesso"
      // il giorno segue l'orologio, altrimenti il pannello orari resta vuoto.
      const oggi = oggiISO();
      if (routing.giorno !== oggi) {
        routing.giorno = oggi;
        routing.orario = oraAdesso();
        routing.chiave = null;
        const campoData = $('input-data');
        if (campoData) campoData.value = oggi;
        salvaQuando();
      }
      const ora = oraAdesso();
      if (ora !== routing.orario) {
        routing.orario = ora;
        routing.chiave = null;
        const campo = $('input-ora');
        if (campo) campo.value = ora;
      }
    }
    if (!routing.orario) routing.orario = oraAdesso();
  }

  function aggiornaQuando(giorno, orario, adesso) {
    routing.giorno = giorno || oggiISO();
    routing.orario = orario || oraAdesso();
    // In modalità arrivo non esiste «adesso»: l'orario è sempre una scadenza.
    routing.adesso = adesso === true && routing.modo !== 'arrivo';
    routing.chiave = null;
    salvaQuando();
    // La riga «Quando» legge l'etichetta dallo stato React: senza questo
    // aggiornamento resterebbe all'orario precedente dopo un cambio o un ritorno.
    aggiornaShell({ quando: { etichetta: quandoEtichetta() } });
    calcolaPercorso();
  }

  function secondiDelGiorno(d) {
    if (d && typeof d.getTime === 'function') return Tempo.secondiGiorno(d.getTime());
    return Tempo.secondiGiorno();
  }

  // Firma del percorso: linee usate e orari di partenza. Con i soli modi due
  // strade diverse risultavano uguali; con le sole linee due corse della stessa
  // linea a qualche minuto di distanza collassavano in una.
  function firmaLinee(e) {
    return (e.tappe || []).map((tappa) => tappa.linea).join('>');
  }

  function firmaPercorso(e) {
    return firmaLinee(e) + '#' + (e.tappe || []).map((tappa) => tappa.partenza).join('>');
  }

  /**
   * Alternative da mostrare: una per percorso, ordinate per arrivo reale a
   * destinazione. In modalità "arriva entro" vince chi arriva più tardi ma in
   * tempo, perché con una scadenza è quello che serve.
   */
  function selezionaEsiti(esiti, arrivo) {
    const perPercorso = new Map();
    esiti.forEach((esito) => {
      const chiave = firmaPercorso(esito);
      const prima = perPercorso.get(chiave);
      if (!prima) { perPercorso.set(chiave, esito); return; }
      let migliore;
      if (esito.arrivoDestinazione !== prima.arrivoDestinazione) {
        migliore = arrivo
          ? esito.arrivoDestinazione > prima.arrivoDestinazione
          : esito.arrivoDestinazione < prima.arrivoDestinazione;
      } else {
        // Stesso arrivo: meglio uscire più tardi, si aspetta meno alla fermata.
        migliore = esito.partenza > prima.partenza;
      }
      if (migliore) perPercorso.set(chiave, esito);
    });
    const ordinati = Array.from(perPercorso.values());
    ordinati.sort((x, y) => (arrivo
      ? y.arrivoDestinazione - x.arrivoDestinazione
      : x.arrivoDestinazione - y.arrivoDestinazione));
    // Prima una proposta per ogni sequenza di linee (la diversità che interessa
    // davvero), poi le varianti di orario della stessa linea.
    const scelti = [];
    const perLinee = new Set();
    ordinati.forEach((esito) => {
      const linee = firmaLinee(esito);
      if (perLinee.has(linee)) return;
      perLinee.add(linee);
      scelti.push(esito);
    });
    // Poi al massimo una variante di orario per sequenza: cinque copie della
    // stessa linea a dodici minuti di distanza non sono alternative.
    const perSequenza = new Map();
    scelti.forEach((esito) => perSequenza.set(firmaLinee(esito), 1));
    ordinati.forEach((esito) => {
      if (scelti.length >= 6 || scelti.indexOf(esito) >= 0) return;
      const linea = firmaLinee(esito);
      const quante = perSequenza.get(linea) || 0;
      if (quante >= 2) return;
      perSequenza.set(linea, quante + 1);
      scelti.push(esito);
    });
    return scelti.slice(0, 6);
  }

  // "Arriva entro" non accetta l'ultimo minuto utile: un viaggio che arriva
  // alle 14:31 per una scadenza alle 14:32 è valido sulla carta e
  // irraggiungibile nella pratica. Si cerca con 5 minuti di margine e sotto i 2
  // il margine viene segnalato come "poco".
  const MARGINE_ARRIVO = 5 * 60;      // secondi di margine richiesti sulla scadenza
  const MARGINE_POCO = 2 * 60;        // secondi sotto i quali il margine è poco

  // Finestra continua: si cerca ogni minuto su un'ora e mezza, non solo in
  // quattro istanti. Con gli offset fissi una corsa che parte al minuto 7 non
  // veniva mai vista e il percorso “migliore” era solo il primo trovato.
  const FINESTRA_SECONDI = 90 * 60;
  const PASSO_SECONDI = 60;
  const PROPOSTE_PRIMA_DI_FERMARSI = 4;
  const ATTESA_MAX = 3600;   // secondi: oltre un'ora di attesa la proposta non serve

  // Cedere il controllo al browser solo a pagina visibile: in una scheda in
  // background i timer sono rallentati a circa un secondo e un ciclo di novanta
  // giri resterebbe appeso per minuti. Nascosta, la ricerca fila via di seguito.
  function respira() {
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return null;
    return new Promise((risolvi) => setTimeout(risolvi, 0));
  }

  // A piedi fino a 2 km è un'alternativa vera, non solo il caso sotto i 400 m:
  // si calcola con Valhalla quando la geometria è in cache e si confronta col bus.
  const PIEDI_ALTERNATIVA_MAX = 2000;

  function opzionePiedi() {
    const p = sel.partenza;
    const d = sel.destinazione;
    if (!p || !d || p.lat == null || p.lon == null || d.lat == null || d.lon == null) return null;
    const aria = distanzaMetri(p, d);
    if (!(aria >= 400 && aria <= PIEDI_ALTERNATIVA_MAX)) return null;
    const secondi = camminoReale([p.lon, p.lat], [d.lon, d.lat], aria);
    return { metri: Math.round(aria), secondi: secondi, minuti: Math.max(1, Math.round(secondi / 60)) };
  }

  // In bici fino a 12 km: la riga parte da una stima onesta (distanza d'aria
  // con la maggiorazione della strada, 15 km/h). La geometria vera arriva da
  // Valhalla quando si sceglie l'opzione, senza rallentare il calcolo del bus.
  const BICI_MAX_METRI = 12000;
  const BICI_VELOCITA_MS = 17000 / 3600;

  function opzioneBici() {
    const p = sel.partenza;
    const d = sel.destinazione;
    if (!p || !d || p.lat == null || p.lon == null || d.lat == null || d.lon == null) return null;
    const aria = distanzaMetri(p, d);
    if (!(aria >= 400 && aria <= BICI_MAX_METRI)) return null;
    // 1,15 è la maggiorazione tipica della strada rispetto alla linea d'aria
    // per un percorso urbano in bici; 17 km/h è la media di Valhalla a Bologna.
    const metri = Math.round(aria * 1.15);
    return { metri: metri, minuti: Math.max(1, Math.round(metri / BICI_VELOCITA_MS / 60)), stimato: true };
  }

  // Il motore restituisce il viaggio che arriva prima a una data ora. Per avere
  // alternative come su Google Maps non basta spostare la partenza di qualche
  // minuto (uscivano quattro varianti della stessa linea): si ricalcola
  // vietando a turno la linea principale, così compare un'altra strada.
  async function calcolaOpzioni(da, a, base, evitata, saltate) {
    const arrivo = routing.modo === 'arrivo';
    const extraVietate = evitata ? [evitata] : null;
    const extraSaltate = saltate && saltate.length ? { saltaCorse: saltate } : {};
    // La scadenza si confronta come istante assoluto: dopo mezzanotte i
    // secondi del giorno ripartono da zero, mentre le corse serali hanno
    // orari oltre 86400 (es. 00:39 = 88740).
    // La scadenza vera resta quella scelta: il margine si toglie solo alla
    // soglia di accettazione, così "margine" continua a significare il tempo
    // che avanza davvero rispetto all'ora richiesta.
    const limiteReale = arrivo ? base.getTime() : null;
    const limite = arrivo ? base.getTime() - MARGINE_ARRIVO * 1000 : null;
    routing.scadenza = arrivo ? secondiDelGiorno(base) : null;
    const esiti = [];
    let errore = null;

    function calcola(quando, vietate) {
      return TPERRouting.calcola(da, a, quando, Object.assign({
        maxCambi: maxCambiPreferito(),
        vietate: vietatePer(vietate).concat(extraVietate || []),
        camminoMax: camminata * 60
      }, opzioniFermate(), extraSaltate));
    }

    // Tentativi 0/1/2/3 cambi: il diretto si prova sempre per primo, così non
    // può risultare “migliore” un tre-cambi solo perché è l'unico cercato. Se
    // il diretto non c'è si confrontano uno e tre cambi e vince chi arriva
    // prima: cercare solo il primo cambio trovato vuol dire accettare un
    // itinerario più lento senza saperlo.
    function calcolaConCambi(quando) {
      const comuni = Object.assign({
        camminoMax: camminata * 60,
        vietate: vietatePer(extraVietate)
      }, opzioniFermate(), extraSaltate);
      const prova = (cambi) => {
        const esito = TPERRouting.calcola(da, a, quando, Object.assign({ maxCambi: cambi }, comuni));
        if (esito && esito.errore) { errore = errore || esito; return null; }
        return esito || null;
      };
      const massimo = maxCambiPreferito();
      const diretto = prova(0);
      if (massimo === 0) return diretto;
      if (diretto) return diretto;
      let migliore = null;
      for (let cambi = 1; cambi <= massimo; cambi += 1) {
        const esito = prova(cambi);
        if (esito && (!migliore || esito.arrivo < migliore.arrivo)) migliore = esito;
      }
      return migliore;
    }

    function aggiungi(esito, quando) {
      if (!esito) return;
      if (esito.errore) { errore = errore || esito; return; }
      // Arrivo reale a destinazione: quello del bus più il tratto a piedi
      // finale (una stazione o un indirizzo non sono la fermata del bus).
      const arrivoDestinazione = quando.getTime() +
        (esito.arrivo - esito.richiesta) * 1000 +
        (esito.camminoFinale || 0) * 1000;
      if (arrivo && arrivoDestinazione > limite) return;
      // L'attesa alla fermata non è viaggio: un bus che parte nove ore dopo
      // l'ora chiesta non è una soluzione da proporre.
      const primaCorsa = (esito.tappe[0] || {}).partenza;
      if (primaCorsa != null) {
        const attesa = primaCorsa - (esito.camminoIniziale || 0) - esito.richiesta;
        if (attesa > ATTESA_MAX) return;
      }
      // Il tempo passato ad aspettare che arrivi il minuto giusto è tempo perso
      // dall'utente: senza contarlo, "veloce" premia chi parte mezz'ora dopo
      // solo perché il bus è già lì.
      const rimandato = Math.max(0, Math.round((quando.getTime() - base.getTime()) / 1000));
      if (rimandato) {
        // punteggio() calcola e memorizza esito.punteggio: dopo si può sommare.
        if (typeof TPERRouting.punteggio === 'function') TPERRouting.punteggio(esito);
        const misure = esito.punteggio;
        if (misure) {
          misure.tempoTotale += rimandato;
          misure.costoVeloce += rimandato;
          misure.costoOttimizzato += rimandato;
        }
      }
      esito.margine = arrivo ? Math.round((limiteReale - arrivoDestinazione) / 1000) : null;
      esito.arrivoDestinazione = arrivoDestinazione;
      segnaUltimaCorsa(esito);
      esito.quandoRichiesta = quando;
      esiti.push(esito);
    }

    // In modalità arrivo la finestra si apre all'indietro dalla scadenza.
    const passo = arrivo ? -PASSO_SECONDI : PASSO_SECONDI;
    // Tetto di tempo: su un telefono lento la finestra intera non deve poter
    // tenere in scacco il pannello. Quello che si è trovato resta valido.
    const scadenzaRicerca = Date.now() + 2500;
    for (let scarto = 0; Math.abs(scarto) <= FINESTRA_SECONDI; scarto += passo) {
      if (esiti.length && Date.now() > scadenzaRicerca) break;
      const quando = new Date(base.getTime() + scarto * 1000);
      const prima = esiti.length;
      aggiungi(calcolaConCambi(quando), quando);
      if (esiti.length > prima) {
        const lineeDistinte = new Set(esiti.map(firmaLinee)).size;
        if (lineeDistinte >= PROPOSTE_PRIMA_DI_FERMARSI) break;
      }
      // Il ciclo è sincrono: ogni cinque minuti si restituisce il controllo al
      // browser, altrimenti novanta giri di RAPTOR bloccano il pannello.
      if ((Math.abs(scarto) / PASSO_SECONDI) % 5 === 0) {
        const pausa = respira();
        if (pausa) await pausa;
      }
    }

    let migliore = null;
    esiti.forEach((esito) => {
      if (!migliore || esito.arrivoDestinazione < migliore.arrivoDestinazione) migliore = esito;
    });

    // Il motore sa già costruire un pool attorno alla richiesta: si aggiunge a
    // quello dell'app, così esiste davvero la soluzione comoda (un bus diretto
    // più lento di dieci minuti non emerge escludendo solo le linee migliori).
    if (migliore && typeof TPERRouting.alternative === 'function') {
      const dalMotore = TPERRouting.alternative(da, a, migliore.quandoRichiesta, Object.assign({
        maxCambi: maxCambiPreferito(),
        camminoMax: camminata * 60,
        vietate: vietatePer(extraVietate)
      }, opzioniFermate(), extraSaltate));
      (dalMotore || []).forEach((esito) => aggiungi(esito, migliore.quandoRichiesta));
    }

    if (migliore) {
      // Si vietano al massimo due linee: sufficiente per un'alternativa vera
      // senza moltiplicare le chiamate al motore.
      const linee = [];
      migliore.tappe.forEach((tappa) => {
        if (linee.length < 2 && linee.indexOf(tappa.linea) === -1) linee.push(tappa.linea);
      });
      linee.forEach((linea) => {
        aggiungi(calcola(migliore.quandoRichiesta, [linea]), migliore.quandoRichiesta);
      });
    }

    // Le combinazioni treno + bus non sono per forza le più veloci: si provano
    // anche le coppie singole di fermate vicine, ma solo se c'è una stazione.
    // Anche qui finestra continua, con un cambio solo (per un treno + bus non
    // serve esplorare tre cambi) e passo di cinque minuti: le coppie sono poche
    // e il minuto esatto non sposta nulla.
    const conTreno = da.concat(a).some((fermata) => fermata.tipo === 'treno' || fermata.tipo === 'entrambi');
    if (conTreno) {
      const coppie = [];
      da.forEach((origine) => {
        a.forEach((destinazione) => {
          if (origine.id === destinazione.id) return;
          if (origine.tipo === 'treno' || destinazione.tipo === 'treno' ||
              origine.tipo === 'entrambi' || destinazione.tipo === 'entrambi') {
            coppie.push([origine, destinazione]);
          }
        });
      });
      for (const coppia of coppie.slice(0, 6)) {
        for (let scarto = 0; scarto <= FINESTRA_SECONDI; scarto += 300) {
          const quando = new Date(base.getTime() + (arrivo ? -scarto : scarto) * 1000);
          const esito = TPERRouting.calcola([coppia[0]], [coppia[1]], quando, Object.assign({
            // Anche il treno + bus rispetta il limite scelto: con 0 cambi si
            // accettano solo le soluzioni dirette.
            maxCambi: Math.min(1, maxCambiPreferito()),
            camminoMax: camminata * 60,
            vietate: vietatePer(extraVietate)
          }, opzioniFermate(), extraSaltate));
          if (esito && !esito.errore) { aggiungi(esito, quando); break; }
          const pausa = respira();
          if (pausa) await pausa;
        }
      }
    }

    return { esiti: selezionaEsiti(esiti, arrivo), errore: errore, piedi: opzionePiedi() };
  }

  // Un solo avviso sul percorso scelto: il cambio troppo stretto per essere
  // tranquillo. Non è un confronto fra proposte, è un rischio del viaggio.
  // Avvisi e deviazioni direttamente sul percorso scelto: ogni tratta riceve
  // il proprio avviso (o la deviazione della sua linea), il riepilogo li mostra
  // una volta sola e propone l'alternativa se ne esiste una senza quella linea.
  function annotaSegnalazioniPercorso(esiti) {
    const elenco = (Array.isArray(esiti) ? esiti : []).filter(Boolean);
    if (!elenco.length) return;
    const datiAvvisi = avvisiStato && avvisiStato.dati;
    const datiCantieri = cantieriStato && cantieriStato.dati ? cantieriStato.dati.cantieri : null;
    const salvate = deviazioniSalvate();
    const deviazioni = salvate && salvate.dati && Array.isArray(salvate.dati.deviazioni)
      ? salvate.dati.deviazioni : [];
    const oggi = oggiISO();
    const baseLinea = (linea) =>
      typeof VistaPercorso !== 'undefined' && VistaPercorso.chiaveLinea
        ? VistaPercorso.chiaveLinea(linea)
        : String(linea || '').trim().toUpperCase();
    const stessa = (a, b) => {
      const x = baseLinea(a);
      const y = baseLinea(b);
      return !!x && x === y;
    };
    const motivo = (avviso) => {
      const pieno = String((avviso && avviso.testo) || '').replace(/\s+/g, ' ').trim();
      const titolo = String((avviso && avviso.titolo) || '').trim();
      const frase = pieno && pieno !== titolo ? pieno : titolo;
      return frase.length > 160 ? frase.slice(0, 159).trim() + '…' : frase;
    };
    elenco.forEach((esito) => {
      const tappe = esito && Array.isArray(esito.tappe) ? esito.tappe : [];
      // Gli avvisi globali valgono per tutto il viaggio: si mostrano nel
      // riepilogo, non ripetuti su ogni singola tratta.
      esito.avvisiGlobali = [];
      if (datiAvvisi && typeof Avvisi !== 'undefined' && typeof Avvisi.attivi === 'function') {
        try {
          esito.avvisiGlobali = Avvisi.attivi(datiAvvisi)
            .filter((a) => typeof Avvisi.globale === 'function' && Avvisi.globale(a))
            .filter((a) => a.gravita === 'alta' || a.tipo === 'sciopero')
            .slice(0, 3)
            .map((a) => ({
              id: a.id, titolo: a.titolo, testo: motivo(a), linea: '',
              link: typeof Avvisi.link === 'function' ? Avvisi.link(a) : '',
              gravita: a.gravita, tipo: a.tipo
            }));
        } catch (errore) { esito.avvisiGlobali = []; }
      }
      tappe.forEach((tappa) => {
        if (!tappa || !tappa.linea) return;
        delete tappa.avvisi;
        delete tappa.deviazione;
        delete tappa.alternativa;
        delete tappa.cantieri;
        const trovate = [];
        const daId = tappa.da && typeof tappa.da === 'object' ? tappa.da.id : tappa.da;
        const aId = tappa.a && typeof tappa.a === 'object' ? tappa.a.id : tappa.a;
        if (datiAvvisi && typeof Avvisi !== 'undefined') {
          try {
            const perLinea = typeof Avvisi.perLinee === 'function' ? Avvisi.perLinee(datiAvvisi, [tappa.linea]) : [];
            const perFermate = typeof Avvisi.perFermate === 'function'
              ? Avvisi.perFermate(datiAvvisi, [daId, aId].filter(Boolean)) : [];
            perLinea.forEach((a) => {
              if (!a || (typeof Avvisi.globale === 'function' && Avvisi.globale(a))) return;
              if (trovate.some((voce) => voce.id === a.id)) return;
              trovate.push({
                id: a.id, titolo: a.titolo, testo: motivo(a), linea: tappa.linea,
                link: typeof Avvisi.link === 'function' ? Avvisi.link(a) : '',
                gravita: a.gravita, tipo: a.tipo
              });
            });
            perFermate.forEach((a) => {
              if (!a || (typeof Avvisi.globale === 'function' && Avvisi.globale(a))) return;
              if (trovate.some((voce) => voce.id === a.id)) return;
              const lineeAvviso = Array.isArray(a.linee) ? a.linee : [];
              const lineaTrovata = lineeAvviso.find((linea) => stessa(linea, tappa.linea));
              trovate.push({
                id: a.id, titolo: a.titolo, testo: motivo(a),
                linea: lineaTrovata || (lineeAvviso.length ? lineeAvviso[0] : tappa.linea),
                link: typeof Avvisi.link === 'function' ? Avvisi.link(a) : '',
                gravita: a.gravita, tipo: a.tipo
              });
            });
          } catch (errore) { /* un avviso malformato non blocca il percorso */ }
        }
        if (trovate.length) tappa.avvisi = trovate.slice(0, 2);
        if (datiCantieri && datiCantieri.length && typeof Cantieri !== 'undefined' &&
            typeof Cantieri.vicini === 'function') {
          try {
            let linea = typeof TPERRouting !== 'undefined' && typeof TPERRouting.tratta === 'function'
              ? TPERRouting.tratta(tappa.forma, tappa.da, tappa.a, tappa.sequenza)
              : null;
            if (!linea || linea.length < 2) {
              const da = coordinateFermata(daId);
              const a = coordinateFermata(aId);
              linea = da && a ? [da, a] : null;
            }
            if (linea && linea.length) {
              const vicini = Cantieri.vicini(linea, datiCantieri, {
                raggio: Cantieri.RAGGIO_METRI, oggi: oggi
              });
              if (vicini.length) {
                tappa.cantieri = vicini.slice(0, 3).map((voce) => ({
                  id: voce.cantiere.id,
                  indirizzo: voce.cantiere.indirizzo || 'Cantiere stradale',
                  quartiere: voce.cantiere.quartiere || '',
                  misura: voce.cantiere.misura || '',
                  descrizione: voce.cantiere.descrizione || '',
                  fine: voce.cantiere.fine || '',
                  distanza: Math.round(voce.distanza)
                }));
              }
            }
          } catch (errore) { /* un cantiere malformato non blocca il percorso */ }
        }
        if (typeof LineeTesto !== 'undefined' && typeof LineeTesto.linee === 'function') {
          const dev = deviazioni.filter((voce) => {
            if (!voce || !voce.titolo) return false;
            if (voce.scadenza && voce.scadenza < oggi) return false;
            const nomi = LineeTesto.linee((voce.titolo || '') + ' ' + (voce.sommario || ''));
            return nomi.some((nome) => stessa(nome, tappa.linea));
          });
          if (dev.length) {
            const voce = dev[0];
            const parti = String(voce.scadenza || '').split('-');
            tappa.deviazione = {
              titolo: voce.titolo, sommario: voce.sommario || '',
              link: /^https?:\/\//i.test(String(voce.link || '')) ? voce.link : '',
              fonte: voce.fonte || '', scadenza: voce.scadenza || '',
              fino: parti.length === 3 ? 'fino al ' + parti[2] + '/' + parti[1] : ''
            };
          }
        }
        if (tappa.avvisi || tappa.deviazione) {
          const alt = elenco.find((altro) => altro && altro !== esito &&
            Array.isArray(altro.tappe) &&
            !altro.tappe.some((t) => t && stessa(t.linea, tappa.linea)));
          const indice = alt ? (routing.opzioni || []).indexOf(alt) : -1;
          if (indice >= 0) {
            const uscita = Math.max(0, alt.partenza - (alt.camminoIniziale || 0));
            const arrivo = alt.arrivo + (alt.camminoFinale || 0);
            tappa.alternativa = {
              indice: indice, linea: tappa.linea,
              uscita: hhmm(uscita), arrivo: hhmm(arrivo),
              durata: Utilita.durata(totaleMinuti(alt))
            };
          }
        }
      });
    });
  }

  function aggiornaSegnalazioniPercorso() {
    if (!routing.opzioni || !routing.opzioni.length) return;
    annotaSegnalazioniPercorso(routing.opzioni);
    if (vistaAttiva === 'percorso' && sel.partenza && sel.destinazione &&
        routing.stato === 'ok' && $('vista-risultato')) {
      disegnaPercorso();
    }
  }

  // Le segnalazioni da mostrare nel riepilogo, senza ripetere la stessa voce
  // per ogni tratta della stessa linea.
  function segnalazioniEsito(esito) {
    const avvisi = [];
    const deviazioni = [];
    const cantieri = [];
    const vistiAvvisi = new Set();
    const visteDeviazioni = new Set();
    const vistiCantieri = new Set();
    (esito && Array.isArray(esito.avvisiGlobali) ? esito.avvisiGlobali : []).forEach((a) => {
      const chiave = a.id || a.titolo;
      if (!chiave || vistiAvvisi.has(chiave)) return;
      vistiAvvisi.add(chiave);
      avvisi.push(a);
    });
    (esito && Array.isArray(esito.tappe) ? esito.tappe : []).forEach((tappa) => {
      (tappa && Array.isArray(tappa.avvisi) ? tappa.avvisi : []).forEach((a) => {
        const chiave = a.id || a.titolo;
        if (!chiave || vistiAvvisi.has(chiave)) return;
        vistiAvvisi.add(chiave);
        avvisi.push(Object.assign({ linea: '' }, a));
      });
      if (tappa && tappa.deviazione) {
        const chiave = (tappa.linea || '') + '|' + tappa.deviazione.titolo;
        if (visteDeviazioni.has(chiave)) return;
        visteDeviazioni.add(chiave);
        deviazioni.push(Object.assign({ linea: tappa.linea }, tappa.deviazione));
      }
      (tappa && Array.isArray(tappa.cantieri) ? tappa.cantieri : []).forEach((cantiere) => {
        const chiave = cantiere && cantiere.id;
        if (!chiave || vistiCantieri.has(chiave)) return;
        vistiCantieri.add(chiave);
        cantieri.push(cantiere);
      });
    });
    return { avvisi: avvisi, deviazioni: deviazioni, cantieri: cantieri };
  }

  function alternativaPerLineaDati(esito, linea) {
    const opzioni = routing.opzioni || [];
    const baseLinea = (valore) =>
      typeof VistaPercorso !== 'undefined' && VistaPercorso.chiaveLinea
        ? VistaPercorso.chiaveLinea(valore)
        : String(valore || '').trim().toUpperCase();
    const chiave = baseLinea(linea);
    const indice = opzioni.findIndex((alt) => alt && alt !== esito &&
      Array.isArray(alt.tappe) &&
      !alt.tappe.some((t) => t && baseLinea(t.linea) === chiave));
    if (indice < 0) return null;
    const alt = opzioni[indice];
    const uscita = Math.max(0, alt.partenza - (alt.camminoIniziale || 0));
    const arrivo = alt.arrivo + (alt.camminoFinale || 0);
    return {
      indice,
      testo: 'Alternativa senza linea ' + linea + ': ' + hhmm(uscita) + ' → ' + hhmm(arrivo) +
        ' · ' + Utilita.durata(totaleMinuti(alt))
    };
  }

  function avvisiPercorsoDati(esito) {
    const segnalazioni = segnalazioniEsito(esito);
    const ostacoliRoute = typeof ostacoliPercorso === 'function' ? ostacoliPercorso(esito) : [];
    const affollamentoRoute = typeof affollamentoEsito === 'function' ? affollamentoEsito(esito) : null;
    if (!segnalazioni.avvisi.length && !segnalazioni.cantieri.length &&
        !ostacoliRoute.length && !affollamentoRoute) return null;
    const righe = [];
    const chiaveLinea = (valore) =>
      typeof VistaPercorso !== 'undefined' && VistaPercorso.chiaveLinea
        ? VistaPercorso.chiaveLinea(valore)
        : String(valore || '').trim().toUpperCase();
    const lineePercorso = (esito && Array.isArray(esito.tappe) ? esito.tappe : [])
      .map((tappa) => chiaveLinea(tappa && tappa.linea)).filter(Boolean);
    const alternativaPer = (linea) => {
      if (!linea) return null;
      return lineePercorso.indexOf(chiaveLinea(linea)) >= 0 ? alternativaPerLineaDati(esito, linea) : null;
    };
    segnalazioni.avvisi.forEach((a) => {
      const grave = a.gravita === 'alta' || a.tipo === 'sciopero';
      const link = /^https?:\/\//i.test(String(a.link || '')) ? a.link : '';
      righe.push({
        tipo: 'avviso',
        grave,
        badge: (grave ? 'Avviso grave' : 'Avviso') + (a.linea ? ' · ' + a.linea : ''),
        titolo: a.titolo || 'Avviso TPER',
        testo: a.testo && a.testo !== a.titolo ? a.testo : '',
        link,
        alternativa: alternativaPer(a.linea)
      });
    });
    ostacoliRoute.forEach((o) => {
      const fine = new Date(o.scadenza);
      const oraFine = String(fine.getHours()).padStart(2, '0') + ':' + String(fine.getMinutes()).padStart(2, '0');
      righe.push({
        tipo: 'ostacolo', grave: false, badge: 'Ostacolo',
        titolo: Ostacoli.testoBreve(o),
        testo: 'Segnalazione attiva fino alle ' + oraFine + ' · ' + o.conferme + ' conferme',
        link: '', alternativa: null
      });
    });
    if (affollamentoRoute) {
      righe.push({
        tipo: 'affollamento', grave: affollamentoRoute.livello === 'pieno', badge: 'Affollamento',
        titolo: 'Linea ' + affollamentoRoute.linea + ' · ' + affollamentoRoute.etichetta,
        testo: 'Confermato da ' + affollamentoRoute.conferme + ' segnalazioni recenti',
        link: '', alternativa: null
      });
    }
    segnalazioni.cantieri.forEach((c) => {
      const fonte = (cantieriStato && cantieriStato.dati && cantieriStato.dati.fonteUrl) ||
        (typeof Cantieri !== 'undefined' ? Cantieri.FONTE_URL : '');
      const link = /^https?:\/\//i.test(String(fonte || '')) ? fonte : '';
      const parti = [];
      if (c.misura) parti.push(c.misura);
      if (c.descrizione) parti.push(c.descrizione);
      const fine = String(c.fine || '').split('-');
      righe.push({
        tipo: 'cantiere',
        grave: false,
        badge: 'Cantiere',
        titolo: c.indirizzo || 'Cantiere stradale',
        testo: typeof Cantieri !== 'undefined' && typeof Cantieri.testoBreve === 'function'
          ? Cantieri.testoBreve(parti.join(' · '), 160) : parti.join(' · '),
        fino: fine.length === 3 ? ' · fino al ' + fine[2] + '/' + fine[1] + '/' + fine[0] : '',
        link,
        alternativa: null
      });
    });
    return righe;
  }

  // Meteo attuale sulla zona di partenza: pesa solo i tratti a piedi dentro il
  // calcolo. Non blocca mai la ricerca e non produce nessun testo in scheda.
  // I codici WMO di Open-Meteo: il simbolo è la parte che si legge anche
  // senza capire la lingua. Il nome serve solo all'etichetta accessibile.
  function meteoInfo(codice) {
    const c = Number(codice);
    if (!isFinite(c)) return null;
    if (c === 0 || c === 1) return { icona: 'sun', nome: 'sereno' };
    if (c === 2) return { icona: 'cloud-sun', nome: 'parzialmente nuvoloso' };
    if (c === 3) return { icona: 'cloud', nome: 'nuvoloso' };
    if (c === 45 || c === 48) return { icona: 'cloud-fog', nome: 'nebbia' };
    if (c >= 51 && c <= 57) return { icona: 'cloud-rain', nome: 'pioviggine' };
    if ((c >= 61 && c <= 67) || (c >= 80 && c <= 82)) return { icona: 'cloud-rain', nome: 'pioggia' };
    if ((c >= 71 && c <= 77) || c === 85 || c === 86) return { icona: 'cloud-snow', nome: 'neve' };
    if (c >= 95 && c <= 99) return { icona: 'cloud-lightning', nome: 'temporale' };
    return { icona: 'cloud', nome: 'nuvoloso' };
  }

  function aggiornaChipMeteo() { /* il chip meteo non fa più parte dell'involucro */ }

  async function caricaMeteo() {
    if (!configFunzione('meteo')) return;
    if (meteo.caricamento) return;
    if (meteo.ts && Date.now() - meteo.ts < METEO_TTL) {
      aggiornaChipMeteo();
      return;
    }
    const punto = sel.partenza && sel.partenza.lat != null
      ? sel.partenza
      : { lat: 44.4949, lon: 11.3426, nome: 'Bologna' };
    meteo.caricamento = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    try {
      const risposta = await fetch(METEO_URL +
        '?latitude=' + Number(punto.lat).toFixed(3) +
        '&longitude=' + Number(punto.lon).toFixed(3) +
        '&current=temperature_2m,precipitation,rain,snowfall,weather_code,wind_speed_10m' +
        '&timezone=auto', { signal: controller.signal });
      if (!risposta.ok) throw new Error('meteo ' + risposta.status);
      const dati = await risposta.json();
      const ora = (dati && dati.current) || {};
      const codice = Number(ora.weather_code);
      const mm = Number(ora.precipitation) || 0;
      const neve = Number(ora.snowfall) || 0;
      const vento = Number(ora.wind_speed_10m) || 0;
      const bagnato = mm > 0.1 || neve > 0 || METEO_BAGNATO.indexOf(codice) >= 0;
      const pesante = bagnato || vento >= 40;
      const cambiato = pesante !== meteo.camminoPesante;
      meteo.ts = Date.now();
      meteo.pioggia = bagnato;
      meteo.neve = neve;
      meteo.mm = mm;
      meteo.vento = vento;
      meteo.codice = isFinite(codice) ? codice : null;
      meteo.temperatura = isFinite(Number(ora.temperature_2m)) ? Number(ora.temperature_2m) : null;
      meteo.luogo = String(punto.nome || 'Bologna').split(' - ')[0];
      meteo.camminoPesante = pesante;
      meteo.errore = null;
      aggiornaChipMeteo();
      // Se il tempo è cambiato il percorso già mostrato non è più quello
      // scelto con i pesi giusti: si ricalcola una volta sola.
      if (cambiato && sel.partenza && sel.destinazione && routing.stato === 'ok') {
        routing.chiave = null;
        calcolaPercorso();
      } else {
        renderPercorso();
      }
    } catch (errore) {
      meteo.errore = errore;
      // Non si ritenta a ogni ricalcolo: il meteo è un extra, non un requisito.
      meteo.ts = Date.now();
    } finally {
      clearTimeout(timer);
      meteo.caricamento = false;
    }
  }

  /* ------------------------------------------------------------------ *
   * Aria, pollini, meteo orario e allerta meteo (Open-Meteo + ARPAE)
   * ------------------------------------------------------------------ */
  function chiavePuntoAmbiente(punto) {
    if (!punto || punto.lat == null || punto.lon == null) return '';
    const lat = Number(punto.lat), lon = Number(punto.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return '';
    return lat.toFixed(2) + ',' + lon.toFixed(2);
  }

  async function scaricaJsonAmbiente(url, segnale) {
    const risposta = await fetch(url, { signal: segnale, cache: 'no-store' });
    if (!risposta.ok) throw new Error('HTTP ' + risposta.status);
    return risposta.json();
  }

  function programmaRenderAmbiente() {
    if (timerRenderAmbiente) return;
    timerRenderAmbiente = setTimeout(() => {
      timerRenderAmbiente = null;
      if (vistaAttiva === 'orari' && fermataLive()) { renderLive(); return; }
      if (vistaAttiva === 'percorso' && sel.partenza && sel.destinazione &&
          routing.stato !== 'idle' && routing.stato !== 'caricamento') {
        renderPercorso();
      }
    }, 30);
  }

  function caricaAmbiente(punto) {
    if (!configFunzione('meteo') || typeof Ambiente === 'undefined') return;
    const chiave = chiavePuntoAmbiente(punto);
    if (!chiave) return;
    const lat = Number(punto.lat), lon = Number(punto.lon);
    if (ambienteStato.chiave !== chiave) {
      ambienteStato.chiave = chiave;
      ambienteStato.lat = lat;
      ambienteStato.lon = lon;
      ambienteStato.luogo = punto.nome ? nomeBreve(String(punto.nome)) : '';
      const salvato = cacheAmbiente.get(chiave);
      ambienteStato.aria = salvato && salvato.aria ? salvato.aria : null;
      ambienteStato.meteo = salvato && salvato.meteo ? salvato.meteo : null;
      ambienteStato.tsAria = salvato && salvato.tsAria ? salvato.tsAria : 0;
      ambienteStato.tsMeteo = salvato && salvato.tsMeteo ? salvato.tsMeteo : 0;
      ambienteStato.erroreAria = null;
      ambienteStato.erroreMeteo = null;
    }
    const adesso = Date.now();
    const kAria = 'aria|' + chiave;
    if (!richiesteAmbiente[kAria] && (!ambienteStato.aria || adesso - ambienteStato.tsAria >= AMBIENTE_TTL_ARIA)) {
      richiesteAmbiente[kAria] = true;
      (async function () {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 7000);
        try {
          const url = Ambiente.URL_ARIA + '?latitude=' + lat.toFixed(3) + '&longitude=' + lon.toFixed(3) +
            '&current=pm10,pm2_5,european_aqi,alder_pollen,birch_pollen,grass_pollen,mugwort_pollen,olive_pollen,ragweed_pollen&timezone=auto';
          const aria = Ambiente.normalizzaAria(await scaricaJsonAmbiente(url, controller.signal));
          if (aria.eaqi == null && aria.pm10 == null && aria.pm25 == null) throw new Error('dati aria vuoti');
          const salvato = cacheAmbiente.get(chiave) || {};
          salvato.aria = aria;
          salvato.tsAria = Date.now();
          cacheAmbiente.set(chiave, salvato);
          if (ambienteStato.chiave === chiave) {
            ambienteStato.aria = aria;
            ambienteStato.tsAria = salvato.tsAria;
            ambienteStato.erroreAria = null;
          }
        } catch (errore) {
          if (ambienteStato.chiave === chiave) {
            ambienteStato.erroreAria = 'Aria e pollini non disponibili ora.';
            ambienteStato.tsAria = Date.now() - AMBIENTE_TTL_ARIA + 120000;
          }
        } finally {
          clearTimeout(timer);
          delete richiesteAmbiente[kAria];
          programmaRenderAmbiente();
        }
      })();
    }
    const kMeteo = 'meteo|' + chiave;
    if (!richiesteAmbiente[kMeteo] && (!ambienteStato.meteo || adesso - ambienteStato.tsMeteo >= AMBIENTE_TTL_METEO)) {
      richiesteAmbiente[kMeteo] = true;
      (async function () {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 7000);
        try {
          const url = Ambiente.URL_METEO + '?latitude=' + lat.toFixed(3) + '&longitude=' + lon.toFixed(3) +
            '&hourly=temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,wind_gusts_10m,uv_index' +
            '&timezone=Europe%2FRome&forecast_days=16';
          const meteo = Ambiente.normalizzaMeteoOrario(await scaricaJsonAmbiente(url, controller.signal));
          if (!meteo.ore.length) throw new Error('dati meteo vuoti');
          const salvato = cacheAmbiente.get(chiave) || {};
          salvato.meteo = meteo;
          salvato.tsMeteo = Date.now();
          cacheAmbiente.set(chiave, salvato);
          if (ambienteStato.chiave === chiave) {
            ambienteStato.meteo = meteo;
            ambienteStato.tsMeteo = salvato.tsMeteo;
            ambienteStato.erroreMeteo = null;
          }
        } catch (errore) {
          if (ambienteStato.chiave === chiave) {
            ambienteStato.erroreMeteo = 'Meteo orario non disponibile ora.';
            ambienteStato.tsMeteo = Date.now() - AMBIENTE_TTL_METEO + 120000;
          }
        } finally {
          clearTimeout(timer);
          delete richiesteAmbiente[kMeteo];
          programmaRenderAmbiente();
        }
      })();
    }
    const kAllerta = 'allerta';
    if (!richiesteAmbiente[kAllerta] && (!allertaGlobale.dati || Date.now() - allertaGlobale.ts >= AMBIENTE_TTL_ALLERTA)) {
      richiesteAmbiente[kAllerta] = true;
      (async function () {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 7000);
        try {
          const dati = await scaricaJsonAmbiente(Ambiente.URL_ALLERTA, controller.signal);
          const allerta = Ambiente.normalizzaAllerta(dati);
          if (!allerta) throw new Error('allerta vuota');
          allertaGlobale.dati = allerta;
          allertaGlobale.ts = Date.now();
          allertaGlobale.errore = null;
        } catch (errore) {
          allertaGlobale.errore = 'Allerta meteo ARPAE non disponibile ora.';
          allertaGlobale.ts = Date.now() - AMBIENTE_TTL_ALLERTA + 120000;
        } finally {
          clearTimeout(timer);
          delete richiesteAmbiente[kAllerta];
          programmaRenderAmbiente();
        }
      })();
    }
  }

  function caricaAmbientePercorso() {
    if (sel.partenza && sel.partenza.lat != null && sel.partenza.lon != null) caricaAmbiente(sel.partenza);
  }

  function ambienteVistaAllerta(punti) {
    if (allertaGlobale.dati) {
      const esito = Ambiente.allertaPerPunti(allertaGlobale.dati, punti);
      if (esito) {
        const zone = (esito.zone || []).map((zona) => ({
          codice: zona.codice,
          etichetta: zona.etichetta,
          livello: zona.livello.chiave,
          fenomeni: (zona.fenomeni || []).map((f) => ({ nome: f.nome, etichetta: f.etichetta }))
        }));
        return {
          allerta: {
            livello: esito.livello ? esito.livello.chiave : 'verde',
            etichetta: esito.livello ? esito.livello.etichetta : 'Nessuna allerta meteo',
            zone: zone,
            titolo: esito.titolo || '',
            link: esito.link || ''
          }
        };
      }
    }
    if (allertaGlobale.errore) return { allertaNota: allertaGlobale.errore };
    return null;
  }

  function ambienteVistaAria(chiave) {
    if (!chiave || ambienteStato.chiave !== chiave) return null;
    if (ambienteStato.aria) {
      return {
        aria: {
          testo: Ambiente.testoAria(ambienteStato.aria),
          pollini: Ambiente.testoPollini(ambienteStato.aria),
          livello: ambienteStato.aria.livello.classe
        }
      };
    }
    if (ambienteStato.erroreAria) return { ariaNota: ambienteStato.erroreAria };
    return null;
  }

  function ambientePropsPercorso(esito) {
    if (!configFunzione('meteo') || typeof Ambiente === 'undefined') return null;
    const chiave = chiavePuntoAmbiente(sel.partenza);
    const vista = {};
    const punti = [];
    if (sel.partenza && sel.partenza.lat != null && sel.partenza.lon != null) {
      punti.push({ ruolo: 'partenza', lat: sel.partenza.lat, lon: sel.partenza.lon });
    }
    if (sel.destinazione && sel.destinazione.lat != null && sel.destinazione.lon != null) {
      punti.push({ ruolo: 'destinazione', lat: sel.destinazione.lat, lon: sel.destinazione.lon });
    }
    if (punti.length) Object.assign(vista, ambienteVistaAllerta(punti) || {});
    Object.assign(vista, ambienteVistaAria(chiave) || {});
    if (chiave && ambienteStato.chiave === chiave) {
      if (ambienteStato.erroreMeteo) {
        vista.meteoNota = ambienteStato.erroreMeteo;
      } else if (ambienteStato.meteo) {
        const base = dataDaGiornoEOra(routing.giorno || oggiISO(), '00:00').getTime();
        const uscita = esito && esito.partenza != null
          ? Math.max(0, Number(esito.partenza) - Number(esito.camminoIniziale || 0)) : null;
        const arrivo = esito && esito.arrivo != null
          ? Math.max(0, Number(esito.arrivo) + Number(esito.camminoFinale || 0)) : null;
        const righe = [];
        let icona = 'cloud';
        const aggiungi = (etichetta, secondi) => {
          if (secondi == null) return;
          const quando = new Date(base + secondi * 1000);
          const voce = Ambiente.voceMeteo(ambienteStato.meteo, isoDi(quando), due(quando.getHours()) + ':00');
          if (!voce) return;
          if (etichetta === 'Partenza') icona = voce.info.icona;
          righe.push({
            etichetta: etichetta,
            ora: due(quando.getHours()) + ':' + due(quando.getMinutes()),
            testo: Ambiente.testoMeteo(voce)
          });
        };
        aggiungi('Partenza', uscita);
        if (arrivo != null && (uscita == null || Math.floor(arrivo / 3600) !== Math.floor(uscita / 3600))) {
          aggiungi('Arrivo', arrivo);
        }
        if (!righe.length) vista.meteoNota = 'Previsioni non disponibili per la data del viaggio.';
        else vista.meteo = { titolo: 'Meteo del viaggio', icona: icona, righe: righe };
      }
    }
    if (!vista.allerta && !vista.allertaNota && !vista.aria && !vista.ariaNota && !vista.meteo && !vista.meteoNota) return null;
    return vista;
  }

  function ambientePropsFermata(fermata) {
    if (!configFunzione('meteo') || typeof Ambiente === 'undefined' || !fermata) return null;
    const vista = {};
    if (fermata.lat != null && fermata.lon != null) {
      Object.assign(vista, ambienteVistaAllerta([{ ruolo: 'fermata', lat: fermata.lat, lon: fermata.lon }]) || {});
    }
    const chiave = chiavePuntoAmbiente(fermata);
    Object.assign(vista, ambienteVistaAria(chiave) || {});
    if (chiave && ambienteStato.chiave === chiave) {
      if (ambienteStato.erroreMeteo) {
        vista.meteoNota = ambienteStato.erroreMeteo;
      } else if (ambienteStato.meteo) {
        const adesso = typeof Tempo.adesso === 'function' ? Tempo.adesso() : new Date();
        const quando = adesso instanceof Date ? adesso : new Date(adesso);
        const voce = Ambiente.voceMeteo(ambienteStato.meteo, isoDi(quando), due(quando.getHours()) + ':00');
        if (voce) {
          vista.meteo = {
            titolo: 'Meteo in fermata',
            icona: voce.info.icona,
            righe: [{ etichetta: 'Adesso', ora: due(quando.getHours()) + ':' + due(quando.getMinutes()), testo: Ambiente.testoMeteo(voce) }]
          };
        }
      }
    }
    if (!vista.allerta && !vista.allertaNota && !vista.aria && !vista.ariaNota && !vista.meteo && !vista.meteoNota) return null;
    return vista;
  }

  function dataDaGiornoEOra(giorno, ora) {
    const d = new Date();
    const g = /^(\d{4})-(\d{2})-(\d{2})$/.exec(giorno || '');
    if (g) d.setFullYear(parseInt(g[1], 10), parseInt(g[2], 10) - 1, parseInt(g[3], 10));
    const t = /^(\d{2}):(\d{2})$/.exec(ora || '');
    if (t) d.setHours(parseInt(t[1], 10), parseInt(t[2], 10), 0, 0);
    return d;
  }

  function hhmm(secondi) {
    const s = ((secondi % 86400) + 86400) % 86400;
    return due(Math.floor(s / 3600)) + ':' + due(Math.floor((s % 3600) / 60));
  }

  function minuti(secondi) { return Math.max(1, Math.round(secondi / 60)); }

  function nomeFermata(id) {
    const f = fermataPerId(id);
    return f ? f.nome : String(id);
  }

  // Nei percorsi "Bologna - " è rumore: la città è la stessa per tutte le fermate.
  function nomeBreve(nome) {
    return String(nome).replace(/^Bologna - /, '');
  }

  function etichettaFermata(id) {
    const f = fermataPerId(id);
    return f ? nomeFermataBreve(f.nome, f.tipo) : String(id);
  }

  // Solo una parte delle fermate del dataset regionale ha gli orari GTFS:
  // le altre (pali secondari, stazioni ferroviarie) vanno sostituite con quelle vicine.
  let fermateOrari = null;
  function fermateConOrari() {
    if (!fermateOrari && typeof TPERRouting !== 'undefined') {
      const elenco = TPERRouting.fermateDisponibili();
      if (elenco.length) fermateOrari = new Set(elenco);
    }
    return fermateOrari || new Set();
  }

  // Cammino reale: la lunghezza della geometria Valhalla quando è già in cache,
  // altrimenti la stima lineare con la maggiorazione della strada. Il tratto
  // mancante si chiede in background (dove ha senso: chiedere Valhalla per ogni
  // coppia di fermate sarebbe una raffica di richieste) e dal giro dopo i tempi
  // sono quelli veri. Ritorna secondi, come vuole il motore.
  function camminoReale(da, a, metriLineari, chiediOsm) {
    const lineari = metriLineari != null ? metriLineari : (da && a ? distanzaTra(da, a) : 0);
    if (da && a) {
      const geometria = geometriaPiedi(da, a);
      if (geometria) {
        const metri = Piedi.lunghezza(geometria);
        if (metri > 1) return Math.round((metri * 1.3) / 1.2);
      } else if (chiediOsm !== false && lineari > 250) {
        // Sotto i 250 m il percorso pedonale non cambia la scelta: non si chiede.
        chiediPiedi(da, a);
      }
    }
    return Math.round((lineari * 1.3) / 1.2);
  }

  const CANDIDATI_MAX = 10;
  const CANDIDATI_RAGGIO_MAX = 800;   // metri: oltre non è più "la fermata qui"

  // Due paline con lo stesso nome a pochi passi sono la stessa fermata: senza
  // questo i candidati si riempivano di gemelle e il motore provava dieci volte
  // lo stesso punto.
  function gemelle(a, b) {
    if (!a || !b || a.id === b.id) return false;
    if (normalizza(a.nome) !== normalizza(b.nome)) return false;
    return distanzaMetri(a, b) <= 100;
  }

  // Come fanno i pianificatori veri: si può salire anche alle fermate a pochi
  // passi da quella scelta. Con dieci candidati pesati sulla frequenza una
  // fermata a 400 m con cinque linee vale più di una a 100 m con una sola.
  function candidatiPercorso(fermata) {
    const disponibili = fermateConOrari();
    const elenco = [];
    if (disponibili.has(fermata.id)) elenco.push({ id: fermata.id, cammino: 0, tipo: fermata.tipo });
    if (fermata.lat == null || fermata.lon == null) return elenco;
    const raggio = Math.min(CANDIDATI_RAGGIO_MAX, raggioCamminata());
    const vicini = fermateVicine(fermata.lat, fermata.lon, 60, fermata.id)
      .filter((vicina) => disponibili.has(vicina.id))
      .map((vicina) => ({ fermata: vicina, distanza: distanzaMetri(fermata, vicina) }))
      .filter((voce) => voce.distanza <= raggio)
      .map((voce) => {
        // Le stazioni ferroviarie non devono sparire solo perché ci sono cinque
        // paline bus più vicine: senza di loro non nasce nessun bus + treno.
        const treno = voce.fermata.tipo === 'treno' || voce.fermata.tipo === 'entrambi';
        voce.punteggio = (lineaDi(voce.fermata).length + (treno ? 4 : 0) + 1) / (voce.distanza + 100);
        return voce;
      })
      .sort((a, b) => b.punteggio - a.punteggio || a.distanza - b.distanza);
    const scelti = [];
    vicini.forEach((voce) => {
      if (elenco.length + scelti.length >= CANDIDATI_MAX) return;
      if (scelti.some((altra) => gemelle(altra.fermata, voce.fermata))) return;
      scelti.push(voce);
    });
    scelti.forEach((voce) => {
      elenco.push({
        id: voce.fermata.id,
        cammino: camminoReale([fermata.lon, fermata.lat], [voce.fermata.lon, voce.fermata.lat], voce.distanza),
        tipo: voce.fermata.tipo
      });
    });
    return elenco;
  }

  // Cambio a piedi tra fermate vicine: le paline opposte stanno a 50–150 m, ma
  // se l'utente è disposto a camminare si può cambiare anche tra fermate più
  // lontane (fino al raggio scelto). Oltre 12 fermate per fermata non serve.
  const CAMMINO_CAMBIO = 300;   // metri minimi garantiti
  const CAMMINI_PER_FERMATA = 12;
  let camminiRaggio = 0;

  function preparaCammini(forza) {
    if (typeof TPERRouting === 'undefined' || !TPERRouting.impostaCammini) return;
    if (fermate.length < 100) return;   // elenco ridotto offline: si riproverà
    const raggio = Math.max(CAMMINO_CAMBIO, raggioCamminata());
    if (!forza && camminiRaggio === raggio) return;
    camminiRaggio = raggio;
    const coppie = [];
    const viste = new Set();
    const perId = new Map(fermate.map((f) => [f.id, f]));
    const albero = alberoFermate(fermate.filter((f) => f.lat != null && f.lon != null));
    fermate.forEach((f) => {
      if (f.lat == null || f.lon == null) return;
      const vicine = [];
      piuVicine(albero, f, raggio, vicine, CAMMINI_PER_FERMATA);
      vicine.sort((a, b) => a.metri - b.metri);
      vicine.slice(0, CAMMINI_PER_FERMATA).forEach((voce) => {
        const chiave = f.id < voce.id ? f.id + '|' + voce.id : voce.id + '|' + f.id;
        if (viste.has(chiave)) return;
        viste.add(chiave);
        const altra = perId.get(voce.id);
        coppie.push([
          f.id,
          voce.id,
          camminoReale([f.lon, f.lat], altra ? [altra.lon, altra.lat] : null, voce.metri, false)
        ]);
      });
    });
    TPERRouting.impostaCammini(coppie);
  }

  // Indice spaziale minimale (k-d tree) sulle fermate: senza, con 25 minuti di
  // cammino ogni fermata andava confrontata con tutte quelle nel raggio e il
  // ricalcolo durava secondi. Qui si visitano solo i rami che possono contenere
  // fermate entro il raggio.
  function alberoFermate(elenco) {
    function costruisci(punti, profondita) {
      if (!punti.length) return null;
      const asse = profondita % 2 === 0 ? 'lat' : 'lon';
      punti.sort((a, b) => a[asse] - b[asse]);
      const mezzo = punti.length >> 1;
      return {
        punto: punti[mezzo],
        asse: asse,
        sinistra: costruisci(punti.slice(0, mezzo), profondita + 1),
        destra: costruisci(punti.slice(mezzo + 1), profondita + 1)
      };
    }
    return costruisci(elenco.slice(), 0);
  }

  function piuVicine(nodo, f, raggio, migliore, quante) {
    if (!nodo) return;
    const d = distanzaMetri(f, nodo.punto);
    if (d > 0 && d <= raggio) {
      migliore.push({ id: nodo.punto.id, metri: d });
      if (migliore.length > quante * 2) {
        migliore.sort((a, b) => a.metri - b.metri);
        migliore.length = quante;
      }
    }
    const delta = nodo.asse === 'lat' ? f.lat - nodo.punto.lat : f.lon - nodo.punto.lon;
    const verso = delta < 0 ? nodo.sinistra : nodo.destra;
    const opposto = delta < 0 ? nodo.destra : nodo.sinistra;
    piuVicine(verso, f, raggio, migliore, quante);
    // 1 grado di latitudine vale ~111 km: sotto questa soglia anche l'altro
    // ramo può avere fermate utili.
    if (Math.abs(delta) * 111000 <= raggio) piuVicine(opposto, f, raggio, migliore, quante);
  }

  // Lo scorrimento del pannello va ricordato fuori dal DOM: sostituire il
  // contenuto lo azzera per un istante e il browser non sempre lo ripristina.
  let scrollPannelloVoluto = 0;
  let bloccoScrollPannello = false;
  // Cambia quando si apre un percorso nuovo: i ripristini di scorrimento
  // rimasti in sospeso non devono riportare la scheda a metà.
  let generazioneScrollPannello = 0;

  function riportaPannelloInCima() {
    const corpo = $('sheet-corpo');
    generazioneScrollPannello += 1;
    scrollPannelloVoluto = 0;
    bloccoScrollPannello = false;
    if (corpo) corpo.scrollTop = 0;
  }

  function preparaScrollPannello(corpo) {
    if (!corpo || corpo.__scrollAscoltato) return;
    corpo.__scrollAscoltato = true;
    corpo.addEventListener('scroll', () => {
      if (!bloccoScrollPannello) scrollPannelloVoluto = corpo.scrollTop;
    }, { passive: true });
  }

  // Il pannello a metà deve mostrare le azioni del risultato, non lasciarle
  // sotto il bordo dello schermo. Si scorre solo quanto basta a far entrare la
  // riga dei pulsanti: i campi e l'avviso restano sopra, raggiungibili col dito.
  function portaAzioniInVista() {
    if (statoSheet !== 'meta') return;
    const corpo = $('sheet-corpo');
    const azioni = corpo && corpo.querySelector('.riep-azioni');
    if (!corpo || !azioni) return;
    // Mentre si scrive il pannello non deve saltare alle azioni: il campo
    // attivo va lasciato dov'è e resta visibile sopra la tastiera.
    const attivo = document.activeElement;
    if (attivo && corpo.contains(attivo) && attivo.matches('input, textarea, select')) return;
    const rect = corpo.getBoundingClientRect();
    const visibile = Math.max(0, window.innerHeight - rect.top);
    if (!visibile) return;
    const fondo = azioni.getBoundingClientRect().bottom - rect.top + corpo.scrollTop + 8;
    let top = Math.max(0, fondo - visibile);
    // Non si scorre oltre l'intestazione del viaggio: data/ora e durata
    // devono restare in cima, anche se le azioni restano sotto il bordo.
    const testa = corpo.querySelector('.viaggio-quando') || corpo.querySelector('.riep-titolo');
    if (testa) {
      const limite = Math.max(0, corpo.scrollTop + testa.getBoundingClientRect().top - rect.top);
      top = Math.min(top, limite);
    }
    if (top <= corpo.scrollTop + 1) return;
    // Qui lo scorrimento è parte del ridisegno, non un'animazione da aspettare:
    // se il browser sospende i timer (o l'utente riduce il movimento) il
    // risultato deve comunque essere già nella posizione giusta.
    corpo.scrollTop = top;
    scrollPannelloVoluto = top;
  }

  // Modificare la tratta è un tocco sulla ricerca in barra: si apre l'overlay
  // già compilato, senza duplicare i campi dentro il pannello.
  function modificaTrattaPercorso() {
    apriCerca(sel.partenza ? 'destinazione' : 'partenza');
  }

  // La tastiera cambia solo l'altezza: il campo su cui si sta scrivendo deve
  // restare sopra il bordo, scorrendo il pannello quanto basta e senza
  // arrivare alla riga delle azioni.
  function assicuraCampoInVista() {
    const corpo = $('sheet-corpo');
    const attivo = document.activeElement;
    if (!corpo || !attivo || !corpo.contains(attivo)) return;
    const r = attivo.getBoundingClientRect();
    const c = corpo.getBoundingClientRect();
    const vista = window.visualViewport;
    const top = Math.max(c.top, vista ? vista.offsetTop : 0);
    const fondo = Math.min(c.bottom, vista ? vista.offsetTop + vista.height : window.innerHeight);
    if (fondo <= top) return;
    const margine = 12;
    if (r.bottom + margine > fondo) corpo.scrollTop += r.bottom + margine - fondo;
    else if (r.top - margine < top) corpo.scrollTop -= top - r.top + margine;
  }

  // Dopo un nuovo percorso il pannello parte dall'inizio: data/ora e titolo
  // restano in cima. Un aggiornamento live non sposta la scheda.
  function portaAlRiepilogo(chiave) {
    if (statoSheet !== 'meta' || !chiave || chiave === ultimaChiaveRiepilogo) return;
    const corpo = $('sheet-corpo');
    // Lo scheletro di caricamento può avere già il contenitore del riepilogo
    // ma non le azioni: non va segnato come «già pronto», altrimenti il
    // risultato vero non verrebbe riportato in cima.
    if (!corpo || !corpo.querySelector('.riepilogo') || !corpo.querySelector('.riep-azioni')) return;
    ultimaChiaveRiepilogo = chiave;
    riportaPannelloInCima();
  }

  function disegnaPercorso() {
    const box = $('vista-risultato');
    if (!box) return;
    // Ricostruire il risultato svuota per un attimo il contenitore: senza
    // ripristinare lo scorrimento il pannello tornerebbe in cima a ogni
    // aggiornamento live, perdendo la posizione scelta dall'utente.
    const pannelloCorpo = $('sheet-corpo');
    preparaScrollPannello(pannelloCorpo);
    const scrollPannello = scrollPannelloVoluto;
    const generazioneScroll = generazioneScrollPannello;
    if (scrollPannello) bloccoScrollPannello = true;
    assicuraQuando();
    // La scheda legge da qui quanti minuti a piedi sono concessi.
    routing.camminata = camminata;
    aggiornaBarra();
    if (!sel.destinazione) {
      // Tornando in home non deve restare il tracciato del viaggio precedente:
      // la mappa mostra solo le fermate.
      if (mappa) {
        ['percorso', 'percorso-fermate', 'percorso-nodi'].forEach((id) => {
          const sorgente = mappa.getSource(id);
          if (sorgente && typeof sorgente.setData === 'function') {
            sorgente.setData({ type: 'FeatureCollection', features: [] });
          }
        });
      }
      ultimeFeatures = [];
      inquadratoPerFermate = null;
      // In home il pannello resta solo con i recenti e le fermate vicine.
      window.Interfaccia.smonta(box);
      if (pannelloCorpo && scrollPannello) setTimeout(() => {
        if (generazioneScroll !== generazioneScrollPannello) return;
        if (pannelloCorpo.isConnected) pannelloCorpo.scrollTop = scrollPannello;
        scrollPannelloVoluto = scrollPannello;
        bloccoScrollPannello = false;
      }, 30);
      aggiornaZonaIndicatore();
        return;
    }
    if (routing.stato === 'ok' || routing.stato === 'piedi' || routing.stato === 'bici') {
      aggiungiTrattaRecente();
    }
    preparaProposteTratte();
    const r = tariffaCorrente();
    caricaAmbientePercorso();
    window.Interfaccia.monta(box, 'RisultatoPercorso', risultatoPercorsoProps(r));
    aggiornaExtraPercorso();
    aggiornaBigliettoUI();
    if (pannelloCorpo && scrollPannello) setTimeout(() => {
      if (pannelloCorpo.isConnected) pannelloCorpo.scrollTop = scrollPannello;
      scrollPannelloVoluto = scrollPannello;
      bloccoScrollPannello = false;
    }, 30);
    caricaLivePercorso();
    caricaLiveTappe();
    avviaTimerPercorso();
    disegnaTracciato();
    aggiornaZonaIndicatore();
    // Il risultato può arrivare dopo l'apertura del pannello (o dopo un
    // aggiornamento dati): si porta una volta sola in vista anche da qui,
    // non solo dal percorso appena calcolato.
    portaAlRiepilogo(routing.chiave);
  }

  function calcolaPercorso(opzioni) {
    if (!sel.partenza || !sel.destinazione) return;
    const evitata = opzioni && opzioni.evita ? opzioni.evita : null;
    const saltate = opzioni && Array.isArray(opzioni.saltaCorse) ? opzioni.saltaCorse : null;
    aggiornaUrl('replace');
    if (typeof TPERRouting === 'undefined') {
      routing.stato = 'errore';
      routing.errore = 'motore dei percorsi non disponibile';
      disegnaPercorso();
      return;
    }
    // Il meteo si chiede in sottofondo e, quando è noto, decide quanto pesa il
    // cammino: con pioggia o vento forte un minuto a piedi vale il doppio.
    caricaMeteo();
    if (typeof TPERRouting.impostaPesoCammino === 'function') {
      TPERRouting.impostaPesoCammino(meteo.camminoPesante ? 2 : 1);
    }
    assicuraQuando();
    const chiave = sel.partenza.id + '|' + sel.destinazione.id + '|' + routing.giorno + '|' + routing.orario + '|' + routing.modo;
    if (routing.identita && routing.identita !== chiave) deviazioneAperta = null;
    // «Orari non ancora caricati» non è un verdetto: può capitare se un
    // aggiornamento sostituisce il dataset mentre si calcola. Il prossimo
    // giro deve riprovare da solo, invece di restare bloccato.
    const orariMancanti = routing.stato === 'errore' &&
      String(routing.errore || '').indexOf('Orari non ancora caricati') >= 0;
    const terminale = !orariMancanti && (routing.stato === 'ok' || routing.stato === 'nessuno' ||
      routing.stato === 'messaggio' || routing.stato === 'piedi' || routing.stato === 'bici' ||
      routing.stato === 'errore');
    if (routing.chiave === chiave && terminale) return;

    // Se la tratta è la stessa (es. ricalcolo dopo un aggiornamento dei dati in
    // sottofondo) si tiene la modalità che l'utente sta guardando: senza,
    // bici o piedi tornavano al riepilogo.
    const mantieni = routing.identita === chiave &&
      (routing.stato === 'bici' || routing.stato === 'piedi') ? routing.stato : null;
    routing.identita = chiave;

    const distanza = (sel.partenza.lat != null && sel.destinazione.lat != null)
      ? distanzaMetri(sel.partenza, sel.destinazione) : null;
    routing.chiave = chiave;
    routing.richiesta += 1;
    const richiesta = routing.richiesta;
    routing.esito = null;
    routing.opzioni = [];
    routing.piedi = null;
    routing.bici = null;
    routing.opzioneBici = null;
    routing.biciRichiesta += 1;
    routing.recupero = null;
    routing.recuperoCaricamento = false;
    routing.recuperoChiave = null;

    if (sel.partenza.id === sel.destinazione.id) {
      routing.stato = 'messaggio';
      routing.esito = { errore: 'coincidono' };
      disegnaPercorso();
      return;
    }

    if (distanza != null && distanza < 400) {
      routing.stato = 'piedi';
      routing.piedi = {
        metri: Math.round(distanza),
        minuti: minuti(distanza * 1.3 / 1.2),
        chiave: piediChiave(
          [sel.partenza.lon, sel.partenza.lat],
          [sel.destinazione.lon, sel.destinazione.lat]
        )
      };
      chiediPiedi([sel.partenza.lon, sel.partenza.lat], [sel.destinazione.lon, sel.destinazione.lat]);
      disegnaPercorso();
      return;
    }

    routing.stato = 'caricamento';
    disegnaPercorso();

    caricaOrari().then(() => {
      if (richiesta !== routing.richiesta) return null;
      preparaCammini();
      // I candidati servono anche al suggerimento "cammina alla fermata dopo":
      // si calcolano una volta sola.
      const candidatiP = candidatiPercorso(sel.partenza);
      const candidatiA = candidatiPercorso(sel.destinazione);
      routing.candidatiPartenza = candidatiP;
      routing.candidatiDestinazione = candidatiA;
      return calcolaOpzioni(
        candidatiP,
        candidatiA,
        dataDaGiornoEOra(routing.giorno, routing.orario),
        evitata,
        saltate
      );
    }).then((risultato) => {
      if (richiesta !== routing.richiesta || !risultato) return;
      if (!risultato.esiti.length) {
        try { localStorage.removeItem(K_GUARDIA); } catch (errore) { /* storage negato */ }
        if (risultato.errore) {
          routing.stato = 'messaggio';
          routing.esito = risultato.errore;
        } else {
          routing.stato = 'nessuno';
        }
      } else {
        routing.stato = 'ok';
        // Lo storico delle linee entra nella scelta: un cambio fragile o una
        // linea cronica non devono vincere solo perché sulla carta arrivano
        // prima. I ritardi live, quando ci sono, hanno la precedenza.
        applicaAffidabilita(risultato.esiti);
        // Un solo elenco, già ordinato dal motore: in testa il percorso
        // migliore, sotto le alternative. Il criterio è una costante del
        // codice o dalla preferenza «meno cammino», non da un confronto
        risultato.esiti.forEach((esito) => coloraTappe(esito));
        routing.opzioni = typeof TPERRouting.graduatoria === 'function'
          ? TPERRouting.graduatoria(risultato.esiti, { criterio: criterioPercorso() })
          : risultato.esiti;
        routing.esito = routing.opzioni[0] || null;
        annotaSegnalazioniPercorso(routing.opzioni);
        caricaDeviazioniSottofondo();
        salvaGuardia();
        segnaUltimaCorsa(routing.esito);
        routing.aperto = routing.esito ? Math.max(0, routing.opzioni.indexOf(routing.esito)) : -1;
        routing.opzionePiedi = risultato.piedi || null;
        routing.opzioneBici = opzioneBici();
        routing.suggerimento = null;
        routing.avvisoRitardo = '';
        // Ultima destinazione e voce di storia: la prima serve al chip
        // "Di nuovo a …?", la seconda al tasto indietro del telefono.
        if (sel.destinazione && !sel.destinazione.gps) {
        }
        segnalaStoriaPercorso();
        // Gli orari completi non stanno all'avvio: si caricano in sottofondo
        // appena c'è un percorso, per poter segnalare l'ultima corsa.
        if (typeof TPERRouting !== 'undefined' && !TPERRouting.disponibile()) preparaLinee();
        // Le geometrie arrivano dopo il calcolo: appena pronte il tracciato
        // viene ridisegnato con il percorso reale della linea.
        if (typeof TPERRouting !== 'undefined' && TPERRouting.caricaTracciati) {
          caricaTracciati().then(() => {
            if (richiesta !== routing.richiesta || routing.stato !== 'ok' || !routing.opzioni.length) return;
            // Il percorso è già calcolato ma senza geometrie: si rifà una volta
            // sola, così le tratte portano la forma della linea.
            const senzaForma = routing.opzioni.some((esito) =>
              esito.tappe.some((tappa) => !(tappa.forma >= 0)));
            if (!senzaForma) { disegnaTracciato(); return; }
            routing.chiave = null;
            calcolaPercorso();
          }).catch(() => { /* senza geometria: linea dritta tra le fermate */ });
        }
      }
      if (mantieni === 'bici' && richiesta === routing.richiesta && routing.opzioneBici) {
        mostraBici();
      } else if (mantieni === 'piedi' && richiesta === routing.richiesta && routing.opzionePiedi) {
        mostraPiedi();
      } else {
        disegnaPercorso();
      }
      if (routing.stato === 'ok') {
        avviaSuggerimento(richiesta);
        // La guardia nasce col percorso, non solo quando si tocca «Salva»:
        // chi chiude l'app dopo averlo visto deve ricevere gli avvisi.
        sincronizzaPush();
        portaAlRiepilogo(routing.chiave);
      }
    }).catch((errore) => {
      if (richiesta !== routing.richiesta) return;
      routing.stato = 'errore';
      routing.errore = (errore && errore.message) || 'rete non disponibile';
      disegnaPercorso();
    });
  }

  // "Cammina alla fermata dopo": se partire a piedi da una palina vicina
  // servita dalla stessa linea fa arrivare prima, conviene dirlo. Una sola
  // riga, nessuna scheda nuova.
  async function avviaSuggerimento(richiesta) {
    const migliore = routing.esito;
    const partenza = sel.partenza;
    const destinazione = sel.destinazione;
    if (!migliore || !migliore.tappe || !migliore.tappe.length) return;
    if (!partenza || !destinazione || partenza.lat == null) return;
    const candidatiA = routing.candidatiDestinazione;
    if (!candidatiA || !candidatiA.length) return;
    const linea = String(migliore.tappe[0].linea);
    const base = migliore.quandoRichiesta || dataDaGiornoEOra(routing.giorno, routing.orario);
    const vicine = fermateVicine(partenza.lat, partenza.lon, 8, partenza.id)
      .filter((f) => lineaDi(f).map(String).indexOf(linea) >= 0)
      .slice(0, 3);
    for (const vicina of vicine) {
      const cammino = camminoReale([partenza.lon, partenza.lat], [vicina.lon, vicina.lat]);
      if (cammino > 500) continue;
      const esito = TPERRouting.calcola(
        [{ id: vicina.id, cammino: cammino }],
        candidatiA,
        base,
        Object.assign({ maxCambi: 1, camminoMax: camminata * 60 }, opzioniFermate())
      );
      if (richiesta !== routing.richiesta) return;
      if (!esito || esito.errore) continue;
      const arrivo = base.getTime() + (esito.arrivo - esito.richiesta) * 1000 +
        (esito.camminoFinale || 0) * 1000;
      const risparmio = Math.round((migliore.arrivoDestinazione - arrivo) / 60000);
      if (risparmio >= 2) {
        routing.suggerimento = {
          nome: nomeFermataBreve(vicina.nome, vicina.tipo),
          minuti: Math.max(1, Math.round(cammino / 60)),
          risparmio: risparmio
        };
        disegnaPercorso();
        return;
      }
      const pausa = respira();
      if (pausa) await pausa;
    }
  }

  // "Adesso" non è un'etichetta: ogni 30 secondi l'ora segue il tempo reale e
  // il percorso viene ricalcolato quando il minuto cambia.
  let orologio = null;
  function avviaOrologio() {
    if (orologio) return;
    const giro = () => {
      controllaScadenzaBiglietto();
      aggiornaBigliettoUI();
      if (routing.adesso && routing.modo !== 'arrivo' &&
          (routing.giorno !== oggiISO() || routing.orario !== oraAdesso())) {
        aggiornaQuando(oggiISO(), oraAdesso(), true);
      }
      // Si sveglia all'inizio del minuto: l'ora viva cambia appena scatta.
      const p = Tempo.roma();
      const fra = p ? (60 - p.secondo) * 1000 - (p.ms % 1000) + 250 : 30000;
      orologio = setTimeout(giro, Math.max(1000, Math.min(60000, fra)));
    };
    const p = Tempo.roma();
    const fra = p ? (60 - p.secondo) * 1000 - (p.ms % 1000) + 250 : 1000;
    orologio = setTimeout(giro, Math.max(1000, Math.min(60000, fra)));
  }

  /* ------------------------------------------------------------------ *
   * Tempo reale dentro la scheda percorso
   * Il primo bus dell'itinerario viene chiesto a HelloBus: così la scheda
   * mostra il passaggio reale invece del solo orario programmato. Per i treni
   * resta l'orario del dataset; il people mover MEX ha il tempo reale del
   * sito Marconi Express (PMConnect).
   * ------------------------------------------------------------------ */
  const livePercorso = {
    chiave: null, ts: 0, stato: 'idle', corsa: null, ritardo: 0,
    caricamento: false, errore: null, mex: null, treno: null, busOne: null,
    // Una corsa già vista che smette di comparire è un indizio di
    // cancellazione; senza averla mai vista, l'assenza non dice nulla.
    visto: false, mancanteDa: null
  };
  let livePercorsoAbort = null;
  let timerPercorso = null;
  let busNavMarker = null;

  // I treni hanno un GTFS-RT nazionale: si usa solo per il giorno corrente,
  // perché il feed descrive i treni di oggi. Senza modulo o senza feed si
  // resta sull'orario programmato, senza inventare un ritardo.
  function tempoRealeTreniDisponibile() {
    return typeof TreniLive !== 'undefined' && typeof TreniLive.perTappa === 'function' &&
      routing.giorno === oggiISO();
  }

  async function ritardoTreno(tappa) {
    if (!tempoRealeTreniDisponibile() || !tappa ||
      (tappa.tipo !== 1 && tappa.tipo !== 2)) return null;
    try {
      return await TreniLive.perTappa(tappa);
    } catch (errore) {
      return null;
    }
  }

  // Ritardi di tutte le tappe, non solo della prima: un bus in ritardo sulla
  // seconda gamba sposta l'arrivo o fa perdere il cambio, e la scheda deve
  // dirlo. `valori` è allineato a `routing.esito.tappe` (secondi, null = ignoto).
  const liveTappe = {
    chiave: null, ts: 0, valori: [], ritardiArrivo: [], caricamento: false, esito: null,
    // Per i bus non esiste una cancellazione esplicita: si ricorda quali
    // corse erano state viste, così una sparizione può essere distinta da
    // un dato che non è mai arrivato.
    visto: [], mancanteDa: []
  };
  let liveTappeAbort = null;

  function primaCorsaPercorso() {
    if (routing.stato !== 'ok' || !routing.esito) return null;
    const tappe = routing.esito.tappe || [];
    return tappe.length ? tappe[0] : null;
  }

  // BusOne sulla prima corsa bus della scheda: si usa solo quando l'incrocio
  // è certo (linea, fermata, orario e capolinea esatti e nessuna corsa
  // sovrapposta). Altrimenti non c'è né posizione né ritardo: meglio l'orario
  // che il GPS di un altro bus.
  function fermataIdDi(valore) {
    if (!valore) return null;
    if (typeof valore === 'string') return valore;
    return valore.id == null ? null : String(valore.id);
  }

  function capolineaPrimaCorsa(tappa) {
    if (!tappa || typeof TPERRouting === 'undefined' || !TPERRouting.partenzeFermata) return null;
    const id = fermataIdDi(tappa.da);
    if (!id) return null;
    const data = dataDaGiorno(routing.giorno) || new Date();
    let migliore = null;
    TPERRouting.partenzeFermata(id, data).forEach((partenza) => {
      if (partenza.tipo === 1 || partenza.tipo === 2) return;
      if (lineaBase(partenza.linea) !== lineaBase(tappa.linea)) return;
      const scarto = scartoSecondi(partenza.orario, tappa.partenza);
      if (!migliore || scarto < migliore.scarto) migliore = { partenza: partenza, scarto: scarto };
    });
    // Due partenze della stessa linea a pochi secondi: non si sceglie a caso.
    return migliore && migliore.scarto <= 120 ? migliore.partenza : null;
  }

  async function busOnePrimaCorsa(tappa) {
    if (!tappa || tappa.tipo === 1 || tappa.tipo === 2) return null;
    // Il feed descrive il servizio di oggi: per un altro giorno non si usa.
    if (routing.giorno !== oggiISO()) return null;
    if (typeof BusOne === 'undefined' || !BusOne.prepara || !BusOne.incrociaDati) return null;
    const id = fermataIdDi(tappa.da);
    // Il capolinea arriva dal motore insieme alla tappa; per un esito vecchio
    // o costruito a mano si ricava dalla partenza GTFS esatta.
    const capolineaId = tappa.capolineaId != null
      ? tappa.capolineaId
      : (capolineaPrimaCorsa(tappa) || {}).capolineaId;
    if (!id || capolineaId == null) return null;
    const dati = await BusOne.prepara().catch(() => null);
    if (!dati || (!dati.fresco && !dati.corseFresche)) return null;
    const fermataArrivoId = fermataIdDi(tappa.a);
    const trovato = BusOne.incrociaDati(dati.veicoli, dati.corse, {
      linea: tappa.linea,
      fermataId: id,
      targetSec: tappa.partenza,
      capolineaId: capolineaId,
      corsaId: tappa.corsaId,
      inizioCorsa: tappa.inizioCorsa,
      fermataArrivoId: fermataArrivoId,
      adessoMs: Tempo.adesso()
    });
    if (!trovato) return null;
    const fermata = fermataDi(tappa.da);
    const veicolo = trovato.gps ? trovato.veicolo : null;
    const corsaOggetto = (dati.corse || []).filter((c) => c && String(c.id) === String(trovato.corsa))[0] || null;
    const fermateUtili = corsaOggetto && Array.isArray(corsaOggetto.fermate)
      ? corsaOggetto.fermate.filter((s) => s && s.id && !s.noData &&
        (s.arrivoSec != null || s.partenzaSec != null)) : [];
    const fermateCorsa = corsaOggetto ? fermateUtili.map((s) => s.id) : null;
    const orariCorsa = corsaOggetto
      ? fermateUtili.map((s) => (s.arrivoSec != null ? s.arrivoSec : s.partenzaSec)) : null;
    return {
      ritardo: trovato.ritardo,
      ritardoArrivo: trovato.ritardoArrivo,
      noData: !!trovato.noData,
      ritardoStimato: !!trovato.ritardoStimato,
      ritardoArrivoStimato: !!trovato.ritardoArrivoStimato,
      corsaId: trovato.corsa,
      veicoloId: veicolo && veicolo.id != null ? String(veicolo.id) : null,
      cancellata: !!trovato.cancellata,
      fermataArrivo: trovato.fermataArrivo,
      lettoIl: trovato.lettoIl || Tempo.adesso(),
      scartoOrario: trovato.scartoOrario,
      tabellaSec: trovato.tabellaSec,
      fermateCorsa: fermateCorsa,
      orariCorsa: orariCorsa,
      gps: !!veicolo,
      distanza: veicolo && fermata && fermata.lat != null && fermata.lon != null
        ? distanzaMetri(veicolo, fermata)
        : null,
      lat: veicolo && Number.isFinite(Number(veicolo.lat)) ? Number(veicolo.lat) : null,
      lon: veicolo && Number.isFinite(Number(veicolo.lon)) ? Number(veicolo.lon) : null,
      ts: veicolo && Number(veicolo.ts) ? Number(veicolo.ts) : null
    };
  }

  // Stima l'arrivo alla fermata di discesa dalla posizione GPS del bus,
  // proiettata sul tracciato della linea. Restituisce null se manca il
  // tracciato o la posizione: in quel caso resta il dato BusOne/HelloBus.
  function stimaGpsBusOne(tappa, busOne) {
    if (!tappa || !busOne || !busOne.gps || busOne.lat == null || busOne.lon == null) return null;
    if (tappa.forma == null || tappa.forma < 0) return null;
    if (!busOne.fermateCorsa || !busOne.orariCorsa || busOne.fermateCorsa.length < 2) return null;
    if (typeof Posizioni === 'undefined' || typeof Posizioni.stimaArrivoDaPosizione !== 'function') return null;
    if (typeof TPERRouting === 'undefined' || typeof TPERRouting.formaDettaglio !== 'function') return null;
    if (typeof TPERRouting.indiceFermata !== 'function') return null;
    const geometria = TPERRouting.formaDettaglio(tappa.forma);
    if (!geometria || !geometria.punti) return null;
    // La tabella fermata→vertice dei tracciati usa indici numerici: gli ID
    // fermata della corsa vanno tradotti, altrimenti nessuna combacia.
    const targetIndice = TPERRouting.indiceFermata(fermataIdDi(tappa.a));
    if (targetIndice == null) return null;
    const fermateIndici = busOne.fermateCorsa.map((id) => {
      const indice = TPERRouting.indiceFermata(id);
      return indice == null ? -1 : indice;
    });
    if (fermateIndici.filter((indice) => indice >= 0).length < 2) return null;
    return Posizioni.stimaArrivoDaPosizione({
      punti: geometria.punti,
      posizioni: geometria.posizioni,
      fermate: fermateIndici,
      orari: busOne.orariCorsa,
      veicolo: { lat: busOne.lat, lon: busOne.lon, ts: busOne.ts },
      targetFermata: targetIndice,
      adessoMs: Tempo.adesso()
    });
  }

  function distanzaBreve(metri) {
    if (metri == null || !isFinite(metri)) return '';
    if (metri < 950) return Math.max(10, Math.round(metri / 10) * 10) + ' m';
    return (metri / 1000).toFixed(metri < 9500 ? 1 : 0).replace('.', ',') + ' km';
  }

  function hhmmDaSecondi(secondi) {
    const s = ((Math.round(secondi) % 86400) + 86400) % 86400;
    return String(Math.floor(s / 3600)).padStart(2, '0') + ':' +
      String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  }

  /** Distanza in secondi tra un orario del giorno e adesso, in -43200..43200. */
  function minutiDaAdesso(secondi) {
    const adesso = Tempo.secondiGiorno();
    return ((secondi - adesso + 43200 + 86400) % 86400) - 43200;
  }

  /**
   * L'arrivo di HelloBus che corrisponde alla corsa dell'itinerario: stessa
   * linea e orario entro 20 minuti. Se BusOne conosce il bus di questa corsa,
   * il suo ID vince sul confronto linea-orario; altrimenti vale la finestra.
   */
  function arrivoDellaCorsa(arrivi, tappa, opzioni) {
    const lineaCorsa = lineaBase(tappa.linea);
    // Se la linea giusta non c'è, non si prende quella di un'altra linea: il
    // dato manca e basta. Il confronto è sulla linea base (13 e 13A insieme).
    const candidati = (arrivi || []).filter((arrivo) => arrivo && lineaBase(arrivo.linea) === lineaCorsa);
    if (!candidati.length) return null;
    const pianificato = minutiDaAdesso(tappa.partenza);
    const delta = (arrivo) => minutiA(arrivo.ora) * 60 - pianificato;
    const busId = opzioni && opzioni.busId != null ? String(opzioni.busId).trim() : '';
    if (busId) {
      const stesso = candidati
        .filter((arrivo) => arrivo.bus != null && String(arrivo.bus).trim() === busId)
        .sort((a, b) => (a.tipo === 'live' ? 0 : 1) - (b.tipo === 'live' ? 0 : 1) ||
          Math.abs(delta(a)) - Math.abs(delta(b)));
      if (stesso.length) return { corsa: stesso[0], scarto: delta(stesso[0]) };
    }
    let migliore = null;
    let scarto = Infinity;
    candidati.forEach((arrivo) => {
      const d = delta(arrivo);
      // Oltre 20 minuti è un'altra corsa, non un ritardo di questa.
      if (Math.abs(d) > 20 * 60) return;
      if (Math.abs(d) < Math.abs(scarto)) {
        migliore = arrivo;
        scarto = d;
      }
    });
    return migliore ? { corsa: migliore, scarto: scarto } : null;
  }

  function recuperoCambioDati() {
    const recupero = routing.recupero;
    if (!recupero || recupero.ignorato) return null;
    const cambioNome = recupero.cambio ? nomeLuogo(recupero.cambio) : 'questa fermata';
    if (routing.recuperoCaricamento) return { stato: 'caricamento', cambio: cambioNome };
    if (!recupero.esito) return { stato: 'nessuna', cambio: cambioNome };
    const e = recupero.esito;
    const uscita = Math.max(0, e.partenza - (e.camminoIniziale || 0));
    const arrivo = e.arrivo + (e.camminoFinale || 0);
    return {
      stato: 'ok',
      cambio: nomeLuogo(recupero.cambio),
      uscita: hhmm(uscita),
      arrivo: hhmm(arrivo),
      durata: Utilita.durata(totaleMinuti(e)),
      cambi: e.cambi ? (e.cambi === 1 ? '1 cambio' : e.cambi + ' cambi') : ''
    };
  }

  function arricchisciMezzo(esito) {
    if (!esito) return null;
    if (esito.stato !== 'ok') {
      return { stato: esito.stato, matricola: String(esito.matricola || esito.numero || '') };
    }
    return {
      stato: 'ok',
      matricola: String(esito.matricola),
      modello: esito.modello,
      tipo: esito.tipo,
      alimentazione: esito.alimentazione,
      servizio: esito.servizio,
      foto: esito.foto || '',
      lunghezza: esito.lunghezza || Flotta.lunghezzaBreve(esito.tipo),
      etichetta: esito.etichetta || Flotta.etichettaBreve(esito.alimentazione),
      icona: esito.icona || Flotta.iconaAlimentazione(esito.alimentazione),
      colore: esito.colore || Flotta.coloreAlimentazione(esito.alimentazione),
      escluse: esito.escluse || null
    };
  }

  // La matricola di HelloBus è la fonte primaria. Il numero del veicolo BusOne
  // entra solo come ripiego, e solo se HelloBus una matricola l'ha data:
  // «Previsto» senza numero mezzo resta senza badge.
  function mezzoDaMatricola(helloBus, busOneId) {
    if (!flottaDati) return null;
    const numero = Flotta.normalizzaMatricola(helloBus);
    if (numero == null) return null;
    const esito = Flotta.scheda(flottaDati, numero);
    if (!esito) return null;
    if (esito.stato === 'ok') return arricchisciMezzo(esito);
    const numeroBusOne = Flotta.normalizzaMatricola(busOneId);
    if (numeroBusOne != null && numeroBusOne !== numero) {
      const daBusOne = Flotta.scheda(flottaDati, numeroBusOne);
      if (daBusOne && daBusOne.stato === 'ok') {
        return Object.assign(arricchisciMezzo(daBusOne), {
          matricola: String(daBusOne.matricola), busOne: String(numeroBusOne), fonte: 'busone'
        });
      }
    }
    return arricchisciMezzo(esito);
  }

  function mezzoDaCorsa(corsa, busOneId) {
    if (!corsa) return null;
    return mezzoDaMatricola(corsa.bus, busOneId);
  }

  function apriMezzoScheda(matricola, busOneId) {
    const scheda = mezzoDaMatricola(matricola, busOneId);
    if (!scheda) return;
    aggiornaShell({ mezzoScheda: scheda });
  }

  const caricatoreFlotta = Flotta.creaCaricatore(
    () => fetchConTimeout(URL_FLOTTA, TIMEOUT_FETCH)
      .then((risposta) => (risposta && risposta.ok ? risposta.json() : null)),
    (dati) => {
      flottaDati = dati;
      // I dati della flotta possono arrivare dopo i primi arrivi live: si
      // ridisegna quello che è già a schermo, senza nuove chiamate di rete.
      if (vistaAttiva === 'orari') renderLive();
      else if (vistaAttiva === 'percorso') {
        if (routing.esito && Array.isArray(routing.esito.tappe)) {
          routing.esito.tappe.forEach((tappa) => {
            if (!tappa || tappa.tipo === 1 || tappa.tipo === 2) return;
            tappa.mezzo = tappa.busHello ? mezzoDaMatricola(tappa.busHello, tappa.busOneId) : null;
          });
        }
        disegnaPercorso();
        disegnaLivePercorso();
      }
      if (seguiCorsa.attivo) aggiornaSeguiCorsa(seguiCorsa.corsa, seguiCorsa.veicolo);
    }
  );

  function caricaFlotta() {
    return caricatoreFlotta.carica();
  }

  function livePercorsoDati(tappa) {
    const treno = tappa.tipo === 1 || tappa.tipo === 2;
    const peopleMover = String(tappa.linea).toUpperCase() === 'MEX';
    const corsa = livePercorso.corsa;
    const linea = tappa.linea;
    const programmato = hhmmDaSecondi(tappa.partenza);
    const busOne = livePercorso.busOne;
    const noDataBusOne = !!(busOne && !busOne.cancellata && busOne.noData);
    let scenario;
    let tagLive = false;
    const dati = { linea, programmato };
    if (peopleMover) {
      if (livePercorso.caricamento) scenario = 'mex-caricamento';
      else if (livePercorso.stato === 'mex' && livePercorso.mex != null) {
        scenario = 'mex-live';
        tagLive = true;
        dati.mexQuando = quandoMex(livePercorso.mex);
      } else if (livePercorso.stato === 'errore') scenario = 'mex-errore';
      else scenario = 'mex';
    } else if (treno && livePercorso.stato === 'treno-live' && livePercorso.treno) {
      scenario = 'treno-live';
      tagLive = true;
      const vivo = livePercorso.treno;
      if (vivo.cancellata) {
        dati.cancellata = true;
      } else {
        const attesa = Math.max(0, Math.round(minutiDaAdesso(tappa.partenza) / 60));
        dati.quando = attesa <= 0 ? 'in arrivo' : 'tra ' + attesa + ' min';
        dati.scarto = Math.round(Number(vivo.partenza || 0) / 60);
      }
    } else if (treno) {
      scenario = 'treno';
      dati.stima = stimaRitardo(tappa.linea, tappa.partenza, Tempo.giornoSettimana(), {
        direzione: direzioneTappa(tappa), fermata: fermataIdDi(tappa.da)
      });
    } else if (livePercorso.caricamento) {
      scenario = 'bus-caricamento';
    } else if (livePercorso.stato === 'ok' && corsa) {
      scenario = 'bus-ok';
      const vivo = corsa.tipo === 'live';
      const ritardoBusOne = !vivo && busOne && busOne.ritardo != null ? busOne.ritardo : 0;
      const attesa = minutiA(corsa.ora) + Math.round(ritardoBusOne / 60);
      dati.quando = attesa <= 0 ? 'in arrivo' : 'tra ' + attesa + ' min';
      dati.ora = ritardoBusOne ? hhmmDaSecondi(tappa.partenza + ritardoBusOne) : corsa.ora;
      dati.scarto = Math.round(livePercorso.ritardo / 60);
      dati.vivo = vivo;
      dati.pedana = corsa.pedana;
      dati.mezzo = mezzoDaCorsa(corsa, busOne && busOne.veicoloId);
      tagLive = vivo;
    } else if (livePercorso.stato === 'errore') {
      scenario = 'bus-errore';
      dati.nonRaggiungibile = !(busOne && (busOne.noData || busOne.gps || busOne.ritardo != null));
    } else {
      scenario = 'bus-orario';
    }
    dati.attesaLive = !treno && !peopleMover && !livePercorso.caricamento &&
      noDataBusOne && !(corsa && corsa.tipo === 'live') && finestraAttesaLive(tappa);
    const info = ritardiPercorso();
    if (info && info.noti && info.cambioPerso) {
      const chiaveRecupero = [info.cambioDa, info.lineaPersa, sel.partenza && sel.partenza.id,
        sel.destinazione && sel.destinazione.id].join('|');
      if (!routing.recupero && !routing.recuperoCaricamento &&
          routing.recuperoChiave !== chiaveRecupero) {
        routing.recuperoChiave = chiaveRecupero;
        routing.recuperoCaricamento = true;
        routing.recupero = { ignorato: false, esito: null, cambio: fermataPerId(info.cambioDa), info: info };
        preparaRecuperoCambio(info, true);
      }
    }
    let corsaNonDisponibile = null;
    if (!navigazione.attiva && routing.esito && Array.isArray(routing.esito.tappe)) {
      const salta = routing.esito.tappe.filter((t) =>
        t && (t.cancellataLive || t.mancanteLive))[0];
      if (salta) {
        const mancante = !salta.cancellataLive;
        const dopo = mancante ? null : (salta.prossimaCorsa || prossimaCorsaStessaLinea(salta));
        const nomeDopo = dopo && (dopo.nome || varianteOrario(dopo) || dopo.linea);
        corsaNonDisponibile = {
          linea: salta.linea,
          partenza: hhmm(salta.partenza),
          chiave: salta.chiave || '',
          mancante: mancante,
          dopo: dopo ? {
            nome: nomeDopo,
            capolinea: dopo.capolinea || '',
            orario: hhmm(dopo.orario)
          } : null
        };
      }
    }
    const vivoHello = livePercorso.stato === 'ok' && corsa && corsa.tipo === 'live';
    const ritardoGiaInScheda = !!(info && info.noti);
    const notaBusOne = [];
    if (!peopleMover && busOne && !busOne.noData) {
      if (busOne.gps && busOne.distanza != null) {
        notaBusOne.push('GPS a ' + distanzaBreve(busOne.distanza));
      }
      if (tappa.gpsEta != null) {
        notaBusOne.push('arrivo stimato tra ' + Math.max(0, Math.round(tappa.gpsEta / 60)) +
          ' min' + (tappa.gpsConfidenza != null ? ' (confidenza ' + Math.round(tappa.gpsConfidenza * 100) + '%)' : ''));
        tagLive = true;
      } else if (tappa.gpsSuperata) {
        notaBusOne.push('il bus ha già superato questa fermata');
      } else if (tappa.gpsFuoriPercorso) {
        notaBusOne.push('GPS fuori dal percorso: incrocio da verificare');
      }
      if (!vivoHello && !ritardoGiaInScheda && busOne.ritardo != null && Math.abs(busOne.ritardo) >= 120) {
        notaBusOne.push(Math.round(Math.abs(busOne.ritardo) / 60) + ' min di ' +
          (busOne.ritardo > 0 ? 'ritardo' : 'anticipo'));
      }
      if (notaBusOne.length && busOne.gps && busOne.distanza != null) tagLive = true;
    }
    return {
      scenario,
      ...dati,
      tagLive,
      info: info || null,
      recupero: recuperoCambioDati(),
      corsaNonDisponibile,
      notaBusOne: notaBusOne.join(' · ')
    };
  }

  function disegnaLivePercorso() {
    const tappa = primaCorsaPercorso();
    if (!tappa) {
      aggiornaShell({ livePercorso: { visibile: false, dati: null } });
      return;
    }
    aggiornaShell({ livePercorso: { visibile: true, dati: livePercorsoDati(tappa) } });
    aggiornaBusNav();
  }

  // La prossima corsa della stessa linea e dello stesso verso dopo quella
  // cancellata. Il verso conta: su una linea con due direzioni il solo numero
  // non basta a sapere dove sta andando il bus.
  function prossimaCorsaStessaLinea(tappa) {
    const fermata = tappa && fermataPerId(tappa.da);
    if (!fermata) return null;
    const prossima = VistaPercorso.prossimaCorsaStessaLinea(partenzeDelGiorno(fermata), tappa);
    // Il motore conosce il capolinea come codice. In scheda serve il nome.
    if (prossima && prossima.capolineaId != null) {
      prossima.capolinea = nomeCapolinea(prossima.capolineaId);
    }
    return prossima;
  }

  // La vista della tratta ha bisogno solo dei dati per la proposta: niente
  // oggetto `tragitto` intero, che resta nel motore.
  function preparaProposteTratte() {
    const tappe = routing.esito && Array.isArray(routing.esito.tappe)
      ? routing.esito.tappe : [];
    VistaPercorso.preparaProposteTratte(tappe, (tappa) => {
      const prossima = prossimaCorsaStessaLinea(tappa);
      return prossima ? {
        linea: prossima.linea,
        nome: varianteOrario(prossima) || prossima.linea,
        orario: prossima.orario,
        capolinea: prossima.capolinea
      } : null;
    });
  }

  // «Dov'è il mio bus»: una riga nella navigazione e un marker sulla mappa,
  // solo quando BusOne ha incrociato la corsa esatta. Senza posizione si dice
  // il ritardo, mai una posizione inventata.
  function aggiornaBusNav() {
    const tappa = navigazione.attiva ? primaCorsaPercorso() : null;
    const bus = livePercorso.busOne;
    if (!tappa || !bus || (!bus.gps && bus.ritardo == null)) {
      aggiornaShell({ nav: { conBus: false, bus: { visibile: false, testo: '' } } });
      if (busNavMarker) { try { busNavMarker.remove(); } catch (errore) { /* già rimosso */ } busNavMarker = null; }
      return;
    }
    let testo = 'Bus ' + tappa.linea;
    if (bus.gps && bus.distanza != null) testo += ' a ' + distanzaBreve(bus.distanza);
    if (bus.ritardo != null && Math.abs(bus.ritardo) >= 120) {
      testo += ' · ' + Math.round(Math.abs(bus.ritardo) / 60) + ' min di ' +
        (bus.ritardo > 0 ? 'ritardo' : 'anticipo');
    }
    aggiornaShell({ nav: { conBus: true, bus: { visibile: true, testo } } });
    if (bus.lat == null || bus.lon == null || !mappa) return;
    if (!busNavMarker) {
      const nodo = window.Interfaccia.ospite('BusNavMarker', { linea: tappa.linea });
      busNavMarker = new maplibregl.Marker({ element: nodo, anchor: 'center' });
    }
    busNavMarker.setLngLat([bus.lon, bus.lat]).addTo(mappa);
  }

  async function caricaLivePercorso(forza) {
    const tappa = primaCorsaPercorso();
    if (!tappa) {
      if (livePercorsoAbort) livePercorsoAbort.abort();
      livePercorso.stato = 'idle';
      livePercorso.corsa = null;
      livePercorso.chiave = null;
      livePercorso.mex = null;
      livePercorso.treno = null;
      livePercorso.busOne = null;
      livePercorso.visto = false;
      livePercorso.mancanteDa = null;
      disegnaLivePercorso();
      return;
    }
    if (String(tappa.linea).toUpperCase() === 'MEX') {
      if (livePercorsoAbort) livePercorsoAbort.abort();
      const chiaveMex = [tappa.da, tappa.a, tappa.linea, tappa.partenza].join('|');
      if (!forza && livePercorso.chiave === chiaveMex && livePercorso.stato === 'mex' &&
        Date.now() - livePercorso.ts < 30000) {
        disegnaLivePercorso();
        return;
      }
      if (livePercorso.chiave !== chiaveMex) {
        livePercorso.visto = false;
        livePercorso.mancanteDa = null;
      }
      livePercorso.chiave = chiaveMex;
      livePercorso.caricamento = true;
      livePercorso.stato = 'caricamento';
      livePercorso.corsa = null;
      livePercorso.busOne = null;
      disegnaLivePercorso();
      try {
        const attese = await caricaTempoRealeMex(tappa);
        const secondi = attesaMexAllaPartenza(tappa, attese);
        livePercorso.mex = secondi;
        livePercorso.stato = secondi == null ? 'nessuna-corsa' : 'mex';
        livePercorso.errore = null;
        livePercorso.ts = Date.now();
      } catch (errore) {
        livePercorso.stato = 'errore';
        livePercorso.errore = errore;
        livePercorso.mex = null;
      }
      livePercorso.caricamento = false;
      disegnaLivePercorso();
      return;
    }
    if (tappa.tipo === 1 || tappa.tipo === 2) {
      if (livePercorsoAbort) livePercorsoAbort.abort();
      const chiaveTreno = [tappa.da, tappa.a, tappa.linea, tappa.partenza].join('|');
      if (livePercorso.chiave !== chiaveTreno) {
        livePercorso.visto = false;
        livePercorso.mancanteDa = null;
      }
      livePercorso.chiave = chiaveTreno;
      livePercorso.corsa = null;
      livePercorso.mex = null;
      livePercorso.treno = null;
      livePercorso.busOne = null;
      livePercorso.stato = 'treno';
      if (tempoRealeTreniDisponibile()) {
        livePercorso.caricamento = true;
        livePercorso.stato = 'caricamento';
        disegnaLivePercorso();
        const trovato = await ritardoTreno(tappa);
        if (livePercorso.chiave !== chiaveTreno) return;
        livePercorso.caricamento = false;
        if (trovato) {
          livePercorso.treno = trovato;
          livePercorso.stato = 'treno-live';
          livePercorso.ritardo = trovato.partenza || 0;
        } else {
          livePercorso.stato = 'treno';
        }
      }
      disegnaLivePercorso();
      return;
    }
    const chiave = [tappa.da, tappa.linea, tappa.partenza].join('|');
    if (livePercorso.chiave !== chiave) {
      // Corsa diversa: l'assenza osservata sulla precedente non vale più.
      livePercorso.visto = false;
      livePercorso.mancanteDa = null;
    }
    if (!forza && livePercorso.chiave === chiave && livePercorso.stato === 'ok' &&
      Date.now() - livePercorso.ts < 60000) {
      disegnaLivePercorso();
      return;
    }
    if (livePercorsoAbort) livePercorsoAbort.abort();
    livePercorsoAbort = new AbortController();
    const segnale = livePercorsoAbort.signal;
    livePercorso.chiave = chiave;
    livePercorso.busOne = null;
    livePercorso.caricamento = true;
    livePercorso.stato = 'caricamento';
    disegnaLivePercorso();
    // BusOne non deve tenere in sospeso la scheda: se tarda, si disegna lo
    // stesso e il dato arriva con un secondo disegno.
    const busOneLento = busOnePrimaCorsa(tappa).catch(() => null);
    const busOneVeloce = Promise.race([
      busOneLento,
      new Promise((risolvi) => setTimeout(() => risolvi(null), 2500))
    ]);
    try {
      const esiti = await Promise.all([
        queryHellobus(tappa.da, tappa.linea, segnale),
        busOneVeloce
      ]);
      const testo = esiti[0];
      if (segnale.aborted) return;
      livePercorso.busOne = esiti[1];
      // Un feed vuoto o non gestito non dice che la corsa è sparita: senza
      // questo controllo un errore di rete diventerebbe una falsa cancellazione.
      const leggibile = !!(testo && !/NON GESTITA/i.test(testo));
      const busOne = esiti[1];
      const trovato = leggibile
        ? arrivoDellaCorsa(parseHellobus(testo), tappa, { busId: busOne && busOne.veicoloId }) : null;
      const migliore = trovato ? trovato.corsa : null;
      const scarto = trovato ? trovato.scarto : 0;
      livePercorso.corsa = migliore;
      // Un «Previsto» HelloBus è l'orario, non un ritardo: non deve spostare
      // il percorso né accendere il tag LIVE.
      livePercorso.ritardo = migliore && migliore.tipo === 'live' ? scarto : 0;
      livePercorso.stato = migliore ? 'ok' : (leggibile ? 'nessuna-corsa' : 'errore');
      livePercorso.errore = null;
      livePercorso.ts = Date.now();
      if (migliore) {
        livePercorso.visto = true;
        livePercorso.mancanteDa = null;
      } else if (leggibile && livePercorso.visto && !livePercorso.mancanteDa) {
        // Non è una cancellazione dichiarata: è una corsa che prima c'era e
        // ora non compare più. Il testo dell'avviso lo dirà con prudenza.
        livePercorso.mancanteDa = Date.now();
      }
    } catch (errore) {
      if (segnale.aborted) return;
      livePercorso.stato = 'errore';
      livePercorso.errore = errore;
      livePercorso.corsa = null;
    }
    busOneLento.then((tardivo) => {
      if (!tardivo || segnale.aborted || livePercorso.chiave !== chiave || livePercorso.busOne) return;
      livePercorso.busOne = tardivo;
      disegnaLivePercorso();
    }).catch(() => {});
    livePercorso.caricamento = false;
    if (scartaCorsaInRitardo()) return;
    disegnaLivePercorso();
  }

  const RITARDO_MAX = 10 * 60;

  /**
   * Ritardi del percorso scelto, con quello che cambia davvero: un ritardo
   * sull'ultima corsa sposta l'arrivo, un ritardo su una corsa intermedia può
   * far perdere il cambio (il margine è la differenza con la partenza dopo).
   */
  // «Ultima corsa» è un fatto del giorno scelto, non una stima: si marca la
  // tappa solo quando la partenza coincide con l'ultima del gruppo.
  function segnaUltimaCorsa(esito) {
    if (!esito || !Array.isArray(esito.tappe)) return esito;
    const indice = lineeIndice();
    if (!indice) return esito;
    const attive = serviziDelGiorno();
    esito.tappe.forEach((tappa) => {
      if (tappa.tipo === 1 || tappa.tipo === 2) return;
      const linea = Linee.lineaDi(indice, tappa.linea);
      if (!linea || !Array.isArray(tappa.stops) || !tappa.stops.length) return;
      const ultima = Linee.ultimaAllaFermata(linea, tappa.stops[tappa.stops.length - 1], tappa.da, attive);
      if (ultima && Math.abs(ultima.secondi - tappa.partenza) <= 60) tappa.ultimaCorsa = true;
    });
    return esito;
  }

  // Lo storico è solo quello osservato dall'app: niente dati inventati.
  function storicoRitardi() {
    const dati = leggiJSON(K_STORICO);
    return Array.isArray(dati) ? dati : [];
  }

  function registraRitardo(linea, scarto, partenza, extra) {
    if (!linea || scarto == null || Math.abs(scarto) > 1800) return;
    if (!routing.ritardiVisti) routing.ritardiVisti = {};
    // La stessa corsa viene interrogata due volte (prima tappa, poi tutte):
    // una sola osservazione per corsa.
    const chiave = linea + ':' + partenza;
    if (routing.ritardiVisti[chiave]) return;
    if (Object.keys(routing.ritardiVisti).length > 400) routing.ritardiVisti = {};
    routing.ritardiVisti[chiave] = 1;
    const dati = { linea: linea, giorno: Tempo.giornoSettimana(),
      ora: Math.floor(partenza / 3600) % 24, ritardo: scarto };
    if (extra && extra.direzione != null && extra.direzione !== '') dati.direzione = String(extra.direzione);
    if (extra && extra.fermata != null && extra.fermata !== '') dati.fermata = String(extra.fermata);
    if (extra && extra.fonte) dati.fonte = String(extra.fonte);
    const elenco = Intelligenza.registraOsservazione(storicoRitardi(), dati, Tempo.adesso());
    try { scrivi(K_STORICO, JSON.stringify(elenco)); } catch (errore) { /* pieno */ }
    diagnostica.storico = { linea: linea, scarto: Math.round(scarto), ts: Tempo.adesso() };
  }

  // Quando HelloBus non risponde, il ritardo tipico della linea alla stessa
  // ora è l'unica cosa che possiamo dire: si dichiara stimato, mai live.
  function stimaRitardo(linea, partenza, giorno, extra) {
    if (!linea) return null;
    const stats = Intelligenza.statisticheLinea(storicoRitardi(), linea, giorno,
      Math.floor(partenza / 3600) % 24, extra);
    if (!stats || stats.n < Intelligenza.SOGLIE.OSSERVAZIONI_MINIME || stats.mediana == null) return null;
    // Sotto i due minuti non è informazione: è rumore.
    return Math.abs(stats.mediana) >= 120 ? Math.round(stats.mediana) : null;
  }

  // Affidabilità stimata dallo storico: non è un verdetto live, ma entra nella
  // scelta del percorso. Una linea con mediana alta o molto dispersa pesa
  // meno; un cambio che il ritardo tipico rende più corto di 2 minuti è a
  // rischio anche prima di avere il dato del giorno.
  // Giudizio visibile accanto alle alternative: è lo stesso storico che il
  // motore usa per scegliere, ma qui diventa un'informazione confrontabile,
  // con il numero di osservazioni e la finestra temporale. Sotto la soglia
  // non si inventa una precisione: si dice «dati insufficienti».
  function giudizioAffidabilita(esito) {
    if (typeof Intelligenza === 'undefined' || typeof Intelligenza.giudizioAffidabilita !== 'function') return null;
    const data = dataDaGiorno(routing.giorno);
    const giorno = data ? data.getDay() : new Date().getDay();
    const tappe = ((esito && esito.tappe) || []).map((t) => Object.assign({}, t, {
      direzione: direzioneTappa(t), fermata: fermataIdDi(t && t.da)
    }));
    return Intelligenza.giudizioAffidabilita(storicoRitardi(), tappe, giorno);
  }

  function affidabilitaStorica(esito) {
    if (!esito || !Array.isArray(esito.tappe)) return;
    const data = dataDaGiorno(routing.giorno);
    const giorno = data ? data.getDay() : new Date().getDay();
    const elenco = storicoRitardi();
    let rel = null;
    let note = 0;
    esito.tappe.forEach((tappa) => {
      if (!tappa || tappa.ritardoLive != null) return;
      const stats = Intelligenza.statisticheLinea(elenco, tappa.linea, giorno,
        Math.floor(tappa.partenza / 3600) % 24,
        { direzione: direzioneTappa(tappa), fermata: fermataIdDi(tappa.da) });
      if (!stats || stats.n < Intelligenza.SOGLIE.OSSERVAZIONI_MINIME) return;
      const mediana = Math.max(0, Number(stats.mediana) || 0);
      let r = Number(stats.affidabilita);
      if (!Number.isFinite(r)) r = 0.5;
      if (mediana > 180) r -= Math.min(0.3, mediana / 1800);
      r = Math.max(0.2, Math.min(0.95, r));
      rel = rel == null ? r : Math.min(rel, r);
      note += 1;
      tappa.affidabilitaStorica = Math.round(r * 100) / 100;
      tappa.affidabilitaOsservazioni = Number(stats.n) || 0;
      tappa.madStorico = Number.isFinite(Number(stats.mad)) ? Number(stats.mad) : null;
      if (mediana >= 120) tappa.ritardoPrevisto = Math.round(mediana);
    });
    if (!note || rel == null) return;
    esito.tappe.forEach((tappa, indice) => {
      if (!tappa || tappa.ritardoLive != null) return;
      const dopo = esito.tappe[indice + 1];
      if (!dopo) return;
      const buffer = dopo.partenza - tappa.arrivo -
        (Number(tappa.ritardoPrevisto) || 0);
      if (buffer < 120) rel = Math.min(rel, 0.35);
    });
    esito.affidabilitaStorica = Math.round(rel * 100) / 100;
  }

  function applicaAffidabilita(esiti) {
    (esiti || []).forEach((esito) => {
      if (!esito || !Array.isArray(esito.tappe)) return;
      delete esito.affidabilitaStorica;
      esito.tappe.forEach((tappa) => {
        if (tappa) {
          delete tappa.ritardoPrevisto;
          delete tappa.affidabilitaStorica;
          delete tappa.affidabilitaOsservazioni;
          delete tappa.madStorico;
        }
      });
      affidabilitaStorica(esito);
      // Il punteggio era stato calcolato prima di conoscere lo storico: va
      // rifatto, altrimenti la scelta resterebbe quella del solo orario.
      esito.punteggio = null;
    });
  }

  function ritardiPercorso() {
    const esito = routing.esito;
    const tappe = esito && Array.isArray(esito.tappe) ? esito.tappe : [];
    const valori = liveTappe.valori || [];
    // I valori sono allineati alle tappe di un esito preciso: cambiando
    // soluzione non valgono più.
    if (!tappe.length || !valori.length || liveTappe.esito !== esito) return null;
    return Utilita.analizzaRitardi(tappe, valori, { ritardiArrivo: liveTappe.ritardiArrivo || [] });
  }

  // Un cambio perso non cambia il percorso da solo: si mostra l'alternativa
  // calcolata dalla fermata del cambio e l'utente decide se accettarla.
  async function preparaRecuperoCambio(info, giaAvviato) {
    if (!info || !info.cambioPerso || !info.cambioDa) return;
    if (routing.recuperoCaricamento && !giaAvviato) return;
    const cambio = fermataPerId(info.cambioDa);
    if (!cambio) {
      routing.recuperoCaricamento = false;
      routing.recupero = { ignorato: false, esito: null, cambio: null, info: info };
      disegnaLivePercorso();
      return;
    }
    routing.recuperoCaricamento = true;
    routing.recupero = { ignorato: false, esito: null, cambio: cambio, info: info };
    if (!giaAvviato) disegnaLivePercorso();
    try {
      if (typeof TPERRouting === 'undefined') throw new Error('motore non disponibile');
      if (typeof TPERRouting.disponibile === 'function' && !TPERRouting.disponibile()) await caricaOrari();
      const destinazioni = routing.candidatiDestinazione || candidatiPercorso(sel.destinazione);
      const base = new Date();
      const esito = TPERRouting.calcola(candidatiPercorso(cambio), destinazioni, base,
        Object.assign({
          maxCambi: maxCambiPreferito(),
          camminoMax: camminata * 60,
          vietate: info.lineaPersa ? [info.lineaPersa] : []
        }, opzioniFermate()));
      routing.recupero = {
        ignorato: false,
        esito: esito && !esito.errore ? esito : null,
        cambio: cambio,
        info: info
      };
    } catch (errore) {
      routing.recupero = { ignorato: false, esito: null, cambio: cambio, info: info };
    }
    routing.recuperoCaricamento = false;
    disegnaLivePercorso();
  }

  function accettaRecuperoCambio() {
    const recupero = routing.recupero;
    if (!recupero || !recupero.esito || !recupero.cambio) return;
    if (navigazione.attiva) fermaNavigazione(true);
    const esito = recupero.esito;
    sel.partenza = recupero.cambio;
    impostaInput('partenza');
    aggiornaMarker();
    salvaTratta();
    routing.giorno = oggiISO();
    routing.orario = oraAdesso();
    routing.adesso = true;
    routing.modo = 'partenza';
    salvaQuando();
    routing.stato = 'ok';
    routing.esito = esito;
    routing.opzioni = [esito];
    routing.aperto = 0;
    routing.errore = null;
    routing.chiave = sel.partenza.id + '|' + sel.destinazione.id + '|' + routing.giorno + '|' + routing.orario + '|' + routing.modo;
    routing.suggerimento = null;
    routing.avvisoRitardo = 'Alternativa accettata dal cambio di ' + nomeLuogo(recupero.cambio) + '.';
    routing.recupero = null;
    routing.recuperoChiave = null;
    routing.recuperoCaricamento = false;
    liveTappe.chiave = null;
    liveTappe.valori = [];
    liveTappe.esito = null;
    renderPercorso();
    disegnaPercorso();
    mostraToast('Alternativa accettata: si riparte da ' + nomeLuogo(recupero.cambio));
  }

  function ignoraRecuperoCambio() {
    routing.recupero = { ignorato: true };
    routing.recuperoChiave = routing.recuperoChiave || 'ignorato';
    disegnaLivePercorso();
  }

  // Il GTFS non sa se una corsa è cancellata o venti minuti indietro: quando
  // HelloBus lo dice, quella proposta non è più la migliore e si passa alla
  // successiva del pool (una volta sola: niente cicli di scarto).
  function scartaCorsaInRitardo() {
    // Durante la navigazione nessun percorso cambia da solo: se il ritardo
    // rompe il viaggio, lo propone `controllaReroute` e aspetta l'utente.
    if (navigazione.attiva) return false;
    if (routing.avvisoRitardo) return false;
    const opzioni = routing.opzioni || [];
    const infoPercorso = ritardiPercorso();
    // Un cambio perso non deve mai cambiare il percorso da solo: la scheda
    // mostra l'alternativa e aspetta un «Accetta».
    if (infoPercorso && infoPercorso.cambioPerso) return false;
    const indice = opzioni.indexOf(routing.esito);
    if (indice < 0 || indice + 1 >= opzioni.length) return false;
    const info = ritardiPercorso();
    let motivo = '';
    // Il cambio perso non fa scattare un cambio automatico di percorso: lo
    // gestisce la scheda con una proposta da accettare.
    if (info && info.ultimo > RITARDO_MAX) {
      motivo = 'Arrivo in ritardo di ' + Math.round(info.ultimo / 60) + ' min';
    } else if (livePercorso.stato === 'ok' && livePercorso.corsa &&
      livePercorso.ritardo > RITARDO_MAX) {
      motivo = 'Bus ' + (livePercorso.corsa.linea || '') +
        ' in ritardo di ' + Math.round(livePercorso.ritardo / 60) + ' min';
    }
    if (!motivo) return false;
    routing.avvisoRitardo = motivo + ': propongo la soluzione successiva.';
    routing.esito = opzioni[indice + 1];
    routing.aperto = indice + 1;
    // I ritardi erano della soluzione precedente: si richiedono per la nuova.
    liveTappe.valori = [];
    liveTappe.chiave = null;
    disegnaPercorso();
    return true;
  }

  // Ritardo live su ogni tappa bus: una richiesta per palina+linea (due tappe
  // sulla stessa linea alla stessa fermata sono la stessa domanda), in
  // parallelo e con lo stesso relay della prima corsa.
  async function caricaLiveTappe(forza) {
    const esito = routing.stato === 'ok' ? routing.esito : null;
    const tappe = esito && Array.isArray(esito.tappe) ? esito.tappe : [];
    if (!tappe.length) {
      if (liveTappeAbort) liveTappeAbort.abort();
      liveTappe.chiave = null;
      liveTappe.valori = [];
      liveTappe.ritardiArrivo = [];
      return;
    }
    const chiave = tappe.map((tappa) => [tappa.da, tappa.linea, tappa.partenza].join('|')).join(';');
    if (liveTappe.chiave !== chiave) {
      liveTappe.visto = [];
      liveTappe.mancanteDa = [];
      liveTappe.ritardiArrivo = [];
    }
    if (!forza && liveTappe.chiave === chiave && Tempo.adesso() - liveTappe.ts < 60000) {
      disegnaLivePercorso();
      return;
    }
    if (liveTappeAbort) liveTappeAbort.abort();
    liveTappeAbort = new AbortController();
    const segnale = liveTappeAbort.signal;
    liveTappe.chiave = chiave;
    liveTappe.caricamento = true;
    // BusOne per tutte le tappe bus, non solo la prima: dà il ritardo alla
    // fermata di discesa (interpolato se manca), l'eventuale cancellazione e
    // il GPS per la stima lungo il tracciato.
    const attesaBusOne = new Promise((risolvi) => setTimeout(() => risolvi(null), 2500));
    const busOneLista = await Promise.all(tappe.map((tappa) => {
      if (tappa.tipo === 1 || tappa.tipo === 2) return Promise.resolve(null);
      return Promise.race([busOnePrimaCorsa(tappa).catch(() => null), attesaBusOne]);
    }));
    if (segnale.aborted || routing.esito !== esito) return;

    // I treni si chiedono al GTFS-RT nazionale. Il modulo mette in cache il
    // feed per un minuto, quindi cinque tappe non sono cinque download.
    const treniTrovati = new Map();
    if (tempoRealeTreniDisponibile()) {
      await Promise.all(tappe.map(async (tappa, indice) => {
        if (tappa.tipo !== 1 && tappa.tipo !== 2) return;
        const trovato = await ritardoTreno(tappa);
        if (trovato) treniTrovati.set(indice, trovato);
      }));
      if (segnale.aborted || routing.esito !== esito) return;
    }

    const richieste = new Map();
    tappe.forEach((tappa) => {
      if (tappa.tipo === 1 || tappa.tipo === 2) return;
      const k = tappa.da + '|' + tappa.linea;
      if (!richieste.has(k)) {
        richieste.set(k, queryHellobus(tappa.da, tappa.linea, segnale).catch(() => ''));
      }
    });
    const testi = new Map();
    await Promise.all(Array.from(richieste.entries()).map(async (voce) => {
      testi.set(voce[0], await voce[1]);
    }));
    if (segnale.aborted || routing.esito !== esito) return;
    if (segnale.aborted || routing.esito !== esito) return;
    const lettoRisposta = Tempo.adesso();
    const ritardiArrivo = tappe.map(() => null);
    const valori = tappe.map((tappa, indice) => {
      const busOne = busOneLista[indice];
      if (busOne) {
        if (busOne.corsaId) tappa.corsaId = String(busOne.corsaId);
        tappa.lettoIl = busOne.lettoIl || null;
      }
      if (tappa.tipo === 1 || tappa.tipo === 2) {
        const trovato = treniTrovati.get(indice);
        // Solo il feed dei treni dichiara una cancellazione con certezza.
        // Per i bus l'assenza di una corsa è un indizio, non una sentenza.
        tappa.cancellataLive = !!(trovato && trovato.cancellata);
        tappa.mancanteLive = false;
        tappa.noDataLive = false;
        tappa.attesaLive = false;
        tappa.datoLive = !!(trovato && !trovato.cancellata);
        tappa.fonteTappa = trovato
          ? (trovato.fonte === 'viaggiatreno' ? 'viaggiatreno' : 'treni-live') : null;
        if (trovato && trovato.lettoIl) tappa.lettoIl = trovato.lettoIl;
        if (trovato && trovato.corsa) tappa.corsaId = String(trovato.corsa);
        if (!trovato || trovato.cancellata) return null;
        if (trovato.arrivo != null) ritardiArrivo[indice] = Math.round(trovato.arrivo);
        const scarto = trovato.partenza != null ? trovato.partenza : trovato.arrivo;
        return scarto == null ? null : Math.round(scarto);
      }
      tappa.cancellataLive = !!(busOne && busOne.cancellata);
      tappa.datoLive = false;
      tappa.noDataLive = !!(busOne && !busOne.cancellata && busOne.noData);
      tappa.attesaLive = false;
      const gpsStima = stimaGpsBusOne(tappa, busOne);
      tappa.gpsEta = gpsStima && gpsStima.etaSecondi != null ? gpsStima.etaSecondi : null;
      tappa.gpsSuperata = !!(gpsStima && gpsStima.superata);
      tappa.gpsFuoriPercorso = !!(gpsStima && gpsStima.fuoriPercorso);
      tappa.gpsVecchio = !!(gpsStima && gpsStima.gpsVecchio);
      tappa.gpsConfidenza = gpsStima ? gpsStima.confidenza : null;
      tappa.gpsDistanza = gpsStima && gpsStima.distanzaFermata != null ? gpsStima.distanzaFermata : null;
      const testo = testi.get(tappa.da + '|' + tappa.linea);
      tappa.lettoLive = !!(testo && !/NON GESTITA/i.test(testo));
      if (tappa.cancellataLive) {
        tappa.mancanteLive = false;
        tappa.pedana = null;
        tappa.mezzo = null;
        tappa.busHello = '';
        tappa.busOneId = null;
        tappa.noDataLive = false;
        tappa.attesaLive = false;
        return null;
      }
      const trovato = tappa.lettoLive
        ? arrivoDellaCorsa(parseHellobus(testo), tappa, { busId: busOne && busOne.veicoloId }) : null;
      // La pedana è del mezzo: si annota sulla tappa, non sulla fermata.
      tappa.pedana = trovato && trovato.corsa ? trovato.corsa.pedana : null;
      tappa.busHello = trovato && trovato.corsa && trovato.corsa.bus != null
        ? String(trovato.corsa.bus) : '';
      tappa.busOneId = busOne && busOne.veicoloId != null ? String(busOne.veicoloId) : null;
      tappa.mezzo = mezzoDaMatricola(tappa.busHello, tappa.busOneId);
      const liveHello = !!(trovato && trovato.corsa.tipo === 'live');
      const ritardoBusOne = busOne && !busOne.cancellata && busOne.ritardo != null
        ? Math.round(busOne.ritardo) : null;
      // BusOne vale più di HelloBus «Previsto»: quello è l'orario, non un
      // ritardo. Solo un arrivo DaSatellite già live resta.
      const usaBusOne = !liveHello && ritardoBusOne != null;
      if (usaBusOne) {
        tappa.datoLive = true;
        tappa.fonteTappa = 'busone';
      } else if (liveHello) {
        tappa.datoLive = true;
        tappa.fonteTappa = 'hellobus';
        if (!tappa.lettoIl) tappa.lettoIl = lettoRisposta;
      } else {
        // «Previsto» non è una fonte live: l'orario è già quello GTFS.
        tappa.fonteTappa = null;
      }
      tappa.attesaLive = tappa.noDataLive && !liveHello && finestraAttesaLive(tappa);
      if (!liveHello && busOne && !busOne.noData && !busOne.cancellata && busOne.ritardoArrivo != null) {
        ritardiArrivo[indice] = Math.round(busOne.ritardoArrivo);
      }
      if (usaBusOne) return ritardoBusOne;
      if (liveHello) return Math.round(trovato.scarto);
      return null;
    });
    // Una corsa bus già vista che sparisce dal feed per almeno 45 secondi è
    // un indizio, non una sentenza. Se invece il feed non ha risposto, non si
    // può dire nulla: il dato mancante non diventa una cancellazione.
    tappe.forEach((tappa, indice) => {
      if (tappa.tipo === 1 || tappa.tipo === 2) return;
      if (tappa.noDataLive) {
        tappa.mancanteLive = false;
        liveTappe.mancanteDa[indice] = null;
        return;
      }
      if (valori[indice] != null) {
        liveTappe.visto[indice] = true;
        liveTappe.mancanteDa[indice] = null;
        tappa.mancanteLive = false;
      } else if (tappa.lettoLive && liveTappe.visto[indice]) {
        if (!liveTappe.mancanteDa[indice]) liveTappe.mancanteDa[indice] = Date.now();
        tappa.mancanteLive = Date.now() - liveTappe.mancanteDa[indice] >= 45000;
      } else {
        tappa.mancanteLive = false;
      }
    });
    diagnostica.corse = richieste.size;
    diagnostica.treniLive = treniTrovati.size;
    diagnostica.tappe = tappe.length;
    diagnostica.conRitardo = valori.filter((valore) => valore != null).length;
    diagnostica.ts = Tempo.adesso();
    liveTappe.esito = esito;
    liveTappe.ts = Tempo.adesso();
    liveTappe.caricamento = false;
    esito.ritardi = valori;
    esito.ritardiArrivo = ritardiArrivo;
    // Dove il feed non ha risposto, la stima viene dallo storico e resta
    // separata dai ritardi live: non entra nei conti di copertura live.
    const giornoViaggio = (() => {
      const data = dataDaGiorno(routing.giorno);
      return data ? Tempo.giornoSettimana(data.getTime()) : Tempo.giornoSettimana();
    })();
    esito.ritardiStimati = tappe.map((tappa, indice) => {
      if (valori[indice] != null || tappa.cancellataLive || tappa.noDataLive) return null;
      return stimaRitardo(tappa.linea, tappa.partenza, giornoViaggio, {
        direzione: direzioneTappa(tappa), fermata: fermataIdDi(tappa.da)
      });
    });
    esito.stimaStorico = esito.ritardiStimati.some((stima) => stima != null);
    // Ritardo propagato a ogni tappa: alla discesa vale il dato misurato se
    // c'è, altrimenti la partenza meno il recupero tipico. Le soste restano
    // negli orari di tabella; il margine live di accessibilità si somma qui.
    const adessoTappe = Tempo.adesso();
    const anticipiTappe = tappe.map((tappa, indice) => {
      const minuti = minutiAllaPartenza(tappa);
      if (minuti == null) return null;
      const ritardo = valori[indice] != null && Number.isFinite(Number(valori[indice]))
        ? Math.max(0, Number(valori[indice])) : 0;
      return minuti * 60 + ritardo;
    });
    const etaTappe = tappe.map((tappa) => tappa.lettoIl
      ? Math.max(0, Math.round((adessoTappe - tappa.lettoIl) / 1000)) : null);
    const propaga = Intelligenza.propagaRitardi(tappe, valori, {
      ritardiArrivo: ritardiArrivo, leadSecondi: anticipiTappe, etaSecondi: etaTappe
    });
    tappe.forEach((tappa, indice) => {
      const p = propaga[indice];
      if (p) {
        tappa.ritardoPartenza = p.ritardoPartenza;
        tappa.ritardoArrivo = p.ritardoArrivo;
        tappa.partenzaStimata = p.partenzaStimata;
        tappa.arrivoStimato = p.arrivoStimato;
        tappa.statoStima = p.stato;
        tappa.fonteStima = tappa.fonteTappa || p.fonte;
        tappa.confidenzaStima = p.confidenza;
        tappa.etaStima = p.stato === 'live' ? etaTappe[indice] : null;
      }
      // Fermata NO_DATA senza un live vero: niente stima né etichetta Live.
      // L'orario di tabella resta l'unico riferimento finché non arriva il dato.
      if (tappa.noDataLive && !tappa.datoLive) {
        tappa.ritardoPartenza = 0;
        tappa.ritardoArrivo = 0;
        tappa.partenzaStimata = Math.round(Number(tappa.partenza) || 0);
        tappa.arrivoStimato = Math.round(Number(tappa.arrivo) || 0);
        tappa.statoStima = tappa.attesaLive ? 'attesa' : 'programmato';
        tappa.fonteStima = null;
        tappa.confidenzaStima = null;
        tappa.etaStima = null;
      }
      tappa.margineAccessibilita = margineAccessibilitaTappa(tappa);
    });
    // Ogni risposta live (bus, BusOne o treno) diventa un'osservazione dello
    // storico, con direzione, fermata e fonte per il ripiego a più livelli.
    valori.forEach((scarto, indice) => {
      const tappa = tappe[indice];
      if (!tappa || scarto == null) return;
      registraRitardo(tappa.linea, scarto, tappa.partenza, {
        direzione: direzioneTappa(tappa), fermata: fermataIdDi(tappa.da),
        fonte: tappa.fonteTappa || 'live'
      });
    });
    // I conti dei cambi a rischio e dell'affidabilità li fa il motore:
    // qui si passano ritardi di salita e discesa, distribuzione osservata,
    // margine di accessibilità live e tipo di cambio.
    const conRitardo = (esito.tappe || []).map((tappa, indice) => {
      const direzione = direzioneTappa(tappa);
      const stats = typeof Intelligenza.statisticheLinea === 'function'
        ? Intelligenza.statisticheLinea(storicoRitardi(), tappa.linea, giornoViaggio,
          Math.floor(tappa.partenza / 3600) % 24, { direzione: direzione, fermata: fermataIdDi(tappa.da) })
        : null;
      return {
        tipo: tappa.tipo,
        linea: tappa.linea,
        da: tappa.da,
        a: tappa.a,
        arrivo: tappa.arrivo,
        partenza: tappa.partenza,
        ritardoLive: valori[indice],
        ritardoArrivo: ritardiArrivo[indice] != null ? ritardiArrivo[indice] : tappa.ritardoArrivo,
        ritardoPartenza: tappa.ritardoPartenza,
        direzione: direzione,
        // Il cambio a rischio può nascere anche dalla mediana storica: il
        // rischio lo dichiara con `stima`, non lo spaccia per live.
        ritardoPrevisto: tappa.ritardoPrevisto,
        margineAccessibilita: tappa.margineAccessibilita,
        statistiche: stats,
        distribuzione: distribuzioneTappa(tappa, giornoViaggio)
      };
    });
    esito.rischi = Intelligenza.rischioCambi(conRitardo);
    // Una parola sull'affidabilità solo se il feed ha risposto per tutte le
    // corse. Con un dato parziale la parola sarebbe una promessa che non
    // possiamo mantenere: si dichiara la copertura, non il verdetto.
    const copertura = Intelligenza.coperturaRealtime(conRitardo);
    esito.coperturaLive = copertura;
    esito.affidabilita = copertura.completa ? Intelligenza.affidabilitaRealtime(conRitardo) : null;
    // Il ritardo noto entra anche nel punteggio dell'esito scelto: da qui in
    // poi `arrivoStimato` e `costoCombinato` tengono conto della cascata e
    // dell'affidabilità, non solo il testo della scheda.
    tappe.forEach((tappa, indice) => {
      if (valori[indice] != null) tappa.ritardoLive = valori[indice];
      else delete tappa.ritardoLive;
    });
    if (routing.esito === esito) {
      salvaGuardia();
      sincronizzaPush();
    }
    esito.punteggio = null;
    if (typeof TPERRouting.punteggio === 'function') TPERRouting.punteggio(esito);
    // Ricalcolo dinamico delle alternative con gli stessi ritardi noti: si
    // cambia proposta solo oltre una soglia, così due opzioni quasi uguali
    // non si alternano a ogni aggiornamento.
    if (routing.esito === esito && !navigazione.attiva &&
        ricalcolaAlternativeLive(esito, giornoViaggio, conRitardo)) return;
    if (scartaCorsaInRitardo()) return;
    // Il dettaglio è stato disegnato prima che i ritardi arrivassero: senza un
    // ridisegno la riga arancione del cambio resterebbe calcolata ma invisibile.
    // La chiamata non riparte da capo: la cache dei ritardi è appena stata
    // scritta, quindi `caricaLiveTappe` esce subito e non si crea un ciclo.
    if (vistaAttiva === 'percorso' && routing.esito === esito) disegnaPercorso();
    disegnaLivePercorso();
  }

  function direzioneTappa(t) {
    if (!t) return '';
    if (t.capolineaId != null && t.capolineaId !== '') return String(t.capolineaId);
    return t.destinazione ? String(t.destinazione) : '';
  }
  function distribuzioneTappa(t, giorno) {
    if (!t) return [];
    const linea = String(t.linea), dir = direzioneTappa(t);
    const fascia = Math.floor(Number(t.partenza || 0) / 3600) % 24;
    const della = storicoRitardi().filter((o) => o && String(o.linea) === linea);
    let s = della.filter((o) => Number(o.giorno) === Number(giorno) && Number(o.ora) === fascia);
    if (dir) {
      const d = s.filter((o) => o.direzione != null && String(o.direzione) === dir);
      if (d.length >= Intelligenza.SOGLIE.OSSERVAZIONI_MINIME) s = d;
    }
    if (s.length < Intelligenza.SOGLIE.OSSERVAZIONI_MINIME) s = della;
    return s.map((o) => Number(o.ritardo)).filter(Number.isFinite);
  }
  function margineAccessibilitaTappa(t) {
    if (!t) return 0;
    const l = accessibilitaLiveFermata(t.a), d = accessibilitaLiveFermata(t.da);
    if ((l && l.stepFree === false) || (d && d.stepFree === false)) return 240;
    const ids = [fermataIdDi(t.a), fermataIdDi(t.da)].filter(Boolean);
    try {
      if (fermateLiveNonStepFree().some((x) => ids.indexOf(x) >= 0)) return 240;
    } catch (errore) { /* nessun dato live */ }
    return 0;
  }
  // Ricalcola punteggi e rischi di tutte le alternative con i ritardi noti:
  // cambia proposta solo se il vantaggio supera una soglia minima.
  function ricalcolaAlternativeLive(esito, giorno) {
    const opzioni = Array.isArray(routing.opzioni) ? routing.opzioni : [];
    if (opzioni.length < 2 || !TPERRouting || typeof TPERRouting.graduatoria !== 'function') return false;
    const mappa = new Map();
    (esito.tappe || []).forEach((t, i) => {
      const v = liveTappe.valori[i];
      const a = liveTappe.ritardiArrivo[i] != null ? liveTappe.ritardiArrivo[i] : t.ritardoArrivo;
      if (v != null || a != null || t.cancellataLive) {
        mappa.set([t.da, t.linea, t.partenza].join('|'), [v, a, !!t.cancellataLive]);
      }
    });
    if (!mappa.size) return false;
    opzioni.forEach((opt) => {
      if (!opt || !Array.isArray(opt.tappe)) return;
      const lista = opt.tappe.map((t) => {
        if (!t) return t;
        const d = opt === esito ? null : mappa.get([t.da, t.linea, t.partenza].join('|'));
        if (d) {
          if (d[0] != null) t.ritardoLive = d[0];
          if (d[1] != null) t.ritardoArrivo = d[1];
          if (d[2]) t.cancellataLive = true;
        }
        if (t.margineAccessibilita == null) t.margineAccessibilita = margineAccessibilitaTappa(t);
        return { tipo: t.tipo, linea: t.linea, da: t.da, a: t.a, arrivo: t.arrivo, partenza: t.partenza,
          ritardoLive: t.ritardoLive, ritardoArrivo: t.ritardoArrivo, ritardoPartenza: t.ritardoPartenza,
          ritardoPrevisto: t.ritardoPrevisto, margineAccessibilita: t.margineAccessibilita,
          distribuzione: distribuzioneTappa(t, giorno) };
      });
      opt.rischi = Intelligenza.rischioCambi(lista);
      opt.punteggio = null;
      if (typeof TPERRouting.punteggio === 'function') TPERRouting.punteggio(opt);
    });
    const nuova = TPERRouting.graduatoria(opzioni, { criterio: criterioPercorso() })[0];
    const attuale = routing.esito;
    if (!nuova || nuova === attuale || routing.avvisoRitardo) return false;
    const P = (e) => (e && e.punteggio) || {};
    const costo = (p) => Number.isFinite(Number(p.costoCombinato)) ? Number(p.costoCombinato)
      : (Number.isFinite(Number(p.tempoTotale)) ? Number(p.tempoTotale) : Infinity);
    const ca = costo(P(attuale)), cn = costo(P(nuova));
    const ta = Number(P(attuale).tempoTotale) || 0, tn = Number(P(nuova).tempoTotale) || 0;
    const soglia = Math.max(45, Math.min(180, ta * 0.03));
    const piuVeloce = ta > 0 && tn > 0 && ta - tn >= 120;
    if (!(ca - cn >= soglia) && !piuVeloce) return false;
    routing.esito = nuova;
    routing.aperto = Math.max(0, opzioni.indexOf(nuova));
    routing.avvisoRitardo = 'Proposta aggiornata: ' +
      (piuVeloce ? 'arriva ' + Math.round((ta - tn) / 60) + ' min prima' : 'costo aggiornato più basso') +
      ' con i dati live.';
    liveTappe.valori = [];
    liveTappe.ritardiArrivo = [];
    liveTappe.chiave = null;
    liveTappe.esito = null;
    renderPercorso();
    disegnaPercorso();
    setTimeout(() => {
      if (routing.stato === 'ok' && routing.esito === nuova) caricaLiveTappe(true);
    }, 0);
    return true;
  }

  function avviaTimerPercorso() {
    if (timerPercorso) return;
    timerPercorso = setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      if (vistaAttiva !== 'percorso') return;
      if (!primaCorsaPercorso()) return;
      caricaLivePercorso(true);
      caricaLiveTappe(true);
    }, 30000);
  }

  /* ------------------------------------------------------------------ *
   * Tempo reale (HelloBus)
   * ------------------------------------------------------------------ */
  function relaysOrdinati() {
    // Il Worker personale è sempre il primo: gestisce solo HelloBus,
    // è veloce e sotto il nostro controllo. Gli altri restano come fallback.
    const elenco = [{
      id: 'worker',
      build: (url) => RELAY_WORKER + encodeURIComponent(url)
    }];
    const custom = (leggi(K_PROXY) || '').trim();
    if (custom) {
      elenco.push({
        id: 'custom',
        build: (url) => custom.indexOf('{url}') !== -1 ? custom.replace('{url}', encodeURIComponent(url)) : custom + url
      });
    }
    const standard = [
      { id: 'corsfix', build: (url) => 'https://proxy.corsfix.com/?' + url },
      { id: 'allorigins', build: (url) => RELAY_PREDEFINITO + encodeURIComponent(url) },
      { id: 'diretta', build: (url) => url }
    ];
    const preferito = leggi(K_RELAY);
    const ordine = standard.filter((r) => r.id === preferito).concat(standard.filter((r) => r.id !== preferito));
    return elenco.concat(ordine);
  }

  async function fetchTesto(url, ms, segnale) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), ms);
    const annulla = () => controller.abort();
    if (segnale) segnale.addEventListener('abort', annulla, { once: true });
    try {
      const risposta = await fetch(url, { signal: controller.signal, cache: 'no-store' });
      Tempo.aggiornaDaRisposta(risposta);
      if (!risposta.ok) throw new Error('HTTP ' + risposta.status);
      let testo = await risposta.text();
      if (testo.trim().charAt(0) === '{') {
        try {
          const json = JSON.parse(testo);
          if (typeof json.contents === 'string') testo = json.contents;
        } catch (e) { /* non era JSON */ }
      }
      return testo;
    } finally {
      clearTimeout(timeoutId);
      if (segnale) segnale.removeEventListener('abort', annulla);
    }
  }

  async function queryHellobus(fermataId, linea, segnale) {
    const target = HELLOBUS + '?fermata=' + encodeURIComponent(fermataId) +
      '&linea=' + encodeURIComponent(linea) + '&oraHHMM=';
    const relays = relaysOrdinati();
    let ultimoErrore = null;
    for (const relay of relays) {
      if (segnale && segnale.aborted) throw new Error('annullato');
      try {
        const inizio = Date.now();
        const testo = await fetchTesto(relay.build(target), 9000, segnale);
        if (/TperHellobus:|HellobusHelp:/i.test(testo)) {
          if (relay.id !== 'diretta') scrivi(K_RELAY, relay.id);
          diagnostica.relay = relay.id;
          diagnostica.ms = Date.now() - inizio;
          diagnostica.ts = Date.now();
          return testo;
        }
        ultimoErrore = new Error('Risposta non riconosciuta');
      } catch (errore) {
        ultimoErrore = errore;
      }
    }
    throw ultimoErrore || new Error('Rete non disponibile');
  }

  function minutiA(ora) {
    // Orario circolare in Europe/Rome: 23:58 visto alle 00:10 è un bus passato
    // da 12 minuti, non uno in arrivo tra 1428.
    return Tempo.minutiVerso(ora);
  }

  function parseHellobus(testo) {
    // Il parser è puro e vive in hellobus.js: qui resta solo il ponte, così
    // il dato «pedana» ha una sola definizione (true / false / null).
    if (Hellobus && typeof Hellobus.parse === 'function') return Hellobus.parse(testo);
    return [];
  }

  function fermataLive() {
    const scelta = live.fermata || sel[stopLiveRuolo] || sel.partenza || sel.destinazione || null;
    if (!scelta || !eIndirizzo(scelta)) return scelta;
    // Per un indirizzo il tempo reale si chiede alla palina più vicina.
    const vicina = fermateVicine(scelta.lat, scelta.lon, 1)[0];
    if (!vicina) return null;
    return Object.assign({}, vicina, {
      indirizzo: scelta.indirizzo || scelta.nome
    });
  }

  function lineeDaInterrogare(fermata) {
    // Tutte le linee attive della fermata, con priorità a chi ha una corsa
    // vicina: le fermate grandi non aspettano tutte le linee prima di mostrare
    // le prime. A parità di attesa resta l'ordine numerico leggibile.
    const linee = lineaDi(fermata)
      .filter((l) => /^[A-Za-z0-9]{1,4}$/.test(l));
    const prossima = new Map();
    let partenze = [];
    try { partenze = partenzeDelGiorno(fermata) || []; } catch (errore) { partenze = []; }
    const adesso = Tempo.secondiGiorno();
    partenze.forEach((p) => {
      const nome = String(p && p.linea || '');
      if (!nome) return;
      const scarto = ((Number(p.orario) - adesso + 43200 + 86400) % 86400) - 43200;
      if (scarto < -60) return;
      if (!prossima.has(nome) || scarto < prossima.get(nome)) prossima.set(nome, scarto);
    });
    return linee.sort((a, b) => {
      const pa = prossima.has(a) ? prossima.get(a) : 999999;
      const pb = prossima.has(b) ? prossima.get(b) : 999999;
      if (pa !== pb) return pa - pb;
      const na = /^\d+$/.test(a) ? 0 : 1;
      const nb = /^\d+$/.test(b) ? 0 : 1;
      return na - nb || a.localeCompare(b, 'it', { numeric: true });
    });
  }

  // Un piccolo pool di richieste parallele: le fermate grandi possono avere
  // decine di linee e un Promise.all unico le manderebbe tutte insieme al
  // relay. L'ordine del risultato resta quello delle linee.
  async function inBlocchi(elementi, quanti, compito) {
    const risultato = new Array(elementi.length);
    let prossimo = 0;
    async function operaio() {
      while (prossimo < elementi.length) {
        const indice = prossimo;
        prossimo += 1;
        try {
          risultato[indice] = await compito(elementi[indice], indice);
        } catch (errore) {
          risultato[indice] = null;
        }
      }
    }
    const operai = [];
    for (let i = 0; i < Math.min(quanti, elementi.length); i += 1) operai.push(operaio());
    await Promise.all(operai);
    return risultato;
  }

  // Il dataset lega le linee al codice palina: alcuni nodi "hub" (la Stazione
  // Centrale 500135, per esempio) non ne hanno, ma il palo accanto nella stessa
  // fermata sì. Senza questo ripiego il tempo reale restava vuoto proprio alle
  // fermate più importanti, con un messaggio che sembrava un guasto dell'app.
  const PALINA_VICINA_MAX = 220;   // metri

  function palinaConLinee(fermata) {
    if (!fermata) return null;
    if (lineeDaInterrogare(fermata).length) return fermata;
    if (fermata.lat == null || fermata.lon == null) return null;
    const candidate = fermateVicine(fermata.lat, fermata.lon, 12, fermata.id)
      .filter((f) => lineeDaInterrogare(f).length);
    for (let i = 0; i < candidate.length; i += 1) {
      const d = distanzaMetri(fermata, candidate[i]);
      if (d <= PALINA_VICINA_MAX) return Object.assign({}, candidate[i], { distacco: Math.round(d) });
    }
    return null;
  }

  const LIVE_CACHE_V = 2;
  const INTERVALLO_LIVE_VICINO = 15000;
  const INTERVALLO_LIVE_LONTANO = 45000;
  let avvisoOrologioMostrato = false;

  function liveCacheKey(palina) {
    return 'tperzc_live_v' + LIVE_CACHE_V + '_' + String(palina.id) + '_' +
      Tempo.giornoServizio() + '_' + Tempo.iso();
  }

  function liveCacheValida(cache, palina) {
    return !!(cache && cache.v === LIVE_CACHE_V && palina &&
      cache.giorno === Tempo.iso() && cache.servizio === Tempo.giornoServizio() &&
      Array.isArray(cache.items) && cache.items.length &&
      Number(cache.ts) > 0 && Tempo.adesso() >= Number(cache.ts) &&
      Tempo.adesso() - Number(cache.ts) < 120000);
  }

  function controllaOrologio() {
    if (!Tempo.orologioSfasato()) return;
    if (avvisoOrologioMostrato) return;
    avvisoOrologioMostrato = true;
    mostraToast(Tempo.descriviSfasamento(), 6000);
  }

  // L'ultimo dato HelloBus salvato per la palina: si usa solo per oggi e per
  // la stessa giornata di servizio. La chiave include versione, giorno e
  // servizio, così a mezzanotte il dato di ieri non viene mai riletto.
  function ultimoLiveSalvato(palina) {
    if (!palina) return null;
    const cache = leggiJSON(liveCacheKey(palina));
    if (!cache || !cache.ts || !Array.isArray(cache.items) || !cache.items.length) return null;
    if (cache.v !== LIVE_CACHE_V) return null;
    if (cache.giorno !== Tempo.iso()) return null;
    if (cache.servizio !== Tempo.giornoServizio()) return null;
    return cache;
  }

  // Se HelloBus non risponde, il pannello non resta vuoto: recupera l'ultimo
  // elenco salvato, ma lo dichiara stantio e non lo spaccia per live.
  function ripristinaUltimoLive(palina) {
    if (live.ts && live.items && live.items.length) return;
    const cache = ultimoLiveSalvato(palina);
    if (!cache) return;
    live.items = cache.items.map((voce) => Object.assign({}, voce, {
      tipo: 'orario', stato: 'stantio', fonte: 'hellobus',
      lettoIl: cache.lettoIl || cache.ts
    }));
    live.ts = cache.ts;
    live.lettoIl = cache.lettoIl || cache.ts;
    live.fonte = 'hellobus';
    live.stantio = true;
  }

  // Tabellone dei treni alla stazione: ViaggiaTreno (tramite Worker) solo per
  // oggi. Senza risposta restano gli orari programmati del dataset.
  function caricaTreniStazione(fermata) {
    if (!fermata || giornoMappa() !== oggiISO()) return;
    if (typeof TreniStazione === 'undefined' || typeof TreniStazione.perFermata !== 'function') return;
    TreniStazione.perFermata(fermata.id).then((treni) => {
      if (!treni) return;
      if (vistaAttiva !== 'orari' || !fermataLive()) return;
      if (String(fermataLive().id) !== String(fermata.id)) return;
      renderLive();
    }).catch(() => { /* restano gli orari programmati */ });
  }

  async function caricaLive(forza) {
    const fermataIniziale = fermataLive();
    caricaTreniStazione(fermataIniziale);
    const fermata = fermataIniziale;
    // Gli orari servono a sapere quali linee passano davvero: senza, una
    // fermata usa il solo dataset ufficiale e può perdere una linea attiva
    // come N5. Il caricamento, se finisce dopo, richiama questa funzione.
    preparaLinee();
    if (!fermata) {
      live.stato = 'nessuna-fermata';
      live.avviso = '';
      renderLive();
      return;
    }
    const palina = palinaConLinee(fermata);
    // Fermata e palina coincidono quasi sempre; quando non succede va detto,
    // altrimenti sembra che l'app mostri i bus sbagliati.
    live.avviso = palina && palina.id !== fermata.id
      ? 'La palina ' + (fermata.palina || fermata.id) + ' non ha linee bus nel dataset: uso la fermata più vicina (' + palina.nome + ', ' + palina.distacco + ' m).'
      : '';
    if (!palina) {
      live.stato = 'senza-linee';
      live.items = [];
      renderLive();
      return;
    }
    preparaVariantiBusOne(palina);
    const chiaveCache = liveCacheKey(palina);
    if (!forza) {
      const cache = leggiJSON(chiaveCache);
      if (liveCacheValida(cache, palina)) {
        live.items = cache.items;
        live.ts = cache.ts;
        live.lettoIl = cache.lettoIl || cache.ts;
        live.fonte = 'hellobus';
        live.stato = 'ok';
        live.stantio = false;
      }
    }
    if (liveAbort) liveAbort.abort();
    liveAbort = new AbortController();
    const segnale = liveAbort.signal;
    live.caricamento = true;
    live.errore = null;
    live.stantio = false;
    live.parziale = false;
    if (live.stato !== 'ok') live.stato = 'caricamento';
    renderLive();

    const linee = lineeDaInterrogare(palina);
    const raccolti = [];
    let risposteOk = 0;
    let nonGestite = 0;
    let ultimaPubblicazione = 0;
    const lettoIlStimato = Tempo.adesso();
    let scaduto = false;
    const uniciRaccolti = () => {
      const visti = new Set();
      const unici = [];
      raccolti.forEach((arrivo) => {
        const chiave = arrivo.linea + '|' + arrivo.ora;
        if (visti.has(chiave)) return;
        visti.add(chiave);
        unici.push(arrivo);
      });
      unici.sort((a, b) => a.minuti - b.minuti);
      return unici;
    };
    const pubblica = (parziale) => {
      if (segnale.aborted) return;
      const unici = uniciRaccolti();
      if (!unici.length) return;
      live.items = unici;
      live.ts = Tempo.adesso();
      live.lettoIl = lettoIlStimato;
      live.fonte = 'hellobus';
      live.stato = 'ok';
      live.stantio = false;
      live.parziale = !!parziale;
      if (parziale) live.caricamento = true;
      renderLive();
    };
    // Un relay lento non deve lasciare il pannello su "Cerco i passaggi…" per
    // sempre: prima si aspettava la risposta più lenta di tutte, senza scadenza.
    // I primi risultati vengono pubblicati subito, senza aspettare le altre linee.
    const scadenzaTotale = new Promise((risolvi) => {
      setTimeout(() => { scaduto = true; risolvi(null); }, 15000);
    });
    const lavoro = inBlocchi(linee, 6, async (linea) => {
      const testo = await queryHellobus(palina.id, linea, segnale);
      if (!testo || !/TperHellobus:|HellobusHelp:/i.test(testo)) return '';
      if (/NON GESTITA/i.test(testo)) { nonGestite += 1; return testo; }
      risposteOk += 1;
      parseHellobus(testo).forEach((arrivo) => {
        raccolti.push(Object.assign({}, arrivo, {
          fonte: 'hellobus', lettoIl: lettoIlStimato,
          stato: arrivo.tipo === 'live' ? 'live' : 'programmato'
        }));
      });
      const adessoPubblicazione = Date.now();
      if (!segnale.aborted && raccolti.length &&
          adessoPubblicazione - ultimaPubblicazione >= 180) {
        ultimaPubblicazione = adessoPubblicazione;
        pubblica(true);
      }
      return testo;
    });
    const risposte = await Promise.race([lavoro, scadenzaTotale]);
    if (segnale.aborted) {
      // Se ad abortire è stata una richiesta più recente, quella si occupa
      // dello stato; altrimenti lo spinner resterebbe acceso per sempre.
      if (liveAbort && liveAbort.signal === segnale) {
        live.caricamento = false;
        renderLive();
      }
      return;
    }
    if (!risposte) {
      // Scadenza: se una parte delle linee ha già risposto si mostra quella,
      // dichiarando che il dato è parziale; solo senza risposte è un errore.
      if (raccolti.length && risposteOk > 0) {
        if (liveAbort && liveAbort.signal === segnale) liveAbort.abort();
        live.caricamento = false;
        live.parziale = true;
        pubblica(false);
        live.parziale = true;
        live.caricamento = false;
        live.errore = null;
        renderLive();
        return;
      }
      if (liveAbort && liveAbort.signal === segnale) liveAbort.abort();
      live.caricamento = false;
      live.stato = 'errore';
      live.errore = 'Il servizio HelloBus non ha risposto in tempo.';
      ripristinaUltimoLive(palina);
      if (StatoServizi && registroServizi) {
        StatoServizi.registra(registroServizi, 'hellobus', {
          ok: false,
          stato: 'offline',
          errore: 'timeout',
          quando: Tempo.adesso()
        }, Tempo.adesso());
        aggiornaAvvisoServizi();
      }
      renderLive();
      return;
    }

    live.caricamento = false;
    if (risposteOk === 0 && nonGestite > 0) {
      live.stato = 'non-gestita';
      live.items = [];
      if (StatoServizi && registroServizi) {
        StatoServizi.registra(registroServizi, 'hellobus', {
          ok: false,
          stato: 'degradato',
          errore: 'linea non gestita',
          quando: Tempo.adesso()
        }, Tempo.adesso());
        aggiornaAvvisoServizi();
      }
      renderLive();
      return;
    }
    if (risposteOk === 0) {
      live.stato = 'errore';
      live.errore = 'Non riesco a raggiungere il servizio HelloBus di TPER.';
      ripristinaUltimoLive(palina);
      if (StatoServizi && registroServizi) {
        StatoServizi.registra(registroServizi, 'hellobus', {
          ok: false,
          stato: 'offline',
          errore: 'irraggiungibile',
          quando: Tempo.adesso()
        }, Tempo.adesso());
        aggiornaAvvisoServizi();
      }
      renderLive();
      return;
    }
    const unici = uniciRaccolti();
    // Nessun taglio: a una fermata con molte linee i dati live oltre il
    // dodicesimo arrivo sparivano e la corsa tornava a sembrare solo
    // programmata. L'elenco unisce già tutto e mostra la giornata.
    live.items = unici;
    live.ts = Tempo.adesso();
    live.lettoIl = lettoIlStimato;
    live.fonte = 'hellobus';
    live.stato = 'ok';
    live.stantio = false;
    live.parziale = false;
    if (StatoServizi && registroServizi) {
      StatoServizi.registra(registroServizi, 'hellobus', {
        ok: true,
        latenza: Number(diagnostica.ms) || null,
        quando: live.ts
      }, live.ts);
      aggiornaAvvisoServizi();
    }
    try {
      scrivi(chiaveCache, JSON.stringify({
        v: LIVE_CACHE_V, giorno: Tempo.iso(), servizio: Tempo.giornoServizio(),
        ts: live.ts, lettoIl: live.lettoIl, items: live.items
      }));
    } catch (errore) { /* storage pieno */ }
    controllaOrologio();
    renderLive();
  }

  // Entro 50 minuti conta quanto manca («tra 10 min»): oltre, l'orario esatto
  // dice più di un numero grande che nessuno traduce in partenza.
  const MINUTI_RELATIVI = 50;

  /**
   * Un solo elenco: tempo reale di HelloBus e orari programmati dello stesso
   * giorno, ordinati per quanto manca. Se la stessa corsa compare in entrambe
   * le fonti vince quella con la posizione del bus.
   */
  // Si prepara una volta per fermata e per giorno. BusOne è già in cache per
  // i bus sulla mappa: questa chiamata non aggiunge un download.
  function preparaVariantiBusOne(fermata) {
    if (!fermata || typeof BusOne === 'undefined' || typeof BusOne.prepara !== 'function') return;
    const chiave = String(fermata.id) + '|' + giornoMappa();
    if (variantiBusOne.chiave === chiave && Tempo.adesso() - variantiBusOne.ts < 60000) return;
    variantiBusOne.chiave = chiave;
    variantiBusOne.ts = Tempo.adesso();
    const token = (variantiBusOne.token += 1);
    BusOne.prepara().then((dati) => {
      if (token !== variantiBusOne.token) return;
      if (!dati || !dati.fresco) return;
      const perFermata = new Map();
      ((dati && dati.corse) || []).forEach((corsa) => {
        if (!corsa || corsa.cancellata || !corsa.linea) return;
        const variante = String(corsa.linea).trim().toUpperCase();
        const base = baseLineaMappa(variante);
        if (!base || variante === base) return;
        (corsa.fermate || []).forEach((stop) => {
          if (!stop || stop.cancellata || stop.id == null) return;
          const previsto = stop.arrivoSec != null ? stop.arrivoSec : stop.partenzaSec;
          if (previsto == null) return;
          // BusOne dà l'ora prevista, ritardo compreso. Togliendo il ritardo
          // si torna all'orario di tabella: una corsa in ritardo non viene
          // scambiata per quella successiva.
          const ritardo = stop.ritardo != null ? stop.ritardo : (corsa.ritardo || 0);
          const sec = typeof BusOne.orarioTabella === 'function'
            ? BusOne.orarioTabella(previsto, ritardo)
            : ((previsto - (Number(ritardo) || 0)) % 86400 + 86400) % 86400;
          if (sec == null) return;
          const id = String(stop.id);
          let elenco = perFermata.get(id);
          if (!elenco) { elenco = []; perFermata.set(id, elenco); }
          elenco.push({
            base: base,
            variante: variante,
            sec: sec,
            capolinea: corsa.capolinea == null ? null : String(corsa.capolinea)
          });
        });
      });
      variantiBusOne.perFermata = perFermata;
      if (vistaAttiva === 'orari' && fermataLive() &&
          String(fermataLive().id) === String(fermata.id)) renderLive();
    }).catch(() => { /* senza BusOne restano gli orari base */ });
  }

  function arriviUniti(f) {
    const programmati = [];
    const varianti = f && variantiBusOne.chiave === String(f.id) + '|' + giornoMappa()
      ? variantiBusOne.perFermata.get(String(f.id)) : null;
    if (f && !eIndirizzo(f)) {
      partenzeDelGiorno(f).forEach((partenza) => {
        const capolinea = fermataPerId(partenza.capolineaId);
        // Prima il mapping locale (vale per tutta la giornata), poi BusOne
        // live per le corse che il mapping non ha riconosciuto.
        const daOrario = varianteOrario(partenza);
        const linea = daOrario || (varianti && typeof BusOne !== 'undefined' &&
          typeof BusOne.varianteAllaFermata === 'function'
          ? BusOne.varianteAllaFermata(varianti, {
            linea: partenza.linea,
            targetSec: partenza.orario,
            capolineaId: partenza.capolineaId
          })
          : null) || String(partenza.linea);
        programmati.push({
          linea: linea,
          ora: hhmm(partenza.orario),
          orario: partenza.orario,
          capolineaId: partenza.capolineaId,
          destinazione: capolinea ? nomeFermataBreve(capolinea.nome, capolinea.tipo) : (partenza.capolinea || '')
        });
      });
    }
    const adessoMinuti = Tempo.minutiGiorno();
    if (typeof VistaPercorso.arriviUniti === 'function') {
      const tabellone = f && giornoMappa() === oggiISO() && typeof TreniStazione !== 'undefined' &&
        typeof TreniStazione.unisci === 'function' && typeof TreniStazione.dati === 'function'
        ? TreniStazione.dati(f.id) : null;
      if (!tabellone || !tabellone.length) {
        return VistaPercorso.arriviUniti(live.items || [], programmati, adessoMinuti);
      }
      const esitoTreni = TreniStazione.unisci(programmati, tabellone, adessoMinuti, {
        lettoIl: tabellone.lettoIl || null
      });
      const uniti = VistaPercorso.arriviUniti(live.items || [], esitoTreni.programmati, adessoMinuti);
      return typeof TreniStazione.combina === 'function'
        ? TreniStazione.combina(uniti, esitoTreni.treni)
        : uniti.concat(esitoTreni.treni).sort((a, b) => a.minuti - b.minuti);
    }
    // Modulo vecchio ancora in cache (deploy a metà): si mostra solo il tempo
    // reale, come prima, invece di una schermata vuota.
    return (live.items || [])
      .map((arrivo) => Object.assign({ destinazione: '' }, arrivo, {
        minuti: VistaPercorso.minutiA
          ? VistaPercorso.minutiA(arrivo.ora, adessoMinuti)
          : minutiA(arrivo.ora)
      }))
      .filter((arrivo) => arrivo.minuti >= -1)
      .sort((a, b) => a.minuti - b.minuti);
  }

  // Elenco unico della fermata: tutte le corse che restano nella giornata,
  // tempo reale e orari programmati insieme, ordinati per quanto manca. Righe
  // compatte: ora, badge della linea, destinazione.
  /* ------------------------------------------------------------------ *
   * Segnala un errore
   * ------------------------------------------------------------------ */
  // Due tocchi: fermata, linea, ora, giorno e versione dei dati finiscono già
  // nel corpo della issue GitHub. Senza quei campi chi indaga deve
  // ricostruire il contesto, e la segnalazione spesso non si fa.
  const SEGNALA_REPO = 'https://github.com/SuPeRCoDiNg2012/tper-bus';

  function dataEstesa(iso) {
    const parti = String(iso || '').split('-');
    if (parti.length !== 3 || !parti[0]) return '';
    return parti[2] + '/' + parti[1] + '/' + parti[0];
  }

  function urlSegnalazioneCorsa(opzioni) {
    const o = opzioni || {};
    const fermata = o.fermata || null;
    // Una copia vecchia di utilita.js in cache non deve svuotare la schermata:
    // senza il costruttore semplicemente non c'è il collegamento.
    if (typeof Utilita === 'undefined' || typeof Utilita.urlSegnalazione !== 'function') return '';
    return Utilita.urlSegnalazione({
      repo: SEGNALA_REPO,
      tipo: o.tipo,
      fermata: fermata ? {
        id: fermata.id,
        nome: nomeLuogo(fermata),
        indirizzo: dettaglioFermata(fermata),
        zona: fermata.zona
      } : null,
      linea: o.linea,
      linee: o.linee,
      ora: o.ora,
      giorno: dataEstesa(routing.giorno),
      dati: aggiornato ? dataEstesa(aggiornato) : ''
    });
  }

  // Dopo l'ultima corsa l'elenco non deve restare muto: dice quando torna il
  // primo bus, senza inventare un orario se domani non c'è servizio.
  function fineServizioDati(fermata) {
    if (!fermata || live.stato !== 'ok' || giornoMappa() !== oggiISO() || !mappaAdesso()) return null;
    const adesso = secondiDelGiorno(new Date());
    const oggi = partenzeDelGiorno(fermata);
    if (!oggi.length) return null;
    if (oggi.some((voce) => voce.orario >= adesso)) return null;
    const domani = new Date();
    domani.setHours(12, 0, 0, 0);
    domani.setDate(domani.getDate() + 1);
    const prima = prossimoBusDa(fermata, isoDi(domani), 0);
    return {
      prima: prima ? { orario: hhmm(prima.orario), linea: prima.linea } : null
    };
  }

  // Età leggibile di un istante (per esempio «letto 3 min fa» nei pannelli):
  // minuti per i dati freschi, ore o giorni quando è passato più tempo.
  function etaDato(ts) {
    const istante = Number(ts);
    if (!Number.isFinite(istante) || istante <= 0) return '';
    const minuti = Math.max(0, Math.round((Date.now() - istante) / 60000));
    if (minuti < 1) return 'ora';
    if (minuti < 60) return minuti + ' min fa';
    const ore = Math.floor(minuti / 60);
    if (ore < 24) return ore + ' h fa';
    return Math.floor(ore / 24) + ' g fa';
  }

  // «Riprova» delle schermate che dipendono dalla rete: rifà le richieste e
  // ridisegna lo stato corrente. Se la rete manca, lo dice senza fingere.
  async function riprovaDati(pulsante, tipo) {
    if (pulsante && pulsante.disabled) return;
    if (pulsante) {
      pulsante.disabled = true;
      pulsante.setAttribute('aria-busy', 'true');
    }
    const attese = [];
    if (typeof aggiornaDatiGiornalieri === 'function') attese.push(aggiornaDatiGiornalieri(true, false));
    if (typeof caricaAvvisi === 'function') attese.push(caricaAvvisi(true));
    if (typeof caricaCantieri === 'function') attese.push(caricaCantieri(true));
    if (typeof caricaRivendite === 'function') attese.push(caricaRivendite(true));
    if (typeof caricaZone30 === 'function') attese.push(caricaZone30(true));
    if (typeof caricaTraffico === 'function') attese.push(caricaTraffico(true));
    if ((tipo === 'live' || vistaAttiva === 'orari') && typeof caricaLive === 'function' &&
        typeof fermataLive === 'function' && fermataLive()) {
      attese.push(caricaLive(true));
    }
    if (typeof caricaDeviazioniSottofondo === 'function') caricaDeviazioniSottofondo(true);
    try {
      await Promise.allSettled(attese);
    } finally {
      if (pulsante && pulsante.isConnected) {
        pulsante.disabled = false;
        pulsante.removeAttribute('aria-busy');
      }
    }
    aggiornaBarra();
    if (vistaAttiva === 'percorso') {
      if (sel.partenza && sel.destinazione && routing.stato === 'ok') {
        routing.chiave = null;
        calcolaPercorso();
      } else {
        renderPercorso();
      }
    } else if (vistaAttiva === 'orari') {
      renderLive();
    } else if (vistaAttiva === 'linea') {
      renderLinea();
    }
    const offline = typeof navigator.onLine === 'boolean' && !navigator.onLine;
    mostraToast(offline ? 'Ancora offline: riprovo appena torna la rete' : 'Ho riprovato ad aggiornare i dati');
  }

  function arriviDati() {
    const fermata = fermataLive();
    let uniti = arriviUniti(fermata);
    // Chip e filtro usano la linea base, come la deduplica: 13 e 13A sono la
    // stessa corsa, quindi una chip sola e un filtro che le tiene entrambe.
    const lineeArrivi = typeof VistaPercorso.lineeElenco === 'function'
      ? VistaPercorso.lineeElenco(uniti)
      : Array.from(new Set(uniti.map((voce) => String(voce.linea)))).sort();
    const perBase = new Map();
    lineeDellaFermata(fermata).forEach((voce) => {
      // Un servizio speciale non ha arrivi oggi: resta nel tab Linee, non nel filtro.
      if (servizioSpecialePerNome(voce.nome)) return;
      perBase.set(voce.base, infoLineaFermata(fermata, voce.base));
    });
    lineeArrivi.forEach((nome) => {
      const base = baseLineaMappa(nome);
      if (!perBase.has(base)) perBase.set(base, infoLineaFermata(fermata, base));
    });
    const linee = Array.from(perBase.keys()).sort((a, b) => {
      const ia = perBase.get(a);
      const ib = perBase.get(b);
      if (ia && ib && ia.attiva !== ib.attiva) return ia.attiva ? -1 : 1;
      return 0;
    });
    if (orariGiorno.linea && linee.indexOf(orariGiorno.linea) < 0) orariGiorno.linea = null;
    if (orariGiorno.linea) {
      uniti = typeof VistaPercorso.filtraLinea === 'function'
        ? VistaPercorso.filtraLinea(uniti, orariGiorno.linea)
        : uniti.filter((voce) => baseLineaMappa(voce.linea) === orariGiorno.linea);
    }
    // Il filtro pedana si applica dopo quello della linea. Non è attivo di
    // default: le corse con dato sconosciuto restano visibili.
    const conPedana = uniti.some((voce) => voce.pedana === true);
    uniti = typeof VistaPercorso.filtraPedana === 'function'
      ? VistaPercorso.filtraPedana(uniti, orariGiorno.pedana)
      : (orariGiorno.pedana ? uniti.filter((voce) => voce.pedana === true) : uniti);
    const filtro = {
      chips: linee.length > 1
        ? [{ valore: '', testo: 'Tutte', attivo: (orariGiorno.linea || '') === '' }].concat(linee.map((base) => {
          const info = perBase.get(base);
          const colore = info && info.colore ? info.colore[0] : null;
          return {
            valore: base,
            testo: etichettaLinea(base, info && info.tipo),
            colore,
            testoColore: colore && typeof Utilita !== 'undefined' && Utilita.testoSuColore
              ? Utilita.testoSuColore(colore, '#fff') : '#fff',
            attivo: (orariGiorno.linea || '') === base,
            attiva: info ? info.attiva : true
          };
        }))
        : null,
      mostraPedana: !!(conPedana || orariGiorno.pedana),
      pedanaAttiva: !!orariGiorno.pedana,
      linea: orariGiorno.linea || ''
    };
    if (!uniti.length && (live.caricamento || live.stato === 'idle')) {
      return { tipo: 'loading', filtro };
    }
    if (!uniti.length) {
      if (orariGiorno.pedana) return { tipo: 'vuotoPedana', filtro };
      const fine = orariGiorno.linea ? null : fineServizioDati(fermata);
      if (!filtro.chips && !filtro.mostraPedana && !filtro.linea && !fine) {
        return { tipo: 'nulla', filtro };
      }
      return { tipo: 'vuoto', filtro, fineServizio: fine };
    }
    const oggi = giornoMappa() === oggiISO();
    const dataVista = dataDaGiorno(giornoMappa()) || new Date();
    const giornoSettimana = dataVista.getDay();
    const coperte = new Set(uniti.filter((voce) => voce.tipo === 'live')
      .map((voce) => baseLineaMappa(voce.linea)));
    const cacheStime = new Map();
    // Intervallo solo quando c'è uno storico sufficiente: una corsa senza
    // osservazioni resta un orario, non un numero inventato.
    const intervalloDi = (arrivo, base) => {
      if (!oggi || arrivo.tipo === 'live' || arrivo.minuti > 30) return null;
      if (typeof Intelligenza === 'undefined' || !Intelligenza.statisticheLinea) return null;
      const oraBand = parseInt(String(arrivo.ora).slice(0, 2), 10);
      if (!isFinite(oraBand)) return null;
      const chiave = arrivo.linea + '|' + oraBand;
      let stats = cacheStime.get(chiave);
      if (stats === undefined) {
        stats = Intelligenza.statisticheLinea(storicoRitardi(), arrivo.linea, giornoSettimana, oraBand);
        cacheStime.set(chiave, stats);
      }
      const minimo = Intelligenza.SOGLIE && Intelligenza.SOGLIE.OSSERVAZIONI_MINIME
        ? Intelligenza.SOGLIE.OSSERVAZIONI_MINIME : 5;
      if (!stats || stats.n < minimo || stats.mediana == null) return null;
      const centro = arrivo.minuti + Number(stats.mediana) / 60;
      const larghezza = Math.min(20, Math.max(1, Number(stats.mad || 120) / 60));
      const basso = Math.max(0, Math.round(centro - larghezza));
      const alto = Math.max(basso + 1, Math.round(centro + larghezza));
      if (basso > MINUTI_RELATIVI || alto - basso < 2) return null;
      return { basso: basso, alto: alto, confidence: stats.affidabilita, n: stats.n };
    };
    // Un solo elenco: la prima riga è già il prossimo bus, senza una card
    // che ripete gli stessi dati.
    const righe = uniti.map((arrivo, indiceRiga) => {
      // Relativo solo per le corse vicine e solo se si guarda oggi: «tra 50
      // min» riferito a un altro giorno non vuol dire niente.
      const relativo = oggi && arrivo.minuti <= MINUTI_RELATIVI;
      const base = baseLineaMappa(arrivo.linea);
      const intervallo = intervalloDi(arrivo, base);
      const finestra = intervallo ? [intervallo.basso, intervallo.alto] : null;
      const vivoElenco = arrivo.tipo === 'live' && !arrivo.cancellato;
      const nonVisto = oggi && !vivoElenco && arrivo.minuti >= 0 &&
        arrivo.minuti <= 2 && coperte.has(base);
      arrivo.window = finestra;
      arrivo.lastSeen = (arrivo.lettoIl != null ? arrivo.lettoIl : null) ||
        (vivoElenco ? (live.lettoIl || live.ts || null) : null);
      const etaArrivo = vivoElenco && arrivo.lastSeen
        ? Math.max(0, (Tempo.adesso() - Number(arrivo.lastSeen)) / 1000) : 0;
      arrivo.confidence = vivoElenco
        ? Intelligenza.confidenzaLive({
          leadSecondi: Math.max(0, Number(arrivo.minuti) || 0) * 60,
          etaSecondi: etaArrivo
        })
        : (arrivo.cancellato ? 1 : (intervallo ? intervallo.confidence : null));
      arrivo.source = arrivo.cancellato ? 'soppresso'
        : (vivoElenco ? (arrivo.fonte === 'viaggiatreno' ? 'viaggiatreno' : 'live')
          : (intervallo ? 'storico' : 'orario'));
      const tempo = relativo
        ? (finestra
          ? { tipo: 'finestra', basso: finestra[0], alto: finestra[1] }
          : (arrivo.minuti <= 0 ? { tipo: 'ora' } : { tipo: 'min', minuti: Math.max(1, arrivo.minuti) }))
        : { tipo: 'alle', ora: arrivo.ora };
      const coloreArrivo = coloreLinea(arrivo.linea);
      const stileBadge = coloreArrivo
        ? { background: coloreArrivo[0], color: Utilita.testoSuColore(coloreArrivo[0], coloreArrivo[1]) }
        : null;
      const attivo = !!(live.avvisa && live.avvisa.linea === arrivo.linea && live.avvisa.ora === arrivo.ora);
      // La riga dice solo tre cose: linea, quanto manca, direzione. L'avviso a
      // due minuti resta un'icona senza testo; numero del bus, orario e
      // ripetizioni della direzione non aggiungono niente.
      const quandoBase = relativo
        ? (arrivo.minuti <= 0
          ? 'in arrivo adesso'
          : 'tra ' + Math.max(1, arrivo.minuti) +
            (arrivo.minuti === 1 ? ' minuto' : ' minuti'))
        : 'alle ' + arrivo.ora;
      const quando = (finestra
        ? (finestra[0] <= 0
          ? 'entro ' + finestra[1] + (finestra[1] === 1 ? ' minuto' : ' minuti')
          : 'tra ' + finestra[0] + ' e ' + finestra[1] +
            (finestra[1] === 1 ? ' minuto' : ' minuti'))
        : quandoBase) + (nonVisto ? ', non ancora visto' : '');
      const pedana = arrivo.pedana === true;
      const infoBase = perBase.get(base);
      const direzioni = infoBase && infoBase.direzioni ? infoBase.direzioni : [];
      // HelloBus a volte non manda la destinazione. La direzione della linea
      // resta comunque quella del tabellone della fermata: meglio il nome del
      // capolinea che una riga vuota.
      const direzione = direzioni.filter((voce) => voce.nome === arrivo.destinazione)[0] ||
        direzioni.filter((voce) => voce.prossima && voce.prossima.orario === arrivo.orario)[0] ||
        direzioni[0] || null;
      const meta = arrivo.destinazione || (direzione ? direzione.nome : '');
      const cancellato = !!arrivo.cancellato;
      const vivo = arrivo.tipo === 'live' && !cancellato;
      let trafficoArrivo = null;
      if (oggi && relativo && !cancellato && arrivo.minuti >= 0 && arrivo.minuti <= 30 &&
          fermata && fermata.lat != null && fermata.lon != null && Traffico && trafficoStato.dati) {
        try {
          const quandoArrivo = new Date(Tempo.adesso() + Math.max(0, Number(arrivo.minuti) || 0) * 60000);
          const indiceTraffico = Traffico.indice(trafficoStato.dati, quandoArrivo,
            { lat: fermata.lat, lon: fermata.lon });
          const livelloTraffico = Traffico.livello(indiceTraffico);
          if (indiceTraffico != null && livelloTraffico.chiave !== 'scorrevole') {
            trafficoArrivo = {
              chiave: livelloTraffico.chiave,
              etichetta: livelloTraffico.etichetta,
              indice: indiceTraffico
            };
          }
        } catch (errore) { trafficoArrivo = null; }
      }
      return {
        indice: indiceRiga,
        linea: arrivo.linea,
        treno: !!(infoBase && (infoBase.tipo === 1 || infoBase.tipo === 2)),
        stileBadge,
        pedana,
        bus: arrivo.bus != null ? String(arrivo.bus) : '',
        mezzo: cancellato ? null : mezzoDaMatricola(arrivo.bus, null),
        primario: indiceRiga === 0,
        direzioneId: direzione ? String(direzione.id == null ? '' : direzione.id) : '',
        ora: arrivo.ora,
        live: vivo,
        cancellato,
        finestra,
        confidence: arrivo.confidence,
        lastSeen: arrivo.lastSeen,
        source: arrivo.source,
        metaTitle: arrivo.destinazione || '',
        destinazioneMostrata: cancellato ? ('Soppresso · ' + meta) : meta,
        ariaLabel: 'Linea ' + arrivo.linea + ', ' + quando +
          ', ' + (cancellato ? 'corsa soppressa' : (vivo ? 'tempo reale' : 'orario previsto')) +
          (meta ? ', direzione ' + meta : '') +
          (pedana ? ', con pedana' : '') +
          (trafficoArrivo ? ', ' + trafficoArrivo.etichetta.toLowerCase() : ''),
        traffico: trafficoArrivo,
        tempo,
        intervalloN: intervallo ? intervallo.n : null,
        avviso: (indiceRiga === 0 || attivo)
          ? { attivo, linea: arrivo.linea, ora: arrivo.ora }
          : null
      };
    });
    return { tipo: 'lista', filtro, righe };
  }

  /* ------------------------------------------------------------------ *
   * Orari programmati della giornata (GTFS)
   * ------------------------------------------------------------------ */
  const orariGiorno = { chiave: null, elenco: [], linea: null, pedana: false };

  // Le varianti BusOne valgono tutto il giorno, non solo per le corse che il
  // feed live sta seguendo. Il file è piccolo e si carica una volta sola.
  let variantiOrari = null;
  let variantiOrariCaricamento = null;
  function caricaVariantiOrari() {
    if (variantiOrariCaricamento) return variantiOrariCaricamento;
    variantiOrariCaricamento = fetch(URL_VARIANTI, { cache: 'default' })
      .then((risposta) => risposta.ok ? risposta.json() : null)
      .then((dati) => {
        // `chiavi` è il formato stabile; `varianti` resta solo per leggere un
        // file vecchio durante un aggiornamento.
        variantiOrari = {
          chiavi: dati && dati.chiavi && typeof dati.chiavi === 'object' ? dati.chiavi : {},
          indici: dati && dati.varianti && typeof dati.varianti === 'object' ? dati.varianti : {}
        };
        if (vistaAttiva === 'orari') renderLive();
        else if (vistaAttiva === 'percorso' && !(sel.partenza && sel.destinazione)) renderPercorso();
        return variantiOrari;
      })
      .catch(() => {
        variantiOrari = { chiavi: {}, indici: {} };
        return variantiOrari;
      });
    return variantiOrariCaricamento;
  }

  function varianteOrario(partenza) {
    if (!partenza) return null;
    if (partenza.variante) return partenza.variante;
    if (!variantiOrari) return null;
    if (partenza.chiave && variantiOrari.chiavi) {
      const stabile = variantiOrari.chiavi[partenza.chiave];
      if (stabile) return stabile;
    }
    // Fallback per un file vecchio, non ancora rigenerato con le chiavi.
    if (partenza.indice != null && variantiOrari.indici) {
      return variantiOrari.indici[String(partenza.indice)] || null;
    }
    return null;
  }

  function partenzeDelGiorno(f) {
    if (!f || eIndirizzo(f)) return [];
    if (typeof TPERRouting === 'undefined' || !TPERRouting.partenzeFermata) return [];
    const chiave = f.id + '|' + giornoMappa();
    if (orariGiorno.chiave === chiave) return orariGiorno.elenco;
    // Una risposta vuota può voler dire "orari non ancora caricati": metterla
    // in cache lascerebbe la giornata vuota per tutta la sessione.
    let elenco = [];
    try {
      elenco = TPERRouting.partenzeFermata(f.id, dataDaGiornoEOra(giornoMappa(), '12:00')) || [];
    } catch (errore) { elenco = []; }
    if (!elenco.length) return elenco;
    orariGiorno.chiave = chiave;
    orariGiorno.elenco = elenco;
    return elenco;
  }


  // Il filtro per linea ridisegna solo l'elenco unico: nessuna nuova chiamata
  // a HelloBus e nessun disegno sulla mappa.
  function filtraOrariLinea(valore) {
    const base = valore ? baseLineaMappa(valore) : null;
    // Lo stesso chip due volte ripristina tutte le linee.
    const nuovo = base && orariGiorno.linea !== base ? base : null;
    orariGiorno.linea = nuovo;
    renderLive();
  }

  function rigaServizioDati(fermata, servizio) {
    const corsa = ServiziSpeciali.corsaPrincipale(servizio);
    const data = ServiziSpeciali.dataBreve(corsa);
    const orario = ServiziSpeciali.orario(corsa);
    const nota = (corsa && corsa.note) ? ' · ' + corsa.note : '';
    const coloreServizio = servizio.color || '#0B6B3A';
    return {
      nome: servizio.name,
      fermataId: String(fermata.id),
      direzioneId: servizio.destinationStop ? String(servizio.destinationStop.id) : '',
      orario,
      classi: 'badge-linea linea-badge servizio-badge' +
        (servizio.id === 'santa-express' ? ' santa-badge' : ''),
      stile: { '--servizio-colore': coloreServizio, color: Utilita.testoSuColore(coloreServizio, '#FFFFFF') },
      lettera: ServiziSpeciali.badge(servizio),
      destinazione: servizio.destination ? '→ ' + servizio.destination : servizio.name,
      small: data + nota
    };
  }

  function lineeFermataDati(fermata) {
    const speciali = serviziAllaFermata(fermata).map((servizio) => rigaServizioDati(fermata, servizio));
    const linee = lineeDellaFermata(fermata).filter((voce) => !servizioSpecialePerNome(voce.nome));
    if (!linee.length && !speciali.length) return { vuoto: true, speciali: [], normali: [] };
    return {
      vuoto: false,
      speciali,
      normali: linee.map((voce) => {
        const info = infoLineaFermata(fermata, voce.base);
        const colore = coloreLinea(voce.nome);
        const stile = colore
          ? { background: colore[0], color: Utilita.testoSuColore(colore[0], colore[1]) }
          : null;
        const direzione = info && info.direzioni.length
          ? (info.prossima
            ? info.direzioni.filter((voceDirezione) => String(voceDirezione.id) === String(info.prossima.capolineaId))[0] || info.direzioni[0]
            : info.direzioni[0])
          : null;
        const capolinea = direzione ? direzione.nome : '';
        const quando = info && info.attesa != null
          ? (info.attesa <= 0 ? 'in arrivo' : info.attesa + ' min')
          : 'orario non disponibile';
        return {
          nome: voce.nome,
          fermataId: String(fermata.id),
          direzioneId: direzione ? String(direzione.id == null ? '' : direzione.id) : '',
          orario: info && info.prossima ? hhmm(info.prossima.orario) : '',
          stile,
          testo: capolinea ? '→ ' + capolinea : voce.nome,
          quando
        };
      })
    };
  }

  // Vista orari: arrivi della fermata scelta, aggiornati ogni 30 secondi.
  /* --- Palina: schermo sempre acceso -------------------------------- */
  // In fermata il telefono sta in mano con gli arrivi aperti: la Wake Lock API
  // evita che lo schermo si spenga mentre si aspetta il bus.
  const K_SCHERMO = 'tperzc_schermo_v1';
  let schermoSempre = false;   // wake lock attivo adesso, non la preferenza
  let sentinellaSchermo = null;

  async function chiediSchermo() {
    if (!('wakeLock' in navigator)) return false;
    try {
      sentinellaSchermo = await navigator.wakeLock.request('screen');
      sentinellaSchermo.addEventListener('release', () => { sentinellaSchermo = null; });
      return true;
    } catch (errore) {
      sentinellaSchermo = null;
      return false;
    }
  }

  function rilasciaSchermo() {
    schermoSempre = false;
    if (!sentinellaSchermo) return;
    const sentinella = sentinellaSchermo;
    sentinellaSchermo = null;
    try { sentinella.release(); } catch (errore) { /* già rilasciata dal browser */ }
  }

  // Preferenza, non un pulsante da premere ogni volta in fermata: chi la
  // accende la ritrova su ogni vista orari.
  function schermoPreferito() {
    return leggi(K_SCHERMO) === '1';
  }

  function aggiornaSchermoToggle() {
    const riga = $('menu-schermo');
    if (!riga) return;
    riga.checked = schermoPreferito();
    aggiornaShell({ menu: { schermoVisibile: typeof navigator !== 'undefined' && 'wakeLock' in navigator } });
  }

  async function impostaSchermo(attivo) {
    if (attivo && !('wakeLock' in navigator)) {
      mostraToast('Schermo non disponibile.');
      aggiornaSchermoToggle();
      return;
    }
    scrivi(K_SCHERMO, attivo ? '1' : '');
    aggiornaSchermoToggle();
    if (!attivo) {
      rilasciaSchermo();
      mostraToast('Schermo libero.');
      return;
    }
    if (vistaAttiva === 'orari') {
      schermoSempre = true;
      const ok = await chiediSchermo();
      if (!ok) schermoSempre = false;
    }
    mostraToast('Schermo acceso.');
  }

  // Il browser toglie il wake lock quando la pagina va in background: al
  // ritorno si richiede da soli, senza un altro tocco.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && schermoSempre && !sentinellaSchermo) chiediSchermo();
  });

  function renderLive() {
    const box = $('vista-orari');
    if (!box) return;
    const fermata = fermataLive();
    // Il filtro per linea vale per la fermata e il giorno che si stanno
    // guardando: cambiando l'uno o l'altro si riparte da «Tutte». La chiave
    // della cache è fermata|giorno, quindi basta confrontarla.
    const chiaveVista = fermata ? fermata.id + '|' + giornoMappa() : null;
    if (orariGiorno.chiave && chiaveVista && orariGiorno.chiave !== chiaveVista) {
      orariGiorno.linea = null;
      orariGiorno.pedana = false;
    }
    if (fermata && live.stopId !== fermata.id) {
      live.stopId = fermata.id;
      live.items = [];
      live.ts = 0;
      live.stato = 'idle';
      live.avviso = '';
      live.avvisa = null;
      orariGiorno.linea = null;
      orariGiorno.pedana = false;
      diagnostica.salute = null;
    }
    const ruoloFermata = fermata ? (sel.partenza ? 'destinazione' : 'partenza') : null;
    const etichettaRuolo = ruoloFermata === 'partenza' ? 'Imposta come partenza'
      : 'Imposta come destinazione';
    const testoRuolo = ruoloFermata === 'partenza' ? 'Partenza' : 'Arrivo';
    let santaNota = '';
    // Le due azioni della fermata stanno in testa come piccoli pulsanti:
    // icona e parola su sfondo chiaro, senza rubare spazio al prossimo bus.
    if (fermata) {
      const servizioQui = serviziAttivi().filter((voce) =>
        voce.destinationStop && voce.destinationStop.id === fermata.id)[0];
      if (servizioQui) {
        const corsa = ServiziSpeciali.corsaPrincipale(servizioQui);
        santaNota = 'Unico collegamento: ' + servizioQui.name +
          ', il ' + ServiziSpeciali.dataBreve(corsa) + ' alle ' +
          ServiziSpeciali.orario(corsa) + ' da ' + (servizioQui.origin || 'Piazza Maggiore') + '.';
      }
    }
    const testa = {
      fermata: !!fermata,
      id: fermata ? String(fermata.id) : '',
      nome: fermata ? nomeLuogo(fermata) : '',
      riferimento: fermata ? riferimentoFermata(fermata) : '',
      ruolo: ruoloFermata,
      etichettaRuolo,
      testoRuolo,
      caricamento: !!live.caricamento,
      santaNota,
      orologioNota: Tempo.descriviSfasamento() || ''
    };
    let dati = null;
    if (fermata) {
      caricaAmbiente(fermata);
      let avvisoAttivo = null;
      if (live.avvisa) {
        const vicino = live.items.filter((a) => a.linea === live.avvisa.linea && a.ora === live.avvisa.ora)[0];
        const quanti = vicino ? minutiA(vicino.ora) : null;
        avvisoAttivo = quanti != null && quanti <= 2
          ? 'Bus ' + live.avvisa.linea + ' a ' + Math.max(0, quanti) + ' min'
          : 'Avviso: ' + live.avvisa.linea + ' alle ' + live.avvisa.ora;
      }
      dati = {
        avvisoAttivo,
        arrivi: arriviDati(),
        linee: lineeFermataDati(fermata),
        ambiente: ambientePropsFermata(fermata),
        rivendite: rivenditeVicineDati(fermata),
        cantieri: cantieriViciniDati(fermata)
      };
    }
    window.Interfaccia.monta(box, 'VistaOrari', { testa, dati });
    if (vistaAttiva === 'orari' && fermata) aggiornaBusMappa(fermata);
    aggiornaBannerAvvisi();
  }

  function intervalloLive() {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
      return INTERVALLO_LIVE_LONTANO * 2;
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return INTERVALLO_LIVE_LONTANO;
    const items = live.items || [];
    let vicino = false;
    items.forEach((arrivo) => {
      if (arrivo.cancellato || arrivo.tipo === 'stantio') return;
      const m = minutiA(arrivo.ora);
      if (m >= -1 && m <= 5) vicino = true;
    });
    return vicino ? INTERVALLO_LIVE_VICINO : INTERVALLO_LIVE;
  }
  function avviaTimerLive() {
    fermaTimerLive();
    const giro = () => {
      timerLive = null;
      if (vistaAttiva !== 'orari') return;
      const visibile = typeof document === 'undefined' || document.visibilityState !== 'hidden';
      const online = typeof navigator === 'undefined' || navigator.onLine !== false;
      if (visibile && online && !live.caricamento && mappaAdesso()) caricaLive(true);
      avviaTimerLive();
    };
    timerLive = setTimeout(giro, intervalloLive());
  }
  function fermaTimerLive() {
    if (timerLive) { clearTimeout(timerLive); timerLive = null; }
  }

  /* ------------------------------------------------------------------ *
   * Posizione dei bus sulla mappa
   * ------------------------------------------------------------------ */
  // HelloBus dice quando passa il bus, non dove sia: la posizione si ricava
  // dall'orario della corsa lungo il suo tracciato. BusOne pubblica anche le
  // posizioni GPS dei mezzi TPER: quando una corsa BusOne coincide con quella
  // TPER per linea, fermata, orario e capolinea, il marker usa il GPS vero.
  // Senza incrocio resta la stima, dichiarata come tale; se BusOne ha solo il
  // ritardo, la stima parte da quell'orario invece che dall'orario teorico.
  function rimuoviMarkerBus() {
    busMappa.marker.forEach((m) => { try { m.remove(); } catch (errore) { /* già via */ } });
    busMappa.marker = [];
    busMappa.elementi = [];
  }

  function misuraEtichettaBus(tag) {
    if (!tag) return { larghezza: 80, altezza: 21, larghezzaCompatta: 80, altezzaCompatta: 21 };
    const testo = tag.textContent || '';
    const stimaW = Math.min(160, Math.max(36, testo.length * 6.2 + 12));
    const stimaH = tag.querySelector('.bus-mappa-dest') ? 33 : 21;
    return {
      larghezza: stimaW,
      altezza: stimaH,
      larghezzaCompatta: Math.min(stimaW, 90),
      altezzaCompatta: 21
    };
  }

  // Marker vicini alla fermata: li distribuisce e sposta le etichette sui lati
  // liberi, così non si accavallano quando si aggiorna la mappa o cambia lo zoom.
  function disponiMarkerBus() {
    if (!mappa || typeof mappa.project !== 'function' || !busMappa.elementi.length) return;
    if (typeof Utilita === 'undefined' || typeof Utilita.disponiBus !== 'function') return;
    const punti = busMappa.elementi.map((voce) => {
      const proiettato = mappa.project([voce.punto.lon, voce.punto.lat]);
      const tag = voce.contenitore ? voce.contenitore.querySelector('.bus-mappa-tag') : null;
      const misura = misuraEtichettaBus(tag);
      return {
        x: proiettato.x,
        y: proiettato.y,
        larghezza: misura.larghezza,
        altezza: misura.altezza,
        larghezzaCompatta: misura.larghezzaCompatta,
        altezzaCompatta: misura.altezzaCompatta
      };
    });
    const contenitore = mappa.getContainer ? mappa.getContainer() : null;
    const esito = Utilita.disponiBus(punti, {
      larghezza: (contenitore && contenitore.clientWidth) || window.innerWidth,
      altezza: (contenitore && contenitore.clientHeight) || window.innerHeight
    });
    busMappa.elementi.forEach((voce, indice) => {
      const posizione = esito[indice] || { dx: 0, dy: 0, lato: 'sopra', compatta: false };
      if (voce.marker && typeof voce.marker.setOffset === 'function') {
        voce.marker.setOffset([posizione.dx - 15, posizione.dy - 15]);
      }
      window.Interfaccia.monta(voce.contenitore, 'MarkerBus', {
        ...voce.props,
        lato: posizione.lato,
        compatta: !!posizione.compatta
      });
    });
  }

  function pulisciBusMappa() {
    busMappa.token += 1;
    rimuoviMarkerBus();
    busMappa.ultimi = [];
    busMappa.fermata = null;
    busMappa.inquadrata = null;
    busMappa.ts = 0;
  }

  // Tutti i bus della rete: strato separato dai bus di una fermata. Si
  // disegna solo ciò che sta nella mappa, con un tetto, per non coprire le
  // fermate con centinaia di etichette.
  function rimuoviBusTutti() {
    busMappa.tuttiMarker.forEach((m) => { try { m.remove(); } catch (errore) { /* già via */ } });
    busMappa.tuttiMarker = [];
    if (busMappa.tuttiTimer) {
      clearTimeout(busMappa.tuttiTimer);
      busMappa.tuttiTimer = null;
    }
  }

  function aggiornaBtnBusTutti() { /* il pulsante bus in mappa non fa più parte dell'involucro */ }

  function disegnaBusTutti() {
    if (!mappa || typeof maplibregl === 'undefined') return;
    busMappa.tuttiMarker.forEach((m) => { try { m.remove(); } catch (errore) { /* già via */ } });
    busMappa.tuttiMarker = [];
    if (!busMappa.tuttiAttivo || vistaAttiva !== 'percorso' || !livelloMappaAttivo('bus')) return;
    const limiti = typeof mappa.getBounds === 'function' ? mappa.getBounds() : null;
    const margine = 0.015;
    const ovest = limiti ? limiti.getWest() - margine : -180;
    const est = limiti ? limiti.getEast() + margine : 180;
    const sud = limiti ? limiti.getSouth() - margine : -90;
    const nord = limiti ? limiti.getNorth() + margine : 90;
    const visibili = [];
    busMappa.tuttiVeicoli.forEach((veicolo) => {
      if (!veicolo || !veicolo.linea) return;
      if (!Number.isFinite(veicolo.lat) || !Number.isFinite(veicolo.lon)) return;
      if (veicolo.lon < ovest || veicolo.lon > est || veicolo.lat < sud || veicolo.lat > nord) return;
      if (visibili.length < 120) visibili.push(veicolo);
    });
    // Fino allo zoom 15 resta solo il punto colorato: con molti mezzi le
    // sigle coprono le strade. Il numero della linea si legge ingrandendo.
    const zoom = typeof mappa.getZoom === 'function' ? mappa.getZoom() : 14;
    visibili.forEach((veicolo) => {
      const colore = coloreTracciato(veicolo.linea) || '#C1121F';
      const elemento = window.Interfaccia.ospite('MarkerBusTutti', {
        linea: veicolo.linea,
        zoomBasso: zoom < 15,
        colore,
        testoColore: Utilita.testoSuColore(colore, '#FFFFFF'),
        onApri: () => apriLinea(veicolo.linea)
      });
      busMappa.tuttiMarker.push(new maplibregl.Marker({ element: elemento, anchor: 'center' })
        .setLngLat([veicolo.lon, veicolo.lat]).addTo(mappa));
    });
    busMappa.tuttiUltimoDisegno = Date.now();
  }

  async function aggiornaBusTutti() {
    if (!busMappa.tuttiAttivo || busMappa.tuttiCaricando || !livelloMappaAttivo('bus')) return;
    if (typeof BusOne === 'undefined' || typeof BusOne.prepara !== 'function') {
      busMappa.tuttiAttivo = false;
      aggiornaBtnBusTutti();
      mostraToast('Posizioni dei bus non disponibili');
      return;
    }
    busMappa.tuttiCaricando = true;
    try {
      const dati = await BusOne.prepara();
      busMappa.tuttiVeicoli = ((dati && dati.veicoli) || []).filter((voce) =>
        voce && voce.linea && Number.isFinite(voce.lat) && Number.isFinite(voce.lon));
      disegnaBusTutti();
      if (!busMappa.tuttiVeicoli.length) mostraToast('Nessun bus in transito adesso');
    } catch (errore) {
      mostraToast('Posizioni dei bus non disponibili');
    } finally {
      busMappa.tuttiCaricando = false;
    }
    if (!busMappa.tuttiAttivo || vistaAttiva !== 'percorso') return;
    if (busMappa.tuttiTimer) clearTimeout(busMappa.tuttiTimer);
    busMappa.tuttiTimer = setTimeout(() => {
      busMappa.tuttiTimer = null;
      aggiornaBusTutti();
    }, 30000);
  }

  function alternaBusTutti() {
    busMappa.tuttiAttivo = !busMappa.tuttiAttivo;
    aggiornaBtnBusTutti();
    if (!busMappa.tuttiAttivo) {
      rimuoviBusTutti();
      mostraToast('Bus nascosti');
      return;
    }
    mostraToast('Bus in tempo reale');
    aggiornaBusTutti();
  }

  // 13 e 13A sono la stessa corsa: una lettera di troppo non deve far fallire
  // l'incontro tra HelloBus e GTFS. Solo dopo un numero, però: la linea A resta
  // A e non diventa una stringa vuota.
  function lineaBase(nome) {
    const testo = String(nome == null ? '' : nome).trim().toUpperCase();
    const variante = /^(\d+)(?:[A-Z]+|\/)$/.exec(testo);
    return variante ? variante[1] : testo;
  }

  function scartoSecondi(a, b) {
    let d = a - b;
    if (d > 43200) d -= 86400;
    if (d < -43200) d += 86400;
    return Math.abs(d);
  }

  // La partenza GTFS della stessa linea più vicina all'ora indicata da
  // HelloBus. Un arrivo live arriva già con l'ora prevista, quindi lo scarto
  // con l'orario programmato è il ritardo: si accetta fino a venti minuti,
  // oltre i quali è più probabile che sia un'altra corsa.
  function partenzaPerArrivo(partenze, arrivo, adessoSec) {
    if (!arrivo || arrivo.minuti == null) return null;
    const target = adessoSec + arrivo.minuti * 60;
    const base = lineaBase(arrivo.linea);
    let migliore = null;
    partenze.forEach((partenza) => {
      if (lineaBase(partenza.linea) !== base) return;
      const scarto = scartoSecondi(partenza.orario, target);
      const capolinea = !!(arrivo.destinazione && partenza.capolinea &&
        String(partenza.capolinea).toUpperCase() === String(arrivo.destinazione).toUpperCase());
      if (!migliore || scarto < migliore.scarto - 60 ||
          (Math.abs(scarto - migliore.scarto) <= 60 && capolinea && !migliore.capolinea)) {
        migliore = { partenza: partenza, scarto: scarto, capolinea: capolinea };
      }
    });
    return migliore && migliore.scarto <= 20 * 60 ? migliore.partenza : null;
  }

  // Il capolinea della partenza GTFS deve essere quello che l'arrivo dichiara:
  // se non coincide, la partenza scelta è un'altra corsa e il suo GPS sarebbe
  // quello di un altro bus. Il confronto è sui nomi brevi, non sull'id.
  function capolineaCoerente(partenza, arrivo) {
    if (!partenza || !arrivo || !arrivo.destinazione) return true;
    const cap = partenza.capolineaId ? fermataPerId(partenza.capolineaId) : null;
    const nome = cap ? nomeFermataBreve(cap.nome, cap.tipo) : partenza.capolinea;
    if (!nome) return true;
    const a = normalizza(nome);
    const b = normalizza(arrivo.destinazione);
    return a === b || a.indexOf(b) !== -1 || b.indexOf(a) !== -1;
  }

  function posizioneStimata(partenza, arrivo, adessoSec, ritardoBusOne) {
    const traccia = partenza && partenza.tragitto;
    if (!traccia || traccia.forma == null || traccia.forma < 0) return null;
    if (typeof Posizioni === 'undefined' ||
        typeof TPERRouting === 'undefined' || typeof TPERRouting.formaDettaglio !== 'function') return null;
    const geometria = TPERRouting.formaDettaglio(traccia.forma);
    if (!geometria) return null;
    // Con il live l'orologio del bus è l'orario programmato meno i minuti che
    // HelloBus dichiara. Senza live, un ritardo BusOne sposta l'orologio della
    // corsa: a un ritardo di 3 minuti il bus è dove sarebbe passato 3 minuti fa.
    const istante = arrivo.tipo === 'live'
      ? partenza.orario - Math.round(arrivo.minuti * 60)
      : (ritardoBusOne != null ? adessoSec - Math.round(ritardoBusOne) : adessoSec);
    const punto = Posizioni.stimaPosizione({
      punti: geometria.punti,
      posizioni: geometria.posizioni,
      fermate: traccia.fermate,
      orari: traccia.orari,
      istante: istante
    });
    if (!punto) return null;
    return {
      punto: punto,
      live: arrivo.tipo === 'live',
      busOne: arrivo.tipo !== 'live' && ritardoBusOne != null
    };
  }

  // Dal bus sulla mappa si apre la linea: la corsa non ha più un pannello di
  // dettaglio, e la linea è la cosa che si vuole vedere.
  function apriArrivoDaBus(arrivo) {
    if (!arrivo || !arrivo.linea) return;
    apriLinea(arrivo.linea);
  }

  async function aggiornaBusMappa(fermata) {
    if (!fermata || vistaAttiva !== 'orari' || !mappa || !livelloMappaAttivo('bus') || eIndirizzo(fermata) ||
        !mappaAdesso() || giornoMappa() !== oggiISO() ||
        (live.stato === 'errore' && !(live.items || []).length) ||
        typeof Posizioni === 'undefined' ||
        typeof TPERRouting === 'undefined' || !TPERRouting.partenzeFermata ||
        !TPERRouting.formaDettaglio) {
      pulisciBusMappa();
      return;
    }
    const token = (busMappa.token += 1);
    // Gli orari stanno ancora arrivando: si riproverà al loro caricamento.
    if (!TPERRouting.disponibile()) return;
    // I due download non dipendono l'uno dall'altro. Se BusOne non risponde,
    // restano le posizioni stimate dal tracciato; se manca il tracciato, un GPS
    // BusOne può comunque essere mostrato.
    const busOnePronto = typeof BusOne !== 'undefined' && BusOne.prepara
      ? BusOne.prepara().catch(() => null)
      : Promise.resolve(null);
    // BusOne non deve ritardare i marker già stimati: si aspetta al massimo
    // 2,5 secondi, poi si disegna e si riaggiorna quando il feed arriva.
    const esiti = await Promise.all([
      caricaTracciati().then(() => true).catch(() => false),
      Promise.race([
        busOnePronto,
        new Promise((risolvi) => setTimeout(() => risolvi(null), 2500))
      ])
    ]);
    const busOneDati = esiti[1];
    if (!busOneDati) {
      busOnePronto.then((dati) => {
        if (dati && dati.fresco && token === busMappa.token && vistaAttiva === 'orari') {
          aggiornaBusMappa(fermata);
        }
      }).catch(() => {});
    }
    const busOneProntoPerIncrocio = !!(busOneDati && busOneDati.fresco &&
      typeof BusOne !== 'undefined' && BusOne.incrociaDati);
    const corrente = fermataLive();
    if (token !== busMappa.token || vistaAttiva !== 'orari' ||
        !corrente || corrente.id !== fermata.id) return;
    const arrivi = arriviUniti(fermata)
      .filter((arrivo) => arrivo && arrivo.minuti != null && arrivo.minuti >= 1 && arrivo.minuti <= 30)
      .filter((arrivo) => !orariGiorno.linea ||
        baseLineaMappa(arrivo.linea) === orariGiorno.linea)
      .slice(0, 24);
    const partenze = TPERRouting.partenzeFermata(fermata.id, dataMappa())
      .filter((partenza) => partenza.tipo !== 1 && partenza.tipo !== 2);
    const adesso = new Date();
    const adessoSec = adesso.getHours() * 3600 + adesso.getMinutes() * 60 + adesso.getSeconds();
    const trovati = [];
    const visti = new Set();
    arrivi.forEach((arrivo) => {
      const partenza = partenzaPerArrivo(partenze, arrivo, adessoSec);
      // Senza la partenza GTFS manca il capolinea: l'incrocio non saprebbe
      // distinguere i due sensi della linea, quindi non si usa BusOne.
      const incrocio = busOneProntoPerIncrocio && partenza && capolineaCoerente(partenza, arrivo)
        ? BusOne.incrociaDati(busOneDati.veicoli, busOneDati.corse, {
            linea: arrivo.linea,
            fermataId: fermata.id,
            targetSec: adessoSec + arrivo.minuti * 60,
            capolineaId: partenza.capolineaId
          })
        : null;
      const gps = !!(incrocio && incrocio.gps && incrocio.veicolo &&
        Number.isFinite(incrocio.veicolo.lat) && Number.isFinite(incrocio.veicolo.lon));
      const esito = posizioneStimata(partenza, arrivo, adessoSec,
        incrocio && !gps ? incrocio.ritardo : null);
      const punto = gps
        ? { lat: incrocio.veicolo.lat, lon: incrocio.veicolo.lon }
        : (esito && esito.punto);
      if (!punto) return;
      const chiave = gps
        ? 'gps|' + incrocio.veicolo.id
        : Math.round(punto.lat * 1e4) + '|' + Math.round(punto.lon * 1e4);
      if (visti.has(chiave)) return;
      visti.add(chiave);
      const fonte = gps ? 'gps' : (esito.live ? 'live' : (esito.busOne ? 'busone' : 'orario'));
      trovati.push({
        arrivo: arrivo,
        punto: punto,
        live: gps || esito.live,
        gps: gps,
        fonte: fonte,
        veicolo: gps ? incrocio.veicolo.id : null
      });
    });
    rimuoviMarkerBus();
    busMappa.ultimi = trovati;
    busMappa.fermata = fermata.id;
    busMappa.ts = Date.now();
    const etaDato = live.ts ? Date.now() - live.ts : null;
    const vecchio = etaDato != null && etaDato > 90000;
    trovati.forEach((voce) => {
      const eGps = !!voce.gps;
      const vecchioMarker = vecchio && !eGps;
      const linea = voce.arrivo.linea;
      const quanti = Math.max(1, voce.arrivo.minuti);
      const direzione = voce.arrivo.destinazione
        ? (Utilita.direzioneCompatta ? Utilita.direzioneCompatta(voce.arrivo.destinazione) : voce.arrivo.destinazione)
        : '';
      const colore = coloreTracciato(linea) || '#C1121F';
      const props = {
        linea,
        quanti,
        direzione,
        live: !!voce.live,
        gps: eGps,
        vecchio: vecchioMarker,
        colore,
        testoColore: Utilita.testoSuColore(colore, '#FFFFFF'),
        onApri: () => apriArrivoDaBus(voce.arrivo)
      };
      const elemento = window.Interfaccia.ospite('MarkerBus', props);
      const marker = new maplibregl.Marker({ element: elemento, anchor: 'center', offset: [-15, -15] })
        .setLngLat([voce.punto.lon, voce.punto.lat]).addTo(mappa);
      busMappa.marker.push(marker);
      busMappa.elementi.push({ marker: marker, contenitore: elemento, props: props, punto: voce.punto });
    });
    disponiMarkerBus();
    // La mappa deve contenere la fermata e i bus che si vedono nell'elenco:
    // centrarla a zoom 15 lasciava fuori schermo proprio i bus a 10-15 minuti.
    // Il margine in basso tiene i marker sopra il pannello, non sotto. La firma
    // cambia quando entrano o escono bus, così non si reinquadra a ogni tick.
    const firma = fermata.id + '|' + trovati
      .map((voce) => voce.arrivo.linea + ':' + voce.arrivo.ora + ':' + voce.fonte)
      .sort().join(';');
    if (busMappa.inquadrata !== firma && fermata.lat != null && fermata.lon != null) {
      busMappa.inquadrata = firma;
      const centra = () => {
        const corrente = fermataLive();
        if (vistaAttiva !== 'orari' || !corrente || corrente.id !== fermata.id) return;
        if (!trovati.length) {
          mappa.easeTo({
            center: [fermata.lon, fermata.lat],
            zoom: 15,
            duration: durataMovimento(500)
          });
          return;
        }
        const limiti = new maplibregl.LngLatBounds();
        limiti.extend([fermata.lon, fermata.lat]);
        trovati.forEach((voce) => limiti.extend([voce.punto.lon, voce.punto.lat]));
        mappa.fitBounds(limiti, {
          padding: {
            top: 70,
            bottom: Math.round(Math.min(window.innerHeight * 0.46, 430)),
            // Le etichette «linea · minuti → direzione» sono larghe: con 44 px
            // il bus sul bordo restava con il testo tagliato.
            left: 92,
            right: 92
          },
          maxZoom: 15,
          duration: durataMovimento(600)
        });
      };
      // Non si aspetta `load`: qui l'evento è già passato e il fit non
      // partirebbe mai. Si lascia però finire il primo disegno e il layout;
      // su rete lenta si ritenta una volta, perché la mappa ancora vuota
      // ignora fitBounds.
      setTimeout(centra, 400);
      setTimeout(centra, 1600);
    }
  }

  /* ------------------------------------------------------------------ *
   * Viste del pannello
   * ------------------------------------------------------------------ */
  /* ------------------------------------------------------------------ *
   * Linee: «dove passa il 20?»
   * ------------------------------------------------------------------ */
  function lineeIndice() {
    if (typeof Linee === 'undefined' || typeof TPERRouting === 'undefined' || !TPERRouting.orari) return null;
    const orari = TPERRouting.orari();
    const indice = orari ? Linee.indice(orari) : (serviziAttivi().length ? new Map() : null);
    return indice ? conServiziSpeciali(indice) : indice;
  }

  // I servizi speciali entrano nell'indice come linee vere: così tab Linee e
  // ricerca li vedono in ogni fermata, senza casi speciali nel disegno.
  // Se un servizio esce dalla finestra, la sua linea viene tolta subito.
  let nomiServiziInIndice = new Set();
  function conServiziSpeciali(indice) {
    if (!indice) return indice;
    const attivi = serviziAttivi();
    const nomi = new Set(attivi.map((voce) => voce.name));
    nomiServiziInIndice.forEach((nome) => {
      if (!nomi.has(nome) && indice.has(nome)) indice.delete(nome);
    });
    nomiServiziInIndice = nomi;
    attivi.forEach((servizio) => {
      const lista = fermateServizio(servizio);
      if (!lista.length) return;
      const capolinea = servizio.destinationStop
        ? servizio.destinationStop.id
        : lista[lista.length - 1];
      const corsa = ServiziSpeciali.corsaPrincipale(servizio);
      const gruppo = {
        fermate: lista,
        capolinea: capolinea,
        offsets: [0],
        corsa: -1,
        corse: [{ servizio: -1, inizio: ServiziSpeciali.secondi(corsa), corsa: -1 }]
      };
      const linea = indice.get(servizio.name);
      if (linea) {
        linea.gruppi.set(servizio.name, gruppo);
      } else {
        const nuova = { nome: servizio.name, tipo: 3, gruppi: new Map() };
        nuova.gruppi.set(servizio.name, gruppo);
        indice.set(servizio.name, nuova);
      }
    });
    return indice;
  }

  function serviziDelGiorno() {
    if (typeof TPERRouting === 'undefined' || !TPERRouting.serviziDelGiorno) return null;
    return TPERRouting.serviziDelGiorno(routing.giorno.replace(/-/g, ''));
  }

  function preparaLinee() {
    if (typeof TPERRouting === 'undefined' || !TPERRouting.carica) return;
    if (TPERRouting.disponibile() || lineeInCaricamento) return;
    lineeInCaricamento = true;
    caricaOrari().then(() => {
      if (suggerimenti.query) {
        suggerimenti.linee = lineeSuggerite(suggerimenti.query);
        disegnaSuggerimenti();
      }
      // Le fermate fissate mostrano i prossimi passaggi solo con gli orari.
      if (fermateFisse().length) renderPercorso();
      // Il badge «ultima corsa» ha bisogno dell'indice delle linee: appena gli
      // orari sono pronti si annotano le opzioni già calcolate e si ridisegna.
      if (routing.esito && routing.opzioni.length) {
        routing.opzioni.forEach((esito) => segnaUltimaCorsa(esito));
        segnaUltimaCorsa(routing.esito);
        if (vistaAttiva === 'percorso') disegnaPercorso();
      }
      // La prima lettura della fermata può essere partita prima degli orari e
      // aver chiesto solo le linee del dataset ufficiale: N5, per esempio, non
      // c'è. Appena l'indice è pronto si rilegge il tempo reale con le linee
      // attive davvero, altrimenti quella corsa resterebbe senza live.
      if (vistaAttiva === 'orari' && fermataLive()) caricaLive(true);
    }).catch(() => { /* la ricerca delle fermate funziona lo stesso */ })
      .finally(() => { lineeInCaricamento = false; });
  }

  // «REG», «RV» e «MEX» sono ricerche di categoria: non ha senso riempire
  // l'elenco con le fermate che contengono quelle lettere.
  function categoriaRicercaLinee(testo) {
    const q = String(testo == null ? '' : testo).trim().toLowerCase();
    return /^(reg|regional[ei]|rv|regional[ei] veloc[ei]|veloc[ei]|mex)$/.test(q);
  }

  function lineeSuggerite(testo) {
    const indice = lineeIndice();
    if (!indice || !String(testo || '').trim()) return [];
    const elenco = Linee.cerca(indice, testo).map((voce) => ({
      nome: voce.nome,
      tipo: voce.tipo,
      capolinea: voce.versi.map((id) => {
        const f = fermataPerId(id);
        return f ? nomeFermataBreve(f.nome, f.tipo) : String(id);
      })
    }));
    // Si trovano anche cercando una parola della nota o della destinazione:
    // «babbo natale» sono due parole presenti in punti diversi del testo.
    const parole = normalizza(testo).split(/\s+/).filter(Boolean);
    serviziAttivi().forEach((servizio) => {
      if (elenco.some((voce) => voce.nome === servizio.name)) return;
      const chiavi = normalizza(ServiziSpeciali.chiaviRicerca(servizio));
      if (parole.length && parole.every((parola) => chiavi.includes(parola))) {
        elenco.unshift({
          nome: servizio.name,
          tipo: 3,
          capolinea: [servizio.destination || servizio.name]
        });
      }
    });
    return elenco.slice(0, 8);
  }

  function lineaCorrente() {
    const indice = lineeIndice();
    return indice && lineaVista.nome ? Linee.lineaDi(indice, lineaVista.nome) : null;
  }

  // Contesto della scheda linea aperta da una fermata: il tragitto che la
  // tocca davvero, le prossime partenze da lì e gli orari della corsa scelta.
  function lineaContesto() {
    const linea = lineaCorrente();
    const fermata = lineaVista.fermata ? fermataPerId(lineaVista.fermata) : null;
    if (!linea || !fermata || typeof Linee.tragittoAllaFermata !== 'function') return null;
    const attive = serviziDelGiorno();
    const tragitto = Linee.tragittoAllaFermata(linea, lineaVista.capolinea, fermata.id, attive) ||
      Linee.tragittoAllaFermata(linea, lineaVista.capolinea, fermata.id);
    if (!tragitto) return null;
    const corse = typeof Linee.partenzeDaTragitto === 'function'
      ? Linee.partenzeDaTragitto(tragitto, fermata.id, attive)
      : [];
    const adesso = secondiMappa();
    let scelta = -1;
    if (lineaVista.corsa != null) {
      scelta = corse.findIndex((corsa) => corsa.corsa === lineaVista.corsa);
    }
    if (scelta < 0 && lineaVista.ora) {
      scelta = corse.findIndex((corsa) => hhmm(corsa.secondi) === lineaVista.ora);
    }
    if (scelta < 0) scelta = corse.findIndex((corsa) => corsa.secondi >= adesso - 60);
    if (scelta < 0 && corse.length) scelta = corse.length - 1;
    const partenza = scelta >= 0 ? corse[scelta] : null;
    let dettaglio = null;
    if (partenza && typeof Linee.dettaglioCorsa === 'function' &&
        typeof TPERRouting !== 'undefined' && TPERRouting.orari) {
      try { dettaglio = Linee.dettaglioCorsa(TPERRouting.orari(), partenza.corsa); } catch (errore) { dettaglio = null; }
    }
    let fermate = dettaglio ? dettaglio.fermate : tragitto.fermate;
    let tempi = dettaglio ? dettaglio.tempi : null;
    if (!dettaglio && partenza) {
      const indice = tragitto.fermate.findIndex((id) => String(id) === String(fermata.id));
      const base = tragitto.offsets[indice] || 0;
      tempi = tragitto.offsets.map((offset) => partenza.secondi + offset - base);
    }
    const posizione = fermate.findIndex((id) => String(id) === String(fermata.id));
    // Un orario prima di quello scelto resta visibile: cliccando la seconda
    // scheda la fila non deve scivolare e cambiare le etichette sotto il dito.
    const inizio = Math.max(0, Math.min(Math.max(0, scelta - 1), Math.max(0, corse.length - 4)));
    // La tabella del gruppo può avere tempi di percorrenza leggermente diversi
    // dalla singola corsa (stessa sequenza, minuti diversi). Le schede in alto
    // usano l'orario vero della corsa, così coincidono con la timeline.
    const tabs = corse.slice(inizio, inizio + 4).map((corsa) => {
      let orario = null;
      if (typeof Linee.dettaglioCorsa === 'function' && typeof TPERRouting !== 'undefined' && TPERRouting.orari) {
        try {
          const dettaglioCorsa = Linee.dettaglioCorsa(TPERRouting.orari(), corsa.corsa);
          const indice = dettaglioCorsa
            ? dettaglioCorsa.fermate.findIndex((id) => String(id) === String(fermata.id)) : -1;
          if (indice >= 0 && dettaglioCorsa.tempi[indice] != null) orario = dettaglioCorsa.tempi[indice];
        } catch (errore) { orario = null; }
      }
      return orario == null ? corsa : Object.assign({}, corsa, { secondi: orario });
    });
    return {
      linea: linea,
      fermata: fermata,
      tragitto: tragitto,
      corse: corse,
      scelta: scelta,
      partenza: partenza,
      fermate: fermate,
      tempi: tempi,
      posizione: posizione,
      tabs: tabs,
      tabScelta: scelta - inizio
    };
  }

  function apriLinea(nome, opzioni) {
    const pulito = String(nome || '').trim().toUpperCase();
    if (!pulito) return;
    // 19A, 19C e 19/ sono varianti della 19: il GTFS ha una sola linea 19 e
    // la scheda deve aprirsi lo stesso. La variante resta nel titolo.
    const numerica = /^(\d+)(?:[A-Z]+|\/)$/.exec(pulito);
    const nomeBase = numerica ? numerica[1] : pulito;
    const variante = numerica ? pulito : null;
    const apri = () => {
      const indice = lineeIndice();
      const linea = indice ? Linee.lineaDi(indice, nomeBase) : null;
      // La linea può non avere corse oggi (scolastica o stagionale): la vista
      // si apre lo stesso e mostra il nome, invece di chiudere il pannello e
      // lasciare solo un avviso che sparisce.
      const versi = linea ? Linee.versi(linea) : [];
      let verso = opzioni && opzioni.verso != null
        ? versi.filter((voce) => String(voce.capolinea) === String(opzioni.verso))[0]
        : null;
      // La riga di una fermata può non dire la destinazione (HelloBus senza
      // GTFS): in quel caso si sceglie il verso che contiene davvero la
      // fermata, non il primo capitato.
      if (!verso && linea && opzioni && opzioni.fermata != null && typeof Linee.tragittoAllaFermata === 'function') {
        const gruppo = Linee.tragittoAllaFermata(linea, null, String(opzioni.fermata), serviziDelGiorno());
        const scelto = gruppo && versi.filter((voce) => String(voce.capolinea) === String(gruppo.capolinea))[0];
        if (scelto) verso = scelto;
      }
      lineaVista.nome = linea ? linea.nome : nomeBase;
      lineaVista.variante = variante;
      lineaVista.capolinea = verso ? verso.capolinea : (versi.length ? versi[0].capolinea : null);
      // Se la linea è stata aperta da una fermata, la scheda parte da lì:
      // niente capolinea di origine inventato e niente elenco di tutte le
      // fermate dall'inizio. L'ora scelta resta quella della riga toccata.
      const daFermata = opzioni && opzioni.fermata != null ? String(opzioni.fermata) : null;
      lineaVista.fermata = daFermata && fermataPerId(daFermata) ? daFermata : null;
      lineaVista.ora = lineaVista.fermata && opzioni && /^\d{2}:\d{2}$/.test(opzioni.ora || '')
        ? opzioni.ora : null;
      const corsaScelta = opzioni && opzioni.corsa != null ? parseInt(opzioni.corsa, 10) : NaN;
      lineaVista.corsa = Number.isFinite(corsaScelta) ? corsaScelta : null;
      lineaVista.precedenti = false;
      sospendiStatoPercorso();
      vistaRitorno = null;
      const daOverlay = overlayStoria;
      chiudiOverlay(daOverlay ? { daStoria: true } : undefined);
      mostraVista('linea');
      impostaSheet('meta');
      disegnaLineaMappa();
      aggiornaUrl(daOverlay ? 'replace' : (!opzioni || opzioni.storia !== false ? 'push' : 'replace'));
    };
    // I servizi speciali sono dati, non orari GTFS: si aprono anche offline.
    if (servizioSpecialePerNome(pulito)) { apri(); return; }
    if (typeof TPERRouting === 'undefined' || !TPERRouting.carica) {
      mostraToast('Linee non disponibili');
      return;
    }
    if (TPERRouting.disponibile()) apri();
    else caricaOrari().then(apri)
      .catch(() => mostraToast('Linee non disponibili offline'));
  }

  // Il Marconi Express pubblica il tempo reale sul proprio sito (PMConnect).
  // Le sigle dell'API: FS = stazione centrale, BLQ = aeroporto.
  const MEX_TEMPO_REALE = 'https://pmconnect.marconiexpress.it/api/v1/TrainsInformations';
  const mexAttese = { ts: 0, valori: null, chiave: '', promessa: null, errori: 0, finoA: 0 };

  function secondiDaDurataMex(valore) {
    const p = String(valore || '').split(':');
    if (p.length < 3) return null;
    const s = Number(p[0]) * 3600 + Number(p[1]) * 60 + Number(p[2]);
    return Number.isFinite(s) ? s : null;
  }

  function direzioneMex(treno, fermata, tappa) {
    const campo = String(treno && (treno.direction || treno.direzione || treno.destination) || '').toUpperCase();
    const verso = tappa && String(tappa.a) === 'TRN044' ? 'BLQ'
      : (tappa && String(tappa.a) === 'TRN001' ? 'FS' : '');
    if (verso && campo) {
      const q = verso === 'BLQ' ? ['BLQ', 'AEROPORTO', 'AIRPORT', 'MARCONI'] : ['FS', 'STAZIONE', 'CENTRALE'];
      const altro = verso === 'BLQ' ? ['FS', 'STAZIONE', 'CENTRALE'] : ['BLQ', 'AEROPORTO', 'AIRPORT', 'MARCONI'];
      if (q.some((x) => campo.indexOf(x) >= 0)) return true;
      if (altro.some((x) => campo.indexOf(x) >= 0)) return false;
    }
    const prossime = (treno && treno.nextStopsInformations) || [];
    const i = prossime.findIndex((x) => x && String(x.nextStop) === String(fermata && fermata.nextStop));
    if (i >= 0 && verso) {
      const dopo = prossime.slice(i + 1).map((x) => String(x && x.nextStop));
      if (dopo.indexOf('BLQ') >= 0) return verso === 'BLQ';
      if (dopo.indexOf('FS') >= 0) return verso === 'FS';
    }
    return true;
  }

  function atteseDalTempoRealeMex(dati, tappa, adessoMs) {
    const attese = { FS: null, BLQ: null, LAZ: null, LAZ_ODD: null };
    const adesso = adessoMs || Tempo.adesso();
    ((dati && dati.details) || []).forEach((treno) => {
      if (!treno || treno.outOfService || treno.forcedOutOfService || treno.lastUpdateTooOld === true) return;
      const v = treno.lastUpdate;
      if (v != null && v !== '') {
        let ts = typeof v === 'number' ? v : Date.parse(v);
        if (!Number.isFinite(ts)) return;
        if (ts < 1e11) ts *= 1000;
        const eta = adesso - ts;
        if (eta < -30000 || eta > 120000) return;
      }
      (treno.nextStopsInformations || []).forEach((fermata) => {
        if (!fermata || !(fermata.nextStop in attese)) return;
        if (!direzioneMex(treno, fermata, tappa)) return;
        const secondi = secondiDaDurataMex(fermata.estimatedTimeForNextStop);
        if (secondi != null && (attese[fermata.nextStop] == null || secondi < attese[fermata.nextStop])) {
          attese[fermata.nextStop] = secondi;
        }
      });
    });
    return attese;
  }

  function caricaTempoRealeMex(tappa) {
    const chiave = tappa ? String(tappa.da) + '|' + String(tappa.a) : '*';
    const adesso = Tempo.adesso();
    if (mexAttese.valori && mexAttese.chiave === chiave && adesso - mexAttese.ts < 30000) {
      return Promise.resolve(mexAttese.valori);
    }
    if (mexAttese.promessa) return mexAttese.promessa;
    if (adesso < mexAttese.finoA) return Promise.reject(new Error('MEX sospeso'));
    mexAttese.promessa = fetchConTimeout(MEX_TEMPO_REALE, 8000, { tentativi: 1, cache: 'no-store' })
      .then((risposta) => {
        if (!risposta.ok) throw new Error('MEX ' + risposta.status);
        return risposta.json();
      })
      .then((dati) => {
        mexAttese.errori = 0;
        mexAttese.valori = atteseDalTempoRealeMex(dati, tappa, adesso);
        mexAttese.chiave = chiave;
        mexAttese.ts = Tempo.adesso();
        controllaOrologio();
        return mexAttese.valori;
      })
      .catch((errore) => {
        mexAttese.errori += 1;
        if (mexAttese.errori >= 3) { mexAttese.finoA = Tempo.adesso() + 60000; mexAttese.errori = 0; }
        throw errore;
      })
      .finally(() => { mexAttese.promessa = null; });
    return mexAttese.promessa;
  }

  function quandoMex(secondi) {
    const minuti = Math.max(0, Math.floor(secondi / 60));
    return minuti <= 0 ? 'in arrivo' : 'tra ' + minuti + ' min';
  }

  // Alla stazione il prossimo treno è quello che arriva; a Lazzaretto conta il
  // binario del verso, LAZ_ODD verso l'aeroporto e LAZ verso la stazione.
  function attesaMexAllaPartenza(tappa, attese) {
    const da = String(tappa && tappa.da);
    if (da === 'TRN001') return attese.FS;
    if (da === 'TRN044') return attese.BLQ;
    if (da === 'TRN043') return String(tappa.a) === 'TRN044' ? attese.LAZ_ODD : attese.LAZ;
    return null;
  }

  function aggiornaTempoRealeMex() {
    const nodo = $('mex-live');
    if (!nodo) return;
    const linea = lineaCorrente();
    if (!linea || String(linea.nome).toUpperCase() !== 'MEX') return;
    caricaTempoRealeMex(null).then((attese) => {
      if (!document.body.contains(nodo) || vistaAttiva !== 'linea') return;
      const pezzi = [];
      if (attese.FS != null) pezzi.push({ pre: 'dalla Stazione FS ', quando: quandoMex(attese.FS) });
      if (attese.BLQ != null) pezzi.push({ pre: "dall'Aeroporto ", quando: quandoMex(attese.BLQ) });
      window.Interfaccia.monta(nodo, 'MexLive', { stato: pezzi.length ? 'ok' : 'vuoto', pezzi });
    }).catch(() => {
      if (!document.body.contains(nodo) || vistaAttiva !== 'linea') return;
      window.Interfaccia.monta(nodo, 'MexLive', { stato: 'errore' });
    });
  }

  // La scheda di un servizio speciale è sempre la stessa, in ogni fermata:
  // badge, destinazione simbolica, corsa dichiarata e nota. Nessun orario
  // reale inventato: i dati sono quelli di data/servizi-speciali.json.
  function servizioSpecialeDati(servizio) {
    const corsa = ServiziSpeciali.corsaPrincipale(servizio);
    const corsaNota = (corsa && corsa.note) || '';
    const quando = /^(mezzanotte|mezzogiorno|\d)/i.test(corsaNota) ? 'a ' + corsaNota : corsaNota;
    const data = ServiziSpeciali.dataBreve(corsa);
    const orario = ServiziSpeciali.orario(corsa);
    const arrivo = (corsa && corsa.arrivo) || '';
    const lista = fermateServizio(servizio);
    const corrente = lineaVista.fermata ? fermataPerId(lineaVista.fermata) : null;
    const origine = servizio.originStop
      ? fermataPerId(servizio.originStop)
      : fermate.find((f) => f.id === lista[0]) || null;
    const partenza = corrente && (!servizio.destinationStop || corrente.id !== servizio.destinationStop.id)
      ? corrente : origine;
    const daQui = !!(partenza && corrente && partenza.id === corrente.id);
    const nomePartenza = partenza ? nomeFermataBreve(partenza.nome, partenza.tipo) : 'Piazza Maggiore';
    const destinazione = servizio.destination || servizio.name;
    const base = {
      conDestinazione: !!servizio.destinationStop,
      nome: servizio.name,
      destinazione,
      lettera: ServiziSpeciali.badge(servizio),
      nota: servizio.note || '',
      data,
      quando,
      orario
    };
    if (servizio.destinationStop) {
      return Object.assign(base, {
        nomePartenza,
        daQui,
        listaCount: lista.length,
        partenzaId: partenza ? String(partenza.id) : '',
        arrivo,
        destinationId: String(servizio.destinationStop.id)
      });
    }
    return Object.assign(base, {
      colore: servizio.color || '#0B6B3A',
      quante: servizio.stops === 'all' ? 'Tutte le fermate' : lista.length + ' fermate',
      corsaNota
    });
  }

  function renderLinea() {
    const box = $('vista-linea');
    if (!box) return;
    // Senza data salvata (link diretto ?linea=30) il giorno va normalizzato
    // prima di leggere i servizi attivi, altrimenti la linea sembra senza corse.
    assicuraQuando();
    const speciale = servizioSpecialePerNome(lineaVista.nome);
    if (speciale) {
      window.Interfaccia.monta(box, 'VistaLinea', {
        tipo: 'speciale',
        speciale: servizioSpecialeDati(speciale)
      });
      aggiornaBannerAvvisi();
      return;
    }
    const linea = lineaCorrente();
    if (!linea) {
      window.Interfaccia.monta(box, 'VistaLinea', {
        tipo: 'non-disponibile',
        nome: lineaVista.nome || ''
      });
      return;
    }
    const versi = Linee.versi(linea);
    if (!versi.some((voce) => String(voce.capolinea) === String(lineaVista.capolinea))) {
      lineaVista.capolinea = versi.length ? versi[0].capolinea : null;
    }
    const fermate = Linee.fermateVerso(linea, lineaVista.capolinea);
    const attive = serviziDelGiorno();
    const ultima = Linee.ultima(linea, lineaVista.capolinea, attive);
    const treno = linea.tipo === 1 || linea.tipo === 2;
    const peopleMover = String(linea.nome).toUpperCase() === 'MEX';
    // La frequenza si vede dai passaggi del giorno: niente dato inventato,
    // solo la distanza tra le corse già presenti nel dataset.
    const corseGiorno = Linee.partenze(linea, lineaVista.capolinea, attive, 0);
    const scarti = [];
    for (let i = 1; i < corseGiorno.length && scarti.length < 12; i += 1) {
      const scarto = Math.round((corseGiorno[i].secondi - corseGiorno[i - 1].secondi) / 60);
      if (scarto >= 2 && scarto <= 90) scarti.push(scarto);
    }
    const frequenza = scarti.length
      ? 'Ogni ' + Math.min.apply(null, scarti) + (Math.max.apply(null, scarti) > Math.min.apply(null, scarti)
        ? '–' + Math.max.apply(null, scarti) : '') + ' min'
      : '';
    const coloreLineaVista = coloreLinea(linea.nome);
    const stileLineaVista = coloreLineaVista
      ? { background: coloreLineaVista[0], color: Utilita.testoSuColore(coloreLineaVista[0], coloreLineaVista[1] || '#FFFFFF') }
      : null;
    const contesto = lineaContesto();
    const capolineaBase = nomeFermataBreve(nomeFermata(lineaVista.capolinea), (fermataPerId(lineaVista.capolinea) || {}).tipo);
    const giudizioLinea = linea && linea.nome ? giudizioAffidabilita({
      tappe: [{ linea: linea.nome, tipo: linea.tipo, partenza: secondiAdesso() }]
    }) : null;
    const testa = {
      treno,
      peopleMover: !contesto && peopleMover,
      etichetta: etichettaLinea(lineaVista.variante || linea.nome, linea.tipo),
      stileBadge: stileLineaVista,
      capolinea: contesto ? nomeFermataBreve(contesto.fermata.nome, contesto.fermata.tipo) : capolineaBase,
      contesto: !!contesto,
      da: contesto ? nomeFermataBreve(contesto.fermata.nome, contesto.fermata.tipo) : '',
      frequenza: contesto ? '' : frequenza,
      affidabilita: giudizioLinea,
      stato: contesto ? null : statoLineaDati(linea, ultima)
    };
    let direzione = null;
    if (!contesto && versi.length > 1) {
      direzione = {
        capolinea: lineaVista.capolinea,
        versi: versi.map((voce) => ({
          value: voce.capolinea,
          label: '→ ' + nomeFermataBreve(nomeFermata(voce.capolinea), (fermataPerId(voce.capolinea) || {}).tipo)
        }))
      };
    } else if (!contesto && versi.length === 1) {
      direzione = {
        sola: '→ ' + nomeFermataBreve(nomeFermata(versi[0].capolinea), (fermataPerId(versi[0].capolinea) || {}).tipo)
      };
    }
    let contestoDati = null;
    if (contesto) {
      const daFermata = nomeFermataBreve(contesto.fermata.nome, contesto.fermata.tipo);
      const coloreTimeline = coloreLineaVista ? coloreLineaVista[0] : 'var(--rosso-testo)';
      const inizio = !lineaVista.precedenti && contesto.posizione > 0 ? contesto.posizione : 0;
      const fermateVista = [];
      contesto.fermate.forEach((id, indice) => {
        if (indice < inizio) return;
        const f = fermataPerId(id);
        const capolinea = indice === contesto.fermate.length - 1;
        const corrente = indice === contesto.posizione;
        fermateVista.push({
          id: String(id),
          classi: [capolinea ? 'capolinea' : '', corrente ? 'corrente' : ''].filter(Boolean).join(' '),
          corrente,
          nome: f ? nomeFermataBreve(f.nome, f.tipo) : id,
          orario: contesto.tempi && contesto.tempi[indice] != null ? hhmm(contesto.tempi[indice]) : ''
        });
      });
      contestoDati = {
        daFermata,
        tabs: contesto.tabs.map((corsa, indice) => ({
          ora: hhmm(corsa.secondi),
          corsa: corsa.corsa,
          attivo: indice === contesto.tabScelta
        })),
        puoPrima: contesto.scelta > 0,
        puoDopo: contesto.scelta < contesto.corse.length - 1,
        posizione: contesto.posizione,
        precedentiAttivo: !!lineaVista.precedenti,
        coloreTimeline,
        fermate: fermateVista
      };
    }
    let fermateDati = null;
    if (!contesto && fermate.length) {
      fermateDati = fermate.map((id, indice) => {
        const f = fermataPerId(id);
        const capolinea = indice === fermate.length - 1;
        const corrente = !!(live.fermata && String(live.fermata.id) === String(id));
        return {
          id: String(id),
          classi: [capolinea ? 'capolinea' : '', corrente ? 'corrente' : ''].filter(Boolean).join(' '),
          corrente,
          nome: f ? nomeFermataBreve(f.nome, f.tipo) : id
        };
      });
    }
    window.Interfaccia.monta(box, 'VistaLinea', {
      tipo: 'linea',
      linea: {
        testa,
        direzione,
        contesto: contestoDati,
        fermate: fermateDati,
        coloreTimeline: coloreLineaVista ? coloreLineaVista[0] : 'var(--rosso-testo)'
      }
    });
    if (peopleMover) {
      const nodoMex = $('mex-live');
      if (nodoMex) {
        window.Interfaccia.monta(nodoMex, 'MexLive', { stato: 'caricamento' });
        aggiornaTempoRealeMex();
      }
    }
    aggiornaBannerAvvisi();
  }

  // Stato della linea: servizio del giorno e avvisi attivi. Se gli avvisi non
  // sono raggiungibili lo dice, invece di far credere che non ce ne siano.
  function statoLineaDati(linea, ultima) {
    const avvisi = Avvisi && avvisiStato.dati
      ? Avvisi.perLinea(avvisiStato.dati, linea.nome) : [];
    const stato = {
      servizioTesto: ultima
        ? 'Servizio attivo oggi · ultima corsa ' + hhmm(ultima.secondi)
        : 'Nessun orario oggi per questa direzione',
      classeServizio: ultima ? 'ok' : 'vuoto',
      iconaServizio: ultima ? 'circle-check' : 'circle-help',
      avviso: null
    };
    if (avvisiStato.stato === 'errore' && !avvisiStato.dati) {
      stato.avviso = {
        tipo: 'unknown', icona: 'circle-help',
        testo: 'Stato avvisi non disponibile: rete assente e nessuna copia salvata.'
      };
    } else if (!avvisiStato.dati) {
      stato.avviso = { tipo: 'unknown', icona: 'clock', testo: 'Avvisi non ancora caricati.' };
    } else if (avvisi.length) {
      const primo = avvisi[0];
      stato.avviso = {
        tipo: 'avviso',
        grave: primo.gravita === 'alta',
        testoBreve: Avvisi.testoBreve(primo, 74),
        validita: Avvisi.etichettaValidita(primo),
        fonte: primo.fonte || '',
        daVerificare: !!Avvisi.daVerificare(primo),
        altri: avvisi.length > 1 ? avvisi.length - 1 : 0
      };
    }
    return stato;
  }

  // La mappa può non avere ancora lo stile (primo avvio, cambio stile o rete
  // lenta): il tracciato non si perde, si riprova finché la mappa è pronta.
  function disegnaLineaMappa(tentativo) {
    if (vistaAttiva !== 'linea') return;
    const linea = lineaCorrente();
    if (!linea || typeof TPERRouting === 'undefined' || !TPERRouting.formaCorsa) return;
    // Un servizio speciale non ha un tracciato: la mappa resta dov'è.
    if (servizioSpecialePerNome(linea.nome)) { pulisciLineaMappa(); return; }
    if (!mappa || !mappa.isStyleLoaded()) {
      // Nessun limite di tentativi: finché la vista linea è aperta si aspetta
      // lo stile, anche su rete lenta. Uscendo dalla vista il controllo in
      // testa ferma i tentativi da solo.
      setTimeout(() => disegnaLineaMappa((tentativo || 0) + 1), 300);
      return;
    }
    const indiceCorsa = Linee.corsaVerso(linea, lineaVista.capolinea);
    caricaTracciati().then(() => {
      if (vistaAttiva !== 'linea' || !mappa || !mappa.isStyleLoaded()) {
        setTimeout(() => disegnaLineaMappa((tentativo || 0) + 1), 300);
        return;
      }
      const punti = indiceCorsa != null ? TPERRouting.formaCorsa(indiceCorsa) : null;
      // Il colore è quello ufficiale della linea (GTFS route_color), scurito
      // solo se troppo chiaro per il fondo, come per i percorsi.
      const colore = coloreTracciato(linea.nome) || '#C1121F';
      try {
        if (!mappa.getSource('linea-vista')) {
          mappa.addSource('linea-vista', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
          mappa.addLayer({
            id: 'linea-vista-bordo', type: 'line', source: 'linea-vista',
            layout: { 'line-join': 'round', 'line-cap': 'round' },
            paint: { 'line-color': '#FFFFFF', 'line-width': 9, 'line-opacity': 0.9 }
          });
          mappa.addLayer({
            id: 'linea-vista', type: 'line', source: 'linea-vista',
            layout: { 'line-join': 'round', 'line-cap': 'round' },
            paint: { 'line-color': colore, 'line-width': 4 }
          });
        } else if (mappa.getLayer('linea-vista')) {
          mappa.setPaintProperty('linea-vista', 'line-color', colore);
        }
      } catch (errore) { return; }
      mappa.getSource('linea-vista').setData({
        type: 'FeatureCollection',
        features: punti && punti.length > 1 ? [{
          type: 'Feature', properties: {},
          geometry: { type: 'LineString', coordinates: punti }
        }] : []
      });
      if (!punti || punti.length < 2) return;
      let minLon = Infinity, minLat = Infinity, maxLon = -Infinity, maxLat = -Infinity;
      punti.forEach((punto) => {
        if (punto[0] < minLon) minLon = punto[0];
        if (punto[1] < minLat) minLat = punto[1];
        if (punto[0] > maxLon) maxLon = punto[0];
        if (punto[1] > maxLat) maxLat = punto[1];
      });
      mappa.fitBounds([[minLon, minLat], [maxLon, maxLat]], {
        padding: { top: 80, left: 28, right: 28, bottom: Math.round(window.innerHeight * 0.45) },
        duration: durataMovimento(600), maxZoom: 15
      });
    }).catch(() => { /* il resto della vista funziona senza tracciato */ });
  }

  function pulisciLineaMappa() {
    if (mappa && mappa.getSource('linea-vista')) {
      mappa.getSource('linea-vista').setData({ type: 'FeatureCollection', features: [] });
    }
  }

  // Comparsa a cascata dei contenuti: la classe `.ingresso` è resa da React
  // in base allo stato dell'involucro. La chiave evita che una vista già
  // composta (o un aggiornamento del live) rifaccia l'animazione da capo.
  let ingressoVistaChiave = '';
  let ingressoMenuChiave = '';
  function animaIngresso(el, chiave) {
    if (!el || !chiave) return;
    if (el.id === 'drawer') {
      if (ingressoMenuChiave === chiave) return;
      ingressoMenuChiave = chiave;
      aggiornaShell({ ingresso: { menu: true } });
      clearTimeout(animaIngresso._menu);
      animaIngresso._menu = setTimeout(() => aggiornaShell({ ingresso: { menu: false } }), 900);
      return;
    }
    if (ingressoVistaChiave === chiave) return;
    ingressoVistaChiave = chiave;
    const vista = el.id.indexOf('vista-') === 0 ? el.id.slice(6) : '';
    if (!vista) return;
    aggiornaShell({ ingresso: { vista } });
    clearTimeout(animaIngresso._vista);
    animaIngresso._vista = setTimeout(() => aggiornaShell({ ingresso: { vista: '' } }), 900);
  }

  function mostraVista(nome) {
    const cambiata = vistaAttiva !== nome;
    vistaAttiva = nome;
    impostaContesto(nome === 'linea' ? 'linea' : nome === 'orari' ? 'fermata'
      : (sel.partenza && sel.destinazione ? 'viaggio' : 'ricerca'));
    aggiornaShell({ vista: nome });
    // La chiave è il nome della vista: tornare su una schermata la ricompone,
    // un aggiornamento della stessa no (altrimenti il live la farebbe sfarfallare).
    const attiva = $('vista-' + nome);
    if (attiva) animaIngresso(attiva, nome);
    const corpo = $('sheet-corpo');
    // Solo entrando in una vista diversa si torna in cima: le chiamate
    // ripetute su «percorso» durante il live non devono azzerare lo
    // scorrimento del risultato.
    if (corpo && cambiata) corpo.scrollTop = 0;
    if (nome === 'linea') renderLinea();
    else pulisciLineaMappa();
    if (nome !== 'orari') pulisciBusMappa();
    // I bus di tutta la rete si vedono solo sul percorso, dove non c'è già
    // l'elenco degli arrivi di una fermata.
    if (nome !== 'percorso') rimuoviBusTutti();
    else if (busMappa.tuttiAttivo) aggiornaBusTutti();
    if (nome === 'percorso') {
      vistaRitorno = null;
      if (cambiata) ultimaChiaveRiepilogo = '';
    }
    if (nome === 'orari') {
      renderLive();
      // Il caricamento lo fa apriOrari, una volta sola e con forza: qui un
      // caricaLive(false) veniva subito interrotto dal caricaLive(true).
      avviaTimerLive();
      // Preferenza «schermo acceso»: si applica entrando negli orari, senza
      // un secondo tocco in fermata.
      if (schermoPreferito() && !sentinellaSchermo) {
        schermoSempre = true;
        chiediSchermo().then((ok) => { if (!ok) schermoSempre = false; });
      }
    } else {
      fermaTimerLive();
      // Uscendo dagli arrivi la palina non serve più: lo schermo torna libero.
      if (schermoSempre) rilasciaSchermo();
    }
    aggiornaBarra();
    aggiornaBannerAvvisi();
    // Aggiorna la visibilità delle fermate sulla mappa quando si cambia vista
    if (cambiata) aggiornaVisibilitaFermate();
  }

  // Salva il pannello del percorso solo quando si lascia davvero la vista
  // percorso; da linea a orari lo stato da ritrovare è ancora quello.
  function sospendiStatoPercorso() {
    if (vistaAttiva === 'percorso') statoPercorsoSospeso = statoSheet;
  }

  function statoRitornoPercorso() {
    const stato = statoPercorsoSospeso ||
      (sel.partenza && sel.destinazione ? 'meta' : 'peek');
    statoPercorsoSospeso = null;
    return stato;
  }

  // Freccia in alto a sinistra: si risale di un gradino, senza perdere il
  // percorso finché non si torna davvero alla schermata iniziale.
  function tornaIndietro() {
    // Dentro linea e orari il tasto dell'app fa lo stesso del browser: torna
    // alla voce precedente vera, non solo a una vista ricostruita.
    if (miniFermata) { chiudiMini(); return; }
    const profondita = history.state && history.state.tper ? history.state.profondita || 0 : 0;
    if (vistaAttiva !== 'percorso' && profondita > 0) { history.back(); return; }
    // Aperta da un link diretto non c'è una voce precedente nella cronologia:
    // la freccia deve comunque togliere linea o fermata dall'URL, altrimenti
    // un ricaricamento riaprirebbe la schermata appena lasciata.
    if (vistaAttiva === 'linea') {
      const ritorno = statoRitornoPercorso();
      mostraVista('percorso');
      impostaSheet(ritorno);
      renderPercorso();
      aggiornaUrl('replace');
      return;
    }
    if (vistaAttiva === 'orari' && vistaRitorno === 'linea') {
      vistaRitorno = null;
      mostraVista('linea');
      impostaSheet('meta');
      aggiornaUrl('replace');
      return;
    }
    if (vistaAttiva === 'orari') {
      const ritorno = statoRitornoPercorso();
      mostraVista('percorso');
      impostaSheet(ritorno);
      renderPercorso();
      aggiornaUrl('replace');
      return;
    }
    // Il pannello non è una schermata: ridurlo è un gesto, non un passo
    // indietro. Dalla vista dettaglio si torna al riepilogo, dal riepilogo si
    // torna alla home con un tocco solo; il peek resta una posizione del
    // pannello, non una tappa obbligata.
    if (statoSheet === 'piena') {
      if (contestoSheet === 'ricerca' && homeTutte) { chiudiHomeTutte(); return; }
      impostaSheet('meta'); return;
    }
    if (sel.destinazione) {
      if (profondita > 0) { history.back(); return; }
      azzeraNavigazione();
      return;
    }
    // Partenza scelta a mano, senza destinazione: si annulla la scelta e si
    // torna alla posizione automatica, invece di restare su una tratta a metà.
    if (sel.partenza && !sel.partenza.gps) {
      if (profondita > 0) { history.back(); return; }
      sel.partenza = null;
      impostaInput('partenza');
      aggiornaMarker();
      renderPercorso();
      impostaSheet('peek');
      aggiornaUrl('replace');
      partenzaDallaPosizione();
    }
  }

  // Quanto pannello si vede davvero: aggiorna --h-sheet e restituisce il valore,
  // così chi lo usa non deve rileggerlo dal DOM.
  // Il bordo del pannello si calcola dalla sua altezza e dalla traslazione che
  // gli stiamo dando, non leggendo il rect: durante un'animazione il rect è
  // ancora quello vecchio e comandi e attribuzione restavano indietro.
  function altezzaVisibile() {
    const pannello = $('sheet');
    const altezza = pannello.offsetHeight || 600;
    const top = window.innerHeight - altezza + traslazionePannello;
    const visibile = Math.max(120, window.innerHeight - top);
    // Pannello quasi a tutto schermo: mappa e attribuzione si tolgono di mezzo.
    aggiornaShell({ hSheet: visibile + 'px', bodyClassi: { pannelloAlto: visibile > window.innerHeight * 0.62 } });
    return visibile;
  }

  function traslazionePer(stato) {
    const sheet = $('sheet');
    const altezza = sheet.offsetHeight || 600;
    // La scheda della home è fissa a un quarto dello schermo: non si sposta.
    if (contestoSheet === 'ricerca') return 0;
    if (stato === 'piena') return 0;
    // PEEK: si misura quanto occupano davvero i campi, la riga di data/ora e
    // il pulsante di ricerca, così nessuno dei tre resta tagliato dal bordo.
    const vista = $('vista-percorso');
    let contenuto = PEEK_VISIBILE - 28;
    if (contestoSheet === 'viaggio' && vista && !vista.hidden) {
      // In viaggio il PEEK finisce dopo tempo/prezzo e linee: il resto della
      // scheda (orari, alternative, azioni) arriva trascinando.
      const ultimo = vista.querySelector('.riep-linee') || vista.querySelector('.riep-titolo');
      if (ultimo) contenuto = Math.max(0, ultimo.getBoundingClientRect().bottom - sheet.getBoundingClientRect().top);
    }
    const peekVisibile = Math.max(120, Math.min(altezza - 96, contenuto + 28));
    const peek = Math.max(0, altezza - peekVisibile);
    if (stato === 'peek') return Math.round(peek);
    // HALF: il 45% dello schermo, sempre sopra il punto ridotto.
    const meta = Math.max(0, Math.round(altezza - Math.min(window.innerHeight * 0.45, altezza - 96)));
    return Math.round(Math.min(meta, peek));
  }

  // Posizione del pannello in un unico posto: il dito riparte sempre da dove
  // il pannello è davvero, non dallo stato "già impostato" mentre l'animazione
  // precedente è ancora in corso (era il salto a inizio gesto).
  let traslazionePannello = 0;
  let framePannello = null;

  // Solo ciò che dipende dal pannello: barra e avatar non cambiano con la sua
  // altezza, quindi non si ricalcolano a ogni frame del dito.
  function aggiornaFisicaPannello() {
    altezzaVisibile();
  }

  function applicaTrasformazione(pixel, animato, silenzioso) {
    const sheet = $('sheet');
    traslazionePannello = Math.max(0, Math.round(pixel));
    // Comandi e attribuzione seguono il pannello: durante un'animazione sì,
    // durante il dito no, altrimenti arrivano dopo la mano.
    aggiornaShell({ bodyClassi: { pannelloAnimato: !!animato } });
    sheet.style.transition = animato ? 'transform .34s var(--ease)' : 'none';
    sheet.style.transform = 'translateY(' + traslazionePannello + 'px)';
    // Il pannello tradotto verso il basso lascia il fondo del corpo sotto il
    // bordo dello schermo: scorrendo fino in fondo gli ultimi elementi
    // (pulsanti e link) restavano invisibili. Il padding pari allo scostamento
    // li riporta a portata di scorrimento.
    const corpo = $('sheet-corpo');
    if (corpo && !silenzioso) {
      corpo.style.paddingBottom = 'calc(24px + env(safe-area-inset-bottom, 0px) + ' + traslazionePannello + 'px)';
    }
    // Durante il dito si aggiorna al massimo una volta per frame: le letture di
    // layout a ogni pointermove erano la causa degli scatti.
    if (silenzioso) {
      if (framePannello) return;
      framePannello = requestAnimationFrame(() => {
        framePannello = null;
        aggiornaFisicaPannello();
      });
      return;
    }
    aggiornaFisicaPannello();
  }

  // In home la scheda lascia intravedere la mappa ma mostra subito linguette,
  // stato dati e prime fermate; con «Vedi tutte» si allarga quasi a tutto
  // schermo. Negli altri contesti arriva quasi in fondo, lasciando un pezzo
  // di mappa.
  function adattaAltezzaSheet() {
    const sheet = $('sheet');
    if (!sheet) return;
    const ricercaCompatta = contestoSheet === 'ricerca' && !homeTutte;
    const altezza = ricercaCompatta
      ? Math.max(120, Math.round(window.innerHeight * 0.42))
      : Math.max(280, Math.min(760, Math.round(window.innerHeight * 0.85)));
    if (Math.abs((sheet.offsetHeight || 0) - altezza) <= 1) return;
    sheet.style.height = altezza + 'px';
    // Cambiando altezza cambiano anche i punti di aggancio: senza questo il
    // pannello restava a metà (succedeva dopo il caricamento dei font) e il
    // primo gesto faceva uno scatto per tornare al punto giusto.
    if (!trascinando) applicaTrasformazione(traslazionePer(statoSheet), false);
  }

  function impostaDettaglioAperto(aperto) {
    dettaglioAperto = !!aperto;
    aggiornaShell({ sheetDettaglio: dettaglioAperto });
  }

  function impostaSheet(stato) {
    const cambiato = stato !== statoSheet;
    if (stato !== 'piena') dettaglioAperto = false;
    statoSheet = stato;
    aggiornaShell({ sheetStato: stato, sheetDettaglio: dettaglioAperto });
    adattaAltezzaSheet();
    applicaTrasformazione(traslazionePer(stato), true);
    aggiornaBarra();
    // Passando a metà pannello le azioni possono restare sotto il bordo: si
    // aspettano i 340 ms dell'animazione e poi si porta in vista la riga.
    if (stato === 'meta') setTimeout(portaAzioniInVista, 360);
    // Lo spazio visibile cambia con il pannello: il percorso si reinquadra, ma
    // solo quando il pannello si muove davvero (prima anche un semplice resize
    // o un richiamo identico spostavano la mappa).
    if (cambiato && routing.stato === 'ok') setTimeout(() => inquadraPercorso(400), 340);
  }

  // «Vedi tutte» apre la home a tutto pannello; questo la riporta al quarto.
  function chiudiHomeTutte() {
    homeTutte = false;
    impostaSheet('meta');
    if (vistaAttiva === 'percorso' && contestoSheet === 'ricerca') renderPercorso();
  }

  function cicloSheet() {
    if (sopprimiClick) return;
    // Il tocco sul pomello fa il giro completo: chiuso → metà → tutto → chiuso.
    // A tutto pannello si apre l'elenco di tutte le soluzioni, non il dettaglio.
    if (statoSheet === 'peek') impostaSheet('meta');
    else if (statoSheet === 'meta') { impostaDettaglioAperto(false); impostaSheet('piena'); }
    else impostaSheet('peek');
  }

  function traslazioneAttuale() {
    const matrice = new DOMMatrixReadOnly(getComputedStyle($('sheet')).transform);
    return isFinite(matrice.m42) ? Math.max(0, matrice.m42) : traslazionePannello;
  }

  // Punti di aggancio reali, non una stima: così lo snap non salta quando la
  // posizione ridotta dipende dall'altezza della riga data/ora.
  function puntiSheet() {
    return [
      { stato: 'piena', valore: traslazionePer('piena') },
      { stato: 'meta', valore: traslazionePer('meta') },
      { stato: 'peek', valore: traslazionePer('peek') }
    ].sort((a, b) => a.valore - b.valore);
  }

  const SNAP_INERZIA = 160;   // ms di proiezione della velocità del gesto
  const SNAP_COLPO = 0.35;    // px/ms: oltre, il gesto sceglie la direzione

  function concludiTrascinamento(velocita) {
    const sheet = $('sheet');
    trascinando = false;
    sheet.classList.remove('trascinando');
    const attuale = traslazioneAttuale();
    const punti = puntiSheet();
    const minimo = punti[0].valore;
    const massimo = punti[punti.length - 1].valore;
    const v = Math.max(-3, Math.min(3, isFinite(velocita) ? velocita : 0));
    // Dove finirebbe il pannello lasciandolo andare con la sua inerzia: la
    // velocità conta più della distanza già percorsa, come in un carrello.
    const proiezione = Math.max(minimo, Math.min(massimo, attuale + v * SNAP_INERZIA));
    // Un colpo deciso deve cambiare stato anche se il pannello è più vicino
    // all'altro punto: si sceglie solo tra i punti nella direzione del gesto.
    let candidati = punti;
    if (v > SNAP_COLPO) candidati = punti.filter((p) => p.valore > attuale + 4);
    else if (v < -SNAP_COLPO) candidati = punti.filter((p) => p.valore < attuale - 4);
    if (!candidati.length) candidati = punti;
    const scelto = candidati.reduce((migliore, p) =>
      Math.abs(p.valore - proiezione) < Math.abs(migliore.valore - proiezione) ? p : migliore, candidati[0]);
    sopprimiClick = true;
    setTimeout(() => { sopprimiClick = false; }, 350);
    if (scelto.stato === 'piena' && statoSheet !== 'piena') impostaDettaglioAperto(false);
    impostaSheet(scelto.stato);
  }

  function abilitaTrascinamento(elemento) {
    let idPuntatore = null;
    let inizioY = 0;
    let inizioX = 0;
    let iniziale = 0;
    let massimo = 0;
    let ultimoY = 0;
    let ultimoT = 0;
    let velocita = 0;
    let attivo = false;
    const sheet = $('sheet');

    const muovi = (evento) => {
      if (evento.pointerId !== idPuntatore) return;
      const dy = evento.clientY - inizioY;
      if (!attivo) {
        if (Math.abs(dy) < 3) return;
        if (Math.abs(evento.clientX - inizioX) > Math.abs(dy) * 1.5) return;
        attivo = true;
        trascinando = true;
        sheet.classList.add('trascinando');
        sheet.style.transition = 'none';
      }
      if (evento.cancelable) evento.preventDefault();
      const ora = performance.now();
      if (ora > ultimoT) velocita = (evento.clientY - ultimoY) / (ora - ultimoT);
      ultimoY = evento.clientY;
      ultimoT = ora;
      // Il pannello si ferma sul punto ridotto vero, non a "altezza - 120":
      // prima si poteva trascinarlo nel vuoto sotto il bordo dello schermo.
      let pixel = iniziale + dy;
      if (pixel < 0) pixel = 0;
      else if (pixel > massimo) pixel = massimo + Math.min(28, (pixel - massimo) * 0.3);
      applicaTrasformazione(pixel, false, true);
    };

    const fine = (evento) => {
      if (evento.pointerId !== idPuntatore) return;
      idPuntatore = null;
      elemento.removeEventListener('pointermove', muovi);
      elemento.removeEventListener('pointerup', fine);
      elemento.removeEventListener('pointercancel', fine);
      if (!attivo) {
        // Un semplice tocco non deve congelare il pannello a metà animazione:
        // si riporta al punto del suo stato.
        const target = traslazionePer(statoSheet);
        if (Math.abs(traslazioneAttuale() - target) > 1) applicaTrasformazione(target, true);
        return;
      }
      attivo = false;
      if (performance.now() - ultimoT > 140) velocita = 0;
      concludiTrascinamento(velocita);
    };

    elemento.addEventListener('pointerdown', (evento) => {
      if (idPuntatore !== null) return;
      if (evento.button !== undefined && evento.button !== 0) return;
      idPuntatore = evento.pointerId;
      inizioY = ultimoY = evento.clientY;
      inizioX = evento.clientX;
      // Fermare subito l'animazione in corso: così la posizione letta è quella
      // vera e il gesto non "salta" al primo movimento.
      sheet.style.transition = 'none';
      iniziale = traslazioneAttuale();
      traslazionePannello = iniziale;
      const punti = puntiSheet();
      massimo = punti[punti.length - 1].valore;
      ultimoT = performance.now();
      velocita = 0;
      attivo = false;
      try { elemento.setPointerCapture(evento.pointerId); } catch (errore) { /* mouse sintetico */ }
      elemento.addEventListener('pointermove', muovi);
      elemento.addEventListener('pointerup', fine);
      elemento.addEventListener('pointercancel', fine);
    });
  }

  // Trascinamento dalla parte scorrevole: in cima al contenuto il gesto apre
  // o chiude il pannello, altrimenti resta lo scroll nativo del browser.
  function abilitaScorrimentoSheet() {
    const corpo = $('sheet-corpo');
    const sheet = $('sheet');
    let inizioY = 0;
    let inizioX = 0;
    let iniziale = 0;
    let massimo = 0;
    let ultimoY = 0;
    let ultimoT = 0;
    let velocita = 0;
    let attivo = false;
    let decisione = 'attesa';   // 'attesa' | 'pannello' | 'browser'

    const rilascia = () => {
      if (!attivo) {
        // Tocco che non è diventato trascinamento (o gesto lasciato al
        // browser): il pannello torna al punto del suo stato se era a metà.
        if (decisione === 'attesa') {
          const target = traslazionePer(statoSheet);
          if (Math.abs(traslazioneAttuale() - target) > 1) applicaTrasformazione(target, true);
        }
        decisione = 'attesa';
        return;
      }
      attivo = false;
      decisione = 'attesa';
      if (performance.now() - ultimoT > 140) velocita = 0;
      concludiTrascinamento(velocita);
    };

    const muovi = (evento) => {
      if (evento.touches.length !== 1) { rilascia(); return; }
      if (decisione === 'browser') return;
      const tocco = evento.touches[0];
      const dy = tocco.clientY - inizioY;
      if (decisione === 'attesa') {
        if (Math.abs(dy) < 4) return;
        if (Math.abs(tocco.clientX - inizioX) > Math.abs(dy) * 0.9) {
          decisione = 'browser';
          return;
        }
        // La scelta si fa al primo movimento, non dopo una soglia: quando lo
        // scroll nativo è già partito il gesto non è più annullabile, ed era
        // il motivo per cui "scorrere dentro per aprire" funzionava a metà.
        const apre = dy < 0 && iniziale > 1;
        const chiude = dy > 0 && corpo.scrollTop <= 0 && iniziale < massimo - 1;
        if (!apre && !chiude) {
          decisione = 'browser';
          return;
        }
        decisione = 'pannello';
        attivo = true;
        trascinando = true;
        sheet.classList.add('trascinando');
        sheet.style.transition = 'none';
        iniziale = traslazioneAttuale();
      }
      if (evento.cancelable) evento.preventDefault();
      const ora = performance.now();
      if (ora > ultimoT) velocita = (tocco.clientY - ultimoY) / (ora - ultimoT);
      ultimoY = tocco.clientY;
      ultimoT = ora;
      let pixel = iniziale + dy;
      if (pixel < 0) pixel = 0;
      else if (pixel > massimo) pixel = massimo + Math.min(28, (pixel - massimo) * 0.3);
      applicaTrasformazione(pixel, false, true);
    };

    corpo.addEventListener('touchstart', (evento) => {
      if (trascinando || evento.touches.length !== 1) return;
      const tocco = evento.touches[0];
      inizioY = ultimoY = tocco.clientY;
      inizioX = tocco.clientX;
      iniziale = traslazioneAttuale();
      const punti = puntiSheet();
      massimo = punti[punti.length - 1].valore;
      ultimoT = performance.now();
      velocita = 0;
      attivo = false;
      decisione = 'attesa';
    }, { passive: true });
    corpo.addEventListener('touchmove', muovi, { passive: false });
    corpo.addEventListener('touchend', rilascia);
    corpo.addEventListener('touchcancel', rilascia);
  }

  /* ------------------------------------------------------------------ *
   * Tab Info
   * ------------------------------------------------------------------ */
  /* ------------------------------------------------------------------ *
   * Menu laterale
   * ------------------------------------------------------------------ */
  function renderInfo() {
    const box = $('menu-info-corpo');
    if (!box || box.dataset.pronto === '1') return;
    box.dataset.pronto = '1';
    window.Interfaccia.monta(box, 'InfoMenu', { aggiornato: aggiornato || 'non disponibile' });
  }

  // "Cancella tutti i dati": preferenze, cache e service worker. Sul server non
  // c'è niente da cancellare, perché l'app non manda dati personali.
  function cancellaDati() {
    try { localStorage.clear(); } catch (errore) { /* storage non disponibile */ }
    if (typeof caches !== 'undefined') {
      caches.keys()
        .then((nomi) => Promise.all(nomi.map((nome) => caches.delete(nome))))
        .catch(() => {});
    }
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
      navigator.serviceWorker.getRegistrations()
        .then((registrazioni) => Promise.all(registrazioni.map((r) => r.unregister())))
        .catch(() => {});
    }
    mostraToast('Dati cancellati. L\'app si riavvia vuota.', 1200);
    setTimeout(() => { try { location.reload(); } catch (errore) { /* niente */ } }, 900);
  }

  function renderLogErrori() {
    const box = $('log-errori');
    if (!box) return;
    const elenco = leggiJSON(K_ERRORI) || [];
    window.Interfaccia.monta(box, 'LogErrori', {
      voci: elenco.slice(0, 10).map((voce) => ({
        tipo: voce.tipo || 'errore',
        quando: new Date(voce.ts || Date.now()).toLocaleString('it-IT'),
        messaggio: voce.messaggio || ''
      }))
    });
  }

  // Segnalare un problema serve solo se chi legge sa versione, dataset e stack:
  // si copia tutto in un testo pronto da incollare in una issue.
  function copiaLogErrori() {
    const elenco = leggiJSON(K_ERRORI) || [];
    const righe = [
      'Muovi Bologna',
      'dataset: ' + (aggiornato || 'sconosciuto'),
      'caricamento dati: ' + (diagnostica.caricamentoMs != null ? diagnostica.caricamentoMs + ' ms' : 'non misurato'),
      'dispositivo: ' + navigator.userAgent,
      ''
    ].concat(elenco.slice(0, 20).map((voce) => {
      const quando = new Date(voce.ts || Date.now()).toISOString();
      return '[' + quando + '] ' + (voce.tipo || 'errore') + ': ' + (voce.messaggio || '') +
        (voce.stack ? '\n' + voce.stack : '');
    }));
    const testo = righe.join('\n');
    const fatto = () => mostraToast('Log copiato negli appunti');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(testo).then(fatto).catch(() => mostraToast('Copia non riuscita'));
      return;
    }
    const area = document.createElement('textarea');
    area.value = testo;
    area.setAttribute('readonly', 'readonly');
    document.body.appendChild(area);
    area.select();
    try { document.execCommand('copy'); fatto(); }
    catch (errore) { mostraToast('Copia non riuscita'); }
    area.remove();
  }

  function leggiIndirizziCache(chiave) {
    const salvati = leggiJSON(K_INDIRIZZI);
    const voce = salvati && salvati[chiave];
    if (!voce || !Array.isArray(voce.luoghi)) return null;
    if (!voce.ts || Date.now() - voce.ts > 7 * 24 * 3600 * 1000) return null;
    return voce.luoghi;
  }

  function salvaIndirizziCache(chiave, luoghi) {
    const salvati = leggiJSON(K_INDIRIZZI) || {};
    const chiavi = Object.keys(salvati);
    if (chiavi.length >= 40) {
      chiavi.sort((a, b) => (salvati[a].ts || 0) - (salvati[b].ts || 0));
      delete salvati[chiavi[0]];
    }
    salvati[chiave] = { ts: Date.now(), luoghi: luoghi };
    try { scrivi(K_INDIRIZZI, JSON.stringify(salvati)); } catch (errore) { /* pieno */ }
  }

  function sincronizzaMenu() {
    renderFermateEvitate();
    renderPreferiti();
    renderViaggi();
    renderEvitate();
    const check = $('menu-abbonamento');
    if (check) check.checked = abbonamento;
    const accessibilita = $('menu-accessibilita');
    if (accessibilita) accessibilita.checked = accessibilitaPreferita();
    aggiornaControlliVoce();
    const quanti = (leggiJSON(K_ERRORI) || []).length;
    const aperto = !!(sel.partenza && sel.destinazione);
    aggiornaShell({ menu: {
      errori: { visibile: quanti > 0, conteggio: quanti ? String(quanti) : '' },
      recente: aperto ? {
        testo: nomeLuogo(sel.partenza) + ' → ' + nomeLuogo(sel.destinazione),
        quando: quandoEtichetta()
      } : null,
      posizione: posizioneUtente ? 'Attiva' : ''
    } });
    const tema = $('menu-tema');
    if (tema) tema.checked = document.documentElement.getAttribute('data-tema') === 'scuro';
    renderNotificheMenu();
  }

  function apriMenu() {
    const drawer = $('drawer');
    if (!drawer) return;
    // Un preferito aggiunto e poi abbandonato senza posto non deve restare
    // nel menu come riga vuota.
    if (!preferitoInCorso) {
      const meta = preferitiMeta();
      const salvati = preferitiSalvati();
      const orfani = meta.extra.filter((voce) => !salvati[voce.slot]);
      if (orfani.length) {
        meta.extra = meta.extra.filter((voce) => !!salvati[voce.slot]);
        const tenuti = meta.extra.map((voce) => voce.slot);
        meta.ordine = meta.ordine.filter((slot) =>
          slot === 'casa' || slot === 'lavoro' || tenuti.indexOf(slot) >= 0);
        orfani.forEach((voce) => { delete meta.nomi[voce.slot]; });
        scriviPreferitiMeta(meta);
      }
    }
    sincronizzaMenu();
    menuAperto = true;
    window.Interfaccia.stato({ menuAperto: true });
    animaIngresso(drawer, 'menu');
    const primo = drawer.querySelector('#menu-posizione');
    if (primo) setTimeout(() => { if (menuAperto) primo.focus(); }, 30);
  }

  function chiudiMenu() {
    menuAperto = false;
    const drawer = $('drawer');
    if (!drawer) return;
    window.Interfaccia.stato({ menuAperto: false });
    if (drawer.contains(document.activeElement)) document.activeElement.blur();
  }

  // Il menu resta per quello che serve a un viaggio: posizione, percorso,
  // viaggi salvati, preferiti. Tutto il resto vive qui, dietro un tasto solo.
  function apriImpostazioni() {
    const pannello = $('impostazioni');
    if (!pannello) return;
    chiudiMenu();
    renderInfo();
    renderFeriale();
    renderMappa();
    renderNotificheMenu();
    renderPendolarismo();
    renderSegnala();
    aggiornaSchermoToggle();
    aggiornaAvvisiVisiviToggle();
    aggiornaNotaFeedbackAvvisi();
    window.Interfaccia.stato({ impostazioniAperte: true });
    const corpo = pannello.querySelector('.impostazioni-corpo');
    if (corpo) corpo.scrollTop = 0;
    const chiudi = $('impostazioni-chiudi');
    if (chiudi) chiudi.focus();
  }

  function chiudiImpostazioni() {
    const pannello = $('impostazioni');
    if (!pannello || pannello.hidden) return;
    window.Interfaccia.stato({ impostazioniAperte: false });
  }

  // Un solo punto per la segnalazione: la fermata aperta, se c'è, finisce già
  // nel corpo della issue; altrimenti si apre il modulo vuoto.
  function renderSegnala() {
    const link = $('menu-segnala');
    if (!link) return;
    const fermata = fermataLive();
    const segnala = fermata
      ? urlSegnalazioneCorsa({ fermata: fermata, linee: lineaDi(fermata).slice(0, 4).join(' · ') })
      : '';
    link.href = segnala || 'https://github.com/SuPeRCoDiNg2012/tper-bus/issues/new';
  }

  /* ------------------------------------------------------------------ *
   * Geolocalizzazione
   * ------------------------------------------------------------------ */
  let posizioneAutomaticaInCorso = false;

  // La posizione diventa la partenza senza che l'utente debba premere nulla.
  function posizioneInPartenza(posizione) {
    const lat = posizione.coords.latitude;
    const lon = posizione.coords.longitude;
    if (!isFinite(lat) || !isFinite(lon)) return;
    const vicina = fermateVicine(lat, lon, 1)[0];
    posizioneUtente = { lat: lat, lon: lon, ts: Date.now() };
    sel.partenza = {
      id: 'geo:' + lat.toFixed(5) + ',' + lon.toFixed(5),
      nome: 'La mia posizione',
      indirizzo: '',
      lat: lat,
      lon: lon,
      zona: vicina ? vicina.zona : '500',
      tipo: 'indirizzo',
      genere: 'indirizzo',
      categoria: 'Posizione attuale',
      gps: true
    };
    impostaInput('partenza');
    aggiornaMarker();
    renderPercorso();
    // Il GPS non sta nell'URL: se prima c'era una partenza scelta a mano, la
    // sostituzione deve sparire anche dall'indirizzo, non restare come residuo.
    aggiornaUrl('replace');
    if (sel.destinazione) {
      calcolaPercorso();
      // All'avvio con uno shortcut (?vai=casa) il pannello era ancora in peek:
      // appena arriva la posizione il percorso deve essere visibile.
      if (statoSheet === 'peek') impostaSheet('meta');
    } else {
      impostaSheet('peek');
      inquadra(false);
    }
  }

  function partenzaDallaPosizione() {
    if (posizioneAutomaticaInCorso || sel.partenza || !navigator.geolocation ||
        vistaAttiva !== 'percorso') return;
    // Con il permesso già negato il browser può non richiamare nessuno dei due
    // callback: si evita di chiedere e di lasciare la partenza bloccata.
    const richiedi = () => {
      if (posizioneAutomaticaInCorso || sel.partenza || vistaAttiva !== 'percorso') return;
      posizioneAutomaticaInCorso = true;
      const guardia = setTimeout(() => { posizioneAutomaticaInCorso = false; }, 9000);
      navigator.geolocation.getCurrentPosition((posizione) => {
        clearTimeout(guardia);
        posizioneAutomaticaInCorso = false;
        // Se nel frattempo l'utente ha scelto una partenza, la sua scelta vince.
        if (sel.partenza || vistaAttiva !== 'percorso') return;
        posizioneInPartenza(posizione);
      }, () => {
        // Permesso negato o GPS spento: la home resta con le fermate, senza errori.
        clearTimeout(guardia);
        posizioneAutomaticaInCorso = false;
      }, { enableHighAccuracy: true, timeout: 8000, maximumAge: 120000 });
    };
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'geolocation' }).then((stato) => {
        if (stato.state !== 'denied') richiedi();
      }).catch(richiedi);
    } else {
      richiedi();
    }
  }

  // La voce del menu «La mia posizione» deve fare quello che dice: usare la
  // posizione come partenza, non solo spostare la mappa.
  function posizioneComePartenza() {
    if (!navigator.geolocation) {
      mostraToast('Geolocalizzazione non supportata da questo browser');
      return;
    }
    // Anche se il menu è stato aperto da linea o orari, la posizione serve al
    // percorso: si torna alla schermata di ricerca prima di impostarla.
    mostraVista('percorso');
    mostraToast('Cerco la tua posizione…');
    navigator.geolocation.getCurrentPosition((posizione) => {
      posizioneInPartenza(posizione);
      mostraToast('Partenza: la tua posizione');
    }, () => {
      mostraToast('Posizione non disponibile.');
    }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
  }

  function vaiVicino() {
    if (!navigator.geolocation) {
      mostraToast('Geolocalizzazione non supportata da questo browser');
      return;
    }
    avviaGps();
    mostraToast('Cerco la tua posizione…');
    // Con il permesso già negato il browser può non richiamare mai il callback
    // d'errore: il messaggio restava su "Cerco la tua posizione…" per sempre.
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'geolocation' }).then((stato) => {
        if (stato.state === 'denied') {
          mostraToast('Posizione bloccata.');
        }
      }).catch(() => { /* Permissions API assente: vale il timeout */ });
    }
    navigator.geolocation.getCurrentPosition((posizione) => {
      mostraPosizioneUtente(posizione);
      const vicine = senzaDoppioni(fermateVicine(posizione.coords.latitude, posizione.coords.longitude, 8)).slice(0, 6);
      if (mappa) {
        mappa.flyTo({
          center: [posizione.coords.longitude, posizione.coords.latitude],
          zoom: 15,
          offset: [0, -120],
          duration: durataMovimento(900)
        });
      }
      mostraVista('percorso');
      impostaSheet('meta');
      renderPercorso();
      if (vicine.length) mostraToast(vicine.length + ' fermate vicine');
    }, () => {
      mostraToast('Posizione non disponibile: restano le fermate vicine.');
    }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
  }

  /* ------------------------------------------------------------------ *
   * PWA
   * ------------------------------------------------------------------ */
  let ricaricaDaAggiornamento = false;

  // L'aggiornamento è una voce del menu: niente banner sopra la mappa.
  let registrazioneAggiornamento = null;
  function mostraAvvisoAggiornamento(registrazione) {
    if (!registrazione) return;
    registrazioneAggiornamento = registrazione;
    aggiornaShell({ menu: { aggiornaVoce: true } });
  }

  function aggiornaApp() {
    aggiornaShell({ menu: { aggiornaVoce: false } });
    ricaricaDaAggiornamento = true;
    const nuovo = registrazioneAggiornamento && (registrazioneAggiornamento.waiting || registrazioneAggiornamento.installing);
    if (nuovo) nuovo.postMessage({ type: 'SKIP_WAITING' });
    else window.location.reload();
  }

  function registraServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    // updateViaCache: 'none' evita che il browser serva dalla cache HTTP una
    // versione vecchia del service worker (e quindi dell'app).
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((registrazione) => {
      // Versione nuova già pronta da una visita precedente.
      if (registrazione.waiting && navigator.serviceWorker.controller) mostraAvvisoAggiornamento(registrazione);
      registrazione.addEventListener('updatefound', () => {
        const nuovo = registrazione.installing;
        if (!nuovo) return;
        nuovo.addEventListener('statechange', () => {
          if (nuovo.state === 'installed' && navigator.serviceWorker.controller) {
            mostraAvvisoAggiornamento(registrazione);
          }
        });
      });
    }).catch(() => { /* non bloccante */ });

    // La pagina si ricarica solo dopo che l'utente ha accettato l'aggiornamento.
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!ricaricaDaAggiornamento) return;
      ricaricaDaAggiornamento = false;
      window.location.reload();
    });

    // Tocco su una notifica mentre l'app è già aperta: il service worker non
    // può aprirla due volte, quindi manda la fermata qui.
    navigator.serviceWorker.addEventListener('message', (evento) => {
      const dati = evento.data || {};
      if (dati.tipo === 'evento' && dati.evento) { riceviEventoPush(dati.evento); return; }
      if (dati.tipo === 'linea' && dati.nome) { apriLinea(dati.nome); return; }
      if (dati.tipo !== 'fermata') return;
      const fermata = fermataPerId(dati.id);
      if (fermata) apriOrari(fermata);
    });
  }

  function gestisciInstallazione() {
    window.addEventListener('beforeinstallprompt', (evento) => {
      evento.preventDefault();
      eventoInstallazione = evento;
      aggiornaShell({ menu: { installaVoce: true } });
    });
    const installa = async () => {
      aggiornaShell({ menu: { installaVoce: false } });
      if (!eventoInstallazione) {
        mostraToast('Usa il menu del browser → "Aggiungi a schermata home"');
        return;
      }
      eventoInstallazione.prompt();
      await eventoInstallazione.userChoice;
      eventoInstallazione = null;
    };
    window.installaApp = installa;
  }

  /* ------------------------------------------------------------------ *
   * Eventi
   * ------------------------------------------------------------------ */
  function collegaEventi() {
    // ---- Azioni React dell'involucro (menu, impostazioni, pannelli) ----
    if (window.Interfaccia && window.Interfaccia.registra) {
      window.Interfaccia.registra('apri-menu', apriMenu);
      window.Interfaccia.registra('chiudi-menu', chiudiMenu);
      window.Interfaccia.registra('apri-impostazioni', apriImpostazioni);
      window.Interfaccia.registra('impostazioni-indietro', () => { chiudiImpostazioni(); apriMenu(); });
      window.Interfaccia.registra('chiudi-impostazioni', chiudiImpostazioni);
      window.Interfaccia.registra('torna-indietro', tornaIndietro);
      window.Interfaccia.registra('chiudi-pannello', (id) => {
        if (!id) return;
        const focus = pannelloFocusPrecedente && pannelloFocusPrecedente.id === id
          ? pannelloFocusPrecedente.el : null;
        if (pannelloFocusPrecedente && pannelloFocusPrecedente.id === id) pannelloFocusPrecedente = null;
        window.Interfaccia.pannello(id, null, false);
        riportaFocus(elementoFocusabile(focus) ? focus : $('btn-menu'));
      });
      window.Interfaccia.registra('interruzione-alternativa', (dettaglio) => {
        if (!dettaglio) return;
        window.Interfaccia.pannello(dettaglio.id, null, false);
        if (dettaglio.linea) {
          routing.chiave = null;
          calcolaPercorso({ evita: [dettaglio.linea] });
          mostraToast('Cerco un percorso senza la linea ' + dettaglio.linea);
        }
      });
      window.Interfaccia.registra('interruzione-fermata', (dettaglio) => {
        if (!dettaglio) return;
        const trovata = fermataPerId(dettaglio.idFermata);
        if (trovata) {
          window.Interfaccia.pannello(dettaglio.id, null, false);
          apriOrari(trovata);
        }
      });
      window.Interfaccia.registra('dettagli-stato', apriDettagliStato);
      window.Interfaccia.registra('riprova-offline', (pulsante) => {
        void riprovaDati(pulsante || $('pill-offline'));
      });
      window.Interfaccia.registra('segui-bus-chiudi', fermaSeguiBus);
      window.Interfaccia.registra('mezzo-chiudi', () => aggiornaShell({ mezzoScheda: null }));
      window.Interfaccia.registra('segui-bus-scendi', scegliDiscesaSeguita);
      window.Interfaccia.registra('segui-bus-cambia', cambiaFermataSeguita);
      window.Interfaccia.registra('proposta-push-no', () => aggiornaShell({ propostaPush: null }));
      window.Interfaccia.registra('proposta-push-ok', confermaPropostaPush);
      window.Interfaccia.registra('avviso-ok', confermaAvvisoVisivo);
      window.Interfaccia.registra('aggiorna-app', aggiornaApp);
      window.Interfaccia.registra('installa', () => {
        if (window.installaApp) window.installaApp();
        else mostraToast('Usa il menu del browser → "Aggiungi a schermata home"');
      });
    }
    // Il badge del mezzo vive anche fuori dal foglio (barra «Segui questo
    // bus»): la delega sul documento apre il dettaglio anche lì, mentre il
    // foglio continua a gestire il proprio clic senza doppioni.
    document.addEventListener('click', (evento) => {
      const mezzoApri = evento.target.closest('[data-mezzo-apri]');
      if (!mezzoApri || mezzoApri.closest('#sheet-corpo')) return;
      apriMezzoScheda(mezzoApri.getAttribute('data-mezzo-apri'),
        mezzoApri.getAttribute('data-mezzo-busone') || '');
    });
    // ---- Prima apertura e tasto indietro ----
    window.Interfaccia.registra('onboarding-avanti', () => {
      if (!onboarding.personalizza) { avviaProfiloPredefinito(); return; }
      const passi = passiOnboarding();
      if (onboarding.passo >= passi.length - 1) { applicaScelteOnboarding(); return; }
      onboarding.passo += 1;
      aggiornaOnboarding();
    });
    window.Interfaccia.registra('onboarding-indietro', () => {
      if (onboarding.passo > 0) {
        onboarding.passo -= 1;
        aggiornaOnboarding();
      }
    });
    window.Interfaccia.registra('onboarding-chiudi', chiudiConfigurazioneRiaperta);
    window.Interfaccia.registra('onboarding-profilo', (profilo) => {
      if (profilo === 'personalizza') {
        onboarding.personalizza = true;
        onboarding.passo = 1;
        aggiornaOnboarding();
      } else {
        avviaProfiloPredefinito();
      }
    });
    window.Interfaccia.registra('onboarding-bisogno', (dettaglio) => {
      if (!dettaglio || !dettaglio.id) return;
      const posizione = onboarding.bisogni.indexOf(dettaglio.id);
      if (dettaglio.scelto && posizione === -1) onboarding.bisogni.push(dettaglio.id);
      else if (!dettaglio.scelto && posizione !== -1) onboarding.bisogni.splice(posizione, 1);
      aggiornaStatoOnboarding();
    });
    window.Interfaccia.registra('onboarding-campo', (dettaglio) => {
      if (!dettaglio || !dettaglio.nome) return;
      onboarding.scelte[dettaglio.nome] = dettaglio.valore;
      aggiornaStatoOnboarding();
    });
    window.addEventListener('popstate', indietroBrowser);
    $('menu-errori').addEventListener('click', () => {
      const box = $('log-errori');
      if (!box) return;
      const apri = box.hidden;
      aggiornaShell({ logErrori: apri });
      if (apri) renderLogErrori();
    });
    $('btn-zoom-piu').addEventListener('click', () => {
      if (mappa) mappa.zoomIn({ duration: durataMovimento(220) });
    });
    $('btn-zoom-meno').addEventListener('click', () => {
      if (mappa) mappa.zoomOut({ duration: durataMovimento(220) });
    });
    $('btn-3d').addEventListener('click', () => imposta3D(!mappa3d));
    const btnInterruzioni = $('btn-interruzioni');
    if (btnInterruzioni) btnInterruzioni.addEventListener('click', mostraInterruzioni);
    $('btn-bussola').addEventListener('click', () => {
      if (mappa) mappa.easeTo({ bearing: 0, duration: durataMovimento(350) });
    });
    $('btn-geo').addEventListener('click', vaiVicino);
    /* binding spostato sopra: btn-menu-destra torna indietro */
    $('barra-percorso').addEventListener('click', () => {
      apriCerca(sel.partenza ? 'destinazione' : 'partenza');
    });
    // Notifiche ad app chiusa: la riga compare solo con il Worker configurato.
    const pushMenu = $('menu-push');
    if (pushMenu) {
      pushMenu.addEventListener('change', async (evento) => {
        if (!window.Push) return;
        if (evento.target.checked) {
          const esito = await Push.attiva(silenzioPush());
          if (esito.esito !== 'ok') {
            evento.target.checked = false;
            const messaggi = {
              'non-configurato': 'Funzione non configurata',
              'non-supportato': 'Questo browser non supporta il push',
              denied: 'Notifiche bloccate dalle impostazioni del sito',
              errore: 'Iscrizione non riuscita, riprova'
            };
            mostraToast(messaggi[esito.esito] || 'Notifiche non attivate');
          } else {
            sincronizzaPush();
            mostraToast('Notifiche attive anche ad app chiusa');
          }
        } else {
          await Push.spegni();
          mostraToast('Notifiche ad app chiusa disattivate');
        }
        renderNotificheMenu();
      });
    }
    const pushRitardi = $('menu-push-ritardi');
    if (pushRitardi) {
      pushRitardi.addEventListener('change', (evento) => {
        scrivi(K_PUSH_RITARDI, evento.target.checked ? '1' : '0');
        sincronizzaPush();
        mostraToast(evento.target.checked
          ? 'Avvisi di ritardo attivi'
          : 'Avvisi di ritardo spenti');
      });
    }
    const pushProva = $('menu-push-prova');
    if (pushProva) pushProva.addEventListener('click', provaNotificaPush);
    const silenzioDa = $('menu-push-silenzio-da');
    const silenzioA = $('menu-push-silenzio-a');
    if (silenzioDa && silenzioA) {
      const aggiornaSilenzio = () => {
        const da = silenzioDa.value;
        const a = silenzioA.value;
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(da) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(a)) {
          renderNotificheMenu();
          mostraToast('Scegli due orari validi per il silenzio dei push');
          return;
        }
        const scelte = scriviSilenzioPush({ da: da, a: a });
        renderNotificheMenu();
        sincronizzaPush();
        mostraToast(scelte.da === scelte.a
          ? 'Silenzio dei push spento'
          : 'Silenzio dei push: ' + testoFasciaSilenzio(scelte));
      };
      silenzioDa.addEventListener('change', aggiornaSilenzio);
      silenzioA.addEventListener('change', aggiornaSilenzio);
    }
    // Il menu e il tasto indietro sono pulsanti React (azione apri-menu / torna-indietro).

    // ---- Mini-card fermata ----
    $('mini-chiudi').addEventListener('click', chiudiMini);
    $('mini-fermata').addEventListener('click', (evento) => {
      const lineaMini = evento.target.closest('[data-mini-linea]');
      if (lineaMini && miniFermata) {
        apriOrari(miniFermata, { linea: lineaMini.getAttribute('data-mini-linea') });
        return;
      }
      if (miniFermata && evento.target.closest('#mini-nome, .mini-arrivi')) {
        apriOrari(miniFermata);
        return;
      }
      const bottone = evento.target.closest('[data-mini]');
      if (!bottone || !miniFermata) return;
      const azione = bottone.getAttribute('data-mini');
      if (azione === 'orari') { apriOrari(miniFermata); return; }
      const f = miniFermata;
      if (azione === 'condividi') { condividiFermata(f); return; }
      chiudiMini();
      selezionaFermata(azione === 'indicazioni' ? 'destinazione' : azione, f);
    });

    // ---- Finestra data e ora ----
    window.Interfaccia.registra('chiudi-quando', chiudiSelettoreQuando);
    window.Interfaccia.registra('applica-quando', applicaSelettoreQuando);
    window.Interfaccia.registra('quando-oggi', () => {
      qmData = oggiISO();
      aggiornaShell({ quando: { data: qmData } });
    });
    window.Interfaccia.registra('quando-adesso', () => {
      qmAdesso = true;
      qmModo = 'partenza';
      qmData = oggiISO();
      qmOra = oraAdesso();
      aggiornaShell({ quando: { modo: qmModo, data: qmData, ora: qmOra } });
    });
    window.Interfaccia.registra('quando-giorno', (delta) => spostaGiornoQm(delta));
    window.Interfaccia.registra('quando-modo', (modo) => {
      qmModo = modo === 'arrivo' ? 'arrivo' : 'partenza';
      if (qmModo === 'arrivo') qmAdesso = false;
      aggiornaQmTabs();
    });
    window.Interfaccia.registra('quando-campo', (dettaglio) => {
      if (!dettaglio || !dettaglio.campo) return;
      if (dettaglio.campo === 'data') qmData = dettaglio.valore || '';
      else if (dettaglio.campo === 'ora') qmOra = dettaglio.valore || '';
      qmAdesso = false;
      aggiornaShell({ quando: { [dettaglio.campo]: dettaglio.valore || '' } });
    });

    // ---- Menu laterale ----
    $('menu-abbonamento').addEventListener('change', (evento) => {
      impostaAbbonamento(evento.target.checked);
      renderPercorso();
    });
    $('menu-posizione').addEventListener('click', () => { chiudiMenu(); posizioneComePartenza(); });
    $('menu-onboarding').addEventListener('click', () => {
      chiudiImpostazioni();
      mostraOnboarding(true);
    });
    const schermoRiga = $('menu-schermo');
    if (schermoRiga) {
      schermoRiga.addEventListener('change', (evento) => { impostaSchermo(evento.target.checked); });
    }
    const voceRiga = $('menu-voce');
    if (voceRiga) {
      voceRiga.addEventListener('change', (evento) => { impostaVoce(evento.target.checked); });
    }
    const avvisiVisiviRiga = $('menu-avvisi-visivi');
    if (avvisiVisiviRiga) {
      avvisiVisiviRiga.addEventListener('change', (evento) => {
        impostaAvvisiVisivi(evento.target.checked);
      });
    }
    const provaAvvisoBtn = $('menu-avvisi-prova');
    if (provaAvvisoBtn) {
      provaAvvisoBtn.addEventListener('click', async () => {
        if (!avvisiVisiviAttivi()) await impostaAvvisiVisivi(true, true);
        provaAvviso();
      });
    }
    const silenziaBtn = $('menu-avvisi-silenzia');
    if (silenziaBtn) silenziaBtn.addEventListener('click', () => silenziaAvvisi(15));
    const feedbackSi = $('feedback-avviso-si');
    if (feedbackSi) feedbackSi.addEventListener('click', () => rispondiFeedbackAvviso(true));
    const feedbackNo = $('feedback-avviso-no');
    if (feedbackNo) feedbackNo.addEventListener('click', () => rispondiFeedbackAvviso(false));
    const feedbackChiudi = $('feedback-avviso-chiudi');
    if (feedbackChiudi) feedbackChiudi.addEventListener('click', () => {
      aggiornaShell({ feedbackAvviso: null });
      ultimoAvvisoConfermato = null;
      clearTimeout(timerFeedbackAvviso);
    });
    const invitoAttiva = $('invito-avvisi-attiva');
    if (invitoAttiva) invitoAttiva.addEventListener('click', async () => {
      await impostaAvvisiVisivi(true, true);
      provaAvviso();
    });
    const invitoDopo = $('invito-avvisi-dopo');
    if (invitoDopo) invitoDopo.addEventListener('click', () => chiudiInvitoAvvisi(true));
    window.Interfaccia.registra('riprendi-navigazione', riprendiNavigazione);
    window.Interfaccia.registra('riprendi-nav-chiudi', () => {
      aggiornaShell({ riprendiNav: false });
      try { localStorage.removeItem(K_NAV); } catch (errore) { /* storage negato */ }
    });
    const invitoChiudi = $('invito-avvisi-chiudi');
    if (invitoChiudi) invitoChiudi.addEventListener('click', () => chiudiInvitoAvvisi(true));
    const accessibilitaRiga = $('menu-accessibilita');
    if (accessibilitaRiga) {
      accessibilitaRiga.addEventListener('change', (evento) => {
        impostaAccessibilita(evento.target.checked);
      });
    }
    $('menu-notifiche').addEventListener('click', () => { attivaNotificheMenu(); });
    // Promemoria feriale: ora e preferito si salvano appena cambiano.
    const ferialeToggle = $('menu-feriale');
    if (ferialeToggle) {
      ferialeToggle.addEventListener('change', (evento) => { impostaFeriale(evento.target.checked); });
    }
    const ferialeOra = $('menu-feriale-ora');
    if (ferialeOra) {
      ferialeOra.addEventListener('change', () => {
        scriviFeriale({ ora: /^\d{2}:\d{2}$/.test(ferialeOra.value) ? ferialeOra.value : '07:35' });
        renderFeriale();
        sincronizzaPush();
      });
    }
    const ferialeLuogo = $('menu-feriale-luogo');
    if (ferialeLuogo) {
      ferialeLuogo.addEventListener('change', () => {
        scriviFeriale({ slot: ferialeLuogo.value });
        renderFeriale();
        sincronizzaPush();
      });
    }
    $('menu-mappa-area').addEventListener('click', salvaAreaVisibile);
    $('menu-mappa-salva').addEventListener('click', salvaMappaCasa);
    $('menu-mappa-corridoio').addEventListener('click', salvaCorridoioViaggi);
    $('menu-mappa-svuota').addEventListener('click', svuotaMappa);
    $('menu-esporta').addEventListener('click', scaricaBackup);
    $('menu-importa').addEventListener('change', (evento) => {
      const file = evento.target.files && evento.target.files[0];
      // Svuotato subito: senza, riscegliere lo stesso file non scatenerebbe
      // nessun evento e il ripristino sembrerebbe non funzionare.
      evento.target.value = '';
      ripristinaBackup(file);
    });
    $('menu-testo-livello').addEventListener('change', (evento) => {
      applicaTesto(evento.target.value, true);
    });
    $('menu-tema').addEventListener('change', (evento) => {
      applicaTema(evento.target.checked, true);
    });
    // Senza una scelta salvata il tema segue il sistema, anche se cambia
    // mentre l'app è aperta.
    const scuroDiSistema = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    if (scuroDiSistema && scuroDiSistema.addEventListener) {
      scuroDiSistema.addEventListener('change', () => {
        if (!leggi(K_TEMA)) applicaTema(temaPreferito(), false);
      });
    }
    $('menu-contrasto').addEventListener('change', (evento) => {
      applicaContrasto(evento.target.checked, true);
    });
    $('menu-dislessia').addEventListener('change', (evento) => {
      applicaFontLeggibile(evento.target.checked, true);
    });
    $('menu-semplice').addEventListener('change', (evento) => {
      applicaSemplice(evento.target.checked, true);
      mostraToast(evento.target.checked ? 'Modalità semplice attiva' : 'Modalità semplice spenta');
    });
    const contrastoDiSistemaMq = window.matchMedia ? window.matchMedia('(prefers-contrast: more)') : null;
    if (contrastoDiSistemaMq && contrastoDiSistemaMq.addEventListener) {
      contrastoDiSistemaMq.addEventListener('change', () => {
        if (!leggi(K_CONTRASTO)) applicaContrasto(contrastoDiSistema(), false);
      });
    }
    $('menu-aggiorna-dati').addEventListener('click', aggiornaDatiManuale);
    $('menu-stato-servizio').addEventListener('click', apriStatoServizio);
    $('menu-notizie').addEventListener('click', apriNotizie);
    $('menu-deviazioni').addEventListener('click', apriDeviazioni);
    $('menu-dati').addEventListener('click', apriDatiPersonali);
    $('menu-faq').addEventListener('click', apriFaq);
    $('menu-sos').addEventListener('click', chiamaSos);
    $('menu-zone').addEventListener('change', (evento) => {
      applicaZone(evento.target.checked, true);
      if (evento.target.checked) mostraToast('Tocca un’area o un numero per la zona');
    });
    LIVELLI_MAPPA.forEach((chiave) => {
      const input = $('menu-layer-' + chiave);
      if (input) input.addEventListener('change', (evento) => impostaLivelloMappa(chiave, evento.target.checked));
    });
    $('menu-recente').addEventListener('click', () => {
      chiudiMenu();
      routing.chiave = null;
      mostraVista('percorso');
      impostaSheet('meta');
      calcolaPercorso();
    });
    $('menu-viaggi').addEventListener('click', (evento) => {
      const apri = evento.target.closest('[data-viaggio]');
      if (apri) { apriViaggioSalvato(apri.getAttribute('data-viaggio')); return; }
      const togli = evento.target.closest('[data-rimuovi-viaggio]');
      if (togli) rimuoviViaggio(togli.getAttribute('data-rimuovi-viaggio'));
    });
    $('menu-info').addEventListener('toggle', () => { if ($('menu-info').open) renderInfo(); });
    // I campi della scheda percorso sono disegnati da React: un solo listener
    // delegato sul contenitore stabile li collega anche dopo ogni ridisegno.
    $('sheet-corpo').addEventListener('change', (evento) => {
      const t = evento.target;
      if (!t || !t.id) return;
      switch (t.id) {
        case 'input-ora': aggiornaQuando(routing.giorno, t.value, false); break;
        case 'input-data': aggiornaQuando(t.value, routing.orario, false); break;
        case 'check-accessibilita': impostaAccessibilita(t.checked); break;
        case 'check-step-free': impostaStepFree(t.checked); break;
        case 'input-max-cambi': impostaMaxCambi(t.value); break;
        case 'check-meno-cammino': impostaMenoCammino(t.checked); break;
        case 'check-affidabile': impostaAffidabile(t.checked); break;
        case 'input-camminata': {
          const scelto = parseInt(t.value, 10);
          camminata = Math.min(CAMMINATA_MAX, Math.max(CAMMINATA_MIN, isFinite(scelto) ? scelto : CAMMINATA_DEFAULT));
          scrivi(K_CAMMINATA, String(camminata));
          preparaCammini(true);
          routing.chiave = null;
          calcolaPercorso();
          break;
        }
        case 'check-abbonamento':
          impostaAbbonamento(t.checked);
          sincronizzaMenu();
          renderPercorso();
          break;
        default: break;
      }
    });
    $('input-evita').addEventListener('keydown', (evento) => {
      if (evento.key !== 'Enter') return;
      evento.preventDefault();
      const aggiungi = document.querySelector('[data-azione="evita-aggiungi"]');
      if (aggiungi) aggiungi.click();
    });
    // Pannello tecnico: le stesse azioni delle preferenze, più il relay.
    $('admin-chiudi').addEventListener('click', chiudiAdmin);
    $('admin').addEventListener('click', (evento) => {
      if (evento.target === $('admin')) { chiudiAdmin(); return; }
      const togliFermata = evento.target.closest('[data-fermata-evita-rimuovi]');
      if (togliFermata) { alternaFermataEvitata(togliFermata.getAttribute('data-fermata-evita-rimuovi')); return; }
      const togli = evento.target.closest('[data-evita-rimuovi]');
      if (togli) { rimuoviLineaEvitata(togli.getAttribute('data-evita-rimuovi')); return; }
      const pulsante = evento.target.closest('[data-azione]');
      if (!pulsante) return;
      const azione = pulsante.getAttribute('data-azione');
      if (azione === 'evita-aggiungi') aggiungiLineaEvitata();
      if (azione === 'salva-proxy') salvaProxy();
      if (azione === 'azzera-proxy') {
        localStorage.removeItem(K_PROXY);
        const campo = $('input-proxy');
        if (campo) campo.value = '';
        live.items = []; live.ts = 0; live.stato = 'idle';
        mostraToast('Relay predefinito ripristinato');
        caricaLive(true);
      }
    });
    $('drawer').addEventListener('click', (evento) => {
      const togliFermata = evento.target.closest('[data-fermata-evita-rimuovi]');
      if (togliFermata) { alternaFermataEvitata(togliFermata.getAttribute('data-fermata-evita-rimuovi')); return; }
      const togli = evento.target.closest('[data-evita-rimuovi]');
      if (togli) {
        rimuoviLineaEvitata(togli.getAttribute('data-evita-rimuovi'));
        return;
      }
      const pulsante = evento.target.closest('[data-azione]');
      if (!pulsante) return;
      const azione = pulsante.getAttribute('data-azione');
      if (azionePreferito(azione, pulsante)) return;
      if (azione === 'evita-aggiungi') { aggiungiLineaEvitata(); return; }
      if (azione === 'salva-proxy') salvaProxy();
      if (azione === 'cancella-log') {
        localStorage.removeItem(K_ERRORI);
        renderLogErrori();
        sincronizzaMenu();
      }
      if (azione === 'azzera-proxy') {
        localStorage.removeItem(K_PROXY);
        const campo = $('input-proxy');
        if (campo) campo.value = '';
        live.items = []; live.ts = 0; live.stato = 'idle';
        mostraToast('Relay predefinito ripristinato');
        caricaLive(true);
      }
      if (azione === 'installa') {
        if (window.installaApp) window.installaApp();
        else mostraToast('Usa il menu del browser → "Aggiungi a schermata home"');
      }
      if (azione === 'copia-log') {
        copiaLogErrori();
        return;
      }
      if (azione === 'cancella-dati') {
        cancellaDati();
        return;
      }
    });
    document.addEventListener('keydown', (evento) => {
      if (evento.key === 'Tab') {
        const dialogo = dialogoModaleAperto();
        if (dialogo) intrappolaFocus(evento, dialogo);
        return;
      }
      if (evento.key !== 'Escape') return;
      if (!$('quando-modale').hidden) { chiudiSelettoreQuando(); return; }
      if (!$('admin').hidden) { chiudiAdmin(); return; }
      if ($('onboarding') && !$('onboarding').hidden) {
        if (onboarding.riaperto) chiudiConfigurazioneRiaperta();
        return;
      }
      if ($('proposta-push') && !$('proposta-push').hidden) {
        const no = $('proposta-push-no');
        if (no) no.click();
        return;
      }
      if (!$('impostazioni').hidden) { chiudiImpostazioni(); apriMenu(); return; }
      if (menuAperto) { chiudiMenu(); return; }
      if (!$('cerca').hidden) { chiudiOverlay(); return; }
      if (miniFermata) { chiudiMini(); return; }
    });

    // ---- Ricerca a tutto schermo: due campi, stesso elenco ----
    const inputCerca = $('cerca-input');
    const inputPartenza = $('cerca-partenza');
    const cercaTesto = debounce(() => {
      if (!campoAttivo) return;
      const campo = campoRicerca(campoAttivo);
      if (campo) apriSuggerimenti(campoAttivo, campo.value);
    }, 260);
    const collegaCampoRicerca = (campo, ruolo) => {
      if (!campo) return;
      campo.addEventListener('focus', () => {
        if (campoAttivo === ruolo) return;
        campoAttivo = ruolo;
        aggiornaPulisci();
        apriSuggerimenti(ruolo, campo.value);
      });
      campo.addEventListener('input', () => {
        campoAttivo = ruolo;
        aggiornaPulisci();
        // Porta di servizio: «admin» apre le impostazioni tecniche, sia dal
        // campo della partenza sia da quello della destinazione.
        if (campo.value.trim().toLowerCase() === 'admin') {
          campo.value = '';
          aggiornaPulisci();
          chiudiOverlay();
          apriAdmin();
          return;
        }
        cercaTesto();
      });
      campo.addEventListener('keydown', (evento) => {
        if (evento.key === 'Enter') {
          evento.preventDefault();
          const primo = $('overlay-lista').querySelector('[data-voce], [data-linea], [data-indirizzo], [data-posizione], [data-servizio]');
          if (primo) primo.click();
        } else if (evento.key === 'ArrowDown' || evento.key === 'ArrowUp') {
          // Le frecce portano il focus dalla tastiera ai suggerimenti: senza,
          // chi non usa il mouse deve tabulare per ogni voce.
          evento.preventDefault();
          muoviFocusSuggerimenti(evento.key === 'ArrowDown' ? 1 : -1);
        } else if (evento.key === 'Escape') {
          chiudiOverlay();
        }
      });
    };
    collegaCampoRicerca(inputCerca, 'destinazione');
    collegaCampoRicerca(inputPartenza, 'partenza');
    $('overlay-lista').addEventListener('keydown', (evento) => {
      if (evento.key === 'ArrowDown' || evento.key === 'ArrowUp') {
        evento.preventDefault();
        muoviFocusSuggerimenti(evento.key === 'ArrowDown' ? 1 : -1);
      }
    });
    $('cerca-indietro').addEventListener('click', chiudiOverlay);
    const cercaPreferiti = $('cerca-preferiti');
    if (cercaPreferiti) cercaPreferiti.addEventListener('click', (evento) => {
      const chip = evento.target.closest('[data-cerca-pref]');
      if (!chip) return;
      const slot = chip.getAttribute('data-cerca-pref');
      const scelto = preferitiValidi().find((voce) => voce.slot === slot);
      if (scelto) selezionaFermata(campoAttivo || 'destinazione', scelto.luogo);
      else apriCercaPreferito(slot);
    });
    // ---- Ricerca a voce ----
    // Web Speech API del browser: dove non c'è, il pulsante resta nascosto e
    // non si chiede nessun permesso. L'audio lo elabora il servizio del
    // browser, non l'app (dichiarato nella privacy policy).
    const voceBtn = $('cerca-voce');
    const Riconoscimento = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (voceBtn && Riconoscimento) {
      aggiornaShell({ cerca: { voce: true } });
      voceBtn.addEventListener('click', () => {
        if (voceAscolto) {
          try { voceAscolto.abort(); } catch (errore) { /* già fermo */ }
          voceAscolto = null;
          aggiornaShell({ cerca: { ascolto: false } });
          return;
        }
        let riconoscimento = null;
        try {
          riconoscimento = new Riconoscimento();
        } catch (errore) {
          mostraToast('Ricerca a voce non disponibile');
          return;
        }
        riconoscimento.lang = document.documentElement.lang === 'en' ? 'en-US' : 'it-IT';
        riconoscimento.interimResults = false;
        riconoscimento.maxAlternatives = 1;
        riconoscimento.onresult = (evento) => {
          const voce = evento.results && evento.results[0] && evento.results[0][0];
          const testo = voce ? String(voce.transcript || '').trim() : '';
          if (!testo) return;
          const campo = campoRicerca(campoAttivo || 'destinazione') || inputCerca;
          if (campo) campo.value = testo;
          aggiornaPulisci();
          apriSuggerimenti(campoAttivo || 'destinazione', testo);
        };
        riconoscimento.onerror = (evento) => {
          if (evento.error === 'not-allowed' || evento.error === 'service-not-allowed') {
            mostraToast('Microfono non consentito');
          } else if (evento.error === 'no-speech') {
            mostraToast('Non ho sentito niente: riprova');
          }
        };
        riconoscimento.onend = () => {
          voceAscolto = null;
          aggiornaShell({ cerca: { ascolto: false } });
        };
        voceAscolto = riconoscimento;
        aggiornaShell({ cerca: { ascolto: true } });
        try {
          riconoscimento.start();
        } catch (errore) {
          voceAscolto = null;
          aggiornaShell({ cerca: { ascolto: false } });
        }
      });
    }
    // Focus trap: con la ricerca aperta il Tab gira dentro l'overlay, non
    // finisce sulla mappa o sul pannello che stanno sotto.
    $('cerca').addEventListener('keydown', (evento) => {
      if (evento.key !== 'Tab') return;
      const elementi = Array.prototype.filter.call(
        $('cerca').querySelectorAll('button, input, [tabindex]:not([tabindex="-1"])'),
        (el) => !el.hidden && el.offsetParent !== null
      );
      if (!elementi.length) return;
      const primo = elementi[0];
      const ultimo = elementi[elementi.length - 1];
      if (evento.shiftKey && document.activeElement === primo) {
        evento.preventDefault();
        ultimo.focus();
      } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault();
        primo.focus();
      }
    });
    $('cerca-pulisci').addEventListener('click', () => {
      const campo = campoRicerca(campoAttivo) || inputCerca;
      if (campo) campo.value = '';
      aggiornaPulisci();
      apriSuggerimenti(campoAttivo, '');
      if (campo) campo.focus();
    });
    $('cerca-area').addEventListener('click', () => {
      const area = suggerimenti.area ? null : areaMappa();
      if (!suggerimenti.area && !area) {
        mostraToast('Muovi la mappa e riprova');
        return;
      }
      suggerimenti.area = area;
      aggiornaCercaArea();
      const campo = campoRicerca(campoAttivo) || inputCerca;
      apriSuggerimenti(campoAttivo, campo ? campo.value : '');
      if (campo) campo.focus();
    });
    $('cerca-scambia').addEventListener('click', () => {
      const partenza = sel.partenza;
      sel.partenza = sel.destinazione;
      sel.destinazione = partenza;
      impostaInput('partenza');
      impostaInput('destinazione');
      sincronizzaCampiRicerca();
      aggiornaMarker();
      salvaTratta();
      aggiornaBarra();
      routing.chiave = null;
      if (sel.partenza && sel.destinazione) calcolaPercorso();
      const campo = campoRicerca(campoAttivo) || inputCerca;
      if (campo) {
        campo.focus();
        apriSuggerimenti(campoAttivo, campo.value);
      }
    });
    $('overlay-lista').addEventListener('click', (evento) => {
      // Recenti modificabili: la X toglie la voce, "Modifica" mostra le X.
      const rimuovi = evento.target.closest('[data-rimuovi]');
      if (rimuovi) {
        const id = rimuovi.getAttribute('data-rimuovi');
        const ids = (leggiJSON(K_RECENTI) || []).filter((voce) => voce !== id);
        scrivi(K_RECENTI, JSON.stringify(ids));
        apriSuggerimenti(campoAttivo, suggerimenti.query);
        return;
      }
      const servizio = evento.target.closest('[data-servizio]');
      if (servizio) {
        const quale = servizio.getAttribute('data-servizio');
        if (quale === 'rivendite') apriRivendite();
        else if (quale === 'bici' || quale === 'colonnine') apriPuntiMappa(quale);
        return;
      }
      const linea = evento.target.closest('[data-linea]');
      if (linea) {
        apriLinea(linea.getAttribute('data-linea'));
        return;
      }
      const modifica = evento.target.closest('[data-azione="modifica-recenti"]');
      if (modifica) {
        suggerimenti.modifica = !suggerimenti.modifica;
        disegnaSuggerimenti();
        return;
      }
      const chip = evento.target.closest('[data-chip]');
      if (chip) {
        const testo = chip.getAttribute('data-chip') || '';
        inputCerca.value = testo;
        aggiornaPulisci();
        apriSuggerimenti(campoAttivo, testo);
        inputCerca.focus();
        return;
      }
      const miaPosizione = evento.target.closest('[data-posizione]');
      if (miaPosizione) {
        if (!posizioneUtente) {
          chiudiOverlay();
          posizioneComePartenza();
          return;
        }
        const vicina = fermateVicine(posizioneUtente.lat, posizioneUtente.lon, 1)[0];
        scegliLuogo('partenza', {
          id: 'geo:' + posizioneUtente.lat.toFixed(5) + ',' + posizioneUtente.lon.toFixed(5),
          nome: 'La mia posizione',
          indirizzo: '',
          lat: posizioneUtente.lat,
          lon: posizioneUtente.lon,
          zona: vicina ? vicina.zona : '500',
          tipo: 'indirizzo',
          genere: 'indirizzo',
          categoria: 'Posizione attuale',
          gps: true
        });
        return;
      }
      const indirizzo = evento.target.closest('[data-indirizzo]');
      if (indirizzo) {
        const lat = parseFloat(indirizzo.getAttribute('data-lat'));
        const lon = parseFloat(indirizzo.getAttribute('data-lon'));
        if (!isFinite(lat) || !isFinite(lon)) return;
        const vicina = fermateVicine(lat, lon, 1)[0];
        const ruolo = indirizzo.getAttribute('data-ruolo') || campoAttivo || 'destinazione';
        scegliLuogo(ruolo, {
          id: 'geo:' + lat.toFixed(5) + ',' + lon.toFixed(5),
          nome: indirizzo.getAttribute('data-nome') || 'Luogo',
          indirizzo: indirizzo.getAttribute('data-dettaglio') || '',
          lat: lat,
          lon: lon,
          zona: vicina ? vicina.zona : '500',
          tipo: 'indirizzo',
          genere: indirizzo.getAttribute('data-genere') || 'indirizzo',
          categoria: indirizzo.getAttribute('data-categoria') || 'Indirizzo'
        });
        return;
      }
      const voce = evento.target.closest('[data-voce]');
      if (!voce) return;
      const fermata = fermataPerId(voce.getAttribute('data-voce'));
      if (!fermata) return;
      const ruolo = voce.getAttribute('data-ruolo') || campoAttivo || 'destinazione';
      scegliLuogo(ruolo, fermata);
    });

    // ---- Pannello ----
    $('grab').addEventListener('click', cicloSheet);
    $('grab').addEventListener('keydown', (evento) => {
      if (evento.key === 'Enter' || evento.key === ' ') { evento.preventDefault(); cicloSheet(); }
    });
    abilitaTrascinamento($('grab'));
    abilitaScorrimentoSheet();
    $('vista-linea').addEventListener('change', (evento) => {
      const verso = evento.target.closest('[data-linea-verso]');
      if (!verso) return;
      lineaVista.capolinea = verso.value;
      // La corsa scelta appartiene alla direzione precedente: senza azzerarla
      // la scheda resterebbe su un orario che non esiste più.
      lineaVista.ora = null;
      lineaVista.corsa = null;
      lineaVista.precedenti = false;
      renderLinea();
      disegnaLineaMappa();
      aggiornaUrl('replace');
    });
    $('sheet-corpo').addEventListener('keydown', (evento) => {
      const tab = evento.target.closest('[data-azione="home-tab"]');
      if (!tab) return;
      if (evento.key !== 'ArrowLeft' && evento.key !== 'ArrowRight' &&
          evento.key !== 'Home' && evento.key !== 'End') return;
      evento.preventDefault();
      const attuale = tab.getAttribute('data-tab');
      const altro = evento.key === 'Home' ? 'recenti'
        : evento.key === 'End' ? 'vicine'
        : attuale === 'recenti' ? 'vicine' : 'recenti';
      if (altro !== attuale) {
        homeLinguetta = altro;
        renderPercorso();
      }
      const nuovo = document.getElementById('home-tab-' + altro);
      if (nuovo) nuovo.focus();
    });
    $('sheet-corpo').addEventListener('click', (evento) => {
      if (sopprimiClick) { evento.preventDefault(); evento.stopPropagation(); sopprimiClick = false; return; }
      const togliViaggio = evento.target.closest('[data-rimuovi-viaggio]');
      if (togliViaggio) {
        rimuoviViaggio(togliViaggio.getAttribute('data-rimuovi-viaggio'));
        mostraToast('Viaggio rimosso');
        return;
      }
      const viaggioRitorno = evento.target.closest('[data-ritorno-viaggio]');
      if (viaggioRitorno) {
        const id = viaggioRitorno.getAttribute('data-ritorno-viaggio');
        if (id) apriViaggioSalvato(id, { ritorno: true });
        return;
      }
      const viaggioRapido = evento.target.closest('.viaggio-rapido[data-viaggio]');
      if (viaggioRapido) {
        const id = viaggioRapido.getAttribute('data-viaggio');
        if (id) apriViaggioSalvato(id);
        return;
      }
      const aFermata = evento.target.closest('[data-a-fermata]');
      if (aFermata) {
        const id = aFermata.getAttribute('data-a-fermata');
        if (id) apriViaggioDaFermata(id);
        return;
      }
      const apriFissa = evento.target.closest('[data-apri-fissa]');
      if (apriFissa) {
        const f = fermataPerId(apriFissa.getAttribute('data-apri-fissa'));
        if (f) apriOrari(f);
        return;
      }
      const tappaMappa = evento.target.closest('[data-fermata-mappa]');
      if (tappaMappa) {
        const f = fermataPerId(tappaMappa.getAttribute('data-fermata-mappa'));
        if (f) apriOrari(f);
        return;
      }
      const fermataLinea = evento.target.closest('[data-fermata-linea]');
      if (fermataLinea) {
        const f = fermataPerId(fermataLinea.getAttribute('data-fermata-linea'));
        if (f) { vistaRitorno = 'linea'; apriOrari(f); }
        return;
      }
      const campo = evento.target.closest('[data-campo]');
      if (campo) { apriCerca(campo.getAttribute('data-campo')); return; }
      const chipLinea = evento.target.closest('[data-linea]');
      if (chipLinea) { filtraOrariLinea(chipLinea.getAttribute('data-linea')); return; }
      const opzione = evento.target.closest('[data-opzione]');
      if (opzione) {
        if (opzione.getAttribute('data-opzione') === 'piedi') { mostraPiedi(); return; }
        if (opzione.getAttribute('data-opzione') === 'bici') { mostraBici(); return; }
        const indice = parseInt(opzione.getAttribute('data-opzione'), 10);
        if (routing.opzioni && routing.opzioni[indice]) {
          // Un secondo tocco sulla soluzione già aperta torna all'elenco.
          if (statoSheet === 'piena' && dettaglioAperto && routing.aperto === indice) {
            impostaDettaglioAperto(false);
            return;
          }
          routing.aperto = indice;
          routing.esito = routing.opzioni[indice];
          deviazioneAperta = null;
          impostaDettaglioAperto(true);
          disegnaTracciato();
          renderPercorso();
          // Toccare una soluzione significa volerne vedere le tappe.
          impostaSheet('piena');
        }
        return;
      }
      const lineaOra = evento.target.closest('[data-linea-ora]');
      if (lineaOra) {
        lineaVista.ora = lineaOra.getAttribute('data-linea-ora');
        const corsa = parseInt(lineaOra.getAttribute('data-linea-corsa'), 10);
        lineaVista.corsa = isFinite(corsa) ? corsa : null;
        lineaVista.precedenti = false;
        renderLinea();
        aggiornaUrl('replace');
        return;
      }
      // Il badge del mezzo sta dentro la riga dell'arrivo: il suo tocco apre il
      // dettaglio e non deve aprire anche la linea.
      const mezzoApri = evento.target.closest('[data-mezzo-apri]');
      if (mezzoApri) {
        apriMezzoScheda(mezzoApri.getAttribute('data-mezzo-apri'),
          mezzoApri.getAttribute('data-mezzo-busone') || '');
        return;
      }
      // Il corpo della riga porta alla linea mantenendo la fermata e l'ora
      // della corsa toccata: la scheda deve aprirsi già nel punto giusto.
      const lineaArrivo = evento.target.closest('[data-linea-arrivo]');
      if (lineaArrivo) {
        const fermataRiga = lineaArrivo.getAttribute('data-linea-fermata') ||
          (vistaAttiva === 'orari' && live.fermata ? live.fermata.id : null);
        apriLinea(lineaArrivo.getAttribute('data-linea-arrivo'), {
          fermata: fermataRiga,
          verso: lineaArrivo.getAttribute('data-linea-direzione'),
          ora: lineaArrivo.getAttribute('data-linea-partenza')
        });
        return;
      }
      const lineaOrari = evento.target.closest('[data-linea-orari]');
      if (lineaOrari) {
        const fermata = fermataPerId(lineaOrari.getAttribute('data-linea-orari'));
        if (fermata) apriOrari(fermata);
        return;
      }
      const pulsante = evento.target.closest('[data-azione]');
      if (pulsante) {
        const azione = pulsante.getAttribute('data-azione');
        if (azione === 'apri-viaggi') {
          apriMenu();
          setTimeout(() => {
            const box = $('menu-viaggi');
            if (box) box.scrollIntoView({ block: 'center' });
          }, 80);
          return;
        }
        if (azione === 'avvisa') {
          const linea = pulsante.getAttribute('data-avvisa-linea');
          const ora = pulsante.getAttribute('data-avvisa-ora');
          alternaAvvisoArrivo(linea, ora);
          return;
        }
        if (azione === 'segui-bus') {
          avviaSeguiBus(pulsante.getAttribute('data-segui-linea'),
            pulsante.getAttribute('data-segui-ora'), pulsante.getAttribute('data-segui-fermata'),
            pulsante.getAttribute('data-segui-bus') || '');
          return;
        }
        if (azione === 'filtra-pedana') {
          orariGiorno.pedana = !orariGiorno.pedana;
          renderLive();
          return;
        }
        if (azione === 'avviso-apri') {
          apriAvvisi();
          return;
        }
        if (azione === 'cerca') {
          if (!sel.destinazione) apriCerca(sel.partenza ? 'destinazione' : 'partenza');
          else { routing.chiave = null; impostaSheet('meta'); calcolaPercorso(); }
        }
        if (azione === 'filtri-viaggio') {
          quandoAperto = true;
          renderPercorso();
          const corpo = $('sheet-corpo');
          if (corpo) corpo.scrollTop = 0;
          return;
        }
        if (azione === 'apri-quando-modale') {
          quandoAperto = false;
          renderPercorso();
          apriSelettoreQuando();
          return;
        }
        if (azione === 'apri-quando') {
          apriSelettoreQuando();
          return;
        }
        if (azione === 'chiudi-vista') {
          quandoAperto = false;
          renderPercorso();
          impostaSheet('peek');
          return;
        }
        if (azione === 'cerca-altro') {
          apriCerca(sel.partenza ? 'destinazione' : 'partenza');
          return;
        }
        if (azione === 'cerca-preferito') {
          const slot = pulsante.getAttribute('data-slot');
          const scelto = preferitiValidi().find((voce) => voce.slot === slot);
          if (scelto) selezionaFermata('destinazione', scelto.luogo);
          else apriCercaPreferito(slot);
          return;
        }
        if (azione === 'home-tab') {
          const tab = pulsante.getAttribute('data-tab');
          if (tab !== 'recenti' && tab !== 'vicine') return;
          homeLinguetta = tab;
          renderPercorso();
          const nuovo = document.getElementById('home-tab-' + tab);
          if (nuovo) nuovo.focus();
          return;
        }
        if (azione === 'home-vedi-tutte') {
          homeTutte = true;
          impostaSheet('piena');
          renderPercorso();
          const riduci = document.querySelector('[data-azione="home-riduci"]');
          if (riduci) riduci.focus();
          return;
        }
        if (azione === 'home-riduci') {
          chiudiHomeTutte();
          const vedi = document.querySelector('[data-azione="home-vedi-tutte"]');
          if (vedi) vedi.focus();
          return;
        }
        if (azione === 'home-partenza' || azione === 'home-fermata') {
          const fermata = fermataPerId(pulsante.getAttribute('data-fermata'));
          if (fermata) apriOrari(fermata);
          return;
        }
        if (azione === 'home-tratta') {
          apriTrattaRecente(pulsante.getAttribute('data-tratta'));
          return;
        }
        if (azione === 'vicinanze') {
          vaiVicino();
          return;
        }
        if (azione === 'apri-rituale') {
          const config = ferialeConfig();
          const da = config.viaggio ? fermataPerId(config.viaggio.da) : null;
          const a = config.viaggio ? fermataPerId(config.viaggio.a) : null;
          if (!da || !a) return;
          ultimaChiaveRiepilogo = '';
          sel.partenza = da;
          sel.destinazione = a;
          impostaInput('partenza');
          impostaInput('destinazione');
          aggiornaMarker();
          salvaTratta();
          routing.chiave = null;
          mostraVista('percorso');
          impostaSheet('meta');
          inquadra();
          renderPercorso();
          calcolaPercorso();
          aggiornaUrl('push');
          return;
        }
        if (azione === 'fermata-usa') {
          const fermata = live.fermata || miniFermata;
          if (fermata) selezionaFermata(pulsante.getAttribute('data-ruolo') || 'partenza', fermata);
          return;
        }
        if (azione === 'fermata-indicazioni') {
          const fermata = live.fermata || miniFermata;
          if (!fermata) return;
          sel.partenza = fermata;
          impostaInput('partenza');
          apriCerca('destinazione');
          return;
        }
        if (azione === 'orari-linea') {
          const nomeLinea = pulsante.getAttribute('data-nome-linea');
          const fermata = live.fermata || miniFermata;
          if (nomeLinea && fermata) apriLinea(nomeLinea, { fermata: fermata.id });
          return;
        }
        if (azione === 'corsa-successiva') {
          const chiave = pulsante.getAttribute('data-corsa');
          if (!chiave) return;
          // La linea resta disponibile: si saltano tutte le corse sparite che
          // il viaggio sta ancora usando, non solo quella del pulsante. Così
          // due tratte cancellate non si ripropongono a vicenda.
          const saltate = VistaPercorso.chiaviDaSaltare(
            routing.esito && routing.esito.tappe, chiave);
          routing.modo = 'partenza';
          routing.chiave = null;
          routing.avvisoRitardo = 'Cerco il viaggio dopo la corsa cancellata.';
          calcolaPercorso({ saltaCorse: saltate.filter(Boolean) });
          return;
        }
        if (azione === 'access-live-guasto' || azione === 'access-live-ok') {
          const fermata = fermataPerId(pulsante.getAttribute('data-fermata'));
          if (fermata) void segnalaAccessibilita(fermata, azione === 'access-live-guasto' ? 'guasto' : 'ok');
          return;
        }
        if (azione === 'deviazione-apri') {
          const chiave = pulsante.getAttribute('data-deviazione') || '';
          deviazioneAperta = deviazioneAperta === chiave ? null : chiave;
          disegnaPercorso();
          return;
        }
        if (azione === 'dettagli') { deviazioneAperta = null; impostaDettaglioAperto(true); impostaSheet('piena'); return; }
        if (azione === 'tutte-soluzioni') { deviazioneAperta = null; impostaDettaglioAperto(false); impostaSheet('piena'); return; }
        if (azione === 'linea-mappa') {
          disegnaLineaMappa();
          impostaSheet('peek');
          return;
        }
        if (azione === 'linea-ora-precedente' || azione === 'linea-ora-successiva') {
          const contesto = lineaContesto();
          if (contesto && contesto.corse.length) {
            const passo = azione === 'linea-ora-precedente' ? -1 : 1;
            const nuovo = Math.max(0, Math.min(contesto.corse.length - 1, contesto.scelta + passo));
            if (nuovo !== contesto.scelta) {
              lineaVista.corsa = contesto.corse[nuovo].corsa;
              lineaVista.ora = hhmm(contesto.corse[nuovo].secondi);
              lineaVista.precedenti = false;
              renderLinea();
              aggiornaUrl('replace');
            }
          }
          return;
        }
        if (azione === 'linea-precedenti') {
          lineaVista.precedenti = !lineaVista.precedenti;
          renderLinea();
          return;
        }
        if (azione === 'modifica-percorso') { modificaTrattaPercorso(); return; }
        if (azione === 'salva-viaggio') salvaViaggio();
        if (azione === 'salva-pendolarismo') { salvaPendolarismo(); return; }
        if (azione === 'convalida-biglietto') {
          salvaBigliettoAttivo(tariffaCorrente());
          aggiornaBigliettoUI();
          return;
        }
        if (azione === 'annulla-biglietto') {
          try { localStorage.removeItem(K_BIGLIETTO); } catch (errore) { /* storage negato */ }
          aggiornaBigliettoUI();
          return;
        }
        if (azione === 'condividi-eta') condividiEta();
        if (azione === 'accetta-alternativa') { accettaRecuperoCambio(); return; }
        if (azione === 'annulla-alternativa') { ignoraRecuperoCambio(); return; }
        if (azione === 'recupero-riprova') {
          const info = routing.recupero && routing.recupero.info;
          routing.recupero = null;
          routing.recuperoChiave = null;
          if (info) preparaRecuperoCambio(info);
          return;
        }
        if (azione === 'alternativa-ritardo') {
          const info = ritardiPercorso();
          if (info && info.cambioPerso) preparaRecuperoCambio(info);
          return;
        }
        if (azione === 'chip-cerca') {
          const testo = pulsante.getAttribute('data-testo') || '';
          apriCerca('destinazione');
          const input = $('cerca-input');
          if (input) {
            input.value = testo;
            aggiornaPulisci();
            apriSuggerimenti('destinazione', testo);
          }
        }
        if (azionePreferito(azione, pulsante)) return;
        if (azione === 'usa-posizione') vaiVicino();
        if (azione === 'inverti') {
          const esito = routing.stato === 'ok' ? routing.esito : null;
          const arrivo = esito ? esito.arrivo + (esito.camminoFinale || 0) : null;
          const partenza = sel.partenza;
          sel.partenza = sel.destinazione;
          sel.destinazione = partenza;
          impostaInput('partenza');
          impostaInput('destinazione');
          aggiornaMarker();
          salvaTratta();
          live.fermata = null;
          live.items = [];
          live.ts = 0;
          live.stato = 'idle';
          routing.chiave = null;
          inquadra();
          if (arrivo != null) {
            // Il ritorno parte dopo l'arrivo previsto, non all'ora della
            // andata: un minuto di margine per scendere e riprendere fiato.
            const base = dataDaGiornoEOra(routing.giorno, '00:00');
            const arrivoMs = base.getTime() + arrivo * 1000;
            const ritorno = new Date(Math.max(Date.now(), arrivoMs) + 60 * 1000);
            routing.modo = 'partenza';
            aggiornaQuando(isoDi(ritorno), due(ritorno.getHours()) + ':' + due(ritorno.getMinutes()), false);
            mostraToast('Ritorno pianificato alle ' + due(ritorno.getHours()) + ':' + due(ritorno.getMinutes()));
          } else {
            calcolaPercorso();
          }
        }
        if (azione === 'avvia-navigazione') avviaNavigazione();
        if (azione === 'riprova-percorso') {
          routing.chiave = null;
          calcolaPercorso();
        }
        if (azione === 'prossima-corsa') cercaProssimaCorsa();
        if (azione === 'prova-domani') {
          const domani = new Date();
          domani.setDate(domani.getDate() + 1);
          aggiornaQuando(isoDi(domani), '08:00');
        }
        if (azione === 'aggiorna') caricaLive(true);
        if (azione === 'riprova-dati') {
          void riprovaDati(pulsante, pulsante.getAttribute('data-riprova'));
          return;
        }
        if (azione === 'torna-bus') {
          routing.stato = 'ok';
          routing.piedi = null;
          routing.bici = null;
          disegnaPercorso();
        }
        return;
      }
      const voce = evento.target.closest('[data-voce]');
      if (voce) {
        const fermata = fermataPerId(voce.getAttribute('data-voce'));
        if (fermata) selezionaFermata(voce.getAttribute('data-ruolo') || 'destinazione', fermata);
      }
    });

    // ---- Mappa: un tap chiude il pannello espanso e la mini-card ----
    if (mappa) {
      // La pillola della zona segue la mappa, non il dito: si aggiorna quando
      // il trascinamento è finito.
      mappa.on('moveend', () => {
        aggiornaZonaIndicatore();
        // Lo strato dei bus segue la mappa: si ridisegna solo ciò che si vede.
        if (busMappa.tuttiAttivo && Date.now() - busMappa.tuttiUltimoDisegno > 250) disegnaBusTutti();
      });
      mappa.on('idle', () => {
        if (!visibilitaDaAggiornare) return;
        // Fuori dal render: cambiare i filtri durante l'evento idle può
        // incontrare lo stile a metà aggiornamento.
        setTimeout(() => {
          if (visibilitaDaAggiornare) aggiornaVisibilitaFermate();
        }, 600);
      });
      // Una fermata toccata apre la sua mini-card; un tocco sul vuoto chiude.
      // Un raggruppamento toccato si apre: lo zoom sale al punto in cui le
      // fermate che contiene si separano.
      mappa.on('click', (evento) => {
        chiudiCantiereScelto();
        chiudiPopupPuntoMappa();
        const gruppi = mappa.getLayer('fermate-cluster')
          ? mappa.queryRenderedFeatures(evento.point, { layers: ['fermate-cluster-punto', 'fermate-cluster'] })
          : null;
        if (gruppi && gruppi.length) {
          const gruppo = gruppi[0];
          const sorgente = mappa.getSource('fermate-mappa');
          if (sorgente && sorgente.getClusterExpansionZoom) {
            sorgente.getClusterExpansionZoom(gruppo.properties.cluster_id).then((zoom) => {
              mappa.easeTo({
                center: gruppo.geometry.coordinates,
                zoom: Math.min(18, zoom + 0.2),
                duration: durataMovimento(450)
              });
            }).catch(() => { /* resta lo zoom attuale */ });
          }
          return;
        }
        if (sopprimiTapMappa) { sopprimiTapMappa = false; return; }
        // Il dito non è una croce: si cerca in un quadrato attorno al tocco e
        // si prende la fermata più vicina, non la prima che capita.
        const raggioTocco = 16;
        const area = [
          [evento.point.x - raggioTocco, evento.point.y - raggioTocco],
          [evento.point.x + raggioTocco, evento.point.y + raggioTocco]
        ];
        const colpi = mappa.getLayer('fermate-punti')
          ? mappa.queryRenderedFeatures(area, { layers: ['fermate-punti'] })
          : null;
        if (colpi && colpi.length) {
          let scelta = null;
          let minore = Infinity;
          colpi.forEach((colpo) => {
            const proiettato = mappa.project(colpo.geometry.coordinates);
            const distanza = Math.hypot(proiettato.x - evento.point.x, proiettato.y - evento.point.y);
            if (distanza < minore) { minore = distanza; scelta = colpo; }
          });
          const fermata = scelta ? fermataPerId(scelta.properties.id) : null;
          if (fermata) { apriMini(fermata); return; }
        }
        // Zone tariffarie: un tocco sull'area o sul numero dice che zona è.
        // Le fermate hanno la precedenza, quindi si arriva qui solo sul vuoto.
        const livelliZone = ['zone-etichette', 'zone-etichette-extra', 'zone-urbana-fill', 'zone-fill'].filter((id) => mappa.getLayer(id));
        const zone = livelliZone.length
          ? mappa.queryRenderedFeatures(evento.point, { layers: livelliZone })
          : null;
        if (zone && zone.length) { mostraZonaToccata(zone[0], evento.lngLat); return; }
        spegniZonaScelta();
        chiudiMini();
        if (statoSheet === 'piena' && !navigazione.attiva) {
          if (contestoSheet === 'ricerca' && homeTutte) chiudiHomeTutte();
          else impostaSheet('meta');
        }
      });
      mappa.on('mouseenter', 'fermate-punti', () => aggiornaShell({ mappa: { suFermata: true } }));
      mappa.on('mouseleave', 'fermate-punti', () => aggiornaShell({ mappa: { suFermata: false } }));
    }

    // La legenda vive nel menu: si apre lì, senza aggiungere un pannello
    // sopra la mappa.
    const btnLegenda = $('btn-legenda');
    if (btnLegenda) {
      btnLegenda.addEventListener('click', () => {
        legendaAperta = !legendaAperta;
        aggiornaShell({ menu: { legenda: legendaAperta } });
      });
    }

    window.Interfaccia.registra('ferma-navigazione', () => fermaNavigazione());
    window.Interfaccia.registra('voce-navigazione', () => impostaVoce(!vocePreferita()));
    window.Interfaccia.registra('centra-navigazione', centraNavigazione);
    window.Interfaccia.registra('condividi-eta', condividiEta);
    window.Interfaccia.registra('perso-bus', () => {
      fermaNavigazione(true);
      routing.adesso = true;
      void cercaProssimaCorsa();
    });
    window.Interfaccia.registra('reroute-accetta', accettaReroute);
    window.Interfaccia.registra('reroute-ignora', ignoraReroute);

    // La tastiera virtuale cambia solo l'altezza: il pannello non va riallineato,
    // altrimenti scorre fino alle azioni e copre il campo che si sta scrivendo.
    // Si riallinea solo quando cambia la larghezza o si ruota lo schermo.
    let larghezzaVista = window.innerWidth;
    const orientamento = () => (window.screen && screen.orientation && screen.orientation.type)
      ? screen.orientation.type
      : (window.innerWidth >= window.innerHeight ? 'orizzontale' : 'verticale');
    let orientamentoVista = orientamento();
    const adattaAllaVista = debounce(() => {
      const larghezza = window.innerWidth;
      const verso = orientamento();
      const larghezzaCambiata = Math.abs(larghezza - larghezzaVista) > 1;
      const ruotato = verso !== orientamentoVista;
      larghezzaVista = larghezza;
      orientamentoVista = verso;
      if (!larghezzaCambiata && !ruotato) {
        assicuraCampoInVista();
        return;
      }
      if (trascinando) return;
      if (navigazione.attiva) {
        if (mappa) mappa.resize();
        return;
      }
      if (mappa) mappa.resize();
      adattaAltezzaSheet();
      applicaTrasformazione(traslazionePer(statoSheet), false);
      // La larghezza cambia l'altezza delle righe: a metà pannello la riga delle
      // azioni può tornare sotto il bordo anche senza cambiare l'altezza utile.
      portaAzioniInVista();
      assicuraCampoInVista();
      if (routing.stato === 'ok' && ultimeFeatures.length) inquadraPercorso(0);
      else if (sel.partenza || sel.destinazione) inquadra(false);
    }, 150);
    window.addEventListener('resize', adattaAllaVista);
    window.addEventListener('orientationchange', adattaAllaVista);
    // Su iOS la tastiera può cambiare solo il visual viewport, senza un resize
    // della finestra: in quel caso basta tenere in vista il campo attivo.
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', assicuraCampoInVista);
    }
    if (window.screen && screen.orientation && screen.orientation.addEventListener) {
      screen.orientation.addEventListener('change', adattaAllaVista);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') {
        if (vistaAttiva === 'orari') avviaTimerLive();
        return;
      }
      if (vistaAttiva === 'orari') {
        avviaTimerLive();
        if (Tempo.adesso() - live.ts > intervalloLive()) caricaLive(true);
      } else if (vistaAttiva === 'percorso' && routing.stato !== 'idle') disegnaPercorso();
    });

    // ---- Offline / di nuovo online: una pillola, due secondi ----
    if ($('pill-offline')) {
      aggiornaShell({ barra: { mostraPillola: navigator.onLine === false, pillola: 'Offline' } });
      window.addEventListener('offline', () => {
        aggiornaShell({ barra: { mostraPillola: true, pillola: 'Offline' } });
        if (vistaAttiva === 'orari') avviaTimerLive();
      });
      window.addEventListener('online', () => {
        aggiornaShell({ barra: { mostraPillola: true, pillola: 'Di nuovo online' } });
        clearTimeout(collegaEventi._pillola);
        collegaEventi._pillola = setTimeout(() => {
          aggiornaShell({ barra: { mostraPillola: false, pillola: 'Offline' } });
        }, 2000);
        if (vistaAttiva === 'orari') {
          avviaTimerLive();
          if (!live.caricamento) caricaLive(true);
        }
      });
    }
  }

  /* ------------------------------------------------------------------ *
   * Avvio
   * ------------------------------------------------------------------ */
  // ?debug=1: pannello di campo, fuori dalla UI normale. Serve a verificare
  // da telefono relay, latenza, corse lette e ultima scrittura dello storico
  // senza aprire DevTools.
  function debugAttivo() {
    try { return new URLSearchParams(location.search).get('debug') === '1'; } catch (errore) { return false; }
  }

  function saluteDati() {
    const f = fermataLive();
    const indice = lineeIndice();
    const fermateGtfs = new Set();
    if (indice) {
      indice.forEach((linea) => {
        linea.gruppi.forEach((gruppo) => {
          (gruppo.fermate || []).forEach((id) => fermateGtfs.add(String(id)));
        });
      });
    }
    const ufficiali = f ? lineeDellaFermata(f).map((voce) => voce.base) : [];
    const conCorse = f ? ufficiali.filter((base) => infoLineaFermata(f, base)) : [];
    return {
      ts: Date.now(),
      aggiornato: aggiornato || '—',
      fermateUfficiali: fermate.length,
      fermateGtfs: fermateGtfs.size,
      differenza: fermate.length - fermateGtfs.size,
      lineeUfficiali: ufficiali,
      lineeSenzaCorse: ufficiali.filter((base) => conCorse.indexOf(base) < 0),
      lineeSpeciali: f ? lineeSpeciali(f) : []
    };
  }

  function avviaDiagnostica() {
    if (!debugAttivo() || !document.body) return;
    const box = document.createElement('pre');
    box.id = 'debug-panel';
    document.body.appendChild(box);
    const ora = (ms) => new Date(ms).toLocaleTimeString('it-IT');
    const feeds = StatoServizi && Array.isArray(StatoServizi.FEEDS)
      ? StatoServizi.FEEDS.map((voce) => ({ id: voce.id, nome: voce.nome, url: voce.url, feed: voce.id }))
      : [];
    let ultimoControlloFeed = 0;
    const controllaFeed = () => {
      if (!feeds.length || Date.now() - ultimoControlloFeed < 60000) return;
      ultimoControlloFeed = Date.now();
      feeds.forEach((voce) => { provaServizio(voce); });
    };
    const aggiorna = () => {
      const storico = diagnostica.storico;
      if (fermate.length && typeof TPERRouting !== 'undefined' && TPERRouting.disponibile &&
          TPERRouting.disponibile() &&
          (!diagnostica.salute || Date.now() - diagnostica.salute.ts > 10000)) {
        diagnostica.salute = saluteDati();
      }
      const salute = diagnostica.salute;
      const report = diagnostica.saluteReport;
      box.textContent = [
        'relay: ' + (diagnostica.relay || leggi(K_RELAY) || '—') +
          (diagnostica.ms != null ? ' · ' + diagnostica.ms + ' ms' : ''),
        'corse lette: ' + diagnostica.conRitardo + '/' + diagnostica.tappe +
          (diagnostica.corse ? ' · ' + diagnostica.corse + ' richieste' : ''),
        'linee fermata: ' + (diagnostica.fermateLinee == null ? '—' : diagnostica.fermateLinee) +
          (diagnostica.fermateTratti == null ? '' : ' · ' + diagnostica.fermateTratti + ' tratti') +
          (diagnostica.fermateColori == null ? '' : ' · colori ufficiali ' + diagnostica.fermateColori),
        'linee elenco: ' + (vistaAttiva === 'orari' && fermataLive()
          ? lineaDi(fermataLive()).join(' · ')
          : '—'),
        'salute dati: ' + (report
          ? 'verifica ' + report.generato + ' · ' + report.fermateUfficiali + ' ufficiali · ' +
            report.fermateGtfs + ' GTFS · ' + report.differenze + ' fermate con differenze'
          : 'report non disponibile' + (salute ? ' · ' + salute.fermateUfficiali + ' ufficiali · ' +
            salute.fermateGtfs + ' GTFS' : '')),
        'feed: ' + (StatoServizi && registroServizi
          ? ['tper', 'busone', 'treni'].map((id) => {
            const stato = StatoServizi.statoCorrente(registroServizi, id, Date.now());
            return id + ' ' + StatoServizi.etichetta(stato.stato) +
              (stato.feed && stato.feed.etaSec != null ? ' (' + Math.max(0, Math.round(stato.feed.etaSec)) + ' s)' : '');
          }).join(' · ')
          : '—'),
        'fermata: senza corse ' + (salute && salute.lineeSenzaCorse.length ? salute.lineeSenzaCorse.join(', ') : 'nessuna') +
          ' · servizi speciali ' + (salute && salute.lineeSpeciali.length ? salute.lineeSpeciali.length : '0'),
        'da controllare: ' + (report && report.lineeSenzaCorse.length
          ? report.lineeSenzaCorse.slice(0, 4).map((voce) => voce[0] + ' (' + voce[1] + ')').join(' · ')
          : '—'),
        'fermate da controllare: ' + (report && report.esempi && report.esempi.length
          ? report.esempi.slice(0, 4).map((voce) => voce.id +
            (voce.mancanti.length ? ' −' + voce.mancanti.join('/') : '') +
            (voce.aggiunte.length ? ' +' + voce.aggiunte.join('/') : '')).join(' · ')
          : '—'),
        'ultimo dato: ' + (diagnostica.ts ? ora(diagnostica.ts) : '—'),
        'storico: ' + (storico
          ? 'linea ' + storico.linea + ' ' + (storico.scarto >= 0 ? '+' : '') + storico.scarto +
            ' s · ' + ora(storico.ts)
          : 'nessuna scrittura')
      ].join('\n');
    };
    aggiorna();
    // Il report nasce da `npm run verifica-linee -- --json`; se non c'è, il
    // pannello resta utile con i conteggi calcolati dai dati in memoria.
    fetch('./data/salute-dati.json', { cache: 'no-store' })
      .then((risposta) => (risposta.ok ? risposta.json() : null))
      .then((dati) => { diagnostica.saluteReport = dati; aggiorna(); })
      .catch(() => { /* report assente: nessun errore utente */ });
    controllaFeed();
    setInterval(controllaFeed, 60000);
    setInterval(aggiorna, 1000);
  }

  async function avvia() {
    avviaLingua();
    void caricaFlotta();
    caricaPreferenzeBici();
    caricaExtraDaStorage();
    // Tema prima della mappa: così all'apertura non si vede un lampo bianco.
    applicaTema(temaPreferito(), false);
    applicaTesto(testoPreferito(), false);
    applicaContrasto(leggi(K_CONTRASTO) ? leggi(K_CONTRASTO) === 'alto' : contrastoDiSistema(), false);
    applicaFontLeggibile(leggi(K_FONT_LEGGIBILE) === 'sì', false);
    applicaSemplice(leggi(K_SEMPLICE) === 'sì', false);
    // Spazio, errori e conteggio degli usi vanno sistemati prima di tutto:
    // la pulizia deve avvenire quando le cache sono ancora scrivibili.
    pulisciCriteriObsoleti();
    pulisciCacheSeNecessario();
    collegaErrori();
    initMappa();
    aggiornaOstacoliMappa();
    collegaEventi();
    avviaDiagnostica();
    avviaOrologio();
    gestisciInstallazione();
    registraServiceWorker();
    disposizioneIniziale();
    // Se lo stile della mappa non arriva, il segnaposto non resta per sempre.
    setTimeout(chiudiAttesaMappa, 2500);
    setTimeout(chiudiAvvio, 6000);
    // Configurazione e dataset in parallelo: il banner non deve far aspettare
    // le fermate salvate, ma le funzioni spente devono valere prima dei servizi.
    const promessaConfig = caricaConfigApp();
    await caricaDati();
    await promessaConfig;
    await caricaServiziSpeciali();
    caricaAvvisi();
    caricaAccessibilita();
    caricaAccessibilitaLive();
    caricaAffollamento();
    caricaOstacoli();
    caricaCantieri();
    caricaRivendite();
    caricaZone30();
    caricaTraffico();
    aggiornaControlliVoce();
    installaExtraImpostazioni();
    collegaSceltaLingua();
    document.addEventListener('click', () => {
      setTimeout(() => { installaExtraImpostazioni(); collegaSceltaLingua(); }, 0);
    }, true);
    // La home non riapre il viaggio precedente: solo fermate e, se il browser
    // lo consente, la posizione attuale come partenza.
    const parametri = leggiUrl();
    const eventoUrl = Migliorie ? Migliorie.eventoDaQuery(parametri) : null;
    if (eventoUrl) {
      eventoPushInAttesa = eventoUrl;
      riprendiGuardiaInSessione();
    }
    impostaInput('partenza');
    impostaInput('destinazione');
    if (parametri.get('condiviso') || parametri.get('url') || parametri.get('text') || parametri.get('title')) {
      setTimeout(() => gestisciCondivisione(parametri), 250);
    }
    aggiornaFermateMappa();
    aggiornaMarker();
    // La scelta delle zone torna com'era: si applica quando fermate e mappa
    // sono pronti, prima di disegnare la vista.
    applicaZone(leggi(K_ZONE) === '1' && configFunzione('zone'), false);
    applicaStatoLivelliMappa();
    if (fermateFisse().length) preparaLinee();
    // Lo stesso lettore dell'URL serve all'avvio e al tasto indietro.
    applicaStatoUrl(true);
    // Il meteo serve al chip in alto: si chiede dopo l'URL, così la temperatura
    // è quella della partenza scelta quando c'è già un percorso.
    caricaMeteo();
    // Dopo il primo disegno l'app è ferma: è il momento buono per gli orari.
    caricaOrariInSottofondo();
    // Il pallino delle novità non deve rallentare l'apertura.
    setTimeout(preparaBadgeAvvisi, 2500);
    if (eventoPushInAttesa) {
      // Il calcolo è asincrono: si prova dopo il primo render e di nuovo se il
      // dataset o la rete hanno risposto più tardi.
      setTimeout(() => { void elaboraEventoPushInAttesa(); }, 900);
      setTimeout(() => { void elaboraEventoPushInAttesa(); }, 2600);
    } else {
      setTimeout(forseBriefingPendolarismo, 3200);
    }
    setTimeout(offriRipresaNavigazione, 2400);
    // La mappa è stata creata prima che il layout fosse definitivo: senza un
    // resize il canvas resta vuoto finché la finestra non cambia dimensione.
    if (mappa) mappa.resize();
    if (sel.partenza || sel.destinazione) inquadra(false);
    // Se l'URL apre già una fermata o una linea, non si torna alla home: il
    // salto a Bologna annullava l'inquadratura di fermata e bus.
    else if (mappa && vistaAttiva === 'percorso' && !parametri.get('fermata') && !parametri.get('linea')) {
      mappa.jumpTo({ center: [11.3426, 44.4949], zoom: 13 });
    }
    chiudiAvvio();
    // Dati e orari si controllano all'apertura, quando torna la rete e a ogni
    // mezzanotte locale. Il controllo di versione costa due HEAD; il download
    // parte solo se il dataset pubblicato è cambiato.
    programmaAggiornamentoMezzanotte();
    setTimeout(() => aggiornaDatiGiornalieri(), 1500);
    window.addEventListener('online', () => {
      aggiornaStatoRete();
      aggiornaDatiGiornalieri();
      // Se il primo tentativo era fallito senza rete, si riprova ora.
      void caricaFlotta();
      caricaOrariInSottofondo();
      caricaAffollamento();
      caricaOstacoli();
      if (Date.now() - zone30Stato.ts > ZONE30_TTL) caricaZone30();
      if (Date.now() - trafficoStato.ts > TRAFFICO_TTL) caricaTraffico();
      if (navigazione.attiva) void controllaReroute();
    });
    window.addEventListener('offline', aggiornaStatoRete);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      assicuraQuando();
      if (vistaAttiva === 'percorso' && routing.adesso && sel.partenza && sel.destinazione) {
        calcolaPercorso();
      }
      aggiornaDatiGiornalieri();
      if (Date.now() - avvisiStato.ts > AVVISI_TTL) caricaAvvisi();
      if (Date.now() - accessibilitaStato.ts > ACCESSIBILITA_TTL) caricaAccessibilita();
      if (Date.now() - accessibilitaStato.liveTs > ACCESSIBILITA_LIVE_TTL) caricaAccessibilitaLive();
      if (Date.now() - affollamentoStato.ts > 5 * 60 * 1000) caricaAffollamento();
      if (Date.now() - ostacoliStato.ts > 5 * 60 * 1000) caricaOstacoli();
      if (Date.now() - cantieriStato.ts > CANTIERI_TTL) caricaCantieri();
      if (Date.now() - zone30Stato.ts > ZONE30_TTL) caricaZone30();
      if (Date.now() - trafficoStato.ts > TRAFFICO_TTL) caricaTraffico();
    });
    mostraOnboarding();
    avviaAvvisi();
    // I font arrivano dopo il primo disegno: cambiano l'altezza delle righe e
    // il PEEK va rimisurato, altrimenti taglia il bordo della scheda.
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (trascinando) return;
        adattaAltezzaSheet();
        applicaTrasformazione(traslazionePer(statoSheet), false);
      });
    }
  }

  // Con la tastiera chiusa i campi sono già leggibili senza aprire il pannello:
  // il punto di partenza è il PEEK, non il pannello a metà schermo.
  /* ------------------------------------------------------------------ *
   * Funzioni extra: bici, affollamento, ostacoli, offline, feedback
   * ------------------------------------------------------------------ */
  function dispositivoId() {
    try {
      let id = localStorage.getItem(K_DISPOSITIVO);
      if (!/^[A-Za-z0-9_-]{8,64}$/.test(String(id || ''))) {
        id = 'dev-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
        localStorage.setItem(K_DISPOSITIVO, id);
      }
      return id;
    } catch (errore) {
      if (!dispositivoId.temp) dispositivoId.temp = 'dev-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
      return dispositivoId.temp;
    }
  }

  function caricaPreferenzeBici() {
    const salvato = leggiJSON(K_BICI_PREF);
    if (!salvato || typeof salvato !== 'object') return;
    biciPreferenze.evitaScalini = salvato.evitaScalini === true;
    biciPreferenze.evitaSanPietrini = salvato.evitaSanPietrini === true;
    biciPreferenze.evitaStradeAffollate = salvato.evitaStradeAffollate === true;
  }

  function salvaPreferenzeBici() {
    try { scrivi(K_BICI_PREF, JSON.stringify(biciPreferenze)); } catch (errore) { /* storage pieno */ }
  }

  function biciCaricati() {
    if (biciCache) return biciCache;
    biciCache = new Map();
    const salvate = leggiJSON(K_BICI);
    if (Array.isArray(salvate)) salvate.forEach((voce) => {
      if (!voce || !voce[0]) return;
      const valore = voce[1];
      const punti = valore && (Array.isArray(valore) ? valore : valore.punti);
      if (!Piedi || typeof Piedi.valida !== 'function' || !Piedi.valida(punti, 20000)) return;
      const manovre = valore && Array.isArray(valore.manovre) ? valore.manovre.filter((m) =>
        m && typeof m.istruzione === 'string' && Array.isArray(m.punto) && m.punto.length === 2) : [];
      biciCache.set(voce[0], { punti: punti, manovre: manovre });
    });
    return biciCache;
  }

  function biciSalvati() {
    if (!biciCache) return;
    const voci = Array.from(biciCache.entries()).slice(-60);
    const testo = JSON.stringify(voci);
    if (testo.length < 1200000) {
      try { scrivi(K_BICI, testo); } catch (errore) { /* storage pieno */ }
    }
  }

  function biciChiave(da, a) {
    const ling = linguaPiedi();
    const p = biciPreferenze;
    return Piedi.chiave(da, a) + '|' + ling + '|' +
      (p.evitaScalini ? '1' : '0') + (p.evitaSanPietrini ? '1' : '0') + (p.evitaStradeAffollate ? '1' : '0');
  }

  function biciVoce(da, a) {
    if (!da || !a) return null;
    return biciCaricati().get(biciChiave(da, a)) || null;
  }

  function aggiornaBiciDopoPreferenze() {
    if (!sel.partenza || !sel.destinazione || sel.partenza.lat == null || sel.destinazione.lat == null) return;
    if (routing.stato !== 'bici') return;
    const offerta = routing.opzioneBici;
    if (!offerta) return;
    routing.bici = {
      metri: offerta.metri, minuti: offerta.minuti,
      geometria: null, manovre: [], stimato: true
    };
    routing.biciRichiesta += 1;
    disegnaPercorso();
    caricaBiciPercorso(routing.biciRichiesta);
  }

  // --- Affollamento e ostacoli ---
  function caricaExtraDaStorage() {
    const aff = leggiJSON(K_AFFOLLAMENTO_DATI);
    if (Array.isArray(aff)) {
      affollamentoStato.segnalazioni = aff.filter((v) => v && typeof v === 'object');
      affollamentoStato.ts = Date.now();
    }
    const ost = leggiJSON(K_OSTACOLI_DATI);
    if (Array.isArray(ost) && Ostacoli) {
      ostacoliStato.elenco = Ostacoli.attivi(ost, Date.now());
      ostacoliStato.ts = Date.now();
    }
  }

  function salvaExtraSuStorage() {
    try { scrivi(K_AFFOLLAMENTO_DATI, JSON.stringify(affollamentoStato.segnalazioni.slice(-200))); } catch (errore) { /* pieno */ }
    try { scrivi(K_OSTACOLI_DATI, JSON.stringify(ostacoliStato.elenco.slice(-200))); } catch (errore) { /* pieno */ }
  }

  async function caricaAffollamento() {
    if (!Push || typeof Push.statoAffollamento !== 'function') return;
    try {
      const esito = await Push.statoAffollamento();
      if (!esito || esito.esito !== 'ok') return;
      const locali = affollamentoStato.segnalazioni.filter((v) => v && v.dispositivo && !v.conferme);
      const unite = (Array.isArray(esito.segnalazioni) ? esito.segnalazioni : []).slice();
      locali.forEach((voce) => {
        if (!unite.some((v) => v.fermata === voce.fermata && v.linea === voce.linea && v.livello === voce.livello)) unite.push(voce);
      });
      affollamentoStato.segnalazioni = unite;
      affollamentoStato.stato = 'ok';
      affollamentoStato.ts = Date.now();
      salvaExtraSuStorage();
      aggiornaDopoDatiLive();
    } catch (errore) { /* resta il dato locale */ }
  }

  async function reportAffollamento(fermataId, linea, livello) {
    const l = Affollamento && Affollamento.livello ? Affollamento.livello(livello) : null;
    if (!fermataId || !linea || !l) return;
    const dispositivo = dispositivoId();
    const nuova = {
      fermata: String(fermataId), linea: String(linea).toUpperCase(), livello: l,
      ts: Date.now(), dispositivo: dispositivo
    };
    affollamentoStato.segnalazioni = affollamentoStato.segnalazioni
      .filter((v) => !(v && String(v.fermata) === nuova.fermata && String(v.linea).toUpperCase() === nuova.linea && v.dispositivo === dispositivo))
      .concat([nuova]);
    salvaExtraSuStorage();
    aggiornaDopoDatiLive();
    let confermata = false;
    if (Push && typeof Push.segnalaAffollamento === 'function') {
      try {
        const esito = await Push.segnalaAffollamento(nuova.fermata, nuova.linea, l, dispositivo);
        if (esito && esito.esito === 'ok' && esito.segnalazione) {
          const s = esito.segnalazione;
          affollamentoStato.segnalazioni = affollamentoStato.segnalazioni
            .filter((v) => !(v && String(v.fermata) === nuova.fermata && String(v.linea).toUpperCase() === nuova.linea && v.dispositivo === dispositivo))
            .concat([{ fermata: s.fermata, linea: s.linea, livello: s.livello, ts: s.ts || Date.now(), conferme: s.conferme, dispositivo: dispositivo }]);
          confermata = Number(s.conferme) >= 2;
          salvaExtraSuStorage();
          aggiornaDopoDatiLive();
        }
      } catch (errore) { /* la segnalazione resta locale */ }
    }
    mostraToast(confermata ? 'Affollamento segnalato' : 'Segnalazione registrata: serve un\'altra conferma');
  }

  async function caricaOstacoli() {
    const locali = Ostacoli ? Ostacoli.attivi(ostacoliStato.elenco, Date.now()) : [];
    if (!Push || typeof Push.statoOstacoli !== 'function') return;
    try {
      const esito = await Push.statoOstacoli();
      if (!esito || esito.esito !== 'ok') return;
      const server = Array.isArray(esito.ostacoli) ? esito.ostacoli : [];
      const uniti = server.slice();
      locali.forEach((voce) => {
        if (!uniti.some((v) => v.id === voce.id)) uniti.push(voce);
      });
      ostacoliStato.elenco = Ostacoli ? Ostacoli.attivi(uniti, Date.now()) : uniti;
      ostacoliStato.stato = 'ok';
      ostacoliStato.ts = Date.now();
      salvaExtraSuStorage();
      aggiornaDopoDatiLive();
    } catch (errore) { /* resta il dato locale */ }
  }

  function ostacoloLocaleAggiunto(ostacolo) {
    if (!ostacolo || !Ostacoli) return;
    if (ostacolo.id) {
      ostacoliStato.elenco = ostacoliStato.elenco.filter((v) => v && v.id !== ostacolo.id);
    }
    const nuovo = Ostacoli.normalizza(ostacolo, Date.now());
    if (!nuovo) return;
    ostacoliStato.elenco = Ostacoli.attivi(ostacoliStato.elenco.concat([nuovo]), Date.now());
    salvaExtraSuStorage();
    aggiornaDopoDatiLive();
  }

  async function inviaOstacolo(tipo, fermata, lat, lon, nota) {
    const t = Ostacoli ? Ostacoli.tipo(tipo) : null;
    if (!t) return;
    const dispositivo = dispositivoId();
    const adesso = Date.now();
    const locale = {
      id: 'locale-' + adesso.toString(36) + '-' + Math.random().toString(36).slice(2, 6),
      tipo: t, lat: Number(lat), lon: Number(lon), fermata: fermata ? String(fermata.id || fermata) : '',
      nota: nota || '', ts: adesso, scadenza: Ostacoli.scadenza(t, adesso),
      conferme: 1, dispositivo: dispositivo
    };
    ostacoloLocaleAggiunto(locale);
    mostraToast('Ostacolo segnalato');
    if (Push && typeof Push.segnalaOstacolo === 'function') {
      try {
        const esito = await Push.segnalaOstacolo({
          tipo: t, lat: Number(lat), lon: Number(lon),
          fermata: locale.fermata, nota: locale.nota || undefined, dispositivo: dispositivo
        });
        if (esito && esito.esito === 'ok' && esito.ostacolo) {
          const s = esito.ostacolo;
          ostacoliStato.elenco = ostacoliStato.elenco.filter((v) => v && v.id !== locale.id && v.id !== s.id);
          ostacoloLocaleAggiunto(Object.assign({}, s, { dispositivo: dispositivo }));
        }
      } catch (errore) { /* la segnalazione resta locale */ }
    }
  }

  async function confermaOstacolo(id) {
    const trovato = ostacoliStato.elenco.filter((v) => v && v.id === id)[0];
    if (!trovato || !Ostacoli) return;
    const dispositivo = dispositivoId();
    const aggiornato = Object.assign({}, trovato, { conferme: Math.min(20, (Number(trovato.conferme) || 1) + 1) });
    ostacoliStato.elenco = ostacoliStato.elenco.map((v) => (v && v.id === id ? aggiornato : v));
    salvaExtraSuStorage();
    aggiornaDopoDatiLive();
    if (Push && typeof Push.segnalaOstacolo === 'function') {
      try { await Push.segnalaOstacolo({ id: id, conferma: true, dispositivo: dispositivo }); } catch (errore) { /* locale */ }
    }
    mostraToast('Ostacolo confermato');
  }

  function aggiornaOstacoliMappa() {
    ostacoliMarker.forEach((m) => { try { m.remove(); } catch (e) { /* già rimosso */ } });
    ostacoliMarker = [];
    if (!mappa || !window.maplibregl || !Ostacoli) return;
    const attivi = Ostacoli.attivi(ostacoliStato.elenco, Date.now());
    attivi.forEach((o) => {
      const nodo = document.createElement('button');
      nodo.type = 'button';
      nodo.className = 'ostacolo-marker';
      nodo.setAttribute('aria-label', Ostacoli.testoBreve(o));
      nodo.title = Ostacoli.testoBreve(o);
      nodo.textContent = '!';
      const colore = o.tipo === 'lavori' ? '#b54708' : (o.tipo === 'ascensore' ? '#7a2e8a' : '#b42318');
      nodo.style.cssText = 'width:26px;height:26px;border-radius:50%;border:2px solid #fff;background:' + colore +
        ';color:#fff;font-weight:800;font-size:15px;line-height:22px;text-align:center;padding:0;box-shadow:0 2px 6px rgba(0,0,0,.35);cursor:pointer;';
      nodo.addEventListener('click', (evento) => {
        evento.stopPropagation();
        const fine = new Date(o.scadenza);
        const oraFine = String(fine.getHours()).padStart(2, '0') + ':' + String(fine.getMinutes()).padStart(2, '0');
        mostraToast(Ostacoli.testoBreve(o) + ' · attivo fino alle ' + oraFine + ' · conferme ' + o.conferme);
      });
      const marker = new maplibregl.Marker({ element: nodo, anchor: 'center' })
        .setLngLat([o.lon, o.lat]).addTo(mappa);
      ostacoliMarker.push(marker);
    });
  }

  function fermateOstacolate() {
    if (!Ostacoli || !Array.isArray(ostacoliStato.elenco) || !ostacoliStato.elenco.length) return [];
    const attivi = Ostacoli.attivi(ostacoliStato.elenco, Date.now());
    const ids = [];
    const aggiungi = (id) => { if (id && ids.indexOf(String(id)) < 0) ids.push(String(id)); };
    attivi.forEach((o) => {
      if (o.fermata) aggiungi(o.fermata);
      if (o.lat == null || o.lon == null) return;
      (typeof fermateVicine === 'function' ? fermateVicine(o.lat, o.lon, 4) : []).forEach((f) => {
        const d = Ostacoli.distanzaMetri(o, f);
        if (d != null && d <= 80) aggiungi(f.id);
      });
    });
    return ids;
  }

  function ostacoliPercorso(esito) {
    if (!Ostacoli || !ostacoliStato.elenco.length) return [];
    const adesso = Date.now();
    const trovati = [];
    const aggiungi = (elenco) => elenco.forEach((o) => { if (!trovati.some((v) => v.id === o.id)) trovati.push(o); });
    const segmenti = [];
    const fermateIds = esito && Array.isArray(esito.tappe) ? idsPercorso(esito) : [];
    if (fermateIds.length) {
      (esito.tappe || []).forEach((tappa) => {
        [tappa.da, tappa.a].forEach((ref) => {
          const f = typeof ref === 'object' ? ref : fermataPerId(ref);
          if (f && f.lat != null) aggiungi(Ostacoli.perFermata(ostacoliStato.elenco, f, 60, adesso));
        });
      });
    }
    if (routing.stato === 'piedi' || routing.stato === 'bici' || fermateIds.length) {
      passiNavigazione().forEach((passo) => {
        if (!passo || (passo.azione !== 'cammina' && passo.modo !== 'bici')) return;
        const geometrie = typeof geometrieCantierePasso === 'function' ? geometrieCantierePasso(passo) : [];
        geometrie.forEach((g) => {
          if (Array.isArray(g) && g.length) aggiungi(Ostacoli.lungoPercorso(ostacoliStato.elenco, g, 35, adesso));
        });
        if (passo.da && passo.punto) segmenti.push([passo.da, passo.punto]);
      });
    }
    if (sel.partenza && sel.partenza.lat != null) aggiungi(Ostacoli.viciniA(ostacoliStato.elenco, sel.partenza, 50, adesso));
    if (sel.destinazione && sel.destinazione.lat != null) aggiungi(Ostacoli.viciniA(ostacoliStato.elenco, sel.destinazione, 50, adesso));
    return trovati;
  }

  function affollamentoEsito(esito) {
    if (!Affollamento || !esito || !Array.isArray(esito.tappe) || !esito.tappe.length) return null;
    const tappa = esito.tappe[0];
    if (!tappa) return null;
    const fermata = typeof tappa.da === 'object' ? tappa.da.id : tappa.da;
    return Affollamento.perTratta(affollamentoStato.segnalazioni, fermata, tappa.linea, Date.now());
  }

  // --- Viaggi offline ---
  function leggiPacksOffline() {
    const salvati = leggiJSON(K_OFFLINE);
    return Array.isArray(salvati) ? salvati.filter((p) => p && typeof p === 'object' && p.id) : [];
  }

  function salvaPacksOffline(elenco) {
    try { scrivi(K_OFFLINE, JSON.stringify((elenco || []).slice(0, 8))); } catch (errore) { /* storage pieno */ }
  }

  function packOfflineDati() {
    if (!sel.partenza || !sel.destinazione) return null;
    if (!['ok', 'piedi', 'bici'].includes(routing.stato)) return null;
    const passi = passiNavigazione();
    const piediVoci = [];
    const chiaviViste = new Set();
    const aggiungiPiedi = (da, a) => {
      if (!da || !a) return;
      const chiave = piediChiave(da, a);
      if (chiaviViste.has(chiave)) return;
      const voce = piediCaricati().get(chiave);
      if (voce) { chiaviViste.add(chiave); piediVoci.push([chiave, voce]); }
    };
    passi.forEach((p) => { if (p && p.azione === 'cammina') aggiungiPiedi(p.da, p.punto); });
    if (routing.piedi && Array.isArray(routing.piedi.geometria)) {
      aggiungiPiedi(coordinataDi(sel.partenza), coordinataDi(sel.destinazione));
      if (!piediVoci.length) {
        const chiave = routing.piedi.chiave || piediChiave(coordinataDi(sel.partenza), coordinataDi(sel.destinazione));
        piediVoci.push([chiave, { punti: routing.piedi.geometria, manovre: routing.piedi.manovre || [] }]);
      }
    }
    const biciVoci = [];
    if (routing.bici) {
      const da = coordinataDi(sel.partenza);
      const a = coordinataDi(sel.destinazione);
      if (da && a && routing.bici.geometria) {
        biciVoci.push([biciChiave(da, a), { punti: routing.bici.geometria, manovre: routing.bici.manovre || [] }]);
      }
    }
    const fermateRoute = [];
    const aggiungiFermata = (id) => {
      const f = fermataPerId(id);
      if (f && fermateRoute.indexOf(f.id) < 0 && fermateRoute.length < 5) fermateRoute.push(f.id);
    };
    (routing.esito && Array.isArray(routing.esito.tappe) ? routing.esito.tappe : []).forEach((t) => {
      aggiungiFermata(typeof t.da === 'object' ? t.da.id : t.da);
      aggiungiFermata(typeof t.a === 'object' ? t.a.id : t.a);
    });
    if (!fermateRoute.length) {
      if (sel.partenza.id) aggiungiFermata(sel.partenza.id);
      if (sel.destinazione.id) aggiungiFermata(sel.destinazione.id);
    }
    const orari = fermateRoute.map((id) => {
      const f = fermataPerId(id);
      let corse = [];
      try {
        corse = (partenzeDelGiorno(f) || []).slice(0, 16).map((v) => ({
          linea: v.linea, ora: hhmm(v.orario), capolinea: v.capolinea || ''
        }));
      } catch (errore) { corse = []; }
      if (!corse.length && live.stopId === id && Array.isArray(live.items)) {
        corse = live.items.filter((v) => !v.cancellato).slice(0, 12).map((v) => ({
          linea: v.linea, ora: v.ora, capolinea: v.destinazione || ''
        }));
      }
      return { fermata: String(id), nome: f ? nomeFermataBreve(f.nome, f.tipo) : String(id), corse: corse };
    });
    const punti = [];
    const aggiungiPunto = (lat, lon) => {
      if (lat == null || lon == null || punti.length >= 140) return;
      if (!Number.isFinite(Number(lat)) || !Number.isFinite(Number(lon))) return;
      punti.push({ lat: Number(lat), lon: Number(lon) });
    };
    if (routing.piedi && Array.isArray(routing.piedi.geometria)) {
      (MappaCache && MappaCache.campionaPercorso ? MappaCache.campionaPercorso(
        routing.piedi.geometria.map((c) => ({ lat: c[1], lon: c[0] })), 3) : []).forEach((p) => aggiungiPunto(p.lat, p.lon));
    }
    if (routing.bici && Array.isArray(routing.bici.geometria)) {
      (MappaCache && MappaCache.campionaPercorso ? MappaCache.campionaPercorso(
        routing.bici.geometria.map((c) => ({ lat: c[1], lon: c[0] })), 3) : []).forEach((p) => aggiungiPunto(p.lat, p.lon));
    }
    passi.forEach((passo) => {
      const geometrie = typeof geometrieCantierePasso === 'function' ? geometrieCantierePasso(passo) : [];
      geometrie.forEach((g) => {
        (MappaCache && MappaCache.campionaPercorso ? MappaCache.campionaPercorso(
          g.map((c) => ({ lat: c[1], lon: c[0] })), 4) : []).forEach((p) => aggiungiPunto(p.lat, p.lon));
      });
      if (Array.isArray(passo.da)) aggiungiPunto(passo.da[1], passo.da[0]);
      if (Array.isArray(passo.punto)) aggiungiPunto(passo.punto[1], passo.punto[0]);
    });
    if (sel.partenza.lat != null) aggiungiPunto(sel.partenza.lat, sel.partenza.lon);
    if (sel.destinazione.lat != null) aggiungiPunto(sel.destinazione.lat, sel.destinazione.lon);
    const tariffa = tariffaCorrente();
    const biglietto = tariffa ? {
      prodotto: tariffa.prodotto || tariffa.titolo || '',
      prezzo: tariffa.prezzo, prezzoTotale: tariffa.prezzoTotale,
      validita: tariffa.validita || 0, quantita: tariffa.quantita || 1,
      testo: tariffa.prezzo === 0 ? 'Coperto dall\'abbonamento' : (tariffa.prodotto || '')
    } : null;
    return {
      id: 'pack-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
      creato: Date.now(),
      partenza: sel.partenza, destinazione: sel.destinazione,
      stato: routing.stato, esito: routing.esito || null,
      opzioni: routing.opzioni || [], aperto: routing.aperto,
      quando: { giorno: routing.giorno, orario: routing.orario, modo: routing.modo },
      piedi: routing.piedi ? {
        metri: routing.piedi.metri, minuti: routing.piedi.minuti,
        chiave: routing.piedi.chiave || (coordinataDi(sel.partenza) && coordinataDi(sel.destinazione)
          ? piediChiave(coordinataDi(sel.partenza), coordinataDi(sel.destinazione)) : ''),
        geometria: routing.piedi.geometria || null, manovre: routing.piedi.manovre || []
      } : (routing.stato === 'piedi' && piediGeometriaPack() ? piediGeometriaPack() : null),
      bici: routing.bici ? {
        metri: routing.bici.metri, minuti: routing.bici.minuti,
        geometria: routing.bici.geometria || null, manovre: routing.bici.manovre || [],
        stimato: !!routing.bici.stimato
      } : null,
      passi: passi.map((p) => ({
        modo: p.modo, azione: p.azione, nome: p.nome, linea: p.linea,
        fermata: p.fermata, da: p.da, punto: p.punto, fermate: p.fermate
      })),
      piediCache: piediVoci, biciCache: biciVoci,
      orari: orari, biglietto: biglietto, puntiMappa: punti,
      tasselli: false
    };
  }

  function piediGeometriaPack() {
    if (routing.stato !== 'piedi') return null;
    const da = coordinataDi(sel.partenza);
    const a = coordinataDi(sel.destinazione);
    if (!da || !a) return null;
    const voce = piediVoce(da, a);
    if (!voce) return null;
    return {
      metri: routing.piedi ? routing.piedi.metri : Math.round(Piedi.lunghezza(voce.punti)),
      minuti: routing.piedi ? routing.piedi.minuti : 1,
      chiave: piediChiave(da, a), geometria: voce.punti, manovre: voce.manovre || []
    };
  }

  async function salvaPackOffline() {
    const pack = packOfflineDati();
    if (!pack) {
      mostraToast('Calcola un percorso prima di salvarlo');
      return;
    }
    // Prima si conservano dati e istruzioni: il download dei tasselli può
    // durare o fallire senza perdere il viaggio.
    const esistenti = leggiPacksOffline().filter((p) =>
      !(p.partenza && p.destinazione && pack.partenza && pack.destinazione &&
        String(p.partenza.id) === String(pack.partenza.id) &&
        String(p.destinazione.id) === String(pack.destinazione.id) && p.stato === pack.stato));
    salvaPacksOffline([pack].concat(esistenti));
    mostraToast('Viaggio salvato per offline');
    installaExtraImpostazioni(true);
    if (typeof caches !== 'undefined' && pack.puntiMappa && pack.puntiMappa.length) {
      try {
        await scaricaMappaZone(pack.puntiMappa, 1, 'il viaggio', 'Mappa del viaggio salvata');
        pack.tasselli = true;
        const packs = leggiPacksOffline().map((p) => (p.id === pack.id ? Object.assign({}, p, { tasselli: true }) : p));
        salvaPacksOffline(packs);
        installaExtraImpostazioni(true);
      } catch (errore) { /* il viaggio resta salvato anche senza tasselli */ }
    }
  }

  function apriPackOffline(id) {
    const pack = leggiPacksOffline().filter((p) => p && p.id === id)[0];
    if (!pack || !pack.partenza || !pack.destinazione) {
      mostraToast('Viaggio offline non trovato');
      return;
    }
    if (navigazione.attiva) fermaNavigazione(true);
    try { chiudiImpostazioni(); } catch (errore) { /* pannello non aperto */ }
    sel.partenza = fermataPerId(pack.partenza.id) || pack.partenza;
    sel.destinazione = fermataPerId(pack.destinazione.id) || pack.destinazione;
    if (pack.quando) {
      routing.giorno = pack.quando.giorno || oggiISO();
      routing.orario = pack.quando.orario || oraAdesso();
      routing.modo = pack.quando.modo || 'partenza';
    }
    const cachePiedi = piediCaricati();
    (Array.isArray(pack.piediCache) ? pack.piediCache : []).forEach((voce) => {
      if (voce && voce[0] && voce[1]) cachePiedi.set(voce[0], voce[1]);
    });
    if (pack.piedi && Array.isArray(pack.piedi.geometria) && pack.piedi.chiave) {
      cachePiedi.set(pack.piedi.chiave, { punti: pack.piedi.geometria, manovre: pack.piedi.manovre || [] });
    }
    const cacheBici = biciCaricati();
    (Array.isArray(pack.biciCache) ? pack.biciCache : []).forEach((voce) => {
      if (voce && voce[0] && voce[1]) cacheBici.set(voce[0], voce[1]);
    });
    routing.stato = pack.stato || (pack.esito ? 'ok' : 'piedi');
    routing.esito = pack.esito || null;
    routing.opzioni = Array.isArray(pack.opzioni) && pack.opzioni.length ? pack.opzioni : (pack.esito ? [pack.esito] : []);
    routing.aperto = pack.aperto != null ? pack.aperto : 0;
    routing.piedi = pack.piedi || null;
    routing.bici = pack.bici || null;
    routing.errore = null;
    routing.chiave = null;
    routing.avvisoRitardo = '';
    routing.suggerimento = null;
    impostaInput('partenza');
    impostaInput('destinazione');
    aggiornaMarker();
    mostraVista('percorso');
    impostaSheet('meta');
    renderPercorso();
    disegnaPercorso();
    try { inquadra(false); } catch (errore) { /* mappa non pronta */ }
    try { aggiornaUrl('replace'); } catch (errore) { /* URL non aggiornabile */ }
    mostraToast('Viaggio offline aperto');
  }

  function eliminaPackOffline(id) {
    salvaPacksOffline(leggiPacksOffline().filter((p) => p && p.id !== id));
    installaExtraImpostazioni(true);
    mostraToast('Viaggio offline eliminato');
  }

  function aggiornaDopoDatiLive() {
    try { aggiornaOstacoliMappa(); } catch (errore) { /* mappa non pronta */ }
    if (vistaAttiva === 'orari') renderLive();
    if (vistaAttiva === 'percorso') {
      const r = tariffaCorrente();
      try { disegnaPercorso(); } catch (errore) { /* vista non pronta */ }
      void r;
    }
    if (navigazione.attiva) {
      try { disegnaNavigazione(); } catch (errore) { /* navigazione non pronta */ }
    }
  }

  function creaNodo(tag, css, testo) {
    const nodo = document.createElement(tag);
    if (css) nodo.style.cssText = css;
    if (testo != null) nodo.textContent = testo;
    return nodo;
  }

  function installaExtraImpostazioni(forza) {
    const riga = $('menu-lingua-riga');
    if (!riga || !riga.parentNode) return;
    const impostazioni = $('impostazioni');
    if (impostazioni && impostazioni.hidden) return;
    let extra = $('extra-impostazioni');
    if (extra && !forza) return;
    if (!extra) {
      extra = creaNodo('div', 'margin:8px 0 4px;display:flex;flex-direction:column;gap:4px;');
      extra.id = 'extra-impostazioni';
      riga.parentNode.insertBefore(extra, $('menu-lingua-scelta') || riga);
    }
    extra.textContent = '';
    const sezione = (testo) => extra.appendChild(creaNodo('div', 'font-size:12px;font-weight:700;opacity:.7;margin:8px 0 2px;', testo));
    const voce = (testo, id, controllo) => {
      const label = creaNodo('label', 'display:flex;align-items:center;gap:8px;padding:8px 2px;cursor:pointer;font-size:14px;');
      label.htmlFor = id;
      label.appendChild(controllo);
      label.appendChild(creaNodo('span', '', testo));
      return label;
    };
    sezione('Biglietti');
    const acquista = creaNodo('a', 'display:flex;margin:6px 0;text-decoration:none;', 'Compra biglietto');
    acquista.className = 'btn btn-primario';
    acquista.href = 'https://rogerapp.it/';
    acquista.target = '_blank';
    acquista.rel = 'noopener';
    extra.appendChild(acquista);
    sezione('Preferenze bici');
    [
      ['evitaScalini', 'bici-evita-scalini', 'Evita scalini e gradini'],
      ['evitaSanPietrini', 'bici-evita-sanpietrini', 'Evita sanpietrini e strade rovinate'],
      ['evitaStradeAffollate', 'bici-evita-strade', 'Preferisci piste e strade tranquille']
    ].forEach((vocePref) => {
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.id = vocePref[1];
      check.checked = !!biciPreferenze[vocePref[0]];
      check.addEventListener('change', () => {
        biciPreferenze[vocePref[0]] = check.checked;
        salvaPreferenzeBici();
        aggiornaBiciDopoPreferenze();
        mostraToast('Preferenze bici aggiornate');
      });
      extra.appendChild(voce(vocePref[2], vocePref[1], check));
    });
    sezione('Viaggi offline');
    const packs = leggiPacksOffline();
    if (!packs.length) {
      extra.appendChild(creaNodo('p', 'margin:2px 2px 6px;font-size:13px;opacity:.75;', 'Nessun viaggio salvato. Apri un percorso e tocca «Salva per offline».'));
    } else {
      packs.forEach((pack) => {
        const rigaPack = creaNodo('div', 'display:flex;align-items:center;gap:6px;padding:4px 0;border-bottom:1px solid rgba(127,127,127,.18);');
        const testoPack = creaNodo('div', 'flex:1;min-width:0;font-size:13px;');
        const da = pack.partenza ? nomeLuogo(pack.partenza) : '';
        const a = pack.destinazione ? nomeLuogo(pack.destinazione) : '';
        testoPack.appendChild(creaNodo('div', 'font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;', da + ' → ' + a));
        const quando = pack.creato ? new Date(pack.creato) : null;
        const dataTesto = quando ? quando.toLocaleDateString('it-IT') + ' ' + quando.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) : '';
        const orariSalvati = Array.isArray(pack.orari) ? pack.orari.reduce((n, o) => n + (o.corse ? o.corse.length : 0), 0) : 0;
        testoPack.appendChild(creaNodo('div', 'font-size:11px;opacity:.75;', dataTesto + ' · ' + (pack.tasselli ? 'mappa salvata' : 'senza mappa') + ' · ' + orariSalvati + ' corse'));
        rigaPack.appendChild(testoPack);
        const apri = creaNodo('button', 'border:0;border-radius:9px;padding:6px 10px;font-weight:700;cursor:pointer;background:#0b6b3a;color:#fff;font-size:12px;', 'Apri');
        apri.type = 'button';
        apri.setAttribute('data-pack-apri', pack.id);
        apri.addEventListener('click', () => apriPackOffline(pack.id));
        rigaPack.appendChild(apri);
        const elimina = creaNodo('button', 'border:0;border-radius:9px;padding:6px 8px;cursor:pointer;background:rgba(127,127,127,.18);color:inherit;font-size:12px;', 'Elimina');
        elimina.type = 'button';
        elimina.setAttribute('data-pack-elimina', pack.id);
        elimina.addEventListener('click', () => eliminaPackOffline(pack.id));
        rigaPack.appendChild(elimina);
        extra.appendChild(rigaPack);
      });
    }
  }

  function aggiornaExtraPercorso() {
    const riepilogo = document.querySelector('#vista-risultato .riepilogo');
    if (!riepilogo || !sel.partenza || !sel.destinazione) return;
    const azioni = riepilogo.querySelector('.riep-azioni');
    if (azioni && !document.getElementById('offline-salva')) {
      const extra = creaNodo('div', 'display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;');
      extra.id = 'riep-extra';
      const salva = creaNodo('button', 'flex:1;min-height:40px;border-radius:12px;border:0;cursor:pointer;font-weight:700;font-size:13px;background:rgba(127,127,127,.16);color:inherit;padding:8px 10px;', 'Salva per offline');
      salva.type = 'button';
      salva.id = 'offline-salva';
      salva.addEventListener('click', () => { void salvaPackOffline(); });
      extra.appendChild(salva);
      azioni.parentNode.insertBefore(extra, azioni.nextSibling);
    }
    let rigaAff = document.getElementById('affollamento-percorso');
    const aff = affollamentoEsito(routing.esito);
    if (aff) {
      if (!rigaAff) {
        rigaAff = creaNodo('p', 'margin:6px 0;font-size:13px;font-weight:600;', '');
        rigaAff.id = 'affollamento-percorso';
        if (azioni) azioni.parentNode.insertBefore(rigaAff, azioni);
        else riepilogo.appendChild(rigaAff);
      }
      rigaAff.textContent = 'Affollamento segnalato: linea ' + aff.linea + ' · ' + aff.etichetta + ' (' + aff.conferme + ' conferme)';
    } else if (rigaAff) rigaAff.remove();
    const opzioni = routing.opzioni || [];
    Array.from(document.querySelectorAll('#vista-risultato [data-opzione]')).forEach((bottone) => {
      const indice = Number(bottone.getAttribute('data-opzione'));
      const corpo = bottone.querySelector('.opzione-corpo');
      if (!corpo) return;
      const vecchio = corpo.querySelector('.affollamento-opzione');
      if (vecchio) vecchio.remove();
      const scelta = opzioni[indice];
      const crowd = scelta ? affollamentoEsito(scelta) : null;
      if (!crowd) return;
      const span = creaNodo('span', 'display:block;font-size:12px;font-weight:700;color:#8a3b00;', 'Affollamento: ' + crowd.etichetta);
      span.className = 'opzione-info affollamento-opzione';
      span.setAttribute('data-livello', crowd.livello);
      corpo.appendChild(span);
    });
  }

  function aggiornaExtraOrari(fermata) {
    const box = $('vista-orari');
    if (!box) return;
    Array.from(box.querySelectorAll('.arrivo-affollamento')).forEach((n) => n.remove());
    const panel = $('pannello-fermata-orari');
    const vecchio = $('extra-fermata');
    if (vecchio) vecchio.remove();
    if (!fermata || !panel || !Affollamento || !Ostacoli) return;
    const extra = creaNodo('div', 'margin:8px 0 10px;padding:10px 12px;border-radius:12px;background:rgba(127,127,127,.08);font-size:13px;');
    extra.id = 'extra-fermata';
    const adesso = Date.now();
    const perLinea = Affollamento.perFermata(affollamentoStato.segnalazioni, fermata.id, adesso);
    const prossimo = (live.items || []).filter((v) => v && !v.cancellato)[0];
    const linee = lineeDellaFermata(fermata).filter((l) => !servizioSpecialePerNome(l.nome));
    const linea = prossimo ? prossimo.linea : (linee[0] ? linee[0].nome : '');
    if (linea) {
      const titolo = creaNodo('p', 'margin:0 0 6px;font-weight:700;',
        'Linea ' + linea + (prossimo ? ' · ' + prossimo.ora : '') + ' · come è il bus?');
      extra.appendChild(titolo);
      const rigaBottoni = creaNodo('div', 'display:flex;gap:6px;flex-wrap:wrap;');
      const proprio = affollamentoStato.segnalazioni.filter((v) => v && String(v.fermata) === String(fermata.id) &&
        Affollamento.chiave(v.fermata, v.linea) === Affollamento.chiave(fermata.id, linea) &&
        v.dispositivo === dispositivoId())[0];
      Affollamento.LIVELLI.forEach((liv) => {
        const b = creaNodo('button', 'border:1px solid rgba(127,127,127,.35);border-radius:999px;padding:7px 11px;font-size:12px;font-weight:700;cursor:pointer;background:' +
          (proprio && proprio.livello === liv ? '#0b6b3a;color:#fff;' : 'transparent;color:inherit;'), Affollamento.etichetta(liv));
        b.type = 'button';
        b.setAttribute('data-affollamento', liv);
        b.setAttribute('data-fermata', String(fermata.id));
        b.setAttribute('data-linea', String(linea));
        b.setAttribute('aria-pressed', proprio && proprio.livello === liv ? 'true' : 'false');
        b.addEventListener('click', () => { void reportAffollamento(fermata.id, linea, liv); });
        rigaBottoni.appendChild(b);
      });
      extra.appendChild(rigaBottoni);
    }
    Object.keys(perLinea).forEach((nomeLinea) => {
      const voce = perLinea[nomeLinea];
      const p = creaNodo('p', 'margin:6px 0 0;font-weight:700;',
        'Affollamento confermato · linea ' + voce.linea + ': ' + voce.etichetta + ' (' + voce.conferme + ' conferme)');
      p.className = 'affollamento-confermato';
      p.setAttribute('data-linea', voce.linea);
      p.setAttribute('data-livello', voce.livello);
      extra.appendChild(p);
    });
    const ostacoliQui = Ostacoli.perFermata(ostacoliStato.elenco, fermata, 80, adesso);
    const rigaOst = creaNodo('div', 'margin-top:8px;padding-top:8px;border-top:1px solid rgba(127,127,127,.2);');
    const segnala = creaNodo('button', 'border:0;border-radius:9px;padding:7px 10px;font-weight:700;font-size:12px;cursor:pointer;background:#b42318;color:#fff;', 'Segnala ostacolo');
    segnala.type = 'button';
    segnala.id = 'ostacolo-segnala';
    segnala.addEventListener('click', () => mostraPannelloOstacolo(fermata));
    rigaOst.appendChild(segnala);
    ostacoliQui.forEach((o) => {
      const fine = new Date(o.scadenza);
      const ora = String(fine.getHours()).padStart(2, '0') + ':' + String(fine.getMinutes()).padStart(2, '0');
      const riga = creaNodo('div', 'display:flex;align-items:center;gap:6px;margin-top:6px;');
      riga.appendChild(creaNodo('span', 'flex:1;min-width:0;', Ostacoli.testoBreve(o) + ' · fino alle ' + ora + ' · ' + o.conferme + ' conferme'));
      const conferma = creaNodo('button', 'border:1px solid currentColor;border-radius:8px;padding:4px 7px;font-size:11px;cursor:pointer;background:transparent;color:inherit;', 'Conferma');
      conferma.type = 'button';
      conferma.setAttribute('data-ostacolo-conferma', o.id);
      conferma.addEventListener('click', () => { void confermaOstacolo(o.id); });
      riga.appendChild(conferma);
      rigaOst.appendChild(riga);
    });
    extra.appendChild(rigaOst);
    panel.insertBefore(extra, panel.firstChild);
    Array.from(box.querySelectorAll('.arrivo-item')).forEach((riga) => {
      const bottone = riga.querySelector('[data-linea-arrivo]');
      if (!bottone) return;
      const nomeLinea = String(bottone.getAttribute('data-linea-arrivo') || '').toUpperCase();
      const crowd = perLinea[nomeLinea];
      if (!crowd) return;
      const dest = bottone.querySelector('.arrivo-dest');
      if (!dest) return;
      const badge = creaNodo('span', 'display:inline-block;margin-left:6px;padding:1px 6px;border-radius:999px;font-size:10px;font-weight:800;background:' +
        (crowd.livello === 'pieno' ? '#b42318' : (crowd.livello === 'in-piedi' ? '#b54708' : '#0b6b3a')) + ';color:#fff;', crowd.etichetta);
      badge.className = 'arrivo-affollamento';
      badge.setAttribute('data-livello', crowd.livello);
      badge.title = 'Affollamento segnalato: ' + crowd.etichetta + ' (' + crowd.conferme + ' conferme)';
      dest.appendChild(badge);
    });
  }

  function mostraPannelloOstacolo(fermata) {
    const vecchio = $('pannello-ostacolo');
    if (vecchio) vecchio.remove();
    const velo = creaNodo('div', 'position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:140;display:flex;align-items:center;justify-content:center;padding:16px;');
    velo.id = 'pannello-ostacolo';
    velo.addEventListener('click', (evento) => { if (evento.target === velo) velo.remove(); });
    const card = creaNodo('div', 'background:var(--sfondo, #fff);color:var(--testo, #111);max-width:360px;width:100%;border-radius:16px;padding:16px;box-shadow:0 8px 30px rgba(0,0,0,.35);font-size:14px;display:flex;flex-direction:column;gap:8px;');
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', 'Segnala un ostacolo');
    card.appendChild(creaNodo('h2', 'margin:0;font-size:17px;', 'Segnala un ostacolo'));
    card.appendChild(creaNodo('p', 'margin:0;opacity:.8;font-size:13px;', (fermata ? nomeFermataBreve(fermata.nome, fermata.tipo) : 'Posizione attuale') + ' · la segnalazione scade da sola.'));
    const nota = document.createElement('input');
    nota.type = 'text';
    nota.maxLength = 160;
    nota.placeholder = 'Nota facoltativa (es. lato strada)';
    nota.setAttribute('aria-label', 'Nota facoltativa');
    nota.style.cssText = 'padding:8px 10px;border-radius:10px;border:1px solid rgba(127,127,127,.45);background:transparent;color:inherit;font:inherit;';
    card.appendChild(nota);
    const punto = fermata && fermata.lat != null ? { lat: fermata.lat, lon: fermata.lon }
      : (posizioneUtente ? { lat: posizioneUtente.lat, lon: posizioneUtente.lon }
        : (mappa && mappa.getCenter ? { lat: mappa.getCenter().lat, lon: mappa.getCenter().lng } : { lat: 44.4949, lon: 11.3426 }));
    Ostacoli.TIPI.forEach((tipoOst) => {
      const b = creaNodo('button', 'text-align:left;border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:10px 12px;font-weight:700;cursor:pointer;background:transparent;color:inherit;font-size:14px;', tipoOst.it);
      b.type = 'button';
      b.setAttribute('data-ostacolo-tipo', tipoOst.id);
      b.addEventListener('click', () => {
        velo.remove();
        void inviaOstacolo(tipoOst.id, fermata, punto.lat, punto.lon, nota.value.trim());
      });
      card.appendChild(b);
    });
    const chiudi = creaNodo('button', 'border:0;border-radius:10px;padding:9px 12px;font-weight:700;cursor:pointer;background:rgba(127,127,127,.18);color:inherit;', 'Chiudi');
    chiudi.type = 'button';
    chiudi.addEventListener('click', () => velo.remove());
    card.appendChild(chiudi);
    velo.appendChild(card);
    document.body.appendChild(velo);
  }

  function aggiornaOstacoliNav(passo) {
    const nav = $('nav');
    let nodo = $('nav-ostacolo');
    if (!nav || !navigazione.attiva || !passo || !Ostacoli) {
      if (nodo) nodo.hidden = true;
      return;
    }
    const adesso = Date.now();
    const trovati = [];
    const aggiungi = (elenco) => elenco.forEach((o) => { if (!trovati.some((v) => v.id === o.id)) trovati.push(o); });
    if (passo.azione === 'cammina' || passo.modo === 'bici') {
      const geometrie = typeof geometrieCantierePasso === 'function' ? geometrieCantierePasso(passo) : [];
      geometrie.forEach((g) => {
        if (Array.isArray(g) && g.length) aggiungi(Ostacoli.lungoPercorso(ostacoliStato.elenco, g, 30, adesso));
      });
      if (Array.isArray(passo.punto)) aggiungi(Ostacoli.viciniA(ostacoliStato.elenco, { lat: passo.punto[1], lon: passo.punto[0] }, 45, adesso));
    } else if (passo.azione === 'corsa') {
      const esito = routing.esito;
      const tappa = esito && esito.tappe ? esito.tappe[passo.tappaIndice] : null;
      if (tappa) {
        const f = fermataPerId(tappa.da);
        if (f) aggiungi(Ostacoli.perFermata(ostacoliStato.elenco, f, 60, adesso));
      }
    }
    if (!trovati.length) {
      if (nodo) nodo.hidden = true;
      return;
    }
    if (!nodo) {
      nodo = creaNodo('div', 'margin:6px 12px 0;padding:8px 10px;border-radius:10px;background:#fff3cd;color:#5c3a00;font-size:13px;font-weight:700;box-shadow:0 2px 8px rgba(0,0,0,.18);');
      nodo.id = 'nav-ostacolo';
      nodo.setAttribute('role', 'status');
      const base = $('nav-accessibilita');
      if (base && base.parentNode) base.parentNode.insertBefore(nodo, base.nextSibling);
      else nav.parentNode.insertBefore(nodo, nav.nextSibling);
    }
    nodo.hidden = false;
    const primo = trovati[0];
    nodo.textContent = 'Ostacolo sul percorso · ' + Ostacoli.testoBreve(primo) +
      (trovati.length > 1 ? ' (+' + (trovati.length - 1) + ')' : '') + ' · ' + ometriBreve(primo);
    const chiave = 'ostacolo-' + navigazione.indice + '-' + primo.id;
    if (!navigazione.avvisiFatti[chiave]) {
      avvisoViaggio('ostacolo', 'Ostacolo sul percorso', Ostacoli.testoBreve(primo),
        'Resta finché non tocchi «Ho capito».', chiave);
    }
  }

  function ometriBreve(o) {
    if (!o) return '';
    if (posizioneUtente && o.lat != null) {
      const d = Ostacoli.distanzaMetri(posizioneUtente, o);
      if (d != null) return metriTesto(d);
    }
    return 'attivo';
  }

  // --- Alternativa accessibile ---
  function fermateStepFreeVicine(punto, limite) {
    if (!punto || !Array.isArray(fermate)) return { verificate: [], candidate: [], soloVerificate: false };
    const ostacolate = fermateOstacolate();
    const elenco = fermate
      .filter((f) => f && f.lat != null && f.lon != null)
      .map((f) => {
        const record = Accessibilita ? Accessibilita.record(accessibilitaStato.dati, f.id) : null;
        const live = accessibilitaLiveFermata(f.id);
        const nonAccessibile = (record && record.livello === 'non-accessibile') ||
          (live && Migliorie && Migliorie.stepFree(live) === false);
        const verificata = (record && record.livello === 'accessibile') ||
          (live && Migliorie && Migliorie.stepFree(live) === true);
        const ostacolo = ostacolate.indexOf(String(f.id)) >= 0;
        return {
          fermata: f,
          distanza: distanzaMetri(punto, f),
          verificata: verificata && !nonAccessibile && !ostacolo,
          libera: !nonAccessibile && !ostacolo
        };
      })
      .filter((v) => v.verificata || v.libera)
      .sort((a, b) => a.distanza - b.distanza);
    const verificate = elenco.filter((v) => v.verificata);
    const quanti = Math.max(1, limite || 3);
    return {
      verificate: verificate.slice(0, quanti),
      candidate: (verificate.length ? verificate : elenco).slice(0, quanti),
      soloVerificate: verificate.length > 0
    };
  }

  function mostraAzioneAccessibile(visibile) {
    let bottone = $('azione-alternativa-accessibile');
    if (!visibile) {
      if (bottone) bottone.hidden = true;
      return;
    }
    if (!bottone) {
      bottone = creaNodo('button', 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(96px + env(safe-area-inset-bottom, 0px));z-index:115;border:0;border-radius:999px;padding:12px 18px;font-weight:800;font-size:14px;cursor:pointer;background:#0b6b3a;color:#fff;box-shadow:0 4px 16px rgba(0,0,0,.35);', 'Cerca alternativa accessibile');
      bottone.type = 'button';
      bottone.id = 'azione-alternativa-accessibile';
      bottone.addEventListener('click', mostraAlternativaAccessibile);
      document.body.appendChild(bottone);
    }
    bottone.hidden = false;
  }

  function mostraAlternativaAccessibile() {
    const vecchio = $('pannello-accessibile');
    if (vecchio) vecchio.remove();
    const posizione = (navigazione && navigazione.ultima)
      ? { lat: navigazione.ultima.lat, lon: navigazione.ultima.lon }
      : (posizioneUtente ? { lat: posizioneUtente.lat, lon: posizioneUtente.lon }
        : (sel.partenza && sel.partenza.lat != null ? { lat: sel.partenza.lat, lon: sel.partenza.lon } : { lat: 44.4949, lon: 11.3426 }));
    const destinazione = coordinataDi(sel.destinazione);
    const puntoArrivo = destinazione ? { lat: destinazione[1], lon: destinazione[0] } : posizione;
    const salita = fermateStepFreeVicine(posizione, 3);
    const discesa = fermateStepFreeVicine(puntoArrivo, 3);
    const scelta = {
      salita: salita.candidate[0] || null,
      discesa: discesa.candidate[0] || null
    };
    const velo = creaNodo('div', 'position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:145;display:flex;align-items:center;justify-content:center;padding:16px;');
    velo.id = 'pannello-accessibile';
    velo.addEventListener('click', (evento) => { if (evento.target === velo) velo.remove(); });
    const card = creaNodo('div', 'background:var(--sfondo, #fff);color:var(--testo, #111);max-width:420px;width:100%;max-height:88vh;overflow:auto;border-radius:16px;padding:16px;box-shadow:0 8px 30px rgba(0,0,0,.35);font-size:14px;display:flex;flex-direction:column;gap:10px;');
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', 'Alternativa accessibile');
    card.appendChild(creaNodo('h2', 'margin:0;font-size:18px;', 'Alternativa accessibile'));
    card.appendChild(creaNodo('p', 'margin:0;opacity:.82;font-size:13px;', 'Fermate step-free più vicine dalla tua posizione e vicino alla destinazione.'));
    const costruisciLista = (titolo, dati, chiave) => {
      card.appendChild(creaNodo('h3', 'margin:4px 0 0;font-size:14px;', titolo));
      if (!dati.candidate.length) {
        card.appendChild(creaNodo('p', 'margin:0;opacity:.8;', 'Nessuna fermata utilizzabile trovata.'));
        return;
      }
      if (!dati.soloVerificate) {
        card.appendChild(creaNodo('p', 'margin:0;font-size:12px;opacity:.8;', 'Nessun dato step-free verificato: mostro le fermate vicine senza divieti noti.'));
      }
      dati.candidate.forEach((voce, indice) => {
        const attivo = scelta[chiave] === voce;
        const b = creaNodo('button', 'display:flex;justify-content:space-between;gap:8px;align-items:center;width:100%;text-align:left;border:2px solid ' + (attivo ? '#0b6b3a' : 'rgba(127,127,127,.3)') + ';border-radius:11px;padding:9px 10px;cursor:pointer;background:' + (attivo ? 'rgba(11,107,58,.12)' : 'transparent') + ';color:inherit;font-size:13px;');
        b.type = 'button';
        b.setAttribute('data-accessibile-' + chiave, String(voce.fermata.id));
        const nome = creaNodo('span', 'font-weight:700;min-width:0;', nomeFermataBreve(voce.fermata.nome, voce.fermata.tipo) + (voce.verificata ? ' · step-free verificato' : ''));
        b.appendChild(nome);
        b.appendChild(creaNodo('span', 'white-space:nowrap;font-weight:700;', metriTesto(voce.distanza)));
        b.addEventListener('click', () => {
          scelta[chiave] = voce;
          Array.from(card.querySelectorAll('[data-accessibile-' + chiave + ']')).forEach((altro) => {
            altro.style.borderColor = 'rgba(127,127,127,.3)';
            altro.style.background = 'transparent';
          });
          b.style.borderColor = '#0b6b3a';
          b.style.background = 'rgba(11,107,58,.12)';
        });
        card.appendChild(b);
      });
    };
    costruisciLista('Salita · fermata più vicina a te', salita, 'salita');
    costruisciLista('Discesa · fermata più vicina alla destinazione', discesa, 'discesa');
    const riga = creaNodo('div', 'display:flex;gap:8px;margin-top:4px;');
    const usa = creaNodo('button', 'flex:1;border:0;border-radius:10px;padding:11px 12px;font-weight:800;cursor:pointer;background:#0b6b3a;color:#fff;font-size:14px;', 'Usa questa alternativa');
    usa.type = 'button';
    usa.id = 'accessibile-usa';
    usa.disabled = !(scelta.salita && scelta.discesa);
    usa.addEventListener('click', () => {
      if (!scelta.salita || !scelta.discesa) return;
      velo.remove();
      applicaAlternativaAccessibile(scelta.salita.fermata, scelta.discesa.fermata);
    });
    riga.appendChild(usa);
    const chiudi = creaNodo('button', 'border:0;border-radius:10px;padding:11px 12px;font-weight:700;cursor:pointer;background:rgba(127,127,127,.18);color:inherit;', 'Chiudi');
    chiudi.type = 'button';
    chiudi.addEventListener('click', () => velo.remove());
    riga.appendChild(chiudi);
    card.appendChild(riga);
    velo.appendChild(card);
    document.body.appendChild(velo);
  }

  function applicaAlternativaAccessibile(salita, discesa) {
    if (!salita || !discesa) return;
    if (navigazione.attiva) fermaNavigazione(true);
    sel.partenza = salita;
    sel.destinazione = discesa;
    scrivi(K_STEP_FREE, '1');
    const check = $('check-step-free');
    if (check) check.checked = true;
    const menu = $('menu-accessibilita');
    if (menu) menu.checked = true;
    routing.chiave = null;
    routing.recupero = null;
    routing.recuperoChiave = null;
    impostaInput('partenza');
    impostaInput('destinazione');
    aggiornaMarker();
    mostraVista('percorso');
    impostaSheet('meta');
    renderPercorso();
    try { inquadra(false); } catch (errore) { /* mappa non pronta */ }
    calcolaPercorso();
    try { aggiornaUrl('replace'); } catch (errore) { /* URL non aggiornabile */ }
    mostraToast('Cerco un percorso step-free da ' + nomeFermata(salita.id) + ' a ' + nomeFermata(discesa.id));
  }

  // --- Feedback di fine viaggio ---
  function chiudiFeedbackViaggio() {
    const card = $('feedback-viaggio');
    if (card) card.remove();
  }

  function mostraFeedbackViaggio() {
    if ($('feedback-viaggio')) return;
    if (routing.stato !== 'ok') return;
    const scelta = percorsoScelto();
    const tappe = scelta && Array.isArray(scelta.tappe) ? scelta.tappe : [];
    if (!tappe.length) return;
    let fermataAscensore = null;
    tappe.forEach((tappa) => {
      if (!tappa || fermataAscensore) return;
      [tappa.da, tappa.a].forEach((ref) => {
        if (fermataAscensore) return;
        const f = typeof ref === 'object' ? ref : fermataPerId(ref);
        if (!f) return;
        const rec = Accessibilita ? Accessibilita.record(accessibilitaStato.dati, f.id) : null;
        const st = rec && rec.stazione;
        const haAscensore = rec && ((rec.caratteristiche && rec.caratteristiche.ascensore != null) ||
          (st && (st.ascensori.length || st.stepFree != null)));
        if (haAscensore) fermataAscensore = f;
      });
    });
    const prima = tappe[0];
    const fermataBus = prima ? (typeof prima.da === 'object' ? prima.da : fermataPerId(prima.da)) : null;
    const lineaBus = prima ? String(prima.linea || '') : '';
    if (!fermataAscensore && !(fermataBus && lineaBus)) return;
    const card = creaNodo('div', 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(170px + env(safe-area-inset-bottom, 0px));z-index:160;width:min(420px,calc(100% - 24px));background:var(--sfondo, #fff);color:var(--testo, #111);border-radius:16px;padding:14px 16px;box-shadow:0 8px 28px rgba(0,0,0,.35);font-size:14px;display:flex;flex-direction:column;gap:10px;');
    card.id = 'feedback-viaggio';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', 'Feedback di fine viaggio');
    const testa = creaNodo('div', 'display:flex;align-items:center;justify-content:space-between;gap:8px;');
    testa.appendChild(creaNodo('h2', 'margin:0;font-size:16px;', 'Com\'è andato il viaggio?'));
    const x = creaNodo('button', 'border:0;background:transparent;color:inherit;font-size:18px;cursor:pointer;padding:4px 8px;', '×');
    x.type = 'button';
    x.setAttribute('aria-label', 'Chiudi feedback');
    x.addEventListener('click', chiudiFeedbackViaggio);
    testa.appendChild(x);
    card.appendChild(testa);
    const domande = [];
    const aggiornaChiusura = () => {
      const rimaste = domande.filter((d) => !d.risposta).length;
      if (rimaste === 0) setTimeout(chiudiFeedbackViaggio, 650);
    };
    const rigaDomanda = (testo, risposte, quandoRisposta) => {
      const contenitore = creaNodo('div', '');
      contenitore.appendChild(creaNodo('p', 'margin:0 0 6px;font-weight:700;font-size:13px;', testo));
      const bottoni = creaNodo('div', 'display:flex;gap:6px;flex-wrap:wrap;');
      const stato = { risposta: false };
      risposte.forEach((r) => {
        const b = creaNodo('button', 'border:1px solid rgba(127,127,127,.4);border-radius:999px;padding:7px 12px;font-size:12px;font-weight:700;cursor:pointer;background:transparent;color:inherit;', r[0]);
        b.type = 'button';
        b.setAttribute('data-feedback', r[2]);
        b.addEventListener('click', () => {
          if (stato.risposta) return;
          stato.risposta = true;
          contenitore.style.opacity = '0.65';
          Array.from(bottoni.querySelectorAll('button')).forEach((altro) => { altro.disabled = true; });
          quandoRisposta(r[1]);
          aggiornaChiusura();
        });
        bottoni.appendChild(b);
      });
      contenitore.appendChild(bottoni);
      domande.push(stato);
      card.appendChild(contenitore);
    };
    if (fermataAscensore) {
      rigaDomanda('L\'ascensore di ' + nomeFermataBreve(fermataAscensore.nome, fermataAscensore.tipo) + ' funzionava?',
        [['Sì', 'ok', 'ascensore-si'], ['No', 'guasto', 'ascensore-no'], ['Non usato', null, 'ascensore-non-usato']],
        (stato) => { if (stato) void segnalaAccessibilita(fermataAscensore, stato); });
    }
    if (fermataBus && lineaBus) {
      rigaDomanda('Il bus della linea ' + lineaBus + ' era pieno?',
        [['Sì', 'pieno', 'bus-pieno'], ['No', 'liberi', 'bus-libero']],
        (livello) => { void reportAffollamento(fermataBus.id, lineaBus, livello); });
    }
    document.body.appendChild(card);
  }

  function disposizioneIniziale() {
    adattaAltezzaSheet();
    applicaTrasformazione(traslazionePer(statoSheet), false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia);
  else avvia();
