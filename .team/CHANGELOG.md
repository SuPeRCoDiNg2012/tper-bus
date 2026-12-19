# Changelog team — T-65

## 19/12/2026 — T-65 Tempi reali, identità corsa e stime solide
- Nuovi moduli puri `tempo.js` (Europe/Rome, ora legale, giornata di servizio 03:00, 24:xx, sync HTTP/feed e avviso sfasamento), `rete.js` (timeout e sospensione dopo errori), `realtime.js` (stime con fonte/età/confidenza e TTL) e `valutazione.js` (errore medio, errore sistematico, copertura, falsi abbinamenti, cancellazioni mancate, confronto replay).
- `busone.js`: incrocio su orario di tabella e `corsaId`, ritardo interpolato tra fermate, cancellazioni trip-level; `treni-live.js`: numero treno, fermate, ambiguità rifiutata, cancellazione intera corsa; `treni-stazione.js`: unione per corsa, soppresse conservate, `lettoIl` sul tabellone; MEX filtrato per direzione, fermata successiva, età (max 120 s) e sospensione.
- `intelligenza.js`: probabilità cambio calibrata su distribuzione, margine accessibilità live, percentili 50/80/90, pesi recenti, limiti per linea e totali, ripiego gerarchico; `utilita.js`: `analizzaRitardi` propaga il ritardo alla discesa; `posizioni.js`: stima ETA dalla posizione GPS proiettata sul tracciato con confidenza, sgamata e fuori percorso.
- `app.js`/JSX: cache HelloBus legata a palina, giorno di servizio e versione; priorità linee vicine, pubblicazione progressiva, timeout parziale, timer adattivo; metadati live in arrivi e percorso; ricalcolo alternative con soglia e messaggio; cancellate/mancanti distinte; BusOne su tutte le tappe bus con unione GPS; avviso orologio.
- Test: 10 nuovi file di test e fixture `replay-casi.json`; `tests/treni-stazione.test.js` aggiornato. Verifica: `npm test` 564/564; `npm run build:ui` ok con budget (JS avvio 361.646/365.000 B gzip); cache v529; `qa-report/` non modificato. E2E non rieseguite.

## 19/12/2026 — T-64 Estensione QA accessibilità e regressione visiva
- Nuovo helper `e2e/accessibilita-helper.js` con controlli DOM equivalenti ad axe-core: nomi accessibili, etichette campi, alt, id duplicati, riferimenti ARIA, `aria-hidden-focus`, ruoli dialoghi, intestazioni vuote, `lang`/titolo, contrasto WCAG AA, overflow orizzontale, elementi interattivi coperti o fuori schermo, dialoghi fuori viewport.
- Nuovi test e2e su home, menu, impostazioni, fermata, percorso (anche con finestra data/ora), pannelli FAQ/Dati/Notizie/Deviazioni/Stato servizio, avviso visivo, tema scuro + alto contrasto e admin (login, panoramica, configurazione, servizi, notifica, dati).
- Bug trovati dai nuovi controlli e corretti: `aria-controls` delle linguette admin allineato agli id `scheda-*`; in tema scuro + alto contrasto i token tornano bianco/nero (testo leggibile sul pannello bianco).
- Bundle rigenerati, cache v527 → v528; `qa-report/` non modificato; solo Chromium disponibile, WebKit/Firefox e baseline pixel restano nei prossimi passi.

## 19/12/2026 — Migrazione React: navigazione, marker mappa, onboarding, percorso
- Onboarding in React puro: `SlideOnboarding` e `PuntiOnboarding` resi da `Shell.jsx` con stato `shell.onboarding`; rimossi listener `ob-*`, mount e `classList.toggle('scelto')`.
- Navigazione: pulsanti nav/reroute/riprendi collegati al registro azioni React; rimossi i listener DOM dedicati.
- Marker mappa: `creaOspite` (`Interfaccia.ospite`) monta `MarkerPin`, `PinUtente`, `MenuPunto`, `ZonaScheda`, `MarkerInterruzione`, `BusNavMarker`, `MarkerBus`, `MarkerBusTutti`; cursore hover fermate da `shell.mappa.suFermata`.
- Percorso: convenienza biglietto controllata con `useState`; selettore data/ora con stato `shell.quando` e input controllati; rimossi `EtichettaQuando`, `sincronizzaControlliQuando`, `impostaModo` e i rami modo.
- Verifica: `npm test` 532/532; `npm run build:ui` ok con budget (ui/app.js 187.660/190.000 B gzip, app.min.js 171.314/195.000); e2e mirati 30/30 (desktop+telefono) + verifica temporanea convenienza/timer; cache v526 → v527.

## 19/12/2026 — T-63 Prossimi miglioramenti UI/UX dai 15 rilievi QA
- Onboarding: `.ob-scelta*` con colore leggibile, altezza automatica e testo che va a capo (QA-01/02).
- Testo molto grande: arrivi a due livelli con destinazione, tempo e pedana senza sovrapposizioni, `min-height: 78px`; home-tabs, chips linea e righe linea a capo senza overflow orizzontale (QA-04).
- Accessibilità: focus trap e sfondo `inert` per tutti i dialoghi modali, focus riportato a chi apre e chiude (data/ora, pannelli, avviso visivo), drawer chiuso `inert`, Escape dei pannelli flottanti gestito sul documento (QA-05/06).
- Contrasto: `--muted-foreground`/`--testo-2` a `#68686F` in app, token condivisi e `legale.css`; `testoSuColore` usa `#000000` quando bianco e `#1A1A1A` non bastano; badge linea e tutti i colori di `data/linee-colori.json` ≥4.5:1 (QA-07).
- Gerarchia e tocchi: preferiti del drawer a due livelli con `.menu-pref-testo`; target 44 px nel drawer, 32 px in impostazioni/footer legali/notizie e admin; titoli avviso ≥24 px (QA-03/08).
- Mappa e home: controlli mappa sotto il banner quando `#mappa-avviso` è visibile, nascosti e non focalizzabili a scheda piena; `.riga-stato` con `pointer-events: none`; `aria-label` localizzato sul canvas MapLibre (QA-09/10/11/15).
- Admin: barre di salvataggio in flusso (non sticky), «Salva configurazione» e «Salva servizi» disabilitati senza modifiche, titolo «1 linea senza corse» (QA-12/13/14).
- Test: `tests/utilita.test.js` esteso; `e2e/accessibilita.spec.js` con nuovi test per onboarding, drawer/preferiti/mappa, dialoghi modali e testo molto grande; aggiornati `e2e/app.spec.js` e `e2e/admin.spec.js`.
- Cache app v525 → v526; bundle `ui/*` e `app.min.js` rigenerati; `qa-report/` non modificato.
- Verifiche: `node --check` ok; `npm run build:ui` ok con budget; `npm test` 532/532; suite e2e completa 222/222 in 9,5 min (desktop 109, telefono 109, PWA 4).

## 19/12/2026 — T-62 Tabellone treni da ViaggiaTreno per stazione
- `push/worker.js`: nuova rotta `GET /treni-stazione?stazione=Sxxxxx` che interroga ViaggiaTreno `/partenze` (HTTP, User-Agent browser, timeout 8 s, cache 30 s) e restituisce corse normalizzate.
- `treni-stazione.js`: client con codice `S`+RF da `data/treni-rt.json`, cache 45 s, fallback offline 10 min, formattazione destinazioni, unione con GTFS (sostituisce REG/RV nella finestra VT, tiene MEX/bus e le corse successive) e ordinamento.
- `app.js`: caricamento del tabellone alla fermata (oggi) e unione in `arriviUniti`; senza dati VT resta il GTFS.
- Test: `tests/treni-stazione.test.js` (8 test), mock e2e e test «alla stazione gli orari dei treni arrivano da ViaggiaTreno».
- Cache app v524 → v525; `app.min.js` rigenerato.
- Verifiche: `node --check` ok; `npm run build:ui` ok con budget; `npm test` 531/531; e2e desktop mirati 2/2; controllo visivo 390×844 con mock.
- Deploy del Worker non eseguito: serve autorizzazione del CEO (`.team/inbox/ceo_decision.md`).
