import * as React from 'react';
import { H2, P, Lista, Fuori, Interno } from '../ui.jsx';

export function Termini({ en }) {
  if (en) return <TerminiEn />;
  return <TerminiIt />;
}

function TerminiIt() {
  return (
    <>
      <P>Usando Muovi Bologna accetti queste condizioni. Se non le condividi, non usare l'app: non serve alcun account e non c'è nulla da disdire.</P>

      <H2>Che cos'è questo servizio</H2>
      <P>Muovi Bologna è un'app gratuita e senza pubblicità che mostra fermate, orari e possibili percorsi del trasporto pubblico di Bologna e dintorni. È un progetto indipendente: <b>non è un servizio TPER</b>, non è affiliata, sponsorizzata o approvata da TPER né da altri gestori, e non vende biglietti.</P>

      <H2>Uso consentito</H2>
      <Lista>
        <li>Puoi usarla per le tue esigenze personali e per uso interno alla tua organizzazione, gratuitamente.</li>
        <li>Non puoi rivenderla, usarla come servizio a pagamento, rimuovere le note su licenze e fonti, né presentarla come ufficiale.</li>
        <li>Non puoi caricarla con richieste automatiche massive né usarla per estrarre in blocco i dati dei fornitori: i servizi esterni (HelloBus, Nominatim, Valhalla, OpenFreeMap) hanno limiti d'uso propri che vanno rispettati.</li>
      </Lista>

      <H2>Orari, prezzi e percorsi sono indicativi</H2>
      <P>I dati arrivano da fonti pubbliche e da servizi in tempo reale che possono sbagliare, essere incompleti o non aggiornati. Il tempo reale dei bus dipende da HelloBus per gli arrivi e dai feed GTFS-RT di BusOne per posizioni GPS e ritardi; per i treni dipende dai feed GTFS-RT di BusOne, dove la stazione è coperta; altrove resta l'orario programmato. I prezzi sono stime calcolate dalle zone e vanno verificati. <b>Prima di partire, e soprattutto prima di salire senza biglietto, controlla sempre l'orario e la tariffa ufficiali su <Fuori href="https://www.tper.it">tper.it</Fuori>.</b></P>
      <P>L'app non è un servizio di emergenza e non sostituisce le indicazioni di TPER, del personale di bordo o delle autorità.</P>

      <H2>Limitazione di responsabilità</H2>
      <P>L'app è fornita «così com'è», senza garanzie di disponibilità, accuratezza o idoneità a uno scopo particolare. Nei limiti consentiti dalla legge, chi la pubblica non risponde di ritardi, corse perse, multe, danni o spese derivanti dall'uso o dal mancato funzionamento dell'app. Restano fermi i diritti inderogabili del consumatore previsti dal Codice del consumo (D.Lgs. 206/2005).</P>

      <H2>Proprietà intellettuale</H2>
      <P>Il codice dell'app è pubblicato nel repository indicato nella <Interno href="note-legali.html">pagina delle note legali</Interno>. I nomi «TPER», «Tper», i loghi e i marchi dei gestori di trasporto appartengono ai rispettivi titolari e sono usati solo per descrivere il servizio. La cartografia e i dati di terzi restano dei loro autori, con le licenze indicate nelle note legali.</P>

      <H2>Modifiche e interruzioni</H2>
      <P>L'app può cambiare, essere sospesa o chiusa in qualsiasi momento, anche senza preavviso: è un progetto gratuito e senza garanzia di continuità. Le modifiche a queste condizioni valgono dalla pubblicazione su questa pagina, con la data aggiornata in fondo.</P>

      <H2>Legge applicabile e foro</H2>
      <P>Si applica la legge italiana. Se sei un consumatore, il foro competente è quello del tuo luogo di residenza o domicilio; per ogni altra controversia è competente il foro del luogo in cui ha sede chi pubblica l'app.</P>

      <H2>Contatti</H2>
      <P>Segnalazioni di errori, richieste e contestazioni si inviano aprendo una segnalazione nel repository GitHub indicato nelle <Interno href="note-legali.html">note legali</Interno>.</P>
    </>
  );
}

function TerminiEn() {
  return (
    <>
      <P>By using Muovi Bologna you accept these conditions. If you don't share them, don't use the app: no account is needed and there is nothing to cancel.</P>

      <H2>What this service is</H2>
      <P>Muovi Bologna is a free, ad-free app that shows stops, times and possible routes of public transport in Bologna and surroundings. It is an independent project: <b>it is not a TPER service</b>, it is not affiliated with, sponsored or approved by TPER or other operators, and it does not sell tickets.</P>

      <H2>Permitted use</H2>
      <Lista>
        <li>You may use it for your personal needs and for internal use within your organisation, free of charge.</li>
        <li>You may not resell it, use it as a paid service, remove the licence and source notes, or present it as official.</li>
        <li>You may not load it with massive automated requests or use it to bulk-extract providers' data: the external services (HelloBus, Nominatim, Valhalla, OpenFreeMap) have their own usage limits that must be respected.</li>
      </Lista>

      <H2>Times, fares and routes are indicative</H2>
      <P>The data comes from public sources and from real-time services that can be wrong, incomplete or out of date. Bus live data depends on HelloBus for arrivals and on BusOne's GTFS-RT feeds for GPS positions and delays; train delays come from BusOne's GTFS-RT feed where the station is covered, otherwise the scheduled time remains. Prices are estimates calculated from zones and must be verified. <b>Before departing, and especially before boarding without a ticket, always check the official time and fare on <Fuori href="https://www.tper.it">tper.it</Fuori>.</b></P>
      <P>The app is not an emergency service and does not replace TPER's indications, on-board staff or the authorities.</P>

      <H2>Limitation of liability</H2>
      <P>The app is provided "as is", without guarantees of availability, accuracy or fitness for a particular purpose. To the extent permitted by law, the publisher is not liable for delays, missed buses, fines, damages or expenses arising from use or malfunction of the app. The consumer's mandatory rights under the Consumer Code (D.Lgs. 206/2005) remain unaffected.</P>

      <H2>Intellectual property</H2>
      <P>The app's code is published in the repository indicated on the <Interno href="note-legali.html">legal notes page</Interno>. The names "TPER", "Tper", the logos and the marks of transport operators belong to their respective owners and are used only to describe the service. Third-party cartography and data remain their authors', with the licences stated in the legal notes.</P>

      <H2>Changes and interruptions</H2>
      <P>The app may change, be suspended or closed at any time, even without notice: it is a free project with no guarantee of continuity. Changes to these conditions take effect from publication on this page, with the updated date at the bottom.</P>

      <H2>Applicable law and jurisdiction</H2>
      <P>Italian law applies. If you are a consumer, the competent court is that of your place of residence or domicile; for any other dispute, the court where the publisher is based is competent.</P>

      <H2>Contacts</H2>
      <P>Error reports, requests and disputes are sent by opening an issue in the GitHub repository indicated in the <Interno href="note-legali.html">legal notes</Interno>.</P>
    </>
  );
}
