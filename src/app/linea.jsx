import * as React from 'react';
import { Pulsante, Icona, Select } from './base.jsx';
import { GiudizioAffidabilita } from './percorso.jsx';

/* Vista linea: intestazione, stato servizio e avvisi, direzione, orari della
 * corsa, timeline delle fermate e tempo reale MEX. Anche i servizi speciali
 * hanno la loro scheda React con gli stessi elementi storici. */

function ServizioSpeciale({ speciale }) {
  const s = speciale;
  if (s.conDestinazione) {
    return (
      <>
        <div className="linea-testa linea-contesto">
          <div className="linea-contesto-blocco">
            <div className="linea-titolo-riga">
              <span className="linea-mezzo"><Icona nome="bus-front" dim={22} /></span>
              <span className="linea-titolo-badge santa-badge">{s.nome}</span>
              <span className="servizio-lettera" aria-hidden="true">{s.lettera}</span>
              <h2 className="linea-nome">{s.destinazione}</h2>
            </div>
            <p className="linea-pos">
              {s.nomePartenza} → {s.destinazione} · ferma in tutte le {s.listaCount} fermate
              {' '}· solo il {s.data}, {s.quando}
            </p>
          </div>
        </div>
        <ol className="linea-fermate linea-timeline santa-timeline">
          <li className={s.daQui ? 'corrente' : undefined}>
            <Pulsante className="linea-fermata" data-fermata-linea={s.partenzaId}>
              <span className="linea-testo">
                <span className="linea-stop">{s.nomePartenza}</span>
                <span className="linea-meta">{s.daQui ? 'Anche qui' : 'Partenza'} · {s.data}</span>
              </span>
              <span className="linea-ora">{s.orario}</span>
            </Pulsante>
          </li>
          <li className="santa-tutte">
            <span className="linea-testo">
              <span className="linea-stop">… e tutte le altre fermate</span>
              <span className="linea-meta">Basta salire: passa di qui</span>
            </span>
          </li>
          <li className="capolinea">
            <Pulsante className="linea-fermata" data-fermata-linea={s.destinationId}>
              <span className="linea-testo">
                <span className="linea-stop">{s.destinazione}</span>
                <span className="linea-meta">Arrivo{s.arrivo ? ' · ore ' + s.arrivo : ''}</span>
              </span>
              <span className="linea-ora">{s.arrivo || s.orario}</span>
            </Pulsante>
          </li>
        </ol>
        <div className="linea-azioni">
          <Pulsante className="btn btn-tenue" data-linea-orari={s.partenzaId}>
            Orari a {s.nomePartenza}
          </Pulsante>
        </div>
        {s.nota ? <p className="santa-nota">{s.nota}</p> : null}
      </>
    );
  }
  return (
    <>
      <div className="linea-testa linea-contesto">
        <div className="linea-contesto-blocco">
          <div className="linea-titolo-riga">
            <span className="linea-mezzo"><Icona nome="bus-front" dim={22} /></span>
            <span className="linea-titolo-badge servizio-badge" style={{ '--servizio-colore': s.colore }}>
              {s.nome}
            </span>
            <span className="servizio-lettera" aria-hidden="true">{s.lettera}</span>
            <h2 className="linea-nome">{s.destinazione}</h2>
          </div>
          <p className="linea-pos">{s.quante} · solo il {s.data}, {s.quando}</p>
        </div>
      </div>
      <ol className="linea-fermate linea-timeline servizio-timeline">
        <li className="corrente">
          <span className="linea-testo">
            <span className="linea-stop">{s.data}</span>
            <span className="linea-meta">{s.corsaNota}</span>
          </span>
          <span className="linea-ora">{s.orario}</span>
        </li>
      </ol>
      {s.nota ? <p className="santa-nota">{s.nota}</p> : null}
    </>
  );
}

function StatoLinea({ stato }) {
  if (!stato) return null;
  const avviso = stato.avviso;
  return (
    <div className="linea-stato">
      <span className={'linea-stato-riga ' + stato.classeServizio}>
        <Icona nome={stato.iconaServizio} dim={15} /> {stato.servizioTesto}
      </span>
      {avviso ? (
        avviso.tipo === 'avviso' ? (
          <Pulsante
            className={'linea-stato-riga avviso' + (avviso.grave ? ' grave' : '')}
            data-azione="avviso-apri"
          >
            <Icona nome="triangle-alert" dim={15} />
            <span>
              <b>{avviso.testoBreve}</b>
              <small>
                {avviso.validita} · {avviso.fonte}
                {avviso.daVerificare ? ' · da verificare' : ''}
                {avviso.altri ? ' · altri ' + avviso.altri : ''}
              </small>
            </span>
            <Icona nome="chevron-right" dim={16} />
          </Pulsante>
        ) : (
          <span className="linea-stato-riga unknown">
            <Icona nome={avviso.icona} dim={15} /> {avviso.testo}
          </span>
        )
      ) : null}
    </div>
  );
}

function TimelineContesto({ contesto }) {
  const c = contesto;
  return (
    <>
      {c.tabs.length ? (
        <div className="linea-nav-orario">
          <Pulsante
            className="linea-freccia"
            data-azione="linea-ora-precedente"
            disabled={!c.puoPrima}
            aria-label="Orario precedente"
          >
            <Icona nome="chevron-left" dim={18} />
          </Pulsante>
          <div className="linea-orari" role="tablist" aria-label={'Partenze da ' + c.daFermata}>
            {c.tabs.map((tab) => (
              <Pulsante
                key={tab.corsa != null ? String(tab.corsa) + '-' + tab.ora : tab.ora}
                className={'linea-orario' + (tab.attivo ? ' attivo' : '')}
                role="tab"
                aria-selected={tab.attivo ? 'true' : 'false'}
                data-linea-ora={tab.ora}
                data-linea-corsa={tab.corsa}
              >{tab.ora}</Pulsante>
            ))}
          </div>
          <Pulsante
            className="linea-freccia"
            data-azione="linea-ora-successiva"
            disabled={!c.puoDopo}
            aria-label="Orario successivo"
          >
            <Icona nome="chevron-right" dim={18} />
          </Pulsante>
        </div>
      ) : null}
      {c.posizione > 0 ? (
        <Pulsante
          className="linea-precedenti"
          data-azione="linea-precedenti"
          aria-expanded={c.precedentiAttivo ? 'true' : 'false'}
        >
          <Icona nome="chevron-down" dim={18} />
          <span>{c.precedentiAttivo ? 'Nascondi fermate precedenti' : 'Mostra fermate precedenti'}</span>
        </Pulsante>
      ) : null}
      {c.fermate.length ? (
        <ol className="linea-fermate linea-timeline" style={{ '--linea-colore': c.coloreTimeline }}>
          {c.fermate.map((fermata) => (
            <li key={fermata.id} className={fermata.classi || undefined}>
              <Pulsante
                className="linea-fermata"
                aria-current={fermata.corrente ? 'true' : undefined}
                data-fermata-linea={fermata.id}
              >
                <span className="linea-testo">
                  <span className="linea-stop">{fermata.nome}</span>
                  <span className="linea-meta">Secondo l'orario previsto</span>
                </span>
                {fermata.orario ? <span className="linea-ora">{fermata.orario}</span> : null}
              </Pulsante>
            </li>
          ))}
        </ol>
      ) : (
        <div className="box">Nessuna fermata.</div>
      )}
    </>
  );
}

export function VistaLinea(props) {
  if (props.tipo === 'speciale') return <ServizioSpeciale speciale={props.speciale} />;
  if (props.tipo === 'non-disponibile') {
    return <div className="box">Linea {props.nome} non disponibile.</div>;
  }
  const m = props.linea;
  const t = m.testa;
  return (
    <>
      <div className="linea-testa linea-contesto">
        <div className="linea-contesto-blocco">
          <div className="linea-titolo-riga">
            <span className="linea-mezzo"><Icona nome={t.treno ? 'train-front' : 'bus-front'} dim={22} /></span>
            <span className="linea-titolo-badge" style={t.stileBadge || undefined}>{t.etichetta}</span>
            <h2 className="linea-nome">{t.capolinea}</h2>
          </div>
          {t.contesto ? (
            <p className="linea-pos">da {t.da}</p>
          ) : (
            t.frequenza ? <p className="linea-frequenza">{t.frequenza}</p> : null
          )}
          {t.affidabilita ? (
            <div className="linea-affidabilita">
              <Icona nome="clock" dim={14} />
              <span>Affidabilità</span> <GiudizioAffidabilita giudizio={t.affidabilita} />
            </div>
          ) : null}
        </div>
      </div>
      <div className="linea-stato-dati"></div>
      {!t.contesto && t.peopleMover ? (
        <div className="linea-live" id="mex-live" aria-live="polite"></div>
      ) : null}
      {!t.contesto ? <StatoLinea stato={t.stato} /> : null}
      {m.direzione ? (
        m.direzione.versi ? (
          <label className="linea-direzione">
            <Select
              data-linea-verso=""
              aria-label="Direzione della linea"
              key={String(m.direzione.capolinea)}
              defaultValue={String(m.direzione.capolinea)}
            >
              {m.direzione.versi.map((voce) => (
                <option key={String(voce.value)} value={String(voce.value)}>{voce.label}</option>
              ))}
            </Select>
          </label>
        ) : (
          <p className="linea-direzione-sola">{m.direzione.sola}</p>
        )
      ) : null}
      {m.contesto ? (
        <TimelineContesto contesto={m.contesto} />
      ) : m.fermate && m.fermate.length ? (
        <>
          <ol className="linea-fermate linea-timeline" style={{ '--linea-colore': m.coloreTimeline }}>
            {m.fermate.map((fermata) => (
              <li key={fermata.id} className={fermata.classi || undefined}>
                <Pulsante
                  className="linea-fermata"
                  aria-current={fermata.corrente ? 'true' : undefined}
                  data-fermata-linea={fermata.id}
                >
                  <span className="linea-testo">
                    <span className="linea-stop">{fermata.nome}</span>
                  </span>
                </Pulsante>
              </li>
            ))}
          </ol>
          <div className="linea-azioni">
            <Pulsante className="btn btn-primario" data-azione="linea-mappa">Mostra sulla mappa</Pulsante>
            <Pulsante className="btn btn-tenue" data-linea-orari={m.fermate[0].id}>Orari</Pulsante>
          </div>
        </>
      ) : (
        <div className="box">Nessuna fermata.</div>
      )}
    </>
  );
}

export function MexLive({ stato, pezzi }) {
  if (stato === 'caricamento') return <>Tempo reale MEX…</>;
  if (stato === 'ok' && pezzi && pezzi.length) {
    return (
      <>
        <span className="tag-live">LIVE</span>
        <span>
          Treno MEX {pezzi.map((pezzo, indice) => (
            <React.Fragment key={indice}>
              {indice > 0 ? ' · ' : null}{pezzo.pre}<b>{pezzo.quando}</b>
            </React.Fragment>
          ))}
        </span>
      </>
    );
  }
  if (stato === 'errore') return <span>Tempo reale MEX non raggiungibile.</span>;
  return <span>Tempo reale MEX non disponibile.</span>;
}
