import * as React from 'react';
import { Button } from '../components/ui/button.jsx';
import { Card } from '../components/ui/card.jsx';
import { traduci as t } from './testo.js';

export function Interruzioni({ elenco }) {
  const voci = Array.isArray(elenco) ? elenco : [];
  if (!voci.length) {
    return (
      <Card className="box">
        {t('Nessuna interruzione verificata e attiva oggi. Gli avvisi non verificati restano separati.')}
      </Card>
    );
  }
  return (
    <>
      <p className="nota-piccola">
        {t('Solo avvisi verificati con gravità alta e una parola di interruzione nel testo: non sono tutte le notizie TPER.')}
      </p>
      <div className="interruzioni-elenco">
        {voci.map((voce, indice) => (
          <article
            key={voce.chiave}
            className="interruzione scheda-entra"
            style={{ '--ritardo': indice * 45 + 'ms' }}
          >
              <h3>{voce.titolo}</h3>
              {voce.testo ? <p>{voce.testo}</p> : null}
              {voce.linee.length ? (
                <p className="interruzione-linee">{t('Linee: ' + voce.linee.join(' · '))}</p>
              ) : null}
              {voce.fermate.length ? (
                <p className="interruzione-fermate">
                  {t('Fermate:')}{' '}
                  {voce.fermate.map((fermata, posizione) => (
                    <React.Fragment key={fermata.id}>
                      {posizione > 0 ? ' ' : ''}
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="chip-pref"
                        data-interruzione-fermata={fermata.id}
                      >
                        {fermata.nome}
                      </Button>
                    </React.Fragment>
                  ))}
                </p>
              ) : null}
              <p className="interruzione-meta">{t(voce.meta)}</p>
              <div className="interruzione-azioni">
                {voce.lineaAlternativa ? (
                  <Button
                    type="button"
                    className="min-h-11 text-[13px]"
                    data-interruzione-alternativa={voce.lineaAlternativa}
                  >
                    {t('Cerca alternativa senza ' + voce.lineaAlternativa)}
                  </Button>
                ) : null}
                {voce.fonteUrl ? (
                  <Button asChild variant="outline" className="min-h-11 text-[13px]">
                    <a href={voce.fonteUrl} target="_blank" rel="noopener noreferrer">
                      {t('Fonte')}
                    </a>
                  </Button>
                ) : null}
              </div>
          </article>
        ))}
      </div>
    </>
  );
}
