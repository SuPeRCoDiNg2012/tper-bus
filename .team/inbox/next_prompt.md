---
NEXT PROMPT
to: DevOps / Deployer
role: DevOps / Deployer (opt-in)
task: D-01 — pubblicare il Worker con la rotta /treni-stazione
agent_status: 100 — Standard (in attesa di autorizzazione del CEO)
context_files: [push/worker.js, push/wrangler.toml, .team/SECURITY.md, .team/TEST_REPORT.md, .team/DECISIONS.md]
must_read: [.team/inbox/ceo_decision.md]
constraints: [nessun deploy senza autorizzazione esplicita del CEO; non toccare KV, segreti, cron o rotte esistenti; verificare solo letture pubbliche]
expected_output: [rotta GET /treni-stazione attiva su https://muovi-bologna-push.zeno-astolfi12.workers.dev, riga di verifica in .team/STATUS.md]
done_when: [GET /treni-stazione?stazione=S05043 risponde 200 con treni non vuoti e l'app a /?fermata=TRN001 mostra righe con data-live="1" senza mock]
---

Il codice della rotta è già in push/worker.js ed è coperto da test unitari. Il deploy è un'azione esterna: resta fermo finché il CEO non lo autorizza in `.team/inbox/ceo_decision.md`. Dopo l'autorizzazione, dalla radice del repo:

`npx wrangler deploy --config push/wrangler.toml`

Poi verificare `curl 'https://muovi-bologna-push.zeno-astolfi12.workers.dev/treni-stazione?stazione=S05043'` e annotare l'esito in STATUS.md. Se il deploy non è autorizzato, non eseguire nulla e attendere il CEO.
