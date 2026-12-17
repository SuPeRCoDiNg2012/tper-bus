import * as React from 'react';
import { Button } from '../components/ui/button.jsx';
import { Card } from '../components/ui/card.jsx';
import { traduci } from './testo.js';

export function Dati({ chiavi, onEsporta, onCancella }) {
  const elenco = Array.isArray(chiavi) ? chiavi : [];
  return (
    <div>
      <p className="menu-nota-notifiche">
        {traduci("Queste sono tutte le chiavi che l'app scrive nel tuo telefono: preferiti, viaggi, storico ritardi, impostazioni. Nessuna di queste è inviata a un server di terze parti, e l'app non ha analytics né tracking.")}
      </p>
      <Card className="mb-1 overflow-hidden">
        <ul className="stato-servizio m-0 list-none p-0">
          {elenco.length > 0 ? (
            elenco.map((chiave) => (
              <li
                key={chiave.nome}
                className="flex items-center gap-2 border-b border-solid border-border px-4 py-3 text-[13px] text-foreground last:border-b-0"
              >
                <span className="spazio flex-1 break-all">{chiave.nome}</span>
                <span className="esito shrink-0 text-[12px] tabular-nums text-muted-foreground">{chiave.byte} byte</span>
              </li>
            ))
          ) : (
            <li className="flex items-center gap-2 px-4 py-3 text-[13px] text-foreground">
              <span className="spazio flex-1">{traduci('Niente salvato')}</span>
            </li>
          )}
        </ul>
      </Card>
      <div className="dati-azioni mt-3.5 flex gap-2">
        <Button
          type="button"
          id="dati-esporta"
          variant="outline"
          className="min-h-11 flex-1 border-solid"
          onClick={onEsporta}
        >
          {traduci('Esporta (JSON)')}
        </Button>
        <Button
          type="button"
          id="dati-cancella"
          variant="outline"
          className="pericolo min-h-11 flex-1 border-solid border-rosso text-rosso hover:text-rosso"
          onClick={onCancella}
        >
          {traduci('Cancella tutto')}
        </Button>
      </div>
      <p className="menu-nota-notifiche">
        {traduci('La cancellazione toglie preferiti, viaggi e impostazioni da questo telefono: non si può annullare. Esporta prima, se ti servono.')}
      </p>
    </div>
  );
}
