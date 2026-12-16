import * as React from 'react';
import { cn } from '../lib/utils';
import { dataOra, numero } from './lib';

export function SectionHeading({ occhiello, titolo, children, azione }) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.11em] text-rosso">{occhiello}</p>
        <h2 className="text-xl font-semibold tracking-tight">{titolo}</h2>
        {children}
      </div>
      {azione}
    </div>
  );
}

export function Nota({ children, className }) {
  return <p className={cn('mt-1.5 text-[12.5px] text-muted-foreground', className)}>{children}</p>;
}

export function Esito({ id, esito, className }) {
  const testo = esito && esito.testo ? esito.testo : '';
  const errore = !!(esito && esito.errore);
  return (
    <p
      id={id}
      role="status"
      className={cn(
        'min-h-[1.25rem] text-sm',
        testo && !errore && 'font-medium text-ok',
        errore && 'font-medium text-destructive',
        className
      )}
    >
      {testo}
    </p>
  );
}

export function StoricoLista({ elenco }) {
  if (elenco === null || elenco === undefined) {
    return <span className="text-[13px] text-muted-foreground">Caricamento…</span>;
  }
  if (!elenco.length) {
    return <span className="text-[13px] text-muted-foreground">Nessun invio registrato.</span>;
  }
  return (
    <div className="space-y-2">
      {elenco.map((voce, indice) => {
        const meta = [
          'inviati ' + numero(voce.inviati),
          'falliti ' + numero(voce.falliti),
          'rimossi ' + numero(voce.rimossi)
        ];
        if (voce.linea) meta.push('linea ' + voce.linea);
        if (voce.fermata) meta.push('fermata ' + voce.fermata);
        return (
          <div key={voce.id || indice} className="voce rounded-lg border bg-card px-3 py-2.5">
            <div className="voce-testa flex flex-wrap items-baseline justify-between gap-2">
              <b className="text-sm font-semibold">{voce.titolo || 'Senza titolo'}</b>
              <span className="text-xs text-muted-foreground">{dataOra(voce.quando)}</span>
            </div>
            <div className="voce-meta text-xs text-muted-foreground">{meta.join(' · ')}</div>
            {voce.corpo ? <div className="voce-meta text-xs text-muted-foreground">{voce.corpo}</div> : null}
          </div>
        );
      })}
    </div>
  );
}

export function Dettagli({ voci }) {
  return (
    <div className="grid grid-cols-2 gap-x-5 sm:grid-cols-3">
      {voci.map((voce) => (
        <div key={voce[0]} className="flex flex-col border-t py-2">
          <b className="text-sm font-semibold tabular-nums">{voce[1] == null ? '–' : voce[1]}</b>
          <span className="text-xs text-muted-foreground">{voce[0]}</span>
        </div>
      ))}
    </div>
  );
}

export function Campo({ label, extra, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between gap-2 text-sm font-medium">
        <span>{label}</span>
        {extra}
      </span>
      {children}
    </label>
  );
}

export const checkboxClass =
  'size-4 shrink-0 cursor-pointer rounded-sm border border-input accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50';
