# STATUS

## Fatto
- Scheda home a un quarto dello schermo (15/12/2026): in contesto ricerca gli stati peek e meta mostrano al massimo il 25% dell'altezza dello schermo (minimo 120px), con elenco scorrevole. Misurato 25% su desktop (180/720px) e telefono (210/839px). Cache v490; test unitari 513/513; e2e home 2/2. E2E completi non rieseguiti.
- Scala unica degli angoli arrotondati (15/12/2026): token --r-s 8px, --r-m 12px, --r-l 16px, --r-xl 24px, --r-pill 999px, --r-cerchio 50% in index.html e legale.css; --r-card punta a 16px, --r-sheet a 24px. Tutti i border-radius di index.html, admin.html e legale.css usano i token. Cache v489; test unitari 513/513; controllo browser su home, Impostazioni e admin con soli raggi 8/12/16/24, 50% e 999px. E2E non rieseguiti.
- Traduzione inglese completa di Impostazioni e pannelli: dizionario e modelli estesi in lingua.js (testi dinamici, aria-label, date, stato servizio, notizie/deviazioni), contesti per Da/A e Partenza/Arrivo, guardia anti-ritraduzione dell'observer, ricerca FAQ sul testo mostrato, confirm nativi via testoUI. Contenuti TPER lasciati in italiano. Cache v488; test unitari 513/513; e2e nuovi 8/8 (inglese.spec.js su desktop e telefono); e2e mirati esistenti 6/6. Suite e2e completa non rieseguita.
- Home con pannello: ultime tratte A→B (si salvano da sole e si riaprono con un tocco), fermate recenti e fermate vicine; la ricerca resta nella barra in alto.
- Fermate vicine senza GPS: ultima posizione nota o centro della mappa, con nota chiara e tasto «Attiva il GPS»; distanze dichiarate.
- Orari live: se HelloBus non risponde, torna l'ultimo dato salvato della giornata con l'ora del dato e «In tempo reale · X min fa».
- Ritocchi grafici: «Tutte le soluzioni» nel percorso espanso, legenda orari compatta, chip filtro più facili da toccare.
- Icone: tutte le icone UI vengono dal set unico Lucide di icone.js; index.html usa segnaposto idratati, app.js chiama Icone.svg, nessun SVG a mano.
- Marker dei bus: quelli vicini alla fermata vengono messi in colonna e le etichette scelgono lati liberi (forma compatta se serve), senza accavallarsi a ogni aggiornamento o cambio di zoom.
- Cache v486; test unitari 510/510; controllo browser: 10 marker sullo stesso punto senza sovrapposizioni né etichette fuori schermo; 91/91 SVG Lucide e 0 segnaposto residui. Ultima suite e2e completa: 188/188 (prima di icone e marker).
- Via meteo, zona, bus e inquadratura dalla mappa.
- Ricerca a schermo intero con partenza, destinazione e recenti.
- Menù ripulito: via profilo, doppio tasto Impostazioni, sezioni Mappa e Servizio.
- Impostazioni riorganizzate per gruppi; preferiti con «Modifica/Fatto» nel titolo.
- Footer del menù compatto; avviso legale in Informazioni.
- Cache v476; test 501/501; menù e impostazioni verificati.
- Riepilogo percorso: in compatto tutte le soluzioni; toccandone una si espande il dettaglio del viaggio scelto con azioni fisse in fondo.
- Aprendo un percorso il pannello parte dall’inizio: niente intestazione tagliata.
- Mappa verificata nella preview: tasselli caricati e percorso visibile.

## Aperto
- Ricontrollare la mappa con i tasselli disponibili.
- Modifiche non committate (app.js, app.min.js, sw.js, icone.js, index.html, legale.css, admin.html, lingua.js, utilita.js, tests/icone.test.js, tests/mappa.test.js, tests/lingua.test.js, e2e/app.spec.js, e2e/inglese.spec.js, .team).
- Non rieseguita la suite e2e completa dopo Lucide, marker dei bus e traduzione inglese.
