import * as React from 'react';
import { Pulsante, Icona } from './base.jsx';

/* Vista orari della fermata: testa, filtro, arrivi in tempo reale, linee e
 * accessibilità. I dati e le stringhe derivate arrivano da app.js; il markup
 * resta quello atteso da test ed e2e. */

function ChipLinea({ chip }) {
  const stile = chip.colore
    ? { '--chip-colore': chip.colore, '--chip-testo': chip.testoColore }
    : undefined;
  const classe = 'chip-filtro' + (chip.colore ? ' con-colore' : '') +
    (chip.attivo ? ' attivo' : '') + (chip.attiva === false ? ' inattiva' : '');
  return (
    <Pulsante className={classe} style={stile} data-linea={chip.valore} aria-pressed={chip.attivo ? 'true' : 'false'}>
      {chip.testo}
    </Pulsante>
  );
}

function FiltroArrivi({ filtro }) {
  return (
    <>
      {filtro.chips ? (
        <div className="chips-linea" role="group" aria-label="Filtra per linea">
          {filtro.chips.map((chip) => <ChipLinea key={chip.valore || 'tutte'} chip={chip} />)}
        </div>
      ) : null}
      {filtro.mostraPedana ? (
        <div className="chips-linea" role="group" aria-label="Filtra per accessibilità del mezzo">
          <Pulsante
            className={'chip-filtro' + (filtro.pedanaAttiva ? ' attivo' : '')}
            data-azione="filtra-pedana"
            aria-pressed={filtro.pedanaAttiva ? 'true' : 'false'}
            title="Solo le corse in cui HelloBus dichiara la pedana. Le corse senza dato non sono un no."
          >
            <Icona nome="accessibility" dim={14} /> Solo con pedana
          </Pulsante>
        </div>
      ) : null}
      {filtro.linea ? (
        <Pulsante
          className="linea-tutti-orari"
          data-azione="orari-linea"
          data-nome-linea={filtro.linea}
        >
          <Icona nome="clock" dim={14} />{'Orari della linea ' + filtro.linea}
          <Icona nome="chevron-right" dim={14} />
        </Pulsante>
      ) : null}
    </>
  );
}

function ScheletroArrivi() {
  return (
    <div className="skeleton-lista" role="status" aria-label="Caricamento arrivi" aria-busy="true">
      {Array.from({ length: 4 }, (_, indice) => (
        <div key={indice} className="skeleton-arrivo">
          <span className="s-badge"></span>
          <span className="s-testo"><span className="s-riga"></span><span className="s-meta"></span></span>
          <span className="s-tempo"></span>
        </div>
      ))}
    </div>
  );
}

function TempoArrivo({ tempo, intervalloN }) {
  const title = intervalloN != null ? 'Intervallo stimato dallo storico: ' + intervalloN + ' osservazioni' : undefined;
  let contenuto;
  if (tempo.tipo === 'finestra') {
    contenuto = <>{tempo.basso}–{tempo.alto}<span className="unita">min</span></>;
  } else if (tempo.tipo === 'min') {
    contenuto = <>{Math.max(1, tempo.minuti)}<span className="unita">min</span></>;
  } else if (tempo.tipo === 'ora') {
    contenuto = <>ora</>;
  } else {
    contenuto = <span className="arrivo-alle">{tempo.ora}</span>;
  }
  return <span className="arrivo-tempo" title={title}>{contenuto}</span>;
}

function RigaArrivo({ riga, fermataId }) {
  const a = riga;
  return (
    <li className="arrivo-item">
      <Pulsante
        className={'arrivo' + (a.pedana ? ' con-pedana' : '') + (a.primario ? ' primario' : '')}
        data-linea-arrivo={a.linea}
        data-linea-direzione={a.direzioneId}
        data-linea-partenza={a.ora}
        data-linea-fermata={fermataId || undefined}
        data-live={a.live ? '1' : undefined}
        data-window={a.finestra ? a.finestra.join('-') : ''}
        data-confidence={a.confidence != null ? String(a.confidence) : ''}
        data-last-seen={a.lastSeen ? String(a.lastSeen) : ''}
        data-source={a.source}
        aria-label={a.ariaLabel}
      >
        <span className="arrivo-mezzo">
          <Icona nome={a.treno ? 'train-front' : 'bus-front'} dim={20} />
        </span>
        <span className="badge-linea" style={a.stileBadge || undefined}>{a.linea}</span>
        <span className="arrivo-dest">
          <span className="arrivo-meta" title={a.metaTitle || undefined}>{a.destinazioneMostrata}</span>
          {a.nota ? <span className="arrivo-nota">{a.nota}</span> : null}
        </span>
        {a.pedana ? (
          <span className="arrivo-pedana" title="Pedana presente sul mezzo">
            <Icona nome="accessibility" dim={14} />
          </span>
        ) : null}
        <TempoArrivo tempo={a.tempo} intervalloN={a.intervalloN} />
      </Pulsante>
      {a.avviso ? (
        <Pulsante
          className={'arrivo-avviso' + (a.avviso.attivo ? ' attivo' : '')}
          data-azione="avvisa"
          data-avvisa-linea={a.avviso.linea}
          data-avvisa-ora={a.avviso.ora}
          aria-pressed={a.avviso.attivo ? 'true' : 'false'}
          aria-label={a.avviso.attivo
            ? "Togli l'avviso per la linea " + a.linea
            : 'Avvisami 2 minuti prima per la linea ' + a.linea}
        >
          <Icona nome={a.avviso.attivo ? 'bell-off' : 'bell'} dim={16} />
        </Pulsante>
      ) : null}
    </li>
  );
}

function Arrivi({ arrivi, fermataId }) {
  if (!arrivi || arrivi.tipo === 'nulla') return null;
  const { filtro } = arrivi;
  if (arrivi.tipo === 'loading') {
    return <><FiltroArrivi filtro={filtro} /><ScheletroArrivi /></>;
  }
  if (arrivi.tipo === 'vuotoPedana') {
    return (
      <>
        <FiltroArrivi filtro={filtro} />
        <div className="box">
          Nessuna corsa con pedana confermata. Le altre corse non dicono se la pedana c’è: togli il filtro per vederle.
        </div>
      </>
    );
  }
  return (
    <>
      <FiltroArrivi filtro={filtro} />
      {arrivi.tipo === 'lista' ? (
        <ul className="lista-arrivi">
          {arrivi.righe.map((riga) => (
            <RigaArrivo
              key={[riga.linea, riga.ora, riga.direzioneId, riga.destinazioneMostrata].join('|')}
              riga={riga}
              fermataId={fermataId}
            />
          ))}
        </ul>
      ) : null}
      {arrivi.tipo === 'vuoto' && arrivi.fineServizio ? (
        <div className="fine-servizio">
          Nessun altro bus oggi.
          {arrivi.fineServizio.prima
            ? <> Prima corsa domani alle <b>{arrivi.fineServizio.prima.orario}</b> · linea {arrivi.fineServizio.prima.linea}.</>
            : ' Domani non ci sono corse.'}
        </div>
      ) : null}
      {arrivi.lineeSpeciali && arrivi.lineeSpeciali.length ? (
        <p className="linee-speciali">
          Linee senza orari: <b>{arrivi.lineeSpeciali.join(' · ')}</b>
        </p>
      ) : null}
    </>
  );
}

function AccessibilitaFermata({ accessibilita }) {
  if (!accessibilita) return null;
  const a = accessibilita;
  return (
    <div className="access-fermata">
      <div className="access-fermata-testa">
        <Icona nome="accessibility" dim={15} />
        <b>Accessibilità della fermata</b>
      </div>
      <p>{a.descrizione}</p>
      <p className={a.guasto ? 'access-live-guasto' : undefined}>{a.liveTesto}</p>
      <div className="access-segnala">
        <Pulsante className="btn btn-tenue" data-azione="access-live-guasto" data-fermata={a.fermataId}>
          Segnala ascensore guasto
        </Pulsante>
        <Pulsante className="btn btn-tenue" data-azione="access-live-ok" data-fermata={a.fermataId}>
          Segnala funzionante
        </Pulsante>
      </div>
      <p className="micro">Le segnalazioni della comunità non sono verificate dall'operatore e valgono solo se recenti.</p>
    </div>
  );
}

function RigaSpeciale({ riga }) {
  return (
    <Pulsante
      className="linea-riga"
      data-linea-arrivo={riga.nome}
      data-linea-fermata={riga.fermataId}
      data-linea-direzione={riga.direzioneId}
      data-linea-partenza={riga.orario}
    >
      <span className={riga.classi} style={riga.stile}>
        {riga.nome}
        <span className="servizio-lettera" aria-hidden="true">{riga.lettera}</span>
      </span>
      <span className="linea-riga-testo">
        <b>{riga.destinazione}</b>
        <small>{riga.small}</small>
      </span>
      <Icona nome="chevron-right" dim={16} />
    </Pulsante>
  );
}

function RigaLinea({ riga }) {
  return (
    <Pulsante
      className="linea-riga"
      data-linea-arrivo={riga.nome}
      data-linea-fermata={riga.fermataId}
      data-linea-direzione={riga.direzioneId}
      data-linea-partenza={riga.orario}
    >
      <span className="badge-linea linea-badge" style={riga.stile || undefined}>{riga.nome}</span>
      <span className="linea-riga-testo">
        <b>{riga.testo}</b>
        <small>Prossima corsa: {riga.quando}</small>
      </span>
      <Icona nome="chevron-right" dim={16} />
    </Pulsante>
  );
}

function LineeFermata({ linee, fermataId }) {
  if (linee.vuoto) {
    return <div className="box">Nessuna linea con orari per questa fermata.</div>;
  }
  return (
    <div className="linee-fermata">
      {linee.speciali.map((riga, indice) => <RigaSpeciale key={'speciale-' + riga.nome + '-' + indice} riga={riga} />)}
      {linee.normali.map((riga, indice) => <RigaLinea key={'linea-' + riga.nome + '-' + indice} riga={riga} />)}
    </div>
  );
}

export function VistaOrari({ testa, dati }) {
  return (
    <>
      <div className="orari-testa">
        <div className="orari-testa-testo">
          <h2 className="orari-nome">{testa.fermata ? testa.nome : 'Scegli una fermata'}</h2>
          {testa.fermata ? <p className="orari-pos">{testa.riferimento}</p> : null}
        </div>
        <div className="orari-comandi">
          {testa.fermata ? (
            <>
              <Pulsante
                className="icona orari-azione"
                data-azione="fermata-usa"
                data-ruolo={testa.ruolo}
                aria-label={testa.etichettaRuolo}
                title={testa.etichettaRuolo}
              >
                <Icona nome="map-pin" dim={16} />
                <span className="orari-azione-testo">{testa.testoRuolo}</span>
              </Pulsante>
              <Pulsante
                className="icona orari-azione"
                data-azione="fermata-indicazioni"
                aria-label="Indicazioni"
                title="Indicazioni"
              >
                <Icona nome="navigation" dim={16} />
                <span className="orari-azione-testo">Indicazioni</span>
              </Pulsante>
            </>
          ) : null}
          <Pulsante
            className={'btn-aggiorna' + (testa.caricamento ? ' gira' : '')}
            data-azione="aggiorna"
            aria-label="Aggiorna gli arrivi"
            disabled={!testa.fermata}
          >
            <Icona nome="refresh-cw" dim={18} />
          </Pulsante>
        </div>
      </div>
      {testa.santaNota ? <p className="santa-nota">{testa.santaNota}</p> : null}
      {!testa.fermata ? (
        <div className="box">Scegli una fermata.</div>
      ) : (
        <>
          <div className="pannello-fermata" id="pannello-fermata-orari">
            {dati.soloProgrammati ? (
              <>
                <div className="box">Solo orari programmati.</div>
                <FonteDati fonte={dati.fonte} />
                <Arrivi arrivi={dati.arrivi} fermataId={testa.id} />
              </>
            ) : (
              <>
                <FonteDati fonte={dati.fonte} />
                {dati.boxGiorno ? <div className="box">{dati.boxGiorno}</div> : null}
                {dati.avvisoAttivo ? <div className="avviso-attivo">{dati.avvisoAttivo}</div> : null}
                {dati.offline ? (
                  <>
                    <div className="box box-offline" role="status">{dati.offline}</div>
                    <Pulsante className="stato-dati-riprova box-riprova" data-azione="riprova-dati" data-riprova="live">
                      Riprova
                    </Pulsante>
                  </>
                ) : null}
                {dati.arrivi.tipo === 'nulla'
                  ? <div className="box">Nessun passaggio.</div>
                  : <Arrivi arrivi={dati.arrivi} fermataId={testa.id} />}
              </>
            )}
            <AccessibilitaFermata accessibilita={dati.accessibilita} />
          </div>
          <div className="pannello-fermata" id="pannello-fermata-linee">
            <LineeFermata linee={dati.linee} fermataId={testa.id} />
          </div>
        </>
      )}
    </>
  );
}

function FonteDati({ fonte }) {
  return (
    <p
      className={'fonte-riga stato-dati-live' + (fonte.attenzione ? ' attenzione' : '')}
      role="note"
      title="Se BusOne non riconosce la variante, resta la linea base."
    >
      <span className="fonte-legenda">
        <b>In tempo reale</b>: posizione del bus · <b>Previsto</b>: orario di tabella
      </span>
      <span className="fonte-meta">
        <span className="fonte-eta">{'Ultimo dato: ' + (fonte.etaUltimo || 'nessuno') + '.'}</span>
        {fonte.dataDati ? ' Dati del ' + fonte.dataDati + '.' : ''}{fonte.statoNota}
      </span>
      <Pulsante
        className="stato-dati-riprova"
        data-azione="riprova-dati"
        data-riprova="live"
        aria-label="Riprova ad aggiornare gli arrivi"
      >
        Riprova
      </Pulsante>
    </p>
  );
}

export function ProssimiPassaggi({ lista, fermataNome }) {
  if (!lista || !lista.length) return <span className="mini-arrivo">Orari non disponibili</span>;
  return (
    <>
      {lista.map((voce, indice) => (
        <Pulsante
          key={voce.linea + '-' + indice}
          className="mini-arrivo"
          data-mini-linea={voce.linea}
          aria-label={'Apri gli orari della linea ' + voce.linea + ' a ' + fermataNome}
        >
          <b>{voce.linea}</b>
          <span className="min">· {voce.quando}</span>
        </Pulsante>
      ))}
    </>
  );
}
