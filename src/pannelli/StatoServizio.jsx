import * as React from 'react';
import { Badge } from '../components/ui/badge.jsx';
import { Card } from '../components/ui/card.jsx';
import { traduci } from './testo.js';

const VARIANTI = {
  ok: 'ok',
  ko: 'urgente',
  degradato: 'neutro-attenzione',
  vecchio: 'neutro-attenzione'
};

export function StatoServizio({ caricamento, voci }) {
  if (caricamento) {
    return <p className="menu-nota-notifiche">{traduci('Controllo in corso…')}</p>;
  }
  const elenco = Array.isArray(voci) ? voci : [];
  return (
    <div>
      <Card className="mb-1 overflow-hidden">
        <ul className="stato-servizio m-0 list-none p-0">
          {elenco.map((voce) => (
            <li
              key={voce.id}
              className="flex items-center gap-3 border-b border-solid border-border px-4 py-3 text-[13px] text-foreground last:border-b-0"
            >
              <span className="spazio flex-1">
                {traduci(voce.nome)}
                {voce.dettagli && voce.dettagli.length > 0 ? (
                  <small className="mt-0.5 block text-[11px] leading-snug text-muted-foreground">
                    {traduci(voce.dettagli.join(' · '))}
                  </small>
                ) : null}
              </span>
              <Badge
                variant={VARIANTI[voce.classe] || 'outline'}
                className={'esito ' + voce.classe + ' shrink-0'}
              >
                {voce.simbolo + traduci(voce.etichetta)}
              </Badge>
            </li>
          ))}
        </ul>
      </Card>
      <p className="menu-nota-notifiche">
        {traduci("Se un servizio è offline restano orari programmati, percorsi e dati già salvati. Riprova più tardi: l'app non inventa dati per riempire il vuoto.")}
      </p>
    </div>
  );
}
