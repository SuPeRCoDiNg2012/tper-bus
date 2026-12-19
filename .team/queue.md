# Coda dei turni — T-62

1. [done] Architect + Idea Maker — fattibilità ViaggiaTreno, assunzioni in DECISIONS.md.
2. [done] Coder — rotta Worker `/treni-stazione` in `push/worker.js`, modulo `treni-stazione.js`, aggancio in `app.js`.
3. [done] Tester — `tests/treni-stazione.test.js` (8 test), mock e2e `treniStazione` + test in `e2e/app.spec.js`.
4. [done] Code Reviewer + Security + Performance — revisione diff, validazione input, budget.
5. [done] Docs Writer — CHANGELOG.md, ARCHITECTURE.md, UI_SPEC.md, SECURITY.md, PERF.md, IDEAS.md.
6. [bloccato — CEO] DevOps — deploy del Worker con la nuova rotta (`npx wrangler deploy --config push/wrangler.toml`); richiesta in `inbox/ceo_decision.md`, prompt in `inbox/next_prompt.md`.
7. [dopo] Estensione mappa RF alle altre fermate treno (vedi IDEAS.md).
