# UI — T-63

- Testo secondario in tema chiaro: `--muted-foreground`/`--testo-2` = `#68686F` (5.03:1 su `#f4f4f5`); badge delle linee con `Utilita.testoSuColore` sceglie bianco, `#1A1A1A` o `#000000` per restare ≥4.5:1.
- Onboarding: `.ob-scelta`, `.ob-scelta-testo`, strong e small con `color: var(--testo)`, `height: auto`, `white-space: normal`; niente overflow orizzontale a 390/320 px.
- Drawer Preferiti: nome sopra, destinazione sotto (`.menu-pref-testo`), azioni a destra; righe leggibili senza troncare il nome.
- Testo grande/molto grande: arrivi a due livelli (destinazione sopra, tempo sotto) con `min-height: 78px`; home-tabs, chips linea e righe linea vanno a capo senza scorrimento orizzontale.
- Target touch: link Privacy nel drawer 44 px; link/azioni informative 32 px; «Riprova» notizie 32 px; titoli avviso ≥24 px; footer legali 32 px; admin «Apri l'app» 32 px e marchio 24 px.
- Mappa: con `#mappa-avviso` visibile `.mappa-strumenti` scende sotto il banner; a scheda piena i controlli mappa sono nascosti e non focalizzabili.
- Toast `.riga-stato` con `pointer-events: none`.
- Admin: barre di salvataggio in flusso (non sticky); «Salva configurazione» e «Salva servizi» disabilitati senza modifiche; titolo «1 linea senza corse».
- Canvas MapLibre con `aria-label` localizzato («Mappa delle fermate» / «Stops map»).
