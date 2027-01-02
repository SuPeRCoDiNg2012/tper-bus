import * as React from 'react';
import { H2, P, Lista, Tabella, Codice, Fuori, Interno } from '../ui.jsx';

export function Privacy({ en }) {
  if (en) return <PrivacyEn />;
  return <PrivacyIt />;
}

function PrivacyIt() {
  return (
    <>
      <P>Muovi Bologna è un'app non ufficiale, non affiliata a TPER. Questa pagina dice quali dati tocca e dove finiscono, ai sensi dell'art. 13 del Regolamento UE 2016/679 (GDPR).</P>

      <H2>Titolare del trattamento</H2>
      <P>Il titolare è chi pubblica questa app: il progetto è ospitato su GitHub, all'indirizzo <Fuori href="https://github.com/SuPeRCoDiNg2012/tper-bus">github.com/SuPeRCoDiNg2012/tper-bus</Fuori>, dove puoi aprire una segnalazione per esercitare i tuoi diritti.</P>

      <H2>Dati che restano sul telefono</H2>
      <Lista>
        <li><b>Preferenze</b>: abbonamento urbano, linee da evitare, soglia a piedi, massimo cambi, preferenza per meno cammino e fermate da evitare.</li>
        <li><b>Tratta e luoghi</b>: ultimo percorso, fermate recenti, preferiti (casa, lavoro). Solo nomi e identificativi delle fermate.</li>
        <li><b>Cache</b>: orari, elenco fermate, indice degli indirizzi di Bologna, tempi a piedi, notizie e deviazioni, per non riscaricarli ogni volta.</li>
        <li><b>Segnalazioni</b>: un identificativo casuale del browser, usato solo per non far inviare due volte la stessa segnalazione.</li>
        <li><b>Log errori</b>: gli ultimi errori tecnici dell'app, visibili solo a te nel pannello «admin».</li>
      </Lista>
      <P>Sono tutti in <Codice>localStorage</Codice> e nella cache del browser. Si cancellano dal menu dell'app con <b>Informazioni e fonti dati &rarr; Cancella tutti i dati</b>, oppure cancellando i dati del sito dalle impostazioni del browser. L'elenco completo delle chiavi è nella <Interno href="cookie.html">cookie policy</Interno>.</P>

      <H2>Posizione</H2>
      <P>La posizione viene chiesta solo quando tocchi «Trova» o «Avvia la navigazione», e solo se dai il permesso al browser (base giuridica: il tuo consenso, art. 6.1.a GDPR). Serve a centrare la mappa, trovare le fermate vicine e seguire il viaggio. Non viene salvata e non viene inviata a nessun server dell'app: resta nella memoria della pagina e sparisce quando la chiudi. Puoi negare il permesso e usare l'app cercando le fermate per nome.</P>

      <H2>Ricerca a voce</H2>
      <P>Il microfono si attiva solo quando tocchi il pulsante della voce nella ricerca. L'audio lo elabora il servizio di riconoscimento vocale del browser (per esempio Google in Chrome, Apple in Safari) e non l'app: la trascrizione torna nel campo di ricerca e non viene salvata né inviata a un server dell'app. Se il browser non offre il riconoscimento, il pulsante non compare.</P>

      <H2>Cosa esce dal telefono</H2>
      <P>Le funzioni che non possono stare nel browser mandano una richiesta a un fornitore esterno. In ogni caso la richiesta contiene solo ciò che serve alla funzione, mai un profilo:</P>
      <Tabella
        intestazioni={['Fornitore', 'Cosa riceve', 'Perché']}
        righe={[
          ['TPER — HelloBus, via relay pubblico', 'Fermata, linea, orario richiesto', 'Arrivi in tempo reale'],
          ['BusOne — GTFS-RT TPER e Trenitalia', 'Richiesta del feed, indirizzo IP', 'Posizioni GPS e ritardi dei bus; ritardi dei treni'],
          ['RSSmixer — widget «Deviazioni TPER» della pagina TPER', 'Richiesta del feed, indirizzo IP', 'Deviazioni e aggiornamenti TPER'],
          ["Nominatim (OpenStreetMap)", "Il testo cercato, solo se l'indice locale non trova l'indirizzo", "Luoghi e indirizzi fuori Bologna o non presenti nell'indice locale; un indirizzo di Bologna trovato nell'indice resta sul telefono"],
          ['Valhalla (OpenStreetMap, FOSSGIS)', 'Coordinate dei punti', 'Percorsi a piedi'],
          ['OpenFreeMap', 'Coordinate della porzione di mappa', 'Cartografia'],
          ['Open-Meteo', 'Coordinate della zona', 'Meteo per i tempi a piedi, meteo orario del viaggio e qualità dell\'aria con pollini'],
          ['ARPAE Emilia-Romagna', 'Richiesta del bollettino, indirizzo IP', 'Allerta meteo ufficiale della zona'],
          ['Overpass (OpenStreetMap)', 'Coordinate dell\'area visibile della mappa', 'Bici in condivisione e colonnine di ricarica'],
          ['Cloudflare (relay degli orari)', 'Richiesta tecnica, indirizzo IP', 'Inoltro delle richieste a HelloBus'],
          ['unpkg (CDN)', 'Indirizzo IP', 'Libreria della mappa']
        ]}
      />
      <P>Questi fornitori ricevono la richiesta come qualsiasi visita a un sito: possono vedere l'indirizzo IP, come per qualunque connessione. Non c'è profilazione, non c'è pubblicità, non ci sono statistiche di terze parti, non esistono account.</P>

      <H2>Base giuridica</H2>
      <Lista>
        <li><b>Esecuzione del servizio</b> (art. 6.1.b): cercare fermate, calcolare percorsi, mostrare orari e prezzi.</li>
        <li><b>Legittimo interesse</b> (art. 6.1.f): far funzionare l'app e tenere un log tecnico locale degli errori.</li>
        <li><b>Consenso</b> (art. 6.1.a): posizione del dispositivo, che puoi revocare in ogni momento dalle impostazioni del browser.</li>
      </Lista>

      <H2>Trasferimenti fuori dall'Unione europea</H2>
      <P>I fornitori elencati sopra sono società con sede anche negli Stati Uniti (Cloudflare, unpkg, Vercel per RSSmixer) e possono trattare la richiesta fuori dall'UE sulla base delle clausole contrattuali standard della Commissione europea. Non vengono trasferiti dati tuoi conservati: solo la singola richiesta tecnica.</P>

      <H2>Conservazione</H2>
      <P>I dati locali durano finché non aggiorni l'app o non li cancelli. Gli orari e le geometrie restano in cache finché il service worker non li rinnova. Non conserviamo nulla che ti riguardi su un server.</P>

      <H2>Notifiche</H2>
      <P>Le notifiche partono solo dopo che tocchi «Notifiche» o la campanella di un preferito e concedi il permesso del browser. Servono ad avvisarti del prossimo bus, della corsa scelta, della fermata di discesa e, se attivi il push, del ritardo della corsa salvata. Con il push attivo un Worker Cloudflare conserva la sottoscrizione e i promemoria (fermata, linea, orario) e otto minuti prima della corsa chiede a HelloBus se è in ritardo: avvisa solo sopra i 2 minuti, al massimo tre volte al giorno. Nessun messaggio promozionale. Permesso e avvisi si spengono dalle impostazioni del sito o dal menu dell'app.</P>
      <P>Se segnali l'ascensore o l'accesso di una fermata, il Worker riceve solo il codice della fermata e lo stato scelto, senza nome, posizione o identificativo del dispositivo. Le segnalazioni restano sette giorni e servono a mostrare lo stato recente agli altri passeggeri; non sono verificate dall'operatore.</P>

      <H2>I tuoi diritti</H2>
      <P>Puoi chiedere accesso, rettifica, cancellazione, limitazione e portabilità dei dati, oppure opporti al trattamento (artt. 15–22 GDPR). Poiché l'app non ha account, la maggior parte dei dati è già solo sul tuo telefono e la cancellazione è immediata dal menu. Per il resto scrivi al titolare tramite il repository indicato sopra.</P>
      <P>Se ritieni che il trattamento violi la normativa puoi proporre reclamo al <Fuori href="https://www.garanteprivacy.it">Garante per la protezione dei dati personali</Fuori> o all'autorità di controllo del tuo Paese.</P>

      <H2>Minori</H2>
      <P>L'app non è rivolta a minori di 14 anni e non raccoglie consapevolmente dati che li riguardino: non ci sono account, pubblicità o profilazione.</P>

      <H2>Sicurezza</H2>
      <P>Tutte le connessioni verso l'esterno usano HTTPS. Non esiste un database di utenti da proteggere e l'app non conserva dati personali su un server.</P>

      <H2>Modifiche</H2>
      <P>Se cambia qualcosa nel trattamento dei dati, questa pagina viene aggiornata e la data in fondo cambia. Le modifiche valgono dalla pubblicazione.</P>
    </>
  );
}

function PrivacyEn() {
  return (
    <>
      <P>Muovi Bologna is an unofficial app, not affiliated with TPER. This page explains which data it touches and where it ends up, under Article 13 of EU Regulation 2016/679 (GDPR).</P>

      <H2>Data controller</H2>
      <P>The controller is whoever publishes this app: the project is hosted on GitHub at <Fuori href="https://github.com/SuPeRCoDiNg2012/tper-bus">github.com/SuPeRCoDiNg2012/tper-bus</Fuori>, where you can open an issue to exercise your rights.</P>

      <H2>Data that stays on your phone</H2>
      <Lista>
        <li><b>Preferences</b>: urban pass, lines to avoid, walking threshold, maximum changes, walk-less preference and stops to avoid.</li>
        <li><b>Route and places</b>: last route, recent stops, favourites (home, work). Only stop names and identifiers.</li>
        <li><b>Cache</b>: times, stop list, Bologna address index, walking times, news and diversions, so they don't have to be re-downloaded.</li>
        <li><b>Reports</b>: a random browser id, used only to avoid sending the same report twice.</li>
        <li><b>Error log</b>: the app's last technical errors, visible only to you in the "admin" panel.</li>
      </Lista>
      <P>All of it is in <Codice>localStorage</Codice> and in the browser cache. It can be deleted from the app menu with <b>Info and data sources &rarr; Delete all data</b>, or by clearing the site's data from the browser settings. The full list of keys is in the <Interno href="cookie.html">cookie policy</Interno>.</P>

      <H2>Location</H2>
      <P>Location is asked only when you tap "Find" or "Start navigation", and only if you grant the browser permission (legal basis: your consent, art. 6.1.a GDPR). It is used to centre the map, find nearby stops and follow the trip. It is not saved and is not sent to any app server: it stays in the page's memory and disappears when you close it. You can deny permission and use the app by searching for stops by name.</P>

      <H2>Voice search</H2>
      <P>The microphone turns on only when you tap the voice button in search. The audio is processed by the browser's speech recognition service (for example Google in Chrome, Apple in Safari), not by the app: the transcript goes back into the search field and is neither saved nor sent to an app server. If the browser does not offer speech recognition, the button is not shown.</P>

      <H2>What leaves your phone</H2>
      <P>The functions that cannot stay in the browser send a request to an external provider. In every case the request contains only what the function needs, never a profile:</P>
      <Tabella
        intestazioni={['Provider', 'What it receives', 'Why']}
        righe={[
          ['TPER — HelloBus, via public relay', 'Stop, line, requested time', 'Live arrivals'],
          ['BusOne — TPER and Trenitalia GTFS-RT', 'Feed request, IP address', 'Bus GPS positions and delays; train delays'],
          ['RSSmixer — TPER page «Deviazioni TPER» widget', 'Feed request, IP address', 'TPER diversions and updates'],
          ['Nominatim (OpenStreetMap)', 'The searched text, only when the local index has no match', 'Places and addresses outside Bologna or not in the local index; a Bologna address found in the index stays on your phone'],
          ['Valhalla (OpenStreetMap, FOSSGIS)', 'Point coordinates', 'Walking routes'],
          ['OpenFreeMap', 'Coordinates of the map portion', 'Cartography'],
          ['Open-Meteo', 'Zone coordinates', 'Weather for walking times, hourly trip weather and air quality with pollen'],
          ['ARPAE Emilia-Romagna', 'Bulletin request, IP address', 'Official weather alert for the area'],
          ['Overpass (OpenStreetMap)', 'Coordinates of the visible map area', 'Bike sharing and charging stations'],
          ['Cloudflare (time relay)', 'Technical request, IP address', 'Forwarding requests to HelloBus'],
          ['unpkg (CDN)', 'IP address', 'Map library']
        ]}
      />
      <P>These providers receive the request like any visit to a website: they can see the IP address, as with any connection. There is no profiling, no advertising, no third-party statistics, no accounts.</P>

      <H2>Legal basis</H2>
      <Lista>
        <li><b>Performance of the service</b> (art. 6.1.b): searching stops, calculating routes, showing times and fares.</li>
        <li><b>Legitimate interest</b> (art. 6.1.f): running the app and keeping a local technical error log.</li>
        <li><b>Consent</b> (art. 6.1.a): device location, which you can revoke at any time from the browser settings.</li>
      </Lista>

      <H2>Transfers outside the European Union</H2>
      <P>The providers listed above are companies with headquarters also in the United States (Cloudflare, unpkg, Vercel for RSSmixer) and may process the request outside the EU on the basis of the European Commission's standard contractual clauses. No data you have stored is transferred: only the single technical request.</P>

      <H2>Retention</H2>
      <P>Local data lasts until you update the app or delete it. Times and geometries stay in cache until the service worker renews them. We keep nothing about you on a server.</P>

      <H2>Notifications</H2>
      <P>Notifications start only after you tap "Notifications" or a favourite's bell and grant the browser permission. They alert you to the next bus, the chosen trip, the alight stop and, with push enabled, a delay on the saved trip. With push enabled a Cloudflare Worker stores the subscription and the reminders (stop, line, time) and eight minutes before the trip asks HelloBus whether it is late: it alerts only above 2 minutes, at most three times a day. No promotional messages. Permission and alerts can be turned off from the site settings or the app menu.</P>
      <P>If you report a stop's lift or access, the Worker receives only the stop code and the status you chose, with no name, location or device identifier. Reports are kept for seven days to show other passengers the recent status; they are not verified by the operator.</P>

      <H2>Your rights</H2>
      <P>You can request access, rectification, erasure, restriction and portability of data, or object to processing (art. 15–22 GDPR). Since the app has no accounts, most data is already only on your phone and deletion is immediate from the menu. For the rest, write to the controller via the repository indicated above.</P>
      <P>If you believe the processing breaches the rules, you can lodge a complaint with the <Fuori href="https://www.garanteprivacy.it">Garante per la protezione dei dati personali</Fuori> or your country's supervisory authority.</P>

      <H2>Minors</H2>
      <P>The app is not aimed at children under 14 and does not knowingly collect data about them: there are no accounts, advertising or profiling.</P>

      <H2>Security</H2>
      <P>All connections to the outside use HTTPS. There is no user database to protect and the app stores no personal data on a server.</P>

      <H2>Changes</H2>
      <P>If anything changes in the data processing, this page is updated and the date at the bottom changes. Changes take effect from publication.</P>
    </>
  );
}
