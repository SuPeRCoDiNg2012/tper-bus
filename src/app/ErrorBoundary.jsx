import * as React from 'react';

/* Protegge la radice React: un errore in una vista o in un pannello non deve
 * lasciare l'app senza interfaccia. I dati restano in localStorage, quindi il
 * recupero sicuro è ricaricare la pagina. */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { errore: null };
  }

  static getDerivedStateFromError(errore) {
    return { errore };
  }

  componentDidCatch(errore, info) {
    try {
      console.error('[app] errore React:', errore, info && info.componentStack ? info.componentStack : '');
    } catch (e) { /* console non disponibile */ }
  }

  render() {
    if (this.state.errore) {
      return (
        <div className="errore-react box" role="alert">
          <b>Qualcosa non ha funzionato.</b>
          <span>Puoi ricaricare l’app: preferiti, viaggi e impostazioni restano salvati sul telefono.</span>
          <button
            type="button"
            className="btn btn-primario"
            onClick={() => window.location.reload()}
          >
            Ricarica
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export { ErrorBoundary };
