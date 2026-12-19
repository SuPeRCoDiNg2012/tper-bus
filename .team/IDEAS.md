# Idee — T-62

## Ora (fatto)
- Tabellone ViaggiaTreno per stazione tramite Worker, solo oggi, con unione al GTFS e fallback offline.

## Dopo
- Estendere `data/treni-rt.json` con i codici RF delle altre fermate ferroviarie (SFM, Vignola, Budrio e rami S1A/S2A oggi senza RF): restano sugli orari GTFS finché non mappate.
- Mostrare binario e ritardo in minuti nella riga del treno (oggi il ritardo sposta l'orario effettivo e accende lo stile live).
- Scheda «Arrivi» alla stazione oltre alle partenze (ViaggiaTreno `/arrivi`).
- Usare ViaggiaTreno anche per il ritardo nella scheda percorso (oggi usa GTFS-RT BusOne).
- Riutilizzare il tabellone VT per notifiche push dei treni.

## Mai
- Proxy pubblici non controllati per dati in tempo reale.
- Chiamare ViaggiaTreno direttamente dal browser (mixed content e CORS).
- Inventare orari, ritardi o corse assenti dal tabellone.
- Reintrodurre testi tecnici (fonte, età del dato, «Riprova») nelle viste principali.
