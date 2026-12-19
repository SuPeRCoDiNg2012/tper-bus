# Idee — T-63

## Ora (fatto)
- T-65: tempo unico Europe/Rome, identità corsa e matching rigoroso, stime con metadati, propagazione ritardi, cancellazioni esplicite, ricalcolo alternative, rischio calibrato, storico a più livelli, ETA GPS, test di replay e richieste HelloBus leggere. Restano da eseguire e2e e misura su dati reali di errore medio/copertura/falsi abbinamenti.
- T-64: controlli DOM equivalenti ad axe-core in `e2e/accessibilita-helper.js` su home, fermata, percorso, menu, impostazioni, pannelli, avviso visivo, tema scuro+alto contrasto e admin; niente nuove dipendenze. Restano dopo: WebKit/Firefox, baseline pixel, screen reader reali.
- T-63: fix dei 15 rilievi QA ordinati per valore: onboarding leggibile e senza overflow; testo molto grande senza overflow; focus trap, sfondo inerte, focus riportato e drawer chiuso inerte; contrasto AA; badge linea leggibili; canvas mappa localizzato; preferiti nel drawer a due livelli; target touch 24/44 px; toast non intercetta; banner e controlli mappa separati; controlli mappa nascosti a scheda piena; admin senza barra sticky, Salva disabilitato senza modifiche e plurale corretto.

## Dopo
- Test automatici con axe-core (o controlli DOM equivalenti) su home, fermata, percorso, menu, impostazioni, pannelli e admin per prevenire regressioni di contrasto, nomi e focus.
- Progetto Playwright WebKit/Firefox e baseline visive con soglia e mascheramento sulle schermate principali.
- Test con screen reader reali (NVDA, VoiceOver, TalkBack) e dispositivo fisico per notch/safe-area e tastiera virtuale.
- Scorciatoie da tastiera globali e skip link per saltare barra e mappa.
- Stati errore/riprova di Notizie e Deviazioni coperti da e2e e verifica target touch anche lì.
- Uniformare tutti i dialoghi su un unico componente di trap/inert/Escape.
- Deploy Worker `/treni-stazione` (D-01) quando il CEO lo autorizza.

## Mai
- Reintrodurre testi tecnici (fonte, età del dato, «Riprova») nelle viste principali.
- Usare colori di linea con testo sotto 4.5:1.
- Eseguire deploy o azioni esterne senza autorizzazione del CEO.
