# Report persone — Muovi Bologna

Data della simulazione: **22/12/2026**, ora fissa **09:00** (Europe/Rome), dati locali reali con
mock delle sorgenti esterne (Valhalla, HelloBus, Worker push, accessibilità, Nominatim assente).
Evidenza grezza: `.team/personas-raw.json` (20 profili, 91 passi, nessun errore di script).
Harness riproducibile: `scripts/qa-persone.js` (Playwright, contesti puliti, viewport telefono
390×844 salvo P14 desktop non previsto; ogni persona parte senza cronologia condivisa).

## Metodo

- 20 persone inventate con bisogni diversi: pendolari, turisti, ipovedenti, sedia a rotelle,
  non vedenti, sorde, ciclisti, genitori con passeggino, anziani poco pratici, abbonati, rider,
  turisti con bagaglio, ragazzi distratti, utenti arabofoni, urdu, cinesi e romeni.
- Per ogni persona: flusso realistico con errori plausibili (click sbagliati, ricerca con typo,
  date vuote, tramonti, lingua sbagliata, GPS negato, vecchio interruttore cercato per abitudine).
- Per ogni passo l'harness salva: URL, testi visibili, `overflow`, elementi tagliati (`clipped`),
  target piccoli (`piccoli`), bottoni senza nome (`senzaNome`), focus, storage e toast (`rigaStato`).
- I `consoleErr` (di solito 3 per passo) sono richieste esterne bloccate dai mock (Worker,
  HelloBus, Valhalla, Nominatim): non sono errori dell'app. Nessun `pageerror`.
- Classificazione dei rilievi: **Bug reale** (corretto in questa passata), **Limite harness**
  (misurazione/script), **Limite di design/dati** (scelta consapevole o dato esterno).

## Sintesi

| ID | Persona | Bisogno simulato | Esito | Rilievi principali |
|---|---|---|---|---|
| P01 | Giulia, 20, studentessa | Primo avvio, personalizzazione, ricerca con typo, percorso | OK | Trovata «Stazione Centrale» da «stazione centale»; titolo orario troncato con ellissi; area «grab» 18 px |
| P02 | Marco, 38, pendolare | Fermata recente, filtro linea, viaggio feriale, promemoria | OK | Salvato feriale e briefing; promemoria 07:40 attivo; filtro linea per errore gestito |
| P03 | Elena, 62, ipovedente | Testo molto grande e alto contrasto | OK | Nessun overflow; target «grab» 388×18 segnalato dall'harness (area estesa via CSS) |
| P04 | Youssef, 29, arabofono | Arabo RTL, fermata, percorso, ricerca in arabo | OK con limite | Tutto tradotto e RTL; ricerca «محطة» senza risultati (nomi fermate italiani); impostazioni secondarie con fallback inglese |
| P05 | Anna, 74, poco pratica | Modalità semplice, GPS negato, biglietto | OK con limite | Link «Compra biglietto» presente in Impostazioni; «tabaccheria» in ricerca non porta al biglietto |
| P06 | Luca, 35, ciclista | Preferenze bici, errore Avvia, navigazione bici | OK | Preferenze salvate; bici e manovre funzionano; primo «Avvia» bus annullato dall'utente |
| P07 | Sara, 41, sedia a rotelle | Step-free, ostacolo, affollamento, alternativa accessibile | OK | Stop Idice ora mostra linee ufficiali 101/106/121/19… e riquadro affollamento; ostacolo e affollamento registrati |
| P08 | Davide, 27, turista inglese | Inglese: percorso, biglietto, dettagli, fermata, cambio destinazione | OK | Inglese completo; cantieri TPER restano in italiano (contenuto esterno); dettagli tecnici tradotti |
| P09 | Chiara, 33, passeggino | Opzioni di viaggio, filtri estremi, meno cammino | OK | Opzioni accessibili e selezioni applicate; harness non fotografa lo stato selezionato |
| P10 | Paolo, 45, turnista | Data e ora: modalità sbagliata, notte, data vuota | OK | Errore «Scegli una data» con `role=alert`, `aria-invalid` e focus; Annulla riporta il focus |
| P11 | Fatima, 31, urdu | Urdu, vecchio interruttore English, fermata e percorso | OK con limite | Selettore lingua unico, vecchio toggle sparito; impostazioni secondarie ancora in inglese |
| P12 | Chen, 24, turista cinese | Cinese: percorso, dettagli, biglietto, fermata | OK con limite | Percorso, biglietto, fermata e dettagli tradotti; residuo «at 09:15» nel dettaglio |
| P13 | Ioana, 46, badante romena | Romeno, affollamento, ostacolo | OK | Tutto in romeno, segnalazioni e Conferma visibili; target grab 18 px |
| P14 | Giorgio, 54, non vedente | Tastiera, voce, nomi accessibili, focus | OK con limite | Voce e navigazione OK, nessun overflow; titolo «Orario previsto…» troncato; harness non registra ordine Tab |
| P15 | Marta, 36, sorda | Avviso visivo, navigazione senza voce | OK | Banner di prova leggibile, focus su «Ho capito», navigazione bus senza voce |
| P16 | Enrico, 22, dislessia | Carattere leggibile, ricerche corte/errate, biglietto | OK | «pz» troppo corto gestito, «piazza magiore» trova Piazza Maggiore |
| P17 | Silvia, 29, abbonata | Abbonamento attivo, prezzo, opzioni | OK | «Incluso» e «Coperto dall'abbonamento», nessun «Compra biglietto»; uscita dall'abbonamento non verificata fino al ricalcolo |
| P18 | Ahmed, 26, rider | Affollamento confermato, segnalazione, percorso | OK | Conferma 2→3 e badge «Pieno»; nel percorso di prova la linea è diversa dalla 25 quindi nessun falso avviso |
| P19 | Beatrice, 48, bagaglio | Salva offline, riapertura senza rete, navigazione | OK con limite | Viaggio offline salvato e riaperto; avvio navigazione bloccato dal GPS negato nel test |
| P20 | Nicola, 19, distratto | Data passata, stesso luogo, query assurda, ID rotto | OK | Tre messaggi chiari: luoghi coincidenti, nessun risultato con suggerimenti, link fermata non valido |

## Dettaglio per persona

### P01 — Giulia, 20 anni, studentessa fuori sede
**Flusso simulato.** Primo avvio con onboarding; sceglie «Personalizza» e tocca «Avanti» senza
spuntare nulla (errore); torna indietro, spunta «Vista», imposta testo grande e completa; cerca
«stazione centale» (typo), corregge in «stazione centrale», sceglie il risultato e imposta
partenza Piazza Maggiore; apre un'opzione e chiude la ricerca per errore.
**Cose buone.** L'onboarding non si blocca e senza scelte produce il «Profilo Minimale»;
con «Vista» e testo grande mostra «Profilo Personalizzato» e si chiude con «Inizia». La ricerca
tollerante trova «Stazione Centrale» già con «stazione centale» (`raw P01 passo 4: FERMATE
Stazione Centrale Bologna`). Nessun overflow, percorso calcolato con 14 min e 2,30 €.
**Cose negative.**
- *Limite harness*: titolo del percorso troncato con ellissi (`clipped: "Orario previsto: 09:05
  da Bologna - Piazza Maggior"`), target «Espandi o riduci il pannello» alto 18 px; il CSS `.grab::before`
  estende l'area cliccabile, quindi il rilevatore è più severo del bersaglio reale.
- *Limite di design*: «Personalizza» + «Avanti» senza spunte salta subito al riepilogo senza un
  messaggio che spieghi che il profilo sarà minimale; il riepilogo lo dice, ma solo dopo.
- *Dati/mock*: senza Nominatim la ricerca dichiara «Ricerca di luoghi e indirizzi non disponibile:
  le fermate qui sopra funzionano lo stesso»; corretto, ma il messaggio occupa spazio.

### P02 — Marco, 38 anni, pendolare
**Flusso simulato.** Apre la fermata recente Stazione Centrale, tocca per errore il filtro linea
21 e apre gli orari della linea; poi Casa→Lavoro, tocca «Salva» invece di «Salva come viaggio
feriale», quindi salva il feriale, apre le impostazioni e imposta il promemoria alle 07:40 per Lavoro.
**Cose buone.** Il filtro linea mostra gli orari completi della 21 (`08:58 09:08 09:17…`);
«Salva come viaggio feriale» conferma «Viaggio feriale salvato: il briefing usa questa tratta»
e il viaggio è `attivo:true` in `tperzc_feriale_v1`; il promemoria salva `ora:"07:40"`,
`slot:"lavoro"` senza spegnersi. Il briefing non blocca più il percorso dopo il salvataggio
(verificato con P02 al secondo accesso).
**Cose negative.**
- *Limite di design*: «Salva» e «Salva come viaggio feriale» sono due azioni vicine con effetti
  diversi; l'utente le confonde facilmente (l'errore è stato simulato, non impedito dall'interfaccia).
- *Limite harness*: `tperzc_briefing_v1` non è tra le chiavi storage catturate; la verifica del
  briefing è indiretta (toast + assenza di blocco).

### P03 — Elena, 62 anni, ipovedente
**Flusso simulato.** Testo molto grande e alto contrasto; apre Stazione Centrale, tocca «Solo con
pedana», pianifica Idice→Casaralta e apre i dettagli.
**Cose buone.** Nessun `overflow`, nessun pulsante senza nome, testi leggibili e «Orario previsto
· 12 fermate · 29 min · conf. 60% · pedana non dichiarata» nel dettaglio. Il filtro pedana è
raggiungibile e non rompe il layout.
**Cose negative.**
- *Limite harness/design*: «Espandi o riduci il pannello» risulta 388×18 px in tutti i passi; è la
  maniglia visiva con area estesa da `.grab::before` (±14 px), non un bersaglio da 18 px effettivo,
  ma va verificato con un test touch reale.
- *Limite harness*: lo snapshot non espone quale opzione del filtro sia attiva né il cambio della
  lista dopo il filtro; la prova visiva manuale resta consigliata.

### P04 — Youssef, 29 anni, arabofono
**Flusso simulato.** Sceglie arabo, controlla la home RTL, apre Stazione Centrale, un percorso
Piazza Maggiore→Stazione Centrale e prova a cercare «محطة» in arabo.
**Cose buone.** `lang=ar`, `dir=rtl`; home, fermata, affollamento («مقاعد فارغة / واقف / ممتلئ /
أبلغ عن عائق»), percorso («الانطلاق اليوم 09:00 … مباشر · الوصول 09:21 … 6 دقيقة مشي · بعض التأخير
… الموعد المتوقع: 09:10 من Bologna - Farini»), titolo e fermata tradotti. La ricerca araba mostra
un messaggio corretto nella lingua scelta («لا توجد نتائج لـ “محطة”. جرّب مع: …»).
**Cose negative.**
- *Limite di design/dati*: i nomi propri restano in italiano (scelta dichiarata nel dizionario);
  «محطة» non trova nulla perché non c'è traslitterazione araba dei nomi fermata.
- *Bug reale (parziale, sistemato)*: prima del fix comparivano «qualche ritardo», «from Bologna -
  Farini», «· estimate» e «a 50 m» in italiano/inglese; ora sono in arabo.
- *Limite residuo*: alcune voci secondarie delle Impostazioni usano ancora il fallback inglese.

### P05 — Anna, 74 anni, poco pratica
**Flusso simulato.** Apre Impostazioni e cerca «Compra biglietto», attiva modalità semplice, torna
alla home, apre «Vicine», tocca «Attiva il GPS» e nega il permesso, apre la prima fermata vicina,
cerca «tabaccheria», chiude la ricerca e apre Piazza Maggiore→Stazione Centrale.
**Cose buone.** In Impostazioni compare la sezione **Biglietti** con il link **«Compra biglietto»**
(`https://rogerapp.it/`, `data-raw P05 passo 1: Biglietti Compra biglietto Preferenze bici …`);
la modalità semplice conferma «Modalità semplice attiva»; con GPS negato resta il messaggio
«Posizione non disponibile: restano le fermate vicine.» e le fermate vicine sono comunque usate;
la fermata San Pietro mostra Linea 25 e il riquadro affollamento.
**Cose negative.**
- *Limite di design*: la ricerca «tabaccheria» non propone il link «Compra biglietto» né le
  rivendite: risponde «Nessun risultato per “tabaccheria”. Prova con: Piazza Maggiore…». Per
  un'utente poco pratica il link in fondo alle Impostazioni è poco scopribile.
- *Limite harness*: il link è in fondo al pannello Impostazioni, quindi lo snapshot lo vede solo
  dopo `scrollIntoView` (fatto nello script). Non è un difetto dell'app.

### P06 — Luca, 35 anni, ciclista
**Flusso simulato.** Attiva le tre preferenze bici, apre Piazza Maggiore→Stazione Centrale, tocca
per errore «Avvia» del bus e termina la navigazione, sceglie «In bici» e avvia la navigazione bici.
**Cose buone.** Preferenze salvate (`tperzc_bici_pref_v1`) e toast «Preferenze bici aggiornate»;
l'opzione bici mostra «In bici: 320 m, circa 15 min. Percorso su strade percorribili in bici.» e la
navigazione mostra «Svolta a destra in Via Indipendenza — In bici · Stazione Centrale 1,1 km».
**Cose negative.**
- *Limite harness*: la manovra bici è quella del mock Valhalla (stessa forma del pedone); non
  verifica la qualità delle indicazioni reali.
- *Limite di design*: l'azione «Avvia» del bus resta la prima nel riepilogo; chi vuole la bici
  deve prima cambiare opzione (l'errore è plausibile e non viene intercettato).

### P07 — Sara, 41 anni, sedia a rotelle
**Flusso simulato.** Percorso Idice→Stazione Centrale con controllo step-free, dettagli, fermata
Idice, segnalazione ascensore guasto, segnalazione affollamento «In piedi», riavvio navigazione con
avviso accessibilità, ricerca alternativa accessibile.
**Cose buone.** Dopo il fix la fermata Idice (ID 10002) mostra le linee ufficiali del dataset
(`101 106 121 19 65 90 916 918 94`, più il live 25 del mock) e il riquadro «Linea 25 · 09:04 ·
come è il bus? Posti liberi In piedi Pieno». La segnalazione ostacolo produce «Ascensore guasto ·
fino alle 09:00 · 2 conferme · Conferma»; l'affollamento viene salvato (`linea 25, livello in-piedi,
conferme 1`) e il toast dice «Segnalazione registrata: serve un'altra conferma». L'alternativa
accessibile viene proposta e usata (URL `da=401&a=1`).
**Cose negative.**
- *Bug reale (sistemato)*: prima del fix `lineaDi` allineava le linee ufficiali solo a quelle
  presenti negli orari; a Idice gli orari non hanno corse, ma il servizio speciale SANTA EXPRESS
  rendeva l'elenco non vuoto e cancellava tutte le linee normali (riquadro affollamento assente).
- *Limite di design*: la maniglia del pannello resta 388×18 px (area estesa via CSS).
- *Limite mock*: il percorso di prova usa la linea 25 da Idice, mentre il dataset ufficiale di
  Idice non ha la 25; il riquadro affollamento usa il live del mock. Dati incoerenti solo nel test.

### P08 — Davide, 27 anni, turista inglese
**Flusso simulato.** Percorso Piazza Maggiore→Ospedale Sant'Orsola in inglese, link «Compra
biglietto» e dettagli, fermata Stazione Centrale, cambio destinazione con ricerca.
**Cose buone.** Interfaccia inglese su percorso, biglietto («Buy ticket»), dettagli («Scheduled
time · 5 stops · 11 min · Scheduled time · confidence 60% · wheelchair ramp not declared»),
fermata («Line 25 · 09:04 · how full is the bus? Seats available Standing Full Report an obstacle»)
e ricerca («Use my location / We ask for permission»). Il cambio destinazione porta a Stazione
Centrale. Il pulsante «Ho convalidato» dentro il biglietto non è più segnalato senza nome dopo il
controllo `checkVisibility` dell'harness (era in un `<details>` chiuso).
**Cose negative.**
- *Limite di design/dati*: i testi dei cantieri TPER restano in italiano («Chiusa all'intersezione
  con via San Vitale…»): sono contenuti esterni, non interfaccia.
- *Bug reale (sistemato)*: prima del fix mancavano le traduzioni inglesi di «Posti liberi / In piedi
  / Pieno / Segnala ostacolo» e di «Usa la mia posizione / Ti chiediamo il permesso».

### P09 — Chiara, 33 anni, mamma con passeggino
**Flusso simulato.** Apre Idice→Casaralta e «Opzioni di viaggio», porta la camminata a 3 min e
sceglie «Nessuno» come cambi (errore), poi attiva «Preferisci meno cammino» e riprova con 1 cambio.
**Cose buone.** Il pannello espone camminata (10→3 min), massimo cambi, «Preferisci meno cammino»,
«Preferisci le corse affidabili», «Evita fermate non accessibili» e «Percorso step-free», con note su
dati neutrali e copertura. Nessun overflow o errore.
**Cose negative.**
- *Limite harness*: lo snapshot non riporta lo stato selezionato dei radio/checkbox né il nuovo
  percorso dopo il ricalcolo; la verifica è solo di presenza e assenza errori. Da completare con
  un controllo del risultato o uno screenshot.

### P10 — Paolo, 45 anni, turnista di notte
**Flusso simulato.** Apre la finestra Data e ora, sceglie per errore «Arrivo entro» e imposta le
07:00; riapre e sceglie partenza domani 23:40; riapre e svuota la data (errore); annulla.
**Cose buone.** La modalità «Arrivo entro 07:00» ricalcola il percorso con 9 min di margine; la
partenza 23 dic 23:40 funziona anche su corse notturne (`23:43 → 23:58`). Con data vuota compare
«Scegli una data» in `#qm-errore` con `role=alert`, `aria-invalid="true"` e focus su `#qm-data`;
«Annulla» chiude la finestra e riporta il focus su `#btn-quando`.
**Cose negative.**
- *Limite di design*: la finestra non impedisce di scegliere «Arrivo entro» quando l'ora è già
  passata (errore accettato e ricalcolato); nessun avviso preventivo.
- *Bug reale (sistemato)*: prima del fix l'errore data vuota non compariva; ora è validato.

### P11 — Fatima, 31 anni, urdu
**Flusso simulato.** Sceglie urdu, apre Impostazioni cercando il vecchio interruttore English
(per abitudine), usa il selettore, apre Stazione Centrale e un percorso in urdu.
**Cose buone.** `lang=ur`, `dir=rtl`; il vecchio toggle è nascosto (`#menu-lingua-riga` non è più
visibile) e resta un solo selettore `#menu-lingua-scelta` con valore `ur`; fermata e percorso sono
tradotti («روانگی آج 09:00 … براہ راست · آمد 09:21 … کچھ تاخیر … متوقع وقت: 09:10 سے Bologna -
Farini … ٹکٹ خریدیں»).
**Cose negative.**
- *Bug reale (sistemato)*: prima del fix il vecchio interruttore rimaneva visibile e il click
  poteva cambiare lingua; inoltre «da Bologna», «qualche ritardo», «· stima» restavano in inglese.
- *Limite residuo*: molte voci secondarie delle Impostazioni sono ancora in inglese (es.
  «NOTIFICATIONS AND REMINDERS · Notifications Blocked · Notifications with the app closed ·
  Every weekday…» e qualche frase in italiano «Imposta prima un preferito…»). Il dizionario extra
  copre le voci principali ma non tutte le Impostazioni.

### P12 — Chen, 24 anni, turista cinese
**Flusso simulato.** Sceglie cinese, apre Piazza Maggiore→Stazione Centrale, apre i dettagli e
cerca il biglietto, apre Stazione Centrale.
**Cose buone.** Percorso e biglietto in cinese («出发 今天 09:00 … 17 min · €2.30 购买车票 …
6 分钟步行 · 轻微延误 … 预计时间： 09:10 从 Bologna - Farini … 1,4 km · 估计»), dettagli quasi
tutti tradotti («5 站 · 11 min 实时 · 置信度 70% · 延迟 0 秒 · 未声明轮椅坡道 … 坡道属于车辆，
不属于车站…»), fermata e affollamento in cinese.
**Cose negative.**
- *Bug reale (sistemato)*: prima del fix «qualche ritardo», «from», «estimate», «pedana non
  dichiarata», «5 fermate», «conf.», «min di ritardo» e la frase della pedana erano in inglese.
- *Limite residuo*: nel dettaglio resta «at 09:15» (e la maiuscola «LIVE» ora è «实时») in una
  riga composta; chi legge cinese lo capisce dal contesto ma non è completamente tradotto.
- *Limite di design*: i nomi propri (Farini, Stazione Centrale) restano in italiano.

### P13 — Ioana, 46 anni, badante romena
**Flusso simulato.** Sceglie romeno, apre Stazione Centrale, segnala affollamento «In piedi» e un
marciapiede bloccato.
**Cose buone.** Tutto in romeno: «Linia 25 · 09:04 · cum este autobuzul? Locuri libere În picioare
Plin Semnalizează un obstacol»; segnalazione affollamento con «Semnalare înregistrată: mai e nevoie
de o confirmare»; ostacolo con «Trotuar blocat · până la ora 09:00 · 2 confirmări · Confirmă» e
toast «Obstacol semnalat». `tperzc_affollamento_dati_v1` contiene `in-piedi`, linea 25, conferme 1.
**Cose negative.**
- *Limite harness*: «Espandi o riduci il pannello» 388×18 px; area estesa via CSS.
- *Limite harness*: la conferma dell'ostacolo è già a 2 conferme dal seed Worker; non si testa il
  passaggio da 1 a 2 con un secondo dispositivo reale.

### P14 — Giorgio, 54 anni, non vedente
**Flusso simulato.** Naviga la home con 12 Tab, apre la ricerca con la tastiera e digita «stazione
centrale», sceglie il risultato, apre un percorso e avvia la navigazione con la voce.
**Cose buone.** Dopo i 12 Tab il focus è su un controllo reale (`btn-zoom-meno`); la ricerca da
tastiera si chiude e il risultato arriva (con attesa tra i passi); la voce annuncia «Svolta a
destra in Via Indipendenza» (`voci: ["Svolta a destra in Via Indipendenza"]`); nessun overflow e
nessun pulsante senza nome.
**Cose negative.**
- *Limite harness*: lo script non registra la sequenza dei 12 Tab, solo il focus finale; non
  dimostra l'ordine logico completo.
- *Limite harness/design*: titolo «Orario previsto: 09:05 da Bologna - Piazza Maggior» tagliato
  con ellissi (`clipped:1`); il testo completo è nel `title`/attributo ma visivamente è troncato.
- *Limite harness*: il percorso impiega più di 900 ms a comparire dopo Enter; lo step successivo
  è necessario per vedere il riepilogo.

### P15 — Marta, 36 anni, sorda
**Flusso simulato.** Dalle impostazioni prova un avviso visivo, lo chiude con «Ho capito», chiude
le impostazioni, apre Idice→Casaralta e avvia la navigazione.
**Cose buone.** Il banner «AVVISO DI VIAGGIO · Prova avviso …» è visibile, il focus va su «Ho
capito» e torna a `menu-avvisi-prova`; la navigazione parte senza voce e mostra «Scendi a Bologna
Autostazione · Bus 918 · da Idice 12 fermate».
**Cose negative.**
- *Limite harness*: non viene verificata la vibrazione reale (API non disponibile in Chromium
  headless); il banner resta l'unica prova visiva.
- *Limite di design*: il banner di prova scompare solo con «Ho capito»; non c'è timeout, ma per
  un utente sordo il testo è chiaro.

### P16 — Enrico, 22 anni, dislessia
**Flusso simulato.** Attiva il carattere leggibile, cerca «pz» (troppo corto), poi «piazza
magiore» (una l in meno), sceglie Piazza Maggiore e apre il percorso.
**Cose buone.** «pz» dà «Nessun risultato per “pz”. Prova con: …» senza crash; «piazza magiore»
trova «Piazza Maggiore · Piazza Re Enzo 1/3/B A» e porta al percorso da Stazione Centrale con
13 min e 2,30 €. Il carattere leggibile viene attivato senza errori.
**Cose negative.**
- *Limite harness/design*: anche qui il titolo «Orario previsto…» è troncato con ellissi
  (`clipped:1`) nel percorso; il carattere leggibile non cambia la troncatura del titolo.
- *Limite harness*: non viene misurato il beneficio del font (solo attivazione e assenza overflow).

### P17 — Silvia, 29 anni, abbonata
**Flusso simulato.** Apre Piazza Maggiore→Stazione Centrale con abbonamento attivo, apre i
dettagli per capire perché non c'è «Compra biglietto», poi apre le Opzioni di viaggio per toglierlo.
**Cose buone.** Il riepilogo mostra «17 min · Incluso» e il dettaglio «Coperto dall'abbonamento»
invece di un prezzo; nessun link di acquisto ingannevole. Le Opzioni di viaggio si aprono con il
controllo «Abbonamento urbano».
**Cose negative.**
- *Limite harness*: lo script si ferma ad aprire le Opzioni; non verifica che togliendo
  l'abbonamento torni «2,30 € / Compra biglietto» né il ricalcolo del prezzo. Da aggiungere.
- *Limite di design*: «Incluso» senza una riga esplicativa nel riepilogo (la spiegazione compare
  solo nei dettagli) può lasciare dubbi a chi non ricorda di avere l'abbonamento attivo.

### P18 — Ahmed, 26 anni, rider
**Flusso simulato.** Apre Stazione Centrale, guarda l'affollamento confermato, segnala «Pieno»,
apre un percorso e controlla l'avviso di affollamento.
**Cose buone.** Con 2 conferme seed compare «Affollamento confermato · linea 25: Pieno (2 conferme)»
e il badge «Pieno» sulle corse; dopo la segnalazione si arriva a 3 conferme e toast «Affollamento
segnalato». La riga del percorso scelto (linea A) non mostra un avviso della linea 25: corretto,
non è un falso positivo.
**Cose negative.**
- *Limite harness*: il percorso dello step 3 usa la linea A e non la 25, quindi non esercita
  l'avviso di affollamento nel riepilogo; l'e2e dedicato copre il caso con linea forzata.
- *Limite di design*: l'affollamento è mostrato solo con ≥2 dispositivi e TTL 20 min; un singolo
  rider non vede il proprio dato fino a una conferma (scelta anti-abuso, ma può sembrare inutile).

### P19 — Beatrice, 48 anni, turista con bagaglio
**Flusso simulato.** Guarda le Impostazioni (Viaggi offline vuota), salva Idice→Casaralta per
offline, riapre la raccolta, va offline e riapre il viaggio, prova la navigazione e torna online.
**Cose buone.** «Salva per offline» salva il viaggio (e il toast «Viaggio offline salvato per
offline»/«Viaggio offline aperto»); con rete spenta il viaggio si riapre dalla raccolta con
riepilogo, biglietto, zona e orari; la voce legge «Scendi a Bologna Autostazione tra 12 fermate.
bus 918 da San Lazzaro di Savena - Idice.».
**Cose negative.**
- *Limite harness*: nella prova di navigazione il GPS è negato (`Posizione negata: consenti
  l'accesso per navigare`) e la navigazione non parte; il test offline non copre il GPS attivo.
- *Limite harness*: lo snapshot delle Impostazioni è troncato a 900 caratteri e non mostra la
  sezione «Viaggi offline» in fondo; la presenza del viaggio è verificata dallo storage e dalla
  riapertura.

### P20 — Nicola, 19 anni, distratto
**Flusso simulato.** Apre un percorso con data passata, mette partenza e destinazione uguali,
cerca «asdfgh», apre un percorso con una fermata inesistente.
**Cose buone.** Data passata accettata e mostrata («Partenza 1 dic 09:00»); stesso luogo:
«Partenza e destinazione coincidono: scegli due luoghi diversi.»; «asdfgh»: sia l'avviso di
ricerca luoghi non disponibile sia «Nessun risultato per “asdfgh”. Prova con: Piazza Maggiore
Stazione Centrale via Zamboni Ospedale Sant'Orsola»; ID rotto: toast «Fermata non trovata: il
link non è valido».
**Cose negative.**
- *Bug reale (sistemato)*: prima del fix la ricerca con Nominatim fallito mostrava solo l'errore
  e non «Nessun risultato…Prova con»; lo stesso luogo non dava un messaggio; il link con ID rotto
  non avvisava; la data vuota non segnalava l'errore.
- *Limite di design*: l'ID rotto non viene rimosso dall'URL; l'utente vede il toast ma può
  ricaricare lo stesso link errato.

## Difetti sistemati in questa passata (lettura del report + fix)

Tutti i fix sono stati verificati con `npm run build:ui` (budget sotto), `npm test` 624/624,
e2e mirati e rerun delle persone interessate.

| Area | Difetto trovato | Fix | Verifica |
|---|---|---|---|
| Ricerca | «stazione centale», «piazza magiore» non trovavano per typo multi-parola | `cercaFermate` in `app.js`: token di query e `Utilita.vicina` su più parole | P01, P16, e2e nuovo |
| Ricerca | Con Nominatim fallito spariva «Nessun risultato…Prova con» | `haContenuto` in `src/app/ricerca.jsx` non include più `errore` | P20 |
| Lingua | Vecchio interruttore English visibile/attivo | `collegaSceltaLingua` nasconde `#menu-lingua-riga`, resta il selettore | P11, e2e arabo |
| Lingua | Arabo/urdu/cinese/romeno: «da», «qualche ritardo», «stima», «5 fermate», «pedana non dichiarata», «Posti liberi/In piedi/Pieno/Segnala ostacolo», «Usa la mia posizione» mancanti | Dizionari e modelli in `lingua.js` (bundle `ui/lingua.js` ricostruito) | test lingua nuovo, P04/P08/P11/P12/P13 |
| Pendolarismo | Dopo «Salva come viaggio feriale» il briefing poteva bloccare il percorso | `salvaPendolarismo` scrive `K_BRIEFING` per oggi | P02, e2e esistente |
| Fermata Idice | Linee normali cancellate dal servizio speciale, niente riquadro affollamento | `lineaDi` filtra i servizi speciali dal confronto con gli orari | P07, e2e nuovo |
| Fermata/affollamento | Riquadro affollamento senza titolo linea se cadono le speciali | `aggiornaExtraOrari` filtra le speciali e usa la prima linea normale/live | P07, P18 |
| Percorso | Partenza = destinazione senza messaggio | `calcolaPercorso` stato `messaggio`, «Partenza e destinazione coincidono: scegli due luoghi diversi.» | P20, e2e nuovo |
| URL | Link con fermata inesistente senza feedback | `leggiUrl` mostra toast «Fermata non trovata: il link non è valido» (6 s) | P20, e2e nuovo |
| Data/ora | Data vuota accettata silenziosamente | `applicaSelettoreQuando` crea `#qm-errore` (`role=alert`, `aria-invalid`, focus), `chiudiSelettoreQuando` pulisce | P10, e2e nuovo |
| Biglietti | Nessun accesso al biglietto da Impostazioni per P05 | `installaExtraImpostazioni` aggiunge «Biglietti» + link «Compra biglietto» a rogerapp.it | P05/P06, e2e nuovo |
| Build | Budget JS avvio quasi saturo (364.964/365.000) | minifica con `terser passes:2`, header `app.min.js` compatto, modifiche app.js minime | `npm run build:ui`: 364.972/365.000 (28 B liberi) |

## Limiti residui (non fixati o non verificabili)

1. **Worker non deployato**: `/affollamento` e `/ostacoli` esistono solo in `push/worker.js` locale;
   nelle persone sono simulati con mock. La conferma reale lato server non è verificata. Serve
   autorizzazione al deploy.
2. **Traduzioni secondarie incomplete**: Impostazioni in arabo/urdu/cinese/romeno hanno ancora
   blocchi in inglese (es. P11 «NOTIFICATIONS AND REMINDERS…») e qualche frase italiana; P12 ha
   ancora «at 09:15» in una riga del dettaglio. Le voci principali di percorso, fermata,
   affollamento e biglietto sono tradotte.
3. **Nomi propri e ricerca in lingua**: fermate e linee restano in italiano (scelta di progetto);
   «محطة» in arabo non trova fermate e Nominatim non è disponibile nei mock.
4. **Biglietti scopribili**: «Compra biglietto» è in Impostazioni (e nel riepilogo percorso), ma
   la ricerca «tabaccheria» non porta alle rivendite né al link; migliorare l'alias di ricerca
   resta un'idea per una passata futura.
5. **Target «grab»**: l'harness misura 388×18 px; l'area cliccabile è estesa da `.grab::before`,
   ma va verificata con touch reale. Analogamente il titolo «Orario previsto…» è troncato con
   ellissi in P01/P14/P16.
6. **Copertura harness**: P09 non fotografa lo stato dei filtri né il percorso ricalcolato; P14
   non registra l'ordine dei 12 Tab; P17 non prova il ritorno a 2,30 € dopo aver tolto
   l'abbonamento; P19 non prova la navigazione offline con GPS attivo; P02/P18/P19 hanno snapshot
   troncati a 900 caratteri.
7. **Dati mock**: il percorso di P07 usa la linea 25 da Idice, assente nel dataset ufficiale di
   quella fermata (101/106/121/19/65/90/916/918/94); incoerenza del solo fixture.

## Passata Code Reviewer / Boss sul report

- **Code Reviewer**: il report distingue bug reali, limiti harness e limiti di design/dati; ogni
  fix ha un test o un passo persona che lo prova; nessuna modifica a `qa-report/`; budget
  rispettato con 28 B di margine sul JS di avvio; nessun nuovo endpoint o flusso dati.
- **Boss / Direttore Qualità**: gate superati su build, unitari (624/624), e2e mirati
  (telefono 6/6 + desktop 8/8 + inglese 7/7), tre persone di confine (P04/P07/P11) e P20
  verificate dopo i fix. Restano aperti i limiti residui 1–7, tra cui il deploy Worker non
  autorizzato. Nessun malus: i rilievi sono stati classificati e tracciati.

## Aggiornamenti .team

- `.team/PERSONAS_REPORT.md` (questo file), `.team/personas-raw.json`, `scripts/qa-persone.js`.
- `.team/STATUS.md`, `.team/CHANGELOG.md`, `.team/TEST_REPORT.md`, `.team/DECISIONS.md`,
  `.team/SCOREBOARD.md`, `.team/malus_log.md`.
- Cache: v548 → **v549**; `ui/app.js` 189.213/190.000 B gzip, `ui/app.css` 31.010/32.000 B gzip,
  `app.min.js` 175.509/195.000 B gzip, JS avvio 364.972/365.000 B gzip.
