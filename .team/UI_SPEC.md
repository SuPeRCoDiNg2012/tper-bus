# UI — T-62

- Nessun nuovo componente, nessuna nuova classe CSS, nessun nuovo testo o traduzione.
- Riutilizzata la riga arrivo esistente (`RigaArrivo`): icona treno, badge categoria (`REG`, `RV`, `FR`, `EC`, `IC`…), destinazione, tempo relativo in verde se live.
- Le corse ViaggiaTreno entrano come `tipo: 'live'`: `data-live="1"`, `source="live"`, `aria-label` esistente «tempo reale».
- Destinazioni leggibili: `ROMA TERMINI` → `Roma Termini`, `S.PIETRO IN CASALE` → `S.Pietro in Casale`.
- Le corse cancellate non compaiono; le corse già partite sono filtrate come oggi (`minuti >= -1`).
- I chip di filtro si aggiornano da soli con le categorie presenti (es. `FR`); il people mover `MEX` e le corse fuori dalla finestra VT restano dall'orario GTFS.
- Binario e ritardo in minuti non sono mostrati in questa iterazione (vedi IDEAS.md).
