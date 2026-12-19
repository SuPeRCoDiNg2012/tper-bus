# Changelog team — T-63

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
