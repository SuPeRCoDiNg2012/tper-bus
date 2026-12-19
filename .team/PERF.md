# Prestazioni — T-62

## Bundle (dopo `npm run build:ui`)
- `app.min.js`: 172.243 B gzip / 195.000 B budget (prima 170.820; +1.423 B per `treni-stazione.js`).
- `ui/app.js`: 186.677 / 190.000 B gzip (invariato).
- `ui/app.css`: 30.293 / 32.000 B gzip (invariato).
- JS di avvio: 359.170 / 365.000 B gzip (prima 357.747).

## Rete e CPU
- Risposta upstream ViaggiaTreno completa: ~15–77 KB per stazione (48 corse a Bologna); il Worker restituisce solo i 5 campi utili (~4 KB).
- Richiesta solo aprendo una fermata treno mappata e solo per oggi; cache client 45 s (riuso offline 10 min), cache Worker 30 s, una richiesta al minuto per fermata aperta (~60/ora).
- Timeout upstream 8 s, nessuna richiesta se la fermata non ha codice RF.
- Nessun nuovo asset da precache: il modulo è dentro `app.min.js`.
