import * as React from 'react';
import { createPortal, flushSync } from 'react-dom';
import { Icona } from '../components/icona.jsx';
import { Button } from '../components/ui/button.jsx';
import { StatoServizio } from '../pannelli/StatoServizio.jsx';
import { Faq } from '../pannelli/Faq.jsx';
import { Dati } from '../pannelli/Dati.jsx';
import { ElencoAvvisi } from '../pannelli/ElencoAvvisi.jsx';
import { AvvisiServizio } from '../pannelli/AvvisiServizio.jsx';
import { StatoApp } from '../pannelli/StatoApp.jsx';
import { Interruzioni } from '../pannelli/Interruzioni.jsx';
import Icone from '../../icone.js';
import { useStatoInterfaccia } from './statoInterfaccia.js';
import { eseguiAzione } from './azioni.js';
import { SuggerimentiRicerca, ContestoRicerca } from './ricerca.jsx';
import {
  ControlliPercorso, RisultatoPercorso, DettaglioPercorso, TimerBiglietto, LivePercorso
} from './percorso.jsx';
import { VistaOrari, ProssimiPassaggi } from './orari.jsx';
import { VistaLinea, MexLive } from './linea.jsx';
import {
  MappaNonDisponibile, ZonaIndicatore, ZonaScheda, PinUtente, MenuPunto,
  MarkerPin, MarkerInterruzione, MarkerCantiere, CantiereScheda, MarkerRivendita, RivenditaScheda,
  MarkerPuntoMappa, PuntoMobilitaScheda, MarkerBusTutti, MarkerBus,
  OpzioniFeriale, RiepilogoPendolarismo, NotaPannello,
  BusNavMarker, InfoMenu, LogErrori, SlideOnboarding
} from './restanti.jsx';

/* Viste dinamiche dell'app disegnate da React.
 * app.js prepara i dati e chiama window.Interfaccia.monta(contenitore, nome, props).
 * I componenti usano shadcn/ui (Button) e Icona; gli attributi data-* restano
 * il contratto con il gestore eventi delegati di app.js. */

function Pulsante({ className, children, variant = 'ghost', size = 'default', ...props }) {
  return (
    <Button type="button" variant={variant} size={size} className={className} {...props}>
      {children}
    </Button>
  );
}

function BannerConfig({ tipo = 'info', etichetta, testo, nota, link }) {
  return (
    <>
      <Icona nome={tipo === 'info' ? 'info' : 'triangle-alert'} dim={18} />
      <div className="config-banner-testo">
        <b>{etichetta}</b>
        <span>{testo}</span>
        {nota ? <small>{nota}</small> : null}
      </div>
      {link ? (
        <a className="config-banner-link" href={link} target="_blank" rel="noopener">Apri</a>
      ) : null}
    </>
  );
}

function BannerAvvisi({ errore, grave, avvisoId, icona, titolo, dettaglio }) {
  if (errore) {
    return (
      <Pulsante variant="outline" className="avviso-banner avviso-banner-errore" data-azione="avviso-apri">
        <Icona nome="triangle-alert" dim={16} />
        <span>
          <b>Avvisi di servizio non disponibili</b>
          <small>Nessuna copia salvata: riprova quando torna la rete.</small>
        </span>
      </Pulsante>
    );
  }
  return (
    <Pulsante
      variant="outline"
      className={'avviso-banner' + (grave ? ' grave' : '')}
      data-azione="avviso-apri"
      data-avviso-id={avvisoId}
    >
      <Icona nome={icona} dim={18} />
      <span className="avviso-banner-testo">
        <b>{titolo}</b>
        <small>{dettaglio}</small>
      </span>
      <Icona nome="chevron-right" dim={16} />
    </Pulsante>
  );
}

function ListaEvitate({ linee }) {
  if (!linee.length) {
    return <p className="nota-piccola" style={{ margin: 0 }}>Nessuna linea esclusa.</p>;
  }
  return (
    <>
      {linee.map((linea) => (
        <Pulsante
          key={linea}
          variant="secondary"
          size="sm"
          className="chip-pref"
          data-evita-rimuovi={linea}
          aria-label={'Torna a proporre la linea ' + linea}
        >
          <span>{linea}</span>
          <Icona nome="x" dim={14} />
        </Pulsante>
      ))}
    </>
  );
}

function ListaFermateEvitate({ fermate }) {
  if (!fermate.length) {
    return <p className="nota-piccola" style={{ margin: 0 }}>Nessuna fermata esclusa.</p>;
  }
  return (
    <>
      {fermate.map((fermata) => (
        <Pulsante
          key={fermata.id}
          variant="secondary"
          size="sm"
          className="chip-pref"
          data-fermata-evita-rimuovi={fermata.id}
          aria-label={'Torna a proporre ' + fermata.nome}
        >
          <span>{fermata.nome}</span>
          <Icona nome="x" dim={14} />
        </Pulsante>
      ))}
    </>
  );
}

function ListaViaggi({ viaggi }) {
  return (
    <>
      {viaggi.map((voce) => (
        <div key={voce.id} className="menu-pref-riga">
          <Pulsante className="menu-pref" data-viaggio={voce.id}>
            <span className="spazio">{voce.etichetta}</span>
            <span className="nota">{(voce.modo === 'arrivo' ? 'Arrivo ' : 'Partenza ') + voce.orario}</span>
          </Pulsante>
          <Pulsante
            variant="ghost"
            size="icon"
                          variant="ghost"
              size="icon"
              className="menu-pref-rimuovi"
            data-rimuovi-viaggio={voce.id}
            aria-label={'Rimuovi ' + voce.etichetta}
          >
            <Icona nome="x" dim={15} />
          </Pulsante>
        </div>
      ))}
    </>
  );
}

function Preferiti({ voci, modifica, puoAggiungere }) {
  return (
    <>
      {voci.map((voce, indice) => (modifica ? (
        <div key={voce.slot} className="menu-pref-riga modifica">
          <span className="menu-pref-nome">{voce.etichetta}</span>
          <span className="spazio"></span>
          <Pulsante
            variant="ghost"
            size="icon"
            className="menu-pref-icona"
            data-azione="pref-su"
            data-slot={voce.slot}
            aria-label={'Sposta su ' + voce.etichetta}
            disabled={indice === 0}
          >
            <Icona nome="arrow-up" dim={18} />
          </Pulsante>
          <Pulsante
            variant="ghost"
            size="icon"
            className="menu-pref-icona"
            data-azione="pref-giu"
            data-slot={voce.slot}
            aria-label={'Sposta giù ' + voce.etichetta}
            disabled={indice === voci.length - 1}
          >
            <Icona nome="arrow-down" dim={18} />
          </Pulsante>
          <Pulsante
            variant="ghost"
            size="icon"
            className="menu-pref-icona"
            data-azione="pref-rinomina"
            data-slot={voce.slot}
            aria-label={'Rinomina ' + voce.etichetta}
          >
            <Icona nome="pencil" dim={18} />
          </Pulsante>
          {voce.scelto ? (
            <Pulsante
              variant="ghost"
            size="icon"
                          variant="ghost"
              size="icon"
              className="menu-pref-rimuovi"
              data-azione="pref-rimuovi"
              data-slot={voce.slot}
              aria-label={'Rimuovi ' + voce.etichetta}
            >
              <Icona nome="x" dim={18} />
            </Pulsante>
          ) : null}
        </div>
      ) : (
        <div key={voce.slot} className="menu-pref-riga">
          <Pulsante
            className="menu-pref"
            data-azione={voce.scelto ? 'pref-vai' : 'pref-scegli'}
            data-slot={voce.slot}
          >
            <Icona nome={voce.icona} dim={20} />
            <span className="menu-pref-testo">
              <span className="spazio">{voce.etichetta}</span>
              <span className={'nota' + (voce.scelto ? '' : ' vuoto')}>
                {voce.scelto ? voce.nomeBreve : 'Imposta'}
              </span>
            </span>
          </Pulsante>
          {voce.scelto ? (
            <>
              <Pulsante
                variant="ghost"
                size="icon"
                className="menu-pref-modifica"
                data-azione="pref-scegli"
                data-slot={voce.slot}
                aria-label={'Cambia il posto di ' + voce.etichetta}
              >
                <Icona nome="map-pin" dim={18} />
              </Pulsante>
              <Pulsante
                variant="ghost"
                size="icon"
                className={'menu-pref-avviso' + (voce.acceso ? ' acceso' : '')}
                data-azione="pref-avviso"
                data-slot={voce.slot}
                aria-pressed={voce.acceso ? 'true' : 'false'}
                aria-label={'Avvisa quando devo uscire per il bus da ' + voce.etichetta}
              >
                <Icona nome={voce.acceso ? 'bell' : 'bell-off'} dim={18} />
              </Pulsante>
              <Pulsante
                variant="ghost"
            size="icon"
                          variant="ghost"
              size="icon"
              className="menu-pref-rimuovi"
                data-azione="pref-rimuovi"
                data-slot={voce.slot}
                aria-label={'Rimuovi ' + voce.etichetta}
              >
                <Icona nome="x" dim={18} />
              </Pulsante>
            </>
          ) : null}
        </div>
      )))}
      {modifica && puoAggiungere ? (
        <Pulsante className="menu-pref-aggiungi" data-azione="pref-aggiungi">
          <Icona nome="plus" dim={20} />
          <span>Aggiungi preferito</span>
        </Pulsante>
      ) : null}
    </>
  );
}

/* Icona singola in un contenitore che prima usava innerHTML: stesso markup
 * SVG, nome sconosciuto ricondotto a «info» come faceva iconaSicura(). */
function IconaSola({ nome, dim, classe, fill, stroke, strokeWidth, ...rest }) {
  return (
    <Icona
      nome={Icone.nomi.includes(nome) ? nome : 'info'}
      dim={dim}
      classe={classe}
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      {...rest}
    />
  );
}

function RigaStato({ breve }) {
  return (
    <>
      <Icona nome="triangle-alert" dim={16} />
      <span className="stato-riga-testo">{breve}</span>
      <span className="stato-riga-freccia"><Icona nome="chevron-right" dim={16} /></span>
    </>
  );
}

function MenuRecente({ testo, quando }) {
  return (
    <>
      <span>{testo}</span>
      <small>{quando}</small>
    </>
  );
}

export function PuntiOnboarding({ totale, passo }) {
  return (
    <>
      {Array.from({ length: totale }, (_, indice) => (
        <span key={indice} className={'ob-punto' + (indice === passo ? ' attivo' : '')}></span>
      ))}
    </>
  );
}

export function PannelloImpostazioni({ titolo, onChiudi }) {
  return (
    <>
      <div className="impostazioni-testa">
        <h2>{titolo}</h2>
        <Pulsante variant="ghost" size="icon" className="icona" aria-label="Chiudi" onClick={onChiudi}>
          <Icona nome="x" dim={18} />
        </Pulsante>
      </div>
      <div className="impostazioni-corpo"></div>
    </>
  );
}

const COMPONENTI = {
  BannerConfig,
  BannerAvvisi,
  ListaEvitate,
  ListaFermateEvitate,
  ListaViaggi,
  Preferiti,
  Icona: IconaSola,
  SuggerimentiRicerca,
  ContestoRicerca,
  ControlliPercorso,
  RisultatoPercorso,
  DettaglioPercorso,
  TimerBiglietto,
  LivePercorso,
  VistaOrari,
  ProssimiPassaggi,
  VistaLinea,
  MexLive,
  RigaStato,
  MenuRecente,
  PuntiOnboarding,
  PannelloImpostazioni,
  PannelloStatoServizio: StatoServizio,
  PannelloFaq: Faq,
  PannelloDati: Dati,
  PannelloElencoAvvisi: ElencoAvvisi,
  PannelloAvvisiServizio: AvvisiServizio,
  PannelloStatoApp: StatoApp,
  PannelloInterruzioni: Interruzioni,
  MappaNonDisponibile,
  ZonaIndicatore,
  ZonaScheda,
  PinUtente,
  MenuPunto,
  MarkerPin,
  MarkerInterruzione,
  MarkerCantiere,
  CantiereScheda,
  MarkerRivendita,
  RivenditaScheda,
  MarkerPuntoMappa,
  PuntoMobilitaScheda,
  MarkerBusTutti,
  MarkerBus,
  OpzioniFeriale,
  RiepilogoPendolarismo,
  NotaPannello,
  BusNavMarker,
  InfoMenu,
  LogErrori,
  SlideOnboarding
};

/* ------------------------------------------------------------------ *
 * Un solo albero React. Shell.jsx e i contenuti dinamici di app.js
 * appartengono alla stessa radice (main.jsx): i contenitori vuoti ricevono
 * il contenuto con un portale della radice, mentre #nav-voce (un Button di
 * Shell con l'icona iniziale) usa uno slot interno. Nessuna seconda radice
 * viene creata dentro i contenitori.
 * ------------------------------------------------------------------ */
const slot = new Map();
const ascoltatoriSlot = new Map();

function iscriviSlot(id, avvisa) {
  let gruppo = ascoltatoriSlot.get(id);
  if (!gruppo) {
    gruppo = new Set();
    ascoltatoriSlot.set(id, gruppo);
  }
  gruppo.add(avvisa);
  return () => {
    gruppo.delete(avvisa);
    if (!gruppo.size) ascoltatoriSlot.delete(id);
  };
}

function leggiSlot(id) {
  return slot.get(id);
}

function aggiornaSlot(id, contenuto) {
  if (contenuto === undefined) slot.delete(id);
  else slot.set(id, contenuto);
  const gruppo = ascoltatoriSlot.get(id);
  if (gruppo && gruppo.size) flushSync(() => gruppo.forEach((avvisa) => avvisa()));
}

/* Slot dentro un componente di Shell: rende il contenuto caricato da
 * app.js con monta() nello stesso albero React, senza una seconda radice. */
function SlotInterfaccia({ id, iniziale }) {
  const contenuto = React.useSyncExternalStore(
    (avvisa) => iscriviSlot(id, avvisa),
    () => leggiSlot(id),
    () => undefined
  );
  return contenuto === undefined ? iniziale : contenuto;
}

const portali = new Map();
let prossimaChiave = 0;
let forzaPortali = null;

function scriviPortale(contenitore, contenuto) {
  const esistente = portali.get(contenitore);
  if (esistente) {
    esistente.contenuto = contenuto;
    esistente.portale = createPortal(contenuto, contenitore, esistente.chiave);
    return;
  }
  const chiave = 'portale-' + (prossimaChiave += 1);
  portali.set(contenitore, {
    chiave,
    contenuto,
    portale: createPortal(contenuto, contenitore, chiave)
  });
}

function eliminaPortaliScollegati(tranne) {
  portali.forEach((voce, contenitore) => {
    if (contenitore !== tranne && !contenitore.isConnected) portali.delete(contenitore);
  });
}

function eliminaPortaliInterni(contenitore) {
  portali.forEach((voce, nodo) => {
    if (nodo !== contenitore && contenitore.contains(nodo)) portali.delete(nodo);
  });
}

function aggiornaPortali() {
  if (!forzaPortali) return;
  flushSync(() => forzaPortali());
}

/* Pannelli flottanti gestiti dallo stato React: la scheda (sezione, intestazione,
 * chiudi) nasce qui; il contenuto resta montato nei portali della stessa radice. */
function PannelliFlottanti() {
  const stato = useStatoInterfaccia();
  // Il contenuto dei pannelli vive in portali fratelli della sezione: Escape
  // va ascoltato sul documento per funzionare anche dai campi e dai controlli interni.
  React.useEffect(() => {
    const visibile = [...stato.pannelli].reverse().find((pannello) => pannello.visibile);
    if (!visibile) return undefined;
    const suTasto = (evento) => {
      if (evento.key !== 'Escape' || evento.defaultPrevented) return;
      eseguiAzione('chiudi-pannello', visibile.id);
    };
    document.addEventListener('keydown', suTasto);
    return () => document.removeEventListener('keydown', suTasto);
  }, [stato.pannelli]);
  return stato.pannelli.map((pannello) => (
    <section
      key={pannello.id}
      className="impostazioni"
      id={pannello.id}
      hidden={!pannello.visibile}
      role="dialog"
      aria-modal="true"
      aria-label={pannello.titolo}
      onClick={(evento) => {
        const bersaglio = evento.target;
        if (!bersaglio || !bersaglio.closest) return;
        const alternativa = bersaglio.closest('[data-interruzione-alternativa]');
        if (alternativa) {
          eseguiAzione('interruzione-alternativa', { id: pannello.id, linea: alternativa.getAttribute('data-interruzione-alternativa') });
          return;
        }
        const fermata = bersaglio.closest('[data-interruzione-fermata]');
        if (fermata) {
          eseguiAzione('interruzione-fermata', { id: pannello.id, idFermata: fermata.getAttribute('data-interruzione-fermata') });
        }
      }}
      onKeyDown={(evento) => {
        if (evento.key === 'Escape') {
          evento.stopPropagation();
          eseguiAzione('chiudi-pannello', pannello.id);
        }
      }}
    >
      <PannelloImpostazioni
        titolo={pannello.titolo}
        onChiudi={() => eseguiAzione('chiudi-pannello', pannello.id)}
      />
    </section>
  ));
}

/* Portali della radice principale: ogni contenitore dinamico ha un solo
 * portale, aggiornato in modo sincrono come faceva innerHTML. */
function Portali() {
  const [, setVersione] = React.useState(0);
  React.useLayoutEffect(() => {
    forzaPortali = () => setVersione((versione) => versione + 1);
    return () => { forzaPortali = null; };
  }, []);
  const elenco = [React.createElement(PannelliFlottanti, { key: 'pannelli-flottanti' })];
  portali.forEach((voce) => elenco.push(voce.portale));
  return React.createElement(React.Fragment, null, ...elenco);
}

function idSlot(contenitore) {
  return contenitore && contenitore.getAttribute
    ? contenitore.getAttribute('data-slot-interfaccia') : null;
}

/* Monta un componente nel contenitore: gli aggiornamenti successivi ridisegnano
 * lo stesso componente senza rimontarlo. Il render è sincrono (flushSync):
 * app.js legge subito il DOM aggiornato, come faceva con innerHTML. */
function monta(contenitore, nome, props) {
  if (!contenitore) return;
  const Componente = COMPONENTI[nome];
  if (!Componente) throw new Error('Vista React sconosciuta: ' + nome);
  const elemento = <Componente {...(props || {})} />;
  const slotId = idSlot(contenitore);
  if (slotId) {
    aggiornaSlot(slotId, elemento);
    return;
  }
  eliminaPortaliScollegati(contenitore);
  scriviPortale(contenitore, elemento);
  aggiornaPortali();
}

function smonta(contenitore) {
  if (!contenitore) return;
  const slotId = idSlot(contenitore);
  if (slotId) {
    aggiornaSlot(slotId, undefined);
    return;
  }
  eliminaPortaliScollegati(contenitore);
  portali.delete(contenitore);
  eliminaPortaliInterni(contenitore);
  aggiornaPortali();
}

/* Nodo ospite per MapLibre: il contenuto resta nel portale React della radice
 * unica, mentre il nodo vuoto viene passato a new maplibregl.Marker/Popup. */
function creaOspite(nome, props) {
  const contenitore = document.createElement('div');
  monta(contenitore, nome, props);
  return contenitore;
}

export { SlotInterfaccia, Portali, PannelliFlottanti, BannerConfig, BannerAvvisi, RigaStato, MenuRecente, monta, smonta, creaOspite };
