import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import './app.css';
import shell from './shell.html?raw';

/* Involucro statico dell'app: React monta il markup una volta sola, in modo
 * sincrono, prima che i moduli defer (app.min.js in testa) leggano il DOM.
 * La logica e gli aggiornamenti restano in app.js: React non ridisegna questo
 * albero, quindi le modifiche dirette al DOM fatte dall'app restano valide. */
function Shell() {
  return <div id="app-shell" dangerouslySetInnerHTML={{ __html: shell }} />;
}

const radice = document.getElementById('radice-app');
if (radice) {
  const root = createRoot(radice);
  flushSync(() => {
    root.render(<Shell />);
  });
}
