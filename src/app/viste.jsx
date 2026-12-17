import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { Icona } from '../components/icona.jsx';
import { Button } from '../components/ui/button.jsx';
import Icone from '../../icone.js';

/* Viste dinamiche dell'app disegnate da React.
 * app.js prepara i dati e chiama window.Interfaccia.monta(contenitore, nome, props).
 * I componenti usano shadcn/ui (Button) e Icona; gli attributi data-* restano
 * il contratto con il gestore eventi delegati di app.js. */

function Pulsante({ className, children, ...props }) {
  return (
    <Button type="button" variant="ghost" size="shell" className={className} {...props}>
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
      <Pulsante className="avviso-banner avviso-banner-errore" data-azione="avviso-apri">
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
            className="menu-pref-icona"
            data-azione="pref-su"
            data-slot={voce.slot}
            aria-label={'Sposta su ' + voce.etichetta}
            disabled={indice === 0}
          >
            <Icona nome="arrow-up" dim={18} />
          </Pulsante>
          <Pulsante
            className="menu-pref-icona"
            data-azione="pref-giu"
            data-slot={voce.slot}
            aria-label={'Sposta giù ' + voce.etichetta}
            disabled={indice === voci.length - 1}
          >
            <Icona nome="arrow-down" dim={18} />
          </Pulsante>
          <Pulsante
            className="menu-pref-icona"
            data-azione="pref-rinomina"
            data-slot={voce.slot}
            aria-label={'Rinomina ' + voce.etichetta}
          >
            <Icona nome="pencil" dim={18} />
          </Pulsante>
          {voce.scelto ? (
            <Pulsante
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
            <span className="spazio">{voce.etichetta}</span>
            <span className={'nota' + (voce.scelto ? '' : ' vuoto')}>
              {voce.scelto ? voce.nomeBreve : 'Imposta'}
            </span>
          </Pulsante>
          {voce.scelto ? (
            <>
              <Pulsante
                className="menu-pref-modifica"
                data-azione="pref-scegli"
                data-slot={voce.slot}
                aria-label={'Cambia il posto di ' + voce.etichetta}
              >
                <Icona nome="map-pin" dim={18} />
              </Pulsante>
              <Pulsante
                className={'menu-pref-avviso' + (voce.acceso ? ' acceso' : '')}
                data-azione="pref-avviso"
                data-slot={voce.slot}
                aria-pressed={voce.acceso ? 'true' : 'false'}
                aria-label={'Avvisa quando devo uscire per il bus da ' + voce.etichetta}
              >
                <Icona nome={voce.acceso ? 'bell' : 'bell-off'} dim={18} />
              </Pulsante>
              <Pulsante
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
function IconaSola({ nome, dim }) {
  return <Icona nome={Icone.nomi.includes(nome) ? nome : 'info'} dim={dim} />;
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

function PuntiOnboarding({ totale, passo }) {
  return (
    <>
      {Array.from({ length: totale }, (_, indice) => (
        <span key={indice} className={'ob-punto' + (indice === passo ? ' attivo' : '')}></span>
      ))}
    </>
  );
}

function PannelloImpostazioni({ titolo }) {
  return (
    <>
      <div className="impostazioni-testa">
        <h2>{titolo}</h2>
        <Pulsante className="icona" aria-label="Chiudi">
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
  RigaStato,
  MenuRecente,
  PuntiOnboarding,
  PannelloImpostazioni
};

const radici = new WeakMap();

/* Una radice React per contenitore: gli aggiornamenti successivi ridisegnano
 * lo stesso componente senza rimontarlo. La prima volta svuota il contenitore.
 * Il render è sincrono (flushSync): app.js legge subito il DOM aggiornato,
 * come faceva con innerHTML. */
function monta(contenitore, nome, props) {
  if (!contenitore) return;
  const Componente = COMPONENTI[nome];
  if (!Componente) throw new Error('Vista React sconosciuta: ' + nome);
  const elemento = <Componente {...(props || {})} />;
  const radice = radici.get(contenitore);
  if (radice) {
    flushSync(() => radice.render(elemento));
    return;
  }
  contenitore.replaceChildren();
  const nuova = createRoot(contenitore);
  radici.set(contenitore, nuova);
  flushSync(() => nuova.render(elemento));
}

function smonta(contenitore) {
  const radice = radici.get(contenitore);
  if (!radice) {
    if (contenitore) contenitore.replaceChildren();
    return;
  }
  radice.unmount();
  radici.delete(contenitore);
  contenitore.replaceChildren();
}

export { monta, smonta };
