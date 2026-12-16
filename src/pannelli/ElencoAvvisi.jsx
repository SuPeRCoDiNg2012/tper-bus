import * as React from 'react';
import { TriangleAlert, ChevronRight, Volume2, Star } from 'lucide-react';
import { traduci as t } from './testo.js';

const CITTA = [['', 'Tutte le città'], ['bologna', 'Bologna'], ['ferrara', 'Ferrara']];

function SchedaAvviso({ riga, onLinea, onTieni, onAscolta }) {
  const { chiave, titolo, href, sommario, meta, linee, scaduta, tenuta } = riga;
  return (
    <li className={'avviso-card' + (scaduta ? ' avviso-scaduta' : '')}>
      <div className="avviso-testa">
        <TriangleAlert size={22} className="avviso-ico" aria-hidden="true" />
        {href ? (
          <a className="avviso-titolo" href={href} target="_blank" rel="noopener noreferrer">{titolo}</a>
        ) : (
          <span className="avviso-titolo">{titolo}</span>
        )}
        {href ? <ChevronRight size={18} className="avviso-freccia" aria-hidden="true" /> : null}
      </div>
      {sommario ? <p className="avviso-testo">{sommario}</p> : null}
      {linee.length > 0 ? (
        <div className="avviso-linee">
          {linee.map((linea) => (
            <button
              key={linea.nome}
              type="button"
              className="avviso-linea"
              data-linea={linea.nome}
              aria-label={t('Apri la linea ' + linea.nome)}
              style={linea.sfondo ? { background: linea.sfondo, color: linea.inchiostro } : undefined}
              onClick={() => onLinea(linea.nome)}
            >
              {linea.nome}
            </button>
          ))}
        </div>
      ) : null}
      <div className="avviso-piede">
        <span className="avviso-meta">
          {meta.testo ? <time dateTime={meta.iso}>{t(meta.testo)}</time> : null}
          {meta.fonte ? (
            <>
              <span>·</span>
              <span>{t(meta.fonte)}</span>
            </>
          ) : null}
        </span>
        <span className="avviso-azioni">
          <button
            type="button"
            className="avviso-azione"
            data-ascolta={chiave}
            aria-label={t('Ascolta questa voce')}
            onClick={() => onAscolta(chiave)}
          >
            <Volume2 size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="avviso-azione avviso-tieni"
            data-tieni={chiave}
            aria-pressed={tenuta ? 'true' : 'false'}
            aria-label={t(tenuta ? 'Togli dai tenuti' : 'Tieni questa')}
            onClick={() => onTieni(chiave)}
          >
            <Star size={18} fill={tenuta ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
          {scaduta ? (
            <span className="avviso-tipo avviso-tipo-scaduta">{t('Scaduta')}</span>
          ) : linee.length > 0 ? (
            <span className="avviso-tipo">{t('Bus')}</span>
          ) : null}
        </span>
      </div>
    </li>
  );
}

export function ElencoAvvisi({
  id, filtri, stato, righe, vuoto, riepilogo, focusTieni,
  onCerca, onMie, onCitta, onTutte, onRiprova, onTieni, onAscolta, onLinea, onFocusFatto
}) {
  const radice = React.useRef(null);

  React.useEffect(() => {
    if (!focusTieni || !radice.current) return;
    const tasto = radice.current.querySelector('[data-tieni="' + focusTieni.replace(/"/g, '\\"') + '"]');
    if (tasto) tasto.focus();
    if (onFocusFatto) onFocusFatto();
  }, [focusTieni, righe, onFocusFatto]);

  return (
    <div ref={radice}>
      <div className="avvisi-filtri" id={id + '-filtri'}>
        <input
          type="search"
          className="avvisi-cerca"
          id={id + '-cerca'}
          placeholder={t('Cerca via, linea o quartiere')}
          aria-label={t('Cerca nelle voci')}
          value={filtri.cercaTesto}
          onChange={(evento) => onCerca(evento.target.value)}
        />
        <div className="avvisi-scelte" role="group" aria-label={t('Filtri delle voci')}>
          {filtri.mieCount > 0 ? (
            <button
              type="button"
              className="chip-avviso"
              data-mie="1"
              aria-pressed={filtri.mie ? 'true' : 'false'}
              onClick={onMie}
            >
              {t('Le mie linee (' + filtri.mieCount + ')')}
            </button>
          ) : null}
          {CITTA.map(([valore, testo]) => (
            <button
              key={valore || 'tutte'}
              type="button"
              className="chip-avviso"
              data-citta={valore}
              aria-pressed={filtri.citta === valore ? 'true' : 'false'}
              onClick={() => onCitta(valore)}
            >
              {t(testo)}
            </button>
          ))}
        </div>
        {filtri.mieCount > 0 ? null : (
          <p className="menu-nota-notifiche">
            {t('Aggiungi un preferito, una linea da evitare o salva un viaggio per usare «Le mie linee».')}
          </p>
        )}
      </div>
      <p className="menu-nota-notifiche" id={id + '-stato'} aria-live="polite">
        {stato.caricamento ? (
          t(stato.testoCarico)
        ) : stato.errore ? (
          <>
            {t(stato.testoErrore)}{' '}
            <button type="button" className="notizie-riprova" id={id + '-riprova'} onClick={onRiprova}>
              {t('Riprova')}
            </button>
          </>
        ) : (
          <>
            {stato.quando ? <span className="avvisi-quando">{t(stato.quando)}</span> : null}
            {stato.nota ? <> <span className="avvisi-nota">{t(stato.nota)}</span></> : null}
            {stato.lettura ? <> <span className="avvisi-lettura">{t('letto ' + stato.lettura)}</span></> : null}
            {' '}
            <button
              type="button"
              className="notizie-riprova"
              data-riprova-pannello="1"
              aria-label={t('Riprova ad aggiornare')}
              onClick={onRiprova}
            >
              {t('Riprova')}
            </button>
          </>
        )}
      </p>
      <p className="avvisi-riepilogo" aria-live="polite" hidden={!riepilogo}>
        {riepilogo ? (
          <>
            {t(riepilogo)}{' '}
            <button type="button" className="avvisi-mostra-tutte" data-tutte="1" onClick={onTutte}>
              {t('Torna a tutte')}
            </button>
          </>
        ) : null}
      </p>
      <ul className="notizie-elenco avvisi-elenco" id={id + '-elenco'}>
        {vuoto ? (
          <li className="notizia">
            <p className="notizia-testo">{t(vuoto)}</p>
          </li>
        ) : (
          righe.map((riga) => (
            <SchedaAvviso
              key={riga.chiave}
              riga={riga}
              onLinea={onLinea}
              onTieni={onTieni}
              onAscolta={onAscolta}
            />
          ))
        )}
      </ul>
      <p className="menu-nota-notifiche">
        {t('Pubblicate da TPER. Restano salvate sul telefono per leggerle anche senza rete.')}
      </p>
    </div>
  );
}
