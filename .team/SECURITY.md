# Sicurezza e privacy — T-62

## Superficie nuova
Rotta pubblica `GET /treni-stazione?stazione=Sxxxxx` sul Worker `muovi-bologna-push` e modulo client `treni-stazione.js`.

## Minacce e mitigazioni
- **SSRF / path injection**: `stazione` validato con `^S\d{5}$` prima di comporre l'URL; upstream fisso `http://www.viaggiatreno.it/infomobilita/resteasy/viaggiatreno/partenze/`; nessun altro parametro accettato; data generata dal Worker. Test con `S05043/../andamentoTreno` → 400 e nessuna chiamata upstream.
- **XSS**: la risposta è JSON consumato da React come testo (nessun `innerHTML`); destinazioni e categorie sono limitate in lunghezza (80/12 caratteri) e normalizzate.
- **Privacy**: nessun dato personale, nessuna chiave, nessun cookie; al Worker va solo il codice stazione pubblica. Fetch client con `credentials: 'omit'`.
- **Abuso / rate**: cache Worker 30 s per isolate, cache client 45 s, timeout upstream 8 s, tetto 600 minuti al ritardo e risposta ridotta ai soli campi utili; `svuotaCache()` svuota anche `cacheTreni`.
- **CORS**: stessa politica delle altre letture pubbliche del Worker (`access-control-allow-origin: *`); solo GET, altre azioni 405. CSP dell'app consente già `https://*.workers.dev`.
- **Trasporto**: tratto Cloudflare → ViaggiaTreno in HTTP (il sito non serve HTTPS, 301 da HTTPS a HTTP); dati pubblici, nessun segreto. Browser → Worker in HTTPS.
- **Log**: il Worker non registra nulla della richiesta.

Esito: nessun blocco. Deploy in attesa di autorizzazione del CEO.
