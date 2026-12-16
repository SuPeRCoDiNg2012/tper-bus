import * as React from 'react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { cn } from '../lib/utils';
import { SectionHeading, Nota, Esito, StoricoLista } from './ui.jsx';
import { numero, dataOra, dataGiorno } from './lib';

function Kpi({ etichetta, id, idCard, valore, nota, idNota, attenzione, testoLungo }) {
  return (
    <div
      id={idCard}
      className={cn(
        'kpi flex min-w-0 flex-col gap-1 rounded-xl border bg-card p-4 text-card-foreground shadow-xs',
        attenzione && 'attenzione border-att-bordo bg-att-sfondo'
      )}
    >
      <span className="kpi-etichetta text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{etichetta}</span>
      <b id={id} className={cn('font-semibold leading-tight tabular-nums', testoLungo ? 'break-words text-base' : 'text-2xl')}>{valore}</b>
      <span id={idNota} className="kpi-nota text-xs text-muted-foreground">{nota}</span>
    </div>
  );
}

function Classifica({ id, elenco, caricamento }) {
  const lista = Array.isArray(elenco) ? elenco : [];
  const massimo = Math.max(1, ...lista.map((voce) => numero(voce.n)));
  return (
    <div id={id} className="classifica mt-3">
      {caricamento ? (
        <span className="vuoto text-[13px] text-muted-foreground">Caricamento…</span>
      ) : !lista.length ? (
        <span className="vuoto text-[13px] text-muted-foreground">Nessun dato disponibile.</span>
      ) : (
        <div className="space-y-1.5">
          {lista.map((voce, indice) => {
            const n = numero(voce.n);
            return (
              <div
                key={indice}
                className="voce-classifica grid grid-cols-[minmax(52px,auto)_minmax(0,1fr)_2.5rem] items-center gap-2 text-sm"
              >
                <span className="truncate font-medium">{voce.nome || '–'}</span>
                <span className="h-2 overflow-hidden rounded-full bg-muted">
                  <span
                    className="block h-full rounded-full bg-primary"
                    style={{ width: Math.max(3, Math.round(n / massimo * 100)) + '%' }}
                  />
                </span>
                <b className="text-right tabular-nums">{n}</b>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function Panoramica({ quadro, problemi, notifiche, onVai, esitoStato }) {
  const push = (quadro && quadro.push) || {};
  const sistema = (quadro && quadro.sistema) || {};
  const dati = (quadro && quadro.dati) || {};

  const giorni = Array.isArray(push.giorni) ? push.giorni : [];
  const massimoGiorni = Math.max(1, ...giorni.map((voce) => numero(voce.n)));

  const statoVapid = quadro ? (sistema.vapid ? 'Sì' : 'No') : '–';
  const statoConfigurazione = !quadro ? '–' : (sistema.configAggiornato ? dataOra(sistema.configAggiornato) : 'Mai salvata');
  const statoSevizi = !quadro ? '–' : (sistema.serviziAggiornato ? dataOra(sistema.serviziAggiornato) : 'File incluso');

  const haUrgenti = problemi.some((voce) => voce.livello === 'urgente');

  return (
    <section>
      <SectionHeading occhiello="Panoramica" titolo="Il servizio in un colpo d'occhio">
        <p id="panoramica-sottotitolo" className="sottotitolo mt-1.5 text-[13px] text-muted-foreground">
          {quadro
            ? numero(push.iscritti) + ' iscritti · ' + numero(push.nuovi7) + ' nuovi negli ultimi 7 giorni · dataset ' +
              (dati.data ? dataGiorno(dati.data) : 'non disponibile')
            : 'Caricamento…'}
        </p>
      </SectionHeading>

      <Esito id="stato-esito" esito={esitoStato} className="mb-3" />

      <div className="griglia-kpi grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi etichetta="Iscritti" id="stato-iscritti" valore={quadro ? numero(push.iscritti) : '–'} nota="alle notifiche push" />
        <Kpi etichetta="Promemoria" id="stato-promemoria" valore={quadro ? numero(push.conPromemoria) : '–'} nota="iscritti con un promemoria attivo" />
        <Kpi etichetta="Consegne" id="stato-consegne" valore={quadro ? numero(push.consegne) : '–'} nota="notifiche consegnate in totale" />
        <Kpi
          etichetta="Errori"
          id="stato-errori"
          idCard="kpi-errori"
          valore={quadro ? numero(push.conErrori) : '–'}
          nota="iscritti con errori di consegna"
          attenzione={quadro ? numero(push.conErrori) > 0 : false}
        />
        <Kpi etichetta="Nuovi · 7 giorni" id="stato-nuovi7" valore={quadro ? numero(push.nuovi7) : '–'} nota="iscrizioni recenti" />
        <Kpi etichetta="Nuovi · 30 giorni" id="stato-nuovi30" valore={quadro ? numero(push.nuovi30) : '–'} nota="iscrizioni negli ultimi 30 giorni" />
        <Kpi
          etichetta="Ultimo invio"
          id="stato-ultimo-invio"
          valore={quadro ? (push.ultimoInvio ? dataOra(push.ultimoInvio) : 'Nessuno') : '–'}
          nota="notifica più recente"
          testoLungo
        />
        <Kpi
          etichetta="Dataset"
          id="stato-dataset"
          valore={quadro ? (dati.giorni == null ? '–' : numero(dati.giorni)) : '–'}
          idNota="stato-dataset-nota"
          nota={quadro ? (dati.giorni == null ? 'data non disponibile' : (numero(dati.giorni) === 0 ? 'aggiornato oggi' : "giorni dall'aggiornamento")) : "giorni dall'aggiornamento"}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">Da controllare</h3>
            <Badge
              id="conteggio-problemi"
              variant={haUrgenti ? 'neutro-urgente' : problemi.length ? 'neutro-attenzione' : 'neutro'}
            >
              {problemi.length}
            </Badge>
          </div>
          <div id="da-controllare" className="elenco-problemi space-y-2">
            {!quadro ? (
              <span className="vuoto text-[13px] text-muted-foreground">Caricamento…</span>
            ) : !problemi.length ? (
              <div className="problema vuoto flex items-start gap-2.5 rounded-lg border border-ok-bordo bg-ok-sfondo px-3 py-2.5">
                <span className="segno mt-1.5 size-2 shrink-0 rounded-full bg-ok" aria-hidden="true" />
                <div>
                  <b className="block text-sm font-semibold">Nessun problema rilevato</b>
                  <span className="text-xs text-muted-foreground">I controlli automatici non hanno trovato cose da sistemare.</span>
                </div>
              </div>
            ) : (
              problemi.map((voce, indice) => (
                <div
                  key={indice}
                  className={cn(
                    'problema flex items-center gap-3 rounded-lg border bg-card px-3 py-2.5',
                    voce.livello === 'urgente' && 'urgente',
                    voce.livello === 'attenzione' && 'attenzione'
                  )}
                >
                  <span
                    className={cn(
                      'segno size-2 shrink-0 rounded-full',
                      voce.livello === 'urgente' ? 'bg-destructive' : 'bg-att'
                    )}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <b className="block text-sm font-semibold">{voce.titolo}</b>
                    <span className="text-xs text-muted-foreground">{voce.testo}</span>
                  </div>
                  <Button type="button" variant="secondary" size="sm" data-vai={voce.azione} onClick={() => onVai(voce.azione)}>
                    Apri
                  </Button>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="mb-3 text-sm font-semibold">Stato tecnico</h3>
          <div className="stato-tecnico space-y-0.5">
            <div className="flex items-center justify-between gap-3 border-b py-2 text-sm last:border-b-0">
              <span className="text-muted-foreground">VAPID</span>
              <b id="stato-vapid" className="font-semibold">{statoVapid}</b>
            </div>
            <div className="flex items-center justify-between gap-3 border-b py-2 text-sm last:border-b-0">
              <span className="text-muted-foreground">Servizi speciali</span>
              <b id="stato-servizi" className="font-semibold">{statoSevizi}</b>
            </div>
            <div className="flex items-center justify-between gap-3 border-b py-2 text-sm last:border-b-0">
              <span className="text-muted-foreground">Configurazione</span>
              <b id="stato-config" className="font-semibold">{statoConfigurazione}</b>
            </div>
          </div>
        </Card>
      </div>

      <Card className="mt-4 p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">Nuovi iscritti</h3>
          <Badge variant="soft">Ultimi 14 giorni</Badge>
        </div>
        <div
          id="grafico-iscritti"
          className="grafico flex h-[116px] items-end gap-1"
          aria-label="Nuovi iscritti per giorno"
        >
          {!quadro ? null : giorni.length ? (
            giorni.map((voce, indice) => {
              const n = numero(voce.n);
              const altezza = n ? Math.max(4, Math.round(n / massimoGiorni * 100)) : 2;
              const etichetta = String(voce.giorno || '').slice(8, 10) + '/' + String(voce.giorno || '').slice(5, 7);
              return (
                <div
                  key={indice}
                  className="giorno flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
                  title={etichetta + ': ' + n + ' nuovi'}
                >
                  <div className="barra w-full max-w-[18px] rounded-t-sm bg-primary/80" style={{ height: altezza + '%' }} />
                  <span className="text-[9px] leading-none text-muted-foreground">{etichetta}</span>
                </div>
              );
            })
          ) : (
            <span className="vuoto text-[13px] text-muted-foreground">Nessun dato disponibile.</span>
          )}
        </div>
        <p id="grafico-nota" className="nota-piccola mt-2 text-xs text-muted-foreground">
          {!quadro
            ? 'Caricamento…'
            : push.campione
              ? 'Calcolato su ' + numero(push.letti) + ' iscritti su ' + numero(push.iscritti) + ': il resto non è stato letto per non consumare il limite del piano.'
              : 'Calcolato su ' + numero(push.letti) + ' iscritti.'}
        </p>
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="text-sm font-semibold">Linee preferite</h3>
          <Classifica id="top-linee" elenco={push.linee} caricamento={!quadro} />
        </Card>
        <Card className="p-5">
          <h3 className="text-sm font-semibold">Fermate preferite</h3>
          <Classifica id="top-fermate" elenco={push.fermate} caricamento={!quadro} />
        </Card>
      </div>

      <Card className="mt-4 p-5">
        <h3 className="mb-3 text-sm font-semibold">Ultime notifiche</h3>
        <div id="notifiche-recenti" className="storico">
          <StoricoLista elenco={notifiche} />
        </div>
      </Card>
    </section>
  );
}
