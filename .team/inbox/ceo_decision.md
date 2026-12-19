# Decisione richiesta al CEO — deploy Worker (T-62)

Data: 19/12/2026

## Cosa è stato fatto
- Implementata la lettura del tabellone ViaggiaTreno per stazione (solo oggi, stazioni con codice RF in `data/treni-rt.json`) tramite la rotta `GET /treni-stazione?stazione=Sxxxxx` nel Worker `muovi-bologna-push` (`push/worker.js`).
- Integrata nell'app con fallback automatico sugli orari GTFS se la rotta non risponde o si è offline.
- Test: 531/531 unitari, 2/2 e2e mirati, build con budget ok.

## Perché serve una tua decisione
- Il deploy del Worker è un'azione esterna che modifica la produzione e la skill prevede l'opt-in del CEO.
- Finché il Worker non viene pubblicato, la rotta `/treni-stazione` non esiste in produzione: l'app mostra gli orari GTFS come prima, senza errore.
- ViaggiaTreno non è raggiungibile dal browser (solo HTTP da pagina HTTPS, nessun CORS, 403 Akamai senza User-Agent browser): il proxy del Worker è necessario.

## Opzioni
1. Autorizza il deploy: `npx wrangler deploy --config push/wrangler.toml` dalla radice (poi verifica su `curl 'https://muovi-bologna-push.zeno-astolfi12.workers.dev/treni-stazione?stazione=S05043'`).
2. Rimanda: il codice resta pronto e non committato; l'app continua con i soli orari programmati.

Nota: il proxy pubblico `api.allorigins.win` oggi risponde 522 su ViaggiaTreno e non è affidabile; non è stato usato.
