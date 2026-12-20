# UI — T-63

- Confidenza live calibrata: nel dettaglio percorso la riga live mostra «Live · conf. N% · età Y s» con N derivato da anticipo ed età del feed (mai 100%, tetto 92%); nelle righe degli arrivi live `data-confidence` è lo stesso valore calibrato (niente più 1 o 0,9). Nessuna modifica visiva a etichette o classi.
- Fermate NO_DATA senza dato reale: entro 10 minuti dalla partenza (finestra −10…+10) badge tratteggiato `.tratta-stato.attesa` «Live non ancora disponibile» nella tratta e nota `.live-nota.live-attesa` nel riquadro live con «orario previsto HH:MM», mantenendo il tag ORARIO; il riepilogo aggiunge «live non ancora disponibile». Più lontano resta «Orario previsto». Niente etichette Live, stime storiche, confidenza o età su queste fermate. Traduzione inglese «Live not available yet».
- Cancellazioni dichiarate dal feed (bus e treni, anche senza fermate): badge rosso «Cancellata» nella tratta, «Corsa soppressa» / «corsa cancellata» nel riquadro live e proposta della corsa successiva quando disponibile; se la corsa torna programmata lo stato cancellato scompare.
- Avvisi di deviazione: icona Lucide route-off rossa (--rosso-testo) nel badge .percorso-avviso-badge / .tratta-avviso-badge a pillola con bordo rosso e sfondo --sup; il testo Deviazione · N resta. Avviso grave: badge rosso pieno con testo bianco.
- Schede soluzioni compatte: .opzioni gap 8px; .opzione-riga padding 12px, raggio 16px, gap 4px 10px; orari 20px; minuti 27px; pillole 32px; badge linea 26px. A ≤380px: padding 10px 11px, orari 18px, minuti 24px. Altezza misurata 89 px (390×844) contro 119 px precedenti.

- Testo secondario in tema chiaro: `--muted-foreground`/`--testo-2` = `#68686F` (5.03:1 su `#f4f4f5`); badge delle linee con `Utilita.testoSuColore` sceglie bianco, `#1A1A1A` o `#000000` per restare ≥4.5:1.
- Onboarding: `.ob-scelta`, `.ob-scelta-testo`, strong e small con `color: var(--testo)`, `height: auto`, `white-space: normal`; niente overflow orizzontale a 390/320 px.
- Drawer Preferiti: nome sopra, destinazione sotto (`.menu-pref-testo`), azioni a destra; righe leggibili senza troncare il nome.
- Testo grande/molto grande: arrivi a due livelli (destinazione sopra, tempo sotto) con `min-height: 78px`; home-tabs, chips linea e righe linea vanno a capo senza scorrimento orizzontale.
- Target touch: link Privacy nel drawer 44 px; link/azioni informative 32 px; «Riprova» notizie 32 px; titoli avviso ≥24 px; footer legali 32 px; admin «Apri l'app» 32 px e marchio 24 px.
- Mappa: con `#mappa-avviso` visibile `.mappa-strumenti` scende sotto il banner; a scheda piena i controlli mappa sono nascosti e non focalizzabili.
- Toast `.riga-stato` con `pointer-events: none`.
- Admin: barre di salvataggio in flusso (non sticky); «Salva configurazione» e «Salva servizi» disabilitati senza modifiche; titolo «1 linea senza corse».
- Canvas MapLibre con `aria-label` localizzato («Mappa delle fermate» / «Stops map»).
