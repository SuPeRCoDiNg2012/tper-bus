import * as React from 'react';
import { Badge } from '../components/ui/badge.jsx';
import { Button } from '../components/ui/button.jsx';
import { Card } from '../components/ui/card.jsx';
import { traduci as t } from './testo.js';

export function AvvisiServizio({ errore, vuoto, elenco }) {
  const voci = Array.isArray(elenco) ? elenco : [];
  if (errore) {
    return (
      <Card className="box">
        {t('Avvisi di servizio non disponibili: nessuna copia salvata e rete non raggiungibile. Riprova più tardi.')}
      </Card>
    );
  }
  if (!voci.length) {
    return <Card className="box">{t(vuoto || 'Nessun avviso attivo per oggi.')}</Card>;
  }
  return (
    <div className="avvisi-elenco">
      {voci.map((avviso, indice) => (
        <article
          key={avviso.id}
          className={'avviso-dettaglio scheda-entra' + (avviso.grave ? ' grave' : '')}
          style={{ '--ritardo': indice * 45 + 'ms' }}
        >
            <div className="avviso-dettaglio-testa">
              <h3>{avviso.titolo}</h3>
              {avviso.perTe ? (
                <Badge variant="outline" className="avviso-verifica avviso-per-te">{t('Per te')}</Badge>
              ) : null}
              {avviso.daVerificare ? (
                <Badge variant="soft" className="avviso-verifica">{t('da verificare')}</Badge>
              ) : null}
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
              <Button asChild variant="link" size="sm" className="avviso-link">
                <a href={avviso.link} target="_blank" rel="noopener noreferrer">
                  {t('Apri la notizia TPER')}
                </a>
              </Button>
            ) : null}
        </article>
      ))}
    </div>
  );
}
