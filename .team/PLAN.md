# PLAN

- T-01: rimuovere schede Auto/Mezzi/A piedi/Bici. (fatto)
- T-02: rimuovere barra Esplora/Tu/Pubblica. (fatto)
- T-03: togliere la scheda profilo e il superfluo collegato. (fatto)
- T-04: minificare, aggiornare cache e testare. (fatto)
- T-05: menù solo per il viaggio: posizione, percorso, viaggi salvati, preferiti. (fatto)
- T-06: spostare Mappa e Servizio dentro Impostazioni e raggruppare le sezioni simili. (fatto)
- T-07: Modifica preferiti nel titolo della sezione, senza link in fondo. (fatto)
- T-08: footer compatto, niente avviso duplicato (resta in Informazioni). (fatto)
- T-09: aprendo un percorso il pannello parte dall’inizio, senza tagliare data/ora. (fatto)
- T-10: nel riepilogo si vede solo il percorso più veloce; le altre soluzioni (bus, a piedi, in bici) si aprono con «Altre soluzioni (N)». (superato da T-12)
- T-11: in home torna il pannello con le fermate recenti e le fermate vicine. (fatto)
- T-12: in compatto si vedono tutte le soluzioni; toccandone una si espande il solo viaggio scelto con l'itinerario e le azioni in fondo. (fatto)
- T-13: in home le ultime tratte A→B si salvano da sole e si riaprono con un tocco. (fatto)
- T-14: se HelloBus non risponde, mostrare l'ultimo dato valido salvato con l'ora del dato. (fatto)
- T-15: fermate vicine senza GPS da ultima posizione nota o centro mappa, con nota chiara e tasto «Attiva il GPS». (fatto)
- T-16: ritocchi grafici: ritorno «Tutte le soluzioni» nel percorso espanso, legenda orari compatta, chip filtro più grandi. (fatto)
- T-17: eseguire i test e2e aggiornati, correggere i fallimenti e allineare i test alle schermate attuali. (fatto)
- T-18: usare icone Lucide in tutta l'interfaccia, con set unico in icone.js e nessun SVG a mano in index.html/app.js. (fatto)
- T-19: sistemare i marker dei bus quando si sovrappongono vicino alla fermata: marker in colonna, etichette sui lati liberi e forma compatta solo se serve. (fatto)
- T-20: tradurre in inglese Impostazioni e pannelli (fermata, linea, percorso, FAQ, dati, notizie/deviazioni, stato servizio) con test e2e. (fatto)
- T-21: unificare gli angoli arrotondati di app, pagine legali e admin con una scala unica di raggi. (fatto)
- T-22: limitare la scheda della home a un quarto dello schermo. (fatto)
- T-23: semplificare la scheda home ad altezza fissa a un quarto, senza maniglia né trascinamento in home; togliere i calcoli inutilizzati. (fatto)
- T-24: rimettere al verde la suite e2e completa e ricontrollare la mappa reale con i tasselli OpenFreeMap. (fatto)
- T-25: rendere utile la scheda home a 1/4 con linguette Recenti/Vicine, «Vedi tutte» e stato dati compatto. (fatto)
- T-26: mostrare avvisi e deviazioni nel percorso scelto con badge, motivo e alternativa. (fatto)
- T-27: stato offline e «dati vecchi» uniforme con età e «Riprova» in home, percorso, linea, fermata e pannelli. (fatto)
- T-28: completare la verifica inglese fuori da Impostazioni e l'accessibilità con test tastiera e lettori di schermo. (fatto)
- T-29: misurare avvio e peso dati e ottimizzare il precache selettivo, differendo gli indirizzi alla ricerca. (fatto)
- T-30: rendere il flusso fermata→orari più diretto: recenti, mini-card con Orari primario e linee cliccabili, scorciatoia agli orari della linea filtrata. (fatto)
- T-31: ricostruire l'interfaccia con il design system di shadcn/ui (token, componenti, varianti) in index.html e legale.css, senza framework e senza build. (fatto)
- T-32: togliere gli easter egg (servizi speciali) dalle righe delle fermate in ricerca e home; restano solo nella scheda della fermata. (fatto)
- T-33: verificare lo stato dati al 16/12/2026 e decidere la strategia per i PDF invernali mancanti. (fatto)
- T-34: sbloccare la pipeline treni con un fix strutturale: aggiornare periodi S1/SFM, adottare in automatico l'edizione nuova dei PDF, trattare un PDF dell'edizione precedente come avviso, reimportare i dati scaduti, rigenerare versione.json e allineare i test. (fatto)
- T-35: recuperare le corse S1A complete (S1A Bologna–Porretta dal parser ufficiale, ramo Pianoro da SFMBO) e togliere le corse SFM duplicate; aggiungere il test anti-duplicati. (fatto)
- T-36: completare il restyle shadcn/ui su componenti e pagine rimaste fuori (pagine legali, changelog, admin, navigazione, chip e pulsanti secondari) e correggere .btn senza variante, che non deve essere rosso. (fatto)
- T-37: avviare la migrazione incrementale a React, Vite, Tailwind v4 e shadcn/ui partendo dalla pagina admin: sorgenti in src/, build in ui/, admin.html come shell e stesso contratto di ID, ruoli e testi per i test e2e. (fatto)
- T-38: migrare le quattro pagine legali (privacy, termini, cookie, note legali) a React, Vite e Tailwind con un bundle condiviso ui/legale.js + ui/legale.css, token condivisi in src/tokens.css, shell HTML con #radice-legale e stessi testi, lingua e selettori per gli e2e. (fatto)
- T-39: migrare changelog.html a React, Vite e Tailwind con ui/changelog.js + ui/changelog.css, dati in src/changelog/dati.json rigenerati da npm run changelog, shell HTML con #radice-changelog e stessi selettori bilingui per gli e2e. (fatto)
- T-40: migrare a React, Vite e Tailwind i tre pannelli informativi dell'app (Stato del servizio, Domande frequenti, I tuoi dati) con ui/pannelli.js + ui/pannelli.css, mantenendo lo scheletro di apriPannello, testi bilingui e selettori e2e. (fatto)

- T-41 (16/12/2026) — Pannelli dinamici a React/Vite/Tailwind: Notizie TPER, Deviazioni, Avvisi di servizio, Stato dell'app, Interruzioni sulla mappa in `src/pannelli/`; `apriElencoAvvisi` rifattorizzato a controller dati/callback con radice React riusata; test icone aggiornato. Verifica: build, 518/518 unitari, e2e mirati e smoke. Prossimi blocchi: involucro `index.html` (markup+CSS) e motore `app.js`/moduli.

- T-42 (16/12/2026) — Involucro app a React/Vite: markup in `src/app/shell.html`, CSS in `src/app/app.css`, bundle `ui/app.js` e `ui/app.css`; `index.html` ridotta a shell; service worker aggiornato; test che leggono `index.html` puntati a shell/CSS sorgenti. Verifica: build, 518/518, e2e mirati, PWA, controllo visivo. Resta solo la logica JS classica (`app.js` e moduli).

- T-43 (16/12/2026) — UI shadcn/ui + animate-ui: primitive animate-ui per Tabs admin e Accordion FAQ, stile shadcn/new-york e motion dell'involucro app; build senza chunk separati; test e2e FAQ aggiornati. Verifica: build, 518/518, e2e mirati e PWA.

- T-44 (16/12/2026) — Motore a moduli ES e Vite: 25 moduli root convertiti in ESM (export default + nominati, `window.X` per i moduli tra loro), `app.js` ESM con import espliciti, `vite.engine.config.mjs` produce `app.min.js` (IIFE minificato) via `scripts/minifica.js`; `index.html` carica solo `app.min.js`; service worker e test aggiornati; e2e adattati al bundle unico. Verifica: build, 518/518, e2e mirati, PWA.

- T-45 (17/12/2026) — Rifinitura shadcn/ui + animate-ui su tutta l'app: ripristinate idratazione icone e avvio lingua (regressioni ESM); barra, ricerca, sheet, menu e impostazioni con token/stati new-york e motion animate-ui; pannelli React migrati a Input, Button, Badge, Card, Accordion e Fade animate-ui. Verifica: build, 518/518, e2e mirati, PWA.

- T-46 (17/12/2026) — Pannelli leggeri e build senza avvisi: rimossi animate-ui e motion da ui/pannelli.js (Accordion shadcn locale con transizione CSS, ingresso schede con animazione CSS); config Vite con `codeSplitting: false` al posto di `inlineDynamicImports`, un solo file per bundle offline. Verifica: build senza avvisi, 518/518, e2e mirati, PWA.

- T-47 (17/12/2026) — Build dell'involucro senza cancellazioni: `vite.config.mjs` con `emptyOutDir: false` (ui/ condivisa, ogni passo aggiorna solo i propri file); nuovo `scripts/verifica-bundle-ui.js` + `npm run verifica-bundle`, eseguito in coda a `build:ui`. Verifica: `vite build` da solo conserva app.js/app.css e gli altri bundle, ordine inverso ok, controllo fallisce se manca un file, `build:ui` e 518/518 ok.

- T-48 (17/12/2026) — Involucro senza contenitori: rimossi `div#radice-app` (index.html) e `div#app-shell`; `src/app/main.jsx` converte `shell.html` in elementi React e monta i nodi direttamente sotto `body` con `createRoot(document.body)`. Layout identico (0 differenze di posizione/misure su mobile e desktop), build, 518/518, e2e mirati, accessibilità, PWA.



- T-49 (17/12/2026) — Migrazione React completa, prima ondata: `src/app/Shell.jsx` sostituisce `src/app/shell.html` e il parser di `main.jsx` (22 componenti React, 80 icone `Icona` dallo stesso set di icone.js, `<Button>`/`<Input>`/`<Select>` shadcn/ui in modalità shell); nuovo bridge `src/app/viste.jsx` (`window.Interfaccia.monta/smonta`, render sincrono con flushSync) che disegna con React banner configurazione e avvisi, elenchi linee/fermate evitate, viaggi salvati, preferiti, icona singola, riga stato, voce recente del menu, punti onboarding e scheletro pannelli; animate-ui (motion) ripristinato in Accordion e Button. 16 dei 54 innerHTML di app.js sostituiti (restano 38). Verifica: build, 518/518, e2e mirati 50/50, accessibilità 6/6, PWA 4/4, confronto DOM/stili 0 differenze. Resta da migrare: viste grandi (percorso, orari, linea, ricerca, onboarding, info, log errori) e marker mappa.

- T-50 (17/12/2026) — Migrazione React delle viste dinamiche: sostituiti i 38 `innerHTML` e l'`outerHTML` rimasti in `app.js` con il bridge `window.Interfaccia.html/smonta/monta`; parser HTML→React in `src/app/viste.jsx` (DOMParser: Button/Input/Select/Icona shadcn/animate-ui, select con defaultValue dall'option selected, SVG Lucide convertiti in `Icona`); contenitori annidati per stato dati home/riepilogo/linea, etichetta quando, timer biglietto e tempo reale MEX; il bridge ripristina il fuoco sul nodo corrispondente dopo un rimontaggio. `app.js` non contiene più occorrenze di `innerHTML`/`outerHTML`; restano solo stringhe markup passate a React.

- T-51 (17/12/2026) — Button, Input e Select senza modalità shell: varianti e utility shadcn/ui sempre attive (`buttonVariants` con default/secondary/outline/ghost/link e default/sm/lg/icon; Input/Select con le utility shadcn), scelte per i comandi di `Shell.jsx`, `viste.jsx` e del parser; `data-involucro` e regole non a livelli in `app.css` riportano misure e tipografia di base a quelle storiche, `Icona` espone `--icona-dim` per non far cambiare misura alle icone. Layout confrontato prima/dopo su 12 schermate desktop+telefono: 0 differenze reali (solo timing di animazioni/caricamento); build, 518/518, e2e mirati 22/22.

- T-52 (18/12/2026) — Radice React unica: rimossi i `createRoot` per contenitore da `src/app/viste.jsx`; i contenuti chiesti da `app.js` con `window.Interfaccia.monta/html/smonta` sono portali della radice principale (`<Portali />` in `src/app/main.jsx`) oppure slot interni a Shell (`#nav-voce` con `SlotInterfaccia`), con pulizia dei portali interni quando un contenitore viene ridisegnato. Anche i pannelli dinamici (`ui/pannelli.js` → `window.Pannelli`) inoltrano a `window.Interfaccia`: i componenti sono registrati nella stessa radice. Verifica: build, 518/518, e2e mirati 66/66, accessibilità 6/6, controllo DOM con una sola `__reactContainer$` su body.

- T-53 (18/12/2026) — Seguito della migrazione React: `ErrorBoundary` attorno a `<Shell />` e `<Portali />`; budget di prestazioni in `scripts/verifica-budget.js` (`npm run budget`, in coda a `build:ui`, test `tests/prestazioni.test.js`); stato React `src/app/statoInterfaccia.js` per menu, impostazioni e pannelli flottanti (`PannelliFlottanti` in `viste.jsx`, `window.Interfaccia.stato/pannello`), azioni React per i comandi dell'involucro (`src/app/azioni.js`, `window.Interfaccia.registra/azione`); rimossi `data-involucro`, shim `:where(...)` e 41 regole CSS non più usate; stato dati disegnato dal componente `StatoDati` invece che da `statoDatiHTML`; e2e con orologio fisso per i test sull'età dei dati e attesa deterministica del canvas nella mappa offline; test di architettura estesi (niente `innerHTML`/`outerHTML`/`dangerouslySetInnerHTML`, globali ammessi solo in `main.jsx`, `pannelli/main.jsx` e `installaApp`, stato React senza `data-involucro`). Resta da completare: migrazione del markup a stringhe di `app.js` e del parser `DOMParser` di `viste.jsx` per percorso, orari, linea, ricerca e pannelli legacy; migrazione delle altre mutazioni DOM e dei listener di `app.js`.

- T-54 (18/12/2026) — Viste React vere per ricerca, percorso, orari e linea: nuovi componenti JSX `src/app/ricerca.jsx` (`SuggerimentiRicerca`, `ContestoRicerca`), `src/app/percorso.jsx` (`RisultatoPercorso`, `DettaglioPercorso`, `ControlliPercorso`, `PannelloQuando`, `TimerBiglietto`, `LivePercorso`, `GiudizioAffidabilita`), `src/app/orari.jsx` (`VistaOrari`, `ProssimiPassaggi`) e `src/app/linea.jsx` (`VistaLinea`, `MexLive`), con `Pulsante`/`Select`/`Input`/`Icona` condivisi in `src/app/base.jsx`; `app.js` prepara solo modelli di dati e chiama `Interfaccia.monta`, mantenendo ID, classi, attributi `data-*` e testi usati dai test. Rimossi i costruttori HTML morti delle viste migrate; restano stringhe markup solo per mappa, onboarding, impostazioni e diagnostica.

- T-55 (18/12/2026) — Mutazioni DOM imperative di app.js nello stato React, prima parte (menu, pannelli, controlli dell'involucro): slice `shell` in `src/app/statoInterfaccia.js` (`aggiornaShell` con merge profondo e congelamento, esposta come `window.Interfaccia.shell` da `main.jsx`) per pannelli, menu, banner, toast, avvisi, onboarding, stato rete, badge e classi di `body`; `Shell.jsx` e `PannelliFlottanti` leggono lo stato e emettono azioni; listener post-ridisegno registrati in `collegaEventi` (delega `change` su `#sheet-corpo`, azioni per interruzioni, push, avvisi, offline), rimossi `collegaEvento`/`collegaCampi`/`collegaRisultato`. Restano fuori da questo blocco navigazione, marker mappa, onboarding e alcune viste.

- T-56 (18/12/2026) — Viste restanti e fine del parser HTML: nuovi componenti JSX in `src/app/restanti.jsx` (`MappaNonDisponibile`, `ZonaIndicatore`, `ZonaScheda`, `PinUtente`, `MenuPunto`, `SegmentiProgresso`, `OpzioniFeriale`, `RiepilogoPendolarismo`, `NotaPannello`, `BusNavMarker`, `InfoMenu`, `LogErrori`, `SlideOnboarding`) montati con `window.Interfaccia.monta`; `app.js` non usa più `Interfaccia.html`; rimossi da `viste.jsx` il parser `DOMParser` (`parseHtml`, `convertiNodo`, `Html`) e il bridge `html`, rimossi da `main.jsx` export e funzione. Stessi ID, classi, `data-*` e testi; corretta la riconciliazione React degli interruttori onboarding con chiavi per campo.

- T-57 (18/12/2026) — Mutazioni DOM in stato React, seconda parte (navigazione, marker mappa, testo nav-bus, convenienza e timer): sezione `nav` e campo `bigliettoTimer` in `src/app/statoInterfaccia.js`; `Shell.jsx` rende `#nav`, `#nav-fondo`, `#nav-reroute`, `#nav-bus`, icone voce e segmenti di progresso dallo stato; `app.js` aggiorna navigazione e `nav-bus` solo con `aggiornaShell`; `TimerBigliettoLive` in `percorso.jsx` legge `bigliettoTimer`; il confronto convenienza vive nello stato locale di `Biglietto`; marker mappa (pin, utente, menu punto, interruzioni, bus fermata e bus di rete) e `BusNavMarker`/`ZonaScheda` sono componenti React in `restanti.jsx` montati su nodi ospite; rimossi `scriviTesto`, `aggiornaConvenienza` e i listener `input`/`toggle` dedicati.
