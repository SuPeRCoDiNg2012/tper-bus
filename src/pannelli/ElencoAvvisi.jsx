import * as React from 'react';
import { TriangleAlert, ChevronRight, Volume2, Star, Search } from 'lucide-react';
import { Badge } from '../components/ui/badge.jsx';
import { Button } from '../components/ui/button.jsx';
import { Input } from '../components/ui/input.jsx';
import { traduci as t } from './testo.js';

const CITTA = [['', 'Tutte le città'], ['bologna', 'Bologna'], ['ferrara', 'Ferrara']];

function SchedaAvviso({ riga, indice, onLinea, onTieni, onAscolta }) {
  const { chiave, titolo, href, sommario, meta, linee, scaduta, tenuta } = riga;
  return (
    <li
      className={'avviso-card scheda-entra' + (scaduta ? ' avviso-scaduta' : '')}
      style={{ '--ritardo': indice * 45 + 'ms' }}
    >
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
              <Button
                key={linea.nome}
                type="button"
                variant="ghost"
                size="sm"
                className="avviso-linea"
                data-linea={linea.nome}
                aria-label={t('Apri la linea ' + linea.nome)}
                style={linea.sfondo ? { background: linea.sfondo, color: linea.inchiostro } : undefined}
                onClick={() => onLinea(linea.nome)}
              >
                {linea.nome}
              </Button>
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
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="avviso-azione"
              data-ascolta={chiave}
              aria-label={t('Ascolta questa voce')}
              onClick={() => onAscolta(chiave)}
            >
              <Volume2 size={18} aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="avviso-azione avviso-tieni"
              data-tieni={chiave}
              aria-pressed={tenuta ? 'true' : 'false'}
              aria-label={t(tenuta ? 'Togli dai tenuti' : 'Tieni questa')}
              onClick={() => onTieni(chiave)}
            >
              <Star size={18} fill={tenuta ? 'currentColor' : 'none'} aria-hidden="true" />
            </Button>
            {scaduta ? (
              <Badge variant="soft" className="avviso-tipo avviso-tipo-scaduta">{t('Scaduta')}</Badge>
            ) : linee.length > 0 ? (
              <Badge variant="soft" className="avviso-tipo">{t('Bus')}</Badge>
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
    const tasto = radice.current.querySelector('[data-tieni="' + focusTieni.replace(/\"/g, '\\"') + '"]');
    if (tasto) tasto.focus();
    if (onFocusFatto) onFocusFatto();
  }, [focusTieni, righe, onFocusFatto]);

  return (
    <div ref={radice}>
      <div className="avvisi-filtri" id={id + '-filtri'}>
        <div className="relative mb-2">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            className="avvisi-cerca border-solid"
            id={id + '-cerca'}
            placeholder={t('Cerca via, linea o quartiere')}
            aria-label={t('Cerca nelle voci')}
            value={filtri.cercaTesto}
            onChange={(evento) => onCerca(evento.target.value)}
          />
        </div>
        <div className="avvisi-scelte" role="group" aria-label={t('Filtri delle voci')}>
          {filtri.mieCount > 0 ? (
            <Button
              type="button"
              variant={filtri.mie ? 'default' : 'outline'}
              size="sm"
              className="chip-avviso"
              data-mie="1"
              aria-pressed={filtri.mie ? 'true' : 'false'}
              onClick={onMie}
            >
              {t('Le mie linee (' + filtri.mieCount + ')')}
            </Button>
          ) : null}
          {CITTA.map(([valore, testo]) => (
            <Button
              key={valore || 'tutte'}
              type="button"
              variant={filtri.citta === valore ? 'default' : 'outline'}
              size="sm"
              className="chip-avviso"
              data-citta={valore}
              aria-pressed={filtri.citta === valore ? 'true' : 'false'}
              onClick={() => onCitta(valore)}
            >
              {t(testo)}
            </Button>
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
            <Button
              type="button"
              variant="link"
              size="sm"
              className="notizie-riprova"
              id={id + '-riprova'}
              onClick={onRiprova}
            >
              {t('Riprova')}
            </Button>
          </>
        ) : (
          <>
            {stato.quando ? <span className="avvisi-quando">{t(stato.quando)}</span> : null}
            {stato.nota ? <> <span className="avvisi-nota">{t(stato.nota)}</span></> : null}
            {stato.lettura ? <> <span className="avvisi-lettura">{t('letto ' + stato.lettura)}</span></> : null}
            {' '}
            <Button
              type="button"
              variant="link"
              size="sm"
              className="notizie-riprova"
              data-riprova-pannello="1"
              aria-label={t('Riprova ad aggiornare')}
              onClick={onRiprova}
            >
              {t('Riprova')}
            </Button>
          </>
        )}
      </p>
      <p className="avvisi-riepilogo" aria-live="polite" hidden={!riepilogo}>
        {riepilogo ? (
          <>
            {t(riepilogo)}{' '}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="avvisi-mostra-tutte"
              data-tutte="1"
              onClick={onTutte}
            >
              {t('Torna a tutte')}
            </Button>
          </>
        ) : null}
      </p>
      <ul className="notizie-elenco avvisi-elenco" id={id + '-elenco'}>
        {vuoto ? (
          <li className="notizia">
            <p className="notizia-testo">{t(vuoto)}</p>
          </li>
        ) : (
          righe.map((riga, indice) => (
            <SchedaAvviso
              key={riga.chiave}
              riga={riga}
              indice={indice}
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
