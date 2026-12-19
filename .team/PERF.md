# Prestazioni — T-63

## Bundle (dopo `npm run build:ui`)
- `app.min.js`: 171.875 B gzip / 195.000 B budget.
- `ui/app.js`: 187.197 / 190.000 B gzip (da 187.077; +120 B per il listener Escape dei pannelli).
- `ui/app.css`: 30.163 / 32.000 B gzip.
- `ui/pannelli.js`: 250 / 2.048 B gzip; `ui/pannelli.css`: 7.965 / 10.000 B gzip.
- JS di avvio: 359.322 / 365.000 B gzip.
- 11 bundle presenti, budget ok.

## Rete e CPU
- Nessuna nuova richiesta di rete o asset: solo CSS, stato React e listener tastiera sul documento mentre un pannello è aperto.
- Cache service worker v525 → v526.
- Nessun impatto misurabile su avvio o mappa; le regole CSS aggiunte sono in coda e solo per stati testo grande/pannello alto/banner visibile.
