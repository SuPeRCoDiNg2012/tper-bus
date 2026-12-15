# TEST REPORT

- Home con pannello: 3 fermate recenti in cima, poi «Fermate vicine» con il tasto «Usa la posizione per trovarle». Con posizione simulata compaiono 3 fermate vicine con la distanza. Toccando una fermata recente si aprono i suoi orari.
- Rimossi meteo, zona tariffaria, bus sulla mappa e inquadratura.
- Menù: solo posizione, percorso, viaggi salvati, preferiti, Impostazioni e footer compatto.
- Preferiti: Modifica/Fatto nel titolo della sezione, Aggiungi preferito in modifica.
- Impostazioni: sezioni Notifiche e promemoria, Viaggio, Aspetto, Mappa, Servizio, I tuoi dati, App.
- Servizio e pannelli si aprono dalle Impostazioni e chiudono la schermata sottostante.
- Apertura percorso dalla ricerca: pannello in cima, scroll 0, data/ora e titolo visibili.
- Mappa: tasselli caricati nella preview, tracciato visibile, nessun avviso «Mappa non disponibile».
- Riepilogo percorso: in compatto 5 righe (4 bus + bici) visibili, dettaglio nascosto. Toccando un’alternativa si apre lo stato espanso: solo la riga scelta, itinerario visibile, barra azioni fissa in fondo (Avvia, Salva, Condividi). Tornando indietro l’elenco completo ricompare e il dettaglio sparisce.
- Minificazione ok. Cache v480. Test 501/501.
- Controllo visivo di menù (normale e modifica) e Impostazioni ok.
- La mappa nella preview mostrava «Mappa non disponibile»: tasselli non caricati, non verificati.
- Home senza GPS: viste 3 fermate recenti, nota «Posizione non attiva: mostro le fermate vicine al centro della mappa.», 3 fermate vicine del centro con distanza e tasto «Attiva il GPS»; il pannello ci sta nella preview 390×844.
- Home con tratta calcolata (Piazza Maggiore → Galeazza): compare «Ultime tratte» con «Piazza Maggiore → Galeazza · Linee 19»; un tocco riapre il percorso di oggi con «Adesso · 07:25»; recenti e vicine ridotte a 2 righe per stare nel pannello.
- Home con GPS simulato (Stazione Centrale): compaiono 2 fermate vicine «a 30 m» e «a 60 m», senza nota né tasto GPS; con GPS negato resta la lista del centro con nota e tasto.
- Orari live: simulato HelloBus irraggiungibile su Galeazza con cache di 15 minuti fa; il pannello mostra «HelloBus non risponde: mostro l'ultimo dato salvato alle 07:11.», la corsa 19 live e «Ultimo dato: 15 min fa». Con cache fresca in memoria viene usato il dato in memoria.
- Minificazione ok, cache v481, test 501/501 (inclusi lingua, interfaccia, minificato). E2E aggiornati ma non eseguiti.
- Ritocchi grafici: in percorso espanso il tasto «Tutte le soluzioni» (44px) riporta a metà con 5 soluzioni visibili e dettaglio nascosto; un secondo tocco sulla soluzione scelta chiude l'espansione. Nella scheda fermata la legenda passa da 3 righe a 2 (35px), il primo arrivo sale a y=616 su 844. Chip filtro portati da 32 a 40px. E2E aggiornati per il ritorno all'elenco, non eseguiti.
