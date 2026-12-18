import * as React from 'react';
import { createPortal, flushSync } from 'react-dom';
import { Icona } from '../components/icona.jsx';
import { Button } from '../components/ui/button.jsx';
import { Input } from '../components/ui/input.jsx';
import { Select } from '../components/ui/select.jsx';
import { StatoServizio } from '../pannelli/StatoServizio.jsx';
import { Faq } from '../pannelli/Faq.jsx';
import { Dati } from '../pannelli/Dati.jsx';
import { ElencoAvvisi } from '../pannelli/ElencoAvvisi.jsx';
import { AvvisiServizio } from '../pannelli/AvvisiServizio.jsx';
import { StatoApp } from '../pannelli/StatoApp.jsx';
import { Interruzioni } from '../pannelli/Interruzioni.jsx';
import Icone from '../../icone.js';

/* Viste dinamiche dell'app disegnate da React.
 * app.js prepara i dati e chiama window.Interfaccia.monta(contenitore, nome, props).
 * I componenti usano shadcn/ui (Button) e Icona; gli attributi data-* restano
 * il contratto con il gestore eventi delegati di app.js. */

function Pulsante({ className, children, variant = 'ghost', size = 'default', ...props }) {
  return (
    <Button type="button" variant={variant} size={size} className={className} data-involucro="" {...props}>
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
            <span className="spazio">{voce.etichetta}</span>
            <span className={'nota' + (voce.scelto ? '' : ' vuoto')}>
              {voce.scelto ? voce.nomeBreve : 'Imposta'}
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

/* Etichetta del pulsante «Quando»: icona, testo e freccia. Si aggiorna senza
 * ridisegnare tutto il pannello (e senza innerHTML). */
function EtichettaQuando({ testo }) {
  return (
    <>
      <Icona nome="clock" dim={16} />
      <span>{testo}</span>
      <Icona nome="chevron-down" dim={16} />
    </>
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
        <Pulsante variant="ghost" size="icon" className="icona" aria-label="Chiudi">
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
  EtichettaQuando,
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
  PannelloInterruzioni: Interruzioni
};

/* ------------------------------------------------------------------ *
 * HTML delle viste: da stringa a elementi React.
 * app.js compone ancora l'HTML storico (ID, classi e testi dei test); qui
 * viene letto con DOMParser e trasformato in componenti React: pulsanti
 * shadcn/animate-ui, Input, Select e Icona per le icone Lucide. Gli altri
 * tag restano elementi React nativi con gli stessi attributi. */
const MAPPA_ATTRIBUTI = {
  class: 'className',
  for: 'htmlFor',
  tabindex: 'tabIndex',
  accesskey: 'accessKey',
  contenteditable: 'contentEditable',
  crossorigin: 'crossOrigin',
  datetime: 'dateTime',
  enctype: 'encType',
  formmethod: 'formMethod',
  inputmode: 'inputMode',
  enterkeyhint: 'enterKeyHint',
  maxlength: 'maxLength',
  minlength: 'minLength',
  novalidate: 'noValidate',
  readonly: 'readOnly',
  referrerpolicy: 'referrerPolicy',
  rowspan: 'rowSpan',
  colspan: 'colSpan',
  spellcheck: 'spellCheck',
  srcset: 'srcSet',
  usemap: 'useMap',
  autocomplete: 'autoComplete',
  autofocus: 'autoFocus',
  autoplay: 'autoPlay',
  fetchpriority: 'fetchPriority',
  playsinline: 'playsInline',
  allowfullscreen: 'allowFullScreen',
  'stroke-width': 'strokeWidth',
  'stroke-linecap': 'strokeLinecap',
  'stroke-linejoin': 'strokeLinejoin',
  'stroke-dasharray': 'strokeDasharray',
  'stroke-dashoffset': 'strokeDashOffset',
  'stroke-opacity': 'strokeOpacity',
  'fill-rule': 'fillRule',
  'fill-opacity': 'fillOpacity',
  'clip-rule': 'clipRule'
};

const ATTRIBUTI_BOOLEANI = new Set([
  'hidden', 'disabled', 'required', 'open', 'multiple', 'autofocus',
  'novalidate', 'inert', 'loop', 'muted', 'controls', 'autoplay', 'default',
  'reversed', 'ismap', 'nomodule', 'itemscope', 'allowfullscreen', 'playsinline'
]);

const INPUT_NATIVI = new Set(['checkbox', 'radio', 'file', 'range', 'hidden', 'color', 'image']);

function stileOggetto(testo) {
  const stile = {};
  String(testo).split(';').forEach((pezzo) => {
    const taglio = pezzo.indexOf(':');
    if (taglio < 0) return;
    let chiave = pezzo.slice(0, taglio).trim();
    const valore = pezzo.slice(taglio + 1).trim();
    if (!chiave || !valore) return;
    if (chiave.indexOf('--') !== 0) {
      chiave = chiave.replace(/-([a-z])/g, (tutto, lettera) => lettera.toUpperCase());
    }
    stile[chiave] = valore;
  });
  return stile;
}

function attributiReact(elemento, tag) {
  const props = {};
  const attributi = Array.from(elemento.attributes || []);
  attributi.forEach((attr) => {
    const nome = attr.name;
    if (nome === 'style') { props.style = stileOggetto(attr.value); return; }
    if (nome === 'class') { props.className = attr.value; return; }
    if (nome === 'checked') { props.defaultChecked = attr.value !== 'false'; return; }
    if (nome === 'selected') return;
    if (nome === 'value' && (tag === 'input' || tag === 'textarea' || tag === 'select')) {
      props.defaultValue = attr.value;
      return;
    }
    const chiave = MAPPA_ATTRIBUTI[nome] || nome;
    if (ATTRIBUTI_BOOLEANI.has(nome)) { props[chiave] = attr.value !== 'false'; return; }
    props[chiave] = attr.value;
  });
  return props;
}

function iconaDaSvg(elemento) {
  const classi = String(elemento.getAttribute('class') || '').split(/\s+/).filter(Boolean);
  const token = classi.find((classe) => classe.indexOf('lucide-') === 0);
  if (!token) return null;
  const nome = token.slice('lucide-'.length);
  const extra = classi.filter((classe) => classe !== 'lucide' && classe !== token).join(' ');
  const misura = Number(elemento.getAttribute('width')) || 24;
  const spessore = elemento.getAttribute('stroke-width');
  return (
    <Icona
      nome={Icone.nomi.includes(nome) ? nome : 'info'}
      dim={misura}
      classe={extra}
      fill={elemento.getAttribute('fill') || undefined}
      stroke={elemento.getAttribute('stroke') || undefined}
      strokeWidth={spessore ? (Number(spessore) || spessore) : undefined}
    />
  );
}

function convertiFigli(nodo) {
  const figli = [];
  Array.from(nodo.childNodes || []).forEach((figlio) => {
    if (figlio.nodeType === 3) {
      if (figlio.nodeValue) figli.push(figlio.nodeValue);
      return;
    }
    if (figlio.nodeType !== 1) return;
    const costruito = convertiNodo(figlio);
    if (costruito !== null && costruito !== undefined) figli.push(costruito);
  });
  return figli;
}

/* Variante e misura shadcn/ui per i pulsanti creati da app.js: le classi
 * storiche restano quelle che danno l'aspetto finale nell'involucro. */
function variantePulsante(classe) {
  const c = ' ' + (classe || '') + ' ';
  const ha = (re) => re.test(c);
  if (ha(/\b(btn-primario|ob-scelta-primaria)\b/)) return { variant: 'default', size: 'default' };
  if (ha(/\b(btn-tenue|chip-pref|chip-filtro|chip-suggerimento|chip-avviso|stato-dati-riprova|live-azione)\b/)) {
    return { variant: 'secondary', size: 'sm' };
  }
  if (ha(/\b(icona|btn-aggiorna|linea-freccia|menu-pref-icona|menu-pref-rimuovi)\b/)) {
    return { variant: 'ghost', size: 'icon' };
  }
  if (ha(/\b(link-mini|qm-adesso|home-vedi|menu-sezione-azione|linea-tutti-orari|torna-soluzioni)\b/)) {
    return { variant: 'ghost', size: 'sm' };
  }
  if (ha(/\bvoce-menu\b/)) return { variant: 'ghost', size: 'lg' };
  if (ha(/\bavviso-banner\b/)) return { variant: 'outline', size: 'default' };
  return { variant: 'ghost', size: 'default' };
}

function convertiNodo(elemento) {
  const tag = elemento.tagName.toLowerCase();
  if (tag === 'svg') {
    const icona = iconaDaSvg(elemento);
    if (icona) return icona;
  }
  const props = attributiReact(elemento, tag);
  if (tag === 'button') {
    const figli = convertiFigli(elemento);
    const stile = variantePulsante(props.className);
    return React.createElement(Button, { variant: stile.variant, size: stile.size, ...props, 'data-involucro': '' }, ...figli);
  }
  if (tag === 'input') {
    const tipo = String(props.type || 'text').toLowerCase();
    if (INPUT_NATIVI.has(tipo)) return React.createElement('input', props);
    return React.createElement(Input, { ...props, 'data-involucro': '' });
  }
  if (tag === 'select') {
    const figli = convertiFigli(elemento);
    const scelta = elemento.querySelector('option[selected]');
    if (scelta && props.defaultValue === undefined) {
      const valore = scelta.getAttribute('value');
      if (valore !== null) props.defaultValue = valore;
    }
    return React.createElement(Select, { ...props, 'data-involucro': '' }, ...figli);
  }
  if (tag === 'textarea') {
    return React.createElement('textarea', { ...props, defaultValue: elemento.textContent || '' });
  }
  const figli = convertiFigli(elemento);
  return React.createElement(tag, props, ...figli);
}

function parseHtml(markup) {
  if (!markup || typeof DOMParser === 'undefined') return [];
  const documento = new DOMParser().parseFromString(
    '<div id="radice-html">' + String(markup) + '</div>',
    'text/html'
  );
  const radice = documento.getElementById('radice-html');
  return radice ? convertiFigli(radice) : [];
}

function Html({ markup }) {
  const elementi = React.useMemo(() => parseHtml(markup), [markup]);
  return React.createElement(React.Fragment, null, ...elementi);
}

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

/* Portali della radice principale: ogni contenitore dinamico ha un solo
 * portale, aggiornato in modo sincrono come faceva innerHTML. */
function Portali() {
  const [, setVersione] = React.useState(0);
  React.useLayoutEffect(() => {
    forzaPortali = () => setVersione((versione) => versione + 1);
    return () => { forzaPortali = null; };
  }, []);
  const elenco = [];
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

function selettoreFocus(elemento) {
  if (!elemento || !elemento.getAttribute) return null;
  if (elemento.id) {
    return '#' + (window.CSS && CSS.escape ? CSS.escape(elemento.id) : elemento.id);
  }
  const attributi = ['data-azione', 'data-linea-verso', 'data-campo', 'data-mini-linea',
    'data-voce', 'data-fermata', 'data-indirizzo', 'data-posizione'];
  for (let i = 0; i < attributi.length; i += 1) {
    const valore = elemento.getAttribute(attributi[i]);
    if (valore !== null) {
      const selettore = '[' + attributi[i] + '="' + valore.replace(/"/g, '\\"') + '"]';
      return selettore;
    }
  }
  return null;
}

/* Come innerHTML, ma il markup viene disegnato da React nello stesso albero.
 * Ogni chiamata rimonta un albero nuovo (come faceva innerHTML): così le
 * modifiche dirette di app.js su nodi figli non lasciano lo stato React
 * vecchio. I portali dei contenitori interni vengono rimossi prima, perché
 * il nuovo markup li sostituisce. Se il fuoco era dentro il contenitore,
 * si riporta sul nodo corrispondente nuovo. */
function html(contenitore, markup) {
  if (!contenitore) return;
  const attivo = document.activeElement && contenitore.contains(document.activeElement)
    ? document.activeElement : null;
  const selettore = selettoreFocus(attivo);
  let indice = 0;
  if (selettore) {
    const pari = Array.prototype.slice.call(contenitore.querySelectorAll(selettore));
    indice = Math.max(0, pari.indexOf(attivo));
  }
  eliminaPortaliScollegati(contenitore);
  eliminaPortaliInterni(contenitore);
  const testo = markup === null || markup === undefined ? '' : String(markup);
  if (!testo) {
    portali.delete(contenitore);
    aggiornaPortali();
    return;
  }
  const chiave = 'html-' + (prossimaChiave += 1);
  scriviPortale(contenitore, <Html key={chiave} markup={testo} />);
  aggiornaPortali();
  if (selettore) {
    const candidati = contenitore.querySelectorAll(selettore);
    const daFocalizzare = candidati[Math.min(indice, candidati.length - 1)];
    if (daFocalizzare && document.activeElement !== daFocalizzare) {
      try {
        daFocalizzare.focus({ preventScroll: true });
      } catch (errore) {
        /* elemento non focalizzabile */
      }
    }
  }
}

export { SlotInterfaccia, Portali, monta, smonta, html };
