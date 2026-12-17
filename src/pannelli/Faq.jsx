import * as React from 'react';
import { Search } from 'lucide-react';
import { Input } from '../components/ui/input.jsx';
import { Card } from '../components/ui/card.jsx';
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger
} from '../components/ui/accordion.jsx';
import { traduci } from './testo.js';

export const VOCI = [
  ["L'app è ufficiale TPER?", 'No: è un progetto indipendente che usa i dati aperti di TPER. Per comunicazioni ufficiali vale tper.it.'],
  ['Come segnalo un problema?', "Apri una segnalazione su GitHub (voce Contatti nel menu del browser) indicando linea, fermata e ora: senza account non possiamo risalire a te, quindi serve che la scriva tu."],
  ['Perché a volte il tempo reale non risponde?', 'Le previsioni dei bus arrivano da HelloBus, che non espone CORS: passiamo da un relay. Le posizioni GPS dei bus e i ritardi dei treni arrivano dai feed GTFS-RT pubblicati da BusOne. Se un servizio è giù restano gli orari programmati, senza ritardi o posizioni inventati.'],
  ['I miei dati sono al sicuro?', "Sì: preferiti, viaggi e impostazioni restano nel telefono. Non c'è tracking, non c'è analytics, non c'è pubblicità."],
  ['Perché manca la linea che cerco?', 'Gli orari coprono il bacino bolognese. Le fermate di altri bacini (Ferrara, Ravenna) possono non avere orari programmati: lì si vede solo il tempo reale, quando disponibile.'],
  ['Posso usarla offline?', 'Sì per fermate, orari e preferiti già scaricati. La mappa ha bisogno della rete, salvo le tessere già viste.'],
  ['Come la installo?', 'Android: menu del browser → Installa app. iPhone: Condividi → Aggiungi alla schermata Home.'],
  ['Come attivo le notifiche?', "Menu → Notifiche. Su iPhone servono iOS 16.4 o successivo e l'app aggiunta alla Home."],
  ['Come cambio lingua o dimensione del testo?', 'Menu → Impostazioni → Aspetto: lingua, dimensione, alto contrasto, caratteri leggibili.'],
  ['Perché non ci sono scooter o taxi?', "L'app è nata per il trasporto pubblico di Bologna: aggiungere altri modi significherebbe dati che non possiamo verificare."]
];

export function Faq() {
  const [cerca, setCerca] = React.useState('');
  const campo = React.useRef(null);

  React.useEffect(() => {
    if (campo.current) campo.current.focus();
  }, []);

  const filtro = cerca.trim().toLowerCase();
  const voci = VOCI.map(([domanda, risposta]) => {
    const mostrata = [traduci(domanda), traduci(risposta)];
    // Cerca nel testo mostrato e anche nell'originale italiano: una ricerca in
    // inglese trova le voci tradotte, una in italiano continua a funzionare.
    const confronto = (mostrata.join(' ') + ' ' + domanda + ' ' + risposta).toLowerCase();
    return { domanda: mostrata[0], risposta: mostrata[1], mostra: !filtro || confronto.includes(filtro) };
  });
  const trovato = voci.some((voce) => voce.mostra);

  return (
    <div>
      <div className="relative mb-3">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          ref={campo}
          id="faq-cerca"
          type="search"
          value={cerca}
          onChange={(evento) => setCerca(evento.target.value)}
          placeholder={traduci('Cerca nelle domande')}
          aria-label={traduci('Cerca nelle domande frequenti')}
          className="border-solid pl-9"
        />
      </div>
      <Card className="mb-1 px-4">
        <Accordion type="single" collapsible id="faq-elenco" className="w-full">
          {voci.map((voce, indice) => (
            <AccordionItem key={indice} value={'voce-' + indice} hidden={!voce.mostra} data-voce={indice}>
              <AccordionTrigger>{voce.domanda}</AccordionTrigger>
              <AccordionContent>
                <p>{voce.risposta}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Card>
      <p className="menu-nota-notifiche" id="faq-vuoto" hidden={trovato}>
        {traduci('Nessun risultato.')}
      </p>
    </div>
  );
}
