import * as React from 'react';
import { createRoot } from 'react-dom/client';
import '../pannelli.css';
import { StatoServizio } from './StatoServizio.jsx';
import { Faq } from './Faq.jsx';
import { Dati } from './Dati.jsx';

const radici = new WeakMap();

function monta(contenitore, elemento) {
  const vecchia = radici.get(contenitore);
  if (vecchia) {
    vecchia.unmount();
    contenitore.replaceChildren();
  }
  const radice = createRoot(contenitore);
  radici.set(contenitore, radice);
  radice.render(elemento);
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
  }
};
