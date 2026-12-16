import * as React from 'react';
import { traduci as t } from './testo.js';

export function StatoApp({ parti, mostraAzione, onControlla }) {
  const voci = Array.isArray(parti) ? parti : [];
  return (
    <div className="stato-dettagli">
      {voci.map((testo, indice) => (
        <p key={indice} className="stato-dettaglio">{t(testo)}</p>
      ))}
      {mostraAzione ? (
        <button type="button" className="btn btn-tenue" onClick={onControlla}>
          {t('Controlla i servizi')}
        </button>
      ) : null}
    </div>
  );
}
