import * as React from 'react';
import { Pulsante, Icona, Input, Select, BadgeMezzo } from './base.jsx';
import { AmbienteScheda } from './ambiente.jsx';
import { useStatoInterfaccia } from './statoInterfaccia.js';

/* Scheda percorso: controlli, riepilogo, alternative, dettaglio e tempo reale.
 * app.js prepara i dati (compresi i modelli delle alternative e degli avvisi);
 * i componenti rendono lo stesso markup storico con JSX. */

function due(valore) { return String(valore).padStart(2, '0'); }

function hhmm(secondi) {
  const s = ((secondi % 86400) + 86400) % 86400;
  return due(Math.floor(s / 3600)) + ':' + due(Math.floor((s % 3600) / 60));
}

function minuti(secondi) { return Math.max(1, Math.round(secondi / 60)); }

function durataTesto(valore) {
  const totali = Math.max(0, Math.round(Number(valore) || 0));
  if (totali < 60) return totali + ' min';
  const ore = Math.floor(totali / 60);
  const resto = totali % 60;
  return resto ? ore + 'h e ' + resto + 'min' : ore + 'h';
}

function cambiTesto(n) {
  return n === 0 ? 'diretto' : (n === 1 ? '1 cambio' : n + ' cambi');
}

/* Loghi degli operatori: compaiono solo dove aiutano a capire chi gestisce
 * la tratta (treni e people mover), mai sulle linee bus urbane. */
function logoOperatoreLinea(linea) {
  if (!linea) return null;
  if (linea.mex) return { chiave: 'marconi-express', nome: 'Marconi Express', src: './icons/loghi/marconi-express.svg' };
  if (linea.treno) {
    return linea.fer
      ? { chiave: 'trenitalia-tper', nome: 'Trenitalia TPER', src: './icons/loghi/trenitalia-tper.svg' }
      : { chiave: 'trenitalia', nome: 'Trenitalia', src: './icons/loghi/trenitalia.svg' };
  }
  return null;
}

function logoOperatore(tappa) {
  return logoOperatoreLinea({
    treno: !!tappa && (tappa.tipo === 1 || tappa.tipo === 2),
    mex: !!tappa && String(tappa.linea || '').toUpperCase() === 'MEX',
    fer: !!(tappa && tappa.fer)
  });
}

function descrizioneScarto(valore) {
  // app.js passa già i minuti (secondi / 60): qui non si divide di nuovo.
  const min = Math.abs(Math.round(Number(valore) || 0));
  return valore > 0 ? min + ' min di ritardo' : min + ' min di anticipo';
}

/* Icona del segno più/meno usata anche negli avvisi di orario. */
function statoSegno(valore) {
  return (valore > 0 ? '+' : '−') + Math.abs(Math.round(valore / 60));
}

function alternativaDettaglio(alt, linea) {
  if (!alt || alt.indice == null) return null;
  return {
    indice: alt.indice,
    testo: 'Alternativa senza linea ' + (alt.linea || linea) + ': ' +
      alt.uscita + ' → ' + alt.arrivo + (alt.durata ? ' · ' + alt.durata : '')
  };
}

/* La deviazione di una tratta diventa un'icona accanto al badge della linea:
 * il testo completo si apre solo al tocco, senza occupare il riepilogo. */
function deviazioneDettaglio(tappa) {
  const d = tappa && tappa.deviazione;
  if (!d) return null;
  const linea = String(tappa.linea || '');
  return {
    chiave: linea.trim().toUpperCase(),
    linea: linea,
    badge: 'Deviazione · ' + linea,
    titolo: d.titolo || 'Linea deviata',
    testo: d.sommario && d.sommario !== d.titolo ? d.sommario : '',
    fino: d.fino || '',
    link: /^https?:\/\//i.test(String(d.link || '')) ? d.link : '',
    alternativa: alternativaDettaglio(tappa.alternativa, linea)
  };
}

function DeviazioneIcona({ dev, aperta }) {
  return (
    <Pulsante
      className={'deviazione-icona' + (aperta ? ' aperta' : '')}
      data-azione="deviazione-apri"
      data-deviazione={dev.chiave}
      aria-expanded={aperta ? 'true' : 'false'}
      aria-label={dev.badge}
      title={dev.badge}
    >
      <Icona nome="route-off" dim={12} />
    </Pulsante>
  );
}

function DettaglioDeviazione({ dev, conAlternativa }) {
  if (!dev) return null;
  return (
    <div className="deviazione-dettaglio" role="status">
      <div className="deviazione-dettaglio-testa">
        <span className="deviazione-badge"><Icona nome="route-off" dim={12} /><span>{dev.badge}</span></span>
        <Pulsante
          className="deviazione-chiudi"
          data-azione="deviazione-apri"
          data-deviazione={dev.chiave}
          aria-label="Chiudi"
        >
          <Icona nome="x" dim={14} />
        </Pulsante>
      </div>
      <p className="deviazione-testo">
        <b>{dev.titolo}</b>
        {dev.testo ? ' · ' + dev.testo : ''}{dev.fino ? ' · ' + dev.fino : ''}
        {dev.link ? (
          <> <a className="percorso-avviso-link" href={dev.link} target="_blank" rel="noopener noreferrer">Dettagli</a></>
        ) : null}
      </p>
      {conAlternativa && dev.alternativa ? (
        <Pulsante className="percorso-avviso-alt" data-opzione={dev.alternativa.indice}>{dev.alternativa.testo}</Pulsante>
      ) : null}
    </div>
  );
}

function RigaPercorso({ pezzi }) {
  return (
    <>
      {pezzi.map((pezzo, indice) => (
        <React.Fragment key={indice}>
          {indice > 0 ? (
            <span className="opzione-freccia" aria-hidden="true">
              <Icona nome="chevron-right" dim={12} />
            </span>
          ) : null}
          {pezzo.tipo === 'piedi' ? (
            <span className="opzione-piedi">
              <Icona nome="footprints" dim={14} />{pezzo.minuti}
            </span>
          ) : (
            <span className="opzione-mezzo">
              <Icona nome={pezzo.treno ? 'train-front' : 'bus-front'} dim={15} />
              <span
                className={'linea' + (pezzo.treno ? ' treno' : '') + (pezzo.mex ? ' mex' : '')}
                style={pezzo.stile || undefined}
              >{pezzo.linea}</span>
            </span>
          )}
        </React.Fragment>
      ))}
    </>
  );
}

function AlternativePercorso({ modello }) {
  const [segnala, setSegnala] = React.useState('');
  if (!modello) return null;
  const { righe, piedi, bici } = modello;
  return (
    <div className="opzioni" role="group" aria-label="Soluzioni di viaggio">
      {righe.map((riga) => {
        return (
        <div key={riga.indice} className="opzione-riga" aria-current={riga.scelta ? 'true' : 'false'}>
          <Pulsante
            className="opzione-scelta"
            data-opzione={riga.indice}
            aria-label={riga.etichetta}
          >
          {riga.mostraMinuti ? (
            <span className="opzione-minuti"><b>{riga.durataSoluzione}</b><span>min</span></span>
          ) : null}
          <span className="opzione-corpo">
            <span className="opzione-orari">
              {riga.uscita} – {riga.arrivo}
              {riga.consigliata ? <span className="opzione-badge">Consigliata</span> : null}
            </span>
            <span className="opzione-percorso"><RigaPercorso pezzi={riga.riga} /></span>
            {riga.traffico ? (
              <span className={'opzione-info opzione-traffico ' + riga.traffico.chiave}>
                Stima traffico: <b>{riga.traffico.breve}</b>
              </span>
            ) : null}
            {riga.partenza ? (
              <span className="opzione-info partenza" title={riga.partenza.titolo}>
                Orario previsto: <b>{riga.partenza.ora}</b>{riga.partenza.da ? ' da ' + riga.partenza.da : ''}
              </span>
            ) : null}
            {riga.altre.length ? (
              <span className="opzione-info tenue">Anche orario previsto: {riga.altre.join(', ')}</span>
            ) : null}
            {riga.margine != null || riga.piediStimati ? (
              <span className="opzione-info">
                {riga.margine != null ? (
                  <>
                    {riga.margine.minuti} min di margine
                    {riga.margine.poco ? <> <span className="margine-poco">poco margine</span></> : null}
                  </>
                ) : null}
                {riga.margine != null && riga.piediStimati ? ' · ' : null}
                {riga.piediStimati ? <span className="piedi-stimati">tempi a piedi stimati</span> : null}
              </span>
            ) : null}
          </span>
          </Pulsante>
          {riga.segnalazioni ? (
            <div className="opzione-segnala">
              {riga.segnalazioni.map((g) => {
                const chiave = riga.indice + g.tipo;
                const aperta = segnala === chiave;
                return (
                  <React.Fragment key={g.tipo}>
                    <Pulsante
                      className={'deviazione-icona' + (aperta ? ' aperta' : '')}
                      data-segnala={g.tipo}
                      aria-label={g.etichetta + ' ' + (riga.indice + 1)}
                      aria-expanded={aperta ? 'true' : 'false'}
                      onClick={() => setSegnala(aperta ? '' : chiave)}
                    >
                      <Icona nome={g.icona} dim={13} />
                    </Pulsante>
                    {aperta ? (
                      <div className="deviazione-dettaglio" role="status">
                        {g.voci.map((v, i) => (
                          <p className="deviazione-testo" key={i}>
                            <span className="deviazione-badge">{v.badge}</span><br />
                            <b>{v.titolo}</b>{v.testo ? ' · ' + v.testo : ''}
                          </p>
                        ))}
                      </div>
                    ) : null}
                  </React.Fragment>
                );
              })}
            </div>
          ) : null}
        </div>
        );
      })}
      {piedi ? (
        <Pulsante
          className="opzione-riga"
          data-opzione="piedi"
          aria-label={piedi.etichetta}
          aria-current={piedi.attivo ? 'true' : 'false'}
        >
          <span className="opzione-minuti"><b>{piedi.minuti}</b><span>min</span></span>
          <span className="opzione-corpo">
            <span className="opzione-orari">
              <Icona nome="footprints" dim={16} /><span>A piedi</span>
            </span>
            <span className="opzione-info">{piedi.distanza}</span>
          </span>
        </Pulsante>
      ) : null}
      {bici ? (
        <Pulsante
          className="opzione-riga"
          data-opzione="bici"
          aria-label={bici.etichetta}
          aria-current={bici.attivo ? 'true' : 'false'}
        >
          <span className="opzione-minuti"><b>{bici.minuti}</b><span>min</span></span>
          <span className="opzione-corpo">
            <span className="opzione-orari">
              <Icona nome="bike" dim={16} /><span>In bici</span>
            </span>
            <span className="opzione-info">
              {bici.distanza}{bici.stimato ? ' · stima' : ''}
            </span>
          </span>
        </Pulsante>
      ) : null}
    </div>
  );
}

function AvvisiPercorso({ items }) {
  if (!items || !items.length) return null;
  return (
    <div className="percorso-avvisi" aria-label="Avvisi del percorso">
      {items.map((voce, indice) => (
        <div
          key={indice}
          className={'percorso-avviso' + (voce.tipo === 'deviazione' ? ' deviazione' : '') + (voce.tipo === 'cantiere' ? ' cantiere' : '') + (voce.grave ? ' grave' : '')}
          role="status"
        >
          <span className="percorso-avviso-badge">
            {voce.tipo === 'deviazione' ? <Icona nome="route-off" dim={12} /> : null}
            {voce.tipo === 'cantiere' ? <Icona nome="triangle-alert" dim={12} /> : null}
            {voce.badge}
          </span>
          <span className="percorso-avviso-testo">
            <b>{voce.titolo}</b>
            {voce.testo ? ' · ' + voce.testo : ''}{voce.fino || ''}
          </span>
          {voce.link ? (
            <a className="percorso-avviso-link" href={voce.link} target="_blank" rel="noopener noreferrer">Dettagli</a>
          ) : null}
          {voce.alternativa ? (
            <Pulsante className="percorso-avviso-alt" data-opzione={voce.alternativa.indice}>
              {voce.alternativa.testo}
            </Pulsante>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export function TimerBiglietto({ stato, fino, minutiResta }) {
  if (stato === 'attivo') {
    return (
      <div className="b-timer" role="status">
        <span>Valido fino alle <b>{fino}</b></span>
        <span className="b-timer-resta">{minutiResta} min</span>
        <Pulsante className="link-mini" data-azione="annulla-biglietto">Annulla</Pulsante>
      </div>
    );
  }
  if (stato === 'scaduto') {
    return (
      <div className="b-timer scaduto">
        Biglietto scaduto. <Pulsante className="link-mini" data-azione="convalida-biglietto">Nuovo</Pulsante>
      </div>
    );
  }
  if (stato === 'nuovo') {
    return (
      <Pulsante className="btn btn-tenue b-convalida" data-azione="convalida-biglietto">Ho convalidato</Pulsante>
    );
  }
  return null;
}

function TimerBigliettoLive() {
  const timer = useStatoInterfaccia().shell.bigliettoTimer;
  return timer ? <TimerBiglietto {...timer} /> : null;
}

function Biglietto({ biglietto }) {
  const [esito, setEsito] = React.useState('');
  const [corse, setCorse] = React.useState('10');
  const [prezzo, setPrezzo] = React.useState('');
  if (!biglietto) return null;
  const aggiornaConvenienza = (nuoveCorse, nuovoPrezzo) => {
    if (!biglietto.convenienza) return;
    setEsito(biglietto.convenienza(Number(nuoveCorse), Number(nuovoPrezzo)));
  };
  const operatoreBiglietto = biglietto.operatore === 'marconi-express'
    ? { src: './icons/loghi/marconi-express.svg', nome: 'Marconi Express' }
    : { src: './icons/loghi/tper.svg', nome: 'TPER' };
  return (
    <details className="biglietto">
      <summary>
        <span className="b-testa">
          <img className="b-logo" src={operatoreBiglietto.src} alt={operatoreBiglietto.nome} width="40" height="18" />
          <span className="b-stato">{biglietto.prodotto}</span>
        </span>
        <span className="b-nota">{biglietto.validita}</span>
        <span className="b-freccia"><Icona nome="chevron-down" dim={16} /></span>
      </summary>
      <div className="b-corpo">
        {biglietto.nota ? <span className="b-nota">{biglietto.nota}</span> : null}
        {biglietto.acquisto ? (
          <a
            className="btn btn-primario b-compra"
            href={biglietto.acquisto.url}
            target="_blank"
            rel="noopener"
            aria-label={biglietto.acquisto.azione + ' (canale ufficiale)'}
          >{biglietto.acquisto.azione}</a>
        ) : null}
        {biglietto.quantita ? (
          <p className="b-conviene">Serve un secondo biglietto ({biglietto.quantita} in tutto).</p>
        ) : null}
        {biglietto.timer ? <div id="b-timer"><TimerBigliettoLive /></div> : null}
        {biglietto.avviso ? <p>{biglietto.avviso}</p> : null}
        <div className="riga b-riga">
          <span className="etichetta">Ho l'abbonamento urbano</span>
          <span className="interruttore">
            <input
              type="checkbox"
              id="check-abbonamento"
              defaultChecked={biglietto.abbonamento}
              aria-label="Ho l'abbonamento urbano"
            />
            <span className="binario"></span>
          </span>
        </div>
        {biglietto.prezzo > 0 ? (
          <details className="conviene" data-prezzo={String(biglietto.prezzo)} onToggle={(evento) => { if (evento.currentTarget.open) aggiornaConvenienza(corse, prezzo); }}>
            <summary>Ti conviene l'abbonamento?</summary>
            <div className="conviene-corpo">
              <label className="conviene-riga">
                <span>Corse a settimana</span>
                <input
                  type="number"
                  id="conviene-corse"
                  inputMode="numeric"
                  min="1"
                  max="60"
                  step="1"
                  value={corse}
                  onChange={(evento) => {
                    const valore = evento.currentTarget.value;
                    setCorse(valore);
                    aggiornaConvenienza(valore, prezzo);
                  }}
                />
              </label>
              <label className="conviene-riga">
                <span>Abbonamento al mese (€)</span>
                <input
                  type="number"
                  id="conviene-prezzo"
                  inputMode="decimal"
                  min="0"
                  step="0.10"
                  placeholder="39,00"
                  value={prezzo}
                  onChange={(evento) => {
                    const valore = evento.currentTarget.value;
                    setPrezzo(valore);
                    aggiornaConvenienza(corse, valore);
                  }}
                />
              </label>
              <p className="conviene-esito" id="conviene-esito" role="status">{esito}</p>
            </div>
          </details>
        ) : null}
      </div>
    </details>
  );
}

function ZonePercorso({ zone }) {
  if (!zone) return null;
  return (
    <div className="zone-percorso" aria-label={'Zone tariffarie del percorso: ' + zone.aria}>
      <span className="zone-etichetta">Zone</span>
      {zone.elenco.map((z, indice) => (
        <React.Fragment key={z.nome}>
          {indice > 0 ? <span className="zone-confine" aria-hidden="true">→</span> : null}
          <span className={'zona-pill ' + z.classe}>{z.nome}</span>
        </React.Fragment>
      ))}
      {zone.biglietto ? <span className="zone-biglietto">{zone.biglietto}</span> : null}
    </div>
  );
}

function RiepilogoPercorso({ riepilogo, deviazioneAperta }) {
  const [fissoVisibile, setFissoVisibile] = React.useState(false);
  React.useEffect(() => {
    if (!riepilogo) { setFissoVisibile(false); return undefined; }
    const corpo = document.getElementById('sheet-corpo');
    if (!corpo) return undefined;
    let frame = null;
    const misura = () => {
      frame = null;
      const barraEl = corpo.querySelector('.riep-fisso');
      const titolo = corpo.querySelector('.riep-titolo');
      if (!barraEl || !titolo) { setFissoVisibile(false); return; }
      const bordo = corpo.getBoundingClientRect().top + 8;
      setFissoVisibile(titolo.getBoundingClientRect().bottom < bordo);
    };
    const programma = () => { if (frame == null) frame = requestAnimationFrame(misura); };
    misura();
    corpo.addEventListener('scroll', programma, { passive: true });
    window.addEventListener('resize', programma);
    return () => {
      corpo.removeEventListener('scroll', programma);
      window.removeEventListener('resize', programma);
      if (frame != null) cancelAnimationFrame(frame);
    };
  }, [riepilogo]);
  if (!riepilogo) return null;
  const r = riepilogo;
  const conElenco = !!r.alternative;
  return (
    <>
      <div className={'riep-fisso' + (fissoVisibile ? ' visibile' : '') + (conElenco ? ' con-elenco' : '')} aria-hidden="true">
        <b>{r.durata}</b><span>{r.sintesiFissa}</span>
      </div>
      <div className={'riepilogo' + (conElenco ? ' con-elenco' : '')}>
        <Pulsante className="torna-soluzioni" data-azione="tutte-soluzioni">
          <Icona nome="chevron-left" dim={16} /><span>Tutte le soluzioni</span>
        </Pulsante>
        <div className="riep-titolo">
          {r.durata}
          {r.prezzo ? (
            <>
              {' · '}<span className="riep-prezzo">{r.prezzo}</span>
              {r.incluso ? (
                <span className="spunta-abb" role="img" aria-label="Coperto dall'abbonamento urbano">
                  <Icona nome="check" dim={11} strokeWidth={3.4} />
                </span>
              ) : null}
            </>
          ) : null}
          {r.cambioRischioso ? <span className="badge-piano rischio">Cambio stretto</span> : null}
        </div>
        {r.acquisto && r.acquisto.url ? (
          <a className="riep-compra" href={r.acquisto.url} target="_blank" rel="noopener">Compra biglietto</a>
        ) : null}
        <div className="riep-orari">{r.uscita} → {r.arrivo}</div>
        {r.traffico ? (
          <div className={'riep-traffico ' + r.traffico.chiave} role="note">
            Stima con traffico tipico: <b>{r.traffico.breve}</b>
          </div>
        ) : null}
        <div className="riep-linee">
          {r.linee.map((linea, indice) => {
            const dev = linea.deviazione || null;
            const operatore = logoOperatoreLinea(linea);
            return (
              <React.Fragment key={indice}>
                <span
                  className={'linea' + (linea.treno ? ' treno' : '') + (linea.mex ? ' mex' : '')}
                  style={linea.stile || undefined}
                >{linea.linea}</span>
                {operatore ? (
                  <img className="linea-operatore" src={operatore.src} alt={operatore.nome} width="36" height="16" />
                ) : null}
                {dev ? <DeviazioneIcona dev={dev} aperta={deviazioneAperta === dev.chiave} /> : null}
              </React.Fragment>
            );
          })}
        </div>
        {(() => {
          const dev = r.linee.map((linea) => linea.deviazione).find((voce) => voce && voce.chiave === deviazioneAperta);
          return dev ? <DettaglioDeviazione dev={dev} conAlternativa /> : null;
        })()}
        <ZonePercorso zone={r.zone} />
        {r.ambiente ? <AmbienteScheda ambiente={r.ambiente} /> : null}
        {r.meta ? <div className="riep-meta">{r.meta}</div> : null}
        <AvvisiPercorso items={r.avvisi} />
        <AlternativePercorso modello={r.alternative} />
        {r.accessibilita ? (
          <div className="access-riepilogo">
            <Icona nome="accessibility" dim={15} />
            <span><b>Accessibilità</b> {r.accessibilita}</span>
          </div>
        ) : null}
        <Biglietto biglietto={r.biglietto} />
        {r.suggerimenti && r.suggerimenti.avvisoRitardo ? (
          <p className="nota-percorso">{r.suggerimenti.avvisoRitardo}</p>
        ) : null}
        {r.suggerimenti && r.suggerimenti.suggerimento ? (
          <p className="nota-percorso">
            Cammina {r.suggerimenti.suggerimento.minuti} minuti fino alla fermata {r.suggerimenti.suggerimento.nome}:
            arrivi {r.suggerimenti.suggerimento.risparmio} minuti prima.
          </p>
        ) : null}
        <div className="riep-azioni">
          <Pulsante className="btn btn-primario" data-azione="avvia-navigazione">Avvia</Pulsante>
          <Pulsante className="btn btn-tenue" data-azione="dettagli">Dettagli</Pulsante>
          <Pulsante className="btn btn-tenue" data-azione="salva-viaggio">Salva</Pulsante>
          <Pulsante
            className="btn btn-tenue btn-icona"
            data-azione="condividi-eta"
            aria-label="Condividi percorso, data e ora"
          >
            <Icona nome="share-2" dim={17} />
          </Pulsante>
        </div>
        <Pulsante className="link-mini pendolarismo-salva" data-azione="salva-pendolarismo">
          Salva come viaggio feriale
        </Pulsante>
      </div>
    </>
  );
}

function Piedi({ children }) {
  return (
    <div className="piedi">
      <Icona nome="person-standing" dim={18} />
      <span>{children}</span>
    </div>
  );
}

function statoTratta(e, indice, tappa) {
  if (tappa && tappa.cancellataLive) return { classe: 'cancellata', testo: 'Cancellata' };
  if (tappa && tappa.mancanteLive) return { classe: 'cancellata', testo: 'Dato mancante' };
  if (tappa && tappa.attesaLive) return { classe: 'attesa', testo: 'Live non ancora disponibile' };
  const live = e && e.ritardi ? e.ritardi[indice] : null;
  const liveValido = live != null && !!tappa && tappa.datoLive === true;
  // Una fermata NO_DATA non è una stima: lontano dalla partenza resta
  // l'orario previsto, senza scambiare lo storico o l'orario per un live.
  const noData = !liveValido && !!(tappa && tappa.noDataLive);
  const stima = liveValido || noData ? null : (e && e.ritardiStimati ? e.ritardiStimati[indice] : null);
  if (!liveValido) {
    if (noData || stima == null || Math.abs(stima) < 120) return { classe: 'previsto', testo: 'Orario previsto' };
    return { classe: 'stimato', testo: statoSegno(stima) + ' min stimati' };
  }
  if (Math.abs(live) < 120) return { classe: 'ok', testo: 'In orario' };
  return { classe: 'ritardo', testo: statoSegno(live) + ' min' };
}

function Pedana({ tappa }) {
  if (!tappa || tappa.tipo === 1 || tappa.tipo === 2) return null;
  if (tappa.pedana === true) {
    return <span className="live-pedana"><Icona nome="accessibility" dim={14} /> pedana</span>;
  }
  if (tappa.pedana === false) return <span className="pedana-assente">senza pedana</span>;
  if (tappa.pedana === null) return <span className="pedana-ignota">pedana non dichiarata</span>;
  return null;
}

const ETICHETTE_ACCESS = {
  accessibile: 'Accessibile',
  parziale: 'Parzialmente accessibile',
  'non-accessibile': 'Non accessibile',
  sconosciuto: 'Accessibilità sconosciuta'
};

function AccessibilitaTratta({ tappa }) {
  const a = tappa && tappa.accessibilita;
  if (!a) return null;
  const guasti = [];
  if (a.liveDa && a.liveDa.stepFree === false) guasti.push('ascensore o accesso guasto alla salita');
  if (a.liveA && a.liveA.stepFree === false) guasti.push('ascensore o accesso guasto alla discesa');
  if (!a.da && !a.a && !guasti.length) return null;
  const etichetta = (r) => (r ? r.etichetta : 'non verificata');
  const classeLivello = (livello) => livello === 'non-accessibile' ? 'scarsa'
    : livello === 'parziale' ? 'media'
      : livello === 'accessibile' ? 'buona' : 'sconosciuta';
  let testo;
  let classe;
  if (a.da && a.a) {
    const livello = a.tratta && a.tratta.livello ? a.tratta.livello
      : (a.da.livello === 'non-accessibile' || a.a.livello === 'non-accessibile' ? 'non-accessibile'
        : a.da.livello === 'parziale' || a.a.livello === 'parziale' ? 'parziale' : 'accessibile');
    testo = 'Fermate: ' + (a.tratta ? a.tratta.etichetta : ETICHETTE_ACCESS[livello]);
    classe = classeLivello(livello);
  } else {
    if (a.da && a.da.livello === 'non-accessibile' || a.a && a.a.livello === 'non-accessibile') {
      classe = 'scarsa';
    } else if (a.da && a.da.livello === 'parziale' || a.a && a.a.livello === 'parziale') {
      classe = 'media';
    } else {
      classe = 'sconosciuta';
    }
    testo = 'Fermate: salita ' + etichetta(a.da) + ' · discesa ' + etichetta(a.a);
  }
  if (guasti.length) {
    testo += ' · ' + guasti.join(' · ');
    classe = 'scarsa';
  }
  const fonti = [];
  if (a.da && a.da.fonte) fonti.push('salita: ' + a.da.fonte + (a.da.verificato ? ' (' + a.da.verificato + ')' : ''));
  if (a.a && a.a.fonte) fonti.push('discesa: ' + a.a.fonte + (a.a.verificato ? ' (' + a.a.verificato + ')' : ''));
  const titolo = fonti.length ? 'Fonte ' + fonti.join(' · ') : 'Nessun dato verificato per le fermate';
  return (
    <div className={'corsa-access ' + classe} title={titolo}>
      <Icona nome="accessibility" dim={13} /><span>{testo}</span>
    </div>
  );
}

function PropostaTratta({ tappa }) {
  if (!tappa || (!tappa.cancellataLive && !tappa.mancanteLive)) return null;
  const prossima = tappa.prossimaCorsa;
  if (!prossima) {
    return <div className="corsa-proposta">Corsa successiva non disponibile.</div>;
  }
  return (
    <div className="corsa-proposta">
      La prossima <b>{prossima.nome || prossima.linea}</b>
      {prossima.capolinea ? ' per ' + prossima.capolinea : ''} passa alle <b>{hhmm(prossima.orario)}</b>.
      {tappa.chiave ? (
        <Pulsante className="live-azione" data-azione="corsa-successiva" data-corsa={tappa.chiave}>
          Cerca la successiva
        </Pulsante>
      ) : null}
    </div>
  );
}

function SegnalazioniTratta({ tappa, deviazioneAperta }) {
  if (!tappa) return null;
  const avvisi = Array.isArray(tappa.avvisi) ? tappa.avvisi : [];
  const cantieri = Array.isArray(tappa.cantieri) ? tappa.cantieri : [];
  const dev = deviazioneDettaglio(tappa);
  const alt = tappa.alternativa;
  return (
    <>
      {avvisi.map((avviso, indice) => {
        const grave = avviso.gravita === 'alta' || avviso.tipo === 'sciopero';
        const link = /^https?:\/\//i.test(String(avviso.link || '')) ? avviso.link : '';
        return (
          <div key={'avviso-' + indice} className={'tratta-avviso' + (grave ? ' grave' : '')} role="status">
            <span className="tratta-avviso-badge">{grave ? 'Avviso grave' : 'Avviso'}</span>
            <span className="tratta-avviso-testo">
              <b>{avviso.titolo || 'Avviso TPER'}</b>
              {avviso.testo && avviso.testo !== avviso.titolo ? ' · ' + avviso.testo : ''}
            </span>
            {link ? (
              <a className="tratta-avviso-link" href={link} target="_blank" rel="noopener noreferrer">Dettagli</a>
            ) : null}
          </div>
        );
      })}
      {cantieri.map((cantiere, indice) => {
        const pezzi = [];
        if (cantiere.misura) pezzi.push(cantiere.misura);
        if (cantiere.descrizione) pezzi.push(cantiere.descrizione);
        const testo = pezzi.join(' · ');
        return (
          <div key={'cantiere-' + (cantiere.id || indice)} className="tratta-avviso cantiere" role="status">
            <span className="tratta-avviso-badge"><Icona nome="triangle-alert" dim={12} />Cantiere</span>
            <span className="tratta-avviso-testo">
              <b>{cantiere.indirizzo || 'Cantiere stradale'}</b>
              {testo ? ' · ' + (testo.length > 160 ? testo.slice(0, 159).trim() + '…' : testo) : ''}
            </span>
          </div>
        );
      })}
      {dev && deviazioneAperta === dev.chiave ? <DettaglioDeviazione dev={dev} /> : null}
      {alt && alt.indice != null ? (
        <Pulsante className="tratta-avviso-alt" data-opzione={alt.indice}>
          Alternativa senza linea {alt.linea || tappa.linea}: {alt.uscita} → {alt.arrivo}
          {alt.durata ? ' · ' + alt.durata : ''}
        </Pulsante>
      ) : null}
    </>
  );
}

export function DettaglioPercorso({ esito, etichetta, stileTappa, deviazioneAperta }) {
  if (!esito) return null;
  const e = esito;
  return (
    <div className="viaggio">
      {e.camminoIniziale > 0 ? <Piedi>A piedi <b>{minuti(e.camminoIniziale)} min</b></Piedi> : null}
      {e.tappe.map((tappa, indice) => {
        const attesa = Math.round((tappa.attesa - (tappa.camminoPrima ? tappa.camminoPrima.secondi : 0)) / 60);
        const rischio = (e.rischi || []).find((r) => r.indice === indice - 1);
        const minPiedi = tappa.camminoPrima && tappa.camminoPrima.secondi >= 45
          ? Math.max(1, Math.round(tappa.camminoPrima.secondi / 60)) : null;
        const durata = minuti(tappa.arrivo - tappa.partenza);
        const treno = tappa.tipo === 1 || tappa.tipo === 2;
        const peopleMover = String(tappa.linea).toUpperCase() === 'MEX';
        const operatore = logoOperatore(tappa);
        const stile = stileTappa ? stileTappa(tappa) : undefined;
        const dev = deviazioneDettaglio(tappa);
        const stato = statoTratta(e, indice, tappa);
        const mezzo = peopleMover ? 'People mover' : treno ? 'Treno'
          : tappa.fermate + ' ' + (tappa.fermate === 1 ? 'fermata' : 'fermate');
        const extra = [];
        if (!treno && tappa.pedana !== undefined) extra.push(<Pedana key="pedana" tappa={tappa} />);
        const mostraAccess = tappa.accessibilita && (tappa.accessibilita.da || tappa.accessibilita.a ||
          (tappa.accessibilita.liveDa && tappa.accessibilita.liveDa.stepFree === false) ||
          (tappa.accessibilita.liveA && tappa.accessibilita.liveA.stepFree === false));
        return (
          <React.Fragment key={indice}>
            {indice > 0 ? (
              <div className={'cambio' + (rischio ? ' cambio-rischio' : '')}>
                Cambio{attesa >= 1 ? ' · ' + attesa + ' min' : ''}
                {rischio ? <> · <b>a rischio</b>: {rischio.motivo}</> : null}
              </div>
            ) : null}
            {minPiedi != null ? (
              <Piedi>A piedi <b>{minPiedi} min</b> fino a {etichetta(tappa.da)}</Piedi>
            ) : null}
            <div className="corsa">
              <span className="corsa-badge-gruppo">
                <span className={'corsa-badge' + (treno ? ' treno' : '')} style={stile}>{tappa.linea}</span>
                {dev ? <DeviazioneIcona dev={dev} aperta={deviazioneAperta === dev.chiave} /> : null}
              </span>
              <div className="corsa-corpo">
                <div className="corsa-riga">
                  <span className="corsa-ora">{hhmm(tappa.partenza)}</span>
                  <span className="corsa-fermata">{etichetta(tappa.da)}</span>
                </div>
                <div className="corsa-info">
                  <div>
                    <span className={'tratta-stato ' + stato.classe}>{stato.testo}</span>
                    {' · '}{mezzo} · {durataTesto(durata)}
                    {tappa.ultimaCorsa ? <> · <b className="ultima-corsa">ultima corsa</b></> : null}
                  </div>
                  {operatore ? (
                    <div className={'corsa-operatore logo-' + operatore.chiave}>
                      <img src={operatore.src} alt={operatore.nome} width="56" height="14" />
                    </div>
                  ) : null}
                  {tappa.fonteStima ? (
                    <div className="corsa-info-extra">
                      {tappa.fonteStima === 'storico' ? 'Stima storica'
                        : (tappa.fonteStima === 'programmato' ? 'Orario programmato'
                          : ((tappa.fonteStima === 'busone' || tappa.fonteStima === 'hellobus' ||
                            tappa.fonteStima === 'treni-live' || tappa.fonteStima === 'viaggiatreno')
                            ? (tappa.fonteStima === 'viaggiatreno' ? 'ViaggiaTreno' : 'Live')
                            : 'Orario programmato'))}
                      {tappa.confidenzaStima != null ? ' · conf. ' + Math.round(tappa.confidenzaStima * 100) + '%' : ''}
                      {tappa.etaStima != null ? ' · età ' + tappa.etaStima + ' s' : ''}
                    </div>
                  ) : null}
                  {tappa.traffico ? (
                    <div className={'corsa-info-extra corsa-traffico ' + tappa.traffico.livello}>
                      Stima con traffico tipico: <b>{tappa.traffico.breve}</b>
                    </div>
                  ) : null}
                  {tappa.mezzo ? (
                    <div className="corsa-info-extra corsa-mezzo">
                      <BadgeMezzo mezzo={tappa.mezzo} neutro />
                    </div>
                  ) : null}
                  {extra.length ? (
                    <div className="corsa-info-extra">
                      {extra.map((nodo, i) => (
                        <React.Fragment key={i}>{i > 0 ? ' · ' : null}{nodo}</React.Fragment>
                      ))}
                    </div>
                  ) : null}
                </div>
                <PropostaTratta tappa={tappa} />
                <SegnalazioniTratta tappa={tappa} deviazioneAperta={deviazioneAperta} />
                {mostraAccess ? <AccessibilitaTratta tappa={tappa} /> : null}
                <div className="corsa-riga">
                  <span className="corsa-ora">
                    {hhmm(tappa.arrivoStimato != null ? tappa.arrivoStimato : tappa.arrivo)}
                    {tappa.arrivoStimato != null && tappa.arrivoStimato !== tappa.arrivo ? ' stimato' : null}
                  </span>
                  <span className="corsa-fermata">{etichetta(tappa.a)}</span>
                </div>
              </div>
            </div>
          </React.Fragment>
        );
      })}
      {e.camminoFinale > 0 ? (
        <Piedi>A piedi <b>{minuti(e.camminoFinale)} min</b> fino a destinazione</Piedi>
      ) : null}
      {e.tappe.some((tappa) => tappa.tipo !== 1 && tappa.tipo !== 2 && tappa.pedana !== undefined) ? (
        <p className="nota-pedana">
          La pedana è del mezzo, non della fermata: «non dichiarata» non significa assente.
        </p>
      ) : null}
    </div>
  );
}

function StatoPercorso({ stato, errore, piedi, bici, camminata, mostraTornaBus, esito, etichetta, stileTappa, deviazioneAperta }) {
  if (stato === 'caricamento' || stato === 'idle') {
    return (
      <div className="schema" role="status" aria-label="Calcolo del percorso" aria-busy="true">
        {Array.from({ length: 3 }, (_, indice) => (
          <div key={indice} className="schema-riga" aria-hidden="true">
            <span className="schema-barra schema-minuti"></span>
            <span className="schema-corpo">
              <span className="schema-barra schema-orari"></span>
              <span className="schema-barra schema-meta"></span>
            </span>
          </div>
        ))}
      </div>
    );
  }
  if (stato === 'errore') {
    return (
      <div className="avviso-app avviso-app-attenzione" role="status">
        <Icona nome="triangle-alert" dim={16} />
        <div className="avviso-app-testo">
          Dati non aggiornati.{errore ? <> <span className="micro">{errore}</span></> : null}
          <Pulsante className="avviso-app-azione" data-azione="riprova-percorso">Riprova</Pulsante>
        </div>
      </div>
    );
  }
  if (stato === 'piedi') {
    return (
      <div className="avviso-app avviso-app-info" role="status">
        <Icona nome="info" dim={16} />
        <div className="avviso-app-testo">
          Ci arrivi a piedi: {piedi.metri} m, circa {piedi.minuti} min.
          <Pulsante className="avviso-app-azione" data-azione="avvia-navigazione">Avvia</Pulsante>
          {mostraTornaBus ? (
            <Pulsante className="avviso-app-azione" data-azione="torna-bus">Mostra il bus</Pulsante>
          ) : null}
        </div>
      </div>
    );
  }
  if (stato === 'bici' && bici) {
    return (
      <div className="avviso-app avviso-app-info" role="status">
        <Icona nome="info" dim={16} />
        <div className="avviso-app-testo">
          In bici: {bici.distanza}, circa {bici.minuti} min.{' '}
          {bici.stimato ? 'Stima: sto calcolando il percorso su strada.' : 'Percorso su strade percorribili in bici.'}
          <Pulsante className="avviso-app-azione" data-azione="avvia-navigazione">Avvia</Pulsante>
          {mostraTornaBus ? (
            <Pulsante className="avviso-app-azione" data-azione="torna-bus">Mostra il bus</Pulsante>
          ) : null}
        </div>
      </div>
    );
  }
  if (stato === 'messaggio') {
    return (
      <div className="avviso-app avviso-app-info" role="status">
        <Icona nome="info" dim={16} />
        <div className="avviso-app-testo">{errore}</div>
      </div>
    );
  }
  if (stato === 'nessuno') {
    return (
      <div className="avviso-app avviso-app-info" role="status">
        <Icona nome="info" dim={16} />
        <div className="avviso-app-testo">
          {errore && errore.testo}
          {errore && errore.evitate ? (
            <span className="micro">
              Stai evitando {errore.evitate}: toglile dal menu → Linee da evitare per rivederle.
            </span>
          ) : null}
          <Pulsante className="avviso-app-azione" data-azione="prossima-corsa">Cerca la prossima corsa</Pulsante>
        </div>
      </div>
    );
  }
  if (stato === 'ok') {
    return (
      <div className="dettaglio">
        <DettaglioPercorso esito={esito} etichetta={etichetta} stileTappa={stileTappa} deviazioneAperta={deviazioneAperta} />
        <LivePercorsoLive />
      </div>
    );
  }
  return null;
}

export function RisultatoPercorso(props) {
  return (
    <>
      <RiepilogoPercorso riepilogo={props.riepilogo} deviazioneAperta={props.deviazioneAperta} />
      <StatoPercorso
        stato={props.stato}
        errore={props.errore}
        piedi={props.piedi}
        bici={props.bici}
        camminata={props.camminata}
        mostraTornaBus={props.mostraTornaBus}
        esito={props.esito}
        etichetta={props.etichettaFermata}
        stileTappa={props.stileTappa}
        deviazioneAperta={props.deviazioneAperta}
      />
    </>
  );
}

function AccessibilitaPannello({ accessibilita }) {
  return (
    <div className="access-opzione">
      <label className="access-opzione-riga" htmlFor="check-accessibilita">
        <span>Evita fermate non accessibili</span>
        <span className="interruttore">
          <input type="checkbox" id="check-accessibilita" defaultChecked={accessibilita.attiva} aria-describedby="access-spiegazione" />
          <span className="binario"></span>
        </span>
      </label>
      <p className="micro" id="access-spiegazione">{accessibilita.spiegazione}</p>
      <div className="access-step-free">
        <label htmlFor="check-step-free">
          <input type="checkbox" id="check-step-free" defaultChecked={accessibilita.stepFree} /> Percorso step-free
        </label>
        <span className="micro">
          Usa gli stati live recenti di ascensore, accesso e banchina. Un guasto recente esclude la fermata; un dato assente resta neutro. La copertura dipende dalle fonti disponibili.
        </span>
      </div>
    </div>
  );
}

function PannelloQuando({ etichetta, camminata, maxCambi, menoCammino, affidabile, accessibilita }) {
  const [minutiCamminata, setMinutiCamminata] = React.useState(camminata);
  React.useEffect(() => { setMinutiCamminata(camminata); }, [camminata]);
  return (
    <div className="quando-pannello">
      <h3 className="pref-titolo">Opzioni di viaggio</h3>
      <Pulsante className="quando-apri" data-azione="apri-quando-modale">
        <Icona nome="clock" dim={16} /><span>{etichetta}</span><Icona nome="chevron-down" dim={16} />
      </Pulsante>
      <div className="camminata">
        <span className="eti">A piedi</span>
        <input
          id="input-camminata"
          type="range"
          min="3"
          max="25"
          step="1"
          defaultValue={camminata}
          aria-label="Minuti disposti a camminare"
          onInput={(evento) => setMinutiCamminata(evento.currentTarget.value)}
        />
        <output id="valore-camminata">{minutiCamminata} min</output>
      </div>
      <div className="pref-riga">
        <label className="pref-eti" htmlFor="input-max-cambi">Massimo cambi</label>
        <Select id="input-max-cambi" aria-label="Numero massimo di cambi" key={maxCambi} defaultValue={String(maxCambi)}>
          {[0, 1, 2, 3].map((n) => (
            <option key={n} value={String(n)}>{n === 0 ? 'Nessuno' : (n === 1 ? '1 cambio' : n + ' cambi')}</option>
          ))}
        </Select>
      </div>
      <label className="pref-toggle">
        <input type="checkbox" id="check-meno-cammino" defaultChecked={menoCammino} />
        <span>Preferisci meno cammino</span>
      </label>
      <label className="pref-toggle">
        <input type="checkbox" id="check-affidabile" defaultChecked={affidabile} />
        <span>Preferisci le corse affidabili</span>
      </label>
      <p className="micro pref-nota-affidabile">
        Confronta lo storico locale delle linee, sempre entro il 15% dal percorso più veloce. Senza dati sufficienti resta neutro.
      </p>
      <AccessibilitaPannello accessibilita={accessibilita} />
    </div>
  );
}

export function ControlliPercorso({ pannello }) {
  const etichetta = useStatoInterfaccia().shell.quando.etichetta;
  return (
    <>
      <div className="viaggio-quando">
        <Pulsante className="quando-btn" id="btn-quando" aria-haspopup="dialog" data-azione="apri-quando">
          <Icona nome="clock" dim={16} />
          <span>{etichetta}</span>
        </Pulsante>
        <Pulsante className="icona" data-azione="filtri-viaggio" aria-label="Opzioni di viaggio">
          <Icona nome="sliders-horizontal" dim={18} />
        </Pulsante>
        <Pulsante className="icona" data-azione="inverti" aria-label="Inverti e pianifica il ritorno">
          <Icona nome="arrow-up-down" dim={18} />
        </Pulsante>
      </div>
      {pannello ? <PannelloQuando {...pannello} /> : null}
      <div id="vista-risultato"></div>
    </>
  );
}

function RecuperoCambio({ recupero }) {
  if (!recupero) return null;
  if (recupero.stato === 'caricamento') {
    return (
      <span><b>Cambio perso.</b> Cerco un’alternativa da {recupero.cambio || 'questa fermata'}…</span>
    );
  }
  if (recupero.stato === 'nessuna') {
    return (
      <>
        <span>
          <b>Cambio perso.</b> Nessuna alternativa trovata da {recupero.cambio || 'questa fermata'}.
          Il percorso attuale non è stato modificato.
        </span>
        <Pulsante className="live-azione" data-azione="recupero-riprova">Riprova</Pulsante>
      </>
    );
  }
  return (
    <>
      <span>
        <b>Cambio perso.</b> Alternativa da <b>{recupero.cambio}</b>: {recupero.uscita} → {recupero.arrivo} · {recupero.durata}
        {recupero.cambi ? ' · ' + recupero.cambi : ' · diretto'}. Non ho cambiato il percorso.
      </span>
      <div className="recupero-azioni">
        <Pulsante className="live-azione primaria" data-azione="accetta-alternativa">Accetta alternativa</Pulsante>
        <Pulsante className="live-azione" data-azione="annulla-alternativa">Ignora</Pulsante>
      </div>
    </>
  );
}

export function LivePercorso({ dati }) {
  if (!dati) return null;
  const d = dati;
  const live = d.tagLive;
  let contenuto = null;
  switch (d.scenario) {
    case 'mex-caricamento':
      contenuto = (
        <><span className="punto off"></span><span>Controllo il people mover <b>{d.linea}</b>…</span></>
      );
      break;
    case 'mex-live':
      contenuto = (
        <span>People mover <b>{d.linea}</b> alle <b>{d.programmato}</b> · prossimo treno <b>{d.mexQuando}</b>.</span>
      );
      break;
    case 'mex-errore':
      contenuto = (
        <span>People mover <b>{d.linea}</b> alle <b>{d.programmato}</b> · tempo reale non raggiungibile.</span>
      );
      break;
    case 'mex':
      contenuto = <span>People mover <b>{d.linea}</b> alle <b>{d.programmato}</b>.</span>;
      break;
    case 'treno-live':
      if (d.cancellata) {
        contenuto = (
          <span>Treno <b>{d.linea}</b> delle <b>{d.programmato}</b> · <b>corsa cancellata</b>.</span>
        );
      } else {
        contenuto = (
          <span>
            Treno <b>{d.linea}</b> · <b>{d.quando}</b> · ore {d.programmato}
            {Math.abs(d.scarto) >= 2 ? ' · ' + descrizioneScarto(d.scarto) : ' · in orario'}
          </span>
        );
      }
      break;
    case 'treno':
      contenuto = (
        <span>
          Treno <b>{d.linea}</b> alle <b>{d.programmato}</b>
          {d.stima != null ? ' · di solito ' + (d.stima > 0 ? '+' : '−') + Math.abs(Math.round(d.stima / 60)) + ' min' : ''}.
        </span>
      );
      break;
    case 'bus-caricamento':
      contenuto = (
        <><span className="punto off"></span><span>Controllo il bus <b>{d.linea}</b>…</span></>
      );
      break;
    case 'bus-ok':
      contenuto = (
        <span>
          Bus <b>{d.linea}</b> · <b>{d.quando}</b> · ore {d.ora}
          {d.vivo && Math.abs(d.scarto) >= 2 ? ' · ' + descrizioneScarto(d.scarto) : ''}
          {d.pedana === true ? (
            <> · <span className="live-pedana"><Icona nome="accessibility" dim={14} /> pedana</span></>
          ) : d.pedana === false ? (
            <> · <span className="pedana-assente">senza pedana</span></>
          ) : (
            <> · <span className="pedana-ignota">pedana non dichiarata</span></>
          )}
        </span>
      );
      break;
    case 'bus-errore':
      contenuto = (
        <span>
          Bus <b>{d.linea}</b> alle <b>{d.programmato}</b>
          {d.nonRaggiungibile ? ' · tempo reale non raggiungibile' : ''}
        </span>
      );
      break;
    default:
      contenuto = <span>Bus <b>{d.linea}</b> alle <b>{d.programmato}</b>.</span>;
  }
  const info = d.info;
  const corsaNonDisponibile = d.corsaNonDisponibile;
  return (
    <>
      <span className={live ? 'tag-live' : 'tag-orario'}>{live ? 'LIVE' : 'ORARIO'}</span>
      <span className="live-testo">
        {contenuto}
        {d.mezzo ? <span className="live-mezzo"><BadgeMezzo mezzo={d.mezzo} neutro /></span> : null}
        {d.attesaLive ? (
          <span className="live-nota live-attesa">
            <b>Live non ancora disponibile</b> · orario previsto {d.programmato}
          </span>
        ) : null}
        {info && info.noti ? (
          info.cambioPerso ? (
            <>
              <span><b>Cambio perso:</b> con questo ritardo la corsa per {info.lineaPersa} non ti aspetta.</span>
              <RecuperoCambio recupero={d.recupero} />
            </>
          ) : info.cambioRischioso ? (
            <span><b>Cambio a rischio:</b> al ritardo attuale restano meno di 2 minuti per la coincidenza.</span>
          ) : info.ultimo >= 120 ? (
            <span>Arrivo previsto con <b>{Math.round(info.ultimo / 60)} min</b> di ritardo.</span>
          ) : null
        ) : null}
        {corsaNonDisponibile ? (
          <>
            <span>
              {corsaNonDisponibile.mancante
                ? <><b>Dato mancante:</b> per la {corsaNonDisponibile.linea} delle {corsaNonDisponibile.partenza} il feed non dichiara la corsa.</>
                : <><b>Corsa soppressa:</b> la {corsaNonDisponibile.linea} delle {corsaNonDisponibile.partenza}
                  {' '}non risulta più in servizio.
                  {corsaNonDisponibile.dopo
                    ? ' La prossima ' + corsaNonDisponibile.dopo.nome +
                      (corsaNonDisponibile.dopo.capolinea ? ' per ' + corsaNonDisponibile.dopo.capolinea : '') +
                      ' passa alle ' + corsaNonDisponibile.dopo.orario + '.'
                    : ' Non ci sono altre corse oggi.'}</>}
            </span>
            {corsaNonDisponibile.dopo && corsaNonDisponibile.chiave ? (
              <Pulsante className="live-azione" data-azione="corsa-successiva" data-corsa={corsaNonDisponibile.chiave}>
                Cerca la corsa successiva
              </Pulsante>
            ) : null}
          </>
        ) : null}
        {d.notaBusOne ? <span className="live-nota">{d.notaBusOne}</span> : null}
      </span>
    </>
  );
}

function LivePercorsoLive() {
  const live = useStatoInterfaccia().shell.livePercorso;
  return (
    <div className="live-percorso" id="live-percorso" hidden={!live.visibile}>
      {live.visibile && live.dati ? <LivePercorso dati={live.dati} /> : null}
    </div>
  );
}

export { PannelloQuando };
