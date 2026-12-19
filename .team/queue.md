# Coda dei turni — T-63

1. [done] Idea Maker + UI Designer — priorità dei 15 rilievi QA ordinati per valore (onboarding, testo molto grande, accessibilità tastiera e contrasto, gerarchia/tocchi, mappa/home, admin).
2. [done] Coder — fix in `src/app/`, `app.js`, `utilita.js`, `tokens.css`, `legale.css`, `src/admin/`, `src/legale/`, `src/changelog/`; bundle rigenerati, cache v525 → v526.
3. [done] Tester — `npm test` 532/532; suite e2e completa 222/222 (desktop 109, telefono 109, PWA 4) in 9,5 min; test unit/e2e estesi.
4. [done] Code Reviewer + Security + Performance — revisione diff senza blocchi, nessun nuovo flusso dati, budget ok.
5. [done] Docs Writer — PLAN, CHANGELOG, DECISIONS, STATUS, TEST_REPORT, SCOREBOARD, IDEAS, UI_SPEC, PERF, ARCHITECTURE, SECURITY.
6. [done] T-64 — Tester: helper DOM equivalente ad axe-core (`e2e/accessibilita-helper.js`) e test su home, menu, impostazioni, fermata, percorso, pannelli, avviso, tema scuro+alto contrasto e admin; corretti `aria-controls` admin e token scuro+alto contrasto; solo Chromium disponibile, WebKit/Firefox e baseline pixel rimandati.
7. [dopo] T-65 — Tester/UI: baseline visive con soglia e mascheramento, progetto WebKit/Firefox se installabili, screen reader reali.
8. [bloccato — CEO] D-01 — DevOps: deploy del Worker con la rotta `/treni-stazione` (richiesta in `inbox/ceo_decision.md`); resta fermo finché il CEO non autorizza.
