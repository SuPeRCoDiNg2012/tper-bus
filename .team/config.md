# Configurazione team — sessione T-62 (19/12/2026)

- Budget sessione: 30 turni di agente (usati: 10).
- Timebox per task: 15 minuti.
- Soglie score: default della skill (>=130 Trusted, 110-129 Affidabile, 90-109 Standard, 70-89 Sorvegliato, 50-69 Controllato, sotto 50 task spezzati).
- Default tecnico: repo esistente senza nuove dipendenze; test unitari con `node --test`; e2e Playwright con rete esterna chiusa; nessun deploy senza autorizzazione esplicita del CEO.
- Gate obbligatori: TEST_REPORT.md verde, Code Reviewer, Security (nuovo endpoint Worker), DECISIONS.md con `[assunta]`, STATUS.md aggiornato, CHANGELOG.md, budget (`npm run build:ui`).
- Flag: DevOps spento finché il CEO non autorizza il deploy.
