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

- Interfaccia shadcn/ui (16/12/2026): ricostruiti token e componenti dell'interfaccia con il design system di shadcn/ui in index.html e legale.css (Button, Input, Card, Alert, Sheet, Dialog, Tabs, Switch, Badge; raggi 6/8/10/14px; tema chiaro e scuro), mantenendo classi e ID usati da app.js e dai test. Nessuna modifica ad app.js; cache v493 → v494.

- Easter egg fuori dalle righe delle fermate (16/12/2026): `metaFermata` in app.js filtra i servizi speciali attivi prima di mostrare le linee, quindi ricerca, home, mini-card e condivisione fermata non mostrano più SANTA EXPRESS (o altri servizi speciali). Nella scheda della fermata restano visibili nel tab Linee. Cache v494 → v495; test unitari 513/513; e2e Santa Express 4/4 (desktop, telefono).

- Pipeline treni sbloccata (16/12/2026, cache v497):
  - `scripts/freschezza.js`: `secondaDomenica`, `periodoStagionale`, `scegliPeriodo` (adotta il PDF se più recente, tiene il JSON se valido, usa il calendario se scaduto).
  - `scripts/periodi-validita.json`: S1/SFM a 20261213–20270612 (S2A 20261213–20271211); `periodi-validita.js` espone `aggiorna()` e il workflow committa il file quando cambia.
  - `aggiungi-s1.js` e `aggiungi-sfm.py`: validità letta dal PDF/copertina; edizione precedente ri-taggata col periodo del JSON con avviso, edizione nuova adottata e salvata in automatico; niente più blocco se SFMBO pubblica in ritardo.
  - S1A Porretta viene dalle 56 corse di `aggiungi-s1.js` (23 andata, 33 ritorno, prima corsa 05:15 e 08:17→09:30 ripristinata); `aggiungi-sfm.py` tiene la linea e aggiunge solo il ramo Pianoro (27 corse). Deduplicate le corse SFM identiche (S1B 28, S3 45, S4A 23, S4B 49, S5 55).
  - `scadenze.js`: PDF S1 dell'edizione precedente = avviso con promemoria (S2A e PDF più recente restano errore).
  - Dati rigenerati in locale il 16/12/2026: `versione.json` b777c908… data 2026-12-16, 9713 fermate, 248 linee, 31543 corse, 1712 forme; S1A 83 corse (56 Porretta + 27 Pianoro), totale corse treno 4016.
  - Test allineati ai dati nuovi (incluso test anti-duplicati SFM); `npm test` 518/518; `node scripts/scadenze.js --oggi 2026-12-16` exit 0. Modifiche non ancora committate.

- Restyle shadcn/ui completato (16/12/2026, cache v498):
  - `index.html`: la classe base `.btn` è la variante secondaria grigia (non più rossa); il rosso resta su `.btn-primario`. Aggiunti agli stessi token i comandi rimasti fuori: `proposta-push`, chip (avvisi, filtri, preferiti, suggerimenti, vuoti), pulsanti outline/ghost (Torna alle soluzioni, Riprova, Vedi tutte, ecc.), campi di data/ora e select, navigazione, foglio admin in-app e menu della mappa. Corretti i testi bianchi della barra di navigazione (erano illeggibili su fondo chiaro).
  - `legale.css`: token shadcn/ui completi (chiaro e scuro di sistema), intestazione con barra chiara, tabelle con bordo e intestazione muted, note come Alert, link con rosso leggibile anche in scuro (--rosso-testo). vale per privacy, termini, cookie, note legali, changelog e admin.
  - `admin.html`: card, pulsanti (primario/secondario/piccolo), campi, tab, pillole, KPI, anteprime e barra di salvataggio con i token condivisi; tema scuro di sistema.
  - Verifica: `npm test` 518/518; controllo browser (Chromium, 390×844 e pagine legali/admin) con `.btn` base rgb(244,244,245) in chiaro e rgb(39,39,42) in scuro (mai rosso), `.btn-primario` rgb(193,18,31), nessun `.btn` senza variante nel DOM; screenshot controllati di app, note legali e admin in chiaro e scuro; `npm run bump` v497 → v498. Nessuna modifica ad app.js.

- Migrazione admin a React + Vite + Tailwind v4 + shadcn/ui (16/12/2026, cache v499):
  - Sorgenti in `src/admin/` (AdminApp e cinque schede) e componenti shadcn/ui in `src/components/ui/`; tema chiaro/scuro con gli stessi token di legale.css.
  - Build `npm run build:ui` (Vite 8 in modalità libreria) → `ui/admin.js` e `ui/admin.css`, committati; `admin.html` ridotta a shell con `#radice-admin`; rimosso il vecchio `admin.js`.
  - Stessi ID, ruoli, `data-*` e testi: login e sessione, schede da hash, auto-aggiornamento ogni 5 minuti, configurazione con conferme, servizi con ricerca e corse, notifica a tutti con paginazione e storico, dati e sistema.
  - Verifica: build ok; `npm test` 518/518; e2e `e2e/admin.spec.js` 7/7 su desktop e 7/7 su telefono; controllo Chromium chiaro/scuro di accesso, panoramica, configurazione, servizi, notifica e dati senza errori console; screenshot rimossi. `npm run bump` v498 → v499.

- Migrazione pagine legali a React + Vite + Tailwind v4 (16/12/2026, cache v500):
  - Sorgenti in `src/legale/` (`main.jsx`, `Legale.jsx`, `ui.jsx`, pagine `Privacy`, `Termini`, `Cookie`, `NoteLegali` bilingui IT/EN); token shadcn/ui estratti in `src/tokens.css` e condivisi da `src/index.css` e `src/legale.css`.
  - `vite.legale.config.mjs` produce `ui/legale.js` e `ui/legale.css` (senza cancellare il bundle admin) dentro `npm run build:ui`.
  - `privacy.html`, `termini.html`, `cookie.html`, `note-legali.html` ridotte a shell con `#radice-legale` e `data-pagina`; rimossi gli script inline pesanti, resta solo il set di lingua iniziale. Titolo, lingua, testi e link uguali a prima.
  - `sw.js`: precarica `ui/legale.js` e `ui/legale.css`; le quattro pagine e i due file del bundle sono in network-first.
  - Verifica: build ok; `npm test` 518/518; e2e pagine legali 2/2 (desktop+telefono), admin desktop 7/7, PWA 4/4; controllo Chromium desktop/telefono chiaro/scuro senza errori console né overflow. `npm run bump` v499 → v500.

- Migrazione changelog a React + Vite + Tailwind v4 (16/12/2026, cache v501):
  - Sorgenti in `src/changelog/` (`main.jsx`, `Changelog.jsx` bilingue IT/EN) e `src/changelog.css`; `vite.changelog.config.mjs` come terzo passo di `npm run build:ui` produce `ui/changelog.js` (330,6 kB / 87,4 kB gzip) e `ui/changelog.css` (20,1 kB / 4,7 kB gzip) senza cancellare gli altri bundle.
  - `scripts/genera-changelog.js` scrive `src/changelog/dati.json` (245 voci, 16/12/2026) e ricostruisce subito il bundle con Vite; `changelog.html` è una shell con `#radice-changelog`, lingua iniziale inline e stessi selettori e2e (`div.en`/`div.it`, `p.nota.en`/`p.nota.it`, `footer.en`/`footer.it`, `[data-lang-switch]`).
  - `sw.js`: precarica `ui/changelog.js` e `ui/changelog.css` e li mette in network-first insieme a `changelog.html`; README aggiornato.
  - Verifica: build ok; `npm test` 518/518; e2e changelog inglese 2/2 (desktop+telefono) e PWA 4/4.
  - Aperto: `legale.css` non è più caricato da nessuna pagina (resta su disco per `app playstore/scripts/sincronizza-web.js`).

- Migrazione pannelli informativi a React + Vite + Tailwind v4 (16/12/2026, cache v502):
  - Sorgenti in `src/pannelli/` (`main.jsx` con `window.Pannelli`, `StatoServizio.jsx`, `Faq.jsx`, `Dati.jsx`, `testo.js`) e `src/pannelli.css`; `vite.pannelli.config.mjs` come quarto passo di `npm run build:ui` produce `ui/pannelli.js` (353,3 kB / 92,6 kB gzip) e `ui/pannelli.css` (50,5 kB / 7,7 kB gzip).
  - `app.js` non costruisce più HTML per Stato del servizio, FAQ e I tuoi dati: `apriPannelloReattivo` monta i componenti React dentro lo scheletro `.impostazioni` di `apriPannello`; FAQ e messaggi bilingui passano da `Lingua.traduci` solo in inglese. Rimossa `DOMANDE_FREQUENTI` da `app.js` (ora in `Faq.jsx`).
  - `index.html`: link a `ui/pannelli.css` prima dello stile inline, script modulo `ui/pannelli.js`, rimosse le regole CSS legacy di `.stato-servizio`, `.dati-azioni` e dell'input di ricerca FAQ; `sw.js` precarica e mette in network-first `ui/pannelli.js` e `ui/pannelli.css`.
  - Verifica: `npm run build:ui` ok; `npm test` 518/518; e2e mirati app 4/4 (desktop+telefono), inglese FAQ/dati/stato 2/2, accessibilità 6/6, PWA 4/4; controllo Chromium 390×844 chiaro/scuro/inglese sui tre pannelli senza overflow né errori JavaScript. `npm run minifica` (app.min.js 370.083 byte).

## Aperto
- (nessuno)

- Migrazione pannelli dinamici a React + Vite + Tailwind v4 (16/12/2026, cache v504):
  - Sorgenti in `src/pannelli/`: `ElencoAvvisi.jsx` (Notizie TPER e Deviazioni: ricerca, filtri mie linee/città, riepilogo, tenuti, scadute, tessere linea, ascolto, link), `AvvisiServizio.jsx`, `StatoApp.jsx`, `Interruzioni.jsx`; `main.jsx` ora riusa la radice React negli aggiornamenti senza rimontare e smonta solo alla riapertura.
  - `app.js`: `apriElencoAvvisi` tiene lo stato e passa dati/callback al componente; `apriNotizie`/`apriDeviazioni` passano date e fonti strutturate; `apriAvvisi`, `apriDettagliStato` e `mostraInterruzioni` usano `apriPannelloReattivo` + `window.Pannelli`; rimossi HTML stringa e `schedaAvviso`/`tessereLinea` legacy.
  - `tests/icone.test.js`: la stella degli avvisi tenuti è ora verificata in `src/pannelli/ElencoAvvisi.jsx` (lucide-react) invece che in `app.js`.
  - `npm run build:ui` ok; `npm test` 518/518; e2e mirati: notizie/deviazioni/tenuti/badge 10/10 (desktop+telefono), inglese 2/2, interruzioni 2/2, smoke temporaneo Avvisi di servizio e Stato dell'app 2/2; `node --check app.js` ok; `npm run bump` v502 → v504.
  - Restano legacy involucro di `index.html` (markup statico, CSS inline) e logica/moduli di `app.js`; nessun pannello informativo costruisce più HTML in `app.js`. Suite e2e completa non rieseguita; modifiche non committate.

- Migrazione involucro app a React + Vite (16/12/2026, cache v505):
  - Nuovo blocco `src/app/`: `shell.html` (markup statico dell'app, 618 righe, tutti gli 80 segnaposto icona), `app.css` (CSS storico spostato dall'inline, 2034 righe), `main.jsx` che monta il markup con React in modo sincrono (`flushSync`) prima dei moduli defer.
  - `vite.app.config.mjs` produce `ui/app.js` (251,3 kB / 75,3 kB gzip, IIFE classico) e `ui/app.css` (145,7 kB / 25,1 kB gzip), ultimo passo di `npm run build:ui`; nuovo script `npm run build:app`.
  - `index.html` è ora una shell di ~50 righe: link a `ui/app.css`, `#radice-app`, `ui/app.js`, poi i moduli esistenti tra cui `app.min.js`.
  - `sw.js`: precarica e serve in network-first `ui/app.js` e `ui/app.css`; cache v504 → v505.
  - Test aggiornati: `icone.test.js` legge `src/app/shell.html`; `interfaccia.test.js` unisce `index.html` e `shell.html`; `mappa.test.js` legge le regole da `src/app/app.css` e gli script da `index.html`.
  - Verifica: `npm run build:ui` ok; `npm test` 518/518; e2e mirati app 6/6 (desktop+telefono), PWA 4/4; controllo visivo Chromium 390×844 della home, layout invariato. Suite e2e completa non rieseguita; modifiche non committate.
  - Resta in JS classico la logica di `app.js` e dei moduli di calcolo (nessuna pagina HTML legacy rimasta).

- Interfaccia shadcn/ui + animate-ui (16/12/2026, cache v506):
  - Installati `@animate-ui/react`, `motion` e `radix-ui`; `src/components/ui/tabs.jsx` usa la primitiva Radix animata di animate-ui (indicatore che scorre e transizione tra i pannelli nella scheda admin).
  - Nuovo `src/components/ui/accordion.jsx` su primitiva Accordion animata di animate-ui; il pannello FAQ usa `Input` shadcn e `Accordion` shadcn animato con ricerca invariata (voci filtrate con `hidden` e `data-voce`). Test e2e FAQ aggiornati al nuovo markup.
  - `src/app/app.css`: rifinitura shadcn/new-york di ricerca, bottoni, sheet, mini-scheda, chip, avvisi e pannelli; animazioni d'ingresso di pannelli e dialoghi e transizione del drawer con rispetto di `prefers-reduced-motion`.
  - Build: `vite.config.mjs` e `vite.pannelli.config.mjs` con `inlineDynamicImports` per evitare chunk `.mjs` separati non in precache; `ui/pannelli.js` 638,5 kB / 175,1 kB gzip, `ui/app.css` 146,8 kB / 25,4 kB gzip, `ui/admin.js` 517,1 kB.
  - Verifica: `npm run build:ui` ok; `npm test` 518/518; e2e FAQ 2/2, inglese 2/2, admin desktop 7/7, PWA 4/4; controllo visivo home 390×844. Suite e2e completa non rieseguita; modifiche non committate.

- Motore a moduli ES gestiti da Vite (16/12/2026, cache v507):
  - 25 moduli root (`utilita.js` … `linee-testo.js`) convertiti in ESM mantenendo `require` Node (export default + nominati) e `window.X = API` nel browser; `deviazioni.js` usa `Risultato` per non scontrarsi con la costante URL `API`; `vista-percorso.js` importa `Icone` e `Utilita` via ESM.
  - `app.js` è un modulo ES con 25 import espliciti, senza wrapper IIFE né `const X = window.X`; rimosso il duplicato di `secondiAdesso`. `vite.engine.config.mjs` compila tutto in `app.min.js` classico (IIFE, terser) in `.tmp-motore`; `scripts/minifica.js` lo sposta in root e aggiunge l'intestazione con byte e impronta di `app.js`; `npm run build:ui` ora termina con `minifica`.
  - `index.html` carica solo `vendor/maplibre-gl.js` e `app.min.js` (rimossi i 25 script); `sw.js` precarica e mette in network-first solo `app.min.js` e gli asset UI/vendor; `tests/{helpers,interfaccia,mappa,pwa}.test.js` adattati; e2e `app.spec.js` modifica il bundle unico per gli stub Push/BusOne.
  - Verifica: `npm run build:ui` ok (`app.min.js` 581.540 byte); `npm test` 518/518; e2e desktop mirati 14/14 (smoke, push, guardia, GPS BusOne), PWA 4/4. Suite e2e completa non rieseguita; modifiche non committate.

- Rifinitura shadcn/ui + animate-ui su tutta l'app (17/12/2026, cache v507 → v508):
  - Ripristinate due regressioni della migrazione ESM: `Icone.idrata()` all'inizio di `avvia()` in `app.js` (gli 80 segnaposto `[data-icona]` della shell tornano SVG Lucide) e l'avvio automatico in `lingua.js` (la traduzione inglese torna attiva).
  - `src/app/app.css`: barra (icon button, search-box, anello di focus), ricerca (campi InputGroup, preferiti, righe Command, ingresso animato), sheet e tab (raggi `--r-xl`, tab shadcn, transizioni), menu e impostazioni (Sheet laterale arrotondato, voci con hover/focus/stati, switch, summary, ingresso a cascata delle voci), pannelli (`data-reattivo` padding, note, badge); corretti i token `--ok-sfondo`/`--ok-bordo` in tema scuro.
  - Pannelli React: `ElencoAvvisi` (Input con icona, Button per chip/azioni/linea, Badge, Fade animate-ui per scheda), `StatoServizio` (Card + Badge), `Dati` (Card + Button), `Interruzioni`/`AvvisiServizio` (Fade + Button + Card/Badge), `StatoApp` (Button), `FAQ` (Input con icona + Card + Accordion animate-ui).
  - `src/pannelli.css`: reset base di `button` e `border-color: var(--border)` nel layer base.
  - Verifica: `npm run build:ui` ok (`ui/app.css` 158,08 kB / 26,67 kB gzip, `ui/pannelli.js` 645,87 kB / 176,83 kB gzip, `ui/pannelli.css` 50,72 kB / 7,87 kB gzip, `app.min.js` 583.817 byte); `npm test` 518/518; e2e app mirati 32/32 (desktop+telefono), accessibilità 6/6, PWA 4/4; inglese 10/12 (i 2 test «onboarding, home, stato dati e toast» si fermano su «data out of date»: dataset locale al 16/12/2026, 1 giorno fa, sotto la soglia di 3 giorni); controllo Chromium 390×844 chiaro/scuro su home, ricerca, menu, impostazioni, FAQ, notizie, dati e stato del servizio (0 segnaposto icona residui, barra 56 px, ricerca 52 px). Suite e2e completa non rieseguita; modifiche non committate.

- Pannelli leggeri e build senza avvisi (17/12/2026, cache v508 → v509):
  - `ui/pannelli.js` scende da 645,87 kB (176,83 kB gzip) a 380,09 kB (98,96 kB gzip): i pannelli non importano più `@animate-ui/react` né `motion`.
  - `src/components/ui/accordion.jsx` è un accordion shadcn leggero con stato React, ARIA (`aria-expanded`, `aria-controls`, `role="region"`, `inert` da chiuso), frecce/Home/Fine e transizione CSS su `grid-template-rows`; l'API usata da FAQ resta la stessa.
  - `ElencoAvvisi`, `Interruzioni` e `AvvisiServizio` usano `.scheda-entra` con ritardo CSS al posto di `Fade`; in `src/pannelli.css` le animazioni sono spente con `prefers-reduced-motion`.
  - `vite.config.mjs` e `vite.pannelli.config.mjs` usano `rolldownOptions.output.codeSplitting: false` al posto di `inlineDynamicImports` deprecato: nessun avviso e restano un solo `ui/admin.js` e un solo `ui/pannelli.js`, entrambi in precache.
  - Verifica: `npm run build:ui` ok senza avvisi (`ui/pannelli.js` 380,09 kB / 98,96 kB gzip, `ui/pannelli.css` 51,17 kB / 8,04 kB gzip, `app.min.js` 583.817 byte); `npm test` 518/518; e2e app mirati 18/18 (desktop+telefono), PWA 4/4; test Chromium su accordion (apertura/chiusura, single/collapsible, frecce, filtro, reduced-motion) e ingresso schede, nessun errore console. Suite e2e completa non rieseguita; modifiche non committate.

- Build dell'involucro senza dipendenze dall'ordine (17/12/2026, cache v509 invariata):
  - `vite.config.mjs` (admin) usa `emptyOutDir: false` come gli altri config che scrivono in `ui/`: `vite build` da solo non cancella più `ui/app.css`, `ui/app.js` né gli altri bundle.
  - Nuovo `scripts/verifica-bundle-ui.js` (`npm run verifica-bundle`), ultimo passo di `npm run build:ui`: controlla che i 10 file in `ui/` e `app.min.js` esistano e non siano vuoti; elenca i mancanti e termina con exit 1.
  - Verifica: `npm run verifica-bundle` ok (11 file), exit 1 con `ui/legale.css` spostato (poi ripristinato); `npx vite build` da solo lascia invariati gli altri 9 file (hash uguali); passi in ordine inverso ok; `npm run build:ui` ok con controllo finale; `npm test` 518/518. Nessun bundle runtime modificato: cache resta v509.

- Involucro React montato direttamente sotto body (17/12/2026, cache v509 → v510):
  - `index.html` non ha più `div#radice-app`; `src/app/main.jsx` converte `src/app/shell.html` in elementi React (attributi, stile inline, `value` → `defaultValue`, booleani) e monta i 25 nodi di primo livello direttamente sotto `body` con `createRoot(document.body)`: niente `div#app-shell`, `#avvio`/`#mappa`/`#barra` hanno `parentElement === document.body`.
  - Verifica layout: posizione, dimensioni e stile dei nodi principali in home, menu, impostazioni, FAQ e ricerca confrontati prima/dopo su 390×844 e 1280×800: 0 differenze; screenshot controllati (differenze solo per caricamento mappa/timing). `ui/app.js` 253,51 kB / 76,38 kB gzip; `ui/pannelli.css` 51,39 kB / 8,06 kB gzip; `ui/app.js` e `index.html` senza stringhe `app-shell`/`radice-app`.
  - Verifica test: `npm run build:ui` ok (Bundle UI ok), `npm test` 518/518, `tests/pwa.test.js` 7/7 dopo il bump; e2e app mirati 56/58 (i 2 falliti sono desktop+telefono su «lo stato dei dati mostra età e Riprova in home, percorso e fermata»: il dataset locale al 16/12/2026 mostra «Dati al 16/12/2026 · 1 g fa», sotto la soglia di 3 giorni per «dati non aggiornati»), accessibilità 6/6, PWA 4/4, inglese FAQ/dati/notizie 2/2. Suite e2e completa non rieseguita; modifiche non committate.
- Migrazione React, prima ondata (17/12/2026, cache v510 → v511):
  - `src/app/Shell.jsx` (22 componenti, 80 `Icona`, 86 `Button`, 9 `Input`, 2 `Select`); rimosso `src/app/shell.html` e il parser HTML di `src/app/main.jsx`; rimosso `Icone.idrata()` da `avvia()`.
  - `src/app/viste.jsx` + `window.Interfaccia`: `BannerConfig`, `BannerAvvisi`, `ListaEvitate`, `ListaFermateEvitate`, `ListaViaggi`, `Preferiti`, `IconaSola`, `RigaStato`, `MenuRecente`, `PuntiOnboarding`, `PannelloImpostazioni`; 16 innerHTML di app.js sostituiti (da 54 a 38).
  - `src/components/icona.jsx`; `icone.js` esporta `percorso`; `Button` con primitiva animate-ui e size `shell`; `Input`/`Select` con prop `shell`; `accordion.jsx` di nuovo con animate-ui; `pannelli.css` senza `.acc-content` e con `@source "./app/**"`.
  - `tests/icone.test.js` e `tests/interfaccia.test.js` leggono `Shell.jsx` invece di `shell.html`.
  - Verifica: confronto DOM/stili prima/dopo (814 nodi, 241 elementi) → 0 differenze di stile, solo `tabindex="0"` aggiunto da motion; `npm run build:ui` ok; `npm test` 518/518; e2e mirati 50/50 (desktop+telefono) dopo il fix `flushSync`; accessibilità 6/6; PWA 4/4; nessun errore console. Suite e2e completa non rieseguita.
  - Resta da migrare: 38 innerHTML in app.js (viste grandi percorso/orari/linea/ricerca, onboarding, info, log errori, stato dati, marker mappa); le pagine HTML e i pannelli erano già React.

- Migrazione React delle viste dinamiche (17/12/2026, cache v511 → v512):
  - `app.js` non contiene più `innerHTML` né `outerHTML`: tutti i 38 casi rimasti (percorso, orari, linea, ricerca, onboarding, info, log errori, stato dati, marker e menu mappa) passano dal bridge `window.Interfaccia.html/smonta/monta` (oppure `Interfaccia.monta` per i nodi creati con `createElement`).
  - `src/app/viste.jsx`: parser HTML→React con DOMParser (`convertiNodo`/`convertiFigli`/`iconaDaSvg`); `<button>`→Button shadcn/animate-ui (`variant="ghost"`, `size="shell"`), input testuali→Input shell, `<select>`→Select shell con `defaultValue` dall'option selected, checkbox/radio/file/range/hidden/color nativi, SVG Lucide→`Icona`; `IconaSola` accetta anche classe/fill/stroke/strokeWidth; nuovo componente `EtichettaQuando`; `html()` ripristina il fuoco sul nodo equivalente nuovo (id o attributo data-*) dopo il rimontaggio.
  - Contenitori annidati resi come host vuoti e riempiti con `Interfaccia.html`: stato dati in home (`[data-stato-dati-home]`), riepilogo (`.riep-stato-dati`), linea (`.linea-stato-dati`); `#btn-quando`, `#b-timer` e `#mex-live` montati dopo il markup esterno.
  - `Shell.jsx`: `<Select shell id="menu-feriale-luogo" />` senza figli, riempito da `renderFeriale`.
  - Verifica: `node --check app.js` ok; `npm run build:ui` ok (`ui/app.js` 485,74 kB / 151,42 kB gzip, `ui/pannelli.js` 644,95 kB / 176,57 kB gzip, `app.min.js` 581.766 byte, 11 bundle presenti); `npm test` 518/518; `e2e/accessibilita.spec.js` 18/18 (3 ripetizioni per desktop e telefono); e2e app mirati 18/18 (desktop+telefono) e direzione linea 4/4; `e2e/inglese.spec.js` 10/12 (2 falliti solo per «1 d ago» invece di «data out of date»: dataset locale 16/12/2026, sotto la soglia di 3 giorni); `e2e/pwa.spec.js` 3/4 con «la mappa si disegna offline» passato in esecuzione isolata (1/1, flaky noto della mappa offline). Suite app completa eseguita prima dell'ultimo ritocco al fuoco: desktop 74/77 (2 falliti sulla direzione linea, risolti dal fix select e verificati 4/4; 1 fallimento noto sulla data), telefono 75/77 (1 fallimento noto sulla data, 1 test FAQ/dati passato in esecuzione isolata). Modifiche non committate.

- Button, Input e Select con varianti e utility shadcn/ui (17/12/2026, cache v512 → v513):
  - `src/components/ui/button.jsx`: rimossa la size `shell`; `buttonVariants` si applica sempre. `input.jsx` e `select.jsx`: rimossa la prop `shell`, utility shadcn sempre attive.
  - `Shell.jsx` (86 Button, 6 Input, 2 Select), `viste.jsx` (Pulsante e parser HTML→React): scelte varianti e misure reali (default/secondary/outline/ghost/link; default/sm/lg/icon) per ogni comando; `data-involucro` sui soli componenti dell'involucro.
  - `src/app/app.css`: regole `:where(...)` non a livelli per `[data-involucro]` riportano i valori di base del browser (display, misure, padding, bordo, raggio, gap, tipografia, ombra, disabilitato) così le classi storiche restano prioritarie e il layout non cambia; `svg:where(.lucide)[style*="--icona-dim"]` usa la misura dell'icona al posto di `[&_svg]:size-4`; `src/components/icona.jsx` imposta `--icona-dim`.
  - Verifica layout: confronto posizioni/misure/stili prima/dopo su 12 schermate (home, menu, impostazioni, ricerca, risultati, fermata, linea, percorso, quando, onboarding, info, dialoghi nascosti) per desktop 1280×800 e telefono 393×852: 0 differenze reali; restano solo scostamenti di timing di animazioni/caricamento (barra in ingresso, mini-card, marker mappa, altezza sheet) e il cursore pointer di shadcn sui pulsanti che prima non lo avevano.
  - Verifica: `npm run build:ui` ok (11 bundle); `npm run bump` v512 → v513; `npm test` 518/518; e2e mirati 22/22 (desktop+telefono: primo avvio, orari fermata, linea da fermata, fermata filtra, testo grande, preferiti, promemoria feriale, finestra data e ora, pulsanti principali, barra percorso, dati/FAQ). Suite e2e completa non rieseguita; modifiche non committate.

- Radice React unica (18/12/2026, cache v514 → v515):
  - `src/app/viste.jsx`: rimossi `createRoot` per contenitore; i contenuti di `window.Interfaccia` sono portali della radice principale (`Portali`, creati in `src/app/main.jsx`) con `createPortal`, aggiornati in modo sincrono con `flushSync` e con la stessa pulizia del fuoco di `html()`. I portali dei contenitori interni vengono rimossi quando il contenitore esterno viene ridisegnato o svuotato; quelli scollegati dal DOM vengono scartati all'aggiornamento successivo.
  - `Shell.jsx`: `#nav-voce` usa `SlotInterfaccia` (slot interno all'albero React) con l'icona iniziale `volume-x`; gli altri contenitori di Shell ricevono il contenuto con un portale della stessa radice. Nessun contenitore riceve più una seconda radice React.
  - `src/app/main.jsx` monta `<Shell />` e `<Portali />` in un'unica `createRoot(document.body)`; `src/pannelli/main.jsx` non crea più radici: i componenti dei pannelli sono registrati in `viste.jsx` e `window.Pannelli` inoltra a `window.Interfaccia` (i pannelli restano nello stesso albero).
  - Verifica: `npm run build:ui` ok (11 bundle, `ui/app.js` 545,01 kB / 170,38 kB gzip, `ui/pannelli.js` 0,60 kB / 0,25 kB gzip, `ui/pannelli.css` 51,42 kB); `npm run bump` v514 → v515; `npm test` 518/518. E2e mirati desktop+telefono: 26/26 + 20/20 + 20/20 (orari, linea, preferiti, promemoria, home, dati/FAQ, GPS/navigazione, configurazione, menu, MEX, avvisi/deviazioni, onboarding, fermata filtra con `#mappa-avviso`, barra percorso, riepilogo, navigazione offline, interruzioni, pannelli servizi/notizie/deviazioni/novità, esporta/reimporta); `e2e/accessibilita.spec.js` 6/6. Controllo DOM Playwright: `__reactContainer$` presente solo su `body` (anche con menu e pannelli aperti), `#nav-voce` non è una radice e l'icona passa da `volume-2` a `volume-x` con il cambio voce; nessun errore di pagina. Suite e2e completa non rieseguita; modifiche non committate.
