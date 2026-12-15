/* Muovi Bologna — interfaccia in inglese.
 *
 * L'app è scritta in italiano e resta così: qui c'è un dizionario che traduce
 * il testo *visibile* mentre viene mostrato. Non si traducono i nomi propri
 * (fermate, linee, indirizzi), che restano quelli di TPER e OpenStreetMap.
 *
 * Scelta: niente `t('chiave')` in 8.000 righe di app.js. Un MutationObserver
 * prende i testi appena inseriti, così ogni schermata è coperta senza toccare
 * il codice che la disegna. Quello che non è nel dizionario resta in italiano:
 * meglio una riga non tradotta che una riga rotta.
 *
 * Cambio lingua = ricaricamento: le stringhe nascono in italiano e non c'è un
 * modo sicuro di tornare indietro modificando il DOM già tradotto.
 */
(function (globale) {
  'use strict';

  const K_LINGUA = 'tperzc_lingua_v1';

  // Chiavi = testo italiano esatto (senza spazi ai bordi).
  const DIZIONARIO = {
    // --- Avvio e onboarding ---
    'Dove vai?': 'Where to?',
    'Fermate, percorso e prezzo.': 'Stops, route and fare.',
    'Inizia': 'Start',
    'Avanti': 'Next',
    'Indietro': 'Back',

    // --- Configurazione iniziale ---
    'Configurazione iniziale': 'Initial setup',
    'Come vuoi iniziare?': 'How do you want to start?',
    'Scegli come partire: potrai cambiare tutto più tardi dalle Impostazioni.':
      'Choose how to start: you can change everything later in Settings.',
    'Inizia subito': 'Start now',
    'Profilo predefinito e minimale. Configura più tardi: nessuna funzione di accessibilità in più.':
      'Default, minimal profile. Set it up later: no extra accessibility features.',
    'Personalizza': 'Customise',
    'Ti chiediamo passo passo cosa ti serve per vista e accessibilità, e se vuoi la voce.':
      'We ask step by step what you need for sight and accessibility, and whether you want voice.',
    '«Inizia subito» equivale a configura più tardi.': '“Start now” means set it up later.',
    'Di cosa hai bisogno?': 'What do you need?',
    "Seleziona tutte le voci che ti riguardano. Se non ne hai, tocca Avanti: l'app resta minimale.":
      'Select every item that applies. If none do, tap Next: the app stays minimal.',
    'Vista': 'Sight',
    'Testo più grande, contrasto e caratteri leggibili.': 'Larger text, contrast and readable fonts.',
    'Voce facoltativa': 'Optional voice',
    'Legge ad alta voce i prossimi passi, se la attivi. Le informazioni restano sempre scritte.':
      'Reads the next steps aloud if you turn it on. Information is always written.',
    'Accessibilità': 'Accessibility',
    'Fermate accessibili e percorsi con meno cammino.': 'Accessible stops and routes with less walking.',
    'Concentrazione': 'Focus',
    'Interfaccia semplice, con meno opzioni intorno.': 'A simple interface with fewer options around.',
    'Potrai cambiare queste scelte in qualsiasi momento.': 'You can change these choices at any time.',
    'Vedere meglio': 'See better',
    'Scegli come leggere più facilmente testi, orari e indicazioni.':
      'Choose how to read texts, times and directions more easily.',
    'Dimensione del testo': 'Text size',
    'Ingrandisce il contenuto del pannello e del menu.': 'Enlarges the panel and menu content.',
    'Normale': 'Normal',
    'Grande': 'Large',
    'Molto grande': 'Very large',
    'Alto contrasto': 'High contrast',
    'Bordi e testi più netti, senza ombre.': 'Sharper borders and text, without shadows.',
    'Caratteri leggibili': 'Readable fonts',
    'Lettere più distinte, utili in caso di dislessia.': 'More distinct letters, helpful for dyslexia.',
    'Sfondo scuro per ridurre il bagliore.': 'A dark background to reduce glare.',
    'Le scelte si applicano quando tocchi Inizia.': 'Your choices apply when you tap Start.',
    'La voce legge i prossimi passi. È un\'opzione separata e facoltativa; non è pensata come soluzione per chi non sente.':
      'Voice reads the next steps. It is a separate, optional extra; it is not intended as a solution for deaf people.',
    'Voce durante la navigazione': 'Voice during navigation',
    'Legge a voce i prossimi passi del viaggio, se la attivi.': 'Reads the next steps of your trip aloud if you turn it on.',
    'Questo browser non supporta la sintesi vocale.': 'This browser does not support speech synthesis.',
    'Orari, fermate e avvisi restano sempre scritti e leggibili sullo schermo: la voce è in più.':
      'Times, stops and alerts are always written and readable on screen: voice is extra.',
    'Muoversi meglio': 'Get around better',
    'Scegli come calcolare i percorsi quando ci sono fermate o tratti a piedi.':
      'Choose how routes are calculated when stops or walking are involved.',
    'Evita fermate non accessibili': 'Avoid inaccessible stops',
    'Esclude solo le fermate dichiarate non accessibili; le sconosciute restano disponibili.':
      'Only excludes stops declared inaccessible; unknown ones stay available.',
    'Preferisci meno cammino': 'Prefer less walking',
    'Dà priorità ai percorsi con meno metri a piedi.': 'Prioritises routes with fewer metres on foot.',
    'Meno distrazioni': 'Fewer distractions',
    'Riduci le opzioni intorno a ricerca, mappa e posizione.': 'Reduce the options around search, map and location.',
    'Modalità semplice': 'Simple mode',
    "Mostra solo l'essenziale e ingrandisce il testo.": 'Shows only the essentials and enlarges text.',
    'Potrai disattivarla dalle Impostazioni.': 'You can turn it off in Settings.',
    'Tutto pronto': 'All set',
    'Controlla il riepilogo e tocca Inizia. Potrai modificare tutto dalle Impostazioni.':
      'Check the summary and tap Start. You can change everything in Settings.',
    'Profilo': 'Profile',
    'Personalizzato': 'Customised',
    'Minimale': 'Minimal',
    'Scelte': 'Choices',
    'Nessuna': 'None',
    'Testo: Normale': 'Text: Normal',
    'Testo: Grande': 'Text: Large',
    'Testo: Molto grande': 'Text: Very large',
    'Testo: Grande (modalità semplice)': 'Text: Large (simple mode)',
    'Alto contrasto attivo': 'High contrast on',
    'Contrasto normale': 'Normal contrast',
    'Caratteri leggibili attivi': 'Readable fonts on',
    'Tema chiaro': 'Light theme',
    'Voce di navigazione attiva': 'Navigation voice on',
    'Voce di navigazione spenta': 'Navigation voice off',
    'Fermate non accessibili evitate': 'Inaccessible stops avoided',
    'Fermate non accessibili incluse': 'Inaccessible stops included',
    'Meno cammino attivo': 'Less walking on',
    'Percorso più rapido': 'Fastest route',
    'Modalità semplice attiva': 'Simple mode on',
    'Modalità semplice spenta': 'Simple mode off',
    'Nessuna modifica: profilo minimale.': 'No changes: minimal profile.',
    'Profilo minimale: testo normale, voce spenta.': 'Minimal profile: normal text, voice off.',
    'Rifai la configurazione iniziale': 'Redo initial setup',
    'Riapri il percorso guidato per vista, voce, accessibilità e concentrazione.':
      'Reopen the guided setup for sight, voice, accessibility and focus.',
    'Chiudi la configurazione': 'Close setup',
    'Configurazione salvata': 'Setup saved',
    'Profilo predefinito attivo': 'Default profile on',
    'Annulla': 'Cancel',
    'Salva': 'Save',
    'Riprova': 'Try again',
    'Aggiorna': 'Refresh',

    // --- Campi e ricerca ---
    'Partenza': 'From',
    'Destinazione': 'To',
    'Da dove parti?': 'Where from?',
    'Cerca una fermata o un indirizzo': 'Search a stop or address',
    'Fermata, luogo o indirizzo': 'Stop, place or address',
    'Fermate, luoghi e indirizzi suggeriti': 'Suggested stops, places and addresses',
    'Cerca fermata, luogo o indirizzo': 'Search stop, place or address',
    'Scambia partenza e destinazione': 'Swap start and destination',
    'Cancella il testo': 'Clear text',
    'Chiudi la ricerca': 'Close search',
    'Recenti': 'Recent',
    'Ultime tratte': 'Recent journeys',
    'Tutte le soluzioni': 'All options',
    'Fermate vicine': 'Nearby stops',
    'Usa la posizione per trovarle': 'Use your location to find them',
    'Attiva il GPS': 'Turn on GPS',
    "Posizione non attiva: mostro le fermate vicine al centro della mappa.": 'Location is off: showing nearby stops around the map center.',
    "Posizione non aggiornata: uso l'ultima posizione nota.": 'Location is out of date: using your last known location.',
    "Posizione non disponibile: restano le fermate vicine.": 'Location unavailable: nearby stops are still shown.',
    'Fermate': 'Stops',
    'Nessun risultato.': 'No results.',
    'Nessun risultato': 'No results',
    "Cerca in quest'area": 'Search this area',
    'In area': 'In area',
    'Ovunque': 'Anywhere',
    'Cerca ovunque': 'Search everywhere',
    'Muovi la mappa e riprova': 'Move the map and try again',
    'Coordinate': 'Coordinates',
    'Controlli della mappa': 'Map controls',
    'Zoom della mappa': 'Map zoom',
    'Ingrandisci la mappa': 'Zoom in',
    'Riduci la mappa': 'Zoom out',
    'Attiva la vista 3D': 'Turn on 3D view',
    'Disattiva la vista 3D': 'Turn off 3D view',
    'Riporta la mappa a nord': 'Reset the map to north',

    // --- Pannello percorso ---
    'Percorso': 'Route',
    'Orari': 'Times',
    'Linea': 'Line',
    'Viaggio': 'Trip',
    'Altre soluzioni': 'Other options',
    'Nascondi altre soluzioni': 'Hide other options',
    'Soluzione': 'Option',
    'Cambio': 'Change',
    'Cambi': 'Changes',
    'Andata': 'Outbound',
    'Ritorno': 'Return',
    'Avvia': 'Start',
    'Termina': 'End',
    'Vai qui': 'Go here',
    'Parti da qui': 'Start here',
    'A piedi': 'Walk',
    'Bus': 'Bus',
    'Treno': 'Train',
    'People mover': 'People mover',
    'Nessun passaggio.': 'No departures.',
    'Tocca una fermata sulla mappa.': 'Tap a stop on the map.',
    'Tempo reale non disponibile.': 'Live data unavailable.',
    'Qui passano solo treni: valgono gli orari programmati.': 'Trains only: timetables apply.',
    'Aggiornato ora': 'Updated just now',
    'solo orari': 'timetable only',
    'Calcolatore TPER': 'TPER fare calculator',
    'Biglietto urbano': 'Urban ticket',
    'Biglietto a 2 zone': 'Two-zone ticket',
    'Biglietto regionale 2ª classe': '2nd class regional ticket',
    'Integrazione extraurbana': 'Extra-urban add-on',
    'Tratta complessa': 'Complex trip',
    'Coperto dall\'abbonamento': 'Covered by your pass',
    'nessun biglietto': 'no ticket needed',
    'tariffa separata': 'separate fare',
    'tariffa a km': 'fare by distance',
    'Apri Roger': 'Open Roger',
    'Acquista su Trenitalia Tper': 'Buy on Trenitalia Tper',
    'Acquista Marconi Express': 'Buy Marconi Express',
    'Calcola sul sito TPER': 'Calculate on the TPER website',
    'Nessun costo aggiuntivo': 'No extra cost',
    'Biglietto': 'Ticket',
    'Biglietti': 'Tickets',
    'Abbonamento': 'Pass',
    'Costo': 'Cost',
    'Zona': 'Zone',
    'Zone': 'Zones',
    'Prezzo': 'Price',
    'Durata': 'Duration',
    'Valido': 'Valid',
    'Salva casa e lavoro': 'Save home and work',
    'Casa': 'Home',
    'Lavoro': 'Work',
    'Mi trovo qui': 'I am here',
    'La mia posizione': 'My location',
    'Centra la mappa sulla mia posizione': 'Center the map on me',
    'Inquadra il percorso': 'Fit the route',
    'Chiudi': 'Close',
    'Fermata selezionata': 'Selected stop',
    'Segnala un errore': 'Report an issue',
    'Segnala': 'Report',
    'Errore di orario o percorso': 'Wrong time or route',
    'Chiudi': 'Close',
    'Espandi o riduci il pannello': 'Expand or collapse the panel',

    // --- Menu ---
    'Impostazioni': 'Settings',
    'Apri il menu e i tuoi dati': 'Open menu and your data',
    'Torna indietro': 'Go back',
    'Apri o riduci il pannello del percorso': 'Open or collapse the route panel',
    'Chiudi il menu': 'Close menu',
    'Notifiche': 'Notifications',
    'Attiva': 'Turn on',
    'Attive': 'On',
    'Bloccate': 'Blocked',
    'Non supportate': 'Not supported',
    'Trova': 'Find',
    'Tema scuro': 'Dark theme',
    'Testo grande': 'Large text',
    'Backup': 'Backup',
    'Esporta i miei dati': 'Export my data',
    'Importa un backup': 'Import a backup',
    'Zone tariffarie': 'Fare zones',
    'Abbonamento urbano': 'Urban pass',
    'Notifiche ad app chiusa': 'Notifications with the app closed',
    'Percorso attuale': 'Current route',
    'Viaggi salvati': 'Saved trips',
    'Preferiti': 'Favourites',
    'Nessun percorso aperto.': 'No route open.',
    'Informazioni e fonti dati': 'About and data sources',
    'Privacy e note legali': 'Privacy and legal notes',
    'Mappa': 'Map',
    'Servizio': 'Service',
    'Vista 3D': '3D view',
    'Legenda della mappa': 'Map legend',
    'Aggiorna dati': 'Update data',
    'Stato del servizio': 'Service status',
    'Notifiche e promemoria': 'Notifications and reminders',
    'I tuoi dati': 'Your data',
    'Cosa sa l\'app di te': 'What the app knows about you',
    'Domande frequenti': 'Frequently asked questions',
    'Chiama il 112': 'Call 112',
    'Notizie TPER': 'TPER news',
    'Carico le notizie…': 'Loading news…',
    'Aggiornate al': 'Updated on',
    'Nessuna notizia.': 'No news.',
    'Notizie non disponibili.': 'News unavailable.',
    'Notizie salvate: potrebbero non essere aggiornate.': 'Saved news: it may be out of date.',
    'Notizie pubblicate da TPER. Restano salvate sul telefono per leggerle anche senza rete.': 'News published by TPER. They stay saved on your phone so you can read them offline.',
    'Deviazioni e aggiornamenti': 'Diversions and updates',
    'Deviazioni': 'Diversions',
    'Carico le deviazioni…': 'Loading diversions…',
    'Nessuna deviazione.': 'No diversions.',
    'Deviazioni non disponibili.': 'Diversions unavailable.',
    'Deviazioni salvate: potrebbero non essere aggiornate.': 'Saved diversions: they may be out of date.',
    'Deviazioni e aggiornamenti pubblicati da TPER. Restano salvati sul telefono per leggerli anche senza rete.': 'Diversions and updates published by TPER. They stay saved on your phone so you can read them offline.',
    'Aggiorna app': 'Update app',
    'Installa app': 'Install app',
    'English': 'English',
    'Italiano': 'Italiano',
    'App non ufficiale TPER. Orari e prezzi indicativi: verifica su tper.it.':
      'Unofficial TPER app. Times and fares are indicative: check tper.it.',
    'Arrivano solo con l\'app aperta o in background recente: ad app chiusa del tutto non ne ricevi, perché non c\'è un server push.':
      'They arrive only while the app is open or recently in the background: with the app fully closed you get none, because there is no push server.',
    'Su iPhone arrivano solo dopo «Aggiungi alla Home»: tocca Condividi in Safari e scegli quella voce, poi riapri l\'app.':
      'On iPhone they only arrive after «Add to Home Screen»: tap Share in Safari, choose that item, then reopen the app.',
    'Un promemoria solo per l\'ultima corsa di oggi dalle fermate con gli avvisi accesi: lo spedisce un Worker, non il telefono.':
      'One reminder only, for today\'s last bus from stops with alerts on: a Worker sends it, not the phone.',

    // --- Notifiche ---
    'Ultima corsa': 'Last bus',
    'Ultima corsa adesso': 'Last bus now',
    'Notifiche attive anche ad app chiusa': 'Notifications on, even with the app closed',
    'Notifiche ad app chiusa disattivate': 'Notifications with the app closed turned off',
    'Notifiche bloccate: riattivale dalle impostazioni del sito':
      'Notifications blocked: re-enable them in the site settings',
    'Questo browser non supporta le notifiche': 'This browser does not support notifications',
    'Notifiche non attivate': 'Notifications not enabled',

    // --- Promemoria feriale, mappa offline, preferiti ---
    'Viaggio': 'Trip',
    'Aspetto': 'Appearance',
    'App': 'App',
    'Schermo acceso sugli orari': 'Keep the screen on for departures',
    'Segnala un errore': 'Report an issue',
    'Promemoria feriale': 'Weekday reminder',
    'Ogni giorno feriale': 'Every weekday',
    'Mappa offline': 'Offline map',
    "Salva l'area visibile": 'Save the visible area',
    'Area visibile salvata': 'Visible area saved',
    "Ingrandisci la mappa per salvare un'area più piccola": 'Zoom in to save a smaller area',
    'Altre zone offline': 'Other offline areas',
    'Zona di casa': 'Home area',
    'Corridoio dei viaggi': 'Trip corridor',
    'Svuota la mappa': 'Clear the map',
    'Salva la zona di casa': 'Save the area around home',
    'Svuota la mappa salvata': 'Clear the saved map',
    'Aggiungi preferito': 'Add a favourite',
    'Modifica': 'Edit',
    'Fatto': 'Done',
    'Imposta': 'Set',
    'Cerca a voce': 'Search by voice',

    // --- Pagine legali (link nel menu) ---
    'Informativa privacy': 'Privacy policy',
    'Termini': 'Terms',
    'Note legali': 'Legal notes',

    // --- Errori e stati ---
    'Offline': 'Offline',
    'Errore': 'Error',
    'Nessun dato': 'No data',
    'Caricamento…': 'Loading…',
    'Cerco i passaggi…': 'Looking up departures…',
    'Fuori servizio': 'Not running',
    'Ultima corsa della giornata': 'Last bus of the day',
    'Prima corsa': 'First bus',
    'Passato': 'Departed',
    'In arrivo': 'Arriving',
    'Adesso': 'Now',
    'min': 'min',
    'ora': 'now',
    'metri': 'm',
    'chilometri': 'km'
  };

  // Sostituzioni per i testi composti: «Palina 100 · Zona 500 · 29».
  const MODELLI = [
    [/\bPalina (\S+)/g, 'Stop $1'],
    [/\bZona ([0-9A-Za-z]+)/g, 'Zone $1'],
    [/\bzona ([0-9A-Za-z]+)/g, 'zone $1'],
    [/^Indirizzo\b/g, 'Address'],
    [/\bLinea (\S+)/g, 'Line $1'],
    [/^Bus (\S+) tra (\d+) min$/, 'Bus $1 in $2 min'],
    [/^Ultima corsa tra (\d+) min$/, 'Last bus in $1 min'],
    [/^Ultima corsa alle (.+)$/, 'Last bus at $1'],
    [/^Bus (\S+) alle (.+)$/, 'Bus $1 at $2'],
    [/(\d+) min a piedi/, '$1 min on foot'],
    [/(\d+) min · valido a ogni cambio/, '$1 min · validate at every change'],
    [/^Altre soluzioni \((\d+)\)$/, 'Other options ($1)'],
    [/^Linee (.+)$/, 'Lines $1']
  ];

  function traduci(testo) {
    if (typeof testo !== 'string' || !testo.trim()) return testo;
    const chiave = testo.trim();
    if (Object.prototype.hasOwnProperty.call(DIZIONARIO, chiave)) {
      const inizio = testo.indexOf(chiave);
      return testo.slice(0, inizio) + DIZIONARIO[chiave] + testo.slice(inizio + chiave.length);
    }
    // I modelli si applicano uno dopo l'altro: una riga come
    // «Palina 100 · Zona 500» contiene due cose da tradurre, non una.
    let risultato = chiave;
    let toccato = false;
    MODELLI.forEach((voce) => {
      const modello = voce[0];
      modello.lastIndex = 0;
      if (!modello.test(risultato)) return;
      modello.lastIndex = 0;
      risultato = risultato.replace(modello, voce[1]);
      toccato = true;
    });
    return toccato ? risultato : testo;
  }

  const ATTRIBUTI = ['placeholder', 'aria-label', 'title', 'alt'];

  function traduciElemento(elemento) {
    if (elemento.nodeType === 3) {
      const nuovo = traduci(elemento.nodeValue);
      if (nuovo !== elemento.nodeValue) elemento.nodeValue = nuovo;
      return;
    }
    if (elemento.nodeType !== 1) return;
    ATTRIBUTI.forEach((nome) => {
      const valore = elemento.getAttribute(nome);
      if (!valore) return;
      const nuovo = traduci(valore);
      if (nuovo !== valore) elemento.setAttribute(nome, nuovo);
    });
    const figli = elemento.childNodes;
    for (let i = 0; i < figli.length; i += 1) traduciAlbero(figli[i]);
  }

  function traduciAlbero(nodo) {
    if (!nodo) return;
    // L'etichetta della lingua non si traduce: è il nome della lingua stessa.
    if (nodo.nodeType === 1 && nodo.id === 'menu-lingua-riga') return;
    traduciElemento(nodo);
  }

  let osservatore = null;

  function osserva() {
    if (osservatore || typeof MutationObserver === 'undefined' || !document.body) return;
    osservatore = new MutationObserver((voci) => {
      voci.forEach((voce) => {
        if (voce.type === 'characterData') {
          traduciElemento(voce.target);
          return;
        }
        voce.addedNodes.forEach((nodo) => traduciAlbero(nodo));
      });
    });
    osservatore.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function lingua() {
    try {
      const salvata = localStorage.getItem(K_LINGUA);
      if (salvata === 'en' || salvata === 'it') return salvata;
    } catch (errore) { /* storage negato: si resta in italiano */ }
    // Prima apertura: segue la lingua del telefono solo se è inglese.
    const nav = (typeof navigator !== 'undefined' && (navigator.language || '')) || '';
    return /^en\b/i.test(nav) ? 'en' : 'it';
  }

  function applica(scelta) {
    document.documentElement.setAttribute('lang', scelta === 'en' ? 'en' : 'it');
  }

  function imposta(scelta) {
    try {
      localStorage.setItem(K_LINGUA, scelta === 'en' ? 'en' : 'it');
    } catch (errore) { /* niente storage: vale per questa sessione */ }
    // Le stringhe nascono in italiano: il modo sicuro per tornare indietro è
    // ricaricare, non tradurre al contrario un DOM già tradotto.
    if (typeof location !== 'undefined') location.reload();
  }

  function avvia() {
    const scelta = lingua();
    applica(scelta);
    // L'interruttore esiste in entrambe le lingue: senza, dall'italiano non
    // si potrebbe mai passare all'inglese.
    const riga = document.getElementById('menu-lingua');
    if (riga) {
      riga.checked = scelta === 'en';
      riga.addEventListener('change', () => imposta(riga.checked ? 'en' : 'it'));
    }
    if (scelta !== 'en') return;
    traduciAlbero(document.body);
    osserva();
  }

  const API = {
    lingua: lingua,
    imposta: imposta,
    traduci: traduci,
    dizionario: DIZIONARIO
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else {
    globale.Lingua = API;
    if (typeof document !== 'undefined') {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia);
      else avvia();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
