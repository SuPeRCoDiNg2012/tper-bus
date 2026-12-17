import * as React from 'react';
import { Button } from '../components/ui/button.jsx';
import { traduci as t } from './testo.js';

export function StatoApp({ parti, mostraAzione, onControlla }) {
  const voci = Array.isArray(parti) ? parti : [];
  return (
    <div className="stato-dettagli">
      {voci.map((testo, indice) => (
        <p key={indice} className="stato-dettaglio">{t(testo)}</p>
      ))}
      {mostraAzione ? (
        <Button type="button" variant="secondary" onClick={onControlla}>
          {t('Controlla i servizi')}
        </Button>
      ) : null}
    </div>
  );
}
