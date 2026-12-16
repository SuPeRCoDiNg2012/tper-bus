import * as React from 'react';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { SectionHeading, Nota, Dettagli } from './ui.jsx';
import { numero, dataGiorno, dataOra, byteLeggibili, problemiDati } from './lib';

export function Dati({ quadro }) {
  const q = quadro || {};
  const dati = q.dati || {};
  const conteggi = dati.conteggi || {};
  const sistema = q.sistema || {};
  const salute = dati.salute || {};
  const problemi = problemiDati(quadro);
  const urgente = problemi.indexOf('urgente') !== -1;
  const giudizio = !quadro
    ? 'Caricamento…'
    : urgente
      ? 'Da controllare'
      : problemi.length
        ? 'Da verificare'
        : 'Dati in ordine';
  const varianteGiudizio = !quadro ? 'ok' : urgente ? 'urgente' : problemi.length ? 'attenzione' : 'ok';

  const vociStato = [
    ['Versione dataset', dati.versione || '–'],
    ['Data dataset', dati.data ? dataGiorno(dati.data) : '–'],
    ["Giorni dall'aggiornamento", dati.giorni == null ? '–' : dati.giorni],
    ['Fermate', conteggi.fermate],
    ['Linee', conteggi.linee],
    ['Corse', conteggi.corse],
    ['Forme', conteggi.forme],
    ['Indirizzi', conteggi.indirizzi],
    ['File pubblicati', dati.file && dati.file.totale],
    ['Byte totali', byteLeggibili(dati.file && dati.file.byte)]
  ];

  const vociSalute = [
    ['Differenze fermate', salute.differenze],
    ['Linee senza corse', salute.lineeSenzaCorse],
    ['Linee GTFS assenti', salute.lineeGtfsAssenti],
    ['Avvisi attivi', dati.avvisi && dati.avvisi.totale],
    ['Notizie', dati.notizie && dati.notizie.totale],
    ['Accessibilità note', dati.accessibilita && dati.accessibilita.noti],
    ['Accessibilità sconosciute', dati.accessibilita && dati.accessibilita.sconosciute],
    ['Stati accessibilità live', dati.accessibilitaLive && dati.accessibilitaLive.totale]
  ].map((voce) => [voce[0], numero(voce[1])]);

  const vociSistema = [
    ['VAPID', sistema.vapid ? 'Configurate' : 'Mancanti'],
    ['Password admin', sistema.admin ? 'Configurata' : 'Mancante'],
    ['Origini consentite', Array.isArray(sistema.origin) ? sistema.origin.join(', ') || 'Nessuna' : '–'],
    ['Configurazione salvata', sistema.configAggiornato ? dataOra(sistema.configAggiornato) : 'Mai'],
    ['Servizi salvati', sistema.serviziAggiornato ? dataOra(sistema.serviziAggiornato) : 'File incluso']
  ];

  return (
    <section>
      <SectionHeading
        occhiello="Dati e sistema"
        titolo="Salute della piattaforma"
        azione={
          <Badge id="dati-giudizio" variant={varianteGiudizio} className="min-h-[30px] px-2.5 text-xs">
            <span className="inline-block size-1.5 rounded-full bg-current" aria-hidden="true" />
            {giudizio}
          </Badge>
        }
      >
        <Nota>Conteggi, pubblicazione e controlli automatici. I valori arrivano dal Worker e dai file pubblicati.</Nota>
      </SectionHeading>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="text-sm font-semibold">Dataset</h3>
          <div id="dati-stato" className="dettagli mt-2.5">
            {quadro ? <Dettagli voci={vociStato} /> : null}
          </div>
          <Nota>La data è quella dell'ultimo aggiornamento del dataset.</Nota>
        </Card>
        <Card className="p-5">
          <h3 className="text-sm font-semibold">Salute del dataset</h3>
          <div id="dati-salute" className="dettagli mt-2.5">
            {quadro ? <Dettagli voci={vociSalute} /> : null}
          </div>
          <Nota>
            «Linee senza corse» e «linee GTFS assenti» sono controlli del report generato da{' '}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px]">scripts/verifica-linee.js</code>.
          </Nota>
        </Card>
      </div>

      <Card className="mt-4 p-5">
        <h3 className="text-sm font-semibold">Sistema</h3>
        <div id="sistema-dettagli" className="dettagli mt-2.5">
          {quadro ? <Dettagli voci={vociSistema} /> : null}
        </div>
      </Card>
    </section>
  );
}
