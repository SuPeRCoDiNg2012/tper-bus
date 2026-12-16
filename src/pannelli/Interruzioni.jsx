import * as React from 'react';
import { traduci as t } from './testo.js';

export function Interruzioni({ elenco }) {
  const voci = Array.isArray(elenco) ? elenco : [];
  if (!voci.length) {
    return (
      <p className="box">
        {t('Nessuna interruzione verificata e attiva oggi. Gli avvisi non verificati restano separati.')}
      </p>
    );
  }
  return (
    <>
      <p className="nota-piccola">
        {t('Solo avvisi verificati con gravità alta e una parola di interruzione nel testo: non sono tutte le notizie TPER.')}
      </p>
      <div className="interruzioni-elenco">
        {voci.map((voce) => (
          <article key={voce.chiave} className="interruzione">
            <h3>{voce.titolo}</h3>
            {voce.testo ? <p>{voce.testo}</p> : null}
            {voce.linee.length ? (
              <p className="interruzione-linee">{t('Linee: ' + voce.linee.join(' · '))}</p>
            ) : null}
            {voce.fermate.length ? (
              <p className="interruzione-fermate">
                {t('Fermate:')}{' '}
                {voce.fermate.map((fermata, indice) => (
                  <React.Fragment key={fermata.id}>
                    {indice > 0 ? ' ' : ''}
                    <button type="button" className="chip-pref" data-interruzione-fermata={fermata.id}>
                      {fermata.nome}
                    </button>
                  </React.Fragment>
                ))}
              </p>
            ) : null}
            <p className="interruzione-meta">{t(voce.meta)}</p>
            <div className="interruzione-azioni">
              {voce.lineaAlternativa ? (
                <button type="button" className="btn btn-primario" data-interruzione-alternativa={voce.lineaAlternativa}>
                  {t('Cerca alternativa senza ' + voce.lineaAlternativa)}
                </button>
              ) : null}
              {voce.fonteUrl ? (
                <a className="btn btn-tenue" href={voce.fonteUrl} target="_blank" rel="noopener noreferrer">
                  {t('Fonte')}
                </a>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
