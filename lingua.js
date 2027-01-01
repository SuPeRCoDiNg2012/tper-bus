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
const Modulo = (function (globale) {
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
    'Scendi alla prossima': 'Get off at the next stop',
    'Scendi a:': 'Get off at:',
    'Segui questo bus': 'Follow this bus',
    'Cerco il bus…': 'Looking for the bus…',
    'Cambia fermata': 'Change stop',
    'Chiudi il seguito del bus': 'Close bus follow',
    'Nessun bus live da seguire su questa corsa': 'No live bus to follow on this trip',
    'Il bus seguito non è più in servizio': 'The followed bus is no longer running',
    'Posizioni live dei bus non disponibili': 'Live bus positions not available',
    'Posizione GPS non disponibile: uso gli orari BusOne.': 'GPS position not available: using BusOne timetables.',
    'Il bus ha superato la fermata scelta.': 'The bus has passed the chosen stop.',
    'Adesso': 'Now',
    'min': 'min',
    'ora': 'now',
    'metri': 'm',
    'chilometri': 'km',

    // --- Impostazioni: testi e note ---
    'Torna al menu': 'Back to menu',
    'Chiudi le impostazioni': 'Close settings',
    'Invia una notifica di prova': 'Send a test notification',
    'Prova': 'Test',
    'Avvisi di ritardo': 'Delay alerts',
    'Un avviso quando il bus è in ritardo di almeno 2 minuti.': 'An alert when the bus is at least 2 minutes late.',
    'Silenzio dei push': 'Push quiet hours',
    'Inizio del silenzio dei push': 'Start of push quiet hours',
    'Fine del silenzio dei push': 'End of push quiet hours',
    "I push automatici tacciono dalle 23:00 alle 06:00. L'ultima corsa e il promemoria feriale arrivano lo stesso.":
      'Automatic pushes stay quiet from 23:00 to 06:00. The last bus and the weekday reminder still arrive.',
    'Silenzio spento: la fascia non ha durata. I push arrivano anche di notte.':
      'Quiet hours off: the period has no length. Pushes arrive at night too.',
    'Un promemoria al giorno, dal lunedì al venerdì, dal preferito scelto.':
      'One reminder a day, Monday to Friday, from the chosen favourite.',
    'Nessun viaggio salvato: calcola la tratta Casa → Lavoro e tocca «Salva come viaggio feriale» nel riepilogo.':
      'No saved trip: calculate Casa → Lavoro and tap “Save as weekday trip” in the summary.',
    'Mostra i confini delle zone': 'Show fare zone boundaries',
    'Avvisi visivi e vibrazione': 'Visual alerts and vibration',
    "Banner a tutto schermo e vibrazione per discesa, cambio, ritardo e corsa cancellata. Su iPhone vibrazione e notifiche in background dipendono dal sistema: il banner resta la garanzia quando l'app è aperta.":
      'Full-screen banner and vibration for getting off, changes, delays and cancelled buses. On iPhone vibration and background notifications depend on the system: the banner is still guaranteed when the app is open.',
    "Banner e vibrazione restano finché non confermi. A schermo spento il sistema può sospendere la vibrazione: la notifica persistente resta, nei limiti del browser.":
      'Banner and vibration stay until you confirm. With the screen off the system may stop vibration: the persistent notification stays, within browser limits.',
    'Prova un avviso': 'Test an alert',
    'Banner + vibrazione': 'Banner + vibration',
    'Nessun avviso ancora mostrato.': 'No alerts shown yet.',
    'Silenzia 15 minuti': 'Mute for 15 minutes',
    'Solo sul telefono': 'Phone only',
    'Dimensione testo': 'Text size',
    'Esempio: la prossima corsa passa tra 4 minuti.': 'Example: the next bus comes in 4 minutes.',
    'Fermata bus': 'Bus stop',
    'Fermata treno': 'Train stop',
    'Fermata scelta': 'Selected stop',
    'La tua posizione': 'Your location',
    'Legenda dei simboli sulla mappa': 'Map symbol legend',
    'Ora del promemoria feriale': 'Weekday reminder time',
    'Preferito da cui parte il promemoria': 'Favourite the reminder starts from',
    'Attiva la vista 3D': 'Turn on 3D view',
    'Leggo lo stato del Worker…': 'Reading Worker status…',
    'Stato non disponibile: il Worker non risponde.': 'Status unavailable: the Worker does not respond.',
    'La sottoscrizione è scaduta: spegni e riaccendi il push.': 'The subscription has expired: turn push off and on again.',
    'Il Worker ha ricevuto troppe prove ravvicinate: riprova tra un minuto.': 'The Worker received too many recent tests: try again in a minute.',
    'Il Worker delle notifiche non è configurato.': 'The notification Worker is not configured.',
    'Questo telefono non ha più una sottoscrizione: spegni e riaccendi il push.':
      'This phone no longer has a subscription: turn push off and on again.',
    'Questo telefono non risulta iscritto: spegni e riaccendi il push.':
      'This phone is not subscribed: turn push off and on again.',
    'nessun promemoria in coda': 'no reminders queued',
    'nessuna notifica inviata finora': 'no notifications sent yet',
    'Attiva prima le notifiche ad app chiusa': 'Turn on notifications with the app closed first',
    'Invio la notifica di prova…': 'Sending the test notification…',
    "Prova inviata: la notifica arriva dal Worker, non dall'app aperta.":
      'Test sent: the notification comes from the Worker, not from the open app.',
    'Il Worker non ha risposto: la prova non è partita.': 'The Worker did not respond: the test did not start.',
    'Le notifiche sono bloccate dalle impostazioni del sito': 'Notifications are blocked in the site settings',
    'Notifiche attive.': 'Notifications on.',

    // --- Info, privacy e dati ---
    'Tempo reale': 'Real time',
    "Gli arrivi dei bus arrivano da HelloBus, il servizio TPER. LIVE = posizione reale del bus. ORARIO = orario programmato. Per i treni, dove la stazione è coperta, il ritardo arriva dal GTFS-RT nazionale Trenitalia pubblicato da BusOne; altrove resta l'orario programmato.":
      'Bus arrivals come from HelloBus, the TPER service. LIVE = real bus position. SCHEDULED = scheduled time. For trains, where the station is covered, the delay comes from the national Trenitalia GTFS-RT published by BusOne; elsewhere the scheduled time applies.',
    'Fermate, zone e linee: open data TPER / Regione Emilia-Romagna (CC BY 3.0 IT). Orari bus: GTFS TPER. Orari treni: GTFS Trenitalia (CC BY 4.0), conversione deryclem/trenitalia-gtfs. Ritardi treni: GTFS-RT Trenitalia via BusOne, uso non commerciale con attribuzione. Percorsi a piedi: Valhalla (OpenStreetMap) tramite FOSSGIS.':
      'Stops, zones and lines: TPER / Emilia-Romagna Region open data (CC BY 3.0 IT). Bus times: TPER GTFS. Train times: Trenitalia GTFS (CC BY 4.0), conversion by deryclem/trenitalia-gtfs. Train delays: Trenitalia GTFS-RT via BusOne, non-commercial use with attribution. Walking routes: Valhalla (OpenStreetMap) via FOSSGIS.',
    'Treni coperti: Bologna C.le, Imola, Bologna–Pianoro, la S1 Bologna–Porretta e la S2A Bologna–Vignola.':
      'Covered trains: Bologna C.le, Imola, Bologna–Pianoro, S1 Bologna–Porretta and S2A Bologna–Vignola.',
    'Apri tper.it': 'Open tper.it',
    'Fonti e operatori': 'Sources and operators',
    'Loghi dei rispettivi enti e operatori, mostrati solo per indicare fonti e servizi.':
      'Logos of the respective bodies and operators, shown only to indicate sources and services.',
    'Comune di Bologna': 'Municipality of Bologna',
    'Città metropolitana di Bologna': 'Metropolitan City of Bologna',
    'Cancella tutti i dati': 'Delete all data',
    'App non ufficiale': 'Unofficial app',
    ": non è realizzata, approvata né supportata da TPER, e non è l'app del servizio pubblico. Orari e prezzi possono essere imprecisi: per decisioni importanti verifica sempre su":
      ': it is not made, approved or supported by TPER, and it is not the public transport app. Times and fares may be inaccurate: for important decisions always check',
    'Nessun dato personale lascia il telefono: preferenze e percorsi recenti restano in localStorage, la posizione serve solo a trovare le fermate vicine e non viene salvata. Nessun tracciamento, nessuno cookie, nessuna statistica.':
      'No personal data leaves the phone: preferences and recent routes stay in localStorage, location is only used to find nearby stops and is not saved. No tracking, no cookies, no analytics.',

    // --- FAQ ---
    "L'app è ufficiale TPER?": 'Is the app official TPER?',
    'No: è un progetto indipendente che usa i dati aperti di TPER. Per comunicazioni ufficiali vale tper.it.':
      'No: it is an independent project that uses TPER open data. For official information see tper.it.',
    'Come segnalo un problema?': 'How do I report a problem?',
    'Apri una segnalazione su GitHub (voce Contatti nel menu del browser) indicando linea, fermata e ora: senza account non possiamo risalire a te, quindi serve che la scriva tu.':
      'Open an issue on GitHub (Contact in the browser menu) with line, stop and time: without an account we cannot trace you, so you need to write it yourself.',
    'Perché a volte il tempo reale non risponde?': 'Why does live data sometimes not respond?',
    'Le previsioni dei bus arrivano da HelloBus, che non espone CORS: passiamo da un relay. Le posizioni GPS dei bus e i ritardi dei treni arrivano dai feed GTFS-RT pubblicati da BusOne. Se un servizio è giù restano gli orari programmati, senza ritardi o posizioni inventati.':
      'Bus predictions come from HelloBus, which does not expose CORS: we use a relay. Bus GPS positions and train delays come from GTFS-RT feeds published by BusOne. If a service is down, timetable times remain, with no invented delays or positions.',
    'I miei dati sono al sicuro?': 'Is my data safe?',
    "Sì: preferiti, viaggi e impostazioni restano nel telefono. Non c'è tracking, non c'è analytics, non c'è pubblicità.":
      'Yes: favourites, trips and settings stay on the phone. No tracking, no analytics, no advertising.',
    'Perché manca la linea che cerco?': 'Why is the line I am looking for missing?',
      'Gli orari coprono il bacino bolognese. Le fermate di altri bacini (Ferrara, Ravenna) possono non avere orari programmati: lì si vede solo il tempo reale, quando disponibile.':
      'Timetables cover the Bologna area. Stops in other areas (Ferrara, Ravenna) may not have timetable times: there only live data is shown, when available.',
    'Posso usarla offline?': 'Can I use it offline?',
    'Sì per fermate, orari e preferiti già scaricati. La mappa ha bisogno della rete, salvo le tessere già viste.':
      'Yes, for stops, times and favourites already downloaded. The map needs the network, except tiles already seen.',
    'Come la installo?': 'How do I install it?',
    'Android: menu del browser → Installa app. iPhone: Condividi → Aggiungi alla schermata Home.':
      'Android: browser menu → Install app. iPhone: Share → Add to Home Screen.',
    'Come attivo le notifiche?': 'How do I turn on notifications?',
    "Menu → Notifiche. Su iPhone servono iOS 16.4 o successivo e l'app aggiunta alla Home.":
      'Menu → Notifications. On iPhone you need iOS 16.4 or later and the app added to the Home screen.',
    'Come cambio lingua o dimensione del testo?': 'How do I change language or text size?',
    'Menu → Impostazioni → Aspetto: lingua, dimensione, alto contrasto, caratteri leggibili.':
      'Menu → Settings → Appearance: language, size, high contrast, readable fonts.',
    'Perché non ci sono scooter o taxi?': 'Why are there no scooters or taxis?',
      "L'app è nata per il trasporto pubblico di Bologna: aggiungere altri modi significherebbe dati che non possiamo verificare.":
      'The app was made for public transport in Bologna: adding other modes would mean data we cannot verify.',
    'Cerca nelle domande': 'Search questions',
    'Cerca nelle domande frequenti': 'Search frequently asked questions',

    // --- Pannelli: avvisi, dati, stato servizio ---
    'Avvisi di servizio': 'Service alerts',
    'Avvisi di servizio non disponibili: nessuna copia salvata e rete non raggiungibile. Riprova più tardi.':
      'Service alerts unavailable: no saved copy and no network. Try again later.',
    'Apri la notizia TPER': 'Open the TPER news item',
    'Le mie linee': 'My lines',
    'Aggiungi un preferito, una linea da evitare o salva un viaggio per usare «Le mie linee».':
      'Add a favourite, a line to avoid or save a trip to use “My lines”.',
    'Tutte le città': 'All cities',
    'Cerca via, linea o quartiere': 'Search street, line or neighbourhood',
    'Cerca nelle voci': 'Search items',
    'Filtri delle voci': 'Item filters',
    'Pubblicate da TPER. Restano salvate sul telefono per leggerle anche senza rete.':
      'Published by TPER. They stay saved on your phone so you can read them offline too.',
    'Resta 1 voce su ': 'Showing 1 of ',
    'Restano ': 'Showing ',
    'Torna a tutte': 'Show all',
    'Nessun risultato con questi filtri.': 'No results with these filters.',
    'Scaduta': 'Expired',
    'Ascolta questa voce': 'Listen to this item',
    'Tieni questa': 'Save this',
    'Togli dai tenuti': 'Remove from saved',
    'Voce tenuta sul telefono': 'Item saved on your phone',
    'Voce tolta dai tenuti': 'Item removed from saved',
    'Intervalo': 'Interval',
    'Deviazioni e aggiornamenti': 'Diversions and updates',
    'Deviazioni non disponibili.': 'Diversions unavailable.',
    'Deviazioni salvate: potrebbero non essere aggiornate.': 'Saved diversions: they may be out of date.',
    'Notizie salvate: potrebbero non essere aggiornate.': 'Saved news: they may be out of date.',
    'Domande frequenti': 'Frequently asked questions',
    'Nessun risultato.': 'No results.',
    'I tuoi dati': 'Your data',
    'Niente salvato': 'Nothing saved',
    "Queste sono tutte le chiavi che l'app scrive nel tuo telefono: preferiti, viaggi, storico ritardi, impostazioni. Nessuna di queste è inviata a un server di terze parti, e l'app non ha analytics né tracking.":
      'These are all the keys the app writes on your phone: favourites, trips, delay history, settings. None of them is sent to a third-party server, and the app has no analytics or tracking.',
    'Esporta (JSON)': 'Export (JSON)',
    'Cancella tutto': 'Delete everything',
    'La cancellazione toglie preferiti, viaggi e impostazioni da questo telefono: non si può annullare. Esporta prima, se ti servono.':
      'Deleting removes favourites, trips and settings from this phone: it cannot be undone. Export first if you need them.',
    'Stato dell\'app': 'App status',
    'Stato del servizio': 'Service status',
    'Controllo in corso…': 'Checking…',
    'Controlla i servizi': 'Check services',
    'La mappa non si carica. Fermate, orari e percorsi restano negli elenchi.':
      'The map does not load. Stops, times and routes are still in the lists.',
    "Se un servizio è offline restano orari programmati, percorsi e dati già salvati. Riprova più tardi: l'app non inventa dati per riempire il vuoto.":
      'If a service is offline, timetable times, routes and saved data remain. Try again later: the app does not invent data to fill the gap.',
    'Orari in tempo reale (HelloBus)': 'Live times (HelloBus)',
    'Aggiornamenti TPER (BusOne)': 'TPER updates (BusOne)',
    'Posizioni dei bus (BusOne)': 'Bus positions (BusOne)',
    'Ritardi dei treni (BusOne)': 'Train delays (BusOne)',
    'Notifiche ad app chiusa (Worker)': 'Notifications with the app closed (Worker)',
    'Meteo (Open-Meteo)': 'Weather (Open-Meteo)',
    'Mappa (OpenFreeMap)': 'Map (OpenFreeMap)',
    'Percorsi a piedi (Valhalla)': 'Walking routes (Valhalla)',
    'degradato': 'degraded',
    'dato vecchio': 'stale data',
    'mai provato': 'never tested',
    'nessuna risposta': 'no response',
    'irraggiungibile': 'unreachable',
    'contenuto non valido': 'invalid content',
    'JSON non valido': 'invalid JSON',
    'Un servizio esterno non risponde: restano orari programmati e dati già salvati.':
      'An external service is not responding: timetable times and saved data remain.',
    'Un servizio risponde ma con dati non validi: i risultati possono essere stimati.':
      'A service responds but with invalid data: results may be estimates.',
    'Alcuni dati non si aggiornano da troppo tempo: controlla prima di partire.':
      'Some data has not updated for too long: check before you leave.',
    'Stato dei servizi non ancora verificato.': 'Service status not checked yet.',
    'Interruzioni sulla mappa': 'Disruptions on the map',
    'Nessuna interruzione verificata e attiva oggi. Gli avvisi non verificati restano separati.':
      'No verified active disruption today. Unverified alerts stay separate.',
    'Solo avvisi verificati con gravità alta e una parola di interruzione nel testo: non sono tutte le notizie TPER.':
      'Only verified high-severity alerts with a disruption word in the text: not all TPER news.',
    'Fonte non indicata': 'Source not given',
    'Fonte': 'Source',

    // --- Fermata, linea e percorso ---
    'Imposta come partenza': 'Set as start',
    'Imposta come destinazione': 'Set as destination',
    'Indicazioni': 'Directions',
    'Aggiorna gli arrivi': 'Refresh arrivals',
    'Filtra per linea': 'Filter by line',
    'Tutte': 'All',
    'Linee:': 'Lines:',
    'Fermate:': 'Stops:',
    'Accessibilità della fermata': 'Stop accessibility',
    'Nessun dato di accessibilità verificato per questa fermata. Non significa che non sia accessibile.':
      'No verified accessibility data for this stop. This does not mean it is not accessible.',
    "Nessuno stato live recente: non significa che l'ascensore funzioni.":
      'No recent live status: this does not mean the lift works.',
    'Segnala ascensore guasto': 'Report broken lift',
    'Segnala funzionante': 'Report working',
    "Le segnalazioni della comunità non sono verificate dall'operatore e valgono solo se recenti.":
      'Community reports are not verified by the operator and only count if recent.',
    'Accessibile': 'Accessible',
    'Parzialmente accessibile': 'Partly accessible',
    'Non accessibile': 'Not accessible',
    'Accessibilità sconosciuta': 'Accessibility unknown',
    'Ascensore regolare': 'Lift working',
    'Ascensore guasto': 'Lift broken',
    'Ascensore in manutenzione': 'Lift under maintenance',
    'Ascensore non disponibile': 'Lift unavailable',
    'Pedana presente sul mezzo': 'Wheelchair ramp on board',
    'Solo con pedana': 'Ramp only',
    'Filtra per accessibilità del mezzo': 'Filter by vehicle accessibility',
    'Solo le corse in cui HelloBus dichiara la pedana. Le corse senza dato non sono un no.':
      'Only buses where HelloBus declares a wheelchair ramp. Buses without data are not a no.',
    'Caricamento arrivi': 'Loading arrivals',
    'Nessuna corsa con pedana confermata. Le altre corse non dicono se la pedana c’è: togli il filtro per vederle.':
      'No buses with a confirmed wheelchair ramp. Other buses do not say whether there is a ramp: turn off the filter to see them.',
    'Nessun altro bus oggi.': 'No more buses today.',
    'Domani non ci sono corse.': 'There are no buses tomorrow.',
    'Scegli una fermata.': 'Choose a stop.',
    'Scegli una fermata': 'Choose a stop',
    'orario non disponibile': 'time unavailable',
    'Mostra fermate precedenti': 'Show earlier stops',
    'Orario precedente': 'Previous time',
    'Orario successivo': 'Next time',
    'Direzione della linea': 'Line direction',
    'Nessun orario oggi per questa direzione': 'No times today for this direction',
    'Mostra sulla mappa': 'Show on map',
    'Anche qui': 'Also here',
    'Basta salire: passa di qui': 'Just get on: it passes here',
    '… e tutte le altre fermate': '… and all other stops',
    'Tutte le fermate': 'All stops',
    'ferma in tutte le': 'stops at all',
    'Orari a ': 'Times at ',
    'Avvisami 2 minuti prima per la linea ': 'Notify me 2 minutes before for line ',
    "Togli l'avviso per la linea ": 'Turn off the alert for line ',

    // --- Percorso ---
    'Opzioni di viaggio': 'Trip options',
    'Inverti e pianifica il ritorno': 'Reverse and plan the return',
    'Calcolo del percorso': 'Route calculation',
    'Zone tariffarie del percorso: ': 'Route fare zones: ',
    'Soluzioni di viaggio': 'Trip options',
    'Tutte le soluzioni': 'All options',
    'Dettagli': 'Details',
    'Avvia': 'Start',
    'Salva': 'Save',
    'Salva come viaggio feriale': 'Save as weekday trip',
    'Condividi percorso, data e ora': 'Share route, date and time',
    'Coperto dall\'abbonamento urbano': 'Covered by urban pass',
    'Coperto dall\'abbonamento': 'Covered by your pass',
    'Incluso': 'Included',
    'Consigliata': 'Recommended',
    'In bici': 'By bike',
    'In bici fino a': 'By bike to',
    'Compra biglietto': 'Buy ticket',
    'Bus in tempo reale sulla mappa': 'Live buses on the map',
    'Cantieri sulla mappa': 'Roadworks on the map',
    'Rivendite sulla mappa': 'Ticket shops on the map',
    'Cerca la prossima corsa': 'Find the next bus',
    'Bologna urbana': 'Bologna urban area',
    'Zone': 'Zones',
    'Biglietto urbano necessario': 'Urban ticket needed',
    'Biglietto regionale necessario': 'Regional ticket needed',
    'Biglietto a 2 zone necessario': 'Two-zone ticket needed',
    'Biglietto Marconi Express': 'Marconi Express ticket',
    'Serve un secondo biglietto': 'You need a second ticket',
    'Ho l\'abbonamento urbano': 'I have the urban pass',
    'Ho convalidato': 'I have validated it',
    'Biglietto scaduto.': 'Ticket expired.',
    'Nuovo': 'New',
    'Ti conviene l\'abbonamento?': 'Is the pass better for you?',
    'Corse a settimana': 'Trips per week',
    'Abbonamento al mese (€)': 'Monthly pass (€)',
    'Valido fino alle ': 'Valid until ',
    'Scrivi quante corse fai a settimana.': 'Enter how many trips you make each week.',
    'Il biglietto Marconi Express è separato dai titoli TPER: acquistalo sul sito o alle emettitrici. L\'abbonamento urbano non lo copre.':
      'The Marconi Express ticket is separate from TPER tickets: buy it on the website or at ticket machines. The urban pass does not cover it.',
    "L'abbonamento urbano vale tra le stazioni dell'area urbana di Bologna: per uscire serve il biglietto regionale fino a destinazione.":
      'The urban pass is valid between stations in the Bologna urban area: to leave it you need a regional ticket to your destination.',
    'Nessun costo aggiuntivo': 'No extra cost',
    '1 zona · Area Urbana Bologna': '1 zone · Bologna urban area',
    '1 zona · area urbana di Bologna': '1 zone · Bologna urban area',
    'tariffa separata': 'separate fare',
    'tariffa a km': 'fare by distance',
    'Cancellata': 'Cancelled',
    'Non disponibile': 'Unavailable',
    'Orario previsto': 'Scheduled time',
    'Live non ancora disponibile': 'Live not available yet',
    'In orario': 'On time',
    'Corsa successiva non disponibile.': 'Next bus unavailable.',
    'Cerca la successiva': 'Find the next one',
    'senza pedana': 'without wheelchair ramp',
    'pedana non dichiarata': 'wheelchair ramp not declared',
    'pedana': 'wheelchair ramp',
    'Posti liberi': 'Seats available',
    'In piedi': 'Standing',
    'Pieno': 'Full',
    'Segnala ostacolo': 'Report an obstacle',
    'Segnala un ostacolo': 'Report an obstacle',
    'Affollamento segnalato': 'Crowding reported',
    'Usa la mia posizione': 'Use my location',
    'Ti chiediamo il permesso': 'We ask for permission',
    'Preparo la mappa…': 'Preparing the map…',
    'qualche ritardo': 'some delays',
    'accessibile': 'accessible',
    'parziale': 'partly accessible',
    'non-accessibile': 'not accessible',
    'sconosciuto': 'unknown',
    'non verificata': 'not verified',
    'salita': 'boarding',
    'discesa': 'alighting',
    'Nessun dato verificato per le fermate': 'No verified data for the stops',
    'Fermate: salita ': 'Stops: boarding ',
    ' · discesa ': ' · alighting ',
    'Fermo': 'Stopped',
    'Fonte ': 'Source ',
    'Nessun dato verificato per le fermate': 'No verified data for the stops',
    'Cambio': 'Change',
    'a rischio': 'at risk',
    'ultima corsa': 'last bus',
    'A piedi': 'Walk',
    'Percorso non calcolato. Controlla la connessione.': 'Route not calculated. Check your connection.',
    'Percorso non disponibile per queste fermate.': 'Route unavailable for these stops.',
    'Prova domani alle 08:00': 'Try tomorrow at 08:00',
    'Senza tracciato: sulla mappa è una linea tratteggiata.': 'No track: on the map it is a dashed line.',
    'Avvia navigazione': 'Start navigation',
    'Parti alle': 'Leave at',
    'Arriva entro': 'Arrive by',
    'Giorno': 'Day',
    'Ora di arrivo': 'Arrival time',
    'Ora di partenza': 'Departure time',
    'Tra 1 ora': 'In 1 hour',
    'Minuti disposti a camminare': 'Minutes willing to walk',
    'Tipo di orario': 'Time type',
    'Data e ora': 'Date and time',
    'Ripristina ora attuale': 'Reset to current time',
    'Chiudi data e ora': 'Close date and time',
    'Giorno precedente': 'Previous day',
    'Giorno successivo': 'Next day',
    'Oggi': 'Today',
    'Data': 'Date',
    'Ora': 'Time',
    'Arrivo': 'Arrival',
    'Non ora': 'Not now',
    'Era corretto?': 'Was it right?',
    'Sì, corretto': 'Yes, right',
    'No, sbagliato': 'No, wrong',
    "Qualità dell'avviso": 'Alert quality',
    'Vuoi che ti avvisi durante il viaggio?': 'Shall I alert you during the trip?',
    'Banner e vibrazione per discesa, cambio, ritardo e cancellazione. Restano finché non confermi.':
      'Banner and vibration for getting off, changes, delays and cancellations. They stay until you confirm.',
    'Attiva e prova': 'Turn on and test',
    'Attiva gli avvisi di viaggio': 'Turn on trip alerts',
    'Scorciatoie di ricerca': 'Search shortcuts',
    'Navigazione': 'Navigation',
    'Cerco la tua posizione…': 'Finding your location…',
    'Sei offline': 'You are offline',
    '— il percorso salvato resta, ma ritardi e alternative non si aggiornano. Riprovo appena torna la rete.':
      '— the saved route remains, but delays and alternatives do not update. I will retry as soon as the network returns.',
    'Termina la navigazione': 'End navigation',
    'Disattiva la voce': 'Turn off voice',
    'Attiva la voce': 'Turn on voice',
    'arrivo previsto': 'expected arrival',
    'Ho perso il bus': 'I missed the bus',
    'Condividi arrivo previsto, data e ora': 'Share expected arrival, date and time',
    'Navigazione interrotta di recente. Riprendi da dove eri?': 'Navigation stopped recently. Resume from where you were?',
    'Riprendi': 'Resume',
    'Navigazione interrotta': 'Navigation stopped',
    'Alternativa proposta': 'Proposed alternative',
    "Il percorso attuale non è cambiato.": 'The current route has not changed.',
    'Accetta': 'Accept',
    'Ignora': 'Ignore',
    'Centra la mappa sulla tua posizione': 'Centre the map on your location',

    // --- Impostazioni tecniche ---
    'Impostazioni tecniche': 'Technical settings',
    'Chiudi le impostazioni tecniche': 'Close technical settings',
    'Linee da evitare': 'Lines to avoid',
    'Numero di linea': 'Line number',
    'Linea da non proporre più': 'Line not to suggest again',
    'Nessuna linea esclusa.': 'No line excluded.',
    'Aggiungi': 'Add',
    'Fermate da evitare': 'Stops to avoid',
    'Nessuna fermata esclusa.': 'No stop excluded.',
    'Le fermate in questo elenco non vengono usate come cambio, ma restano scegliibili come partenza o arrivo.':
      'Stops in this list are not used for changes, but can still be chosen as start or destination.',
    'Relay HelloBus': 'HelloBus relay',
    'Indirizzo del relay': 'Relay address',
    'Indirizzo del relay HelloBus': 'HelloBus relay address',
    'Usa il relay predefinito': 'Use the default relay',
    'Log errori': 'Error log',
    'Nessun errore registrato.': 'No errors recorded.',
    'Copia log': 'Copy log',
    'Cancella il log': 'Delete log',
    'Dati': 'Data',
    'Per te': 'For you',
    'da verificare': 'to verify',
    'Prima corsa domani alle': 'First bus tomorrow at',
    'passa alle': 'leaves at',
    'La prossima': 'The next',
    'Orario previsto:': 'Scheduled:',
    'Mappa salvata cancellata': 'Saved map cleared',
    'Dati cancellati. L\'app si riavvia vuota.': 'Data deleted. The app restarts empty.',
    'Nessun dato da esportare': 'No data to export',
    'File troppo grande per un backup': 'File too large for a backup',
    'File non valido': 'Invalid file',
    'Nessun dato importato': 'No data imported',
    'Segnalazione della comunità': 'Community report',
    'Riprova': 'Try again',
    'Riprova più tardi': 'Try again later',
    'Giorno': 'Day',
    'Data': 'Date',
    'Ora': 'Time',
    'Fermata selezionata': 'Selected stop',
    'Fermata': 'Stop',
    'Prossimi passaggi': 'Next departures',
    'Condividi la fermata': 'Share stop',
    'Numero di linea': 'Line number',
    'Dove vuoi andare?': 'Where do you want to go?',
    'Cerca dove vuoi andare': 'Search where you want to go',
    'delle': 'at',
    'ORARIO': 'SCHEDULED',
    'alle': 'at',
    '· ore': '· at',
    'ore': 'at',
    'Accessibile': 'Accessible',
    'Parzialmente accessibile': 'Partly accessible',
    'Non accessibile': 'Not accessible',
    'Accessibilità sconosciuta': 'Accessibility unknown',
    'Orari in tempo reale (HelloBus)': 'Live bus times (HelloBus)',
    'Aggiornamenti TPER (BusOne)': 'TPER updates (BusOne)',
    'Posizioni dei bus (BusOne)': 'Bus positions (BusOne)',
    'Ritardi dei treni (BusOne)': 'Train delays (BusOne)',
    'Notifiche ad app chiusa (Worker)': 'Notifications with app closed (Worker)',
    'Meteo (Open-Meteo)': 'Weather (Open-Meteo)',
    'Mappa (OpenFreeMap)': 'Map (OpenFreeMap)',
    'Aggiornamenti TPER': 'TPER updates',
    'Aggiornamenti Trenitalia': 'Trenitalia updates',
    'Posizioni BusOne': 'BusOne positions',
    'degradato': 'degraded',
    'dato vecchio': 'stale data',
    'mai provato': 'never tried',
    'nessuna risposta': 'no response',
    'irraggiungibile': 'unreachable',
    'contenuto non valido': 'invalid content',
    'tipo di feed non riconosciuto': 'unknown feed type',
    'radice JSON non valida': 'invalid JSON root',
    'entity assente o non array': 'missing or non-array entity',
    'feed vuoto': 'empty feed',
    'nessuna entità con forma GTFS-RT valida': 'no valid GTFS-RT entity',
    'header/versione GTFS-RT assente': 'missing GTFS-RT header/version',
    'timestamp di freschezza assente': 'missing freshness timestamp',
    'timestamp nel futuro': 'timestamp in the future',
    'errore': 'error',
    'Torna al menu': 'Back to menu',

    // --- Onboarding, push e home ---
    'Profilo essenziale: potrai attivare tutto dopo.': 'Essential profile: you can turn everything on later.',
    'Consigliato': 'Recommended',
    '«Inizia subito» equivale a configurare più tardi.': '“Start now” means setting it up later.',
    'Banner e vibrazione per discesa, cambio, ritardo e cancellazione.':
      'Banner and vibration for getting off, changes, delays and cancellations.',
    'Banner e vibrazione per discesa, cambio, ritardo e cancellazione. Puoi provarli dalle Impostazioni.':
      'Banner and vibration for getting off, changes, delays and cancellations. You can try them from Settings.',
    'Se non senti, attiva «Avvisi visivi e vibrazione» nelle Impostazioni: banner e vibrazione accompagnano discesa, cambio, ritardo e cancellazione.':
      'If you cannot hear, turn on “Visual alerts and vibration” in Settings: banner and vibration go with getting off, changes, delays and cancellations.',
    'Avvisi visivi e vibrazione attivi': 'Visual alerts and vibration on',
    'Avvisi visivi e vibrazione spenti': 'Visual alerts and vibration off',
    'Avvisi visivi attivi. Notifiche bloccate: resta il banner.':
      'Visual alerts on. Notifications blocked: the banner still works.',
    'Vicine': 'Nearby',
    'Vedi tutte': 'See all',
    'Riduci': 'Shrink',
    'Fermate e viaggi': 'Stops and trips',
    'Vedi tutte le fermate e i viaggi': 'See all stops and trips',
    'Riduci la scheda': 'Shrink the panel',
    'Come si fa': 'How to',
    'Ho riprovato ad aggiornare i dati': 'Tried updating data again',
    'Ancora offline: riprovo appena torna la rete':
      'Still offline: I will try again as soon as the network returns',
    'Dati aggiornati': 'Data updated',
    'non aggiornato ora': 'not updated now',
    'Riprova ad aggiornare i dati': 'Try again to update data',
    '— il percorso salvato resta, ma ritardi e alternative non si aggiornano. Riprovo appena torna la rete.':
      '— the saved route remains, but delays and alternatives do not update. I will try again when the network returns.',

    // --- Avvisi e deviazioni nel percorso ---
    'Avvisi e deviazioni del percorso': 'Route alerts and diversions',
    'Avviso grave': 'Severe alert',
    'Avviso': 'Alert',
    'Deviazione': 'Diversion',
    'Cantiere': 'Roadworks',
    'Cantiere stradale': 'Roadworks',
    'Cantiere lungo il percorso': 'Roadworks on your route',
    'Accessibilità del percorso': 'Route accessibility',
    'Nessuna restrizione al traffico segnalata': 'No traffic restriction reported',
    'Fonte: Comune di Bologna': 'Source: Comune di Bologna',
    'Rivendita TPER': 'TPER ticket shop',
    'Rivendite TPER vicine': 'Nearby TPER ticket shops',
    'Cantieri attivi vicini': 'Nearby active roadworks',
    'Orari non indicati': 'Opening hours not indicated',
    'Vende anche titoli di sosta': 'Also sells parking tickets',
    'Avviso TPER': 'TPER alert',
    'Linea deviata': 'Diverted line',
    'Alternativa senza linea ': 'Option without line ',

    // --- Push, errori e toast ---
    'Aggiornamento non riuscito': 'Update failed',
    'Iscrizione non riuscita, riprova dal menu': 'Subscription failed, try again from the menu',
    'Iscrizione non riuscita, riprova': 'Subscription failed, try again',
    'Fatto: i promemoria arrivano anche ad app chiusa':
      'Done: reminders arrive even with the app closed',
    'Funzione non configurata': 'Feature not configured',
    'Questo browser non supporta il push': 'This browser does not support push',
    "Avviso solo nell'app: notifiche bloccate dalle impostazioni del sito":
      'Alert in the app only: notifications blocked in site settings',
    "Avviso solo nell'app: notifiche non attivate":
      'Alert in the app only: notifications not enabled',
    "Avviso solo nell'app: questo browser non supporta le notifiche":
      'Alert in the app only: this browser does not support notifications',
    'Notifiche ad app chiusa disattivate': 'Notifications with the app closed turned off',
    'Notifiche attive anche ad app chiusa': 'Notifications on, even with the app closed',
    'Notifiche bloccate: il promemoria resta salvato ma non arriva':
      'Notifications blocked: the reminder is saved but will not arrive',
    'Avvisi di ritardo attivi': 'Delay alerts on',
    'Avvisi di ritardo spenti': 'Delay alerts off',
    'Silenzio dei push spento': 'Push quiet hours off',
    'Scegli due orari validi per il silenzio dei push':
      'Choose two valid times for push quiet hours',
    'Non ho sentito niente: riprova': 'I did not hear anything: try again',
    'Notifica di prova inviata: controlla il telefono': 'Test notification sent: check your phone',
    'Il Worker delle notifiche non è configurato': 'The notification Worker is not configured',
    'Il Worker ha già inviato una prova da poco: riprova tra un minuto':
      'The Worker sent a test recently: try again in a minute',
    'Worker irraggiungibile: la prova non è partita': 'Worker unreachable: the test did not start',
    'Attiva prima le notifiche ad app chiusa': 'Turn on notifications with the app closed first',
    'Sottoscrizione assente: spegni e riaccendi il push':
      'No subscription: turn push off and on again',
    'Sottoscrizione scaduta: spegni e riaccendi il push':
      'Subscription expired: turn push off and on again',
    'Notifiche non attivate': 'Notifications not enabled',
    'Questo browser non supporta le notifiche': 'This browser does not support notifications',
    'Backup pronto: ': 'Backup ready: ',
    'Bus in tempo reale': 'Live buses',
    'Bus nascosti': 'Buses hidden',
    'Copia non riuscita': 'Copy failed',
    'Link copiato: percorso, data e ora': 'Link copied: route, date and time',
    'Log copiato negli appunti': 'Log copied to clipboard',
    'Condivisione non disponibile': 'Sharing unavailable',
    'Condivisione non riuscita': 'Sharing failed',
    'Geolocalizzazione non supportata da questo browser':
      'Geolocation is not supported by this browser',
    'Posizione negata: consenti l’accesso per navigare':
      'Location denied: allow access to navigate',
    'Posizione bloccata.': 'Location blocked.',
    'Posizione non disponibile.': 'Location unavailable.',
    'Cerco la tua posizione…': 'Looking for your location…',
    'Cerco la prossima corsa…': 'Looking for the next bus…',
    'Cerco la prossima corsa': 'Find the next bus',
    'Numero di linea non valido': 'Invalid line number',
    'Microfono non consentito': 'Microphone not allowed',
    'Ricerca a voce non disponibile': 'Voice search unavailable',
    'Questo browser non supporta la voce': 'This browser does not support voice',
    'Questo telefono non ha la voce': 'This phone has no voice',
    'Voce della navigazione attiva': 'Navigation voice on',
    'Voce della navigazione spenta': 'Navigation voice off',
    'Navigazione terminata': 'Navigation ended',
    'Nuovo percorso attivo': 'New route active',
    'Percorso invariato': 'Route unchanged',
    'Percorso non più disponibile: ricalcola il viaggio':
      'Route no longer available: recalculate the trip',
    'Nessun percorso da seguire: ricalcola il viaggio':
      'No route to follow: recalculate the trip',
    'Il ritorno ha bisogno di una partenza salvata': 'The return needs a saved departure',
    'Il viaggio deve partire e arrivare a una fermata':
      'The trip must start and end at a stop',
    'Scegli partenza e destinazione per avviare la navigazione':
      'Choose start and destination to start navigation',
    'Scegli partenza e destinazione prima di salvare':
      'Choose start and destination before saving',
    'Scegli di nuovo partenza e destinazione': 'Choose start and destination again',
    'Salva un viaggio con partenza e destinazione, poi riprova':
      'Save a trip with start and destination, then try again',
    'Calcola prima il viaggio che fai ogni mattina':
      'First calculate the trip you make every morning',
    'Calcola prima un percorso da condividere': 'First calculate a route to share',
    'La posizione attuale cambia: scegli una fermata o un indirizzo':
      'Your current location changes: choose a stop or an address',
    'Partenza: la tua posizione': 'Start: your location',
    'Imposta Casa o sposta la mappa.': 'Set Home or move the map.',
    'Muovi la mappa e riprova': 'Move the map and try again',
    'Questa destinazione non si può salvare': 'This destination cannot be saved',
    'Viaggio salvato': 'Trip saved',
    'Viaggio rimosso': 'Trip removed',
    'Viaggio feriale salvato: il briefing usa questa tratta':
      'Weekday trip saved: the briefing uses this route',
    'Ritorno pianificato alle ': 'Return planned at ',
    'Prima corsa utile: ': 'First available bus: ',
    'Avviso 2 minuti prima.': 'Alert 2 minutes before.',
    'Avviso rimosso': 'Alert removed',
    'Avvisi spenti per ': 'Alerts off for ',
    'Avvisi visivi in pausa per ': 'Visual alerts paused for ',
    'Bus nascosti': 'Buses hidden',
    'Dati già aggiornati': 'Data already up to date',
    'Orari e fermate aggiornati': 'Times and stops updated',
    'I nuovi dati non sono validi: tengo quelli attuali':
      'The new data is not valid: keeping the current data',
    'Linee non disponibili': 'Lines unavailable',
    'Linee non disponibili offline': 'Lines unavailable offline',
    'Offline: uso l’ultimo elenco fermate salvato':
      'Offline: using the last saved stop list',
    'Nessuna corsa nelle prossime 24 ore.': 'No departures in the next 24 hours.',
    'Nessuna fermata con orari.': 'No stop with times.',
    'Nessun bus in transito adesso': 'No bus in transit right now',
    'Posizioni dei bus non disponibili': 'Bus positions unavailable',
    'Zone non disponibili con questi dati': 'Zones unavailable with this data',
    'Mappa non disponibile.': 'Map unavailable.',
    'Mappa non raggiungibile.': 'Map unreachable.',
    'Mappa non salvabile.': 'Map cannot be saved.',
    'Schermo acceso.': 'Screen kept on.',
    'Schermo libero.': 'Screen free.',
    'Schermo non disponibile.': 'Screen unavailable.',
    'Relay predefinito ripristinato': 'Default relay restored',
    'Segnalazione non inviata: riprova quando sei online':
      'Report not sent: try again when you are online',
    'Segnalazioni live non disponibili: manca il collegamento al servizio':
      'Live reports unavailable: the service connection is missing',
    'Spazio esaurito: il backup non è stato applicato, i dati attuali sono intatti':
      'Storage full: the backup was not applied, current data is intact',
    'Spazio esaurito: salvati ': 'Storage full: saved ',
    'File ': 'File ',
    'Tocca un’area o un numero per la zona': 'Tap an area or a number for the zone',
    'Salvo ': 'Saving ',
    'Aspetta ': 'Wait ',
    'Linea ': 'Line ',
    'Cerco un percorso senza la linea ': 'Looking for a route without line ',
    'Condividi (□↑) → Aggiungi alla Home, poi apri l’app da lì':
      'Share (□↑) → Add to Home Screen, then open the app from there',
    'Su iPhone aggiungi prima l’app alla Home: Condividi → Aggiungi alla Home':
      'On iPhone add the app to the Home screen first: Share → Add to Home Screen',
    'Usa il menu del browser → "Aggiungi a schermata home"':
      'Use the browser menu → "Add to Home screen"',
    'Destinazione condivisa: ': 'Destination shared: ',
    'Ripristinate ': 'Restored ',
    'Backup pronto: ': 'Backup ready: ',
    'Copia non riuscita': 'Copy failed',
    'Salva per offline': 'Save offline',
    'Ostacolo segnalato': 'Obstacle reported',
    "Segnalazione registrata: serve un'altra conferma": 'Report recorded: one more confirmation is needed',
    'Marciapiede bloccato': 'Blocked sidewalk',
    'Rampa mancante': 'Missing ramp',
    'Lavori sul marciapiede': 'Roadworks on footpath',
    'fino alle': 'until',
    'Scegli una data': 'Choose a date',
    'Partenza e destinazione coincidono: scegli due luoghi diversi.': 'Departure and destination are the same: choose two different places.',
    'Fermata non trovata: il link non è valido': 'Stop not found: the link is not valid',
    'Ricerca di luoghi e indirizzi non disponibile: le fermate qui sopra funzionano lo stesso.':
      'Place and address search is unavailable: the stops above still work.',
    'Nessun risultato per “': 'No results for “',
    '”. Prova con:': '”. Try:',
    // --- Parco mezzi ---
    'Dettagli del mezzo': 'Vehicle details',
    'Matricola': 'Fleet number',
    'Modello': 'Model',
    'Alimentazione': 'Power source',
    'Lunghezza': 'Length',
    'Modello non disponibile': 'Model unavailable',
    'Altro operatore': 'Other operator',
    'Foto non disponibile': 'Photo unavailable',
    'Dati e foto: TPLItalia': 'Data and photos: TPLItalia',
    'Chiudi il dettaglio del mezzo': 'Close vehicle details',
    'Dati e foto del parco mezzi:': 'Fleet data and photos:',
    '(censimento TPER Bologna).': '(TPER Bologna fleet list).',
    'Idrogeno': 'Hydrogen',
    'Elettrico': 'Electric',
    'Filobus': 'Trolleybus',
    'Ibrido': 'Hybrid',
    'Metano': 'CNG',
    'LNG': 'LNG',
    'Diesel': 'Diesel',
    'Filobus / Elettrico': 'Trolleybus / Electric',
    'Metano (CNG)': 'Methane (CNG)',
    'Metano Liquido (LNG)': 'Liquefied methane (LNG)',
    'Minibus': 'Minibus',
    'Autobus 12m': '12 m bus',
    'Autosnodato 18m': '18 m articulated bus',
    'Filosnodato 18m': '18 m articulated trolleybus'
  };

  const MESI_BREVI = {
    gen: 'Jan', feb: 'Feb', mar: 'Mar', apr: 'Apr', mag: 'May', giu: 'Jun',
    lug: 'Jul', ago: 'Aug', set: 'Sep', ott: 'Oct', nov: 'Nov', dic: 'Dec'
  };
  const MESI_LUNGHI = {
    gennaio: 'January', febbraio: 'February', marzo: 'March', aprile: 'April',
    maggio: 'May', giugno: 'June', luglio: 'July', agosto: 'August',
    settembre: 'September', ottobre: 'October', novembre: 'November', dicembre: 'December'
  };

  // Sostituzioni per i testi composti: «Palina 100 · Zona 500 · 29».
  // Le voci con funzione servono per i testi che contengono altri pezzi da tradurre.
  const MODELLI = [
    [/Arrivo previsto (\d{2}:\d{2})–(\d{2}:\d{2}) · fiducia (alta|media|bassa)/g, function (tutto, da, a, livello) {
      return 'Expected arrival ' + da + '–' + a + ' · ' +
        ({ alta: 'high', media: 'medium', bassa: 'low' }[livello] || livello) + ' confidence';
    }],
    [/Esci alle (\d{2}:\d{2}) \((\d+) min (prima|dopo)\)/g, function (tutto, ora, min, verso) {
      return 'Leave at ' + ora + ' (' + min + ' min ' + (verso === 'prima' ? 'earlier' : 'later') + ')';
    }],
    [/Piano B: linea (\S+) alle (\d{2}:\d{2})(?: \(([+-]?\d+) min\))?/g, function (tutto, linee, ora, diff) {
      return 'Plan B: line ' + linee + ' at ' + ora + (diff ? ' (' + diff + ' min)' : '');
    }],
    [/^Linea (.+) · (.+) · come è il bus\?$/, 'Line $1 · $2 · how full is the bus?'],
    [/^(.+) · fino alle (\d{2}:\d{2}) · (\d+) conferme$/, function (tutto, tipo, ora, n) {
      return traduciInglese(tipo) + ' · until ' + ora + ' · ' + n + ' confirmations';
    }],
    [/^(\d+) conferme$/, '$1 confirmations'],
    [/\bPalina (\S+)/g, 'Stop $1'],
    [/\bZona ([0-9A-Za-z]+)/g, 'Zone $1'],
    [/\bzona ([0-9A-Za-z]+)/g, 'zone $1'],
    [/^Indirizzo\b/g, 'Address'],
    [/\bLinea (\S+)/g, 'Line $1'],
    [/^Bus (\S+) tra (\d+) min$/, 'Bus $1 in $2 min'],
    [/^Ultima corsa tra (\d+) min$/, 'Last bus in $1 min'],
    [/^Ultima corsa alle (.+)$/, 'Last bus at $1'],
    [/^Bus (\S+) alle (.+)$/, 'Bus $1 at $2'],
    [/(\d+) min a piedi/g, '$1 min on foot'],
    [/(\d+) min · valido a ogni cambio/g, '$1 min · validate at every change'],
    [/^Altre soluzioni \((\d+)\)$/, 'Other options ($1)'],

    // Date brevi italiane («14 dic 2026», «25 dicembre · mezzanotte»).
    // Solo le date intere: i titoli delle notizie TPER non si traducono.
    [/^(\d{1,2}) (gen|feb|mar|apr|mag|giu|lug|ago|set|ott|nov|dic) (\d{4}), (\d{2}:\d{2})$/,
      function (tutto, giorno, mese, anno, ora) {
        return giorno + ' ' + MESI_BREVI[mese.toLowerCase()] + ' ' + anno + ', ' + ora;
      }],
    [/^(\d{1,2}) (gen|feb|mar|apr|mag|giu|lug|ago|set|ott|nov|dic) (\d{4})$/,
      function (tutto, giorno, mese, anno) {
        return giorno + ' ' + MESI_BREVI[mese.toLowerCase()] + ' ' + anno;
      }],
    [/^(\d{1,2}) (gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre) (\d{4})$/,
      function (tutto, giorno, mese, anno) {
        return giorno + ' ' + MESI_LUNGHI[mese.toLowerCase()] + ' ' + anno;
      }],
    [/^(\d{1,2}) (gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre) · mezzanotte$/,
      function (tutto, giorno, mese) {
        return giorno + ' ' + MESI_LUNGHI[mese.toLowerCase()] + ' · midnight';
      }],
    [/^Solo (\d{1,2}) (gen|feb|mar|apr|mag|giu|lug|ago|set|ott|nov|dic)$/,
      function (tutto, giorno, mese) { return 'Only ' + giorno + ' ' + MESI_BREVI[mese.toLowerCase()]; }],
    [/^Dal (\d{1,2}) (gen|feb|mar|apr|mag|giu|lug|ago|set|ott|nov|dic) al (\d{1,2}) (gen|feb|mar|apr|mag|giu|lug|ago|set|ott|nov|dic)$/,
      function (tutto, g1, m1, g2, m2) {
        return 'From ' + g1 + ' ' + MESI_BREVI[m1.toLowerCase()] + ' to ' + g2 + ' ' + MESI_BREVI[m2.toLowerCase()];
      }],

    // Importi, durate e riepiloghi del percorso.
    [/\b(\d+)\s*h e (\d+)\s*min\b/g, '$1h $2min'],
    [/(\d+),(\d{2}) €/g, '€$1.$2'],
    [/(\d+) €/g, '€$1'],
    [/^Partenza (Oggi|Domani) (.+)$/, function (tutto, giorno, ora) {
      return 'Departure ' + (giorno === 'Oggi' ? 'Today' : 'Tomorrow') + ' ' + ora;
    }],
    [/^Partenza (.+)$/, 'Departure $1'],
    [/^Arrivo entro (.+)$/, function (tutto, q) { return 'Arrive by ' + traduci(q); }],
    [/^Arrivo (.+)$/, 'Arrival $1'],
    [/^Adesso · (.+)$/, 'Now · $1'],
    [/^Nessun altro bus oggi\. Prima corsa domani alle (.+) · linea (.+)\.$/, 'No more buses today. First bus tomorrow at $1 · line $2.'],
    [/^Nessun altro bus oggi\. Domani non ci sono corse\.$/, 'No more buses today. There are no buses tomorrow.'],
    [/^Nessun altro bus oggi\.$/, 'No more buses today.'],
    [/^Dalle (\d{2}:\d{2}) alle (\d{2}:\d{2})/g, 'from $1 to $2'],
    [/^dalle (\d{2}:\d{2}) alle (\d{2}:\d{2})/g, 'from $1 to $2'],
    [/^1 corsa su (\d+) con dati in tempo reale$/, '1 of $1 buses with live data'],
    [/^(\d+) corse su (\d+) con dati in tempo reale$/, '$1 of $2 buses with live data'],
    [/\b(\d+) corse su (\d+) con dati in tempo reale\b/g, '$1 of $2 buses with live data'],
    [/\bdalle (\d{2}:\d{2}) alle (\d{2}:\d{2})\b/g, 'from $1 to $2'],
    [/^Oggi (.+)$/, function (tutto, q) { return 'Today ' + traduci(q); }],
    [/^Domani (.+)$/, function (tutto, q) { return 'Tomorrow ' + traduci(q); }],
    [/\bOggi\b/g, 'Today'],
    [/\bDomani\b/g, 'Tomorrow'],
    [/^Parti alle$/, 'Leave at'],

    // Tempo reale, previsioni e arrivi.
    [/\btempo reale non raggiungibile\b/g, 'live data unreachable'],
    [/\btempo reale\b/g, 'live'],
    [/\bnon ancora visto\b/g, 'not seen yet'],
    [/\bLive non ancora disponibile\b/g, 'Live not available yet'],
    [/^(\d{2}:\d{2}) da (.+)$/, function (tutto, ora, luogo) { return ora + ' from ' + luogo; }],
    [/^Orario previsto: (.+)$/, function (tutto, q) { return 'Scheduled: ' + traduci(q); }],
    [/^Orario previsto$/, 'Scheduled time'],
    [/\bAnche orario previsto:/g, 'Also scheduled:'],
    [/\bOrario previsto:/g, 'Scheduled:'],
    [/\borario previsto\b/g, 'scheduled'],
    [/\bOrario programmato\b/g, 'Scheduled time'],
    [/\barrivo (\d{2}:\d{2})\b/g, 'arrival $1'],
    [/\bnon raggiungibile\b/g, 'unreachable'],
    [/· conf\. (\d+)%/g, '· confidence $1%'],
    [/\bprevisto\b/g, 'scheduled'],
    [/\bdirezione ([^,]+)(?=,|$)/g, 'towards $1'],
    [/^(\d+) min fa$/, '$1 min ago'],
    [/^(\d+) h fa$/, '$1 h ago'],
    [/^(\d+) g fa$/, '$1 d ago'],
    [/\b(\d+) min fa\b/g, '$1 min ago'],
    [/\b(\d+) h fa\b/g, '$1 h ago'],
    [/\b(\d+) g fa\b/g, '$1 d ago'],
    [/\btra (\d+) minuto\b/g, 'in $1 minute'],
    [/\btra (\d+) minuti\b/g, 'in $1 minutes'],
    [/\bentro (\d+) minuto\b/g, 'within $1 minute'],
    [/\bentro (\d+) minuti\b/g, 'within $1 minutes'],
    [/\btra (\d+) e (\d+) minuti\b/g, 'in $1 to $2 minutes'],
    [/\btra (\d+) e (\d+) minuto\b/g, 'in $1 to $2 minutes'],
    [/\bin arrivo adesso\b/g, 'arriving now'],
    [/^in arrivo$/, 'arriving'],
    [/^in arrivo adesso$/, 'arriving now'],
    [/^alle (\d{2}:\d{2})$/, 'at $1'],
    [/\balle (\d{2}:\d{2})\b/g, 'at $1'],
    [/^tra (\d+) min$/, 'in $1 min'],
    [/^Prossima corsa: (.+)$/, function (tutto, q) { return 'Next bus: ' + traduci(q); }],
    [/^Linea (\S+) · in arrivo$/, 'Line $1 · arriving'],
    [/\bAvvisami 2 minuti prima per la linea /g, 'Notify me 2 minutes before for line '],
    [/\bTogli l'avviso per la linea /g, 'Turn off the alert for line '],
    [/\bcon pedana\b/g, 'with wheelchair ramp'],
    [/^Nessun avviso attivo per questa fermata\.$/, 'No active alerts for this stop.'],
    [/^Nessun avviso attivo per questa linea\.$/, 'No active alerts for this line.'],
    [/^Nessun avviso attivo per oggi\.$/, 'No active alerts for today.'],

    // Testi dinamici delle impostazioni e dei pannelli.
    [/^tra (\d+)s$/, 'in $1s'],
    [/^I push automatici tacciono dalle (.+?)\. L'ultima corsa e il promemoria feriale arrivano lo stesso\.$/,
      function (tutto, fascia) {
        return 'Automatic pushes stay quiet from ' + fascia + '. The last bus and the weekday reminder still arrive.';
      }],
    [/^(\d+) promemoria in coda$/, '$1 reminders queued'],
    [/^ultima notifica (\d{2}\/\d{2}\/\d{4}) alle (\d{2}:\d{2})$/, 'last notification on $1 at $2'],
    [/^(\d+) consegnate$/, '$1 delivered'],
    [/^ultimo errore: (.+)$/, 'last error: $1'],
    [/^(\d+) corse$/, '$1 trips'],
    [/^mediana /, 'median '],
    [/\bultimo successo (\d+) s fa\b/g, 'last success $1 s ago'],
    [/\b(\d+)\/(\d+) entità valide\b/g, '$1/$2 valid entries'],
    [/\bfeed (\d+) s fa\b/g, 'feed $1 s ago'],
    [/\bnuovo tentativo tra (\d+) s\b/g, 'next attempt in $1 s'],
    [/\bLa mappa non si carica\. Fermate, orari e percorsi restano negli elenchi\./g,
      'The map does not load. Stops, times and routes are still in the lists.'],
    [/^Aggiornate al (.+)$/, function (tutto, q) { return 'Updated on ' + traduci(q); }],
    [/^Aggiornato (.+)$/, function (tutto, q) { return 'Updated ' + traduci(q); }],
    [/^· fonte (.+)$/, '· source $1'],
    [/^· aggiornato (.+)$/, function (tutto, q) { return '· updated ' + traduci(q); }],
    [/ · fonte /g, ' · source '],
    [/ · aggiornato /g, ' · updated '],
    [/^letto (.+)$/, function (tutto, q) { return 'read ' + traduci(q); }],
    [/\bAvviso grave · /g, 'Severe alert · '],
    [/\bDeviazione · /g, 'Diversion · '],
    [/\bCantiere · /g, 'Roadworks · '],
    [/^Cantiere in (.+)$/, 'Roadworks in $1'],
    [/\bAccessibilità · /g, 'Accessibility · '],
    [/Fermata di salita non accessibile/g, 'Boarding stop not accessible'],
    [/Fermata di discesa non accessibile/g, 'Alighting stop not accessible'],
    [/Ascensore o accesso guasto alla salita/g, 'Lift or access out of service at boarding'],
    [/Ascensore o accesso guasto alla discesa/g, 'Lift or access out of service at alighting'],
    [/^Rivendita TPER (.+)$/, 'TPER ticket shop $1'],
    [/^Chiuso: (.+)$/, 'Closed: $1'],
    [/^Aperto fino alle (\d{2}:\d{2})$/, 'Open until $1'],
    [/^Chiuso · apre alle (\d{2}:\d{2})$/, 'Closed · opens at $1'],
    [/^Chiuso oggi$/, 'Closed today'],
    [/^Chiuso$/, 'Closed'],
    [/^Orari: (.+)$/, 'Hours: $1'],
    [/^fino al (\d{2})\/(\d{2})\/(\d{4})$/, 'until $1/$2/$3'],
    [/\bAvviso · /g, 'Alert · '],
    [/^Alternativa senza linea (.+): (.+)$/, 'Option without line $1: $2'],
    [/\bfino al (\d{1,2})\/(\d{1,2})\b/g, 'until $1/$2'],
    [/^Apri la linea (.+)$/, 'Open line $1'],
    [/^Apri gli orari della linea (.+) a (.+)$/, 'Open times for line $1 at $2'],
    [/^Apri gli orari di (.+)$/, 'Open times for $1'],
    [/^Orari della linea (.+)$/, 'Times for line $1'],
    [/^Zone tariffarie del percorso: (.+)$/, 'Route fare zones: $1'],
    [/· stima/g, '· estimate'],
    [/^dal (.+) al (.+)$/, 'from $1 to $2'],
    [/^Solo (.+)$/, 'Only $1'],
    [/^Fino a oggi$/, 'Until today'],
    [/^Dal (.+) al (.+)$/, 'From $1 to $2'],
    [/^Cerca alternativa senza (.+)$/, 'Find an option without $1'],
    [/\bAscensore regolare\b/g, 'Lift working'],
    [/\bAscensore guasto\b/g, 'Lift broken'],
    [/\bAscensore in manutenzione\b/g, 'Lift under maintenance'],
    [/\bAscensore non disponibile\b/g, 'Lift unavailable'],
    [/\baccesso regolare\b/g, 'access working'],
    [/\baccesso guasto\b/g, 'access broken'],
    [/\baccesso in manutenzione\b/g, 'access under maintenance'],
    [/\baccesso non disponibile\b/g, 'access unavailable'],
    [/\baccesso sconosciuto\b/g, 'access unknown'],
    [/\bnon disponibile\b/g, 'unavailable'],
    [/^Cerca la prossima corsa$/, 'Find the next bus'],
    [/^Resta 1 voce su (\d+)\.$/, 'Showing 1 of $1 items.'],
    [/^Restano (\d+) voci su (\d+)\.$/, 'Showing $1 of $2 items.'],
    [/^altri (\d+)$/, '$1 more'],
    [/\baltri (\d+)\b/g, '$1 more'],
    [/^Fermate aggiornate al ([^.]+)\. Prezzi indicativi: verifica su tper\.it\.$/,
      function (tutto, data) {
        const quando = data === 'non disponibile' ? 'not available' : traduci(data);
        return 'Stops updated on ' + quando + '. Fares are indicative: check tper.it.';
      }],
    [/^Fermate aggiornate al /, 'Stops updated on '],
    [/^Data e ora$/, 'Date and time'],
    [/^Nessun dato di accessibilità verificato per questa fermata\. Non significa che non sia accessibile\.$/,
      'No verified accessibility data for this stop. This does not mean it is not accessible.'],

    // Vista linea.
    [/^Partenze da (.+)$/, 'Departures from $1'],
    [/^da ([A-ZÀ-Ù].+)$/, 'from $1'],
    [/^Ogni (.+)$/, 'Every $1'],
    [/^Servizio attivo oggi · ultima corsa (.+)$/, 'Service running today · last bus $1'],
    [/^Servizio attivo oggi$/, 'Service running today'],
    [/\b(\d+) fermate\b/g, '$1 stops'],
    [/\b(\d+) fermata\b/g, '$1 stop'],
    [/^ferma in tutte le (\d+) fermate$/, 'stops at all $1 stops'],
    [/^Orari a (.+)$/, 'Times at $1'],
    [/^Unico collegamento: (.+), il (.+) alle (.+) da (.+)\.$/,
      function (tutto, nome, data, ora, da) {
        return 'Only connection: ' + nome + ', on ' + traduci(data) + ' at ' + ora + ' from ' + da + '.';
      }],
    [/^Nessun altro bus oggi\.$/, 'No more buses today.'],
    [/^Nessun altro bus oggi\. Prima corsa domani alle (.+) · linea (.+)\.$/,
      'No more buses today. First bus tomorrow at $1 · line $2.'],
    [/^Nessun altro bus oggi\. Domani non ci sono corse\.$/, 'No more buses today. There are no buses tomorrow.'],
    [/^Solo con pedana$/, 'Ramp only'],
    [/^Bus (\S+) a (\d+) min$/, 'Bus $1 in $2 min'],
    [/^Avviso: (\S+) alle (.+)$/, 'Alert: $1 at $2'],
    [/^Avvisi spenti per (.+)$/, 'Alerts off for $1'],
    [/^Avvisi visivi in pausa per (\d+) minuti$/, 'Visual alerts paused for $1 minutes'],
    [/^Backup pronto: (\d+) voci$/, 'Backup ready: $1 items'],
    [/^Cerco un percorso senza la linea (.+)$/, 'Looking for a route without line $1'],
    [/^Destinazione condivisa: (.+)$/, 'Destination shared: $1'],
    [/^Linea (.+) di nuovo proposta$/, 'Line $1 proposed again'],
    [/^Linea (.+) esclusa dai percorsi$/, 'Line $1 excluded from routes'],
    [/^Ripristinate (\d+) voci: ricarico$/, 'Restored $1 items: reloading'],
    [/^Prima corsa utile: (.+)$/, 'First available bus: $1'],
    [/^Ritorno pianificato alle (.+)$/, 'Return planned at $1'],
    [/^Salvo (.+)…$/, 'Saving $1…'],
    [/^Aspetta (\d+) secondi prima di un'altra prova$/, 'Wait $1 seconds before another test'],
    [/^Spazio esaurito: salvati (\d+) file\. Libera spazio e riprova\.$/, 'Storage full: $1 files saved. Free some space and try again.'],
    [/^Unico collegamento: /, 'Only connection: '],

    // Vista percorso: righe delle soluzioni, dettaglio e biglietto.
    [/^Soluzione (\d+): /g, 'Option $1: '],
    [/\bdalle (\d{2}:\d{2}) alle (\d{2}:\d{2})/g, 'from $1 to $2'],
    [/\b(\d+) minuti\b/g, '$1 minutes'],
    [/\b(\d+) minuto\b/g, '$1 minute'],
    [/\bsenza cambi\b/g, 'no changes'],
    [/\b(\d+) cambi\b/g, '$1 changes'],
    [/\b1 cambio\b/g, '1 change'],
    [/\bdiretto\b/g, 'direct'],
    [/\ba piedi (\d+) min\b/g, '$1 min walk'],
    [/\bin orario\b/g, 'on time'],
    [/\bqualche ritardo\b/g, 'some delays'],
    [/\britardi in corso\b/g, 'delays now'],
    [/\britardo stimato\b/g, 'estimated delay'],
    [/\bConsigliata\b/g, 'Recommended'],
    [/\bconsigliata\b/g, 'recommended'],
    [/\bArea urbana (\d+)\b/g, 'Urban area $1'],
    [/^Area urbana (\d+)$/, 'Urban area $1'],
    [/\bIn bici\b/g, 'By bike'],
    [/\bIn bici, (\d+) minuti?,/g, function (tutto, n) { return 'By bike, ' + n + ' min,'; }],
    [/\bA piedi, (\d+) minuti?,/g, function (tutto, n) { return 'Walk, ' + n + ' min,'; }],

    [/\b(\d+) min di margine\b/g, '$1 min margin'],
    [/\bpoco margine\b/g, 'tight margin'],
    [/\btempi a piedi stimati\b/g, 'estimated walking times'],
    [/\bpoi linea /g, 'then line '],
    [/\bmax (\d+) cambi\b/g, 'max $1 changes'],
    [/^1 corsa su (\d+)$/, '1 of $1 buses'],
    [/^(\d+) corse su (\d+)$/, '$1 of $2 buses'],
    [/^A piedi (\d+) min fino a destinazione$/, 'Walk $1 min to destination'],
    [/^A piedi (\d+) min fino a (.+)$/, 'Walk $1 min to $2'],
    [/^A piedi$/g, 'Walk'],
    [/^Cambio$/, 'Change'],
    [/^Cambio · (\d+) min$/, 'Change · $1 min'],
    [/^Cambio · (\d+) min · a rischio: (.+)$/, 'Change · $1 min · at risk: $2'],
    [/^Cambio · a rischio: (.+)$/, 'Change · at risk: $1'],
    [/^ultima corsa$/, 'last bus'],
    [/\bascensore o accesso guasto alla salita\b/g, 'broken lift or access at boarding'],
    [/\bascensore o accesso guasto alla discesa\b/g, 'broken lift or access at alighting'],
    [/^La pedana è del mezzo, non della fermata: «non dichiarata» non significa assente\.$/,
      'The ramp belongs to the vehicle, not the stop: “not declared” does not mean missing.'],
    [/^La prossima$/g, 'The next'],
    [/^passa alle$/g, 'leaves at'],
    [/^per ([A-ZÀ-Ù].+)$/g, 'to $1'],
    [/^A piedi, (\d+) minuti?,/g, function (tutto, n) { return 'Walk, ' + n + ' min,'; }],
    [/\bA piedi\b/g, 'Walk'],
    [/^Stima: sto calcolando il percorso su strada\.$/, 'Estimate: calculating the road route.'],
    [/^Percorso su strade percorribili in bici\.$/, 'Route on roads suitable for bikes.'],
    [/^Ci arrivi a piedi: (\d+) m, circa (\d+) min\.$/, 'You can walk there: $1 m, about $2 min.'],
    [/^In bici: (.+), circa (\d+) min\.$/, 'By bike: $1, about $2 min.'],
    [/^Nessun viaggio a quest'ora\.$/, 'No trips at this time.'],
    [/^Nessun viaggio arriva entro le (.+) con (\d+) minuti di margine\.$/,
      'No trip arrives by $1 with $2 minutes of margin.'],
    [/^Nessuna fermata con orari entro (\d+) min a piedi\. Prova ad aumentare i minuti a piedi\.$/,
      'No stop with times within $1 min on foot. Try increasing the walking minutes.'],
    [/^Dati non aggiornati\.$/, 'Data out of date.'],
    [/^Partenza e arrivo distano (\d+) m: ci arrivi a piedi in circa (\d+) min\.$/,
      'Start and destination are $1 m apart: you can walk there in about $2 min.'],
    [/^Nessun viaggio arriva entro le (.+)\.$/, 'No trip arrives by $1.'],
    [/^Nessun viaggio a quest'ora: di domenica e in tarda serata i bus sono pochi\.$/,
      'No trips at this time: on Sunday and late in the evening there are few buses.'],
    [/^Prova domani alle 08:00$/, 'Try tomorrow at 08:00'],
    [/^Percorso non calcolato\. Controlla la connessione\.$/, 'Route not calculated. Check your connection.'],
    [/^Percorso non disponibile per queste fermate\.$/, 'Route unavailable for these stops.'],
    [/^Nessuna fermata con orari entro (\d+) min a piedi: scegli una fermata bus vicina o aumenta i minuti a piedi\.$/,
      'No stop with times within $1 min on foot: choose a nearby bus stop or increase the walking minutes.'],
    [/^Nessun risultato con questi filtri\.$/, 'No results with these filters.'],
    [/^Nessuna fermata\.$/, 'No stops.'],
    [/^Tutte le città$/, 'All cities'],
    [/^Le mie linee \((\d+)\)$/, 'My lines ($1)'],

    [/^Fermate: salita (.+) · discesa (.+)$/, function (tutto, da, a) {
      return 'Stops: boarding ' + traduci(da) + ' · alighting ' + traduci(a);
    }],
    [/^Fermate: (.+)$/, function (tutto, q) { return 'Stops: ' + traduci(q); }],
    [/^Fonte (.+)$/, function (tutto, q) { return 'Source ' + traduci(q); }],
    [/^salita: (.+)$/, function (tutto, q) { return 'boarding: ' + q; }],
    [/^discesa: (.+)$/, function (tutto, q) { return 'alighting: ' + q; }],
    [/^([+−]\d+) min stimati$/, '$1 min estimated'],
    [/^(\d+) min stimati$/, '$1 min estimated'],
    [/^(\d+) min di ritardo$/, '$1 min late'],
    [/^(\d+) min di anticipo$/, '$1 min early'],
    [/^\+?(\d+) min di ritardo$/, '$1 min late'],
    [/^\+?(\d+) min di anticipo$/, '$1 min early'],
    [/^Da (.+) a (.+)$/, 'From $1 to $2'],
    [/^Da (.+)$/, 'From $1'],
    [/^a ([A-ZÀ-Ù].+)$/, 'to $1'],
    [/^Modifica il percorso: (.+)$/, function (tutto, q) { return 'Edit route: ' + traduci(q); }],
    [/^fino a destinazione$/, 'to destination'],
    [/^fino a (.+)$/, 'to $1'],
    [/^(\d+) fermata$/, '$1 stop'],
    [/^(\d+) fermate$/, '$1 stops'],
    [/^Controllo il bus$/, 'Checking bus'],
    [/^Controllo il people mover$/, 'Checking people mover'],
    [/^prossimo treno$/, 'next train'],
    [/^tempo reale non raggiungibile$/, 'live data unreachable'],
    [/^corsa cancellata$/, 'cancelled trip'],
    [/^Cambio perso:$/, 'Missed connection:'],
    [/^Cambio perso: con questo ritardo la corsa per (.+) non ti aspetta\.$/,
      'Missed connection: with this delay the bus to $1 will not wait for you.'],
    [/^con questo ritardo la corsa per (.+) non ti aspetta\.$/, 'with this delay the bus to $1 will not wait for you.'],
    [/\bdi solito\b/g, 'usually'],
    [/\b(\d+) min di ritardo\b/g, '$1 min late'],
    [/\b(\d+) min di anticipo\b/g, '$1 min early'],
    [/\bCambio perso:/g, 'Missed connection:'],
    [/\birraggiungibile\b/g, 'unreachable'],
    [/\bnessuna risposta\b/g, 'no response'],
    [/\bcontenuto non valido\b/g, 'invalid content'],
    [/\btipo di feed non riconosciuto\b/g, 'unknown feed type'],
    [/\bradice JSON non valida\b/g, 'invalid JSON root'],
    [/\bentity assente o non array\b/g, 'missing or non-array entity'],
    [/\bfeed vuoto\b/g, 'empty feed'],
    [/\bnessuna entità con forma GTFS-RT valida\b/g, 'no valid GTFS-RT entity'],
    [/\bheader\/versione GTFS-RT assente\b/g, 'missing GTFS-RT header/version'],
    [/\btimestamp di freschezza assente\b/g, 'missing freshness timestamp'],
    [/\btimestamp nel futuro\b/g, 'timestamp in the future'],
    [/\berrore\b/g, 'error'],
    [/^(\d+) min di ritardo$/, '$1 min late'],
    [/^(\d+) min di anticipo$/, '$1 min early'],
    [/^· ore (.+)$/, '· at $1'],
    [/^ore (.+)$/, 'at $1'],
    [/^Treno (.+) delle (.+)$/, 'Train $1 at $2'],
    [/^People mover (.+) alle (.+)$/, 'People mover $1 at $2'],
    [/^Apri (.+) \(canale ufficiale\)$/, 'Open $1 (official channel)'],

    // Generiche: aggettivi e parole ricorrenti nei pannelli.
    [/^Linee (.+)$/, 'Lines $1'],
    [/\blinea ([0-9A-Za-z]+)/g, 'line $1'],
    [/\bProssima corsa: /g, 'Next bus: '],
    [/\bNon disponibile\b/g, 'Unavailable'],
    [/\bultima corsa\b/g, 'last bus'],
    [/\bOrario previsto\b/g, 'Scheduled time'],
    [/\bIn orario\b/g, 'On time'],
    [/\bDettagli\b/g, 'Details'],
    [/^Segui bus (.+)$/, 'Follow bus $1'],
    [/^Prossima fermata: (.+)$/, 'Next stop: $1'],
    [/^Scendi a: (.+)$/, 'Get off at: $1'],
    [/^Scendi alla prossima: (.+)$/, 'Get off at the next stop: $1'],
    [/^(\d{2}:\d{2}) · tra (\d+) min$/, '$1 · in $2 min'],
    [/^(\d{2}:\d{2}) · in arrivo$/, '$1 · arriving']
  ];

  function traduciInglese(testo) {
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
      if (voce[1] == null) return;
      const modello = voce[0];
      modello.lastIndex = 0;
      if (!modello.test(risultato)) return;
      modello.lastIndex = 0;
      risultato = risultato.replace(modello, voce[1]);
      toccato = true;
    });
    if (!toccato) return testo;
    const inizio = testo.indexOf(chiave);
    return testo.slice(0, inizio) + risultato + testo.slice(inizio + chiave.length);
  }

  const LINGUE = ['it', 'en', 'ar', 'ro', 'ur', 'zh'];
  const RTL = ['ar', 'ur'];

  // Dizionari delle altre lingue locali: coprono menu, navigazione e tutte le
  // funzioni nuove. Quello che manca ricade sull'inglese, mai su una stringa
  // rotta. Il bundle resta separato e si scarica solo quando serve.
  // Modello comune per la riga «Tipo · fino alle HH:MM · N conferme».
  function modelloOstacolo(lang) {
    return [/^(.+) · fino alle (\d{2}:\d{2}) · (\d+) conferme$/, function (tutto, tipo, ora, n) {
      const d = EXTRA[lang].diz;
      return (d[tipo] || tipo) + ' · ' + (d['fino alle'] || 'fino alle') + ' ' + ora + ' · ' + n + ' ' + (d['conferme'] || 'conferme');
    }];
  }

  const EXTRA = {
    ar: {
      diz: {
        'Dettagli del mezzo': 'تفاصيل الحافلة', 'Matricola': 'رقم الحافلة', 'Modello': 'الطراز',
        'Alimentazione': 'مصدر الطاقة', 'Lunghezza': 'الطول', 'Modello non disponibile': 'الطراز غير متاح',
        'Altro operatore': 'مشغّل آخر', 'Foto non disponibile': 'الصورة غير متاحة',
        'Dati e foto: TPLItalia': 'البيانات والصور: TPLItalia', 'Chiudi il dettaglio del mezzo': 'إغلاق تفاصيل الحافلة',
        'Dati e foto del parco mezzi:': 'بيانات وصور الأسطول:', '(censimento TPER Bologna).': '(جرد TPER بولونيا).',
        'Idrogeno': 'هيدروجين', 'Elettrico': 'كهربائي', 'Filobus': 'ترولي باص', 'Ibrido': 'هجين',
        'Metano': 'غاز طبيعي', 'LNG': 'غاز طبيعي مسال', 'Diesel': 'ديزل',
        'Filobus / Elettrico': 'ترولي باص / كهربائي', 'Metano (CNG)': 'غاز طبيعي مضغوط (CNG)',
        'Metano Liquido (LNG)': 'غاز طبيعي مسال (LNG)', 'Minibus': 'ميني باص',
        'Autobus 12m': 'حافلة 12 م', 'Autosnodato 18m': 'حافلة مفصلية 18 م',
        'Filosnodato 18m': 'ترولي باص مفصلي 18 م',
        'Segui questo bus': 'تابع هذه الحافلة', 'Cerco il bus…': 'أبحث عن الحافلة…',
        'Cambia fermata': 'تغيير الموقف', 'Chiudi il seguito del bus': 'إغلاق متابعة الحافلة',
        'Scendi alla prossima': 'انزل في الموقف القادم', 'Scendi a:': 'انزل في:',
        'Nessun bus live da seguire su questa corsa': 'لا توجد حافلة مباشرة لمتابعتها في هذه الرحلة',
        'Il bus seguito non è più in servizio': 'الحافلة المتابَعة لم تعد في الخدمة',
        'Posizioni live dei bus non disponibili': 'مواقع الحافلات المباشرة غير متاحة',
        'Posizione GPS non disponibile: uso gli orari BusOne.': 'الموقع GPS غير متاح: أستخدم مواعيد BusOne.',
        'Il bus ha superato la fermata scelta.': 'تجاوزت الحافلة الموقف المختار.',
        'Impostazioni': 'الإعدادات', 'Indietro': 'رجوع', 'Avanti': 'التالي', 'Inizia': 'ابدأ',
        'Inizia subito': 'ابدأ الآن', 'Chiudi': 'إغلاق', 'Apri': 'افتح', 'Elimina': 'حذف',
        'Salva': 'حفظ', 'Cerca': 'بحث', 'Partenza': 'الانطلاق', 'Arrivo': 'الوصول',
        'Destinazione': 'الوجهة', 'Fermata': 'موقف', 'Fermate': 'مواقف', 'Fermate vicine': 'مواقف قريبة',
        'Linea': 'خط', 'Linee': 'خطوط', 'Orari': 'المواعيد', 'Mappa': 'الخريطة', 'Tempo reale': 'الوقت الحقيقي',
        'Accessibilità': 'إمكانية الوصول', 'Accessibilità del percorso': 'إمكانية الوصول للمسار',
        'Avvia': 'ابدأ', 'Dettagli': 'التفاصيل', 'Condividi': 'مشاركة', 'Quando': 'متى', 'Adesso': 'الآن',
        'Cerca alternativa accessibile': 'ابحث عن بديل خالٍ من العوائق',
        'Alternativa accessibile': 'بديل خالٍ من العوائق',
        'Usa questa alternativa': 'استخدم هذا البديل',
        'Salita · fermata più vicina a te': 'الصعود · أقرب موقف إليك',
        'Discesa · fermata più vicina alla destinazione': 'النزول · أقرب موقف إلى الوجهة',
        'Fermate step-free più vicine dalla tua posizione e vicino alla destinazione.':
          'أقرب المواقف الخالية من العوائق من موقعك وإلى الوجهة.',
        'Salva per offline': 'حفظ للاستخدام دون اتصال',
        'Preferenze bici': 'تفضيلات الدراجة',
        'Evita scalini e gradini': 'تجنب السلالم والدرجات',
        'Evita sanpietrini e strade rovinate': 'تجنب الحجارة والطرق المتضررة',
        'Preferisci piste e strade tranquille': 'فضّل مسارات الدراجات والطرق الهادئة',
        'Viaggi offline': 'رحلات دون اتصال',
        'Nessun viaggio salvato. Apri un percorso e tocca «Salva per offline».':
          'لا توجد رحلات محفوظة. افتح مساراً واضغط «حفظ للاستخدام دون اتصال».',
        'Segnala ostacolo': 'أبلغ عن عائق', 'Segnala un ostacolo': 'أبلغ عن عائق',
        'Nota facoltativa (es. lato strada)': 'ملاحظة اختيارية (مثل جهة الطريق)',
        'Nota facoltativa': 'ملاحظة اختيارية', 'Conferma': 'تأكيد',
        'Posti liberi': 'مقاعد فارغة', 'In piedi': 'واقف', 'Pieno': 'ممتلئ',
        'Affollamento': 'الازدحام', 'Affollamento segnalato': 'تم الإبلاغ عن الازدحام',
        'Marciapiede bloccato': 'الرصيف مغلق', 'Ascensore guasto': 'المصعد معطل',
        'Rampa mancante': 'منحدر مفقود', 'Lavori sul marciapiede': 'أعمال في الرصيف',
        'Ostacolo sul percorso': 'عائق في المسار', 'Ostacolo': 'عائق',
        'Com\'è andato il viaggio?': 'كيف كانت الرحلة؟',
        'Sì': 'نعم', 'No': 'لا', 'Non usato': 'لم يُستخدم',
        'Grazie per il feedback': 'شكراً على ملاحظاتك',
        'Ascensore segnalato guasto': 'تم الإبلاغ عن عطل المصعد',
        'Ascensore segnalato funzionante': 'تم الإبلاغ عن أن المصعد يعمل',
        'Segnalazione registrata: serve un\'altra conferma': 'تم تسجيل البلاغ: يلزم تأكيد آخر',
        'Trova il tuo percorso': 'ابحث عن مسارك', 'Dove vai?': 'إلى أين؟',
        'Cerca fermata o luogo': 'ابحث عن موقف أو مكان', 'Cerca linea': 'ابحث عن خط',
        'Azzera': 'مسح', 'Chiudi ricerca': 'إغلاق البحث', 'Nessun risultato': 'لا توجد نتائج',
        'Le mie linee': 'خطوطي', 'Preferiti': 'المفضلة', 'Casa': 'المنزل', 'Lavoro': 'العمل',
        'Menu': 'القائمة', 'La mia posizione': 'موقعي', 'Modifica': 'تعديل',
        'Privacy e note legali': 'الخصوصية والملاحظات القانونية',
        'Recenti': 'الأخيرة', 'Vicine': 'القريبة', 'Vedi tutte': 'عرض الكل', 'Attiva il GPS': 'تفعيل GPS',
        'Indicazioni': 'الاتجاهات', 'Tutte': 'الكل', 'In area': 'في المنطقة', 'Ovunque': 'في كل مكان',
        'Oggi': 'اليوم', 'Domani': 'غداً', 'Consigliata': 'مُوصى به',
        'Orario previsto:': 'الموعد المتوقع:', 'Anche orario previsto:': 'أيضاً الموعد المتوقع:',
        'Tutte le soluzioni': 'كل الحلول', 'A piedi': 'سيراً', 'In bici': 'بالدراجة',
        'Compra biglietto': 'شراء التذكرة', 'Salva come viaggio feriale': 'حفظ كرحلة أيام العمل',
        'Biglietti': 'التذاكر', 'Biglietto urbano': 'تذكرة المدينة',
        'Rivendite TPER vicine': 'نقاط بيع TPER القريبة', 'Rivendite sulla mappa': 'نقاط البيع على الخريطة',
        'Ostacolo segnalato': 'تم الإبلاغ عن العائق', 'Scegli una data': 'اختر تاريخاً',
        'Fermata non trovata: il link non è valido': 'الموقف غير موجود: الرابط غير صالح',
        'Partenza e destinazione coincidono: scegli due luoghi diversi.': 'الانطلاق والوجهة متطابقان: اختر مكانين مختلفين.',
        'Ricerca di luoghi e indirizzi non disponibile: le fermate qui sopra funzionano lo stesso.': 'البحث عن الأماكن والعناوين غير متاح: المواقف أعلاه تعمل كما هي.',
        'Nessun risultato per “': 'لا توجد نتائج لـ “', '”. Prova con:': '”. جرّب مع:',
        'fino alle': 'حتى الساعة', 'conferme': 'تأكيدات',
        'La pedana è del mezzo, non della fermata: «non dichiarata» non significa assente.': 'المنحدر خاص بالمركبة وليس بالموقف: «غير معلن» لا يعني غير موجود.',
        'Notifiche': 'الإشعارات', 'Notifiche e promemoria': 'الإشعارات والتذكيرات',
        'Torna al menu': 'العودة إلى القائمة', 'Chiudi le impostazioni': 'إغلاق الإعدادات',
        'Notifiche ad app chiusa': 'الإشعارات عند إغلاق التطبيق',
        'Invia una notifica di prova': 'إرسال إشعار تجريبي', 'Prova': 'تجربة',
        'Avvisi di ritardo': 'تنبيهات التأخير',
        'Un avviso quando il bus è in ritardo di almeno 2 minuti.': 'تنبيه عندما تتأخر الحافلة دقيقتين على الأقل.',
        'Silenzio dei push': 'صمت الإشعارات الفورية',
        'Inizio del silenzio dei push': 'بداية وقت صمت الإشعارات الفورية',
        'Fine del silenzio dei push': 'نهاية وقت صمت الإشعارات الفورية',
        'Ogni giorno feriale': 'كل يوم عمل', 'Ora del promemoria feriale': 'وقت تذكير أيام العمل',
        'Preferito da cui parte il promemoria': 'المفضل الذي يبدأ منه التذكير',
        'Viaggio': 'الرحلة', 'Abbonamento urbano': 'اشتراك المدينة',
        'Mostra i confini delle zone': 'إظهار حدود المناطق',
        'Bus in tempo reale sulla mappa': 'الحافلات في الوقت الحقيقي على الخريطة',
        'Cantieri sulla mappa': 'أعمال الطرق على الخريطة',
        'Schermo acceso sugli orari': 'إبقاء الشاشة مضاءة على المواعيد',
        'Evita fermate non accessibili': 'تجنّب المواقف غير المتاحة',
        'Voce durante la navigazione': 'الصوت أثناء التنقل',
        'Avvisi visivi e vibrazione': 'تنبيهات مرئية واهتزاز', 'Prova un avviso': 'تجربة التنبيه',
        'Banner + vibrazione': 'إشعار مرئي + اهتزاز', 'Solo sul telefono': 'على الهاتف فقط',
        'Aspetto': 'المظهر', 'Dimensione testo': 'حجم النص', 'Dimensione del testo': 'حجم النص',
        'Normale': 'عادي', 'Grande': 'كبير', 'Molto grande': 'كبير جداً',
        'Esempio: la prossima corsa passa tra 4 minuti.': 'مثال: الحافلة القادمة تمر بعد 4 دقائق.',
        'Tema scuro': 'الوضع الداكن', 'Alto contrasto': 'تباين عالٍ',
        'Caratteri leggibili': 'خطوط مقروءة', 'Modalità semplice': 'الوضع المبسط',
        'Disattiva la vista 3D': 'إيقاف العرض ثلاثي الأبعاد', 'Attiva la vista 3D': 'تفعيل العرض ثلاثي الأبعاد',
        'Vista 3D': 'عرض ثلاثي الأبعاد', 'Legenda della mappa': 'مفتاح الخريطة',
        'Legenda dei simboli sulla mappa': 'مفتاح الرموز على الخريطة',
        'Fermata bus': 'موقف حافلات', 'Fermata treno': 'محطة قطار', 'Fermata scelta': 'الموقف المختار',
        'La tua posizione': 'موقعك', 'Cantiere stradale': 'أعمال طريق', 'Rivendita TPER': 'نقطة بيع TPER',
        'Mappa offline': 'خريطة دون اتصال', 'Salva l\'area visibile': 'حفظ المنطقة الظاهرة',
        'Altre zone offline': 'مناطق أخرى دون اتصال', 'Zona di casa': 'منطقة المنزل',
        'Corridoio dei viaggi': 'ممر الرحلات', 'Svuota la mappa': 'مسح الخريطة',
        'Servizio': 'الخدمة', 'Aggiorna dati': 'تحديث البيانات', 'Stato del servizio': 'حالة الخدمة',
        'Notizie TPER': 'أخبار TPER', 'Deviazioni': 'التحويلات', 'I tuoi dati': 'بياناتك',
        'Cosa sa l\'app di te': 'ماذا يعرف التطبيق عنك', 'Esporta i miei dati': 'تصدير بياناتي',
        'Importa un backup': 'استيراد نسخة احتياطية', 'App': 'التطبيق',
        'Aggiorna app': 'تحديث التطبيق', 'Installa app': 'تثبيت التطبيق',
        'Rifai la configurazione iniziale': 'إعادة الإعداد الأولي',
        'Riapri il percorso guidato per vista, voce, accessibilità e concentrazione.': 'أعد فتح الدليل للرؤية والصوت والوصول والتركيز.',
        'Segnala un errore': 'الإبلاغ عن خطأ', 'Domande frequenti': 'الأسئلة الشائعة',
        'Chiama il 112': 'اتصل بـ 112', 'Informazioni e fonti dati': 'المعلومات ومصادر البيانات',
        'Attiva': 'تشغيل', 'Attive': 'مفعّلة', 'Bloccate': 'محظورة', 'Non supportate': 'غير مدعومة',
        'Un promemoria al giorno, dal lunedì al venerdì, dal preferito scelto.': 'تذكير واحد يومياً، من الاثنين إلى الجمعة، من المفضل المختار.',
        'Nessun viaggio salvato: calcola la tratta Casa → Lavoro e tocca «Salva come viaggio feriale» nel riepilogo.': 'لا توجد رحلة محفوظة: احسب المسار المنزل → العمل واضغط «حفظ كرحلة أيام العمل» في الملخص.',
        'Imposta prima un preferito: il promemoria parte da lì.': 'عيّن مفضلاً أولاً: يبدأ التذكير من هناك.',
        'I push automatici tacciono dalle 23:00 alle 06:00. L\'ultima corsa e il promemoria feriale arrivano lo stesso.': 'تصمت الإشعارات التلقائية من 23:00 إلى 06:00. آخر حافلة وتذكير أيام العمل يصلان مع ذلك.',
        'Silenzio spento: la fascia non ha durata. I push arrivano anche di notte.': 'الصمت متوقف: الفترة بلا مدة. تصل الإشعارات حتى في الليل.',
        'Banner a tutto schermo e vibrazione per discesa, cambio, ritardo e corsa cancellata. Su iPhone vibrazione e notifiche in background dipendono dal sistema: il banner resta la garanzia quando l\'app è aperta.': 'شريط بملء الشاشة واهتزاز للنزول والتبديل والتأخير والرحلات الملغاة. على iPhone يعتمد الاهتزاز والإشعارات في الخلفية على النظام: يبقى الشريط الضمان عندما يكون التطبيق مفتوحاً.',
        'Banner e vibrazione restano finché non confermi. A schermo spento il sistema può sospendere la vibrazione: la notifica persistente resta, nei limiti del browser.': 'يبقى الشريط والاهتزاز حتى تؤكد. عند إطفاء الشاشة قد يوقف النظام الاهتزاز: يبقى الإشعار الثابت، في حدود المتصفح.',
        'Su iPhone vibrazione e notifiche in background funzionano solo con l\'app aggiunta alla Home e aperta. Il banner resta la garanzia visiva; a schermo spento il sistema può sospendere la vibrazione.': 'على iPhone يعمل الاهتزاز والإشعارات في الخلفية فقط عندما يكون التطبيق مضافاً إلى الشاشة الرئيسية ومفتوحاً. يبقى الشريط الضمان المرئي؛ وعند إطفاء الشاشة قد يوقف النظام الاهتزاز.',
        'Nessun avviso ancora mostrato.': 'لم يُعرض أي تنبيه بعد.',
        'Silenzia 15 minuti': 'كتم 15 دقيقة', 'Avvisi in pausa': 'التنبيهات متوقفة مؤقتاً',
        'Leggo lo stato del Worker…': 'أقرأ حالة Worker…',
        'Stato non disponibile: il Worker non risponde.': 'الحالة غير متاحة: Worker لا يستجيب.',
        'La sottoscrizione è scaduta: spegni e riaccendi il push.': 'انتهت صلاحية الاشتراك: أطفئ الإشعارات الفورية وأعد تشغيلها.',
        'Il Worker ha ricevuto troppe prove ravvicinate: riprova tra un minuto.': 'تلقى Worker تجارب متقاربة كثيرة: أعد المحاولة بعد دقيقة.',
        'Il Worker delle notifiche non è configurato.': 'Worker الإشعارات غير مهيأ.',
        'Questo telefono non ha più una sottoscrizione: spegni e riaccendi il push.': 'لم يعد لهذا الهاتف اشتراك: أطفئ الإشعارات الفورية وأعد تشغيلها.',
        'Questo telefono non risulta iscritto: spegni e riaccendi il push.': 'هذا الهاتف غير مشترك: أطفئ الإشعارات الفورية وأعد تشغيلها.',
        'nessun promemoria in coda': 'لا تذكيرات في الانتظار',
        'nessuna notifica inviata finora': 'لم تُرسل أي إشعارات حتى الآن',
        'I tasselli della mappa già visti restano sul telefono: non si riscaricano e la zona funziona senza rete.': 'تبقى بلاطات الخريطة التي شاهدتها على الهاتف: لا تُنزَّل مرة أخرى وتعمل المنطقة دون اتصال.',
        'La zona salvata si apre anche senza rete.': 'المنطقة المحفوظة تُفتح أيضاً دون اتصال.',
        'Controllo…': 'فحص…', 'Aggiornato': 'محدّث', 'Già aggiornato': 'محدّث مسبقاً',
        'Dati non validi': 'بيانات غير صالحة', 'Rete non disponibile': 'الشبكة غير متاحة',
        'Nessuna osservazione questa settimana: lo storico si riempie viaggiando.': 'لا ملاحظات هذا الأسبوع: السجل يمتلئ بالسفر.',
        'mappa salvata': 'خريطة محفوظة', 'senza mappa': 'بدون خريطة',
        'Da': 'من', 'A': 'إلى',
        '· ore': '· الساعة', 'ore': 'الساعة',
        'Dati': 'البيانات', 'Apri tper.it': 'افتح tper.it', 'Privacy': 'الخصوصية',
        'Gli arrivi dei bus arrivano da HelloBus, il servizio TPER. LIVE = posizione reale del bus. ORARIO = orario programmato. Per i treni, dove la stazione è coperta, il ritardo arriva dal GTFS-RT nazionale Trenitalia pubblicato da BusOne; altrove resta l\'orario programmato.': 'تصل مواعيد وصول الحافلات من HelloBus، خدمة TPER. LIVE = الموقع الفعلي للحافلة. ORARIO = الوقت المجدول. للقطارات، حيث المحطة مغطاة، يصل التأخير من GTFS-RT الوطني Trenitalia المنشور من BusOne؛ وفي غير ذلك يبقى الوقت المجدول.',
        'Fermate, zone e linee: open data TPER / Regione Emilia-Romagna (CC BY 3.0 IT). Orari bus: GTFS TPER. Orari treni: GTFS Trenitalia (CC BY 4.0), conversione deryclem/trenitalia-gtfs. Ritardi treni: GTFS-RT Trenitalia via BusOne, uso non commerciale con attribuzione. Percorsi a piedi: Valhalla (OpenStreetMap) tramite FOSSGIS.': 'المواقف والمناطق والخطوط: بيانات مفتوحة TPER / منطقة إميليا-رومانيا (CC BY 3.0 IT). مواعيد الحافلات: GTFS TPER. مواعيد القطارات: GTFS Trenitalia (CC BY 4.0)، تحويل deryclem/trenitalia-gtfs. تأخير القطارات: GTFS-RT Trenitalia عبر BusOne، استخدام غير تجاري مع النسبة. مسارات المشي: Valhalla (OpenStreetMap) عبر FOSSGIS.',
        'Treni coperti: Bologna C.le, Imola, Bologna–Pianoro, la S1 Bologna–Porretta e la S2A Bologna–Vignola.': 'القطارات المغطاة: Bologna C.le، Imola، Bologna–Pianoro، S1 Bologna–Porretta وS2A Bologna–Vignola.',
        'Nessun dato personale lascia il telefono: preferenze e percorsi recenti restano in localStorage, la posizione serve solo a trovare le fermate vicine e non viene salvata. Nessun tracciamento, nessuno cookie, nessuna statistica.': 'لا تترك أي بيانات شخصية الهاتف: تبقى التفضيلات والمسارات الأخيرة في localStorage، والموقع يُستخدم فقط لإيجاد المواقف القريبة ولا يُحفظ. لا تتبع ولا ملفات تعريف ارتباط ولا إحصاءات.',
        'Informativa privacy': 'سياسة الخصوصية', 'Termini': 'الشروط', 'Cookie': 'ملفات تعريف الارتباط',
        'Note legali': 'الملاحظات القانونية', 'Cancella tutti i dati': 'حذف كل البيانات',
        'App non ufficiale': 'تطبيق غير رسمي',
        ': non è realizzata, approvata né supportata da TPER, e non è l\'app del servizio pubblico. Orari e prezzi possono essere imprecisi: per decisioni importanti verifica sempre su': ': ليس من إنتاج TPER ولا معتمداً ولا مدعوماً منها، وليس تطبيق الخدمة العامة. قد تكون المواعيد والأسعار غير دقيقة: للقرارات المهمة تحقق دائماً على'
      },
      modelli: [
        modelloOstacolo('ar'),
        [/^Segui bus (.+)$/, 'تابع الحافلة $1'],
        [/^Prossima fermata: (.+)$/, 'الموقف القادم: $1'],
        [/^Scendi a: (.+)$/, 'انزل في: $1'],
        [/^Scendi alla prossima: (.+)$/, 'انزل في الموقف القادم: $1'],
        [/^(\d{2}:\d{2}) · tra (\d+) min$/, '$1 · بعد $2 دقيقة'],
        [/^(\d{2}:\d{2}) · in arrivo$/, '$1 · في الطريق'],
        [/^Partenza (Oggi|Domani) (\d{2}:\d{2})$/, function (t, g, o) { return 'الانطلاق ' + (g === 'Oggi' ? 'اليوم' : 'غداً') + ' ' + o; }],
        [/^diretto · arrivo (\d{2}:\d{2})$/, 'مباشر · الوصول $1'],
        [/\ba piedi (\d+) min\b/g, '$1 دقيقة مشي'],
        [/\b(\d+) min a piedi\b/g, '$1 دقيقة مشي'],
        [/^Orari della linea (.+)$/, 'مواعيد الخط $1'],
        [/^Linea (.+) · (.+) · come è il bus\?$/, 'الخط $1 · $2 · كيف حال الحافلة؟'],
        [/^Affollamento segnalato: linea (.+) · (.+) \((\d+) conferme\)$/, 'ازدحام مُبلّغ عنه: الخط $1 · $2 ($3 تأكيدات)'],
        [/^Affollamento confermato · linea (.+): (.+) \((\d+) conferme\)$/, 'ازدحام مؤكد · الخط $1: $2 ($3 تأكيدات)'],
        [/^L\'ascensore di (.+) funzionava\?$/, 'هل كان مصعد $1 يعمل؟'],
        [/^Il bus della linea (.+) era pieno\?$/, 'هل كانت حافلة الخط $1 ممتلئة؟'],
        [/^Fermata (.+) · come è il bus\?$/, 'موقف $1 · كيف حال الحافلة؟'],
        [/^Cerco un percorso step-free da (.+) a (.+)$/, 'أبحث عن مسار خالٍ من العوائق من $1 إلى $2'],
        [/^Ostacolo sul percorso · (.+)$/, 'عائق في المسار · $1'],
        [/^Accessibilità · (.+)$/, 'إمكانية الوصول · $1'],
        [/\bqualche ritardo\b/g, 'بعض التأخير'],
        [/^Orario previsto: (\d{2}:\d{2}) da (.+)$/, 'الموعد المتوقع: $1 من $2'],
        [/^(\d{2}:\d{2}) da (.+)$/, '$1 من $2'],
        [/^da (.+)$/, 'من $1'],
        [/· stima/g, '· تقدير'],
        [/\ba (\d+) m\b/g, 'على بعد $1 م'],
        [/\ba ([\d,]+) km\b/g, 'على بعد $1 كم'],
        [/\b(\d+) fermate\b/g, '$1 مواقف'],
        [/· conf\. (\d+)%/g, '· ثقة $1%'],
        [/· età (\d+) s/g, '· تأخر $1 ث'],
        [/\b(\d+) min di ritardo\b/g, 'تأخير $1 دقيقة'],
        [/\bpedana non dichiarata\b/g, 'المنحدر غير معلن'],
        [/^Ogni giorno feriale alle (.+), dal lunedì al venerdì, il prossimo bus da (.+)\.$/, 'كل يوم عمل في $1، من الاثنين إلى الجمعة، الحافلة القادمة من $2.'],
        [/^(\d+) avvisi · (\d+) confermati(?: · (\d+) corretti, (\d+) errati)?$/, function (t, a, b, c, d) { return a + ' تنبيهات · ' + b + ' مؤكدة' + (c || d ? ' · ' + c + ' صحيحة، ' + d + ' خاطئة' : ''); }],
        [/^tra (\d+)s$/, 'بعد $1 ث'],
        [/(\d+) promemoria in coda/g, '$1 تذكيرات في الانتظار'],
        [/(\d+) consegnate/g, '$1 تم تسليمها'],
        [/ultima notifica (\d{2})\/(\d{2})\/(\d{4}) alle (\d{2}:\d{2})/g, 'آخر إشعار $1/$2/$3 الساعة $4'],
        [/^(\d+) osservazioni · (\d+) in orario · mediana ([+−])(\d+) s$/, '$1 ملاحظات · $2 في الوقت · الوسيط $3$4 ث'],
        [/^(\d+) corse · mediana ([+−])(\d+) min$/, '$1 رحلات · الوسيط $2$3 د'],
        [/^I push automatici tacciono dalle (.+)\. L\'ultima corsa e il promemoria feriale arrivano lo stesso\.$/, 'تصمت الإشعارات التلقائية من $1. آخر حافلة وتذكير أيام العمل يصلان مع ذلك.'],
        [/(\d+) file della mappa sul telefono(?: · ([\d.,]+) MB)?/g, function (t, n, mb) { return n + ' ملفات خريطة على الهاتف' + (mb ? ' · ' + mb + ' MB' : ''); }],
        [/^Fermate aggiornate al (.+)\. Prezzi indicativi: verifica su tper\.it\.$/, 'المواقف محدّثة بتاريخ $1. الأسعار إرشادية: تحقق على tper.it.'],
        [/^ore (\d{2}:\d{2})$/, 'الساعة $1'],
        [/· ore (\d{2}:\d{2})/g, '· الساعة $1']
      ]
    },
    ro: {
      diz: {
        'Dettagli del mezzo': 'Detalii autobuz', 'Matricola': 'Număr de parc', 'Modello': 'Model',
        'Alimentazione': 'Sursă de alimentare', 'Lunghezza': 'Lungime', 'Modello non disponibile': 'Model indisponibil',
        'Altro operatore': 'Alt operator', 'Foto non disponibile': 'Fotografie indisponibilă',
        'Dati e foto: TPLItalia': 'Date și fotografii: TPLItalia', 'Chiudi il dettaglio del mezzo': 'Închide detaliile autobuzului',
        'Dati e foto del parco mezzi:': 'Date și fotografii ale parcului:', '(censimento TPER Bologna).': '(inventar TPER Bologna).',
        'Idrogeno': 'Hidrogen', 'Elettrico': 'Electric', 'Filobus': 'Troleibuz', 'Ibrido': 'Hibrid',
        'Metano': 'Metan', 'LNG': 'LNG', 'Diesel': 'Diesel',
        'Filobus / Elettrico': 'Troleibuz / Electric', 'Metano (CNG)': 'Metan (CNG)',
        'Metano Liquido (LNG)': 'Metan lichid (LNG)', 'Minibus': 'Minibuz',
        'Autobus 12m': 'Autobuz 12 m', 'Autosnodato 18m': 'Autobuz articulat 18 m',
        'Filosnodato 18m': 'Troleibuz articulat 18 m',
        'Segui questo bus': 'Urmărește acest autobuz', 'Cerco il bus…': 'Caut autobuzul…',
        'Cambia fermata': 'Schimbă stația', 'Chiudi il seguito del bus': 'Închide urmărirea autobuzului',
        'Scendi alla prossima': 'Coboară la următoarea stație', 'Scendi a:': 'Cobori la:',
        'Nessun bus live da seguire su questa corsa': 'Niciun autobuz live de urmărit pe această cursă',
        'Il bus seguito non è più in servizio': 'Autobuzul urmărit nu mai este în serviciu',
        'Posizioni live dei bus non disponibili': 'Pozițiile live ale autobuzelor nu sunt disponibile',
        'Posizione GPS non disponibile: uso gli orari BusOne.': 'Poziția GPS nu este disponibilă: folosesc orarele BusOne.',
        'Il bus ha superato la fermata scelta.': 'Autobuzul a depășit stația aleasă.',
        'Impostazioni': 'Setări', 'Indietro': 'Înapoi', 'Avanti': 'Înainte', 'Inizia': 'Începe',
        'Inizia subito': 'Începe acum', 'Chiudi': 'Închide', 'Apri': 'Deschide', 'Elimina': 'Șterge',
        'Salva': 'Salvează', 'Cerca': 'Caută', 'Partenza': 'Plecare', 'Arrivo': 'Sosire',
        'Destinazione': 'Destinație', 'Fermata': 'Stație', 'Fermate': 'Stații', 'Fermate vicine': 'Stații apropiate',
        'Linea': 'Linie', 'Linee': 'Linii', 'Orari': 'Orar', 'Mappa': 'Hartă', 'Tempo reale': 'Timp real',
        'Accessibilità': 'Accesibilitate', 'Accessibilità del percorso': 'Accesibilitatea traseului',
        'Avvia': 'Pornește', 'Dettagli': 'Detalii', 'Condividi': 'Partajează', 'Quando': 'Când', 'Adesso': 'Acum',
        'Cerca alternativa accessibile': 'Caută alternativă accesibilă',
        'Alternativa accessibile': 'Alternativă accesibilă',
        'Usa questa alternativa': 'Folosește această alternativă',
        'Salita · fermata più vicina a te': 'Urcare · stația cea mai apropiată de tine',
        'Discesa · fermata più vicina alla destinazione': 'Coborâre · stația cea mai apropiată de destinație',
        'Fermate step-free più vicine dalla tua posizione e vicino alla destinazione.':
          'Cele mai apropiate stații fără bariere de poziția ta și de destinație.',
        'Salva per offline': 'Salvează pentru offline',
        'Preferenze bici': 'Preferințe bicicletă',
        'Evita scalini e gradini': 'Evită treptele și scările',
        'Evita sanpietrini e strade rovinate': 'Evită pavelele și drumurile deteriorate',
        'Preferisci piste e strade tranquille': 'Preferă pistele și străzile liniștite',
        'Viaggi offline': 'Călătorii offline',
        'Nessun viaggio salvato. Apri un percorso e tocca «Salva per offline».':
          'Nicio călătorie salvată. Deschide un traseu și apasă „Salvează pentru offline”.',
        'Segnala ostacolo': 'Semnalizează un obstacol', 'Segnala un ostacolo': 'Semnalizează un obstacol',
        'Nota facoltativa (es. lato strada)': 'Notă opțională (de ex. partea drumului)',
        'Nota facoltativa': 'Notă opțională', 'Conferma': 'Confirmă',
        'Posti liberi': 'Locuri libere', 'In piedi': 'În picioare', 'Pieno': 'Plin',
        'Affollamento': 'Aglomerare', 'Affollamento segnalato': 'Aglomerare semnalată',
        'Marciapiede bloccato': 'Trotuar blocat', 'Ascensore guasto': 'Lift defect',
        'Rampa mancante': 'Rampă lipsă', 'Lavori sul marciapiede': 'Lucrări pe trotuar',
        'Ostacolo sul percorso': 'Obstacol pe traseu', 'Ostacolo': 'Obstacol',
        'Com\'è andato il viaggio?': 'Cum a fost călătoria?',
        'Sì': 'Da', 'No': 'Nu', 'Non usato': 'Neutilizat',
        'Grazie per il feedback': 'Mulțumim pentru părere',
        'Ascensore segnalato guasto': 'Lift semnalat ca defect',
        'Ascensore segnalato funzionante': 'Lift semnalat ca funcțional',
        'Segnalazione registrata: serve un\'altra conferma': 'Semnalare înregistrată: mai e nevoie de o confirmare',
        'Trova il tuo percorso': 'Găsește traseul tău', 'Dove vai?': 'Unde mergi?',
        'Cerca fermata o luogo': 'Caută stație sau loc', 'Cerca linea': 'Caută linie',
        'Azzera': 'Șterge', 'Chiudi ricerca': 'Închide căutarea', 'Nessun risultato': 'Niciun rezultat',
        'Le mie linee': 'Liniile mele', 'Preferiti': 'Preferate', 'Casa': 'Acasă', 'Lavoro': 'Muncă',
        'Menu': 'Meniu', 'La mia posizione': 'Poziția mea', 'Modifica': 'Modifică',
        'Privacy e note legali': 'Confidențialitate și note legale',
        'Recenti': 'Recente', 'Vicine': 'Apropiate', 'Vedi tutte': 'Vezi toate', 'Attiva il GPS': 'Activează GPS',
        'Indicazioni': 'Indicații', 'Tutte': 'Toate', 'In area': 'În zonă', 'Ovunque': 'Oriunde',
        'Oggi': 'Astăzi', 'Domani': 'Mâine', 'Consigliata': 'Recomandat',
        'Orario previsto:': 'Oră estimată:', 'Anche orario previsto:': 'Și oră estimată:',
        'Tutte le soluzioni': 'Toate soluțiile', 'A piedi': 'Pe jos', 'In bici': 'Cu bicicleta',
        'Compra biglietto': 'Cumpără bilet', 'Salva come viaggio feriale': 'Salvează ca navetă zilnică',
        'Biglietti': 'Bilete', 'Biglietto urbano': 'Bilet urban',
        'Rivendite TPER vicine': 'Puncte de vânzare TPER apropiate', 'Rivendite sulla mappa': 'Puncte de vânzare pe hartă',
        'Ostacolo segnalato': 'Obstacol semnalat', 'Scegli una data': 'Alege o dată',
        'Fermata non trovata: il link non è valido': 'Stația nu a fost găsită: linkul nu este valid',
        'Partenza e destinazione coincidono: scegli due luoghi diversi.': 'Plecarea și destinația coincid: alege două locuri diferite.',
        'Ricerca di luoghi e indirizzi non disponibile: le fermate qui sopra funzionano lo stesso.': 'Căutarea locurilor și adreselor nu este disponibilă: stațiile de mai sus funcționează în continuare.',
        'Nessun risultato per “': 'Niciun rezultat pentru “', '”. Prova con:': '”. Încearcă:',
        'fino alle': 'până la ora', 'conferme': 'confirmări',
        'La pedana è del mezzo, non della fermata: «non dichiarata» non significa assente.': 'Rampa aparține vehiculului, nu stației: „nedeclarată” nu înseamnă lipsă.',
        'Notifiche': 'Notificări', 'Notifiche e promemoria': 'Notificări și memento-uri',
        'Torna al menu': 'Înapoi la meniu', 'Chiudi le impostazioni': 'Închide setările',
        'Notifiche ad app chiusa': 'Notificări cu aplicația închisă',
        'Invia una notifica di prova': 'Trimite o notificare de test', 'Prova': 'Test',
        'Avvisi di ritardo': 'Alerte de întârziere',
        'Un avviso quando il bus è in ritardo di almeno 2 minuti.': 'O alertă când autobuzul întârzie cel puțin 2 minute.',
        'Silenzio dei push': 'Liniște pentru notificările push',
        'Inizio del silenzio dei push': 'Începutul liniștii pentru push',
        'Fine del silenzio dei push': 'Sfârșitul liniștii pentru push',
        'Ogni giorno feriale': 'În fiecare zi lucrătoare', 'Ora del promemoria feriale': 'Ora memento-ului zilnic',
        'Preferito da cui parte il promemoria': 'Preferatul de la care pornește memento-ul',
        'Viaggio': 'Călătorie', 'Abbonamento urbano': 'Abonament urban',
        'Mostra i confini delle zone': 'Afișează limitele zonelor',
        'Bus in tempo reale sulla mappa': 'Autobuze în timp real pe hartă',
        'Cantieri sulla mappa': 'Lucrări pe hartă',
        'Schermo acceso sugli orari': 'Ecranul aprins la orare',
        'Evita fermate non accessibili': 'Evită stațiile inaccesibile',
        'Voce durante la navigazione': 'Voce în timpul navigării',
        'Avvisi visivi e vibrazione': 'Alerte vizuale și vibrație', 'Prova un avviso': 'Testează o alertă',
        'Banner + vibrazione': 'Banner + vibrație', 'Solo sul telefono': 'Doar pe telefon',
        'Aspetto': 'Aspect', 'Dimensione testo': 'Dimensiunea textului', 'Dimensione del testo': 'Dimensiunea textului',
        'Normale': 'Normal', 'Grande': 'Mare', 'Molto grande': 'Foarte mare',
        'Esempio: la prossima corsa passa tra 4 minuti.': 'Exemplu: următorul autobuz trece peste 4 minute.',
        'Tema scuro': 'Temă întunecată', 'Alto contrasto': 'Contrast ridicat',
        'Caratteri leggibili': 'Font lizibile', 'Modalità semplice': 'Mod simplu',
        'Disattiva la vista 3D': 'Dezactivează afișarea 3D', 'Attiva la vista 3D': 'Activează afișarea 3D',
        'Vista 3D': 'Afișare 3D', 'Legenda della mappa': 'Legenda hărții',
        'Legenda dei simboli sulla mappa': 'Legenda simbolurilor de pe hartă',
        'Fermata bus': 'Stație de autobuz', 'Fermata treno': 'Stație de tren', 'Fermata scelta': 'Stația aleasă',
        'La tua posizione': 'Poziția ta', 'Cantiere stradale': 'Lucrări pe drum', 'Rivendita TPER': 'Punct de vânzare TPER',
        'Mappa offline': 'Hartă offline', 'Salva l\'area visibile': 'Salvează zona vizibilă',
        'Altre zone offline': 'Alte zone offline', 'Zona di casa': 'Zona casei',
        'Corridoio dei viaggi': 'Coridorul călătoriilor', 'Svuota la mappa': 'Șterge harta',
        'Servizio': 'Serviciu', 'Aggiorna dati': 'Actualizează datele', 'Stato del servizio': 'Starea serviciului',
        'Notizie TPER': 'Știri TPER', 'Deviazioni': 'Deviere', 'I tuoi dati': 'Datele tale',
        'Cosa sa l\'app di te': 'Ce știe aplicația despre tine', 'Esporta i miei dati': 'Exportă datele mele',
        'Importa un backup': 'Importă o copie de rezervă', 'App': 'Aplicație',
        'Aggiorna app': 'Actualizează aplicația', 'Installa app': 'Instalează aplicația',
        'Rifai la configurazione iniziale': 'Refă configurarea inițială',
        'Riapri il percorso guidato per vista, voce, accessibilità e concentrazione.': 'Redeschide ghidul pentru vedere, voce, accesibilitate și concentrare.',
        'Segnala un errore': 'Semnalează o eroare', 'Domande frequenti': 'Întrebări frecvente',
        'Chiama il 112': 'Sună la 112', 'Informazioni e fonti dati': 'Informații și surse de date',
        'Attiva': 'Activează', 'Attive': 'Active', 'Bloccate': 'Blocate', 'Non supportate': 'Neacceptate',
        'Un promemoria al giorno, dal lunedì al venerdì, dal preferito scelto.': 'Un memento pe zi, de luni până vineri, de la preferatul ales.',
        'Nessun viaggio salvato: calcola la tratta Casa → Lavoro e tocca «Salva come viaggio feriale» nel riepilogo.': 'Nicio călătorie salvată: calculează traseul Acasă → Muncă și apasă „Salvează ca navetă zilnică” în rezumat.',
        'Imposta prima un preferito: il promemoria parte da lì.': 'Setează mai întâi un preferat: memento-ul pornește de acolo.',
        'I push automatici tacciono dalle 23:00 alle 06:00. L\'ultima corsa e il promemoria feriale arrivano lo stesso.': 'Notificările push automate tac de la 23:00 la 06:00. Ultimul autobuz și memento-ul zilnic ajung oricum.',
        'Silenzio spento: la fascia non ha durata. I push arrivano anche di notte.': 'Liniștea este oprită: intervalul nu are durată. Push-urile ajung și noaptea.',
        'Banner a tutto schermo e vibrazione per discesa, cambio, ritardo e corsa cancellata. Su iPhone vibrazione e notifiche in background dipendono dal sistema: il banner resta la garanzia quando l\'app è aperta.': 'Banner pe tot ecranul și vibrație pentru coborâre, schimbare, întârziere și cursă anulată. Pe iPhone vibrația și notificările în fundal depind de sistem: bannerul rămâne garanția când aplicația este deschisă.',
        'Banner e vibrazione restano finché non confermi. A schermo spento il sistema può sospendere la vibrazione: la notifica persistente resta, nei limiti del browser.': 'Bannerul și vibrația rămân până confirmi. Cu ecranul stins sistemul poate opri vibrația: notificarea persistentă rămâne, în limitele browserului.',
        'Su iPhone vibrazione e notifiche in background funzionano solo con l\'app aggiunta alla Home e aperta. Il banner resta la garanzia visiva; a schermo spento il sistema può sospendere la vibrazione.': 'Pe iPhone vibrația și notificările în fundal funcționează doar cu aplicația adăugată pe ecranul principal și deschisă. Bannerul rămâne garanția vizuală; cu ecranul stins sistemul poate opri vibrația.',
        'Nessun avviso ancora mostrato.': 'Nicio alertă afișată încă.',
        'Silenzia 15 minuti': 'Oprește 15 minute', 'Avvisi in pausa': 'Alerte în pauză',
        'Leggo lo stato del Worker…': 'Citesc starea Worker…',
        'Stato non disponibile: il Worker non risponde.': 'Stare indisponibilă: Worker nu răspunde.',
        'La sottoscrizione è scaduta: spegni e riaccendi il push.': 'Abonamentul a expirat: oprește și repornește push-ul.',
        'Il Worker ha ricevuto troppe prove ravvicinate: riprova tra un minuto.': 'Worker a primit prea multe teste apropiate: încearcă din nou într-un minut.',
        'Il Worker delle notifiche non è configurato.': 'Workerul notificărilor nu este configurat.',
        'Questo telefono non ha più una sottoscrizione: spegni e riaccendi il push.': 'Acest telefon nu mai are un abonament: oprește și repornește push-ul.',
        'Questo telefono non risulta iscritto: spegni e riaccendi il push.': 'Acest telefon nu pare abonat: oprește și repornește push-ul.',
        'nessun promemoria in coda': 'niciun memento în coadă',
        'nessuna notifica inviata finora': 'nicio notificare trimisă până acum',
        'I tasselli della mappa già visti restano sul telefono: non si riscaricano e la zona funziona senza rete.': 'Placile hărții deja văzute rămân pe telefon: nu se descarcă din nou și zona funcționează offline.',
        'La zona salvata si apre anche senza rete.': 'Zona salvată se deschide și offline.',
        'Controllo…': 'Verific…', 'Aggiornato': 'Actualizat', 'Già aggiornato': 'Deja actualizat',
        'Dati non validi': 'Date invalide', 'Rete non disponibile': 'Rețea indisponibilă',
        'Nessuna osservazione questa settimana: lo storico si riempie viaggiando.': 'Nicio observație săptămâna aceasta: istoricul se umple călătorind.',
        'mappa salvata': 'hartă salvată', 'senza mappa': 'fără hartă',
        'Da': 'De la', 'A': 'La',
        '· ore': '· ora', 'ore': 'ora',
        'Dati': 'Date', 'Apri tper.it': 'Deschide tper.it', 'Privacy': 'Confidențialitate',
        'Gli arrivi dei bus arrivano da HelloBus, il servizio TPER. LIVE = posizione reale del bus. ORARIO = orario programmato. Per i treni, dove la stazione è coperta, il ritardo arriva dal GTFS-RT nazionale Trenitalia pubblicato da BusOne; altrove resta l\'orario programmato.': 'Sosirile autobuzelor vin de la HelloBus, serviciul TPER. LIVE = poziția reală a autobuzului. ORARIO = ora programată. Pentru trenuri, unde stația este acoperită, întârzierea vine din GTFS-RT național Trenitalia publicat de BusOne; în rest rămâne ora programată.',
        'Fermate, zone e linee: open data TPER / Regione Emilia-Romagna (CC BY 3.0 IT). Orari bus: GTFS TPER. Orari treni: GTFS Trenitalia (CC BY 4.0), conversione deryclem/trenitalia-gtfs. Ritardi treni: GTFS-RT Trenitalia via BusOne, uso non commerciale con attribuzione. Percorsi a piedi: Valhalla (OpenStreetMap) tramite FOSSGIS.': 'Stații, zone și linii: date deschise TPER / Regiunea Emilia-Romagna (CC BY 3.0 IT). Orare autobuze: GTFS TPER. Orare trenuri: GTFS Trenitalia (CC BY 4.0), conversie deryclem/trenitalia-gtfs. Întârzieri trenuri: GTFS-RT Trenitalia via BusOne, uz necomercial cu atribuire. Trasee pe jos: Valhalla (OpenStreetMap) prin FOSSGIS.',
        'Treni coperti: Bologna C.le, Imola, Bologna–Pianoro, la S1 Bologna–Porretta e la S2A Bologna–Vignola.': 'Trenuri acoperite: Bologna C.le, Imola, Bologna–Pianoro, S1 Bologna–Porretta și S2A Bologna–Vignola.',
        'Nessun dato personale lascia il telefono: preferenze e percorsi recenti restano in localStorage, la posizione serve solo a trovare le fermate vicine e non viene salvata. Nessun tracciamento, nessuno cookie, nessuna statistica.': 'Nicio dată personală nu părăsește telefonul: preferințele și traseele recente rămân în localStorage, poziția servește doar la găsirea stațiilor apropiate și nu este salvată. Fără urmărire, fără cookie-uri, fără statistici.',
        'Informativa privacy': 'Politica de confidențialitate', 'Termini': 'Termeni', 'Cookie': 'Cookie-uri',
        'Note legali': 'Note legale', 'Cancella tutti i dati': 'Șterge toate datele',
        'App non ufficiale': 'Aplicație neoficială',
        ': non è realizzata, approvata né supportata da TPER, e non è l\'app del servizio pubblico. Orari e prezzi possono essere imprecisi: per decisioni importanti verifica sempre su': ': nu este realizată, aprobată sau susținută de TPER și nu este aplicația serviciului public. Orarele și prețurile pot fi inexacte: pentru decizii importante verifică întotdeauna pe'
      },
      modelli: [
        modelloOstacolo('ro'),
        [/^Segui bus (.+)$/, 'Urmărește autobuzul $1'],
        [/^Prossima fermata: (.+)$/, 'Următoarea stație: $1'],
        [/^Scendi a: (.+)$/, 'Cobori la: $1'],
        [/^Scendi alla prossima: (.+)$/, 'Coboară la următoarea stație: $1'],
        [/^(\d{2}:\d{2}) · tra (\d+) min$/, '$1 · în $2 min'],
        [/^(\d{2}:\d{2}) · in arrivo$/, '$1 · în curând'],
        [/^Partenza (Oggi|Domani) (\d{2}:\d{2})$/, function (t, g, o) { return 'Plecare ' + (g === 'Oggi' ? 'Astăzi' : 'Mâine') + ' ' + o; }],
        [/^diretto · arrivo (\d{2}:\d{2})$/, 'direct · sosire $1'],
        [/\ba piedi (\d+) min\b/g, '$1 min pe jos'],
        [/\b(\d+) min a piedi\b/g, '$1 min pe jos'],
        [/^Orari della linea (.+)$/, 'Orarul liniei $1'],
        [/^Linea (.+) · (.+) · come è il bus\?$/, 'Linia $1 · $2 · cum este autobuzul?'],
        [/^Affollamento segnalato: linea (.+) · (.+) \((\d+) conferme\)$/, 'Aglomerare semnalată: linia $1 · $2 ($3 confirmări)'],
        [/^Affollamento confermato · linea (.+): (.+) \((\d+) conferme\)$/, 'Aglomerare confirmată · linia $1: $2 ($3 confirmări)'],
        [/^L\'ascensore di (.+) funzionava\?$/, 'Liftul din $1 funcționa?'],
        [/^Il bus della linea (.+) era pieno\?$/, 'Autobuzul liniei $1 era plin?'],
        [/^Cerco un percorso step-free da (.+) a (.+)$/, 'Caut un traseu fără bariere de la $1 la $2'],
        [/^Ostacolo sul percorso · (.+)$/, 'Obstacol pe traseu · $1'],
        [/^Accessibilità · (.+)$/, 'Accesibilitate · $1'],
        [/\bqualche ritardo\b/g, 'ușoare întârzieri'],
        [/^Orario previsto: (\d{2}:\d{2}) da (.+)$/, 'Oră estimată: $1 de la $2'],
        [/^(\d{2}:\d{2}) da (.+)$/, '$1 de la $2'],
        [/^da (.+)$/, 'de la $1'],
        [/· stima/g, '· estimare'],
        [/\ba (\d+) m\b/g, 'la $1 m'],
        [/\ba ([\d,]+) km\b/g, 'la $1 km'],
        [/\b(\d+) fermate\b/g, '$1 stații'],
        [/· conf\. (\d+)%/g, '· încredere $1%'],
        [/· età (\d+) s/g, '· vechime $1 s'],
        [/\b(\d+) min di ritardo\b/g, '$1 min întârziere'],
        [/\bpedana non dichiarata\b/g, 'rampă nedeclarată'],
        [/^Ogni giorno feriale alle (.+), dal lunedì al venerdì, il prossimo bus da (.+)\.$/, 'În fiecare zi lucrătoare la $1, de luni până vineri, următorul autobuz de la $2.'],
        [/^(\d+) avvisi · (\d+) confermati(?: · (\d+) corretti, (\d+) errati)?$/, function (t, a, b, c, d) { return a + ' alerte · ' + b + ' confirmate' + (c || d ? ' · ' + c + ' corecte, ' + d + ' greșite' : ''); }],
        [/^tra (\d+)s$/, 'în $1 s'],
        [/(\d+) promemoria in coda/g, '$1 memento-uri în coadă'],
        [/(\d+) consegnate/g, '$1 livrate'],
        [/ultima notifica (\d{2})\/(\d{2})\/(\d{4}) alle (\d{2}:\d{2})/g, 'ultima notificare $1/$2/$3 la $4'],
        [/ultima notificare (\d{2})\/(\d{2})\/(\d{4}) la (\d{2}:\d{2})/g, 'ultima notificare $1/$2/$3 la $4'],
        [/^(\d+) osservazioni · (\d+) in orario · mediana ([+−])(\d+) s$/, '$1 observații · $2 la timp · mediană $3$4 s'],
        [/^(\d+) corse · mediana ([+−])(\d+) min$/, '$1 curse · mediană $2$3 min'],
        [/^I push automatici tacciono dalle (.+)\. L\'ultima corsa e il promemoria feriale arrivano lo stesso\.$/, 'Notificările push automate tac de la $1. Ultimul autobuz și memento-ul zilnic ajung oricum.'],
        [/(\d+) file della mappa sul telefono(?: · ([\d.,]+) MB)?/g, function (t, n, mb) { return n + ' fișiere de hartă pe telefon' + (mb ? ' · ' + mb + ' MB' : ''); }],
        [/^Fermate aggiornate al (.+)\. Prezzi indicativi: verifica su tper\.it\.$/, 'Stații actualizate la $1. Prețuri orientative: verifică pe tper.it.'],
        [/^ore (\d{2}:\d{2})$/, 'ora $1'],
        [/· ore (\d{2}:\d{2})/g, '· ora $1']
      ]
    },
    ur: {
      diz: {
        'Dettagli del mezzo': 'بس کی تفصیلات', 'Matricola': 'فلیٹ نمبر', 'Modello': 'ماڈل',
        'Alimentazione': 'توانائی کا ذریعہ', 'Lunghezza': 'لمبائی', 'Modello non disponibile': 'ماڈل دستیاب نہیں',
        'Altro operatore': 'دوسرا آپریٹر', 'Foto non disponibile': 'تصویر دستیاب نہیں',
        'Dati e foto: TPLItalia': 'ڈیٹا اور تصاویر: TPLItalia', 'Chiudi il dettaglio del mezzo': 'بس کی تفصیلات بند کریں',
        'Dati e foto del parco mezzi:': 'بیڑے کا ڈیٹا اور تصاویر:', '(censimento TPER Bologna).': '(TPER بولونیا فہرست).',
        'Idrogeno': 'ہائیڈروجن', 'Elettrico': 'برقی', 'Filobus': 'ٹرالی بس', 'Ibrido': 'ہائبرڈ',
        'Metano': 'میٹین', 'LNG': 'LNG', 'Diesel': 'ڈیزل',
        'Filobus / Elettrico': 'ٹرالی بس / برقی', 'Metano (CNG)': 'میٹین (CNG)',
        'Metano Liquido (LNG)': 'مائع میٹین (LNG)', 'Minibus': 'منی بس',
        'Autobus 12m': '12 میٹر بس', 'Autosnodato 18m': '18 میٹر جوڑ دار بس',
        'Filosnodato 18m': '18 میٹر جوڑ دار ٹرالی بس',
        'Segui questo bus': 'اس بس کی پیروی کریں', 'Cerco il bus…': 'بس ڈھونڈ رہا ہوں…',
        'Cambia fermata': 'اسٹاپ بدلیں', 'Chiudi il seguito del bus': 'بس کی پیروی بند کریں',
        'Scendi alla prossima': 'اگلے اسٹاپ پر اتریں', 'Scendi a:': 'اترنے کا اسٹاپ:',
        'Nessun bus live da seguire su questa corsa': 'اس سفر میں پیروی کے لیے کوئی لائیو بس نہیں',
        'Il bus seguito non è più in servizio': 'پیروی کی گئی بس اب سروس میں نہیں',
        'Posizioni live dei bus non disponibili': 'بسوں کی لائیو پوزیشن دستیاب نہیں',
        'Posizione GPS non disponibile: uso gli orari BusOne.': 'GPS پوزیشن دستیاب نہیں: BusOne اوقات استعمال کر رہا ہوں۔',
        'Il bus ha superato la fermata scelta.': 'بس منتخب اسٹاپ سے گزر گئی۔',
        'Impostazioni': 'ترتیبات', 'Indietro': 'واپس', 'Avanti': 'آگے', 'Inizia': 'شروع کریں',
        'Inizia subito': 'ابھی شروع کریں', 'Chiudi': 'بند کریں', 'Apri': 'کھولیں', 'Elimina': 'حذف کریں',
        'Salva': 'محفوظ کریں', 'Cerca': 'تلاش کریں', 'Partenza': 'روانگی', 'Arrivo': 'آمد',
        'Destinazione': 'منزل', 'Fermata': 'اسٹاپ', 'Fermate': 'اسٹاپس', 'Fermate vicine': 'قریبی اسٹاپس',
        'Linea': 'لائن', 'Linee': 'لائنیں', 'Orari': 'اوقات', 'Mappa': 'نقشہ', 'Tempo reale': 'حقیقی وقت',
        'Accessibilità': 'رسائی', 'Accessibilità del percorso': 'راستے کی رسائی',
        'Avvia': 'شروع کریں', 'Dettagli': 'تفصیلات', 'Condividi': 'شیئر کریں', 'Quando': 'کب', 'Adesso': 'ابھی',
        'Cerca alternativa accessibile': 'قابل رسائی متبادل تلاش کریں',
        'Alternativa accessibile': 'قابل رسائی متبادل',
        'Usa questa alternativa': 'یہ متبادل استعمال کریں',
        'Salita · fermata più vicina a te': 'سوار ہونا · آپ کے قریب ترین اسٹاپ',
        'Discesa · fermata più vicina alla destinazione': 'اترنا · منزل کے قریب ترین اسٹاپ',
        'Fermate step-free più vicine dalla tua posizione e vicino alla destinazione.':
          'آپ کی جگہ اور منزل کے قریب ترین بغیر رکاوٹ اسٹاپس۔',
        'Salva per offline': 'آف لائن محفوظ کریں',
        'Preferenze bici': 'سائیکل ترجیحات',
        'Evita scalini e gradini': 'سیڑھیوں سے بچیں',
        'Evita sanpietrini e strade rovinate': 'پتھروں اور خراب سڑکوں سے بچیں',
        'Preferisci piste e strade tranquille': 'سائیکل لین اور پرسکون سڑکوں کو ترجیح دیں',
        'Viaggi offline': 'آف لائن سفر',
        'Nessun viaggio salvato. Apri un percorso e tocca «Salva per offline».':
          'کوئی سفر محفوظ نہیں۔ راستہ کھولیں اور «آف لائن محفوظ کریں» دبائیں۔',
        'Segnala ostacolo': 'رکاوٹ کی اطلاع دیں', 'Segnala un ostacolo': 'رکاوٹ کی اطلاع دیں',
        'Nota facoltativa (es. lato strada)': 'اختیاری نوٹ (مثلاً سڑک کا رخ)',
        'Nota facoltativa': 'اختیاری نوٹ', 'Conferma': 'تصدیق کریں',
        'Posti liberi': 'خالی نشستیں', 'In piedi': 'کھڑے ہوئے', 'Pieno': 'بھرا ہوا',
        'Affollamento': 'رش', 'Affollamento segnalato': 'رش کی اطلاع دی گئی',
        'Marciapiede bloccato': 'فٹ پاتھ بند', 'Ascensore guasto': 'لفٹ خراب',
        'Rampa mancante': 'ریمپ غائب', 'Lavori sul marciapiede': 'فٹ پاتھ پر تعمیراتی کام',
        'Ostacolo sul percorso': 'راستے میں رکاوٹ', 'Ostacolo': 'رکاوٹ',
        'Com\'è andato il viaggio?': 'سفر کیسا رہا؟',
        'Sì': 'ہاں', 'No': 'نہیں', 'Non usato': 'استعمال نہیں کیا',
        'Grazie per il feedback': 'رائے کا شکریہ',
        'Ascensore segnalato guasto': 'لفٹ خراب ہونے کی اطلاع دی گئی',
        'Ascensore segnalato funzionante': 'لفٹ چلنے کی اطلاع دی گئی',
        'Segnalazione registrata: serve un\'altra conferma': 'اطلاع درج ہو گئی: ایک اور تصدیق درکار ہے',
        'Trova il tuo percorso': 'اپنا راستہ تلاش کریں', 'Dove vai?': 'کہاں جانا ہے؟',
        'Cerca fermata o luogo': 'اسٹاپ یا جگہ تلاش کریں', 'Cerca linea': 'لائن تلاش کریں',
        'Azzera': 'صاف کریں', 'Chiudi ricerca': 'تلاش بند کریں', 'Nessun risultato': 'کوئی نتیجہ نہیں',
        'Le mie linee': 'میری لائنیں', 'Preferiti': 'پسندیدہ', 'Casa': 'گھر', 'Lavoro': 'کام',
        'Menu': 'مینو', 'La mia posizione': 'میری جگہ', 'Modifica': 'ترمیم',
        'Privacy e note legali': 'رازداری اور قانونی نوٹس',
        'Recenti': 'حالیہ', 'Vicine': 'قریبی', 'Vedi tutte': 'سب دیکھیں', 'Attiva il GPS': 'GPS چالو کریں',
        'Indicazioni': 'ہدایات', 'Tutte': 'تمام', 'In area': 'علاقے میں', 'Ovunque': 'ہر جگہ',
        'Oggi': 'آج', 'Domani': 'کل', 'Consigliata': 'تجویز کردہ',
        'Orario previsto:': 'متوقع وقت:', 'Anche orario previsto:': 'مزید متوقع وقت:',
        'Tutte le soluzioni': 'تمام حل', 'A piedi': 'پیدل', 'In bici': 'سائیکل سے',
        'Compra biglietto': 'ٹکٹ خریدیں', 'Salva come viaggio feriale': 'ہفتہ وار سفر کے طور پر محفوظ کریں',
        'Biglietti': 'ٹکٹیں', 'Biglietto urbano': 'شہری ٹکٹ',
        'Rivendite TPER vicine': 'TPER ٹکٹ فروخت گاہیں قریبی', 'Rivendite sulla mappa': 'نقشے پر ٹکٹ فروخت گاہیں',
        'Ostacolo segnalato': 'رکاوٹ کی اطلاع دی گئی', 'Scegli una data': 'تاریخ منتخب کریں',
        'Fermata non trovata: il link non è valido': 'اسٹاپ نہیں ملا: لنک درست نہیں ہے',
        'Partenza e destinazione coincidono: scegli due luoghi diversi.': 'روانگی اور منزل ایک ہی ہیں: دو مختلف مقامات منتخب کریں۔',
        'Ricerca di luoghi e indirizzi non disponibile: le fermate qui sopra funzionano lo stesso.': 'مقامات اور پتوں کی تلاش دستیاب نہیں: اوپر کے اسٹاپس پھر بھی کام کرتے ہیں۔',
        'Nessun risultato per “': 'کوئی نتیجہ نہیں: “', '”. Prova con:': '”۔ یہ آزمائیں:',
        'fino alle': 'تک وقت', 'conferme': 'تصدیقیں',
        'La pedana è del mezzo, non della fermata: «non dichiarata» non significa assente.': 'ریمپ گاڑی کا حصہ ہے، اسٹاپ کا نہیں: «اعلان نہیں» کا مطلب غائب نہیں۔',
        'Notifiche': 'اطلاعات', 'Notifiche e promemoria': 'اطلاعات اور یاد دہانیاں',
        'Torna al menu': 'مینو پر واپس', 'Chiudi le impostazioni': 'ترتیبات بند کریں',
        'Notifiche ad app chiusa': 'ایپ بند ہونے پر اطلاعات',
        'Invia una notifica di prova': 'آزمائشی اطلاع بھیجیں', 'Prova': 'آزمائیں',
        'Avvisi di ritardo': 'تاخیر کے انتباہات',
        'Un avviso quando il bus è in ritardo di almeno 2 minuti.': 'جب بس کم از کم 2 منٹ تاخیر سے ہو تو اطلاع۔',
        'Silenzio dei push': 'پش خاموشی', 'Inizio del silenzio dei push': 'پش خاموشی کا آغاز',
        'Fine del silenzio dei push': 'پش خاموشی کا اختتام',
        'Ogni giorno feriale': 'ہر کاروباری دن', 'Ora del promemoria feriale': 'کاروباری دن کی یاد دہانی کا وقت',
        'Preferito da cui parte il promemoria': 'پسندیدہ جس سے یاد دہانی شروع ہوتی ہے',
        'Viaggio': 'سفر', 'Abbonamento urbano': 'شہری پاس',
        'Mostra i confini delle zone': 'زون کی حدود دکھائیں',
        'Bus in tempo reale sulla mappa': 'نقشے پر حقیقی وقت میں بسیں',
        'Cantieri sulla mappa': 'نقشے پر تعمیراتی کام',
        'Schermo acceso sugli orari': 'اوقات پر اسکرین روشن رکھیں',
        'Evita fermate non accessibili': 'ناقابل رسائی اسٹاپس سے بچیں',
        'Voce durante la navigazione': 'نیویگیشن کے دوران آواز',
        'Avvisi visivi e vibrazione': 'بصری انتباہات اور کمپن', 'Prova un avviso': 'انتباہ آزمائیں',
        'Banner + vibrazione': 'بینر + کمپن', 'Solo sul telefono': 'صرف فون پر',
        'Aspetto': 'ظاہری شکل', 'Dimensione testo': 'متن کا سائز', 'Dimensione del testo': 'متن کا سائز',
        'Normale': 'عام', 'Grande': 'بڑا', 'Molto grande': 'بہت بڑا',
        'Esempio: la prossima corsa passa tra 4 minuti.': 'مثال: اگلی بس 4 منٹ میں آئے گی۔',
        'Tema scuro': 'گہرا تھیم', 'Alto contrasto': 'زیادہ کنٹراسٹ',
        'Caratteri leggibili': 'پڑھنے کے قابل حروف', 'Modalità semplice': 'سادہ موڈ',
        'Disattiva la vista 3D': '3D منظر بند کریں', 'Attiva la vista 3D': '3D منظر آن کریں',
        'Vista 3D': '3D منظر', 'Legenda della mappa': 'نقشے کی علامتوں کی فہرست',
        'Legenda dei simboli sulla mappa': 'نقشے پر علامات کی فہرست',
        'Fermata bus': 'بس اسٹاپ', 'Fermata treno': 'ٹرین اسٹاپ', 'Fermata scelta': 'منتخب اسٹاپ',
        'La tua posizione': 'آپ کی جگہ', 'Cantiere stradale': 'سڑک پر تعمیراتی کام',
        'Rivendita TPER': 'TPER فروخت گاہ', 'Mappa offline': 'آف لائن نقشہ',
        'Salva l\'area visibile': 'نظر آنے والا علاقہ محفوظ کریں',
        'Altre zone offline': 'دیگر آف لائن علاقے', 'Zona di casa': 'گھر کا علاقہ',
        'Corridoio dei viaggi': 'سفری راہداری', 'Svuota la mappa': 'نقشہ خالی کریں',
        'Servizio': 'سروس', 'Aggiorna dati': 'ڈیٹا اپ ڈیٹ کریں', 'Stato del servizio': 'سروس کی حالت',
        'Notizie TPER': 'TPER خبریں', 'Deviazioni': 'تبدیلیاں', 'I tuoi dati': 'آپ کا ڈیٹا',
        'Cosa sa l\'app di te': 'ایپ آپ کے بارے میں کیا جانتی ہے',
        'Esporta i miei dati': 'میرا ڈیٹا برآمد کریں', 'Importa un backup': 'بیک اپ درآمد کریں',
        'App': 'ایپ', 'Aggiorna app': 'ایپ اپ ڈیٹ کریں', 'Installa app': 'ایپ انسٹال کریں',
        'Rifai la configurazione iniziale': 'ابتدائی ترتیب دوبارہ کریں',
        'Riapri il percorso guidato per vista, voce, accessibilità e concentrazione.': 'بصارت، آواز، رسائی اور توجہ کے لیے رہنمائی دوبارہ کھولیں۔',
        'Segnala un errore': 'غلطی کی اطلاع دیں', 'Domande frequenti': 'عام سوالات',
        'Chiama il 112': '112 پر کال کریں', 'Informazioni e fonti dati': 'معلومات اور ڈیٹا کے ذرائع',
        'Attiva': 'آن کریں', 'Attive': 'آن', 'Bloccate': 'بلاک', 'Non supportate': 'غیر معاون',
        'Un promemoria al giorno, dal lunedì al venerdì, dal preferito scelto.': 'روزانہ ایک یاد دہانی، پیر تا جمعہ، منتخب پسندیدہ سے۔',
        'Nessun viaggio salvato: calcola la tratta Casa → Lavoro e tocca «Salva come viaggio feriale» nel riepilogo.': 'کوئی سفر محفوظ نہیں: گھر → کام کا راستہ نکالیں اور خلاصے میں «ہفتہ وار سفر کے طور پر محفوظ کریں» دبائیں۔',
        'Imposta prima un preferito: il promemoria parte da lì.': 'پہلے ایک پسندیدہ مقرر کریں: یاد دہانی وہیں سے شروع ہوتی ہے۔',
        'I push automatici tacciono dalle 23:00 alle 06:00. L\'ultima corsa e il promemoria feriale arrivano lo stesso.': 'خودکار پش 23:00 سے 06:00 تک خاموش رہتے ہیں۔ آخری بس اور کاروباری دن کی یاد دہانی پھر بھی آتی ہے۔',
        'Silenzio spento: la fascia non ha durata. I push arrivano anche di notte.': 'خاموشی بند ہے: مدت نہیں۔ پش رات میں بھی آتے ہیں۔',
        'Banner a tutto schermo e vibrazione per discesa, cambio, ritardo e corsa cancellata. Su iPhone vibrazione e notifiche in background dipendono dal sistema: il banner resta la garanzia quando l\'app è aperta.': 'اترنے، تبدیلی، تاخیر اور منسوخ سفر کے لیے پوری اسکرین بینر اور کمپن۔ iPhone پر کمپن اور بیک گراؤنڈ اطلاعات سسٹم پر منحصر ہیں: ایپ کھلی ہو تو بینر ضمانت ہے۔',
        'Banner e vibrazione restano finché non confermi. A schermo spento il sistema può sospendere la vibrazione: la notifica persistente resta, nei limiti del browser.': 'بینر اور کمپن تصدیق تک رہتے ہیں۔ اسکرین بند ہو تو سسٹم کمپن روک سکتا ہے: مستقل اطلاع براؤزر کی حد تک رہتی ہے۔',
        'Su iPhone vibrazione e notifiche in background funzionano solo con l\'app aggiunta alla Home e aperta. Il banner resta la garanzia visiva; a schermo spento il sistema può sospendere la vibrazione.': 'iPhone پر کمپن اور بیک گراؤنڈ اطلاعات صرف ہوم اسکرین پر شامل اور کھلی ایپ کے ساتھ کام کرتی ہیں۔ بینر بصری ضمانت رہتا ہے؛ اسکرین بند ہو تو سسٹم کمپن روک سکتا ہے۔',
        'Nessun avviso ancora mostrato.': 'ابھی کوئی انتباہ نہیں دکھایا گیا۔',
        'Silenzia 15 minuti': '15 منٹ کے لیے خاموش کریں', 'Avvisi in pausa': 'انتباہات وقفے پر',
        'Leggo lo stato del Worker…': 'Worker کی حالت پڑھ رہا ہوں…',
        'Stato non disponibile: il Worker non risponde.': 'حالت دستیاب نہیں: Worker جواب نہیں دے رہا۔',
        'La sottoscrizione è scaduta: spegni e riaccendi il push.': 'سبسکرپشن ختم ہو گئی: پش بند کر کے دوبارہ آن کریں۔',
        'Il Worker ha ricevuto troppe prove ravvicinate: riprova tra un minuto.': 'Worker کو بہت قریبی ٹیسٹ ملے: ایک منٹ بعد دوبارہ کوشش کریں۔',
        'Il Worker delle notifiche non è configurato.': 'اطلاعات کا Worker کنفیگر نہیں ہے۔',
        'Questo telefono non ha più una sottoscrizione: spegni e riaccendi il push.': 'اس فون پر سبسکرپشن نہیں رہی: پش بند کر کے دوبارہ آن کریں۔',
        'Questo telefono non risulta iscritto: spegni e riaccendi il push.': 'یہ فون رجسٹرڈ نہیں: پش بند کر کے دوبارہ آن کریں۔',
        'nessun promemoria in coda': 'قطار میں کوئی یاد دہانی نہیں',
        'nessuna notifica inviata finora': 'ابھی تک کوئی اطلاع نہیں بھیجی گئی',
        'I tasselli della mappa già visti restano sul telefono: non si riscaricano e la zona funziona senza rete.': 'دیکھے گئے نقشے کے ٹائل فون پر رہتے ہیں: دوبارہ ڈاؤن لوڈ نہیں ہوتے اور علاقہ آف لائن کام کرتا ہے۔',
        'La zona salvata si apre anche senza rete.': 'محفوظ علاقہ آف لائن بھی کھلتا ہے۔',
        'Controllo…': 'جانچ…', 'Aggiornato': 'اپ ڈیٹ شدہ', 'Già aggiornato': 'پہلے ہی اپ ڈیٹ',
        'Dati non validi': 'ڈیٹا درست نہیں', 'Rete non disponibile': 'نیٹ ورک دستیاب نہیں',
        'Nessuna osservazione questa settimana: lo storico si riempie viaggiando.': 'اس ہفتے کوئی مشاہدہ نہیں: تاریخ سفر سے بھرتی ہے۔',
        'mappa salvata': 'نقشہ محفوظ', 'senza mappa': 'نقشے کے بغیر',
        'Da': 'سے', 'A': 'تک',
        '· ore': '· وقت', 'ore': 'وقت',
        'Dati': 'ڈیٹا', 'Apri tper.it': 'tper.it کھولیں', 'Privacy': 'رازداری',
        'Gli arrivi dei bus arrivano da HelloBus, il servizio TPER. LIVE = posizione reale del bus. ORARIO = orario programmato. Per i treni, dove la stazione è coperta, il ritardo arriva dal GTFS-RT nazionale Trenitalia pubblicato da BusOne; altrove resta l\'orario programmato.': 'بسوں کے آنے کا وقت HelloBus سے آتا ہے، جو TPER سروس ہے۔ LIVE = بس کی اصل جگہ۔ ORARIO = مقررہ وقت۔ ٹرینوں کے لیے، جہاں اسٹیشن کوریج ہے، تاخیر BusOne کے شائع کردہ قومی Trenitalia GTFS-RT سے آتی ہے؛ باقی جگہ مقررہ وقت رہتا ہے۔',
        'Fermate, zone e linee: open data TPER / Regione Emilia-Romagna (CC BY 3.0 IT). Orari bus: GTFS TPER. Orari treni: GTFS Trenitalia (CC BY 4.0), conversione deryclem/trenitalia-gtfs. Ritardi treni: GTFS-RT Trenitalia via BusOne, uso non commerciale con attribuzione. Percorsi a piedi: Valhalla (OpenStreetMap) tramite FOSSGIS.': 'اسٹاپس، زون اور لائنیں: TPER / Emilia-Romagna علاقے کا کھلا ڈیٹا (CC BY 3.0 IT)۔ بس اوقات: GTFS TPER۔ ٹرین اوقات: GTFS Trenitalia (CC BY 4.0)، تبدیلی deryclem/trenitalia-gtfs۔ ٹرین تاخیر: GTFS-RT Trenitalia بذریعہ BusOne، غیر تجارتی استعمال مع انتساب۔ پیدل راستے: Valhalla (OpenStreetMap) بذریعہ FOSSGIS۔',
        'Treni coperti: Bologna C.le, Imola, Bologna–Pianoro, la S1 Bologna–Porretta e la S2A Bologna–Vignola.': 'شامل ٹرینیں: Bologna C.le، Imola، Bologna–Pianoro، S1 Bologna–Porretta اور S2A Bologna–Vignola۔',
        'Nessun dato personale lascia il telefono: preferenze e percorsi recenti restano in localStorage, la posizione serve solo a trovare le fermate vicine e non viene salvata. Nessun tracciamento, nessuno cookie, nessuna statistica.': 'کوئی ذاتی ڈیٹا فون سے باہر نہیں جاتا: ترجیحات اور حالیہ راستے localStorage میں رہتے ہیں، جگہ صرف قریبی اسٹاپس ڈھونڈنے کے لیے استعمال ہوتی ہے اور محفوظ نہیں ہوتی۔ کوئی ٹریکنگ، کوکیز یا اعداد و شمار نہیں۔',
        'Informativa privacy': 'رازداری کی پالیسی', 'Termini': 'شرائط', 'Cookie': 'کوکیز',
        'Note legali': 'قانونی نوٹس', 'Cancella tutti i dati': 'سارا ڈیٹا حذف کریں',
        'App non ufficiale': 'غیر سرکاری ایپ',
        ': non è realizzata, approvata né supportata da TPER, e non è l\'app del servizio pubblico. Orari e prezzi possono essere imprecisi: per decisioni importanti verifica sempre su': ': یہ TPER نے نہیں بنائی، منظور کی نہیں اور نہ اس کی معاونت کرتی ہے، اور یہ عوامی سروس کی ایپ نہیں ہے۔ اوقات اور قیمتیں غلط ہو سکتی ہیں: اہم فیصلوں کے لیے ہمیشہ یہاں تصدیق کریں'
      },
      modelli: [
        modelloOstacolo('ur'),
        [/^Segui bus (.+)$/, 'بس $1 کی پیروی کریں'],
        [/^Prossima fermata: (.+)$/, 'اگلا اسٹاپ: $1'],
        [/^Scendi a: (.+)$/, 'اترنے کا اسٹاپ: $1'],
        [/^Scendi alla prossima: (.+)$/, 'اگلے اسٹاپ پر اتریں: $1'],
        [/^(\d{2}:\d{2}) · tra (\d+) min$/, '$1 · $2 منٹ میں'],
        [/^(\d{2}:\d{2}) · in arrivo$/, '$1 · راستے میں'],
        [/^Partenza (Oggi|Domani) (\d{2}:\d{2})$/, function (t, g, o) { return 'روانگی ' + (g === 'Oggi' ? 'آج' : 'کل') + ' ' + o; }],
        [/^diretto · arrivo (\d{2}:\d{2})$/, 'براہ راست · آمد $1'],
        [/\ba piedi (\d+) min\b/g, '$1 منٹ پیدل'],
        [/\b(\d+) min a piedi\b/g, '$1 منٹ پیدل'],
        [/^Orari della linea (.+)$/, 'لائن $1 کے اوقات'],
        [/^Linea (.+) · (.+) · come è il bus\?$/, 'لائن $1 · $2 · بس کیسی ہے؟'],
        [/^Affollamento segnalato: linea (.+) · (.+) \((\d+) conferme\)$/, 'رش کی اطلاع: لائن $1 · $2 ($3 تصدیقیں)'],
        [/^Affollamento confermato · linea (.+): (.+) \((\d+) conferme\)$/, 'تصدیق شدہ رش · لائن $1: $2 ($3 تصدیقیں)'],
        [/^L\'ascensore di (.+) funzionava\?$/, 'کیا $1 کی لفٹ چل رہی تھی؟'],
        [/^Il bus della linea (.+) era pieno\?$/, 'کیا لائن $1 کی بس بھری ہوئی تھی؟'],
        [/^Cerco un percorso step-free da (.+) a (.+)$/, '$1 سے $2 تک بغیر رکاوٹ راستہ تلاش کر رہا ہوں'],
        [/^Ostacolo sul percorso · (.+)$/, 'راستے میں رکاوٹ · $1'],
        [/^Accessibilità · (.+)$/, 'رسائی · $1'],
        [/\bqualche ritardo\b/g, 'کچھ تاخیر'],
        [/^Orario previsto: (\d{2}:\d{2}) da (.+)$/, 'متوقع وقت: $1 سے $2'],
        [/^(\d{2}:\d{2}) da (.+)$/, '$1 سے $2'],
        [/^da (.+)$/, 'سے $1'],
        [/· stima/g, '· تخمینہ'],
        [/\ba (\d+) m\b/g, '$1 میٹر'],
        [/\ba ([\d,]+) km\b/g, '$1 کلومیٹر'],
        [/\b(\d+) fermate\b/g, '$1 اسٹاپس'],
        [/· conf\. (\d+)%/g, '· اعتماد $1%'],
        [/· età (\d+) s/g, '· تاخیر $1 سیکنڈ'],
        [/\b(\d+) min di ritardo\b/g, '$1 منٹ تاخیر'],
        [/\bpedana non dichiarata\b/g, 'ریمپ کا اعلان نہیں'],
        [/^Ogni giorno feriale alle (.+), dal lunedì al venerdì, il prossimo bus da (.+)\.$/, 'ہر کاروباری دن $1 پر، پیر تا جمعہ، اگلی بس $2 سے۔'],
        [/^(\d+) avvisi · (\d+) confermati(?: · (\d+) corretti, (\d+) errati)?$/, function (t, a, b, c, d) { return a + ' انتباہات · ' + b + ' تصدیق شدہ' + (c || d ? ' · ' + c + ' درست، ' + d + ' غلط' : ''); }],
        [/^tra (\d+)s$/, '$1 سیکنڈ میں'],
        [/(\d+) promemoria in coda/g, 'قطار میں $1 یاد دہانیاں'],
        [/(\d+) consegnate/g, '$1 پہنچ گئیں'],
        [/ultima notifica (\d{2})\/(\d{2})\/(\d{4}) alle (\d{2}:\d{2})/g, 'آخری اطلاع $1/$2/$3 بمقام $4'],
        [/^(\d+) osservazioni · (\d+) in orario · mediana ([+−])(\d+) s$/, '$1 مشاہدات · $2 وقت پر · وسطانیہ $3$4 سیکنڈ'],
        [/^(\d+) corse · mediana ([+−])(\d+) min$/, '$1 رنز · وسطانیہ $2$3 منٹ'],
        [/^I push automatici tacciono dalle (.+)\. L\'ultima corsa e il promemoria feriale arrivano lo stesso\.$/, 'خودکار پش $1 سے خاموش رہتے ہیں۔ آخری بس اور کاروباری دن کی یاد دہانی پھر بھی آتی ہے۔'],
        [/(\d+) file della mappa sul telefono(?: · ([\d.,]+) MB)?/g, function (t, n, mb) { return 'فون پر ' + n + ' نقشہ فائلیں' + (mb ? ' · ' + mb + ' MB' : ''); }],
        [/^Fermate aggiornate al (.+)\. Prezzi indicativi: verifica su tper\.it\.$/, 'اسٹاپس $1 تک اپ ڈیٹ۔ قیمتیں تخمینی: tper.it پر تصدیق کریں۔'],
        [/^ore (\d{2}:\d{2})$/, 'وقت $1'],
        [/· ore (\d{2}:\d{2})/g, '· وقت $1']
      ]
    },
    zh: {
      diz: {
        'Dettagli del mezzo': '车辆详情', 'Matricola': '车辆编号', 'Modello': '型号',
        'Alimentazione': '动力类型', 'Lunghezza': '长度', 'Modello non disponibile': '型号不可用',
        'Altro operatore': '其他运营商', 'Foto non disponibile': '照片不可用',
        'Dati e foto: TPLItalia': '数据和照片：TPLItalia', 'Chiudi il dettaglio del mezzo': '关闭车辆详情',
        'Dati e foto del parco mezzi:': '车队数据和照片：', '(censimento TPER Bologna).': '（TPER 博洛尼亚车辆清单）。',
        'Idrogeno': '氢能', 'Elettrico': '纯电动', 'Filobus': '无轨电车', 'Ibrido': '混合动力',
        'Metano': '天然气', 'LNG': 'LNG', 'Diesel': '柴油',
        'Filobus / Elettrico': '无轨电车 / 电动', 'Metano (CNG)': '天然气 (CNG)',
        'Metano Liquido (LNG)': '液化天然气 (LNG)', 'Minibus': '小巴',
        'Autobus 12m': '12 米公交车', 'Autosnodato 18m': '18 米铰接公交车',
        'Filosnodato 18m': '18 米铰接无轨电车',
        'Segui questo bus': '跟随这辆公交', 'Cerco il bus…': '正在查找公交…',
        'Cambia fermata': '更换车站', 'Chiudi il seguito del bus': '关闭公交跟随',
        'Scendi alla prossima': '下一站下车', 'Scendi a:': '下车车站：',
        'Nessun bus live da seguire su questa corsa': '该班次没有可跟随的实时公交',
        'Il bus seguito non è più in servizio': '跟随的公交已停止运营',
        'Posizioni live dei bus non disponibili': '实时公交位置不可用',
        'Posizione GPS non disponibile: uso gli orari BusOne.': 'GPS 不可用：使用 BusOne 时刻表。',
        'Il bus ha superato la fermata scelta.': '公交已驶过所选车站。',
        'Impostazioni': '设置', 'Indietro': '返回', 'Avanti': '下一步', 'Inizia': '开始',
        'Inizia subito': '立即开始', 'Chiudi': '关闭', 'Apri': '打开', 'Elimina': '删除',
        'Salva': '保存', 'Cerca': '搜索', 'Partenza': '出发', 'Arrivo': '到达',
        'Destinazione': '目的地', 'Fermata': '车站', 'Fermate': '车站', 'Fermate vicine': '附近车站',
        'Linea': '线路', 'Linee': '线路', 'Orari': '时刻表', 'Mappa': '地图', 'Tempo reale': '实时',
        'Accessibilità': '无障碍', 'Accessibilità del percorso': '路线无障碍',
        'Avvia': '开始', 'Dettagli': '详情', 'Condividi': '分享', 'Quando': '时间', 'Adesso': '现在',
        'Cerca alternativa accessibile': '查找无障碍替代路线',
        'Alternativa accessibile': '无障碍替代路线',
        'Usa questa alternativa': '使用此替代路线',
        'Salita · fermata più vicina a te': '上车 · 离你最近的车站',
        'Discesa · fermata più vicina alla destinazione': '下车 · 离目的地最近的车站',
        'Fermate step-free più vicine dalla tua posizione e vicino alla destinazione.':
          '离你当前位置和目的地最近的无障碍车站。',
        'Salva per offline': '保存以供离线使用',
        'Preferenze bici': '自行车偏好',
        'Evita scalini e gradini': '避开台阶',
        'Evita sanpietrini e strade rovinate': '避开石板路和破损路面',
        'Preferisci piste e strade tranquille': '优先选择自行车道和安静街道',
        'Viaggi offline': '离线行程',
        'Nessun viaggio salvato. Apri un percorso e tocca «Salva per offline».':
          '尚未保存行程。打开路线并点击“保存以供离线使用”。',
        'Segnala ostacolo': '报告障碍', 'Segnala un ostacolo': '报告障碍物',
        'Nota facoltativa (es. lato strada)': '备注（可选，例如街道一侧）',
        'Nota facoltativa': '备注（可选）', 'Conferma': '确认',
        'Posti liberi': '有座位', 'In piedi': '站立', 'Pieno': '拥挤',
        'Affollamento': '拥挤程度', 'Affollamento segnalato': '已报告拥挤程度',
        'Marciapiede bloccato': '人行道受阻', 'Ascensore guasto': '电梯故障',
        'Rampa mancante': '缺少坡道', 'Lavori sul marciapiede': '人行道施工',
        'Ostacolo sul percorso': '路线上有障碍', 'Ostacolo': '障碍',
        'Com\'è andato il viaggio?': '这次行程怎么样？',
        'Sì': '是', 'No': '否', 'Non usato': '未使用',
        'Grazie per il feedback': '感谢反馈',
        'Ascensore segnalato guasto': '已报告电梯故障',
        'Ascensore segnalato funzionante': '已报告电梯正常',
        'Segnalazione registrata: serve un\'altra conferma': '已记录报告：还需要一次确认',
        'Trova il tuo percorso': '查找路线', 'Dove vai?': '去哪里？',
        'Cerca fermata o luogo': '搜索车站或地点', 'Cerca linea': '搜索线路',
        'Azzera': '清除', 'Chiudi ricerca': '关闭搜索', 'Nessun risultato': '没有结果',
        'Le mie linee': '我的线路', 'Preferiti': '收藏', 'Casa': '家', 'Lavoro': '工作',
        'Menu': '菜单', 'La mia posizione': '我的位置', 'Modifica': '编辑',
        'Privacy e note legali': '隐私和法律声明',
        'Recenti': '最近', 'Vicine': '附近', 'Vedi tutte': '查看全部', 'Attiva il GPS': '开启 GPS',
        'Indicazioni': '路线指引', 'Tutte': '全部', 'In area': '区域内', 'Ovunque': '全部区域',
        'Oggi': '今天', 'Domani': '明天', 'Consigliata': '推荐',
        'Orario previsto:': '预计时间：', 'Anche orario previsto:': '其他预计时间：',
        'Tutte le soluzioni': '所有方案', 'A piedi': '步行', 'In bici': '骑自行车',
        'Compra biglietto': '购买车票', 'Salva come viaggio feriale': '保存为工作日行程',
        'Biglietti': '车票', 'Biglietto urbano': '市区车票',
        'Rivendite TPER vicine': '附近的 TPER 售票点', 'Rivendite sulla mappa': '地图上的售票点',
        'Ostacolo segnalato': '已报告障碍', 'Scegli una data': '请选择日期',
        'Fermata non trovata: il link non è valido': '未找到车站：链接无效',
        'Partenza e destinazione coincidono: scegli due luoghi diversi.': '出发地和目的地相同：请选择两个不同的地点。',
        'Ricerca di luoghi e indirizzi non disponibile: le fermate qui sopra funzionano lo stesso.': '地点和地址搜索不可用：上方车站仍可使用。',
        'Nessun risultato per “': '没有找到“', '”. Prova con:': '”的结果。试试：',
        'fino alle': '截至', 'conferme': '次确认',
        'La pedana è del mezzo, non della fermata: «non dichiarata» non significa assente.': '坡道属于车辆，不属于车站：“未声明”并不代表没有。',
        'Notifiche': '通知', 'Notifiche e promemoria': '通知和提醒',
        'Torna al menu': '返回菜单', 'Chiudi le impostazioni': '关闭设置',
        'Notifiche ad app chiusa': '应用关闭时的通知',
        'Invia una notifica di prova': '发送测试通知', 'Prova': '测试',
        'Avvisi di ritardo': '延误提醒',
        'Un avviso quando il bus è in ritardo di almeno 2 minuti.': '公交车晚点至少 2 分钟时提醒。',
        'Silenzio dei push': '推送免打扰',
        'Inizio del silenzio dei push': '推送免打扰开始',
        'Fine del silenzio dei push': '推送免打扰结束',
        'Ogni giorno feriale': '每个工作日', 'Ora del promemoria feriale': '工作日提醒时间',
        'Preferito da cui parte il promemoria': '提醒出发的收藏地点',
        'Viaggio': '行程', 'Abbonamento urbano': '市区通票',
        'Mostra i confini delle zone': '显示票价区边界',
        'Bus in tempo reale sulla mappa': '地图上的实时公交',
        'Cantieri sulla mappa': '地图上的道路施工',
        'Schermo acceso sugli orari': '查看时刻表时保持屏幕常亮',
        'Evita fermate non accessibili': '避开无障碍设施不足的车站',
        'Voce durante la navigazione': '导航时语音播报',
        'Avvisi visivi e vibrazione': '视觉提醒和振动', 'Prova un avviso': '测试提醒',
        'Banner + vibrazione': '横幅 + 振动', 'Solo sul telefono': '仅在手机上',
        'Aspetto': '外观', 'Dimensione testo': '文字大小', 'Dimensione del testo': '文字大小',
        'Normale': '正常', 'Grande': '大', 'Molto grande': '特大',
        'Esempio: la prossima corsa passa tra 4 minuti.': '示例：下一班车 4 分钟后到达。',
        'Tema scuro': '深色主题', 'Alto contrasto': '高对比度',
        'Caratteri leggibili': '易读字体', 'Modalità semplice': '简易模式',
        'Disattiva la vista 3D': '关闭 3D 视图', 'Attiva la vista 3D': '开启 3D 视图',
        'Vista 3D': '3D 视图', 'Legenda della mappa': '地图图例',
        'Legenda dei simboli sulla mappa': '地图符号图例',
        'Fermata bus': '公交车站', 'Fermata treno': '火车站', 'Fermata scelta': '已选车站',
        'La tua posizione': '你的位置', 'Cantiere stradale': '道路施工', 'Rivendita TPER': 'TPER 售票点',
        'Mappa offline': '离线地图', 'Salva l\'area visibile': '保存可见区域',
        'Altre zone offline': '其他离线区域', 'Zona di casa': '家周边区域',
        'Corridoio dei viaggi': '行程走廊', 'Svuota la mappa': '清空地图',
        'Servizio': '服务', 'Aggiorna dati': '更新数据', 'Stato del servizio': '服务状态',
        'Notizie TPER': 'TPER 新闻', 'Deviazioni': '线路变更', 'I tuoi dati': '你的数据',
        'Cosa sa l\'app di te': '应用了解你的哪些信息',
        'Esporta i miei dati': '导出我的数据', 'Importa un backup': '导入备份',
        'App': '应用', 'Aggiorna app': '更新应用', 'Installa app': '安装应用',
        'Rifai la configurazione iniziale': '重新进行初始设置',
        'Riapri il percorso guidato per vista, voce, accessibilità e concentrazione.': '重新打开视觉、语音、无障碍和专注引导。',
        'Segnala un errore': '报告错误', 'Domande frequenti': '常见问题',
        'Chiama il 112': '拨打 112', 'Informazioni e fonti dati': '信息和数据来源',
        'Attiva': '开启', 'Attive': '已开启', 'Bloccate': '已阻止', 'Non supportate': '不支持',
        'Un promemoria al giorno, dal lunedì al venerdì, dal preferito scelto.': '每天一条提醒，周一至周五，从所选收藏地点出发。',
        'Nessun viaggio salvato: calcola la tratta Casa → Lavoro e tocca «Salva come viaggio feriale» nel riepilogo.': '尚未保存行程：计算 家 → 工作 路线，并在摘要中点击“保存为工作日行程”。',
        'Imposta prima un preferito: il promemoria parte da lì.': '请先设置一个收藏地点：提醒从那里出发。',
        'I push automatici tacciono dalle 23:00 alle 06:00. L\'ultima corsa e il promemoria feriale arrivano lo stesso.': '自动推送在 23:00 至 06:00 保持安静。末班车和工作日提醒仍会送达。',
        'Silenzio spento: la fascia non ha durata. I push arrivano anche di notte.': '免打扰已关闭：该时段没有时长。推送夜间也会送达。',
        'Banner a tutto schermo e vibrazione per discesa, cambio, ritardo e corsa cancellata. Su iPhone vibrazione e notifiche in background dipendono dal sistema: il banner resta la garanzia quando l\'app è aperta.': '全屏横幅和振动用于下车、换乘、延误和取消的班次。在 iPhone 上，振动和后台通知取决于系统：应用打开时横幅仍是保障。',
        'Banner e vibrazione restano finché non confermi. A schermo spento il sistema può sospendere la vibrazione: la notifica persistente resta, nei limiti del browser.': '横幅和振动会保留到你确认。屏幕关闭时系统可能暂停振动：持久通知仍会保留，受浏览器限制。',
        'Su iPhone vibrazione e notifiche in background funzionano solo con l\'app aggiunta alla Home e aperta. Il banner resta la garanzia visiva; a schermo spento il sistema può sospendere la vibrazione.': '在 iPhone 上，振动和后台通知只在应用添加到主屏幕并打开时有效。横幅仍是视觉保障；屏幕关闭时系统可能暂停振动。',
        'Nessun avviso ancora mostrato.': '尚未显示提醒。',
        'Silenzia 15 minuti': '静音 15 分钟', 'Avvisi in pausa': '提醒已暂停',
        'Leggo lo stato del Worker…': '正在读取 Worker 状态…',
        'Stato non disponibile: il Worker non risponde.': '状态不可用：Worker 无响应。',
        'La sottoscrizione è scaduta: spegni e riaccendi il push.': '订阅已过期：请关闭并重新开启推送。',
        'Il Worker ha ricevuto troppe prove ravvicinate: riprova tra un minuto.': 'Worker 收到过多相近的测试：请一分钟后重试。',
        'Il Worker delle notifiche non è configurato.': '通知 Worker 未配置。',
        'Questo telefono non ha più una sottoscrizione: spegni e riaccendi il push.': '此手机已无订阅：请关闭并重新开启推送。',
        'Questo telefono non risulta iscritto: spegni e riaccendi il push.': '此手机未注册：请关闭并重新开启推送。',
        'nessun promemoria in coda': '队列中没有提醒',
        'nessuna notifica inviata finora': '尚未发送通知',
        'I tasselli della mappa già visti restano sul telefono: non si riscaricano e la zona funziona senza rete.': '已查看的地图瓦片保留在手机上：不会重新下载，该区域可离线使用。',
        'La zona salvata si apre anche senza rete.': '已保存的区域也可离线打开。',
        'Controllo…': '检查中…', 'Aggiornato': '已更新', 'Già aggiornato': '已是最新',
        'Dati non validi': '数据无效', 'Rete non disponibile': '网络不可用',
        'Nessuna osservazione questa settimana: lo storico si riempie viaggiando.': '本周暂无记录：历史数据会随着出行积累。',
        'mappa salvata': '已保存地图', 'senza mappa': '无地图',
        'Da': '从', 'A': '到',
        '· ore': '·', 'ore': '·',
        'Dati': '数据', 'Apri tper.it': '打开 tper.it', 'Privacy': '隐私',
        'Gli arrivi dei bus arrivano da HelloBus, il servizio TPER. LIVE = posizione reale del bus. ORARIO = orario programmato. Per i treni, dove la stazione è coperta, il ritardo arriva dal GTFS-RT nazionale Trenitalia pubblicato da BusOne; altrove resta l\'orario programmato.': '公交到站时间来自 HelloBus（TPER 服务）。LIVE = 公交实时位置。ORARIO = 计划时间。火车方面，在有覆盖的车站，延误来自 BusOne 发布的全国 Trenitalia GTFS-RT；其他车站仍使用计划时间。',
        'Fermate, zone e linee: open data TPER / Regione Emilia-Romagna (CC BY 3.0 IT). Orari bus: GTFS TPER. Orari treni: GTFS Trenitalia (CC BY 4.0), conversione deryclem/trenitalia-gtfs. Ritardi treni: GTFS-RT Trenitalia via BusOne, uso non commerciale con attribuzione. Percorsi a piedi: Valhalla (OpenStreetMap) tramite FOSSGIS.': '车站、票价区和线路：TPER / 艾米利亚-罗马涅大区开放数据（CC BY 3.0 IT）。公交时刻：GTFS TPER。火车时刻：GTFS Trenitalia（CC BY 4.0），由 deryclem/trenitalia-gtfs 转换。火车延误：通过 BusOne 获取的 Trenitalia GTFS-RT，非商业使用并注明出处。步行路线：通过 FOSSGIS 的 Valhalla（OpenStreetMap）。',
        'Treni coperti: Bologna C.le, Imola, Bologna–Pianoro, la S1 Bologna–Porretta e la S2A Bologna–Vignola.': '覆盖的火车：Bologna C.le、Imola、Bologna–Pianoro、S1 Bologna–Porretta 和 S2A Bologna–Vignola。',
        'Nessun dato personale lascia il telefono: preferenze e percorsi recenti restano in localStorage, la posizione serve solo a trovare le fermate vicine e non viene salvata. Nessun tracciamento, nessuno cookie, nessuna statistica.': '没有个人数据离开手机：偏好和最近路线保存在 localStorage 中，位置只用于查找附近车站，不会被保存。没有跟踪、没有 cookie、没有统计。',
        'Informativa privacy': '隐私政策', 'Termini': '条款', 'Cookie': 'Cookie',
        'Note legali': '法律声明', 'Cancella tutti i dati': '删除所有数据',
        'App non ufficiale': '非官方应用',
        ': non è realizzata, approvata né supportata da TPER, e non è l\'app del servizio pubblico. Orari e prezzi possono essere imprecisi: per decisioni importanti verifica sempre su': ': 并非由 TPER 制作、批准或支持，也不是公共服务官方应用。时间和票价可能不准确：重要决定请始终在以下网站核实 '
      },
      modelli: [
        modelloOstacolo('zh'),
        [/^Segui bus (.+)$/, '跟随 $1 路公交'],
        [/^Prossima fermata: (.+)$/, '下一站：$1'],
        [/^Scendi a: (.+)$/, '下车车站：$1'],
        [/^Scendi alla prossima: (.+)$/, '下一站下车：$1'],
        [/^(\d{2}:\d{2}) · tra (\d+) min$/, '$1 · $2 分钟后'],
        [/^(\d{2}:\d{2}) · in arrivo$/, '$1 · 即将到站'],
        [/^Partenza (Oggi|Domani) (\d{2}:\d{2})$/, function (t, g, o) { return '出发 ' + (g === 'Oggi' ? '今天' : '明天') + ' ' + o; }],
        [/^diretto · arrivo (\d{2}:\d{2})$/, '直达 · 到达 $1'],
        [/\ba piedi (\d+) min\b/g, '$1 分钟步行'],
        [/\b(\d+) min a piedi\b/g, '$1 分钟步行'],
        [/^Orari della linea (.+)$/, '线路 $1 时刻表'],
        [/^Linea (.+) · (.+) · come è il bus\?$/, '线路 $1 · $2 · 公交车挤吗？'],
        [/^Affollamento segnalato: linea (.+) · (.+) \((\d+) conferme\)$/, '已报告拥挤：线路 $1 · $2（$3 次确认）'],
        [/^Affollamento confermato · linea (.+): (.+) \((\d+) conferme\)$/, '已确认拥挤 · 线路 $1：$2（$3 次确认）'],
        [/^L\'ascensore di (.+) funzionava\?$/, '$1 的电梯正常吗？'],
        [/^Il bus della linea (.+) era pieno\?$/, '线路 $1 的公交车拥挤吗？'],
        [/^Cerco un percorso step-free da (.+) a (.+)$/, '正在查找从 $1 到 $2 的无障碍路线'],
        [/^Ostacolo sul percorso · (.+)$/, '路线上有障碍 · $1'],
        [/^Accessibilità · (.+)$/, '无障碍 · $1'],
        [/\bqualche ritardo\b/g, '轻微延误'],
        [/^Orario previsto: (\d{2}:\d{2}) da (.+)$/, '预计时间：$1 从 $2'],
        [/^(\d{2}:\d{2}) da (.+)$/, '$1 从 $2'],
        [/^da (.+)$/, '从 $1'],
        [/· stima/g, '· 估计'],
        [/\ba (\d+) m\b/g, '距离 $1 米'],
        [/\ba ([\d,]+) km\b/g, '距离 $1 公里'],
        [/\b(\d+) fermate\b/g, '$1 站'],
        [/\b(\d+) fermata\b/g, '$1 站'],
        [/· conf\. (\d+)%/g, '· 置信度 $1%'],
        [/· età (\d+) s/g, '· 延迟 $1 秒'],
        [/\b(\d+) min di ritardo\b/g, '晚 $1 分钟'],
        [/\btra (\d+) min\b/g, '$1 分钟后'],
        [/\balle (\d{2}:\d{2})\b/g, '$1 '],
        [/\bpedana non dichiarata\b/g, '未声明轮椅坡道'],
        [/\bLive\b/g, '实时'],
        [/^LIVE$/, '实时'],
        [/^alle$/, '于'],
        [/\bstimato\b/g, '预计'],
        [/^Ogni giorno feriale alle (.+), dal lunedì al venerdì, il prossimo bus da (.+)\.$/, '每个工作日 $1，周一至周五，下一班车从 $2 出发。'],
        // Dopo la regola generale su «alle HH:MM» il testo arriva già senza «alle».
        [/^Ogni giorno feriale\s+(.+?)\s*, dal lunedì al venerdì, il prossimo bus da (.+)\.$/, '每个工作日 $1，周一至周五，下一班车从 $2 出发。'],
        [/^(\d+) avvisi · (\d+) confermati(?: · (\d+) corretti, (\d+) errati)?$/, function (t, a, b, c, d) { return a + ' 条提醒 · ' + b + ' 条已确认' + (c || d ? ' · ' + c + ' 条正确，' + d + ' 条错误' : ''); }],
        [/^tra (\d+)s$/, '$1 秒后'],
        [/(\d+) promemoria in coda/g, '队列中有 $1 条提醒'],
        [/(\d+) consegnate/g, '已送达 $1 条'],
        [/ultima notifica (\d{2})\/(\d{2})\/(\d{4}) alle (\d{2}:\d{2})/g, '上次通知 $1/$2/$3 $4'],
        [/ultima notifica (\d{2})\/(\d{2})\/(\d{4}) (\d{2}:\d{2})\s*/g, '上次通知 $1/$2/$3 $4'],
        [/^(\d+) osservazioni · (\d+) in orario · mediana ([+−])(\d+) s$/, '$1 条记录 · $2 条准点 · 中位数 $3$4 秒'],
        [/^(\d+) corse · mediana ([+−])(\d+) min$/, '$1 班次 · 中位数 $2$3 分钟'],
        [/^I push automatici tacciono dalle (.+)\. L\'ultima corsa e il promemoria feriale arrivano lo stesso\.$/, '自动推送在 $1 保持安静。末班车和工作日提醒仍会送达。'],
        [/(\d+) file della mappa sul telefono(?: · ([\d.,]+) MB)?/g, function (t, n, mb) { return '手机上有 ' + n + ' 个地图文件' + (mb ? ' · ' + mb + ' MB' : ''); }],
        [/^Fermate aggiornate al (.+)\. Prezzi indicativi: verifica su tper\.it\.$/, '车站数据更新至 $1。票价为参考值：请在 tper.it 核实。'],
        [/^ore (\d{2}:\d{2})$/, '$1'],
        [/· ore (\d{2}:\d{2})/g, '· $1']
      ]
    }
  };

  function traduci(testo, codice) {
    if (typeof testo !== 'string' || !testo.trim()) return testo;
    const senzaBrowser = typeof window === 'undefined' && typeof document === 'undefined';
    const scelta = codice && LINGUE.indexOf(codice) >= 0 ? codice : (senzaBrowser ? 'en' : lingua());
    if (scelta === 'it') return testo;
    if (scelta === 'en') return traduciInglese(testo);
    const extra = EXTRA[scelta];
    if (extra) {
      const chiave = testo.trim();
      if (Object.prototype.hasOwnProperty.call(extra.diz, chiave)) {
        const inizio = testo.indexOf(chiave);
        return testo.slice(0, inizio) + extra.diz[chiave] + testo.slice(inizio + chiave.length);
      }
      let risultato = chiave;
      let toccato = false;
      extra.modelli.forEach((voce) => {
        const modello = voce[0];
        modello.lastIndex = 0;
        if (!modello.test(risultato)) return;
        modello.lastIndex = 0;
        risultato = risultato.replace(modello, voce[1]);
        toccato = true;
      });
      if (toccato) {
        const inizio = testo.indexOf(chiave);
        return testo.slice(0, inizio) + risultato + testo.slice(inizio + chiave.length);
      }
    }
    return traduciInglese(testo);
  }

  const ATTRIBUTI = ['placeholder', 'aria-label', 'title', 'alt'];
  // Contenuti TPER (titoli, testi delle notizie e delle deviazioni): sono dati
  // esterni in italiano e non vanno tradotti né spezzati a metà.
  const CONTENUTI_TPER = '.avviso-titolo, .avviso-testo, .avviso-dettaglio > h3, .avviso-dettaglio > p:not([class])';
  const attributiTradotti = new WeakMap();

  function dentroContenuto(nodo) {
    const elemento = nodo && (nodo.nodeType === 1 ? nodo : nodo.parentElement);
    return !!(elemento && typeof elemento.closest === 'function' && elemento.closest(CONTENUTI_TPER));
  }

  // Parole che, da sole, vogliono dire un'altra cosa a seconda di dove stanno.
  const CONTESTI = [
    { selettore: '.push-silenzio-campo > span:first-child', testi: { 'Da': 'From', 'A': 'To' } },
    { selettore: '.qm-tabs [data-qm-modo="partenza"]', testi: { 'Partenza': 'Departure' } },
    { selettore: '.qm-tabs [data-qm-modo="arrivo"]', testi: { 'Arrivo': 'Arrival' } }
  ];

  function testoSpecifico(chiave, elemento) {
    if (!elemento || elemento.nodeType !== 1 || typeof elemento.matches !== 'function') return null;
    for (let i = 0; i < CONTESTI.length; i += 1) {
      const voce = CONTESTI[i];
      if (!elemento.matches(voce.selettore)) continue;
      if (Object.prototype.hasOwnProperty.call(voce.testi, chiave)) {
        // «Da» e «A» delle ore di silenzio hanno un senso proprio: nelle lingue
        // extra si usa la traduzione locale, non quella inglese.
        const extra = EXTRA[lingua()];
        if (extra && extra.diz[chiave] != null) return extra.diz[chiave];
        return voce.testi[chiave];
      }
    }
    return null;
  }

  function traduciAttributi(elemento) {
    const salvati = attributiTradotti.get(elemento) || {};
    ATTRIBUTI.forEach((nome) => {
      const valore = elemento.getAttribute(nome);
      if (!valore) return;
      if (salvati[nome] === valore) return;
      const nuovo = traduci(valore);
      if (nuovo !== valore) {
        salvati[nome] = nuovo;
        attributiTradotti.set(elemento, salvati);
        elemento.setAttribute(nome, nuovo);
      }
    });
  }

  function traduciElemento(elemento) {
    if (elemento.nodeType === 3) {
      // Se abbiamo già scritto noi questo valore, non ritradurlo: «Dati» →
      // «Data» non deve diventare «Date» al giro dopo.
      if (elemento.__testoTradotto !== undefined && elemento.__testoTradotto === elemento.nodeValue) return;
      const padre = elemento.parentElement;
      const chiave = elemento.nodeValue.trim();
      const speciale = padre ? testoSpecifico(chiave, padre) : null;
      if (speciale !== null) {
        if (speciale !== chiave) {
          const inizio = elemento.nodeValue.indexOf(chiave);
          elemento.nodeValue = elemento.nodeValue.slice(0, inizio) + speciale +
            elemento.nodeValue.slice(inizio + chiave.length);
          elemento.__testoTradotto = elemento.nodeValue;
        }
        return;
      }
      const nuovo = traduci(elemento.nodeValue);
      if (nuovo !== elemento.nodeValue) {
        elemento.nodeValue = nuovo;
        elemento.__testoTradotto = nuovo;
      }
      return;
    }
    if (elemento.nodeType !== 1) return;
    traduciAttributi(elemento);
    const figli = elemento.childNodes;
    for (let i = 0; i < figli.length; i += 1) traduciAlbero(figli[i]);
  }

  function traduciAlbero(nodo) {
    if (!nodo) return;
    // L'etichetta della lingua non si traduce: è il nome della lingua stessa.
    if (nodo.nodeType === 1 && (nodo.id === 'menu-lingua-riga' || nodo.id === 'menu-lingua-scelta')) return;
    if (dentroContenuto(nodo)) return;
    traduciElemento(nodo);
  }

  let osservatore = null;

  function osserva() {
    if (osservatore || typeof MutationObserver === 'undefined' || !document.body) return;
    osservatore = new MutationObserver((voci) => {
      voci.forEach((voce) => {
        if (voce.type === 'characterData') {
          if (!dentroContenuto(voce.target)) traduciElemento(voce.target);
          return;
        }
        if (voce.type === 'attributes') {
          if (voce.target && voce.target.nodeType === 1 && voce.target.id !== 'menu-lingua-riga') {
            traduciAttributi(voce.target);
          }
          return;
        }
        voce.addedNodes.forEach((nodo) => traduciAlbero(nodo));
      });
    });
    osservatore.observe(document.body, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ATTRIBUTI
    });
  }

  function lingua() {
    try {
      const salvata = localStorage.getItem(K_LINGUA);
      if (LINGUE.indexOf(salvata) >= 0) return salvata;
    } catch (errore) { /* storage negato: si resta in italiano */ }
    // Prima apertura: segue la lingua del telefono se è una di quelle gestite.
    const nav = (typeof navigator !== 'undefined' && (navigator.language || '')) || '';
    const base = nav.toLowerCase().split(/[-_]/)[0];
    if (LINGUE.indexOf(base) >= 0) return base;
    return /^en\b/i.test(nav) ? 'en' : 'it';
  }

  function applica(scelta) {
    const codice = LINGUE.indexOf(scelta) >= 0 ? scelta : 'it';
    document.documentElement.setAttribute('lang', codice);
    document.documentElement.setAttribute('dir', RTL.indexOf(codice) >= 0 ? 'rtl' : 'ltr');
    let stile = document.getElementById('stile-rtl-lingua');
    if (RTL.indexOf(codice) >= 0) {
      if (!stile) {
        stile = document.createElement('style');
        stile.id = 'stile-rtl-lingua';
        stile.textContent = 'html[dir="rtl"] body{direction:rtl;text-align:right}html[dir="rtl"] input,html[dir="rtl"] textarea{direction:rtl}html[dir="rtl"] .maplibregl-map{direction:ltr}html[dir="rtl"] .nav,html[dir="rtl"] .orari-testa,html[dir="rtl"] .menu-sezione,html[dir="rtl"] label{text-align:right}html[dir="rtl"] .riep-azioni,html[dir="rtl"] .nav-destra{flex-direction:row-reverse}';
        document.head.appendChild(stile);
      }
    } else if (stile) stile.remove();
  }

  function imposta(scelta) {
    const codice = LINGUE.indexOf(scelta) >= 0 ? scelta : 'it';
    try {
      localStorage.setItem(K_LINGUA, codice);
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
    if (riga && !riga.dataset.linguaCollegata) {
      riga.dataset.linguaCollegata = '1';
      riga.checked = scelta === 'en';
      riga.addEventListener('change', () => imposta(riga.checked ? 'en' : 'it'));
    }
    if (scelta === 'it') return;
    traduciAlbero(document.body);
    osserva();
  }

  const API = {
    lingua: lingua,
    imposta: imposta,
    traduci: traduci,
    traduceTesto: traduci,
    avvia: avvia,
    lingue: LINGUE,
    rtl: RTL,
    dizionario: DIZIONARIO
  };

  
  if (typeof window !== 'undefined') window.Lingua = API;
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia, { once: true });
    else avvia();
  }
  return API;
})(typeof window !== 'undefined' ? window : globalThis);

export default Modulo;
export const lingua = Modulo.lingua;
export const imposta = Modulo.imposta;
export const traduci = Modulo.traduci;
export const traduceTesto = Modulo.traduceTesto;
export const avvia = Modulo.avvia;
export const lingue = Modulo.lingue;
export const rtl = Modulo.rtl;
export const dizionario = Modulo.dizionario;
