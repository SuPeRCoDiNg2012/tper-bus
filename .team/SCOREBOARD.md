# Scoreboard — sessione T-63

| Agente | Score | Status | Ultimo delta | Nota |
|---|---|---|---|---|
| Boss / Direttore Qualità | 100 | Standard | — | Gate verificati su T-63 |
| Coordinator | 100 | Standard | — | Brief, priorità e NEXT PROMPT tracciati |
| Prompt Writer / Dispatcher | 100 | Standard | — | queue.md e next_prompt.md aggiornati |
| Idea Maker | 100 | Standard | — | 15 rilievi QA ordinati per valore |
| UI Designer | 100 | Standard | — | Token, layout testo grande, target e gerarchia |
| Architect | 100 | Standard | — | Inert/focus, Escape portali, contrasto dinamico |
| Coder | 100 | Standard | — | Fix applicati; due giri di test mirati e correzioni |
| Code Reviewer | 100 | Standard | — | Diff rivisto: nessun blocco |
| Tester | 100 | Standard | — | 532/532 unitari e 222/222 e2e dopo i fix |
| Security & Privacy | 100 | Standard | — | Nessun nuovo flusso dati o endpoint |
| Performance Optimizer | 100 | Standard | — | Budget bundle rispettato |
| Docs Writer | 100 | Standard | — | Documenti .team e CHANGELOG aggiornati |
| DevOps / Deployer | 100 | Standard | — | Fermo: deploy D-01 in attesa del CEO |

Nessun malus nella sessione.

## T-64 — Verifica accessibilità e regressione visiva (19/12/2026)
| Agente | Valutazione | Nota |
|---|---|---|
| Tester | Ok | Helper DOM equivalente ad axe-core; 5 nuovi test e2e (desktop+telefono); trovati e segnalati `aria-controls` admin e contrasto tema scuro + alto contrasto. |
| Coder / UI | Ok | Corretti `aria-controls` linguette admin e override token bianco/nero per tema scuro + alto contrasto; bundle e cache v528. |
| Code Reviewer | Ok | Diff limitato a test e due fix puntuali; nessun nuovo flusso dati o dipendenza. |
| Performance / Docs | Ok | Budget ok; documenti `.team` aggiornati; `qa-report/` non modificato. |

Nessun malus in T-64.

## T-65 — Venti persone simulate e fix dei loro problemi (22/12/2026)
| Agente | Valutazione | Nota |
|---|---|---|
| Idea Maker / QA Persone | Ok | 20 profili P01–P20, 104 passi, errori plausibili inclusi; evidenza `.team/personas-raw.json`. |
| Code Reviewer | Ok | Report con prove grezze e classificazione bug/harness/design; nessun blocco. |
| Coder | Ok | Fix mirati in `app.js`, `src/app/ricerca.jsx`, `lingua.js`, script minifica/terser; 624/624 unitari. |
| Tester | Ok | E2e nuovi telefono 6/6, desktop 8/8, inglese 7/7; rerun persone 20/20. |
| Performance Optimizer | Ok | Budget rispettato: JS avvio 364.972/365.000 B gzip (28 B liberi). |
| Docs Writer | Ok | `PERSONAS_REPORT.md`, STATUS, CHANGELOG, TEST_REPORT, DECISIONS, SCOREBOARD e malus_log aggiornati. |
| Boss / Direttore Qualità | Ok | Gate superati; restano aperti i limiti residui tra cui deploy Worker non autorizzato. |

Nessun malus in T-65.

## T-66 — Ricerca biglietti e livelli di intelligenza (22/12/2026)
| Agente | Valutazione | Nota |
|---|---|---|
| Coder / QA | Ok | Alias ricerca «tabaccheria»/«rivendite» con link Compra biglietto e livello rivendite; nuovi Livelli 4, 6 e 7 in `intelligenza.js` con memoria direzionale, previsione con banda/fiducia e piano B. |
| Tester | Ok | `npm test` 632/632 (ricerca) e 638/638 (intelligenza); e2e mirati ricerca 2/2 + regressioni 6/6, storico/nessun errore JS 4/4, inglese percorso 2/2; piano B solo unitari. |
| Performance Optimizer | Ok | Budget rispettato: JS avvio 364.718/365.000 B gzip (282 B liberi); target ES2022 solo JS UI con `cssTarget: es2020`. |
| Docs Writer | Ok | CHANGELOG, STATUS, TEST_REPORT, DECISIONS, ARCHITECTURE, SCOREBOARD e malus_log aggiornati. |

Nessun malus in T-66.
