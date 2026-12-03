# Trascrizione del progetto

- Generato il 25/11/2026, 19:41:11.
- Commit di riferimento: `0169a97` — Riduce l'interfaccia all'essenziale.
- Ramo: `main`.
- Versione cache del service worker: `v113`.

File inclusi: 50 (11.938.470 byte in totale). Esclusi `.git`, `node_modules`, gli artefatti temporanei ignorati da Git e questo file stesso.

Il codice e la documentazione sono riportati integralmente. I dataset in `data/` oltre i 200 KB (e qualsiasi testo oltre 1 MB) sono riassunti con dimensione, impronta SHA-256 e struttura del contenuto. Per i file binari vengono indicati presenza e dimensione.

Per rigenerare il file: `node scripts/genera-trascrizione.js` (oppure `--tutto` per includere anche i dataset per intero).

## Indice dei file

| File | Byte | Tipo |
|---|---|---|
| `.github/workflows/aggiorna-dati.yml` | 3294 | testo |
| `.gitignore` | 236 | testo |
| `README.md` | 34.011 | testo |
| `TUTORIAL.md` | 7937 | testo |
| `app.js` | 255.991 | testo |
| `data/fermate.json` | 2.130.389 | testo |
| `data/linee-colori.json` | 6547 | testo |
| `data/linee-per-fermata.json` | 491.131 | testo |
| `data/orari.json` | 6.113.853 | testo |
| `data/orari.json.gz` | 276.014 | binario |
| `data/tracciati.json` | 1.785.779 | testo |
| `data/tracciati.json.gz` | 408.574 | binario |
| `icone.js` | 5037 | testo |
| `icons/apple-touch-icon.png` | 12.984 | binario |
| `icons/icon-192.png` | 16.107 | binario |
| `icons/icon-192.svg` | 671 | testo |
| `icons/icon-512.png` | 43.025 | binario |
| `icons/icon-512.svg` | 646 | testo |
| `icons/icon-maskable-192.png` | 13.702 | binario |
| `icons/icon-maskable-192.svg` | 663 | testo |
| `icons/icon-maskable-512.png` | 36.499 | binario |
| `icons/icon-maskable-512.svg` | 638 | testo |
| `index.html` | 55.738 | testo |
| `manifest.json` | 1026 | testo |
| `package.json` | 303 | testo |
| `piedi.js` | 2279 | testo |
| `routing.js` | 39.872 | testo |
| `scripts/aggiorna-dati.js` | 17.410 | testo |
| `scripts/aggiungi-treni-locali.js` | 19.486 | testo |
| `scripts/aggiungi-treni.js` | 17.085 | testo |
| `scripts/bump-cache.js` | 791 | testo |
| `scripts/converti-fermate-autobus.py` | 13.891 | testo |
| `scripts/estrai-colori-linee.py` | 3194 | testo |
| `scripts/preprocess-gtfs.js` | 4429 | testo |
| `scripts/preprocess-orari.js` | 15.254 | testo |
| `scripts/ricostruisci-tracciati.js` | 21.773 | testo |
| `sw.js` | 6669 | testo |
| `tariffe.js` | 5569 | testo |
| `tests/aggiorna-dati.test.js` | 3755 | testo |
| `tests/dati.test.js` | 12.408 | testo |
| `tests/helpers.js` | 1468 | testo |
| `tests/icone.test.js` | 1889 | testo |
| `tests/integrale.test.js` | 3968 | testo |
| `tests/piedi.test.js` | 1967 | testo |
| `tests/routing.test.js` | 16.833 | testo |
| `tests/tariffe.test.js` | 4123 | testo |
| `tests/utilita.test.js` | 2828 | testo |
| `tests/vista.test.js` | 6077 | testo |
| `utilita.js` | 3594 | testo |
| `vista-percorso.js` | 11.063 | testo |

## `.github/workflows/aggiorna-dati.yml`

```yaml
name: Aggiorna dati TPER

# Ogni notte alle 03:17 UTC (04:17/05:17 in Italia) e a richiesta.
# Se i dati sono identici a quelli già in repo, non crea nessun commit.
on:
  schedule:
    - cron: '17 3 * * *'
  workflow_dispatch:
    inputs:
      versione_gtfs:
        description: 'Versione GTFS TPER (YYYYMMDD). Vuoto = ultima disponibile'
        required: false
        default: ''
      url_fermate:
        description: 'URL alternativo del JSON fermate (vuoto = automatico)'
        required: false
        default: ''
      url_gtfs_treni:
        description: 'URL alternativo del GTFS nazionale Trenitalia'
        required: false
        default: ''
      url_pdf_treni:
        description: 'URL alternativo del PDF orari ferroviari locali'
        required: false
        default: ''

permissions:
  contents: write

concurrency:
  group: aggiorna-dati
  cancel-in-progress: false

jobs:
  aggiorna:
    name: Pipeline, test, bump e push
    runs-on: ubuntu-latest
    timeout-minutes: 45

    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.12'

      - name: Strumenti di sistema (pdftotext e unzip)
        run: |
          sudo apt-get update
          sudo apt-get install -y --no-install-recommends poppler-utils unzip

      # La rete ferroviaria OSM cambia di rado: la cache evita di dipendere da
      # Overpass ogni notte (che a volte risponde 502). Cambiando il bbox o la
      # query in ricostruisci-tracciati.js va cambiata anche la chiave.
      - name: Cache della rete ferroviaria OSM
        uses: actions/cache@v4
        with:
          path: .tmp-binari/binari.json
          key: binari-osm-v1

      # Fermate, GTFS, orari, treni e geometrie. Se una fonte non risponde il
      # passo fallisce e i dati precedenti vengono ripristinati: non si pubblica
      # un dataset a metà.
      - name: Rigenera i dati
        env:
          VERSIONE_GTFS: ${{ inputs.versione_gtfs }}
          URL_FERMATE: ${{ inputs.url_fermate }}
          URL_GTFS_TRENI: ${{ inputs.url_gtfs_treni }}
          URL_PDF_TRENI: ${{ inputs.url_pdf_treni }}
        run: node scripts/aggiorna-dati.js

      - name: Test dei dati
        run: npm test

      - name: Ci sono modifiche da pubblicare?
        id: modifiche
        run: |
          if git diff --quiet -- data; then
            echo "esito=no" >> "$GITHUB_OUTPUT"
            echo "Nessuna modifica ai dati: nessun commit."
          else
            echo "esito=si" >> "$GITHUB_OUTPUT"
            git diff --stat -- data
          fi

      - name: Bump della cache del service worker
        if: steps.modifiche.outputs.esito == 'si'
        run: npm run bump

      # Il push su main è anche il deploy: GitHub Pages ricostruisce il sito.
      - name: Commit e push
        if: steps.modifiche.outputs.esito == 'si'
        run: |
          git config user.name 'github-actions[bot]'
          git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
          git add data sw.js
          git commit -m "Aggiorna i dati TPER ($(date -u +%Y-%m-%d))"
          git push
```

## `.gitignore`

```
# Artefatti degli script di preprocessing
__pycache__/
*.pyc

# Download temporanei degli script (rete ferroviaria OSM, GTFS)
.tmp-binari/
.tmp-treni/
.tmp-pdf/

# Download e copia di sicurezza della pipeline dati automatica
.tmp-dati/
```

## `README.md`

````markdown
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
| Orari in tempo reale | TPER HelloBus (web service XML pubblico) | 0 € — nessuna API key | Il servizio non invia header CORS: l'app passa da un relay pubblico (proxy.corsfix.com, con fallback), sostituibile dal menu → Informazioni e fonti dati | https://hellobuswsweb.tper.it/web-services/hellobus.asmx |
| Calcolo del percorso | Motore RAPTOR in `routing.js` sugli orari programmati GTFS TPER (bus) e Trenitalia (treni) | 0 € — nessuna API esterna, nessuna key | Orari di tabella: la prima corsa bus mostra il passaggio reale da HelloBus, i treni restano sull'orario programmato perché non esiste un feed aperto. Il piano considera tempi di cambio diversi per bus e treno e propone percorsi alternativi distinti | https://developers.google.com/transit/gtfs |
| Percorsi a piedi | OSRM pedonale pubblico FOSSGIS (`routing.openstreetmap.de`) | 0 € — nessuna API key | Solo online: se il servizio non risponde o manca la rete si usa il segmento diritto. La richiesta contiene solo le coordinate del tratto | https://routing.openstreetmap.de |
| Coordinate stazioni | OpenStreetMap / FER, con integrazione manuale | 0 € — ODbL | Solo per le stazioni ferroviarie; nessun dato personale | https://www.openstreetmap.org |
| Orari dei treni | GTFS nazionale Trenitalia via NAP (CC BY 4.0) + PDF ufficiale TPER per la S2A | 0 € — licenza aperta | Il GTFS copre Bologna C.le, Imola e il ramo Bologna–Pianoro. La S2A Bologna–Vignola (Casalecchio inclusa) è aggiunta dai PDF TPER con validazione; la S1 Porretta resta fuori perché il PDF ufficiale non è interpretabile con affidabilità (fallback esplicito) | https://github.com/deryclem/trenitalia-gtfs · https://www.tper.it/content/linea-ferroviaria-bologna-vignola |
| Tracciato dei bus sulla mappa | Shapes GTFS TPER disegnate così come sono | 0 € — nessuna API key, nessun servizio esterno | La linea è quella reale della linea: nessun map matching stradale, che su queste shape restituiva una strada più corta del percorso del bus | https://developers.google.com/transit/gtfs |
| Geometria dei binari | OpenStreetMap (`railway=rail`) via Overpass, usata solo per rigenerare `data/tracciati.json` | 0 € — ODbL | Le shapes del GTFS nazionale hanno solo 5–8 punti e tagliavano fuori dai binari; la geometria viene ricostruita una volta e salvata nel dataset, non interrogata a runtime | https://www.openstreetmap.org |
| Mappa | MapLibre GL + OpenFreeMap (stile Liberty) | 0 € — nessuna API key, nessun limite | Richiede connessione per stile e tile vettoriali; ricerca fermate, zone e prezzi restano offline | https://openfreemap.org |
| Ricerca luoghi e indirizzi | Nominatim (OpenStreetMap) | 0 € — nessuna API key | Solo online e con limite di 1 richiesta al secondo; il testo cercato viene inviato a OpenStreetMap. Cerca sia per nome di luogo sia per indirizzo. Senza connessione restano le fermate | https://nominatim.org |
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
├── vista-percorso.js             # Rendering HTML della scheda percorso (tempi, cambi, tratti a piedi)
├── tariffe.js                    # Logica pura di zone e prezzi (testabile senza DOM)
├── piedi.js                      # URL, cache e parsing OSRM pedonale (coordinate [lon, lat])
├── icone.js                      # Set unico di icone Lucide, SVG inline (ISC)
├── manifest.json                  # Manifest PWA
├── sw.js                          # Service worker (cache offline)
├── icons/
│   ├── icon-192.png / icon-512.png            # Icone installabili (any)
│   ├── icon-maskable-192.png / -512.png       # Icone maskable Android
│   ├── apple-touch-icon.png                   # Icona iOS 180×180
│   ├── icon-192.svg / icon-512.svg            # Sorgenti vettoriali
│   └── icon-maskable-192.svg / -512.svg
├── data/
│   ├── fermate.json                # 9.634 fermate: bus reali + 42 stazioni ferroviarie (tutte le fermate delle linee Vignola, Porretta e Pianoro)
│   ├── linee-per-fermata.json      # Linee che servono ciascuna fermata (dal dataset ufficiale)
│   ├── linee-colori.json           # Colore ufficiale di ogni linea (GTFS route_color) per scheda e mappa
│   ├── orari.json                  # Orari di tutte le corse bus + 168 corse treno (~5,9 MB)
│   ├── orari.json.gz               # Stessa cosa in gzip (~272 KB): è questo che l'app scarica
│   ├── tracciati.json              # Geometrie reali di bus e treni (1.641 forme, ~1,8 MB)
│   └── tracciati.json.gz           # Stessa cosa in gzip (~411 KB): scaricata solo quando serve il percorso
├── scripts/
│   ├── converti-fermate-autobus.py # Converte il dataset ufficiale TPER (bus) nei due file dati sopra
│   ├── estrai-colori-linee.py      # Estrae i colori ufficiali delle linee da routes.txt del GTFS
│   ├── preprocess-orari.js         # Dal GTFS TPER genera data/orari.json e data/tracciati.json per i bus
│   ├── aggiungi-treni.js           # Unisce le corse del GTFS nazionale Trenitalia al dataset bus
│   ├── aggiungi-treni-locali.js    # Aggiunge le corse S2A Vignola dai PDF TPER, con validazione
│   ├── ricostruisci-tracciati.js   # Riproietta le fermate sulle forme e ricostruisce i binari da OSM
│   └── preprocess-gtfs.js          # (opzionale) elabora il GTFS completo, utile solo per dati extra
├── tests/
│   ├── dati.test.js                # Invarianti dei JSON (fermate, corse, forme, treni)
│   ├── routing.test.js             # Percorsi, cambi, cammini, calendari e mezzanotte
│   ├── tariffe.test.js             # Zone e prezzi bus/treno
│   ├── piedi.test.js               # Coordinate, chiave e risposta OSRM pedonale
│   ├── icone.test.js               # Set Lucide unico, dimensioni e semantica
│   ├── vista.test.js               # Scheda percorso, treni, escaping e stati vuoti
│   └── integrale.test.js           # Percorsi reali Bologna–Imola, Vignola S2A e ramo Pianoro con geometria
└── README.md
```

> **Dataset incluso**: i file in `data/` contengono ora il dataset reale e completo delle fermate bus TPER (9.603 fermate, con le linee che le servono), più 31 nuove stazioni ferroviarie per un totale di 42: tutte le fermate delle linee **Bologna–Vignola**, **Bologna–Porretta** e **Bologna–Pianoro**. Se TPER aggiorna il proprio dataset open data, rilancia lo script `scripts/converti-fermate-autobus.py` (vedi sotto) per rigenerare i dati.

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

## Come aggiornare i dati (dataset completo)

### Aggiornamento automatico (GitHub Actions)

Il workflow `.github/workflows/aggiorna-dati.yml` gira ogni notte alle 03:17 UTC e a richiesta da **Actions → Aggiorna dati TPER → Run workflow**. Esegue `node scripts/aggiorna-dati.js`, cioè l'intero giro qui sotto in un solo comando: fermate bus, GTFS TPER (versione letta da SolWeb), orari, colori, treni nazionali e locali, riparazione delle geometrie, gzip. Poi esegue `npm test`, incrementa la versione delle cache in `sw.js` con `npm run bump` e fa commit e push su `main` solo se i dati sono davvero cambiati: quel push è anche il deploy di GitHub Pages.

Le fonti e i controlli di sicurezza:

- **Fermate**: prima l'API CKAN della Regione, poi l'export Opendatasoft del Comune di Bologna (stessi campi), che è quello usato quando il portale regionale non risponde.
- **GTFS TPER**: la versione corrente viene letta dalla pagina SolWeb; nessun numero di versione da aggiornare a mano.
- **Treni**: GTFS nazionale (mirror pubblico CC BY 4.0, sostituibile) e PDF ufficiale degli orari locali S2A. Le geometrie ferroviarie vengono ricostruite su OpenStreetMap con Overpass.
- **Niente dati a metà**: prima di scrivere, il dataset attuale viene copiato in `.tmp-dati/prima`. Se una fase fallisce, se manca una stazione o se le fermate, le corse o le forme calano di oltre il 10%, la copia viene ripristinata e il workflow esce in errore senza pubblicare nulla.
- **Niente commit inutili**: se il contenuto è identico a parte il campo `aggiornato`, il workflow non produce modifiche e non fa commit.

Per lanciarlo in locale servono Node.js 18+, Python 3, `unzip` e `pdftotext` (`apt-get install -y poppler-utils unzip`), poi:

```bash
npm run dati          # oppure: node scripts/aggiorna-dati.js
npm test && npm run bump
```

Quando una fonte cambia indirizzo si può passare un URL alternativo da **Run workflow** (`versione_gtfs`, `url_fermate`, `url_gtfs_treni`, `url_pdf_treni`) o con le stesse variabili d'ambiente in locale (`VERSIONE_GTFS`, `URL_FERMATE`, `URL_GTFS_TPER`, `URL_GTFS_TRENI`, `URL_PDF_TRENI`). Quando TPER pubblica il nuovo orario ferroviario serve invece aggiornare il periodo di validità in `scripts/aggiungi-treni-locali.js` (`VALIDITA`) insieme al PDF: la pipeline si ferma dichiarandolo, non inventa corse.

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

Le 42 stazioni coprono l'intero elenco delle fermate delle linee **Bologna–Vignola** (18), **Bologna–Porretta** (17) e **Bologna–Pianoro** (7), comprese le fermate minori come Riale, Pilastrino, Zola, Crespellano, Vergato e Rastignano.

Gli **orari dei treni** vengono dal GTFS nazionale Trenitalia via NAP (CC BY 4.0) e, per la linea locale **S2A Bologna–Vignola**, dai PDF ufficiali TPER. La S2A comprende Bologna C.le, Borgo Panigale, Casteldebole, Casalecchio Garibaldi, Ceretolo, Palasport, le fermate della Val Samoggia e Vignola. Le corse sono validate su sequenza fermate, orari monotoni e periodicità prima di entrare nel dataset; le corse con nota 3 (periodicità estiva con sabati soppressi) restano fuori. La linea **S1 Porretta** non viene importata: il PDF S1/Trenitalia Tper ha colonne con note grafiche e periodicità non verificabili con affidabilità, quindi il pianificatore non inventa orari intermedi e lo dichiara nel menu → Informazioni e fonti dati. Dopo aver rigenerato il dataset bus, unisci le corse ferroviarie con:

```bash
node scripts/aggiungi-treni.js gtfs-trenitalia data/orari.json data/tracciati.json
```

Lo script rifiuta di girare due volte sullo stesso dataset, così non duplica le corse. Se in futuro il GTFS nazionale includerà altre stazioni, aggiungile all'elenco `STAZIONI` in cima a `scripts/aggiungi-treni.js` (codice `stop_code` NAP e id `TRN…` usato in `data/fermate.json`).

Dopo l'unione ferroviaria esegui la riparazione delle geometrie:

```bash
node scripts/ricostruisci-tracciati.js --scrivi
```

Lo script ricalcola la proiezione di ogni fermata sulla propria forma (monotona e sul segmento, non sul solo vertice), inserisce il punto di proiezione nella polilinea e sostituisce le forme ferroviarie troppo rade con il percorso reale sulla rete `railway=rail` di OpenStreetMap. La prima volta scarica i binari da Overpass e li mette in `.tmp-binari/` (ignorato da Git); senza `--scrivi` esegue solo le verifiche. Non è necessario a runtime: il risultato resta in `data/tracciati.json`. Il bbox predefinito comprende ora anche la tratta Casalecchio–Vignola; se hai una cache `.tmp-binari/binari.json` scaricata prima di questa modifica, cancellala o passa un file OSM aggiornato con `--osm`.

### Orari treni locali TPER (S2A)

La linea **S2A Bologna–Vignola** viene letta dal PDF ufficiale TPER:

```text
https://s3.eu-south-1.amazonaws.com/static.tper.it/orari/20251213treni/tper_trbovi.pdf
```

Il PDF è valido dal 14 dicembre 2025 al 12 dicembre 2026: quando TPER pubblica il nuovo orario, sostituisci il file e rilancia lo script. Serve `pdftotext` (Xpdf o Poppler) per l'estrazione; in alternativa estrai il testo con `pdftotext -table -enc UTF-8` e passa `--testo`.

```bash
# prova: non scrive nulla, stampa corse e validazioni
node scripts/aggiungi-treni-locali.js --pdf .tmp-pdf/vignola.pdf

# applica al dataset (una sola volta: lo script rifiuta di duplicare S2A)
node scripts/aggiungi-treni-locali.js --pdf .tmp-pdf/vignola.pdf --scrivi

# ricostruisce le geometrie ferroviarie, Vignola compresa
node scripts/ricostruisci-tracciati.js --scrivi
```

Lo script controlla che ogni corsa abbia una sequenza di fermate coerente, orari strettamente crescenti e nessun salto superiore a 30 minuti tra due fermate; se una colonna non è interpretabile si ferma senza scrivere. Le note di periodicità 0/4 sono importate, le note 1/2 sono divise nelle due fasce stagionali, le note 5/6 (bus sostitutivi) sono escluse e le note 3 sono saltate con un messaggio esplicito. Le corse parziali (per esempio Bologna–Bazzano) restano nel dataset con il loro capolinea reale. Le corse festive vengono applicate anche alle festività nazionali del periodo di validità tramite `eccezioni`, così l’8 dicembre o il 25 aprile non usano l’orario feriale.

**Fallback Porretta:** la S1 non viene importata. Il PDF ufficiale è [S1 Porretta–Bologna–Pianoro](https://www.sfmbo.it/sfm/La_rete/S1_Porretta_Bologna_Pianoro), ma la sua impaginazione nazionale e le note di periodicità non sono state ritenute verificabili con sufficiente affidabilità. In questo caso il pianificatore usa solo le corse presenti nel GTFS nazionale (che coprono Porretta come stazione, senza le fermate intermedie) e menu → Informazioni e fonti dati dichiara il limite: nessuna corsa viene inventata.

### Calcolo del percorso (bus e treni)

Il blocco **Percorso** nel pannello calcola quali bus prendere, a che ora e con quanti cambi, come un pianificatore di viaggio. Non usa nessun servizio esterno: `routing.js` legge `data/orari.json.gz` (tutti i passaggi di tutte le corse TPER) e applica un algoritmo RAPTOR lato browser.

Il criterio è l'arrivo più presto a destinazione, non il minor numero di corse: il RAPTOR usa un doppio buffer (le corse prese in un giro non si possono riusare nello stesso giro) e predecessori per giro, così la ricostruzione non entra in cicli. Sono ammessi fino a 3 cambi e i cambi a piedi tra fermate vicine vengono trattati come un cambio normale, non come una corsa: la distanza massima è quella scelta dall'utente (vedi sotto). La destinazione si sceglie porta a porta, cammino finale compreso, quindi una fermata a due passi può battere quella scritta nel campo.

Sopra le opzioni c'è il cursore **A piedi**: da 3 a 25 minuti (default 10) di cammino che l'utente è disposto ad accettare. Il valore resta salvato in `localStorage` (`tperzc_camminata_v1`) e diventa il raggio entro cui il pianificatore cerca le fermate di partenza e di arrivo e entro cui può proporre un cambio a piedi tra due fermate, oltre al limite di cammino di ogni singolo tratto (`camminoMax` passato a `TPERRouting.calcola`). Con 3 minuti il raggio è di circa 225 m, con 25 minuti di circa 1900 m. Le coppie di fermate raggiungibili a piedi si calcolano con un k-d tree sulle 9603 fermate (le 12 più vicine per fermata), così anche la soglia massima resta sotto il decimo di secondo.

La scheda mostra fino a quattro **opzioni** una sotto l'altra, chiuse: ognuna riporta orari, durata, cambi, minuti a piedi e le linee con il loro colore; cliccandoci sopra si apre l'itinerario completo e la mappa passa a disegnare quel percorso. Con "Parti alle" le alternative sono le partenze successive, con "Arriva entro" sono i viaggi che arrivano entro la scadenza (il primo è quello che parte più tardi, con il margine in minuti). In modalità "Parti alle / Adesso" l'ora segue il tempo reale: ogni 30 secondi, al cambio di minuto, il percorso viene ricalcolato da solo.

**Navigazione**: con partenza e destinazione scelte, il pulsante **Avvia navigazione** nella scheda del percorso apre la modalità guida. L'app segue la posizione GPS (`watchPosition`, alta precisione) con un punto blu sulla mappa, tiene la camera centrata sull'utente e mostra in alto il passo da seguire — a piedi fino alla fermata, la linea da prendere con la fermata di discesa, il cammino finale — con la distanza che manca, e in basso l'orario di arrivo previsto e il pulsante **Termina**. Trascinando la mappa l'inseguimento si disattiva e compare il pulsante per ricentrare. La navigazione riusa il percorso già calcolato (nessun nuovo routing) e richiede il permesso di geolocalizzazione del browser.

Per rigenerare gli orari dal feed GTFS ufficiale:

```bash
# 1. scarica e scompatta il GTFS TPER (aggiorna la versione nella URL)
curl -L -o gtfs.zip "https://solweb.tper.it/web/tools/open-data/open-data-download.aspx?source=solweb.tper.it&filename=gommagtfsbo&version=20261111&format=zip"
unzip gtfs.zip -d gtfs-tper

# 2. genera data/orari.json e data/tracciati.json(.gz) (Node.js, nessuna dipendenza)
node scripts/preprocess-orari.js gtfs-tper data/orari.json

# 3. comprimi gli orari: è il file che l'app scarica davvero
#    (tracciati.json.gz viene già scritto in gzip dallo script)
gzip -9 -c data/orari.json > data/orari.json.gz

# 4. colori delle linee: 232 linee, dal campo route_color di routes.txt
python3 scripts/estrai-colori-linee.py gtfs-tper/routes.txt data/linee-colori.json
```

Nel pannello del percorso la mappa mostra la linea del bus con la geometria ufficiale del GTFS, senza map matching stradale: il servizio di routing stradale, interrogato su queste forme, restituiva una strada più corta del percorso reale (misurato: −8% su una tratta di 638 m), cioè la via più veloce tra le fermate invece del giro che fa il bus. Se una tratta non ha geometria si disegna la linea diritta tratteggiata, dichiarata come tale. Senza rete si vedono comunque fermate, orari e prezzo.

Lo stesso script legge anche `shapes.txt` e produce `data/tracciati.json`: la geometria reale di ogni linea (semplificata a 8 m di tolleranza e codificata come polilinea), allineata corsa per corsa a `orari.json`. È così che il pannello del percorso disegna sulla mappa il percorso del bus invece di una linea dritta tra le due fermate; i tratti a piedi restano tratteggiati. Per le corse ferroviarie le shapes del GTFS nazionale sono troppo rade (5–8 punti, con salti anche di 17 km): `scripts/ricostruisci-tracciati.js` le sostituisce con il percorso sulla rete ferroviaria OpenStreetMap, stazione per stazione, e riproietta le fermate sui binari. La geometria resta nel dataset, quindi l'app non contatta Overpass.

I **tratti a piedi** seguono le strade: l'app chiede la geometria a OSRM pedonale FOSSGIS (`routing.openstreetmap.de`), la salva in `localStorage` (massimo 100 tratti) e la riusa. Se il servizio non risponde, il tratto resta un segmento diritto tratteggiato: il calcolo del percorso non si blocca mai per il routing pedonale. Sulla linea partenza, cambi e arrivo hanno nodi distinti (rosso, anello bianco con corona, nero), mentre i pallini delle fermate intermedie sono proiettati sul tracciato disegnato e prendono il colore della linea su cui si trovano: restano la fermata reale, ma appoggiati alla linea invece di fluttuarle accanto (oltre 60 m di scarto la geometria è considerata inaffidabile e il pallino resta sulla fermata). Se una tratta non ha la geometria GTFS viene disegnata come linea diritta tratteggiata e la scheda del percorso lo dichiara.

Ogni linea ha il suo colore, preso dal campo `route_color` del GTFS TPER (`data/linee-colori.json`): lo stesso compare nel badge della scheda viaggio, nei badge degli arrivi della vista orari e sul tracciato della mappa, così un cambio di linea si vede a colpo d'occhio. I colori ufficiali molto chiari vengono scuriti appena solo sulla mappa, per restare leggibili sul basemap chiaro; le linee senza colore nel GTFS restano rosso TPER. I treni hanno il badge rosso TPER e si chiamano per categoria, non con il nome della linea GTFS: **REG** per i regionali (anche i suburbani S1A/S2A, che sono regionali) e **RV** per i regionali veloci. Anche sulla mappa la tratta ferroviaria è rossa.

Oltre alle fermate si possono cercare **luoghi e indirizzi**: i suggerimenti arrivano da Nominatim (OpenStreetMap), con debounce e una richiesta al secondo come da policy d'uso. Si può scrivere direttamente il nome di un posto (per esempio "Mercato di Mezzo", "Farmacia Marco Polo", "Parco di Villa Spada") senza conoscerne l'indirizzo; i risultati sono divisi in **Luoghi** e **Indirizzi** e per i luoghi è indicata la categoria (mercato, farmacia, negozio, parco…). Il luogo o indirizzo scelto viene usato con le sue coordinate esatte: il percorso parte e arriva dalla fermata più comoda entro 500 m, mentre la zona per il prezzo è quella della fermata più vicina (quindi fuori dall'area urbana la stima può essere approssimativa).

Il calcolo usa anche le fermate a pochi passi da quella scelta (pali opposti, fermate della stessa via) e mostra i tratti a piedi stimati, sia nei cambi sia all'arrivo; sulla mappa sono tratteggiati. Gli orari sono quelli programmati nel GTFS: non tengono conto dei ritardi reali (per quelli c.è la vista orari della fermata).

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

**Verifica sempre il prezzo esatto su tper.it, trenitaliatper.it o sul calcolatore ufficiale** (https://solweb.tper.it/web/tools/zone-calculator.aspx): questa app fornisce una stima rapida, non un biglietto valido.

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

La logica critica è coperta da test Node.js senza dipendenze esterne (50 test): dati e invarianti dei JSON, RAPTOR (diretto, cambi, cammini, calendari, dopo mezzanotte), tariffe, coordinate e risposta OSRM pedonale, icone Lucide, scheda percorso e un percorso reale Bologna C.le–Imola in treno con la sua geometria.

```bash
node --test tests
```

I test non richiedono browser né rete: usano i file in `data/` e un `fetch` simulato per il motore. Vanno eseguiti dopo ogni modifica a `routing.js`, `tariffe.js`, `piedi.js`, `icone.js`, `vista-percorso.js`, agli script di preprocessing o ai dati.

## Limiti noti

- Il dataset bus è reale e completo (9.603 fermate), ma alcune fermate compaiono due volte con lo stesso nome: sono i due "pali" della stessa fermata, uno per ciascun senso di marcia. È normale: selezionando l'uno o l'altro il risultato del calcolo non cambia.
- Le stazioni ferroviarie sono una lista curata a mano (11 stazioni principali): il dataset ufficiale TPER riguarda solo gli autobus. Aggiungine altre modificando `STAZIONI_TRENO` in `scripts/converti-fermate-autobus.py`. Gli orari dei treni esistono solo per le stazioni presenti nel GTFS nazionale (Bologna C.le, Imola, Pianoro): per le altre l'app suggerisce una fermata bus vicina.
- I prezzi dei treni regionali sono stime a zone: il prezzo reale di Trenitalia Tper dipende dai chilometri effettivi della tratta.
- Il dataset aggiornato copre l'intera rete TPER (anche zone di Ferrara/Imola oltre al bacino di Bologna): per queste zone più lontane l'app applica comunque la stessa logica generale urbano/extraurbano, ma le regole di confine specifiche (Zola Predosa, Sasso Marconi) restano pensate per il bacino di Bologna.
- La logica di calcolo gestisce i casi "urbano↔urbano" e "urbano↔extraurbano" con regole precise; per tratte tra due zone extraurbane l'app rimanda al calcolatore ufficiale TPER, perché il numero di scatti dipende dal percorso esatto.
- **Percorso**: il pianificatore usa gli orari programmati del GTFS e parte dalla data e ora scelte. Il cambio tra due bus chiede 2 minuti, quello che coinvolge un treno 4 (banchina e scale); le alternative si ottengono vietando a turno la linea principale, così non sono quattro partenze della stessa corsa. Con "Arriva entro" le opzioni sono ordinate dall'arrivo più tardi ma in tempo. La domenica il feed TPER include soprattutto corse extraurbane: per molte fermate urbane il risultato può essere "nessun collegamento", ed è un limite del dato, non dell'app. I treni sono usabili solo su Bologna C.le, Imola e Pianoro; per le altre stazioni ferroviarie (codici `TRN…`) non ci sono orari aperti e l'app suggerisce una fermata vicina.
- **Percorsi a piedi**: la geometria arriva da OSRM pedonale FOSSGIS, che richiede connessione. Senza rete, o se il servizio è occupato, i tratti a piedi restano segmenti diritti tratteggiati; il percorso e i prezzi funzionano comunque.
- **Orari in tempo reale**: la vista orari interroga HelloBus, il servizio TPER con la posizione GPS dei bus. Anche la scheda del percorso mostra il passaggio reale della prima corsa bus (LIVE o orario programmato, con l'eventuale ritardo) e lo aggiorna ogni 30 secondi. Per i treni non esiste un feed in tempo reale aperto: l'app lo scrive e mostra l'orario programmato invece di inventare un ritardo. Il servizio non abilita CORS, quindi dal browser si passa da un relay pubblico (`proxy.corsfix.com`, con fallback su allorigins). I relay gratuiti possono essere lenti o non raggiungibili: in quel caso l'app mostra un messaggio con "Riprova" e il pulsante "Usa il relay predefinito". Nel menu → Informazioni e fonti dati puoi incollare un relay tuo (`https://tuo-relay/?url={url}`) per non dipendere da servizi terzi.
- Alcuni codici fermata del dataset regionale non sono gestiti da HelloBus o non hanno corse nelle ore serali: l'app lo segnala con un messaggio invece di mostrare un elenco vuoto.
- Le tile della mappa arrivano da CARTO/OpenStreetMap: senza connessione la mappa resta grigia, ma ricerca fermate, zone e prezzi continuano a funzionare con i dati in cache.

## Funzionamento offline

Al primo caricamento online, l'app salva in cache (Service Worker + localStorage) i file statici e i dati delle fermate. Alle visite successive, anche senza connessione, l'app si apre normalmente e mostra l'ultimo dataset scaricato, con una stale-while-revalidate per aggiornare i dati in background appena torna la connessione.

Se il dataset remoto non è raggiungibile e non esiste ancora una cache locale, l'app mostra un elenco ridotto di fermate principali (fallback hardcoded) e un messaggio con pulsante "Riprova".
````

## `TUTORIAL.md`

````markdown
# Tutorial: dal dataset demo ai dati reali TPER

Questa guida ti porta, passo per passo, dal dataset dimostrativo incluso nel progetto fino ad avere l'app online con i dati reali completi (9.603 fermate). Tempo stimato: 15–25 minuti la prima volta.

Non serve saper programmare: ti servono solo un browser, un terminale e la pazienza di copiare qualche comando.

---

## Passo 0 — Cosa ti serve prima di iniziare

- Un computer (Windows, Mac o Linux)
- Una connessione internet
- Un account GitHub gratuito (se non ce l'hai: https://github.com/join)
- 10 minuti per installare Python, se non lo hai già (serve solo per lo script di conversione dati, non per far girare l'app)

Verifica se hai già Python installato aprendo il terminale e scrivendo:

```bash
python3 --version
```

Se vedi un numero di versione (es. `Python 3.12.0`) sei a posto, salta al Passo 2. Se vedi un errore ("comando non trovato"), vai al Passo 1. Su Windows prova anche con `python --version` (senza il 3) prima di concludere che manca.

---

## Passo 1 — Installa Python (solo se non lo hai)

1. Vai su https://www.python.org/downloads/
2. Scarica l'installer per il tuo sistema operativo (pulsante grande in alto, è gratuito)
3. **Su Windows**: durante l'installazione spunta la casella "Add python.exe to PATH" prima di cliccare "Install Now" — è il passaggio che più spesso si dimentica
4. Riapri il terminale e verifica di nuovo con `python3 --version` (o `python --version` su Windows)

Python è open source e gratuito per sempre: nessun account, nessuna carta di credito.

---

## Passo 2 — Scarica le fermate bus ufficiali

1. Apri https://dati.emilia-romagna.it/dataset/tper-fermate-autobus
2. Cerca il pulsante di download e scarica il file in formato **JSON** (si chiamerà qualcosa come `tper-fermate-autobus.json`)
3. Salva il file scaricato dentro la cartella del progetto `tper-zone-calc`

Questo file contiene già, in un unico posto, nome, comune, zona tariffaria, coordinate **e le linee che passano da ogni fermata**: non serve più scaricare il GTFS per generare le linee bus, come spiegato nel Passo 3.

---

## Passo 3 — Converti il file in automatico con lo script incluso

1. Apri il terminale (o PowerShell su Windows)
2. Spostati nella cartella del progetto, ad esempio:
   ```bash
   cd Downloads/tper-zone-calc
   ```
   (adatta il percorso a dove hai salvato la cartella)
3. Esegui lo script di conversione incluso (richiede solo Python, nessuna libreria da installare):
   ```bash
   python3 scripts/converti-fermate-autobus.py tper-fermate-autobus.json data/fermate.json data/linee-per-fermata.json
   ```
   Su Windows, se `python3` non viene riconosciuto, prova con `python` al posto di `python3`.
4. Dovresti vedere un output simile a:
   ```
   Fatto. 9603 fermate scritte in data/fermate.json
   Linee per 8994 fermate scritte in data/linee-per-fermata.json
   (17 record scartati perché privi di zona tariffaria)
   ```

Questo comando **sovrascrive** `data/fermate.json` e `data/linee-per-fermata.json` con i dati reali, già nel formato corretto: non serve modificare nulla a mano.

> **Stazioni ferroviarie**: il dataset ufficiale TPER riguarda solo gli autobus. Lo script include già un piccolo elenco di stazioni principali scritto a mano (in cima al file `scripts/converti-fermate-autobus.py`, variabile `STAZIONI_TRENO`). Se vuoi aggiungerne altre, apri quel file con un editor di testo e aggiungi una riga seguendo lo stesso schema, poi rilancia lo script.

---

## Passo 4 (opzionale) — GTFS per orari più dettagliati

Se in futuro ti servono anche gli orari di passaggio (non solo i numeri di linea), resta disponibile il percorso basato sul feed GTFS completo di TPER (https://solweb.tper.it/web/tools/open-data/open-data-download.aspx) con lo script `scripts/preprocess-gtfs.js`, che richiede Node.js (gratuito, si scarica da https://nodejs.org, versione LTS). Per il solo calcolo di zone e prezzo, però, il Passo 3 sopra è già sufficiente: puoi saltare questo passo.

### Tabella zone tariffarie di riferimento (per consultazione)

| Zona | Area |
|---|---|
| 500 | Bologna capoluogo |
| 501 | San Lazzaro di Savena |
| 502 | Villanova |
| 503 | Quarto Inferiore |
| 504 | Corticella |
| 505 | Lippo |
| 506 | Lavino di Mezzo |
| 507 | Casalecchio |
| 509 | Rastignano |
| 510 | Imola |
| 521 | Castenaso |
| 531 | Castel Maggiore |
| 536 | Molinella |
| 541 | San Giorgio di Piano |
| 561 | Bentivoglio |
| 571 | Zola Predosa |
| 581 | Sasso Marconi |
| 582 | Marzabotto |
| 591 | Valsamoggia |

Le zone da 501 a 509 sono "zone neutre" dell'Area Urbana: nel file `index.html` sono già trattate come urbane, non serve modificare il codice.

> **Suggerimento**: non serve inserire tutte le migliaia di fermate del bacino in un colpo solo. Puoi aggiungerne un centinaio delle più usate e ampliare nel tempo: l'app funziona comunque, mostra solo meno risultati nella ricerca.

---

## Passo 5 — Testa le modifiche in locale

**Non aprire `index.html` con doppio click**: i browser bloccano il caricamento dei file JSON locali per motivi di sicurezza (CORS su `file://`).

1. Nel terminale, dentro la cartella del progetto, esegui:
   ```bash
   python3 -m http.server 8080
   ```
   (su alcuni sistemi il comando è `python` invece di `python3`)

   In alternativa, se preferisci Node.js:
   ```bash
   npx serve .
   ```
2. Apri il browser su `http://localhost:8080`
3. Prova a digitare il nome di una fermata che hai appena aggiunto: dovrebbe comparire nei suggerimenti
4. Seleziona partenza e destinazione, premi "Calcola Zone" e verifica che il risultato sia corretto
5. Per fermare il server, torna nel terminale e premi `Ctrl+C`

---

## Passo 6 — Pubblica l'app online (gratis)

### Opzione A — GitHub Pages (consigliata)

1. Vai su https://github.com/new e crea un nuovo repository (puoi chiamarlo `tper-zone-calc`)
2. Carica tutti i file del progetto nel repository: puoi trascinarli nell'interfaccia web di GitHub ("Add file" → "Upload files"), oppure con git da terminale:
   ```bash
   git init
   git add .
   git commit -m "Prima pubblicazione Muovi Bologna"
   git branch -M main
   git remote add origin https://github.com/TUO-UTENTE/tper-zone-calc.git
   git push -u origin main
   ```
3. Nel repository su GitHub vai su **Settings → Pages**
4. In "Build and deployment", seleziona **Deploy from a branch**, branch `main`, cartella `/ (root)`, poi **Save**
5. Dopo circa un minuto l'app sarà online su `https://TUO-UTENTE.github.io/tper-zone-calc/`

### Opzione B — Netlify (drag & drop, ancora più semplice)

1. Vai su https://app.netlify.com e crea un account gratuito (anche con GitHub)
2. Trascina l'intera cartella `tper-zone-calc` nella pagina di Netlify dove indicato
3. In pochi secondi ottieni un link pubblico (es. `https://nome-a-caso.netlify.app`)

Entrambe le opzioni sono gratuite per sempre, senza carta di credito.

---

## Problemi comuni

| Problema | Causa probabile | Soluzione |
|---|---|---|
| L'app non trova nessuna fermata mentre scrivo | Hai aperto `index.html` con doppio click | Usa un server locale (Passo 6) |
| Lo script dà errore "File non trovato" | Il percorso al file `tper-fermate-autobus.json` è sbagliato | Controlla di aver scritto il nome file corretto e di essere nella cartella giusta (usa `dir` o `ls` per controllare) |
| Una fermata non ha nessuna linea mostrata | Nel dataset scaricato quella fermata non aveva righe con `codice_linea` valorizzato | Caso raro ma possibile nei dati sorgente; non è un bug dello script |
| Il calcolo dice "Tratta complessa" | Partenza e destinazione sono entrambe fuori dall'Area Urbana | Comportamento previsto: usa il link "Verifica su tper.it" mostrato nel risultato |
| Dopo il deploy l'app mostra dati vecchi | Cache del service worker | Ricarica la pagina con "svuota cache" (Ctrl+Shift+R / Cmd+Shift+R), oppure cambia il numero di versione `v1` in `sw.js` in `v2` |
````

## `app.js`

```javascript
/* Muovi Bologna — logica dell'app
   Dati fermate: open data TPER/Regione Emilia-Romagna
   Orari in tempo reale: web service pubblico HelloBus di TPER */
(function () {
  'use strict';

  // Le logiche pure vivono in moduli separati, così sono testabili a parte.
  const Tariffe = window.Tariffe;
  const Piedi = window.Piedi;

  /* ------------------------------------------------------------------ *
   * Configurazione
   * ------------------------------------------------------------------ */
  const URL_FERMATE = './data/fermate.json';
  const URL_LINEE = './data/linee-per-fermata.json';
  const URL_COLORI = './data/linee-colori.json';
  // Timeout per tipo di chiamata: i JSON grandi hanno più tempo, Nominatim ne
  // ha meno perché la ricerca deve restare reattiva mentre si scrive.
  const TIMEOUT_FETCH = 10000;
  const TIMEOUT_ORARI = 15000;
  const TIMEOUT_NOMINATIM = 5000;
  const TIMEOUT_OSRM = 8000;
  const K_FERMATE = 'tperzc_fermate_v2';
  const K_LINEE = 'tperzc_linee_v2';
  const K_COLORI = 'tperzc_colori_v1';
  const K_RECENTI = 'tperzc_recenti_v2';
  const K_TRATTA = 'tperzc_tratta_v2';
  const K_QUANDO = 'tperzc_quando_v1';
  const K_CAMMINATA = 'tperzc_camminata_v1';
  const K_ABBONAMENTO = 'tperzc_abbonamento_v1';
  const K_CRITERIO = 'tperzc_criterio_v1';
  const K_CRITERIO_DEFAULT = 'tperzc_criterio_default_v1';
  const K_CRITERIO_SCELTE = 'tperzc_criterio_scelte_v1';
  const K_CRITERIO_PROPOSTO = 'tperzc_criterio_proposto_v1';
  const K_PROXY = 'tperzc_proxy';
  const K_RELAY = 'tperzc_relay';
  const K_ONBOARDING = 'tperzc_onboarding_visto_v1';
  const K_PREFERITI = 'tperzc_preferiti_v1';
  const K_AVVISI = 'tperzc_avvisi_v1';
  const K_ERRORI = 'tperzc_errori_v1';
  const URL_UFFICIALE = 'https://solweb.tper.it/web/tools/zone-calculator.aspx';
  const HELLOBUS = 'https://hellobuswsweb.tper.it/web-services/hellobus.asmx/QueryHellobus';
  const RELAY_PREDEFINITO = 'https://api.allorigins.win/raw?url=';
  // Worker Cloudflare personale per il relay CORS verso HelloBus. Se un giorno
  // viene rinominato, questo è l'unico punto da toccare in app.js.
  const RELAY_WORKER = 'https://hellobus-proxy.zeno-astolfi12.workers.dev/?url=';
  const INTERVALLO_LIVE = 30000;
  const NOMINATIM = 'https://nominatim.openstreetmap.org/search';
  const NOMINATIM_PAUSA = 1100;      // ms tra due richieste: è la policy d'uso di OSM
  const LUOGHI_MIN = 3;              // caratteri minimi prima di cercare un luogo o indirizzo


  const FERMATE_FALLBACK = [
    { id: 'BO0001', nome: 'Bologna - Piazza Maggiore', tipo: 'bus', zona: '500', lat: 44.494373, lon: 11.343674 },
    { id: 'BO0003', nome: 'Bologna - Stazione Centrale', tipo: 'entrambi', zona: '500', lat: 44.5058, lon: 11.3426 },
    { id: 'BO0010', nome: 'San Lazzaro di Savena - Centro', tipo: 'bus', zona: '501', lat: 44.4735, lon: 11.4053 },
    { id: 'BO0016', nome: 'Casalecchio di Reno - Centro', tipo: 'bus', zona: '507', lat: 44.4775, lon: 11.2827 },
    { id: 'BO0021', nome: 'Zola Predosa - Centro', tipo: 'bus', zona: '571', lat: 44.4919, lon: 11.2199 },
    { id: 'BO0028', nome: 'Sasso Marconi - Centro', tipo: 'bus', zona: '581', lat: 44.4006, lon: 11.2467 },
    { id: 'BO0033', nome: 'Imola - Stazione', tipo: 'treno', zona: '510', lat: 44.3575, lon: 11.7165 }
  ];

  const PRINCIPALI = ['100', '2', '3', '601', '463', '397', 'TRN001', '500135', '500131'];

  /* ------------------------------------------------------------------ *
   * Stato
   * ------------------------------------------------------------------ */
  let fermate = [];
  let lineePerFermata = {};
  let coloriLinee = {};
  let aggiornato = null;
  const sel = { partenza: null, destinazione: null };
  // L'abbonamento urbano è una preferenza che vale per tutti i viaggi, non una
  // scelta del singolo percorso: come i minuti a piedi sopravvive al ricarico.
  let abbonamento = leggi(K_ABBONAMENTO) === '1';

  // Una sola porta per la preferenza: stato e localStorage restano allineati
  // anche quando si arriva dalla scheda del biglietto o dal menu.
  function impostaAbbonamento(valore) {
    abbonamento = valore === true;
    scrivi(K_ABBONAMENTO, abbonamento ? '1' : '0');
  }
  // Quanto è disposto a camminare l'utente: da 3 a 25 minuti. È il tetto per i
  // tratti a piedi che il pianificatore può proporre (fermate vicine e cambi).
  const CAMMINATA_MIN = 3;
  const CAMMINATA_MAX = 25;
  const CAMMINATA_DEFAULT = 10;
  const PASSO_METRI_SECONDO = 1.25;   // passo medio, lo stesso della navigazione

  function leggiCamminata() {
    const salvato = parseInt(leggiJSON(K_CAMMINATA), 10);
    if (!isFinite(salvato)) return CAMMINATA_DEFAULT;
    return Math.min(CAMMINATA_MAX, Math.max(CAMMINATA_MIN, salvato));
  }

  let camminata = leggiCamminata();

  // Due criteri, un sola scelta per volta. 'veloce' è il default: è il
  // comportamento storico dell'app.
  const CRITERI = ['veloce', 'ottimizzato'];
  function criterioValido(valore) {
    return CRITERI.indexOf(valore) >= 0 ? valore : 'veloce';
  }
  function criterioPredefinito() {
    return criterioValido(leggi(K_CRITERIO_DEFAULT) || 'veloce');
  }
  function leggiCriterio() {
    return criterioValido(leggi(K_CRITERIO) || criterioPredefinito());
  }

  function raggioCamminata() {
    return Math.round(camminata * 60 * PASSO_METRI_SECONDO);
  }
  let mappa = null;
  const marker = { partenza: null, destinazione: null };
  let statoSheet = 'meta';
  let vistaAttiva = 'percorso';
  let campoAttivo = null;
  let stopLiveRuolo = 'partenza';
  let miniFermata = null;
  let posizioneUtente = null;
  // Navigazione guidata: posizione continua, passo corrente, mappa in follow.
  const navigazione = {
    attiva: false, watchId: null, ultima: null, precisione: null,
    passi: [], indice: 0, follow: true, inquadrato: false, ultimoVolo: 0, arrivo: null
  };
  let markerUtente = null;
  let markerUtenteAggiunto = false;
  let gpsWatch = null;
  let popupPunto = null;
  let sopprimiTapMappa = false;
  let eventoInstallazione = null;
  let liveAbort = null;
  let timerLive = null;
  let trascinando = false;
  let sopprimiClick = false;
  const indirizziCache = new Map();
  let indirizziAbort = null;
  let ultimaRichiestaIndirizzi = 0;
  const suggerimenti = { token: 0, campo: null, query: '', gruppi: [], indirizzi: [], caricamento: false, errore: false, modifica: false };

  const live = { items: [], ts: 0, stato: 'idle', caricamento: false, errore: null, stopId: null, avviso: '', fermata: null, aperto: -1, avvisa: null };

  const $ = (id) => document.getElementById(id);
  // Set unico di icone: Lucide inline, nessuna CDN e nessun font esterno.
  const Icone = window.Icone;
  // Funzioni pure (contrasto, cache, inviti) verificate da tests/utilita.test.js.
  const Utilita = window.Utilita;
  const MENO_MOVIMENTO = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // Con "riduci movimento" attivo la mappa salta invece di volare.
  function durataMovimento(ms) { return MENO_MOVIMENTO ? 0 : ms; }
  const ICONA_BUS = Icone.svg('bus-front', 18);
  const ICONA_TRENO = Icone.svg('train-front', 18);
  const ICONA_LUOGO = Icone.svg('map-pin', 18);
  const ICONA_ACCESSIBILITA = Icone.svg('accessibility', 16);
  const ICONA_REFRESH = Icone.svg('refresh-cw', 18);
  const ICONA_INFO = Icone.svg('info', 18);
  // Una voce di ricerca si sceglie e chiude la lista: il segno giusto è un più.
  // Il chevron prometteva una schermata successiva che non esiste.
  const ICONA_PIU = Icone.svg('plus', 18, 'voce-piu');
  const ICONA_PIEDANA = Icone.svg('person-standing', 20);
  const ICONA_OROLOGIO = Icone.svg('clock', 16);
  const ICONA_SCAMBIA = Icone.svg('arrow-up-down', 18);
  const ICONA_GIU = Icone.svg('chevron-down', 16);
  const ICONA_X = Icone.svg('x', 18);
  const ICONA_MIRINO = Icone.svg('locate-fixed', 18);

  /* ------------------------------------------------------------------ *
   * Utility
   * ------------------------------------------------------------------ */
  function esc(valore) {
    return String(valore == null ? '' : valore)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function leggi(chiave) {
    try { return localStorage.getItem(chiave); } catch (e) { return null; }
  }
  function scrivi(chiave, valore) {
    try { localStorage.setItem(chiave, valore); } catch (e) { /* storage non disponibile */ }
  }
  function leggiJSON(chiave) {
    try { return JSON.parse(localStorage.getItem(chiave) || 'null'); } catch (e) { return null; }
  }
  function normalizza(testo) {
    return (testo || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  function due(valore) { return String(valore).padStart(2, '0'); }
  function euro(valore) {
    return valore === 0 ? '0,00 €' : valore.toFixed(2).replace('.', ',') + ' €';
  }
  function tipoEtichetta(tipo) {
    return tipo === 'treno' ? 'Treno' : tipo === 'entrambi' ? 'Bus e treno' : 'Bus';
  }
  function iconaTipo(tipo) {
    return tipo === 'treno' ? ICONA_TRENO : ICONA_BUS;
  }
  function classeTipo(tipo) {
    return tipo === 'treno' ? 'treno' : 'bus';
  }
  function debounce(fn, ms) {
    let t = null;
    return function () {
      const args = arguments;
      clearTimeout(t);
      t = setTimeout(() => fn.apply(null, args), ms);
    };
  }
  function orarioCorto(data) {
    return new Date(data).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  }
  function lineaDi(fermata) {
    return (lineePerFermata[fermata.id] || []);
  }

  // Colore ufficiale della linea dal GTFS TPER (route_color): lo stesso sulla
  // scheda viaggio e sul tracciato in mappa.
  function coloreLinea(nome) {
    if (nome == null) return null;
    const testo = String(nome).trim();
    const chiavi = [testo, testo.toUpperCase()];
    // HelloBus aggiunge la variante alla linea (es. 60A, 20A), mentre il GTFS
    // colora la linea base (60, 20): senza questo il badge reale restava rosso.
    const variante = /^(\d+)[A-Za-z]+$/.exec(testo);
    if (variante) chiavi.push(variante[1]);
    for (let i = 0; i < chiavi.length; i += 1) {
      const chiave = chiavi[i];
      if (!Object.prototype.hasOwnProperty.call(coloriLinee, chiave)) continue;
      const voce = coloriLinee[chiave];
      if (Array.isArray(voce) && voce[0]) return voce;
    }
    return null;
  }

  // Sul basemap chiaro i colori ufficiali molto chiari si perdono: per la
  // linea in mappa si scuriscono appena, il badge resta quello ufficiale.
  function coloreTracciato(nome) {
    const voce = coloreLinea(nome);
    if (!voce) return null;
    const hex = voce[0].replace('#', '');
    const canali = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
    if (canali.some((c) => !isFinite(c))) return voce[0];
    const luminanza = (0.2126 * canali[0] + 0.7152 * canali[1] + 0.0722 * canali[2]) / 255;
    if (luminanza <= 0.62) return voce[0];
    return '#' + canali.map((c) => Math.round(c * 0.66).toString(16).padStart(2, '0')).join('');
  }

  // Le tappe del percorso portano il colore della propria linea già pronte per
  // il disegno: la scheda e la mappa leggono lo stesso dato.
  function coloraTappe(esito) {
    if (!esito || !Array.isArray(esito.tappe)) return;
    esito.tappe.forEach((tappa) => {
      if (tappa.tipo === 1 || tappa.tipo === 2) return;   // i treni restano neutri
      const voce = coloreLinea(tappa.linea);
      if (!voce) return;
      tappa.colore = voce[0];
      tappa.coloreTesto = voce[1] || '#FFFFFF';
    });
  }
  function metaFermata(f) {
    const linee = lineaDi(f).slice(0, 3).join(' · ');
    return 'Palina ' + f.id + ' · ' + tipoEtichetta(f.tipo) + ' · Zona ' + f.zona + (linee ? ' · ' + linee : '');
  }

  function eIndirizzo(luogo) {
    return !!luogo && luogo.tipo === 'indirizzo';
  }

  // I luoghi trovati su OpenStreetMap hanno tipo 'indirizzo' per continuare a
  // usare coordinate e percorso esatti; genere e categoria sono solo per la UI.
  function etichettaGenere(luogo) {
    if (!luogo) return '';
    return luogo.genere === 'luogo'
      ? (luogo.categoria || 'Luogo') + ' · zona ' + luogo.zona
      : 'Indirizzo · zona ' + luogo.zona;
  }

  // Codice palina e riferimento breve: servono a riconoscere la fermata sul posto.
  function riferimentoFermata(f) {
    if (!f) return '';
    if (eIndirizzo(f)) return f.indirizzo || f.nome || 'Indirizzo';
    return 'Palina ' + f.id + (f.indirizzo ? ' · ' + f.indirizzo : '');
  }
  // Niente toast: i messaggi vivono in una riga dentro il pannello.
  function mostraToast(messaggio, durata) {
    const riga = $('riga-stato');
    if (!riga) return;
    riga.textContent = messaggio;
    riga.hidden = false;
    clearTimeout(mostraToast._timer);
    mostraToast._timer = setTimeout(() => { riga.hidden = true; }, durata || 3200);
  }

  /* ------------------------------------------------------------------ *
   * Dati fermate
   * ------------------------------------------------------------------ */
  /**
   * Fetch con timeout e retry a passi crescenti (1 s, 3 s): un 502 momentaneo
   * del relay non deve bruciare il caricamento. `cache: 'no-cache'` obbliga a
   * rivalidare i JSON dati, che altrimenti possono arrivare vecchi.
   */
  async function fetchConTimeout(url, ms, opzioni) {
    const o = opzioni || {};
    const tentativi = o.tentativi == null ? 3 : Math.max(1, o.tentativi);
    let ultimo = null;
    for (let i = 0; i < tentativi; i += 1) {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), ms || TIMEOUT_FETCH);
      try {
        const risposta = await fetch(url, { signal: controller.signal, cache: 'no-cache' });
        // 4xx non si ritenta: è la richiesta a essere sbagliata.
        if (!risposta.ok && risposta.status >= 500 && i + 1 < tentativi) {
          throw new Error('HTTP ' + risposta.status);
        }
        return risposta;
      } catch (errore) {
        ultimo = errore;
        if (i + 1 < tentativi) {
          aggiornaAvvio('Riprovo…');
          await new Promise((risolvi) => setTimeout(risolvi, i === 0 ? 1000 : 3000));
        }
      } finally {
        clearTimeout(id);
      }
    }
    throw ultimo || new Error('rete non disponibile');
  }

  // Un segnale che scade da solo, da unire a quello di una ricerca annullata.
  function segnaleConTimeout(esterno, ms) {
    if (typeof AbortController !== 'function') return esterno;
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), ms);
    controller.signal.addEventListener('abort', () => clearTimeout(id), { once: true });
    if (esterno) {
      if (esterno.aborted) controller.abort();
      else esterno.addEventListener('abort', () => controller.abort(), { once: true });
    }
    return controller.signal;
  }

  /* ------------------------------------------------------------------ *
   * Avvio: splash e placeholder della mappa
   * ------------------------------------------------------------------ */
  function aggiornaAvvio(testo) {
    const riga = $('avvio-stato');
    if (riga && testo) riga.textContent = testo;
  }

  function chiudiAvvio() {
    const avvio = $('avvio');
    if (!avvio || avvio.classList.contains('fuori')) return;
    avvio.classList.add('fuori');
    setTimeout(() => { avvio.hidden = true; }, MENO_MOVIMENTO ? 0 : 300);
  }

  function chiudiAttesaMappa() {
    const attesa = $('mappa-attesa');
    if (!attesa || attesa.classList.contains('fuori')) return;
    attesa.classList.add('fuori');
    setTimeout(() => { attesa.hidden = true; }, MENO_MOVIMENTO ? 0 : 320);
  }

  /* ------------------------------------------------------------------ *
   * Errori: ultimi 50 in locale, per capire cosa non va senza analytics
   * ------------------------------------------------------------------ */
  function registraErrore(tipo, messaggio, stack) {
    try {
      const elenco = leggiJSON(K_ERRORI) || [];
      elenco.unshift({
        ts: Date.now(),
        tipo: String(tipo || 'errore'),
        messaggio: String(messaggio || '').slice(0, 300),
        stack: String(stack || '').slice(0, 500)
      });
      scrivi(K_ERRORI, JSON.stringify(elenco.slice(0, 50)));
    } catch (errore) { /* quota piena: pazienza */ }
  }

  function collegaErrori() {
    window.addEventListener('error', (evento) => {
      registraErrore('errore', evento.message || 'errore sconosciuto',
        evento.error && evento.error.stack ? evento.error.stack : (evento.filename || ''));
    });
    window.addEventListener('unhandledrejection', (evento) => {
      const motivo = evento.reason || {};
      registraErrore('promise', motivo.message || String(motivo), motivo.stack || '');
    });
  }

  /* ------------------------------------------------------------------ *
   * Spazio nel localStorage: le cache rigenerabili si svuotano da sole
   * ------------------------------------------------------------------ */
  function pulisciCacheSeNecessario() {
    try {
      const misure = {};
      let totale = 0;
      for (let i = 0; i < localStorage.length; i += 1) {
        const chiave = localStorage.key(i);
        if (!chiave) continue;
        const peso = chiave.length + (localStorage.getItem(chiave) || '').length;
        misure[chiave] = peso;
        totale += peso;
      }
      if (totale <= Utilita.SOGLIA_CACHE) return [];
      const svuotate = Utilita.cacheDaSvuotare(misure, Utilita.SOGLIA_CACHE);
      svuotate.forEach((chiave) => localStorage.removeItem(chiave));
      if (svuotate.length) piediCache = null;
      return svuotate;
    } catch (errore) {
      return [];
    }
  }

  async function caricaDati() {
    aggiornaAvvio('Carico le fermate…');
    try {
      const [rispostaFermate, risposteLinee, rispostaColori] = await Promise.all([
        fetchConTimeout(URL_FERMATE, TIMEOUT_FETCH),
        fetchConTimeout(URL_LINEE, TIMEOUT_FETCH),
        // I colori sono un di più: se non arrivano l'app funziona lo stesso.
        fetchConTimeout(URL_COLORI, TIMEOUT_FETCH).catch(() => null)
      ]);
      if (!rispostaFermate.ok || !risposteLinee.ok) throw new Error('Risposta non valida');
      const datiFermate = await rispostaFermate.json();
      aggiornaAvvio('Carico le linee…');
      const datiLinee = await risposteLinee.json();
      fermate = datiFermate.fermate || [];
      lineePerFermata = datiLinee.linee || {};
      aggiornato = datiFermate.aggiornato || null;
      scrivi(K_FERMATE, JSON.stringify(datiFermate));
      scrivi(K_LINEE, JSON.stringify(datiLinee));
      if (rispostaColori && rispostaColori.ok) {
        const datiColori = await rispostaColori.json().catch(() => null);
        if (datiColori && datiColori.linee) {
          coloriLinee = datiColori.linee;
          scrivi(K_COLORI, JSON.stringify(datiColori));
        }
      }
      if (!Object.keys(coloriLinee).length) {
        const cacheColori = leggiJSON(K_COLORI);
        if (cacheColori && cacheColori.linee) coloriLinee = cacheColori.linee;
      }
      aggiornaAvvio('Preparo la mappa…');
    } catch (errore) {
      registraErrore('dati', errore && errore.message, errore && errore.stack);
      const cacheFermate = leggiJSON(K_FERMATE);
      const cacheLinee = leggiJSON(K_LINEE);
      const cacheColori = leggiJSON(K_COLORI);
      if (cacheColori && cacheColori.linee) coloriLinee = cacheColori.linee;
      if (cacheFermate && cacheFermate.fermate && cacheFermate.fermate.length) {
        fermate = cacheFermate.fermate;
        lineePerFermata = (cacheLinee && cacheLinee.linee) || {};
        aggiornato = cacheFermate.aggiornato || null;
        mostraToast('Offline: uso l\'ultimo elenco fermate salvato');
      } else {
        fermate = FERMATE_FALLBACK;
        lineePerFermata = {};
        mostraToast('Elenco fermate ridotto: connessione non disponibile');
      }
    }
  }

  function fermataPerId(id) {
    return fermate.find((f) => f.id === id) || null;
  }

  function cercaFermate(query) {
    const q = normalizza(query);
    if (q.length < 2) return [];
    const inizio = [];
    const dentro = [];
    fermate.forEach((f) => {
      const nome = normalizza(f.nome);
      if (nome.startsWith(q)) inizio.push(f);
      else if (nome.includes(q)) dentro.push(f);
    });
    return inizio.concat(dentro).slice(0, 14);
  }

  function fermatePrincipali() {
    const trovate = PRINCIPALI.map(fermataPerId).filter(Boolean);
    return trovate.length ? trovate : fermate.slice(0, 8);
  }

  function distanzaMetri(a, b) {
    const R = 6371000;
    const rad = Math.PI / 180;
    const dLat = (b.lat - a.lat) * rad;
    const dLon = (b.lon - a.lon) * rad;
    const s = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(s));
  }

  function fermateVicine(lat, lon, quantita, escludiId) {
    return fermate
      .filter((f) => f.lat != null && f.lon != null && f.id !== escludiId)
      .map((f) => ({ f: f, d: distanzaMetri({ lat: lat, lon: lon }, f) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, quantita || 6)
      .map((voce) => voce.f);
  }

  // Due pali della stessa fermata hanno lo stesso nome: nell'elenco ne basta uno.
  function senzaDoppioni(elenco) {
    const visti = new Set();
    return elenco.filter((f) => {
      const chiave = normalizza(f.nome);
      if (visti.has(chiave)) return false;
      visti.add(chiave);
      return true;
    });
  }

  function recenti() {
    const ids = leggiJSON(K_RECENTI) || [];
    return ids.map(fermataPerId).filter(Boolean).slice(0, 5);
  }

  function aggiungiRecente(f) {
    const ids = (leggiJSON(K_RECENTI) || []).filter((id) => id !== f.id);
    ids.unshift(f.id);
    scrivi(K_RECENTI, JSON.stringify(ids.slice(0, 8)));
  }

  /* ------------------------------------------------------------------ *
   * Mappa
   * ------------------------------------------------------------------ */
  function creaPin(ruolo) {
    const elemento = document.createElement('div');
    elemento.className = 'pin-mappa';
    elemento.setAttribute('role', 'button');
    elemento.setAttribute('aria-label', ruolo === 'partenza' ? 'Fermata di partenza' : 'Fermata di destinazione');
    elemento.innerHTML = Icone.svg('map-pin-pieno', 34, '', {
      fill: ruolo === 'partenza' ? '#C1121F' : '#1A1A1A',
      stroke: '#fff',
      strokeWidth: 1.3
    });
    elemento.addEventListener('click', (evento) => {
      evento.stopPropagation();
      if (sel[ruolo]) apriMini(sel[ruolo]);
    });
    return elemento;
  }

  function initMappa() {
    const elemento = $('mappa');
    if (!window.maplibregl) {
      elemento.classList.add('senza-mappa');
      elemento.innerHTML = '<p>Mappa non disponibile offline: la ricerca fermate funziona lo stesso.</p>';
      chiudiAttesaMappa();
      return;
    }
    mappa = new maplibregl.Map({
      container: elemento,
      style: 'https://tiles.openfreemap.org/styles/liberty',
      center: [11.3426, 44.4949],
      zoom: 13,
      attributionControl: false,
      dragRotate: false,
      pitchWithRotate: false
    });
    if (mappa.touchZoomRotate) mappa.touchZoomRotate.disableRotation();
    // Le attribuzioni (OpenFreeMap / OpenMapTiles / OpenStreetMap) arrivano già dallo stile.
    mappa.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left');
    mappa.on('dragstart', () => {
      // Durante la navigazione la mappa segue l'utente: chi la sposta sta
      // guardando altrove e può ricentrare con il pulsante dedicato.
      if (navigazione.attiva) {
        if (navigazione.follow) {
          navigazione.follow = false;
          aggiornaNavFollow();
        }
        return;
      }
      if (statoSheet !== 'peek') impostaSheet('peek');
    });
    mappa.on('click', chiudiOverlay);
    // Pressione lunga: un punto qualsiasi diventa partenza o destinazione senza
    // passare dalla ricerca. Il tocco breve resta libero per le fermate.
    let attesaPressione = null;
    const fermaPressione = () => { if (attesaPressione) { clearTimeout(attesaPressione); attesaPressione = null; } };
    const avviaPressione = (punto) => {
      fermaPressione();
      attesaPressione = setTimeout(() => {
        attesaPressione = null;
        sopprimiTapMappa = true;
        menuPunto(punto);
      }, 550);
    };
    mappa.on('mousedown', (evento) => avviaPressione(evento.lngLat));
    mappa.on('touchstart', (evento) => {
      if (!evento.points || evento.points.length !== 1) { fermaPressione(); return; }
      avviaPressione(evento.lngLat);
    });
    ['mouseup', 'touchend', 'touchcancel', 'dragstart', 'zoomstart', 'movestart'].forEach((nome) => mappa.on(nome, fermaPressione));
    mappa.on('load', () => {
      chiudiAttesaMappa();
      aggiungiLivelliPercorso();
      aggiornaMarker();
      inquadra(false);
      disegnaTracciato();
    });
    mappa.on('style.load', aggiungiLivelliPercorso);
    mappa.on('styledata', nascondiPoiTransito);
    mappa.on('idle', aggiungiLivelliPercorso);
  }

  function aggiornaMarker() {
    if (!mappa) return;
    ['partenza', 'destinazione'].forEach((ruolo) => {
      const f = sel[ruolo];
      if (!f || f.lat == null || f.lon == null) {
        if (marker[ruolo]) { marker[ruolo].remove(); marker[ruolo] = null; }
        return;
      }
      if (marker[ruolo]) {
        marker[ruolo].setLngLat([f.lon, f.lat]);
        return;
      }
      marker[ruolo] = new maplibregl.Marker({ element: creaPin(ruolo), anchor: 'bottom' })
        .setLngLat([f.lon, f.lat])
        .addTo(mappa);
    });
  }

  function inquadra(animato) {
    // In navigazione la camera appartiene all'utente, non al viaggio.
    if (navigazione.attiva) return;
    if (!mappa) return;
    const punti = [];
    if (sel.partenza && sel.partenza.lat != null) punti.push([sel.partenza.lon, sel.partenza.lat]);
    if (sel.destinazione && sel.destinazione.lat != null) punti.push([sel.destinazione.lon, sel.destinazione.lat]);
    // Il pannello inferiore copre metà schermo: tengo i pin nella parte alta.
    const copertura = Math.min(430, Math.round(window.innerHeight * 0.52));
    // In orizzontale i 205 px fissi in alto più la copertura del pannello
    // superavano l'altezza dello schermo e fitBounds perdeva il viaggio.
    const sopra = Math.min(205, Math.round(window.innerHeight * 0.24));
    const durata = animato === false ? 0 : durataMovimento(600);
    if (punti.length === 2) {
      const limiti = new maplibregl.LngLatBounds();
      punti.forEach((punto) => limiti.extend(punto));
      mappa.fitBounds(limiti, {
        padding: { top: sopra, bottom: copertura, left: 50, right: 50 },
        maxZoom: 15,
        duration: durata
      });
    } else if (punti.length === 1) {
      mappa.easeTo({
        center: punti[0],
        zoom: 15,
        duration: durata,
        offset: [0, -Math.round(copertura / 2) + 40]
      });
    }
  }

  /* ------------------------------------------------------------------ *
   * Tracciato delle linee sulla mappa
   * ------------------------------------------------------------------ */
  let inquadratoPerFermate = null;
  let ultimeFeatures = [];

  // Idempotente e senza dipendere da un singolo evento: lo stile può finire di
  // caricarsi dopo il primo disegno, e isStyleLoaded() non è affidabile qui.
  // Le icone dei punti d'interesse dello stile affollano la mappa e le fermate
  // dell'OSM duplicano i nostri pin, che sono anche toccabili: si tengono solo
  // strade, edifici e nomi. Lo stile può finire di caricarsi dopo il primo
  // tentativo, quindi si ritenta a ogni cambio di stile.
  const LIVELLI_POI = ['poi_transit', 'poi_r20', 'poi_r7', 'poi_r1'];
  function nascondiPoiTransito() {
    if (!mappa) return;
    LIVELLI_POI.forEach((id) => {
      try {
        if (!mappa.getLayer(id)) return;
        if (mappa.getLayoutProperty(id, 'visibility') === 'none') return;
        mappa.setLayoutProperty(id, 'visibility', 'none');
      } catch (errore) { /* riproverà al prossimo cambio di stile */ }
    });
  }

  function aggiungiLivelliPercorso() {
    nascondiPoiTransito();
    if (!mappa || mappa.getSource('percorso')) return;
    try {
      creaLivelliPercorso();
    } catch (errore) { return; /* stile non pronto: si riproverà */ }
    aggiornaFermateMappa();
    aggiornaVisibilitaFermate();
  }

  // Le fermate sulla mappa servono a cercare: quando un percorso è scelto o la
  // navigazione è in corso coprirebbero solo il viaggio appena disegnato.
  function aggiornaVisibilitaFermate() {
    if (!mappa) return;
    const visibili = !navigazione.attiva && !(sel.partenza && sel.destinazione);
    const valore = visibili ? 'visible' : 'none';
    ['fermate-punti', 'fermate-nomi', 'fermate-cluster', 'fermate-cluster-numero'].forEach((id) => {
      if (mappa.getLayer(id)) mappa.setLayoutProperty(id, 'visibility', valore);
    });
  }

  // Tutte le fermate del dataset su un solo GeoJSON: punti piccoli da vicino,
  // nome solo ad alta zoom. Sono 9.600, quindi niente simboli pesanti.
  function aggiornaFermateMappa() {
    if (!mappa) return;
    const sorgente = mappa.getSource('fermate-mappa');
    if (!sorgente || !fermate.length) return;
    const features = fermate
      .filter((f) => f.lat != null && f.lon != null)
      .map((f) => ({
        type: 'Feature',
        properties: {
          id: f.id,
          nome: nomeBreve(f.nome),
          treno: f.tipo === 'treno' || f.tipo === 'entrambi' ? 1 : 0
        },
        geometry: { type: 'Point', coordinates: [f.lon, f.lat] }
      }));
    sorgente.setData({ type: 'FeatureCollection', features: features });
  }

  /* ------------------------------------------------------------------ *
   * Tutte le linee sulla mappa (spento di default)
   * ------------------------------------------------------------------ */
  let formeLinee = null;
  let formeInCorso = null;
  // Quante corsie parallele si usano per le linee che condividono la strada.
  const CORSIE = 7;
  const PASSO_CORSIA = 1.6;           // px tra una corsia e la successiva

  // Il file è compresso e si scarica solo quando l'interruttore si accende:
  // chi non lo usa non paga il download.
  async function caricaFormeLinee() {
    if (formeLinee) return formeLinee;
    if (formeInCorso) return formeInCorso;
    formeInCorso = (async () => {
      let testo = null;
      try {
        const risposta = await fetchConTimeout(URL_TRACC_GZ, TIMEOUT_FETCH * 3);
        if (!risposta.ok) throw new Error('tracciati ' + risposta.status);
        if (typeof DecompressionStream === 'function' && risposta.body) {
          testo = await new Response(risposta.body.pipeThrough(new DecompressionStream('gzip'))).text();
        }
      } catch (errore) {
        testo = null;
      }
      if (!testo) {
        const semplice = await fetchConTimeout(URL_TRACC, TIMEOUT_FETCH * 3);
        if (!semplice.ok) throw new Error('tracciati ' + semplice.status);
        testo = await semplice.text();
      }
      const dati = JSON.parse(testo);
      // Per colorare serve sapere quale linea percorre ogni forma: gli orari
      // sono già in memoria per il calcolo dei percorsi (o arrivano adesso).
      let orari = null;
      try {
        if (typeof TPERRouting !== 'undefined' && TPERRouting.carica) {
          orari = await TPERRouting.carica(URL_ORARI_GZ, URL_ORARI);
        }
      } catch (errore) {
        orari = null;
      }
      if (!Object.keys(coloriLinee).length) {
        try {
          const rispostaColori = await fetchConTimeout(URL_COLORI, TIMEOUT_FETCH);
          if (rispostaColori.ok) {
            const datiColori = await rispostaColori.json();
            if (datiColori && datiColori.linee) coloriLinee = datiColori.linee;
          }
        } catch (errore) { /* si resta sul colore di riserva */ }
      }

      // Forma → linea che la usa di più: una forma può servire due linee, la
      // prevalente dà il colore.
      const lineaPerForma = new Map();
      const lineeTreno = new Set();
      if (orari && Array.isArray(orari.corse) && Array.isArray(orari.linee) && Array.isArray(dati.corse)) {
        orari.linee.forEach((linea) => { if (linea && linea[1] === 2) lineeTreno.add(String(linea[0])); });
        const conteggi = new Map();
        dati.corse.forEach((forma, indice) => {
          const corsa = orari.corse[indice];
          if (forma < 0 || !corsa) return;
          const linea = orari.linee[corsa[0]];
          if (!linea) return;
          if (!conteggi.has(forma)) conteggi.set(forma, new Map());
          const mappa = conteggi.get(forma);
          mappa.set(linea[0], (mappa.get(linea[0]) || 0) + 1);
        });
        conteggi.forEach((mappa, forma) => {
          let nome = null;
          let massimo = -1;
          mappa.forEach((quante, linea) => {
            if (quante > massimo) { massimo = quante; nome = linea; }
          });
          if (nome != null) lineaPerForma.set(forma, nome);
        });
      }

      // Ogni linea ha una corsia fissa: dove due linee percorrono la stessa
      // strada si disegnano affiancate invece che una sopra l'altra. L'ordine
      // è alfabetico e stabile, così la mappa non cambia da un avvio all'altro.
      const nomiLinee = Array.from(new Set(lineaPerForma.values()))
        .sort((a, b) => String(a).localeCompare(String(b), 'it', { numeric: true }));
      const corsiaDi = new Map();
      nomiLinee.forEach((nome, indice) => {
        corsiaDi.set(nome, (indice % CORSIE) - Math.floor(CORSIE / 2));
      });

      const features = (dati.forme || [])
        .map((forma, indice) => {
          const punti = decodificaPolilinea(forma);
          if (punti.length < 2) return null;
          const nome = lineaPerForma.get(indice);
          const treno = nome != null && lineeTreno.has(String(nome));
          // I treni restano neri come nel percorso scelto: il colore della
          // linea serve a distinguere le linee di bus.
          const colore = treno ? '#1A1A1A' : (coloreTracciato(nome) || '#C1121F');
          return {
            type: 'Feature',
            properties: { colore: colore, corsia: corsiaDi.has(nome) ? corsiaDi.get(nome) : 0 },
            geometry: { type: 'LineString', coordinates: punti }
          };
        })
        .filter(Boolean);
      formeLinee = { type: 'FeatureCollection', features: features };
      return formeLinee;
    })();
    try {
      return await formeInCorso;
    } finally {
      formeInCorso = null;
    }
  }

  // Stesso formato di routing.js (delta lat/lon in base 63), qui in [lon, lat]
  // perché è quello che si aspetta GeoJSON.
  function decodificaPolilinea(testo) {
    const punti = [];
    if (typeof testo !== 'string' || !testo.length) return punti;
    let indice = 0;
    let lat = 0;
    let lon = 0;
    const numero = () => {
      let risultato = 0;
      let shift = 0;
      let byte;
      do {
        byte = testo.charCodeAt(indice++) - 63;
        risultato |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);
      return (risultato & 1) ? ~(risultato >> 1) : (risultato >> 1);
    };
    while (indice < testo.length) {
      lat += numero();
      lon += numero();
      punti.push([lon / 1e5, lat / 1e5]);
    }
    return punti;
  }

  async function mostraLineeTutte(attivo) {
    if (!mappa) return;
    if (mappa.getLayer('linee-tutte')) {
      mappa.setLayoutProperty('linee-tutte', 'visibility', attivo ? 'visible' : 'none');
      return;
    }
    if (!attivo) return;
    try {
      const dati = await caricaFormeLinee();
      if (!mappa || mappa.getLayer('linee-tutte')) return;
      mappa.addSource('linee-tutte', { type: 'geojson', data: dati });
      mappa.addLayer({
        id: 'linee-tutte',
        type: 'line',
        source: 'linee-tutte',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': ['coalesce', ['get', 'colore'], '#C1121F'],
          'line-width': 2,
          'line-opacity': 0.85,
          // Corsia in pixel, non legata allo zoom: le linee parallele restano
          // separate anche allontanandosi.
          'line-offset': ['*', ['get', 'corsia'], PASSO_CORSIA]
        }
      }, mappa.getLayer('fermate-cluster') ? 'fermate-cluster' : undefined);
    } catch (errore) {
      mostraToast('Tracciati delle linee non disponibili offline');
      const voce = $('menu-linee');
      if (voce) voce.checked = false;
    }
  }

  // Il pin delle fermate è un'immagine disegnata una volta su canvas: sui
  // display retina resta nitida grazie al pixelRatio 2x.
  const ICONA_PIN_FERMATA = 'pin-fermata';
  const ICONA_PIN_TRENO = 'pin-fermata-treno';

  // Il pin della fermata è lo stesso segno di quello di partenza (goccia piena,
  // bordo bianco, foro bianco), solo più piccolo: un unico linguaggio sulla
  // mappa. I treni usano la variante scura.
  function immaginePinFermata(treno) {
    const scala = 2;
    const larghezza = 24;
    const altezza = 32;
    const tela = document.createElement('canvas');
    tela.width = larghezza * scala;
    tela.height = altezza * scala;
    const ctx = tela.getContext('2d');
    if (!ctx) return null;
    ctx.scale(scala, scala);
    const centro = larghezza / 2;
    const raggio = 8.2;
    const capo = 10;
    const punta = altezza - 2;
    const colore = treno ? '#1A1A1A' : '#C1121F';
    // Goccia in un solo percorso: punta, fianco sinistro, testa tonda, fianco
    // destro. Disegnata a pezzi la testa e la punta si vedevano giuntate.
    ctx.beginPath();
    ctx.moveTo(centro, punta);
    ctx.quadraticCurveTo(centro - raggio * 0.62, capo + raggio * 1.15, centro - raggio, capo);
    ctx.arc(centro, capo, raggio, Math.PI, 0, false);
    ctx.quadraticCurveTo(centro + raggio * 0.62, capo + raggio * 1.15, centro, punta);
    ctx.closePath();
    ctx.fillStyle = colore;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();
    // Foro bianco, come il pin di partenza.
    ctx.beginPath();
    ctx.arc(centro, capo, 2.7, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    return { immagine: ctx.getImageData(0, 0, tela.width, tela.height), scala: scala };
  }

  function creaLivelliPercorso() {
    const vuoto = { type: 'FeatureCollection', features: [] };
    // Precisione del GPS: sta sotto tutto, è solo un alone.
    mappa.addSource('utente', { type: 'geojson', data: vuoto });
    mappa.addLayer({
      id: 'utente-precisione', type: 'fill', source: 'utente',
      paint: { 'fill-color': '#C1121F', 'fill-opacity': 0.10 }
    });
    mappa.addLayer({
      id: 'utente-precisione-bordo', type: 'line', source: 'utente',
      paint: { 'line-color': '#C1121F', 'line-opacity': 0.35, 'line-width': 1 }
    });
    // Fermate: sotto i livelli del percorso, così il tracciato resta sopra.
    // A zoom basso si raggruppano in un cerchio con il numero di fermate.
    mappa.addSource('fermate-mappa', {
      type: 'geojson',
      data: vuoto,
      cluster: true,
      clusterRadius: 44,
      clusterMaxZoom: 14
    });
    mappa.addLayer({
      id: 'fermate-cluster',
      type: 'circle',
      source: 'fermate-mappa',
      filter: ['has', 'point_count'],
      paint: {
        'circle-color': '#FFFFFF',
        'circle-radius': ['step', ['get', 'point_count'], 15, 25, 19, 120, 24],
        'circle-stroke-color': '#C1121F',
        'circle-stroke-width': 2
      }
    });
    mappa.addLayer({
      id: 'fermate-cluster-numero',
      type: 'symbol',
      source: 'fermate-mappa',
      filter: ['has', 'point_count'],
      layout: {
        'text-field': ['get', 'point_count_abbreviated'],
        'text-font': ['Noto Sans Regular'],
        'text-size': 12
      },
      paint: { 'text-color': '#1A1A1A' }
    });
    [[ICONA_PIN_FERMATA, false], [ICONA_PIN_TRENO, true]].forEach(([nome, treno]) => {
      if (mappa.hasImage(nome)) return;
      const pin = immaginePinFermata(treno);
      if (!pin) return;
      try {
        mappa.addImage(nome, pin.immagine, { pixelRatio: pin.scala });
      } catch (errore) { /* immagine non accettata: resta il pallino */ }
    });
    mappa.addLayer(mappa.hasImage(ICONA_PIN_FERMATA) && mappa.hasImage(ICONA_PIN_TRENO) ? {
      id: 'fermate-punti',
      type: 'symbol',
      source: 'fermate-mappa',
      minzoom: 12.5,
      filter: ['!', ['has', 'point_count']],
      layout: {
        'icon-image': ['case', ['==', ['get', 'treno'], 1], ICONA_PIN_TRENO, ICONA_PIN_FERMATA],
        'icon-anchor': 'bottom',
        // Crescono con lo zoom ma restano leggibili da lontano: sono anche il
        // bersaglio del tocco, quindi il pin è più grande di un simbolo
        // decorativo.
        'icon-allow-overlap': true,
        'icon-ignore-placement': true,
        'icon-size': ['interpolate', ['linear'], ['zoom'], 12.5, 0.55, 14, 0.8, 16, 1]
      }
    } : {
      id: 'fermate-punti',
      type: 'circle',
      source: 'fermate-mappa',
      minzoom: 12.5,
      filter: ['!', ['has', 'point_count']],
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 12.5, 3.2, 16, 7],
        'circle-color': ['case', ['==', ['get', 'treno'], 1], '#1A1A1A', '#FFFFFF'],
        'circle-stroke-color': ['case', ['==', ['get', 'treno'], 1], '#FFFFFF', '#1A1A1A'],
        'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 12.5, 1.4, 16, 2]
      }
    });
    mappa.addLayer({
      id: 'fermate-nomi',
      type: 'symbol',
      source: 'fermate-mappa',
      minzoom: 15.5,
      filter: ['!', ['has', 'point_count']],
      layout: {
        'text-field': ['get', 'nome'],
        'text-font': ['Noto Sans Regular'],
        'text-size': 11,
        'text-offset': [0, 1.1],
        'text-anchor': 'top',
        'text-optional': true,
        'text-padding': 4
      },
      paint: {
        'text-color': '#1A1A1A',
        'text-halo-color': '#FFFFFF',
        'text-halo-width': 1.2
      }
    });
    mappa.addSource('percorso', { type: 'geojson', data: vuoto });
    mappa.addSource('percorso-fermate', { type: 'geojson', data: vuoto });
    mappa.addSource('percorso-nodi', { type: 'geojson', data: vuoto });
    // Un bordo chiaro separa il tratteggio pedonale dallo sfondo e dalle linee
    // del bus, soprattutto quando il cammino è breve e vicino alle fermate.
    mappa.addLayer({
      id: 'percorso-piedi-bordo',
      type: 'line',
      source: 'percorso',
      filter: ['==', ['get', 'modo'], 'piedi'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#FFFFFF', 'line-width': 7, 'line-opacity': 0.72 }
    });
    mappa.addLayer({
      id: 'percorso-piedi',
      type: 'line',
      source: 'percorso',
      filter: ['==', ['get', 'modo'], 'piedi'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#1A1A1A', 'line-width': 3, 'line-opacity': 0.72, 'line-dasharray': [1.5, 1.6] }
    });
    mappa.addLayer({
      id: 'percorso-bordo',
      type: 'line',
      source: 'percorso',
      filter: ['all', ['==', ['get', 'modo'], 'bus'], ['!=', ['get', 'ufficiale'], false]],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#FFFFFF', 'line-width': 9, 'line-opacity': 0.95 }
    });
    mappa.addLayer({
      id: 'percorso-linea',
      type: 'line',
      source: 'percorso',
      filter: ['all', ['==', ['get', 'modo'], 'bus'], ['!=', ['get', 'ufficiale'], false]],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      // Ogni tratto porta il colore della sua linea; il rosso TPER resta il
      // colore di riserva per le linee senza colore nel GTFS.
      paint: { 'line-color': ['coalesce', ['get', 'colore'], '#C1121F'], 'line-width': 5.5 }
    });
    // Tratti senza geometria GTFS: linea diritta tratteggiata, così si vede
    // subito che non è il percorso reale del bus.
    mappa.addLayer({
      id: 'percorso-supplenza-bordo',
      type: 'line',
      source: 'percorso',
      filter: ['all', ['==', ['get', 'modo'], 'bus'], ['==', ['get', 'ufficiale'], false]],
      layout: { 'line-cap': 'butt', 'line-join': 'round' },
      paint: { 'line-color': '#FFFFFF', 'line-width': 7, 'line-opacity': 0.9, 'line-dasharray': [2, 1.6] }
    });
    mappa.addLayer({
      id: 'percorso-supplenza',
      type: 'line',
      source: 'percorso',
      filter: ['all', ['==', ['get', 'modo'], 'bus'], ['==', ['get', 'ufficiale'], false]],
      layout: { 'line-cap': 'butt', 'line-join': 'round' },
      paint: { 'line-color': ['coalesce', ['get', 'colore'], '#C1121F'], 'line-width': 3.5, 'line-dasharray': [2, 1.6] }
    });
    mappa.addLayer({
      id: 'percorso-fermate-punti',
      type: 'circle',
      source: 'percorso-fermate',
      paint: {
        'circle-radius': 3.4,
        'circle-color': ['coalesce', ['get', 'colore'], '#C1121F'],
        'circle-stroke-color': '#FFFFFF',
        'circle-stroke-width': 1.6
      }
    });
    // Nodi del viaggio: partenza rossa, arrivo nero, cambio come anello bianco
    // con corona esterna, così non si confonde con i pallini delle fermate.
    mappa.addLayer({
      id: 'percorso-nodi-alone',
      type: 'circle',
      source: 'percorso-nodi',
      paint: { 'circle-radius': 9, 'circle-color': '#FFFFFF', 'circle-opacity': 0.92 }
    });
    mappa.addLayer({
      id: 'percorso-nodi-corona',
      type: 'circle',
      source: 'percorso-nodi',
      filter: ['==', ['get', 'ruolo'], 'cambio'],
      paint: {
        'circle-radius': 10.5,
        'circle-color': 'rgba(0,0,0,0)',
        'circle-stroke-color': '#C1121F',
        'circle-stroke-width': 1.6,
        'circle-stroke-opacity': 0.55
      }
    });
    mappa.addLayer({
      id: 'percorso-nodi-punti',
      type: 'circle',
      source: 'percorso-nodi',
      paint: {
        'circle-radius': ['match', ['get', 'ruolo'], 'cambio', 5.5, 6.5],
        'circle-color': ['match', ['get', 'ruolo'], 'partenza', '#C1121F', 'arrivo', '#1A1A1A', '#FFFFFF'],
        'circle-stroke-width': ['match', ['get', 'ruolo'], 'cambio', 3, 2.5],
        'circle-stroke-color': ['match', ['get', 'ruolo'], 'partenza', '#FFFFFF', 'arrivo', '#FFFFFF', '#C1121F']
      }
    });
    // Frecce lungo il tracciato: indicano il verso di percorrenza dei bus.
    if (!mappa.hasImage('freccia-percorso')) {
      const freccia = immagineFreccia();
      if (freccia) {
        try { mappa.addImage('freccia-percorso', freccia, { pixelRatio: 2 }); } catch (errore) { /* niente frecce */ }
      }
    }
    if (mappa.hasImage('freccia-percorso')) {
      mappa.addLayer({
        id: 'percorso-frecce',
        type: 'symbol',
        source: 'percorso',
        filter: ['all', ['==', ['get', 'modo'], 'bus'], ['!=', ['get', 'ufficiale'], false]],
        layout: {
          'symbol-placement': 'line',
          'symbol-spacing': 110,
          'icon-image': 'freccia-percorso',
          'icon-size': 0.6,
          'icon-rotation-alignment': 'map',
          'icon-allow-overlap': true,
          'icon-ignore-placement': true
        }
      });
    }
  }

  // Freccia disegnata su canvas e ruotata da MapLibre lungo la linea.
  function immagineFreccia() {
    const scala = 2;
    const lato = 16;
    const tela = document.createElement('canvas');
    tela.width = lato * scala;
    tela.height = lato * scala;
    const ctx = tela.getContext('2d');
    if (!ctx) return null;
    ctx.scale(scala, scala);
    ctx.beginPath();
    ctx.moveTo(lato / 2, 2);
    ctx.lineTo(lato - 3.5, lato - 3);
    ctx.lineTo(lato / 2, lato - 6);
    ctx.lineTo(3.5, lato - 3);
    ctx.closePath();
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(26,26,26,.55)';
    ctx.lineWidth = 1;
    ctx.fill();
    ctx.stroke();
    return ctx.getImageData(0, 0, tela.width, tela.height);
  }

  function segmento(modo, coordinate, ufficiale, colore) {
    const proprieta = { modo: modo, ufficiale: ufficiale !== false };
    if (colore) proprieta.colore = colore;
    return {
      type: 'Feature',
      properties: proprieta,
      geometry: { type: 'LineString', coordinates: coordinate }
    };
  }

  function nodo(ruolo, coordinate) {
    return { type: 'Feature', properties: { ruolo: ruolo }, geometry: { type: 'Point', coordinates: coordinate } };
  }

  function coordinateFermata(id) {
    const f = fermataPerId(id);
    return f && f.lat != null && f.lon != null ? [f.lon, f.lat] : null;
  }

  // Proietta una fermata sulla polilinea disegnata: il pallino sta sulla linea
  // del bus, non a fianco. Si porta il punto nel piano locale (lon scalata sul
  // coseno della latitudine), si cerca il segmento più vicino e si restituisce
  // il punto di proiezione, così la fermata resta quella reale ma agganciata
  // al tracciato.
  const PROIEZIONE_MAX = 60;   // metri: oltre, la geometria è sbagliata, non si sposta il pallino

  function proiettaSuLinea(punto, linea) {
    if (!punto || !Array.isArray(linea) || linea.length < 2) return punto;
    const coseno = Math.cos((punto[1] * Math.PI) / 180);
    const px = punto[0] * coseno;
    const py = punto[1];
    let proiezione = null;
    let minima = Infinity;
    for (let i = 1; i < linea.length; i += 1) {
      const a = linea[i - 1];
      const b = linea[i];
      if (!a || !b) continue;
      const ax = a[0] * coseno;
      const ay = a[1];
      const dx = b[0] * coseno - ax;
      const dy = b[1] - ay;
      const lunghezza2 = dx * dx + dy * dy;
      let t = lunghezza2 ? ((px - ax) * dx + (py - ay) * dy) / lunghezza2 : 0;
      t = Math.max(0, Math.min(1, t));
      const distanza = Math.hypot(ax + t * dx - px, ay + t * dy - py);
      if (distanza < minima) {
        minima = distanza;
        proiezione = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
      }
    }
    // Se la linea passa troppo lontano, il tracciato di quella corsa non
    // descrive davvero la fermata: meglio il punto reale che un pallino
    // teletrasportato su un altro ramo.
    if (!proiezione || minima * 111000 > PROIEZIONE_MAX) return punto;
    return proiezione;
  }

  // Percorsi pedonali: OSRM pubblico FOSSGIS, profilo foot. Le coordinate
  // vengono inviate solo per calcolare il tratto a piedi; il risultato resta
  // in cache locale e, se il servizio non risponde, si usa il segmento diritto.
  const K_PIEDI = 'tperzc_piedi_v4';
  const PIEDI_MAX_METRI = 2500;   // nessun tratto pedonale dell'app è più lungo
  let piediCache = null;
  const piediInCorso = new Set();
  const piediFalliti = new Set();

  function piediCaricati() {
    if (piediCache) return piediCache;
    piediCache = new Map();
    const salvate = leggiJSON(K_PIEDI);
    if (Array.isArray(salvate)) salvate.forEach((voce) => {
      // Butta le geometrie vecchie o impossibili: una cache con coordinate
      // invertite o un percorso lungo decine di chilometri rovinava la mappa.
      if (voce && voce[0] && Piedi.valida(voce[1], PIEDI_MAX_METRI)) piediCache.set(voce[0], voce[1]);
    });
    return piediCache;
  }

  function piediSalvati() {
    if (!piediCache) return;
    const voci = Array.from(piediCache.entries()).slice(-100);
    const testo = JSON.stringify(voci);
    if (testo.length < 1200000) scrivi(K_PIEDI, testo);
  }

  function geometriaPiedi(da, a) {
    if (!da || !a) return null;
    if (distanzaTra(da, a) < 25) return [da, a];
    const geometria = piediCaricati().get(Piedi.chiave(da, a));
    return geometria && Piedi.valida(geometria, PIEDI_MAX_METRI) ? geometria : null;
  }

  // OSRM pedonale è un servizio pubblico con limiti d'uso: un percorso chiede
  // una decina di tratti tutti insieme e il server risponde 429 (visto nei log).
  // Qui le richieste passano da una coda con una sola attiva e un secondo di
  // distanza, come chiede la policy del servizio demo; a un 429 si svuota la
  // coda per qualche secondo. I tratti restano diritti finché la geometria
  // arriva: nessun percorso si blocca per colpa del cammino.
  const piediCoda = { coda: [], attive: 0, massimo: 1, pausa: 0, sospesoFino: 0, timer: null };
  const PIEDI_INTERVALLO = 1000;   // ms fra due richieste OSRM
  const PIEDI_RIPROVA = 20000;     // ms dopo cui un errore di rete si può ritentare

  function accodaPiedi(chiave, esegui) {
    piediCoda.coda.push({ chiave, esegui });
    svuotaCodaPiedi();
  }

  function svuotaCodaPiedi() {
    if (!piediCoda.coda.length || piediCoda.attive >= piediCoda.massimo) return;
    const ora = Date.now();
    const attesa = Math.max(piediCoda.pausa - ora, piediCoda.sospesoFino - ora, 0);
    if (attesa > 0) {
      if (!piediCoda.timer) {
        piediCoda.timer = setTimeout(() => {
          piediCoda.timer = null;
          svuotaCodaPiedi();
        }, attesa);
      }
      return;
    }
    const voce = piediCoda.coda.shift();
    piediCoda.attive += 1;
    piediCoda.pausa = ora + PIEDI_INTERVALLO;
    Promise.resolve()
      .then(voce.esegui)
      .catch(() => { piediFalliti.add(voce.chiave); })
      .finally(() => {
        piediCoda.attive -= 1;
        svuotaCodaPiedi();
      });
    svuotaCodaPiedi();
  }

  function chiediPiedi(da, a) {
    if (!da || !a || !navigator.onLine) return;
    const chiave = Piedi.chiave(da, a);
    if (distanzaTra(da, a) > PIEDI_MAX_METRI) {
      piediFalliti.add(chiave);
      return;
    }
    if (piediInCorso.has(chiave) || piediFalliti.has(chiave) || piediCaricati().has(chiave)) return;
    piediInCorso.add(chiave);
    accodaPiedi(chiave, () => scaricaPiedi(da, a, chiave));
  }

  function scaricaPiedi(da, a, chiave) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_OSRM);
    return fetch(Piedi.url(da, a) + '?overview=full&geometries=geojson&steps=false', { signal: controller.signal })
      .then((risposta) => {
        if (risposta.status === 429) {
          // Troppe richieste: per un po' non si insiste, la coda si svuota.
          piediCoda.sospesoFino = Date.now() + 8000;
          piediCoda.coda.forEach((voce) => piediFalliti.add(voce.chiave));
          piediCoda.coda.length = 0;
          throw new Error('OSRM 429');
        }
        if (!risposta.ok) throw new Error('OSRM HTTP ' + risposta.status);
        return risposta.json();
      })
      .then((dati) => {
        const coordinate = Piedi.geometriaRisposta(dati);
        if (!coordinate || !Piedi.valida(coordinate, PIEDI_MAX_METRI)) {
          piediFalliti.add(chiave);
          return;
        }
        // La GeoJSON di OSRM è [lon, lat], lo stesso ordine usato dall'app.
        piediCaricati().set(chiave, coordinate);
        piediSalvati();
        // Un percorso composto solo da cammino non ha tappe bus: aggiorna
        // distanza e tempo con la geometria vera, poi ridisegna anche la riga.
        if (routing.stato === 'piedi' && routing.piedi && routing.piedi.chiave === chiave) {
          routing.piedi.metri = Math.round(Piedi.lunghezza(coordinate));
          routing.piedi.minuti = minuti(routing.piedi.metri * 1.3 / 1.2);
          disegnaPercorso();
        } else if (routing.stato === 'ok') {
          disegnaTracciato();
        }
      })
      .catch((errore) => {
        // Un 429 o una rete caduta non sono un verdetto sul tratto: si segna
        // fallito per non insistere subito, ma fra poco si potrà ritentare.
        piediFalliti.add(chiave);
        const transitorio = !errore || errore.name === 'AbortError' || /429|rate limit/i.test(errore.message || '');
        if (transitorio) setTimeout(() => piediFalliti.delete(chiave), PIEDI_RIPROVA);
      })
      .finally(() => {
        clearTimeout(timer);
        piediInCorso.delete(chiave);
      });
  }

  // Un tratto a piedi usa la geometria pedonale se è già in cache; altrimenti
  // disegna subito il segmento diritto e lo sostituisce appena arriva OSRM.
  function segmentoPiedi(da, a) {
    if (!da || !a) return null;
    const geometria = geometriaPiedi(da, a);
    if (!geometria) chiediPiedi(da, a);
    return segmento('piedi', geometria || [da, a]);
  }

  function distanzaTra(a, b) {
    return Math.hypot((a[0] - b[0]) * 83000, (a[1] - b[1]) * 111000);
  }

  // La linea deve toccare le fermate di salita e discesa, anche quando la
  // geometria GTFS si ferma qualche metro prima.
  const ESTENSIONE_MAX = 60;   // metri: oltre, il raccordo diritto taglierebbe la strada

  function estendiAgliEstremi(linea, da, a) {
    const copia = linea.slice();
    if (da && distanzaTra(copia[0], da) <= ESTENSIONE_MAX) copia.unshift(da);
    if (a && distanzaTra(copia[copia.length - 1], a) <= ESTENSIONE_MAX) copia.push(a);
    return copia;
  }

  // Restituisce, per ogni tratta, i punti e se vengono dal GTFS o sono la
  // supplenza diritta tra le due fermate.
  function geometrieUfficiali(tappe) {
    return tappe.map((tappa) => {
      const geometria = typeof TPERRouting !== 'undefined'
        ? TPERRouting.tratta(tappa.forma, tappa.da, tappa.a, tappa.sequenza)
        : null;
      if (geometria && geometria.length > 1) return { punti: geometria, ufficiale: true };
      const da = coordinateFermata(tappa.da);
      const a = coordinateFermata(tappa.a);
      return da && a ? { punti: [da, a], ufficiale: false } : null;
    });
  }

  // Disegna il percorso con le geometrie ufficiali GTFS: niente map matching
  // stradale, la linea sulla mappa è quella che fa davvero il bus.
  function disegnaTracciato() {
    if (!mappa) return;
    // Lo stile può finire di caricarsi dopo il primo disegno: i livelli si
    // aggiungono qui appena è pronto, senza dipendere da un solo evento.
    if (!mappa.getSource('percorso')) aggiungiLivelliPercorso();
    const sorgente = mappa.getSource('percorso');
    if (!sorgente) return;
    const sorgenteFermate = mappa.getSource('percorso-fermate');

    const esito = routing.stato === 'ok' ? routing.esito : null;
    const features = [];
    const fermate = [];
    const nodi = [];
    let senzaTracciato = 0;
    // Un viaggio molto breve è tutto a piedi: non passa dal pianificatore bus,
    // ma deve comunque avere la sua linea sulla mappa.
    if (routing.stato === 'piedi' && routing.piedi &&
        sel.partenza && sel.destinazione &&
        sel.partenza.lat != null && sel.partenza.lon != null &&
        sel.destinazione.lat != null && sel.destinazione.lon != null) {
      const da = [sel.partenza.lon, sel.partenza.lat];
      const a = [sel.destinazione.lon, sel.destinazione.lat];
      const tratto = segmentoPiedi(da, a);
      if (tratto) features.push(tratto);
      nodi.push(nodo('partenza', da));
      nodi.push(nodo('arrivo', a));
    }
    if (esito && esito.tappe && esito.tappe.length) {
      const tappe = esito.tappe;
      const ufficiali = geometrieUfficiali(tappe);
      if (sel.partenza && sel.partenza.lat != null && esito.camminoIniziale > 0) {
        const prima = coordinateFermata(tappe[0].da);
        const tratto = prima ? segmentoPiedi([sel.partenza.lon, sel.partenza.lat], prima) : null;
        if (tratto) features.push(tratto);
      }
      tappe.forEach((tappa, indice) => {
        const voce = ufficiali[indice];
        // Forma GTFS così com'è: è il percorso reale della linea.
        const geometria = voce && voce.punti;
        const ufficiale = !!(voce && voce.ufficiale);
        if (tappa.camminoPrima) {
          const da = coordinateFermata(tappa.camminoPrima.da);
          const a = coordinateFermata(tappa.da);
          const tratto = da && a ? segmentoPiedi(da, a) : null;
          if (tratto) features.push(tratto);
        }
        let disegnata = null;
        // Treno e bus hanno colori distinti anche nei pallini intermedi:
        // altrimenti una fermata del treno sembrava una fermata del bus.
        // I treni sono rossi come i badge: prima erano grigi e sulla mappa
        // sembravano un tratto senza linea.
        const coloreLinea = (tappa.tipo === 1 || tappa.tipo === 2) ? '#C1121F' : coloreTracciato(tappa.linea);
        if (geometria && geometria.length > 1) {
          disegnata = estendiAgliEstremi(geometria, coordinateFermata(tappa.da), coordinateFermata(tappa.a));
          features.push(segmento('bus', disegnata, ufficiale, coloreLinea));
          if (!ufficiale) senzaTracciato += 1;
        } else {
          senzaTracciato += 1;
        }
        const mezzo = tappa.stops || [];
        mezzo.forEach((id, posizione) => {
          if (posizione === 0 || posizione === mezzo.length - 1) return;
          const punto = coordinateFermata(id);
          if (punto) {
            fermate.push({
              type: 'Feature',
              // Il pallino della fermata intermedia prende il colore della linea.
              properties: { colore: coloreLinea },
              geometry: { type: 'Point', coordinates: proiettaSuLinea(punto, disegnata) }
            });
          }
        });
      });
      if (sel.destinazione && sel.destinazione.lat != null && esito.camminoFinale > 0) {
        const ultima = coordinateFermata(tappe[tappe.length - 1].a);
        const tratto = ultima ? segmentoPiedi([ultima[0], ultima[1]], [sel.destinazione.lon, sel.destinazione.lat]) : null;
        if (tratto) features.push(tratto);
      }

      // Punti da evidenziare: partenza, ogni cambio e arrivo (una volta sola).
      const primo = coordinateFermata(tappe[0].da);
      const arrivo = coordinateFermata(tappe[tappe.length - 1].a);
      const uguali = (a, b) => !!a && !!b && Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6;
      if (primo) nodi.push(nodo('partenza', primo));
      tappe.forEach((tappa, indice) => {
        if (indice === 0) return;
        const cambio = coordinateFermata(tappa.da);
        if (!cambio || uguali(cambio, arrivo) || uguali(cambio, primo)) return;
        if (nodi.some((n) => n.properties.ruolo === 'cambio' && uguali(n.geometry.coordinates, cambio))) return;
        nodi.push(nodo('cambio', cambio));
      });
      if (arrivo && !uguali(arrivo, primo)) nodi.push(nodo('arrivo', arrivo));

    }
    ultimeFeatures = features;
    sorgente.setData({ type: 'FeatureCollection', features: features });
    if (sorgenteFermate) sorgenteFermate.setData({ type: 'FeatureCollection', features: fermate });
    const sorgenteNodi = mappa.getSource('percorso-nodi');
    if (sorgenteNodi) sorgenteNodi.setData({ type: 'FeatureCollection', features: nodi });
    // Il pannello dichiara quando un tratto non ha il tracciato ufficiale.
    const nota = $('nota-tracciato');
    if (nota) nota.hidden = senzaTracciato === 0;
    if (!features.length || !sel.partenza || !sel.destinazione) {
      inquadratoPerFermate = null;
      return;
    }
    const chiave = sel.partenza.id + '|' + sel.destinazione.id;
    if (inquadratoPerFermate === chiave) return;
    inquadraPercorso(700);
    inquadratoPerFermate = chiave;
  }

  // Inquadra il percorso disegnato lasciando libera la parte coperta dal
  // pannello: i margini seguono l'altezza reale della finestra.
  function inquadraPercorso(durata) {
    if (navigazione.attiva) return;
    if (!mappa || !ultimeFeatures.length) return;
    const limiti = new maplibregl.LngLatBounds();
    ultimeFeatures.forEach((f) => f.geometry.coordinates.forEach((punto) => limiti.extend(punto)));
    const altezza = window.innerHeight;
    const sotto = Math.round(Math.min(Math.min(430, altezza * 0.52), altezza * 0.5));
    const sopra = Math.round(Math.min(200, altezza * 0.2));
    mappa.fitBounds(limiti, {
      padding: { top: sopra, bottom: sotto, left: 44, right: 44 },
      maxZoom: 16,
      duration: durata == null ? 500 : durata
    });
  }

  // Tornare alla schermata iniziale azzera la navigazione: la tratta smette di
  // essere scelta, il percorso sparisce dalla mappa e il pannello si riduce.
  // Senza questo le linee del vecchio viaggio restavano disegnate sopra la
  // mappa come se la ricerca fosse ancora aperta.
  function azzeraNavigazione() {
    if (navigazione.attiva) fermaNavigazione(true);
    chiudiMini();
    sel.destinazione = null;
    impostaInput('destinazione');
    aggiornaMarker();
    salvaTratta();
    // Una risposta ancora in volo non deve ridisegnare il viaggio appena chiuso.
    routing.richiesta += 1;
    routing.chiave = null;
    routing.stato = 'idle';
    routing.esito = null;
    routing.opzioni = [];
    routing.opzioniVeloce = [];
    routing.opzioniOttimizzato = [];
    routing.confronto = null;
    routing.piedi = null;
    routing.opzionePiedi = null;
    routing.candidatiDestinazione = null;
    routing.suggerimento = null;
    routing.avvisoRitardo = '';
    routing.aperto = -1;
    livePercorso.chiave = null;
    livePercorso.corsa = null;
    livePercorso.stato = 'idle';
    livePercorso.caricamento = false;
    if (livePercorsoAbort) {
      livePercorsoAbort.abort();
      livePercorsoAbort = null;
    }
    ultimeFeatures = [];
    inquadratoPerFermate = null;
    if (mappa) {
      ['percorso', 'percorso-fermate', 'percorso-nodi'].forEach((id) => {
        const sorgente = mappa.getSource(id);
        if (sorgente && typeof sorgente.setData === 'function') {
          sorgente.setData({ type: 'FeatureCollection', features: [] });
        }
      });
    }
    mostraVista('percorso');
    renderPercorso();
    impostaSheet('peek');
    inquadra();
  }

  /* ------------------------------------------------------------------ *
   * Navigazione guidata
   * ------------------------------------------------------------------ */
  const NAV_SOGLIA = 35;              // metri: sotto questa distanza il passo è raggiunto
  const NAV_SOGLIA_SALITA = 45;       // metri: sotto questa distanza sei alla fermata di salita
  const NAV_VELOCITA_PIEDI = 1.25;    // m/s, passo medio di una persona
  const NAV_ZOOM = 16.4;
  const NAV_ZOOM_GUIDA = 16.3;        // più vicino mentre si segue il percorso
  const NAV_ROTAZIONE_VELOCITA = 2.2; // m/s: sotto questa soglia la mappa resta a nord
  const NAV_INCLINAZIONE = 34;        // gradi di inclinazione durante la corsa

  // Icona dell'arrivo: una spunta, non un mezzo.
  const ICONA_FINE = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

  // Lo schermo deve restare acceso: senza wake lock il telefono si spegne e il
  // GPS smette di aggiornare proprio mentre si cammina.
  let svegliaNavigazione = null;

  function accendiSveglia() {
    if (!navigator.wakeLock || svegliaNavigazione) return;
    navigator.wakeLock.request('screen').then((blocco) => {
      svegliaNavigazione = blocco;
      blocco.addEventListener('release', () => { svegliaNavigazione = null; });
    }).catch(() => { /* browser che non lo consente: si prosegue */ });
  }

  function spegniSveglia() {
    if (!svegliaNavigazione) return;
    try { svegliaNavigazione.release(); } catch (errore) { /* già rilasciata */ }
    svegliaNavigazione = null;
  }

  // Tornando sull'app la sveglia va richiesta di nuovo: il browser la scioglie
  // quando la scheda va in background.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && navigazione.attiva) accendiSveglia();
  });

  // Scrive solo se il testo cambia: la barra è una live region e riscriverla a
  // ogni fix GPS farebbe parlare lo screen reader senza motivo.
  function scriviTesto(id, valore) {
    const nodo = $(id);
    if (nodo && nodo.textContent !== valore) nodo.textContent = valore;
  }

  function coordinataDi(luogo) {
    return luogo && luogo.lat != null && luogo.lon != null ? [luogo.lon, luogo.lat] : null;
  }

  function distanzaInMetri(punto, coordinate) {
    if (!punto || !coordinate) return null;
    return distanzaMetri(punto, { lat: coordinate[1], lon: coordinate[0] });
  }

  function metriTesto(metri) {
    if (metri == null || !isFinite(metri)) return '';
    if (metri < 950) return Math.max(10, Math.round(metri / 10) * 10) + ' m';
    const km = metri / 1000;
    return km.toFixed(km < 9.95 ? 1 : 0).replace('.', ',') + ' km';
  }

  // Passi da seguire: cammino, corse (con la fermata di discesa) e cammino
  // finale. Non rifà il routing: usa il percorso già calcolato.
  function passiNavigazione() {
    const passi = [];
    const destinazione = coordinataDi(sel.destinazione);
    const nomeDestinazione = sel.destinazione ? sel.destinazione.nome : '';
    if (routing.stato === 'piedi') {
      if (destinazione) {
        passi.push({ modo: 'piedi', azione: 'cammina', nome: nomeDestinazione, punto: destinazione });
      }
      return passi;
    }
    const esito = routing.esito;
    if (!esito || !esito.tappe || !esito.tappe.length) return passi;
    if (esito.camminoIniziale > 0) {
      const prima = esito.tappe[0].da ? coordinateFermata(esito.tappe[0].da) : null;
      if (prima) {
        passi.push({ modo: 'piedi', azione: 'cammina', fermata: true, nome: nomeFermata(esito.tappe[0].da), punto: prima });
      }
    }
    esito.tappe.forEach((tappa) => {
      const arrivo = coordinateFermata(tappa.a);
      if (!arrivo) return;
      const salita = tappa.da ? coordinateFermata(tappa.da) : null;
      const treno = tappa.tipo === 1 || tappa.tipo === 2;
      passi.push({
        modo: treno ? 'treno' : 'bus',
        azione: 'corsa',
        linea: tappa.linea,
        fermate: tappa.fermate,
        salita: salita,
        nomeSalita: tappa.da != null ? nomeFermata(tappa.da) : '',
        nome: nomeFermata(tappa.a),
        punto: arrivo
      });
    });
    if (esito.camminoFinale > 0 && destinazione) {
      passi.push({ modo: 'piedi', azione: 'cammina', nome: nomeDestinazione, punto: destinazione });
    }
    return passi;
  }

  // Orario di arrivo previsto: quello del viaggio scelto; per un tragitto
  // tutto a piedi si stima dalla distanza che resta.
  function arrivoPrevisto(passi) {
    if (routing.stato === 'piedi' && routing.piedi) {
      const diretta = passi.length ? distanzaInMetri(posizioneUtente, passi[0].punto) : null;
      const metri = diretta == null ? routing.piedi.metri : diretta;
      const ora = new Date();
      const secondi = ora.getHours() * 3600 + ora.getMinutes() * 60 + ora.getSeconds() + metri / NAV_VELOCITA_PIEDI;
      return hhmm(secondi);
    }
    if (routing.stato === 'ok' && routing.esito && routing.esito.arrivo != null) {
      return hhmm(routing.esito.arrivo + (routing.esito.camminoFinale || 0));
    }
    return null;
  }

  function creaMarkerUtente() {
    if (!mappa || !window.maplibregl) return null;
    if (markerUtente) return markerUtente;
    const elemento = document.createElement('div');
    elemento.className = 'pin-utente';
    elemento.setAttribute('aria-hidden', 'true');
    elemento.innerHTML = '<span class="pin-utente-alone"></span><span class="pin-utente-punto"></span>';
    markerUtente = new maplibregl.Marker({ element: elemento, anchor: 'center' });
    return markerUtente;
  }

  // Cerchio di precisione attorno al punto GPS: 48 vertici bastano e non
  // pesano sul disegno. Il raggio è quello dichiarato dal fix, entro limiti
  // sensati (sotto i 20 m è rumore, sopra i 300 m è inutile).
  function cerchioPrecisione(lat, lon, raggio) {
    const punti = [];
    const latRad = (lat * Math.PI) / 180;
    for (let i = 0; i <= 48; i += 1) {
      const angolo = (i / 48) * Math.PI * 2;
      const dLat = (raggio * Math.cos(angolo)) / 111320;
      const dLon = (raggio * Math.sin(angolo)) / (111320 * Math.cos(latRad) || 1);
      punti.push([lon + dLon, lat + dLat]);
    }
    return { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [punti] } };
  }

  // Il pallino dell'utente resta sulla mappa finché il GPS è attivo: non solo
  // durante la navigazione, così ci si orienta anche prima di partire.
  function mostraPosizioneUtente(posizione) {
    const coords = posizione && posizione.coords;
    if (!coords) return;
    posizioneUtente = { lat: coords.latitude, lon: coords.longitude, precisione: coords.accuracy };
    if (!mappa) return;
    const segnaposto = creaMarkerUtente();
    if (segnaposto) {
      segnaposto.setLngLat([coords.longitude, coords.latitude]);
      if (!markerUtenteAggiunto) { segnaposto.addTo(mappa); markerUtenteAggiunto = true; }
    }
    const sorgente = mappa.getSource('utente');
    if (sorgente) {
      const raggio = Math.max(20, Math.min(coords.accuracy || 30, 300));
      sorgente.setData({ type: 'FeatureCollection', features: [cerchioPrecisione(coords.latitude, coords.longitude, raggio)] });
    }
  }

  function avviaGps() {
    if (!navigator.geolocation || gpsWatch != null) return;
    gpsWatch = navigator.geolocation.watchPosition(
      mostraPosizioneUtente,
      () => { /* permesso negato: si resta senza pallino */ },
      { enableHighAccuracy: true, maximumAge: 15000, timeout: 20000 }
    );
  }

  // Un punto scelto a mano vale come un indirizzo: coordinate esatte per il
  // percorso, zona della fermata più vicina per il prezzo.
  function menuPunto(latlng) {
    if (!mappa || !window.maplibregl || !latlng) return;
    const lat = latlng.lat;
    const lon = latlng.lng;
    const vicina = fermateVicine(lat, lon, 1)[0];
    const nodo = document.createElement('div');
    nodo.className = 'punto-menu';
    nodo.innerHTML = '<button type="button" data-punto="partenza">Imposta come partenza</button>' +
      '<button type="button" data-punto="destinazione">Imposta come destinazione</button>';
    nodo.addEventListener('click', (evento) => {
      const scelta = evento.target.closest('[data-punto]');
      if (!scelta) return;
      if (popupPunto) { popupPunto.remove(); popupPunto = null; }
      selezionaFermata(scelta.getAttribute('data-punto'), {
        id: 'geo:' + lat.toFixed(5) + ',' + lon.toFixed(5),
        nome: 'Punto sulla mappa',
        indirizzo: lat.toFixed(5) + ', ' + lon.toFixed(5),
        lat: lat,
        lon: lon,
        zona: vicina ? vicina.zona : '500',
        tipo: 'indirizzo',
        genere: 'indirizzo',
        categoria: 'Punto sulla mappa'
      });
    });
    if (popupPunto) popupPunto.remove();
    popupPunto = new maplibregl.Popup({ closeButton: false, closeOnClick: true, offset: 4, className: 'punto-popup' })
      .setLngLat([lon, lat])
      .setDOMContent(nodo)
      .addTo(mappa);
  }

  function aggiornaNavFollow() {
    const centro = $('nav-centra');
    if (centro) centro.hidden = navigazione.follow;
  }

  // Segue il punto GPS. Se ci si muove abbastanza velocemente la mappa si
  // orienta nella direzione di marcia e si inclina, come nelle app di mappe;
  // a passo d'uomo resta a nord, così i nomi delle strade non girano.
  function inquadraNavigazione(punto, coords) {
    if (!mappa || !punto) return;
    const velocita = coords && isFinite(coords.speed) ? coords.speed : 0;
    const direzione = coords && coords.heading != null && isFinite(coords.heading) ? coords.heading : null;
    const guida = velocita > NAV_ROTAZIONE_VELOCITA && direzione != null;
    mappa.easeTo({
      center: [punto.lon, punto.lat],
      zoom: navigazione.inquadrato ? mappa.getZoom() : NAV_ZOOM_GUIDA,
      bearing: guida ? direzione : 0,
      pitch: guida ? NAV_INCLINAZIONE : 0,
      duration: navigazione.inquadrato ? 850 : 650
    });
    navigazione.inquadrato = true;
    navigazione.ultimoVolo = Date.now();
  }

  function centraNavigazione() {
    navigazione.follow = true;
    navigazione.inquadrato = false;
    navigazione.ultimoVolo = 0;
    aggiornaNavFollow();
    if (navigazione.ultima) inquadraNavigazione(navigazione.ultima, null);
    disegnaNavigazione();
  }

  // Segmenti del percorso sotto la barra: quanti passi sono fatti e quanti ne
  // restano, senza inventare una progressione metrica che non conosciamo.
  function segmentiProgresso() {
    const barra = $('nav-progresso');
    if (!barra) return;
    const passi = navigazione.passi || [];
    if (passi.length < 2) { barra.hidden = true; barra.innerHTML = ''; return; }
    const fatti = navigazione.arrivato ? passi.length : navigazione.indice;
    barra.hidden = false;
    if (barra.childElementCount !== passi.length) {
      barra.innerHTML = passi.map(() => '<i></i>').join('');
    }
    Array.prototype.forEach.call(barra.children, (segmento, i) => {
      const fatto = i < fatti;
      if (segmento.classList.contains('fatto') !== fatto) segmento.classList.toggle('fatto', fatto);
    });
  }

  // La barra in alto parla come un navigatore: cosa fare adesso, dove, quanto
  // manca. Per i mezzi il numero di fermate conta più dei metri in linea d'aria.
  function disegnaNavigazione() {
    if (!navigazione.attiva) return;
    const passi = navigazione.passi;
    const indice = Math.min(navigazione.indice, passi.length - 1);
    const passo = passi[indice];
    if (!passo) return;
    const distanza = distanzaInMetri(navigazione.ultima, passo.punto);
    const ultimo = indice >= passi.length - 1;
    const arrivato = ultimo && navigazione.ultima != null && distanza != null && distanza < NAV_SOGLIA;
    const inCorsa = passo.azione === 'corsa';
    const distanzaSalita = inCorsa && passo.salita && navigazione.ultima
      ? distanzaInMetri(navigazione.ultima, passo.salita)
      : null;
    const allaSalita = distanzaSalita != null && distanzaSalita < NAV_SOGLIA_SALITA;

    let titolo;
    let sotto;
    let destra;
    let icona;
    if (arrivato) {
      titolo = 'Sei arrivato';
      sotto = nomeBreve(passo.nome);
      destra = '0 m';
      icona = ICONA_FINE;
      if (!navigazione.arrivato) {
        navigazione.arrivato = true;
        if (navigator.vibrate) { try { navigator.vibrate([90, 60, 90]); } catch (errore) { /* niente */ } }
      }
    } else if (!inCorsa) {
      titolo = passo.fermata ? 'Cammina fino alla fermata' : 'A piedi fino a';
      sotto = nomeBreve(passo.nome);
      destra = navigazione.ultima ? metriTesto(distanza) : '…';
      icona = ICONA_PIEDANA;
    } else if (allaSalita) {
      titolo = 'Sali sul ' + (passo.modo === 'treno' ? 'treno ' : '') + passo.linea;
      sotto = 'Fermata ' + nomeBreve(passo.nomeSalita);
      destra = 'Ora';
      icona = passo.modo === 'treno' ? ICONA_TRENO : ICONA_BUS;
    } else {
      titolo = 'Scendi a ' + nomeBreve(passo.nome);
      const conto = passo.fermate > 1 ? passo.fermate + ' fermate' : '1 fermata';
      // La fermata di salita resta nel sottotitolo: se si è saliti da poco
      // aiuta a riconoscere la corsa giusta, senza ripetere "4 fermate".
      sotto = (passo.modo === 'treno' ? 'Treno ' : 'Bus ') + passo.linea +
        (passo.nomeSalita ? ' · da ' + nomeBreve(passo.nomeSalita) : '');
      destra = conto;
      icona = passo.modo === 'treno' ? ICONA_TRENO : ICONA_BUS;
    }

    const nodoIcona = $('nav-ico');
    if (nodoIcona) {
      nodoIcona.className = 'nav-ico ' + (arrivato ? 'fine' : passo.modo);
      nodoIcona.innerHTML = icona;
    }
    scriviTesto('nav-titolo', titolo);
    scriviTesto('nav-sotto', sotto);
    scriviTesto('nav-distanza', destra);
    scriviTesto('nav-passo', passi.length > 1 ? (indice + 1) + ' di ' + passi.length : '');
    segmentiProgresso();

    // Arrivo previsto: a piedi si ricalcola dal punto in cui sei, con i mezzi
    // resta l'orario del viaggio scelto (è quello che conta per non perderlo).
    let minuti = null;
    if (routing.stato === 'piedi' && navigazione.ultima && distanza != null) {
      minuti = Math.max(1, Math.round(distanza / NAV_VELOCITA_PIEDI / 60));
      const adesso = new Date();
      const arrivoOra = new Date(adesso.getTime() + minuti * 60000);
      navigazione.arrivo = hhmm(arrivoOra.getHours() * 3600 + arrivoOra.getMinutes() * 60);
    } else if (routing.stato === 'ok' && routing.esito && routing.esito.arrivo != null) {
      const adesso = new Date();
      const ora = adesso.getHours() * 3600 + adesso.getMinutes() * 60 + adesso.getSeconds();
      minuti = Math.max(0, Math.round((routing.esito.arrivo + (routing.esito.camminoFinale || 0) - ora) / 60));
    }
    // A piedi si sa anche quanto manca: utile quando l'arrivo è vicino e il
    // tempo da solo non dice nulla.
    const resto = routing.stato === 'piedi' ? distanzaInMetri(navigazione.ultima, coordinataDi(sel.destinazione)) : null;
    const quando = minuti == null ? '' : ' · ' + (minuti < 1 ? 'meno di 1 min' : minuti + ' min');
    const quanto = resto == null ? '' : ' · ' + metriTesto(resto);
    scriviTesto('nav-eta', arrivato ? 'Arrivato' : (navigazione.arrivo || '—'));
    scriviTesto('nav-restanti', arrivato
      ? nomeBreve(sel.destinazione ? sel.destinazione.nome : '')
      : 'arrivo previsto' + quando + quanto);
  }

  // Un passo alla volta: un fix solo non deve bruciare due istruzioni come
  // faceva il ciclo precedente, che poteva saltare una tappa intera.
  function avanzaPassi(punto) {
    const passi = navigazione.passi;
    const passo = passi[navigazione.indice];
    if (!passo) return;
    const distanza = distanzaInMetri(punto, passo.punto);
    if (distanza == null || distanza > NAV_SOGLIA) return;
    if (navigazione.indice < passi.length - 1) {
      navigazione.indice += 1;
      navigazione.arrivato = false;
    }
  }

  function aggiornaNavigazione(posizione) {
    if (!navigazione.attiva) return;
    const punto = { lat: posizione.coords.latitude, lon: posizione.coords.longitude };
    navigazione.precisione = isFinite(posizione.coords.accuracy) ? Math.round(posizione.coords.accuracy) : null;
    navigazione.ultima = punto;
    posizioneUtente = punto;
    const marcatore = creaMarkerUtente();
    if (marcatore && mappa) {
      marcatore.setLngLat([punto.lon, punto.lat]).addTo(mappa);
      markerUtenteAggiunto = true;
      const sorgente = mappa.getSource('utente');
      if (sorgente && navigazione.precisione) {
        sorgente.setData({
          type: 'FeatureCollection',
          features: [cerchioPrecisione(punto.lat, punto.lon, Math.max(20, Math.min(navigazione.precisione, 300)))]
        });
      }
    }
    avanzaPassi(punto);
    if (mappa && navigazione.follow) {
      const adesso = Date.now();
      // La mappa si muove solo quando serve: un easeTo a ogni fix GPS
      // renderebbe il trascinamento impossibile.
      if (!navigazione.inquadrato || adesso - navigazione.ultimoVolo > 1200) {
        inquadraNavigazione(punto, posizione.coords);
      }
    }
    disegnaNavigazione();
  }

  function erroreNavigazione(errore) {
    if (!navigazione.attiva) return;
    // Permesso negato (codice 1): senza posizione la navigazione non ha senso.
    if (errore && errore.code === 1) {
      fermaNavigazione(true);
      mostraToast('Posizione negata: consenti l\'accesso per navigare');
      return;
    }
    const sotto = $('nav-sotto');
    if (sotto) sotto.textContent = 'Cerco di nuovo la posizione…';
  }

  function avviaNavigazione() {
    if (navigazione.attiva) return;
    if (!sel.partenza || !sel.destinazione) {
      mostraToast('Scegli partenza e destinazione per avviare la navigazione');
      return;
    }
    if (!navigator.geolocation) {
      mostraToast('Geolocalizzazione non supportata da questo browser');
      return;
    }
    const passi = passiNavigazione();
    if (!passi.length) {
      mostraToast('Nessun percorso da seguire: ricalcola il viaggio');
      return;
    }
    navigazione.attiva = true;
    navigazione.passi = passi;
    navigazione.indice = 0;
    navigazione.follow = true;
    navigazione.inquadrato = false;
    // Se il GPS ha già un fix si parte da lì, senza aspettare il primo
    // aggiornamento per vedere la mappa centrata e la distanza giusta.
    navigazione.ultima = posizioneUtente ? { lat: posizioneUtente.lat, lon: posizioneUtente.lon } : null;
    navigazione.ultimoVolo = 0;
    navigazione.arrivato = false;
    navigazione.arrivo = arrivoPrevisto(passi);
    chiudiOverlay();
    document.body.classList.add('in-navigazione');
    // La scheda è nascosta: FAB, sfumatura e attribution seguono il pannello.
    document.documentElement.style.setProperty('--h-sheet', '128px');
    $('nav').hidden = false;
    $('nav-fondo').hidden = false;
    aggiornaNavFollow();
    disegnaNavigazione();
    if (navigazione.ultima) inquadraNavigazione(navigazione.ultima, null);
    aggiornaVisibilitaFermate();
    accendiSveglia();
    navigazione.watchId = navigator.geolocation.watchPosition(aggiornaNavigazione, erroreNavigazione, {
      enableHighAccuracy: true, timeout: 15000, maximumAge: 2000
    });
  }

  function fermaNavigazione(silenzioso) {
    if (!navigazione.attiva) return;
    navigazione.attiva = false;
    spegniSveglia();
    if (navigazione.watchId != null) {
      try { navigator.geolocation.clearWatch(navigazione.watchId); } catch (e) { /* già fermo */ }
      navigazione.watchId = null;
    }
    if (markerUtente) {
      markerUtente.remove();
      markerUtente = null;
    }
    navigazione.passi = [];
    navigazione.indice = 0;
    navigazione.arrivato = false;
    navigazione.inquadrato = false;
    document.body.classList.remove('in-navigazione');
    $('nav').hidden = true;
    $('nav-fondo').hidden = true;
    segmentiProgresso();
    // La mappa torna piana e a nord: inclinazione e rotazione erano solo per
    // la guida.
    if (mappa) mappa.easeTo({ bearing: 0, pitch: 0, duration: durataMovimento(400) });
    impostaSheet(statoSheet);
    aggiornaVisibilitaFermate();
    if (!silenzioso) mostraToast('Navigazione terminata');
  }

  /* ------------------------------------------------------------------ *
   * Ricerca e selettore fermate
   * ------------------------------------------------------------------ */
  // Il motivo per cui una fermata è suggerita: "a 200 m da te", "ultima
  // usata". Un suggerimento senza spiegazione è solo una lista più lunga.
  function motivoVoce(f, titolo, indice) {
    if (titolo === 'Recenti') return indice === 0 ? 'ultima usata' : 'usata di recente';
    if (titolo === 'Vicine a te' && posizioneUtente) {
      return 'a ' + metriTesto(distanzaMetri(posizioneUtente, f)) + ' da te';
    }
    if (titolo === 'Vicine alla partenza' && sel.partenza) {
      return 'a ' + metriTesto(distanzaMetri(sel.partenza, f)) + ' dalla partenza';
    }
    return '';
  }

  // Il comune davanti al nome è lo stesso per metà lista e mangia lo spazio
  // utile: si toglie dal nome della maggioranza dei risultati, e resta intero
  // sulle righe di comuni diversi, che altrimenti non si distinguerebbero.
  function prefissoComune(nome) {
    const i = String(nome).indexOf(' - ');
    return i > 0 ? String(nome).slice(0, i) : '';
  }

  function nomiCompatti(items) {
    const conta = new Map();
    items.forEach((f) => {
      const p = prefissoComune(f.nome);
      if (p) conta.set(p, (conta.get(p) || 0) + 1);
    });
    let dominante = '';
    let massimo = 0;
    conta.forEach((quante, comune) => {
      if (quante > massimo || (quante === massimo && comune < dominante)) { massimo = quante; dominante = comune; }
    });
    const mappa = new Map();
    items.forEach((f) => {
      const p = prefissoComune(f.nome);
      // Con una sola fermata del comune non c'è ripetizione da togliere.
      const compatto = massimo > 1 && p === dominante;
      mappa.set(f.id, compatto ? f.nome.slice(p.length + 3) : f.nome);
    });
    return mappa;
  }

  function voceHTML(f, ruolo, motivo, rimuovi, nome) {
    const classe = classeTipo(f.tipo);
    const mostrato = nome || f.nome;
    const bottone = '<button class="voce" role="option" data-voce="' + esc(f.id) + '" data-ruolo="' + esc(ruolo) + '">' +
      '<span class="voce-ico ' + classe + '">' + iconaTipo(f.tipo) + '</span>' +
      '<span class="voce-testo"><span class="voce-nome"' +
      (mostrato === f.nome ? '' : ' title="' + esc(f.nome) + '"') + '>' + esc(mostrato) + '</span>' +
      (f.indirizzo ? '<span class="voce-indirizzo">' + esc(f.indirizzo) + '</span>' : '') +
      '<span class="voce-meta">' + esc(metaFermata(f)) + '</span>' +
      (motivo ? '<span class="voce-motivo">' + esc(motivo) + '</span>' : '') +
      '</span>' +
      (rimuovi ? '' : ICONA_PIU) +
      '</button>';
    if (!rimuovi) return bottone;
    // Niente bottoni dentro bottoni: la X dei recenti è un fratello della voce.
    return '<div class="voce-con-rimuovi" style="display:flex;align-items:center;gap:4px">' + bottone +
      '<button type="button" class="voce-rimuovi" data-rimuovi="' + esc(f.id) + '" aria-label="Rimuovi ' +
      esc(nomeBreve(f.nome)) + ' dai recenti">' + ICONA_X + '</button></div>';
  }

  function gruppiSuggerimenti(campo) {
    const gruppi = [];
    const usate = recenti();
    if (usate.length) gruppi.push({ titolo: 'Recenti', items: usate });
    let vicine = [];
    if (campo === 'destinazione' && sel.partenza && sel.partenza.lat != null) {
      vicine = fermateVicine(sel.partenza.lat, sel.partenza.lon, 6, sel.partenza.id);
    } else if (posizioneUtente) {
      vicine = fermateVicine(posizioneUtente.lat, posizioneUtente.lon, 6);
    }
    if (vicine.length) {
      gruppi.push({ titolo: campo === 'destinazione' && sel.partenza ? 'Vicine alla partenza' : 'Vicine a te', items: vicine });
    }
    if (!gruppi.length) gruppi.push({ titolo: 'Fermate principali', items: fermatePrincipali() });
    return gruppi;
  }

  function gruppiFermate(query) {
    const risultati = cercaFermate(query);
    return risultati.length ? [{ titolo: 'Fermate', items: risultati }] : [];
  }

  // Etichette italiane per i risultati Nominatim. Il tipo OSM è più preciso
  // della categoria: "pharmacy" diventa Farmacia, "park" diventa Parco.
  const CATEGORIE_NOMINATIM = {
    marketplace: 'Mercato', restaurant: 'Ristorante', fast_food: 'Fast food',
    cafe: 'Caffè', bar: 'Bar', pub: 'Pub', pharmacy: 'Farmacia',
    hospital: 'Ospedale', clinic: 'Ambulatorio', doctors: 'Studio medico',
    dentist: 'Dentista', school: 'Scuola', university: 'Università',
    college: 'Università', kindergarten: 'Asilo', library: 'Biblioteca',
    bank: 'Banca', atm: 'Bancomat', fuel: 'Distributore', parking: 'Parcheggio',
    bus_station: 'Stazione bus', station: 'Stazione', theatre: 'Teatro',
    cinema: 'Cinema', museum: 'Museo', hotel: 'Hotel', hostel: 'Ostello',
    supermarket: 'Supermercato', mall: 'Centro commerciale', bakery: 'Panetteria',
    butcher: 'Macelleria', place_of_worship: 'Luogo di culto', police: 'Polizia',
    post_office: 'Ufficio postale', townhall: 'Municipio', sports_centre: 'Centro sportivo',
    park: 'Parco', garden: 'Giardino', playground: 'Parco giochi', attraction: 'Attrazione',
    viewpoint: 'Panorama', monument: 'Monumento', memorial: 'Memoriale', artwork: 'Opera'
  };
  const CATEGORIE_GENERICHE = {
    shop: 'Negozio', tourism: 'Luogo turistico', leisure: 'Tempo libero',
    historic: 'Luogo storico', amenity: 'Servizio', building: 'Edificio',
    office: 'Ufficio', craft: 'Artigianato', healthcare: 'Salute',
    place: 'Luogo', highway: 'Strada', boundary: 'Area', natural: 'Luogo naturale',
    waterway: 'Corso d\'acqua', railway: 'Ferrovia', man_made: 'Luogo'
  };

  function nomeNominatim(voce) {
    const dettagli = voce.namedetails || {};
    return dettagli['name:it'] || dettagli.name || voce.name || '';
  }

  function genereNominatim(voce) {
    if (!nomeNominatim(voce)) return 'indirizzo';
    const categoria = String(voce.category || '').toLowerCase();
    const tipo = String(voce.type || '').toLowerCase();
    if (categoria === 'place') return ['house', 'road', 'postcode'].includes(tipo) ? 'indirizzo' : 'luogo';
    if (['highway', 'boundary', 'waterway', 'railway', 'natural', 'landuse'].includes(categoria)) return 'indirizzo';
    return 'luogo';
  }

  function categoriaNominatim(voce) {
    const tipo = String(voce.type || '').toLowerCase();
    const categoria = String(voce.category || '').toLowerCase();
    return CATEGORIE_NOMINATIM[tipo] || CATEGORIE_GENERICHE[categoria] || 'Luogo';
  }

  // Luogo o indirizzo trovato su Nominatim: usa la zona della fermata più vicina
  // per il prezzo, mentre il percorso parte e arriva dalle coordinate esatte.
  function luogoHTML(luogo, ruolo) {
    const genere = luogo.genere === 'luogo' ? 'luogo' : 'indirizzo';
    const categoria = luogo.categoria || (genere === 'luogo' ? 'Luogo' : 'Indirizzo');
    return '<button class="voce" role="option" data-indirizzo="1" data-lat="' + luogo.lat + '" data-lon="' + luogo.lon +
      '" data-nome="' + esc(luogo.nome) + '" data-dettaglio="' + esc(luogo.indirizzo || '') +
      '" data-genere="' + genere + '" data-categoria="' + esc(categoria) + '" data-ruolo="' + esc(ruolo) + '">' +
      '<span class="voce-ico ' + (genere === 'luogo' ? 'luogo' : 'geo') + '">' + ICONA_LUOGO + '</span>' +
      '<span class="voce-testo"><span class="voce-nome">' + esc(luogo.nome) + '</span>' +
      (luogo.indirizzo ? '<span class="voce-indirizzo">' + esc(luogo.indirizzo) + '</span>' : '') +
      '<span class="voce-meta">' + esc(categoria) + ' · zona ' + esc(luogo.zona) + '</span></span>' +
      ICONA_PIU +
      '</button>';
  }

  function skeletonRighe(quante) {
    let html = '';
    for (let i = 0; i < quante; i += 1) {
      html += '<div class="skeleton-riga" aria-hidden="true"><span></span><span></span><span></span></div>';
    }
    return html;
  }

  function chipSuggerimento(testo) {
    return '<button type="button" class="chip-suggerimento" data-chip="' + esc(testo) + '">' + esc(testo) + '</button>';
  }

  // Cose che esistono davvero a Bologna, per quando la ricerca non trova nulla.
  const CHIP_RICERCA = ['Piazza Maggiore', 'Stazione Centrale', 'via Zamboni', "Ospedale Sant'Orsola"];

  function disegnaSuggerimenti() {
    const lista = $('overlay-lista');
    if (!lista) return;
    lista.setAttribute('aria-busy', suggerimenti.caricamento ? 'true' : 'false');
    const campo = suggerimenti.campo || 'destinazione';
    let html = '';
    // La posizione attuale è la prima voce quando si sceglie da dove partire:
    // coordinate esatte, non la palina più vicina.
    if (campo === 'partenza' && posizioneUtente) {
      html += '<button class="voce" role="option" data-posizione="1" data-ruolo="partenza">' +
        '<span class="voce-ico geo">' + ICONA_MIRINO + '</span>' +
        '<span class="voce-testo"><span class="voce-nome">La mia posizione attuale</span>' +
        '<span class="voce-motivo">GPS · coordinate esatte</span></span>' + ICONA_PIU + '</button>';
    }
    html += suggerimenti.gruppi.map((gruppo) => {
      const recenti = gruppo.titolo === 'Recenti';
      const modifica = recenti && suggerimenti.modifica;
      const testa = recenti
        ? '<div class="gruppo-riga"><div class="gruppo-titolo">Recenti</div>' +
          '<button type="button" class="link-mini" data-azione="modifica-recenti">' +
          (modifica ? 'Fine' : 'Modifica') + '</button></div>'
        : '<div class="gruppo-titolo">' + esc(gruppo.titolo) + '</div>';
      const nomi = nomiCompatti(gruppo.items);
      return testa + gruppo.items.map((f, indice) =>
        voceHTML(f, campo, motivoVoce(f, gruppo.titolo, indice), modifica, nomi.get(f.id))
      ).join('');
    }).join('');
    const luoghi = suggerimenti.indirizzi.filter((luogo) => luogo.genere === 'luogo');
    const indirizzi = suggerimenti.indirizzi.filter((luogo) => luogo.genere !== 'luogo');
    if (luoghi.length) {
      html += '<div class="gruppo-titolo">Luoghi</div>' +
        luoghi.map((luogo) => luogoHTML(luogo, campo)).join('');
    }
    if (indirizzi.length) {
      html += '<div class="gruppo-titolo">Indirizzi</div>' +
        indirizzi.map((luogo) => luogoHTML(luogo, campo)).join('');
    }
    if (luoghi.length || indirizzi.length) {
      html += '<p class="testo-intro" style="padding:6px 10px 10px;font-size:11px">Luoghi e indirizzi © OpenStreetMap contributors (ODbL)</p>';
    }
    if (suggerimenti.caricamento) {
      html += '<div class="gruppo-titolo">Luoghi e indirizzi</div>' + skeletonRighe(3);
    }
    if (suggerimenti.errore) {
      html += '<p class="testo-intro" style="padding:8px 10px 12px">Ricerca di luoghi e indirizzi non disponibile: le fermate qui sopra funzionano lo stesso.</p>';
    }
    if (!html) {
      // Nessun risultato: si suggerisce cosa cercare, invece di lasciare un
      // testo fermo. Le chip riempiono il campo e rilanciano la ricerca.
      html = '<p class="testo-intro" style="padding:12px 4px 6px">Nessun risultato per “' +
        esc(suggerimenti.query) + '”. Prova con:</p>' +
        '<div>' + CHIP_RICERCA.map(chipSuggerimento).join('') + '</div>';
    }
    lista.innerHTML = html;
  }

  async function chiediIndirizzi(testo, token) {
    // Nominatim consente una richiesta al secondo: si aspetta il turno e si
    // annulla la richiesta precedente appena parte una ricerca nuova.
    const attesa = Math.max(0, ultimaRichiestaIndirizzi + NOMINATIM_PAUSA - Date.now());
    if (attesa) await new Promise((risolvi) => setTimeout(risolvi, attesa));
    if (token !== suggerimenti.token) return null;
    ultimaRichiestaIndirizzi = Date.now();
    if (indirizziAbort) indirizziAbort.abort();
    indirizziAbort = new AbortController();
    const url = NOMINATIM + '?format=jsonv2&addressdetails=1&namedetails=1&limit=8&dedupe=1&accept-language=it&countrycodes=it' +
      // bounded=1: senza, il viewbox è solo un suggerimento e la ricerca
      // restituiva anche un "Mercato" di Napoli con la sua zona.
      '&viewbox=11.20,44.62,11.50,44.34&bounded=1&q=' + encodeURIComponent(testo);
    const risposta = await fetch(url, {
      signal: segnaleConTimeout(indirizziAbort.signal, TIMEOUT_NOMINATIM),
      headers: { Accept: 'application/json' }
    });
    if (!risposta.ok) throw new Error('Nominatim: ' + risposta.status);
    const elenco = await risposta.json();
    if (!Array.isArray(elenco)) return [];
    const visti = new Set();
    const trovati = [];
    elenco.forEach((voce) => {
      const lat = parseFloat(voce.lat);
      const lon = parseFloat(voce.lon);
      if (!isFinite(lat) || !isFinite(lon)) return;
      const chiave = lat.toFixed(5) + ',' + lon.toFixed(5);
      if (visti.has(chiave)) return;
      visti.add(chiave);
      const indirizzo = voce.address || {};
      const via = indirizzo.road || indirizzo.pedestrian || indirizzo.footway || indirizzo.square || indirizzo.neighbourhood || '';
      const civico = indirizzo.house_number ? ' ' + indirizzo.house_number : '';
      const nome = nomeNominatim(voce) || ((via + civico).trim() || String(voce.display_name || '').split(',')[0].trim());
      const genere = genereNominatim(voce);
      const categoria = genere === 'luogo' ? categoriaNominatim(voce) : 'Indirizzo';
      // Per un POI il nome è già il titolo: sotto si mostra via e città, non
      // l'indirizzo completo ripetuto. Per un indirizzo resta il contesto via/città.
      const contesto = [via && (via + civico), indirizzo.suburb, indirizzo.city || indirizzo.town || indirizzo.village, indirizzo.postcode]
        .filter(Boolean)
        .filter((parte) => normalizza(parte) !== normalizza(nome))
        .filter((parte, indice, tutte) => tutte.indexOf(parte) === indice)
        .join(' · ');
      const vicina = fermateVicine(lat, lon, 1)[0];
      trovati.push({
        id: 'geo:' + chiave,
        nome: nome || 'Luogo',
        indirizzo: contesto,
        lat: lat,
        lon: lon,
        zona: vicina ? vicina.zona : '500',
        tipo: 'indirizzo',
        genere: genere,
        categoria: categoria
      });
    });
    return trovati;
  }

  function cercaIndirizzi(testo) {
    const chiave = normalizza(testo);
    const token = suggerimenti.token + 1;
    suggerimenti.token = token;
    suggerimenti.errore = false;
    if (indirizziCache.has(chiave)) {
      suggerimenti.indirizzi = indirizziCache.get(chiave);
      suggerimenti.caricamento = false;
      disegnaSuggerimenti();
      return;
    }
    suggerimenti.indirizzi = [];
    suggerimenti.caricamento = true;
    disegnaSuggerimenti();
    chiediIndirizzi(testo, token).then((esiti) => {
      if (esiti === null || token !== suggerimenti.token) return;
      indirizziCache.set(chiave, esiti);
      suggerimenti.indirizzi = esiti;
    }).catch(() => {
      if (token !== suggerimenti.token) return;
      suggerimenti.errore = true;
    }).finally(() => {
      if (token !== suggerimenti.token) return;
      suggerimenti.caricamento = false;
      disegnaSuggerimenti();
    });
  }

  // La ricerca è una schermata intera: il campo ha il focus e la lista usa
  // tutto lo spazio, invece di un pannello che copre il testo mentre si scrive.
  function apriCerca(ruolo) {
    campoAttivo = ruolo;
    const schermo = $('cerca');
    const input = $('cerca-input');
    if (!schermo || !input) return;
    input.value = sel[ruolo] ? sel[ruolo].nome : '';
    input.placeholder = ruolo === 'partenza' ? 'Da dove parti?' : 'Dove vai?';
    schermo.hidden = false;
    aggiornaPulisci();
    apriSuggerimenti(ruolo, input.value);
    setTimeout(() => { input.focus(); input.select(); }, 30);
  }

  function apriSuggerimenti(campo, query) {
    campoAttivo = campo;
    const testo = (query || '').trim();
    suggerimenti.campo = campo;
    suggerimenti.query = testo;
    suggerimenti.indirizzi = [];
    suggerimenti.errore = false;
    suggerimenti.caricamento = false;
    if (testo.length >= 2) {
      suggerimenti.gruppi = gruppiFermate(testo);
    } else {
      suggerimenti.token += 1;
      if (indirizziAbort) { indirizziAbort.abort(); indirizziAbort = null; }
      suggerimenti.gruppi = gruppiSuggerimenti(campo);
    }
    if (testo.length >= LUOGHI_MIN) cercaIndirizzi(testo);
    else disegnaSuggerimenti();
  }

  function chiudiOverlay() {
    preferitoInCorso = null;
    const schermo = $('cerca');
    if (schermo) schermo.hidden = true;
    const input = $('cerca-input');
    if (input) input.blur();
  }

  function aggiornaPulisci() {
    const pulsante = $('cerca-pulisci');
    const input = $('cerca-input');
    if (pulsante && input) pulsante.hidden = !input.value;
  }

  // I campi del pannello mostrano il valore scelto: non sono input, quindi
  // nessuna tastiera si apre quando si guarda la tratta.
  function impostaInput(ruolo) {
    const valore = $(ruolo === 'partenza' ? 'val-partenza' : 'val-destinazione');
    if (!valore) return;
    const f = sel[ruolo];
    valore.textContent = f ? f.nome : (ruolo === 'partenza' ? 'Da dove parti?' : 'Dove vai?');
    valore.classList.toggle('vuoto', !f);
  }

  function selezionaFermata(ruolo, f) {
    if (navigazione.attiva) fermaNavigazione(true);
    sel[ruolo] = f;
    impostaInput(ruolo);
    if (!eIndirizzo(f)) aggiungiRecente(f);
    chiudiOverlay();
    aggiornaMarker();
    salvaTratta();
    live.fermata = null;
    live.items = [];
    live.ts = 0;
    live.stato = 'idle';
    if (!sel.partenza || !sel.destinazione) {
      impostaSheet('meta');
      renderPercorso();
      setTimeout(() => apriCerca(sel.partenza ? 'destinazione' : 'partenza'), 160);
      return;
    }
    stopLiveRuolo = ruolo;
    // Viaggio nuovo, criterio predefinito: la scelta vale per la singola tratta.
    routing.criterio = criterioPredefinito();
    scrivi(K_CRITERIO, routing.criterio);
    salvaQuando();
    mostraVista('percorso');
    impostaSheet('meta');
    inquadra();
    renderPercorso();
    calcolaPercorso();
    const corpo = $('sheet-corpo');
    if (corpo) corpo.scrollTop = 0;
  }

  // Le fermate si salvano per id, gli indirizzi per coordinate (l'id è finto).
  function luogoSalvato(luogo) {
    if (!luogo) return null;
    // Le coordinate del GPS non si salvano: si salvano solo fermate, indirizzi
    // e punti scelti a mano (privacy, come da vincoli).
    if (luogo.gps) return null;
    return {
      id: luogo.id, nome: luogo.nome, indirizzo: luogo.indirizzo || '',
      lat: luogo.lat, lon: luogo.lon, zona: luogo.zona, tipo: luogo.tipo,
      genere: luogo.genere || '', categoria: luogo.categoria || ''
    };
  }

  function luogoRipristinato(salvato) {
    if (!salvato) return null;
    if (typeof salvato === 'string') return fermataPerId(salvato);
    if (salvato.lat == null || salvato.lon == null) return fermataPerId(salvato.id);
    return salvato;
  }

  function salvaTratta() {
    scrivi(K_TRATTA, JSON.stringify({
      partenza: luogoSalvato(sel.partenza),
      destinazione: luogoSalvato(sel.destinazione)
    }));
  }

  function ripristinaTratta() {
    const salvata = leggiJSON(K_TRATTA);
    if (salvata) {
      sel.partenza = luogoRipristinato(salvata.partenza);
      sel.destinazione = luogoRipristinato(salvata.destinazione);
    }
    if (!sel.partenza && !sel.destinazione) {
      const predefinita = fermataPerId('100') || fermate.find((f) => /piazza maggiore/i.test(f.nome)) || fermate[0];
      if (predefinita) sel.partenza = predefinita;
    }
    impostaInput('partenza');
    impostaInput('destinazione');
  }

  /* ------------------------------------------------------------------ *
   * Calcolo zone e prezzo
   * ------------------------------------------------------------------ */
  /* ------------------------------------------------------------------ *
   * Rendering: pannello percorso
   * ------------------------------------------------------------------ */
  // Quanto pannello resta visibile nella posizione ridotta: due campi, la
  // riga di data/ora e il pulsante di ricerca.
  // PEEK mostra i due campi e la riga data/ora interi: con i controlli a 44px
  // servono 168 + qualche pixel di margine.
  const PEEK_VISIBILE = 174;
  let quandoAperto = false;
  let alternativeAperte = false;

  function quandoEtichetta() {
    const d = dataDaGiorno(routing.giorno);
    const oggi = routing.giorno === oggiISO();
    const giorno = oggi ? 'Oggi' : (d ? d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }) : routing.giorno);
    // "Adesso" implica già oggi: ripetere "Oggi" allunga l'etichetta senza dire nulla.
    if (routing.adesso) return routing.orario ? 'Adesso · ' + routing.orario : 'Adesso';
    return (routing.modo === 'arrivo' ? 'Arrivo entro ' : 'Partenza ') + giorno + ' ' + routing.orario;
  }

  function rigaCampoHTML(ruolo) {
    const f = sel[ruolo];
    const eti = ruolo === 'partenza' ? 'Partenza' : 'Destinazione';
    const vuoto = ruolo === 'partenza' ? 'Da dove parti?' : 'Dove vai?';
    return '<div class="campo-riga">' +
      '<span class="pallino ' + (ruolo === 'partenza' ? 'pallino-p' : 'pallino-d') + '" aria-hidden="true"></span>' +
      '<button type="button" class="campo" data-campo="' + ruolo + '">' +
      '<span class="eti">' + eti + '</span>' +
      '<span class="val' + (f ? '' : ' vuoto') + '" id="val-' + ruolo + '">' + esc(f ? f.nome : vuoto) + '</span>' +
      '</button></div>';
  }

  function pannelloQuandoHTML() {
    const arrivo = routing.modo === 'arrivo';
    return '<div class="quando-pannello">' +
      '<div class="segmento" role="group" aria-label="Tipo di orario">' +
      '<button type="button" data-azione="modo-partenza" class="' + (arrivo ? '' : 'attivo') + '" aria-pressed="' + (arrivo ? 'false' : 'true') + '">Parti alle</button>' +
      '<button type="button" data-azione="modo-arrivo" class="' + (arrivo ? 'attivo' : '') + '" aria-pressed="' + (arrivo ? 'true' : 'false') + '">Arriva entro</button>' +
      '</div>' +
      '<div class="quando-campi">' +
      '<input id="input-data" type="date" value="' + esc(routing.giorno) + '" aria-label="Giorno">' +
      '<input id="input-ora" type="time" step="300" value="' + esc(routing.orario) + '" aria-label="' + (arrivo ? 'Ora di arrivo' : 'Ora di partenza') + '">' +
      '</div>' +
      '<div class="camminata">' +
      '<span class="eti">A piedi</span>' +
      '<input id="input-camminata" type="range" min="3" max="25" step="1" value="' + camminata + '" aria-label="Minuti disposti a camminare">' +
      '<output id="valore-camminata">' + camminata + ' min</output>' +
      '</div>' +
      '<div style="display:flex;gap:8px">' +
      (arrivo
        ? '<button type="button" class="btn btn-tenue" style="flex:1" data-azione="tra-un-ora">Tra 1 ora</button>'
        : '<button type="button" class="btn btn-tenue" style="flex:1" data-azione="ora-adesso">Adesso</button>') +
      '</div></div>';
  }

  /* --- Preferiti ----------------------------------------------------- */
  // Casa e lavoro sono gli unici due posti che si ripetono ogni giorno: due
  // scorciatoie, non un elenco da gestire. Restano sul dispositivo.
  const PREFERITI = [
    { slot: 'casa', etichetta: 'Casa', icona: 'house', domanda: 'Dove è casa?' },
    { slot: 'lavoro', etichetta: 'Lavoro', icona: 'briefcase', domanda: 'Dove è il lavoro?' }
  ];
  let preferitoInCorso = null;

  function preferitiSalvati() {
    const salvati = leggiJSON(K_PREFERITI);
    return salvati && typeof salvati === 'object' ? salvati : {};
  }

  // Solo quelli ancora risolvibili: una fermata sparita dal dataset non deve
  // lasciare un pulsante che non porta da nessuna parte.
  function preferitiValidi() {
    const salvati = preferitiSalvati();
    return PREFERITI
      .map((voce) => ({ slot: voce.slot, etichetta: voce.etichetta, icona: voce.icona, luogo: luogoRipristinato(salvati[voce.slot]) }))
      .filter((voce) => voce.luogo && voce.luogo.lat != null);
  }

  function salvaPreferito(slot, luogo) {
    if (!PREFERITI.some((voce) => voce.slot === slot)) return false;
    const compatto = luogo ? luogoSalvato(luogo) : null;
    if (luogo && !compatto) {
      mostraToast('La posizione attuale cambia: scegli una fermata o un indirizzo');
      return false;
    }
    const salvati = preferitiSalvati();
    if (compatto) salvati[slot] = compatto;
    else delete salvati[slot];
    scrivi(K_PREFERITI, JSON.stringify(salvati));
    renderPreferiti();
    return true;
  }

  // Il menu mostra sempre lo stato vero: nessun preferito "fantasma" se il
  // posto è stato rimosso o non si risolve più.
  function renderPreferiti() {
    const riquadro = $('menu-preferiti');
    if (riquadro) {
      const validi = preferitiValidi();
      riquadro.innerHTML = PREFERITI.map((voce) => {
        const scelto = validi.find((v) => v.slot === voce.slot);
        const acceso = scelto && avvisoAttivo(voce.slot);
        return '<div class="menu-pref-riga">' +
          '<button type="button" class="menu-pref" data-azione="pref-scegli" data-slot="' + voce.slot + '">' +
          Icone.svg(voce.icona, 20) +
          '<span class="spazio">' + voce.etichetta + '</span>' +
          '<span class="nota' + (scelto ? '' : ' vuoto') + '">' +
          esc(scelto ? nomeBreve(scelto.luogo.nome) : 'Imposta') + '</span>' +
          '</button>' +
          (scelto
            ? '<button type="button" class="menu-pref-avviso' + (acceso ? ' acceso' : '') + '" data-azione="pref-avviso" data-slot="' +
              voce.slot + '" aria-pressed="' + (acceso ? 'true' : 'false') + '" aria-label="Avvisa 5 minuti prima del bus da ' +
              voce.etichetta + '">' + Icone.svg(acceso ? 'bell' : 'bell-off', 18) + '</button>' +
              '<button type="button" class="menu-pref-rimuovi" data-azione="pref-rimuovi" data-slot="' + voce.slot +
              '" aria-label="Rimuovi ' + voce.etichetta + '">' + ICONA_X + '</button>'
            : '') +
          '</div>';
      }).join('');
    }
    if (vistaAttiva === 'percorso' && !(sel.partenza && sel.destinazione)) renderPercorso();
  }

  /* --- Avvisi sul prossimo bus --------------------------------------- */
  // Notifica locale: non c'è un server, quindi parte solo mentre l'app è
  // aperta o in background recente. Con l'app chiusa del tutto servirebbe un
  // push con un backend, che qui non esiste.
  const AVVISO_MINUTI = 5;
  const AVVISO_INTERVALLO = 60000;
  let avvisiTimer = null;
  const avvisiInviati = new Set();

  function avvisiSalvati() {
    const salvati = leggiJSON(K_AVVISI);
    return salvati && typeof salvati === 'object' ? salvati : {};
  }

  function avvisoAttivo(slot) {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return false;
    return !!avvisiSalvati()[slot];
  }

  function scriviAvviso(slot, attivo) {
    const salvati = avvisiSalvati();
    if (attivo) salvati[slot] = true;
    else delete salvati[slot];
    scrivi(K_AVVISI, JSON.stringify(salvati));
  }

  async function mostraNotifica(titolo, corpo, fermataId) {
    const opzioni = {
      body: corpo,
      icon: './icons/icon-192.png',
      badge: './icons/icon-192.png',
      tag: 'muovi-bologna-avviso',
      renotify: true,
      data: { fermata: fermataId || '' }
    };
    try {
      const registrazione = await navigator.serviceWorker.ready;
      if (registrazione && registrazione.showNotification) {
        await registrazione.showNotification(titolo, opzioni);
        return true;
      }
    } catch (errore) { /* si prova con la notifica diretta */ }
    try {
      // Su Android new Notification() non è ammesso: resta un ripiego desktop.
      new Notification(titolo, opzioni);
      return true;
    } catch (errore) {
      return false;
    }
  }

  // Fermata da interrogare per un preferito: per un indirizzo vale la palina
  // più vicina, come per il tempo reale della scheda fermata.
  function fermataPerAvviso(luogo) {
    if (!luogo) return null;
    if (!eIndirizzo(luogo) && lineeDaInterrogare(luogo).length) return palinaConLinee(luogo);
    if (luogo.lat == null || luogo.lon == null) return null;
    return fermateVicine(luogo.lat, luogo.lon, 1)[0] || null;
  }

  async function controllaAvvisi() {
    const attivi = preferitiValidi().filter((voce) => avvisoAttivo(voce.slot));
    if (!attivi.length) return;
    const giorno = oggiISO();
    for (const voce of attivi) {
      const fermata = fermataPerAvviso(voce.luogo);
      if (!fermata) continue;
      const linea = lineeDaInterrogare(fermata)[0];
      if (!linea) continue;
      let arrivi = [];
      try {
        arrivi = parseHellobus(await queryHellobus(fermata.id, linea));
      } catch (errore) {
        continue;
      }
      const prossimo = arrivi
        .filter((a) => a.minuti != null && a.minuti >= 0 && a.minuti <= AVVISO_MINUTI)
        .sort((a, b) => a.minuti - b.minuti)[0];
      if (!prossimo) continue;
      const chiave = [voce.slot, prossimo.linea, prossimo.ora, giorno].join('|');
      if (avvisiInviati.has(chiave)) continue;
      avvisiInviati.add(chiave);
      const titolo = 'Bus ' + prossimo.linea + ' tra ' + prossimo.minuti + ' min';
      const corpo = voce.etichetta + ' · ' + nomeBreve(voce.luogo.nome) + ' · ' + prossimo.ora;
      await mostraNotifica(titolo, corpo, fermata.id);
    }
  }

  function avviaAvvisi() {
    if (avvisiTimer) return;
    avvisiTimer = setInterval(() => { controllaAvvisi(); }, AVVISO_INTERVALLO);
    controllaAvvisi();
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) controllaAvvisi();
    });
  }

  async function alternaAvviso(slot) {
    const voce = PREFERITI.find((p) => p.slot === slot);
    if (!voce) return;
    if (avvisoAttivo(slot)) {
      scriviAvviso(slot, false);
      renderPreferiti();
      mostraToast('Avvisi spenti per ' + voce.etichetta);
      return;
    }
    if (typeof Notification === 'undefined') {
      mostraToast('Questo browser non supporta le notifiche');
      return;
    }
    if (Notification.permission === 'denied') {
      mostraToast('Notifiche bloccate: riattivale dalle impostazioni del sito');
      return;
    }
    const permesso = Notification.permission === 'granted'
      ? 'granted' : await Notification.requestPermission();
    if (permesso !== 'granted') {
      mostraToast('Notifiche non attivate');
      return;
    }
    scriviAvviso(slot, true);
    renderPreferiti();
    avviaAvvisi();
    controllaAvvisi();
    mostraToast('Ti avviso 5 minuti prima del bus da ' + voce.etichetta +
      " (con l'app aperta o in background)");
  }

  function apriCercaPreferito(slot) {
    const voce = PREFERITI.find((p) => p.slot === slot);
    if (!voce) return;
    chiudiMenu();
    preferitoInCorso = slot;
    apriCerca('destinazione');
    const input = $('cerca-input');
    if (!input) return;
    input.value = '';
    input.placeholder = voce.domanda;
    aggiornaPulisci();
    apriSuggerimenti('destinazione', '');
  }

  // Azioni dei preferiti: le usano sia il pannello sia il menu, che hanno due
  // gestori diversi. Restituisce true quando l'azione è stata gestita qui.
  function azionePreferito(azione, pulsante) {
    if (azione === 'pref-vai') {
      const scelto = preferitiValidi().find((v) => v.slot === pulsante.getAttribute('data-slot'));
      if (scelto) selezionaFermata('destinazione', scelto.luogo);
      return true;
    }
    if (azione === 'pref-scegli') {
      apriCercaPreferito(pulsante.getAttribute('data-slot'));
      return true;
    }
    if (azione === 'pref-avviso') {
      alternaAvviso(pulsante.getAttribute('data-slot'));
      return true;
    }
    if (azione === 'pref-rimuovi') {
      const slot = pulsante.getAttribute('data-slot');
      scriviAvviso(slot, false);
      const voce = PREFERITI.find((p) => p.slot === slot);
      if (salvaPreferito(slot, null)) mostraToast((voce ? voce.etichetta : 'Preferito') + ' rimosso');
      return true;
    }
    if (azione === 'apri-preferiti') {
      apriMenu();
      const riquadro = $('menu-preferiti');
      if (riquadro) riquadro.scrollIntoView({ block: 'center' });
      return true;
    }
    return false;
  }

  // Scegliere una voce nella ricerca serve sia al percorso sia ai preferiti:
  // cambia solo cosa se ne fa.
  function scegliLuogo(ruolo, luogo) {
    if (!preferitoInCorso) {
      selezionaFermata(ruolo, luogo);
      return;
    }
    const slot = preferitoInCorso;
    preferitoInCorso = null;
    if (!salvaPreferito(slot, luogo)) return;
    chiudiOverlay();
    const voce = PREFERITI.find((p) => p.slot === slot);
    mostraToast((voce ? voce.etichetta : 'Preferito') + ' salvato');
  }

  // Stato vuoto con azioni: tre chip che riempiono la ricerca in un tocco.
  function bloccoVuotoHTML() {
    if (sel.partenza && sel.destinazione) return '';
    const preferiti = preferitiValidi();
    let html = '<div class="vuoto-block">';
    // Prima ciò che è tuo (casa, lavoro), poi le mete generiche.
    if (preferiti.length) {
      html += '<div class="pref-chips">' + preferiti.map((voce) =>
        '<button type="button" class="chip-pref" data-azione="pref-vai" data-slot="' + voce.slot + '">' +
        Icone.svg(voce.icona, 16) + '<span>' + voce.etichetta + ' · ' + esc(nomeBreve(voce.luogo.nome)) + '</span></button>'
      ).join('') + '</div>';
    } else {
      // Una riga sola, e sparisce appena ci sono i preferiti: serve a far
      // scoprire la funzione, non a occupare spazio per sempre.
      html += '<button type="button" class="pref-aggiungi" data-azione="apri-preferiti">Salva casa e lavoro</button>';
    }
    html += '</div>';
    return html;
  }

  // Onboarding: tre slide, una volta sola, con Salta sempre disponibile.
  const onboarding = { slide: 0 };

  function mostraOnboarding() {
    if (leggi(K_ONBOARDING) === '1') return;
    const schermo = $('onboarding');
    if (!schermo) return;
    onboarding.slide = 0;
    schermo.hidden = false;
    aggiornaOnboarding();
  }

  function aggiornaOnboarding() {
    const slide = document.querySelectorAll('.ob-slide');
    Array.prototype.forEach.call(slide, (el, indice) => { el.hidden = indice !== onboarding.slide; });
    const punti = document.querySelectorAll('.ob-punto');
    Array.prototype.forEach.call(punti, (el, indice) => el.classList.toggle('attivo', indice === onboarding.slide));
    const avanti = $('ob-avanti');
    if (avanti) avanti.textContent = onboarding.slide >= slide.length - 1 ? 'Inizia' : 'Avanti';
  }

  function chiudiOnboarding() {
    const schermo = $('onboarding');
    if (schermo) schermo.hidden = true;
    scrivi(K_ONBOARDING, '1');
  }

  /* ------------------------------------------------------------------ *
   * Tasto indietro del browser: chiude un livello invece di uscire
   * ------------------------------------------------------------------ */
  // Lo stato della storia può sopravvivere a un ricaricamento: il flag parte
  // da lì invece che sempre da false.
  let statoPercorsoInStoria = !!(window.history && history.state && history.state.muovi === 'percorso');

  function segnalaStoriaPercorso() {
    if (statoPercorsoInStoria || !window.history || !history.pushState) return;
    try {
      history.pushState({ muovi: 'percorso' }, '');
      statoPercorsoInStoria = true;
    } catch (errore) { /* Safari vecchio: si resta senza voce */ }
  }

  // La voce consumata dall'indietro non esiste più: senza riallineare il flag
  // il percorso successivo non aggiungeva la sua voce e il tasto indietro
  // usciva dall'app.
  function aggiornaVoceStoria() {
    statoPercorsoInStoria = !!(window.history && history.state && history.state.muovi === 'percorso');
  }

  // C'è ancora qualcosa che l'indietro può chiudere?
  function restaUnLivello() {
    if ($('onboarding') && !$('onboarding').hidden) return true;
    if (!$('cerca').hidden) return true;
    if ($('drawer').classList.contains('aperto')) return true;
    if (statoSheet === 'piena' || statoSheet === 'meta') return true;
    return !!(sel.destinazione || miniFermata);
  }

  function indietroBrowser() {
    try {
      indietroLivelli();
    } finally {
      aggiornaVoceStoria();
      // La voce consumata copriva un solo livello: se ne restano altri si
      // ricrea subito, così il prossimo indietro chiude un altro livello
      // invece di far uscire dall'app.
      if (!statoPercorsoInStoria && restaUnLivello()) segnalaStoriaPercorso();
    }
  }

  // Un livello per volta: overlay, menu, dettaglio, metà, poi il percorso.
  function indietroLivelli() {
    if ($('onboarding') && !$('onboarding').hidden) { chiudiOnboarding(); return; }
    if (!$('cerca').hidden) { chiudiOverlay(); return; }
    if ($('drawer').classList.contains('aperto')) { chiudiMenu(); return; }
    if (statoSheet === 'piena') { impostaSheet('meta'); return; }
    if (statoSheet === 'meta' && (sel.partenza || sel.destinazione)) { impostaSheet('peek'); return; }
    if (sel.destinazione) { azzeraNavigazione(); return; }
    if (miniFermata) chiudiMini();
  }

  // Unica sorgente del pannello: campi, data/ora e risultato.
  function renderPercorso() {
    const vista = $('vista-percorso');
    if (!vista) return;
    const tratta = !!(sel.partenza && sel.destinazione);
    vista.classList.toggle('con-percorso', tratta);
    // Una sola superficie: partenza, destinazione e quando nella stessa
    // scheda. La riga del quando separata aggiungeva un blocco e uno stacco
    // inutili tra i campi e l'orario.
    vista.innerHTML =
      '<div class="campi">' + rigaCampoHTML('partenza') + rigaCampoHTML('destinazione') +
      '<div class="campo-riga campo-quando">' +
      '<button type="button" class="quando-btn" id="btn-quando" aria-expanded="' + (quandoAperto ? 'true' : 'false') + '">' +
      ICONA_OROLOGIO + '<span>' + esc(quandoEtichetta()) + '</span>' + ICONA_GIU + '</button>' +
      (sel.partenza && sel.destinazione
        ? '<button type="button" class="icona" data-azione="inverti" aria-label="Inverti partenza e destinazione">' + ICONA_SCAMBIA + '</button>'
        : '') +
      '</div>' +
      '</div>' +
      (quandoAperto ? pannelloQuandoHTML() : '') +
      (tratta ? '' : bloccoVuotoHTML()) +
      // Niente pulsante "Cerca percorso" senza destinazione: sarebbe un vicolo
      // cieco, e copriva le fermate vicine che sono il vero punto di partenza.
      '<div id="vista-risultato"></div>';
    collegaCampi();
    disegnaPercorso();
    // La riga del quando sta dentro la scheda: se il contenuto cambia mentre il
    // pannello è ridotto, il PEEK va rimisurato o taglia l'ultima riga.
    if (statoSheet === 'peek' && !trascinando) {
      requestAnimationFrame(() => applicaTrasformazione(traslazionePer('peek'), false));
    }
  }

  function collegaCampi() {
    const quando = $('btn-quando');
    if (quando) quando.addEventListener('click', () => { quandoAperto = !quandoAperto; renderPercorso(); });
    const inputOra = $('input-ora');
    if (inputOra) {
      inputOra.addEventListener('change', () => {
        if (!inputOra.isConnected) return;
        aggiornaQuando(routing.giorno, inputOra.value, false);
      });
    }
    const inputData = $('input-data');
    if (inputData) {
      inputData.min = oggiISO();
      inputData.addEventListener('change', () => {
        if (!inputData.isConnected) return;
        aggiornaQuando(inputData.value, routing.orario, false);
      });
    }
    // Quanto si è disposti a camminare: cambia il raggio di ricerca a piedi.
    const inputCamminata = $('input-camminata');
    if (inputCamminata) {
      const valore = $('valore-camminata');
      inputCamminata.addEventListener('input', () => {
        if (valore) valore.textContent = inputCamminata.value + ' min';
      });
      inputCamminata.addEventListener('change', () => {
        if (!inputCamminata.isConnected) return;
        const scelto = parseInt(inputCamminata.value, 10);
        camminata = Math.min(CAMMINATA_MAX, Math.max(CAMMINATA_MIN, isFinite(scelto) ? scelto : CAMMINATA_DEFAULT));
        scrivi(K_CAMMINATA, String(camminata));
        preparaCammini(true);
        routing.chiave = null;
        calcolaPercorso();
      });
    }
  }

  function totaleMinuti(e) {
    const uscita = Math.max(0, e.partenza - (e.camminoIniziale || 0));
    const arrivo = e.arrivo + (e.camminoFinale || 0);
    return Math.max(1, Math.round((arrivo - uscita) / 60));
  }

  // Sotto i 400 m il pianificatore usa solo il cammino: non serve un biglietto.
  function trattaAPiedi() {
    return !!(sel.partenza && sel.destinazione &&
      sel.partenza.lat != null && sel.partenza.lon != null &&
      sel.destinazione.lat != null && sel.destinazione.lon != null &&
      distanzaMetri(sel.partenza, sel.destinazione) < 400);
  }

  // Il prezzo dipende dal mezzo: se l'itinerario usa un treno vale la tariffa
  // regionale a km, altrimenti quella a zone.
  function trenoNellItinerario() {
    const scelta = (routing.opzioni && routing.opzioni.length)
      ? (routing.opzioni[routing.aperto >= 0 ? routing.aperto : 0] || routing.esito)
      : routing.esito;
    if (scelta && Array.isArray(scelta.tappe) && scelta.tappe.length) {
      const tappaTreno = scelta.tappe.filter((tappa) => tappa.tipo === 1 || tappa.tipo === 2)[0];
      return tappaTreno ? { treno: true, fer: !!tappaTreno.fer } : { treno: false, fer: false };
    }
    const fermate = [sel.partenza, sel.destinazione].filter(Boolean);
    return { treno: fermate.some((f) => f.tipo === 'treno'), fer: false };
  }

  function tariffaCorrente() {
    if (!sel.partenza || !sel.destinazione) return null;
    return Tariffe.calcola(sel.partenza, sel.destinazione, abbonamento, trenoNellItinerario());
  }

  function lineeBadge(e) {
    return (e.tappe || []).map((tappa) => {
      const treno = tappa.tipo === 1 || tappa.tipo === 2;
      const stile = !treno && tappa.colore
        ? ' style="background:' + esc(tappa.colore) + ';color:' + esc(Utilita.testoSuColore(tappa.colore, tappa.coloreTesto)) + '"'
        : '';
      return '<span class="linea' + (treno ? ' treno' : '') + '"' + stile + '>' + esc(tappa.linea) + '</span>';
    }).join('');
  }

  function htmlRiepilogo(r) {
    if (routing.stato !== 'ok' || !routing.esito) return '';
    const e = routing.esito;
    const prezzo = r && r.prezzo != null ? (r.prezzo === 0 ? 'Incluso' : euro(r.prezzo)) : '';
    const tappa = e.tappe && e.tappe[0];
    // L'orario di arrivo è il dato che si guarda per primo dopo la durata.
    const arrivo = e.arrivo + (e.camminoFinale || 0);
    let meta = 'Arrivo ' + hhmm(arrivo) + ' · ' + (tappa ? 'Linea ' + tappa.linea : 'A piedi');
    if (tappa) meta += ' · ' + tappa.fermate + (tappa.fermate === 1 ? ' fermata' : ' fermate');
    if (e.cambi) meta += ' · ' + (e.cambi === 1 ? '1 cambio' : e.cambi + ' cambi');
    const piedi = Math.round(((e.camminoIniziale || 0) + (e.camminoFinale || 0)) / 60);
    if (piedi >= 1) meta += ' · a piedi ' + piedi + ' min';
    // Abbonamento: una spunta accanto al prezzo, non un altro chip in alto.
    const spunta = prezzo === 'Incluso'
      ? '<span class="spunta-abb" role="img" aria-label="Coperto dall\'abbonamento urbano">' +
        '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m20 6-11 11-5-5"/></svg></span>'
      : '';
    return '<div class="riepilogo">' +
      // Con i chip del criterio già visibili il badge ripeterebbe la stessa
      // informazione: si mostra solo quando i chip non ci sono.
      '<div class="riep-titolo">' + totaleMinuti(e) + ' min' + (prezzo ? ' · ' + esc(prezzo) + spunta : '') + (htmlCriteri() ? '' : htmlBadgePiano()) + '</div>' +
      htmlCriteri() +
      '<div class="riep-meta">' + esc(meta) + '</div>' +
      htmlSpiegazione() +
      htmlSuggerimenti() +
      '<div class="riep-azioni">' +
      '<button type="button" class="btn btn-primario" data-azione="avvia-navigazione">Avvia</button>' +
      '<button type="button" class="btn btn-tenue" data-azione="dettagli">Dettagli</button>' +
      '</div></div>';
  }

  function htmlAlternative() {
    const opzioni = routing.opzioni || [];
    if (opzioni.length < 2 && !routing.opzionePiedi) return '';
    const scelto = routing.aperto >= 0 ? routing.aperto : 0;
    const righe = opzioni.map((e, indice) => {
      const uscita = Math.max(0, e.partenza - (e.camminoIniziale || 0));
      const arrivo = e.arrivo + (e.camminoFinale || 0);
      const piedi = Math.round(((e.camminoIniziale || 0) + (e.camminoFinale || 0)) / 60);
      const meta = totaleMinuti(e) + ' min · ' +
        (e.cambi === 0 ? 'diretto' : e.cambi === 1 ? '1 cambio' : e.cambi + ' cambi') +
        (piedi ? ' · a piedi ' + piedi + ' min' : '');
      return '<button type="button" class="opzione-riga" data-opzione="' + indice + '" aria-current="' + (indice === scelto ? 'true' : 'false') + '">' +
        '<span class="testo"><span class="orari">' + hhmm(uscita) + ' → ' + hhmm(arrivo) + '</span>' +
        '<span class="meta">' + esc(meta) + '</span></span>' +
        '<span class="linee">' + lineeBadge(e) + '</span></button>';
    }).join('');
    const aperte = alternativeAperte || statoSheet === 'piena';
    const altre = Math.max(1, opzioni.length - 1 + (routing.opzionePiedi ? 1 : 0));
    return '<button type="button" class="altre" data-azione="altre" aria-expanded="' + (aperte ? 'true' : 'false') + '">' +
      '<span>Altre ' + altre + ' soluzioni</span>' + ICONA_GIU + '</button>' +
      '<div class="opzioni"' + (aperte ? '' : ' hidden') + '>' + righe + htmlPiediAlternativa() + '</div>';
  }

  // Alternativa a piedi fino a 2 km: una riga nella lista che c'è già, non una
  // scheda nuova. Si sceglie come le altre proposte.
  function htmlPiediAlternativa() {
    const offerta = routing.opzionePiedi;
    if (!offerta) return '';
    return '<button type="button" class="opzione-riga" data-opzione="piedi" aria-current="' +
      (routing.stato === 'piedi' ? 'true' : 'false') + '">' +
      '<span class="testo"><span class="orari">A piedi · ' + offerta.minuti + ' min</span>' +
      '<span class="meta">' + offerta.metri + ' m, senza cambi</span></span>' +
      '<span class="linee"></span></button>';
  }

  function mostraPiedi() {
    const offerta = routing.opzionePiedi;
    if (!offerta || !sel.partenza || !sel.destinazione) return;
    if (sel.partenza.lat == null || sel.destinazione.lat == null) return;
    routing.stato = 'piedi';
    routing.piedi = {
      metri: offerta.metri,
      minuti: offerta.minuti,
      chiave: Piedi.chiave(
        [sel.partenza.lon, sel.partenza.lat],
        [sel.destinazione.lon, sel.destinazione.lat]
      )
    };
    disegnaPercorso();
  }

  // Consigli sul biglietto: solo fatti che l'app conosce davvero (zone, mezzo,
  // listino). Meglio nessun consiglio che un risparmio inventato.
  function consigliBiglietto(r) {
    const consigli = [];
    if (!r || r.prezzo == null || r.prezzo === 0) return consigli;
    const p = sel.partenza;
    const d = sel.destinazione;
    const urbane = !!(p && d && Tariffe.isZonaUrbana(p.zona) && Tariffe.isZonaUrbana(d.zona));
    if (urbane) {
      consigli.push('Tratta tutta in area urbana: <b>l\'abbonamento urbano</b> (zone 500–509) la copre.');
    }
    if (trenoNellItinerario().treno) {
      consigli.push('Sul treno il prezzo segue i chilometri (tariffa regionale 2ª classe), non le zone.');
    } else if (!urbane) {
      consigli.push('Fuori dalle zone 500–509 il biglietto urbano non basta: serve l\'integrazione.');
    }
    return consigli.slice(0, 2);
  }

  function bigliettoHTML(r) {
    if (!r) return '';
    const prezzo = r.prezzo === null ? '—' : (r.prezzo === 0 ? 'Incluso' : euro(r.prezzo));
    const nota = r.prezzo === 0 ? 'Nessun costo aggiuntivo' : r.prezzoNota;
    const consigli = consigliBiglietto(r);
    return '<details class="biglietto">' +
      '<summary><span class="b-prezzo">' + esc(prezzo) + '</span><span class="b-nota">' + esc(nota) + '</span></summary>' +
      '<div class="b-corpo">' +
      '<span class="b-stato">' + esc(r.titolo) + '</span>' +
      (r.avviso ? '<p>' + esc(r.avviso) + '</p>' : '') +
      '<div class="riga b-riga"><span class="etichetta">Ho l\'abbonamento urbano' +
      '<button type="button" class="btn-info" data-azione="spiega-abbonamento" aria-expanded="false"' +
      ' aria-label="Cosa copre l\'abbonamento urbano">i</button></span>' +
      '<span class="interruttore"><input type="checkbox" id="check-abbonamento"' + (abbonamento ? ' checked' : '') +
      ' aria-label="Ho l\'abbonamento urbano"><span class="binario"></span></span></div>' +
      '<p class="b-spiega" id="spiega-abbonamento" hidden>L\'abbonamento urbano copre la zona 500 (Bologna città) e le zone neutre 501–509. Per uscire servono le integrazioni extraurbane.</p>' +
      (consigli.length
        ? '<div><p class="micro" style="margin:0 0 4px">Forse ti conviene</p>' +
          consigli.map((testo) => '<p class="b-conviene">' + testo + '</p>').join('') + '</div>'
        : '') +
      '<a href="' + URL_UFFICIALE + '" target="_blank" rel="noopener">Verifica sul calcolatore TPER</a>' +
      '</div></details>';
  }

  function htmlDettaglio(r) {
    const e = routing.esito;
    if (routing.stato !== 'ok' || !e) return '';
    return '<div class="dettaglio">' +
      rigaCriterioHTML() +
      '<h2 class="sez">Viaggio</h2>' +
      VistaPercorso.dettaglio(e, etichettaFermata) +
      '<div class="live-percorso" id="live-percorso" hidden></div>' +
      bigliettoHTML(r) +
      '<p class="micro">Orari programmati; il primo bus mostra il passaggio reale quando c\'è.</p>' +
      '</div>';
  }

  function htmlStatoPercorso() {
    if (routing.stato === 'caricamento' || routing.stato === 'idle') {
      return '<div class="schema" aria-busy="true"><span></span><span></span><span></span></div>';
    }
    if (routing.stato === 'errore') {
      // Una riga, non un banner: il percorso non c'è, ma l'app resta usabile.
      return '<div class="box">Dati non aggiornati · ' +
        '<button type="button" class="link" data-azione="riprova-percorso" style="min-height:0;padding:0">riprova</button>' +
        (routing.errore ? '<span class="micro" style="margin:6px 0 0">' + esc(routing.errore) + '</span>' : '') + '</div>';
    }
    if (routing.stato === 'piedi') {
      return '<div class="box">Ci arrivi a piedi: ' + routing.piedi.metri + ' m, circa ' + routing.piedi.minuti + ' min.' +
        (routing.opzioni && routing.opzioni.length
          ? '<div style="margin-top:10px"><button type="button" class="btn btn-tenue" data-azione="torna-bus">Mostra il bus</button></div>'
          : '') + '</div>';
    }
    if (routing.stato === 'messaggio') {
      const codice = routing.esito && routing.esito.errore;
      const testo = codice === 'senza-orari'
        ? 'Nessuna fermata con orari entro ' + camminata + ' min a piedi. Prova ad aumentare i minuti a piedi.'
        : 'Percorso non disponibile per queste fermate.';
      return '<div class="box">' + esc(testo) + '</div>';
    }
    if (routing.stato === 'nessuno') {
      const testo = routing.modo === 'arrivo'
        ? 'Nessun viaggio arriva entro le ' + esc(routing.orario) + '.'
        : 'Nessun viaggio a quest\'ora.';
      return '<div class="box">' + esc(testo) +
        '<div style="margin-top:10px"><button type="button" class="btn btn-tenue" data-azione="prova-domani">Prova domani alle 08:00</button></div></div>';
    }
    if (routing.stato === 'ok') {
      return htmlAlternative() + htmlDettaglio(tariffaCorrente());
    }
    return '';
  }

  function listaViciniHTML() {
    let elenco;
    if (sel.partenza && sel.partenza.lat != null) {
      elenco = senzaDoppioni(fermateVicine(sel.partenza.lat, sel.partenza.lon, 10, sel.partenza.id)
        .filter((f) => f.nome !== sel.partenza.nome)).slice(0, 6);
    } else {
      elenco = posizioneUtente
        ? senzaDoppioni(fermateVicine(posizioneUtente.lat, posizioneUtente.lon, 8)).slice(0, 6)
        : fermatePrincipali();
    }
    if (!elenco.length) return '';
    const titolo = sel.partenza && sel.partenza.lat != null ? 'Vicine a ' + nomeBreve(sel.partenza.nome) : 'Fermate vicine';
    const nomi = nomiCompatti(elenco);
    return '<div class="gruppo">' + esc(titolo) + '</div>' +
      elenco.map((f) => voceHTML(f, 'destinazione', '', false, nomi.get(f.id))).join('');
  }

  // Il pannello si ridisegna quando cambia la tariffa (abbonamento) o la scelta.
  function aggiornaCardBiglietto() {
    const card = document.querySelector('.biglietto');
    if (!card) return;
    const r = tariffaCorrente();
    if (!r) return;
    const prezzo = r.prezzo === null ? '—' : (r.prezzo === 0 ? 'Incluso' : euro(r.prezzo));
    const nota = card.querySelector('.b-nota');
    const testa = card.querySelector('.b-prezzo');
    if (testa) testa.textContent = prezzo;
    if (nota) nota.textContent = r.prezzo === 0 ? 'Nessun costo aggiuntivo' : r.prezzoNota;
  }

  function collegaRisultato() {
    const check = $('check-abbonamento');
    if (check) {
      check.addEventListener('change', () => {
        impostaAbbonamento(check.checked);
        sincronizzaMenu();
        renderPercorso();
      });
    }
  }

  // La barra superiore è ridotta a una freccia quando c'è un percorso.
  function aggiornaBarra() {
    const attivo = !!(sel.partenza && sel.destinazione) || vistaAttiva === 'orari';
    const barra = $('barra');
    if (!barra) return;
    barra.classList.toggle('percorso', attivo);
    const indietro = $('btn-indietro');
    const menu = $('btn-menu');
    if (indietro) indietro.hidden = !attivo;
    if (menu) menu.hidden = attivo;
    const inquadra = $('btn-inquadra');
    if (inquadra) inquadra.hidden = !(attivo && routing.stato === 'ok');
    // Il titolo si compone solo con entrambi i capi scelti: aprendo gli orari
    // di una fermata senza percorso il vecchio codice leggeva null.nome.
    document.title = (sel.partenza && sel.destinazione)
      ? nomeBreve(sel.partenza.nome) + ' → ' + nomeBreve(sel.destinazione.nome) + ' · Muovi Bologna'
      : 'Muovi Bologna';
    const piede = $('drawer-aggiornato');
    if (piede) {
      const [anno, mese, giorno] = String(aggiornato || '').split('-');
      piede.textContent = anno ? 'Dati aggiornati al ' + giorno + '/' + mese + '/' + anno : 'Dati locali';
    }
    aggiornaVisibilitaFermate();
  }

  /* Mini-card della fermata: orari e impostazione come partenza o arrivo. */
  function apriMini(f) {
    if (!f) return;
    miniFermata = f;
    const box = $('mini-fermata');
    if (!box) return;
    $('mini-nome').textContent = f.nome;
    const linee = lineaDi(f).slice(0, 4);
    $('mini-meta').textContent = (eIndirizzo(f) ? 'Indirizzo' : 'Palina ' + f.id) +
      ' · zona ' + f.zona + (linee.length ? ' · ' + linee.join(' · ') : '');
    box.hidden = false;
    // La mini-card occupa il bordo inferiore: i comandi mappa si tolgono.
    const comandi = $('mappa-comandi');
    if (comandi) comandi.hidden = true;
  }

  function chiudiMini() {
    miniFermata = null;
    const box = $('mini-fermata');
    if (box) box.hidden = true;
    const comandi = $('mappa-comandi');
    if (comandi) comandi.hidden = false;
  }

  function apriOrari(f) {
    if (!f) return;
    chiudiMini();
    live.fermata = f;
    live.stopId = null;
    live.items = [];
    live.ts = 0;
    live.stato = 'idle';
    live.avviso = '';
    live.aperto = -1;
    live.avvisa = null;
    // Gli orari programmati arrivano dal GTFS: se non sono ancora in memoria
    // si caricano adesso e la vista si ridisegna da sola.
    if (typeof TPERRouting !== 'undefined' && TPERRouting.carica &&
        !(typeof TPERRouting.disponibile === 'function' && TPERRouting.disponibile())) {
      TPERRouting.carica(URL_ORARI_GZ, URL_ORARI).then(() => {
        if (vistaAttiva === 'orari' && fermataLive() === f) renderLive();
      }).catch(() => { /* resta il tempo reale */ });
    }
    mostraVista('orari');
    impostaSheet('piena');
    caricaLive(true);
  }
  /* ------------------------------------------------------------------ *
   * Percorso con gli orari programmati (GTFS TPER)
   * ------------------------------------------------------------------ */
  const URL_ORARI_GZ = './data/orari.json.gz';
  const URL_ORARI = './data/orari.json';
  const URL_TRACC_GZ = './data/tracciati.json.gz';
  const URL_TRACC = './data/tracciati.json';
  // Giorno e ora scelti sopravvivono al ricaricamento: senza, ogni apertura
  // riparte da "adesso" (e la domenica finisce su "nessun collegamento").

  // Una data vecchia non serve più: si riparte da oggi invece di riaprire su un
  // giorno passato con orari che non interessano.
  const GIORNI_RICORDATI = 7;

  // Il formato non basta: "2026-99-99" o "25:70" hanno la forma giusta ma non
  // esistono, quindi si verifica che la data torni indietro identica.
  function dataDaGiorno(valore) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valore || '');
    if (!m) return null;
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    const valida = d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3];
    return valida ? d : null;
  }


  function orarioValido(valore) {
    const m = /^(\d{2}):(\d{2})$/.exec(valore || '');
    return !!m && +m[1] < 24 && +m[2] < 60;
  }

  function leggiQuando() {
    const salvato = leggiJSON(K_QUANDO) || {};
    const data = dataDaGiorno(salvato.giorno);
    // Confronto per giorni di calendario, non per ore trascorse: altrimenti
    // "7 giorni fa" verrebbe scartato già la sera stessa.
    const mezzanotte = new Date();
    mezzanotte.setHours(0, 0, 0, 0);
    // Le date future restano (si può pianificare in anticipo); quelle più
    // vecchie di una settimana vengono lasciate perdere.
    // Arrotondato: nei giorni di cambio ora legale la differenza non è un
    // multiplo esatto di 24 ore.
    const recente = data && Math.round((mezzanotte - data) / 86400000) <= GIORNI_RICORDATI;
    return {
      giorno: recente ? salvato.giorno : '',
      orario: orarioValido(salvato.orario) ? salvato.orario : '',
      modo: salvato.modo === 'arrivo' ? 'arrivo' : 'partenza',
      adesso: typeof salvato.adesso === 'boolean'
        ? salvato.adesso
        : !orarioValido(salvato.orario),
      criterio: criterioValido(salvato.criterio)
    };
  }

  function salvaQuando() {
    scrivi(K_QUANDO, JSON.stringify({
      giorno: routing.giorno || '',
      orario: routing.orario || '',
      modo: routing.modo,
      adesso: routing.adesso,
      criterio: routing.criterio
    }));
  }

  const routing = {
    stato: 'idle', esito: null, errore: null, chiave: null, richiesta: 0, piedi: null,
    opzioni: [], aperto: -1, scadenza: null,
    criterio: 'veloce', opzioniVeloce: [], opzioniOttimizzato: [], confronto: null,
    ...leggiQuando()
  };

  function oraAdesso() {
    const d = new Date();
    return hhmm(d.getHours() * 3600 + d.getMinutes() * 60);
  }

  function isoDi(d) {
    return d.getFullYear() + '-' + due(d.getMonth() + 1) + '-' + due(d.getDate());
  }

  function oggiISO() { return isoDi(new Date()); }

  // Prima di disegnare o calcolare, data e ora devono avere un valore. In
  // modalità "adesso" l'ora segue il tempo reale a ogni ridisegno.
  function assicuraQuando() {
    if (!routing.giorno) routing.giorno = oggiISO();
    if (routing.adesso) {
      const ora = oraAdesso();
      if (ora !== routing.orario) {
        routing.orario = ora;
        routing.chiave = null;
        const campo = $('input-ora');
        if (campo) campo.value = ora;
      }
    }
    if (!routing.orario) routing.orario = oraAdesso();
  }

  // Unico punto di modifica di giorno/ora: stato, campi visibili, cache del
  // risultato e ricalcolo. Prima era ripetuto in quattro gestori diversi.
  function aggiornaQuando(giorno, orario, adesso) {
    routing.giorno = giorno || oggiISO();
    routing.orario = orario || oraAdesso();
    routing.adesso = adesso === true;
    routing.chiave = null;
    salvaQuando();
    const campoData = $('input-data');
    const campoOra = $('input-ora');
    if (campoData) campoData.value = routing.giorno;
    if (campoOra) campoOra.value = routing.orario;
    calcolaPercorso();
  }

  // Cambio tra "parti alle" e "arriva entro": in arrivo l'orario diventa una
  // scadenza e, se prima seguiva l'adesso, si parte da un'ora sensata.
  function impostaModo(modo) {
    if (modo === routing.modo) return;
    routing.modo = modo;
    routing.chiave = null;
    if (modo === 'arrivo') {
      // Se l'ora salvata era una partenza ormai passata non ha senso usarla
      // come scadenza: si propone tra un'ora, arrotondata ai 5 minuti.
      const base = dataDaGiornoEOra(routing.giorno, routing.orario);
      if (routing.adesso || !routing.orario || base.getTime() <= Date.now() + 5 * 60000) {
        const d = new Date(Date.now() + 60 * 60000);
        d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5, 0, 0);
        routing.giorno = isoDi(d);
        routing.orario = due(d.getHours()) + ':' + due(d.getMinutes());
        routing.adesso = false;
      }
    } else if (!routing.orario) {
      routing.orario = oraAdesso();
      routing.adesso = true;
    }
    salvaQuando();
    disegnaPercorso();
    calcolaPercorso();
  }

  function secondiDelGiorno(d) {
    return d.getHours() * 3600 + d.getMinutes() * 60;
  }

  // Firma del percorso: linee usate e orari di partenza. Con i soli modi due
  // strade diverse risultavano uguali; con le sole linee due corse della stessa
  // linea a qualche minuto di distanza collassavano in una.
  function firmaLinee(e) {
    return (e.tappe || []).map((tappa) => tappa.linea).join('>');
  }

  function firmaPercorso(e) {
    return firmaLinee(e) + '#' + (e.tappe || []).map((tappa) => tappa.partenza).join('>');
  }

  /**
   * Alternative da mostrare: una per percorso, ordinate per arrivo reale a
   * destinazione. In modalità "arriva entro" vince chi arriva più tardi ma in
   * tempo, perché con una scadenza è quello che serve.
   */
  function selezionaEsiti(esiti, arrivo) {
    const perPercorso = new Map();
    esiti.forEach((esito) => {
      const chiave = firmaPercorso(esito);
      const prima = perPercorso.get(chiave);
      if (!prima) { perPercorso.set(chiave, esito); return; }
      let migliore;
      if (esito.arrivoDestinazione !== prima.arrivoDestinazione) {
        migliore = arrivo
          ? esito.arrivoDestinazione > prima.arrivoDestinazione
          : esito.arrivoDestinazione < prima.arrivoDestinazione;
      } else {
        // Stesso arrivo: meglio uscire più tardi, si aspetta meno alla fermata.
        migliore = esito.partenza > prima.partenza;
      }
      if (migliore) perPercorso.set(chiave, esito);
    });
    const ordinati = Array.from(perPercorso.values());
    ordinati.sort((x, y) => (arrivo
      ? y.arrivoDestinazione - x.arrivoDestinazione
      : x.arrivoDestinazione - y.arrivoDestinazione));
    // Prima una proposta per ogni sequenza di linee (la diversità che interessa
    // davvero), poi le varianti di orario della stessa linea.
    const scelti = [];
    const perLinee = new Set();
    ordinati.forEach((esito) => {
      const linee = firmaLinee(esito);
      if (perLinee.has(linee)) return;
      perLinee.add(linee);
      scelti.push(esito);
    });
    // Poi al massimo una variante di orario per sequenza: cinque copie della
    // stessa linea a dodici minuti di distanza non sono alternative.
    const perSequenza = new Map();
    scelti.forEach((esito) => perSequenza.set(firmaLinee(esito), 1));
    ordinati.forEach((esito) => {
      if (scelti.length >= 6 || scelti.indexOf(esito) >= 0) return;
      const linea = firmaLinee(esito);
      const quante = perSequenza.get(linea) || 0;
      if (quante >= 2) return;
      perSequenza.set(linea, quante + 1);
      scelti.push(esito);
    });
    return scelti.slice(0, 6);
  }

  // Finestra continua: si cerca ogni minuto su un'ora e mezza, non solo in
  // quattro istanti. Con gli offset fissi una corsa che parte al minuto 7 non
  // veniva mai vista e il percorso “migliore” era solo il primo trovato.
  const FINESTRA_SECONDI = 90 * 60;
  const PASSO_SECONDI = 60;
  const PROPOSTE_PRIMA_DI_FERMARSI = 4;
  const ATTESA_MAX = 3600;   // secondi: oltre un'ora di attesa la proposta non serve

  // Cedere il controllo al browser solo a pagina visibile: in una scheda in
  // background i timer sono rallentati a circa un secondo e un ciclo di novanta
  // giri resterebbe appeso per minuti. Nascosta, la ricerca fila via di seguito.
  function respira() {
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return null;
    return new Promise((risolvi) => setTimeout(risolvi, 0));
  }

  // A piedi fino a 2 km è un'alternativa vera, non solo il caso sotto i 400 m:
  // si calcola con OSRM quando la geometria è in cache e si confronta col bus.
  const PIEDI_ALTERNATIVA_MAX = 2000;

  function opzionePiedi() {
    const p = sel.partenza;
    const d = sel.destinazione;
    if (!p || !d || p.lat == null || p.lon == null || d.lat == null || d.lon == null) return null;
    const aria = distanzaMetri(p, d);
    if (!(aria >= 400 && aria <= PIEDI_ALTERNATIVA_MAX)) return null;
    const secondi = camminoReale([p.lon, p.lat], [d.lon, d.lat], aria);
    return { metri: Math.round(aria), secondi: secondi, minuti: Math.max(1, Math.round(secondi / 60)) };
  }

  // Il motore restituisce il viaggio che arriva prima a una data ora. Per avere
  // alternative come su Google Maps non basta spostare la partenza di qualche
  // minuto (uscivano quattro varianti della stessa linea): si ricalcola
  // vietando a turno la linea principale, così compare un'altra strada.
  async function calcolaOpzioni(da, a, base) {
    const arrivo = routing.modo === 'arrivo';
    // La scadenza si confronta come istante assoluto: dopo mezzanotte i
    // secondi del giorno ripartono da zero, mentre le corse serali hanno
    // orari oltre 86400 (es. 00:39 = 88740).
    const limite = arrivo ? base.getTime() : null;
    routing.scadenza = arrivo ? secondiDelGiorno(base) : null;
    const esiti = [];
    let errore = null;

    function calcola(quando, vietate) {
      return TPERRouting.calcola(da, a, quando, {
        maxCambi: 3,
        vietate: vietate || [],
        camminoMax: camminata * 60,
        criterio: routing.criterio
      });
    }

    // Tentativi 0/1/2/3 cambi: il diretto si prova sempre per primo, così non
    // può risultare “migliore” un tre-cambi solo perché è l'unico cercato. Se
    // il diretto non c'è si confrontano uno e tre cambi e vince chi arriva
    // prima: cercare solo il primo cambio trovato vuol dire accettare un
    // itinerario più lento senza saperlo.
    function calcolaConCambi(quando) {
      const comuni = { camminoMax: camminata * 60, criterio: routing.criterio };
      const prova = (cambi) => {
        const esito = TPERRouting.calcola(da, a, quando, Object.assign({ maxCambi: cambi }, comuni));
        if (esito && esito.errore) { errore = errore || esito; return null; }
        return esito || null;
      };
      const diretto = prova(0);
      if (diretto) return diretto;
      const uno = prova(1);
      const tre = prova(3);
      if (uno && tre) return tre.arrivo < uno.arrivo ? tre : uno;
      if (uno || tre) return uno || tre;
      return prova(2);
    }

    function aggiungi(esito, quando) {
      if (!esito) return;
      if (esito.errore) { errore = errore || esito; return; }
      // Arrivo reale a destinazione: quello del bus più il tratto a piedi
      // finale (una stazione o un indirizzo non sono la fermata del bus).
      const arrivoDestinazione = quando.getTime() +
        (esito.arrivo - esito.richiesta) * 1000 +
        (esito.camminoFinale || 0) * 1000;
      if (arrivo && arrivoDestinazione > limite) return;
      // L'attesa alla fermata non è viaggio: un bus che parte nove ore dopo
      // l'ora chiesta non è una soluzione da proporre.
      const primaCorsa = (esito.tappe[0] || {}).partenza;
      if (primaCorsa != null) {
        const attesa = primaCorsa - (esito.camminoIniziale || 0) - esito.richiesta;
        if (attesa > ATTESA_MAX) return;
      }
      // Il tempo passato ad aspettare che arrivi il minuto giusto è tempo perso
      // dall'utente: senza contarlo, "veloce" premia chi parte mezz'ora dopo
      // solo perché il bus è già lì.
      const rimandato = Math.max(0, Math.round((quando.getTime() - base.getTime()) / 1000));
      if (rimandato) {
        // confronta() calcola e memorizza esito.punteggio: dopo si può sommare.
        if (typeof TPERRouting.confronta === 'function') TPERRouting.confronta([esito], routing.criterio);
        const misure = esito.punteggio;
        if (misure) {
          misure.tempoTotale += rimandato;
          misure.costoVeloce += rimandato;
          misure.costoOttimizzato += rimandato;
        }
      }
      esito.margine = arrivo ? Math.round((limite - arrivoDestinazione) / 1000) : null;
      esito.arrivoDestinazione = arrivoDestinazione;
      esito.quandoRichiesta = quando;
      esiti.push(esito);
    }

    // In modalità arrivo la finestra si apre all'indietro dalla scadenza.
    const passo = arrivo ? -PASSO_SECONDI : PASSO_SECONDI;
    // Tetto di tempo: su un telefono lento la finestra intera non deve poter
    // tenere in scacco il pannello. Quello che si è trovato resta valido.
    const scadenzaRicerca = Date.now() + 2500;
    for (let scarto = 0; Math.abs(scarto) <= FINESTRA_SECONDI; scarto += passo) {
      if (esiti.length && Date.now() > scadenzaRicerca) break;
      const quando = new Date(base.getTime() + scarto * 1000);
      const prima = esiti.length;
      aggiungi(calcolaConCambi(quando), quando);
      if (esiti.length > prima) {
        const lineeDistinte = new Set(esiti.map(firmaLinee)).size;
        if (lineeDistinte >= PROPOSTE_PRIMA_DI_FERMARSI) break;
      }
      // Il ciclo è sincrono: ogni cinque minuti si restituisce il controllo al
      // browser, altrimenti novanta giri di RAPTOR bloccano il pannello.
      if ((Math.abs(scarto) / PASSO_SECONDI) % 5 === 0) {
        const pausa = respira();
        if (pausa) await pausa;
      }
    }

    let migliore = null;
    esiti.forEach((esito) => {
      if (!migliore || esito.arrivoDestinazione < migliore.arrivoDestinazione) migliore = esito;
    });

    // Il motore sa già costruire un pool con i due criteri: si aggiunge a
    // quello dell'app, così l'ottimizzato può esistere davvero (un bus diretto
    // più lento di dieci minuti non emerge escludendo solo le linee migliori).
    if (migliore && typeof TPERRouting.calcolaConfronto === 'function') {
      const confronto = TPERRouting.calcolaConfronto(da, a, migliore.quandoRichiesta, {
        maxCambi: 3,
        camminoMax: camminata * 60
      });
      const dalMotore = [confronto.veloce, confronto.ottimizzato]
        .concat(confronto.alternative || [])
        .filter(Boolean);
      dalMotore.forEach((esito) => aggiungi(esito, migliore.quandoRichiesta));
    }

    if (migliore) {
      // Si vietano al massimo due linee: sufficiente per un'alternativa vera
      // senza moltiplicare le chiamate al motore.
      const linee = [];
      migliore.tappe.forEach((tappa) => {
        if (linee.length < 2 && linee.indexOf(tappa.linea) === -1) linee.push(tappa.linea);
      });
      linee.forEach((linea) => {
        aggiungi(calcola(migliore.quandoRichiesta, [linea]), migliore.quandoRichiesta);
      });
    }

    // Le combinazioni treno + bus non sono per forza le più veloci: si provano
    // anche le coppie singole di fermate vicine, ma solo se c'è una stazione.
    // Anche qui finestra continua, con un cambio solo (per un treno + bus non
    // serve esplorare tre cambi) e passo di cinque minuti: le coppie sono poche
    // e il minuto esatto non sposta nulla.
    const conTreno = da.concat(a).some((fermata) => fermata.tipo === 'treno' || fermata.tipo === 'entrambi');
    if (conTreno) {
      const coppie = [];
      da.forEach((origine) => {
        a.forEach((destinazione) => {
          if (origine.id === destinazione.id) return;
          if (origine.tipo === 'treno' || destinazione.tipo === 'treno' ||
              origine.tipo === 'entrambi' || destinazione.tipo === 'entrambi') {
            coppie.push([origine, destinazione]);
          }
        });
      });
      for (const coppia of coppie.slice(0, 6)) {
        for (let scarto = 0; scarto <= FINESTRA_SECONDI; scarto += 300) {
          const quando = new Date(base.getTime() + (arrivo ? -scarto : scarto) * 1000);
          const esito = TPERRouting.calcola([coppia[0]], [coppia[1]], quando, {
            maxCambi: 1,
            camminoMax: camminata * 60,
            criterio: routing.criterio
          });
          if (esito && !esito.errore) { aggiungi(esito, quando); break; }
          const pausa = respira();
          if (pausa) await pausa;
        }
      }
    }

    return { esiti: selezionaEsiti(esiti, arrivo), errore: errore, piedi: opzionePiedi() };
  }

  // Ordine del pool per il criterio scelto: il costo sale, l'arrivo fa da
  // spareggio. Nessuna ricerca: si ordina quello che è già in memoria.
  function ordinaPer(elenco, criterio) {
    const costo = (esito) => {
      const p = esito && esito.punteggio;
      if (!p) return Infinity;
      return criterio === 'ottimizzato' ? p.costoOttimizzato : p.costoVeloce;
    };
    return (elenco || []).slice().sort((a, b) =>
      costo(a) - costo(b) || (a.arrivo || 0) - (b.arrivo || 0));
  }

  function soluzioneConfronto(criterio) {
    const confronto = routing.confronto;
    if (!confronto || !confronto.veloce || !confronto.ottimizzato) return null;
    return criterio === 'ottimizzato' ? confronto.ottimizzato : confronto.veloce;
  }

  function altraSoluzione() {
    return soluzioneConfronto(routing.criterio === 'ottimizzato' ? 'veloce' : 'ottimizzato');
  }

  // Spiega in una riga perché questa soluzione è diversa dall'altra. Le
  // priorità sono cambi, cammino, attesa, tempo: le prime due che cambiano.
  function spiegaSoluzione(scelta, altra) {
    if (!scelta || !altra || scelta === altra) return '';
    const a = scelta.punteggio;
    const b = altra.punteggio;
    if (!a || !b) return '';
    const minutiPrima = Math.round((b.tempoTotale - a.tempoTotale) / 60);
    if (routing.criterio === 'veloce') {
      const testa = minutiPrima > 0 ? 'Arrivi ' + minutiPrima + ' min prima' : 'Stesso arrivo';
      let ma = '';
      const cambi = a.numeroCambi - b.numeroCambi;
      if (cambi > 0) ma = cambi === 1 ? '1 cambio in più' : cambi + ' cambi in più';
      else if (a.metriCammino > b.metriCammino + 50) {
        ma = Math.round((a.metriCammino - b.metriCammino) / 10) * 10 + ' m a piedi in più';
      }
      return ma ? testa + ', ma con ' + ma : testa;
    }
    const pezzi = [];
    const cambi = b.numeroCambi - a.numeroCambi;
    if (cambi > 0) pezzi.push(cambi === 1 ? '1 cambio in meno' : cambi + ' cambi in meno');
    const metri = b.metriCammino - a.metriCammino;
    if (metri >= 100) pezzi.push(Math.round(metri / 10) * 10 + ' m a piedi in meno');
    const attesa = Math.round((b.tempoAttesa - a.tempoAttesa) / 60);
    if (attesa >= 5) pezzi.push(attesa + ' min di attesa in meno');
    if (!pezzi.length) {
      if (minutiPrima > 0) pezzi.push(minutiPrima + ' min prima');
      else if (minutiPrima < 0) pezzi.push(-minutiPrima + ' min dopo');
    }
    return pezzi.slice(0, 2).join(' · ');
  }

  // Le chip compaiono solo se le due soluzioni sono davvero diverse: una sola
  // proposta non è una scelta.
  function htmlCriteri() {
    const confronto = routing.confronto;
    if (!confronto || !confronto.veloce || !confronto.ottimizzato || confronto.uguali) return '';
    const chip = (valore, testo) => {
      const attiva = routing.criterio === valore;
      return '<button type="button" class="chip-criterio' + (attiva ? ' attiva' : '') +
        '" data-criterio="' + valore + '" aria-pressed="' + (attiva ? 'true' : 'false') + '">' +
        testo + '</button>';
    };
    return '<div class="criteri" role="group" aria-label="Criterio del percorso">' +
      chip('veloce', 'Veloce') + chip('ottimizzato', 'Ottimizzato') + '</div>';
  }

  function htmlBadgePiano() {
    const confronto = routing.confronto;
    const esito = routing.esito;
    if (!confronto || !confronto.veloce || !confronto.ottimizzato || !esito || !esito.punteggio) return '';
    if (confronto.uguali) return '<span class="badge-piano">Veloce e ottimizzato</span>';
    const altro = altraSoluzione();
    let badge = '';
    if (esito === confronto.veloce && esito !== confronto.ottimizzato) {
      badge = '<span class="badge-piano">Più veloce</span>';
    } else if (esito === confronto.ottimizzato && altro && altro.punteggio) {
      if (esito.punteggio.numeroCambi < altro.punteggio.numeroCambi) {
        badge = '<span class="badge-piano ottimo">Meno cambi</span>';
      } else if (esito.punteggio.metriCammino + 50 < altro.punteggio.metriCammino) {
        badge = '<span class="badge-piano ottimo">Meno cammino</span>';
      }
    }
    if (esito.punteggio.cambioRischioso) {
      badge += '<span class="badge-piano rischio">Cambio stretto</span>';
    }
    return badge;
  }

  function htmlSpiegazione() {
    const confronto = routing.confronto;
    if (!confronto || confronto.uguali) return '';
    const testo = spiegaSoluzione(routing.esito, altraSoluzione());
    return testo ? '<p class="criterio-spiega">' + esc(testo) + '</p>' : '';
  }

  // Due righe di testo, non una scheda: la corsa scartata perché in forte
  // ritardo e il consiglio di camminare alla fermata dopo.
  function htmlSuggerimenti() {
    let html = '';
    if (routing.avvisoRitardo) {
      html += '<p class="criterio-spiega">' + esc(routing.avvisoRitardo) + '</p>';
    }
    const s = routing.suggerimento;
    if (s) {
      html += '<p class="criterio-spiega">Se cammini ' + s.minuti + ' min a ' + esc(s.nome) +
        ' arrivi ' + s.risparmio + ' min prima.</p>';
    }
    return html;
  }

  // Cambio criterio istantaneo: il pool è già in memoria, niente rete e
  // niente skeleton. Un tap, il pannello si ridisegna e il tracciato resta.
  function impostaCriterio(criterio) {
    const nuovo = criterioValido(criterio);
    routing.criterio = nuovo;
    routing.opzioni = nuovo === 'ottimizzato' ? routing.opzioniOttimizzato : routing.opzioniVeloce;
    const confronto = routing.confronto;
    const scelta = (nuovo === 'ottimizzato' ? confronto && confronto.ottimizzato : confronto && confronto.veloce) ||
      routing.opzioni[0] || null;
    routing.esito = scelta;
    routing.aperto = scelta ? Math.max(0, routing.opzioni.indexOf(scelta)) : -1;
    scrivi(K_CRITERIO, nuovo);
    salvaQuando();
    if (nuovo === 'ottimizzato') contaScelteOttimizzato();
    renderPercorso();
    disegnaTracciato();
  }

  // Dopo tre scelte di fila per l'ottimizzato si propone di renderlo il
  // criterio predefinito: una voce nel menu, una volta sola, niente popup.
  function contaScelteOttimizzato() {
    const scelte = (parseInt(leggi(K_CRITERIO_SCELTE), 10) || 0) + 1;
    scrivi(K_CRITERIO_SCELTE, String(scelte));
    const voce = $('menu-criterio');
    if (voce) {
      voce.hidden = scelte < 3 || leggi(K_CRITERIO_PROPOSTO) === '1' ||
        criterioPredefinito() === 'ottimizzato';
    }
  }

  // In cima al dettaglio: criterio scelto e perché, una riga sola.
  function rigaCriterioHTML() {
    const confronto = routing.confronto;
    if (!confronto || !confronto.veloce || !confronto.ottimizzato || confronto.uguali) return '';
    const testo = spiegaSoluzione(routing.esito, altraSoluzione());
    if (!testo) return '';
    return '<p class="criterio-riga">' +
      (routing.criterio === 'ottimizzato' ? 'Ottimizzato' : 'Veloce') +
      ' · ' + esc(testo) + '</p>';
  }

  function dataDaGiornoEOra(giorno, ora) {
    const d = new Date();
    const g = /^(\d{4})-(\d{2})-(\d{2})$/.exec(giorno || '');
    if (g) d.setFullYear(parseInt(g[1], 10), parseInt(g[2], 10) - 1, parseInt(g[3], 10));
    const t = /^(\d{2}):(\d{2})$/.exec(ora || '');
    if (t) d.setHours(parseInt(t[1], 10), parseInt(t[2], 10), 0, 0);
    return d;
  }

  function hhmm(secondi) {
    const s = ((secondi % 86400) + 86400) % 86400;
    return due(Math.floor(s / 3600)) + ':' + due(Math.floor((s % 3600) / 60));
  }

  function minuti(secondi) { return Math.max(1, Math.round(secondi / 60)); }

  function nomeFermata(id) {
    const f = fermataPerId(id);
    return f ? f.nome : String(id);
  }

  // Nei percorsi "Bologna - " è rumore: la città è la stessa per tutte le fermate.
  function nomeBreve(nome) {
    return String(nome).replace(/^Bologna - /, '');
  }

  function etichettaFermata(id) { return nomeBreve(nomeFermata(id)); }

  // Solo una parte delle fermate del dataset regionale ha gli orari GTFS:
  // le altre (pali secondari, stazioni ferroviarie) vanno sostituite con quelle vicine.
  let fermateOrari = null;
  function fermateConOrari() {
    if (!fermateOrari && typeof TPERRouting !== 'undefined') {
      const elenco = TPERRouting.fermateDisponibili();
      if (elenco.length) fermateOrari = new Set(elenco);
    }
    return fermateOrari || new Set();
  }

  // Cammino reale: la lunghezza della geometria OSRM quando è già in cache,
  // altrimenti la stima lineare con la maggiorazione della strada. Il tratto
  // mancante si chiede in background (dove ha senso: chiedere OSRM per ogni
  // coppia di fermate sarebbe una raffica di richieste) e dal giro dopo i tempi
  // sono quelli veri. Ritorna secondi, come vuole il motore.
  function camminoReale(da, a, metriLineari, chiediOsm) {
    const lineari = metriLineari != null ? metriLineari : (da && a ? distanzaTra(da, a) : 0);
    if (da && a) {
      const geometria = geometriaPiedi(da, a);
      if (geometria) {
        const metri = Piedi.lunghezza(geometria);
        if (metri > 1) return Math.round((metri * 1.3) / 1.2);
      } else if (chiediOsm !== false && lineari > 250) {
        // Sotto i 250 m il percorso pedonale non cambia la scelta: non si chiede.
        chiediPiedi(da, a);
      }
    }
    return Math.round((lineari * 1.3) / 1.2);
  }

  const CANDIDATI_MAX = 10;
  const CANDIDATI_RAGGIO_MAX = 800;   // metri: oltre non è più "la fermata qui"

  // Due paline con lo stesso nome a pochi passi sono la stessa fermata: senza
  // questo i candidati si riempivano di gemelle e il motore provava dieci volte
  // lo stesso punto.
  function gemelle(a, b) {
    if (!a || !b || a.id === b.id) return false;
    if (normalizza(a.nome) !== normalizza(b.nome)) return false;
    return distanzaMetri(a, b) <= 100;
  }

  // Come fanno i pianificatori veri: si può salire anche alle fermate a pochi
  // passi da quella scelta. Con dieci candidati pesati sulla frequenza una
  // fermata a 400 m con cinque linee vale più di una a 100 m con una sola.
  function candidatiPercorso(fermata) {
    const disponibili = fermateConOrari();
    const elenco = [];
    if (disponibili.has(fermata.id)) elenco.push({ id: fermata.id, cammino: 0, tipo: fermata.tipo });
    if (fermata.lat == null || fermata.lon == null) return elenco;
    const raggio = Math.min(CANDIDATI_RAGGIO_MAX, raggioCamminata());
    const vicini = fermateVicine(fermata.lat, fermata.lon, 60, fermata.id)
      .filter((vicina) => disponibili.has(vicina.id))
      .map((vicina) => ({ fermata: vicina, distanza: distanzaMetri(fermata, vicina) }))
      .filter((voce) => voce.distanza <= raggio)
      .map((voce) => {
        // Le stazioni ferroviarie non devono sparire solo perché ci sono cinque
        // paline bus più vicine: senza di loro non nasce nessun bus + treno.
        const treno = voce.fermata.tipo === 'treno' || voce.fermata.tipo === 'entrambi';
        voce.punteggio = (lineaDi(voce.fermata).length + (treno ? 4 : 0) + 1) / (voce.distanza + 100);
        return voce;
      })
      .sort((a, b) => b.punteggio - a.punteggio || a.distanza - b.distanza);
    const scelti = [];
    vicini.forEach((voce) => {
      if (elenco.length + scelti.length >= CANDIDATI_MAX) return;
      if (scelti.some((altra) => gemelle(altra.fermata, voce.fermata))) return;
      scelti.push(voce);
    });
    scelti.forEach((voce) => {
      elenco.push({
        id: voce.fermata.id,
        cammino: camminoReale([fermata.lon, fermata.lat], [voce.fermata.lon, voce.fermata.lat], voce.distanza),
        tipo: voce.fermata.tipo
      });
    });
    return elenco;
  }

  // Cambio a piedi tra fermate vicine: le paline opposte stanno a 50–150 m, ma
  // se l'utente è disposto a camminare si può cambiare anche tra fermate più
  // lontane (fino al raggio scelto). Oltre 12 fermate per fermata non serve.
  const CAMMINO_CAMBIO = 300;   // metri minimi garantiti
  const CAMMINI_PER_FERMATA = 12;
  let camminiRaggio = 0;

  function preparaCammini(forza) {
    if (typeof TPERRouting === 'undefined' || !TPERRouting.impostaCammini) return;
    if (fermate.length < 100) return;   // elenco ridotto offline: si riproverà
    const raggio = Math.max(CAMMINO_CAMBIO, raggioCamminata());
    if (!forza && camminiRaggio === raggio) return;
    camminiRaggio = raggio;
    const coppie = [];
    const viste = new Set();
    const perId = new Map(fermate.map((f) => [f.id, f]));
    const albero = alberoFermate(fermate.filter((f) => f.lat != null && f.lon != null));
    fermate.forEach((f) => {
      if (f.lat == null || f.lon == null) return;
      const vicine = [];
      piuVicine(albero, f, raggio, vicine, CAMMINI_PER_FERMATA);
      vicine.sort((a, b) => a.metri - b.metri);
      vicine.slice(0, CAMMINI_PER_FERMATA).forEach((voce) => {
        const chiave = f.id < voce.id ? f.id + '|' + voce.id : voce.id + '|' + f.id;
        if (viste.has(chiave)) return;
        viste.add(chiave);
        const altra = perId.get(voce.id);
        coppie.push([
          f.id,
          voce.id,
          camminoReale([f.lon, f.lat], altra ? [altra.lon, altra.lat] : null, voce.metri, false)
        ]);
      });
    });
    TPERRouting.impostaCammini(coppie);
  }

  // Indice spaziale minimale (k-d tree) sulle fermate: senza, con 25 minuti di
  // cammino ogni fermata andava confrontata con tutte quelle nel raggio e il
  // ricalcolo durava secondi. Qui si visitano solo i rami che possono contenere
  // fermate entro il raggio.
  function alberoFermate(elenco) {
    function costruisci(punti, profondita) {
      if (!punti.length) return null;
      const asse = profondita % 2 === 0 ? 'lat' : 'lon';
      punti.sort((a, b) => a[asse] - b[asse]);
      const mezzo = punti.length >> 1;
      return {
        punto: punti[mezzo],
        asse: asse,
        sinistra: costruisci(punti.slice(0, mezzo), profondita + 1),
        destra: costruisci(punti.slice(mezzo + 1), profondita + 1)
      };
    }
    return costruisci(elenco.slice(), 0);
  }

  function piuVicine(nodo, f, raggio, migliore, quante) {
    if (!nodo) return;
    const d = distanzaMetri(f, nodo.punto);
    if (d > 0 && d <= raggio) {
      migliore.push({ id: nodo.punto.id, metri: d });
      if (migliore.length > quante * 2) {
        migliore.sort((a, b) => a.metri - b.metri);
        migliore.length = quante;
      }
    }
    const delta = nodo.asse === 'lat' ? f.lat - nodo.punto.lat : f.lon - nodo.punto.lon;
    const verso = delta < 0 ? nodo.sinistra : nodo.destra;
    const opposto = delta < 0 ? nodo.destra : nodo.sinistra;
    piuVicine(verso, f, raggio, migliore, quante);
    // 1 grado di latitudine vale ~111 km: sotto questa soglia anche l'altro
    // ramo può avere fermate utili.
    if (Math.abs(delta) * 111000 <= raggio) piuVicine(opposto, f, raggio, migliore, quante);
  }

  function disegnaPercorso() {
    const box = $('vista-risultato');
    if (!box) return;
    assicuraQuando();
    // La scheda legge da qui quanti minuti a piedi sono concessi.
    routing.camminata = camminata;
    aggiornaBarra();
    if (!sel.destinazione) {
      box.innerHTML = listaViciniHTML();
      aggiornaScrim();
      return;
    }
    const r = tariffaCorrente();
    box.innerHTML = htmlRiepilogo(r) + htmlStatoPercorso();
    collegaRisultato();
    caricaLivePercorso();
    avviaTimerPercorso();
    disegnaTracciato();
    aggiornaScrim();
  }
  function calcolaPercorso() {
    if (!sel.partenza || !sel.destinazione) return;
    if (typeof TPERRouting === 'undefined') {
      routing.stato = 'errore';
      routing.errore = 'motore dei percorsi non disponibile';
      disegnaPercorso();
      return;
    }
    assicuraQuando();
    const chiave = sel.partenza.id + '|' + sel.destinazione.id + '|' + routing.giorno + '|' + routing.orario + '|' + routing.modo;
    const terminale = routing.stato === 'ok' || routing.stato === 'nessuno' ||
      routing.stato === 'messaggio' || routing.stato === 'piedi' || routing.stato === 'errore';
    if (routing.chiave === chiave && terminale) return;

    const distanza = (sel.partenza.lat != null && sel.destinazione.lat != null)
      ? distanzaMetri(sel.partenza, sel.destinazione) : null;
    routing.chiave = chiave;
    routing.richiesta += 1;
    const richiesta = routing.richiesta;
    routing.esito = null;
    routing.opzioni = [];
    routing.opzioniVeloce = [];
    routing.opzioniOttimizzato = [];
    routing.confronto = null;
    routing.piedi = null;

    if (distanza != null && distanza < 400) {
      routing.stato = 'piedi';
      routing.piedi = {
        metri: Math.round(distanza),
        minuti: minuti(distanza * 1.3 / 1.2),
        chiave: Piedi.chiave(
          [sel.partenza.lon, sel.partenza.lat],
          [sel.destinazione.lon, sel.destinazione.lat]
        )
      };
      disegnaPercorso();
      return;
    }

    routing.stato = 'caricamento';
    disegnaPercorso();

    TPERRouting.carica(URL_ORARI_GZ, URL_ORARI).then(() => {
      if (richiesta !== routing.richiesta) return null;
      preparaCammini();
      // I candidati di destinazione servono anche al suggerimento "cammina alla
      // fermata dopo": si calcolano una volta sola.
      const candidatiA = candidatiPercorso(sel.destinazione);
      routing.candidatiDestinazione = candidatiA;
      return calcolaOpzioni(
        candidatiPercorso(sel.partenza),
        candidatiA,
        dataDaGiornoEOra(routing.giorno, routing.orario)
      );
    }).then((risultato) => {
      if (richiesta !== routing.richiesta || !risultato) return;
      if (!risultato.esiti.length) {
        if (risultato.errore) {
          routing.stato = 'messaggio';
          routing.esito = risultato.errore;
        } else {
          routing.stato = 'nessuno';
        }
      } else {
        routing.stato = 'ok';
        // Il pool si calcola una volta: i due criteri sono due letture dello
        // stesso elenco, non due ricerche.
        risultato.esiti.forEach((esito) => coloraTappe(esito));
        routing.confronto = typeof TPERRouting.confronta === 'function'
          ? TPERRouting.confronta(risultato.esiti, routing.criterio)
          : null;
        routing.opzioniVeloce = ordinaPer(risultato.esiti, 'veloce');
        routing.opzioniOttimizzato = ordinaPer(risultato.esiti, 'ottimizzato');
        routing.opzioni = routing.criterio === 'ottimizzato'
          ? routing.opzioniOttimizzato : routing.opzioniVeloce;
        routing.esito = (routing.confronto && routing.confronto.scelto) || routing.opzioni[0] || null;
        routing.aperto = routing.esito ? Math.max(0, routing.opzioni.indexOf(routing.esito)) : -1;
        routing.opzionePiedi = risultato.piedi || null;
        routing.suggerimento = null;
        routing.avvisoRitardo = '';
        // Ultima destinazione e voce di storia: la prima serve al chip
        // "Di nuovo a …?", la seconda al tasto indietro del telefono.
        if (sel.destinazione && !sel.destinazione.gps) {
        }
        segnalaStoriaPercorso();
        // Le geometrie arrivano dopo il calcolo: appena pronte il tracciato
        // viene ridisegnato con il percorso reale della linea.
        if (typeof TPERRouting !== 'undefined' && TPERRouting.caricaTracciati) {
          TPERRouting.caricaTracciati(URL_TRACC_GZ, URL_TRACC).then(() => {
            if (richiesta !== routing.richiesta || routing.stato !== 'ok' || !routing.opzioni.length) return;
            // Il percorso è già calcolato ma senza geometrie: si rifà una volta
            // sola, così le tratte portano la forma della linea.
            const senzaForma = routing.opzioni.some((esito) =>
              esito.tappe.some((tappa) => !(tappa.forma >= 0)));
            if (!senzaForma) { disegnaTracciato(); return; }
            routing.chiave = null;
            calcolaPercorso();
          }).catch(() => { /* senza geometria: linea dritta tra le fermate */ });
        }
      }
      disegnaPercorso();
      if (routing.stato === 'ok') avviaSuggerimento(richiesta);
    }).catch((errore) => {
      if (richiesta !== routing.richiesta) return;
      routing.stato = 'errore';
      routing.errore = (errore && errore.message) || 'rete non disponibile';
      disegnaPercorso();
    });
  }

  // "Cammina alla fermata dopo": se partire a piedi da una palina vicina
  // servita dalla stessa linea fa arrivare prima, conviene dirlo. Una sola
  // riga, nessuna scheda nuova.
  async function avviaSuggerimento(richiesta) {
    const migliore = routing.esito;
    const partenza = sel.partenza;
    const destinazione = sel.destinazione;
    if (!migliore || !migliore.tappe || !migliore.tappe.length) return;
    if (!partenza || !destinazione || partenza.lat == null) return;
    const candidatiA = routing.candidatiDestinazione;
    if (!candidatiA || !candidatiA.length) return;
    const linea = String(migliore.tappe[0].linea);
    const base = migliore.quandoRichiesta || dataDaGiornoEOra(routing.giorno, routing.orario);
    const vicine = fermateVicine(partenza.lat, partenza.lon, 8, partenza.id)
      .filter((f) => lineaDi(f).map(String).indexOf(linea) >= 0)
      .slice(0, 3);
    for (const vicina of vicine) {
      const cammino = camminoReale([partenza.lon, partenza.lat], [vicina.lon, vicina.lat]);
      if (cammino > 500) continue;
      const esito = TPERRouting.calcola(
        [{ id: vicina.id, cammino: cammino }],
        candidatiA,
        base,
        { maxCambi: 1, camminoMax: camminata * 60, criterio: routing.criterio }
      );
      if (richiesta !== routing.richiesta) return;
      if (!esito || esito.errore) continue;
      const arrivo = base.getTime() + (esito.arrivo - esito.richiesta) * 1000 +
        (esito.camminoFinale || 0) * 1000;
      const risparmio = Math.round((migliore.arrivoDestinazione - arrivo) / 60000);
      if (risparmio >= 2) {
        routing.suggerimento = {
          nome: nomeBreve(vicina.nome),
          minuti: Math.max(1, Math.round(cammino / 60)),
          risparmio: risparmio
        };
        disegnaPercorso();
        return;
      }
      const pausa = respira();
      if (pausa) await pausa;
    }
  }

  // "Adesso" non è un'etichetta: ogni 30 secondi l'ora segue il tempo reale e
  // il percorso viene ricalcolato quando il minuto cambia.
  let orologio = null;
  function avviaOrologio() {
    if (orologio) return;
    orologio = setInterval(() => {
      if (!routing.adesso) return;
      if (routing.giorno !== oggiISO()) return;
      if (routing.orario === oraAdesso()) return;
      aggiornaQuando(oggiISO(), oraAdesso(), true);
    }, 30000);
  }

  /* ------------------------------------------------------------------ *
   * Tempo reale dentro la scheda percorso
   * Il primo bus dell'itinerario viene chiesto a HelloBus: così la scheda
   * mostra il passaggio reale invece del solo orario programmato. Per i treni
   * non esiste un feed aperto e resta l'orario del dataset.
   * ------------------------------------------------------------------ */
  const livePercorso = {
    chiave: null, ts: 0, stato: 'idle', corsa: null, ritardo: 0,
    caricamento: false, errore: null
  };
  let livePercorsoAbort = null;
  let timerPercorso = null;

  function primaCorsaPercorso() {
    if (routing.stato !== 'ok' || !routing.esito) return null;
    const tappe = routing.esito.tappe || [];
    return tappe.length ? tappe[0] : null;
  }

  function hhmmDaSecondi(secondi) {
    const s = ((Math.round(secondi) % 86400) + 86400) % 86400;
    return String(Math.floor(s / 3600)).padStart(2, '0') + ':' +
      String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  }

  /** Distanza in secondi tra un orario del giorno e adesso, in -43200..43200. */
  function minutiDaAdesso(secondi) {
    const ora = new Date();
    const adesso = ora.getHours() * 3600 + ora.getMinutes() * 60 + ora.getSeconds();
    return ((secondi - adesso + 43200 + 86400) % 86400) - 43200;
  }

  function disegnaLivePercorso() {
    const contenitore = $('live-percorso');
    if (!contenitore) return;
    const tappa = primaCorsaPercorso();
    if (!tappa) {
      contenitore.hidden = true;
      contenitore.innerHTML = '';
      return;
    }
    const treno = tappa.tipo === 1 || tappa.tipo === 2;
    const corsa = livePercorso.corsa;
    const linea = esc(tappa.linea);
    const programmato = hhmmDaSecondi(tappa.partenza);
    let html;
    if (treno) {
      html = '<span class="tag-orario">ORARIO</span><span>Treno <b>' + linea + '</b> alle <b>' + programmato +
        '</b>.</span>';
    } else if (livePercorso.caricamento) {
      html = '<span class="punto off"></span><span>Controllo se il bus <b>' + linea +
        '</b> è in orario…</span>';
    } else if (livePercorso.stato === 'ok' && corsa) {
      const minutiAttesa = minutiA(corsa.ora);
      const quando = minutiAttesa <= 0 ? 'in arrivo' : 'tra ' + minutiAttesa + ' min';
      const scarto = Math.round(livePercorso.ritardo / 60);
      const vivo = corsa.tipo === 'live';
      html = '<span class="' + (vivo ? 'tag-live' : 'tag-orario') + '">' + (vivo ? 'LIVE' : 'ORARIO') + '</span>' +
        '<span>Bus <b>' + linea + '</b> · <b>' + quando + '</b> · ore ' + esc(corsa.ora) +
        (vivo && Math.abs(scarto) >= 2
          ? ' · ' + (scarto > 0 ? scarto + ' min di ritardo' : Math.abs(scarto) + ' min di anticipo')
          : '') +
        (vivo ? '' : ' · orario programmato') + '</span>';
    } else if (livePercorso.stato === 'errore') {
      html = '<span class="tag-orario">ORARIO</span><span>Bus <b>' + linea + '</b> alle <b>' + programmato +
        '</b> · tempo reale non raggiungibile.</span>';
    } else {
      html = '<span class="tag-orario">ORARIO</span><span>Bus <b>' + linea + '</b> alle <b>' + programmato +
        '</b> · orario programmato.</span>';
    }
    contenitore.innerHTML = html;
    contenitore.hidden = false;
  }

  async function caricaLivePercorso(forza) {
    const tappa = primaCorsaPercorso();
    if (!tappa) {
      if (livePercorsoAbort) livePercorsoAbort.abort();
      livePercorso.stato = 'idle';
      livePercorso.corsa = null;
      livePercorso.chiave = null;
      disegnaLivePercorso();
      return;
    }
    if (tappa.tipo === 1 || tappa.tipo === 2) {
      if (livePercorsoAbort) livePercorsoAbort.abort();
      livePercorso.stato = 'treno';
      livePercorso.corsa = null;
      livePercorso.chiave = null;
      disegnaLivePercorso();
      return;
    }
    const chiave = [tappa.da, tappa.linea, tappa.partenza].join('|');
    if (!forza && livePercorso.chiave === chiave && livePercorso.stato === 'ok' &&
      Date.now() - livePercorso.ts < 60000) {
      disegnaLivePercorso();
      return;
    }
    if (livePercorsoAbort) livePercorsoAbort.abort();
    livePercorsoAbort = new AbortController();
    const segnale = livePercorsoAbort.signal;
    livePercorso.chiave = chiave;
    livePercorso.caricamento = true;
    livePercorso.stato = 'caricamento';
    disegnaLivePercorso();
    try {
      const testo = await queryHellobus(tappa.da, tappa.linea, segnale);
      if (segnale.aborted) return;
      const tutti = parseHellobus(testo);
      const lineaCorsa = String(tappa.linea).toUpperCase();
      const dellaLinea = tutti.filter((arrivo) => arrivo.linea === lineaCorsa);
      const candidati = dellaLinea.length ? dellaLinea : tutti;
      const pianificato = minutiDaAdesso(tappa.partenza);
      let migliore = null;
      let scarto = Infinity;
      candidati.forEach((arrivo) => {
        const delta = minutiA(arrivo.ora) * 60 - pianificato;
        // Oltre 12 minuti di scarto è un'altra corsa: mostrarla come "la
        // nostra" produceva avvisi tipo "24 min di anticipo" su un bus che
        // non è quello dell'itinerario (capitava con "arriva entro").
        if (Math.abs(delta) > 12 * 60) return;
        if (Math.abs(delta) < Math.abs(scarto)) {
          migliore = arrivo;
          scarto = delta;
        }
      });
      livePercorso.corsa = migliore;
      livePercorso.ritardo = migliore ? scarto : 0;
      livePercorso.stato = migliore ? 'ok' : 'nessuna-corsa';
      livePercorso.errore = null;
      livePercorso.ts = Date.now();
    } catch (errore) {
      if (segnale.aborted) return;
      livePercorso.stato = 'errore';
      livePercorso.errore = errore;
      livePercorso.corsa = null;
    }
    livePercorso.caricamento = false;
    if (scartaCorsaInRitardo()) return;
    disegnaLivePercorso();
  }

  const RITARDO_MAX = 10 * 60;

  // Il GTFS non sa se una corsa è cancellata o venti minuti indietro: quando
  // HelloBus lo dice, quella proposta non è più la migliore e si passa alla
  // successiva del pool (una volta sola: niente cicli di scarto).
  function scartaCorsaInRitardo() {
    if (routing.avvisoRitardo) return false;
    if (livePercorso.stato !== 'ok' || !livePercorso.corsa) return false;
    if (!(livePercorso.ritardo > RITARDO_MAX)) return false;
    const opzioni = routing.opzioni || [];
    const indice = opzioni.indexOf(routing.esito);
    if (indice < 0 || indice + 1 >= opzioni.length) return false;
    const prossimo = opzioni[indice + 1];
    if (!prossimo) return false;
    const scarto = Math.round(livePercorso.ritardo / 60);
    routing.avvisoRitardo = 'Bus ' + (livePercorso.corsa.linea || '') +
      ' in ritardo di ' + scarto + ' min: propongo la corsa successiva.';
    routing.esito = prossimo;
    routing.aperto = indice + 1;
    disegnaPercorso();
    return true;
  }

  function avviaTimerPercorso() {
    if (timerPercorso) return;
    timerPercorso = setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      if (vistaAttiva !== 'percorso') return;
      if (!primaCorsaPercorso()) return;
      caricaLivePercorso(true);
    }, 30000);
  }

  /* ------------------------------------------------------------------ *
   * Tempo reale (HelloBus)
   * ------------------------------------------------------------------ */
  function relaysOrdinati() {
    // Il Worker personale è sempre il primo: gestisce solo HelloBus,
    // è veloce e sotto il nostro controllo. Gli altri restano come fallback.
    const elenco = [{
      id: 'worker',
      build: (url) => RELAY_WORKER + encodeURIComponent(url)
    }];
    const custom = (leggi(K_PROXY) || '').trim();
    if (custom) {
      elenco.push({
        id: 'custom',
        build: (url) => custom.indexOf('{url}') !== -1 ? custom.replace('{url}', encodeURIComponent(url)) : custom + url
      });
    }
    const standard = [
      { id: 'corsfix', build: (url) => 'https://proxy.corsfix.com/?' + url },
      { id: 'allorigins', build: (url) => RELAY_PREDEFINITO + encodeURIComponent(url) },
      { id: 'diretta', build: (url) => url }
    ];
    const preferito = leggi(K_RELAY);
    const ordine = standard.filter((r) => r.id === preferito).concat(standard.filter((r) => r.id !== preferito));
    return elenco.concat(ordine);
  }

  async function fetchTesto(url, ms, segnale) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), ms);
    const annulla = () => controller.abort();
    if (segnale) segnale.addEventListener('abort', annulla, { once: true });
    try {
      const risposta = await fetch(url, { signal: controller.signal, cache: 'no-store' });
      if (!risposta.ok) throw new Error('HTTP ' + risposta.status);
      let testo = await risposta.text();
      if (testo.trim().charAt(0) === '{') {
        try {
          const json = JSON.parse(testo);
          if (typeof json.contents === 'string') testo = json.contents;
        } catch (e) { /* non era JSON */ }
      }
      return testo;
    } finally {
      clearTimeout(timeoutId);
      if (segnale) segnale.removeEventListener('abort', annulla);
    }
  }

  async function queryHellobus(fermataId, linea, segnale) {
    const target = HELLOBUS + '?fermata=' + encodeURIComponent(fermataId) +
      '&linea=' + encodeURIComponent(linea) + '&oraHHMM=';
    const relays = relaysOrdinati();
    let ultimoErrore = null;
    for (const relay of relays) {
      if (segnale && segnale.aborted) throw new Error('annullato');
      try {
        const testo = await fetchTesto(relay.build(target), 9000, segnale);
        if (/TperHellobus:|HellobusHelp:/i.test(testo)) {
          if (relay.id !== 'diretta') scrivi(K_RELAY, relay.id);
          return testo;
        }
        ultimoErrore = new Error('Risposta non riconosciuta');
      } catch (errore) {
        ultimoErrore = errore;
      }
    }
    throw ultimoErrore || new Error('Rete non disponibile');
  }

  function minutiA(ora) {
    const parti = String(ora || '').split(':');
    const ore = parseInt(parti[0], 10);
    const minuti = parseInt(parti[1], 10);
    if (!isFinite(ore) || !isFinite(minuti)) return 0;
    // Orario circolare: 23:58 visto alle 00:10 è un bus passato da 12 minuti,
    // non uno in arrivo tra 1428. Il valore resta nell'intervallo -720..720.
    const target = ((ore % 24) * 60 + minuti) % 1440;
    const oraLocale = new Date();
    const adesso = oraLocale.getHours() * 60 + oraLocale.getMinutes();
    return ((target - adesso + 720 + 1440) % 1440) - 720;
  }

  function parseHellobus(testo) {
    const trovato = testo.match(/TperHellobus:\s*([\s\S]*?)(?:<\/string>|<|$)/i);
    if (!trovato) return [];
    const corpo = trovato[1].replace(/<\/?[^>]+>/g, '').replace(/^\(x[^)]*\)\s*/, '').trim();
    if (!corpo || /NESSUNA ALTRA CORSA/i.test(corpo)) return [];
    const arrivi = [];
    corpo.split(/,\s*/).forEach((pezzo) => {
      const m = pezzo.match(/([A-Za-z0-9]{1,5})\s+(DaSatellite|Previsto)\s+(\d{1,2}):(\d{2})(?:\s*\((.*?)\))?/i);
      if (!m) return;
      const extra = m[5] || '';
      const bus = (extra.match(/Bus\s*(\d+)/i) || [])[1] || null;
      arrivi.push({
        linea: m[1].toUpperCase(),
        tipo: /dasatellite/i.test(m[2]) ? 'live' : 'orario',
        ora: String(parseInt(m[3], 10) % 24).padStart(2, '0') + ':' + m[4],
        bus: bus,
        pedana: /CON PEDANA/i.test(extra),
        minuti: minutiA(m[3] + ':' + m[4])
      });
    });
    return arrivi;
  }

  function fermataLive() {
    const scelta = live.fermata || sel[stopLiveRuolo] || sel.partenza || sel.destinazione || null;
    if (!scelta || !eIndirizzo(scelta)) return scelta;
    // Per un indirizzo il tempo reale si chiede alla palina più vicina.
    const vicina = fermateVicine(scelta.lat, scelta.lon, 1)[0];
    if (!vicina) return null;
    return Object.assign({}, vicina, {
      indirizzo: scelta.indirizzo || scelta.nome
    });
  }

  function lineeDaInterrogare(fermata) {
    return lineaDi(fermata)
      .filter((l) => /^[A-Za-z0-9]{1,4}$/.test(l))
      .sort((a, b) => {
        const na = /^\d+$/.test(a) ? 0 : 1;
        const nb = /^\d+$/.test(b) ? 0 : 1;
        return na - nb || a.localeCompare(b, 'it', { numeric: true });
      })
      .slice(0, 4);
  }

  // Il dataset lega le linee al codice palina: alcuni nodi "hub" (la Stazione
  // Centrale 500135, per esempio) non ne hanno, ma il palo accanto nella stessa
  // fermata sì. Senza questo ripiego il tempo reale restava vuoto proprio alle
  // fermate più importanti, con un messaggio che sembrava un guasto dell'app.
  const PALINA_VICINA_MAX = 220;   // metri

  function palinaConLinee(fermata) {
    if (!fermata) return null;
    if (lineeDaInterrogare(fermata).length) return fermata;
    if (fermata.lat == null || fermata.lon == null) return null;
    const candidate = fermateVicine(fermata.lat, fermata.lon, 12, fermata.id)
      .filter((f) => lineeDaInterrogare(f).length);
    for (let i = 0; i < candidate.length; i += 1) {
      const d = distanzaMetri(fermata, candidate[i]);
      if (d <= PALINA_VICINA_MAX) return Object.assign({}, candidate[i], { distacco: Math.round(d) });
    }
    return null;
  }

  async function caricaLive(forza) {
    const fermata = fermataLive();
    if (!fermata) {
      live.stato = 'nessuna-fermata';
      live.avviso = '';
      renderLive();
      return;
    }
    const palina = palinaConLinee(fermata);
    // Fermata e palina coincidono quasi sempre; quando non succede va detto,
    // altrimenti sembra che l'app mostri i bus sbagliati.
    live.avviso = palina && palina.id !== fermata.id
      ? 'La palina ' + (fermata.palina || fermata.id) + ' non ha linee bus nel dataset: uso la fermata più vicina (' + palina.nome + ', ' + palina.distacco + ' m).'
      : '';
    if (!palina) {
      live.stato = 'senza-linee';
      live.items = [];
      renderLive();
      return;
    }
    if (!forza) {
      const cache = leggiJSON('tperzc_live_' + palina.id);
      if (cache && cache.items && Date.now() - cache.ts < 120000) {
        live.items = cache.items;
        live.ts = cache.ts;
        live.stato = 'ok';
      }
    }
    if (liveAbort) liveAbort.abort();
    liveAbort = new AbortController();
    const segnale = liveAbort.signal;
    live.caricamento = true;
    live.errore = null;
    if (live.stato !== 'ok') live.stato = 'caricamento';
    renderLive();

    const linee = lineeDaInterrogare(palina);
    const raccolti = [];
    let risposteOk = 0;
    let nonGestite = 0;
    // Un relay lento non deve lasciare il pannello su "Cerco i passaggi…" per
    // sempre: prima si aspettava la risposta più lenta di tutte, senza scadenza.
    const scadenzaTotale = new Promise((risolvi) => {
      setTimeout(() => risolvi(null), 15000);
    });
    const risposte = await Promise.race([Promise.all(linee.map(async (linea) => {
      try {
        return await queryHellobus(palina.id, linea, segnale);
      } catch (errore) {
        return null;
      }
    })), scadenzaTotale]);
    if (segnale.aborted) {
      // Se ad abortire è stata una richiesta più recente, quella si occupa
      // dello stato; altrimenti lo spinner resterebbe acceso per sempre.
      if (liveAbort && liveAbort.signal === segnale) {
        live.caricamento = false;
        renderLive();
      }
      return;
    }
    if (!risposte) {
      if (liveAbort) liveAbort.abort();
      live.caricamento = false;
      live.stato = 'errore';
      live.errore = 'Il servizio HelloBus non ha risposto in tempo.';
      renderLive();
      return;
    }
    risposte.forEach((testo) => {
      if (!testo) return;
      if (/NON GESTITA/i.test(testo)) { nonGestite += 1; return; }
      risposteOk += 1;
      parseHellobus(testo).forEach((arrivo) => raccolti.push(arrivo));
    });

    live.caricamento = false;
    if (risposteOk === 0 && nonGestite > 0) {
      live.stato = 'non-gestita';
      live.items = [];
      renderLive();
      return;
    }
    if (risposteOk === 0) {
      live.stato = 'errore';
      live.errore = 'Non riesco a raggiungere il servizio HelloBus di TPER.';
      if (!live.items.length) live.items = [];
      renderLive();
      return;
    }
    const visti = new Set();
    const unici = [];
    raccolti.forEach((arrivo) => {
      const chiave = arrivo.linea + '|' + arrivo.ora;
      if (visti.has(chiave)) return;
      visti.add(chiave);
      unici.push(arrivo);
    });
    unici.sort((a, b) => a.minuti - b.minuti);
    live.items = unici.slice(0, 12);
    live.ts = Date.now();
    live.stato = 'ok';
    scrivi('tperzc_live_' + palina.id, JSON.stringify({ ts: live.ts, items: live.items }));
    renderLive();
  }

  function statoLiveHTML() {
    if (live.caricamento && !live.items.length) {
      return '<div class="stato-live"><span class="punto"></span>Cerco i passaggi in tempo reale…</div>';
    }
    if (live.stato === 'errore' && !live.items.length) {
      return '<div class="stato-live"><span class="punto off"></span>Dati realtime non raggiungibili</div>';
    }
    if (!live.ts && !live.items.length) {
      return '<div class="stato-live"><span class="punto off"></span>In attesa di aggiornamento</div>';
    }
    const liveCount = live.items.filter((a) => a.tipo === 'live').length;
    const eta = live.ts ? Math.round((Date.now() - live.ts) / 60000) : null;
    const quando = eta == null || eta <= 0
      ? 'Aggiornato ora'
      : eta === 1 ? 'Aggiornato 1 min fa' : 'Aggiornato ' + eta + ' min fa';
    return '<div class="stato-live"><span class="punto' + (liveCount ? '' : ' off') + '"></span>' +
      '<span>' + quando +
      (liveCount ? ' · ' + liveCount + ' bus localizzati via GPS' : ' · solo orario programmato') + '</span>' +
      (eta != null && eta >= 2 ? '<button type="button" class="link-mini" data-azione="aggiorna">Aggiorna</button>' : '') +
      '</div>';
  }

  // Timeline degli arrivi: il tempo in colonna a sinistra, la linea verticale
  // al centro. Ogni riga si apre con il dettaglio della corsa e l'avviso.
  function arriviHTML() {
    return '<ul class="lista-arrivi">' + live.items.map((arrivo, indice) => {
      // I minuti si ricalcolano dall'orario: quelli salvati in cache possono
      // essere vecchi di un paio di minuti e mostrare un bus già passato.
      const minuti = minutiA(arrivo.ora);
      const tempo = Math.max(0, minuti) + '<span class="unita">min</span>';
      const voce = coloreLinea(arrivo.linea);
      const colore = voce
        ? ' style="background:' + esc(voce[0]) + ';color:' + esc(Utilita.testoSuColore(voce[0], voce[1])) + '"'
        : '';
      const aperto = live.aperto === indice;
      const attivo = !!(live.avvisa && live.avvisa.linea === arrivo.linea && live.avvisa.ora === arrivo.ora);
      const dettaglio = aperto
        ? '<div class="arrivo-dettaglio">' +
          '<div class="riga"><span>' + (arrivo.bus ? 'Bus ' + esc(arrivo.bus) : 'Corsa programmata') + '</span>' +
          '<span>ore ' + esc(arrivo.ora) + '</span></div>' +
          '<div class="riga"><span>Avviso a 2 minuti</span>' +
          '<button type="button" class="link-mini" data-azione="avvisa" data-avvisa-linea="' + esc(arrivo.linea) +
          '" data-avvisa-ora="' + esc(arrivo.ora) + '">' + (attivo ? 'Togli l\'avviso' : 'Avvisami') + '</button></div>' +
          '</div>'
        : '';
      return '<li class="arrivo-item"><button type="button" class="arrivo" data-arrivo="' + indice +
        '" aria-expanded="' + (aperto ? 'true' : 'false') + '">' +
        '<span class="arrivo-tempo">' + tempo + '</span>' +
        '<span class="arrivo-punto' + (arrivo.tipo === 'live' ? '' : ' off') + '"></span>' +
        '<span class="arrivo-testo"><span class="badge-linea"' + colore + '>' + esc(arrivo.linea) + '</span>' +
        '<span class="arrivo-meta">' + (arrivo.bus ? 'Bus ' + esc(arrivo.bus) : 'Orario programmato') + ' · ' + esc(arrivo.ora) + '</span></span>' +
        '<span class="' + (arrivo.tipo === 'live' ? 'tag-live' : 'tag-orario') + '">' + (arrivo.tipo === 'live' ? 'LIVE' : 'ORARIO') + '</span>' +
        '</button>' + dettaglio + '</li>';
    }).join('') + '</ul>';
  }

  /* ------------------------------------------------------------------ *
   * Orari programmati della giornata (GTFS)
   * ------------------------------------------------------------------ */
  const orariGiorno = { chiave: null, elenco: [], linea: null };

  function partenzeDelGiorno(f) {
    if (!f || eIndirizzo(f)) return [];
    if (typeof TPERRouting === 'undefined' || !TPERRouting.partenzeFermata) return [];
    const chiave = f.id + '|' + routing.giorno;
    if (orariGiorno.chiave === chiave) return orariGiorno.elenco;
    let elenco = [];
    try {
      elenco = TPERRouting.partenzeFermata(f.id, dataDaGiornoEOra(routing.giorno, '12:00')) || [];
    } catch (errore) { elenco = []; }
    orariGiorno.chiave = chiave;
    orariGiorno.elenco = elenco;
    // Il filtro vale per la fermata e il giorno che si stanno guardando.
    orariGiorno.linea = null;
    return elenco;
  }

  function chipFiltroLinea(valore, testo) {
    const attivo = (orariGiorno.linea || '') === valore;
    return '<button type="button" class="chip-filtro' + (attivo ? ' attivo' : '') + '"' +
      ' data-linea="' + esc(valore) + '" aria-pressed="' + (attivo ? 'true' : 'false') + '">' +
      esc(testo) + '</button>';
  }

  // Il filtro ridisegna solo la sezione degli orari: il tempo reale sopra resta
  // com'è, senza una nuova chiamata a HelloBus.
  function filtraOrariLinea(valore) {
    orariGiorno.linea = valore || null;
    const sezione = document.querySelector('.orari-giorno');
    const fermata = fermataLive();
    if (!sezione || !fermata) return;
    sezione.outerHTML = orariGiornoHTML(fermata);
    aggiornaScrim();
  }

  // Tutte le corse della giornata, non solo il prossimo passaggio: il tempo
  // reale resta sopra, qui sotto c'è il quadro completo.
  function orariGiornoHTML(f) {
    if (!f || eIndirizzo(f)) return '';
    if (typeof TPERRouting === 'undefined' || !TPERRouting.partenzeFermata) return '';
    const pronti = typeof TPERRouting.disponibile === 'function' && TPERRouting.disponibile();
    if (!pronti) {
      return '<section class="orari-giorno"><h3 class="orari-titolo">Orari programmati</h3>' +
        '<p class="micro">Gli orari della giornata si caricano con la rete.</p></section>';
    }
    const elenco = partenzeDelGiorno(f);
    // Una corsa per riga non basta quando una linea passa ogni pochi minuti:
    // le chip filtrano senza aggiungere un'altra schermata.
    const linee = [];
    elenco.forEach((p) => {
      const nome = String(p.linea);
      if (linee.indexOf(nome) < 0) linee.push(nome);
    });
    linee.sort((a, b) => a.localeCompare(b, 'it', { numeric: true }));
    if (orariGiorno.linea && linee.indexOf(orariGiorno.linea) < 0) orariGiorno.linea = null;
    const scelte = orariGiorno.linea
      ? elenco.filter((p) => String(p.linea) === orariGiorno.linea)
      : elenco;
    const oggi = routing.giorno === oggiISO();
    const adesso = secondiDelGiorno(new Date());
    const riga = (p, passato) => {
      const voce = coloreLinea(p.linea);
      const colore = voce
        ? ' style="background:' + esc(voce[0]) + ';color:' + esc(Utilita.testoSuColore(voce[0], voce[1])) + '"'
        : '';
      // Il motore conosce solo gli id delle fermate: il nome del capolinea
      // arriva dall'elenco fermate dell'app.
      const capolinea = fermataPerId(p.capolineaId);
      const destinazione = capolinea ? capolinea.nome : (p.capolinea || '');
      return '<div class="ora-riga' + (passato ? ' passato' : '') + '">' +
        '<span class="ora">' + hhmm(p.orario) + '</span>' +
        '<span class="badge-linea"' + colore + '>' + esc(p.linea) + '</span>' +
        '<span class="ora-dest">' + esc(nomeBreve(destinazione)) + '</span></div>';
    };
    const passate = [];
    const future = [];
    scelte.forEach((p) => (oggi && p.orario < adesso ? passate : future).push(p));
    // Le corse già partite restano disponibili ma non rubano lo spazio a
    // quelle che devono ancora passare: la vista si apre su quelle di adesso.
    const archivio = passate.length && future.length
      ? '<details class="orari-passate"><summary>' + passate.length + ' corse già passate</summary>' +
        '<div class="ora-lista">' + passate.map((p) => riga(p, true)).join('') + '</div></details>'
      : passate.map((p) => riga(p, true)).join('');
    const filtro = linee.length > 1
      ? '<div class="chips-linea" role="group" aria-label="Filtra per linea">' +
        chipFiltroLinea('', 'Tutte') + linee.map((l) => chipFiltroLinea(l, l)).join('') + '</div>'
      : '';
    return '<section class="orari-giorno">' +
      '<h3 class="orari-titolo">Orari programmati · ' + scelte.length + '</h3>' +
      filtro +
      (elenco.length
        ? archivio + '<div class="ora-lista">' + future.map((p) => riga(p, false)).join('') + '</div>'
        : '<p class="micro">Nessun orario programmato per questo giorno.</p>') +
      '</section>';
  }

  // Vista orari: arrivi della fermata scelta, aggiornati ogni 30 secondi.
  function renderLive() {
    const box = $('vista-orari');
    if (!box) return;
    const fermata = fermataLive();
    if (fermata && live.stopId !== fermata.id) {
      live.stopId = fermata.id;
      live.items = [];
      live.ts = 0;
      live.stato = 'idle';
      live.avviso = '';
      live.aperto = -1;
      live.avvisa = null;
    }
    let html = '<div class="orari-testa"><div>' +
      '<h2 class="orari-nome">' + esc(fermata ? fermata.nome : 'Scegli una fermata') + '</h2>' +
      (fermata ? '<p class="orari-pos">' + esc(riferimentoFermata(fermata)) + '</p>' : '') +
      '</div>' +
      '<button type="button" class="btn-aggiorna' + (live.caricamento ? ' gira' : '') +
      '" data-azione="aggiorna" aria-label="Aggiorna gli arrivi"' + (fermata ? '' : ' disabled') + '>' +
      ICONA_REFRESH + '</button></div>';

    if (!fermata) {
      html += '<div class="box">Tocca una fermata sulla mappa per vedere gli orari.</div>';
    } else if (live.stato === 'senza-linee') {
      html += '<div class="box">Qui passano solo treni: per loro vale l\'orario programmato, non il tempo reale.</div>';
    } else if (live.stato === 'non-gestita') {
      // Non è un errore: gli orari programmati ci sono comunque, sotto.
      html += '<div class="box">Per questa linea il tempo reale non è disponibile: mostro gli orari programmati.</div>';
    } else {
      html += statoLiveHTML();
      // Avviso attivo: una riga sola, senza notifiche di sistema.
      if (live.avvisa) {
        const vicino = live.items.filter((a) => a.linea === live.avvisa.linea && a.ora === live.avvisa.ora)[0];
        const quanti = vicino ? minutiA(vicino.ora) : null;
        html += '<div class="avviso-attivo">' + (quanti != null && quanti <= 2
          ? 'Bus ' + esc(live.avvisa.linea) + ' a ' + Math.max(0, quanti) + ' min'
          : 'Avviso attivo: bus ' + esc(live.avvisa.linea) + ' delle ' + esc(live.avvisa.ora)) + '</div>';
      }
      if (live.stato === 'errore' && !live.items.length) {
        html += '<div class="box">Dati non aggiornati. ' +
          '<button type="button" class="link" data-azione="aggiorna">Riprova</button></div>';
      } else if (!live.items.length && !live.caricamento) {
        html += '<div class="box">Nessun passaggio in programma.</div>';
      } else {
        html += arriviHTML();
      }
    }
    html += orariGiornoHTML(fermata);
    box.innerHTML = html;
    aggiornaScrim();
  }

  function avviaTimerLive() {
    fermaTimerLive();
    timerLive = setInterval(() => {
      if (vistaAttiva === 'orari' && document.visibilityState === 'visible' && !live.caricamento) caricaLive(true);
    }, INTERVALLO_LIVE);
  }
  function fermaTimerLive() {
    if (timerLive) { clearInterval(timerLive); timerLive = null; }
  }

  /* ------------------------------------------------------------------ *
   * Viste del pannello
   * ------------------------------------------------------------------ */
  function mostraVista(nome) {
    vistaAttiva = nome;
    $('vista-percorso').hidden = nome !== 'percorso';
    $('vista-orari').hidden = nome !== 'orari';
    const corpo = $('sheet-corpo');
    if (corpo) corpo.scrollTop = 0;
    if (nome === 'orari') {
      renderLive();
      if (!live.items.length && !live.caricamento) caricaLive(false);
      avviaTimerLive();
    } else {
      fermaTimerLive();
    }
    aggiornaScrim();
  }
  // Quanto pannello si vede davvero: aggiorna --h-sheet e restituisce il valore,
  // così chi lo usa non deve rileggerlo dal DOM.
  // Il bordo del pannello si calcola dalla sua altezza e dalla traslazione che
  // gli stiamo dando, non leggendo il rect: durante un'animazione il rect è
  // ancora quello vecchio e comandi e attribuzione restavano indietro.
  function altezzaVisibile() {
    const pannello = $('sheet');
    const altezza = pannello.offsetHeight || 600;
    const top = window.innerHeight - altezza + traslazionePannello;
    const visibile = Math.max(120, window.innerHeight - top);
    document.documentElement.style.setProperty('--h-sheet', visibile + 'px');
    // Pannello quasi a tutto schermo: mappa e attribuzione si tolgono di mezzo.
    document.body.classList.toggle('pannello-alto', visibile > window.innerHeight * 0.62);
    return visibile;
  }

  function traslazionePer(stato) {
    const sheet = $('sheet');
    const altezza = sheet.offsetHeight || 600;
    if (stato === 'piena') return 0;
    // PEEK: si misura quanto occupano davvero i campi, la riga di data/ora e
    // il pulsante di ricerca, così nessuno dei tre resta tagliato dal bordo.
    const vista = $('vista-percorso');
    // Solo i primi tre blocchi contano: la lista delle fermate vicine e il
    // risultato del percorso stanno sotto e non devono allungare il PEEK.
    // Il contenuto si misura dal bordo del pannello, non dall'inizio della
    // vista: tra i due ci sono maniglia e padding, e il PEEK tagliava la
    // scheda proprio di quella misura.
    let contenuto = PEEK_VISIBILE - 28;
    if (vista && !vista.hidden) {
      const ultimo = vista.querySelector('[data-azione="cerca"]') || $('btn-quando');
      if (ultimo) contenuto = Math.max(0, ultimo.getBoundingClientRect().bottom - sheet.getBoundingClientRect().top);
    }
    const peekVisibile = Math.max(120, Math.min(altezza - 96, contenuto + 28));
    const peek = Math.max(0, altezza - peekVisibile);
    if (stato === 'peek') return Math.round(peek);
    // HALF: il 45% dello schermo, sempre sopra il punto ridotto.
    const meta = Math.max(0, Math.round(altezza - Math.min(window.innerHeight * 0.45, altezza - 96)));
    return Math.round(Math.min(meta, peek));
  }

  // Posizione del pannello in un unico posto: il dito riparte sempre da dove
  // il pannello è davvero, non dallo stato "già impostato" mentre l'animazione
  // precedente è ancora in corso (era il salto a inizio gesto).
  let traslazionePannello = 0;
  let framePannello = null;

  function aggiornaFisicaPannello() {
    altezzaVisibile();
    aggiornaScrim();
    aggiornaBarra();
  }

  function applicaTrasformazione(pixel, animato, silenzioso) {
    const sheet = $('sheet');
    traslazionePannello = Math.max(0, Math.round(pixel));
    // Comandi e attribuzione seguono il pannello: durante un'animazione sì,
    // durante il dito no, altrimenti arrivano dopo la mano.
    document.body.classList.toggle('pannello-animato', !!animato);
    sheet.style.transition = animato ? 'transform .34s cubic-bezier(.22,.9,.28,1)' : 'none';
    sheet.style.transform = 'translateY(' + traslazionePannello + 'px)';
    // Il pannello tradotto verso il basso lascia il fondo del corpo sotto il
    // bordo dello schermo: scorrendo fino in fondo gli ultimi elementi
    // (pulsanti e link) restavano invisibili. Il padding pari allo scostamento
    // li riporta a portata di scorrimento.
    const corpo = $('sheet-corpo');
    if (corpo && !silenzioso) {
      corpo.style.paddingBottom = 'calc(24px + env(safe-area-inset-bottom, 0px) + ' + traslazionePannello + 'px)';
    }
    // Durante il dito si aggiorna al massimo una volta per frame: le letture di
    // layout a ogni pointermove erano la causa degli scatti.
    if (silenzioso) {
      if (framePannello) return;
      framePannello = requestAnimationFrame(() => {
        framePannello = null;
        aggiornaFisicaPannello();
      });
      return;
    }
    aggiornaFisicaPannello();
  }

  // La sfumatura in basso compare solo se c'è ancora contenuto sotto il bordo
  // dello schermo: segnala che il pannello continua, senza tagli netti a metà riga.
  function aggiornaScrim() {
    const corpo = $('sheet-corpo');
    const scrim = $('scrim-basso');
    if (!corpo || !scrim) return;
    // Nella posizione ridotta il pannello si ferma su un confine netto (sotto i
    // comandi data/ora), quindi non c'è niente da ammorbidire.
    if (statoSheet === 'peek' && !trascinando) {
      scrim.hidden = true;
      return;
    }
    const visibile = Math.max(0, window.innerHeight - corpo.getBoundingClientRect().top);
    scrim.hidden = corpo.scrollTop + visibile >= corpo.scrollHeight - 4;
  }

  // FULL = 85% dello schermo: sopra il pannello resta sempre un pezzo di mappa.
  function adattaAltezzaSheet() {
    const sheet = $('sheet');
    if (!sheet) return;
    const altezza = Math.max(280, Math.min(760, Math.round(window.innerHeight * 0.85)));
    if (Math.abs((sheet.offsetHeight || 0) - altezza) <= 1) return;
    sheet.style.height = altezza + 'px';
    // Cambiando altezza cambiano anche i punti di aggancio: senza questo il
    // pannello restava a metà (succedeva dopo il caricamento dei font) e il
    // primo gesto faceva uno scatto per tornare al punto giusto.
    if (!trascinando) applicaTrasformazione(traslazionePer(statoSheet), false);
  }

  function impostaSheet(stato) {
    const cambiato = stato !== statoSheet;
    statoSheet = stato;
    const pannello = $('sheet');
    if (pannello) pannello.setAttribute('data-stato', stato);
    adattaAltezzaSheet();
    applicaTrasformazione(traslazionePer(stato), true);
    aggiornaBarra();
    // Lo spazio visibile cambia con il pannello: il percorso si reinquadra, ma
    // solo quando il pannello si muove davvero (prima anche un semplice resize
    // o un richiamo identico spostavano la mappa).
    if (cambiato && routing.stato === 'ok') setTimeout(() => inquadraPercorso(400), 340);
  }

  function cicloSheet() {
    if (sopprimiClick) return;
    // Il tocco sul pomello fa il giro completo: chiuso → metà → tutto → chiuso.
    if (statoSheet === 'peek') impostaSheet('meta');
    else if (statoSheet === 'meta') impostaSheet('piena');
    else impostaSheet('peek');
  }

  function traslazioneAttuale() {
    const matrice = new DOMMatrixReadOnly(getComputedStyle($('sheet')).transform);
    return isFinite(matrice.m42) ? Math.max(0, matrice.m42) : traslazionePannello;
  }

  // Punti di aggancio reali, non una stima: così lo snap non salta quando la
  // posizione ridotta dipende dall'altezza della riga data/ora.
  function puntiSheet() {
    return [
      { stato: 'piena', valore: traslazionePer('piena') },
      { stato: 'meta', valore: traslazionePer('meta') },
      { stato: 'peek', valore: traslazionePer('peek') }
    ].sort((a, b) => a.valore - b.valore);
  }

  const SNAP_INERZIA = 160;   // ms di proiezione della velocità del gesto
  const SNAP_COLPO = 0.35;    // px/ms: oltre, il gesto sceglie la direzione

  function concludiTrascinamento(velocita) {
    const sheet = $('sheet');
    trascinando = false;
    sheet.classList.remove('trascinando');
    const attuale = traslazioneAttuale();
    const punti = puntiSheet();
    const minimo = punti[0].valore;
    const massimo = punti[punti.length - 1].valore;
    const v = Math.max(-3, Math.min(3, isFinite(velocita) ? velocita : 0));
    // Dove finirebbe il pannello lasciandolo andare con la sua inerzia: la
    // velocità conta più della distanza già percorsa, come in un carrello.
    const proiezione = Math.max(minimo, Math.min(massimo, attuale + v * SNAP_INERZIA));
    // Un colpo deciso deve cambiare stato anche se il pannello è più vicino
    // all'altro punto: si sceglie solo tra i punti nella direzione del gesto.
    let candidati = punti;
    if (v > SNAP_COLPO) candidati = punti.filter((p) => p.valore > attuale + 4);
    else if (v < -SNAP_COLPO) candidati = punti.filter((p) => p.valore < attuale - 4);
    if (!candidati.length) candidati = punti;
    const scelto = candidati.reduce((migliore, p) =>
      Math.abs(p.valore - proiezione) < Math.abs(migliore.valore - proiezione) ? p : migliore, candidati[0]);
    sopprimiClick = true;
    setTimeout(() => { sopprimiClick = false; }, 350);
    impostaSheet(scelto.stato);
  }

  function abilitaTrascinamento(elemento) {
    let idPuntatore = null;
    let inizioY = 0;
    let inizioX = 0;
    let iniziale = 0;
    let massimo = 0;
    let ultimoY = 0;
    let ultimoT = 0;
    let velocita = 0;
    let attivo = false;
    const sheet = $('sheet');

    const muovi = (evento) => {
      if (evento.pointerId !== idPuntatore) return;
      const dy = evento.clientY - inizioY;
      if (!attivo) {
        if (Math.abs(dy) < 3) return;
        if (Math.abs(evento.clientX - inizioX) > Math.abs(dy) * 1.5) return;
        attivo = true;
        trascinando = true;
        sheet.classList.add('trascinando');
        sheet.style.transition = 'none';
      }
      if (evento.cancelable) evento.preventDefault();
      const ora = performance.now();
      if (ora > ultimoT) velocita = (evento.clientY - ultimoY) / (ora - ultimoT);
      ultimoY = evento.clientY;
      ultimoT = ora;
      // Il pannello si ferma sul punto ridotto vero, non a "altezza - 120":
      // prima si poteva trascinarlo nel vuoto sotto il bordo dello schermo.
      let pixel = iniziale + dy;
      if (pixel < 0) pixel = 0;
      else if (pixel > massimo) pixel = massimo + Math.min(28, (pixel - massimo) * 0.3);
      applicaTrasformazione(pixel, false, true);
    };

    const fine = (evento) => {
      if (evento.pointerId !== idPuntatore) return;
      idPuntatore = null;
      elemento.removeEventListener('pointermove', muovi);
      elemento.removeEventListener('pointerup', fine);
      elemento.removeEventListener('pointercancel', fine);
      if (!attivo) {
        // Un semplice tocco non deve congelare il pannello a metà animazione:
        // si riporta al punto del suo stato.
        const target = traslazionePer(statoSheet);
        if (Math.abs(traslazioneAttuale() - target) > 1) applicaTrasformazione(target, true);
        return;
      }
      attivo = false;
      if (performance.now() - ultimoT > 140) velocita = 0;
      concludiTrascinamento(velocita);
    };

    elemento.addEventListener('pointerdown', (evento) => {
      if (idPuntatore !== null) return;
      if (evento.button !== undefined && evento.button !== 0) return;
      idPuntatore = evento.pointerId;
      inizioY = ultimoY = evento.clientY;
      inizioX = evento.clientX;
      // Fermare subito l'animazione in corso: così la posizione letta è quella
      // vera e il gesto non "salta" al primo movimento.
      sheet.style.transition = 'none';
      iniziale = traslazioneAttuale();
      traslazionePannello = iniziale;
      const punti = puntiSheet();
      massimo = punti[punti.length - 1].valore;
      ultimoT = performance.now();
      velocita = 0;
      attivo = false;
      try { elemento.setPointerCapture(evento.pointerId); } catch (errore) { /* mouse sintetico */ }
      elemento.addEventListener('pointermove', muovi);
      elemento.addEventListener('pointerup', fine);
      elemento.addEventListener('pointercancel', fine);
    });
  }

  // Trascinamento dalla parte scorrevole: in cima al contenuto il gesto apre
  // o chiude il pannello, altrimenti resta lo scroll nativo del browser.
  function abilitaScorrimentoSheet() {
    const corpo = $('sheet-corpo');
    const sheet = $('sheet');
    let inizioY = 0;
    let inizioX = 0;
    let iniziale = 0;
    let massimo = 0;
    let ultimoY = 0;
    let ultimoT = 0;
    let velocita = 0;
    let attivo = false;
    let decisione = 'attesa';   // 'attesa' | 'pannello' | 'browser'

    const rilascia = () => {
      if (!attivo) {
        // Tocco che non è diventato trascinamento (o gesto lasciato al
        // browser): il pannello torna al punto del suo stato se era a metà.
        if (decisione === 'attesa') {
          const target = traslazionePer(statoSheet);
          if (Math.abs(traslazioneAttuale() - target) > 1) applicaTrasformazione(target, true);
        }
        decisione = 'attesa';
        return;
      }
      attivo = false;
      decisione = 'attesa';
      if (performance.now() - ultimoT > 140) velocita = 0;
      concludiTrascinamento(velocita);
    };

    const muovi = (evento) => {
      if (evento.touches.length !== 1) { rilascia(); return; }
      if (decisione === 'browser') return;
      const tocco = evento.touches[0];
      const dy = tocco.clientY - inizioY;
      if (decisione === 'attesa') {
        if (Math.abs(dy) < 4) return;
        if (Math.abs(tocco.clientX - inizioX) > Math.abs(dy) * 0.9) {
          decisione = 'browser';
          return;
        }
        // La scelta si fa al primo movimento, non dopo una soglia: quando lo
        // scroll nativo è già partito il gesto non è più annullabile, ed era
        // il motivo per cui "scorrere dentro per aprire" funzionava a metà.
        const apre = dy < 0 && iniziale > 1;
        const chiude = dy > 0 && corpo.scrollTop <= 0 && iniziale < massimo - 1;
        if (!apre && !chiude) {
          decisione = 'browser';
          return;
        }
        decisione = 'pannello';
        attivo = true;
        trascinando = true;
        sheet.classList.add('trascinando');
        sheet.style.transition = 'none';
        iniziale = traslazioneAttuale();
      }
      if (evento.cancelable) evento.preventDefault();
      const ora = performance.now();
      if (ora > ultimoT) velocita = (tocco.clientY - ultimoY) / (ora - ultimoT);
      ultimoY = tocco.clientY;
      ultimoT = ora;
      let pixel = iniziale + dy;
      if (pixel < 0) pixel = 0;
      else if (pixel > massimo) pixel = massimo + Math.min(28, (pixel - massimo) * 0.3);
      applicaTrasformazione(pixel, false, true);
    };

    corpo.addEventListener('touchstart', (evento) => {
      if (trascinando || evento.touches.length !== 1) return;
      const tocco = evento.touches[0];
      inizioY = ultimoY = tocco.clientY;
      inizioX = tocco.clientX;
      iniziale = traslazioneAttuale();
      const punti = puntiSheet();
      massimo = punti[punti.length - 1].valore;
      ultimoT = performance.now();
      velocita = 0;
      attivo = false;
      decisione = 'attesa';
    }, { passive: true });
    corpo.addEventListener('touchmove', muovi, { passive: false });
    corpo.addEventListener('touchend', rilascia);
    corpo.addEventListener('touchcancel', rilascia);
  }

  /* ------------------------------------------------------------------ *
   * Tab Info
   * ------------------------------------------------------------------ */
  /* ------------------------------------------------------------------ *
   * Menu laterale
   * ------------------------------------------------------------------ */
  function renderInfo() {
    const box = $('menu-info-corpo');
    if (!box || box.dataset.pronto === '1') return;
    box.dataset.pronto = '1';
    box.innerHTML =
      '<div><h3>Tempo reale</h3><p>Gli arrivi arrivano da HelloBus, il servizio TPER. LIVE = posizione reale del bus. ORARIO = orario programmato. Per i treni esiste solo l\'orario programmato.</p></div>' +
      '<div><h3>Dati</h3><p>Fermate, zone e linee: open data TPER / Regione Emilia-Romagna (CC BY 3.0 IT). Orari bus: GTFS TPER. Orari treni: GTFS Trenitalia (CC BY 4.0), conversione deryclem/trenitalia-gtfs. Percorsi a piedi: OSRM / OpenStreetMap.</p>' +
      '<p>Treni coperti: Bologna C.le, Imola, Bologna–Pianoro e la linea S2A Bologna–Vignola. La S1 Porretta non è inclusa.</p>' +
      '<p>Fermate aggiornate al ' + esc(aggiornato || 'non disponibile') + '. Prezzi indicativi: verifica su tper.it.</p>' +
      '<a href="https://www.tper.it" target="_blank" rel="noopener">Apri tper.it</a></div>' +
      '<div><h3>Relay orari</h3><p>HelloBus non accetta le chiamate del browser (CORS): l\'app passa da un relay pubblico. Puoi usarne uno tuo, con {url} al posto dell\'indirizzo.</p>' +
      '<div class="campo-relay"><input id="input-proxy" type="text" placeholder="https://mio-relay.example/?url={url}" value="' + esc(leggi(K_PROXY) || '') + '">' +
      '<button type="button" data-azione="salva-proxy">Salva</button></div>' +
      '<button type="button" data-azione="azzera-proxy">Usa il relay predefinito</button></div>' +
      '<p>App non ufficiale, non affiliata a TPER.</p>';
  }

  function renderLogErrori() {
    const box = $('log-errori');
    if (!box) return;
    const elenco = leggiJSON(K_ERRORI) || [];
    if (!elenco.length) {
      box.innerHTML = '<p>Nessun errore registrato.</p>';
      return;
    }
    box.innerHTML = elenco.slice(0, 10).map((voce) => {
      const quando = new Date(voce.ts || Date.now()).toLocaleString('it-IT');
      return '<div class="voce-log"><b>' + esc(voce.tipo || 'errore') + '</b> · ' + esc(quando) +
        '<br>' + esc(voce.messaggio || '') + '</div>';
    }).join('') + '<button type="button" class="link-mini" data-azione="cancella-log">Cancella il log</button>';
  }

  function sincronizzaMenu() {
    renderPreferiti();
    const check = $('menu-abbonamento');
    if (check) check.checked = abbonamento;
    const voceErrori = $('menu-errori');
    if (voceErrori) {
      const quanti = (leggiJSON(K_ERRORI) || []).length;
      voceErrori.hidden = quanti === 0;
      const conteggio = $('menu-errori-conteggio');
      if (conteggio) conteggio.textContent = quanti ? String(quanti) : '';
    }
    const recente = $('menu-recente');
    const vuoto = $('menu-recente-vuoto');
    if (recente && vuoto) {
      if (sel.partenza && sel.destinazione) {
        recente.innerHTML = '<span>' + esc(nomeBreve(sel.partenza.nome)) + ' → ' + esc(nomeBreve(sel.destinazione.nome)) + '</span>' +
          '<small>' + esc(quandoEtichetta()) + '</small>';
        recente.hidden = false;
        vuoto.hidden = true;
      } else {
        recente.hidden = true;
        vuoto.hidden = false;
      }
    }
    const statoPosizione = $('menu-posizione-stato');
    if (statoPosizione) statoPosizione.textContent = posizioneUtente ? 'Attiva' : 'Trova';
    const voceCriterio = $('menu-criterio');
    if (voceCriterio) {
      const scelte = parseInt(leggi(K_CRITERIO_SCELTE), 10) || 0;
      voceCriterio.hidden = scelte < 3 || leggi(K_CRITERIO_PROPOSTO) === '1' ||
        criterioPredefinito() === 'ottimizzato';
    }
  }

  function apriMenu() {
    const drawer = $('drawer');
    if (!drawer) return;
    sincronizzaMenu();
    renderInfo();
    drawer.classList.add('aperto');
    drawer.setAttribute('aria-hidden', 'false');
    $('drawer-velo').hidden = false;
    $('btn-menu').setAttribute('aria-expanded', 'true');
  }

  function chiudiMenu() {
    const drawer = $('drawer');
    if (!drawer) return;
    drawer.classList.remove('aperto');
    drawer.setAttribute('aria-hidden', 'true');
    $('drawer-velo').hidden = true;
    $('btn-menu').setAttribute('aria-expanded', 'false');
    if (drawer.contains(document.activeElement)) document.activeElement.blur();
  }

  /* ------------------------------------------------------------------ *
   * Geolocalizzazione
   * ------------------------------------------------------------------ */
  function vaiVicino() {
    if (!navigator.geolocation) {
      mostraToast('Geolocalizzazione non supportata da questo browser');
      return;
    }
    avviaGps();
    mostraToast('Cerco la tua posizione…');
    // Con il permesso già negato il browser può non richiamare mai il callback
    // d'errore: il messaggio restava su "Cerco la tua posizione…" per sempre.
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'geolocation' }).then((stato) => {
        if (stato.state === 'denied') {
          mostraToast('Posizione bloccata: consenti l\'accesso dal browser');
        }
      }).catch(() => { /* Permissions API assente: vale il timeout */ });
    }
    navigator.geolocation.getCurrentPosition((posizione) => {
      mostraPosizioneUtente(posizione);
      const vicine = senzaDoppioni(fermateVicine(posizione.coords.latitude, posizione.coords.longitude, 8)).slice(0, 6);
      if (mappa) {
        mappa.flyTo({
          center: [posizione.coords.longitude, posizione.coords.latitude],
          zoom: 15,
          offset: [0, -120],
          duration: durataMovimento(900)
        });
      }
      mostraVista('percorso');
      impostaSheet('meta');
      renderPercorso();
      if (vicine.length) mostraToast('Trovate ' + vicine.length + ' fermate vicine');
    }, () => {
      mostraToast('Posizione non disponibile: controlla i permessi del browser');
    }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
  }

  /* ------------------------------------------------------------------ *
   * PWA
   * ------------------------------------------------------------------ */
  let ricaricaDaAggiornamento = false;

  // L'aggiornamento è una voce del menu: niente banner sopra la mappa.
  function mostraAvvisoAggiornamento(registrazione) {
    const voce = $('menu-aggiorna');
    if (!voce || !voce.hidden) return;
    voce.hidden = false;
    voce.onclick = () => {
      voce.hidden = true;
      ricaricaDaAggiornamento = true;
      const nuovo = registrazione.waiting || registrazione.installing;
      if (nuovo) nuovo.postMessage({ type: 'SKIP_WAITING' });
      else window.location.reload();
    };
  }

  function registraServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    // updateViaCache: 'none' evita che il browser serva dalla cache HTTP una
    // versione vecchia del service worker (e quindi dell'app).
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((registrazione) => {
      // Versione nuova già pronta da una visita precedente.
      if (registrazione.waiting && navigator.serviceWorker.controller) mostraAvvisoAggiornamento(registrazione);
      registrazione.addEventListener('updatefound', () => {
        const nuovo = registrazione.installing;
        if (!nuovo) return;
        nuovo.addEventListener('statechange', () => {
          if (nuovo.state === 'installed' && navigator.serviceWorker.controller) {
            mostraAvvisoAggiornamento(registrazione);
          }
        });
      });
    }).catch(() => { /* non bloccante */ });

    // La pagina si ricarica solo dopo che l'utente ha accettato l'aggiornamento.
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!ricaricaDaAggiornamento) return;
      ricaricaDaAggiornamento = false;
      window.location.reload();
    });

    // Tocco su una notifica mentre l'app è già aperta: il service worker non
    // può aprirla due volte, quindi manda la fermata qui.
    navigator.serviceWorker.addEventListener('message', (evento) => {
      const dati = evento.data || {};
      if (dati.tipo !== 'fermata') return;
      const fermata = fermataPerId(dati.id);
      if (fermata) apriOrari(fermata);
    });
  }

  function gestisciInstallazione() {
    const voce = $('menu-installa');
    window.addEventListener('beforeinstallprompt', (evento) => {
      evento.preventDefault();
      eventoInstallazione = evento;
      if (voce) voce.hidden = false;
    });
    const installa = async () => {
      if (voce) voce.hidden = true;
      if (!eventoInstallazione) {
        mostraToast('Usa il menu del browser → "Aggiungi a schermata home"');
        return;
      }
      eventoInstallazione.prompt();
      await eventoInstallazione.userChoice;
      eventoInstallazione = null;
    };
    if (voce) voce.addEventListener('click', installa);
    window.installaApp = installa;
  }

  /* ------------------------------------------------------------------ *
   * Eventi
   * ------------------------------------------------------------------ */
  function collegaEventi() {
    // ---- Barra superiore ----
    $('btn-menu').addEventListener('click', apriMenu);
    $('drawer-chiudi').addEventListener('click', chiudiMenu);
    $('drawer-velo').addEventListener('click', chiudiMenu);
    // ---- Prima apertura e tasto indietro ----
    $('ob-avanti').addEventListener('click', () => {
      const ultima = document.querySelectorAll('.ob-slide').length - 1;
      if (onboarding.slide >= ultima) { chiudiOnboarding(); return; }
      onboarding.slide += 1;
      aggiornaOnboarding();
    });
    $('ob-salta').addEventListener('click', chiudiOnboarding);
    window.addEventListener('popstate', indietroBrowser);
    $('menu-errori').addEventListener('click', () => {
      const box = $('log-errori');
      if (!box) return;
      box.hidden = !box.hidden;
      if (!box.hidden) renderLogErrori();
    });
    $('btn-geo').addEventListener('click', vaiVicino);
    $('btn-inquadra').addEventListener('click', () => {
      if (routing.stato === 'ok' && ultimeFeatures.length) inquadraPercorso(400);
      else inquadra();
    });
    $('btn-indietro').addEventListener('click', () => {
      if (vistaAttiva === 'orari') { mostraVista('percorso'); impostaSheet('meta'); return; }
      if (statoSheet === 'piena') { impostaSheet('meta'); return; }
      if (statoSheet === 'meta') { impostaSheet('peek'); return; }
      // Dalla posizione ridotta si torna al menu principale: qui la navigazione
      // si azzera del tutto, non resta solo il campo destinazione svuotato.
      if (sel.destinazione) azzeraNavigazione();
    });

    // ---- Mini-card fermata ----
    $('mini-chiudi').addEventListener('click', chiudiMini);
    $('mini-fermata').addEventListener('click', (evento) => {
      const bottone = evento.target.closest('[data-mini]');
      if (!bottone || !miniFermata) return;
      const azione = bottone.getAttribute('data-mini');
      if (azione === 'orari') { apriOrari(miniFermata); return; }
      const f = miniFermata;
      chiudiMini();
      selezionaFermata(azione, f);
    });

    // ---- Menu laterale ----
    $('menu-abbonamento').addEventListener('change', (evento) => {
      impostaAbbonamento(evento.target.checked);
      renderPercorso();
    });
    $('menu-posizione').addEventListener('click', () => { chiudiMenu(); vaiVicino(); });
    $('menu-linee').addEventListener('change', (evento) => {
      mostraLineeTutte(evento.target.checked);
    });
    $('menu-recente').addEventListener('click', () => {
      chiudiMenu();
      routing.chiave = null;
      mostraVista('percorso');
      impostaSheet('meta');
      calcolaPercorso();
    });
    $('menu-info').addEventListener('toggle', () => { if ($('menu-info').open) renderInfo(); });
    $('menu-criterio').addEventListener('click', () => {
      scrivi(K_CRITERIO_DEFAULT, 'ottimizzato');
      scrivi(K_CRITERIO_PROPOSTO, '1');
      $('menu-criterio').hidden = true;
      chiudiMenu();
      mostraToast('Criterio predefinito: Ottimizzato');
    });
    $('drawer').addEventListener('click', (evento) => {
      const pulsante = evento.target.closest('[data-azione]');
      if (!pulsante) return;
      const azione = pulsante.getAttribute('data-azione');
      if (azionePreferito(azione, pulsante)) return;
      if (azione === 'salva-proxy') {
        const valore = ($('input-proxy').value || '').trim();
        if (valore) scrivi(K_PROXY, valore); else localStorage.removeItem(K_PROXY);
        live.items = []; live.ts = 0; live.stato = 'idle';
        mostraToast(valore ? 'Relay salvato' : 'Relay predefinito ripristinato');
        caricaLive(true);
      }
      if (azione === 'cancella-log') {
        localStorage.removeItem(K_ERRORI);
        renderLogErrori();
        sincronizzaMenu();
      }
      if (azione === 'azzera-proxy') {
        localStorage.removeItem(K_PROXY);
        const campo = $('input-proxy');
        if (campo) campo.value = '';
        live.items = []; live.ts = 0; live.stato = 'idle';
        mostraToast('Relay predefinito ripristinato');
        caricaLive(true);
      }
      if (azione === 'installa') {
        if (window.installaApp) window.installaApp();
        else mostraToast('Usa il menu del browser → "Aggiungi a schermata home"');
      }
    });
    document.addEventListener('keydown', (evento) => {
      if (evento.key !== 'Escape') return;
      if ($('drawer').classList.contains('aperto')) { chiudiMenu(); return; }
      if (!$('cerca').hidden) { chiudiOverlay(); return; }
      if (miniFermata) { chiudiMini(); return; }
    });

    // ---- Ricerca a tutto schermo ----
    const inputCerca = $('cerca-input');
    const cercaTesto = debounce(() => {
      if (!campoAttivo) return;
      apriSuggerimenti(campoAttivo, inputCerca.value);
    }, 260);
    inputCerca.addEventListener('input', () => { aggiornaPulisci(); cercaTesto(); });
    inputCerca.addEventListener('keydown', (evento) => {
      if (evento.key === 'Enter') {
        evento.preventDefault();
        const primo = $('overlay-lista').querySelector('[data-voce], [data-indirizzo]');
        if (primo) primo.click();
      } else if (evento.key === 'Escape') {
        chiudiOverlay();
      }
    });
    $('cerca-indietro').addEventListener('click', chiudiOverlay);
    // Focus trap: con la ricerca aperta il Tab gira dentro l'overlay, non
    // finisce sulla mappa o sul pannello che stanno sotto.
    $('cerca').addEventListener('keydown', (evento) => {
      if (evento.key !== 'Tab') return;
      const elementi = Array.prototype.filter.call(
        $('cerca').querySelectorAll('button, input, [tabindex]:not([tabindex="-1"])'),
        (el) => !el.hidden && el.offsetParent !== null
      );
      if (!elementi.length) return;
      const primo = elementi[0];
      const ultimo = elementi[elementi.length - 1];
      if (evento.shiftKey && document.activeElement === primo) {
        evento.preventDefault();
        ultimo.focus();
      } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault();
        primo.focus();
      }
    });
    $('cerca-pulisci').addEventListener('click', () => {
      inputCerca.value = '';
      aggiornaPulisci();
      apriSuggerimenti(campoAttivo, '');
      inputCerca.focus();
    });
    $('overlay-lista').addEventListener('click', (evento) => {
      // Recenti modificabili: la X toglie la voce, "Modifica" mostra le X.
      const rimuovi = evento.target.closest('[data-rimuovi]');
      if (rimuovi) {
        const id = rimuovi.getAttribute('data-rimuovi');
        const ids = (leggiJSON(K_RECENTI) || []).filter((voce) => voce !== id);
        scrivi(K_RECENTI, JSON.stringify(ids));
        apriSuggerimenti(campoAttivo, suggerimenti.query);
        return;
      }
      const modifica = evento.target.closest('[data-azione="modifica-recenti"]');
      if (modifica) {
        suggerimenti.modifica = !suggerimenti.modifica;
        disegnaSuggerimenti();
        return;
      }
      const chip = evento.target.closest('[data-chip]');
      if (chip) {
        const testo = chip.getAttribute('data-chip') || '';
        inputCerca.value = testo;
        aggiornaPulisci();
        apriSuggerimenti(campoAttivo, testo);
        inputCerca.focus();
        return;
      }
      const miaPosizione = evento.target.closest('[data-posizione]');
      if (miaPosizione) {
        if (!posizioneUtente) return;
        const vicina = fermateVicine(posizioneUtente.lat, posizioneUtente.lon, 1)[0];
        scegliLuogo('partenza', {
          id: 'geo:' + posizioneUtente.lat.toFixed(5) + ',' + posizioneUtente.lon.toFixed(5),
          nome: 'La mia posizione',
          indirizzo: '',
          lat: posizioneUtente.lat,
          lon: posizioneUtente.lon,
          zona: vicina ? vicina.zona : '500',
          tipo: 'indirizzo',
          genere: 'indirizzo',
          categoria: 'Posizione attuale',
          gps: true
        });
        return;
      }
      const indirizzo = evento.target.closest('[data-indirizzo]');
      if (indirizzo) {
        const lat = parseFloat(indirizzo.getAttribute('data-lat'));
        const lon = parseFloat(indirizzo.getAttribute('data-lon'));
        if (!isFinite(lat) || !isFinite(lon)) return;
        const vicina = fermateVicine(lat, lon, 1)[0];
        const ruolo = indirizzo.getAttribute('data-ruolo') || campoAttivo || 'destinazione';
        scegliLuogo(ruolo, {
          id: 'geo:' + lat.toFixed(5) + ',' + lon.toFixed(5),
          nome: indirizzo.getAttribute('data-nome') || 'Luogo',
          indirizzo: indirizzo.getAttribute('data-dettaglio') || '',
          lat: lat,
          lon: lon,
          zona: vicina ? vicina.zona : '500',
          tipo: 'indirizzo',
          genere: indirizzo.getAttribute('data-genere') || 'indirizzo',
          categoria: indirizzo.getAttribute('data-categoria') || 'Indirizzo'
        });
        return;
      }
      const voce = evento.target.closest('[data-voce]');
      if (!voce) return;
      const fermata = fermataPerId(voce.getAttribute('data-voce'));
      if (!fermata) return;
      const ruolo = voce.getAttribute('data-ruolo') || campoAttivo || 'destinazione';
      scegliLuogo(ruolo, fermata);
    });

    // ---- Pannello ----
    $('grab').addEventListener('click', cicloSheet);
    $('grab').addEventListener('keydown', (evento) => {
      if (evento.key === 'Enter' || evento.key === ' ') { evento.preventDefault(); cicloSheet(); }
    });
    abilitaTrascinamento($('grab'));
    abilitaScorrimentoSheet();
    $('sheet-corpo').addEventListener('scroll', aggiornaScrim, { passive: true });
    $('sheet-corpo').addEventListener('click', (evento) => {
      if (sopprimiClick) { evento.preventDefault(); evento.stopPropagation(); sopprimiClick = false; return; }
      const campo = evento.target.closest('[data-campo]');
      if (campo) { apriCerca(campo.getAttribute('data-campo')); return; }
      const chip = evento.target.closest('[data-criterio]');
      if (chip) { impostaCriterio(chip.getAttribute('data-criterio')); return; }
      const chipLinea = evento.target.closest('[data-linea]');
      if (chipLinea) { filtraOrariLinea(chipLinea.getAttribute('data-linea')); return; }
      const opzione = evento.target.closest('[data-opzione]');
      if (opzione) {
        if (opzione.getAttribute('data-opzione') === 'piedi') { mostraPiedi(); return; }
        const indice = parseInt(opzione.getAttribute('data-opzione'), 10);
        if (routing.opzioni && routing.opzioni[indice]) {
          routing.aperto = indice;
          routing.esito = routing.opzioni[indice];
          disegnaTracciato();
          renderPercorso();
        }
        return;
      }
      // Timeline degli arrivi: la riga si apre e mostra il dettaglio della corsa.
      const arrivo = evento.target.closest('[data-arrivo]');
      if (arrivo) {
        const indice = parseInt(arrivo.getAttribute('data-arrivo'), 10);
        live.aperto = live.aperto === indice ? -1 : indice;
        renderLive();
        return;
      }
      const pulsante = evento.target.closest('[data-azione]');
      if (pulsante) {
        const azione = pulsante.getAttribute('data-azione');
        if (azione === 'avvisa') {
          const linea = pulsante.getAttribute('data-avvisa-linea');
          const ora = pulsante.getAttribute('data-avvisa-ora');
          live.avvisa = (live.avvisa && live.avvisa.linea === linea && live.avvisa.ora === ora)
            ? null : { linea: linea, ora: ora };
          renderLive();
        }
        if (azione === 'spiega-abbonamento') {
          const testo = $('spiega-abbonamento');
          if (testo) {
            testo.hidden = !testo.hidden;
            pulsante.setAttribute('aria-expanded', testo.hidden ? 'false' : 'true');
          }
        }
        if (azione === 'cerca') {
          if (!sel.destinazione) apriCerca(sel.partenza ? 'destinazione' : 'partenza');
          else { routing.chiave = null; impostaSheet('meta'); calcolaPercorso(); }
        }
        if (azione === 'dettagli') impostaSheet('piena');
        if (azione === 'chip-cerca') {
          const testo = pulsante.getAttribute('data-testo') || '';
          apriCerca('destinazione');
          const input = $('cerca-input');
          if (input) {
            input.value = testo;
            aggiornaPulisci();
            apriSuggerimenti('destinazione', testo);
          }
        }
        if (azionePreferito(azione, pulsante)) return;
        if (azione === 'usa-posizione') vaiVicino();
        if (azione === 'altre') {
          alternativeAperte = !alternativeAperte;
          if (alternativeAperte) impostaSheet('piena');
          renderPercorso();
        }
        if (azione === 'inverti') {
          const partenza = sel.partenza;
          sel.partenza = sel.destinazione;
          sel.destinazione = partenza;
          impostaInput('partenza');
          impostaInput('destinazione');
          aggiornaMarker();
          salvaTratta();
          live.fermata = null;
          live.items = [];
          live.ts = 0;
          live.stato = 'idle';
          routing.chiave = null;
          inquadra();
          calcolaPercorso();
        }
        if (azione === 'avvia-navigazione') avviaNavigazione();
        if (azione === 'ora-adesso') aggiornaQuando(oggiISO(), oraAdesso(), true);
        if (azione === 'tra-un-ora') {
          const d = new Date(Date.now() + 60 * 60000);
          d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5, 0, 0);
          aggiornaQuando(isoDi(d), due(d.getHours()) + ':' + due(d.getMinutes()), false);
        }
        if (azione === 'modo-partenza') impostaModo('partenza');
        if (azione === 'modo-arrivo') impostaModo('arrivo');
        if (azione === 'riprova-percorso') {
          routing.chiave = null;
          calcolaPercorso();
        }
        if (azione === 'prova-domani') {
          const domani = new Date();
          domani.setDate(domani.getDate() + 1);
          aggiornaQuando(isoDi(domani), '08:00');
        }
        if (azione === 'aggiorna') caricaLive(true);
        if (azione === 'torna-bus') {
          routing.stato = 'ok';
          routing.piedi = null;
          disegnaPercorso();
        }
        return;
      }
      const voce = evento.target.closest('[data-voce]');
      if (voce) {
        const fermata = fermataPerId(voce.getAttribute('data-voce'));
        if (fermata) selezionaFermata(voce.getAttribute('data-ruolo') || 'destinazione', fermata);
      }
    });

    // ---- Mappa: un tap chiude il pannello espanso e la mini-card ----
    if (mappa) {
      // Una fermata toccata apre la sua mini-card; un tocco sul vuoto chiude.
      // Un raggruppamento toccato si apre: lo zoom sale al punto in cui le
      // fermate che contiene si separano.
      mappa.on('click', (evento) => {
        const gruppi = mappa.getLayer('fermate-cluster')
          ? mappa.queryRenderedFeatures(evento.point, { layers: ['fermate-cluster'] })
          : null;
        if (gruppi && gruppi.length) {
          const gruppo = gruppi[0];
          const sorgente = mappa.getSource('fermate-mappa');
          if (sorgente && sorgente.getClusterExpansionZoom) {
            sorgente.getClusterExpansionZoom(gruppo.properties.cluster_id).then((zoom) => {
              mappa.easeTo({
                center: gruppo.geometry.coordinates,
                zoom: Math.min(18, zoom + 0.2),
                duration: durataMovimento(450)
              });
            }).catch(() => { /* resta lo zoom attuale */ });
          }
          return;
        }
        if (sopprimiTapMappa) { sopprimiTapMappa = false; return; }
        // Il dito non è una croce: si cerca in un quadrato attorno al tocco e
        // si prende la fermata più vicina, non la prima che capita.
        const raggioTocco = 16;
        const area = [
          [evento.point.x - raggioTocco, evento.point.y - raggioTocco],
          [evento.point.x + raggioTocco, evento.point.y + raggioTocco]
        ];
        const colpi = mappa.getLayer('fermate-punti')
          ? mappa.queryRenderedFeatures(area, { layers: ['fermate-punti'] })
          : null;
        if (colpi && colpi.length) {
          let scelta = null;
          let minore = Infinity;
          colpi.forEach((colpo) => {
            const proiettato = mappa.project(colpo.geometry.coordinates);
            const distanza = Math.hypot(proiettato.x - evento.point.x, proiettato.y - evento.point.y);
            if (distanza < minore) { minore = distanza; scelta = colpo; }
          });
          const fermata = scelta ? fermataPerId(scelta.properties.id) : null;
          if (fermata) { apriMini(fermata); return; }
        }
        chiudiMini();
        if (statoSheet === 'piena' && !navigazione.attiva) impostaSheet('meta');
      });
      mappa.on('mouseenter', 'fermate-punti', () => { mappa.getCanvas().style.cursor = 'pointer'; });
      mappa.on('mouseleave', 'fermate-punti', () => { mappa.getCanvas().style.cursor = ''; });
    }

    $('nav-fondo').addEventListener('click', (evento) => {
      const pulsante = evento.target.closest('[data-azione]');
      if (!pulsante) return;
      const azione = pulsante.getAttribute('data-azione');
      if (azione === 'ferma-navigazione') fermaNavigazione();
      if (azione === 'centra-navigazione') centraNavigazione();
    });

    // Rotazione e tastiera virtuale cambiano l'altezza utile: il canvas della
    // mappa non segue da solo il contenitore e la scheda resta traslata sulla
    // misura precedente. Si riadatta tutto e si reinquadra il percorso.
    const adattaAllaVista = debounce(() => {
      if (trascinando) return;
      if (navigazione.attiva) {
        if (mappa) mappa.resize();
        return;
      }
      if (mappa) mappa.resize();
      adattaAltezzaSheet();
      applicaTrasformazione(traslazionePer(statoSheet), false);
      aggiornaScrim();
      if (routing.stato === 'ok' && ultimeFeatures.length) inquadraPercorso(0);
      else if (sel.partenza || sel.destinazione) inquadra(false);
    }, 150);
    window.addEventListener('resize', adattaAllaVista);
    window.addEventListener('orientationchange', adattaAllaVista);
    if (window.screen && screen.orientation && screen.orientation.addEventListener) {
      screen.orientation.addEventListener('change', adattaAllaVista);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      if (vistaAttiva === 'orari' && Date.now() - live.ts > INTERVALLO_LIVE) caricaLive(true);
      else if (vistaAttiva === 'percorso' && routing.stato !== 'idle') disegnaPercorso();
    });

    // ---- Offline / di nuovo online: una pillola, due secondi ----
    const pillola = $('pill-offline');
    if (pillola) {
      pillola.textContent = 'Offline';
      pillola.hidden = navigator.onLine !== false;
      window.addEventListener('offline', () => {
        pillola.textContent = 'Offline';
        pillola.hidden = false;
      });
      window.addEventListener('online', () => {
        pillola.textContent = 'Di nuovo online';
        pillola.hidden = false;
        clearTimeout(collegaEventi._pillola);
        collegaEventi._pillola = setTimeout(() => {
          pillola.hidden = true;
          pillola.textContent = 'Offline';
        }, 2000);
      });
    }
  }

  /* ------------------------------------------------------------------ *
   * Avvio
   * ------------------------------------------------------------------ */
  async function avvia() {
    // Spazio, errori e conteggio degli usi vanno sistemati prima di tutto:
    // la pulizia deve avvenire quando le cache sono ancora scrivibili.
    pulisciCacheSeNecessario();
    collegaErrori();
    initMappa();
    collegaEventi();
    avviaOrologio();
    gestisciInstallazione();
    registraServiceWorker();
    disposizioneIniziale();
    // Se lo stile della mappa non arriva, il segnaposto non resta per sempre.
    setTimeout(chiudiAttesaMappa, 2500);
    setTimeout(chiudiAvvio, 6000);
    await caricaDati();
    ripristinaTratta();
    aggiornaFermateMappa();
    aggiornaMarker();
    mostraVista('percorso');
    renderPercorso();
    if (sel.partenza && sel.destinazione) calcolaPercorso();
    impostaSheet(sel.partenza && sel.destinazione ? 'meta' : 'peek');
    // La mappa è stata creata prima che il layout fosse definitivo: senza un
    // resize il canvas resta vuoto finché la finestra non cambia dimensione.
    if (mappa) mappa.resize();
    if (sel.partenza || sel.destinazione) inquadra(false);
    else if (mappa) mappa.jumpTo({ center: [11.3426, 44.4949], zoom: 13 });
    chiudiAvvio();
    mostraOnboarding();
    avviaAvvisi();
    // I font arrivano dopo il primo disegno: cambiano l'altezza delle righe e
    // il PEEK va rimisurato, altrimenti taglia il bordo della scheda.
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (trascinando) return;
        adattaAltezzaSheet();
        applicaTrasformazione(traslazionePer(statoSheet), false);
      });
    }
    // Notifica toccata: apre gli orari della fermata che l'ha generata.
    const fermataAvviso = new URLSearchParams(location.search).get('fermata');
    if (fermataAvviso) {
      const fermata = fermataPerId(fermataAvviso);
      history.replaceState(null, '', location.pathname);
      if (fermata) apriOrari(fermata);
    }
  }

  // Con la tastiera chiusa i campi sono già leggibili senza aprire il pannello:
  // il punto di partenza è il PEEK, non il pannello a metà schermo.
  function disposizioneIniziale() {
    adattaAltezzaSheet();
    applicaTrasformazione(traslazionePer(statoSheet), false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia);
  else avvia();
})();
```

## `data/fermate.json`

File testuale di 2.130.389 byte: riassunto, non riportato per intero.

- Byte: 2130389 · righe: 86872
- SHA-256 (primi 16): `84f8e331676f9e28`

Contenuto:
- `aggiornato`: string
- `fonte`: string
- `fermate`: 9675 elementi

Per includerlo per intero: `node scripts/genera-trascrizione.js --tutto`.

## `data/linee-colori.json`

```json
{"aggiornato":"2026-11-25","fonte":"GTFS TPER routes.txt (route_color / route_text_color)","linee":{"1":["#1bb31a","#ffffff"],"101":["#00135d","#ffffff"],"103":["#00135d","#ffffff"],"104":["#00135d","#ffffff"],"106":["#00135d","#ffffff"],"11":["#772880","#ffffff"],"110":["#00135d","#ffffff"],"111":["#00135d","#ffffff"],"112":["#00135d","#ffffff"],"113":["#00135d","#ffffff"],"114":["#00135d","#ffffff"],"116":["#00135d","#ffffff"],"121":["#00135d","#ffffff"],"122":["#00135d","#ffffff"],"123":["#686665","#ffffff"],"124":["#00135d","#ffffff"],"125":["#00135d","#ffffff"],"126":["#00135d","#ffffff"],"13":["#ff6633","#ffffff"],"131":["#00135d","#ffffff"],"132":["#00135d","#ffffff"],"14":["#4db0a3","#ffffff"],"140":["#00135d","#ffffff"],"141":["#00135d","#ffffff"],"142":["#00135d","#ffffff"],"143":["#00135d","#ffffff"],"144":["#00135d","#ffffff"],"145":["#00135d","#ffffff"],"147":["#00135d","#ffffff"],"15":["#7db121","#ffffff"],"150":["#00135d","#ffffff"],"151":["#00135d","#ffffff"],"152":["#00135d","#ffffff"],"153":["#00135d","#ffffff"],"154":["#00135d","#ffffff"],"156":["#00135d","#ffffff"],"157":["#00135d","#ffffff"],"16":["#663300","#ffffff"],"160":["#00135d","#ffffff"],"161":["#686665","#ffffff"],"162":["#686665","#ffffff"],"163":["#686665","#ffffff"],"164":["#686665","#ffffff"],"165":["#686665","#ffffff"],"179":["#686665","#ffffff"],"18":["#0090e0","#ffffff"],"180":["#686665","#ffffff"],"181":["#686665","#ffffff"],"182":["#686665","#ffffff"],"183":["#686665","#ffffff"],"184":["#686665","#ffffff"],"185":["#686665","#ffffff"],"186":["#686665","#ffffff"],"187":["#686665","#ffffff"],"189":["#686665","#ffffff"],"19":["#46a62e","#ffffff"],"2":["#f20a0a","#ffffff"],"20":["#e00070","#ffffff"],"200":["#00135d","#ffffff"],"205":["#00135d","#ffffff"],"206":["#00135d","#ffffff"],"21":["#ff99cc","#000000"],"211":["#00135d","#ffffff"],"213":["#00135d","#ffffff"],"214":["#00135d","#ffffff"],"22":["#43386a","#ffffff"],"23":["#f79239","#ffffff"],"231":["#00135d","#ffffff"],"237":["#00135d","#ffffff"],"242":["#00135d","#ffffff"],"243":["#00135d","#ffffff"],"244":["#00135d","#ffffff"],"247":["#00135d","#ffffff"],"248":["#00135d","#ffffff"],"25":["#ea3330","#ffffff"],"256":["#00135d","#ffffff"],"257":["#00135d","#ffffff"],"27":["#004080","#ffffff"],"273":["#00135d","#ffffff"],"28":["#0080cc","#ffffff"],"29":["#009933","#ffffff"],"296":["#00135d","#ffffff"],"30":["#7170a8","#ffffff"],"300":["#00135d","#ffffff"],"32":["#3a3634","#ffffff"],"33":["#3a3634","#ffffff"],"34":["#996633","#ffffff"],"35":["#fdb87b","#000000"],"353":["#00135d","#ffffff"],"354":["#00135d","#ffffff"],"355":["#00135d","#ffffff"],"356":["#00135d","#ffffff"],"357":["#00135d","#ffffff"],"358":["#00135d","#ffffff"],"36":["#99cc66","#ffffff"],"37":["#ff9966","#ffffff"],"38":["#cc9900","#ffffff"],"39":["#cc9900","#ffffff"],"4":["#1e3ad6","#ffffff"],"411":["#00135d","#ffffff"],"413":["#00135d","#ffffff"],"431":["#63c4da","#ffffff"],"432":["#6e5ab3","#ffffff"],"433":["#1aad61","#ffffff"],"434":["#ff6600","#ffffff"],"435":["#e4252b","#ffffff"],"436":["#e2d51a","#000000"],"437":["#e61a8d","#ffffff"],"441":["#00135d","#ffffff"],"442":["#00135d","#ffffff"],"444":["#00135d","#ffffff"],"445":["#00135d","#ffffff"],"446":["#00135d","#ffffff"],"447":["#00135d","#ffffff"],"448":["#00135d","#ffffff"],"449":["#00135d","#ffffff"],"450":["#00135d","#ffffff"],"453":["#00135d","#ffffff"],"455":["#00135d","#ffffff"],"456":["#00135d","#ffffff"],"503":["#00135d","#ffffff"],"504":["#00135d","#ffffff"],"505":["#00135d","#ffffff"],"506":["#00135d","#ffffff"],"507":["#00135d","#ffffff"],"51":["#0a3d1a","#ffffff"],"52":["#0a3d1a","#ffffff"],"531":["#00135d","#ffffff"],"533":["#0a1e66","#ffffff"],"536":["#52bcb8","#ffffff"],"537":["#0a7536","#ffffff"],"538":["#00135d","#ffffff"],"54":["#66cc33","#ffffff"],"55":["#8f3fe6","#ffffff"],"554":["#00135d","#ffffff"],"556":["#00135d","#ffffff"],"56":["#1ac0c0","#ffffff"],"576":["#00135d","#ffffff"],"58":["#0a3d1a","#ffffff"],"59":["#0a3d1a","#ffffff"],"60":["#ffcc33","#000000"],"61":["#0b3f73","#ffffff"],"62":["#0b3f73","#ffffff"],"646":["#00135d","#ffffff"],"651":["#00135d","#ffffff"],"654":["#00135d","#ffffff"],"656":["#00135d","#ffffff"],"657":["#00135d","#ffffff"],"658":["#00135d","#ffffff"],"671":["#00135d","#ffffff"],"672":["#00135d","#ffffff"],"673":["#00135d","#ffffff"],"676":["#00135d","#ffffff"],"677":["#00135d","#ffffff"],"68":["#0a7070","#ffffff"],"684":["#00135d","#ffffff"],"686":["#00135d","#ffffff"],"687":["#00135d","#ffffff"],"688":["#00135d","#ffffff"],"689":["#fff100","#000000"],"706":["#00135d","#ffffff"],"716":["#00135d","#ffffff"],"726":["#00135d","#ffffff"],"727":["#00135d","#ffffff"],"728":["#00135d","#ffffff"],"737":["#00135d","#ffffff"],"746":["#00135d","#ffffff"],"747":["#00135d","#ffffff"],"756":["#00135d","#ffffff"],"757":["#00135d","#ffffff"],"766":["#00135d","#ffffff"],"767":["#00135d","#ffffff"],"768":["#00135d","#ffffff"],"770":["#1a8a3f","#ffffff"],"776":["#00135d","#ffffff"],"787":["#00135d","#ffffff"],"79":["#686665","#ffffff"],"796":["#00135d","#ffffff"],"797":["#00135d","#ffffff"],"798":["#00135d","#ffffff"],"80":["#686665","#ffffff"],"806":["#00135d","#ffffff"],"808":["#00135d","#ffffff"],"81":["#1a86f2","#ffffff"],"826":["#00135d","#ffffff"],"827":["#00135d","#ffffff"],"828":["#00135d","#ffffff"],"829":["#00135d","#ffffff"],"83":["#1a86f2","#ffffff"],"846":["#00135d","#ffffff"],"85":["#3e6e26","#ffffff"],"850":["#00135d","#ffffff"],"851":["#00135d","#ffffff"],"856":["#00135d","#ffffff"],"857":["#00135d","#ffffff"],"858":["#00135d","#ffffff"],"86":["#d13a0a","#ffffff"],"87":["#1a86f2","#ffffff"],"88":["#1a86f2","#ffffff"],"89":["#6a2b28","#ffffff"],"9":["#991763","#ffffff"],"90":["#1a86f2","#ffffff"],"900":["#00135d","#ffffff"],"903":["#00135d","#ffffff"],"904":["#00135d","#ffffff"],"905":["#00135d","#ffffff"],"906":["#00135d","#ffffff"],"907":["#00135d","#ffffff"],"91":["#1a86f2","#ffffff"],"916":["#00135d","#ffffff"],"918":["#00135d","#ffffff"],"92":["#1a86f2","#ffffff"],"93":["#1a86f2","#ffffff"],"94":["#1a86f2","#ffffff"],"96":["#1a86f2","#ffffff"],"97":["#1a86f2","#ffffff"],"975":["#686665","#ffffff"],"98":["#1a86f2","#ffffff"],"99":["#00135d","#ffffff"],"A":["#cc0000","#ffffff"],"C":["#3399cc","#ffffff"],"D":["#66cc66","#ffffff"],"FBP":["#7ea84a","#ffffff"],"N1":["#339933","#ffffff"],"N2":["#004d99","#ffffff"],"N3":["#99ccff","#ffffff"],"N4":["#ffcc66","#000000"],"N5":["#ff9966","#ffffff"],"N6":["#cc5555","#ffffff"],"N7":["#eceae2","#000000"],"N8":["#9999cc","#ffffff"],"Q":["#fff100","#000000"],"T2":["#cccc00","#000000"]}}
```

## `data/linee-per-fermata.json`

File testuale di 491.131 byte: riassunto, non riportato per intero.

- Byte: 491131 · righe: 38607
- SHA-256 (primi 16): `1b1e25b300bfc894`

Contenuto:
- `aggiornato`: string
- `fonte`: string
- `linee`: object

Per includerlo per intero: `node scripts/genera-trascrizione.js --tutto`.

## `data/orari.json`

File testuale di 6.113.853 byte: riassunto, non riportato per intero.

- Byte: 6113853 · righe: 1
- SHA-256 (primi 16): `b23426608ad94410`

Contenuto:
- `aggiornato`: string
- `fermate`: 6361 elementi
- `linee`: 240 elementi
- `servizi`: 505 elementi
- `eccezioni`: object
- `corse`: 28333 elementi

Per includerlo per intero: `node scripts/genera-trascrizione.js --tutto`.

## `data/orari.json.gz`

File binario, non riportato: 276.014 byte, SHA-256 (primi 16) `1bc7b60721166314`.

## `data/tracciati.json`

File testuale di 1.785.779 byte: riassunto, non riportato per intero.

- Byte: 1785779 · righe: 1
- SHA-256 (primi 16): `66dff5c1d1a50cbc`

Contenuto:
- `aggiornato`: string
- `forme`: 1623 elementi
- `corse`: 28333 elementi
- `posizioni`: 1623 elementi

Per includerlo per intero: `node scripts/genera-trascrizione.js --tutto`.

## `data/tracciati.json.gz`

File binario, non riportato: 408.574 byte, SHA-256 (primi 16) `c89bd16fff05da76`.

## `icone.js`

```javascript
/* Muovi Bologna — icone dell'interfaccia
 * Set unico: Lucide (https://lucide.dev), licenza ISC.
 * Gli SVG sono inline: nessuna CDN, nessun font di icone, nessuna richiesta
 * di rete e quindi nessun buco quando l'app è offline.
 */
(function (globale) {
  'use strict';

  const PERCORSI = {
    'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    'arrow-up-down': '<path d="m21 16-4 4-4-4"/><path d="M17 20V4"/><path d="m3 8 4-4 4 4"/><path d="M7 4v16"/>',
    'credit-card': '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>',
    'crosshair': '<circle cx="12" cy="12" r="10"/><line x1="22" x2="18" y1="12" y2="12"/><line x1="6" x2="2" y1="12" y2="12"/><line x1="12" x2="12" y1="6" y2="2"/><line x1="12" x2="12" y1="22" y2="18"/>',
    'locate-fixed': '<line x1="2" x2="5" y1="12" y2="12"/><line x1="19" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="5"/><line x1="12" x2="12" y1="19" y2="22"/><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/>',
    'maximize': '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
    'bus-front': '<path d="M4 6 2 7"/><path d="M10 6h4"/><path d="m22 7-2-1"/><rect width="16" height="16" x="4" y="3" rx="2"/><path d="M4 11h16"/><path d="M8 15h.01"/><path d="M16 15h.01"/><path d="M6 19v2"/><path d="M18 21v-2"/>',
    'train-front': '<path d="M8 3.1V7a4 4 0 0 0 8 0V3.1"/><path d="m9 15-1-1"/><path d="m15 15 1-1"/><path d="M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z"/><path d="m8 19-2 3"/><path d="m16 19 2 3"/>',
    'map-pin': '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    'navigation': '<path d="M3 11 22 2l-9 19-2-8-8-2Z"/>',
    'map-pin-pieno': '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3" fill="#fff" stroke="none"/>',
    'footprints': '<path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"/><path d="M16 17h4"/><path d="M4 13h4"/>',
    'accessibility': '<circle cx="16" cy="4" r="1"/><path d="m18 19 1-7-6 1"/><path d="m5 8 3-3 5.5 3-2.36 3.5"/><path d="M4.24 14.5a5 5 0 0 0 6.88 6"/><path d="M13.76 17.5a5 5 0 0 0-6.88-6"/>',
    'refresh-cw': '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    'info': '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'clock': '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    'plus': '<path d="M5 12h14"/><path d="M12 5v14"/>',
    'person-standing': '<circle cx="12" cy="5" r="1"/><path d="m9 20 3-6 3 6"/><path d="m6 8 6 2 6-2"/><path d="M12 10v4"/>',
    'house': '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    'briefcase': '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
    'bell': '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
    'bell-off': '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M17 17H4a1 1 0 0 1-.74-1.673C4.59 13.956 6 12.499 6 8a6 6 0 0 1 .258-1.742"/><path d="m2 2 20 20"/><path d="M8.668 3.01A6 6 0 0 1 18 8c0 2.687.77 4.653 1.707 6.05"/>',
    'triangle-alert': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>'
  };

  function svg(nome, dimensione, classe, opzioni) {
    if (!PERCORSI[nome]) throw new Error('Icona Lucide sconosciuta: ' + nome);
    const o = opzioni || {};
    const misura = Number(dimensione) > 0 ? Number(dimensione) : 24;
    const classi = 'lucide lucide-' + nome + (classe ? ' ' + classe : '');
    return '<svg class="' + classi + '" width="' + misura + '" height="' + misura +
      '" viewBox="0 0 24 24" fill="' + (o.fill || 'none') + '" stroke="' + (o.stroke || 'currentColor') +
      '" stroke-width="' + (o.strokeWidth || 2) + '" stroke-linecap="round" stroke-linejoin="round"' +
      ' aria-hidden="true">' + PERCORSI[nome] + '</svg>';
  }

  const API = {
    svg: svg,
    nomi: Object.keys(PERCORSI)
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else globale.Icone = API;
})(typeof window !== 'undefined' ? window : globalThis);
```

## `icons/apple-touch-icon.png`

File binario, non riportato: 12.984 byte, SHA-256 (primi 16) `8f49f7824e4ed243`.

## `icons/icon-192.png`

File binario, non riportato: 16.107 byte, SHA-256 (primi 16) `d3567d2db51b4c8d`.

## `icons/icon-192.svg`

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="192" height="192">
  <rect width="512" height="512" rx="96" fill="#C1121F"/>
  <circle cx="256" cy="256" r="150" fill="none" stroke="#FFFFFF" stroke-width="18" opacity="0.5"/>
  <circle cx="256" cy="256" r="100" fill="none" stroke="#FFFFFF" stroke-width="18" opacity="0.8"/>
  <rect x="186" y="206" width="140" height="100" rx="16" fill="#FFFFFF"/>
  <rect x="200" y="222" width="42" height="36" rx="6" fill="#C1121F"/>
  <rect x="270" y="222" width="42" height="36" rx="6" fill="#C1121F"/>
  <circle cx="214" cy="306" r="14" fill="#C1121F"/>
  <circle cx="298" cy="306" r="14" fill="#C1121F"/>
</svg>
```

## `icons/icon-512.png`

File binario, non riportato: 43.025 byte, SHA-256 (primi 16) `1f66f0d9192f7301`.

## `icons/icon-512.svg`

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="96" fill="#C1121F"/>
  <circle cx="256" cy="256" r="150" fill="none" stroke="#FFFFFF" stroke-width="18" opacity="0.5"/>
  <circle cx="256" cy="256" r="100" fill="none" stroke="#FFFFFF" stroke-width="18" opacity="0.8"/>
  <rect x="186" y="206" width="140" height="100" rx="16" fill="#FFFFFF"/>
  <rect x="200" y="222" width="42" height="36" rx="6" fill="#C1121F"/>
  <rect x="270" y="222" width="42" height="36" rx="6" fill="#C1121F"/>
  <circle cx="214" cy="306" r="14" fill="#C1121F"/>
  <circle cx="298" cy="306" r="14" fill="#C1121F"/>
</svg>
```

## `icons/icon-maskable-192.png`

File binario, non riportato: 13.702 byte, SHA-256 (primi 16) `0371c5f22daf87d8`.

## `icons/icon-maskable-192.svg`

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="192" height="192">
  <rect width="512" height="512" fill="#C1121F"/>
  <circle cx="256" cy="256" r="150" fill="none" stroke="#FFFFFF" stroke-width="18" opacity="0.5"/>
  <circle cx="256" cy="256" r="100" fill="none" stroke="#FFFFFF" stroke-width="18" opacity="0.8"/>
  <rect x="186" y="206" width="140" height="100" rx="16" fill="#FFFFFF"/>
  <rect x="200" y="222" width="42" height="36" rx="6" fill="#C1121F"/>
  <rect x="270" y="222" width="42" height="36" rx="6" fill="#C1121F"/>
  <circle cx="214" cy="306" r="14" fill="#C1121F"/>
  <circle cx="298" cy="306" r="14" fill="#C1121F"/>
</svg>
```

## `icons/icon-maskable-512.png`

File binario, non riportato: 36.499 byte, SHA-256 (primi 16) `3575208a81fd92a0`.

## `icons/icon-maskable-512.svg`

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#C1121F"/>
  <circle cx="256" cy="256" r="150" fill="none" stroke="#FFFFFF" stroke-width="18" opacity="0.5"/>
  <circle cx="256" cy="256" r="100" fill="none" stroke="#FFFFFF" stroke-width="18" opacity="0.8"/>
  <rect x="186" y="206" width="140" height="100" rx="16" fill="#FFFFFF"/>
  <rect x="200" y="222" width="42" height="36" rx="6" fill="#C1121F"/>
  <rect x="270" y="222" width="42" height="36" rx="6" fill="#C1121F"/>
  <circle cx="214" cy="306" r="14" fill="#C1121F"/>
  <circle cx="298" cy="306" r="14" fill="#C1121F"/>
</svg>
```

## `index.html`

```html
<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Muovi Bologna</title>
<meta name="description" content="Muovi Bologna: percorso, costo del biglietto e orari in tempo reale dei bus TPER di Bologna e provincia">
<meta name="theme-color" content="#FFFFFF">
<meta name="application-name" content="Muovi Bologna">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Muovi Bologna">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'self' https://*.tper.it https://*.workers.dev https://api.allorigins.win https://routing.openstreetmap.de https://nominatim.openstreetmap.org https://tiles.openfreemap.org; img-src 'self' data: blob: https://tiles.openfreemap.org; script-src 'self' https://unpkg.com; style-src 'self' 'unsafe-inline' https://unpkg.com https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; worker-src 'self' blob:; child-src 'self' blob:; base-uri 'self'; form-action 'self'">
<link rel="manifest" href="./manifest.json">
<link rel="icon" href="./icons/icon-192.svg" type="image/svg+xml">
<link rel="apple-touch-icon" sizes="180x180" href="./icons/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://tiles.openfreemap.org" crossorigin>
<link rel="preconnect" href="https://unpkg.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css">
<style>
  /* ---------- Design tokens ---------- */
  :root{
    --rosso:#C1121F;          /* 5.9:1 su bianco */
    --testo:#1A1A1A;          /* 15.9:1 */
    --testo-2:#6B6B6B;        /* 5.1:1 */
    --sup:#FFFFFF;
    --bordo:#EBEBEB;
    --bordo-2:#DADADA;
    --ombra:0 1px 2px rgba(0,0,0,.05), 0 4px 12px rgba(0,0,0,.09);
    --ombra-su:0 -6px 24px rgba(0,0,0,.08);
    --r-sheet:20px;
    --r-card:14px;
    --barra:54px;
    --peek:168px;
    --font:'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
    color-scheme:light;
  }
  *{box-sizing:border-box; -webkit-tap-highlight-color:transparent;}
  html,body{height:100%;margin:0;overflow:hidden;background:var(--sup);color:var(--testo);font-family:var(--font);-webkit-font-smoothing:antialiased;}
  body{font-size:14px;line-height:1.45;}
  button{font-family:inherit;color:inherit;}
  svg{display:block;}
  [hidden]{display:none !important;}
  :focus-visible{outline:2px solid var(--rosso);outline-offset:2px;}

  /* ---------- Mappa ---------- */
  #mappa{position:fixed;inset:0;background:#EFEFEF;z-index:0;}
  #mappa.senza-mappa{display:flex;align-items:center;justify-content:center;background:#F4F4F4;}
  #mappa.senza-mappa p{font-size:13px;color:var(--testo-2);background:#fff;border:1px solid var(--bordo);padding:12px 16px;border-radius:var(--r-card);max-width:280px;text-align:center;}
  /* Attribuzione e comandi stanno appoggiati al bordo del pannello: seguono
     --h-sheet, che si aggiorna nello stesso frame del pannello. */
  .maplibregl-ctrl-bottom-left{bottom:calc(var(--h-sheet,168px) + 6px);z-index:900;transition:bottom .34s cubic-bezier(.22,.9,.28,1),opacity .16s ease;}
  body.pannello-animato .maplibregl-ctrl-bottom-left{transition:bottom .34s cubic-bezier(.22,.9,.28,1),opacity .16s ease;}
  body:not(.pannello-animato) .maplibregl-ctrl-bottom-left{transition:opacity .16s ease;}
  body.pannello-alto .maplibregl-ctrl-bottom-left{opacity:0;pointer-events:none;}
  body.in-navigazione .maplibregl-ctrl-bottom-left{opacity:0;pointer-events:none;}
  /* L'attribuzione è obbligatoria e deve restare leggibile: 12px su una
     superficie bianca, non 10px grigio su una mappa colorata. */
  .maplibregl-ctrl-attrib{font-size:12px !important;line-height:1.35;padding:3px 8px !important;background:rgba(255,255,255,.96) !important;border:1px solid var(--bordo);border-radius:8px;color:var(--testo-2);max-width:calc(100% - 104px);}
  .maplibregl-ctrl-attrib-inner{white-space:normal !important;}
  /* Il testo resta sempre visibile: il pulsante "i" lo copriva e lo
     attribuzione deve stare sotto gli occhi, non dietro un tocco. */
  .maplibregl-ctrl-attrib-button{display:none !important;}
  .maplibregl-ctrl-attrib.maplibregl-compact .maplibregl-ctrl-attrib-inner{display:block !important;}
  .maplibregl-ctrl-attrib a{color:var(--testo-2) !important;text-decoration:none;}
  .pin-mappa{cursor:pointer;}
  .pin-mappa svg{filter:drop-shadow(0 1px 2px rgba(0,0,0,.25));transition:transform .15s ease;}
  .pin-mappa:active svg{transform:scale(.95);}

  /* ---------- Top bar ---------- */
  .barra{position:fixed;top:0;left:0;right:0;height:calc(var(--barra) + env(safe-area-inset-top,0px));padding:env(safe-area-inset-top,0px) 8px 0;background:rgba(255,255,255,.94);-webkit-backdrop-filter:blur(14px) saturate(1.3);backdrop-filter:blur(14px) saturate(1.3);border-bottom:1px solid var(--bordo);display:flex;align-items:center;gap:4px;z-index:1000;}
  .marchio{font-size:16px;font-weight:700;letter-spacing:-.4px;white-space:nowrap;padding-left:2px;}
  .barra.percorso{height:calc(44px + env(safe-area-inset-top,0px));}
  .icona{width:44px;height:44px;border:0;background:transparent;border-radius:14px;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--testo);}
  .icona:active{background:#F4F4F4;}
  .barra .spazio{flex:1;}
  .barra.percorso .marchio{font-size:14px;}
  .pill-offline{font-size:11px;font-weight:600;color:var(--testo-2);background:#F2F2F2;border-radius:999px;padding:4px 10px;}

  /* Pulsante mappa: inquadra il percorso */
  .mappa-btn{position:fixed;right:12px;z-index:900;width:44px;height:44px;border:0;border-radius:14px;background:var(--sup);box-shadow:var(--ombra);display:flex;align-items:center;justify-content:center;color:var(--testo);cursor:pointer;bottom:calc(var(--h-sheet,168px) + 12px);}

  /* ---------- Mini-card fermata ---------- */
  .mini{position:fixed;left:12px;right:12px;bottom:calc(var(--h-sheet,168px) + 12px);max-width:520px;margin:0 auto;z-index:950;background:var(--sup);border-radius:var(--r-card);box-shadow:var(--ombra);padding:14px 16px;animation:mini-in .18s ease;}
  @keyframes mini-in{from{opacity:0;transform:scale(.96);}to{opacity:1;transform:scale(1);}}
  .mini-nome{font-size:16px;font-weight:600;letter-spacing:-.2px;margin:0 0 2px;padding-right:36px;}
  .mini-meta{font-size:13px;color:var(--testo-2);margin:0 0 12px;}
  /* Tre etichette lunghe non stanno in una riga sola su un telefono stretto:
     l'azione principale occupa la riga, le due secondarie si dividono la
     successiva. */
  .mini-azioni{display:flex;flex-wrap:wrap;gap:8px;}
  .mini-azioni .btn{flex:1 1 0;min-width:0;padding:0 10px;}
  .mini-azioni .btn-primario{flex:1 1 100%;}
  .mini-chiudi{position:absolute;top:8px;right:8px;}

  /* ---------- Pulsanti ---------- */
  /* Un pulsante non si restringe mai sotto la sua etichetta: prima si
     accavallavano parole e icone nelle righe strette (installazione, fermata). */
  .btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;flex:0 0 auto;min-height:44px;border-radius:999px;border:1px solid transparent;padding:0 18px;font-size:14px;font-weight:600;letter-spacing:-.1px;white-space:nowrap;cursor:pointer;background:#F2F2F2;color:var(--testo);transition:background .15s;}
  .btn > svg{flex:0 0 auto;}
  .btn-primario{background:var(--rosso);color:#fff;}
  .btn-primario:active{background:#9E0E19;}
  .btn-tenue{background:#F2F2F2;color:var(--testo);}
  .btn-tenue:active{background:#E7E7E7;}
  .link{border:0;background:transparent;padding:0 4px;min-height:44px;font-size:14px;font-weight:600;color:var(--testo);cursor:pointer;text-decoration:underline;text-underline-offset:3px;}

  /* ---------- Bottom sheet ---------- */
  .sheet{position:fixed;left:0;right:0;bottom:0;height:85dvh;max-width:560px;margin:0 auto;background:var(--sup);border-radius:var(--r-sheet) var(--r-sheet) 0 0;box-shadow:var(--ombra-su);z-index:1100;display:flex;flex-direction:column;will-change:transform;transform:translateY(200px);}
  .grab{position:relative;padding:10px 0 2px;display:flex;justify-content:center;cursor:grab;flex:0 0 auto;touch-action:none;}
  .grab::before{content:"";position:absolute;left:0;right:0;top:-14px;bottom:-14px;}
  .grab span{width:40px;height:5px;border-radius:3px;background:#E2E2E2;}
  .sheet.trascinando{cursor:grabbing;}
  .sheet.trascinando .grab{cursor:grabbing;}
  .sheet-corpo{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:6px 18px calc(24px + env(safe-area-inset-bottom,0px));overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:none;}
  .sheet-corpo::-webkit-scrollbar{display:none;}
  .vista{display:flex;flex-direction:column;gap:12px;}
  .riga-stato{margin:0;padding:0 16px calc(8px + env(safe-area-inset-bottom,0px));font-size:12px;color:var(--testo-2);flex:0 0 auto;}
  .riga-stato:not([hidden]){padding-top:4px;}

  /* ---------- Ricerca (dentro il pannello) ---------- */
  /* Partenza e destinazione sono un blocco unico, come in un'app di mappe:
     due righe separate da una linea sottile, non due testi sciolti. */
  .campi{display:flex;flex-direction:column;gap:0;border:1px solid var(--bordo);border-radius:14px;padding:2px 12px;background:var(--sup);}
  .campo-riga{display:flex;align-items:center;gap:10px;min-height:48px;}
  .campo-riga + .campo-riga{border-top:1px solid var(--bordo);}
  .campo-quando{padding:0;}
  .pallino{width:9px;height:9px;border-radius:50%;flex:0 0 auto;}
  .pallino-p{background:var(--rosso);}
  .pallino-d{background:var(--testo);}
  .campo{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:1px;border:0;background:transparent;text-align:left;padding:6px 0;cursor:pointer;min-height:44px;}
  .campo .eti{font-size:11px;font-weight:500;color:var(--testo-2);line-height:1.2;}
  .campo .val{font-size:15px;font-weight:500;letter-spacing:-.1px;color:var(--testo);line-height:1.3;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
  .campo .val.vuoto{color:var(--testo-2);font-weight:400;}
  .riga-quando{display:flex;align-items:center;gap:8px;}
  .quando-btn{flex:1;min-height:44px;border:0;background:transparent;display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:var(--testo);cursor:pointer;padding:0;text-align:left;}
  .quando-btn svg{color:var(--testo-2);}
  .quando-pannello{display:flex;flex-direction:column;gap:10px;padding:4px 0 2px;}
  .quando-campi{display:flex;gap:8px;}
  .quando-campi input{flex:1;min-width:0;border:1px solid var(--bordo-2);background:var(--sup);border-radius:10px;padding:10px 12px;font:inherit;font-size:14px;color:var(--testo);}
  .quando-campi input::-webkit-calendar-picker-indicator{opacity:.5;}
  .segmento{display:flex;background:#F2F2F2;border-radius:10px;padding:3px;gap:3px;}
  .segmento button{flex:1;min-height:36px;border:0;background:transparent;border-radius:8px;font-size:12px;font-weight:600;color:var(--testo-2);cursor:pointer;}
  .segmento button.attivo{background:var(--sup);color:var(--testo);box-shadow:var(--ombra);}
  .camminata{display:flex;align-items:center;gap:10px;}
  .camminata .eti{font-size:13px;font-weight:500;color:var(--testo-2);white-space:nowrap;}
  .camminata input[type="range"]{flex:1;min-width:0;height:28px;accent-color:var(--rosso);}
  .camminata output{font-size:13px;font-weight:600;min-width:48px;text-align:right;font-variant-numeric:tabular-nums;}

  /* ---------- Riepilogo percorso (HALF) ---------- */
  .riepilogo{display:flex;flex-direction:column;gap:6px;padding-top:4px;}
  .riep-titolo{font-size:28px;font-weight:700;letter-spacing:-.8px;line-height:1.12;font-variant-numeric:tabular-nums;display:flex;flex-wrap:wrap;align-items:baseline;column-gap:10px;row-gap:2px;}
  .riep-meta{font-size:13px;font-weight:500;color:var(--testo-2);}
  .riep-azioni{display:flex;align-items:center;gap:8px;margin-top:10px;}
  /* Nel pannello a metà le azioni restano in vista mentre il resto scorre: il
     pulsante non deve mai finire tagliato dal bordo dello schermo. */
  .sheet[data-stato="meta"] .riep-azioni{position:sticky;bottom:0;z-index:1;margin-top:12px;padding:10px 0 calc(6px + env(safe-area-inset-bottom,0px));background:linear-gradient(to bottom,rgba(255,255,255,0),#fff 14px);}
  .riep-azioni .btn{flex:1;}
  .riep-azioni .btn-tenue{flex:0 0 auto;padding:0 20px;min-height:44px;}
  /* Selettore del criterio: due chip, una attiva. Sta dentro il riepilogo,
     quindi sparisce quando il pannello passa al dettaglio. */
  .criteri{display:flex;gap:8px;margin:2px 0 2px;}
  .chip-criterio{min-height:32px;padding:0 12px;border:0;border-radius:999px;background:#F2F2F2;color:var(--testo);font-size:13px;font-weight:600;white-space:nowrap;cursor:pointer;}
  .chip-criterio.attiva{background:var(--rosso);color:#fff;}
  .criterio-spiega{margin:0;font-size:12px;font-weight:500;color:var(--testo-2);}
  .criterio-riga{margin:8px 0 0;font-size:12px;font-weight:500;color:var(--testo-2);}
  .badge-piano{display:inline-block;margin-left:8px;padding:2px 6px;border-radius:6px;background:#F2F2F2;color:var(--testo-2);font-size:11px;font-weight:600;vertical-align:middle;letter-spacing:0;}
  .badge-piano.ottimo{background:transparent;color:var(--rosso);border:1px solid rgba(193,18,31,.25);}
  .badge-piano.rischio{background:transparent;color:var(--rosso);border:1px solid var(--rosso);}
  .riepilogo{animation:micro-entra .15s ease-out;}
  @media (prefers-reduced-motion: reduce){.riepilogo{animation:none;}}
  @keyframes micro-entra{from{transform:translateY(3px);}to{transform:none;}}
  .altre{display:flex;align-items:center;justify-content:space-between;min-height:44px;border:0;border-top:1px solid var(--bordo);background:transparent;font-size:13px;font-weight:600;color:var(--testo);cursor:pointer;padding:0;margin-top:4px;width:100%;}
  .altre svg{color:var(--testo-2);transition:transform .18s;}
  .altre[aria-expanded="true"] svg{transform:rotate(180deg);}

  /* ---------- Opzioni alternative ---------- */
  .opzioni{display:flex;flex-direction:column;}
  .opzione-riga{display:flex;align-items:center;gap:10px;min-height:56px;width:100%;border:0;border-top:1px solid var(--bordo);background:transparent;padding:8px 0;cursor:pointer;text-align:left;}
  .opzione-riga[aria-current="true"]{background:transparent;}
  .opzione-riga .testo{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;}
  .opzione-riga .orari{font-size:15px;font-weight:600;letter-spacing:-.2px;font-variant-numeric:tabular-nums;}
  .opzione-riga .meta{font-size:12px;color:var(--testo-2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
  .opzione-riga .linee{display:flex;gap:4px;flex:0 0 auto;}
  .linea{min-width:26px;height:22px;padding:0 6px;border-radius:6px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;background:var(--rosso);color:#fff;}
  .linea.treno{background:var(--testo);}
  .opzione-riga[aria-current="true"] .orari{color:var(--rosso);}

  /* ---------- Dettaglio viaggio (FULL) ---------- */
  .sez{font-size:13px;font-weight:600;color:var(--testo);margin:8px 0 0;}
  .dettaglio{border-top:1px solid var(--bordo);padding-top:4px;}
  /* Lo stato del pannello decide quanto se ne vede: il contenuto resta in
     pagina e il CSS lo scopre a poco a poco, senza ridisegnare a ogni gesto. */
  .sheet[data-stato="peek"] .riepilogo,
  .sheet[data-stato="peek"] .altre,
  .sheet[data-stato="peek"] .opzioni,
  .sheet[data-stato="peek"] .dettaglio,
  .sheet[data-stato="meta"] .dettaglio,
  .sheet[data-stato="piena"] .riepilogo{display:none;}
  .viaggio{display:flex;flex-direction:column;}
  .corsa{display:flex;gap:12px;padding:12px 0;}
  .corsa + .corsa,.piedi + .corsa,.corsa + .piedi{border-top:1px solid var(--bordo);}
  .corsa-badge{flex:0 0 auto;width:34px;height:34px;border-radius:8px;background:var(--rosso);color:#fff;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;}
  .corsa-badge.treno{background:var(--testo);}
  .corsa-corpo{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;}
  .corsa-riga{display:flex;align-items:baseline;gap:9px;}
  .corsa-ora{font-size:14px;font-weight:600;font-variant-numeric:tabular-nums;min-width:40px;}
  .corsa-fermata{font-size:14px;overflow-wrap:anywhere;}
  .corsa-info{font-size:12px;color:var(--testo-2);padding-left:49px;}
  .piedi{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--testo-2);padding:10px 0;}
  .piedi svg{color:var(--testo-2);flex:0 0 auto;display:block;}
  .piedi b{font-weight:600;color:var(--testo);}
  .cambio{font-size:12px;font-weight:500;color:var(--testo-2);border-top:1px solid var(--bordo);padding:8px 0 2px 48px;}
  .live-percorso{display:flex;align-items:flex-start;gap:8px;padding:10px 0;border-top:1px solid var(--bordo);font-size:13px;line-height:1.4;}
  .live-percorso[hidden]{display:none;}
  .tag-live{font-size:9px;font-weight:700;letter-spacing:.6px;padding:3px 6px;border-radius:5px;background:#F2F2F2;color:var(--testo-2);flex:0 0 auto;}
  .tag-orario{font-size:9px;font-weight:700;letter-spacing:.6px;padding:3px 6px;border-radius:5px;background:#F2F2F2;color:var(--testo-2);flex:0 0 auto;}

  /* ---------- Biglietto (card collassabile) ---------- */
  .biglietto{border:1px solid var(--bordo);border-radius:var(--r-card);margin-top:10px;}
  .biglietto summary{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;cursor:pointer;}
  .biglietto summary::-webkit-details-marker{display:none;}
  .b-prezzo{font-size:22px;font-weight:800;letter-spacing:-.6px;font-variant-numeric:tabular-nums;}
  .b-nota{font-size:12px;color:var(--testo-2);text-align:right;}
  .b-corpo{display:flex;flex-direction:column;gap:10px;padding:0 16px 16px;font-size:13px;color:var(--testo-2);}
  .b-stato{font-size:12px;font-weight:600;color:var(--testo);}
  .b-corpo .riga{display:flex;align-items:center;justify-content:space-between;gap:12px;color:var(--testo);}
  .b-corpo a{font-size:12px;color:var(--testo-2);text-decoration:underline;text-underline-offset:2px;}
  .interruttore{position:relative;width:44px;height:26px;flex:0 0 auto;}
  .interruttore input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;}
  .interruttore .binario{position:absolute;inset:0;border-radius:999px;background:var(--bordo-2);transition:background .18s;pointer-events:none;}
  .interruttore .binario::after{content:"";position:absolute;width:20px;height:20px;left:3px;top:3px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.2);transition:transform .18s;}
  .interruttore input:checked + .binario{background:var(--rosso);}
  .interruttore input:checked + .binario::after{transform:translateX(18px);}
  .micro{font-size:11px;color:var(--testo-2);margin:10px 0 0;line-height:1.5;}
  .avviso{font-size:12px;line-height:1.5;color:var(--testo-2);background:#F7F7F7;border-radius:10px;padding:10px 12px;}
  .box{border:1px solid var(--bordo);border-radius:var(--r-card);padding:14px 16px;font-size:13px;line-height:1.5;color:var(--testo-2);}
  .schema{display:flex;flex-direction:column;gap:8px;}
  .schema span{display:block;height:14px;border-radius:6px;background:#F2F2F2;animation:schema 1.3s ease-in-out infinite;}
  .schema span:nth-child(2){width:64%;}
  @keyframes schema{0%,100%{opacity:.6;}50%{opacity:1;}}

  /* ---------- Elenco fermate ---------- */
  .gruppo{font-size:11px;font-weight:600;color:var(--testo-2);margin:12px 0 2px;}
  .voce{width:100%;display:flex;align-items:center;gap:12px;min-height:56px;padding:8px 0;border:0;background:transparent;cursor:pointer;text-align:left;}
  .voce + .voce{border-top:1px solid var(--bordo);}
  .voce-ico{width:34px;height:34px;border-radius:9px;background:#F2F2F2;color:var(--testo-2);display:flex;align-items:center;justify-content:center;flex:0 0 auto;}
  .voce-testo{flex:1;min-width:0;}
  .voce-nome{display:block;font-size:14px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
  .voce-indirizzo{display:block;font-size:12px;color:var(--testo-2);margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
  .voce-meta{display:block;font-size:12px;color:var(--testo-2);margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
  .voce-piu{color:var(--testo-2);flex:0 0 auto;}

  /* ---------- Arrivi (vista orari) ---------- */
  .orari-testa{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;}
  .orari-nome{font-size:18px;font-weight:600;letter-spacing:-.3px;margin:0;}
  .orari-pos{font-size:12px;color:var(--testo-2);margin:2px 0 0;}
  .btn-aggiorna{width:44px;height:44px;border:0;border-radius:12px;background:#F2F2F2;color:var(--testo);display:flex;align-items:center;justify-content:center;cursor:pointer;flex:0 0 auto;}
  .btn-aggiorna.gira svg{animation:gira 1s linear infinite;}
  @keyframes gira{to{transform:rotate(360deg);}}
  .stato-live{display:flex;align-items:center;gap:7px;font-size:12px;color:var(--testo-2);}
  .punto{width:6px;height:6px;border-radius:50%;background:var(--rosso);flex:0 0 auto;}
  .punto.off{background:var(--testo-2);}
  .lista-arrivi{list-style:none;margin:0;padding:0;}
  .arrivo{display:flex;align-items:center;gap:12px;min-height:56px;padding:10px 0;}
  .arrivo + .arrivo{border-top:1px solid var(--bordo);}
  .badge-linea{min-width:40px;text-align:center;font-size:13px;font-weight:700;padding:5px 8px;border-radius:8px;background:var(--rosso);color:#fff;}
  .arrivo-testo{flex:1;min-width:0;}
  .arrivo-tempo{font-size:16px;font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:-.2px;}
  .arrivo-tempo .unita{font-size:11px;font-weight:500;color:var(--testo-2);margin-left:3px;}
  .arrivo-meta{font-size:12px;color:var(--testo-2);margin-top:1px;}
  /* Orari programmati della giornata: righe compatte, una per corsa. */
  .orari-giorno{margin-top:14px;border-top:1px solid var(--bordo);padding-top:10px;}
  .orari-titolo{font-size:13px;font-weight:600;color:var(--testo);margin:0 0 2px;}
  .ora-lista{display:flex;flex-direction:column;}
  .ora-riga{display:flex;align-items:center;gap:10px;min-height:40px;border-bottom:1px solid var(--bordo);}
  .ora-riga:last-child{border-bottom:0;}
  .ora-riga.passato{opacity:.42;}
  .orari-passate{margin:2px 0 4px;}
  .orari-passate summary{font-size:12px;color:var(--testo-2);padding:6px 0;cursor:pointer;}
  .orari-passate summary::marker{color:var(--testo-2);}
  .ora{font-size:14px;font-weight:600;font-variant-numeric:tabular-nums;min-width:46px;}
  .ora-dest{flex:1;min-width:0;font-size:13px;color:var(--testo-2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
  .ora-riga .badge-linea{min-width:34px;font-size:12px;padding:4px 6px;}
  /* Filtro per linea: una fila di chip che scorre in orizzontale. */
  .chips-linea{display:flex;gap:6px;overflow-x:auto;margin:8px 0 4px;padding-bottom:2px;scrollbar-width:none;}
  .chips-linea::-webkit-scrollbar{display:none;}
  .chip-filtro{flex:0 0 auto;min-height:32px;padding:0 12px;border:0;border-radius:999px;background:#F2F2F2;color:var(--testo);font-size:12px;font-weight:600;white-space:nowrap;cursor:pointer;}
  .chip-filtro.attivo{background:var(--rosso);border-color:var(--rosso);color:#fff;}

  /* ---------- Drawer menu ---------- */
  .velo{position:fixed;inset:0;background:rgba(0,0,0,.25);z-index:1200;}
  .drawer{position:fixed;top:0;bottom:0;left:0;width:280px;max-width:82vw;background:var(--sup);z-index:1210;box-shadow:2px 0 4px rgba(0,0,0,.10);transform:translateX(-100%);transition:transform .24s ease;display:flex;flex-direction:column;}
  .drawer.aperto{transform:translateX(0);}
  .drawer-testa{display:flex;align-items:center;justify-content:space-between;padding:calc(10px + env(safe-area-inset-top,0px)) 8px 8px 16px;}
  .drawer-testa h2{font-size:18px;font-weight:700;letter-spacing:-.3px;margin:0;}
  .drawer-corpo{flex:1;overflow-y:auto;padding:4px 0 calc(20px + env(safe-area-inset-bottom,0px));}
  .voce-menu{width:100%;display:flex;align-items:center;gap:12px;min-height:48px;padding:0 16px;border:0;background:transparent;text-align:left;font-size:14px;font-weight:500;color:var(--testo);cursor:pointer;}
  .voce-menu .spazio{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
  .voce-menu .nota{font-size:12px;color:var(--testo-2);font-weight:400;min-width:0;max-width:50%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
  .voce-menu:active{background:#F7F7F7;}
  .menu-sezione{font-size:11px;font-weight:600;color:var(--testo-2);padding:16px 16px 6px;}
  .menu-recente{display:block;width:100%;border:0;background:transparent;text-align:left;padding:8px 16px;cursor:pointer;font-size:14px;}
  .menu-recente small{display:block;font-size:12px;color:var(--testo-2);margin-top:2px;}
  /* Preferiti: una riga per posto, con la X accanto alla voce da cambiare. */
  .menu-pref-riga{display:flex;align-items:center;gap:2px;}
  .menu-pref{flex:1;min-width:0;display:flex;align-items:center;gap:12px;min-height:48px;border:0;background:transparent;padding:0 4px 0 16px;text-align:left;font-size:14px;color:var(--testo);cursor:pointer;}
  .menu-pref .spazio{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
  .menu-pref .nota{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:52%;}
  .menu-pref .nota.vuoto{color:var(--testo-2);}
  .menu-pref svg{color:var(--testo-2);flex:0 0 auto;}
  .menu-pref-rimuovi{width:44px;height:44px;flex:0 0 auto;border:0;background:transparent;color:var(--testo-2);display:flex;align-items:center;justify-content:center;cursor:pointer;}
  .menu-pref-avviso{width:44px;height:44px;flex:0 0 auto;border:0;background:transparent;color:var(--testo-2);display:flex;align-items:center;justify-content:center;cursor:pointer;}
  .menu-pref-avviso.acceso{color:var(--rosso);}
  .pref-chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;}
  .chip-pref{display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:0 14px;border:0;border-radius:999px;background:#F4F4F4;color:var(--testo);font-size:13px;font-weight:600;cursor:pointer;max-width:100%;}
  .chip-pref svg{color:var(--rosso);flex:0 0 auto;}
  .chip-pref span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
  .pref-aggiungi{display:inline-flex;align-items:center;min-height:44px;border:0;background:transparent;padding:0;font-size:13px;font-weight:600;color:var(--testo-2);text-decoration:underline;text-underline-offset:3px;cursor:pointer;}
  .drawer details{border-top:1px solid var(--bordo);margin-top:8px;}
  .drawer details summary{list-style:none;min-height:48px;display:flex;align-items:center;gap:8px;padding:0 16px;font-size:14px;font-weight:500;cursor:pointer;}
  .drawer details summary svg{flex:0 0 auto;color:var(--testo-2);}
  .drawer details[open] summary svg{transform:rotate(180deg);}
  .drawer-piede{padding:10px 16px calc(12px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--bordo);font-size:11px;color:var(--testo-2);}
  .drawer details summary::-webkit-details-marker{display:none;}
  .drawer .info{display:flex;flex-direction:column;gap:12px;padding:0 16px 16px;font-size:12px;line-height:1.6;color:var(--testo-2);}
  .drawer .info h3{font-size:13px;font-weight:600;color:var(--testo);margin:0 0 4px;}
  .drawer .info p{margin:0;}
  .drawer .info a,.drawer .info button{font-size:12px;color:var(--testo);text-decoration:underline;background:none;border:0;padding:0;cursor:pointer;text-align:left;}
  .campo-relay{display:flex;gap:8px;}
  .campo-relay input{flex:1;min-width:0;border:1px solid var(--bordo-2);border-radius:8px;padding:8px 10px;font:inherit;font-size:12px;}

  /* ---------- Ricerca a tutto schermo ---------- */
  .cerca{position:fixed;inset:0;background:var(--sup);z-index:1300;display:flex;flex-direction:column;}
  .cerca-testa{display:flex;align-items:center;gap:6px;padding:calc(8px + env(safe-area-inset-top,0px)) 10px 10px;border-bottom:1px solid var(--bordo);}
  .cerca-testa input{flex:1;min-width:0;border:0;outline:0;font:inherit;font-size:16px;font-weight:500;padding:11px 14px;background:#F2F2F2;border-radius:12px;}
  .cerca-testa input::placeholder{color:var(--testo-2);}
  .cerca-testa input:focus{background:#EDEDED;}
  .cerca-lista{flex:1;overflow-y:auto;padding:4px 16px calc(20px + env(safe-area-inset-bottom,0px));}
  .cerca-lista .gruppo-titolo,.gruppo-titolo{font-size:11px;font-weight:600;color:var(--testo-2);margin:14px 0 2px;}

  /* ---------- Navigazione ---------- */
  .nav{position:fixed;left:12px;right:12px;top:calc(10px + env(safe-area-inset-top,0px));max-width:536px;margin:0 auto;z-index:1200;background:var(--sup);border-radius:18px;box-shadow:var(--ombra-su);padding:13px 16px 16px;display:flex;align-items:center;gap:13px;overflow:hidden;}
  .nav-ico{width:46px;height:46px;border-radius:14px;background:var(--rosso);color:#fff;display:flex;align-items:center;justify-content:center;flex:0 0 auto;}
  .nav-ico.fine{background:var(--testo);}
  .nav-testo{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;}
  .nav-testo b{font-size:17px;font-weight:700;letter-spacing:-.3px;line-height:1.22;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}
  .nav-testo span{font-size:12px;color:var(--testo-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
  .nav-destra{flex:0 0 auto;display:flex;flex-direction:column;align-items:flex-end;gap:2px;}
  .nav-destra b{font-size:17px;font-weight:700;letter-spacing:-.3px;font-variant-numeric:tabular-nums;white-space:nowrap;}
  .nav-destra span{font-size:11px;color:var(--testo-2);font-variant-numeric:tabular-nums;white-space:nowrap;}
  .nav-progresso{position:absolute;left:0;right:0;bottom:0;height:4px;display:flex;gap:2px;padding:0 4px;}
  .nav-progresso[hidden]{display:none;}
  .nav-progresso i{flex:1;border-radius:2px;background:#DCDCDC;transition:background .2s ease;}
  .nav-progresso i.fatto{background:var(--rosso);}
  .nav-fondo{position:fixed;left:0;right:0;bottom:0;max-width:560px;margin:0 auto;z-index:1200;background:var(--sup);border-top:1px solid var(--bordo);border-radius:var(--r-sheet) var(--r-sheet) 0 0;padding:14px 16px calc(14px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:10px;}
  .nav-riepilogo{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px;}
  .nav-riepilogo b{font-size:20px;font-weight:700;letter-spacing:-.4px;font-variant-numeric:tabular-nums;}
  .nav-riepilogo span{font-size:11px;color:var(--testo-2);}
  .nav-fondo .btn{flex:0 0 auto;padding:0 18px;}
  .nav-fondo .btn-icona{width:44px;padding:0;}
  .pin-utente{position:relative;width:24px;height:24px;pointer-events:none;}
  .pin-utente-punto{position:absolute;inset:4px;border-radius:50%;background:var(--rosso);border:2.5px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.3);}
  .pin-utente-alone{position:absolute;inset:0;border-radius:50%;background:rgba(193,18,31,.18);animation:alone 2.4s ease-out infinite;}
  @keyframes alone{0%{transform:scale(.7);opacity:.9;}70%{transform:scale(2.2);opacity:0;}100%{opacity:0;}}
  body.in-navigazione .barra,body.in-navigazione .mappa-btn,body.in-navigazione .sheet,body.in-navigazione .mini,body.in-navigazione .mappa-comandi{display:none !important;}

  /* ================== Rifiniture interfaccia ================== */
  /* Comandi sulla mappa in basso a destra: centra su di me e adatta il
     percorso. Sulla barra superiore restano solo menu, indietro e offline. */
  .mappa-comandi{position:fixed;right:12px;z-index:900;display:flex;flex-direction:column;background:var(--sup);border-radius:14px;box-shadow:var(--ombra);overflow:hidden;bottom:calc(var(--h-sheet,168px) + 12px);transition:opacity .16s ease;}
  body.pannello-animato .mappa-comandi{transition:bottom .34s cubic-bezier(.22,.9,.28,1),opacity .16s ease;}
  body.pannello-alto .mappa-comandi{opacity:0;pointer-events:none;}
  body.in-navigazione .mappa-comandi{opacity:0;pointer-events:none;}
  .mappa-comandi .mappa-btn{position:static;bottom:auto;border-radius:0;box-shadow:none;background:transparent;}
  .mappa-comandi .mappa-btn + .mappa-btn{border-top:1px solid var(--bordo);}

  /* Alternative: card orizzontali che scorrono, non un elenco verticale. */
  .opzioni{flex-direction:row;gap:8px;overflow-x:auto;padding:10px 2px 6px;scroll-snap-type:x proximity;scrollbar-width:none;}
  .opzioni::-webkit-scrollbar{display:none;}
  .opzione-riga{flex:0 0 auto;width:214px;min-height:98px;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:8px;border:1px solid var(--bordo);border-radius:var(--r-card);padding:12px 14px;scroll-snap-align:start;}
  .opzione-riga + .opzione-riga{border-top:1px solid var(--bordo);}
  .opzione-riga[aria-current="true"]{border-color:var(--rosso);}
  .opzione-riga .testo{width:100%;}
  .opzione-riga .orari{font-size:17px;font-weight:700;}
  .opzione-riga .meta{white-space:normal;line-height:1.35;}
  .opzione-riga .linee{margin-top:2px;}

  /* Caricamento dei suggerimenti: righe grigie, non un testo che salta. */
  .skeleton-riga{display:flex;align-items:center;gap:12px;min-height:56px;padding:8px 0;}
  .skeleton-riga span{display:block;height:12px;border-radius:6px;background:#F2F2F2;animation:schema 1.3s ease-in-out infinite;}
  .skeleton-riga span:first-child{width:34px;height:34px;border-radius:9px;flex:0 0 auto;}
  .skeleton-riga span:nth-child(2){flex:1;}
  .skeleton-riga span:nth-child(3){width:22px;flex:0 0 auto;}

  /* Perché un suggerimento: una riga di micro-testo sotto il nome. */
  .voce-motivo{display:block;font-size:11px;color:var(--testo-2);margin-top:2px;}
  .voce-rimuovi{width:36px;height:36px;border:0;background:transparent;border-radius:10px;display:flex;align-items:center;justify-content:center;color:var(--testo-2);cursor:pointer;flex:0 0 auto;}
  .gruppo-riga{display:flex;align-items:flex-end;justify-content:space-between;gap:8px;}
  .gruppo-riga .gruppo-titolo{margin:14px 0 2px;}
  .link-mini{border:0;background:transparent;font-size:12px;font-weight:600;color:var(--rosso);padding:6px 0;min-height:32px;cursor:pointer;}

  /* Nessun risultato: chip da toccare al posto di un testo fermo. */
  .chip-suggerimento{display:inline-flex;align-items:center;min-height:36px;margin:0 6px 6px 0;padding:0 14px;border:1px solid var(--bordo);border-radius:999px;background:var(--sup);font-size:13px;font-weight:600;white-space:nowrap;color:var(--testo);cursor:pointer;}
  .chip-suggerimento:active{background:#F4F4F4;}

  /* Arrivi: colonna dei tempi a sinistra e linea verticale, stile timeline. */
  .lista-arrivi{position:relative;}
  .lista-arrivi::before{content:"";position:absolute;left:52px;top:20px;bottom:20px;width:1px;background:var(--bordo-2);}
  .arrivo-item{list-style:none;}
  .arrivo-item + .arrivo-item{border-top:1px solid var(--bordo);}
  .arrivo{display:grid;grid-template-columns:44px 16px minmax(0,1fr) auto;align-items:center;gap:8px;width:100%;min-height:56px;padding:10px 0;border:0;background:transparent;text-align:left;cursor:pointer;position:relative;}
  .arrivo-tempo{font-size:15px;font-weight:700;font-variant-numeric:tabular-nums;text-align:right;letter-spacing:-.2px;}
  .arrivo-tempo .unita{font-size:10px;font-weight:500;color:var(--testo-2);margin-left:2px;}
  .arrivo-punto{width:9px;height:9px;border-radius:50%;background:var(--sup);border:2px solid var(--rosso);justify-self:center;}
  .arrivo-punto.off{border-color:var(--testo-2);}
  .arrivo-testo{display:flex;align-items:center;gap:8px;min-width:0;}
  .arrivo-testo .arrivo-meta{margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
  .arrivo-dettaglio{grid-column:2 / -1;margin-top:8px;padding-top:8px;border-top:1px solid var(--bordo);display:flex;flex-direction:column;gap:8px;font-size:12px;line-height:1.5;color:var(--testo-2);}
  .arrivo-dettaglio .riga{display:flex;align-items:center;justify-content:space-between;gap:10px;}
  .avviso-attivo{border:1px solid var(--rosso);border-radius:10px;padding:8px 12px;font-size:12px;font-weight:600;color:var(--rosso);}

  /* Menu del punto scelto con una pressione lunga sulla mappa. */
  .maplibregl-popup.punto-popup .maplibregl-popup-content{padding:0;border-radius:var(--r-card);overflow:hidden;box-shadow:var(--ombra);}
  .punto-menu{display:flex;flex-direction:column;background:var(--sup);}
  .punto-menu button{border:0;background:transparent;padding:12px 16px;font-size:13px;font-weight:600;text-align:left;cursor:pointer;white-space:nowrap;}
  .punto-menu button + button{border-top:1px solid var(--bordo);}
  .punto-menu button:active{background:#F4F4F4;}

  /* Biglietto: spiegazione delle zone, aiuto sull'abbonamento e consigli. */
  .b-riga{display:flex;align-items:center;gap:8px;justify-content:space-between;}
  .b-riga .etichetta{display:flex;align-items:center;gap:6px;}
  /* Il cerchio resta piccolo nel layout, ma l'area di tocco arriva a 44px. */
  .btn-info::before{content:"";position:absolute;inset:-11px;}
  .btn-info{position:relative;width:22px;height:22px;border-radius:50%;border:1px solid var(--bordo-2);background:var(--sup);color:var(--testo-2);font-size:12px;font-weight:700;line-height:1;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:0 0 auto;}
  .b-spiega,.b-conviene{margin:0;font-size:12px;line-height:1.55;color:var(--testo-2);}
  .b-conviene{color:var(--testo);}
  .b-conviene b{font-weight:600;}
  .spunta-abb{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;background:var(--rosso);color:#fff;vertical-align:middle;margin-left:8px;}

  /* ---------- Avvio, mappa in attesa, onboarding ---------- */
  .avvio{position:fixed;inset:0;z-index:2000;background:var(--sup);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;transition:opacity .25s ease;}
  .avvio.fuori{opacity:0;pointer-events:none;}
  .avvio img{width:64px;height:64px;border-radius:16px;}
  .avvio-titolo{font-size:18px;font-weight:700;letter-spacing:-.3px;margin:6px 0 0;}
  .avvio-stato{font-size:13px;color:var(--testo-2);margin:0;}

  .mappa-attesa{position:fixed;inset:0;background:#EFEFEF;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:var(--testo-2);font-size:13px;transition:opacity .3s ease;z-index:1;}
  .mappa-attesa.fuori{opacity:0;pointer-events:none;}
  .mappa-attesa img{width:48px;height:48px;opacity:.45;}

  .onboarding{position:fixed;inset:0;z-index:1900;background:#FFFFFF;display:flex;flex-direction:column;padding:calc(24px + env(safe-area-inset-top,0px)) 20px calc(20px + env(safe-area-inset-bottom,0px));}
  .onboarding[hidden]{display:none;}
  .ob-slide{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:12px;max-width:420px;margin:0 auto;width:100%;}
  .ob-slide[hidden]{display:none;}
  .ob-ico{width:56px;height:56px;border-radius:16px;background:#F4F4F4;display:flex;align-items:center;justify-content:center;color:var(--testo);}
  .ob-num{font-size:12px;font-weight:700;color:var(--rosso);letter-spacing:.6px;}
  .ob-titolo{font-size:26px;font-weight:800;letter-spacing:-.7px;line-height:1.15;margin:0;}
  .ob-testo{font-size:14px;color:var(--testo-2);margin:0;line-height:1.5;}
  .ob-marchio{position:absolute;top:calc(20px + env(safe-area-inset-top,0px));left:20px;font-size:15px;font-weight:800;letter-spacing:-.3px;}
  .onboarding-piede{display:flex;align-items:center;justify-content:space-between;gap:10px;max-width:420px;margin:0 auto;width:100%;}
  .ob-punti{display:flex;gap:6px;}
  .ob-punto{width:7px;height:7px;border-radius:50%;background:var(--bordo-2);}
  .ob-punto.attivo{background:var(--rosso);}

  /* ---------- Inviti e stati vuoti ---------- */
  .vuoto-block{display:flex;flex-direction:column;gap:8px;padding:4px 0;}
  .vuoto-testo{font-size:13px;color:var(--testo-2);margin:0;}
  .chip-vuoto{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;border:1px solid var(--bordo);border-radius:999px;background:var(--sup);font-size:13px;font-weight:600;white-space:nowrap;color:var(--testo);cursor:pointer;margin:0 6px 6px 0;}
  .chip-vuoto:active{background:#F4F4F4;}
  .log-errori{display:flex;flex-direction:column;gap:8px;padding:0 16px 12px;font-size:11px;color:var(--testo-2);}
  .log-errori .voce-log{border-top:1px solid var(--bordo);padding-top:6px;white-space:pre-wrap;overflow-wrap:anywhere;}

  /* Pallino del tempo reale: pulsa solo quando il dato è vero (non spento). */
  .stato-live .punto:not(.off){animation:pulsa 2s ease-out infinite;}
  .stato-live{align-items:center;}
  .stato-live .link-mini{margin-left:auto;padding:0;}
  @keyframes pulsa{0%{box-shadow:0 0 0 0 rgba(193,18,31,.40);}70%{box-shadow:0 0 0 7px rgba(193,18,31,0);}100%{box-shadow:0 0 0 0 rgba(193,18,31,0);}}

  @media (prefers-reduced-motion: reduce){*{transition-duration:.001ms !important;animation:none !important;}}

  /* ================== Stati e rifiniture ================== */
  /* Un pulsante disattivato non deve sembrare un pulsante rosso sbiadito. */
  .btn:disabled,.btn[aria-disabled="true"]{background:#F2F2F2 !important;color:#9A9A9A !important;border-color:transparent !important;cursor:default;}
  .btn-primario:disabled,.btn-primario[aria-disabled="true"]{background:#F2F2F2 !important;}
  /* Su desktop: stati hover discreti, nessun effetto sui touch. */
  @media (hover:hover){
    .icona:hover{background:#F4F4F4;}
    .btn:hover{background:#EAEAEA;}
    .btn-primario:hover{background:#A50F1A;}
    .btn-tenue:hover{background:#EAEAEA;}
    .chip-criterio:hover{border-color:var(--bordo-2);}
    .chip-vuoto:hover{border-color:var(--testo);}
    .opzione-riga:hover{border-color:var(--bordo-2);}
    .altre:hover{color:var(--rosso);}
    .mappa-btn:hover{background:#FAFAFA;}
    .campo:hover .val{text-decoration:underline;text-underline-offset:3px;}
    .link:hover{color:var(--rosso);}
  }
</style>
</head>
<body>
<div class="avvio" id="avvio">
  <img src="./icons/icon-192.svg" alt="" width="64" height="64">
  <p class="avvio-titolo">Muovi Bologna</p>
  <p class="avvio-stato" id="avvio-stato" role="status" aria-live="polite">Carico le fermate…</p>
</div>

<div id="mappa" role="region" aria-label="Mappa delle fermate"></div>
<div class="mappa-attesa" id="mappa-attesa" aria-hidden="true">
  <img src="./icons/icon-192.svg" alt="" width="48" height="48">
  <span>Preparo la mappa…</span>
</div>

<header class="barra" id="barra">
  <button class="icona" id="btn-menu" aria-label="Apri il menu" aria-expanded="false" aria-controls="drawer">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
  </button>
  <button class="icona" id="btn-indietro" aria-label="Torna indietro" hidden>
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>
  </button>
  <span class="marchio">Muovi Bologna</span>
  <span class="spazio"></span>
  <span class="pill-offline" id="pill-offline" hidden>Offline</span>
</header>

<div class="mappa-comandi" id="mappa-comandi">
<button class="mappa-btn" id="btn-geo" aria-label="Centra la mappa sulla mia posizione">
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>
</button>
<button class="mappa-btn" id="btn-inquadra" aria-label="Inquadra il percorso" hidden>
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>
</button>
</div>

<div class="mini" id="mini-fermata" hidden role="dialog" aria-label="Fermata selezionata">
  <button class="icona mini-chiudi" id="mini-chiudi" aria-label="Chiudi">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
  </button>
  <p class="mini-nome" id="mini-nome"></p>
  <p class="mini-meta" id="mini-meta"></p>
  <div class="mini-azioni">
    <button class="btn btn-primario" data-mini="orari">Orari</button>
    <button class="btn btn-tenue" data-mini="partenza">Partenza</button>
    <button class="btn btn-tenue" data-mini="destinazione">Destinazione</button>
  </div>
</div>

<section class="sheet" id="sheet" aria-label="Percorso e orari">
  <div class="grab" id="grab" role="button" tabindex="0" aria-label="Espandi o riduci il pannello"><span></span></div>
  <div class="sheet-corpo" id="sheet-corpo">
    <div class="vista" id="vista-percorso"></div>
    <div class="vista" id="vista-orari" hidden></div>
  </div>
  <p class="riga-stato" id="riga-stato" role="status" aria-live="polite" hidden></p>
</section>

<div class="nav" id="nav" hidden role="status" aria-live="polite">
  <span class="nav-ico" id="nav-ico" aria-hidden="true"></span>
  <div class="nav-testo">
    <b id="nav-titolo">Navigazione</b>
    <span id="nav-sotto">Cerco la tua posizione…</span>
  </div>
  <div class="nav-destra">
    <b id="nav-distanza">…</b>
    <span id="nav-passo"></span>
  </div>
  <div class="nav-progresso" id="nav-progresso" aria-hidden="true" hidden></div>
</div>

<div class="nav-fondo" id="nav-fondo" hidden>
  <div class="nav-riepilogo">
    <b id="nav-eta">—</b>
    <span id="nav-restanti">arrivo previsto</span>
  </div>
  <button type="button" class="btn btn-tenue btn-icona" id="nav-centra" data-azione="centra-navigazione" aria-label="Centra la mappa sulla tua posizione" hidden>
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>
  </button>
  <button type="button" class="btn btn-tenue" data-azione="ferma-navigazione">Termina</button>
</div>

<div class="onboarding" id="onboarding" hidden role="dialog" aria-modal="true" aria-label="Come funziona Muovi Bologna">
  <div class="ob-marchio">Muovi Bologna</div>
  <div class="ob-slide" data-slide="0">
    <span class="ob-ico" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg></span>
    <span class="ob-num">1 di 3</span>
    <h2 class="ob-titolo">Cerca una fermata o un indirizzo</h2>
    <p class="ob-testo">Scrivi dove vai: l'app trova fermate, luoghi e indirizzi e calcola il percorso con i bus TPER.</p>
  </div>
  <div class="ob-slide" data-slide="1" hidden>
    <span class="ob-ico" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg></span>
    <span class="ob-num">2 di 3</span>
    <h2 class="ob-titolo">Confronta le alternative e scegli</h2>
    <p class="ob-testo">Tempi, prezzi e cambi di ogni soluzione: apri le alternative e prendi quella che ti conviene.</p>
  </div>
  <div class="ob-slide" data-slide="2" hidden>
    <span class="ob-ico" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11 22 2l-9 19-2-8-8-2Z"/></svg></span>
    <span class="ob-num">3 di 3</span>
    <h2 class="ob-titolo">Avvia la navigazione e ricevi avvisi</h2>
    <p class="ob-testo">Con "Avvia" l'app ti segue passo per passo, ti dice dove scendere e tiene acceso il tempo reale.</p>
  </div>
  <div class="onboarding-piede">
    <button type="button" class="btn btn-tenue" id="ob-salta">Salta</button>
    <div class="ob-punti" aria-hidden="true">
      <span class="ob-punto attivo"></span><span class="ob-punto"></span><span class="ob-punto"></span>
    </div>
    <button type="button" class="btn btn-primario" id="ob-avanti">Avanti</button>
  </div>
</div>

<div class="velo" id="drawer-velo" hidden></div>
<aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-label="Impostazioni" aria-hidden="true">
  <div class="drawer-testa">
    <h2>Impostazioni</h2>
    <button class="icona" id="drawer-chiudi" aria-label="Chiudi il menu">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
    </button>
  </div>
  <div class="drawer-corpo">
    <button class="voce-menu" id="menu-posizione">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>
      <span class="spazio">La mia posizione</span>
      <span class="nota" id="menu-posizione-stato">Trova</span>
    </button>
    <label class="voce-menu" for="menu-abbonamento">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>
      <span class="spazio">Abbonamento urbano</span>
      <span class="interruttore"><input type="checkbox" id="menu-abbonamento"><span class="binario"></span></span>
    </label>
    <label class="voce-menu" for="menu-linee">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 17c3 0 3-10 6-10s3 10 6 10 3-10 4-10"/></svg>
      <span class="spazio">Mostra tutte le linee</span>
      <span class="interruttore"><input type="checkbox" id="menu-linee"><span class="binario"></span></span>
    </label>
    <button class="voce-menu" id="menu-errori" hidden>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
      <span class="spazio">Log errori</span>
      <span class="nota" id="menu-errori-conteggio"></span>
    </button>
    <div class="log-errori" id="log-errori" hidden></div>
    <div class="menu-sezione">Percorsi recenti</div>
    <button class="menu-recente" id="menu-recente" hidden></button>
    <p class="menu-sezione" id="menu-recente-vuoto">Nessun percorso ancora.</p>
    <div class="menu-sezione">Preferiti</div>
    <div id="menu-preferiti"></div>
    <details id="menu-info">
      <summary><span class="spazio">Informazioni e fonti dati</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
      <div class="info" id="menu-info-corpo"></div>
    </details>
    <button class="voce-menu" id="menu-criterio" hidden>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h18"/><path d="M12 3v18"/><circle cx="12" cy="12" r="9"/></svg>
      <span class="spazio">Imposta "Ottimizzato" come predefinito</span>
    </button>
    <button class="voce-menu" id="menu-aggiorna" hidden>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/></svg>
      <span class="spazio">Aggiorna app</span>
    </button>
    <button class="voce-menu" id="menu-installa" hidden>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>
      <span class="spazio">Installa app</span>
    </button>
  </div>
  <div class="drawer-piede"><span id="drawer-aggiornato"></span></div>
</aside>

<div class="cerca" id="cerca" hidden role="dialog" aria-modal="true" aria-label="Cerca fermata, luogo o indirizzo">
  <div class="cerca-testa">
    <button class="icona" id="cerca-indietro" aria-label="Chiudi la ricerca">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>
    </button>
    <input id="cerca-input" type="text" placeholder="Dove vai?" autocomplete="off" enterkeyhint="search" aria-label="Fermata, luogo o indirizzo">
    <button class="icona" id="cerca-pulisci" aria-label="Cancella il testo" hidden>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
    </button>
  </div>
  <div class="cerca-lista" id="overlay-lista" role="listbox" aria-label="Fermate, luoghi e indirizzi suggeriti" aria-live="polite" aria-busy="false"></div>
</div>

<script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js" defer></script>
<script src="./utilita.js" defer></script>
<script src="./routing.js" defer></script>
<script src="./icone.js" defer></script>
<script src="./vista-percorso.js" defer></script>
<script src="./tariffe.js" defer></script>
<script src="./piedi.js" defer></script>
<script src="./app.js" defer></script>
</body>
</html>
```

## `manifest.json`

```json
{
  "id": "./",
  "name": "Muovi Bologna",
  "short_name": "Muovi BO",
  "description": "Percorso, orari, zone e costo del biglietto dei bus TPER di Bologna e provincia",
  "start_url": "./",
  "scope": "./",
  "display": "standalone",
  "display_override": ["standalone", "minimal-ui"],
  "orientation": "any",
  "background_color": "#F6F4EF",
  "theme_color": "#F6F4EF",
  "lang": "it",
  "dir": "ltr",
  "categories": ["travel", "navigation", "utilities"],
  "prefer_related_applications": false,
  "icons": [
    { "src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
    { "src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" },
    { "src": "icons/icon-maskable-192.png", "sizes": "192x192", "type": "image/png", "purpose": "maskable" },
    { "src": "icons/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" },
    { "src": "icons/icon-512.svg", "sizes": "any", "type": "image/svg+xml", "purpose": "any" }
  ]
}
```

## `package.json`

```json
{
  "name": "muovi-bologna",
  "version": "1.0.0",
  "private": true,
  "description": "PWA dei trasporti pubblici di Bologna: percorsi, orari, zone e biglietto",
  "scripts": {
    "bump": "node scripts/bump-cache.js",
    "dati": "node scripts/aggiorna-dati.js",
    "test": "node --test tests"
  }
}
```

## `piedi.js`

```javascript
/* Muovi Bologna — contratti del routing pedonale
 * Le coordinate dell'app sono [lon, lat], lo stesso ordine richiesto da OSRM.
 * Questo modulo è puro, così l'ordine delle coordinate è coperto dai test.
 */
(function (globale) {
  'use strict';

  const URL_PIEDI = 'https://routing.openstreetmap.de/routed-foot/route/v1/foot/';

  function chiave(da, a) {
    return da[0].toFixed(5) + ',' + da[1].toFixed(5) + '|' + a[0].toFixed(5) + ',' + a[1].toFixed(5);
  }

  function url(da, a) {
    return URL_PIEDI + da[0].toFixed(5) + ',' + da[1].toFixed(5) + ';' +
      a[0].toFixed(5) + ',' + a[1].toFixed(5);
  }

  function geometriaRisposta(dati) {
    const coordinate = dati && dati.code === 'Ok' && dati.routes && dati.routes[0] &&
      dati.routes[0].geometry && dati.routes[0].geometry.coordinates;
    return Array.isArray(coordinate) && coordinate.length > 1 ? coordinate : null;
  }

  // Lunghezza in metri della polilinea pedonale, con la stessa formula usata
  // per le distanze in linea d'aria. Serve a scartare geometrie corrotte o
  // assurde (per esempio un percorso pedonale di decine di chilometri).
  function lunghezza(coordinate) {
    if (!Array.isArray(coordinate) || coordinate.length < 2) return 0;
    const R = 6371000;
    const rad = Math.PI / 180;
    let totale = 0;
    for (let i = 1; i < coordinate.length; i += 1) {
      const a = coordinate[i - 1];
      const b = coordinate[i];
      if (!a || !b) continue;
      const dLat = (b[1] - a[1]) * rad;
      const dLon = (b[0] - a[0]) * rad;
      const s = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
      totale += 2 * R * Math.asin(Math.sqrt(s));
    }
    return totale;
  }

  function valida(coordinate, massimoMetri) {
    return Array.isArray(coordinate) && coordinate.length > 1 &&
      (!massimoMetri || lunghezza(coordinate) <= massimoMetri);
  }

  const API = {
    URL_PIEDI: URL_PIEDI,
    chiave: chiave,
    url: url,
    geometriaRisposta: geometriaRisposta,
    lunghezza: lunghezza,
    valida: valida
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else globale.Piedi = API;
})(typeof window !== 'undefined' ? window : globalThis);
```

## `routing.js`

```javascript
/* Muovi Bologna — calcolo percorsi
 * Usa data/orari.json(.gz), generato da scripts/preprocess-orari.js a partire
 * dal GTFS ufficiale TPER. Algoritmo: RAPTOR a round (una corsa per round),
 * con tempo minimo di cambio alla stessa fermata.
 * Nessuna dipendenza esterna.
 */
(function (globale) {
  'use strict';

  // Il cambio non costa lo stesso tempo per tutti i mezzi, e non costa nemmeno
  // lo stesso passare da una linea all'altra o aspettare la corsa dopo della
  // stessa linea: due minuti per un cambio di linea sono un cambio che si perde
  // alla prima porta chiusa in anticipo.
  const BUFFER_MINIMO = 180;        // cambio tra linee diverse: 3 minuti
  const BUFFER_STESSA_LINEA = 30;   // stessa linea alla stessa fermata: è attesa
  const CAMBIO_TRENO = 240;
  const CAMMINO_CAMBIO_MASSIMO = 300;   // secondi di cammino per un cambio a piedi
  const INF = 0x7fffffff;

  /* ------------------------------------------------------------------ *
   * Pesi del criterio "ottimizzato"
   * Tutti i numeri che pesano l'attrito di un viaggio stanno qui: si tarano
   * senza toccare né la ricerca né la UI. Un criterio nuovo (green, comfort)
   * è un altro blocco come questo più una voce nel selettore.
   * ------------------------------------------------------------------ */
  const PESI_OTTIMIZZATO = {
    MAX_RITARDO: 0.15,            // +15% di tempo massimo rispetto al veloce
    PESO_CAMBIO: 300,             // un cambio vale 5 minuti
    PESO_CAMMINO: 1.3,            // 1 m a piedi ≈ 1,3 s
    PESO_FERMATA: 8,              // ogni fermata extra ≈ 8 s
    PESO_ATTESA: 0.6,             // aspettare pesa meno che stare in moto
    PESO_LINEA_DIVERSA: 60,       // cambiare linea è fastidioso di suo
    PENALITA_CAMBIO_CORTO: 600,   // cambio < 120 s: rischio di perderlo
    PENALITA_ATTESA_LUNGA: 900,   // attesa > 45 min
    PENALITA_CAMMINO_800: 1200,
    PENALITA_CAMMINO_1500: 1800,
    PENALITA_CAMBI_2PLUS: 2400    // più di due cambi
  };
  const PASSO_PEDONALE = 1.25;    // m/s, la stessa stima usata per i cammini brevi
  const CAMBIO_CORTO = 120;       // secondi sotto i quali un cambio è a rischio
  const ATTESA_LUNGA = 45 * 60;   // secondi oltre i quali l'attesa è "lunga"

  let dati = null;
  let indiceFermate = null;
  let tracciati = null;            // geometrie reali delle linee (data/tracciati.json)
  // Fermate vicine raggiungibili a piedi: Map indice → [[indice, secondi]].
  // Servono per i cambi tra paline opposte o fermate della stessa piazza.
  let cammini = new Map();
  let caricamentoTracciati = null;
  const formeDecodificate = new Map();
  const reti = new Map();

  function isoDi(data) {
    const mese = String(data.getMonth() + 1).padStart(2, '0');
    const giorno = String(data.getDate()).padStart(2, '0');
    return data.getFullYear() + '-' + mese + '-' + giorno;
  }

  function chiaveDi(data) {
    return isoDi(data).replace(/-/g, '');
  }

  let caricamento = null;

  async function carica(urlGz, urlRaw) {
    if (dati) return dati;
    if (caricamento) return caricamento;
    caricamento = scarica(urlGz, urlRaw).catch((errore) => {
      caricamento = null;
      throw errore;
    });
    return caricamento;
  }

  async function scaricaJSON(urlGz, urlRaw) {
    let risultato = null;

    if (urlGz && typeof DecompressionStream !== 'undefined') {
      try {
        // 'default' (non force-cache): il file si rivalida, così un aggiornamento
        // dei dati arriva davvero; offline ci pensa il service worker.
        const risposta = await fetch(urlGz, { cache: 'default' });
        if (risposta.ok && risposta.body) {
          const flusso = risposta.body.pipeThrough(new DecompressionStream('gzip'));
          risultato = JSON.parse(await new Response(flusso).text());
        }
      } catch (errore) { /* si prova il file non compresso */ }
    }

    if (!risultato && urlRaw) {
      const risposta = await fetch(urlRaw, { cache: 'default' });
      if (!risposta.ok) throw new Error('Dati non disponibili');
      risultato = await risposta.json();
    }
    if (!risultato) throw new Error('Dati non caricabili in questo browser');
    return risultato;
  }

  async function scarica(urlGz, urlRaw) {
    const risultato = await scaricaJSON(urlGz, urlRaw);
    dati = risultato;
    indiceFermate = new Map();
    dati.fermate.forEach((id, indice) => indiceFermate.set(id, indice));
    return dati;
  }

  function serviziAttivi(chiave) {
    const data = new Date(
      parseInt(chiave.slice(0, 4), 10),
      parseInt(chiave.slice(4, 6), 10) - 1,
      parseInt(chiave.slice(6, 8), 10),
      12, 0, 0
    );
    const indiceGiorno = (data.getDay() + 6) % 7; // 0 = lunedì
    const bit = 1 << indiceGiorno;
    const numero = parseInt(chiave, 10);
    const attivi = new Set();
    dati.servizi.forEach((servizio, indice) => {
      if ((servizio[0] & bit) && numero >= servizio[1] && numero <= servizio[2]) attivi.add(indice);
    });
    const eccezioni = dati.eccezioni[chiave];
    if (eccezioni) {
      if (eccezioni.a) eccezioni.a.forEach((indice) => attivi.add(indice));
      if (eccezioni.r) eccezioni.r.forEach((indice) => attivi.delete(indice));
    }
    return attivi;
  }

  /**
   * Espande le corse attive in una rete utilizzabile dall'algoritmo:
   * - per ogni corsa, fermate e orari come array tipizzati
   * - per ogni fermata, l'elenco delle corse che la servono con la posizione
   */
  function costruisciRete(chiave) {
    if (reti.has(chiave)) return reti.get(chiave);
    const attivi = serviziAttivi(chiave);
    const numeroFermate = dati.fermate.length;

    const corse = [];
    const conteggio = new Uint32Array(numeroFermate + 1);

    for (let i = 0; i < dati.corse.length; i += 1) {
      const voce = dati.corse[i];
      if (!attivi.has(voce[1])) continue;
      const quante = (voce.length - 4) / 2 + 1;
      if (quante < 2) continue;
      const fermate = new Uint16Array(quante);
      const orari = new Uint32Array(quante);
      let fermata = voce[2];
      let tempo = voce[3];
      fermate[0] = fermata;
      orari[0] = tempo;
      // Anche la prima fermata della corsa va indicizzata: da lì si sale
      // esattamente come dalle altre. Senza, una corsa che parte dalla
      // fermata scelta risultava inesistente.
      conteggio[fermata] += 1;
      for (let j = 4; j < voce.length; j += 2) {
        const posizione = (j - 2) / 2;
        fermata += voce[j];
        tempo += voce[j + 1];
        fermate[posizione] = fermata;
        orari[posizione] = tempo;
        conteggio[fermata] += 1;
      }
      const linea = dati.linee[voce[0]] || ['—', 3];
      corse.push({
        fermate: fermate,
        orari: orari,
        linea: voce[0],
        // Nome e tipo servono nel ciclo caldo: verificare le linee vietate e
        // scegliere il tempo di cambio senza altre ricerche negli array.
        nome: String(linea[0]).toUpperCase(),
        tipo: linea[1],
        forma: tracciati && tracciati.corse ? tracciati.corse[i] : -1
      });
    }

    // Offset per fermata → elenco delle corse che la servono.
    const offset = new Uint32Array(numeroFermate + 1);
    let somma = 0;
    for (let i = 0; i < numeroFermate; i += 1) {
      offset[i] = somma;
      somma += conteggio[i];
      conteggio[i] = offset[i];
    }
    offset[numeroFermate] = somma;

    const perCorsa = new Uint32Array(somma);
    const perPosizione = new Uint16Array(somma);
    corse.forEach((corsa, indiceCorsa) => {
      for (let p = 0; p < corsa.fermate.length; p += 1) {
        const fermata = corsa.fermate[p];
        const posto = conteggio[fermata];
        perCorsa[posto] = indiceCorsa;
        perPosizione[posto] = p;
        conteggio[fermata] = posto + 1;
      }
    });

    const rete = {
      chiave: chiave,
      corse: corse,
      offset: offset,
      perCorsa: perCorsa,
      perPosizione: perPosizione
    };
    if (reti.size > 2) reti.clear();
    reti.set(chiave, rete);
    return rete;
  }

  function secondiDa(data) {
    return data.getHours() * 3600 + data.getMinutes() * 60 + data.getSeconds();
  }

  function nomeLinea(indiceLinea) {
    const linea = dati.linee[indiceLinea] || ['—', 3];
    return { linea: linea[0], tipo: linea[1] };
  }

  // I treni si chiamano per categoria, non per linea: RV per i regionali
  // veloci, REG per tutti gli altri (S1A/S2A compresi, che sono regionali).
  function etichettaTreno(nome) {
    return /rv|veloce/i.test(String(nome == null ? '' : nome)) ? 'RV' : 'REG';
  }

  /**
   * RAPTOR: ad ogni round si può salire su una corsa in più.
   * orario[fermata] = prima ora di arrivo conosciuta; giri[fermata] = con
   * quante corse ci si arriva; predecessori[giro][fermata] = la corsa usata
   * in quel giro. Le tratte stanno per giro (e non per fermata), così la
   * ricostruzione non può entrare in loop quando una fermata migliora due volte.
   */
  function pianifica(chiave, origini, destinazioni, oraPartenza, maxCambi, vietate, camminoMax) {
    const limitePiedi = camminoMax != null ? camminoMax : CAMMINO_CAMBIO_MASSIMO;
    const rete = costruisciRete(chiave);
    const numeroFermate = dati.fermate.length;
    let orario = new Int32Array(numeroFermate).fill(INF);
    const giri = new Int32Array(numeroFermate).fill(-1);
    // Tipo di linea con cui si arriva in ogni fermata: serve a decidere se il
    // cambio è tra bus o coinvolge un treno.
    const tipoArrivo = new Int8Array(numeroFermate).fill(3);
    // Linea con cui si arriva: se è la stessa che si sta per prendere non serve
    // il buffer di cambio, basta quello di banchina.
    const lineaArrivo = new Int16Array(numeroFermate).fill(-1);
    const tempoDiCambio = (fermata, corsa) => {
      if (lineaArrivo[fermata] === corsa.linea) return BUFFER_STESSA_LINEA;
      return (tipoArrivo[fermata] === 2 || corsa.tipo === 2) ? CAMBIO_TRENO : BUFFER_MINIMO;
    };
    const predecessori = [];
    const camminoOrigine = new Map();

    let marcate = [];
    origini.forEach((origine) => {
      const etichetta = oraPartenza + (origine.cammino || 0);
      if (etichetta < orario[origine.indice]) {
        orario[origine.indice] = etichetta;
        giri[origine.indice] = 0;
        camminoOrigine.set(origine.indice, origine.cammino || 0);
        marcate.push(origine.indice);
      }
    });

    // Etichette a doppio buffer: in un round si sale solo sulle fermate
    // raggiunte nei round precedenti. Senza questo, una corsa presa nello
    // stesso round ne apriva un'altra e l'itinerario usava molti più cambi di
    // quelli richiesti (arrivando anche prima, ma con giri assurdi).
    for (let round = 0; round <= maxCambi && marcate.length; round += 1) {
      // Cambio a piedi tra fermate vicine: non consuma un cambio di bus, quindi
      // si applica prima di salire e resta nello stesso giro. Senza questo una
      // palina opposta sembrava un'altra città e l'itinerario faceva giri di ore.
      if (cammini.size) {
        if (!predecessori[round]) predecessori[round] = new Array(numeroFermate).fill(null);
        // Si chiude a punto fisso, così etichette e predecessori restano
        // coerenti anche quando si attraversano due paline di fila. Il cammino
        // totale è limitato: un cambio a piedi resta un cambio, non una gita.
        const piediTotali = new Int32Array(numeroFermate);
        const coda = marcate.slice();
        const inCoda = new Set(coda);
        const migliorate = [];
        let passi = 0;
        while (coda.length && passi < 200000) {
          const fermata = coda.shift();
          inCoda.delete(fermata);
          passi += 1;
          const vicini = cammini.get(fermata);
          if (!vicini) continue;
          for (let v = 0; v < vicini.length; v += 1) {
            const altra = vicini[v][0];
            const secondi = vicini[v][1];
            if (piediTotali[fermata] + secondi > limitePiedi) continue;
            const arrivo = orario[fermata] + secondi;
            if (arrivo >= orario[altra]) continue;
            orario[altra] = arrivo;
            giri[altra] = giri[fermata];
            piediTotali[altra] = piediTotali[fermata] + secondi;
            tipoArrivo[altra] = tipoArrivo[fermata];
            lineaArrivo[altra] = lineaArrivo[fermata];
            predecessori[round][altra] = { piedi: true, da: fermata, secondi: secondi };
            migliorate.push(altra);
            if (!inCoda.has(altra)) { coda.push(altra); inCoda.add(altra); }
          }
        }
        if (migliorate.length) marcate = marcate.concat(migliorate);
      }
      const nuovo = orario.slice();
      const predecessoreGiro = new Array(numeroFermate).fill(null);
      const migliorCorsa = new Map();   // corsa → istante di salita già valutato
      const cambiate = new Set();
      // Le fermate con arrivo più basso per prime: si sale prima sulla corsa migliore.
      marcate.sort((a, b) => orario[a] - orario[b]);

      for (let m = 0; m < marcate.length; m += 1) {
        const fermata = marcate[m];
        for (let k = rete.offset[fermata]; k < rete.offset[fermata + 1]; k += 1) {
          const indiceCorsa = rete.perCorsa[k];
          const posizione = rete.perPosizione[k];
          const corsa = rete.corse[indiceCorsa];
          // Linea vietata: si sta cercando un'alternativa diversa da quella
          // già trovata, non la stessa corsa con qualche minuto di scarto.
          if (vietate && vietate.has(corsa.nome)) continue;
          const attesaMinima = round === 0 ? 0 : tempoDiCambio(fermata, corsa);
          const pronto = orario[fermata] + attesaMinima;
          if (corsa.orari[posizione] < pronto) continue;
          // Se la stessa corsa è già stata presa a una fermata raggiunta prima,
          // risalirci più avanti non può migliorare nessun arrivo.
          const giaPresa = migliorCorsa.get(indiceCorsa);
          if (giaPresa !== undefined && giaPresa <= pronto) continue;
          migliorCorsa.set(indiceCorsa, pronto);
          for (let p = posizione + 1; p < corsa.fermate.length; p += 1) {
            const prossima = corsa.fermate[p];
            const arrivo = corsa.orari[p];
            if (arrivo < nuovo[prossima]) {
              nuovo[prossima] = arrivo;
              giri[prossima] = round + 1;
              tipoArrivo[prossima] = corsa.tipo;
              lineaArrivo[prossima] = corsa.linea;
              predecessoreGiro[prossima] = { corsa: indiceCorsa, salita: posizione, discesa: p, da: fermata };
              cambiate.add(prossima);
            }
          }
        }
      }
      predecessori[round + 1] = predecessoreGiro;
      orario = nuovo;
      marcate = Array.from(cambiate);
    }

    // Il più veloce è porta-a-porta: all'arrivo del bus va sommato il tratto a
    // piedi fino alla destinazione, altrimenti vince una fermata lontana.
    let destinazione = null;
    let miglioreTotale = INF;
    let giroDestinazione = -1;
    destinazioni.forEach((dest) => {
      if (orario[dest.indice] === INF) return;
      const totale = orario[dest.indice] + (dest.cammino || 0);
      if (totale < miglioreTotale) {
        miglioreTotale = totale;
        destinazione = dest;
        giroDestinazione = giri[dest.indice];
      }
    });
    if (!destinazione) return null;

    // Ricostruzione a ritroso, giro per giro: se una fermata è migliorata in un
    // giro successivo, il giro prima non ha una tratta nuova e si scende di uno
    // senza cambiare fermata. I passaggi a piedi restano nello stesso giro.
    const passi = [];
    let fermata = destinazione.indice;
    let guardia = 0;
    let giro = giroDestinazione;
    while (giro > 0 && guardia < 40) {
      guardia += 1;
      const passo = predecessori[giro] ? predecessori[giro][fermata] : null;
      if (!passo) { giro -= 1; continue; }
      if (passo.piedi) {
        passi.push({ piedi: true, da: passo.da, a: fermata, secondi: passo.secondi });
        fermata = passo.da;
        continue;
      }
      const corsa = rete.corse[passo.corsa];
      passi.push({
        corsa: corsa,
        salita: passo.salita,
        discesa: passo.discesa,
        da: corsa.fermate[passo.salita],
        a: corsa.fermate[passo.discesa],
        partenza: corsa.orari[passo.salita],
        arrivo: corsa.orari[passo.discesa]
      });
      fermata = corsa.fermate[passo.salita];
      giro -= 1;
    }

    // Tratto a piedi prima della prima corsa: dalla fermata di partenza alla
    // palina da cui si sale.
    let camminoExtra = 0;
    for (let g = 0; g < 10; g += 1) {
      const passo = predecessori[0] ? predecessori[0][fermata] : null;
      if (!passo || !passo.piedi) break;
      camminoExtra += passo.secondi;
      fermata = passo.da;
    }
    const origine = fermata;
    const camminoIniziale = (camminoOrigine.get(origine) || 0) + camminoExtra;
    passi.reverse();
    // Cammino finale: se la fermata di destinazione si raggiunge a piedi da una
    // palina vicina, quel tratto si somma alla camminata verso la destinazione.
    let camminoDopo = 0;
    while (passi.length && passi[passi.length - 1].piedi) {
      camminoDopo += passi.pop().secondi;
    }
    if (!passi.length) return null;
    // L'arrivo è quello etichettato: la differenza dall'ultima corsa è il
    // cammino che manca davvero, anche se in mezzo c'erano più paline.
    const ultimaCorsa = passi[passi.length - 1];
    camminoDopo = Math.max(camminoDopo, orario[destinazione.indice] - ultimaCorsa.arrivo);

    const tappe = [];
    let camminoPrima = null;
    passi.forEach((passo) => {
      if (passo.piedi) {
        // Più passi a piedi di fila diventano un solo tratto: conta il tempo
        // totale e la fermata da cui si è partiti.
        if (camminoPrima) camminoPrima.secondi += passo.secondi;
        else camminoPrima = { da: dati.fermate[passo.da], secondi: passo.secondi };
        return;
      }
      const info = nomeLinea(passo.corsa.linea);
      const precedente = tappe.length ? tappe[tappe.length - 1] : null;
      const ferroviario = info.tipo === 1 || info.tipo === 2;
      tappe.push({
        linea: ferroviario ? etichettaTreno(info.linea) : info.linea,
        // Le linee FER (suburbani S1A/S2A: Bologna–Vignola, –Portomaggiore)
        // viaggiano con i titoli a zone, non con la tariffa a km.
        fer: ferroviario && /^s\d/i.test(String(info.linea)),
        tipo: info.tipo,
        da: dati.fermate[passo.da],
        a: dati.fermate[passo.a],
        partenza: passo.partenza,
        arrivo: passo.arrivo,
        fermate: passo.discesa - passo.salita,
        forma: passo.corsa.forma,
        // Fermate della corsa tra salita e discesa: servono a tagliare il
        // tracciato nel verso giusto (anelli e linee con fermate ripetute).
        sequenza: Array.prototype.slice.call(passo.corsa.fermate, passo.salita, passo.discesa + 1),
        stops: Array.prototype.slice.call(passo.corsa.fermate, passo.salita, passo.discesa + 1).map((indice) => dati.fermate[indice]),
        // Cammino fatto per raggiungere la palina di salita (cambio a piedi).
        camminoPrima: camminoPrima,
        attesa: precedente ? passo.partenza - precedente.arrivo : passo.partenza - (oraPartenza + camminoIniziale)
      });
      camminoPrima = null;
    });
    if (!tappe.length) return null;

    return {
      chiave: chiave,
      da: dati.fermate[origine],
      a: dati.fermate[destinazione.indice],
      richiesta: oraPartenza,
      partenza: tappe[0].partenza,
      arrivo: orario[destinazione.indice],
      durata: orario[destinazione.indice] - oraPartenza,
      viaggio: orario[destinazione.indice] - tappe[0].partenza,
      attesaIniziale: tappe[0].partenza - (oraPartenza + camminoIniziale),
      camminoIniziale: camminoIniziale,
      camminoFinale: (destinazione.cammino || 0) + camminoDopo,
      cambi: tappe.length - 1,
      tappe: tappe
    };
  }

  /**
   * Calcola il percorso tra due codici fermata.
   * @param {string} daId codice fermata di partenza
   * @param {string} aId codice fermata di destinazione
   * @param {Date} quando ora di partenza desiderata
   */
  function normalizzaElenco(valore) {
    const elenco = Array.isArray(valore) ? valore : [{ id: valore, cammino: 0 }];
    const risultato = [];
    const visti = new Set();
    elenco.forEach((voce) => {
      const id = typeof voce === 'string' ? voce : voce.id;
      const cammino = typeof voce === 'string' ? 0 : (voce.cammino || 0);
      const indice = indiceFermate.get(id);
      if (indice === undefined || visti.has(indice)) return;
      visti.add(indice);
      risultato.push({ indice: indice, cammino: cammino });
    });
    return risultato;
  }

  function calcola(daId, aId, quando, opzioni) {
    if (!dati) throw new Error('Orari non ancora caricati');
    const data = quando || new Date();
    const maxCambi = opzioni && opzioni.maxCambi != null ? opzioni.maxCambi : 3;
    // Linee da evitare: si usa per chiedere un'alternativa davvero diversa.
    const vietate = opzioni && Array.isArray(opzioni.vietate) && opzioni.vietate.length
      ? new Set(opzioni.vietate.map((nome) => String(nome).toUpperCase())) : null;
    // Quanto si è disposti a camminare (secondi) per un cambio a piedi tra
    // fermate: lo decide l'utente dalla scheda (3–25 minuti).
    const camminoMax = opzioni && opzioni.camminoMax != null ? Number(opzioni.camminoMax) : null;
    const origini = normalizzaElenco(daId);
    const destinazioni = normalizzaElenco(aId);
    if (!origini.length || !destinazioni.length) return { errore: 'senza-orari' };
    if (origini.length === 1 && destinazioni.length === 1 && origini[0].indice === destinazioni[0].indice) {
      return { errore: 'stessa-fermata' };
    }

    const ora = secondiDa(data);
    // Criterio richiesto: 'veloce' resta una sola ricerca (è già il minimo
    // arrivo), 'ottimizzato' guarda anche le alternative vicine.
    if (opzioni && opzioni.criterio === 'ottimizzato') {
      const scelte = confronta(soluzioni(data, origini, destinazioni, maxCambi, camminoMax, vietate));
      return scelte.ottimizzato || scelte.veloce || null;
    }

    // Dopo mezzanotte le corse serali appartengono al giorno precedente e
    // hanno orari oltre 24:00: pianificaQuando confronta entrambi i giorni
    // sullo stesso asse temporale (mezzanotte del giorno prima).
    const esito = pianificaQuando(data, ora, origini, destinazioni, maxCambi, vietate, camminoMax) || null;
    if (esito) punteggio(esito);
    return esito;
  }

  /**
   * Tutte le partenze di una fermata in una giornata, in ordine di orario.
   * È il quadro completo che affianca il tempo reale: la rete del giorno è già
   * indicizzata per fermata, quindi non si scorre tutto il dataset.
   */
  function partenzeFermata(id, quando) {
    if (!dati) return [];
    const indice = indiceFermate.get(id);
    if (indice === undefined) return [];
    const data = quando || new Date();
    const rete = costruisciRete(chiaveDi(data));
    const elenco = [];
    for (let k = rete.offset[indice]; k < rete.offset[indice + 1]; k += 1) {
      const corsa = rete.corse[rete.perCorsa[k]];
      const posizione = rete.perPosizione[k];
      // All'ultima fermata il bus non parte: non è un orario utile.
      if (posizione >= corsa.fermate.length - 1) continue;
      const info = nomeLinea(corsa.linea);
      const ferroviario = info.tipo === 1 || info.tipo === 2;
      const ultima = dati.fermate[corsa.fermate[corsa.fermate.length - 1]];
      const oggetto = ultima && typeof ultima === 'object';
      elenco.push({
        linea: ferroviario ? etichettaTreno(info.linea) : info.linea,
        tipo: info.tipo,
        fer: ferroviario && /^s\d/i.test(String(info.linea)),
        orario: corsa.orari[posizione],
        capolinea: oggetto ? ultima.nome : (ultima || ''),
        capolineaId: oggetto ? ultima.id : (ultima || null),
        forma: corsa.forma
      });
    }
    elenco.sort((a, b) => a.orario - b.orario || String(a.linea).localeCompare(String(b.linea)));
    return elenco;
  }

  /**
   * I due criteri in un colpo solo: una ricerca, un pool, due scelte. Evita di
   * ripetere la ricerca quando la scheda deve mostrare entrambe le proposte.
   */
  function calcolaConfronto(daId, aId, quando, opzioni) {
    if (!dati) throw new Error('Orari non ancora caricati');
    const data = quando || new Date();
    const maxCambi = opzioni && opzioni.maxCambi != null ? opzioni.maxCambi : 3;
    const vietate = opzioni && Array.isArray(opzioni.vietate) && opzioni.vietate.length
      ? opzioni.vietate.map((nome) => String(nome).toUpperCase()) : [];
    const camminoMax = opzioni && opzioni.camminoMax != null ? Number(opzioni.camminoMax) : null;
    const origini = normalizzaElenco(daId);
    const destinazioni = normalizzaElenco(aId);
    if (!origini.length || !destinazioni.length) {
      return { veloce: null, ottimizzato: null, alternative: [], uguali: true, errore: { errore: 'senza-orari' } };
    }
    if (origini.length === 1 && destinazioni.length === 1 && origini[0].indice === destinazioni[0].indice) {
      return { veloce: null, ottimizzato: null, alternative: [], uguali: true, errore: { errore: 'stessa-fermata' } };
    }
    const scelte = confronta(soluzioni(data, origini, destinazioni, maxCambi, camminoMax, vietate));
    return {
      veloce: scelte.veloce,
      ottimizzato: scelte.ottimizzato,
      alternative: scelte.alternative,
      uguali: scelte.uguali
    };
  }

  /* ------------------------------------------------------------------ *
   * Punteggio: due criteri sullo stesso pool di soluzioni
   * ------------------------------------------------------------------ */
  // Firma di un viaggio: linee con i loro orari più i tratti a piedi. Due
  // soluzioni con la stessa firma sono la stessa proposta.
  function firmaEsito(e) {
    return e.tappe.map((tappa) => tappa.linea + '@' + tappa.partenza + '-' + tappa.arrivo).join('>') +
      '|' + Math.round(e.camminoIniziale || 0) + '|' + Math.round(e.camminoFinale || 0);
  }

  /**
   * Misura un esito e ci attacca `esito.punteggio`. Il tempo totale è
   * porta-a-porta: dall'ora richiesta all'arrivo a destinazione, cammino
   * finale compreso.
   */
  function punteggio(esito) {
    if (!esito || !Array.isArray(esito.tappe) || !esito.tappe.length) return null;
    if (esito.punteggio) return esito.punteggio;
    const tappe = esito.tappe;
    const camminoIniziale = esito.camminoIniziale || 0;
    const camminoFinale = esito.camminoFinale || 0;
    const tempoCammino = camminoIniziale + camminoFinale;
    const inizio = esito.richiesta != null
      ? esito.richiesta
      : tappe[0].partenza - (esito.attesaIniziale || 0) - camminoIniziale;
    const tempoTotale = Math.max(0, esito.arrivo + camminoFinale - inizio);
    let tempoInMoto = 0;
    let tempoAttesa = 0;
    let numeroFermate = 0;
    let cambioRischioso = false;
    let attesaLunga = false;
    const linee = new Set();
    tappe.forEach((tappa, indice) => {
      tempoInMoto += Math.max(0, tappa.arrivo - tappa.partenza);
      numeroFermate += tappa.fermate || 0;
      linee.add(tappa.linea);
      const attesa = Math.max(0, tappa.attesa || 0);
      tempoAttesa += attesa;
      // L'attesa prima della prima corsa non è un cambio: non è "a rischio".
      if (indice > 0) {
        if (attesa < CAMBIO_CORTO) cambioRischioso = true;
        if (attesa > ATTESA_LUNGA) attesaLunga = true;
      }
    });
    const numeroCambi = esito.cambi != null ? esito.cambi : Math.max(0, tappe.length - 1);
    const numeroLinee = linee.size;
    const metriCammino = Math.round(tempoCammino * PASSO_PEDONALE);
    const p = PESI_OTTIMIZZATO;
    let costoOttimizzato = tempoTotale +
      numeroCambi * p.PESO_CAMBIO +
      metriCammino * p.PESO_CAMMINO +
      numeroFermate * p.PESO_FERMATA +
      tempoAttesa * p.PESO_ATTESA +
      Math.max(0, numeroLinee - 1) * p.PESO_LINEA_DIVERSA;
    if (cambioRischioso) costoOttimizzato += p.PENALITA_CAMBIO_CORTO;
    if (attesaLunga) costoOttimizzato += p.PENALITA_ATTESA_LUNGA;
    if (metriCammino > 1500) costoOttimizzato += p.PENALITA_CAMMINO_1500;
    else if (metriCammino > 800) costoOttimizzato += p.PENALITA_CAMMINO_800;
    if (numeroCambi > 2) costoOttimizzato += p.PENALITA_CAMBI_2PLUS;
    const misure = {
      tempoTotale: Math.round(tempoTotale),
      tempoInMoto: Math.round(tempoInMoto),
      tempoAttesa: Math.round(tempoAttesa),
      tempoCammino: Math.round(tempoCammino),
      metriCammino: metriCammino,
      numeroCambi: numeroCambi,
      numeroFermate: numeroFermate,
      numeroLinee: numeroLinee,
      cambioRischioso: cambioRischioso,
      attesaLunga: attesaLunga,
      costoVeloce: Math.round(tempoTotale),
      costoOttimizzato: Math.round(costoOttimizzato)
    };
    esito.punteggio = misure;
    return misure;
  }

  function costo(esito, criterio) {
    const misure = punteggio(esito);
    if (!misure) return Infinity;
    return criterio === 'ottimizzato' ? misure.costoOttimizzato : misure.costoVeloce;
  }

  /**
   * Confronto sui due criteri di un pool già calcolato: nessuna ricerca in più.
   * È la funzione che rende istantaneo il cambio criterio nella scheda.
   */
  function confronta(pool, criterio) {
    const elenco = [];
    const visti = new Set();
    (pool || []).forEach((esito) => {
      if (!esito || esito.errore || !punteggio(esito)) return;
      const firma = firmaEsito(esito);
      if (visti.has(firma)) return;
      visti.add(firma);
      elenco.push(esito);
    });
    if (!elenco.length) return { veloce: null, ottimizzato: null, alternative: [], uguali: true };

    const perTempo = (a, b) => a.punteggio.costoVeloce - b.punteggio.costoVeloce ||
      a.punteggio.tempoTotale - b.punteggio.tempoTotale;
    const veloce = elenco.slice().sort(perTempo)[0];
    // L'ottimizzato non può costare più del 15% in tempo: dentro la soglia si
    // sceglie il minor attrito, fuori si resta sul veloce.
    const limite = veloce.punteggio.tempoTotale * (1 + PESI_OTTIMIZZATO.MAX_RITARDO);
    const ammesse = elenco.filter((esito) => esito.punteggio.tempoTotale <= limite);
    const perCosto = (a, b) => a.punteggio.costoOttimizzato - b.punteggio.costoOttimizzato ||
      a.punteggio.tempoTotale - b.punteggio.tempoTotale;
    let ottimizzato = ammesse.slice().sort(perCosto)[0] || veloce;
    // Mai "peggiore in tutto" e mai una differenza invisibile: l'ottimizzato
    // resta solo se guadagna qualcosa che l'utente può capire (un cambio, un
    // tratto a piedi, mezz'ora di attesa). Altrimenti è la stessa proposta.
    if (ottimizzato !== veloce) {
      const a = ottimizzato.punteggio;
      const b = veloce.punteggio;
      const tempoNonMigliore = a.tempoTotale >= b.tempoTotale;
      const attritoNonMigliore = a.numeroCambi >= b.numeroCambi &&
        a.metriCammino >= b.metriCammino && a.tempoAttesa >= b.tempoAttesa;
      const guadagno = a.numeroCambi < b.numeroCambi ||
        a.metriCammino + 100 <= b.metriCammino ||
        a.tempoAttesa + 300 <= b.tempoAttesa ||
        (a.numeroLinee < b.numeroLinee && a.tempoTotale < b.tempoTotale);
      if ((tempoNonMigliore && attritoNonMigliore) || !guadagno) ottimizzato = veloce;
    }
    return {
      veloce: veloce,
      ottimizzato: ottimizzato,
      alternative: elenco.slice().sort(perTempo),
      uguali: firmaEsito(veloce) === firmaEsito(ottimizzato),
      // Scelta già fatta per il criterio richiesto: la UI non deve decidere.
      scelto: criterio === 'ottimizzato' ? ottimizzato : veloce
    };
  }

  // Migliore soluzione di un pool per il criterio richiesto.
  function valuta(pool, criterio) {
    const scelte = confronta(pool);
    if (criterio === 'ottimizzato') return scelte.ottimizzato || scelte.veloce || null;
    return scelte.veloce || null;
  }

  // Come `calcola`, ma per la data scelta: dopo mezzanotte le corse serali
  // appartengono al giorno precedente e vanno confrontate sullo stesso asse.
  function pianificaQuando(data, ora, origini, destinazioni, maxCambi, vietate, camminoMax) {
    if (data.getHours() < 4) {
      const ieri = new Date(data.getTime() - 86400000);
      const diIeri = pianifica(chiaveDi(ieri), origini, destinazioni, ora + 86400, maxCambi, vietate, camminoMax);
      const diOggi = pianifica(chiaveDi(data), origini, destinazioni, ora, maxCambi, vietate, camminoMax);
      if (!diIeri) return diOggi || null;
      if (!diOggi) return diIeri;
      return diIeri.arrivo <= diOggi.arrivo + 86400 ? diIeri : diOggi;
    }
    return pianifica(chiaveDi(data), origini, destinazioni, ora, maxCambi, vietate, camminoMax) || null;
  }

  /**
   * Pool di soluzioni per un solo calcolo: la migliore, poi le alternative
   * ottenute vietando a turno le prime due linee. È lo stesso spazio di
   * ricerca che l'app esplora con i suoi tentativi, in piccolo.
   */
  function soluzioni(data, origini, destinazioni, maxCambi, camminoMax, vietateBase) {
    const ora = secondiDa(data);
    const pool = [];
    const firme = new Set();
    const raccogli = (vietate) => {
      const esito = pianificaQuando(data, ora, origini, destinazioni, maxCambi, vietate, camminoMax);
      if (!esito) return null;
      const firma = firmaEsito(esito);
      if (!firme.has(firma)) { firme.add(firma); pool.push(esito); }
      return esito;
    };
    const prima = raccogli(new Set(vietateBase || []));
    if (!prima) return pool;
    const linee = [];
    prima.tappe.forEach((tappa) => {
      if (linee.length < 2 && linee.indexOf(tappa.linea) === -1) linee.push(tappa.linea);
    });
    linee.forEach((linea) => raccogli(new Set([].concat(Array.from(vietateBase || []), linea))));
    if (linee.length === 2) raccogli(new Set([].concat(Array.from(vietateBase || []), linee)));
    return pool;
  }

  /* --- Geometria delle corse ------------------------------------------ */

  // Le forme sono polilinee codificate (vedi scripts/preprocess-orari.js):
  // si decodificano una volta sola, alla prima tratta che le usa.
  function decodifica(testo) {
    const punti = [];
    let indice = 0;
    let lat = 0;
    let lon = 0;
    const numero = () => {
      let risultato = 0;
      let shift = 0;
      let byte;
      do {
        byte = testo.charCodeAt(indice++) - 63;
        risultato |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);
      return (risultato & 1) ? ~(risultato >> 1) : (risultato >> 1);
    };
    while (indice < testo.length) {
      lat += numero();
      lon += numero();
      punti.push([lat / 1e5, lon / 1e5]);
    }
    return punti;
  }

  function forma(indiceForma) {
    if (!tracciati || indiceForma == null || indiceForma < 0) return null;
    if (!formeDecodificate.has(indiceForma)) {
      formeDecodificate.set(indiceForma, decodifica(tracciati.forme[indiceForma] || ''));
    }
    return formeDecodificate.get(indiceForma);
  }

  /**
   * Pezzo di tracciato tra due fermate, in coordinate GeoJSON [lon, lat].
   * Usa la tabella fermata→punto calcolata in fase di preprocessing: niente
   * proiezioni approssimate, e le linee ad anello seguono il verso giusto.
   * Restituisce null se la geometria non è disponibile.
   */
  function tratta(indiceForma, da, a, sequenza) {
    const punti = forma(indiceForma);
    if (!punti || punti.length < 2) return null;
    const tabella = tracciati.posizioni && tracciati.posizioni[indiceForma];
    if (!tabella || !tabella.length) return null;

    let salita = -1;
    let discesa = -1;

    if (sequenza && sequenza.length >= 2) {
      // Si segue l'ordine reale delle fermate della corsa: ogni fermata prende
      // la prima occorrenza sul tracciato che non torna indietro.
      let ultimo = 0;
      for (let i = 0; i < sequenza.length; i += 1) {
        const fermata = sequenza[i];
        let vertice = -1;
        for (let k = 0; k < tabella.length; k += 2) {
          if (tabella[k] !== fermata) continue;
          if (tabella[k + 1] >= ultimo) { vertice = tabella[k + 1]; break; }
        }
        if (vertice < 0) continue;
        ultimo = vertice;
        if (salita < 0) salita = vertice;
        discesa = vertice;
      }
    } else {
      const indiceDa = indiceFermate.get(da);
      const indiceA = indiceFermate.get(a);
      if (indiceDa === undefined || indiceA === undefined) return null;
      let minimo = Infinity;
      for (let k = 0; k < tabella.length; k += 2) {
        if (tabella[k] !== indiceDa) continue;
        for (let j = k + 2; j < tabella.length; j += 2) {
          if (tabella[j] !== indiceA) continue;
          const salto = j - k;
          if (salto < minimo) { minimo = salto; salita = tabella[k + 1]; discesa = tabella[j + 1]; }
          break;
        }
      }
    }

    if (salita < 0 || discesa <= salita) return null;
    return punti.slice(salita, discesa + 1).map((punto) => [punto[1], punto[0]]);
  }

  async function caricaTracciati(urlGz, urlRaw) {
    if (tracciati) return tracciati;
    if (caricamentoTracciati) return caricamentoTracciati;
    caricamentoTracciati = scaricaJSON(urlGz, urlRaw).then((risultato) => {
      tracciati = risultato;
      // Le reti già costruite non conoscono le geometrie: si ricostruiscono.
      reti.clear();
      return tracciati;
    }).catch((errore) => {
      caricamentoTracciati = null;
      throw errore;
    });
    return caricamentoTracciati;
  }

  // Cambi a piedi: coppie [idA, idB, secondi] tra fermate vicine. Si passano
  // una volta sola dopo il caricamento degli orari; restano fuori dalla rete.
  function impostaCammini(coppie) {
    cammini = new Map();
    if (!indiceFermate || !Array.isArray(coppie)) return;
    coppie.forEach((voce) => {
      if (!voce) return;
      const a = indiceFermate.get(voce[0]);
      const b = indiceFermate.get(voce[1]);
      const secondi = voce[2];
      if (a === undefined || b === undefined || a === b || !(secondi >= 0)) return;
      if (!cammini.has(a)) cammini.set(a, []);
      if (!cammini.has(b)) cammini.set(b, []);
      cammini.get(a).push([b, secondi]);
      cammini.get(b).push([a, secondi]);
    });
    cammini.forEach((elenco) => elenco.sort((x, y) => x[1] - y[1]));
  }

  const API = {
    carica: carica,
    impostaCammini: impostaCammini,
    caricaTracciati: caricaTracciati,
    tratta: tratta,
    calcola: calcola,
    calcolaConfronto: calcolaConfronto,
    partenzeFermata: partenzeFermata,
    punteggio: punteggio,
    confronta: confronta,
    valuta: valuta,
    PESI_OTTIMIZZATO: PESI_OTTIMIZZATO,
    disponibile: function () { return !!dati; },
    fermateDisponibili: function () { return indiceFermate ? Array.from(indiceFermate.keys()) : []; },
    etichettaTreno: etichettaTreno
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else globale.TPERRouting = API;
})(typeof window !== 'undefined' ? window : globalThis);
```

## `scripts/aggiorna-dati.js`

```javascript
#!/usr/bin/env node
/**
 * aggiorna-dati.js
 *
 * Rifà da capo il dataset dell'app con le fonti ufficiali e lo lascia in
 * `data/` pronto da committare. È lo stesso giro che fa ogni notte il workflow
 * `.github/workflows/aggiorna-dati.yml`.
 *
 * FASI
 *   1. fermate bus     dataset della Regione (CKAN); se non risponde, export
 *                      Opendatasoft del Comune di Bologna con gli stessi campi
 *   2. conversione     scripts/converti-fermate-autobus.py
 *   3. GTFS TPER       versione corrente letta da SolWeb, oppure VERSIONE_GTFS
 *   4. orari e colori  scripts/preprocess-orari.js + estrai-colori-linee.py
 *   5. treni           GTFS nazionale (URL_GTFS_TRENI) e PDF S2A (URL_PDF_TRENI)
 *   6. geometrie       scripts/ricostruisci-tracciati.js --scrivi (Overpass)
 *   7. gzip, controlli di sanità, confronto con i dati precedenti
 *
 * SICUREZZA
 * Prima di toccare `data/` salva una copia in `.tmp-dati/prima`. Se una fase
 * fallisce, se il dataset nuovo perde più del 10% delle fermate o delle corse,
 * se manca la voce di un treno o se `npm test` non passa, ripristina la copia
 * ed esce con errore: non si pubblicano dati a metà. Se il contenuto è identico
 * a parte la data, ripristina e non scrive nulla, così la cronologia Git non
 * cresce a vuoto.
 *
 * REQUISITI
 *   Node.js 18+, Python 3, `unzip`, `pdftotext` (pacchetto poppler-utils) e
 *   rete. Su Ubuntu: `sudo apt-get install -y poppler-utils unzip`.
 *
 * USO
 *   node scripts/aggiorna-dati.js
 *   VERSIONE_GTFS=20261201 node scripts/aggiorna-dati.js
 *
 * VARIABILI D'AMBIENTE (tutte opzionali, servono quando una fonte cambia URL)
 *   URL_FERMATE       JSON delle fermate (salta la scoperta CKAN/ODS)
 *   URL_GTFS_TPER     zip GTFS TPER (salta la lettura della versione)
 *   VERSIONE_GTFS     versione GTFS TPER nel formato YYYYMMDD
 *   URL_GTFS_TRENI    zip GTFS nazionale Trenitalia
 *   URL_PDF_TRENI     PDF degli orari ferroviari locali (S2A)
 */
'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { spawnSync } = require('child_process');

const RADICE = path.join(__dirname, '..');
const DATA = path.join(RADICE, 'data');
const TMP = path.join(RADICE, '.tmp-dati');
const PRIMA = path.join(TMP, 'prima');

const UA = 'MuoviBologna/1.0 (aggiornamento dati)';
const CKAN_FERMATE = 'https://dati.emilia-romagna.it/api/3/action/package_show?id=tper-fermate-autobus';
const ODS_FERMATE = 'https://opendata.comune.bologna.it/api/explore/v2.1/catalog/datasets/tper-fermate-autobus/exports/json';
const DETTAGLIO_GTFS = 'https://solweb.tper.it/web/tools/open-data/open-data-detail.aspx?filename=gommagtfsbo';
const BASE_DOWNLOAD_GTFS = 'https://solweb.tper.it/web/tools/open-data/open-data-download.aspx';
const GTFS_TRENI_PREDEFINITO = 'https://github.com/deryclem/trenitalia-gtfs/raw/main/gtfs-trenitalia.zip';
const PDF_TRENI_PREDEFINITO = 'https://s3.eu-south-1.amazonaws.com/static.tper.it/orari/20251213treni/tper_trbovi.pdf';

// File che compongono il dataset pubblicato: sono quelli salvati e ripristinati.
const FILE_DATI = [
  'fermate.json',
  'linee-per-fermata.json',
  'orari.json',
  'orari.json.gz',
  'tracciati.json',
  'tracciati.json.gz',
  'linee-colori.json'
];

const SOGLIA_RIDUZIONE = 0.9;

/* ------------------------------------------------------------------ *
 * Funzioni pure (coperte da tests/aggiorna-dati.test.js)
 * ------------------------------------------------------------------ */

/** Versione GTFS dalla pagina di dettaglio SolWeb ("Versione: 20261123"). */
function versioneDaDettaglio(html) {
  const testo = String(html || '');
  const diretta = testo.match(/versione[^0-9]{0,30}(\d{8})/i);
  if (diretta) return diretta[1];
  const dalLink = testo.match(/version=(\d{8})/i);
  return dalLink ? dalLink[1] : null;
}

/** URL di download del GTFS TPER per una versione YYYYMMDD. */
function urlGtfs(versione) {
  return BASE_DOWNLOAD_GTFS +
    '?source=solweb.tper.it&filename=gommagtfsbo&version=' + versione + '&format=zip';
}

/**
 * Risorsa JSON "piatta" del dataset CKAN, oppure null.
 * Il dataset espone anche JSON-LD, JSON Lines, GeoJSON e RDF: quelli non
 * vanno bene, il convertitore si aspetta un elenco di record con `codice`.
 */
function risorsaJsonCkan(risposta) {
  const risorse = (risposta && risposta.result && risposta.result.resources) || [];
  const trovata = risorse.find((r) => {
    const formato = String((r && r.format) || '').toLowerCase();
    const url = String((r && r.url) || '').toLowerCase();
    if (!url) return false;
    if (/jsonl|jsonld|geojson|ndjson/.test(formato + ' ' + url)) return false;
    return formato === 'json' || /\/json($|\?)/.test(url) || /\.json($|\?)/.test(url);
  });
  return trovata ? trovata.url : null;
}

/** Il file scaricato è l'elenco di record fermata+linea che serve allo script? */
function sembraDatasetFermate(dati) {
  if (!Array.isArray(dati) || dati.length < 5000) return false;
  const primo = dati[0];
  return Boolean(primo) && primo.codice !== undefined && primo.codice_zona !== undefined;
}

/** Il dataset nuovo è accettabile rispetto a quello vecchio? */
function riduzioneAccettabile(vecchio, nuovo, soglia) {
  const limite = soglia == null ? SOGLIA_RIDUZIONE : soglia;
  if (!Number.isFinite(vecchio) || vecchio <= 0) return true;
  return Number.isFinite(nuovo) && nuovo >= Math.floor(vecchio * limite);
}

/** Copia di un dataset senza i campi che cambiano a ogni esecuzione. */
function senzaData(valore) {
  if (Array.isArray(valore)) return valore.map(senzaData);
  if (!valore || typeof valore !== 'object') return valore;
  const copia = {};
  Object.keys(valore).sort().forEach((chiave) => {
    if (chiave === 'aggiornato' || chiave === 'fonte' || chiave === 'generato') return;
    copia[chiave] = senzaData(valore[chiave]);
  });
  return copia;
}

/** Due dataset sono lo stesso contenuto, a parte la data di aggiornamento? */
function stessoContenuto(vecchio, nuovo) {
  if (!vecchio || !nuovo) return false;
  return JSON.stringify(senzaData(vecchio)) === JSON.stringify(senzaData(nuovo));
}

const API = {
  versioneDaDettaglio, urlGtfs, risorsaJsonCkan, sembraDatasetFermate,
  riduzioneAccettabile, senzaData, stessoContenuto
};
module.exports = API;

/* ------------------------------------------------------------------ *
 * Utilità di esecuzione
 * ------------------------------------------------------------------ */

function passo(testo) {
  console.log('\n== ' + testo);
}

function percorsoData(nome) {
  return path.join(DATA, nome);
}

function leggiJSON(percorso) {
  return JSON.parse(fs.readFileSync(percorso, 'utf8'));
}

function esiste(percorso) {
  return fs.existsSync(percorso);
}

function esegui(comando, argomenti) {
  console.log('$ ' + comando + ' ' + argomenti.join(' '));
  const esito = spawnSync(comando, argomenti, { cwd: RADICE, stdio: 'inherit' });
  if (esito.error) throw new Error(comando + ' non disponibile: ' + esito.error.message);
  if (esito.status !== 0) throw new Error(comando + ' è uscito con codice ' + esito.status);
}

async function scarica(url, destinazione, minimoByte) {
  if (!url) throw new Error('URL mancante');
  const risposta = await fetch(url, {
    headers: { 'User-Agent': UA, Accept: '*/*' },
    redirect: 'follow',
    signal: AbortSignal.timeout(180000)
  });
  if (!risposta.ok) throw new Error('HTTP ' + risposta.status + ' su ' + url);
  const dati = Buffer.from(await risposta.arrayBuffer());
  const minimo = minimoByte == null ? 1024 : minimoByte;
  if (dati.length < minimo) {
    throw new Error('risposta troppo piccola (' + dati.length + ' byte) da ' + url);
  }
  fs.mkdirSync(path.dirname(destinazione), { recursive: true });
  fs.writeFileSync(destinazione, dati);
  console.log('  scaricati ' + Math.round(dati.length / 1024) + ' KB → ' + path.relative(RADICE, destinazione));
  return dati;
}

async function scaricaTesto(url, ms) {
  const risposta = await fetch(url, {
    headers: { 'User-Agent': UA, Accept: 'text/html,application/json' },
    redirect: 'follow',
    signal: AbortSignal.timeout(ms || 45000)
  });
  if (!risposta.ok) throw new Error('HTTP ' + risposta.status + ' su ' + url);
  return risposta.text();
}

function scompatta(zip, cartella) {
  fs.mkdirSync(cartella, { recursive: true });
  console.log('$ unzip -o ' + path.relative(RADICE, zip) + ' -d ' + path.relative(RADICE, cartella));
  const esito = spawnSync('unzip', ['-o', '-q', zip, '-d', cartella], { encoding: 'utf8' });
  if (esito.error) throw new Error('unzip non disponibile: ' + esito.error.message);
  if (esito.status !== 0) throw new Error('unzip: ' + (esito.stderr || '').trim());
}

/* ------------------------------------------------------------------ *
 * Copia di sicurezza del dataset attuale
 * ------------------------------------------------------------------ */

function salvaCopia() {
  fs.rmSync(PRIMA, { recursive: true, force: true });
  fs.mkdirSync(PRIMA, { recursive: true });
  FILE_DATI.forEach((nome) => {
    if (esiste(percorsoData(nome))) fs.copyFileSync(percorsoData(nome), path.join(PRIMA, nome));
  });
}

function ripristina() {
  if (!esiste(PRIMA)) return false;
  FILE_DATI.forEach((nome) => {
    const copia = path.join(PRIMA, nome);
    if (esiste(copia)) fs.copyFileSync(copia, percorsoData(nome));
  });
  return true;
}

/* ------------------------------------------------------------------ *
 * Fasi
 * ------------------------------------------------------------------ */

async function faseFermate() {
  passo('Fermate bus');
  const file = path.join(TMP, 'fermate-grezze.json');

  // Candidati in ordine: URL esplicito, risorsa JSON del CKAN regionale,
  // export Opendatasoft. Si tiene il primo che contiene davvero i record.
  const candidati = [];
  if (process.env.URL_FERMATE) candidati.push({ nome: 'URL_FERMATE', url: process.env.URL_FERMATE });
  else {
    try {
      const json = JSON.parse(await scaricaTesto(CKAN_FERMATE, 30000));
      const url = risorsaJsonCkan(json);
      if (url) candidati.push({ nome: 'CKAN Regione', url });
      else console.log('  CKAN: nessuna risorsa JSON piatta, salto');
    } catch (errore) {
      console.log('  CKAN non raggiungibile (' + errore.message + ')');
    }
    candidati.push({ nome: 'Opendatasoft Comune di Bologna', url: ODS_FERMATE });
  }

  let grezze = null;
  for (const candidato of candidati) {
    try {
      console.log('  fonte: ' + candidato.nome);
      await scarica(candidato.url, file, 500000);
      const letto = leggiJSON(file);
      if (!sembraDatasetFermate(letto)) {
        throw new Error('contenuto inatteso (non è l\'elenco dei record fermata+linea)');
      }
      grezze = letto;
      break;
    } catch (errore) {
      console.log('  ' + candidato.nome + ' scartato: ' + errore.message);
    }
  }
  if (!grezze) throw new Error('nessuna fonte delle fermate utilizzabile');
  console.log('  record fermata+linea: ' + grezze.length);

  esegui('python3', [
    path.join('scripts', 'converti-fermate-autobus.py'),
    path.relative(RADICE, file),
    path.join('data', 'fermate.json'),
    path.join('data', 'linee-per-fermata.json')
  ]);
}

async function faseGtfs() {
  passo('GTFS TPER');
  const zip = path.join(TMP, 'gtfs-tper.zip');
  const cartella = path.join(TMP, 'gtfs-tper');

  if (process.env.URL_GTFS_TPER) {
    await scarica(process.env.URL_GTFS_TPER, zip, 1000000);
  } else {
    let versione = (process.env.VERSIONE_GTFS || '').trim();
    if (versione && !/^\d{8}$/.test(versione)) throw new Error('VERSIONE_GTFS non valida: ' + versione);
    if (!versione) {
      const html = await scaricaTesto(DETTAGLIO_GTFS, 45000);
      versione = versioneDaDettaglio(html);
      if (!versione) throw new Error('versione GTFS non trovata nella pagina SolWeb');
    }
    console.log('  versione GTFS: ' + versione);
    await scarica(urlGtfs(versione), zip, 1000000);
  }

  fs.rmSync(cartella, { recursive: true, force: true });
  scompatta(zip, cartella);

  esegui('node', [
    path.join('scripts', 'preprocess-orari.js'),
    path.relative(RADICE, cartella),
    path.join('data', 'orari.json')
  ]);

  esegui('python3', [
    path.join('scripts', 'estrai-colori-linee.py'),
    path.join(path.relative(RADICE, cartella), 'routes.txt'),
    path.join('data', 'linee-colori.json')
  ]);
}

async function faseTreni() {
  passo('Treni');
  const urlTreni = process.env.URL_GTFS_TRENI || GTFS_TRENI_PREDEFINITO;
  const zipTreni = path.join(TMP, 'gtfs-treni.zip');
  const cartellaTreni = path.join(TMP, 'gtfs-treni');
  await scarica(urlTreni, zipTreni, 1000000);
  fs.rmSync(cartellaTreni, { recursive: true, force: true });
  scompatta(zipTreni, cartellaTreni);

  esegui('node', [
    path.join('scripts', 'aggiungi-treni.js'),
    path.relative(RADICE, cartellaTreni),
    path.join('data', 'orari.json'),
    path.join('data', 'tracciati.json')
  ]);

  const pdf = path.join(TMP, 'treni-locali.pdf');
  await scarica(process.env.URL_PDF_TRENI || PDF_TRENI_PREDEFINITO, pdf, 10000);
  esegui('node', [
    path.join('scripts', 'aggiungi-treni-locali.js'),
    '--pdf', path.relative(RADICE, pdf),
    '--scrivi'
  ]);

  esegui('node', [path.join('scripts', 'ricostruisci-tracciati.js'), '--scrivi']);
}

function faseTest() {
  passo('Test dei dati');
  // Stesso comando di `npm test`, senza dipendere da npm (che su Windows è un .cmd).
  esegui(process.execPath, ['--test', 'tests']);
}

function faseGzip() {
  passo('Compressione');
  ['orari.json', 'tracciati.json'].forEach((nome) => {
    const contenuto = fs.readFileSync(percorsoData(nome));
    fs.writeFileSync(percorsoData(nome + '.gz'), zlib.gzipSync(contenuto, { level: 9 }));
    console.log('  ' + nome + '.gz: ' + Math.round(fs.statSync(percorsoData(nome + '.gz')).size / 1024) + ' KB');
  });
}

/* ------------------------------------------------------------------ *
 * Controlli di sanità
 * ------------------------------------------------------------------ */

function controlla(vecchieMisure) {
  passo('Controlli sui dati nuovi');
  const fermate = leggiJSON(percorsoData('fermate.json'));
  const orari = leggiJSON(percorsoData('orari.json'));
  const tracciati = leggiJSON(percorsoData('tracciati.json'));

  const problemi = [];
  if (!riduzioneAccettabile(vecchieMisure.fermate, fermate.fermate.length)) {
    problemi.push('fermate: ' + vecchieMisure.fermate + ' → ' + fermate.fermate.length);
  }
  if (!riduzioneAccettabile(vecchieMisure.corse, orari.corse.length)) {
    problemi.push('corse: ' + vecchieMisure.corse + ' → ' + orari.corse.length);
  }
  if (!riduzioneAccettabile(vecchieMisure.forme, tracciati.forme.length)) {
    problemi.push('tracciati: ' + vecchieMisure.forme + ' → ' + tracciati.forme.length);
  }
  if (!fermate.fermate.some((f) => f.id === 'TRN001')) problemi.push('manca la stazione TRN001 (treni non unite?)');
  if (!fermate.fermate.some((f) => f.id && f.id.startsWith('TRN'))) problemi.push('nessuna stazione ferroviaria nel dataset');

  console.log('  fermate ' + fermate.fermate.length + ' · corse ' + orari.corse.length +
    ' · forme ' + tracciati.forme.length);
  if (problemi.length) throw new Error('dataset non plausibile:\n  - ' + problemi.join('\n  - '));
}

/* ------------------------------------------------------------------ *
 * main
 * ------------------------------------------------------------------ */

async function main() {
  fs.mkdirSync(TMP, { recursive: true });

  const vecchieMisure = { fermate: 0, corse: 0, forme: 0 };
  const vecchi = {};
  FILE_DATI.forEach((nome) => {
    if (!esiste(percorsoData(nome)) || nome.endsWith('.gz')) return;
    try {
      vecchi[nome] = leggiJSON(percorsoData(nome));
    } catch (errore) {
      console.log('attenzione: ' + nome + ' illeggibile (' + errore.message + ')');
    }
  });
  if (vecchi['fermate.json']) vecchieMisure.fermate = vecchi['fermate.json'].fermate.length;
  if (vecchi['orari.json']) vecchieMisure.corse = vecchi['orari.json'].corse.length;
  if (vecchi['tracciati.json']) vecchieMisure.forme = vecchi['tracciati.json'].forme.length;

  salvaCopia();
  console.log('Copia dei dati attuali in ' + path.relative(RADICE, PRIMA));

  try {
    await faseFermate();
    await faseGtfs();
    await faseTreni();
    faseGzip();
    controlla(vecchieMisure);
  } catch (errore) {
    ripristina();
    console.error('\nPipeline interrotta: ' + errore.message);
    console.error('I dati precedenti sono stati ripristinati: niente da pubblicare.');
    process.exit(1);
  }

  const uguali = FILE_DATI
    .filter((nome) => !nome.endsWith('.gz'))
    .every((nome) => !vecchi[nome] || stessoContenuto(vecchi[nome], leggiJSON(percorsoData(nome))));

  if (uguali) {
    ripristina();
    console.log('\nNessuna modifica reale ai dati (cambia solo la data): non scrivo nulla.');
    return;
  }

  // I test leggono il dataset nuovo: se qualcosa non torna si torna indietro,
  // esattamente come per una fonte che non risponde.
  try {
    faseTest();
  } catch (errore) {
    ripristina();
    console.error('\nTest falliti sui dati nuovi: i dati precedenti sono stati ripristinati.');
    process.exit(1);
  }

  console.log('\nDati aggiornati in data/. Ora: npm run bump e commit.');
}

if (require.main === module) {
  main().catch((errore) => {
    console.error(errore && errore.stack ? errore.stack : errore);
    process.exit(1);
  });
}
```

## `scripts/aggiungi-treni-locali.js`

```javascript
#!/usr/bin/env node
/**
 * aggiungi-treni-locali.js
 *
 * Aggiunge al dataset le corse locali TPER della linea S2A Bologna-Vignola
 * (Bologna Centrale - Casalecchio - Vignola), estratte dal PDF ufficiale:
 *
 *   https://s3.eu-south-1.amazonaws.com/static.tper.it/orari/20251213treni/tper_trbovi.pdf
 *
 * USO
 *   node scripts/aggiungi-treni-locali.js --pdf .tmp-pdf/vignola.pdf
 *   node scripts/aggiungi-treni-locali.js --testo .tmp-pdf/vignola-table.txt
 *   node scripts/aggiungi-treni-locali.js --testo ... --scrivi
 *
 * Senza --scrivi non tocca i dati: stampa il riepilogo e le validazioni.
 * Con --scrivi aggiorna data/orari.json(.gz) e data/tracciati.json(.gz).
 *
 * Il PDF Porretta/S1 non viene importato: l'orario nazionale S1 usa colonne
 * con periodicità e note grafiche non interpretabili con sufficiente
 * affidabilità. Lo script lo dichiara e non inventa corse.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { spawnSync } = require('child_process');

const RADICE = path.join(__dirname, '..');
const FILE_ORARI = path.join(RADICE, 'data', 'orari.json');
const FILE_TRACCIATI = path.join(RADICE, 'data', 'tracciati.json');
const FILE_FERMATE = path.join(RADICE, 'data', 'fermate.json');
const PDF_PREDEFINITO = path.join(RADICE, '.tmp-pdf', 'vignola.pdf');
const TESTO_PREDEFINITO = path.join(RADICE, '.tmp-pdf', 'vignola-table.txt');

const ARGS = process.argv.slice(2);
const SCRIVI = ARGS.includes('--scrivi');
const indicePdf = ARGS.indexOf('--pdf');
const indiceTesto = ARGS.indexOf('--testo');
const PDF = indicePdf >= 0 && ARGS[indicePdf + 1] ? ARGS[indicePdf + 1] : PDF_PREDEFINITO;
const TESTO = indiceTesto >= 0 && ARGS[indiceTesto + 1] ? ARGS[indiceTesto + 1] : null;

const VALIDITA = { inizio: 20251214, fine: 20261212 };
const LINEA = 'S2A';
const FESTIVITA = [
  20251225, 20251226, 20260101, 20260106, 20260405, 20260406,
  20260425, 20260501, 20260602, 20260815, 20261101, 20261208
];

const STAZIONI = [
  { nome: 'Bologna Centrale', id: 'TRN001' },
  { nome: 'Bologna Borgo Panigale', id: 'TRN012' },
  { nome: 'Casteldebole', id: 'TRN013' },
  { nome: 'Casalecchio Garibaldi', id: 'TRN004' },
  { nome: 'Casalecchio Ceretolo', id: 'TRN014' },
  { nome: 'Casalecchio Palasport', id: 'TRN015' },
  { nome: 'Riale', id: 'TRN016' },
  { nome: 'Pilastrino', id: 'TRN017' },
  { nome: 'Zola Centro', id: 'TRN018' },
  { nome: 'Zola Chiesa', id: 'TRN019' },
  { nome: 'Ponte Ronca', id: 'TRN020' },
  { nome: 'Via Lunga', id: 'TRN021' },
  { nome: 'Crespellano', id: 'TRN022' },
  { nome: 'Muffa', id: 'TRN023' },
  { nome: 'Bazzano', id: 'TRN024' },
  { nome: 'Savignano Mulino', id: 'TRN025' },
  { nome: 'Savignano Centro', id: 'TRN026' },
  { nome: 'Vignola', id: 'TRN009' }
];

const NOMI_ANDATA = STAZIONI.map((s) => s.nome);
const NOMI_RITORNO = NOMI_ANDATA.slice().reverse();

function errore(messaggio) {
  console.error('Errore: ' + messaggio);
  process.exit(1);
}

function leggiJSON(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function estraiTesto() {
  if (TESTO) {
    if (!fs.existsSync(TESTO)) errore('file di testo non trovato: ' + TESTO);
    return fs.readFileSync(TESTO, 'utf8');
  }
  if (!fs.existsSync(PDF)) {
    errore('PDF non trovato: ' + PDF + '\nScaricalo dalla pagina TPER della linea Bologna-Vignola o passa --pdf/--testo.');
  }
  const uscita = path.join(RADICE, '.tmp-pdf', 'vignola-table.txt');
  fs.mkdirSync(path.dirname(uscita), { recursive: true });
  const esito = spawnSync('pdftotext', ['-table', '-enc', 'UTF-8', PDF, uscita], { encoding: 'utf8' });
  if (esito.error) {
    errore('pdftotext non disponibile (' + esito.error.message + '). Estrai il PDF e passa --testo.');
  }
  if (esito.status !== 0) {
    errore('pdftotext non è riuscito a leggere il PDF: ' + (esito.stderr || '').trim());
  }
  return fs.readFileSync(uscita, 'utf8');
}

function nomeFermata(riga) {
  const testo = riga.trimStart();
  for (const stazione of STAZIONI) {
    if (!testo.startsWith(stazione.nome)) continue;
    const resto = testo.slice(stazione.nome.length);
    if (!resto || /^\s/.test(resto)) return stazione.nome;
  }
  return null;
}

function trovaIntestazioni(righe) {
  const indice = righe.findIndex((riga) => /900\d\d/.test(riga));
  if (indice < 0) errore('intestazione dei treni non trovata nella tabella.');
  const riga = righe[indice];
  const colonne = [];
  const regex = /\b(?:900\d\d|B5\d{3})\b/g;
  let match;
  while ((match = regex.exec(riga))) {
    const dopo = riga.slice(match.index + match[0].length);
    const nota = /^\s+([1-6])\b/.exec(dopo);
    colonne.push({
      codice: match[0],
      inizio: match.index,
      nota: nota ? Number(nota[1]) : 0
    });
  }
  if (!colonne.length) errore('nessuna colonna treno trovata.');
  return { indice, colonne };
}

function secondiRaw(testo) {
  const parti = testo.split(':');
  return { ore: Number(parti[0]), minuti: Number(parti[1]) };
}

/**
 * Corregge l'unico errore noto dell'estrazione: a volte una nota si attacca
 * all'ora e produce "122:07" al posto di "12:07". La scelta del candidato
 * viene fatta solo se una delle cifre può essere tolta e resta un orario
 * compreso tra i due passaggi vicini; altrimenti la corsa viene scartata.
 */
function interpretaTempi(passaggi, etichetta) {
  const risultati = passaggi.map((p) => ({ ...p, ore: p.raw.ore, minuti: p.raw.minuti }));
  for (let i = 0; i < risultati.length; i += 1) {
    const voce = risultati[i];
    if (voce.ore <= 23 && voce.minuti <= 59) continue;
    if (voce.minuti > 59) errore(etichetta + ': minuti non validi in ' + voce.testo);
    const cifre = String(voce.ore);
    const candidati = [];
    for (let k = 0; k < cifre.length; k += 1) {
      const ore = Number(cifre.slice(0, k) + cifre.slice(k + 1));
      if (ore <= 23 && !candidati.includes(ore)) candidati.push(ore);
    }
    const precedente = risultati[i - 1] ? risultati[i - 1].ore * 3600 + risultati[i - 1].minuti * 60 : -Infinity;
    const successivo = risultati[i + 1] ? risultati[i + 1].ore * 3600 + risultati[i + 1].minuti * 60 : Infinity;
    const validi = candidati
      .map((ore) => ore * 3600 + voce.minuti * 60)
      .filter((sec) => sec > precedente && sec < successivo);
    if (!validi.length) errore(etichetta + ': orario non interpretabile "' + voce.testo + '"');
    const scelto = validi.sort((a, b) => a - b)[0];
    voce.ore = Math.floor(scelto / 3600);
    voce.minuti = Math.floor((scelto % 3600) / 60);
    console.log('  corretto ' + etichetta + ': ' + voce.testo + ' → ' + voce.ore + ':' + String(voce.minuti).padStart(2, '0'));
  }
  return risultati.map((v) => v.ore * 3600 + v.minuti * 60);
}

function serviziPer(nota, tipo) {
  if (tipo === 'festivi') return [[96, VALIDITA.inizio, VALIDITA.fine]];
  if (nota === 0) return [[63, VALIDITA.inizio, VALIDITA.fine]];
  if (nota === 1) {
    return [
      [63, VALIDITA.inizio, 20260801],
      [63, 20260831, VALIDITA.fine]
    ];
  }
  if (nota === 2) {
    return [
      [63, VALIDITA.inizio, 20260613],
      [63, 20260914, VALIDITA.fine]
    ];
  }
  if (nota === 3) return null; // periodicità estiva con sabati soppressi: non importata
  if (nota === 4) return [[31, VALIDITA.inizio, VALIDITA.fine]];
  if (nota === 5) return [[96, VALIDITA.inizio, VALIDITA.fine]];
  if (nota === 6) return [[48, VALIDITA.inizio, VALIDITA.fine]];
  return null;
}

function leggiSezioni(testo) {
  const righe = testo.replace(/\r/g, '').split('\n');
  const sezioni = [];
  let corrente = null;
  righe.forEach((riga) => {
    if (/Bologna\s+Vignola\s+Feriali/.test(riga)) {
      corrente = { tipo: 'feriali', direzione: 'andata', righe: [] };
      sezioni.push(corrente);
      return;
    }
    if (/Vignola\s+Bologna\s+Feriali/.test(riga)) {
      corrente = { tipo: 'feriali', direzione: 'ritorno', righe: [] };
      sezioni.push(corrente);
      return;
    }
    if (/Bologna\s+Vignola\s+Festivi/.test(riga)) {
      corrente = { tipo: 'festivi', direzione: 'entrambe', righe: [] };
      sezioni.push(corrente);
      return;
    }
    if (corrente) corrente.righe.push(riga);
  });
  return sezioni;
}

function righePerFermata(righe, ordine, lato) {
  const mappa = new Map();
  const visti = [];
  righe.forEach((riga) => {
    const parte = lato ? riga.slice(lato[0], lato[1]) : riga;
    const nome = nomeFermata(parte);
    if (!nome) return;
    if (mappa.has(nome)) errore('fermata duplicata nella tabella: ' + nome);
    mappa.set(nome, parte);
    visti.push(nome);
  });
  if (visti.length !== ordine.length || visti.some((nome, i) => nome !== ordine[i])) {
    errore('sequenza fermate inattesa: ' + visti.join(' → '));
  }
  return mappa;
}

function tempiDaRiga(riga) {
  return [...riga.matchAll(/\d{1,3}:\d{2}/g)].map((m) => ({ testo: m[0], posizione: m.index, raw: secondiRaw(m[0]) }));
}

function colonnaPerPosizione(posizione, colonne) {
  for (let i = 0; i < colonne.length; i += 1) {
    const fine = i + 1 < colonne.length ? colonne[i + 1].inizio : Infinity;
    if (posizione >= colonne[i].inizio && posizione < fine) return i;
  }
  if (posizione < colonne[0].inizio) return 0;
  return colonne.length - 1;
}

function creaCorse(sezione, righeFermate, colonne, ordine, direzione) {
  const corse = [];
  colonne.forEach((colonna, indiceColonna) => {
    if (!/^900/.test(colonna.codice)) return; // B5xxx = bus sostitutivi
    const passaggi = [];
    ordine.forEach((nome) => {
      const riga = righeFermate.get(nome);
      const tempi = tempiDaRiga(riga);
      const trovato = tempi.find((t) => colonnaPerPosizione(t.posizione, colonne) === indiceColonna);
      if (trovato) passaggi.push({ id: STAZIONI.find((s) => s.nome === nome).id, testo: trovato.testo, raw: trovato.raw });
    });
    if (passaggi.length < 2) return;
    // Alcune corse sono parziali (per esempio Bologna-Bazzano): si tengono,
    // ma il capolinea Bologna deve restare al posto giusto.
    if (direzione === 'andata' && passaggi[0].id !== 'TRN001') return;
    if (direzione === 'ritorno' && passaggi[passaggi.length - 1].id !== 'TRN001') return;
    const tempi = interpretaTempi(passaggi, colonna.codice);
    for (let i = 1; i < tempi.length; i += 1) {
      if (tempi[i] <= tempi[i - 1]) {
        errore(colonna.codice + ': orari non crescenti (' + passaggi[i - 1].testo + ' → ' + passaggi[i].testo + ')');
      }
      if (tempi[i] - tempi[i - 1] > 30 * 60) {
        errore(colonna.codice + ': salto di ' + Math.round((tempi[i] - tempi[i - 1]) / 60) + ' minuti tra due fermate');
      }
    }
    corse.push({
      codice: colonna.codice,
      nota: colonna.nota,
      tipo: sezione.tipo,
      direzione,
      passaggi: passaggi.map((p, i) => ({ id: p.id, secondi: tempi[i] })),
      fermate: passaggi.map((p) => p.id)
    });
  });
  return corse;
}

function leggiFeriali(sezione) {
  const { indice, colonne } = trovaIntestazioni(sezione.righe);
  const ordine = sezione.direzione === 'andata' ? NOMI_ANDATA : NOMI_RITORNO;
  const righeFermate = righePerFermata(sezione.righe.slice(indice + 1), ordine);
  return creaCorse(sezione, righeFermate, colonne, ordine, sezione.direzione);
}

function leggiFestivi(sezione) {
  const { indice, colonne } = trovaIntestazioni(sezione.righe);
  const sinistra = [];
  const destra = [];
  colonne.forEach((colonna) => (colonna.inizio < 110 ? sinistra : destra).push(colonna));
  if (sinistra.length !== 5 || destra.length !== 5) errore('colonne festive inattese.');
  const righe = sezione.righe.slice(indice + 1);
  const mappaSinistra = righePerFermata(righe, NOMI_ANDATA, [0, 110]);
  const mappaDestra = righePerFermata(righe, NOMI_RITORNO, [110, Infinity]);
  const corse = [];
  [['andata', sinistra, mappaSinistra], ['ritorno', destra, mappaDestra]].forEach(([direzione, cols, mappa]) => {
    cols.forEach((colonna, indiceColonna) => {
      const passaggi = [];
      (direzione === 'andata' ? NOMI_ANDATA : NOMI_RITORNO).forEach((nome) => {
        const tempi = tempiDaRiga(mappa.get(nome));
        if (!tempi[indiceColonna]) return;
        passaggi.push({ id: STAZIONI.find((s) => s.nome === nome).id, testo: tempi[indiceColonna].testo, raw: tempi[indiceColonna].raw });
      });
      if (passaggi.length !== 5 && passaggi.length !== 18) {
        errore(colonna.codice + ': numero di fermate festive inatteso (' + passaggi.length + ')');
      }
      const tempi = interpretaTempi(passaggi, colonna.codice);
      for (let i = 1; i < tempi.length; i += 1) {
        if (tempi[i] <= tempi[i - 1]) errore(colonna.codice + ': orari festivi non crescenti');
      }
      corse.push({
        codice: colonna.codice,
        nota: 0,
        tipo: 'festivi',
        direzione,
        passaggi: passaggi.map((p, i) => ({ id: p.id, secondi: tempi[i] })),
        fermate: passaggi.map((p) => p.id)
      });
    });
  });
  return corse;
}

function polilinea(punti) {
  let uscita = '';
  let latPrec = 0;
  let lonPrec = 0;
  const coppia = (valore) => {
    let v = valore < 0 ? ~(valore << 1) : valore << 1;
    let testo = '';
    while (v >= 0x20) {
      testo += String.fromCharCode((0x20 | (v & 0x1f)) + 63);
      v >>= 5;
    }
    return testo + String.fromCharCode(v + 63);
  };
  punti.forEach((punto) => {
    const lat = Math.round(punto[1] * 1e5);
    const lon = Math.round(punto[0] * 1e5);
    uscita += coppia(lat - latPrec) + coppia(lon - lonPrec);
    latPrec = lat;
    lonPrec = lon;
  });
  return uscita;
}

function main() {
  const orari = leggiJSON(FILE_ORARI);
  const tracciati = leggiJSON(FILE_TRACCIATI);
  const fermate = leggiJSON(FILE_FERMATE).fermate;

  if (orari.linee.some((linea) => linea[0] === LINEA)) {
    errore('la linea ' + LINEA + ' è già presente nel dataset: rigenera da capo per non duplicarla.');
  }
  if (tracciati.corse.length !== orari.corse.length) {
    errore('orari.corse e tracciati.corse non sono allineati.');
  }

  const testo = estraiTesto();
  const sezioni = leggiSezioni(testo);
  if (sezioni.length !== 3) errore('sezioni attese 3 (andata, ritorno, festivi), trovate ' + sezioni.length);

  const corse = [];
  sezioni.forEach((sezione) => {
    if (sezione.tipo === 'feriali') corse.push(...leggiFeriali(sezione));
    else corse.push(...leggiFestivi(sezione));
  });
  if (!corse.length) errore('nessuna corsa valida estratta.');

  const coordinate = new Map(fermate.map((f) => [f.id, [f.lon, f.lat]]));
  if (corse.some((c) => c.fermate.some((id) => !coordinate.has(id)))) {
    errore('coordinate mancanti per una stazione Vignola.');
  }

  const indiceLinea = orari.linee.length;
  const baseServizi = orari.servizi.length;
  const baseFermate = orari.fermate.length;
  const indiceFermata = new Map(orari.fermate.map((id, i) => [id, i]));
  STAZIONI.forEach((s) => {
    if (!indiceFermata.has(s.id)) {
      indiceFermata.set(s.id, orari.fermate.length);
      orari.fermate.push(s.id);
    }
  });

  const indiceServizio = new Map();
  const servizi = [];
  const servizio = (mask, inizio, fine) => {
    const chiave = mask + '|' + inizio + '|' + fine;
    if (!indiceServizio.has(chiave)) {
      indiceServizio.set(chiave, baseServizi + servizi.length);
      servizi.push([mask, inizio, fine]);
    }
    return indiceServizio.get(chiave);
  };

  const forme = new Map();
  const creaForma = (sequenza) => {
    const chiave = sequenza.join('-');
    if (forme.has(chiave)) return forme.get(chiave);
    const punti = sequenza.map((id) => coordinate.get(id));
    const tabella = [];
    sequenza.forEach((id, i) => tabella.push(indiceFermata.get(id), i));
    const indice = tracciati.forme.length;
    tracciati.forme.push(polilinea(punti));
    tracciati.posizioni.push(tabella);
    forme.set(chiave, indice);
    return indice;
  };

  const nuove = [];
  const saltate = [];
  const serviziFeriali = new Set();
  let servizioFestivo = null;
  corse.forEach((corsa) => {
    const serviziCorsa = serviziPer(corsa.nota, corsa.tipo);
    if (!serviziCorsa) {
      saltate.push(corsa);
      return;
    }
    serviziCorsa.forEach(([mask, inizio, fine]) => {
      const s = servizio(mask, inizio, fine);
      if (corsa.tipo === 'festivi') servizioFestivo = s;
      else serviziFeriali.add(s);
      const fermateCorsa = corsa.fermate.map((id) => indiceFermata.get(id));
      const voce = [indiceLinea, s, fermateCorsa[0], corsa.passaggi[0].secondi];
      for (let i = 1; i < fermateCorsa.length; i += 1) {
        voce.push(fermateCorsa[i] - fermateCorsa[i - 1]);
        voce.push(corsa.passaggi[i].secondi - corsa.passaggi[i - 1].secondi);
      }
      orari.corse.push(voce);
      nuove.push({ corsa, forma: creaForma(corsa.fermate) });
    });
  });

  if (!nuove.length) errore('nessuna corsa aggiungibile.');

  orari.linee.push([LINEA, 2]);
  servizi.forEach((s) => orari.servizi.push(s));
  nuove.forEach((n) => tracciati.corse.push(n.forma));

  if (servizioFestivo !== null) {
    FESTIVITA.forEach((data) => {
      const chiave = String(data);
      if (!orari.eccezioni[chiave]) orari.eccezioni[chiave] = { a: [], r: [] };
      const voce = orari.eccezioni[chiave];
      if (!voce.a.includes(servizioFestivo)) voce.a.push(servizioFestivo);
      serviziFeriali.forEach((s) => {
        if (!voce.r.includes(s)) voce.r.push(s);
      });
    });
  }

  if (tracciati.corse.length !== orari.corse.length) errore('allineamento corse/forme fallito.');

  const perServizio = {};
  nuove.forEach(({ corsa }) => {
    const chiave = corsa.tipo + '/' + corsa.direzione + (corsa.nota ? ' nota ' + corsa.nota : '');
    perServizio[chiave] = (perServizio[chiave] || 0) + 1;
  });

  console.log('Linea ' + LINEA + ' Bologna-Vignola');
  console.log('  corse lette      ' + corse.length);
  console.log('  corse aggiunte   ' + nuove.length + ' (con eventuali doppie fasce stagionali)');
  console.log('  servizi aggiunti ' + servizi.length);
  console.log('  festività        ' + FESTIVITA.length + ' (servizio festivo attivo, feriali sospesi)');
  console.log('  fermate aggiunte ' + (orari.fermate.length - baseFermate));
  Object.keys(perServizio).sort().forEach((k) => console.log('  ' + k + ': ' + perServizio[k]));
  if (saltate.length) {
    console.log('  escluse          ' + saltate.length + ' corse con nota 3 (periodicità estiva con sabati soppressi)');
    saltate.forEach((c) => console.log('    ' + c.codice + ' ' + c.direzione + ' (nota 3)'));
  }
  console.log('');
  console.log('FALLBACK PORRETTA: nessuna corsa S1 importata.');
  console.log('  Il PDF S1/Trenitalia Tper ha colonne con periodicità e note grafiche');
  console.log('  non verificabili con affidabilità; il pianificatore non inventa orari.');
  console.log('  Fonte S1: https://www.sfmbo.it/sfm/La_rete/S1_Porretta_Bologna_Pianoro');
  console.log('');

  if (!SCRIVI) {
    console.log('Prova: nessun file scritto (aggiungi --scrivi).');
    return;
  }

  orari.aggiornato = new Date().toISOString().slice(0, 10);
  tracciati.aggiornato = orari.aggiornato;
  fs.writeFileSync(FILE_ORARI, JSON.stringify(orari));
  fs.writeFileSync(FILE_ORARI + '.gz', zlib.gzipSync(fs.readFileSync(FILE_ORARI), { level: 9 }));
  fs.writeFileSync(FILE_TRACCIATI, JSON.stringify(tracciati));
  fs.writeFileSync(FILE_TRACCIATI + '.gz', zlib.gzipSync(fs.readFileSync(FILE_TRACCIATI), { level: 9 }));
  console.log('Scritto ' + FILE_ORARI + ' e ' + FILE_TRACCIATI + '.');
  console.log('Ora esegui: node scripts/ricostruisci-tracciati.js --scrivi');
}

main();
```

## `scripts/aggiungi-treni.js`

```javascript
#!/usr/bin/env node
/**
 * aggiungi-treni.js
 *
 * Unisce al dataset bus le corse ferroviarie del GTFS nazionale Trenitalia
 * (fonte: NAP / CC BY 4.0) che collegano le stazioni presenti nell'app.
 *
 * USO
 *   node scripts/aggiungi-treni.js cartella-gtfs-trenitalia data/orari.json data/tracciati.json
 *
 * Il file orari.json deve essere ancora quello generato da preprocess-orari.js:
 * lo script rifiuta di girare due volte sullo stesso dataset per non duplicare
 * le corse. Le stazioni ferroviarie vengono aggiunte con gli stessi codici
 * TRN... usati in data/fermate.json.
 *
 * Nota: il GTFS nazionale copre Bologna C.le, Imola, l'intero ramo
 * Bologna–Pianoro (via San Vitale, Mazzini, San Ruffillo, Rastignano e
 * Musiano) e la sola stazione di Porretta Terme. Le linee locali di
 * Trenitalia Tper (Vignola, Casalecchio, Porretta con le fermate intermedie,
 * Ferrara) non hanno un GTFS aperto e restano fuori da questa unione.
 *
 * Nessuna dipendenza esterna: solo Node.js.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const STAZIONI = [
  { codice: '830005043', id: 'TRN001' }, // Bologna C.le
  { codice: '830005054', id: 'TRN010' }, // Imola
  { codice: '830005131', id: 'TRN011' }, // Pianoro
  { codice: '830005081', id: 'TRN038' }, // Bologna San Vitale
  { codice: '830005140', id: 'TRN039' }, // Bologna Mazzini
  { codice: '830005130', id: 'TRN040' }, // Bologna San Ruffillo
  { codice: '830005138', id: 'TRN041', coordinate: [44.4432202, 11.3574417] }, // Rastignano
  { codice: '830005139', id: 'TRN042' }  // Musiano - Pian di Macina
];

const TOLLERANZA_FORMA = 8; // metri

function leggiCsv(percorso) {
  const testo = fs.readFileSync(percorso, 'utf8').replace(/^\uFEFF/, '');
  const righe = [];
  let campo = '';
  let riga = [];
  let traVirgolette = false;
  for (let i = 0; i < testo.length; i += 1) {
    const c = testo[i];
    if (traVirgolette) {
      if (c === '"') {
        if (testo[i + 1] === '"') { campo += '"'; i += 1; }
        else traVirgolette = false;
      } else campo += c;
    } else if (c === '"') traVirgolette = true;
    else if (c === ',') { riga.push(campo); campo = ''; }
    else if (c === '\n') { riga.push(campo); righe.push(riga); riga = []; campo = ''; }
    else if (c !== '\r') campo += c;
  }
  if (campo.length || riga.length) { riga.push(campo); righe.push(riga); }
  const intestazioni = righe.shift();
  return righe
    .filter((r) => r.length === intestazioni.length && r.some((v) => v !== ''))
    .map((r) => {
      const oggetto = {};
      intestazioni.forEach((nome, indice) => { oggetto[nome.trim()] = r[indice]; });
      return oggetto;
    });
}

function secondi(orario) {
  const parti = String(orario || '').split(':');
  if (parti.length < 2) return NaN;
  return parseInt(parti[0], 10) * 3600 + parseInt(parti[1], 10) * 60 + parseInt(parti[2] || '0', 10);
}

function maschera(riga) {
  const giorni = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  let valore = 0;
  giorni.forEach((giorno, indice) => {
    if (riga[giorno] === '1') valore |= 1 << indice;
  });
  return valore;
}

function semplifica(punti, tolleranzaMetri) {
  if (punti.length < 3) return punti;
  const lat0 = punti[0][0];
  const mLat = 111320;
  const mLon = 111320 * Math.cos((lat0 * Math.PI) / 180);
  const xy = punti.map((p) => [p[1] * mLon, p[0] * mLat]);
  const tenere = new Uint8Array(punti.length);
  tenere[0] = 1;
  tenere[punti.length - 1] = 1;
  const pila = [[0, punti.length - 1]];
  const tolleranza2 = tolleranzaMetri * tolleranzaMetri;
  while (pila.length) {
    const [inizio, fine] = pila.pop();
    const [x1, y1] = xy[inizio];
    const [x2, y2] = xy[fine];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lunghezza2 = dx * dx + dy * dy;
    let massimo = 0;
    let indice = -1;
    for (let i = inizio + 1; i < fine; i += 1) {
      const [x, y] = xy[i];
      let distanza2;
      if (lunghezza2 === 0) distanza2 = (x - x1) * (x - x1) + (y - y1) * (y - y1);
      else {
        const t = ((x - x1) * dx + (y - y1) * dy) / lunghezza2;
        distanza2 = (x - (x1 + t * dx)) ** 2 + (y - (y1 + t * dy)) ** 2;
      }
      if (distanza2 > massimo) { massimo = distanza2; indice = i; }
    }
    if (massimo > tolleranza2 && indice > 0) {
      tenere[indice] = 1;
      pila.push([inizio, indice], [indice, fine]);
    }
  }
  const risultato = [];
  for (let i = 0; i < punti.length; i += 1) if (tenere[i]) risultato.push(punti[i]);
  return risultato;
}

function polilinea(punti) {
  let uscita = '';
  let latPrec = 0;
  let lonPrec = 0;
  const fattore = 1e5;
  const coppia = (valore) => {
    let v = valore < 0 ? ~(valore << 1) : valore << 1;
    let testo = '';
    while (v >= 0x20) {
      testo += String.fromCharCode((0x20 | (v & 0x1f)) + 63);
      v >>= 5;
    }
    return testo + String.fromCharCode(v + 63);
  };
  punti.forEach((punto) => {
    const lat = Math.round(punto[0] * fattore);
    const lon = Math.round(punto[1] * fattore);
    uscita += coppia(lat - latPrec) + coppia(lon - lonPrec);
    latPrec = lat;
    lonPrec = lon;
  });
  return uscita;
}

function proietta(punti, coord, da) {
  let migliore = da;
  let minima = Infinity;
  for (let i = da; i < punti.length; i += 1) {
    const dLat = punti[i][0] - coord[0];
    const dLon = punti[i][1] - coord[1];
    const distanza = dLat * dLat + dLon * dLon;
    if (distanza < minima) { minima = distanza; migliore = i; }
  }
  return migliore;
}

function nomeLinea(route) {
  const corto = String(route.route_short_name || '').trim();
  const suffisso = corto.includes('_') ? corto.split('_').pop() : corto;
  if (suffisso && !/^\d+$/.test(suffisso)) return suffisso;
  const lungo = String(route.route_long_name || '').trim();
  const nomi = {
    'Regionale': 'REG',
    'Regionale Veloce': 'RV',
    'Intercity': 'IC',
    'InterCityNotte': 'ICN',
    'Frecciarossa': 'FR',
    'Frecciargento': 'FA',
    'Frecciabianca': 'FB',
    'Eurocity': 'EC',
    'Euronight': 'EN',
    'Metropolitano': 'MET'
  };
  return nomi[lungo] || lungo || corto || 'TRENO';
}

function main() {
  const cartella = process.argv[2] || '.tmp-treni/gtfs';
  const orariPath = process.argv[3] || path.join('data', 'orari.json');
  const tracciatiPath = process.argv[4] || path.join('data', 'tracciati.json');
  const file = (nome) => path.join(cartella, nome);

  const orari = JSON.parse(fs.readFileSync(orariPath, 'utf8'));
  const tracciati = JSON.parse(fs.readFileSync(tracciatiPath, 'utf8'));
  if (orari.fermate.some((id) => /^TRN/.test(id))) {
    console.error('orari.json contiene già stazioni TRN: rigenera prima il dataset bus con preprocess-orari.js.');
    process.exit(1);
  }
  if (tracciati.corse.length !== orari.corse.length) {
    console.error('tracciati.corse e orari.corse non sono allineati: rigenera entrambi dal GTFS bus.');
    process.exit(1);
  }

  const baseFermate = orari.fermate.length;
  const baseLinee = orari.linee.length;
  const baseServizi = orari.servizi.length;
  const baseCorse = orari.corse.length;

  const stops = leggiCsv(file('stops.txt'));
  const targetPerCodice = new Map(STAZIONI.map((s) => [s.codice, s.id]));
  const targetPerStopId = new Map();
  const coordinate = new Map();
  stops.forEach((r) => {
    const id = targetPerCodice.get(r.stop_code);
    if (!id) return;
    targetPerStopId.set(r.stop_id, id);
    const lat = parseFloat(r.stop_lat);
    const lon = parseFloat(r.stop_lon);
    if (r.location_type === '1' && isFinite(lat) && isFinite(lon)) coordinate.set(id, [lat, lon]);
  });
  stops.forEach((r) => {
    if (r.parent_station && targetPerStopId.has(r.parent_station)) {
      targetPerStopId.set(r.stop_id, targetPerStopId.get(r.parent_station));
    }
  });
  STAZIONI.forEach((s) => {
    if (coordinate.has(s.id)) return;
    const r = stops.find((x) => x.stop_code === s.codice);
    if (r) coordinate.set(s.id, [parseFloat(r.stop_lat), parseFloat(r.stop_lon)]);
  });
  // Il GTFS ha una coordinata errata per Rastignano (la sposta vicino a
  // Musiano): l'override mantiene la proiezione della forma nell'ordine giusto.
  STAZIONI.forEach((s) => {
    if (s.coordinate) coordinate.set(s.id, s.coordinate);
  });
  if (STAZIONI.some((s) => !coordinate.has(s.id))) {
    console.error('Coordinate mancanti per una stazione ferroviaria.');
    process.exit(1);
  }

  const routes = new Map(leggiCsv(file('routes.txt')).map((r) => [r.route_id, r]));
  const trips = new Map(leggiCsv(file('trips.txt')).map((r) => [r.trip_id, r]));

  const passaggi = new Map();
  leggiCsv(file('stop_times.txt')).forEach((r) => {
    const target = targetPerStopId.get(r.stop_id);
    if (!target) return;
    if (!passaggi.has(r.trip_id)) passaggi.set(r.trip_id, []);
    passaggi.get(r.trip_id).push({
      seq: parseInt(r.stop_sequence, 10) || 0,
      target: target,
      arrivo: r.arrival_time,
      partenza: r.departure_time,
      salita: r.pickup_type,
      discesa: r.drop_off_type
    });
  });

  const valide = [];
  passaggi.forEach((righe, tripId) => {
    const trip = trips.get(tripId);
    if (!trip) return;
    const route = routes.get(trip.route_id);
    if (!route || parseInt(route.route_type, 10) !== 2) return;
    righe.sort((a, b) => a.seq - b.seq);
    const sequenza = [];
    let vietata = false;
    righe.forEach((r) => {
      if (r.salita === '1') { vietata = true; return; }
      if (sequenza.length && sequenza[sequenza.length - 1].target === r.target) return;
      sequenza.push(r);
    });
    if (vietata || sequenza.length < 2) return;
    const tempi = sequenza.map((r, i) => secondi(i === sequenza.length - 1 ? (r.arrivo || r.partenza) : (r.partenza || r.arrivo)));
    if (tempi.some((t) => !isFinite(t))) return;
    for (let i = 1; i < tempi.length; i += 1) if (tempi[i] <= tempi[i - 1]) return;
    valide.push({ trip: trip, route: route, sequenza: sequenza, tempi: tempi });
  });

  if (!valide.length) {
    console.error('Nessuna corsa ferroviaria utile trovata nel GTFS.');
    process.exit(1);
  }

  const calendario = new Map();
  leggiCsv(file('calendar.txt')).forEach((r) => calendario.set(r.service_id, r));
  const serviziUsati = new Set(valide.map((v) => v.trip.service_id));
  const eccezioniPerServizio = new Map();
  leggiCsv(file('calendar_dates.txt')).forEach((r) => {
    if (!serviziUsati.has(r.service_id)) return;
    if (!eccezioniPerServizio.has(r.service_id)) eccezioniPerServizio.set(r.service_id, []);
    eccezioniPerServizio.get(r.service_id).push(r);
  });

  const indiceServizio = new Map();
  const servizi = [];
  serviziUsati.forEach((serviceId) => {
    const cal = calendario.get(serviceId);
    const eccezioni = eccezioniPerServizio.get(serviceId) || [];
    let inizio;
    let fine;
    let mask;
    if (cal) {
      mask = maschera(cal);
      inizio = parseInt(cal.start_date, 10);
      fine = parseInt(cal.end_date, 10);
    } else {
      const dateAggiunte = eccezioni
        .filter((e) => e.exception_type === '1')
        .map((e) => parseInt(e.date, 10))
        .filter((n) => isFinite(n))
        .sort((a, b) => a - b);
      if (!dateAggiunte.length) return;
      mask = 0;
      inizio = dateAggiunte[0];
      fine = dateAggiunte[dateAggiunte.length - 1];
    }
    indiceServizio.set(serviceId, servizi.length);
    servizi.push([mask, inizio, fine]);
  });

  const corseUtili = valide.filter((v) => indiceServizio.has(v.trip.service_id));
  if (!corseUtili.length) {
    console.error('Nessuna corsa con calendario valido.');
    process.exit(1);
  }

  const indiceFermata = new Map();
  STAZIONI.forEach((s) => {
    if (corseUtili.some((v) => v.sequenza.some((r) => r.target === s.id))) {
      indiceFermata.set(s.id, orari.fermate.length);
      orari.fermate.push(s.id);
    }
  });

  const indiceLinea = new Map();
  const linee = [];
  corseUtili.forEach((v) => {
    const routeId = v.route.route_id;
    if (indiceLinea.has(routeId)) return;
    indiceLinea.set(routeId, baseLinee + linee.length);
    linee.push([nomeLinea(v.route), 2]);
  });
  linee.forEach((linea) => orari.linee.push(linea));

  eccezioniPerServizio.forEach((eccezioni, serviceId) => {
    const indice = indiceServizio.get(serviceId);
    if (indice === undefined) return;
    eccezioni.forEach((e) => {
      const data = e.date;
      if (!orari.eccezioni[data]) orari.eccezioni[data] = { a: [], r: [] };
      const elenco = e.exception_type === '1' ? orari.eccezioni[data].a : orari.eccezioni[data].r;
      const valore = baseServizi + indice;
      if (!elenco.includes(valore)) elenco.push(valore);
    });
  });
  servizi.forEach((servizio) => orari.servizi.push(servizio));

  const corse = corseUtili.map((v) => {
    const fermate = v.sequenza.map((r) => indiceFermata.get(r.target));
    const voce = [indiceLinea.get(v.route.route_id), baseServizi + indiceServizio.get(v.trip.service_id), fermate[0], v.tempi[0]];
    for (let i = 1; i < fermate.length; i += 1) {
      voce.push(fermate[i] - fermate[i - 1]);
      voce.push(v.tempi[i] - v.tempi[i - 1]);
    }
    return { voce: voce, viaggio: v, fermate: fermate };
  });
  corse.forEach((c) => orari.corse.push(c.voce));

  // Tracciati ferroviari: solo le forme usate dalle corse incluse.
  const formeUsate = new Set(corse.map((c) => c.viaggio.trip.shape_id).filter(Boolean));
  const puntiForma = new Map();
  if (formeUsate.size) {
    const grezzi = new Map();
    leggiCsv(file('shapes.txt')).forEach((r) => {
      if (!formeUsate.has(r.shape_id)) return;
      const lat = parseFloat(r.shape_pt_lat);
      const lon = parseFloat(r.shape_pt_lon);
      if (!isFinite(lat) || !isFinite(lon)) return;
      if (!grezzi.has(r.shape_id)) grezzi.set(r.shape_id, []);
      grezzi.get(r.shape_id).push({ ordine: parseInt(r.shape_pt_sequence, 10) || 0, punto: [lat, lon] });
    });
    grezzi.forEach((elenco, shapeId) => {
      elenco.sort((a, b) => a.ordine - b.ordine);
      const puliti = [];
      elenco.forEach((voce) => {
        const ultimo = puliti[puliti.length - 1];
        if (!ultimo || ultimo[0] !== voce.punto[0] || ultimo[1] !== voce.punto[1]) puliti.push(voce.punto);
      });
      if (puliti.length >= 2) puntiForma.set(shapeId, semplifica(puliti, TOLLERANZA_FORMA));
    });
  }

  const forme = [];
  const posizioni = [];
  const indiceForma = new Map();
  const formaPerCorsa = [];
  corse.forEach((c) => {
    const shapeId = c.viaggio.trip.shape_id;
    let forma = -1;
    if (shapeId && puntiForma.has(shapeId)) {
      const chiave = shapeId + '|' + c.fermate.join('-');
      if (!indiceForma.has(chiave)) {
        const punti = puntiForma.get(shapeId);
        const tabella = [];
        let precedente = 0;
        let ok = true;
        c.viaggio.sequenza.forEach((r, i) => {
          const coord = coordinate.get(r.target);
          const posizione = proietta(punti, coord, precedente);
          if (i > 0 && posizione <= precedente) { ok = false; return; }
          tabella.push(c.fermate[i], posizione);
          precedente = posizione;
        });
        if (!ok || tabella.length < 4 || tabella[1] >= tabella[tabella.length - 1]) {
          indiceForma.set(chiave, -1);
        } else {
          const inizio = tabella[1];
          const fine = tabella[tabella.length - 1];
          const tagliata = punti.slice(inizio, fine + 1);
          const tabellaTagliata = tabella.map((valore, i) => (i % 2 === 0 ? valore : valore - inizio));
          indiceForma.set(chiave, tracciati.forme.length + forme.length);
          forme.push(polilinea(tagliata));
          posizioni.push(tabellaTagliata);
        }
      }
      forma = indiceForma.get(chiave);
    }
    formaPerCorsa.push(forma);
  });
  forme.forEach((forma) => tracciati.forme.push(forma));
  posizioni.forEach((posizione) => tracciati.posizioni.push(posizione));
  formaPerCorsa.forEach((forma) => tracciati.corse.push(forma));
  if (tracciati.corse.length !== orari.corse.length) {
    console.error('Errore: tracciati.corse non allineato dopo l\'unione.');
    process.exit(1);
  }

  orari.aggiornato = new Date().toISOString().slice(0, 10);
  tracciati.aggiornato = orari.aggiornato;
  fs.writeFileSync(orariPath, JSON.stringify(orari));
  fs.writeFileSync(orariPath + '.gz', zlib.gzipSync(fs.readFileSync(orariPath), { level: 9 }));
  fs.writeFileSync(tracciatiPath, JSON.stringify(tracciati));
  fs.writeFileSync(tracciatiPath + '.gz', zlib.gzipSync(fs.readFileSync(tracciatiPath), { level: 9 }));

  console.log('Fatto.');
  console.log('  fermate bus   ' + baseFermate);
  console.log('  fermate treno ' + (orari.fermate.length - baseFermate) + ' (' + STAZIONI.map((s) => s.id).join(', ') + ')');
  console.log('  linee treno   ' + linee.length);
  console.log('  corse treno   ' + corse.length);
  console.log('  forme treno   ' + forme.length + '/' + corse.length);
  console.log('  corse totali  ' + orari.corse.length);
  console.log('  file          ' + orariPath + ' · ' + (fs.statSync(orariPath).size / 1024 / 1024).toFixed(2) + ' MB');
}

main();
```

## `scripts/bump-cache.js`

```javascript
#!/usr/bin/env node
/**
 * bump-cache.js
 *
 * Incrementa di uno la versione delle cache in sw.js, così il browser non
 * continua a servire l'app di ieri dopo una modifica.
 *
 * USO
 *   npm run bump        (oppure: node scripts/bump-cache.js)
 */
'use strict';

const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'sw.js');
const testo = fs.readFileSync(file, 'utf8');
const trovata = testo.match(/muovi-bologna-static-v(\d+)/);
if (!trovata) {
  console.error('Versione cache non trovata in sw.js');
  process.exit(1);
}
const nuova = Number(trovata[1]) + 1;
const aggiornato = testo.replace(/(muovi-bologna-(?:static|data)-v)\d+/g, '$1' + nuova);
fs.writeFileSync(file, aggiornato);
console.log('cache: v' + trovata[1] + ' → v' + nuova);
```

## `scripts/converti-fermate-autobus.py`

```python
#!/usr/bin/env python3
"""
converti-fermate-autobus.py

Converte il file ufficiale "tper-fermate-autobus.json" (dataset open data
della Regione Emilia-Romagna / TPER) nei due file usati dall'app:

  - data/fermate.json              (elenco fermate con nome, zona, coordinate, indirizzo breve)
  - data/linee-per-fermata.json    (linee che servono ciascuna fermata)

Il file sorgente contiene un record per ogni combinazione fermata+linea
(quindi la stessa fermata compare più volte, una per ogni linea che ci passa).
Questo script raggruppa i record per "codice" fermata e produce i due file
puliti che l'app si aspetta.

REQUISITI: solo Python 3 (incluso di default su Mac e Linux; su Windows si
scarica gratis da python.org). Nessuna libreria esterna da installare:
usa solo moduli nativi (json, os, sys, datetime).

USO:
    python3 converti-fermate-autobus.py percorso/tper-fermate-autobus.json

Di default scrive in ./data/fermate.json e ./data/linee-per-fermata.json
(eseguire lo script dalla cartella principale del progetto, oppure passare
i percorsi di output come secondo e terzo argomento):

    python3 converti-fermate-autobus.py tper-fermate-autobus.json data/fermate.json data/linee-per-fermata.json

NOTA SULLE STAZIONI FERROVIARIE: il dataset TPER riguarda solo gli autobus.
Le stazioni ferroviarie qui sotto sono inserite a mano (elenco STAZIONI_TRENO
più in basso): aggiungi o correggi quella lista se mancano stazioni che ti
servono, oppure procurati un dataset ferroviario separato (es. da Trenitalia
Tper o OpenStreetMap) e integralo allo stesso modo.
"""

import json
import re
import sys
import os

PREPOSIZIONI_MINUSCOLE = {
    "di", "del", "dello", "della", "dei", "degli", "delle", "da", "dal", "dallo",
    "dalla", "dai", "dagli", "dalle", "in", "nel", "nello", "nella", "nei",
    "negli", "nelle", "a", "al", "allo", "alla", "ai", "agli", "alle", "e", "o",
    "con", "su", "per", "tra", "fra"
}

# Stazioni ferroviarie curate a mano: il dataset bus TPER non le contiene.
# Modifica/estendi liberamente questa lista.
STAZIONI_TRENO = [
    {"id": "TRN001", "nome": "Bologna - Stazione Centrale", "tipo": "entrambi", "zona": "500", "lat": 44.506234, "lon": 11.342267},
    {"id": "TRN002", "nome": "Corticella - Stazione", "tipo": "treno", "zona": "504", "lat": 44.5390, "lon": 11.3330},
    {"id": "TRN003", "nome": "San Lazzaro - Stazione", "tipo": "treno", "zona": "501", "lat": 44.4780, "lon": 11.3900},
    {"id": "TRN004", "nome": "Casalecchio di Reno - Garibaldi", "tipo": "treno", "zona": "507", "lat": 44.4827287, "lon": 11.2727053},
    {"id": "TRN005", "nome": "Castel Maggiore - Stazione", "tipo": "treno", "zona": "531", "lat": 44.5660, "lon": 11.3600},
    {"id": "TRN006", "nome": "Bentivoglio - Stazione", "tipo": "treno", "zona": "561", "lat": 44.6150, "lon": 11.4260},
    {"id": "TRN007", "nome": "Sasso Marconi - Stazione", "tipo": "treno", "zona": "581", "lat": 44.3949461, "lon": 11.2543220},
    {"id": "TRN008", "nome": "Marzabotto - Stazione", "tipo": "treno", "zona": "582", "lat": 44.3412514, "lon": 11.2073990},
    {"id": "TRN009", "nome": "Vignola - Stazione", "tipo": "treno", "zona": "591", "lat": 44.4817784, "lon": 11.0084565},
    {"id": "TRN010", "nome": "Imola - Stazione", "tipo": "treno", "zona": "510", "lat": 44.359375, "lon": 11.718726},
    {"id": "TRN011", "nome": "Pianoro - Stazione", "tipo": "treno", "zona": "509", "lat": 44.380563, "lon": 11.340680},
    {"id": "TRN012", "nome": "Bologna - Borgo Panigale", "tipo": "treno", "zona": "500", "lat": 44.5151514, "lon": 11.2849781},
    {"id": "TRN013", "nome": "Casteldebole - Stazione", "tipo": "treno", "zona": "500", "lat": 44.5035645, "lon": 11.2745798},
    {"id": "TRN014", "nome": "Casalecchio di Reno - Ceretolo", "tipo": "treno", "zona": "507", "lat": 44.4814630, "lon": 11.2629212},
    {"id": "TRN015", "nome": "Casalecchio di Reno - Palasport", "tipo": "treno", "zona": "507", "lat": 44.4846921, "lon": 11.2475839},
    {"id": "TRN016", "nome": "Riale - Stazione", "tipo": "treno", "zona": "571", "lat": 44.4854155, "lon": 11.2410254},
    {"id": "TRN017", "nome": "Pilastrino - Stazione", "tipo": "treno", "zona": "571", "lat": 44.4882260, "lon": 11.2294746},
    {"id": "TRN018", "nome": "Zola Predosa - Zola Centro", "tipo": "treno", "zona": "571", "lat": 44.4925206, "lon": 11.2181143},
    {"id": "TRN019", "nome": "Zola Predosa - Zola Chiesa", "tipo": "treno", "zona": "571", "lat": 44.4941412, "lon": 11.2094261},
    {"id": "TRN020", "nome": "Zola Predosa - Ponte Ronca", "tipo": "treno", "zona": "571", "lat": 44.5021261, "lon": 11.1919396},
    {"id": "TRN021", "nome": "Zola Predosa - Via Lunga", "tipo": "treno", "zona": "558", "lat": 44.5098660, "lon": 11.1692096},
    {"id": "TRN022", "nome": "Crespellano - Stazione", "tipo": "treno", "zona": "558", "lat": 44.5122597, "lon": 11.1298768},
    {"id": "TRN023", "nome": "Muffa - Stazione", "tipo": "treno", "zona": "558", "lat": 44.5104499, "lon": 11.1094040},
    {"id": "TRN024", "nome": "Bazzano - Stazione", "tipo": "treno", "zona": "558", "lat": 44.5086013, "lon": 11.0782074},
    {"id": "TRN025", "nome": "Savignano sul Panaro - Mulino", "tipo": "treno", "zona": "444", "lat": 44.4941380, "lon": 11.0474736},
    {"id": "TRN026", "nome": "Savignano sul Panaro - Centro", "tipo": "treno", "zona": "444", "lat": 44.4832914, "lon": 11.0328685},
    {"id": "TRN027", "nome": "Casalecchio di Reno - Stazione", "tipo": "treno", "zona": "507", "lat": 44.4743616, "lon": 11.2762664},
    {"id": "TRN028", "nome": "Borgonuovo - Stazione", "tipo": "treno", "zona": "581", "lat": 44.4436713, "lon": 11.2751224},
    {"id": "TRN029", "nome": "Pontecchio Marconi - Stazione", "tipo": "treno", "zona": "581", "lat": 44.4231153, "lon": 11.2692588},
    {"id": "TRN030", "nome": "Lama di Reno - Stazione", "tipo": "treno", "zona": "582", "lat": 44.3628324, "lon": 11.2144490},
    {"id": "TRN031", "nome": "Pian di Venola - Stazione", "tipo": "treno", "zona": "582", "lat": 44.3331327, "lon": 11.1902030},
    {"id": "TRN032", "nome": "Pioppe di Salvaro - Stazione", "tipo": "treno", "zona": "569", "lat": 44.3107789, "lon": 11.1619130},
    {"id": "TRN033", "nome": "Vergato - Stazione", "tipo": "treno", "zona": "569", "lat": 44.2828972, "lon": 11.1144021},
    {"id": "TRN034", "nome": "Carbona - Stazione", "tipo": "treno", "zona": "570", "lat": 44.2470852, "lon": 11.0963833},
    {"id": "TRN035", "nome": "Riola - Stazione", "tipo": "treno", "zona": "570", "lat": 44.2298903, "lon": 11.0535580},
    {"id": "TRN036", "nome": "Silla - Stazione", "tipo": "treno", "zona": "576", "lat": 44.1776897, "lon": 10.9806594},
    {"id": "TRN037", "nome": "Porretta Terme - Stazione", "tipo": "treno", "zona": "573", "lat": 44.1559659, "lon": 10.9781072},
    {"id": "TRN038", "nome": "Bologna - San Vitale", "tipo": "treno", "zona": "500", "lat": 44.4960280, "lon": 11.3730902},
    {"id": "TRN039", "nome": "Bologna - Mazzini", "tipo": "treno", "zona": "500", "lat": 44.4826161, "lon": 11.3762573},
    {"id": "TRN040", "nome": "Bologna - San Ruffillo", "tipo": "treno", "zona": "500", "lat": 44.4626716, "lon": 11.3730831},
    {"id": "TRN041", "nome": "Rastignano - Stazione", "tipo": "treno", "zona": "509", "lat": 44.4432202, "lon": 11.3574417},
    {"id": "TRN042", "nome": "Musiano - Pian di Macina", "tipo": "treno", "zona": "509", "lat": 44.4009170, "lon": 11.3439518},
]


def to_title_it(testo):
    """Converte 'BOLOGNA - CASE GHEDINI' in 'Bologna - Case Ghedini',
    tenendo minuscole le preposizioni italiane come in 'Anzola dell'Emilia'."""
    testo = testo.strip().replace('`', "'").replace('\u2019', "'")
    parole = testo.lower().split(' ')
    risultato = []
    for i, p in enumerate(parole):
        if p == '':
            continue
        if "'" in p:
            pezzi = p.split("'")
            pezzi = [pz.capitalize() for pz in pezzi]
            parola_fmt = "'".join(pezzi)
        elif p in PREPOSIZIONI_MINUSCOLE and i != 0:
            parola_fmt = p
        else:
            parola_fmt = p.capitalize()
        risultato.append(parola_fmt)
    return ' '.join(risultato)


# Il campo "ubicazione" del dataset è un indirizzo, ma a volte porta anche
# note di navigazione ("10 metri dopo il 34", "fronte cabina Enel", "poco
# prima della rotatoria"): qui si tiene solo la parte utile a capire dove si
# trova la fermata.
NOTE_INDIRIZZO = re.compile(
    r"(\b\d+\s?(?:metri|metro|mt|m)\b"
    r"|\b(?:prima|dopo)\b"
    r"|\b(?:incr|incrocio|rotatoria|rotonda|svincolo)\b"
    r"|\b(?:cabina|distributore|semaforo|parcheggio|parch\.|ingresso|cancello|palo)\b"
    r"|\b(?:lato|corsia|stallo|manovra|in testa)\b"
    r"|\b(?:fronte|davanti|presso|angolo|altezza|prossimit\w*|dirimpello)\b"
    r"|\()",
    re.IGNORECASE,
)
CODA_INDIRIZZO = re.compile(
    r"\b(?:fr|fronte|di|del|dello|della|dei|degli|delle|con|e|a|al|allo|alla|ai|su|per|in|poco|circa|vicino|lato|corsia|parch|strada|interna|testa|della|dello)\b[\s,.;-]*$",
    re.IGNORECASE,
)
CIVICO_INDIRIZZO = re.compile(r"\bCIV\.?\s*", re.IGNORECASE)


def _parola_indirizzo(parola):
    """Maiuscole/minuscole di una parola dell'indirizzo, senza toccare i civici."""
    if any(carattere.isdigit() for carattere in parola):
        return parola.upper()
    basso = parola.lower()
    basso = re.sub(r"(^|[.'\s])([a-z\u00e0-\u00ff])",
                   lambda m: m.group(1) + m.group(2).upper(), basso)
    return basso


def titolo_indirizzo(testo):
    parole = []
    for i, parola in enumerate(testo.split(' ')):
        if not parola:
            continue
        if i > 0 and parola.lower().strip(',.') in PREPOSIZIONI_MINUSCOLE:
            parole.append(parola.lower())
        else:
            parole.append(_parola_indirizzo(parola))
    return ' '.join(parole)


def pulisci_indirizzo(testo):
    """Indirizzo breve della fermata, oppure None se il dato non c'è."""
    pulito = re.sub(r"\s+", " ", (testo or '').strip())
    if not pulito or pulito.upper() in {'N/A', 'NA', 'NULL', '-'}:
        return None
    pulito = CIVICO_INDIRIZZO.sub(' ', pulito)
    # "Rotonda ..." all'inizio è il nome del luogo, non una nota: si cerca il
    # primo marcatore che non sia in testa alla stringa.
    for taglio in NOTE_INDIRIZZO.finditer(pulito):
        if taglio.start() >= 3:
            pulito = pulito[:taglio.start()]
            break
    pulito = re.sub(r"\s+", " ", pulito).strip(' ,.;-/')
    while True:
        senza_coda = CODA_INDIRIZZO.sub('', pulito).strip(' ,.;-/')
        if senza_coda == pulito:
            break
        pulito = senza_coda
    if len(pulito) < 3:
        return None
    return titolo_indirizzo(pulito)


def main():
    if len(sys.argv) < 2:
        print("Uso: python3 converti-fermate-autobus.py percorso/tper-fermate-autobus.json [out_fermate.json] [out_linee.json]")
        sys.exit(1)

    percorso_input = sys.argv[1]
    percorso_fermate = sys.argv[2] if len(sys.argv) > 2 else os.path.join('data', 'fermate.json')
    percorso_linee = sys.argv[3] if len(sys.argv) > 3 else os.path.join('data', 'linee-per-fermata.json')

    if not os.path.exists(percorso_input):
        print(f"File non trovato: {percorso_input}")
        sys.exit(1)

    with open(percorso_input, encoding='utf-8') as f:
        dati_grezzi = json.load(f)

    fermate_per_codice = {}
    linee_per_codice = {}
    scartate_zona_assente = 0

    for rec in dati_grezzi:
        codice = str(rec.get('codice'))
        zona = rec.get('codice_zona')
        if not zona:
            scartate_zona_assente += 1
            continue

        if codice not in fermate_per_codice:
            comune = to_title_it(rec.get('comune', ''))
            denom_grezza = (rec.get('denominazione') or '').rstrip('@').strip()
            denom = to_title_it(denom_grezza)
            nome = f"{comune} - {denom}" if comune and denom else (comune or denom)
            geo = rec.get('geopoint') or {}
            fermate_per_codice[codice] = {
                "id": codice,
                "nome": nome,
                "tipo": "bus",
                "zona": str(zona),
                "lat": geo.get('lat'),
                "lon": geo.get('lon'),
            }
            indirizzo = pulisci_indirizzo(rec.get('ubicazione'))
            if indirizzo:
                fermate_per_codice[codice]["indirizzo"] = indirizzo
            linee_per_codice[codice] = set()

        linea = rec.get('codice_linea')
        if linea:
            linee_per_codice[codice].add(str(linea))

    fermate_finali = list(fermate_per_codice.values()) + STAZIONI_TRENO
    fermate_finali.sort(key=lambda f: f['nome'])

    linee_finali = {codice: sorted(linee) for codice, linee in linee_per_codice.items() if linee}

    from datetime import date
    oggi = date.today().isoformat()

    out_fermate = {
        "aggiornato": oggi,
        "fonte": "Dataset ufficiale TPER (open data) convertito con converti-fermate-autobus.py; stazioni ferroviarie integrate manualmente",
        "fermate": fermate_finali,
    }
    out_linee = {
        "aggiornato": oggi,
        "fonte": "Generato dal dataset ufficiale TPER fermate-autobus (campo codice_linea)",
        "linee": linee_finali,
    }

    os.makedirs(os.path.dirname(percorso_fermate) or '.', exist_ok=True)
    os.makedirs(os.path.dirname(percorso_linee) or '.', exist_ok=True)

    with open(percorso_fermate, 'w', encoding='utf-8') as f:
        json.dump(out_fermate, f, ensure_ascii=False, indent=2)
    with open(percorso_linee, 'w', encoding='utf-8') as f:
        json.dump(out_linee, f, ensure_ascii=False, indent=2)

    print(f"Fatto. {len(fermate_finali)} fermate scritte in {percorso_fermate}")
    print(f"Linee per {len(linee_finali)} fermate scritte in {percorso_linee}")
    if scartate_zona_assente:
        print(f"({scartate_zona_assente} record scartati perché privi di zona tariffaria)")


if __name__ == '__main__':
    main()
```

## `scripts/estrai-colori-linee.py`

```python
#!/usr/bin/env python3
"""Colori ufficiali delle linee TPER per la scheda viaggio e la mappa.

Legge il file routes.txt del feed GTFS TPER e scrive data/linee-colori.json:
per ogni numero di linea il colore della linea (route_color) e quello del
testo (route_text_color), come pubblicati da TPER.

Uso:
  python3 scripts/estrai-colori-linee.py percorso/gtfs/routes.txt [data/linee-colori.json]

Il formato in uscita è volutamente minimale: l'app lo carica una volta sola e
lo usa sia per il badge della scheda viaggio sia per il colore del tracciato.
"""

import csv
import json
import os
import sys
from collections import Counter
from datetime import date


def colore(valore, predefinito):
    """Normalizza un colore GTFS in '#rrggbb' (l'app vuole il cancelletto)."""
    testo = (valore or '').strip().lstrip('#')
    if len(testo) == 3:
        testo = ''.join(carattere * 2 for carattere in testo)
    if len(testo) != 6:
        return predefinito
    try:
        int(testo, 16)
    except ValueError:
        return predefinito
    return '#' + testo.lower()


def main():
    if len(sys.argv) < 2:
        print('Uso: python3 scripts/estrai-colori-linee.py percorso/routes.txt [data/linee-colori.json]')
        sys.exit(1)
    sorgente = sys.argv[1]
    uscita = sys.argv[2] if len(sys.argv) > 2 else os.path.join('data', 'linee-colori.json')
    if not os.path.exists(sorgente):
        print('File non trovato: ' + sorgente)
        sys.exit(1)

    # Una linea può comparire su più route_id (varianti di percorso): si conta
    # quale colore ricorre di più e si tiene quello, senza inventare sfumature.
    conteggi = {}
    ordine = []
    righe = 0
    with open(sorgente, newline='', encoding='utf-8-sig') as file:
        for riga in csv.DictReader(file):
            nome = (riga.get('route_short_name') or '').strip().strip('"')
            if not nome:
                continue
            righe += 1
            sfondo = colore(riga.get('route_color'), '')
            testo = colore(riga.get('route_text_color'), '')
            if not sfondo:
                continue
            if nome not in conteggi:
                conteggi[nome] = Counter()
                ordine.append(nome)
            conteggi[nome][(sfondo, testo)] += 1

    linee = {}
    conflitti = 0
    for nome in ordine:
        scelte = conteggi[nome]
        if len(scelte) > 1:
            conflitti += 1
        (sfondo, testo), _ = scelte.most_common(1)[0]
        linee[nome] = [sfondo, testo or '#ffffff']

    dataset = {
        'aggiornato': date.today().isoformat(),
        'fonte': 'GTFS TPER routes.txt (route_color / route_text_color)',
        'linee': linee,
    }
    os.makedirs(os.path.dirname(uscita) or '.', exist_ok=True)
    with open(uscita, 'w', encoding='utf-8') as file:
        json.dump(dataset, file, ensure_ascii=False, sort_keys=True, separators=(',', ':'))
    print('Righe routes.txt: ' + str(righe))
    print('Linee con colore: ' + str(len(linee)) + ' (' + str(conflitti) + ' con più colori, tenuto il più frequente)')
    print('Scritto ' + uscita + ' · ' + str(round(os.path.getsize(uscita) / 1024, 1)) + ' KB')


if __name__ == '__main__':
    main()
```

## `scripts/preprocess-gtfs.js`

```javascript
/**
 * preprocess-gtfs.js
 *
 * Script gratuito (Node.js, nessuna dipendenza esterna) che legge il feed GTFS
 * ufficiale di TPER e genera il file "linee-per-fermata.json" usato dall'app.
 *
 * Il GTFS completo è troppo pesante per essere scaricato e processato nel
 * browser ad ogni visita: lo si elabora UNA VOLTA (o quando TPER aggiorna il
 * feed) con questo script, e si pubblica solo il JSON risultante, molto più
 * leggero.
 *
 * COME USARLO
 * 1) Scarica lo ZIP del GTFS TPER (gomma/bus) dalla pagina open data ufficiale:
 *      https://solweb.tper.it/web/tools/open-data/open-data-download.aspx
 *    Estrai lo ZIP in una cartella, ad es. ./gtfs-tper/
 *    (Dentro troverai: stops.txt, routes.txt, trips.txt, stop_times.txt, ecc.)
 *
 * 2) Esegui:
 *      node scripts/preprocess-gtfs.js ./gtfs-tper ./data/linee-per-fermata.json
 *
 * 3) Il file generato ha la struttura:
 *      { "id_fermata": ["linea1", "linea2", ...] }
 *
 * Nessuna libreria esterna richiesta: usa solo i moduli nativi di Node.js
 * (fs, path, readline), quindi non servono "npm install" né account di alcun
 * tipo. Node.js stesso è gratuito e open source (nodejs.org).
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

async function leggiCsv(filePath) {
  const righe = [];
  const stream = fs.createReadStream(filePath);
  const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });
  let intestazione = null;
  for await (const riga of rl) {
    if (riga.trim() === '') continue;
    const campi = parseCsvRiga(riga);
    if (!intestazione) {
      intestazione = campi;
      continue;
    }
    const obj = {};
    intestazione.forEach((chiave, i) => { obj[chiave.trim()] = (campi[i] || '').trim(); });
    righe.push(obj);
  }
  return righe;
}

// Parser CSV minimale (gestisce i campi tra virgolette con virgole interne)
function parseCsvRiga(riga) {
  const risultato = [];
  let corrente = '';
  let dentroVirgolette = false;
  for (let i = 0; i < riga.length; i++) {
    const c = riga[i];
    if (c === '"') {
      dentroVirgolette = !dentroVirgolette;
    } else if (c === ',' && !dentroVirgolette) {
      risultato.push(corrente);
      corrente = '';
    } else {
      corrente += c;
    }
  }
  risultato.push(corrente);
  return risultato;
}

async function main() {
  const cartellaGtfs = process.argv[2] || './gtfs-tper';
  const outputPath = process.argv[3] || './data/linee-per-fermata.json';

  const stopTimesPath = path.join(cartellaGtfs, 'stop_times.txt');
  const tripsPath = path.join(cartellaGtfs, 'trips.txt');
  const routesPath = path.join(cartellaGtfs, 'routes.txt');

  for (const p of [stopTimesPath, tripsPath, routesPath]) {
    if (!fs.existsSync(p)) {
      console.error(`File GTFS mancante: ${p}`);
      console.error('Verifica di aver estratto correttamente lo ZIP del feed TPER.');
      process.exit(1);
    }
  }

  console.log('Lettura routes.txt...');
  const routes = await leggiCsv(routesPath);
  const nomeLineaPerRouteId = new Map();
  routes.forEach(r => {
    const nome = r.route_short_name || r.route_long_name || r.route_id;
    nomeLineaPerRouteId.set(r.route_id, nome);
  });

  console.log('Lettura trips.txt...');
  const trips = await leggiCsv(tripsPath);
  const routeIdPerTripId = new Map();
  trips.forEach(t => { routeIdPerTripId.set(t.trip_id, t.route_id); });

  console.log('Lettura stop_times.txt (può richiedere qualche minuto su feed grandi)...');
  const stopTimes = await leggiCsv(stopTimesPath);

  const lineePerFermata = {};
  stopTimes.forEach(st => {
    const routeId = routeIdPerTripId.get(st.trip_id);
    const nomeLinea = nomeLineaPerRouteId.get(routeId);
    if (!nomeLinea || !st.stop_id) return;
    if (!lineePerFermata[st.stop_id]) lineePerFermata[st.stop_id] = new Set();
    lineePerFermata[st.stop_id].add(nomeLinea);
  });

  const output = {};
  Object.keys(lineePerFermata).forEach(id => {
    output[id] = Array.from(lineePerFermata[id]).sort();
  });

  fs.writeFileSync(outputPath, JSON.stringify({
    aggiornato: new Date().toISOString().slice(0, 10),
    fonte: 'Generato da feed GTFS TPER ufficiale tramite scripts/preprocess-gtfs.js',
    linee: output
  }, null, 2));

  console.log(`Fatto. Scritte ${Object.keys(output).length} fermate in ${outputPath}`);
}

main().catch(err => {
  console.error('Errore durante il preprocessing:', err);
  process.exit(1);
});
```

## `scripts/preprocess-orari.js`

```javascript
#!/usr/bin/env node
/**
 * preprocess-orari.js
 *
 * Converte il GTFS ufficiale TPER (rete bus Bologna, file "gommagtfsbo")
 * nel dataset compatto usato dall'app per calcolare i percorsi:
 *
 *   data/orari.json
 *
 * USO
 *   node scripts/preprocess-orari.js percorso/della/cartella-gtfs data/orari.json
 *
 * La cartella deve contenere i file estratti dallo zip GTFS:
 * stops.txt, routes.txt, trips.txt, stop_times.txt, calendar.txt, calendar_dates.txt
 *
 * Il dataset prodotto contiene solo ciò che serve al calcolo:
 *  - indice delle fermate (stessi codici di data/fermate.json)
 *  - linee (numero e tipo)
 *  - servizi (maschera giorni + validità)
 *  - eccezioni di calendario (aggiunte/rimozioni per data)
 *  - corse come sequenza di fermate e orari, con tempi in secondi dalla mezzanotte
 *
 * Nessuna dipendenza esterna: solo Node.js.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function leggiCsv(percorso) {
  const testo = fs.readFileSync(percorso, 'utf8').replace(/^\uFEFF/, '');
  const righe = [];
  let campo = '';
  let riga = [];
  let traVirgolette = false;
  for (let i = 0; i < testo.length; i += 1) {
    const c = testo[i];
    if (traVirgolette) {
      if (c === '"') {
        if (testo[i + 1] === '"') { campo += '"'; i += 1; }
        else traVirgolette = false;
      } else campo += c;
    } else if (c === '"') traVirgolette = true;
    else if (c === ',') { riga.push(campo); campo = ''; }
    else if (c === '\n') { riga.push(campo); righe.push(riga); riga = []; campo = ''; }
    else if (c !== '\r') campo += c;
  }
  if (campo.length || riga.length) { riga.push(campo); righe.push(riga); }
  const intestazioni = righe.shift();
  return righe
    .filter((r) => r.length === intestazioni.length && r.some((v) => v !== ''))
    .map((r) => {
      const oggetto = {};
      intestazioni.forEach((nome, indice) => { oggetto[nome.trim()] = r[indice]; });
      return oggetto;
    });
}

function secondi(orario) {
  const parti = orario.split(':');
  return parseInt(parti[0], 10) * 3600 + parseInt(parti[1], 10) * 60 + parseInt(parti[2] || '0', 10);
}

function maschera(riga) {
  const giorni = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  let valore = 0;
  giorni.forEach((giorno, indice) => {
    if (riga[giorno] === '1') valore |= 1 << indice; // 0 = lunedì … 6 = domenica
  });
  return valore;
}

/* --- Geometria delle linee (shapes.txt) ------------------------------- */

// Semplificazione Douglas-Peucker in metri: toglie i punti che non cambiano
// la forma del tracciato oltre la tolleranza, alleggerendo il file.
function semplifica(punti, tolleranzaMetri) {
  if (punti.length < 3) return punti;
  const lat0 = punti[0][0];
  const mLat = 111320;
  const mLon = 111320 * Math.cos((lat0 * Math.PI) / 180);
  const xy = punti.map((p) => [p[1] * mLon, p[0] * mLat]);
  const tenere = new Uint8Array(punti.length);
  tenere[0] = 1;
  tenere[punti.length - 1] = 1;

  const pila = [[0, punti.length - 1]];
  const tolleranza2 = tolleranzaMetri * tolleranzaMetri;
  while (pila.length) {
    const [inizio, fine] = pila.pop();
    const [x1, y1] = xy[inizio];
    const [x2, y2] = xy[fine];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lunghezza2 = dx * dx + dy * dy;
    let massimo = 0;
    let indice = -1;
    for (let i = inizio + 1; i < fine; i += 1) {
      const [x, y] = xy[i];
      let distanza2;
      if (lunghezza2 === 0) {
        distanza2 = (x - x1) * (x - x1) + (y - y1) * (y - y1);
      } else {
        const t = ((x - x1) * dx + (y - y1) * dy) / lunghezza2;
        const px = x1 + t * dx;
        const py = y1 + t * dy;
        distanza2 = (x - px) * (x - px) + (y - py) * (y - py);
      }
      if (distanza2 > massimo) { massimo = distanza2; indice = i; }
    }
    if (massimo > tolleranza2 && indice > 0) {
      tenere[indice] = 1;
      pila.push([inizio, indice], [indice, fine]);
    }
  }

  const risultato = [];
  for (let i = 0; i < punti.length; i += 1) if (tenere[i]) risultato.push(punti[i]);
  return risultato;
}

// Polilinea codificata (formato Google, precisione 1e5): stringa compatta
// invece di migliaia di coppie [lon, lat].
function polilinea(punti) {
  let uscita = '';
  let latPrec = 0;
  let lonPrec = 0;
  const fattore = 1e5;
  const coppia = (valore) => {
    let v = valore < 0 ? ~(valore << 1) : valore << 1;
    let testo = '';
    while (v >= 0x20) {
      testo += String.fromCharCode((0x20 | (v & 0x1f)) + 63);
      v >>= 5;
    }
    return testo + String.fromCharCode(v + 63);
  };
  punti.forEach((punto) => {
    const lat = Math.round(punto[0] * fattore);
    const lon = Math.round(punto[1] * fattore);
    uscita += coppia(lat - latPrec) + coppia(lon - lonPrec);
    latPrec = lat;
    lonPrec = lon;
  });
  return uscita;
}

// Posizioni delle fermate lungo la forma, monotone e scelte sul segmento più
// vicino (non solo sul vertice). La vecchia ricerca "solo in avanti" faceva
// finire molte fermate di una linea ad anello sullo stesso vertice, anche a
// chilometri di distanza. Il DP impone l'ordine e, per le fermate ripetute,
// un secondo passaggio sempre più avanti.
function posizioniMonotone(punti, indici, elencoFermate, coordFermate) {
  const n = punti.length;
  const m = indici.length;
  if (n < 2 || m < 1) return [];

  function distanzaSegmento(coord, a, b) {
    const coseno = Math.cos((coord[0] * Math.PI) / 180);
    const ax = a[1] * coseno;
    const ay = a[0];
    const dx = b[1] * coseno - ax;
    const dy = b[0] - ay;
    const l2 = dx * dx + dy * dy;
    let t = l2 ? ((coord[1] * coseno - ax) * dx + (coord[0] - ay) * dy) / l2 : 0;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(ax + t * dx - coord[1] * coseno, ay + t * dy - coord[0]);
  }

  const costi = indici.map((indiceFermata) => {
    const c = coordFermate.get(elencoFermate[indiceFermata]);
    const riga = new Float64Array(n).fill(Infinity);
    if (!c) return riga;
    for (let j = 0; j < n; j += 1) {
      let minima = Infinity;
      if (j > 0) minima = Math.min(minima, distanzaSegmento(c, punti[j - 1], punti[j]));
      if (j < n - 1) minima = Math.min(minima, distanzaSegmento(c, punti[j], punti[j + 1]));
      riga[j] = minima;
    }
    return riga;
  });

  let precedente = Float64Array.from(costi[0]);
  const scelte = [new Int32Array(n)];
  for (let i = 1; i < m; i += 1) {
    const corrente = new Float64Array(n);
    const arg = new Int32Array(n);
    let minimo = Infinity;
    let indiceMinimo = 0;
    for (let j = 0; j < n; j += 1) {
      if (precedente[j] < minimo) { minimo = precedente[j]; indiceMinimo = j; }
      corrente[j] = costi[i][j] + minimo;
      arg[j] = indiceMinimo;
    }
    scelte.push(arg);
    precedente = corrente;
  }

  let fine = 0;
  for (let j = 1; j < n; j += 1) if (precedente[j] < precedente[fine]) fine = j;
  const posizioni = new Array(m);
  let j = fine;
  for (let i = m - 1; i >= 0; i -= 1) {
    posizioni[i] = j;
    if (i > 0) j = scelte[i][j];
  }

  const ultima = new Map();
  for (let i = 0; i < m; i += 1) {
    const id = elencoFermate[indici[i]];
    let minimo = i > 0 ? posizioni[i - 1] : 0;
    if (ultima.has(id)) minimo = Math.max(minimo, ultima.get(id) + 1);
    if (posizioni[i] < minimo) {
      let migliore = -1;
      let distanzaMinima = Infinity;
      for (let k = minimo; k < n; k += 1) {
        if (costi[i][k] < distanzaMinima) { distanzaMinima = costi[i][k]; migliore = k; }
      }
      posizioni[i] = migliore >= 0 ? migliore : n - 1;
    }
    ultima.set(id, posizioni[i]);
  }
  return posizioni;
}

function leggiForme(file) {
  if (!fs.existsSync(file)) return null;
  const forme = new Map();
  leggiCsv(file).forEach((riga) => {
    const lat = parseFloat(riga.shape_pt_lat);
    const lon = parseFloat(riga.shape_pt_lon);
    if (!isFinite(lat) || !isFinite(lon)) return;
    if (!forme.has(riga.shape_id)) forme.set(riga.shape_id, []);
    forme.get(riga.shape_id).push({ ordine: parseInt(riga.shape_pt_sequence, 10) || 0, punto: [lat, lon] });
  });
  const punti = new Map();
  forme.forEach((elenco, id) => {
    elenco.sort((a, b) => a.ordine - b.ordine);
    const puliti = [];
    elenco.forEach((voce) => {
      const ultimo = puliti[puliti.length - 1];
      if (!ultimo || ultimo[0] !== voce.punto[0] || ultimo[1] !== voce.punto[1]) puliti.push(voce.punto);
    });
    if (puliti.length >= 2) punti.set(id, puliti);
  });
  return punti;
}

function main() {
  const cartella = process.argv[2];
  const uscita = process.argv[3] || path.join('data', 'orari.json');
  if (!cartella) {
    console.error('Uso: node scripts/preprocess-orari.js cartella-gtfs [data/orari.json]');
    process.exit(1);
  }

  const file = (nome) => path.join(cartella, nome);
  const fermate = leggiCsv(file('stops.txt'));
  const linee = leggiCsv(file('routes.txt'));
  const corse = leggiCsv(file('trips.txt'));
  const passaggi = leggiCsv(file('stop_times.txt'));
  const calendario = leggiCsv(file('calendar.txt'));
  const eccezioni = leggiCsv(file('calendar_dates.txt'));
  const formeGrezze = leggiForme(file('shapes.txt'));

  const indiceFermata = new Map();
  const elencoFermate = [];
  const coordFermate = new Map();
  fermate.forEach((f) => {
    indiceFermata.set(f.stop_id, elencoFermate.length);
    elencoFermate.push(f.stop_id);
    coordFermate.set(f.stop_id, [parseFloat(f.stop_lat), parseFloat(f.stop_lon)]);
  });

  const indiceLinea = new Map();
  const elencoLinee = [];
  linee.forEach((l) => {
    indiceLinea.set(l.route_id, elencoLinee.length);
    elencoLinee.push([l.route_short_name || l.route_long_name || l.route_id, parseInt(l.route_type, 10) || 3]);
  });

  const indiceServizio = new Map();
  const elencoServizi = [];
  calendario.forEach((s) => {
    indiceServizio.set(s.service_id, elencoServizi.length);
    elencoServizi.push([maschera(s), parseInt(s.start_date, 10), parseInt(s.end_date, 10)]);
  });

  const mappaEccezioni = {};
  eccezioni.forEach((e) => {
    const data = e.date;
    if (!mappaEccezioni[data]) mappaEccezioni[data] = { a: [], r: [] };
    const indice = indiceServizio.get(e.service_id);
    if (indice === undefined) return;
    if (e.exception_type === '1') mappaEccezioni[data].a.push(indice);
    else mappaEccezioni[data].r.push(indice);
  });

  // Raggruppa i passaggi per corsa mantenendo l'ordine di stop_sequence.
  const perCorsa = new Map();
  passaggi.forEach((p) => {
    if (!perCorsa.has(p.trip_id)) perCorsa.set(p.trip_id, []);
    perCorsa.get(p.trip_id).push(p);
  });

  const elencoCorse = [];
  const idForme = [];              // indice forma -> shape_id
  const indiceForme = new Map();   // shape_id -> indice forma
  const formaPerCorsa = [];        // stessa lunghezza di elencoCorse
  const sequenzaForme = [];        // per forma: fermate della prima corsa che la usa
  let connessioni = 0;
  let scartate = 0;

  corse.forEach((corsa) => {
    const sequenza = perCorsa.get(corsa.trip_id);
    if (!sequenza || sequenza.length < 2) { scartate += 1; return; }
    const linea = indiceLinea.get(corsa.route_id);
    const servizio = indiceServizio.get(corsa.service_id);
    if (linea === undefined || servizio === undefined) { scartate += 1; return; }

    sequenza.sort((a, b) => parseInt(a.stop_sequence, 10) - parseInt(b.stop_sequence, 10));
    const fermateCorsa = [];
    const orariCorsa = [];
    sequenza.forEach((passaggio) => {
      const indice = indiceFermata.get(passaggio.stop_id);
      if (indice === undefined) return;
      fermateCorsa.push(indice);
      orariCorsa.push(secondi(passaggio.departure_time || passaggio.arrival_time));
    });
    if (fermateCorsa.length < 2) { scartate += 1; return; }

    connessioni += fermateCorsa.length - 1;
    // [linea, servizio, fermata0, tempo0, deltaFermata1, deltaTempo1, …]
    const voce = [linea, servizio, fermateCorsa[0], orariCorsa[0]];
    for (let i = 1; i < fermateCorsa.length; i += 1) {
      voce.push(fermateCorsa[i] - fermateCorsa[i - 1]);
      voce.push(orariCorsa[i] - orariCorsa[i - 1]);
    }
    elencoCorse.push(voce);

    let forma = -1;
    if (formeGrezze && corsa.shape_id && formeGrezze.has(corsa.shape_id)) {
      if (!indiceForme.has(corsa.shape_id)) {
        indiceForme.set(corsa.shape_id, idForme.length);
        idForme.push(corsa.shape_id);
        sequenzaForme.push(fermateCorsa);
      }
      forma = indiceForme.get(corsa.shape_id);
    }
    formaPerCorsa.push(forma);
  });

  const oggi = new Date();
  const dataset = {
    aggiornato: oggi.toISOString().slice(0, 10),
    fermate: elencoFermate,
    linee: elencoLinee,
    servizi: elencoServizi,
    eccezioni: mappaEccezioni,
    corse: elencoCorse
  };

  fs.mkdirSync(path.dirname(uscita), { recursive: true });
  fs.writeFileSync(uscita, JSON.stringify(dataset));

  // Tracciati: geometria reale di ogni linea, allineata alle corse di orari.json.
  let tracciati = null;
  if (formeGrezze) {
    const ordine = [];
    const rimappa = new Map();
    let puntiGrezzi = 0;
    for (let i = 0; i < idForme.length; i += 1) {
      const grezza = formeGrezze.get(idForme[i]);
      puntiGrezzi += grezza.length;
      rimappa.set(i, ordine.length);
      // 2 m: le shapes TPER hanno già un punto ogni ~16 m, una tolleranza più
      // alta taglierebbe le curve e la linea sembrerebbe spezzata.
      ordine.push(semplifica(grezza, 2));
    }
    // Per ogni forma: la fermata (indice in orari.fermate) e il punto della
    // forma che le corrisponde. È così che il browser sa dove tagliare il
    // tracciato senza proiezioni approssimate.
    const posizioni = [];
    for (let i = 0; i < idForme.length; i += 1) {
      const sequenza = sequenzaForme[i] || [];
      const scelte = posizioniMonotone(ordine[i], sequenza, elencoFermate, coordFermate);
      const vettore = [];
      sequenza.forEach((indiceFermata, k) => {
        if (scelte[k] === undefined) return;
        vettore.push(indiceFermata, scelte[k]);
      });
      posizioni.push(vettore);
    }

    tracciati = {
      aggiornato: oggi.toISOString().slice(0, 10),
      forme: ordine.map((punti) => polilinea(punti)),
      corse: formaPerCorsa.map((indice) => (indice >= 0 ? rimappa.get(indice) : -1)),
      posizioni: posizioni
    };
    const uscitaTracciati = path.join(path.dirname(uscita), 'tracciati.json');
    fs.writeFileSync(uscitaTracciati, JSON.stringify(tracciati));
    fs.writeFileSync(uscitaTracciati + '.gz', zlib.gzipSync(fs.readFileSync(uscitaTracciati), { level: 9 }));
    const puntiTenuti = ordine.reduce((somma, punti) => somma + punti.length, 0);
    console.log('  tracciati  ' + tracciati.forme.length + ' linee · ' +
      puntiTenuti + '/' + puntiGrezzi + ' punti · ' + uscitaTracciati);
  }

  const dimensione = fs.statSync(uscita).size;
  console.log('Fatto.');
  console.log('  fermate    ' + elencoFermate.length);
  console.log('  linee      ' + elencoLinee.length);
  console.log('  corse      ' + elencoCorse.length + (scartate ? ' (' + scartate + ' scartate)' : ''));
  console.log('  connessioni ' + connessioni);
  console.log('  file       ' + uscita + ' · ' + (dimensione / 1024 / 1024).toFixed(2) + ' MB');
}

main();
```

## `scripts/ricostruisci-tracciati.js`

```javascript
#!/usr/bin/env node
/**
 * ricostruisci-tracciati.js
 *
 * Ripara le geometrie di data/tracciati.json senza rigenerare gli orari:
 *
 *  1. Ricalcola la tabella fermata -> vertice di ogni forma con una proiezione
 *     sul segmento (non sul solo vertice) e un percorso monotono. La vecchia
 *     proiezione "solo in avanti" sbagliava le linee ad anello: molte fermate
 *     finivano sullo stesso vertice, anche a chilometri di distanza.
 *  2. Sostituisce le forme ferroviarie (5-8 punti nel GTFS nazionale) con il
 *     percorso reale sulla rete ferroviaria OpenStreetMap, così il treno resta
 *     sui binari anche tra due stazioni.
 *
 * USO
 *   node scripts/ricostruisci-tracciati.js [--osm file.json] [--scrivi]
 *
 * Senza --osm scarica la rete ferroviaria da Overpass e la mette in
 * .tmp-binari/binari.json (solo per la rigenerazione, non a runtime).
 * Senza --scrivi mostra solo le verifiche.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const RADICE = path.join(__dirname, '..');
const FILE_ORARI = path.join(RADICE, 'data', 'orari.json');
const FILE_TRACCIATI = path.join(RADICE, 'data', 'tracciati.json');
const FILE_FERMATE = path.join(RADICE, 'data', 'fermate.json');
const FILE_OSM = path.join(RADICE, '.tmp-binari', 'binari.json');
// Più server in ordine di affidabilità osservata: il primo è quello che ha
// risposto quando gli altri erano in sovraccarico.
const SERVER_OVERPASS = [
  'https://overpass.openstreetmap.fr/api/interpreter',
  'https://overpass-api.de/api/interpreter',
  'https://overpass.osm.ch/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter'
];
const URL_OVERPASS = SERVER_OVERPASS[0];
const UA = 'MuoviBologna/1.0 (ricostruzione geometrie)';

const args = process.argv.slice(2);
const scrivi = args.includes('--scrivi');
const indiceOsm = args.indexOf('--osm');
const osmPath = indiceOsm >= 0 && args[indiceOsm + 1] ? args[indiceOsm + 1] : FILE_OSM;

function leggiJSON(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function distanza(a, b) {
  const lat = ((a[1] + b[1]) / 2) * (Math.PI / 180);
  return Math.hypot((a[0] - b[0]) * 111320 * Math.cos(lat), (a[1] - b[1]) * 111320);
}

function polilinea(punti) {
  let uscita = '';
  let latPrec = 0;
  let lonPrec = 0;
  const coppia = (valore) => {
    let v = valore < 0 ? ~(valore << 1) : valore << 1;
    let testo = '';
    while (v >= 0x20) {
      testo += String.fromCharCode((0x20 | (v & 0x1f)) + 63);
      v >>= 5;
    }
    return testo + String.fromCharCode(v + 63);
  };
  punti.forEach((punto) => {
    const lat = Math.round(punto[1] * 1e5);
    const lon = Math.round(punto[0] * 1e5);
    uscita += coppia(lat - latPrec) + coppia(lon - lonPrec);
    latPrec = lat;
    lonPrec = lon;
  });
  return uscita;
}

function decodifica(testo) {
  const punti = [];
  let indice = 0;
  let lat = 0;
  let lon = 0;
  const numero = () => {
    let risultato = 0;
    let shift = 0;
    let byte;
    do {
      byte = testo.charCodeAt(indice++) - 63;
      risultato |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    return (risultato & 1) ? ~(risultato >> 1) : (risultato >> 1);
  };
  while (indice < testo.length) {
    lat += numero();
    lon += numero();
    punti.push([lon / 1e5, lat / 1e5]);
  }
  return punti;
}

/**
 * Per ogni fermata sceglie un vertice della polilinea, in ordine crescente.
 * Il costo è la distanza dal segmento più vicino; il DP impone la monotonia.
 * Le fermate ripetute (anelli e ritorni) vengono spostate in avanti, così il
 * secondo passaggio non finisce sullo stesso vertice del primo.
 */
function posizioniMonotone(punti, ids, coordinate) {
  const n = punti.length;
  const m = ids.length;
  if (n < 2 || m < 1) return [];

  const costi = ids.map((id) => {
    const c = coordinate.get(id);
    const riga = new Float64Array(n).fill(Infinity);
    if (!c) return riga;
    for (let j = 0; j < n; j += 1) riga[j] = distanza(c, punti[j]);
    return riga;
  });

  let precedente = Float64Array.from(costi[0]);
  const scelte = [new Int32Array(n)];
  for (let i = 1; i < m; i += 1) {
    const corrente = new Float64Array(n);
    const arg = new Int32Array(n);
    let minimo = Infinity;
    let indiceMinimo = 0;
    for (let j = 0; j < n; j += 1) {
      if (precedente[j] < minimo) { minimo = precedente[j]; indiceMinimo = j; }
      corrente[j] = costi[i][j] + minimo;
      arg[j] = indiceMinimo;
    }
    scelte.push(arg);
    precedente = corrente;
  }

  let fine = 0;
  for (let j = 1; j < n; j += 1) if (precedente[j] < precedente[fine]) fine = j;
  const posizioni = new Array(m);
  let j = fine;
  for (let i = m - 1; i >= 0; i -= 1) {
    posizioni[i] = j;
    if (i > 0) j = scelte[i][j];
  }

  // Fermate ripetute: il secondo passaggio deve stare più avanti del primo.
  const ultimaOccorrenza = new Map();
  for (let i = 0; i < m; i += 1) {
    const id = ids[i];
    let minimo = i > 0 ? posizioni[i - 1] : 0;
    if (ultimaOccorrenza.has(id)) minimo = Math.max(minimo, ultimaOccorrenza.get(id) + 1);
    if (posizioni[i] < minimo) {
      let migliore = -1;
      let distanzaMinima = Infinity;
      for (let k = minimo; k < n; k += 1) {
        if (costi[i][k] < distanzaMinima) { distanzaMinima = costi[i][k]; migliore = k; }
      }
      posizioni[i] = migliore >= 0 ? migliore : n - 1;
    }
    ultimaOccorrenza.set(id, posizioni[i]);
  }

  return posizioni;
}

/**
 * Inserisce nella polilinea il punto di proiezione di ogni fermata. Senza,
 * una fermata a metà di un segmento lungo resta a centinaia di metri dal
 * vertice scelto e la tratta disegnata parte dal punto sbagliato.
 */
function inserisciProiezioni(punti, ids, posizioni, coordinate) {
  const n = punti.length;
  const proiezioni = [];

  function proietta(c, a, b) {
    const coseno = Math.cos((c[1] * Math.PI) / 180);
    const ax = a[0] * coseno;
    const ay = a[1];
    const dx = b[0] * coseno - ax;
    const dy = b[1] - ay;
    const lunghezza2 = dx * dx + dy * dy;
    let t = lunghezza2 ? ((c[0] * coseno - ax) * dx + (c[1] - ay) * dy) / lunghezza2 : 0;
    t = Math.max(0, Math.min(1, t));
    const punto = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
    return { distanza: distanza(c, punto), punto: punto, t: t };
  }

  for (let i = 0; i < ids.length; i += 1) {
    const c = coordinate.get(ids[i]);
    if (!c) { proiezioni.push(null); continue; }
    const vertice = posizioni[i];
    let migliore = null;
    [vertice - 1, vertice].forEach((s) => {
      if (s < 0 || s >= n - 1) return;
      const p = proietta(c, punti[s], punti[s + 1]);
      if (!migliore || p.distanza < migliore.distanza) migliore = Object.assign({ segmento: s }, p);
    });
    // Se il vertice scelto è su un ramo sbagliato, si cerca su tutta la linea.
    if (!migliore || migliore.distanza > 120) {
      for (let s = 0; s < n - 1; s += 1) {
        const p = proietta(c, punti[s], punti[s + 1]);
        if (!migliore || p.distanza < migliore.distanza) migliore = Object.assign({ segmento: s }, p);
      }
    }
    proiezioni.push(migliore);
  }

  const perSegmento = new Map();
  proiezioni.forEach((p, i) => {
    if (!p) return;
    if (!perSegmento.has(p.segmento)) perSegmento.set(p.segmento, []);
    perSegmento.get(p.segmento).push({ i: i, p: p });
  });

  const nuove = [];
  const indiceVertice = new Array(n);
  const daRimappare = [];
  for (let v = 0; v < n; v += 1) {
    indiceVertice[v] = nuove.length;
    nuove.push(punti[v]);
    if (v >= n - 1) continue;
    const elenco = (perSegmento.get(v) || []).sort((a, b) => a.p.t - b.p.t);
    elenco.forEach((voce) => {
      if (voce.p.t <= 0.001) { voce.p.indice = indiceVertice[v]; return; }
      if (voce.p.t >= 0.999) { daRimappare.push(voce); return; }
      const ultimo = nuove[nuove.length - 1];
      if (ultimo && distanza(ultimo, voce.p.punto) < 0.5) {
        voce.p.indice = nuove.length - 1;
        return;
      }
      voce.p.indice = nuove.length;
      nuove.push(voce.p.punto);
    });
  }
  daRimappare.forEach((voce) => { voce.p.indice = indiceVertice[voce.p.segmento + 1]; });

  const risultato = proiezioni.map((p, i) => (p && p.indice != null ? p.indice : posizioni[i]));
  // Difesa: le posizioni devono restare in ordine crescente.
  for (let i = 1; i < risultato.length; i += 1) {
    if (risultato[i] >= risultato[i - 1]) continue;
    const coordinata = coordinate.get(ids[i]);
    // Fermata senza coordinate (o tabella riferita a un indice mancante): non
    // c'è niente da riallineare, si tiene la posizione calcolata.
    if (!coordinata) continue;
    let migliore = risultato[i - 1];
    let minima = Infinity;
    for (let k = risultato[i - 1]; k < nuove.length; k += 1) {
      const d = distanza(coordinata, nuove[k]);
      if (d < minima) { minima = d; migliore = k; }
    }
    risultato[i] = migliore;
  }
  return { punti: nuove, posizioni: risultato };
}

/* --- Rete ferroviaria OSM ------------------------------------------- */

// Overpass è un servizio pubblico e a volte risponde 502 o va in timeout: in
// pipeline si prova più di un server, con attese crescenti, prima di arrendersi.
async function scaricaOsm() {
  if (fs.existsSync(osmPath)) return leggiJSON(osmPath);
  fs.mkdirSync(path.dirname(osmPath), { recursive: true });
  const query = '[out:json][timeout:180];way["railway"="rail"](44.28,10.95,44.56,11.82);out geom;';
  console.log('Scarico la rete ferroviaria da OpenStreetMap…');
  let ultimo = null;
  for (let giro = 0; giro < SERVER_OVERPASS.length; giro += 1) {
    const server = SERVER_OVERPASS[giro];
    try {
      const risposta = await fetch(server + '?data=' + encodeURIComponent(query), {
        headers: { 'User-Agent': UA },
        signal: AbortSignal.timeout(200000)
      });
      if (!risposta.ok) throw new Error('HTTP ' + risposta.status);
      const testo = await risposta.text();
      const dati = JSON.parse(testo);
      fs.writeFileSync(osmPath, testo);
      return dati;
    } catch (errore) {
      ultimo = errore;
      console.log('  ' + new URL(server).host + ' non disponibile (' + errore.message + ')' +
        (giro + 1 < SERVER_OVERPASS.length ? ', provo un altro server' : ''));
      if (giro + 1 < SERVER_OVERPASS.length) {
        await new Promise((risolvi) => setTimeout(risolvi, 5000 * (giro + 1)));
      }
    }
  }
  throw new Error('nessun server Overpass disponibile (' + (ultimo && ultimo.message) +
    '): riprova più tardi o passa --osm con un estratto della rete ferroviaria');
}

function costruisciGrafo(osm) {
  const nodi = new Map();
  const grafo = new Map();
  const archi = new Set();
  const chiaveArco = (a, b) => (a < b ? a + '|' + b : b + '|' + a);

  function arco(a, b, peso) {
    if (!grafo.has(a)) grafo.set(a, []);
    if (!grafo.has(b)) grafo.set(b, []);
    grafo.get(a).push([b, peso]);
    grafo.get(b).push([a, peso]);
  }

  osm.elements.forEach((way) => {
    if (!way.geometry || !way.nodes || way.nodes.length !== way.geometry.length) return;
    way.geometry.forEach((p, i) => nodi.set(way.nodes[i], [p.lon, p.lat]));
    for (let i = 1; i < way.nodes.length; i += 1) {
      const a = way.nodes[i - 1];
      const b = way.nodes[i];
      if (a === b) continue;
      const chiave = chiaveArco(a, b);
      if (archi.has(chiave)) continue;
      archi.add(chiave);
      arco(a, b, distanza(nodi.get(a), nodi.get(b)));
    }
  });

  // Binari paralleli e scambi: collega nodi vicini di way diverse. Senza
  // questi ponti le due direzioni restano componenti separate e il percorso
  // non esiste.
  const lato = 0.00015; // ~15 m
  const griglia = new Map();
  nodi.forEach((p, id) => {
    const chiave = Math.floor(p[0] / lato) + '|' + Math.floor(p[1] / lato);
    if (!griglia.has(chiave)) griglia.set(chiave, []);
    griglia.get(chiave).push(id);
  });
  nodi.forEach((p, id) => {
    const cx = Math.floor(p[0] / lato);
    const cy = Math.floor(p[1] / lato);
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        const elenco = griglia.get((cx + dx) + '|' + (cy + dy));
        if (!elenco) continue;
        elenco.forEach((altro) => {
          if (altro === id) return;
          const chiave = chiaveArco(id, altro);
          if (archi.has(chiave)) return;
          const d = distanza(p, nodi.get(altro));
          if (d > 0 && d <= 15) { archi.add(chiave); arco(id, altro, d); }
        });
      }
    }
  });

  return { nodi, grafo };
}

function nodoVicino(rete, coord) {
  let migliore = null;
  let minima = Infinity;
  rete.nodi.forEach((p, id) => {
    const d = distanza(coord, p);
    if (d < minima) { minima = d; migliore = id; }
  });
  return { id: migliore, metri: minima };
}

function dijkstra(grafo, da, a) {
  const dist = new Map([[da, 0]]);
  const prev = new Map();
  const visitati = new Set();
  const coda = [[0, da]];
  while (coda.length) {
    coda.sort((x, y) => x[0] - y[0]);
    const [d, id] = coda.shift();
    if (visitati.has(id)) continue;
    visitati.add(id);
    if (id === a) break;
    (grafo.get(id) || []).forEach(([v, peso]) => {
      if (visitati.has(v)) return;
      const nd = d + peso;
      if (nd < (dist.get(v) === undefined ? Infinity : dist.get(v))) {
        dist.set(v, nd);
        prev.set(v, id);
        coda.push([nd, v]);
      }
    });
  }
  if (!dist.has(a)) return null;
  const percorso = [];
  let id = a;
  while (id !== undefined) {
    percorso.push(id);
    id = prev.get(id);
  }
  percorso.reverse();
  return { metri: dist.get(a), percorso: percorso };
}

// P2 — forme degeneri: un tracciato più lungo di cinque volte la distanza tra i
// suoi estremi, o un treno con un salto di oltre 300 m tra due punti, non è una
// geometria utile. Scartandola, l'app disegna la retta tratteggiata come già fa
// per le forme mancanti: meglio nessuna linea che una linea sbagliata.
const FORMA_RAPPORTO_MAX = 5;
const SALTO_TRENO_MAX = 300;
// Se una fermata della corsa resta oltre questa distanza dal punto del tracciato
// che dovrebbe rappresentarla, la forma non copre quella corsa: diventa
// assente e la mappa disegna la retta tratteggiata, come per le forme mancanti.
const SCARTO_FERMATA_MAX = 300;

function formaPlausibile(punti, treno) {
  if (!Array.isArray(punti) || punti.length < 2) return false;
  let lunghezza = 0;
  for (let i = 1; i < punti.length; i += 1) {
    const d = distanza(punti[i - 1], punti[i]);
    if (treno && d > SALTO_TRENO_MAX) return false;
    lunghezza += d;
  }
  const aria = distanza(punti[0], punti[punti.length - 1]);
  return !(aria > 50 && lunghezza / aria > FORMA_RAPPORTO_MAX);
}

function percorsoStazioni(rete, ids, coordinate) {
  const punti = [];
  const snap = [];
  for (let i = 0; i < ids.length; i += 1) {
    const c = coordinate.get(ids[i]);
    if (!c) return null;
    snap.push(nodoVicino(rete, c));
  }
  for (let i = 1; i < ids.length; i += 1) {
    if (!snap[i - 1].id || !snap[i].id) return null;
    const esito = dijkstra(rete.grafo, snap[i - 1].id, snap[i].id);
    if (!esito) return null;
    const pezzo = esito.percorso.map((id) => rete.nodi.get(id));
    if (punti.length) pezzo.shift();
    pezzo.forEach((p) => punti.push(p));
  }
  return { punti, snap };
}

/* --- Riparazione ---------------------------------------------------- */

async function main() {
  const orari = leggiJSON(FILE_ORARI);
  const tracciati = leggiJSON(FILE_TRACCIATI);
  const fermate = leggiJSON(FILE_FERMATE).fermate;
  const coordinate = new Map(fermate.map((f) => [f.id, [f.lon, f.lat]]));

  const osm = await scaricaOsm();
  const rete = costruisciGrafo(osm);
  console.log('rete OSM: ' + rete.nodi.size + ' nodi');

  const formeTreno = new Set();
  orari.corse.forEach((corsa, indice) => {
    const forma = tracciati.corse[indice];
    if (forma >= 0 && orari.linee[corsa[0]] && orari.linee[corsa[0]][1] === 2) formeTreno.add(forma);
  });

  let formeCambiate = 0;
  let fermateSistemate = 0;
  let formeScartate = 0;
  const formeLontane = [];
  const errori = [];
  const dettagli = [];

  for (let k = 0; k < tracciati.forme.length; k += 1) {
    const vecchiaTab = tracciati.posizioni[k] || [];
    const ids = [];
    for (let q = 0; q < vecchiaTab.length; q += 2) ids.push(orari.fermate[vecchiaTab[q]]);
    let punti = decodifica(tracciati.forme[k]);

    const treno = formeTreno.has(k);
    // Le forme ferroviarie del GTFS nazionale sono volutamente rade (pochi punti
    // e salti di chilometri): qui si scartano solo quelle dei bus, mentre per i
    // treni si passa alla ricostruzione sul binario qui sotto. Scartandole prima
    // restavano senza geometria e la mappa non disegnava la tratta.
    if (!treno && !formaPlausibile(punti, false)) {
      tracciati.forme[k] = '';
      tracciati.posizioni[k] = [];
      formeScartate += 1;
      continue;
    }

    if (treno && ids.length >= 2) {
      const esito = percorsoStazioni(rete, ids, coordinate);
      if (!esito || esito.punti.length < 2) {
        errori.push('forma treno ' + k + ': nessun percorso ferroviario per ' + ids.join('→'));
        tracciati.posizioni[k] = vecchiaTab;
        continue;
      }
      // Le stazioni devono restare vicine al binario: se una snap è finita su
      // una linea sbagliata il percorso non serve.
      const lontane = esito.snap.filter((s) => s.metri > 400);
      if (lontane.length) {
        errori.push('forma treno ' + k + ': stazione lontana ' + Math.round(Math.max(...lontane.map((s) => s.metri))) + ' m');
      }
      punti = esito.punti;
      tracciati.forme[k] = polilinea(punti);
      formeCambiate += 1;
      let massimoSalto = 0;
      let lunghezza = 0;
      let doveSalto = null;
      for (let i = 1; i < punti.length; i += 1) {
        const d = distanza(punti[i - 1], punti[i]);
        lunghezza += d;
        if (d > massimoSalto) {
          massimoSalto = d;
          doveSalto = [punti[i - 1], punti[i]];
        }
      }
      const scartoFermate = Math.max(...ids.map((id) => {
        const c = coordinate.get(id);
        return Math.min(...punti.map((p) => distanza(c, p)));
      }));
      dettagli.push({
        forma: k,
        fermate: ids.length,
        punti: punti.length,
        km: +(lunghezza / 1000).toFixed(2),
        salto: Math.round(massimoSalto),
        doveSalto: doveSalto,
        scartoFermate: Math.round(scartoFermate),
        snap: Math.round(Math.max(...esito.snap.map((s) => s.metri)))
      });
    }

    const posizioni = posizioniMonotone(punti, ids, coordinate);
    if (posizioni.length !== ids.length) {
      errori.push('forma ' + k + ': posizioni non calcolate');
      continue;
    }
    const inserite = inserisciProiezioni(punti, ids, posizioni, coordinate);
    // Una fermata a chilometri dal tracciato vuol dire che il GTFS ha dato a
    // questa corsa la forma di un'altra linea: meglio la tratteggiata che una
    // linea che passa altrove. La corsa resta, cambia solo la geometria.
    const scarto = Math.max(...ids.map((id, i) => {
      const c = coordinate.get(id);
      const v = inserite.punti[inserite.posizioni[i]];
      return c && v ? distanza(c, v) : Infinity;
    }));
    if (scarto > SCARTO_FERMATA_MAX) {
      tracciati.forme[k] = '';
      tracciati.posizioni[k] = [];
      formeScartate += 1;
      formeLontane.push('forma ' + k + ': fermata a ' + Math.round(scarto) + ' m dalla linea');
      continue;
    }
    tracciati.forme[k] = polilinea(inserite.punti);
    const tab = [];
    ids.forEach((id, i) => tab.push(vecchiaTab[i * 2], inserite.posizioni[i]));
    tracciati.posizioni[k] = tab;
    fermateSistemate += ids.length;
  }

  // Verifica: la tratta disegnata deve partire e finire vicino alle fermate.
  let scarti = 0;
  let scartoMassimo = 0;
  for (let k = 0; k < tracciati.forme.length; k += 1) {
    const tab = tracciati.posizioni[k] || [];
    if (tab.length < 4) continue;
    const punti = decodifica(tracciati.forme[k]);
    [0, tab.length - 2].forEach((q) => {
      const c = coordinate.get(orari.fermate[tab[q]]);
      const v = punti[tab[q + 1]];
      if (!c || !v) return;
      const d = distanza(c, v);
      if (d > 80) scarti += 1;
      if (d > scartoMassimo) scartoMassimo = d;
    });
  }

  console.log('forme ferroviarie ricostruite: ' + formeCambiate + '/' + formeTreno.size);
  if (args.includes('--dettaglio')) {
    dettagli.forEach((d) => console.log('  forma ' + d.forma + ': ' + d.punti + ' punti · ' + d.km +
      ' km · salto max ' + d.salto + ' m' +
      (d.doveSalto ? ' (' + d.doveSalto.map((p) => p.map((v) => v.toFixed(4)).join(',')).join(' → ') + ')' : '') +
      ' · fermate max ' + d.scartoFermate + ' m · snap max ' + d.snap + ' m · ' + d.fermate + ' fermate'));
  }
  console.log('fermate riproiettate: ' + fermateSistemate);
  console.log('forme scartate (rapporto, salto o fermata lontana): ' + formeScartate);
  formeLontane.slice(0, 14).forEach((riga) => console.log('  ' + riga));
  console.log('estremi oltre 80 m: ' + scarti + ' · scarto massimo ' + Math.round(scartoMassimo) + ' m');
  if (errori.length) {
    console.log('errori:');
    errori.slice(0, 20).forEach((e) => console.log('  ' + e));
  }
  if (!scrivi) {
    console.log('prova: nessun file scritto (aggiungi --scrivi)');
    if (errori.length) process.exitCode = 1;
    return;
  }

  tracciati.aggiornato = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(FILE_TRACCIATI, JSON.stringify(tracciati));
  fs.writeFileSync(FILE_TRACCIATI + '.gz', zlib.gzipSync(fs.readFileSync(FILE_TRACCIATI), { level: 9 }));
  console.log('scritto ' + FILE_TRACCIATI);
  if (errori.length) process.exitCode = 1;
}

main().catch((errore) => {
  console.error(errore);
  process.exit(1);
});
```

## `sw.js`

```javascript
// sw.js — Service Worker di Muovi Bologna
// Cache-first per gli asset statici dell'app, stale-while-revalidate per i JSON dati.
// Le richieste verso altri domini (mappa, relay degli orari live) non vengono intercettate:
// gli orari in tempo reale non devono mai arrivare dalla cache.

const CACHE_STATICA = 'muovi-bologna-static-v113';
const CACHE_DATI = 'muovi-bologna-data-v113';

const ASSET_STATICI = [
  './',
  './index.html',
  './app.js',
  './utilita.js',
  './routing.js',
  './icone.js',
  './vista-percorso.js',
  './tariffe.js',
  './piedi.js',
  './manifest.json',
  './icons/icon-192.svg',
  './icons/icon-512.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

const ASSET_DATI = [
  './data/fermate.json',
  './data/linee-per-fermata.json',
  './data/linee-colori.json',
  './data/orari.json',
  './data/orari.json.gz',
  './data/tracciati.json',
  './data/tracciati.json.gz'
];

// Le cache si accumulavano una per versione finché nessuno premeva "Aggiorna":
// qui si tengono solo la versione scaricata e quella ancora in uso.
function versioneCache(nome) {
  const trovata = String(nome).match(/-v(\d+)$/);
  return trovata ? Number(trovata[1]) : 0;
}

function pulisciCacheVecchie() {
  const attuale = versioneCache(CACHE_STATICA);
  return caches.keys().then((nomi) => Promise.all(
    nomi
      .filter((n) => versioneCache(n) && versioneCache(n) < attuale - 1)
      .map((n) => caches.delete(n))
  ));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    // cache: 'reload' salta la cache HTTP del browser: senza, una nuova
    // versione del service worker poteva installare i file vecchi.
    caches.open(CACHE_STATICA).then((cache) =>
      cache.addAll(ASSET_STATICI.map((url) => new Request(url, { cache: 'reload' })))
    ).then(pulisciCacheVecchie)
  );
  // La nuova versione resta in attesa finché l'utente non tocca "Aggiorna":
  // così si evita di servire metà app vecchia e metà nuova.
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((nomi) => Promise.all(
      nomi
        .filter((n) => n !== CACHE_STATICA && n !== CACHE_DATI)
        .map((n) => caches.delete(n))
    ))
  );
  self.clients.claim();
});

// Notifiche locali: le mostra l'app con registration.showNotification(); il
// tocco riapre gli orari della fermata che le ha generate. Il gestore `push`
// non ha ancora un mittente: senza un server non arriva nulla, ma se un giorno
// si aggiunge un backend l'app è già pronta a riceverlo.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const fermata = (event.notification.data && event.notification.data.fermata) || '';
  const destinazione = './' + (fermata ? '?fermata=' + encodeURIComponent(fermata) : '');
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clienti) => {
      const aperto = clienti.find((c) => c.url.indexOf(self.location.origin) === 0);
      if (aperto) {
        aperto.focus();
        if (fermata) aperto.postMessage({ tipo: 'fermata', id: fermata });
        return null;
      }
      return self.clients.openWindow(destinazione);
    })
  );
});

self.addEventListener('push', (event) => {
  let dati = {};
  try { dati = event.data ? event.data.json() : {}; } catch (errore) { dati = {}; }
  event.waitUntil(self.registration.showNotification(dati.titolo || 'Muovi Bologna', {
    body: dati.corpo || '',
    icon: './icons/icon-192.png',
    badge: './icons/icon-192.png',
    data: { fermata: dati.fermata || '' }
  }));
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (event.request.method !== 'GET') return;

  const isDato = ASSET_DATI.some((p) => url.pathname.endsWith(p.replace('./', '/')));

  if (isDato) {
    event.respondWith(
      caches.open(CACHE_DATI).then((cache) =>
        cache.match(event.request).then((rispostaCache) => {
          // no-cache: la rivalidazione non deve accontentarsi della copia
          // nella cache HTTP del browser, o i dati aggiornati non arriverebbero.
          const fetchPromise = fetch(event.request, { cache: 'no-cache' })
            .then((rispostaRete) => {
              cache.put(event.request, rispostaRete.clone());
              return rispostaRete;
            })
            .catch(() => rispostaCache);
          return rispostaCache || fetchPromise;
        })
      )
    );
    return;
  }

  // Network-first per l'app (così un aggiornamento si vede al primo ricaricamento),
  // con la copia in cache come fallback offline.
  // Tutti i moduli dell'app vanno in network-first: se uno solo restasse
  // cache-first, un aggiornamento darebbe app.js nuovo con icone.js vecchio.
  const isApp = url.pathname.endsWith('/') || url.pathname.endsWith('/index.html') ||
    url.pathname.endsWith('/app.js') || url.pathname.endsWith('/routing.js') ||
    url.pathname.endsWith('/utilita.js') || url.pathname.endsWith('/vista-percorso.js') ||
    url.pathname.endsWith('/icone.js') || url.pathname.endsWith('/tariffe.js') ||
    url.pathname.endsWith('/piedi.js') || url.pathname.endsWith('/manifest.json');
  if (isApp) {
    event.respondWith(
      // no-cache rivalida sempre: il network-first non basta se il browser
      // risponde dalla propria cache HTTP con l'app.js di ieri.
      fetch(event.request, { cache: 'no-cache' })
        .then((rispostaRete) => {
          const copia = rispostaRete.clone();
          caches.open(CACHE_STATICA).then((cache) => cache.put(event.request, copia)).catch(() => {});
          return rispostaRete;
        })
        .catch(() => caches.open(CACHE_STATICA).then((cache) =>
          cache.match(event.request).then((r) => r || cache.match('./index.html'))))
    );
    return;
  }

  // Solo la cache della versione che sta servendo: caches.match() guarda in
  // tutte, compresa quella appena installata dalla versione in attesa, e
  // mescolerebbe file di due versioni diverse.
  event.respondWith(
    caches.open(CACHE_STATICA).then((cache) =>
      cache.match(event.request).then((rispostaCache) => {
        if (rispostaCache) return rispostaCache;
        if (event.request.mode === 'navigate') {
          return cache.match('./index.html').then((r) => r || fetch(event.request));
        }
        return fetch(event.request);
      })
    )
  );
});
```

## `tariffe.js`

```javascript
/* Muovi Bologna — stima zone e prezzo
 * Logica pura, senza DOM: la usa l'app e la verifica tests/tariffe.test.js.
 */
(function (globale) {
  'use strict';

  const ZONE_URBANE = new Set(['500', '501', '502', '503', '504', '505', '506', '507', '508', '509']);
  const TARIFFE_BUS = { 1: 2.30, 2: 2.90, 3: 3.70, 4: 4.50, 5: 5.40 };

  /* Tariffa regionale Trenitalia Tper, 2ª classe: il prezzo dipende dai km, a
   * scaglioni (tariffa ordinaria regionale valida dal 17/10/2026). Bologna–Imola
   * sono 34 km e costano 4,90 €, non i 3,10 € "a due zone" usati prima.
   * Le linee FER (Bologna–Portomaggiore, Bologna–Vignola) fanno eccezione: lì
   * valgono i titoli a zone, come i bus. */
  const SCAGLIONI_TRENO = [
    [10, 2.90], [20, 3.40], [30, 4.00], [40, 4.90], [50, 5.40], [60, 5.70],
    [70, 6.40], [80, 7.20], [90, 7.70], [100, 8.20], [125, 10.00],
    [150, 11.50], [175, 13.00], [200, 14.70]
  ];

  function isZonaUrbana(zona) {
    return ZONE_URBANE.has(String(zona));
  }

  /** Distanza in linea d'aria fra due punti; null se manca una coordinata. */
  function distanzaKm(a, b) {
    if (!a || !b) return null;
    if (a.lat == null || a.lon == null || b.lat == null || b.lon == null) return null;
    const raggio = 6371;
    const dLat = ((b.lat - a.lat) * Math.PI) / 180;
    const dLon = ((b.lon - a.lon) * Math.PI) / 180;
    const seno = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * raggio * Math.asin(Math.min(1, Math.sqrt(seno)));
  }

  /** Prezzo del biglietto regionale per una distanza in km (null oltre 200 km). */
  function prezzoTreno(km) {
    if (km == null || !isFinite(km) || km <= 0) return null;
    for (let i = 0; i < SCAGLIONI_TRENO.length; i += 1) {
      if (km <= SCAGLIONI_TRENO[i][0]) return SCAGLIONI_TRENO[i][1];
    }
    return null;
  }

  function avvisoConfine(fermataExtraurbana) {
    const zona = String(fermataExtraurbana.zona);
    if (zona === '571') {
      return 'L\'abbonamento urbano vale fino a Ceretolo - Vivaldi / Riale - Centro (linee 94/83) oppure fino a Casalecchio - Garibaldi (treno per Vignola). Da lì in poi serve l\'integrazione per Zola Predosa.';
    }
    if (zona === '581' || zona === '582') {
      return 'L\'abbonamento urbano copre fino a Casalecchio - Garibaldi. Da lì in poi serve l\'integrazione per raggiungere ' + fermataExtraurbana.nome + '.';
    }
    return 'L\'abbonamento urbano copre la zona 500 e le zone neutre (501–509). Per raggiungere ' + fermataExtraurbana.nome + ' (zona ' + zona + ') serve un\'integrazione extraurbana.';
  }

  /**
   * @param opzioni { treno } — true se l'itinerario scelto usa un treno.
   */
  function calcola(partenza, destinazione, conAbbonamento, opzioni) {
    const pUrbana = isZonaUrbana(partenza.zona);
    const dUrbana = isZonaUrbana(destinazione.zona);

    if (pUrbana && dUrbana) {
      return {
        badge: conAbbonamento ? 'verde' : 'rosso',
        titolo: conAbbonamento ? 'Coperto dall\'abbonamento urbano' : 'Biglietto urbano necessario',
        prezzo: conAbbonamento ? 0 : TARIFFE_BUS[1],
        prezzoNota: conAbbonamento ? 'Nessun costo aggiuntivo' : '1 zona · Area Urbana Bologna',
        avviso: null
      };
    }

    if (!pUrbana && !dUrbana) {
      return {
        badge: 'info',
        titolo: 'Tratta complessa',
        prezzo: null,
        prezzoNota: 'Numero di scatti variabile',
        avviso: 'Tratta tra due zone extraurbane: il numero di scatti dipende dal percorso esatto. Usa il calcolatore ufficiale TPER per il prezzo preciso.'
      };
    }

    // Treno: il prezzo segue i km, non le zone. È il caso più frequente per
    // Bologna ↔ Imola, Pianoro, Porretta, dove la tariffa a zone sbagliava di
    // parecchio (Imola: 3,10 € a zone contro 4,90 € reali).
    // Sui suburbani FER (fer) valgono i titoli a zone, come sui bus.
    const conTreno = !!(opzioni && opzioni.treno && !opzioni.fer);
    const km = conTreno ? distanzaKm(partenza, destinazione) : null;
    const prezzoTrenoKm = prezzoTreno(km);
    if (prezzoTrenoKm != null) {
      const nota = Math.round(km) + ' km · tariffa regionale 2ª classe';
      return {
        badge: 'arancio',
        titolo: 'Biglietto regionale necessario',
        prezzo: prezzoTrenoKm,
        prezzoNota: nota,
        avviso: conAbbonamento
          ? 'L\'abbonamento urbano vale tra le stazioni dell\'area urbana di Bologna: per uscire serve il biglietto regionale fino a destinazione.'
          : null
      };
    }

    const extraurbana = pUrbana ? destinazione : partenza;

    if (conAbbonamento) {
      return {
        badge: 'arancio',
        titolo: 'Integrazione extraurbana necessaria',
        prezzo: TARIFFE_BUS[1],
        prezzoNota: '1 zona extraurbana oltre all\'abbonamento',
        avviso: avvisoConfine(extraurbana)
      };
    }

    return {
      badge: 'rosso',
      titolo: 'Biglietto a 2 zone necessario',
      prezzo: TARIFFE_BUS[2],
      prezzoNota: '2 zone',
      avviso: null
    };
  }

  const API = {
    ZONE_URBANE: ZONE_URBANE,
    TARIFFE_BUS: TARIFFE_BUS,
    SCAGLIONI_TRENO: SCAGLIONI_TRENO,
    isZonaUrbana: isZonaUrbana,
    distanzaKm: distanzaKm,
    prezzoTreno: prezzoTreno,
    avvisoConfine: avvisoConfine,
    calcola: calcola
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else globale.Tariffe = API;
})(typeof window !== 'undefined' ? window : globalThis);
```

## `tests/aggiorna-dati.test.js`

```javascript
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const API = require('../scripts/aggiorna-dati.js');

test('versione GTFS: letta dalla pagina SolWeb', () => {
  const html = '<a href="open-data-download.aspx?source=solweb.tper.it&amp;filename=gommagtfsbo&amp;version=20261123&amp;format=zip">Scarica</a>';
  assert.equal(API.versioneDaDettaglio(html), '20261123');

  const dettaglio = '<p>Open data: Rete bus Bologna in formato gtfs</p><p>Versione: 20260522</p>';
  assert.equal(API.versioneDaDettaglio(dettaglio), '20260522');
});

test('versione GTFS: pagina senza versione', () => {
  assert.equal(API.versioneDaDettaglio('<p>manutenzione in corso</p>'), null);
  assert.equal(API.versioneDaDettaglio(''), null);
});

test('URL del GTFS: contiene nome file e versione', () => {
  const url = API.urlGtfs('20261123');
  assert.match(url, /filename=gommagtfsbo/);
  assert.match(url, /version=20261123/);
  assert.match(url, /format=zip/);
});

test('CKAN: sceglie la risorsa JSON e ignora le altre', () => {
  const risposta = {
    result: {
      resources: [
        { format: 'CSV', url: 'https://esempio/dati.csv' },
        { format: 'JSON', url: 'https://esempio/dati.json' }
      ]
    }
  };
  assert.equal(API.risorsaJsonCkan(risposta), 'https://esempio/dati.json');
  assert.equal(API.risorsaJsonCkan({ result: { resources: [] } }), null);
  assert.equal(API.risorsaJsonCkan(null), null);
});

test('CKAN: il JSON-LD non è il JSON piatto che serve', () => {
  const risposta = {
    result: {
      resources: [
        { format: 'JSON_LD', url: 'https://esempio/exports/jsonld' },
        { format: 'JSON', url: 'https://esempio/exports/jsonl' },
        { format: 'GeoJSON', url: 'https://esempio/exports/geojson' },
        { format: 'JSON', url: 'https://esempio/exports/json' }
      ]
    }
  };
  assert.equal(API.risorsaJsonCkan(risposta), 'https://esempio/exports/json');
});

test('fermate: riconosce l\'elenco dei record fermata+linea', () => {
  const record = { codice: 2, codice_linea: '61', codice_zona: 500 };
  const elenco = new Array(6000).fill(record);
  assert.equal(API.sembraDatasetFermate(elenco), true);
  assert.equal(API.sembraDatasetFermate([record]), false, 'troppo corto');
  assert.equal(API.sembraDatasetFermate(elenco.map(() => ({ '@id': 'x' }))), false, 'JSON-LD');
  assert.equal(API.sembraDatasetFermate({ fermate: [] }), false);
});

test('soglia di riduzione: blocca i cali oltre il 10%', () => {
  assert.equal(API.riduzioneAccettabile(9603, 9603), true);
  assert.equal(API.riduzioneAccettabile(9603, 9000), true);
  assert.equal(API.riduzioneAccettabile(9603, 8000), false);
  assert.equal(API.riduzioneAccettabile(0, 10), true);
  assert.equal(API.riduzioneAccettabile(100, NaN), false);
  assert.equal(API.riduzioneAccettabile(100, 85, 0.8), true);
});

test('confronto: la sola data non conta come modifica', () => {
  const vecchio = { aggiornato: '2026-11-24', fonte: 'x', fermate: [{ id: '1', nome: 'A' }] };
  const nuovo = { aggiornato: '2026-11-25', fonte: 'y', fermate: [{ id: '1', nome: 'A' }] };
  assert.equal(API.stessoContenuto(vecchio, nuovo), true);
});

test('confronto: un dato diverso è una modifica', () => {
  const vecchio = { aggiornato: '2026-11-24', fermate: [{ id: '1', nome: 'A' }] };
  const nuovo = { aggiornato: '2026-11-24', fermate: [{ id: '1', nome: 'B' }] };
  assert.equal(API.stessoContenuto(vecchio, nuovo), false);
  assert.equal(API.stessoContenuto(null, nuovo), false);
});

test('senzaData: toglie la data anche negli elenchi annidati', () => {
  const pulito = API.senzaData({ aggiornato: '2026-11-25', corse: [{ aggiornato: '2026-11-25', n: 1 }] });
  assert.deepEqual(pulito, { corse: [{ n: 1 }] });
});
```

## `tests/dati.test.js`

```javascript
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const cartella = path.join(__dirname, '..', 'data');
const leggi = (nome) => JSON.parse(fs.readFileSync(path.join(cartella, nome), 'utf8'));

const orari = leggi('orari.json');
const tracciati = leggi('tracciati.json');
const fermate = leggi('fermate.json');
const lineePerFermata = leggi('linee-per-fermata.json');

test('fermate: id unici, coordinate e tipi validi', () => {
  const ids = new Set();
  fermate.fermate.forEach((f) => {
    assert.ok(f.id, 'fermata senza id');
    assert.equal(ids.has(f.id), false, 'id duplicato: ' + f.id);
    ids.add(f.id);
    assert.ok(f.lat >= 43.5 && f.lat <= 45.2, 'latitudine fuori regione: ' + f.id);
    assert.ok(f.lon >= 9.5 && f.lon <= 12.5, 'longitudine fuori regione: ' + f.id);
    assert.ok(['bus', 'treno', 'entrambi'].includes(f.tipo), 'tipo non valido: ' + f.id);
    assert.match(String(f.zona), /^\d{3}$/, 'zona non valida: ' + f.id);
  });
  assert.ok(ids.size > 6000);
  assert.ok(ids.has('TRN001') && ids.has('TRN010') && ids.has('TRN011'));
});

test('orari: fermate, linee e servizi coerenti', () => {
  const ids = new Set(fermate.fermate.map((f) => f.id));
  const idOrari = new Set();
  orari.fermate.forEach((id) => {
    assert.ok(ids.has(id), 'fermata degli orari assente da fermate.json: ' + id);
    assert.equal(idOrari.has(id), false, 'fermata duplicata negli orari: ' + id);
    idOrari.add(id);
  });
  orari.linee.forEach((linea) => {
    assert.ok(Array.isArray(linea) && linea.length >= 2);
    assert.ok(typeof linea[0] === 'string' && linea[0].length > 0);
    assert.ok([1, 2, 3].includes(linea[1]), 'tipo linea non valido: ' + linea[0]);
  });
  assert.match(orari.aggiornato, /^\d{4}-\d{2}-\d{2}$/);
  orari.servizi.forEach((servizio) => {
    assert.ok(Array.isArray(servizio) && servizio.length === 3);
    assert.ok(Number.isInteger(servizio[0]) && servizio[0] >= 0 && servizio[0] <= 127);
    assert.match(String(servizio[1]), /^\d{8}$/);
    assert.match(String(servizio[2]), /^\d{8}$/);
    assert.ok(servizio[1] <= servizio[2]);
  });
  Object.keys(orari.eccezioni).forEach((data) => {
    assert.match(data, /^\d{8}$/);
    const voce = orari.eccezioni[data];
    ['a', 'r'].forEach((tipo) => (voce[tipo] || []).forEach((indice) => {
      assert.ok(indice >= 0 && indice < orari.servizi.length, 'eccezione con servizio inesistente');
    }));
  });
});

test('orari: ogni corsa è decodificabile e non va nel passato', () => {
  const errori = [];
  orari.corse.forEach((corsa, indice) => {
    if (corsa.length < 4 || (corsa.length - 4) % 2 !== 0) {
      errori.push('corsa ' + indice + ' malformata');
      return;
    }
    if (corsa[0] < 0 || corsa[0] >= orari.linee.length) errori.push('corsa ' + indice + ' linea fuori range');
    if (corsa[1] < 0 || corsa[1] >= orari.servizi.length) errori.push('corsa ' + indice + ' servizio fuori range');
    let fermata = corsa[2];
    let tempo = corsa[3];
    if (fermata < 0 || fermata >= orari.fermate.length) errori.push('corsa ' + indice + ' fermata iniziale fuori range');
    for (let k = 4; k < corsa.length; k += 2) {
      fermata += corsa[k];
      tempo += corsa[k + 1];
      // Il formato comprime gli indici: il delta può essere negativo quando
      // una corsa torna su una fermata precedente (anelli e deviazioni).
      if (!Number.isInteger(corsa[k])) errori.push('corsa ' + indice + ' delta fermata non intero');
      if (corsa[k + 1] < 0) errori.push('corsa ' + indice + ' delta tempo negativo');
      if (fermata < 0 || fermata >= orari.fermate.length) errori.push('corsa ' + indice + ' fermata fuori range');
    }
    if (tempo < 0) errori.push('corsa ' + indice + ' tempo negativo');
  });
  assert.deepEqual(errori.slice(0, 10), []);
  assert.ok(orari.corse.length > 25000);
});

test('tracciati: corse allineate, forme e posizioni valide', () => {
  assert.equal(tracciati.corse.length, orari.corse.length);
  assert.ok(tracciati.forme.length > 1600);
  tracciati.corse.forEach((forma, indice) => {
    assert.ok(forma === -1 || (forma >= 0 && forma < tracciati.forme.length), 'forma fuori range alla corsa ' + indice);
  });
  // Regola dichiarata: una forma inutilizzabile diventa assente (''), la corsa
  // resta e la mappa disegna la retta tratteggiata. Le forme assenti non devono
  // però diventare la norma: se crescono, la fonte ha un problema.
  let assenti = 0;
  tracciati.forme.forEach((forma, indice) => {
    if (forma === '') {
      assenti += 1;
      assert.deepEqual(tracciati.posizioni[indice], [], 'forma assente ma con posizioni: ' + indice);
      return;
    }
    assert.ok(typeof forma === 'string' && forma.length > 0);
  });
  assert.ok(assenti < tracciati.forme.length / 20, 'troppe forme assenti: ' + assenti);
  tracciati.posizioni.forEach((tabella, indice) => {
    assert.equal(tabella.length % 2, 0, 'tabella posizioni dispari: ' + indice);
    let ultimo = -1;
    for (let k = 0; k < tabella.length; k += 2) {
      assert.ok(tabella[k] >= 0 && tabella[k] < orari.fermate.length, 'fermata fuori range nella forma ' + indice);
      assert.ok(tabella[k + 1] >= ultimo, 'posizione non monotona nella forma ' + indice);
      ultimo = tabella[k + 1];
    }
  });
});

test('tracciati: fermate vicine alla linea e treni sulla rete ferroviaria', () => {
  const coordinate = new Map(fermate.fermate.map((f) => [f.id, [f.lon, f.lat]]));
  const distanza = (a, b) => Math.hypot(
    (a[0] - b[0]) * 111320 * Math.cos((a[1] * Math.PI) / 180),
    (a[1] - b[1]) * 111320
  );
  const decodifica = (testo) => {
    const punti = [];
    let indice = 0;
    let lat = 0;
    let lon = 0;
    const numero = () => {
      let risultato = 0;
      let shift = 0;
      let byte;
      do {
        byte = testo.charCodeAt(indice++) - 63;
        risultato |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);
      return (risultato & 1) ? ~(risultato >> 1) : (risultato >> 1);
    };
    while (indice < testo.length) {
      lat += numero();
      lon += numero();
      punti.push([lon / 1e5, lat / 1e5]);
    }
    return punti;
  };

  let scartoMassimo = 0;
  tracciati.posizioni.forEach((tabella, indice) => {
    const punti = decodifica(tracciati.forme[indice]);
    for (let k = 0; k < tabella.length; k += 2) {
      const fermata = coordinate.get(orari.fermate[tabella[k]]);
      const vertice = punti[tabella[k + 1]];
      if (!fermata || !vertice) continue;
      scartoMassimo = Math.max(scartoMassimo, distanza(fermata, vertice));
    }
  });
  assert.ok(scartoMassimo <= 300, 'fermata troppo lontana dalla linea: ' + Math.round(scartoMassimo) + ' m');

  const formeTreno = new Set();
  orari.corse.forEach((corsa, indice) => {
    if (orari.linee[corsa[0]][1] === 2) formeTreno.add(tracciati.corse[indice]);
  });
  formeTreno.forEach((forma) => {
    const punti = decodifica(tracciati.forme[forma]);
    assert.ok(punti.length >= 50, 'forma treno troppo rada: ' + forma + ' (' + punti.length + ' punti)');
    let saltoMassimo = 0;
    for (let i = 1; i < punti.length; i += 1) saltoMassimo = Math.max(saltoMassimo, distanza(punti[i - 1], punti[i]));
    assert.ok(saltoMassimo <= 3000, 'salto ferroviario assurdo nella forma ' + forma + ': ' + Math.round(saltoMassimo) + ' m');
  });
});

test('treni: stazioni, linee e corse con geometria', () => {
  const stazioni = orari.fermate.filter((id) => id.startsWith('TRN'));
  assert.deepEqual(stazioni.sort(), [
    'TRN001', 'TRN004', 'TRN009', 'TRN010', 'TRN011', 'TRN012', 'TRN013',
    'TRN014', 'TRN015', 'TRN016', 'TRN017', 'TRN018', 'TRN019', 'TRN020',
    'TRN021', 'TRN022', 'TRN023', 'TRN024', 'TRN025', 'TRN026', 'TRN038',
    'TRN039', 'TRN040', 'TRN041', 'TRN042'
  ]);
  const lineeTreno = orari.linee.filter((linea) => linea[1] === 2);
  assert.deepEqual(lineeTreno.map((linea) => linea[0]).sort(), ['REG', 'RV', 'S2A']);

  const corseTreno = [];
  orari.corse.forEach((corsa, indice) => {
    if (orari.linee[corsa[0]][1] !== 2) return;
    corseTreno.push({ corsa, indice });
  });
  assert.equal(corseTreno.length, 168);
  corseTreno.forEach(({ corsa, indice }) => {
    const fermateCorsa = [];
    let fermata = corsa[2];
    fermateCorsa.push(fermata);
    for (let k = 4; k < corsa.length; k += 2) {
      fermata += corsa[k];
      fermateCorsa.push(fermata);
    }
    assert.ok(fermateCorsa.length >= 2, 'corsa treno con meno di due fermate');
    fermateCorsa.forEach((indiceFermata) => {
      assert.ok(orari.fermate[indiceFermata].startsWith('TRN'), 'corsa treno su fermata non ferroviaria');
    });
    assert.notEqual(tracciati.corse[indice], -1, 'corsa treno senza geometria');
  });
});

test('treni S2A: corse Vignola validate, servizi e geometria', () => {
  const indiceLinea = orari.linee.findIndex((linea) => linea[0] === 'S2A');
  assert.ok(indiceLinea >= 0);
  const andata = [
    'TRN001', 'TRN012', 'TRN013', 'TRN004', 'TRN014', 'TRN015', 'TRN016',
    'TRN017', 'TRN018', 'TRN019', 'TRN020', 'TRN021', 'TRN022', 'TRN023',
    'TRN024', 'TRN025', 'TRN026', 'TRN009'
  ];
  const ritorno = andata.slice().reverse();
  const corse = [];
  orari.corse.forEach((corsa, indice) => {
    if (corsa[0] !== indiceLinea) return;
    let fermata = corsa[2];
    let tempo = corsa[3];
    const fermateCorsa = [orari.fermate[fermata]];
    const tempi = [tempo];
    for (let k = 4; k < corsa.length; k += 2) {
      fermata += corsa[k];
      tempo += corsa[k + 1];
      fermateCorsa.push(orari.fermate[fermata]);
      tempi.push(tempo);
    }
    corse.push({ indice, fermate: fermateCorsa, tempi, servizio: corsa[1] });
  });
  assert.equal(corse.length, 58);
  assert.ok(corse.some((c) => c.fermate.length === 18), 'manca una corsa completa Bologna–Vignola');
  corse.forEach(({ indice, fermate: f, tempi, servizio }) => {
    assert.ok(f.length >= 2, 'corsa S2A con meno di due fermate');
    f.forEach((id) => assert.ok(id.startsWith('TRN'), 'corsa S2A su fermata non ferroviaria: ' + id));
    for (let i = 1; i < tempi.length; i += 1) {
      assert.ok(tempi[i] > tempi[i - 1], 'orari S2A non crescenti alla corsa ' + indice);
    }
    assert.ok(f[0] === 'TRN001' || f[f.length - 1] === 'TRN001', 'corsa S2A senza capolinea Bologna');
    const canonica = f[0] === 'TRN001' ? andata : ritorno;
    let j = 0;
    f.forEach((id) => {
      while (j < canonica.length && canonica[j] !== id) j += 1;
      assert.ok(j < canonica.length, 'fermata S2A fuori sequenza: ' + id);
    });
    assert.ok(servizio >= 0 && servizio < orari.servizi.length, 'servizio S2A fuori range');
    assert.notEqual(tracciati.corse[indice], -1, 'corsa S2A senza geometria');
  });
  const maschere = new Set(corse.map((c) => orari.servizi[c.servizio][0]));
  assert.ok(maschere.has(63), 'mancano corse S2A feriali');
  assert.ok(maschere.has(96), 'mancano corse S2A festive');
});

test('treni: tutte le fermate delle linee Bologna–Vignola, Bologna–Porretta e Bologna–Pianoro', () => {
  const perId = new Map(fermate.fermate.map((f) => [f.id, f]));
  const linee = {
    'Bologna–Vignola': [
      'TRN001', 'TRN012', 'TRN013', 'TRN004', 'TRN014', 'TRN015', 'TRN016',
      'TRN017', 'TRN018', 'TRN019', 'TRN020', 'TRN021', 'TRN022', 'TRN023',
      'TRN024', 'TRN025', 'TRN026', 'TRN009'
    ],
    'Bologna–Porretta': [
      'TRN001', 'TRN012', 'TRN013', 'TRN004', 'TRN027', 'TRN028', 'TRN029',
      'TRN007', 'TRN030', 'TRN008', 'TRN031', 'TRN032', 'TRN033', 'TRN034',
      'TRN035', 'TRN036', 'TRN037'
    ],
    'Bologna–Pianoro': [
      'TRN001', 'TRN038', 'TRN039', 'TRN040', 'TRN041', 'TRN042', 'TRN011'
    ]
  };
  Object.entries(linee).forEach(([nome, ids]) => {
    ids.forEach((id) => {
      const fermata = perId.get(id);
      assert.ok(fermata, nome + ': fermata mancante ' + id);
      assert.ok(fermata.tipo === 'treno' || fermata.tipo === 'entrambi', nome + ': tipo non ferroviario ' + id);
      assert.ok(Number.isFinite(fermata.lat) && Number.isFinite(fermata.lon), nome + ': coordinate mancanti ' + id);
    });
  });
});

test('linee-per-fermata non contiene fermate inesistenti', () => {
  const ids = new Set(fermate.fermate.map((f) => f.id));
  const mancanti = Object.keys(lineePerFermata.linee || {}).filter((id) => !ids.has(id));
  assert.deepEqual(mancanti.slice(0, 5), []);
});
```

## `tests/helpers.js`

```javascript
'use strict';

const path = require('path');

/**
 * Carica routing.js da zero e gli passa i dati tramite un fetch finto.
 * Ogni test parte da uno stato pulito: i moduli tengono dati e cache in memoria.
 */
async function caricaRouting(orari, tracciati) {
  const percorso = path.join(__dirname, '..', 'routing.js');
  delete require.cache[require.resolve(percorso)];
  const routing = require(percorso);
  global.fetch = async (url) => {
    const indirizzo = String(url);
    const dati = tracciati && indirizzo.includes('tracciati') ? tracciati : orari;
    return { ok: true, json: async () => dati };
  };
  await routing.carica('', 'orari-test');
  if (tracciati) await routing.caricaTracciati('', 'tracciati-test');
  return routing;
}

/** Polyline con precisione 1e5, stesso formato di scripts/preprocess-orari.js. */
function polilinea(punti) {
  let uscita = '';
  let latPrec = 0;
  let lonPrec = 0;
  const coppia = (valore) => {
    let v = valore < 0 ? ~(valore << 1) : valore << 1;
    let testo = '';
    while (v >= 0x20) {
      testo += String.fromCharCode((0x20 | (v & 0x1f)) + 63);
      v >>= 5;
    }
    return testo + String.fromCharCode(v + 63);
  };
  punti.forEach((punto) => {
    const lat = Math.round(punto[0] * 1e5);
    const lon = Math.round(punto[1] * 1e5);
    uscita += coppia(lat - latPrec) + coppia(lon - lonPrec);
    latPrec = lat;
    lonPrec = lon;
  });
  return uscita;
}

module.exports = { caricaRouting, polilinea };
```

## `tests/icone.test.js`

```javascript
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Icone = require('../icone');

test('tutte le icone UI sono Lucide inline e non Material', () => {
  const richieste = [
    'x', 'arrow-up-down', 'credit-card', 'crosshair', 'locate-fixed', 'maximize',
    'bus-front', 'train-front', 'navigation', 'map-pin', 'map-pin-pieno', 'footprints',
    'accessibility', 'refresh-cw', 'info', 'chevron-down', 'chevron-right',
    'triangle-alert', 'clock', 'plus', 'person-standing', 'house', 'briefcase',
    'bell', 'bell-off'
  ];
  assert.deepEqual(richieste.sort(), Icone.nomi.slice().sort());
  richieste.forEach((nome) => {
    const html = Icone.svg(nome, 18);
    assert.match(html, /class="lucide lucide-/);
    assert.match(html, /viewBox="0 0 24 24"/);
    assert.match(html, /fill="none"/);
    assert.doesNotMatch(html, /material/i);
  });
});

test('camminare e accessibilità hanno icone distinte', () => {
  const piedi = Icone.svg('footprints', 16);
  const accessibile = Icone.svg('accessibility', 16);
  assert.match(piedi, /lucide-footprints/);
  assert.match(accessibile, /lucide-accessibility/);
  assert.notEqual(piedi, accessibile);
});

test('dimensioni e classi aggiuntive vengono rispettate', () => {
  const html = Icone.svg('chevron-right', 18, 'voce-freccia');
  assert.match(html, /width="18"/);
  assert.match(html, /class="lucide lucide-chevron-right voce-freccia"/);
  assert.throws(() => Icone.svg('icona-inesistente'), /sconosciuta/);
});

test('il pin della mappa usa la variante piena Lucide', () => {
  const html = Icone.svg('map-pin-pieno', 34, '', { fill: '#C1121F', stroke: '#fff', strokeWidth: 1.3 });
  assert.match(html, /width="34"/);
  assert.match(html, /fill="#C1121F"/);
  assert.match(html, /stroke="#fff"/);
  assert.match(html, /stroke-width="1.3"/);
  assert.match(html, /fill="#fff"/);
});
```

## `tests/integrale.test.js`

```javascript
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { caricaRouting } = require('./helpers');

const cartella = path.join(__dirname, '..', 'data');
const orari = JSON.parse(fs.readFileSync(path.join(cartella, 'orari.json'), 'utf8'));
const tracciati = JSON.parse(fs.readFileSync(path.join(cartella, 'tracciati.json'), 'utf8'));

test('rete reale: Bologna C.le → Imola in treno con geometria', async () => {
  const routing = await caricaRouting(orari, tracciati);
  const esito = routing.calcola('TRN001', 'TRN010', new Date(2026, 10, 23, 16, 20, 0), { maxCambi: 3 });

  assert.ok(esito, 'nessun percorso ferroviario trovato');
  assert.equal(esito.cambi, 0);
  assert.equal(esito.tappe.length, 1);
  const tappa = esito.tappe[0];
  assert.equal(tappa.tipo, 2);
  assert.equal(tappa.linea, 'RV');
  assert.equal(tappa.da, 'TRN001');
  assert.equal(tappa.a, 'TRN010');
  assert.equal(tappa.partenza, 16 * 3600 + 34 * 60);
  assert.equal(tappa.arrivo, 16 * 3600 + 54 * 60);

  const punti = routing.tratta(tappa.forma, tappa.da, tappa.a, tappa.sequenza);
  assert.ok(Array.isArray(punti) && punti.length > 2, 'geometria ferroviaria assente');
  assert.ok(punti.every((p) => Array.isArray(p) && p.length === 2 && p[0] > 9 && p[0] < 13));
});

test('rete reale: Bologna C.le → Vignola in treno S2A', async () => {
  const routing = await caricaRouting(orari, tracciati);
  const feriale = routing.calcola('TRN001', 'TRN009', new Date(2026, 10, 23, 8, 0, 0), { maxCambi: 0 });

  assert.ok(feriale, 'nessun percorso S2A feriale');
  assert.equal(feriale.cambi, 0);
  assert.equal(feriale.tappe.length, 1);
  // La linea S2A è un regionale: in scheda prende l'etichetta REG.
  assert.equal(feriale.tappe[0].linea, 'REG');
  assert.equal(feriale.tappe[0].da, 'TRN001');
  assert.equal(feriale.tappe[0].a, 'TRN009');
  assert.equal(feriale.tappe[0].partenza, 8 * 3600 + 32 * 60);
  assert.equal(feriale.tappe[0].arrivo, 9 * 3600 + 28 * 60);
  assert.equal(feriale.tappe[0].stops.length, 18, 'fermate intermedie S2A mancanti');

  const festivo = routing.calcola('TRN001', 'TRN009', new Date(2026, 10, 22, 9, 0, 0), { maxCambi: 0 });
  assert.ok(festivo, 'nessun percorso S2A festivo');
  assert.equal(festivo.tappe[0].linea, 'REG');
  assert.equal(festivo.tappe[0].partenza, 9 * 3600 + 32 * 60);

  const punti = routing.tratta(
    feriale.tappe[0].forma,
    feriale.tappe[0].da,
    feriale.tappe[0].a,
    feriale.tappe[0].sequenza
  );
  assert.ok(Array.isArray(punti) && punti.length > 2, 'geometria S2A assente');
  assert.ok(punti.every((p) => Array.isArray(p) && p.length === 2 && p[0] > 9 && p[0] < 13));
});

test('rete reale: Bologna C.le → Vignola usa il servizio festivo l’8 dicembre', async () => {
  const routing = await caricaRouting(orari, tracciati);
  const esito = routing.calcola('TRN001', 'TRN009', new Date(2026, 11, 8, 8, 0, 0), { maxCambi: 0 });

  assert.ok(esito, 'nessun percorso S2A nell’8 dicembre');
  assert.equal(esito.tappe[0].linea, 'REG');
  assert.equal(esito.tappe[0].partenza, 9 * 3600 + 32 * 60, 'l’8 dicembre non usa l’orario festivo');
});

test('rete reale: Bologna C.le → Musiano usa tutte le fermate del ramo Pianoro', async () => {
  const routing = await caricaRouting(orari, tracciati);
  const esito = routing.calcola('TRN001', 'TRN042', new Date(2026, 10, 23, 8, 0, 0), { maxCambi: 3 });

  assert.ok(esito, 'nessun percorso per il ramo Pianoro');
  assert.equal(esito.cambi, 0);
  assert.equal(esito.tappe.length, 1);
  assert.deepEqual(esito.tappe[0].stops, [
    'TRN001', 'TRN038', 'TRN039', 'TRN040', 'TRN041', 'TRN042'
  ]);
  assert.equal(esito.tappe[0].linea, 'REG');
  const punti = routing.tratta(esito.tappe[0].forma, esito.tappe[0].da, esito.tappe[0].a, esito.tappe[0].sequenza);
  assert.ok(Array.isArray(punti) && punti.length >= 7, 'geometria del ramo Pianoro assente');
});
```

## `tests/piedi.test.js`

```javascript
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Piedi = require('../piedi');

test('URL pedonale: coordinate [lon, lat], non invertite', () => {
  const url = Piedi.url([11.300004, 44.500004], [11.310006, 44.510007]);
  assert.equal(
    url,
    'https://routing.openstreetmap.de/routed-foot/route/v1/foot/11.30000,44.50000;11.31001,44.51001'
  );
  // Il primo numero deve essere la longitudine (11.x), non la latitudine (44.x).
  assert.match(url, /foot\/11\.30000,44\.50000;11\.31001,44\.51001$/);
});

test('chiave di cache stabile e coerente con le coordinate', () => {
  const da = [11.3, 44.5];
  const a = [11.31, 44.51];
  assert.equal(Piedi.chiave(da, a), '11.30000,44.50000|11.31000,44.51000');
  assert.equal(Piedi.chiave(da, a), Piedi.chiave(da, a));
  assert.notEqual(Piedi.chiave(da, a), Piedi.chiave(a, da));
});

test('risposta OSRM: accetta GeoJSON [lon, lat] e scarta risposte inutilizzabili', () => {
  const coordinate = [[11.3, 44.5], [11.31, 44.51]];
  const dati = { code: 'Ok', routes: [{ geometry: { coordinates: coordinate } }] };
  assert.deepEqual(Piedi.geometriaRisposta(dati), coordinate);
  assert.equal(Piedi.geometriaRisposta({ code: 'NoRoute' }), null);
  assert.equal(Piedi.geometriaRisposta({ code: 'Ok', routes: [] }), null);
  assert.equal(Piedi.geometriaRisposta({ code: 'Ok', routes: [{ geometry: { coordinates: [[11.3, 44.5]] } }] }), null);
  assert.equal(Piedi.geometriaRisposta(null), null);
});

test('lunghezza e validità: scarta geometrie assurde o incomplete', () => {
  const vicini = [[11.3, 44.5], [11.31, 44.51]];
  assert.ok(Piedi.lunghezza(vicini) > 1300 && Piedi.lunghezza(vicini) < 1500);
  assert.equal(Piedi.valida(vicini, 2500), true);
  assert.equal(Piedi.valida(vicini, 1000), false);
  assert.equal(Piedi.valida([[11.3, 44.5]], 2500), false);
  assert.equal(Piedi.valida(null, 2500), false);
  assert.equal(Piedi.lunghezza([[11.3, 44.5]]), 0);
});
```

## `tests/routing.test.js`

```javascript
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { caricaRouting, polilinea } = require('./helpers');
const TPERRouting = require('../routing');

const GIORNO = new Date(2026, 10, 23, 8, 0, 0); // lunedì 23 novembre 2026
const DOMENICA = new Date(2026, 10, 22, 8, 0, 0);
const TUTTI = [[127, 20260101, 20261231]];

function dati(orari, servizi) {
  return {
    fermate: ['A', 'B', 'C', 'D', 'E'],
    linee: [['L1', 3], ['L2', 3], ['T1', 2]],
    servizi: servizi || TUTTI,
    eccezioni: {},
    corse: orari
  };
}

test('percorso diretto e cambio con attesa', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600],       // L1 A 08:00 → B 08:10
    [1, 0, 1, 29700, 1, 600]        // L2 B 08:15 → C 08:25
  ]));

  const esito = routing.calcola('A', 'C', GIORNO, { maxCambi: 3 });
  assert.equal(esito.cambi, 1);
  assert.deepEqual(esito.tappe.map((t) => t.linea), ['L1', 'L2']);
  assert.equal(esito.partenza, 28800);
  assert.equal(esito.arrivo, 30300);
  assert.equal(esito.tappe[1].attesa, 300);
  assert.equal(esito.tappe[0].fermate, 1);
  assert.equal(esito.tappe[1].fermate, 1);
});

test('maxCambi rispettato: diretto a zero, cambio a uno', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600],
    [1, 0, 1, 29700, 1, 600]
  ]));

  assert.equal(routing.calcola('A', 'B', GIORNO, { maxCambi: 0 }).cambi, 0);
  assert.equal(routing.calcola('A', 'C', GIORNO, { maxCambi: 0 }), null);
  assert.equal(routing.calcola('A', 'C', GIORNO, { maxCambi: 1 }).cambi, 1);
});

test('cambio a piedi tra paline vicine non consuma un cambio', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600],       // A → B
    [2, 0, 3, 30000, 1, 600]        // D → E
  ]));
  routing.impostaCammini([['B', 'D', 120]]);

  // Il tratto a piedi non è un cambio, ma serve un round per raggiungere la
  // palina successiva: con maxCambi 1 il viaggio ha un solo cambio di linea.
  const esito = routing.calcola('A', 'E', GIORNO, { maxCambi: 1 });
  assert.ok(esito);
  assert.equal(esito.cambi, 1);
  assert.deepEqual(esito.tappe[1].camminoPrima, { da: 'B', secondi: 120 });
  assert.equal(esito.tappe[1].da, 'D');
  assert.equal(esito.arrivo, 30600);
});

test('la soglia a piedi limita i cambi a piedi', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600],       // A → B
    [2, 0, 3, 30000, 1, 600]        // D → E
  ]));
  routing.impostaCammini([['B', 'D', 120]]);

  // Con 2 minuti concessi il cambio a piedi è possibile.
  assert.ok(routing.calcola('A', 'E', GIORNO, { maxCambi: 1, camminoMax: 120 }));
  // Con 3 minuti di soglia… anche; con 1 minuto no.
  assert.equal(routing.calcola('A', 'E', GIORNO, { maxCambi: 1, camminoMax: 60 }), null);
});

test('il cambio vuole margine: 3 min tra bus, 4 con il treno, 30 s stessa linea', async () => {
  // Bus in arrivo a B alle 08:10. Due minuti non bastano per un cambio di
  // linea (buffer 180 s), tre sì; con un treno servono banchina e scale, quindi
  // quattro minuti.
  const dueMinuti = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600],       // L1 A 08:00 → B 08:10
    [1, 0, 1, 29520, 1, 600]        // L2 B 08:12 → C 08:22
  ]));
  assert.equal(dueMinuti.calcola('A', 'C', GIORNO, { maxCambi: 3 }), null);

  const treMinuti = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600],       // L1 A 08:00 → B 08:10
    [1, 0, 1, 29580, 1, 600]        // L2 B 08:13 → C 08:23
  ]));
  const esito = treMinuti.calcola('A', 'C', GIORNO, { maxCambi: 3 });
  assert.ok(esito);
  assert.deepEqual(esito.tappe.map((t) => t.linea), ['L1', 'L2']);

  const busTreno = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600],       // L1 A 08:00 → B 08:10
    [2, 0, 1, 29580, 1, 600]        // T1 B 08:13 → C 08:23
  ]));
  assert.equal(busTreno.calcola('A', 'C', GIORNO, { maxCambi: 3 }), null);

  // Stessa linea alla stessa fermata: è un'attesa, bastano 30 secondi.
  const stessaLinea = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 300],       // L1 A 08:00 → B 08:05
    [0, 0, 1, 30600, 1, 600]        // L1 B 08:30 → C 08:40
  ]));
  const attesa = stessaLinea.calcola('A', 'C', GIORNO, { maxCambi: 1 });
  assert.ok(attesa);
  assert.deepEqual(attesa.tappe.map((t) => t.linea), ['L1', 'L1']);
});

test('i treni si chiamano REG o RV, mai con il nome GTFS', () => {
  assert.equal(TPERRouting.etichettaTreno('RV'), 'RV');
  assert.equal(TPERRouting.etichettaTreno('Regionale Veloce'), 'RV');
  assert.equal(TPERRouting.etichettaTreno('REG'), 'REG');
  // I suburbani S1A/S2A sono regionali a tutti gli effetti.
  assert.equal(TPERRouting.etichettaTreno('S2A'), 'REG');
  assert.equal(TPERRouting.etichettaTreno(null), 'REG');
});

test('vietando la linea diretta emerge un percorso alternativo', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 480, 1, 420],   // L1 A 08:00 → B 08:08 → C 08:15, diretto
    [1, 0, 0, 28800, 1, 300],       // L2 A 08:00 → B 08:05
    [2, 0, 1, 29400, 1, 600]        // T1 B 08:10 → C 08:20
  ]));

  const diretto = routing.calcola('A', 'C', GIORNO, { maxCambi: 3 });
  assert.deepEqual(diretto.tappe.map((t) => t.linea), ['L1']);
  assert.equal(diretto.arrivo, 29700);

  const alternativa = routing.calcola('A', 'C', GIORNO, { maxCambi: 3, vietate: ['L1'] });
  assert.ok(alternativa);
  // La linea T1 è un treno (tipo 2): in scheda si chiama REG, non col nome GTFS.
  assert.deepEqual(alternativa.tappe.map((t) => t.linea), ['L2', 'REG']);
  assert.equal(alternativa.cambi, 1);
  assert.equal(alternativa.arrivo, 30000);
});

test('cammino iniziale e finale vengono sommati al porta-a-porta', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600],
    [1, 0, 1, 29700, 1, 600]
  ]));

  const esito = routing.calcola(
    [{ id: 'A', cammino: 120 }],
    [{ id: 'C', cammino: 300 }],
    new Date(2026, 10, 23, 7, 50, 0),
    { maxCambi: 3 }
  );
  assert.equal(esito.camminoIniziale, 120);
  assert.equal(esito.camminoFinale, 300);
  assert.equal(esito.partenza, 28800);
  assert.equal(esito.arrivo, 30300);
  assert.equal(esito.durata, 2100);
});

test('stessa fermata e assenza di corse', async () => {
  const routing = await caricaRouting(dati([[0, 0, 0, 28800, 1, 600]]));
  assert.deepEqual(routing.calcola('A', 'A', GIORNO), { errore: 'stessa-fermata' });
  assert.equal(routing.calcola('A', 'B', new Date(2026, 10, 23, 23, 0, 0)), null);
  assert.deepEqual(routing.calcola('Z', 'B', GIORNO), { errore: 'senza-orari' });
});

test('dopo mezzanotte usa la corsa serale del giorno precedente', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 88200, 1, 600]        // 24:30 → 24:40
  ]));

  const esito = routing.calcola('A', 'B', new Date(2026, 10, 24, 0, 10, 0), { maxCambi: 3 });
  assert.ok(esito);
  assert.equal(esito.richiesta, 87000);
  assert.equal(esito.partenza, 88200);
  assert.equal(esito.arrivo, 88800);
  assert.equal(esito.durata, 1800);
  assert.equal(esito.chiave, '20261123');
});

test('dopo mezzanotte sceglie la corsa che arriva prima, non quella del giorno dopo', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 1200, 1, 600],        // 00:20 → 00:30 (servizio di oggi)
    [0, 0, 0, 88200, 1, 600]        // 24:30 → 24:40 (servizio di ieri)
  ]));

  const esito = routing.calcola('A', 'B', new Date(2026, 10, 24, 0, 10, 0), { maxCambi: 3 });
  assert.ok(esito);
  assert.equal(esito.richiesta, 600);
  assert.equal(esito.partenza, 1200);
  assert.equal(esito.arrivo, 1800);
  assert.equal(esito.durata, 1200);
});

test('calendario: giorno attivo, domenica e eccezioni', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600]
  ], [[1, 20260101, 20261231]])); // solo lunedì

  assert.ok(routing.calcola('A', 'B', GIORNO, { maxCambi: 3 }));
  assert.equal(routing.calcola('A', 'B', DOMENICA, { maxCambi: 3 }), null);

  routing.impostaCammini([]);
  const conAggiunta = await caricaRouting({
    fermate: ['A', 'B'],
    linee: [['L1', 3]],
    servizi: [[1, 20260101, 20261231]],
    eccezioni: { '20261122': { a: [0], r: [] } },
    corse: [[0, 0, 0, 28800, 1, 600]]
  });
  assert.ok(conAggiunta.calcola('A', 'B', DOMENICA, { maxCambi: 3 }));

  const conRimozione = await caricaRouting({
    fermate: ['A', 'B'],
    linee: [['L1', 3]],
    servizi: [[1, 20260101, 20261231]],
    eccezioni: { '20261123': { a: [], r: [0] } },
    corse: [[0, 0, 0, 28800, 1, 600]]
  });
  assert.equal(conRimozione.calcola('A', 'B', GIORNO, { maxCambi: 3 }), null);
});

test('giorni di servizio distinti: feriale e domenica', async () => {
  // Maschera 31 = lun–ven, 64 = domenica. La corsa del feriale non deve
  // comparire la domenica, e viceversa.
  const routing = await caricaRouting({
    fermate: ['A', 'B'],
    linee: [['L1', 3], ['L2', 3]],
    servizi: [[31, 20260101, 20261231], [64, 20260101, 20261231]],
    eccezioni: {},
    corse: [
      [0, 0, 0, 28800, 1, 600],   // L1 08:00, solo feriale
      [1, 1, 0, 32400, 1, 600]    // L2 09:00, solo domenica
    ]
  });

  assert.equal(routing.calcola('A', 'B', GIORNO, { maxCambi: 0 }).tappe[0].linea, 'L1');
  assert.equal(routing.calcola('A', 'B', DOMENICA, { maxCambi: 0 }).tappe[0].linea, 'L2');
});

test('tratta taglia la geometria tra le fermate, in [lon, lat]', async () => {
  const tracciati = {
    forme: [polilinea([[44.5, 11.3], [44.51, 11.31], [44.52, 11.32]])],
    posizioni: [[0, 0, 1, 1, 2, 2]],
    corse: [0]
  };
  const routing = await caricaRouting({
    fermate: ['A', 'B', 'C'],
    linee: [['L1', 3]],
    servizi: TUTTI,
    eccezioni: {},
    corse: [[0, 0, 0, 28800, 1, 600, 1, 600]]
  }, tracciati);

  assert.deepEqual(routing.tratta(0, 'A', 'C', [0, 1, 2]), [
    [11.3, 44.5], [11.31, 44.51], [11.32, 44.52]
  ]);
  assert.deepEqual(routing.tratta(0, 'A', 'B', [0, 1]), [[11.3, 44.5], [11.31, 44.51]]);
  assert.deepEqual(routing.tratta(0, 'B', 'C', [1, 2]), [[11.31, 44.51], [11.32, 44.52]]);
  assert.deepEqual(routing.tratta(0, 'A', 'C'), [
    [11.3, 44.5], [11.31, 44.51], [11.32, 44.52]
  ]);
  assert.equal(routing.tratta(-1, 'A', 'C'), null);
  assert.equal(routing.tratta(1, 'A', 'C'), null);
});

test('fermate disponibili e disponibilità del motore', async () => {
  const routing = await caricaRouting(dati([]));
  assert.equal(routing.disponibile(), true);
  assert.deepEqual(routing.fermateDisponibili(), ['A', 'B', 'C', 'D', 'E']);
});

/* ------------------------------------------------------------------ *
 * Criteri "veloce" e "ottimizzato"
 * ------------------------------------------------------------------ */

function tappaFinta(linea, partenza, arrivo, fermate, attesa) {
  return { linea: linea, partenza: partenza, arrivo: arrivo, fermate: fermate, attesa: attesa };
}

// Esito minimo con i soli campi che il punteggio usa: il pool dei test è
// costruito a mano, così i numeri sono leggibili e non dipendono dal dataset.
function esitoFinto(tappe, extra) {
  const base = extra || {};
  const esito = {
    richiesta: base.richiesta != null ? base.richiesta : 0,
    partenza: tappe[0].partenza,
    arrivo: tappe[tappe.length - 1].arrivo,
    camminoIniziale: base.camminoIniziale || 0,
    camminoFinale: base.camminoFinale || 0,
    cambi: tappe.length - 1,
    tappe: tappe
  };
  return esito;
}

test('veloce restituisce sempre l\'arrivo minore', () => {
  const routing = require('../routing');
  const veloce = esitoFinto([
    tappaFinta('20', 600, 1200, 6, 600),
    tappaFinta('25', 1500, 2100, 4, 300)
  ]);
  const lento = esitoFinto([tappaFinta('27', 600, 3000, 8, 600)]);

  assert.equal(routing.valuta([lento, veloce], 'veloce'), veloce);
  assert.equal(routing.confronta([lento, veloce]).veloce, veloce);
  assert.equal(veloce.punteggio.tempoTotale, 2100);
  assert.equal(veloce.punteggio.numeroCambi, 1);
});

test('ottimizzato riduce i cambi a parità di tempi ragionevoli', () => {
  const routing = require('../routing');
  // Veloce: 2000 s con due cambi. Ottimizzato: 2200 s (+10%) con un cambio.
  const dueCambi = esitoFinto([
    tappaFinta('20', 600, 1100, 4, 300),
    tappaFinta('25', 1200, 1700, 4, 600),
    tappaFinta('27', 1800, 2000, 4, 600)
  ]);
  const unCambio = esitoFinto([
    tappaFinta('20', 600, 1100, 6, 300),
    tappaFinta('27', 1200, 2200, 6, 60 + 600)
  ]);

  assert.equal(routing.valuta([dueCambi, unCambio], 'veloce'), dueCambi);
  assert.equal(routing.valuta([dueCambi, unCambio], 'ottimizzato'), unCambio);
});

test('ottimizzato scarta la soluzione oltre il +15%', () => {
  const routing = require('../routing');
  const veloce = esitoFinto([
    tappaFinta('20', 600, 1100, 4, 300),
    tappaFinta('25', 1200, 2000, 4, 600)
  ]);
  // 2500 s = +25%: comoda (zero cambi) ma fuori soglia.
  const comoda = esitoFinto([tappaFinta('27', 600, 2500, 12, 60 + 600)]);

  assert.equal(routing.valuta([veloce, comoda], 'ottimizzato'), veloce);
});

test('cambi uguali: a parità di attrito vince il tempo minore', () => {
  const routing = require('../routing');
  const prima = esitoFinto([
    tappaFinta('20', 600, 1100, 5, 300),
    tappaFinta('27', 1200, 2000, 5, 600)
  ]);
  const dopo = esitoFinto([
    tappaFinta('20', 600, 1100, 5, 300),
    tappaFinta('27', 1200, 2100, 5, 600)
  ]);

  assert.equal(routing.valuta([dopo, prima], 'ottimizzato'), prima);
});

test('la penalità del cambio corto batte il cambio in meno', () => {
  const routing = require('../routing');
  // Due cambi, tutti con attese tranquille (150 s: sopra la soglia di rischio).
  const sicuro = esitoFinto([
    tappaFinta('20', 600, 1100, 4, 150),
    tappaFinta('25', 1250, 1750, 4, 150),
    tappaFinta('27', 1900, 2100, 4, 150)
  ]);
  // Un cambio solo, ma con 60 s di coincidenza (rischio connessione).
  const rischioso = esitoFinto([
    tappaFinta('20', 600, 1100, 4, 300),
    tappaFinta('27', 1400, 2100, 4, 60)
  ]);

  assert.equal(routing.valuta([sicuro, rischioso], 'veloce'), sicuro);
  assert.equal(routing.valuta([sicuro, rischioso], 'ottimizzato'), sicuro);
  assert.equal(rischioso.punteggio.cambioRischioso, true);
  assert.equal(sicuro.punteggio.cambioRischioso, false);
});

test('calcolaConfronto è coerente con calcola per lo stesso criterio', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600],       // L1 A 08:00 → B 08:10
    [1, 0, 1, 29700, 1, 600]        // L2 B 08:15 → C 08:25
  ]));

  const veloce = routing.calcola('A', 'C', GIORNO, { maxCambi: 3, criterio: 'veloce' });
  const ottimizzato = routing.calcola('A', 'C', GIORNO, { maxCambi: 3, criterio: 'ottimizzato' });
  const confronto = routing.calcolaConfronto('A', 'C', GIORNO, { maxCambi: 3 });

  assert.ok(veloce.punteggio);
  assert.ok(ottimizzato.punteggio);
  assert.equal(confronto.veloce.arrivo, veloce.arrivo);
  assert.equal(confronto.ottimizzato.arrivo, ottimizzato.arrivo);
  assert.equal(confronto.veloce.punteggio.costoVeloce, veloce.punteggio.costoVeloce);
  assert.equal(confronto.ottimizzato.punteggio.costoOttimizzato, ottimizzato.punteggio.costoOttimizzato);
  assert.ok(Array.isArray(confronto.alternative));
  assert.ok(confronto.alternative.length >= 1);
});

test('il criterio assente vale veloce (retrocompatibilità)', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600],
    [1, 0, 1, 29700, 1, 600]
  ]));
  const senzaCriterio = routing.calcola('A', 'C', GIORNO, { maxCambi: 3 });
  const esplicito = routing.calcola('A', 'C', GIORNO, { maxCambi: 3, criterio: 'veloce' });
  assert.equal(senzaCriterio.arrivo, esplicito.arrivo);
  assert.equal(senzaCriterio.punteggio.costoVeloce, esplicito.punteggio.costoVeloce);
});

test('partenzeFermata elenca tutte le corse del giorno, senza i capolinea', async () => {
  const routing = await caricaRouting(dati([
    [0, 0, 0, 28800, 1, 600, 1, 600],   // L1 A 08:00 → B → C 08:20
    [0, 0, 0, 32400, 1, 600, 1, 600],   // L1 A 09:00 → B → C 09:20
    [1, 0, 1, 29100, 1, 300]            // L2 B 08:05 → C
  ]));

  const partenze = routing.partenzeFermata('A', GIORNO);
  assert.deepEqual(partenze.map((p) => p.orario), [28800, 32400]);
  assert.deepEqual(partenze.map((p) => p.linea), ['L1', 'L1']);
  assert.equal(partenze[0].capolinea, 'C');
  // A C il bus arriva e non riparte: non è una partenza.
  assert.deepEqual(routing.partenzeFermata('C', GIORNO), []);
  // A B compaiono anche le corse che proseguono verso C, in ordine di orario.
  const aB = routing.partenzeFermata('B', GIORNO);
  assert.deepEqual(aB.map((p) => p.linea), ['L2', 'L1', 'L1']);
  assert.deepEqual(aB.map((p) => p.orario), [29100, 29400, 33000]);
  assert.deepEqual(routing.partenzeFermata('Z', GIORNO), []);
});
```

## `tests/tariffe.test.js`

```javascript
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Tariffe = require('../tariffe');

// Coordinate reali: servono al prezzo del treno, che va a km.
const urbano = { nome: 'Bologna - Piazza Maggiore', zona: '500', tipo: 'bus', lat: 44.494373, lon: 11.343674 };
const extraBus = { nome: 'Imola - Autostazione', zona: '510', tipo: 'bus', lat: 44.354, lon: 11.714 };
const extraTreno = { nome: 'Imola - Stazione', zona: '510', tipo: 'treno', lat: 44.359375, lon: 11.718726 };
const stazioneBologna = { nome: 'Bologna - Stazione Centrale', zona: '500', tipo: 'entrambi', lat: 44.506234, lon: 11.342267 };

test('urbano ↔ urbano: biglietto urbano o abbonamento', () => {
  const senza = Tariffe.calcola(urbano, { ...urbano, zona: 508 }, false);
  assert.equal(senza.prezzo, 2.3);
  assert.equal(senza.badge, 'rosso');
  assert.equal(senza.avviso, null);

  const con = Tariffe.calcola(urbano, urbano, true);
  assert.equal(con.prezzo, 0);
  assert.equal(con.badge, 'verde');
  assert.equal(con.prezzoNota, 'Nessun costo aggiuntivo');
});

test('bus extraurbano: resta la tariffa a zone', () => {
  const bus = Tariffe.calcola(urbano, extraBus, false);
  assert.equal(bus.prezzo, 2.9);
  assert.equal(bus.titolo, 'Biglietto a 2 zone necessario');
});

test('treno: prezzo a km, non a zone (Bologna–Imola 34 km = 4,90 €)', () => {
  const treno = Tariffe.calcola(urbano, extraTreno, false, { treno: true });
  assert.equal(treno.prezzo, 4.9, 'la tariffa a due zone dava 3,10 €');
  assert.equal(treno.titolo, 'Biglietto regionale necessario');
  // Linea d'aria ~33 km: stessa fascia della distanza ferroviaria (34 km).
  assert.match(treno.prezzoNota, /^3[0-9] km · tariffa regionale/);

  // Senza il segnale "treno" resta la stima a zone: il prezzo del treno non si
  // applica a un itinerario che usa solo bus.
  const senzaSegnale = Tariffe.calcola(urbano, extraTreno, false);
  assert.equal(senzaSegnale.prezzo, 2.9);
});

test('treno con abbonamento urbano: serve comunque il biglietto regionale', () => {
  const con = Tariffe.calcola(stazioneBologna, extraTreno, true, { treno: true });
  assert.equal(con.prezzo, 4.9);
  assert.equal(con.badge, 'arancio');
  assert.match(con.avviso, /abbonamento urbano/);
});

test('scaglioni del treno: minimo 2,90 € e nessun prezzo oltre 200 km', () => {
  assert.equal(Tariffe.prezzoTreno(4), 2.9);
  assert.equal(Tariffe.prezzoTreno(14), 3.4);
  assert.equal(Tariffe.prezzoTreno(25), 4.0);
  assert.equal(Tariffe.prezzoTreno(34.1), 4.9);
  assert.equal(Tariffe.prezzoTreno(52), 5.7);
  assert.equal(Tariffe.prezzoTreno(99), 8.2);
  assert.equal(Tariffe.prezzoTreno(300), null);
  assert.equal(Tariffe.prezzoTreno(null), null);
});

test('extraurbano → urbano e abbonamento urbano', () => {
  const senza = Tariffe.calcola(extraBus, urbano, false);
  assert.equal(senza.prezzo, 2.9);

  const con = Tariffe.calcola(extraBus, urbano, true);
  assert.equal(con.prezzo, 2.3);
  assert.equal(con.badge, 'arancio');
  assert.match(con.avviso, /integrazione extraurbana/);
});

test('due zone extraurbane: nessun prezzo inventato', () => {
  const esito = Tariffe.calcola(extraBus, { nome: 'Vignola', zona: '591', tipo: 'treno', lat: 44.5, lon: 10.99 }, false);
  assert.equal(esito.prezzo, null);
  assert.equal(esito.badge, 'info');
  assert.match(esito.avviso, /calcolatore ufficiale/);
});

test('avvisi di confine per Zola Predosa e Sasso Marconi', () => {
  assert.match(Tariffe.avvisoConfine({ nome: 'Zola', zona: '571' }), /Zola Predosa/);
  assert.match(Tariffe.avvisoConfine({ nome: 'Sasso', zona: '581' }), /Casalecchio - Garibaldi/);
  assert.match(Tariffe.avvisoConfine({ nome: 'Marzabotto', zona: '582' }), /Casalecchio - Garibaldi/);
  assert.match(Tariffe.avvisoConfine({ nome: 'Ferrara', zona: '700' }), /integrazione extraurbana/);
});

test('zone urbane e numeri accettati come stringhe', () => {
  assert.equal(Tariffe.isZonaUrbana('500'), true);
  assert.equal(Tariffe.isZonaUrbana('509'), true);
  assert.equal(Tariffe.isZonaUrbana(510), false);
  assert.equal(Tariffe.isZonaUrbana('510'), false);
});
```

## `tests/utilita.test.js`

```javascript
const test = require('node:test');
const assert = require('node:assert');
const Utilita = require('../utilita');

test('il contrasto segue la formula WCAG', () => {
  assert.equal(Math.round(Utilita.contrasto('#FFFFFF', '#000000')), 21);
  assert.equal(Math.round(Utilita.contrasto('#FFFFFF', '#FFFFFF')), 1);
  assert.equal(Utilita.contrasto('non-un-colore', '#FFFFFF'), null);
});

test('il testo del badge resta leggibile su ogni colore di linea', () => {
  // Giallo chiaro: bianco sarebbe illeggibile, serve il nero.
  assert.equal(Utilita.testoSuColore('#FFD400'), '#1A1A1A');
  // Blu scuro: il bianco è l'unica scelta sensata.
  assert.equal(Utilita.testoSuColore('#0B3D91'), '#FFFFFF');
  // Colore mancante: si tiene quello del GTFS.
  assert.equal(Utilita.testoSuColore('', '#FFFFFF'), '#FFFFFF');
});

test('ogni scelta di testo su colore supera 4.5:1', () => {
  ['#C1121F', '#FFD400', '#7BC96F', '#0B3D91', '#8E44AD', '#E67E22', '#95A5A6'].forEach((colore) => {
    const testo = Utilita.testoSuColore(colore);
    assert.ok(Utilita.contrasto(colore, testo) >= 4.5, colore + ' con ' + testo);
  });
});

test('la cache si svuota solo oltre la soglia', () => {
  const misure = { tperzc_piedi_v4: 100, tperzc_recenti_v2: 50 };
  assert.deepEqual(Utilita.cacheDaSvuotare(misure, 1000), []);
  assert.deepEqual(Utilita.cacheDaSvuotare(misure, 120), ['tperzc_piedi_v4']);
});

test('la pulizia non tocca i dati scritti dall\'utente', () => {
  const svuotate = Utilita.cacheDaSvuotare({ tperzc_piedi_v4: 1, tperzc_recenti_v2: 9000 }, 100);
  assert.deepEqual(svuotate, ['tperzc_piedi_v4']);
  assert.equal(svuotate.indexOf('tperzc_recenti_v2'), -1);
});

test('la pulizia si ferma appena basta', () => {
  const misure = { tperzc_snap_v4: 300, tperzc_piedi_v4: 300, tperzc_storico_ritardi_v2: 300 };
  assert.deepEqual(Utilita.cacheDaSvuotare(misure, 700), ['tperzc_snap_v4']);
  assert.deepEqual(Utilita.cacheDaSvuotare(misure, 100), [
    'tperzc_snap_v4', 'tperzc_piedi_v4', 'tperzc_storico_ritardi_v2'
  ]);
});

test('l\'invito all\'installazione compare al terzo uso e una volta sola', () => {
  assert.equal(Utilita.deveMostrareInvito(2, false, false), false);
  assert.equal(Utilita.deveMostrareInvito(3, false, false), true);
  assert.equal(Utilita.deveMostrareInvito(9, true, false), false);
  assert.equal(Utilita.deveMostrareInvito(9, false, true), false);
});

test('i timeout sono diversi per tipo di chiamata', () => {
  assert.equal(Utilita.timeoutPer('fermate'), 10000);
  assert.equal(Utilita.timeoutPer('orari'), 15000);
  assert.equal(Utilita.timeoutPer('nominatim'), 5000);
  assert.equal(Utilita.timeoutPer('osrm'), 8000);
  assert.equal(Utilita.timeoutPer('hellobus'), 9000);
  // Tipo sconosciuto: si ricade sui dati statici, non su zero.
  assert.equal(Utilita.timeoutPer('boh'), 10000);
});
```

## `tests/vista.test.js`

```javascript
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Vista = require('../vista-percorso');

function corsa(extra) {
  return Object.assign({
    linea: 'RV',
    tipo: 2,
    da: 'TRN001',
    a: 'TRN010',
    partenza: 16 * 3600 + 34 * 60,
    arrivo: 16 * 3600 + 54 * 60,
    fermate: 1,
    camminoPrima: null,
    attesa: 0
  }, extra);
}

function viaggio(extra, tappa) {
  return Object.assign({
    camminoIniziale: 0,
    camminoFinale: 0,
    partenza: 16 * 3600 + 34 * 60,
    arrivo: 16 * 3600 + 54 * 60,
    cambi: 0,
    tappe: [tappa || corsa()]
  }, extra);
}

function render(e) {
  return Vista.esito({
    stato: 'ok',
    esito: e,
    opzioni: [e],
    modo: 'partenza',
    aperto: 0
  }, (id) => id);
}

test('un treno mostra “Treno”, non “1 fermata”', () => {
  const html = render(viaggio());
  assert.match(html, /Treno · 20 min/);
  assert.doesNotMatch(html, /1 fermata/);
  assert.match(html, /16:34/);
  assert.match(html, /16:54/);
  assert.match(html, /RV/);
});

test('un bus continua a mostrare il numero di fermate', () => {
  const html = render(viaggio({}, corsa({ linea: '20', tipo: 3, fermate: 1 })));
  assert.match(html, /1 fermata/);
  assert.doesNotMatch(html, /Treno · /);
});

test('tempi a piedi e totale porta-a-porta', () => {
  const e = viaggio({
    camminoIniziale: 8 * 60,
    camminoFinale: 5 * 60,
    partenza: 8 * 3600 + 10 * 60,
    arrivo: 9 * 3600
  }, corsa({
    linea: '20',
    tipo: 3,
    partenza: 8 * 3600 + 10 * 60,
    arrivo: 9 * 3600,
    fermate: 3
  }));
  const html = render(e);
  assert.match(html, /A piedi <b>8 min<\/b>/);
  assert.match(html, /A piedi <b>5 min<\/b> fino a destinazione/);
  // Si esce di casa alle 08:02 (bus alle 08:10 meno 8 min) e si arriva alle 09:05.
  assert.match(html, /08:02/);
  assert.match(html, /09:05/);
  assert.match(html, /63 min/);
});

test('nomi e linee vengono sempre escapati', () => {
  const html = render(viaggio({}, corsa({ linea: '<script>', da: '<partenza>', a: '&arrivo' })));
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /&lt;partenza&gt;/);
  assert.match(html, /&amp;arrivo/);
});

test('l’opzione compatta elenca le linee e i minuti a piedi una sola volta', () => {
  const e = viaggio({
    camminoIniziale: 5 * 60,
    camminoFinale: 4 * 60,
    tappe: [corsa({ linea: '20', tipo: 3, fermate: 4 })]
  });
  const html = render(e);
  const testa = html.slice(0, html.indexOf('opzione-corpo'));
  assert.match(testa, /opzione-linea[^>]*>20</);
  // I minuti a piedi stanno solo nel riepilogo, senza badge ripetuti.
  assert.match(testa, /9 min a piedi/);
  assert.doesNotMatch(testa, /opzione-piedi/);
  assert.equal(testa.match(/9 min a piedi/g).length, 1);
});

test('bus + treno restano distinti nella sequenza dei modi', () => {
  const e = viaggio({
    camminoIniziale: 2 * 60,
    camminoFinale: 3 * 60,
    tappe: [
      corsa({ linea: '27', tipo: 3, da: 'A', a: 'B', fermate: 5 }),
      corsa({ linea: 'REG', tipo: 2, da: 'B', a: 'C', camminoPrima: { da: 'B', secondi: 60 } })
    ]
  });
  const html = render(e);
  assert.match(html, /opzione-linea[^>]*>27</);
  assert.match(html, /opzione-linea treno[^>]*>REG</);
  assert.ok(html.indexOf('>27<') < html.indexOf('>REG<'));
});

test('orari oltre 24 ore vengono mostrati sul quadrante 00–23', () => {
  const html = render(viaggio({
    partenza: 88200,
    arrivo: 88800,
    tappe: [corsa({ partenza: 88200, arrivo: 88800 })]
  }));
  assert.match(html, /00:30/);
  assert.match(html, /00:40/);
});

test('messaggi per stazione senza orari, nessun viaggio e percorso a piedi', () => {
  const senzaOrari = Vista.esito({ stato: 'messaggio', esito: { errore: 'senza-orari' } }, (id) => id);
  assert.match(senzaOrari, /Nessuna fermata con orari entro 10 min a piedi/);

  const nessuno = Vista.esito({ stato: 'nessuno', modo: 'partenza' }, (id) => id);
  assert.match(nessuno, /Nessun viaggio a quest'ora/);

  const piedi = Vista.esito({ stato: 'piedi', piedi: { metri: 326, minuti: 6 } }, (id) => id);
  assert.match(piedi, /326 m/);
  assert.match(piedi, /6 min/);
});

test('controlli data e ora cambiano etichetta in modalità arrivo', () => {
  const partenza = Vista.controlli('2026-11-23', '08:00', 'partenza');
  assert.match(partenza, /Parti alle/);
  assert.match(partenza, /Adesso/);
  const arrivo = Vista.controlli('2026-11-23', '08:00', 'arrivo');
  assert.match(arrivo, /Arriva entro/);
  assert.match(arrivo, /Tra 1 ora/);
});

test('il percorso calcolato offre il pulsante per avviare la navigazione', () => {
  const html = render(viaggio());
  assert.match(html, /data-azione="avvia-navigazione"/);
  assert.match(html, /Avvia navigazione/);
  // Anche un tragitto tutto a piedi si può seguire sulla mappa.
  const piedi = Vista.esito({ stato: 'piedi', piedi: { metri: 326, minuti: 6 } }, (id) => id);
  assert.match(piedi, /data-azione="avvia-navigazione"/);
});

test('il percorso riserva un riquadro all’orario reale e dichiara i treni', () => {
  const html = render(viaggio());
  // Il riquadro nasce vuoto e nascosto: lo riempie l'app con il passaggio
  // reale del primo bus, quando TPER lo fornisce.
  assert.match(html, /id="live-percorso" hidden/);
  assert.match(html, /Orari programmati; il primo bus mostra il passaggio reale/);
});

test('la scheda espone quanto si è disposti a camminare, da 3 a 25 minuti', () => {
  const html = Vista.controlli('2026-11-24', '08:00', 'partenza', 15);
  assert.match(html, /id="input-camminata"/);
  assert.match(html, /type="range"/);
  assert.match(html, /min="3"/);
  assert.match(html, /max="25"/);
  assert.match(html, /value="15"/);
  assert.match(html, /15 min/);

  // Fuori scala si riporta nei limiti consentiti.
  assert.match(Vista.controlli('2026-11-24', '08:00', 'partenza', 99), /value="25"/);
  assert.match(Vista.controlli('2026-11-24', '08:00', 'partenza', 1), /value="3"/);
  assert.match(Vista.controlli('2026-11-24', '08:00', 'partenza', undefined), /value="10"/);
});
```

## `utilita.js`

```javascript
/* Muovi Bologna — rifiniture trasversali
 * Logica pura, senza DOM: la usa l'app e la verifica tests/utilita.test.js.
 */
(function (globale) {
  'use strict';

  /* Timeout per tipo di chiamata: un file di orari da 280 KB non può avere lo
   * stesso tempo di un elenco di fermate, e Nominatim va lasciato libero. */
  const TIMEOUT = {
    fermate: 10000,
    orari: 15000,
    nominatim: 5000,
    osrm: 8000,
    hellobus: 9000
  };

  /* Cache locali rigenerabili: si possono buttare senza perdere nulla di
   * scritto dall'utente (recenti, tratta, abbonamento restano). */
  const CACHE_RIGENERABILI = ['tperzc_snap_v4', 'tperzc_piedi_v4', 'tperzc_storico_ritardi_v2'];
  const SOGLIA_CACHE = 3.5 * 1024 * 1024;

  function canale(valore) {
    const v = valore / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  }

  function luminanza(hex) {
    const pulito = String(hex || '').replace('#', '');
    if (!/^[0-9a-f]{6}$/i.test(pulito)) return null;
    const r = parseInt(pulito.slice(0, 2), 16);
    const g = parseInt(pulito.slice(2, 4), 16);
    const b = parseInt(pulito.slice(4, 6), 16);
    return 0.2126 * canale(r) + 0.7152 * canale(g) + 0.0722 * canale(b);
  }

  /** Rapporto di contrasto WCAG fra due colori esadecimali (1–21). */
  function contrasto(a, b) {
    const la = luminanza(a);
    const lb = luminanza(b);
    if (la == null || lb == null) return null;
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }

  /**
   * Testo leggibile sopra un badge colorato: si sceglie fra bianco e nero il
   * colore con il contrasto migliore, così un giallo o un verde chiaro non
   * restano con testo bianco illeggibile.
   */
  function testoSuColore(sfondo, preferito) {
    if (contrasto(sfondo, '#FFFFFF') == null) return preferito || '#FFFFFF';
    const bianco = contrasto(sfondo, '#FFFFFF');
    const nero = contrasto(sfondo, '#1A1A1A');
    if (bianco >= 4.5 || nero >= 4.5) return bianco >= nero ? '#FFFFFF' : '#1A1A1A';
    return bianco >= nero ? '#FFFFFF' : '#1A1A1A';
  }

  /**
   * Chiavi da svuotare quando il localStorage è troppo pieno. `misure` è una
   * mappa chiave → byte stimati. Si svuota solo il necessario, partendo dalle
   * cache rigenerabili, così i dati dell'utente restano.
   */
  function cacheDaSvuotare(misure, soglia) {
    const limite = typeof soglia === 'number' ? soglia : SOGLIA_CACHE;
    const mappa = misure || {};
    let totale = 0;
    Object.keys(mappa).forEach((chiave) => { totale += Number(mappa[chiave]) || 0; });
    const svuotate = [];
    CACHE_RIGENERABILI.forEach((chiave) => {
      if (totale <= limite) return;
      if (mappa[chiave]) {
        totale -= Number(mappa[chiave]) || 0;
        svuotate.push(chiave);
      }
    });
    return svuotate;
  }

  /** L'invito all'installazione arriva al terzo uso e non si ripete. */
  function deveMostrareInvito(uso, visto, installata) {
    if (installata) return false;
    if (visto) return false;
    return Number(uso || 0) >= 3;
  }

  function timeoutPer(tipo) {
    return TIMEOUT[tipo] || TIMEOUT.fermate;
  }

  const API = {
    TIMEOUT: TIMEOUT,
    CACHE_RIGENERABILI: CACHE_RIGENERABILI,
    SOGLIA_CACHE: SOGLIA_CACHE,
    luminanza: luminanza,
    contrasto: contrasto,
    testoSuColore: testoSuColore,
    cacheDaSvuotare: cacheDaSvuotare,
    deveMostrareInvito: deveMostrareInvito,
    timeoutPer: timeoutPer
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else globale.Utilita = API;
})(typeof window !== 'undefined' ? window : globalThis);
```

## `vista-percorso.js`

```javascript
/* Muovi Bologna — scheda del percorso
 * Solo HTML: nessuno stato e nessun accesso ai dati dell'app. app.js passa uno
 * snapshot ({ stato, esito, opzioni, modo, ... }) e la funzione che risolve i
 * nomi delle fermate, così il rendering resta isolato e verificabile a parte.
 */
(function (globale) {
  'use strict';

  const Icone = typeof require === 'function' ? require('./icone') : globale.Icone;
  // Le impronte a 16px si leggono come due puntini: una figura intera è
  // riconoscibile anche a questa dimensione.
  const ICONA_PEDANA = Icone.svg('person-standing', 18);

  function esc(valore) {
    return String(valore == null ? '' : valore)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function due(valore) { return String(valore).padStart(2, '0'); }

  function hhmm(secondi) {
    const s = ((secondi % 86400) + 86400) % 86400;
    return due(Math.floor(s / 3600)) + ':' + due(Math.floor((s % 3600) / 60));
  }

  function minuti(secondi) { return Math.max(1, Math.round(secondi / 60)); }

  function cambiTesto(n) {
    return n === 0 ? 'diretto' : (n === 1 ? '1 cambio' : n + ' cambi');
  }

  /** Comandi data/ora sopra il percorso, più la soglia a piedi. */
  function controlli(giorno, orario, modo, camminata) {
    const arrivo = modo === 'arrivo';
    const minutiCammino = Math.min(25, Math.max(3, parseInt(camminata, 10) || 10));
    return '<div class="modo-quando" role="group" aria-label="Tipo di orario">' +
      '<button type="button" data-azione="modo-partenza" class="' + (arrivo ? '' : 'attivo') + '" aria-pressed="' + (arrivo ? 'false' : 'true') + '">Parti alle</button>' +
      '<button type="button" data-azione="modo-arrivo" class="' + (arrivo ? 'attivo' : '') + '" aria-pressed="' + (arrivo ? 'true' : 'false') + '">Arriva entro</button>' +
      '</div>' +
      '<div class="quando">' +
      '<input id="input-data" type="date" value="' + esc(giorno) + '" aria-label="Giorno">' +
      '<span class="sep"></span>' +
      '<input id="input-ora" type="time" step="300" value="' + esc(orario) + '" aria-label="' + (arrivo ? 'Ora di arrivo' : 'Ora di partenza') + '">' +
      (arrivo
        ? '<button type="button" class="adesso" data-azione="tra-un-ora">Tra 1 ora</button>'
        : '<button type="button" class="adesso" data-azione="ora-adesso">Adesso</button>') +
      '</div>' +
      // Quanto si è disposti a camminare: il pianificatore usa questa soglia per
      // le fermate raggiungibili a piedi e per i cambi a piedi.
      '<div class="camminata">' +
      '<label for="input-camminata">' + Icone.svg('person-standing', 16) + '<span>A piedi</span></label>' +
      '<input id="input-camminata" type="range" min="3" max="25" step="1" value="' + minutiCammino +
      '" aria-label="Minuti disposti a camminare" aria-valuetext="' + minutiCammino + ' minuti">' +
      '<output id="valore-camminata" for="input-camminata">' + minutiCammino + ' min</output>' +
      '</div>';
  }

  function piediHTML(testo) {
    return '<div class="piedi">' + ICONA_PEDANA + '<span>' + testo + '</span></div>';
  }

  /** Unico ingresso alla navigazione guidata con la posizione reale. */
  function navigaHTML() {
    return '<button type="button" class="btn btn-primario btn-naviga" data-azione="avvia-navigazione">' +
      Icone.svg('navigation', 16) + 'Avvia navigazione</button>';
  }

  // Sequenza compatta delle linee, nell'ordine in cui si prendono.
  // I minuti a piedi restano solo nel riepilogo: niente badge ripetuti e la
  // riga chiusa sta su una linea sola.
  function modiHTML(e) {
    const pezzi = [];
    e.tappe.forEach((tappa) => {
      const treno = tappa.tipo === 1 || tappa.tipo === 2;
      const stile = !treno && tappa.colore
        ? ' style="background:' + esc(tappa.colore) + ';color:' + esc(tappa.coloreTesto || '#FFFFFF') + '"'
        : '';
      pezzi.push('<span class="opzione-linea' + (treno ? ' treno' : '') + '"' + stile + '>' + esc(tappa.linea) + '</span>');
    });
    return pezzi.slice(0, 9).join('');
  }

  /** Itinerario completo di una singola opzione. */
  function dettaglioHTML(e, etichetta) {
    let html = '<div class="viaggio">';
    if (e.camminoIniziale > 0) {
      html += piediHTML('A piedi <b>' + minuti(e.camminoIniziale) + ' min</b>');
    }
    e.tappe.forEach((tappa, indice) => {
      if (indice > 0) {
        // L'attesa è al netto del tratto a piedi, che ha la sua riga.
        const attesa = Math.round((tappa.attesa - (tappa.camminoPrima ? tappa.camminoPrima.secondi : 0)) / 60);
        html += '<div class="cambio">Cambio' + (attesa >= 1 ? ' · ' + attesa + ' min' : '') + '</div>';
      }
      if (tappa.camminoPrima && tappa.camminoPrima.secondi >= 45) {
        const minPiedi = Math.max(1, Math.round(tappa.camminoPrima.secondi / 60));
        html += piediHTML('A piedi <b>' + minPiedi + ' min</b> fino a ' + esc(etichetta(tappa.da)));
      }
      const durata = minuti(tappa.arrivo - tappa.partenza);
      const treno = tappa.tipo === 1 || tappa.tipo === 2;
      // Il badge porta il colore ufficiale della linea, lo stesso del tracciato.
      const colore = !treno && tappa.colore
        ? ' style="background:' + esc(tappa.colore) + ';color:' + esc(tappa.coloreTesto || '#FFFFFF') + '"'
        : '';
      html += '<div class="corsa">' +
        '<span class="corsa-badge' + (treno ? ' treno' : '') + '"' + colore + '>' + esc(tappa.linea) + '</span>' +
        '<div class="corsa-corpo">' +
        '<div class="corsa-riga"><span class="corsa-ora">' + hhmm(tappa.partenza) + '</span><span class="corsa-fermata">' + esc(etichetta(tappa.da)) + '</span></div>' +
        '<div class="corsa-info">' + (treno ? 'Treno' : tappa.fermate + ' ' + (tappa.fermate === 1 ? 'fermata' : 'fermate')) + ' · ' + durata + ' min</div>' +
        '<div class="corsa-riga"><span class="corsa-ora">' + hhmm(tappa.arrivo) + '</span><span class="corsa-fermata">' + esc(etichetta(tappa.a)) + '</span></div>' +
        '</div></div>';
    });
    if (e.camminoFinale > 0) {
      html += piediHTML('A piedi <b>' + minuti(e.camminoFinale) + ' min</b> fino a destinazione');
    }
    html += '</div>';
    return html;
  }

  /** Riga compatta (collassata) di un'opzione: si apre al clic. */
  function opzioneHTML(e, indice, vista, etichetta) {
    // L'orario mostrato è quello in cui si è davvero a destinazione: dopo
    // l'ultimo bus c'è il tratto a piedi fino alla fermata scelta.
    const arrivoDestinazione = e.arrivo + (e.camminoFinale || 0);
    const uscita = Math.max(0, e.partenza - e.camminoIniziale);
    const totale = minuti(arrivoDestinazione - uscita);
    const piedi = Math.round((e.camminoIniziale + e.camminoFinale) / 60);
    const extra = piedi >= 1 ? ' · ' + piedi + ' min a piedi' : '';
    const margine = vista.modo === 'arrivo' && e.margine != null
      ? Math.round(e.margine / 60) : null;
    return '<details class="opzione" data-opzione="' + indice + '"' + (vista.aperto === indice ? ' open' : '') + '>' +
      '<summary class="opzione-testa">' +
      '<span class="opzione-orari">' + hhmm(uscita) + '<span class="freccia">→</span>' + hhmm(arrivoDestinazione) + '</span>' +
      '<span class="opzione-meta">' + totale + ' min · ' + cambiTesto(e.cambi) + esc(extra) +
      (margine != null && margine >= 0 ? ' · ' + margine + ' min di margine' : '') + '</span>' +
      '<span class="opzione-linee">' + modiHTML(e) + '</span>' +
      Icone.svg('chevron-down', 16, 'opzione-freccia') +
      '</summary>' +
      '<div class="opzione-corpo">' + dettaglioHTML(e, etichetta) + '</div>' +
      '</details>';
  }

  /**
   * Corpo della scheda: scheletro, errore, avvisi, nessun collegamento oppure
   * le opzioni di viaggio (chiuse) con cambi e tratti a piedi.
   * @param vista { stato, esito, opzioni, modo, scadenza, orario, errore, piedi, aperto }
   * @param etichetta funzione id fermata → nome breve
   */
  function esito(vista, etichetta) {
    if (vista.stato === 'idle' || vista.stato === 'caricamento') {
      return '<div class="box-messaggio"><div class="scheletro"><span></span><span></span><span></span></div></div>';
    }
    if (vista.stato === 'errore') {
      return '<div class="box-messaggio errore">Percorso non calcolato (' + esc(vista.errore) + '). Controlla la connessione.' +
        '<button class="btn btn-secondario" data-azione="riprova-percorso">Riprova</button></div>';
    }
    if (vista.stato === 'piedi') {
      return '<div class="box-messaggio">Partenza e arrivo distano ' + vista.piedi.metri + ' m: ci arrivi a piedi in circa ' +
        vista.piedi.minuti + ' min.</div>' + navigaHTML();
    }
    if (vista.stato === 'messaggio') {
      const codice = vista.esito && vista.esito.errore;
      let testo = 'Percorso non disponibile per queste fermate.';
      if (codice === 'senza-orari') testo = 'Nessuna fermata con orari entro ' + (vista.camminata || 10) + ' min a piedi: scegli una fermata bus vicina o aumenta i minuti a piedi.';
      return '<div class="box-messaggio">' + esc(testo) + '</div>';
    }
    if (vista.stato === 'nessuno') {
      const testo = vista.modo === 'arrivo'
        ? 'Nessun viaggio arriva entro le ' + esc(vista.orario || '') + '.'
        : 'Nessun viaggio a quest\'ora: di domenica e in tarda serata i bus sono pochi.';
      return '<div class="box-messaggio">' + testo +
        '<button class="btn btn-secondario" data-azione="prova-domani">Prova domani alle 08:00</button></div>';
    }

    const opzioni = vista.opzioni && vista.opzioni.length ? vista.opzioni : [vista.esito];
    let html =
      // Riempito dall'app con il passaggio reale del primo bus (o l'avviso
      // che per i treni vale l'orario programmato).
      '<div class="live-percorso" id="live-percorso" hidden></div>' +
      '<div class="opzioni">' +
      opzioni.map((e, indice) => opzioneHTML(e, indice, vista, etichetta)).join('') + '</div>' +
      // La navigazione arriva dopo le alternative: prima si sceglie il viaggio,
      // poi si parte. In cima spingeva il confronto degli orari più in basso.
      navigaHTML();
    html += '<div class="avviso nota-tracciato" id="nota-tracciato" hidden>' +
      Icone.svg('triangle-alert', 16) +
      '<span>Senza tracciato GTFS per un tratto: sulla mappa è una <b>linea diritta tratteggiata</b> tra le fermate, non il percorso reale del bus.</span></div>' +
      '<p class="nota-piccola">Orari programmati; il primo bus mostra il passaggio reale quando c\'è.</p>';
    return html;
  }

  const API = {
    controlli: controlli,
    esito: esito,
    dettaglio: dettaglioHTML,
    ICONA_PEDANA: ICONA_PEDANA
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else globale.VistaPercorso = API;
})(typeof window !== 'undefined' ? window : globalThis);
```
