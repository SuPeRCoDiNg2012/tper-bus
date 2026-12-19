---
NEXT PROMPT
to: Tester
role: Tester
task: T-64 — estendere la copertura QA di accessibilità e regressione visiva
agent_status: 100 — Standard
context_files: [.team/TEST_REPORT.md, .team/IDEAS.md, e2e/accessibilita.spec.js, e2e/app.spec.js, e2e/admin.spec.js, qa-report/REPORT.md]
must_read: [.team/IDEAS.md, .team/DECISIONS.md]
constraints: [non modificare qa-report/; nessun deploy; evitare nuove dipendenze se i controlli DOM equivalenti bastano; mantenere la suite e2e verde e i budget invariati; timebox 15 min]
expected_output: [nuovi test e2e di accessibilità/contrasto/focus/overflow su home, fermata, percorso, menu, impostazioni, pannelli e admin; aggiornamento .team/TEST_REPORT.md]
done_when: [suite completa verde; controlli automatici di accessibilità su home, fermata, percorso, menu, pannelli e admin senza violazioni critical/serious; npm run build:ui con budget ok]
---

T-63 ha risolto i 15 rilievi dell'audit QA in `qa-report/REPORT.md`. Prossimo passo: rendere la copertura più solida. Valuta axe-core (se installabile) oppure estendi i controlli DOM equivalenti già presenti in `e2e/accessibilita.spec.js` per contrasto, nomi accessibili, focus trap, `inert` e overflow con testo molto grande. Se WebKit/Firefox sono disponibili nell'ambiente, aggiungi un progetto Playwright mirato; altrimenti annota il limite in TEST_REPORT.md. Non toccare `qa-report/` e non eseguire il deploy del Worker D-01, che resta in attesa di autorizzazione del CEO.
