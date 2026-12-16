import * as React from 'react';
import { traduci } from './testo.js';

const COLORI = {
  ok: 'text-ok',
  ko: 'text-rosso',
  degradato: 'text-[var(--attenzione-testo)]',
  vecchio: 'text-[var(--attenzione-testo)]'
};

export function StatoServizio({ caricamento, voci }) {
  if (caricamento) {
    return <p className="menu-nota-notifiche">{traduci('Controllo in corso…')}</p>;
  }
  const elenco = Array.isArray(voci) ? voci : [];
  return (
    <div>
      <ul className="stato-servizio m-0 list-none p-0">
        {elenco.map((voce) => (
          <li
            key={voce.id}
            className="flex items-center gap-2 border-b border-solid border-border py-3 text-[13px] text-foreground last:border-b-0"
          >
            <span className="spazio flex-1">
              {traduci(voce.nome)}
              {voce.dettagli && voce.dettagli.length > 0 ? (
                <small className="mt-0.5 block text-[11px] leading-snug text-muted-foreground">
                  {traduci(voce.dettagli.join(' · '))}
                </small>
              ) : null}
            </span>
            <span className={`esito ${voce.classe} shrink-0 text-[13px] ${COLORI[voce.classe] || 'text-muted-foreground'}`}>
              {voce.simbolo + traduci(voce.etichetta)}
            </span>
          </li>
        ))}
      </ul>
      <p className="menu-nota-notifiche">
        {traduci("Se un servizio è offline restano orari programmati, percorsi e dati già salvati. Riprova più tardi: l'app non inventa dati per riempire il vuoto.")}
      </p>
    </div>
  );
}
