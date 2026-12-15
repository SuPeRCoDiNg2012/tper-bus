# STATUS

## Fatto
- Flusso fermata→orari (15/12/2026, cache v493):
  - Aprire gli orari di una fermata la salva nei recenti della home (senza toccare la partenza).
  - Mini-card mappa: «Orari» è il pulsante primario e i prossimi passaggi sono pulsanti per linea che aprono gli orari già filtrati su quella linea.
  - Scheda fermata: con una linea filtrata compare «Orari della linea X» che apre la vista linea dal contesto della fermata.
  - Aggiunte traduzioni inglesi per le nuove etichette; test e2e dedicato e controllo inglese; unit 513/513, e2e mirati 7/7.
- Miglioramenti del 15/12/2026 (cache v492, unit 513/513, e2e completa 210/210 in 8,9 min):
  - Home a 1/4 utile: linguette Recenti/Vicine con frecce e Home/Fine, «Vedi tutte» apre il pannello pieno (~85% con «Riduci»), stato dati compatto con età e «Riprova».
  - Avvisi e deviazioni nel percorso scelto: badge, motivo e alternativa sulle tappe (riepilogo e dettaglio), con la linea giusta dell'avviso.
  - Stato offline e «dati vecchi» uniforme: età, «Offline», «dati non aggiornati» e «Riprova» in home, percorso, linea, fermata e pannelli notizie/deviazioni; pillola Offline attivabile da tastiera.
  - Inglese esteso a onboarding, push, toast/errori, stato dati e avvisi; changelog.html bilingue come privacy.html. Accessibilità: focus trap in onboarding/menu/push/impostazioni, Escape, ruoli ed etichette; test tastiera e screen reader.
  - Prestazioni: indirizzi.json (1,54 MB) tolto dal precache di installazione e caricato alla prima apertura della ricerca; orari in inattività dopo il primo disegno, tracciati solo al bisogno. Misura emulata 1,6 Mbps/150 ms: DCL ~10,0 s, app pronta ~16,8 s, ~1,68 MB in avvio; ricerca indirizzi +1,54 MB (~1,2 s nella prova).
  - Mappa reale verificata con OpenFreeMap: 4 tasselli vettoriali e 2 font HTTP 200, canvas attivo, nessun avviso; test mappa offline verde.
  - Corretto renderLinea sui link diretti `?linea=` senza data salvata (normalizza il giorno con assicuraQuando); fixture e2e con versione dati stabile.
- Scheda home a un quarto dello schermo (15/12/2026, semplificata): altezza fissa al 25% (minimo 120px), senza maniglia né trascinamento in home; gli altri contesti restano espandibili.
- Scala unica degli angoli arrotondati: token --r-s 8px, --r-m 12px, --r-l 16px, --r-xl 24px, --r-pill 999px, --r-cerchio 50% in index.html e legale.css.
- Traduzione inglese di Impostazioni e pannelli in lingua.js con testi dinamici, aria-label, date e guardia anti-ritraduzione; contenuti TPER lasciati in italiano.
- Home con pannello: ultime tratte A→B, fermate recenti e fermate vicine; la ricerca resta nella barra in alto.
- Fermate vicine senza GPS: ultima posizione nota o centro della mappa, con nota chiara e tasto «Attiva il GPS».
- Orari live: se HelloBus non risponde, torna l'ultimo dato salvato della giornata con l'ora del dato.
- Icone: tutte le icone UI vengono dal set unico Lucide di icone.js; nessun SVG a mano.
- Marker dei bus: quelli vicini alla fermata vengono messi in colonna e le etichette scelgono lati liberi.
- Menù ripulito, Impostazioni riorganizzate per gruppi, preferiti con «Modifica/Fatto», footer compatto.
- Riepilogo percorso: in compatto tutte le soluzioni; toccandone una si espande il dettaglio del viaggio scelto con azioni fisse in fondo.

## Aperto
- Nessun punto aperto per questa richiesta. Prossimo passo: pubblicare/verificare online se serve.
