# Muovi Bologna

Web app mobile-first (PWA) per calcolare zone tariffarie, costo del biglietto e linee bus/treno per i trasporti pubblici del bacino di Bologna (TPER + Trenitalia Tper / Mi Muovo).

**100% gratuita per sempre**: nessuna dipendenza a pagamento, nessuna carta di credito richiesta, nessun limite nascosto.

## Tabella dei componenti

| Componente | Soluzione scelta | Costo | Limiti | URL documentazione |
|---|---|---|---|---|
| Frontend | HTML + CSS + JavaScript puro (nessun framework, nessuna build) | 0 € per sempre | Nessuno: codice statico, gira in qualsiasi browser moderno | — (web standard) |
| Hosting | GitHub Pages (consigliato) — alternative equivalenti: Netlify, Vercel, Cloudflare Pages | 0 € per sempre, nessuna carta richiesta | GitHub Pages: 1 GB di spazio, 100 GB/mese di banda, limite ampiamente sufficiente per questa app | https://pages.github.com |
| Dati fermate bus | Dataset open data Regione Emilia-Romagna | 0 € — licenza aperta | Aggiornato ogni notte dal workflow `aggiorna-dati` (non in tempo reale) | https://dati.emilia-romagna.it/dataset/tper-fermate-autobus |
| Linee/orari (GTFS) | Feed open data GTFS ufficiale TPER | 0 € — licenza open data | File grande: va preprocessato offline con lo script incluso, non scaricato dal browser | https://solweb.tper.it/web/tools/open-data/open-data-download.aspx |
| Parco mezzi e foto | Censimento TPLItalia del TPER Bologna (urbano, suburbano/interurbano/NCC, filobus) | 0 € — dati pubblici, con attribuzione | `data/flotta.json` e le miniature in `icons/flotta/` vengono rigenerati ogni notte dal workflow; il riconoscimento usa la matricola HelloBus e, solo come ripiego, il numero veicolo BusOne | https://www.tplitalia.it/TPER/TPER.php |
| Orari in tempo reale | TPER HelloBus (web service XML pubblico) | 0 € — nessuna API key | Il servizio non invia header CORS: l'app passa da un Worker proprio (`hellobus-proxy.zeno-astolfi12.workers.dev`) e, se non risponde, dal relay pubblico `api.allorigins.win`, sostituibile dal menu → Informazioni e fonti dati | https://hellobuswsweb.tper.it/web-services/hellobus.asmx |
| Posizioni GPS dei bus | GTFS-RT TPER pubblicato da BusOne | 0 € — nessuna chiave, uso non commerciale con attribuzione | Due feed aperti: posizioni di tutti i mezzi e aggiornamenti per fermata. L'app legge il feed intero e lo incrocia con gli arrivi HelloBus per linea, fermata, orario e capolinea; il GPS compare solo quando l'incrocio è certo, altrimenti resta la stima dichiarata. Nella scheda percorso la prima corsa bus mostra anche la posizione GPS e il ritardo BusOne quando HelloBus non lo dà | https://proxy.busone.app/tper/gtfs-rt/vehicle-positions.json · https://proxy.busone.app/tper/gtfs-rt/trip-updates.json |
| Calcolo del percorso | Motore RAPTOR in `routing.js` sugli orari programmati GTFS TPER (bus) e Trenitalia (treni) | 0 € — nessuna API esterna, nessuna key | Orari di tabella: la prima corsa bus mostra il passaggio reale da HelloBus, i treni usano il GTFS-RT nazionale quando la stazione è coperta. Il piano considera tempi di cambio diversi per bus e treno e propone percorsi alternativi distinti | https://developers.google.com/transit/gtfs |
| Ritardi dei treni | ViaggiaTreno API (partenze e andamentoTreno) tramite Worker; ripiego sul GTFS-RT BusOne | 0 € — nessuna chiave | Il Worker chiede a ViaggiaTreno il tabellone della stazione e l'andamento della corsa per le 25 stazioni mappate in `data/treni-rt.json`; se ViaggiaTreno blocca gli IP Cloudflare (403) usa il tabellone e gli arrivi pubblici di Treniamo, che riportano gli stessi dati ViaggiaTreno; se anche questi non rispondono resta il feed GTFS-RT BusOne. I dati descrivono i treni di oggi | https://github.com/dltmtt/viaggiatreno-api · https://treniamo.it · https://proxy.busone.app/trenitalia/ |
| Meteo | Open-Meteo (`api.open-meteo.com`) | 0 € — uso non commerciale, nessuna chiave | Solo per pesare i tratti a piedi quando piove, nevica o c'è vento forte. Se non risponde, il percorso si calcola come sempre e non compare nessuna nota. La posizione inviata è quella della fermata di partenza | https://open-meteo.com |
| Percorsi a piedi | Valhalla pedonale pubblico FOSSGIS (`valhalla1.openstreetmap.de`) | 0 € — nessuna API key | Solo online: se il servizio non risponde entro il timeout o restituisce una geometria non valida si usa il segmento diritto e l'app dichiara «tempi a piedi stimati». La richiesta contiene solo le coordinate del tratto, con header `X-Client-Id` | https://valhalla.openstreetmap.de |
| Coordinate stazioni | OpenStreetMap / FER, con integrazione manuale | 0 € — ODbL | Solo per le stazioni ferroviarie; nessun dato personale | https://www.openstreetmap.org |
| Orari dei treni | GTFS Trenitalia via BusOne (uso non commerciale con attribuzione) + PDF ufficiali SFMBO per S1A, S1B, S2A, S3, S4A, S4B, S5 e orario regionale ER completo | 0 € — uso non commerciale con attribuzione BusOne | Il GTFS BusOne copre le linee regionali REG/RV (Bologna C.le, Imola, ramo Bologna–Pianoro); le linee SFM e S1A/S2A sono aggiunte dai PDF ufficiali SFMBO (layout «IN TRENO») con validazione | https://proxy.busone.app/trenitalia/ · https://www.sfmbo.it/sfm/Orari-e-linee · https://www.sfmbo.it/Engine/RAServeFile.php/f/Orari/Orario_regionale_ER_completo.pdf |
| Tracciato dei bus sulla mappa | Shapes GTFS TPER disegnate così come sono | 0 € — nessuna API key, nessun servizio esterno | La linea è quella reale della linea: nessun map matching stradale, che su queste shape restituiva una strada più corta del percorso del bus | https://developers.google.com/transit/gtfs |
| Geometria dei binari | OpenStreetMap (`railway=rail`) via Overpass, usata solo per rigenerare `data/tracciati.json` | 0 € — ODbL | Le shapes del GTFS nazionale hanno solo 5–8 punti e tagliavano fuori dai binari; la geometria viene ricostruita una volta e salvata nel dataset, non interrogata a runtime | https://www.openstreetmap.org |
| Mappa | MapLibre GL + OpenFreeMap (stile Liberty) | 0 € — nessuna API key, nessun limite | Richiede connessione per stile e tile vettoriali; ricerca fermate, zone e prezzi restano offline | https://openfreemap.org |
| Meteo orario e qualità dell’aria | Open-Meteo Forecast e Air Quality (`api.open-meteo.com`, `air-quality-api.open-meteo.com`) | 0 € — nessuna chiave | Previsioni orarie fino a 16 giorni per la partenza e l’arrivo del viaggio, PM10/PM2.5/EAQI e pollini del punto di partenza o della fermata; nessun dato se il servizio non risponde | https://open-meteo.com |
| Allerta meteo | ARPAE Emilia-Romagna (`allertameteo.regione.emilia-romagna.it`) | 0 € — dati pubblici | Bollettino ufficiale letto in tempo reale e abbinato alle zone dei punti del viaggio o della fermata | https://allertameteo.regione.emilia-romagna.it |
| Bici in condivisione e colonnine | OpenStreetMap via Overpass (`overpass-api.de`, con ripiego `overpass.openstreetmap.fr`) | 0 € — ODbL | Punti nell’area visibile della mappa, su richiesta dell’utente e solo con i layer accesi; disponibilità mezzi e stalli non è esposta dai gestori e viene indicata come non disponibile | https://www.openstreetmap.org/copyright |
| Indice indirizzi offline | Numeri civici del Comune di Bologna (CC BY 4.0) | 0 € — licenza aperta | `data/indirizzi.json` contiene 77.619 civici di 1.881 vie, con coordinate compatte e quartiere; viene scaricato alla prima apertura della ricerca, messo in cache dal Service Worker e cercato sul dispositivo. Copre il solo Comune di Bologna | https://opendata.comune.bologna.it/explore/dataset/rifter_civici_pt/ |
| Ricerca luoghi e indirizzi | Nominatim (OpenStreetMap) | 0 € — nessuna API key | Solo online e con limite di 1 richiesta al secondo; il testo cercato viene inviato a OpenStreetMap. Cerca prima nell'area locale e poi nel bacino TPER; risultati ordinati per pertinenza e distanza, con deduplica. Gli indirizzi di Bologna arrivano subito dall'indice locale; senza connessione restano indirizzi locali e fermate. Coordinate `lat,lon` e Plus Code completi diventano un punto sul dispositivo, senza rete | https://nominatim.org |
| PWA (installabilità + offline) | `manifest.json` completo + icone PNG/maskable + Service Worker nativo del browser | 0 € — standard web nativo | Nessuno | https://developer.mozilla.org/docs/Web/Progressive_web_apps |
| Icone app | PNG 192/512, maskable 192/512 e apple-touch 180, con sorgenti SVG incluse | 0 € | PNG generati localmente, nessun servizio esterno | — |
| Icone interfaccia | Lucide (ISC), SVG inline in `icone.js` | 0 € | Nessuna CDN o font di icone: restano disponibili offline | https://lucide.dev |
| Preprocessing GTFS | Script Node.js incluso (`scripts/preprocess-gtfs.js`), solo moduli nativi | 0 € — Node.js è open source | Richiede Node.js installato in locale, solo per rigenerare i dati, non per l'uso dell'app | https://nodejs.org |
| Test automatici | Node.js test runner (`node --test tests`), nessuna dipendenza | 0 € — Node.js è open source | Solo per sviluppo: non vengono caricati dal browser | https://nodejs.org/api/test.html |

Nessun componente richiede carta di credito, free trial a scadenza o abbonamento.

## Struttura del progetto

```
tper-zone-calc/
├── index.html                    # Struttura e stili dell'app (mappa, ricerca, bottom sheet)
├── app.js                        # Logica: fermate, calcolo zone, orari live, mappa
├── routing.js                    # Calcolo del percorso (linee, orari, cambi) sugli orari GTFS
├── indirizzi.js                  # Indice indirizzi offline di Bologna: ricerca pura, senza DOM
├── pluscode.js                   # Plus Code / Open Location Code: codifica e decodifica locali
├── intelligenza.js               # Pesi, ritardi, storico locale, meteo e suggerimenti
├── treni-live.js                 # ViaggiaTreno via Worker (ripiego GTFS-RT BusOne): ritardo del treno per tappa
├── busone.js                     # GTFS-RT TPER via BusOne: GPS e ritardi dei bus, incrociati con HelloBus
├── vista-percorso.js             # Rendering HTML della scheda percorso (tempi, cambi, tratti a piedi)
├── tariffe.js                    # Logica pura di zone e prezzi (testabile senza DOM)
├── piedi.js                      # Corpo POST, cache e parsing Valhalla pedonale (coordinate [lon, lat])
├── servizi-speciali.js           # Finestre dei servizi speciali stagionali (MM-DD), puro
├── icone.js                      # Set unico di icone Lucide, SVG inline (ISC)
├── flotta.js                     # Lookup puro del modello dalla matricola HelloBus (intervalli, esclusioni, alimentazione)
├── manifest.json                  # Manifest PWA
├── sw.js                          # Service worker (cache offline)
├── icons/
│   ├── icon-192.png / icon-512.png            # Icone installabili (any)
│   ├── icon-maskable-192.png / -512.png       # Icone maskable Android
│   ├── flotta/                                # Miniature dei mezzi TPLItalia (JPEG, ~10 KB l'una)
│   ├── apple-touch-icon.png                   # Icona iOS 180×180
│   ├── icon-192.svg / icon-512.svg            # Sorgenti vettoriali
│   ├── marchio.svg                            # Marchio compatto per l'onboarding
│   └── icon-maskable-192.svg / -512.svg
├── data/
│   ├── fermate.json                # 9.677 fermate: bus reali + stazioni ferroviarie e people mover
│   ├── linee-per-fermata.json      # Linee che servono ciascuna fermata (dal dataset ufficiale)
│   ├── linee-colori.json           # Colore ufficiale di ogni linea (GTFS route_color) per scheda e mappa
│   ├── treni-rt.json                # Stazioni coperte dal feed treni: id app → codice RF e nome
│   ├── busone-linee.json            # route_id BusOne → nome linea TPER (401 route)
│   ├── servizi-speciali.json       # Easter egg stagionali: finestre, fermate, corse simboliche
│   ├── flotta.json                 # Intervalli attivi, esclusioni, modelli e foto della flotta TPER Bologna
│   ├── orari.json                  # Orari di tutte le corse bus + 3.815 corse treno/people mover (~6,0 MB)
│   ├── orari.json.gz               # Stessa cosa in gzip (~280 KB): è questo che l'app scarica
│   ├── tracciati.json              # Geometrie reali di bus e treni/people mover (1.681 forme, ~1,9 MB)
│   ├── tracciati.json.gz           # Stessa cosa in gzip (~415 KB): scaricata solo quando serve il percorso
│   └── indirizzi.json              # 77.619 civici di Bologna in forma compatta (~1,5 MB)
├── scripts/
│   ├── converti-fermate-autobus.py # Converte il dataset ufficiale TPER (bus) nei due file dati sopra
│   ├── estrai-colori-linee.py      # Estrae i colori ufficiali delle linee da routes.txt del GTFS
│   ├── preprocess-orari.js         # Dal GTFS TPER genera data/orari.json e data/tracciati.json per i bus
│   ├── aggiungi-treni.js           # Unisce le corse REG/RV del GTFS Trenitalia BusOne al dataset bus
│   ├── aggiungi-treni-locali.js    # Aggiunge le corse S2A Vignola dai PDF SFMBO, con validazione
│   ├── aggiungi-s1.js              # Aggiunge le corse S1A Bologna–Porretta dai PDF SFMBO, con validazione
│   ├── aggiungi-mex.js             # Aggiunge il people mover Marconi Express dal GTFS TPER gtfsmex
│   ├── ricostruisci-tracciati.js   # Riproietta le fermate sulle forme e ricostruisce i binari da OSM
│   ├── aggiorna-indirizzi.js       # Scarica e compatta i numeri civici del Comune di Bologna
│   ├── verifica-linee.js           # Confronta elenco ufficiale, GTFS e dati grezzi: segnala la deriva
│   ├── verifica-geometrie.js       # Elenca le corse con forma scartata o fermata lontana dalla linea
│   ├── aggiorna-flotta.js          # Scarica e valida il censimento TPLItalia: data/flotta.json e icons/flotta/
│   └── preprocess-gtfs.js          # (opzionale) elabora il GTFS completo, utile solo per dati extra
├── tests/
│   ├── dati.test.js                # Invarianti dei JSON (fermate, corse, forme, treni)
│   ├── busone.test.js              # Incrocio dei feed BusOne con gli arrivi TPER
│   ├── treni-live.test.js          # Aggancio del feed treni per stazione e orario
│   ├── routing.test.js             # Percorsi, cambi, cammini, calendari e mezzanotte
│   ├── indirizzi.test.js           # Indice offline, civici, normalizzazione e manifesto
│   ├── pluscode.test.js            # Plus Code completo, precisione e casi invalidi
│   ├── tariffe.test.js             # Zone e prezzi bus/treno
│   ├── piedi.test.js               # Coordinate, chiave e risposta Valhalla pedonale
│   ├── icone.test.js               # Set Lucide unico, dimensioni e semantica
│   ├── vista.test.js               # Scheda percorso, treni, escaping e stati vuoti
│   └── integrale.test.js           # Percorsi reali Bologna–Imola, Vignola S2A, Porretta S1 e ramo Pianoro con geometria
└── README.md
```

> **Dataset incluso**: i file in `data/` contengono ora il dataset reale e completo delle fermate bus TPER (9.603 fermate, con le linee che le servono), più 31 nuove stazioni ferroviarie per un totale di 42: tutte le fermate delle linee **Bologna–Vignola**, **Bologna–Porretta** e **Bologna–Pianoro**. Se TPER aggiorna il proprio dataset open data, rilancia lo script `scripts/converti-fermate-autobus.py` (vedi sotto) per rigenerare i dati.

## Parco mezzi e attribuzione TPLItalia

L'app riconosce modello, alimentazione e lunghezza dell'autobus dalla matricola restituita da HelloBus (per esempio `B7015` → `7015`) e mostra un badge compatto in arrivi, scheda percorso e «Segui questo bus»; il tocco apre il dettaglio con foto. La matricola senza modello (unità esclusa o di altro operatore) non mostra badge in riga, ma il dettaglio con la matricola e «Modello non disponibile» oppure «Altro operatore».

`data/flotta.json` e le miniature in `icons/flotta/` sono generati da `scripts/aggiorna-flotta.js` (`npm run flotta`) a partire dal censimento TPLItalia del TPER Bologna: [autobus urbani](https://www.tplitalia.it/TPER/TPER_AutobusUrbani.php), [suburbani, interurbani e NCC](https://www.tplitalia.it/TPER/TPER_AutobusSubIntNCC.php) e [filobus](https://www.tplitalia.it/TPER/TPER_Filobus.php). Lo script esclude le serie dismesse e le singole matricole escluse, rifiuta il JSON se gli intervalli si sovrappongono o lo schema non è valido, scarica le foto e pota quelle delle serie sparite. Il workflow `.github/workflows/aggiorna-dati.yml` lo esegue ogni notte insieme al resto dei dati.

**Dati e foto del parco mezzi TPER Bologna: [TPLItalia](https://www.tplitalia.it/TPER/TPER.php).**

## Deploy gratuito (GitHub Pages)

1. Crea un repository GitHub pubblico (o privato, GitHub Pages funziona comunque con piano gratuito su repo pubblici) e carica tutti i file di questo progetto nella root.
2. Vai su **Settings → Pages** del repository.
3. In "Build and deployment" seleziona **Deploy from a branch**, branch `main`, cartella `/ (root)`.
4. Salva: dopo circa un minuto l'app sarà disponibile su `https://<tuo-utente>.github.io/<nome-repo>/`.
5. Nessuna carta di credito o account a pagamento richiesto.

### Alternative altrettanto gratuite

- **Netlify** (https://www.netlify.com): trascina la cartella del progetto su app.netlify.com, oppure collega il repo GitHub per deploy automatici. Piano free permanente, nessuna carta richiesta.
- **Vercel** (https://vercel.com): stesso principio, deploy da GitHub. Piano Hobby gratuito permanente.
- **Cloudflare Pages** (https://pages.cloudflare.com): deploy da GitHub, piano free permanente generoso.

In tutti i casi, trattandosi di file statici (nessun server, nessun database), il deploy è immediato: basta puntare alla root del progetto.

## Amministrazione (pagina riservata)

`admin.html` non è linkata dall'app e non è indicizzata. È un centro di controllo con barra di stato, navigazione laterale e cinque schede:

- **Panoramica**: iscritti, promemoria, consegne, errori, nuovi iscritti negli ultimi 7/30 giorni, andamento degli ultimi 14 giorni, linee e fermate preferite e ultime notifiche. La sezione «Da controllare» elenca solo i problemi ricavati dai dati reali (dataset vecchio, errori push, VAPID mancante, linee senza corse) e porta alla scheda da aprire;
- **Configurazione**: messaggio globale (testo, tipo, link https), manutenzione, funzioni accese/spente (notizie, deviazioni, servizi speciali, meteo, zone, voce, accessibilità) e valori predefiniti per chi non ha ancora scelto tema, testo e contrasto. C'è l'anteprima del messaggio e l'indicazione delle modifiche non salvate. La configurazione è pubblica su `/config-app`; l'app la applica alla prima apertura e tiene una copia locale per l'offline;
- **Servizi speciali**: attivo/spento, ID, nome, finestra, badge, colore, nota, parole chiave, fermate, destinazione, origine e fermata di destinazione (con coordinate), più le corse simboliche. Si possono cercare e contare i servizi. Il salvataggio crea un override sul Worker e l'app lo legge al posto di `data/servizi-speciali.json`; il file incluso resta il fallback offline;
- **Notifica a tutti**: anteprima del messaggio sul telefono, conteggio dei destinatari e caratteri, invio in blocchi da 15 perché il piano gratuito di Cloudflare concede 50 sottorichieste per richiesta, con storico degli invii (numero inviati, falliti e iscrizioni scadute rimosse);
- **Dati e sistema**: versione e data del dataset, conteggi, byte pubblicati, salute dei dati, stato di VAPID, password e origini consentite. La barra in alto mostra lo stato generale e l'ora dell'ultimo controllo; «Aggiorna tutto» ricarica i dati e chiede conferma prima di perdere modifiche non salvate. La panoramica si ricontrolla da sola ogni 5 minuti, solo se la scheda è visibile.

Le statistiche push sono aggregate dai record `sub:*` del KV e non mostrano chiavi o endpoint personali. Se ci sono più di 500 iscritti, il quadro legge un campione e lo dichiara, per non esaurire il tempo CPU e le letture del piano gratuito.

La password non sta nel codice: è il segreto `ADMIN_PASSWORD` del Worker.

```bash
npx wrangler secret put ADMIN_PASSWORD --config push/wrangler.toml
npx wrangler deploy --config push/wrangler.toml
```

Senza il segreto le rotte `/admin/*` rispondono 503 e la pagina spiega che il Worker non è configurato. Le richieste da origini diverse da quelle in `ORIGIN` sono rifiutate, la password viaggia nell'intestazione `Authorization` e resta in `sessionStorage` solo nella scheda aperta.

## Come aggiornare i dati (dataset completo)

### Aggiornamento automatico (GitHub Actions)

Il workflow `.github/workflows/aggiorna-dati.yml` gira ogni giorno attorno alla mezzanotte italiana (22:00 UTC; in inverno parte alle 23:00 locali, così il dataset è pronto per mezzanotte) e a richiesta da **Actions → Aggiorna dati TPER → Run workflow**. Esegue `node scripts/aggiorna-dati.js`, cioè l'intero giro qui sotto in un solo comando: fermate bus, GTFS TPER (versione letta da SolWeb), orari, colori, treni nazionali e locali, riparazione delle geometrie, gzip, più `npm run flotta` per il censimento TPLItalia. Poi esegue `npm test`, incrementa la versione delle cache in `sw.js` con `npm run bump` e fa commit e push su `main` solo se i dati sono davvero cambiati: quel push è anche il deploy di GitHub Pages.

L'app ricontrolla la versione dei dati all'apertura, quando torna la rete e a ogni mezzanotte locale; se il dataset pubblicato è cambiato lo scarica e aggiorna fermate, orari e percorsi. Nell'APK Android i dati incorporati restano il fallback offline, ma la copia online viene usata appena disponibile, senza dover ripubblicare l'app. GitHub può ritardare l'avvio di un job schedulato: in quel caso l'app recupera il dataset appena viene pubblicato.

Le fonti e i controlli di sicurezza:

- **Fermate**: l'export Opendatasoft del Comune di Bologna (v2.1 e v2), poi l'API CKAN della Regione e infine il XML `OpenDataLineeFermate` di TPER. Ogni fonte viene ritentata con attesa crescente (rispettando `Retry-After`); se nessuna risponde restano le fermate già in `data/` e la run prosegue con un avviso, così orari e treni si aggiornano lo stesso.
- **GTFS TPER**: la versione corrente viene letta dalla pagina SolWeb; nessun numero di versione da aggiornare a mano.
- **Treni e people mover**: GTFS Trenitalia via BusOne (REG/RV, sostituibile con `URL_GTFS_TRENI`), PDF ufficiali SFMBO per S1A, S1B, S2A, S3, S4A, S4B, S5 (e orario regionale ER completo come riferimento) e GTFS TPER `gtfsmex` per il Marconi Express. Le geometrie ferroviarie vengono ricostruite su OpenStreetMap con Overpass; la forma MEX resta quella ufficiale del GTFS.
- **Geometrie delle corse**: dopo la pulizia la pipeline esegue `scripts/verifica-geometrie.js`, che elenca nel log le corse con forma scartata o con una fermata lontana dalla linea oltre 300 m (soglia configurabile con `--soglia`). Il comando locale è `npm run verifica-geometrie`; con `--strict` esce con errore se trova segnalazioni.
- **Niente dati a metà**: prima di scrivere, il dataset attuale viene copiato in `.tmp-dati/prima`. Se una fase fallisce, se manca una stazione o se le fermate, le corse o le forme calano di oltre il 10%, la copia viene ripristinata e il workflow esce in errore senza pubblicare nulla. Se fallisce solo il passo «Rigenera i dati», il log completo finisce nell'artefatto `log-aggiorna-dati` e le ultime righe nel riepilogo della run.
- **Fermate ferme da giorni**: se nessuna fonte delle fermate risponde, la run resta verde solo per i primi giorni. Lo stato dell'ultimo download riuscito viaggia nella cache Actions `fermate-freschezza`: da 2 giorni compare un avviso, oltre 5 la run fallisce (soglie `GIORNI_FERMATE_AVVISO` e `GIORNI_FERMATE_MAX`) invece di restare verde con un dataset sempre più vecchio. Lo stato vive nella cache, quindi non aggiunge commit.
- **Freschezza delle altre fonti**: anche GTFS TPER, GTFS Trenitalia, PDF S2A/S1, PDF SFM e MEX registrano l'ultimo download riuscito in `.tmp-dati/stato-fonti.json` (stessa cache). Avviso da 2 giorni, errore oltre 5 (`GIORNI_FONTI_AVVISO` e `GIORNI_FONTI_MAX`).
- **Scadenze**: `scripts/scadenze.js` legge la fine del calendario dei GTFS TPER, Trenitalia e MEX e i periodi di `scripts/periodi-validita.json` per S1, S2A e SFM. Avvisa 14 giorni prima (`GIORNI_SCADENZA_AVVISO`) e fallisce quando un periodo è scaduto; confronta anche la validità dichiarata nei PDF S2A/S1 con quella importata. La tabella finisce nel riepilogo della run anche se la pipeline si è fermata prima. Il workflow `promemoria-scadenze.yml` esegue lo stesso controllo il 1° e il 10° del mese con 21 giorni di preavviso (`--promemoria`) e apre una issue dedicata, chiusa quando i periodi vengono rinnovati. `npm run periodo-pdf` legge i PDF e propone il nuovo periodo; con `--scrivi` aggiorna il JSON e segnala le fasce stagionali da rivedere.
- **PDF ufficiali SFMBO**: S1A, S1B, S2A, S3, S4A, S4B e S5 usano gli URL ufficiali SFMBO (`www.sfmbo.it/Engine/RAServeFile.php/f/Orari/...`); `URL_PDF_TRENI` e `URL_PDF_S1` restano gli override espliciti.
- **Issue automatica**: se la run fallisce, `scripts/issue-guasto.js` apre (o aggiorna) una issue con la fase fallita, le ultime 150 righe del log, la tabella della sonda e lo stato di freschezza; al primo successo la chiude. `verifica-feed` resta `continue-on-error` perché non deve bloccare i dati programmati, ma un feed GTFS-RT fermo apre una issue dedicata, chiusa quando torna valido. Servono `issues: write` e `GH_TOKEN` (il `GITHUB_TOKEN` della Action); se il repository limita il token in sola lettura, va attivata la scrittura in Settings → Actions → General.
- **Titoli delle issue**: `[Aggiornamento dati] La pipeline notturna fallisce`, `[Aggiornamento dati] Feed GTFS-RT fermo o non valido`, `[Aggiornamento dati] Periodi di validità in scadenza` e `[Aggiornamento dati] Più fonti non raggiungibili`. I titoli sono stabili e non serve creare label.
- **Chi blocca i runner**: prima di rigenerare, `node scripts/prova-fonti.js` misura stato HTTP e tempo alla prima risposta di fermate (ODS, CKAN, TPER), pagina SolWeb e PDF S1/S2A, scrive la tabella nel riepilogo della run e la salva in `.tmp-dati/prova-fonti.md` per la issue. Un 403/429, un timeout o una pagina HTML al posto del file si vedono subito; il passo non blocca la pipeline, ma se due gruppi indipendenti restano senza nessuna fonte valida apre una issue dedicata (`SOGLIA_FONTI_KO`, default 2).
- **Manifesto e guardia lato app**: la pipeline scrive `data/versione.json` con versione, data, SHA-256 e byte di ogni file e i conteggi di fermate, corse, servizi e forme. L'app fa una sola richiesta invece di due HEAD e, prima di applicare un download, rifiuta un dataset i cui conteggi si scostano di oltre il 10% dal manifesto o che perde più del 10% rispetto alla copia locale. Stessa regola della pipeline, applicata sul telefono.
- **Storico dei conteggi**: `npm run storico -- --registra` aggiunge una voce al giorno in `.tmp-dati/storico-conteggi.json` (cache Actions, nessun commit); `npm run storico -- --riepilogo` mostra la tabella e segnala un calo superiore all'1% in una settimana, prima che scatti la soglia del −10%.
- **Verifica post-deploy**: dopo il push `npm run verifica-cdn` confronta il manifesto locale con quello pubblico (default `https://tper-bus.vercel.app/data/`, override `URL_CDN_DATI`) e riprova per qualche minuto: così una cache CDN ferma non resta invisibile.
- **Niente commit inutili**: se il contenuto è identico a parte il campo `aggiornato`, il workflow non produce modifiche e non fa commit.

Per lanciarlo in locale servono Node.js 24 (la stessa versione usata dalla CI), Python 3, `unzip` e il `pdftotext` di Xpdf: la modalità `-table` usata dai parser dei PDF SFMBO (S1A, S2A e SFM) non esiste in poppler, che pure fornisce un comando con lo stesso nome. La CI scarica `xpdf-tools-linux-4.06` e mette il suo `bin64` davanti al `PATH`; in locale:

```bash
curl -fsSL -o /tmp/xpdf.tar.gz https://dl.xpdfreader.com/xpdf-tools-linux-4.06.tar.gz
tar -xzf /tmp/xpdf.tar.gz -C /tmp
export PATH="/tmp/xpdf-tools-linux-4.06/bin64:$PATH"
```

Poi:

```bash
npm run dati          # oppure: node scripts/aggiorna-dati.js
npm run busone-linee  # rigenera data/busone-linee.json dai routes.txt BusOne
npm run prova-fonti   # stato HTTP e latenza delle fonti, senza scaricare i file
npm run scadenze      # periodi di validità e freschezza delle fonti, con tabella
npm run periodo-pdf   # legge i PDF S2A/S1 e propone il nuovo periodo
npm run versione      # rigenera data/versione.json (checksum e conteggi)
npm run storico -- --riepilogo   # storico dei conteggi e cali lenti
npm run verifica-cdn  # confronta il manifesto locale con quello pubblico
npm run verifica-apk  # dice se la copia Android è indietro rispetto a data/
node scripts/issue-guasto.js --tipo pipeline --stato fallito --dry-run  # anteprima issue
npm run verifica-linee # report: linee ufficiali senza corse, linee GTFS fuori elenco
npm test && npm run bump
```

Quando una fonte cambia indirizzo si può passare un URL alternativo da **Run workflow** (`versione_gtfs`, `url_fermate`, `url_gtfs_treni`, `url_pdf_treni`, `url_pdf_s1`, `url_gtfs_mex`) o con le stesse variabili d'ambiente in locale (`VERSIONE_GTFS`, `URL_FERMATE`, `URL_GTFS_TPER`, `URL_GTFS_TRENI`, `URL_PDF_TRENI`, `URL_PDF_S1`, `URL_GTFS_MEX`). La versione di `gtfsmex` viene letta da SolWeb; `VERSIONE_GTFS_MEX` la forza solo se serve. Il PDF S2A non ha bisogno di un URL aggiornato: la pipeline scopre la cartella della stagione corrente; `URL_PDF_TRENI` serve solo per forzare un file diverso. Quando TPER pubblica il nuovo orario ferroviario aggiorna `scripts/periodi-validita.json` (S1, S2A, SFM) e le eventuali fasce stagionali negli script: il PDF viene confrontato con quel file e la pipeline si ferma dichiarando la differenza, non inventa corse.

### A) Fermate bus + linee (metodo consigliato, un solo file)

Il dataset ufficiale `tper-fermate-autobus.json` della Regione Emilia-Romagna contiene **già tutto il necessario in un unico file**: un record per ogni combinazione fermata+linea, con nome, comune, zona tariffaria e coordinate. Non serve più scaricare ed elaborare il GTFS per i bus.

1. Scarica il JSON ufficiale da: https://dati.emilia-romagna.it/dataset/tper-fermate-autobus
2. Esegui lo script Python incluso (richiede solo Python 3, nessuna libreria da installare):
   ```bash
   python3 scripts/converti-fermate-autobus.py tper-fermate-autobus.json data/fermate.json data/linee-per-fermata.json
   ```
3. Lo script genera direttamente sia `data/fermate.json` sia `data/linee-per-fermata.json`, già nel formato corretto, raggruppando automaticamente le righe per fermata.

Esempio di output atteso:
```
Fatto. 9603 fermate scritte in data/fermate.json
Linee per 8994 fermate scritte in data/linee-per-fermata.json
(17 record scartati perché privi di zona tariffaria)
```

### B) Stazioni ferroviarie

Il dataset ufficiale sopra riguarda **solo gli autobus**. Le stazioni ferroviarie regionali sono incluse a mano nello script, nell'elenco `STAZIONI_TRENO` in cima a `scripts/converti-fermate-autobus.py`: aggiungi lì le stazioni che ti servono (nome, zona, coordinate) e rilancia lo script.

In alternativa, per un elenco più completo delle linee ferroviarie, resta disponibile il percorso GTFS descritto nella sezione "Metodo alternativo (GTFS)" più sotto, da cui si possono estrarre anche le stazioni.

Le stazioni coprono l'intero elenco delle fermate delle linee **Bologna–Vignola** (18), **Bologna–Porretta** (17) e **Bologna–Pianoro** (7), comprese le fermate minori come Riale, Pilastrino, Zola, Crespellano, Vergato e Rastignano. A queste si aggiungono le tre fermate del **Marconi Express**: Bologna Centrale FS, Lazzaretto e Aeroporto.

Gli **orari dei treni** vengono dal GTFS nazionale Trenitalia via NAP (CC BY 4.0) e, per le linee locali, dai PDF ufficiali TPER/SFMBO: **S1A Porretta–Bologna–Pianoro**, **S1B Bologna–San Benedetto**, **S2A Bologna–Vignola**, **S2B Bologna–Portomaggiore**, **S3 Bologna–Poggio Rusco**, **S4A Bologna–Ferrara**, **S4B Bologna–Imola** e **S5 Bologna–Modena**. La S2A comprende Bologna C.le, Borgo Panigale, Casteldebole, Casalecchio Garibaldi, Ceretolo, Palasport, le fermate della Val Samoggia e Vignola. La S1A comprende il ramo Porretta (Bologna C.le, Borgo Panigale, Casteldebole, Casalecchio Garibaldi, Casalecchio di Reno, Borgonuovo, Pontecchio Marconi, Sasso Marconi, Lama di Reno, Marzabotto, Pian di Venola, Pioppe di Salvaro, Vergato, Carbona, Riola, Silla e Porretta Terme) e il ramo Pianoro. La S2B è oggi servita da bus sostitutivi, quindi resta una linea bus (tipo 3) e non viene presentata come treno. Le corse sono validate su sequenza fermate, orari monotoni e simboli delle colonne prima di entrare nel dataset: nei PDF «IN TRENO» i simboli `L`, `o`, `M` e `K` indicano treni, `0` bus sostitutivi. Dopo aver rigenerato il dataset bus, unisci le corse ferroviarie con:

```bash
node scripts/aggiungi-treni.js gtfs-trenitalia data/orari.json data/tracciati.json
```

Lo script rifiuta di girare due volte sullo stesso dataset, così non duplica le corse. Se in futuro il GTFS nazionale includerà altre stazioni, aggiungile all'elenco `STAZIONI` in cima a `scripts/aggiungi-treni.js` (codice `stop_code` NAP e id `TRN…` usato in `data/fermate.json`).

Le **linee SFM** si aggiungono dai PDF ufficiali SFMBO: `aggiungi-sfm.py` legge il layout «IN TRENO» con `pdftotext -table` (serve il `pdftotext` di Xpdf, non quello di poppler) e riconosce colonne, simboli, note e righe delle fermate:

```bash
python3 scripts/aggiungi-sfm.py
```

Lo script scarica i PDF in `.tmp-sfm/pdf`, scarta le corse con sequenza o orari non validi e non duplica le linee già presenti. La S2B del PDF attuale è un servizio di bus sostitutivi: viene importata come linea bus (tipo 3), non come treno.

Il **Marconi Express** (MEX) viene letto dal GTFS ufficiale TPER separato [`gtfsmex`](https://solweb.tper.it/web/tools/open-data/open-data-detail.aspx?filename=gtfsmex), con 3.591 corse e le fermate `TRN001` (Bologna Centrale FS), `TRN043` (Lazzaretto) e `TRN044` (Aeroporto). Le date esatte del GTFS diventano eccezioni del calendario: non si inventano giorni di servizio. Lo script va eseguito dopo i treni:

```bash
node scripts/aggiungi-mex.js .tmp-dati/gtfs-mex data/orari.json data/tracciati.json data/fermate.json
```

Dopo l'unione ferroviaria esegui la riparazione delle geometrie:

```bash
node scripts/ricostruisci-tracciati.js --scrivi
```

Lo script ricalcola la proiezione di ogni fermata sulla propria forma (monotona e sul segmento, non sul solo vertice), inserisce il punto di proiezione nella polilinea e sostituisce le forme ferroviarie troppo rade con il percorso reale sulla rete `railway=rail` di OpenStreetMap. La prima volta scarica i binari da Overpass e li mette in `.tmp-binari/` (ignorato da Git); senza `--scrivi` esegue solo le verifiche. Non è necessario a runtime: il risultato resta in `data/tracciati.json`. Il bbox predefinito comprende ora anche la tratta Casalecchio–Vignola e la Porretta; se hai una cache `.tmp-binari/binari.json` scaricata prima di questa modifica, cancellala o passa un file OSM aggiornato con `--osm`.

### Orari treni locali TPER (S2A)

La linea **S2A Bologna–Vignola** viene letta dal PDF ufficiale TPER, che vive in una cartella datata:

```text
https://s3.eu-south-1.amazonaws.com/static.tper.it/orari/<data>treni/tper_trbovi.pdf
```

La pipeline scopre l'URL con `scripts/url-pdf.js`: prova il sabato (e poi la domenica) prima dei cambi orari di giugno e dicembre (per esempio `20251213treni`) e usa il più recente che risponde; `URL_PDF_TRENI` forza un file diverso. Il periodo importato è in `scripts/periodi-validita.json` (`S2A`): lo script legge la validità dichiarata nel PDF e, se il PDF è di un'edizione precedente o non riconosciuta, usa il periodo salvato (o quello del calendario se scaduto) invece di importare corse con la periodicità sbagliata. Il PDF attuale è valido dal 13 dicembre 2026 al 12 giugno 2027. Serve il `pdftotext` di Xpdf (la modalità `-table` non esiste in poppler) per l'estrazione; in alternativa estrai il testo con `pdftotext -table -enc UTF-8` usando Xpdf e passa `--testo`.

```bash
# prova: non scrive nulla, stampa corse e validazioni
node scripts/aggiungi-treni-locali.js --pdf .tmp-pdf/vignola.pdf

# applica al dataset (rieseguibile: rimpiazza le corse S2A senza duplicare la linea)
node scripts/aggiungi-treni-locali.js --pdf .tmp-pdf/vignola.pdf --scrivi

# ricostruisce le geometrie ferroviarie, Vignola compresa
node scripts/ricostruisci-tracciati.js --scrivi
```

Lo script controlla che ogni corsa abbia una sequenza di fermate coerente, orari strettamente crescenti e nessun salto superiore a 30 minuti tra due fermate; scarta le colonne non interpretabili. Importa tutte le colonne `L` (treni) con codice `900…` valide tutti i giorni; le colonne `0` (bus sostitutivi) e le note informative (per esempio «Servizio di Trenitalia Tper») restano fuori dal calcolo delle corse. Le corse parziali (per esempio Bologna–Bazzano) restano nel dataset con il loro capolinea reale. Tutte le corse usano l'unico servizio `[127, inizio, fine]` del periodo, senza eccezioni festive separate.

### Orari treni locali TPER (S1)

La linea **S1 Bologna–Porretta Terme** viene letta dal PDF ufficiale SFMBO/TPER:

```text
https://www.sfmbo.it/Engine/RAServeFile.php/f/Orari/Orario_linea_S1_Porretta-Bologna-Pianoro.pdf
```

Il PDF è valido dal 13 dicembre 2026 al 12 giugno 2027. Lo script `scripts/aggiungi-s1.js` legge il layout «IN TRENO» con `pdftotext -table`, estrae tutte le colonne contrassegnate `L` (scarta i bus sostitutivi `0`), tiene anche la nota 8 «Sospeso nei festivi e nei lavorativi prefestivi», verifica che ogni corsa serva Bologna C.le e Porretta Terme con orari strettamente crescenti e senza duplicati, e importa 56 corse uniche (23 andata, 33 ritorno). Le fermate oltre Porretta, verso Pistoia, non entrano nel dataset.

```bash
# prova: non scrive nulla
node scripts/aggiungi-s1.js --pdf .tmp-pdf/s1.pdf

# applica al dataset (rieseguibile: rimpiazza le corse S1A Porretta senza duplicare la linea)
node scripts/aggiungi-s1.js --pdf .tmp-pdf/s1.pdf --scrivi
```

Il periodo di validità è in `scripts/periodi-validita.json` (`S1`) e viene confrontato con quello dichiarato nel PDF: se il PDF è più nuovo lo script aggiorna il file, se è di un'edizione precedente o non riconosciuta usa il periodo salvato (o quello del calendario se scaduto). Serve il `pdftotext` di Xpdf (la modalità `-table` non esiste in poppler); in alternativa estrai il testo con `pdftotext -table -enc UTF-8` usando Xpdf e passa `--testo`.

### Calcolo del percorso (bus e treni)

Il blocco **Percorso** nel pannello calcola quali bus prendere, a che ora e con quanti cambi, come un pianificatore di viaggio. Non usa nessun servizio esterno: `routing.js` legge `data/orari.json.gz` (tutti i passaggi di tutte le corse TPER) e applica un algoritmo RAPTOR lato browser.

Il criterio è l'arrivo più presto a destinazione, non il minor numero di corse: il RAPTOR usa un doppio buffer (le corse prese in un giro non si possono riusare nello stesso giro) e predecessori per giro, così la ricostruzione non entra in cicli. Sono ammessi fino a 3 cambi e i cambi a piedi tra fermate vicine vengono trattati come un cambio normale, non come una corsa: la distanza massima è quella scelta dall'utente (vedi sotto). La destinazione si sceglie porta a porta, cammino finale compreso, quindi una fermata a due passi può battere quella scritta nel campo.

Dal menu → **Linee da evitare** si esclude una linea da ogni ricerca (alternative e treno+bus compresi): l'elenco resta in `localStorage` (`tperzc_linee_evitate_v1`) e si toglie toccando il chip. Se tutte le linee utili sono escluse, la scheda lo dice invece di mostrare un errore generico.

Nella scheda del percorso, sotto il cursore **A piedi**, si scelgono il **massimo cambi** (0–3) e la preferenza **meno cammino**: la prima limita davvero le ricerche, la seconda sceglie, tra i percorsi entro il 15% dal più veloce, quello con meno metri a piedi. Le fermate da evitare si aggiungono dalla scheda della fermata con **Evita questa fermata nei percorsi** e restano in `tperzc_fermate_evitate_v1`; non vengono usate come cambio, ma restano scegliibili come partenza o arrivo. Le preferenze sono salvate sul dispositivo e vengono applicate anche alle alternative e al recupero dopo un cambio perso.

Sopra le opzioni c'è il cursore **A piedi**: da 3 a 25 minuti (default 10) di cammino che l'utente è disposto ad accettare. Il valore resta salvato in `localStorage` (`tperzc_camminata_v1`) e diventa il raggio entro cui il pianificatore cerca le fermate di partenza e di arrivo e entro cui può proporre un cambio a piedi tra due fermate, oltre al limite di cammino di ogni singolo tratto (`camminoMax` passato a `TPERRouting.calcola`). Con 3 minuti il raggio è di circa 225 m, con 25 minuti di circa 1900 m. Le coppie di fermate raggiungibili a piedi si calcolano con un k-d tree sulle 9603 fermate (le 12 più vicine per fermata), così anche la soglia massima resta sotto il decimo di secondo.

Dentro la soglia del 15% di tempo in più rispetto alla soluzione più veloce, l'algoritmo sceglie il percorso con meno attrito (cambi, cammino, attese) e lo mostra come unico consiglio; con **Preferisci meno cammino** il criterio diventa il minor numero di metri a piedi, sempre dentro la stessa soglia. Con pioggia, neve o vento forte il cammino pesa il doppio, quindi risalgono le proposte con meno tratti a piedi. Il meteo viene letto da Open-Meteo sulla fermata di partenza, resta in memoria un quarto d'ora e non blocca mai il calcolo del percorso; nessuna nota lo segnala in scheda.

La scheda mostra fino a sei **opzioni** in una fila che scorre: ognuna riporta orari, durata, cambi, minuti a piedi e le linee con il loro colore; toccandone una si apre l'itinerario completo e la mappa passa a disegnare quel percorso. Con "Parti alle" le alternative sono le partenze successive, con "Arriva entro" sono i viaggi che arrivano entro la scadenza con almeno 5 minuti di margine (il primo è quello che parte più tardi; sotto i 2 minuti il margine è segnalato come «poco margine»). In modalità "Parti alle / Adesso" l'ora segue il tempo reale: ogni 30 secondi, al cambio di minuto, il percorso viene ricalcolato da solo.

Dalla scheda del viaggio si può **salvare la tratta** (fino a cinque viaggi nel menu, con l'ora e il tipo di ricerca) e usare il pulsante di inversione per pianificare il **ritorno** subito dopo l'arrivo previsto. Un luogo condiviso da Maps o da un'altra app può arrivare direttamente come destinazione tramite il Web Share Target; se il link non contiene coordinate, l'app prova prima una fermata e poi Nominatim.

**Navigazione**: con partenza e destinazione scelte, il pulsante **Avvia navigazione** nella scheda del percorso apre la modalità guida. L'app segue la posizione GPS (`watchPosition`, alta precisione) con un punto blu sulla mappa, tiene la camera centrata sull'utente e mostra in alto il passo da seguire — a piedi fino alla fermata, la linea da prendere con la fermata di discesa, il cammino finale — con la distanza che manca, e in basso l'orario di arrivo previsto e il pulsante **Termina**. Trascinando la mappa l'inseguimento si disattiva e compare il pulsante per ricentrare. La navigazione riusa il percorso già calcolato (nessun nuovo routing) e richiede il permesso di geolocalizzazione del browser.

Per rigenerare gli orari dal feed GTFS ufficiale:

```bash
# 1. scarica e scompatta il GTFS TPER (aggiorna la versione nella URL)
curl -L -o gtfs.zip "https://solweb.tper.it/web/tools/open-data/open-data-download.aspx?source=solweb.tper.it&filename=gommagtfsbo&version=20261111&format=zip"
unzip gtfs.zip -d gtfs-tper

# 2. genera data/orari.json e data/tracciati.json(.gz) (Node.js, nessuna dipendenza)
#    l'ultimo argomento (o VERSIONE_GTFS) salva la versione del feed in orari.json
node scripts/preprocess-orari.js gtfs-tper data/orari.json 20261229

# 3. comprimi gli orari: è il file che l'app scarica davvero
#    (tracciati.json.gz viene già scritto in gzip dallo script)
gzip -9 -c data/orari.json > data/orari.json.gz

# 4. colori delle linee: 232 linee, dal campo route_color di routes.txt
python3 scripts/estrai-colori-linee.py gtfs-tper/routes.txt data/linee-colori.json
```

Nel pannello del percorso la mappa mostra la linea del bus con la geometria ufficiale del GTFS, senza map matching stradale: il servizio di routing stradale, interrogato su queste forme, restituiva una strada più corta del percorso reale (misurato: −8% su una tratta di 638 m), cioè la via più veloce tra le fermate invece del giro che fa il bus. Se una tratta non ha geometria si disegna la linea diritta tratteggiata, dichiarata come tale. Senza rete si vedono comunque fermate, orari e prezzo.

Lo stesso script legge anche `shapes.txt` e produce `data/tracciati.json`: la geometria reale di ogni linea (semplificata a 8 m di tolleranza e codificata come polilinea), allineata corsa per corsa a `orari.json`. È così che il pannello del percorso disegna sulla mappa il percorso del bus invece di una linea dritta tra le due fermate; i tratti a piedi restano tratteggiati. Per le corse ferroviarie le shapes del GTFS nazionale sono troppo rade (5–8 punti, con salti anche di 17 km): `scripts/ricostruisci-tracciati.js` le sostituisce con il percorso sulla rete ferroviaria OpenStreetMap, stazione per stazione, e riproietta le fermate sui binari. La geometria MEX, già dettagliata nel GTFS (65 punti per verso), resta invece quella ufficiale e non viene ricostruita su OSM. La geometria resta nel dataset, quindi l'app non contatta Overpass.

I **tratti a piedi** seguono le strade: l'app chiede la geometria a Valhalla pedonale FOSSGIS (`valhalla1.openstreetmap.de`), la salva in `localStorage` (massimo 100 tratti) e la riusa. Se il servizio non risponde, il tratto resta un segmento diritto tratteggiato: il calcolo del percorso non si blocca mai per il routing pedonale. Sulla linea partenza, cambi e arrivo hanno nodi distinti (rosso, anello bianco con corona, nero), mentre i pallini delle fermate intermedie sono proiettati sul tracciato disegnato e prendono il colore della linea su cui si trovano: restano la fermata reale, ma appoggiati alla linea invece di fluttuarle accanto (oltre 60 m di scarto la geometria è considerata inaffidabile e il pallino resta sulla fermata). Se una tratta non ha la geometria GTFS viene disegnata come linea diritta tratteggiata e la scheda del percorso lo dichiara.

Ogni linea ha il suo colore, preso dal campo `route_color` del GTFS TPER (`data/linee-colori.json`): lo stesso compare nel badge della scheda viaggio, nei badge degli arrivi della vista orari e sul tracciato della mappa, così un cambio di linea si vede a colpo d'occhio. I colori ufficiali molto chiari vengono scuriti appena solo sulla mappa, per restare leggibili sul basemap chiaro; le linee senza colore nel GTFS restano rosso TPER. I treni hanno il badge rosso TPER; i regionali senza sigla SFM si chiamano **REG**, i regionali veloci **RV**, le linee suburbane mantengono la sigla **S1A**, **S1B**, **S2A**, **S3**, **S4A**, **S4B**, **S5** e il people mover è **MEX**. Anche sulla mappa la tratta ferroviaria è rossa.

Oltre alle fermate si possono cercare **luoghi e indirizzi**: per Bologna gli indirizzi arrivano dall'indice locale (`data/indirizzi.json`, numeri civici del Comune, CC BY 4.0), quindi compaiono anche senza rete e senza inviare il testo a un servizio esterno; i luoghi e gli indirizzi che l'indice locale non copre arrivano da Nominatim (OpenStreetMap), con debounce e una richiesta al secondo come da policy d'uso. La ricerca parte da un riquadro attorno alla partenza, al GPS o al centro della mappa e, solo se non trova nulla, si allarga all'area TPER (Bologna, Porretta, Vignola, Imola, Ferrara): così «farmacia» trova quelle vicine e «Porretta Terme» funziona anche cercando da Bologna. I risultati sono deduplicati, riordinati per pertinenza e distanza e mostrano metri o chilometri; per una categoria («farmacia», «bar», «parco») valgono prima i più vicini. Si può scrivere direttamente il nome di un posto (per esempio "Mercato di Mezzo", "Farmacia Marco Polo", "Parco di Villa Spada") senza conoscerne l'indirizzo; i risultati sono divisi in **Luoghi** e **Indirizzi** e per i luoghi è indicata la categoria (mercato, farmacia, negozio, parco…). Il luogo o indirizzo scelto viene usato con le sue coordinate esatte: il percorso parte e arriva dalla fermata più comoda entro 500 m, mentre la zona per il prezzo è quella della fermata più vicina (quindi fuori dall'area urbana la stima può essere approssimativa).

Il calcolo usa anche le fermate a pochi passi da quella scelta (pali opposti, fermate della stessa via) e mostra i tratti a piedi stimati, sia nei cambi sia all'arrivo; sulla mappa sono tratteggiati. Gli orari sono quelli programmati nel GTFS: non tengono conto dei ritardi reali (per quelli c.è la vista orari della fermata). Quando Valhalla non ha ancora restituito la geometria di un tratto a piedi, la scheda lo dichiara con la nota «tempi a piedi stimati»: in quel caso il tempo viene dalla distanza in linea d'aria, non dal percorso reale.

### Metodo alternativo (GTFS, opzionale)

Se in futuro vuoi anche gli orari di passaggio o un elenco linee più dettagliato (non solo i numeri di linea), resta disponibile lo script `scripts/preprocess-gtfs.js` (richiede Node.js) che elabora il feed GTFS completo di TPER da https://solweb.tper.it/web/tools/open-data/open-data-download.aspx. Per il solo calcolo zone/prezzo, però, il metodo A) sopra è sufficiente e molto più semplice.

### C) Zone tariffarie di riferimento (sistema Mi Muovo)

- **500** — Bologna capoluogo
- **Zone neutre Area Urbana** (coperte da abbonamento urbano se solo attraversate): 501 San Lazzaro, 502 Villanova, 503 Quarto Inferiore, 504 Corticella, 505 Lippo, 506 Lavino di Mezzo, 507 Casalecchio, 509 Rastignano
- **Prime cinture extraurbane**: 521 Castenaso, 531 Castel Maggiore, 541 San Giorgio di Piano, 561 Bentivoglio, 571 Zola Predosa, 581 Sasso Marconi, 582 Marzabotto, 591 Valsamoggia, 510 Imola, 536 Molinella

Le zone neutre non aggiungono scatti se solo attraversate; aggiungono uno scatto solo se la destinazione finale è lì e non si ha l'abbonamento urbano.

## Tariffe (indicative, da verificare)

- Bus urbano / 1 zona: 2,30 € (riforma marzo 2025)
- Bus 2 zone: 2,90 €
- Bus 3 zone: 3,70 €
- Bus 4 zone: 4,50 €
- Treno regionale: tariffa regionale Trenitalia Tper a scaglioni di km, 2ª classe (1–10 km 2,90 €, 11–20 3,40 €, 21–30 4,00 €, 31–40 4,90 €, 41–50 5,40 €, 51–60 5,70 €, 61–70 6,40 €, …). Bologna–Imola sono 34 km, quindi 4,90 €: non 3,10 € come diceva la vecchia stima "a due zone". L'app misura i km in linea d'aria tra le due fermate, quindi vicino ai confini di scaglione il prezzo può differire di una fascia. Le linee FER (Bologna–Portomaggiore, Bologna–Vignola) fanno eccezione: lì valgono i titoli a zone, come sui bus.
- Marconi Express (MEX): tariffa separata, non coperta dall'abbonamento TPER. Aeroporto–Bologna Centrale 12,80 €; Bologna Centrale–Lazzaretto 2,30 €. L'app la mostra quando il percorso usa MEX.

Nella scheda del percorso il biglietto è quello giusto per l'itinerario scelto: urbano 2,30 € (75 minuti), 2 zone 2,90 € (60 minuti), regionale a km, MEX separato. Se il viaggio supera la validità e prevede un cambio, l'app dice che serve il secondo titolo e mostra il totale. Il pulsante di acquisto apre il canale ufficiale — Roger per i titoli TPER, Trenitalia Tper per i regionali, il sito Marconi Express per il people mover: l'app non vende biglietti e non gestisce pagamenti.

**Verifica sempre il prezzo esatto su tper.it, trenitaliatper.it o sul calcolatore ufficiale** (https://solweb.tper.it/web/tools/zone-calculator.aspx): questa app fornisce una stima rapida, non un biglietto valido.

## Ricerca, coordinate e mappa

La ricerca unica accetta fermate, indirizzi, luoghi OpenStreetMap, linee, una coppia di coordinate (`44.49381, 11.33875`) e un Plus Code completo (`8FPHF8VQ+GG`). Coordinate e Plus Code vengono convertiti sul dispositivo: non passano da Nominatim e funzionano anche offline. I Plus Code abbreviati restano fuori perché richiedono una località di riferimento che l'app non può indovinare.

Sulla mappa c'è un unico gruppo compatto con zoom, vista 3D e bussola contestuale; la scala appare mentre si muove la mappa e poi si ritira. Il 3D si spegne da solo quando termina la navigazione. Durante la ricerca il pulsante **In area** limita fermate e luoghi al riquadro visibile e **Ovunque** lo toglie. Dal menu → **Mappa offline** il salvataggio principale è **Salva l'area visibile**; sotto **Altre zone offline** restano la zona di casa, il corridoio dei viaggi e la cancellazione. Il salvataggio dell'area richiede almeno lo zoom 12, così la stima resta utile invece di coprire mezza provincia.

## Provare l'app in locale (prima del deploy)

**Non aprire `index.html` con un doppio click.** I browser bloccano per sicurezza il caricamento di file JSON locali via `fetch()` quando la pagina è aperta con il protocollo `file://` (errore CORS). In quel caso l'app passa a un elenco di fermate molto ridotto e il calcolo può sembrare "non funzionare" se non selezioni una fermata presente in quell'elenco ridotto.

Per testare in locale, avvia un piccolo server statico nella cartella del progetto, ad esempio:

```bash
# Con Python (incluso in quasi tutti i sistemi)
python3 -m http.server 8080

# oppure con Node.js, senza installare nulla
npx serve .
```

Poi apri `http://localhost:8080` nel browser: a quel punto `fetch()` funziona normalmente e l'app carica il dataset completo di `data/fermate.json`.

Una volta pubblicata su GitHub Pages/Netlify/Vercel/Cloudflare Pages (vedi sopra), questo problema non si presenta più, perché il sito viene servito via `https://`.

## Test automatici

La logica critica è coperta da oltre 400 test Node.js senza dipendenze esterne: dati e invarianti dei JSON, RAPTOR (diretto, cambi, cammini, calendari, dopo mezzanotte), tariffe MEX comprese, coordinate e risposta Valhalla pedonale, icone Lucide, scheda percorso e percorsi reali Bologna C.le–Imola e Bologna C.le–Aeroporto con le loro geometrie.

```bash
node --test tests
```

I test Node non richiedono browser né rete: usano i file in `data/` e un `fetch` simulato per il motore. In più `npm run e2e` esegue Playwright su desktop, telefono e PWA con un server locale e la rete esterna chiusa. `e2e/aggiornamento.spec.js` simula il manifesto `versione.json` e i JSON dell'aggiornamento: stessa versione senza scaricare fermate e linee, versione nuova applicata e ridisegnata, manifesto non disponibile che scarica e applica comunque il dataset pubblicato, download fallito o JSON malformato che lasciano intatto il dataset, dataset troncato o calo oltre il 10% rifiutati dalla guardia sui conteggi, avvio offline dalla cache in localStorage, aggiornamento su `online`, ritorno in primo piano e mezzanotte. Vanno eseguiti dopo ogni modifica a `routing.js`, `tariffe.js`, `piedi.js`, `icone.js`, `vista-percorso.js`, agli script di preprocessing o ai dati. Il workflow `.github/workflows/e2e.yml` esegue `npm test` sulla matrice Node 24 e 26, `e2e/aggiornamento.spec.js` (desktop e telefono), il sottoinsieme `@smoke` di `app.spec.js` e il progetto `pwa` (service worker e avvio offline) a ogni pull request e sui push su `main`: con `CI` impostata Playwright rifiuta i `test.only`. Una regressione si vede nella PR, senza aspettare la pipeline notturna.

## Changelog della pagina

`changelog.html` non si scrive a mano: è una shell React che carica `ui/changelog.js` e `ui/changelog.css`, e i dati arrivano dai commit del repository, un giorno per sezione e una voce per commit con la sigla che porta a GitHub.

```bash
npm run changelog      # oppure: node scripts/genera-changelog.js
```

Lo script legge `git log` dalla cartella del progetto, quindi va lanciato dove c'è la storia git (non in un archivio scaricato senza `.git`), scrive `src/changelog/dati.json` e ricostruisce il bundle `ui/changelog.*` con Vite. I messaggi troppo telegrafici si riscrivono nella mappa `sostituzioni` in testa a `scripts/genera-changelog.js`: chiave = oggetto esatto del commit, valore = testo mostrato; i commit non elencati compaiono con il loro oggetto originale. Se una chiave non corrisponde più a nessun commit lo script lo segnala senza fermarsi. Dopo la rigenerazione conviene `npm run bump` per la cache del service worker.

### `app.min.js`

`npm run minifica` (`scripts/minifica.js`, terser, nessun bundler) rigenera `app.min.js` da `app.js`: è il file che `index.html` carica e che il service worker mette in precache. Misurato il 28/11/2026: `app.js` 413.881 → **177.883 byte** (−57%), 113.711 → **57.791 gzip** (−49%). Il file generato si committa (in produzione non c'è una build) e va rilanciato dopo ogni modifica ad `app.js`; se resta indietro `tests/minificato.test.js` fallisce, perché il file porta in testa l'impronta del sorgente.

## Limiti noti

- Il dataset bus è reale e completo (9.603 fermate), ma alcune fermate compaiono due volte con lo stesso nome: sono i due "pali" della stessa fermata, uno per ciascun senso di marcia. È normale: selezionando l'uno o l'altro il risultato del calcolo non cambia.
- Le stazioni ferroviarie e MEX sono una lista curata a mano: il dataset ufficiale TPER riguarda gli autobus. Aggiungine altre modificando `STAZIONI_TRENO` in `scripts/converti-fermate-autobus.py`. Gli orari coprono Bologna C.le, Imola, Pianoro, la S1 Bologna–Porretta, la S2A Bologna–Vignola e il Marconi Express; per le altre stazioni l'app suggerisce una fermata bus vicina.
- I prezzi dei treni regionali sono stime a zone: il prezzo reale di Trenitalia Tper dipende dai chilometri effettivi della tratta.
- Il dataset aggiornato copre l'intera rete TPER (anche zone di Ferrara/Imola oltre al bacino di Bologna): per queste zone più lontane l'app applica comunque la stessa logica generale urbano/extraurbano, ma le regole di confine specifiche (Zola Predosa, Sasso Marconi) restano pensate per il bacino di Bologna.
- La logica di calcolo gestisce i casi "urbano↔urbano" e "urbano↔extraurbano" con regole precise; per tratte tra due zone extraurbane l'app rimanda al calcolatore ufficiale TPER, perché il numero di scatti dipende dal percorso esatto.
- **Percorso**: il pianificatore usa gli orari programmati del GTFS e parte dalla data e ora scelte. Il cambio tra due bus chiede 3 minuti (30 secondi se è la stessa linea), quello che coinvolge un treno 4 (banchina e scale) e 6 tra due treni; le alternative si ottengono vietando a turno la linea principale, così non sono quattro partenze della stessa corsa. Con "Arriva entro" le opzioni sono ordinate dall'arrivo più tardi ma in tempo, con 5 minuti di margine richiesti sulla scadenza. La domenica il feed TPER include soprattutto corse extraurbane: per molte fermate urbane il risultato può essere "nessun collegamento", ed è un limite del dato, non dell'app. I treni sono usabili su Bologna C.le, Imola, Pianoro, la S1 Bologna–Porretta e la S2A Bologna–Vignola; il Marconi Express collega Bologna C.le, Lazzaretto e l'aeroporto. Per le altre stazioni ferroviarie (codici `TRN…`) non ci sono orari aperti e l'app suggerisce una fermata vicina.
- **Percorsi a piedi**: la geometria arriva da Valhalla pedonale FOSSGIS, che richiede connessione. Senza rete, o se il servizio è occupato, i tratti a piedi restano segmenti diritti tratteggiati; il percorso e i prezzi funzionano comunque.
- **Orari in tempo reale**: la vista orari interroga HelloBus per gli arrivi e BusOne per le posizioni GPS e i ritardi dei bus, incrociati per linea, fermata, orario e capolinea. Anche la scheda del percorso mostra il passaggio reale della prima corsa bus (LIVE o orario programmato, con l'eventuale ritardo) e lo aggiorna ogni 30 secondi. I treni usano il GTFS-RT nazionale pubblicato da BusOne: il ritardo di salita e di discesa viene agganciato per stazione e orario, propagato all'arrivo finale e al rischio di perdere la coincidenza. Dove la stazione non è nella mappa `data/treni-rt.json` resta l'orario programmato, dichiarato. HelloBus non abilita CORS, quindi dal browser si passa da un Worker proprio (`hellobus-proxy.zeno-astolfi12.workers.dev`) e, in fallback, dal relay pubblico `api.allorigins.win`. I relay gratuiti possono essere lenti o non raggiungibili: in quel caso l'app mostra un messaggio con "Riprova" e il pulsante "Usa il relay predefinito". Nel menu → Informazioni e fonti dati puoi incollare un relay tuo (`https://tuo-relay/?url={url}`) per non dipendere da servizi terzi.
- Alcuni codici fermata del dataset regionale non sono gestiti da HelloBus o non hanno corse nelle ore serali: l'app lo segnala con un messaggio invece di mostrare un elenco vuoto.
- Le tile della mappa arrivano da OpenFreeMap/OpenStreetMap: senza connessione la mappa resta grigia, ma ricerca fermate, zone e prezzi continuano a funzionare con i dati in cache.

## Funzionamento offline

Al primo caricamento online, l'app salva in cache (Service Worker + localStorage) i file statici e i dati delle fermate. Alle visite successive, anche senza connessione, l'app si apre normalmente e mostra l'ultimo dataset scaricato, con una stale-while-revalidate per aggiornare i dati in background appena torna la connessione. L'indice indirizzi (1,5 MB) non è nel precache dell'installazione: si scarica alla prima apertura della ricerca e resta in cache per l'uso offline. Gli orari partono in sottofondo dopo il primo disegno e i tracciati solo quando serve un percorso o una linea.

Se il dataset remoto non è raggiungibile e non esiste ancora una cache locale, l'app mostra un elenco ridotto di fermate principali (fallback hardcoded) e un messaggio con pulsante "Riprova".
