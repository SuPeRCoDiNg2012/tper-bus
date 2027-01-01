import * as React from 'react';
import { Icona, Button } from './base.jsx';
import { eseguiAzione } from './azioni.js';

/* Dettaglio del mezzo: pannello unico sotto la Shell, aperto dal badge.
 * Per le unità senza modello mostra solo la matricola e lo stato; per le
 * serie TPER mostra modello, alimentazione, lunghezza e foto. */
function SchedaMezzo({ shell }) {
  const m = shell.mezzoScheda;
  if (!m) return null;
  const ok = m.stato === 'ok';
  const altro = m.stato === 'altro-operatore';
  return (
    <>
      <div className="velo mezzo-velo" id="mezzo-velo" onClick={() => eseguiAzione('mezzo-chiudi')} />
      <section className="mezzo-scheda" id="mezzo-scheda" role="dialog" aria-modal="true" aria-labelledby="mezzo-titolo">
        <div className="mezzo-testa">
          <h2 id="mezzo-titolo">Dettagli del mezzo</h2>
          <Button
            variant="ghost"
            size="icon"
            className="icona"
            type="button"
            id="mezzo-chiudi"
            aria-label="Chiudi il dettaglio del mezzo"
            onClick={() => eseguiAzione('mezzo-chiudi')}
          >
            <Icona nome="x" dim={18} />
          </Button>
        </div>
        {ok && m.foto ? (
          <img className="mezzo-foto" src={m.foto} alt={m.modello || ''} width="640" height="360" loading="lazy" decoding="async" />
        ) : ok ? (
          <div className="mezzo-foto mezzo-foto-vuota">Foto non disponibile</div>
        ) : null}
        {!ok && altro ? (
          <p className="mezzo-stato">
            <span className="mezzo-badge mezzo-badge-neutro">
              <Icona nome="bus-front" dim={14} />
              <span className="mezzo-badge-testo">Altro operatore</span>
            </span>
          </p>
        ) : null}
        <dl className="mezzo-dati">
          <div><dt>Matricola</dt><dd>{m.matricola}</dd></div>
          {ok ? (
            <>
              <div><dt>Modello</dt><dd>{m.modello}</dd></div>
              <div><dt>Alimentazione</dt><dd>{m.alimentazione}</dd></div>
              <div><dt>Lunghezza</dt><dd>{m.tipo}</dd></div>
            </>
          ) : (
            <div><dt>Modello</dt><dd>Modello non disponibile</dd></div>
          )}
        </dl>
        {ok ? <p className="mezzo-fonte">Dati e foto: TPLItalia</p> : null}
      </section>
    </>
  );
}

export { SchedaMezzo };
