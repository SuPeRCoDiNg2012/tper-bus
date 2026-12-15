# DECISIONS

- [assunta] L’app serve a vedere fermate, orari e percorso; i controlli di modo e la navigazione sociale non servono.
- [assunta] Le alternative a piedi e in bici restano selezionabili dal risultato, senza schede dedicate.
- [assunta] Il menù a panino contiene solo ciò che serve a un viaggio: posizione, percorso attuale, viaggi salvati, preferiti. Il resto sta in Impostazioni.
- [assunta] In Impostazioni le voci simili sono raggruppate: Notifiche e promemoria, Viaggio, Aspetto, Mappa (con Mappa offline), Servizio, I tuoi dati, App.
- [assunta] Il footer del menù ha solo il link legale e la data dei dati; l’avviso «app non ufficiale» resta in Informazioni e fonti dati.
- [assunta] Un percorso nuovo apre il pannello in cima (scroll 0): data/ora e titolo restano visibili; gli aggiornamenti live non spostano la scheda.
- [assunta] In compatto si vedono tutte le soluzioni (bus, a piedi, in bici) senza il dettaglio del viaggio. Toccando una soluzione si apre il dettaglio espanso con l’itinerario, solo quella scelta e le azioni fisse in fondo (Avvia, Salva, Condividi). Tornando indietro si rivede l’elenco completo.
- [assunta] In home il pannello mostra ultime tratte A→B, fermate recenti e fermate vicine. Le tratte recenti si salvano da sole (max 5, mostrate 2; niente tratte con partenza GPS) e si riaprono da adesso con un tocco. Toccando una fermata si aprono i suoi orari.
- [assunta] Senza posizione, «Fermate vicine» usa l'ultima posizione nota o il centro della mappa, lo dichiara e offre «Attiva il GPS»; non salva coordinate GPS.
- [assunta] Se HelloBus non risponde, il pannello orari recupera l'ultimo dato salvato della giornata (solo se di oggi) e mostra l'ora del dato; l'elenco live resta dichiarato come dato non aggiornato.
- [assunta] Le tratte recenti e le cache live vecchie non vengono inventate: la cache live di un altro giorno si scarta.
- [assunta] Nel percorso espanso un tasto «Tutte le soluzioni» (e un secondo tocco sulla soluzione scelta) torna all'elenco. La legenda degli orari sta in due righe compatte; il dettaglio sulle varianti BusOne resta nel titolo. I chip filtro sono alti 40px per essere più facili da toccare.
