# Architettura — T-65 (tempi reali e identità corsa)

## Moduli puri del tempo reale (19/12/2026)
- `tempo.js`: unica sorgente dell'ora in Europe/Rome via `Intl.DateTimeFormat`, ora legale gestita dal fuso, giornata di servizio con cutoff 03:00, orari 24:xx, orologio ancorato a `performance.now` e sincronizzato da header HTTP o feed; `scartoDispositivoMs` e avviso oltre 2 minuti.
- `rete.js`: `fetchConTimeout` aggiorna l'orologio dalla risposta; `creaSospensione` apre una pausa dopo 3 errori.
- `realtime.js` e `valutazione.js`: stime con fonte/TTL/confidenza e metriche di replay; non entrano nel bundle di avvio.
- `busone.js`, `treni-live.js`, `treni-stazione.js`: matching su tabella/numero/fermate, `corsaId`, ambiguità rifiutata, cancellazioni trip-level conservate anche senza `stop_time_update` (BusOne per `inizioCorsa`, TreniLive per trip_id o indice statico `treni-corse.json`), timeout e sospensione.
- `intelligenza.js`: `probabilitaCambio` su distribuzione osservata (Laplace), margine accessibilità, percentili ponderati, storico a livelli con limiti per linea e totali, `propagaRitardi` con recupero; Livello 4 `pianoUscita` e memoria direzionale, Livello 6 `previsioneViaggio` (banda e fiducia), Livello 7 `pianoRiserva` (piano B con rischio); `utilita.js` propaga il ritardo alla discesa; `posizioni.js` proietta il GPS sul tracciato e stima l'ETA.
- `app.js`: cache HelloBus v2 legata a palina/giorno di servizio/versione, priorità linee vicine, pubblicazione progressiva e timer adattivo; `arriviUniti` conserva metadati; `ricalcolaAlternativeLive` applica isteresi; MEX con filtro direzione/età e sospensione; BusOne su tutte le tappe bus con stima GPS; JSX mostra orologio, fonte/confidenza/età e distingue soppressa da dato mancante.

## QA automatica T-64 (19/12/2026)
- `e2e/accessibilita-helper.js`: `verificaAccessibilita(page, contesto)` esegue in `page.evaluate` controlli DOM equivalenti ad axe-core (nomi accessibili, label, alt, id duplicati, ARIA, `aria-hidden-focus`, dialoghi, intestazioni, `lang`/titolo, contrasto WCAG AA, overflow, copertura, dialoghi fuori viewport) e fallisce con l'elenco delle violazioni.
- `e2e/accessibilita.spec.js`: audit su home, menu, impostazioni, fermata, percorso con data/ora, pannelli, avviso visivo, tema scuro + alto contrasto.
- `e2e/admin.spec.js`: audit su login e tutte le schede admin; `src/admin/AdminApp.jsx` allinea `aria-controls` delle linguette admin a `#scheda-*`.
- `src/app/app.css`: override token per `:root[data-tema="scuro"][data-contrasto="alto"]` (bianco/nero leggibile).

## Migrazione React (19/12/2026)
- `Shell.jsx`: onboarding (`SlideOnboarding`, `PuntiOnboarding`), navigazione/reroute/riprendi e selettore data/ora controllati da `shell`; classe `su-fermata` su `#mappa`; input `#qm-data`/`#qm-ora` con `aggiornaShell`.
- `percorso.jsx`: `Biglietto` con `useState` per corse e prezzo; `ControlliPercorso` legge l'etichetta da `shell.quando.etichetta`.
- `restanti.jsx`: `Interruttore`, profili, bisogni e select onboarding collegati a `eseguiAzione`; `viste.jsx`/`main.jsx`: `creaOspite` esposto come `Interfaccia.ospite` per i marker mappa.
- `app.js`: rimossi listener e mutazioni DOM per onboarding, navigazione, selettore data/ora e hover mappa; restano azioni registrate e calcolo.

## Dialoghi, focus e inert
- `app.js`: `dialogoVisibile(el)` usa `!hidden && getClientRects().length > 0`; `dialogoModaleAperto()` copre avviso visivo, onboarding, data/ora, admin, `.impostazioni` (drawer incluso quando aperto) e proposta push; `intrappolaFocus` esclude `[hidden]` e `[inert]`.
- `app.js`: `riportaFocus(el)` riprova con `setTimeout(…, 0)` dopo la rimozione di `inert`; `pannelloFocusPrecedente` e `quandoFocusPrecedente` memorizzano chi ha aperto il dialogo; `chiudi-pannello`, chiusura data/ora e avviso visivo riportano il focus (fallback `#btn-menu`).
- `Shell.jsx`: un effetto rende `inert` i figli diretti di `body` tranne il dialogo attivo, i veli e `#drawer`; il drawer chiuso è `inert` via prop React.
- `viste.jsx` (`PannelliFlottanti`): il contenuto dei pannelli vive in portali fratelli della sezione, quindi Escape è ascoltato sul documento finché un pannello è visibile; il listener React della sezione resta per il pulsante Chiudi.

## CSS e contrasto
- Token `--muted-foreground`/`--testo-2` = `#68686F` in `src/app/app.css`, `src/tokens.css`, `legale.css`.
- `utilita.js`: `testoSuColore` sceglie `#000000` se bianco e `#1A1A1A` restano sotto 4.5; usato anche per i badge linea in `app.js`.
- Regole finali in `src/app/app.css` per testo grande (arrivi a due livelli, `min-height: 78px`, wrap di tab home, chips e righe linea), drawer preferiti a due livelli, target touch, banner vs controlli mappa, strumenti mappa con `pannelloAlto`, `.riga-stato` non intercettabile.

## Altro
- `app.js`: `aria-label` localizzato su `canvas.maplibregl-canvas` dopo `new maplibregl.Map`.
- Admin: barre di salvataggio in flusso in `Configurazione.jsx` e `Servizi.jsx`; Salva disabilitato senza modifiche; `lib.js` usa `plurale`.
- `Legale.jsx`/`Changelog.jsx`: link del footer con `inline-flex min-h-8`.
- Bundle `ui/*` e `app.min.js` rigenerati; `sw.js` cache v526; `qa-report/` non modificato.
