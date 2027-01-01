import * as React from 'react';
import { flushSync } from 'react-dom';

/* Stato React dei livelli dell'involucro (menu, impostazioni e pannelli
 * flottanti) e dei controlli che prima app.js mutava a mano (hidden,
 * className, textContent, classList). Il motore app.js lo aggiorna con
 * window.Interfaccia.stato(patch), window.Interfaccia.shell(patch) o
 * window.Interfaccia.pannello(...); Shell.jsx e Portali lo leggono con
 * useStatoInterfaccia, così classi, hidden, testi e attributi li scrive React
 * e non più le mutazioni dirette sul DOM. */
const shellIniziale = {
  avvio: 'visibile',
  avvioStato: 'Carico le fermate…',
  attesa: 'visibile',
  barra: {
    stato: 'normale',
    torna: false,
    conPercorso: false,
    primo: 'Dove vuoi andare?',
    secondo: '',
    mostraSecondo: false,
    titolo: '',
    mostraTitolo: false,
    pillola: 'Offline',
    mostraPillola: false
  },
  vista: 'percorso',
  conPercorso: false,
  aspetto: {
    tema: 'chiaro',
    testo: 'normale',
    contrasto: 'normale',
    font: '',
    semplice: '0',
    funzioni: {
      notizie: 'on',
      deviazioni: 'on',
      serviziSpeciali: 'on',
      zone: 'on',
      meteo: 'on',
      voce: 'on',
      accessibilita: 'on'
    }
  },
  hSheet: null,
  livePercorso: { visibile: false, dati: null },
  ingresso: { vista: '', menu: false },
  contesto: 'ricerca',
  sheetEtichetta: 'Percorso e orari',
  sheetStato: 'meta',
  sheetDettaglio: false,
  toast: { visibile: false, testo: '' },
  bannerConfig: null,
  bannerAvvisi: null,
  avvisoMappa: '',
  mappa: {
    senzaMappa: false,
    strumenti: true,
    scalaNascosta: true,
    scalaVisibile: false,
    scalaTesto: '',
    scalaLarghezza: 0,
    bussola: false,
    rotazione: 0,
    treD: false,
    suFermata: false,
    interruzioni: false,
    interruzioniBadge: '',
    areaT: ''
  },
  menu: {
    recente: null,
    posizione: '',
    viaggiVisibile: false,
    errori: { visibile: false, conteggio: '' },
    preferitiModifica: false,
    legenda: false,
    aggiornaVoce: false,
    installaVoce: false,
    semplice: false,
    schermoVisibile: true,
    ferialeNota: "Un promemoria al giorno, dal lunedì al venerdì, dal preferito scelto.",
    pendolarismoNota: "Nessun viaggio salvato: calcola la tratta Casa → Lavoro e tocca «Salva come viaggio feriale» nel riepilogo.",
    mappaNota: ''
  },
  notifiche: {
    stato: 'Attiva',
    pushPronto: false,
    notaPushVisibile: false,
    notaPushTesto: '',
    ritardiVisibile: false,
    silenzioVisibile: false,
    silenzioNota: "I push automatici tacciono dalle 23:00 alle 06:00. L'ultima corsa e il promemoria feriale arrivano lo stesso.",
    provaVisibile: false,
    provaDisabilitato: false,
    provaEtichetta: 'Prova',
    avvisiNota: "Banner a tutto schermo e vibrazione per discesa, cambio, ritardo e corsa cancellata. Su iPhone vibrazione e notifiche in background dipendono dal sistema: il banner resta la garanzia quando l'app è aperta.",
    feedbackNota: 'Nessun avviso ancora mostrato.',
    silenziaTesto: 'Silenzia 15 minuti',
    silenziaDisabilitato: false
  },
  aggiornaDati: { disabilitato: false, nota: '', notaVisibile: false },
  statoNota: { visibile: false, testo: '' },
  badgeNotizie: { visibile: false, testo: '' },
  badgeDeviazioni: { visibile: false, testo: '' },
  quando: { aperta: false, modo: 'partenza', data: '', ora: '', etichetta: '' },
  mezzoScheda: null,
  cerca: {
    aperta: false,
    caricamento: false,
    preferiti: true,
    pulisci: false,
    area: false,
    areaAttiva: false,
    areaEtichetta: 'In area',
    areaAria: "Limita la ricerca all'area visibile",
    voce: false,
    ascolto: false
  },
  mini: { visibile: false, nome: '', meta: '' },
  onboarding: {
    aperta: false,
    slide: 'benvenuto',
    chiudi: false,
    piede: false,
    passi: '',
    avanti: 'Avanti',
    passo: 0,
    totale: 0,
    scelte: {},
    scelti: [],
    catalogo: [],
    supportaVoce: false
  },
  propostaPush: null,
  avvisoVisivo: null,
  feedbackAvviso: null,
  invitoAvvisi: false,
  riprendiNav: false,
  navOffline: false,
  seguiBus: {
    attivo: false,
    linea: '',
    prossima: '',
    arrivo: '',
    scendi: '',
    scendiArrivo: '',
    nota: '',
    avviso: '',
    fermate: [],
    mezzo: null
  },
  nav: {
    visibile: false,
    fondo: false,
    centra: false,
    conBus: false,
    conCantiere: false,
    conAccessibilita: false,
    ico: { classe: 'nav-ico', nome: '', dim: 24, strokeWidth: 2 },
    titolo: 'Navigazione',
    sotto: 'Cerco la tua posizione…',
    distanza: '…',
    eta: '—',
    restanti: 'arrivo previsto',
    voce: { attivo: false, icona: 'volume-x' },
    progresso: { totale: 0, fatti: 0 },
    bus: { visibile: false, testo: '' },
    cantiere: { visibile: false, testo: '' },
    accessibilita: { visibile: false, testo: '' },
    reroute: { visibile: false, motivo: '', dettaglio: '' }
  },
  bigliettoTimer: null,
  admin: false,
  logErrori: false,
  bodyClassi: {
    appEntrata: false,
    inNavigazione: false,
    contestoFermata: false,
    pannelloAlto: false,
    pannelloAnimato: false
  }
};

function congela(valore) {
  if (valore && typeof valore === 'object') {
    if (Array.isArray(valore)) return Object.freeze(valore.map(congela));
    const copia = {};
    Object.keys(valore).forEach((chiave) => { copia[chiave] = congela(valore[chiave]); });
    return Object.freeze(copia);
  }
  return valore;
}

function unisci(vecchio, patch) {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return congela(patch);
  const base = vecchio && typeof vecchio === 'object' && !Array.isArray(vecchio) ? vecchio : {};
  const chiavi = new Set(Object.keys(base).concat(Object.keys(patch)));
  const risultato = {};
  let cambiato = false;
  chiavi.forEach((chiave) => {
    const nuovo = Object.prototype.hasOwnProperty.call(patch, chiave)
      ? unisci(base[chiave], patch[chiave])
      : base[chiave];
    if (!Object.prototype.hasOwnProperty.call(base, chiave) || !Object.is(nuovo, base[chiave])) cambiato = true;
    risultato[chiave] = nuovo;
  });
  if (!cambiato) return vecchio;
  return Object.freeze(risultato);
}

let stato = Object.freeze({
  menuAperto: false,
  impostazioniAperte: false,
  pannelli: Object.freeze([]),
  shell: unisci(undefined, shellIniziale)
});
const ascoltatori = new Set();

export function aggiornaStatoInterfaccia(patch) {
  if (!patch || typeof patch !== 'object') return;
  const nuovo = Object.freeze({ ...stato, ...patch });
  const cambiato = Object.keys(nuovo).some((chiave) => !Object.is(nuovo[chiave], stato[chiave]));
  if (!cambiato) return;
  stato = nuovo;
  if (!ascoltatori.size) return;
  flushSync(() => {
    ascoltatori.forEach((avvisa) => avvisa());
  });
}

/* Aggiorna una parte dello stato dell'involucro: le sezioni si fondono in
 * profondità, così aggiornare un solo campo non cambia gli altri rami e React
 * non ridisegna nulla se il valore è identico. */
export function aggiornaShell(patch) {
  if (!patch || typeof patch !== 'object') return;
  const shell = unisci(stato.shell, patch);
  if (shell === stato.shell) return;
  aggiornaStatoInterfaccia({ shell });
}

/* Crea o aggiorna un pannello flottante (es. #pannello-faq). Il contenuto
 * resta nei portali della stessa radice React; qui vive solo la sua scheda. */
export function aggiornaPannello(id, titolo, visibile) {
  if (!id) return;
  const esistenti = stato.pannelli;
  const posizione = esistenti.findIndex((voce) => voce.id === id);
  let pannelli;
  if (posizione === -1) {
    if (visibile === false) return;
    pannelli = Object.freeze(esistenti.concat([Object.freeze({
      id,
      titolo: titolo || '',
      visibile: true
    })]));
  } else {
    const vecchio = esistenti[posizione];
    const nuovoTitolo = titolo !== undefined && titolo !== null ? titolo : vecchio.titolo;
    const nuovaVisibile = visibile === undefined ? vecchio.visibile : !!visibile;
    if (nuovoTitolo === vecchio.titolo && nuovaVisibile === vecchio.visibile) return;
    pannelli = Object.freeze(esistenti.map((voce, indice) => (indice === posizione
      ? Object.freeze({ ...vecchio, titolo: nuovoTitolo, visibile: nuovaVisibile })
      : voce)));
  }
  aggiornaStatoInterfaccia({ pannelli });
}

export function useStatoInterfaccia() {
  return React.useSyncExternalStore(
    (avvisa) => {
      ascoltatori.add(avvisa);
      return () => ascoltatori.delete(avvisa);
    },
    () => stato,
    () => stato
  );
}
