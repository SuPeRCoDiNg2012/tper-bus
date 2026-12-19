import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import './app.css';
import { Shell } from './Shell.jsx';
import { ErrorBoundary } from './ErrorBoundary.jsx';
import { Portali, monta, smonta, creaOspite } from './viste.jsx';
import { aggiornaStatoInterfaccia, aggiornaShell, aggiornaPannello } from './statoInterfaccia.js';
import { registraAzione, eseguiAzione } from './azioni.js';

/* Radice unica dell'app: React disegna l'involucro (Shell) e i portali dei
 * contenuti dinamici direttamente sotto body, in modo sincrono e prima che
 * il motore deferito (app.min.js) legga il DOM. Il motore resta in app.js e
 * usa window.Interfaccia per aggiornare gli stessi portali (banner, elenchi,
 * menu, viste), senza creare altre radici dentro i contenitori. */

window.Interfaccia = {
  monta,
  smonta,
  ospite: creaOspite,
  stato: aggiornaStatoInterfaccia,
  shell: aggiornaShell,
  pannello: aggiornaPannello,
  registra: registraAzione,
  azione: eseguiAzione
};

const radice = document.body;
if (radice) {
  const root = createRoot(radice);
  flushSync(() => {
    root.render(
      <>
        <ErrorBoundary>
          <Shell />
        </ErrorBoundary>
        <ErrorBoundary>
          <Portali />
        </ErrorBoundary>
      </>
    );
  });
}
