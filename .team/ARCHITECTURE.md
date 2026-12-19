# Architettura — T-62 (ViaggiaTreno per stazione)

## Flusso
1. `app.js` importa `treni-stazione.js`. Su `?fermata=TRNxxx` (solo oggi) `caricaLive()` chiama `caricaTreniStazione(fermata)`.
2. `treni-stazione.js` carica `data/treni-rt.json` (mappa fermata → RF), ricava il codice ViaggiaTreno `S` + RF e chiama `GET https://muovi-bologna-push.zeno-astolfi12.workers.dev/treni-stazione?stazione=Sxxxxx` (cache client 45 s, riuso offline 10 min).
3. `push/worker.js` valida `^S\d{5}$`, chiama `http://www.viaggiatreno.it/infomobilita/resteasy/viaggiatreno/partenze/{codice}/{data Java}` con User-Agent browser, timeout 8 s, cache per isolate 30 s e restituisce solo `{ categoria, destinazione, orario, ritardo, cancellato }`.
4. `arriviUniti(fermata)` in `app.js`: se ci sono dati VT, `TreniStazione.unisci()` toglie i programmati REG/RV dentro la finestra del tabellone (~2 h), tiene MEX/bus e le corse fuori finestra; `VistaPercorso.arriviUniti()` fa la deduplica abituale; `TreniStazione.combina()` aggiunge le righe VT live ordinate per attesa.
5. Senza Worker/rete/rotta: `dati()` è null e resta il solo GTFS, senza messaggi d'errore.

## Regole di unione
- Corse VT `provvedimento === 1` (cancellate): escluse dalle righe ma contano nella finestra.
- Ritardo > 0: l'orario mostrato è quello effettivo (programmato + ritardo); ritardo <= 0 o assente: orario programmato.
- Destinazioni VT in maiuscolo formattate in Title Case (`MILANO CENTRALE` → `Milano Centrale`), parole minori italiane in minuscolo.
- Categorie VT (`REG`, `RV`, `FR`, `EC`, `IC`, …) diventano il badge della riga; più corse della stessa categoria nello stesso minuto restano distinte.

## File
- `treni-stazione.js` (nuovo modulo ESM, incluso nel bundle `app.min.js` via Vite).
- `app.js` (import, `caricaTreniStazione`, unione in `arriviUniti`).
- `push/worker.js` (rotta `/treni-stazione`, normalizzazione, cache).
- `tests/treni-stazione.test.js`, `e2e/app.spec.js` (mock `treniStazione` + test).
- `sw.js` (cache v525), `app.min.js` rigenerato.
