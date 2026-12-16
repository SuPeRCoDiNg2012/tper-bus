import * as React from 'react';
import { H2, P, Nota, Lista, Tabella, Codice, Interno } from '../ui.jsx';

export function Cookie({ en }) {
  if (en) return <CookieEn />;
  return <CookieIt />;
}

const CHIAVI = (elenco) => (
  <>
    {elenco.map((chiave, indice) => (
      <React.Fragment key={chiave}>
        {indice > 0 ? <span>, </span> : null}
        <Codice>{chiave}</Codice>
      </React.Fragment>
    ))}
  </>
);

const RIGHE_IT = [
  { sezione: 'Preferenze' },
  [<Codice>tperzc_abbonamento_v1</Codice>, 'Sì/no', "Mostra il prezzo con l'abbonamento urbano"],
  [<Codice>tperzc_tema_v1</Codice>, 'Chiaro/scuro', "Mantenere il tema scelto (se non c'è, segue il sistema)"],
  [<Codice>tperzc_camminata_v1</Codice>, 'Minuti', 'Soglia oltre la quale non si cammina'],
  [<Codice>tperzc_max_cambi_v1</Codice>, 'Numero', 'Numero massimo di cambi nei percorsi'],
  [<Codice>tperzc_meno_cammino_v1</Codice>, 'Sì/No', 'Preferenza per il percorso con meno cammino'],
  [<Codice>tperzc_fermate_evitate_v1</Codice>, 'Elenco di fermate', 'Non usare quelle fermate come cambio'],
  [<Codice>tperzc_linee_evitate_v1</Codice>, 'Elenco di linee', 'Non proporre quelle linee nei percorsi'],
  [<Codice>tperzc_onboarding_visto_v1</Codice>, 'Sì/no', "Non ripetere l'invito iniziale"],
  [<Codice>tperzc_feriale_v1</Codice>, "Ora, preferito e giorno dell'ultimo invio", 'Promemoria dal lunedì al venerdì'],
  [<Codice>tperzc_affidabile_v1</Codice>, 'Sì/no', 'Preferire i percorsi con migliore affidabilità storica'],
  [<Codice>tperzc_step_free_v1</Codice>, 'Sì/no', 'Escludere le fermate con guasto live agli ascensori o agli accessi'],
  [<Codice>tperzc_feedback_avvisi_v1</Codice>, 'Conteggi e ultimo tipo di avviso', 'Migliorare gli avvisi e rispettare il silenzio di 15 minuti'],
  [<Codice>tperzc_schermo_v1</Codice>, 'Sì/no', 'Tenere acceso lo schermo mentre guardi gli orari'],
  { sezione: 'Tratta e luoghi' },
  [<Codice>tperzc_tratta_v2</Codice>, 'Fermate scelte e orario', "Riaprire l'app sull'ultimo percorso"],
  [<Codice>tperzc_quando_v1</Codice>, 'Adesso/partenza/arrivo', 'Ricordare il tipo di ricerca'],
  [<Codice>tperzc_recenti_v2</Codice>, 'Fermate e indirizzi', 'Elenco «percorsi recenti»'],
  [<Codice>tperzc_preferiti_v1</Codice>, 'Casa e lavoro', 'Scorciatoie nel pannello'],
  [<Codice>tperzc_viaggi_salvati_v1</Codice>, 'Partenza, destinazione e ora', 'Viaggi salvati nel menu'],
  [<Codice>tperzc_navigazione_v1</Codice>, 'Passo raggiunto e ora', 'Offrire di riprendere una navigazione interrotta'],
  { sezione: 'Cache dati' },
  [CHIAVI(['tperzc_fermate_v2', 'tperzc_linee_v2', 'tperzc_colori_v1', 'tperzc_versione_dati_v1', 'tperzc_avvisi_v1']), "Elenchi, colori delle linee e versione dell'ultimo aggiornamento", 'Avvio più rapido, uso offline e controllo giornaliero dei dati'],
  [CHIAVI(['tperzc_notizie_v1', 'tperzc_deviazioni_v1']), "Ultime notizie e deviazioni, con l'ora dell'ultimo aggiornamento", 'Mostrarle senza rete'],
  [CHIAVI(['tperzc_notizie_visto_v1', 'tperzc_deviazioni_visto_v1']), "Quali voci di notizie e deviazioni hai visto l'ultima volta", 'Contare le voci nuove'],
  [CHIAVI(['tperzc_avvisi_tenute_v1', 'tperzc_avvisi_mie_linee_v1']), 'Le voci che hai tenuto e la scelta del filtro', 'Ritrovare le voci scelte e il filtro «Le mie linee»'],
  [<Codice>tperzc_piedi_v4</Codice>, 'Tempi e geometrie a piedi', 'Non ricalcolare gli stessi tratti'],
  [<Codice>tperzc_accessibilita_live_v1</Codice>, 'Stato recente di ascensori e accessi, con ora', 'Mostrare il dato live anche senza rete, dichiarando quando è vecchio'],
  { sezione: 'Dati tecnici' },
  [<Codice>tperzc_errori_v1</Codice>, "Ultimi errori dell'app", 'Diagnosi, visibile solo a te nel pannello «admin»'],
  [CHIAVI(['tperzc_proxy', 'tperzc_relay']), 'Indirizzo del relay', 'Solo se ne imposti uno tuo'],
  [<>Cache del service worker (<Codice>muovi-bologna-static-*</Codice>, <Codice>muovi-bologna-data-*</Codice>, <Codice>muovi-bologna-mappa</Codice>)</>, "File dell'app, dati e tasselli della mappa", 'Funzionare senza connessione']
];

const RIGHE_EN = [
  { sezione: 'Preferences' },
  [<Codice>tperzc_abbonamento_v1</Codice>, 'Yes/no', 'Shows the price with the urban pass'],
  [<Codice>tperzc_tema_v1</Codice>, 'Light/dark', 'Keeps the chosen theme (if absent, follows the system)'],
  [<Codice>tperzc_camminata_v1</Codice>, 'Minutes', "Threshold beyond which you don't walk"],
  [<Codice>tperzc_max_cambi_v1</Codice>, 'Number', 'Maximum number of changes in routes'],
  [<Codice>tperzc_meno_cammino_v1</Codice>, 'Yes/No', 'Preference for the route with less walking'],
  [<Codice>tperzc_fermate_evitate_v1</Codice>, 'List of stops', "Don't use those stops as a change"],
  [<Codice>tperzc_linee_evitate_v1</Codice>, 'List of lines', "Doesn't propose those lines in routes"],
  [<Codice>tperzc_onboarding_visto_v1</Codice>, 'Yes/no', "Doesn't repeat the initial prompt"],
  [<Codice>tperzc_feriale_v1</Codice>, 'Time, favourite and last-sent day', 'Weekday reminder'],
  [<Codice>tperzc_affidabile_v1</Codice>, 'Yes/no', 'Prefer routes with better historical reliability'],
  [<Codice>tperzc_step_free_v1</Codice>, 'Yes/no', 'Exclude stops with a live lift or access failure'],
  [<Codice>tperzc_feedback_avvisi_v1</Codice>, 'Counts and last alert type', 'Improve alerts and honour the 15-minute silence'],
  [<Codice>tperzc_schermo_v1</Codice>, 'Yes/no', 'Keep the screen on while you look at departures'],
  { sezione: 'Route and places' },
  [<Codice>tperzc_tratta_v2</Codice>, 'Chosen stops and time', 'Reopens the app on the last route'],
  [<Codice>tperzc_quando_v1</Codice>, 'Now/departure/arrival', 'Remembers the search type'],
  [<Codice>tperzc_recenti_v2</Codice>, 'Stops and addresses', '"Recent routes" list'],
  [<Codice>tperzc_preferiti_v1</Codice>, 'Home and work', 'Shortcuts in the panel'],
  [<Codice>tperzc_viaggi_salvati_v1</Codice>, 'Departure, destination and time', 'Saved trips in the menu'],
  [<Codice>tperzc_navigazione_v1</Codice>, 'Current step and time', 'Offers to resume an interrupted navigation'],
  { sezione: 'Data cache' },
  [CHIAVI(['tperzc_fermate_v2', 'tperzc_linee_v2', 'tperzc_colori_v1', 'tperzc_avvisi_v1']), 'Line lists and colours', 'Faster start and offline use'],
  [CHIAVI(['tperzc_notizie_v1', 'tperzc_deviazioni_v1']), 'Latest news and diversions, with the last update time', 'Show them offline'],
  [CHIAVI(['tperzc_notizie_visto_v1', 'tperzc_deviazioni_visto_v1']), 'Which news and diversion items you saw last time', 'Count the new items'],
  [CHIAVI(['tperzc_avvisi_tenute_v1', 'tperzc_avvisi_mie_linee_v1']), 'The items you kept and the filter choice', 'Find your saved items and the «My lines» filter'],
  [<Codice>tperzc_piedi_v4</Codice>, 'Walking times and geometries', "Doesn't recalculate the same stretches"],
  [<Codice>tperzc_accessibilita_live_v1</Codice>, 'Recent lift and access status, with time', 'Shows live data offline too, declaring when it is old'],
  { sezione: 'Technical data' },
  [<Codice>tperzc_errori_v1</Codice>, 'Last app errors', 'Diagnosis, visible only to you in the "admin" panel'],
  [CHIAVI(['tperzc_proxy', 'tperzc_relay']), 'Relay address', 'Only if you set one yourself'],
  [<>Service worker cache (<Codice>muovi-bologna-static-*</Codice>, <Codice>muovi-bologna-data-*</Codice>, <Codice>muovi-bologna-mappa</Codice>)</>, 'App files, data and map tiles', 'Working without a connection']
];

function CookieIt() {
  return (
    <>
      <Nota><b>In breve:</b> Muovi Bologna non usa cookie e non usa il browser per riconoscerti. Non c'è quindi nessun banner da accettare: quello che serve al funzionamento è memoria tecnica locale, esente da consenso.</Nota>

      <H2>Cookie: nessuno</H2>
      <P>L'app non imposta cookie propri né di terze parti, non usa pixel, fingerprinting o identificatori pubblicitari, e non ha strumenti di statistica. Non c'è profilazione e non c'è pubblicità.</P>

      <H2>Memoria locale tecnica</H2>
      <P>Per funzionare anche senza rete, l'app salva alcune informazioni in <Codice>localStorage</Codice> e nella cache del service worker sul tuo dispositivo. Sono dati che restano lì e che nessuno riceve: servono solo a ricordare le tue scelte e a non riscaricare gli stessi file. Rientrano fra i casi di memoria tecnica esentati dal consenso (art. 122 del Codice in materia di protezione dei dati personali e linee guida del Garante del 2021).</P>

      <Tabella intestazioni={['Chiave', 'Contenuto', 'A cosa serve']} righe={RIGHE_IT} />

      <H2>Risorse esterne</H2>
      <P>La mappa, il meteo, gli indirizzi e gli orari arrivano da domini esterni (OpenFreeMap, Open-Meteo, Nominatim, Valhalla via FOSSGIS, HelloBus via relay, BusOne, RSSmixer per le deviazioni TPER, unpkg). Sono richieste di file e dati, non traccianti: l'app non installa cookie per loro conto. Come in ogni connessione, quei server vedono l'indirizzo IP della richiesta. Il dettaglio è nell'<Interno href="privacy.html">informativa privacy</Interno>.</P>

      <H2>Come cancellare tutto</H2>
      <Lista>
        <li>Dentro l'app: menu &rarr; <b>Informazioni e fonti dati</b> &rarr; <b>Cancella tutti i dati</b>. Rimuove preferenze, cache e service worker.</li>
        <li>Dal browser: impostazioni &rarr; dati dei siti &rarr; cancella i dati di questo sito.</li>
      </Lista>

      <H2>Se in futuro cambiassero le cose</H2>
      <P>Se un giorno l'app introducesse statistiche o cookie non tecnici, questa pagina verrebbe aggiornata <b>prima</b> e il consenso verrebbe chiesto in modo esplicito, con la possibilità di rifiutare senza perdere le funzioni di base. Oggi non accade.</P>
    </>
  );
}

function CookieEn() {
  return (
    <>
      <Nota><b>In short:</b> Muovi Bologna uses no cookies and does not use the browser to recognise you. So there is no banner to accept: what is needed to run is technical local memory, exempt from consent.</Nota>

      <H2>Cookies: none</H2>
      <P>The app sets no own or third-party cookies, uses no pixels, fingerprinting or advertising identifiers, and has no statistics tools. There is no profiling and no advertising.</P>

      <H2>Technical local memory</H2>
      <P>To work even offline, the app saves some information in <Codice>localStorage</Codice> and in the service worker cache on your device. It is data that stays there and that nobody receives: it only remembers your choices and avoids re-downloading the same files. It falls under technical memory exempt from consent (art. 122 of the Privacy Code and the Garante's 2021 guidelines).</P>

      <Tabella intestazioni={['Key', 'Content', 'Purpose']} righe={RIGHE_EN} />

      <H2>External resources</H2>
      <P>The map, weather, addresses and times come from external domains (OpenFreeMap, Open-Meteo, Nominatim, Valhalla via FOSSGIS, HelloBus via relay, BusOne, RSSmixer for TPER diversions, unpkg). They are file and data requests, not trackers: the app does not install cookies on their behalf. As with any connection, those servers see the request's IP address. Details are in the <Interno href="privacy.html">privacy policy</Interno>.</P>

      <H2>How to delete everything</H2>
      <Lista>
        <li>In the app: menu &rarr; <b>Info and data sources</b> &rarr; <b>Delete all data</b>. Removes preferences, cache and service worker.</li>
        <li>From the browser: settings &rarr; site data &rarr; clear this site's data.</li>
      </Lista>

      <H2>If things change in the future</H2>
      <P>If one day the app introduced statistics or non-technical cookies, this page would be updated <b>first</b> and consent would be asked for explicitly, with the option to refuse without losing basic functions. That does not happen today.</P>
    </>
  );
}
