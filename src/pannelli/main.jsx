import * as React from 'react';
import { createRoot } from 'react-dom/client';
import '../pannelli.css';
import { StatoServizio } from './StatoServizio.jsx';
import { Faq } from './Faq.jsx';
import { Dati } from './Dati.jsx';
import { ElencoAvvisi } from './ElencoAvvisi.jsx';
import { AvvisiServizio } from './AvvisiServizio.jsx';
import { StatoApp } from './StatoApp.jsx';
import { Interruzioni } from './Interruzioni.jsx';

const radici = new WeakMap();

/* Se il contenitore ha già una radice si aggiorna la stessa: i pannelli che
 * cambiano dati dopo il caricamento (elenchi, stato servizi) conservano filtri
 * e stato dei componenti senza rimontarli. smonta() azzera tutto alla
 * riapertura del pannello. */
function monta(contenitore, elemento) {
  const radice = radici.get(contenitore);
  if (radice) {
    radice.render(elemento);
    return;
  }
  const nuova = createRoot(contenitore);
  radici.set(contenitore, nuova);
  nuova.render(elemento);
}

function smonta(contenitore) {
  const radice = radici.get(contenitore);
  if (!radice) return;
  radice.unmount();
  radici.delete(contenitore);
  contenitore.replaceChildren();
}

/* API usata da app.js per riempire i pannelli informativi dentro lo
 * scheletro .impostazioni di apriPannello. */
window.Pannelli = {
  smonta,
  statoServizio(contenitore, dati) {
    monta(contenitore, <StatoServizio {...(dati || {})} />);
  },
  faq(contenitore) {
    monta(contenitore, <Faq />);
  },
  dati(contenitore, dati) {
    monta(contenitore, <Dati {...(dati || {})} />);
  },
  elencoAvvisi(contenitore, dati) {
    monta(contenitore, <ElencoAvvisi {...(dati || {})} />);
  },
  avvisiServizio(contenitore, dati) {
    monta(contenitore, <AvvisiServizio {...(dati || {})} />);
  },
  statoApp(contenitore, dati) {
    monta(contenitore, <StatoApp {...(dati || {})} />);
  },
  interruzioni(contenitore, dati) {
    monta(contenitore, <Interruzioni {...(dati || {})} />);
  }
};
