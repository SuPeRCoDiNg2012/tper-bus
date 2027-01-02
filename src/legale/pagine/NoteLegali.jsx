import * as React from 'react';
import { H2, P, Tabella, Codice, Fuori, Interno } from '../ui.jsx';

export function NoteLegali({ en }) {
  if (en) return <NoteLegaliEn />;
  return <NoteLegaliIt />;
}

function NoteLegaliIt() {
  return (
    <>
      <H2>App non ufficiale</H2>
      <P>Muovi Bologna è un progetto indipendente e gratuito. <b>Non è un'app ufficiale TPER</b> e non è affiliata, approvata o sponsorizzata da TPER, da Trenitalia Tper, dalla Regione Emilia-Romagna o da altri gestori del trasporto pubblico. Non vende biglietti, non gestisce abbonamenti e non fornisce assistenza per conto dei gestori.</P>

      <H2>Marchi</H2>
      <P>«TPER», «Tper», «Trenitalia», i nomi delle linee, i loghi e gli altri segni distintivi citati nell'app appartengono ai rispettivi titolari. Sono usati solo in funzione descrittiva, per indicare il servizio di cui l'app mostra gli orari, senza intento di confusione o di sfruttamento del marchio.</P>

      <H2>Fonti dei dati e licenze</H2>
      <P>I dati non sono inventati: derivano dalle fonti pubbliche elencate qui sotto. Restano dei rispettivi titolari, con le loro licenze; gli errori introdotti dalla conversione sono nostri.</P>
      <Tabella
        intestazioni={['Dato', 'Fonte', 'Licenza / condizioni']}
        righe={[
          ['Fermate, zone tariffarie, linee', 'Open data TPER / Regione Emilia-Romagna', 'CC BY 3.0 IT'],
          ['Orari dei bus', 'GTFS TPER', 'Licenza della fonte'],
          ['Orari dei treni', 'GTFS Trenitalia via BusOne + PDF ufficiali SFMBO', 'Uso non commerciale, con attribuzione BusOne'],
          ['Arrivi in tempo reale', 'HelloBus (TPER)', 'Servizio pubblico, uso tramite relay'],
          ['Posizioni GPS e ritardi dei bus', 'GTFS-RT TPER pubblicato da BusOne', 'Uso non commerciale, con attribuzione'],
          ['Ritardi dei treni', 'ViaggiaTreno API (partenze e andamentoTreno)', 'Servizio pubblico, uso tramite Worker; ripiego GTFS-RT BusOne'],
          ['Cartografia', 'OpenStreetMap tramite OpenFreeMap', 'ODbL — © OpenStreetMap contributors'],
          ['Indirizzi di Bologna', 'Numeri civici del Comune di Bologna', 'CC BY 4.0'],
          ['Luoghi e indirizzi fuori Bologna', 'Nominatim (OpenStreetMap)', "ODbL, policy d'uso di Nominatim"],
          ['Percorsi a piedi', 'Valhalla (OpenStreetMap, istanza FOSSGIS)', 'ODbL, fair use FOSSGIS'],
          ['Meteo', 'Open-Meteo', 'CC BY 4.0'],
          ['Meteo orario e qualità dell’aria', 'Open-Meteo (Forecast e Air Quality)', 'CC BY 4.0'],
          ['Allerta meteo', 'ARPAE Emilia-Romagna — Allerta meteo', 'Dati pubblici della Regione Emilia-Romagna'],
          ['Bici e colonnine sulla mappa', 'OpenStreetMap via Overpass', 'ODbL — © OpenStreetMap contributors'],
          ['Libreria della mappa', 'MapLibre GL JS, da CDN unpkg', 'BSD 3-Clause']
        ]}
      />
      <P>Prezzi e zone sono stime calcolate dai dati delle fermate: non sostituiscono il calcolatore ufficiale TPER.</P>

      <H2>Codice</H2>
      <P>Il codice dell'app è pubblicato su GitHub: <Fuori href="https://github.com/SuPeRCoDiNg2012/tper-bus">github.com/SuPeRCoDiNg2012/tper-bus</Fuori>. Le condizioni d'uso del codice sono quelle del repository.</P>

      <H2>Accessibilità</H2>
      <P>L'app punta ai requisiti essenziali delle linee guida WCAG 2.1 livello AA per quanto riguarda contrasto dei colori, dimensioni dei bersagli tattili, etichette per i lettori di schermo e rispetto dell'opzione «riduci movimento» del sistema. Non è un sito della pubblica amministrazione, quindi non è soggetta all'obbligo di dichiarazione di accessibilità previsto dalla legge 4/2004, ma i problemi di accessibilità sono considerati errori: segnalali nel repository.</P>

      <H2>Segnalare un errore</H2>
      <P>Orari sbagliati, fermate mancanti, prezzi errati o malfunzionamenti si segnalano aprendo una segnalazione nel repository, indicando linea, fermata e ora. Le segnalazioni aiutano a correggere i dati, non producono rimborsi né costituiscono reclamo verso i gestori.</P>

      <H2>Servizio di hosting e connessioni</H2>
      <P>Le pagine sono servite come file statici tramite GitHub Pages/il servizio che ospita il repository; il relay degli orari gira su Cloudflare. Nessuno di questi servizi riceve dati personali oltre alla richiesta tecnica: vedi l'<Interno href="privacy.html">informativa privacy</Interno>.</P>
    </>
  );
}

function NoteLegaliEn() {
  return (
    <>
      <H2>Unofficial app</H2>
      <P>Muovi Bologna is an independent, free project. <b>It is not an official TPER app</b> and is not affiliated with, approved or sponsored by TPER, Trenitalia Tper, the Emilia-Romagna Region or other public transport operators. It does not sell tickets, manage passes or provide assistance on the operators' behalf.</P>

      <H2>Trademarks</H2>
      <P>"TPER", "Tper", "Trenitalia", the line names, the logos and the other distinctive signs cited in the app belong to their respective owners. They are used only descriptively, to indicate the service whose times the app shows, without intent to confuse or to exploit the mark.</P>

      <H2>Data sources and licences</H2>
      <P>The data is not invented: it comes from the public sources listed below. They remain the property of their respective owners, with their licences; errors introduced by the conversion are ours.</P>
      <Tabella
        intestazioni={['Data', 'Source', 'Licence / conditions']}
        righe={[
          ['Stops, fare zones, lines', 'TPER open data / Emilia-Romagna Region', 'CC BY 3.0 IT'],
          ['Bus times', 'TPER GTFS', 'Source licence'],
          ['Train times', 'Trenitalia GTFS via BusOne + official SFMBO PDFs', 'Non-commercial use, with BusOne attribution'],
          ['Live arrivals', 'HelloBus (TPER)', 'Public service, used via relay'],
          ['Bus GPS positions and delays', 'TPER GTFS-RT published by BusOne', 'Non-commercial use, with attribution'],
          ['Train delays', 'ViaggiaTreno API (partenze and andamentoTreno)', 'Public service, used via Worker; BusOne GTFS-RT fallback'],
          ['Cartography', 'OpenStreetMap via OpenFreeMap', 'ODbL — © OpenStreetMap contributors'],
          ['Bologna addresses', 'Bologna Municipality street numbers', 'CC BY 4.0'],
          ['Places and addresses outside Bologna', 'Nominatim (OpenStreetMap)', 'ODbL, Nominatim usage policy'],
          ['Walking routes', 'Valhalla (OpenStreetMap, FOSSGIS instance)', 'ODbL, FOSSGIS fair use'],
          ['Weather', 'Open-Meteo', 'CC BY 4.0'],
          ['Hourly weather and air quality', 'Open-Meteo (Forecast and Air Quality)', 'CC BY 4.0'],
          ['Weather alert', 'ARPAE Emilia-Romagna — Allerta meteo', 'Emilia-Romagna Region public data'],
          ['Bikes and charging stations on the map', 'OpenStreetMap via Overpass', 'ODbL — © OpenStreetMap contributors'],
          ['Map library', 'MapLibre GL JS, from unpkg CDN', 'BSD 3-Clause']
        ]}
      />
      <P>Prices and zones are estimates calculated from stop data: they do not replace the official TPER calculator.</P>

      <H2>Code</H2>
      <P>The app's code is published on GitHub: <Fuori href="https://github.com/SuPeRCoDiNg2012/tper-bus">github.com/SuPeRCoDiNg2012/tper-bus</Fuori>. The conditions of use of the code are those of the repository.</P>

      <H2>Accessibility</H2>
      <P>The app aims at the essential requirements of the WCAG 2.1 level AA guidelines regarding colour contrast, touch target sizes, screen reader labels and respect of the system "reduce motion" option. It is not a public administration website, so it is not subject to the accessibility declaration obligation under law 4/2004, but accessibility problems are treated as bugs: report them in the repository.</P>

      <H2>Reporting an error</H2>
      <P>Wrong times, missing stops, wrong prices or malfunctions are reported by opening an issue in the repository, indicating line, stop and time. Reports help fix the data, do not produce refunds and do not constitute a complaint to the operators.</P>

      <H2>Hosting service and connections</H2>
      <P>The pages are served as static files via GitHub Pages/the service hosting the repository; the time relay runs on Cloudflare. None of these services receives personal data beyond the technical request: see the <Interno href="privacy.html">privacy policy</Interno>.</P>
    </>
  );
}
