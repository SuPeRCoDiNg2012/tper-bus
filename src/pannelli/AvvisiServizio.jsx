import * as React from 'react';
import { traduci as t } from './testo.js';

export function AvvisiServizio({ errore, vuoto, elenco }) {
  const voci = Array.isArray(elenco) ? elenco : [];
  if (errore) {
    return (
      <p className="box">
        {t('Avvisi di servizio non disponibili: nessuna copia salvata e rete non raggiungibile. Riprova più tardi.')}
      </p>
    );
  }
  if (!voci.length) {
    return <p className="box">{t(vuoto || 'Nessun avviso attivo per oggi.')}</p>;
  }
  return (
    <div className="avvisi-elenco">
      {voci.map((avviso) => (
        <article key={avviso.id} className={'avviso-dettaglio' + (avviso.grave ? ' grave' : '')}>
          <div className="avviso-dettaglio-testa">
            <h3>{avviso.titolo}</h3>
            {avviso.perTe ? <span className="avviso-verifica avviso-per-te">{t('Per te')}</span> : null}
            {avviso.daVerificare ? <span className="avviso-verifica">{t('da verificare')}</span> : null}
          </div>
          {avviso.testo ? <p>{avviso.testo}</p> : null}
          {avviso.linee.length ? (
            <p className="avviso-linee">
              {t('Linee:')} <b>{avviso.linee.join(' · ')}</b>
            </p>
          ) : null}
          {avviso.fermate.length ? (
            <p className="avviso-linee">
              {t('Fermate:')} <b>{avviso.fermate.join(' · ')}</b>
            </p>
          ) : null}
          <p className="avviso-meta">{t(avviso.meta)}</p>
          {avviso.nota ? <p className="avviso-nota">{avviso.nota}</p> : null}
          {avviso.link ? (
            <a className="avviso-link" href={avviso.link} target="_blank" rel="noopener noreferrer">
              {t('Apri la notizia TPER')}
            </a>
          ) : null}
        </article>
      ))}
    </div>
  );
}
