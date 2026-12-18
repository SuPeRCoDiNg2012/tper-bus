import '../pannelli.css';

/* I pannelli dinamici sono componenti React registrati nella radice unica
 * dell'app (src/app/viste.jsx). Questo bundle resta il punto d'ingresso
 * storico di window.Pannelli e inoltra le chiamate a window.Interfaccia:
 * il contenuto viene disegnato nello stesso albero React, senza una seconda
 * radice dentro .impostazioni-corpo. */

function monta(contenitore, nome, dati) {
  if (window.Interfaccia) window.Interfaccia.monta(contenitore, nome, dati || {});
}

function smonta(contenitore) {
  if (window.Interfaccia) window.Interfaccia.smonta(contenitore);
}

window.Pannelli = {
  smonta,
  statoServizio(contenitore, dati) {
    monta(contenitore, 'PannelloStatoServizio', dati);
  },
  faq(contenitore) {
    monta(contenitore, 'PannelloFaq', {});
  },
  dati(contenitore, dati) {
    monta(contenitore, 'PannelloDati', dati);
  },
  elencoAvvisi(contenitore, dati) {
    monta(contenitore, 'PannelloElencoAvvisi', dati);
  },
  avvisiServizio(contenitore, dati) {
    monta(contenitore, 'PannelloAvvisiServizio', dati);
  },
  statoApp(contenitore, dati) {
    monta(contenitore, 'PannelloStatoApp', dati);
  },
  interruzioni(contenitore, dati) {
    monta(contenitore, 'PannelloInterruzioni', dati);
  }
};
