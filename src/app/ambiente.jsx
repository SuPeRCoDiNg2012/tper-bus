import * as React from 'react';
import { Icona } from './base.jsx';

/* Aria, pollini, meteo orario e allerta meteo ARPAE.
 * I dati sono già pronti in app.js: qui resta solo il markup comune alla
 * scheda percorso e alla scheda fermata. */

export function AmbienteScheda({ ambiente }) {
  if (!ambiente) return null;
  const a = ambiente;
  const allerta = a.allerta;
  const livello = allerta && allerta.livello ? allerta.livello : 'verde';
  const attiva = livello !== 'verde';
  const zone = (allerta && allerta.zone) || [];
  const zoneAttive = zone.filter((z) => z.fenomeni && z.fenomeni.length);
  return (
    <section className="ambiente-scheda" aria-label="Aria, pollini e meteo">
      {allerta ? (
        <div
          className={'ambiente-allerta livello-' + livello}
          role={attiva ? 'alert' : 'status'}
          data-livello={livello}
        >
          <div className="ambiente-testa">
            <Icona nome="triangle-alert" dim={15} />
            <b>{allerta.etichetta || (attiva ? 'Allerta meteo' : 'Nessuna allerta meteo')}</b>
            {zoneAttive.length ? (
              <span className="ambiente-zone">
                {zoneAttive.map((z) => z.etichetta).join(' · ')}
              </span>
            ) : null}
          </div>
          {attiva && zoneAttive.length ? (
            <ul className="ambiente-fenomeni">
              {zoneAttive.map((z) => (
                <li key={z.codice}>
                  <b>{z.etichetta}</b>
                  {': ' + z.fenomeni.map((f) => f.nome + ' (' + f.etichetta + ')').join(' · ')}
                </li>
              ))}
            </ul>
          ) : (
            <p className="ambiente-testo">
              {attiva
                ? 'Nessun fenomeno segnalato per le zone del viaggio.'
                : (zone.length
                  ? 'Nessuna allerta attiva per ' + (zone.length === 1 ? 'la zona ' + zone[0].codice : 'le zone del viaggio') + '.'
                  : 'Nessuna allerta attiva sulle zone del viaggio.')}
            </p>
          )}
          {attiva && allerta.titolo ? <p className="ambiente-nota">{allerta.titolo}</p> : null}
          {allerta.link ? (
            <a className="ambiente-link" href={allerta.link} target="_blank" rel="noopener noreferrer">
              Bollettino ufficiale ARPAE
            </a>
          ) : null}
        </div>
      ) : (a.allertaNota ? (
        <p className="ambiente-nota" role="status">{a.allertaNota}</p>
      ) : null)}

      {a.meteo ? (
        <div className="ambiente-riga ambiente-meteo">
          <Icona nome={a.meteo.icona || 'sun'} dim={16} />
          <div className="ambiente-corpo">
            <b>{a.meteo.titolo || 'Meteo del viaggio'}</b>
            {(a.meteo.righe || []).map((riga) => (
              <span key={riga.etichetta} className="ambiente-meteo-riga">
                <strong>{riga.etichetta} {riga.ora}</strong>
                {riga.testo ? String(riga.testo).split(' · ').map((voce, indice) => (
                  <React.Fragment key={indice}>{' · '}<span className="ambiente-meteo-voce">{voce}</span></React.Fragment>
                )) : null}
              </span>
            ))}
            {a.meteo.nota ? <small className="ambiente-nota">{a.meteo.nota}</small> : null}
          </div>
        </div>
      ) : (a.meteoNota ? (
        <div className="ambiente-riga" role="status">
          <Icona nome="cloud" dim={16} />
          <div className="ambiente-corpo"><b>Meteo</b><span>{a.meteoNota}</span></div>
        </div>
      ) : null)}

      {a.aria ? (
        <div className="ambiente-riga ambiente-aria">
          <Icona nome="leaf" dim={16} />
          <div className="ambiente-corpo">
            <b>Aria e pollini</b>
            <span>{a.aria.testo || 'Dato non disponibile'}</span>
            <span>Pollini: {a.aria.pollini || 'Dato non disponibile'}</span>
          </div>
        </div>
      ) : (a.ariaNota ? (
        <div className="ambiente-riga" role="status">
          <Icona nome="leaf" dim={16} />
          <div className="ambiente-corpo"><b>Aria e pollini</b><span>{a.ariaNota}</span></div>
        </div>
      ) : null)}
    </section>
  );
}

export default AmbienteScheda;
