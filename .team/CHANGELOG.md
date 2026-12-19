# Changelog team — T-62

## 19/12/2026 — T-62 Tabellone treni da ViaggiaTreno per stazione
- `push/worker.js`: nuova rotta `GET /treni-stazione?stazione=Sxxxxx` che interroga ViaggiaTreno `/partenze` (HTTP, User-Agent browser, timeout 8 s, cache 30 s) e restituisce corse normalizzate.
- `treni-stazione.js`: client con codice `S`+RF da `data/treni-rt.json`, cache 45 s, fallback offline 10 min, formattazione destinazioni, unione con GTFS (sostituisce REG/RV nella finestra VT, tiene MEX/bus e le corse successive) e ordinamento.
- `app.js`: caricamento del tabellone alla fermata (oggi) e unione in `arriviUniti`; senza dati VT resta il GTFS.
- Test: `tests/treni-stazione.test.js` (8 test), mock e2e e test «alla stazione gli orari dei treni arrivano da ViaggiaTreno».
- Cache app v524 → v525; `app.min.js` rigenerato.
- Verifiche: `node --check` ok; `npm run build:ui` ok con budget; `npm test` 531/531; e2e desktop mirati 2/2; controllo visivo 390×844 con mock.
- Deploy del Worker non eseguito: serve autorizzazione del CEO (`.team/inbox/ceo_decision.md`).
