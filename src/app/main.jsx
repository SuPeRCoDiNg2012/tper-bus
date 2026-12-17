import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import './app.css';
import { Shell } from './Shell.jsx';
import { monta, smonta, html } from './viste.jsx';

/* Radice dell'app: React disegna l'involucro (Shell) direttamente sotto body,
 * in modo sincrono e prima che il motore deferito (app.min.js) legga il DOM.
 * Il motore resta in app.js e usa window.Interfaccia per far disegnare a React
 * le viste dinamiche (banner, elenchi, menu). */

window.Interfaccia = { monta, smonta, html };

const radice = document.body;
if (radice) {
  const root = createRoot(radice);
  flushSync(() => {
    root.render(<Shell />);
  });
}
