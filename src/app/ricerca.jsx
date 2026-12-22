import * as React from 'react';
import { Pulsante, Icona, Input, Select } from './base.jsx';

/* Risultati del campo di ricerca: fermate, linee, luoghi e indirizzi.
 * app.js prepara i dati; qui ci sono solo gli elementi React con gli stessi
 * ID, classi, ruoli e attributi data-* usati dal gestore eventi delegato. */

function VoceFermata({ voce }) {
  const {
    id, ruolo, classe, treno, mostrato, dettaglio, meta, motivo, rimuovi
  } = voce;
  const bottone = (
    <Pulsante
      className="voce"
      role="option"
      data-voce={id}
      data-ruolo={ruolo}
    >
      <span className={'voce-ico ' + classe}>
        <Icona nome={treno ? 'train-front' : 'bus-front'} dim={18} />
      </span>
      <span className="voce-testo">
        <span className="voce-nome" title={mostrato === voce.nome ? undefined : voce.nome}>{mostrato}</span>
        {dettaglio ? <span className="voce-indirizzo">{dettaglio}</span> : null}
        <span className="voce-meta">{meta}</span>
        {motivo ? <span className="voce-motivo">{motivo}</span> : null}
      </span>
      {rimuovi ? null : <Icona nome="chevron-right" dim={18} classe="voce-piu" />}
    </Pulsante>
  );
  if (!rimuovi) return bottone;
  return (
    <div className="voce-con-rimuovi" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
      {bottone}
      <Pulsante
        className="voce-rimuovi"
        data-rimuovi={id}
        aria-label={'Rimuovi ' + voce.nomeBreve + ' dai recenti'}
      >
        <Icona nome="x" dim={18} />
      </Pulsante>
    </div>
  );
}

function VoceLuogo({ luogo }) {
  return (
    <Pulsante
      className="voce"
      role="option"
      data-indirizzo="1"
      data-lat={luogo.lat}
      data-lon={luogo.lon}
      data-nome={luogo.nome}
      data-dettaglio={luogo.indirizzo}
      data-genere={luogo.genere}
      data-categoria={luogo.categoria}
      data-ruolo={luogo.ruolo}
    >
      <span className={'voce-ico ' + (luogo.genere === 'luogo' ? 'luogo' : 'geo')}>
        <Icona nome="map-pin" dim={18} />
      </span>
      <span className="voce-testo">
        <span className="voce-nome">{luogo.nome}</span>
        {luogo.indirizzo ? <span className="voce-indirizzo">{luogo.indirizzo}</span> : null}
        <span className="voce-meta">{luogo.meta}</span>
      </span>
      <Icona nome="chevron-right" dim={18} classe="voce-piu" />
    </Pulsante>
  );
}

function VoceServizio({ servizio }) {
  const contenuto = (
    <>
      <span className="voce-ico servizio">
        <Icona nome={servizio.icona} dim={18} />
      </span>
      <span className="voce-testo">
        <span className="voce-nome">{servizio.nome}</span>
        {servizio.dettaglio ? <span className="voce-indirizzo">{servizio.dettaglio}</span> : null}
        {servizio.meta ? <span className="voce-meta">{servizio.meta}</span> : null}
      </span>
      <Icona nome="chevron-right" dim={18} classe="voce-piu" />
    </>
  );
  if (servizio.link) {
    return (
      <a className="voce" role="option" href={servizio.link} target="_blank" rel="noopener" data-servizio={servizio.id}>
        {contenuto}
      </a>
    );
  }
  return (
    <Pulsante className="voce" role="option" data-servizio={servizio.id}>
      {contenuto}
    </Pulsante>
  );
}

function ScheletroRighe({ quante }) {
  return (
    <>
      {Array.from({ length: quante }, (_, indice) => (
        <div key={indice} className="skeleton-riga" aria-hidden="true">
          <span></span><span></span><span></span>
        </div>
      ))}
    </>
  );
}

export function SuggerimentiRicerca({
  campo, partenza, posizioneUtente, gruppi, servizi = [], linee, luoghi, indirizzi,
  caricamento, errore, query, chip
}) {
  const haContenuto = partenza || gruppi.length || servizi.length || linee.length ||
    luoghi.length || indirizzi.length || caricamento;
  return (
    <>
      {partenza ? (
        posizioneUtente ? (
          <Pulsante className="voce" role="option" data-posizione="1" data-ruolo="partenza">
            <span className="voce-ico geo"><Icona nome="locate-fixed" dim={18} /></span>
            <span className="voce-testo">
              <span className="voce-nome">La mia posizione</span>
              <span className="voce-motivo">Usa il GPS per partire da qui</span>
            </span>
            <Icona nome="chevron-right" dim={18} classe="voce-piu" />
          </Pulsante>
        ) : (
          <Pulsante className="voce" role="option" data-posizione="richiedi" data-ruolo="partenza">
            <span className="voce-ico geo"><Icona nome="locate-fixed" dim={18} /></span>
            <span className="voce-testo">
              <span className="voce-nome">Usa la mia posizione</span>
              <span className="voce-motivo">Ti chiediamo il permesso</span>
            </span>
            <Icona nome="chevron-right" dim={18} classe="voce-piu" />
          </Pulsante>
        )
      ) : null}

      {servizi.length ? (
        <>
          <div className="gruppo-titolo">Biglietti</div>
          {servizi.map((servizio) => (
            <VoceServizio key={servizio.id} servizio={servizio} />
          ))}
        </>
      ) : null}

      {gruppi.map((gruppo, indiceGruppo) => (
        <React.Fragment key={gruppo.titolo + '-' + indiceGruppo}>
          {gruppo.recenti ? (
            <div className="gruppo-riga">
              <div className="gruppo-titolo">Recenti</div>
              <Pulsante className="link-mini" data-azione="modifica-recenti">
                {gruppo.modifica ? 'Fine' : 'Modifica'}
              </Pulsante>
            </div>
          ) : (
            <div className="gruppo-titolo">{gruppo.titolo}</div>
          )}
          {gruppo.items.map((voce) => (
            <VoceFermata key={voce.id} voce={voce} />
          ))}
        </React.Fragment>
      ))}

      {linee.length ? (
        <>
          <div className="gruppo-titolo">Linee</div>
          {linee.map((linea) => (
            <Pulsante key={linea.nome} className="voce" role="option" data-linea={linea.nome}>
              <span className="voce-ico">
                <Icona nome={linea.treno ? 'train-front' : 'bus-front'} dim={18} />
              </span>
              <span className="voce-testo">
                <span className="voce-nome">Linea {linea.etichetta}</span>
                <span className="voce-motivo">{linea.direzioni}</span>
              </span>
              <Icona nome="plus" dim={18} classe="voce-piu" />
            </Pulsante>
          ))}
        </>
      ) : null}

      {luoghi.length ? (
        <>
          <div className="gruppo-titolo">Luoghi</div>
          {luoghi.map((luogo, indice) => (
            <VoceLuogo key={(luogo.nome || 'luogo') + '-' + indice} luogo={luogo} />
          ))}
        </>
      ) : null}
      {indirizzi.length ? (
        <>
          <div className="gruppo-titolo">Indirizzi</div>
          {indirizzi.map((luogo, indice) => (
            <VoceLuogo key={(luogo.nome || 'indirizzo') + '-' + indice} luogo={luogo} />
          ))}
        </>
      ) : null}
      {luoghi.length || indirizzi.length ? (
        <p className="testo-intro" style={{ padding: '6px 10px 10px', fontSize: '11px' }}>
          Luoghi © OpenStreetMap contributors (ODbL) · Indirizzi © Comune di Bologna (CC BY 4.0)
        </p>
      ) : null}

      {caricamento ? (
        <>
          <div className="gruppo-titolo">Luoghi e indirizzi</div>
          <ScheletroRighe quante={3} />
        </>
      ) : null}
      {errore ? (
        <p className="testo-intro" style={{ padding: '8px 10px 12px' }}>
          Ricerca di luoghi e indirizzi non disponibile: le fermate qui sopra funzionano lo stesso.
        </p>
      ) : null}

      {haContenuto ? null : (
        <>
          <p className="testo-intro" style={{ padding: '12px 4px 6px' }}>
            Nessun risultato per “{query}”. Prova con:
          </p>
          <div>
            {chip.map((testo) => (
              <Pulsante key={testo} className="chip-suggerimento" data-chip={testo}>
                {testo}
              </Pulsante>
            ))}
          </div>
        </>
      )}
    </>
  );
}

/* Home contestuale: recenti e fermate vicine nella scheda a un quarto. */
function RigaFermataHome({ voce }) {
  return (
    <Pulsante
      className="voce home-riga"
      data-azione="home-fermata"
      data-fermata={voce.id}
      aria-label={'Apri gli orari di ' + voce.nome}
    >
      <span className={'voce-ico ' + voce.classe}>
        <Icona nome={voce.treno ? 'train-front' : 'bus-front'} dim={18} />
      </span>
      <span className="voce-testo">
        <span className="voce-nome">{voce.nome}</span>
        {voce.meta ? <span className="voce-meta">{voce.meta}</span> : null}
      </span>
      <Icona nome="chevron-right" dim={18} classe="voce-piu" />
    </Pulsante>
  );
}

function RigaTrattaHome({ tratta }) {
  return (
    <Pulsante
      className="voce home-tratta home-riga"
      data-azione="home-tratta"
      data-tratta={tratta.indice}
      aria-label={'Riapri il percorso ' + tratta.etichetta}
    >
      <span className="voce-ico"><Icona nome="navigation" dim={18} /></span>
      <span className="voce-testo">
        <span className="voce-nome">{tratta.etichetta}</span>
        {tratta.linee ? <span className="voce-meta">{tratta.linee}</span> : null}
      </span>
      <Icona nome="chevron-right" dim={18} classe="voce-piu" />
    </Pulsante>
  );
}

export function ContestoRicerca({
  tutte, conTratte, tratte, recenti, vicine, haRecenti, linguetta, recentiAttiva,
  vicineVannoMostrate, gpsAttivo
}) {
  const recentiHTML = haRecenti ? (
    <>
      {tutte && conTratte ? <h3 className="home-sotto-titolo">Ultime tratte</h3> : null}
      {conTratte ? (
        <div className="home-lista">
          {tratte.map((tratta) => <RigaTrattaHome key={tratta.indice} tratta={tratta} />)}
        </div>
      ) : null}
      {recenti.length ? (
        <>
          {tutte ? <h3 className="home-sotto-titolo">Fermate recenti</h3> : null}
          <div className="home-lista">
            {recenti.map((voce) => <RigaFermataHome key={voce.id} voce={voce} />)}
          </div>
        </>
      ) : null}
    </>
  ) : (
    <p className="home-vuoto">Nessuna fermata recente. Cerca una fermata o un indirizzo.</p>
  );

  const vicineHTML = vicineVannoMostrate ? (
    <>
      {tutte ? <h3 className="home-sotto-titolo">Fermate vicine</h3> : null}
      {vicine.length ? (
        <div className="home-lista home-lista-vicine">
          {vicine.map((voce) => <RigaFermataHome key={voce.id} voce={voce} />)}
        </div>
      ) : null}
      {gpsAttivo ? null : (
        <Pulsante className="home-vicine-azione" data-azione="vicinanze">
          <Icona nome="locate-fixed" dim={18} />
          <span>Attiva il GPS</span>
        </Pulsante>
      )}
    </>
  ) : (
    <p className="home-vuoto">Nessuna fermata vicina disponibile.</p>
  );

  return (
    <div className="contesto-ricerca">
      <div className="home-testa">
        <div className="home-tabs" role="tablist" aria-label="Fermate e viaggi">
          <Pulsante
            role="tab"
            className="home-tab"
            id="home-tab-recenti"
            data-azione="home-tab"
            data-tab="recenti"
            aria-controls="home-pannello"
            tabIndex={recentiAttiva ? 0 : -1}
            aria-selected={recentiAttiva ? 'true' : 'false'}
          >
            Recenti
          </Pulsante>
          <Pulsante
            role="tab"
            className="home-tab"
            id="home-tab-vicine"
            data-azione="home-tab"
            data-tab="vicine"
            aria-controls="home-pannello"
            tabIndex={recentiAttiva ? -1 : 0}
            aria-selected={recentiAttiva ? 'false' : 'true'}
          >
            Vicine
          </Pulsante>
          <Pulsante
            className="home-vedi"
            data-azione={tutte ? 'home-riduci' : 'home-vedi-tutte'}
            aria-label={tutte ? 'Riduci la scheda' : 'Vedi tutte le fermate e i viaggi'}
          >
            {tutte ? 'Riduci' : 'Vedi tutte'}
            <Icona nome={tutte ? 'chevron-down' : 'chevron-right'} dim={15} />
          </Pulsante>
        </div>
        <div
          className="home-pannello"
          id="home-pannello"
          role="tabpanel"
          aria-labelledby={'home-tab-' + (recentiAttiva ? 'recenti' : 'vicine')}
        >
          {recentiAttiva ? recentiHTML : vicineHTML}
        </div>
      </div>
    </div>
  );
}

