# Muovi Bologna — app Android / Play Store

Questa cartella contiene un'app Android nativa che incorpora l'interfaccia e i
dati di Muovi Bologna. Non è una Trusted Web Activity e non rimanda al sito:
gli asset web sono dentro l'APK/AAB e l'app si apre anche senza rete.

La UI resta HTML/JavaScript dentro una WebView Android (Capacitor). È la scelta
pratica per non riscrivere in Kotlin un'app web di questa dimensione; per
Android è comunque un'app installabile, con icona, splash, permessi e pacchetto
propri.

## Cosa serve

- Node.js 22 o successivo (per Capacitor e gli script di sincronizzazione).
- JDK 21.
- Android SDK con **platform 37** e **build-tools 37.0.0** (o le versioni
  richieste da `android/variables.gradle`).
- Android Studio, oppure Gradle Wrapper già incluso.
- Un account Google Play Console per pubblicare (la pubblicazione non è
  automatizzabile da qui).

Su questa macchina la toolchain è già in `.toolchain/` (JDK 21 e Android SDK),
cartella ignorata da Git. Gli script la usano automaticamente se esiste;
altrimenti servono `JAVA_HOME` e `ANDROID_HOME` impostati nella shell.

## Struttura

```text
app playstore/
├── capacitor.config.json       # appId, nome e webDir
├── package.json                # Capacitor + comandi
├── www/                        # asset web copiati (generato)
├── scripts/
│   ├── sincronizza-web.js      # copia solo gli asset necessari
│   ├── build-android.js        # lancia Gradle con la toolchain locale
│   └── genera-asset-android.py # icone launcher e splash dai PNG dell'app
├── android/                    # progetto Android Studio/Gradle
│   ├── app/src/main/           # manifest, activity, risorse
│   ├── gradlew / gradlew.bat   # Gradle Wrapper
│   └── variables.gradle        # SDK minimo/target
├── keystore.properties.example # modello per la firma
├── dist/                       # APK/AAB già compilati (generato)
└── README.md
```

## Sviluppo

```bash
cd "app playstore"
npm install
npm run sync          # copia www + cap sync android
npm run build:debug   # APK di debug
npm run open          # apre android/ in Android Studio
```

Dopo ogni modifica all'app web:

```bash
npm run sync
```

Per sapere se la copia incorporata è indietro rispetto a `../data/`, da questa
cartella:

```bash
npm run verifica-apk          # elenca soltanto
npm run verifica-apk -- --strict   # esce 1 se la copia è vecchia
```

`www/` e `android/app/src/main/assets/public/` sono generati e ignorati da Git:
la sorgente resta la cartella superiore (`tper-zone-calc/`). Se sposti la
cartella, indica il percorso con `APP_WEB_DIR`:

```bash
APP_WEB_DIR=/percorso/tper-zone-calc npm run sincronizza-web
```

Android non accetta nello stesso APK `orari.json` e `orari.json.gz` (errore
"Duplicate resources"). La sincronizzazione quindi toglie le due copie `.gz`
dagli asset Android: l'app usa il JSON non compresso, che è già il fallback
previsto dal codice. La PWA web continua a usare i file compressi.

## APK di debug

```bash
npm run build:debug
```

Output:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

L'APK di debug si installa direttamente su un telefono con `adb install`, ma
non è quello da caricare sul Play Store.

## Artefatti pronti

Le build già firmate di questa versione sono anche in `dist/` (cartella
ignorata da Git):

```text
dist/MuoviBologna-1.0.1-debug.apk
dist/MuoviBologna-1.0.1-release.apk
dist/MuoviBologna-1.0.1.aab
dist/SHA256SUMS.txt
```

L'APK di release è per test interni; il file da caricare su Play Console è
`MuoviBologna-1.0.1.aab`.

## Firma e AAB per il Play Store

La chiave di upload è già stata creata in `keystore/upload-keystore.jks` e le
sue credenziali sono in `keystore.properties` (entrambi ignorati da Git).
**Fai subito un backup di entrambi**: se perdi la chiave non potrai più
aggiornare l'app con lo stesso pacchetto.

Se invece parti da zero su un'altra macchina, crea la chiave così:

```bash
cd "app playstore"
keytool -genkeypair \
  -v -keystore keystore/upload-keystore.jks \
  -alias upload -keyalg RSA -keysize 2048 -validity 10000

cp keystore.properties.example keystore.properties
# inserisci in keystore.properties le password e l'alias scelti
```

`keystore.properties` e i file `.jks` sono in `.gitignore`: non committarli.
Fai un backup separato della chiave e delle password.

Poi:

```bash
npm run build:aab
```

Output da caricare su Play Console:

```text
android/app/build/outputs/bundle/release/app-release.aab
```

Per un APK di release, se serve per test interni:

```bash
npm run build:release-apk
```

Il certificato della chiave attuale ha impronta SHA-256
`c614792f2e3bebab22aac6fe92dc3e12a7bdb879d91841ca0b25382e355f5902`.
Quando iscrivi l'app a Play App Signing, Google conserva la chiave di firma
definitiva; questa chiave serve come upload key.

### Impostazioni già presenti

- `applicationId`: `it.muovibologna.app`
- `versionCode`: `2`
- `versionName`: `1.0.1`
- `minSdk`: 26 (Android 8)
- `compileSdk`/`targetSdk`: quelli in `android/variables.gradle`
- Permessi: Internet, stato rete, posizione approssimativa/precisa e
  notifiche su Android 13+.
- `android:usesCleartextTraffic="false"`: tutte le chiamate esterne devono
  essere HTTPS.

Se cambi `applicationId` fallo **prima** della prima pubblicazione: dopo non
puoi più cambiarlo per lo stesso store listing.

## Play Console: checklist

1. Crea l'app con nome `Muovi Bologna` e pacchetto `it.muovibologna.app`.
2. Carica `app-release.aab` nel canale di test interno o produzione.
3. Compila scheda, descrizione, icona 512×512, feature graphic e screenshot.
4. Indica l'informativa privacy: il sito pubblica già `privacy.html`; serve un
   URL HTTPS pubblico (GitHub Pages va bene).
5. Compila Data safety: l'app usa posizione, rete e notifiche; non vende dati.
6. Dichiara che l'app non è ufficiale TPER e non è affiliata a TPER.
7. Incrementa `versionCode` a ogni upload; `versionName` può restare semantico.
8. Per la produzione Google Play può richiedere una traccia di test chiusa con
   un numero minimo di tester, a seconda dell'account.

## Limiti noti dell'incapsulamento

- La mappa e gli orari live richiedono rete; fermate, percorsi, zone e calcoli
  offline restano disponibili perché i JSON sono incorporati.
- Il push remoto della PWA (Service Worker + Push API) **non è garantito**
  dentro la WebView e non è configurato Firebase Cloud Messaging. Per
  notifiche a app chiusa serve integrare FCM e un plugin Capacitor dedicato.
- I link esterni (privacy, TPER, segnalazioni) possono aprirsi nel browser di
  sistema a seconda del WebView; non sono parte del contenuto offline.
- Dati fermate e orari: la copia incorporata serve per il primo avvio e per
  l'uso offline. Con la rete l'app controlla la versione pubblicata
  all'apertura, al ritorno in primo piano e a ogni mezzanotte locale, poi la
  salva sul telefono; non serve ripubblicare l'APK a ogni aggiornamento TPER.
  Per modifiche al **codice** dell'app web resta necessario `npm run sync` e
  una nuova build.

## Asset grafici

Le icone launcher e gli splash sono generati dai PNG già presenti in
`../icons/`:

```bash
python scripts/genera-asset-android.py
```

Lo script richiede Pillow. Se cambi il marchio, rigenera e ricompila.
