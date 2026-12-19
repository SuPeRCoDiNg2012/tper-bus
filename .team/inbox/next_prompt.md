---
NEXT PROMPT
to: Tester
role: Tester
task: T-65 — baseline visive pixel e browser aggiuntivi (solo su autorizzazione CEO)
agent_status: 100 — Standard
context_files: [.team/TEST_REPORT.md, .team/IDEAS.md, e2e/accessibilita.spec.js, e2e/accessibilita-helper.js]
must_read: [.team/DECISIONS.md, .team/IDEAS.md]
constraints: [non modificare qa-report/; nessun deploy; niente nuove dipendenze o download browser senza autorizzazione CEO; mantenere suite verde e budget invariati; timebox 15 min]
expected_output: [eventuali baseline visive con soglia e mascheramento, progetto Playwright WebKit/Firefox se già disponibili; aggiornamento .team/TEST_REPORT.md]
done_when: [suite completa verde; limiti residui documentati; npm run build:ui con budget ok]
---

T-64 ha esteso i controlli automatici equivalenti ad axe-core a home, fermata, percorso, menu, impostazioni, pannelli, avviso visivo, tema scuro + alto contrasto e admin. Restano aperti: baseline visive pixel con soglia/mascheramento, browser WebKit/Firefox (oggi è installato solo Chromium 1255) e test con screen reader reali. Non toccare `qa-report/` e non eseguire il deploy del Worker D-01, che resta in attesa di autorizzazione del CEO.
