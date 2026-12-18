import * as React from 'react';
import { Icona } from '../components/icona.jsx';
import { Button } from '../components/ui/button.jsx';
import { Input } from '../components/ui/input.jsx';
import { Select } from '../components/ui/select.jsx';
import { SlotInterfaccia } from './viste.jsx';

/* Involucro dell'app in componenti React (ex src/app/shell.html).
 * I nodi restano gli stessi: ID, classi, ruoli e attributi data-* sono il
 * contratto con app.js e con i test end-to-end. Le icone sono componenti
 * Icona (stesso SVG di icone.js), i pulsanti e i campi usano shadcn/ui. */

function Splash() {
  return (
    <div className="avvio" id="avvio">
      {"\n  "}
      <img src="./icons/icon-192.svg" alt="" width="64" height="64" />
      {"\n  "}
      <p className="avvio-titolo">
        {"Muovi Bologna"}
      </p>
      {"\n  "}
      <p className="avvio-stato" id="avvio-stato" role="status" aria-live="polite">
        {"Carico le fermate…"}
      </p>
      {"\n  "}
      <span className="avvio-barra" aria-hidden="true">
        <span />
      </span>
      {"\n"}
    </div>
  );
}

function Mappa() {
  return (
    <div id="mappa" role="region" aria-label="Mappa delle fermate" />
  );
}

function AvvisoMappa() {
  return (
    <Button data-involucro="" variant="outline" size="sm" className="mappa-avviso stato-riga sopra-mappa" type="button" id="mappa-avviso" aria-live="polite" hidden={true} />
  );
}

function AttesaMappa() {
  return (
    <div className="mappa-attesa" id="mappa-attesa" aria-hidden="true">
      {"\n  "}
      <img src="./icons/icon-192.svg" alt="" width="48" height="48" />
      {"\n  "}
      <span>
        {"Preparo la mappa…"}
      </span>
      {"\n"}
    </div>
  );
}

function BarraSuperiore() {
  return (
    <header className="barra" id="barra" data-stato="normale">
      {"\n  "}
      {"\n  "}
      <Button data-involucro="" variant="ghost" size="icon" className="icona" id="btn-menu" aria-label="Apri il menu e i tuoi dati" aria-expanded="false" aria-controls="drawer">
        {"\n    "}
        <Icona nome="menu" dim="20" classe="ico-menu" />
        {"\n  "}
      </Button>
      {"\n  "}
      <Button data-involucro="" variant="ghost" size="default" className="search-box" id="barra-percorso" aria-label="Cerca dove vuoi andare" aria-controls="cerca">
        {"\n    "}
        <Icona nome="search" dim="18" classe="search-lente" />
        {"\n    "}
        <span className="search-testo">
          {"\n      "}
          <span id="barra-percorso-testo">
            {"Dove vuoi andare?"}
          </span>
          {"\n      "}
          <span id="barra-percorso-sotto" hidden={true} />
          {"\n    "}
        </span>
        {"\n  "}
      </Button>
      {"\n  "}
      <span className="topbar-titolo" id="topbar-titolo" hidden={true} />
      {"\n  "}
      {"\n  "}
      <Button data-involucro="" variant="ghost" size="icon" className="icona" id="btn-menu-destra" aria-label="Torna indietro">
        {"\n    "}
        <Icona nome="arrow-left" dim="20" classe="ico-indietro" />
        {"\n  "}
      </Button>
      {"\n  "}
      <span className="pill-offline" id="pill-offline" hidden={true}>
        {"Offline"}
      </span>
      {"\n"}
    </header>
  );
}

function StrumentiMappa() {
  return (
    <div className="mappa-strumenti" id="mappa-strumenti" role="group" aria-label="Controlli della mappa">
      {"\n  "}
      <Button data-involucro="" variant="ghost" size="icon" className="mappa-btn" id="btn-zoom-piu" aria-label="Ingrandisci la mappa">
        {"\n    "}
        <Icona nome="plus" dim="18" />
        {"\n  "}
      </Button>
      {"\n  "}
      <Button data-involucro="" variant="ghost" size="icon" className="mappa-btn" id="btn-zoom-meno" aria-label="Riduci la mappa">
        {"\n    "}
        <Icona nome="minus" dim="18" />
        {"\n  "}
      </Button>
      {"\n  "}
      <Button data-involucro="" variant="ghost" size="icon" className="mappa-btn" id="btn-bussola" aria-label="Riporta la mappa a nord" hidden={true}>
        {"\n    "}
        <Icona nome="compass" dim="16" />
        {"\n  "}
      </Button>
      {"\n  "}
      <Button data-involucro="" variant="ghost" size="icon" className="mappa-btn" id="btn-geo" aria-label="Centra la mappa sulla mia posizione">
        {"\n    "}
        <Icona nome="locate-fixed" dim="18" />
        {"\n  "}
      </Button>
      {"\n  "}
      <Button data-involucro="" variant="ghost" size="icon" className="mappa-btn mappa-interruzioni" id="btn-interruzioni" data-funzione="deviazioni" aria-label="Interruzioni sulla mappa" hidden={true}>
        {"\n    "}
        <Icona nome="triangle-alert" dim="18" />
        {"\n    "}
        <span className="mappa-badge" id="btn-interruzioni-badge" />
        {"\n  "}
      </Button>
      {"\n"}
    </div>
  );
}

function ScalaMappa() {
  return (
    <div className="mappa-scala" id="mappa-scala" aria-hidden="true" hidden={true}>
      <i id="mappa-scala-barra" />
      <b id="mappa-scala-testo" />
    </div>
  );
}

function MiniFermata() {
  return (
    <div className="mini" id="mini-fermata" hidden={true} role="dialog" aria-label="Fermata selezionata">
      {"\n  "}
      <Button data-involucro="" variant="ghost" size="icon" className="icona mini-chiudi" id="mini-chiudi" aria-label="Chiudi">
        {"\n    "}
        <Icona nome="x" dim="18" />
        {"\n  "}
      </Button>
      {"\n  "}
      <span className="mini-occhiello">
        {"Fermata"}
      </span>
      {"\n  "}
      <Button data-involucro="" variant="ghost" size="default" className="mini-nome" type="button" id="mini-nome" />
      {"\n  "}
      <p className="mini-meta" id="mini-meta" />
      {"\n  "}
      <div className="mini-azioni mini-azioni-luogo">
        {"\n    "}
        <Button data-involucro="" variant="default" size="default" className="btn btn-primario" data-mini="orari">
          {"Orari"}
        </Button>
        {"\n    "}
        <Button data-involucro="" variant="secondary" size="default" className="btn btn-tenue" data-mini="indicazioni">
          {"Indicazioni"}
        </Button>
        {"\n    "}
        <Button data-involucro="" variant="secondary" size="default" className="btn btn-tenue mini-condividi" data-mini="condividi" aria-label="Condividi la fermata">
          {"\n      "}
          <Icona nome="share-2" dim="17" />
          {"\n    "}
        </Button>
        {"\n  "}
      </div>
      {"\n  "}
      <p className="mini-arrivi-label">
        {"Prossimi passaggi"}
      </p>
      {"\n  "}
      <div className="mini-arrivi" id="mini-arrivi" aria-live="polite" />
      {"\n"}
    </div>
  );
}

function Pannello() {
  return (
    <section className="sheet" id="sheet" data-contesto="ricerca" data-stato="meta" aria-label="Percorso e orari">
      {"\n  "}
      <div className="grab" id="grab" role="button" tabIndex="0" aria-label="Espandi o riduci il pannello">
        <span />
      </div>
      {"\n  "}
      <div className="sheet-corpo" id="sheet-corpo">
        {"\n    "}
        <div className="config-banner" id="config-banner" role="status" aria-live="polite" hidden={true} />
        {"\n    "}
        <div className="avvisi-banner" id="avvisi-banner" hidden={true} />
        {"\n    "}
        <div className="vista" id="vista-percorso" />
        {"\n    "}
        <div className="vista" id="vista-orari" hidden={true} />
        {"\n    "}
        <div className="vista" id="vista-linea" hidden={true} />
        {"\n  "}
      </div>
      {"\n  "}
      <p className="riga-stato" id="riga-stato" role="status" aria-live="polite" hidden={true} />
      {"\n"}
    </section>
  );
}

function SelettoreQuando() {
  return (
    <>
    <div className="velo quando-velo" id="quando-velo" hidden={true} />
    <section className="quando-modale" id="quando-modale" hidden={true} role="dialog" aria-modal="true" aria-labelledby="qm-titolo">
      {"\n  "}
      <div className="qm-testa">
        {"\n    "}
        <h2 id="qm-titolo">
          {"Data e ora"}
        </h2>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="icon" className="gm-tondo" type="button" id="qm-chiudi" aria-label="Chiudi data e ora">
          {"\n      "}
          <Icona nome="x" dim="18" />
          {"\n    "}
        </Button>
        {"\n  "}
      </div>
      {"\n  "}
      <div className="qm-tabs" role="tablist" aria-label="Tipo di orario">
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="sm" className="attivo" type="button" role="tab" data-qm-modo="partenza" aria-selected="true">
          {"Partenza"}
        </Button>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="sm" type="button" role="tab" data-qm-modo="arrivo" aria-selected="false">
          {"Arrivo"}
        </Button>
        {"\n  "}
      </div>
      {"\n  "}
      <div className="qm-data-riga">
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="icon" className="qm-freccia" type="button" id="qm-prima" aria-label="Giorno precedente">
          {"\n      "}
          <Icona nome="chevron-left" dim="20" />
          {"\n    "}
        </Button>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="sm" className="qm-oggi" type="button" id="qm-oggi">
          {"Oggi"}
        </Button>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="icon" className="qm-freccia" type="button" id="qm-dopo" aria-label="Giorno successivo">
          {"\n      "}
          <Icona nome="chevron-right" dim="20" />
          {"\n    "}
        </Button>
        {"\n  "}
      </div>
      {"\n  "}
      <label className="qm-campo" htmlFor="qm-data">
        <span>
          {"Data"}
        </span>
        <Input data-involucro="" id="qm-data" type="date" />
      </label>
      {"\n  "}
      <label className="qm-campo qm-campo-ora" htmlFor="qm-ora">
        <span>
          {"Ora"}
        </span>
        <Input data-involucro="" id="qm-ora" type="time" step="300" />
      </label>
      {"\n  "}
      <Button data-involucro="" variant="link" size="sm" className="qm-adesso" type="button" id="qm-adesso">
        {"Ripristina ora attuale"}
      </Button>
      {"\n  "}
      <div className="qm-azioni">
        {"\n    "}
        <Button data-involucro="" variant="secondary" size="default" className="btn btn-tenue" type="button" id="qm-annulla">
          {"Annulla"}
        </Button>
        {"\n    "}
        <Button data-involucro="" variant="default" size="default" className="btn btn-primario" type="button" id="qm-imposta">
          {"Imposta"}
        </Button>
        {"\n  "}
      </div>
      {"\n"}
    </section>
    </>
  );
}

function Navigazione() {
  return (
    <>
    <div className="nav" id="nav" hidden={true} role="status" aria-live="polite">
      {"\n  "}
      <Button data-involucro="" variant="ghost" size="icon" className="nav-chiudi" type="button" id="nav-chiudi" aria-label="Termina la navigazione">
        {"\n    "}
        <Icona nome="x" dim="18" />
        {"\n  "}
      </Button>
      {"\n  "}
      <span className="nav-ico" id="nav-ico" aria-hidden="true" />
      {"\n  "}
      <div className="nav-testo">
        {"\n    "}
        <b id="nav-titolo">
          {"Navigazione"}
        </b>
        {"\n    "}
        <span id="nav-sotto">
          {"Cerco la tua posizione…"}
        </span>
        {"\n  "}
      </div>
      {"\n  "}
      <Button data-involucro="" variant="ghost" size="icon" className="nav-chiudi nav-volume" type="button" id="nav-volume" aria-label="Attiva la voce" aria-pressed="false" />
      {"\n  "}
      <div className="nav-destra">
        {"\n    "}
        <b id="nav-distanza">
          {"…"}
        </b>
        {"\n  "}
      </div>
      {"\n  "}
      <div className="nav-progresso" id="nav-progresso" aria-hidden="true" hidden={true} />
      {"\n  "}
      <div className="nav-bus" id="nav-bus" hidden={true} role="status" aria-live="polite" />
      {"\n  "}
      <div className="nav-offline" id="nav-offline" hidden={true} role="status">
        {"\n    "}
        <b>
          {"Sei offline"}
        </b>
        {" — il percorso salvato resta, ma ritardi e alternative non si aggiornano. Riprovo appena torna la rete.\n  "}
      </div>
      {"\n"}
    </div>
    <div className="riprendi-nav" id="riprendi-nav" hidden={true} role="region" aria-label="Navigazione interrotta">
      {"\n  "}
      <span>
        {"Navigazione interrotta di recente. Riprendi da dove eri?"}
      </span>
      {"\n  "}
      <div className="riprendi-nav-azioni">
        {"\n    "}
        <Button data-involucro="" variant="default" size="default" className="btn btn-primario" type="button" id="riprendi-nav-avvia">
          {"Riprendi"}
        </Button>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="icon" className="icona" type="button" id="riprendi-nav-chiudi" aria-label="Non ora">
          {"\n      "}
          <Icona nome="x" dim="16" />
          {"\n    "}
        </Button>
        {"\n  "}
      </div>
      {"\n"}
    </div>
    </>
  );
}

function NavigazioneFondo() {
  return (
    <div className="nav-fondo" id="nav-fondo" hidden={true}>
      {"\n  "}
      <div className="nav-riepilogo">
        {"\n    "}
        <b id="nav-eta">
          {"—"}
        </b>
        {"\n    "}
        <span id="nav-restanti">
          {"arrivo previsto"}
        </span>
        {"\n  "}
      </div>
      {"\n  "}
      <Button data-involucro="" variant="secondary" size="default" className="btn btn-tenue btn-icona" type="button" id="nav-centra" data-azione="centra-navigazione" aria-label="Centra la mappa sulla tua posizione" hidden={true}>
        {"\n    "}
        <Icona nome="locate-fixed" dim="18" />
        {"\n  "}
      </Button>
      {"\n  "}
      <Button data-involucro="" data-slot-interfaccia="nav-voce" variant="secondary" size="default" className="btn btn-tenue btn-icona" type="button" id="nav-voce" data-funzione="voce" data-azione="voce-navigazione" aria-label="Attiva la voce" aria-pressed="false">
        {"\n    "}
        <SlotInterfaccia id="nav-voce" iniziale={<Icona nome="volume-x" dim="18" />} />
        {"\n  "}
      </Button>
      {"\n  "}
      <Button data-involucro="" variant="secondary" size="default" className="btn btn-tenue btn-icona" type="button" id="nav-condividi" data-azione="condividi-eta" aria-label="Condividi arrivo previsto, data e ora">
        {"\n    "}
        <Icona nome="share-2" dim="18" />
        {"\n  "}
      </Button>
      {"\n  "}
      <Button data-involucro="" variant="secondary" size="default" className="btn btn-tenue" type="button" data-azione="perso-bus">
        {"Ho perso il bus"}
      </Button>
      {"\n  "}
      <Button data-involucro="" variant="secondary" size="default" className="btn btn-tenue" type="button" data-azione="ferma-navigazione">
        {"Termina"}
      </Button>
      {"\n"}
    </div>
  );
}

function NavigazioneReroute() {
  return (
    <div className="nav-reroute" id="nav-reroute" hidden={true} role="group" aria-live="polite" aria-label="Alternativa proposta">
      {"\n  "}
      <div className="nav-reroute-testa">
        {"\n    "}
        <span className="nav-reroute-ico" id="nav-reroute-ico" aria-hidden="true" />
        {"\n    "}
        <div className="nav-reroute-testo">
          {"\n      "}
          <b id="nav-reroute-motivo" />
          {"\n      "}
          <span id="nav-reroute-dettaglio" />
          {"\n      "}
          <small>
            {"Il percorso attuale non è cambiato."}
          </small>
          {"\n    "}
        </div>
        {"\n  "}
      </div>
      {"\n  "}
      <div className="nav-reroute-azioni">
        {"\n    "}
        <Button data-involucro="" variant="default" size="default" className="btn btn-primario" type="button" data-azione="reroute-accetta">
          {"Accetta"}
        </Button>
        {"\n    "}
        <Button data-involucro="" variant="secondary" size="default" className="btn btn-tenue" type="button" data-azione="reroute-ignora">
          {"Ignora"}
        </Button>
        {"\n  "}
      </div>
      {"\n"}
    </div>
  );
}

function Onboarding() {
  return (
    <div className="onboarding" id="onboarding" hidden={true} role="dialog" aria-modal="true" aria-labelledby="ob-titolo">
      {"\n  "}
      <div className="ob-marchio">
        <img src="./icons/marchio.svg" alt="" width="22" height="22" />
        <span>
          {"Muovi Bologna"}
        </span>
      </div>
      {"\n  "}
      <Button data-involucro="" variant="ghost" size="icon" className="icona ob-chiudi" type="button" id="ob-chiudi" aria-label="Chiudi la configurazione" hidden={true}>
        {"\n    "}
        <Icona nome="x" dim="18" />
        {"\n  "}
      </Button>
      {"\n  "}
      <div className="ob-slide" id="ob-contenuto" />
      {"\n  "}
      <div className="onboarding-piede" id="ob-piede" hidden={true}>
        {"\n    "}
        <Button data-involucro="" variant="secondary" size="default" className="btn btn-tenue" type="button" id="ob-indietro">
          {"Indietro"}
        </Button>
        {"\n    "}
        <div className="ob-progresso">
          {"\n      "}
          <span className="ob-passi" id="ob-passi" />
          {"\n      "}
          <span className="ob-punti" id="ob-punti" aria-hidden="true" />
          {"\n    "}
        </div>
        {"\n    "}
        <Button data-involucro="" variant="default" size="default" className="btn btn-primario" type="button" id="ob-avanti">
          {"Avanti"}
        </Button>
        {"\n  "}
      </div>
      {"\n"}
    </div>
  );
}

function MenuLaterale() {
  return (
    <>
    <div className="velo" id="drawer-velo" hidden={true} />
    <aside className="drawer" id="drawer" role="dialog" aria-modal="true" aria-label="Menu" aria-hidden="true">
      {"\n  "}
      <div className="drawer-testa">
        {"\n    "}
        <h2>
          {"Menu"}
        </h2>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="icon" className="icona" id="drawer-chiudi" aria-label="Chiudi il menu">
          {"\n      "}
          <Icona nome="x" dim="18" />
          {"\n    "}
        </Button>
        {"\n  "}
      </div>
      {"\n  "}
      <div className="drawer-corpo">
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="lg" className="voce-menu" id="menu-posizione">
          {"\n      "}
          <Icona nome="locate-fixed" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"La mia posizione"}
          </span>
          {"\n      "}
          <span className="nota" id="menu-posizione-stato" />
          {"\n    "}
        </Button>
        {"\n    "}
        <div className="menu-sezione" id="menu-recente-sezione" hidden={true}>
          {"Percorso attuale"}
        </div>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="default" className="menu-recente" id="menu-recente" hidden={true} />
        {"\n    "}
        <div className="menu-sezione" id="menu-viaggi-sezione" hidden={true}>
          {"Viaggi salvati"}
        </div>
        {"\n    "}
        <div id="menu-viaggi" />
        {"\n    "}
        <div className="menu-sezione menu-sezione-riga">
          {"\n      "}
          <span>
            {"Preferiti"}
          </span>
          {"\n      "}
          <Button data-involucro="" variant="link" size="sm" className="menu-sezione-azione" type="button" id="menu-pref-modifica" data-azione="pref-modifica">
            {"Modifica"}
          </Button>
          {"\n    "}
        </div>
        {"\n    "}
        <div id="menu-preferiti" />
        {"\n\n  "}
      </div>
      {"\n  "}
      <div className="drawer-piede">
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="lg" className="voce-menu voce-menu-piede" id="menu-impostazioni">
          {"\n      "}
          <Icona nome="settings" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Impostazioni"}
          </span>
          {"\n      "}
          <Icona nome="chevron-right" dim="18" classe="freccia-destra" />
          {"\n    "}
        </Button>
        {"\n    "}
        <div className="piede-legale">
          {"\n      "}
          <a href="note-legali.html">
            {"Privacy e note legali"}
          </a>
          {"\n      "}
          <span id="drawer-aggiornato" />
          {"\n    "}
        </div>
        {"\n  "}
      </div>
      {"\n"}
    </aside>
    </>
  );
}

function Impostazioni() {
  return (
    <section className="impostazioni" id="impostazioni" hidden={true} role="dialog" aria-modal="true" aria-label="Impostazioni">
      {"\n  "}
      <div className="impostazioni-testa">
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="icon" className="icona" id="impostazioni-indietro" aria-label="Torna al menu">
          {"\n      "}
          <Icona nome="arrow-left" dim="20" />
          {"\n    "}
        </Button>
        {"\n    "}
        <h2>
          {"Impostazioni"}
        </h2>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="icon" className="icona" id="impostazioni-chiudi" aria-label="Chiudi le impostazioni">
          {"\n      "}
          <Icona nome="x" dim="18" />
          {"\n    "}
        </Button>
        {"\n  "}
      </div>
      {"\n  "}
      <div className="impostazioni-corpo">
        {"\n    "}
        <div className="menu-sezione">
          {"Notifiche e promemoria"}
        </div>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="lg" className="voce-menu" id="menu-notifiche">
          {"\n      "}
          <Icona nome="bell" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Notifiche"}
          </span>
          {"\n      "}
          <span className="nota" id="menu-notifiche-stato">
            {"Attiva"}
          </span>
          {"\n    "}
        </Button>
        {"\n    "}
        <label className="voce-menu" htmlFor="menu-push" hidden={true}>
          {"\n      "}
          <Icona nome="bell" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Notifiche ad app chiusa"}
          </span>
          {"\n      "}
          <span className="interruttore">
            <input type="checkbox" id="menu-push" />
            <span className="binario" />
          </span>
          {"\n    "}
        </label>
        {"\n    "}
        <p className="menu-nota-notifiche" id="menu-push-nota" hidden={true} />
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="lg" className="voce-menu" type="button" id="menu-push-prova" hidden={true}>
          {"\n      "}
          <Icona nome="bell" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Invia una notifica di prova"}
          </span>
          {"\n      "}
          <span className="nota">
            {"Prova"}
          </span>
          {"\n    "}
        </Button>
        {"\n    "}
        <label className="voce-menu" htmlFor="menu-push-ritardi" hidden={true}>
          {"\n      "}
          <Icona nome="circle-alert" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Avvisi di ritardo"}
          </span>
          {"\n      "}
          <span className="interruttore">
            <input type="checkbox" id="menu-push-ritardi" />
            <span className="binario" />
          </span>
          {"\n    "}
        </label>
        {"\n    "}
        <p className="menu-nota-notifiche" id="menu-push-ritardi-nota" hidden={true}>
          {"Un avviso quando il bus è in ritardo di almeno 2 minuti."}
        </p>
        {"\n    "}
        <div className="menu-sezione" id="menu-push-silenzio-sezione" hidden={true}>
          {"Silenzio dei push"}
        </div>
        {"\n    "}
        <div className="feriale-riga push-silenzio-riga" id="menu-push-silenzio" hidden={true}>
          {"\n      "}
          <label className="push-silenzio-campo" htmlFor="menu-push-silenzio-da">
            <span>
              {"Da"}
            </span>
            <Input data-involucro="" id="menu-push-silenzio-da" type="time" step="300" defaultValue="23:00" aria-label="Inizio del silenzio dei push" />
          </label>
          {"\n      "}
          <label className="push-silenzio-campo" htmlFor="menu-push-silenzio-a">
            <span>
              {"A"}
            </span>
            <Input data-involucro="" id="menu-push-silenzio-a" type="time" step="300" defaultValue="06:00" aria-label="Fine del silenzio dei push" />
          </label>
          {"\n    "}
        </div>
        {"\n    "}
        <p className="menu-nota-notifiche" id="menu-push-silenzio-nota" hidden={true}>
          {"I push automatici tacciono dalle 23:00 alle 06:00. L'ultima corsa e il promemoria feriale arrivano lo stesso."}
        </p>
        {"\n    "}
        <label className="voce-menu" htmlFor="menu-feriale">
          {"\n      "}
          <Icona nome="clock" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Ogni giorno feriale"}
          </span>
          {"\n      "}
          <span className="interruttore">
            <input type="checkbox" id="menu-feriale" />
            <span className="binario" />
          </span>
          {"\n    "}
        </label>
        {"\n    "}
        <div className="feriale-riga">
          {"\n      "}
          <Input data-involucro="" id="menu-feriale-ora" type="time" step="300" defaultValue="07:35" aria-label="Ora del promemoria feriale" />
          {"\n      "}
          <Select data-involucro="" id="menu-feriale-luogo" aria-label="Preferito da cui parte il promemoria" />
          {"\n    "}
        </div>
        {"\n    "}
        <p className="menu-nota-notifiche" id="menu-feriale-nota">
          {"Un promemoria al giorno, dal lunedì al venerdì, dal preferito scelto."}
        </p>
        {"\n    "}
        <p className="menu-nota-notifiche" id="menu-pendolarismo-nota">
          {"Nessun viaggio salvato: calcola la tratta Casa → Lavoro e tocca «Salva come viaggio feriale» nel riepilogo."}
        </p>
        {"\n    "}
        <div className="menu-nota-notifiche" id="menu-pendolarismo-riepilogo" />
        {"\n\n    "}
        <div className="menu-sezione">
          {"Viaggio"}
        </div>
        {"\n    "}
        <label className="voce-menu" htmlFor="menu-abbonamento">
          {"\n      "}
          <Icona nome="credit-card" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Abbonamento urbano"}
          </span>
          {"\n      "}
          <span className="interruttore">
            <input type="checkbox" id="menu-abbonamento" />
            <span className="binario" />
          </span>
          {"\n    "}
        </label>
        {"\n    "}
        <label className="voce-menu" htmlFor="menu-zone" data-funzione="zone">
          {"\n      "}
          <Icona nome="layers" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Mostra i confini delle zone"}
          </span>
          {"\n      "}
          <span className="interruttore">
            <input type="checkbox" id="menu-zone" />
            <span className="binario" />
          </span>
          {"\n    "}
        </label>
        {"\n    "}
        <label className="voce-menu" htmlFor="menu-schermo">
          {"\n      "}
          <Icona nome="monitor" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Schermo acceso sugli orari"}
          </span>
          {"\n      "}
          <span className="interruttore">
            <input type="checkbox" id="menu-schermo" />
            <span className="binario" />
          </span>
          {"\n    "}
        </label>
        {"\n    "}
        <label className="voce-menu" htmlFor="menu-accessibilita" data-funzione="accessibilita">
          {"\n      "}
          <Icona nome="accessibility" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Evita fermate non accessibili"}
          </span>
          {"\n      "}
          <span className="interruttore">
            <input type="checkbox" id="menu-accessibilita" />
            <span className="binario" />
          </span>
          {"\n    "}
        </label>
        {"\n    "}
        <label className="voce-menu" htmlFor="menu-voce" data-funzione="voce">
          {"\n      "}
          <Icona nome="volume-2" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Voce durante la navigazione"}
          </span>
          {"\n      "}
          <span className="interruttore">
            <input type="checkbox" id="menu-voce" />
            <span className="binario" />
          </span>
          {"\n    "}
        </label>
        {"\n    "}
        <label className="voce-menu" htmlFor="menu-avvisi-visivi">
          {"\n      "}
          <Icona nome="vibrate" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Avvisi visivi e vibrazione"}
          </span>
          {"\n      "}
          <span className="interruttore">
            <input type="checkbox" id="menu-avvisi-visivi" />
            <span className="binario" />
          </span>
          {"\n    "}
        </label>
        {"\n    "}
        <p className="menu-nota-notifiche" id="menu-avvisi-visivi-nota">
          {"Banner a tutto schermo e vibrazione per discesa, cambio, ritardo e corsa cancellata. Su iPhone vibrazione e notifiche in background dipendono dal sistema: il banner resta la garanzia quando l'app è aperta."}
        </p>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="lg" className="voce-menu" type="button" id="menu-avvisi-prova">
          {"\n      "}
          <Icona nome="bell" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Prova un avviso"}
          </span>
          {"\n      "}
          <span className="nota">
            {"Banner + vibrazione"}
          </span>
          {"\n    "}
        </Button>
        {"\n    "}
        <p className="menu-nota-notifiche" id="menu-avvisi-feedback-nota">
          {"Nessun avviso ancora mostrato."}
        </p>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="lg" className="voce-menu" type="button" id="menu-avvisi-silenzia">
          {"\n      "}
          <Icona nome="bell-off" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Silenzia 15 minuti"}
          </span>
          {"\n      "}
          <span className="nota">
            {"Solo sul telefono"}
          </span>
          {"\n    "}
        </Button>
        {"\n\n    "}
        <div className="menu-sezione">
          {"Aspetto"}
        </div>
        {"\n    "}
        <label className="voce-menu" htmlFor="menu-testo-livello">
          {"\n      "}
          <Icona nome="type" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Dimensione testo"}
          </span>
          {"\n      "}
          <Select data-involucro="" className="menu-select" id="menu-testo-livello" aria-label="Dimensione del testo">
            {"\n        "}
            <option value="normale">
              {"Normale"}
            </option>
            {"\n        "}
            <option value="grande">
              {"Grande"}
            </option>
            {"\n        "}
            <option value="molto-grande">
              {"Molto grande"}
            </option>
            {"\n      "}
          </Select>
          {"\n    "}
        </label>
        {"\n    "}
        <p className="testo-esempio">
          {"Esempio: la prossima corsa passa tra 4 minuti."}
        </p>
        {"\n    "}
        <label className="voce-menu" htmlFor="menu-tema">
          {"\n      "}
          <Icona nome="moon" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Tema scuro"}
          </span>
          {"\n      "}
          <span className="interruttore">
            <input type="checkbox" id="menu-tema" />
            <span className="binario" />
          </span>
          {"\n    "}
        </label>
        {"\n    "}
        <label className="voce-menu" htmlFor="menu-contrasto">
          {"\n      "}
          <Icona nome="contrast" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Alto contrasto"}
          </span>
          {"\n      "}
          <span className="interruttore">
            <input type="checkbox" id="menu-contrasto" />
            <span className="binario" />
          </span>
          {"\n    "}
        </label>
        {"\n    "}
        <label className="voce-menu" htmlFor="menu-dislessia">
          {"\n      "}
          <Icona nome="book-type" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Caratteri leggibili"}
          </span>
          {"\n      "}
          <span className="interruttore">
            <input type="checkbox" id="menu-dislessia" />
            <span className="binario" />
          </span>
          {"\n    "}
        </label>
        {"\n    "}
        <label className="voce-menu" htmlFor="menu-semplice">
          {"\n      "}
          <Icona nome="list" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Modalità semplice"}
          </span>
          {"\n      "}
          <span className="interruttore">
            <input type="checkbox" id="menu-semplice" />
            <span className="binario" />
          </span>
          {"\n    "}
        </label>
        {"\n    "}
        <div className="menu-sezione">
          {"Mappa"}
        </div>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="lg" className="voce-menu" id="btn-3d" aria-pressed="false" aria-label="Attiva la vista 3D">
          {"\n      "}
          <Icona nome="box" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Vista 3D"}
          </span>
          {"\n    "}
        </Button>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="lg" className="voce-menu" id="btn-legenda" aria-expanded="false" aria-controls="legenda-pin">
          {"\n      "}
          <Icona nome="info" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Legenda della mappa"}
          </span>
          {"\n    "}
        </Button>
        {"\n    "}
        <div className="legenda-pin" id="legenda-pin" role="note" aria-label="Legenda dei simboli sulla mappa" hidden={true}>
          {"\n      "}
          <span>
            <i className="bus" />
            {"Fermata bus"}
          </span>
          {"\n      "}
          <span>
            <i className="treno" />
            {"Fermata treno"}
          </span>
          {"\n      "}
          <span>
            <i className="scelta" />
            {"Fermata scelta"}
          </span>
          {"\n      "}
          <span>
            <i className="utente" />
            {"La tua posizione"}
          </span>
          {"\n    "}
        </div>
        {"\n    "}
        <div className="menu-sottosezione">
          {"Mappa offline"}
        </div>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="lg" className="voce-menu" id="menu-mappa-area">
          {"\n      "}
          <Icona nome="grid-3x3" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Salva l'area visibile"}
          </span>
          {"\n    "}
        </Button>
        {"\n    "}
        <p className="menu-nota-notifiche" id="menu-mappa-nota" />
        {"\n    "}
        <details className="menu-pieghevole">
          {"\n      "}
          <summary className="voce-menu menu-pieghevole-testa">
            {"\n        "}
            <Icona nome="map" dim="20" />
            {"\n        "}
            <span className="spazio">
              {"Altre zone offline"}
            </span>
            {"\n        "}
            <Icona nome="chevron-down" dim="16" classe="freccia" />
            {"\n      "}
          </summary>
          {"\n      "}
          <Button data-involucro="" variant="ghost" size="lg" className="voce-menu" id="menu-mappa-salva">
            {"\n        "}
            <Icona nome="house" dim="20" />
            {"\n        "}
            <span className="spazio">
              {"Zona di casa"}
            </span>
            {"\n      "}
          </Button>
          {"\n      "}
          <Button data-involucro="" variant="ghost" size="lg" className="voce-menu" id="menu-mappa-corridoio">
            {"\n        "}
            <Icona nome="route" dim="20" />
            {"\n        "}
            <span className="spazio">
              {"Corridoio dei viaggi"}
            </span>
            {"\n      "}
          </Button>
          {"\n      "}
          <Button data-involucro="" variant="ghost" size="lg" className="voce-menu" id="menu-mappa-svuota">
            {"\n        "}
            <Icona nome="trash-2" dim="20" />
            {"\n        "}
            <span className="spazio">
              {"Svuota la mappa"}
            </span>
            {"\n      "}
          </Button>
          {"\n    "}
        </details>
        {"\n\n    "}
        <div className="menu-sezione">
          {"Servizio"}
        </div>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="lg" className="voce-menu" id="menu-aggiorna-dati">
          {"\n      "}
          <Icona nome="refresh-cw" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Aggiorna dati"}
          </span>
          {"\n      "}
          <span className="nota" id="menu-aggiorna-dati-nota" aria-live="polite" hidden={true} />
          {"\n    "}
        </Button>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="lg" className="voce-menu" id="menu-stato-servizio">
          {"\n      "}
          <Icona nome="activity" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Stato del servizio"}
          </span>
          {"\n      "}
          <span className="nota" id="menu-stato-nota" hidden={true} />
          {"\n    "}
        </Button>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="lg" className="voce-menu" id="menu-notizie" data-funzione="notizie">
          {"\n      "}
          <Icona nome="newspaper" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Notizie TPER"}
          </span>
          {"\n      "}
          <span className="nota badge-nuovo" id="notizie-nuovi" hidden={true} />
          {"\n    "}
        </Button>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="lg" className="voce-menu" id="menu-deviazioni" data-funzione="deviazioni">
          {"\n      "}
          <Icona nome="route-off" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Deviazioni"}
          </span>
          {"\n      "}
          <span className="nota badge-nuovo" id="deviazioni-nuovi" hidden={true} />
          {"\n    "}
        </Button>
        {"\n\n    "}
        <div className="menu-sezione">
          {"I tuoi dati"}
        </div>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="lg" className="voce-menu" id="menu-dati">
          {"\n      "}
          <Icona nome="shield-check" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Cosa sa l'app di te"}
          </span>
          {"\n    "}
        </Button>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="lg" className="voce-menu" id="menu-esporta">
          {"\n      "}
          <Icona nome="download" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Esporta i miei dati"}
          </span>
          {"\n    "}
        </Button>
        {"\n    "}
        <label className="voce-menu" htmlFor="menu-importa">
          {"\n      "}
          <Icona nome="upload" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Importa un backup"}
          </span>
          {"\n      "}
          <input type="file" id="menu-importa" accept="application/json,.json" hidden={true} />
          {"\n    "}
        </label>
        {"\n\n    "}
        <div className="menu-sezione">
          {"App"}
        </div>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="lg" className="voce-menu" id="menu-aggiorna" hidden={true}>
          {"\n      "}
          <Icona nome="rotate-cw" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Aggiorna app"}
          </span>
          {"\n    "}
        </Button>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="lg" className="voce-menu" id="menu-installa" hidden={true}>
          {"\n      "}
          <Icona nome="arrow-down-to-line" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Installa app"}
          </span>
          {"\n    "}
        </Button>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="lg" className="voce-menu" type="button" id="menu-onboarding">
          {"\n      "}
          <Icona nome="sliders-horizontal" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Rifai la configurazione iniziale"}
          </span>
          {"\n    "}
        </Button>
        {"\n    "}
        <p className="menu-nota-notifiche">
          {"Riapri il percorso guidato per vista, voce, accessibilità e concentrazione."}
        </p>
        {"\n    "}
        <a className="voce-menu" id="menu-segnala" href="https://github.com/SuPeRCoDiNg2012/tper-bus/issues/new" target="_blank" rel="noopener">
          {"\n      "}
          <Icona nome="flag" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Segnala un errore"}
          </span>
          {"\n    "}
        </a>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="lg" className="voce-menu" id="menu-faq">
          {"\n      "}
          <Icona nome="circle-help" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Domande frequenti"}
          </span>
          {"\n    "}
        </Button>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="lg" className="voce-menu" id="menu-sos">
          {"\n      "}
          <Icona nome="triangle-alert" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Chiama il 112"}
          </span>
          {"\n    "}
        </Button>
        {"\n    "}
        <label className="voce-menu" id="menu-lingua-riga" htmlFor="menu-lingua">
          {"\n      "}
          <Icona nome="languages" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"English"}
          </span>
          {"\n      "}
          <span className="interruttore">
            <input type="checkbox" id="menu-lingua" />
            <span className="binario" />
          </span>
          {"\n    "}
        </label>
        {"\n    "}
        <details id="menu-info">
          {"\n      "}
          <summary>
            <span className="spazio">
              {"Informazioni e fonti dati"}
            </span>
            <Icona nome="chevron-down" dim="16" />
          </summary>
          {"\n      "}
          <div className="info" id="menu-info-corpo" />
          {"\n    "}
        </details>
        {"\n  "}
      </div>
      {"\n"}
    </section>
  );
}

function Admin() {
  return (
    <div className="admin" id="admin" hidden={true}>
      {"\n  "}
      <div className="admin-foglio" role="dialog" aria-modal="true" aria-label="Impostazioni tecniche">
        {"\n    "}
        <div className="admin-testa">
          {"\n      "}
          <h2>
            {"Impostazioni tecniche"}
          </h2>
          {"\n      "}
          <Button data-involucro="" variant="ghost" size="icon" className="icona" id="admin-chiudi" aria-label="Chiudi le impostazioni tecniche">
            {"\n        "}
            <Icona nome="x" dim="20" />
            {"\n      "}
          </Button>
          {"\n    "}
        </div>
        {"\n    "}
        <div className="admin-corpo">
          {"\n      "}
          <details id="menu-evitate" open={true}>
            {"\n        "}
            <summary>
              <span className="spazio">
                {"Linee da evitare"}
              </span>
              <Icona nome="chevron-down" dim="16" />
            </summary>
            {"\n        "}
            <div className="info">
              {"\n          "}
              <div className="pref-chips" id="menu-evitate-lista" />
              {"\n          "}
              <div className="campo-relay">
                {"\n            "}
                <Input data-involucro="" id="input-evita" type="text" inputMode="numeric" maxLength="5" placeholder="Numero di linea" aria-label={"Linea da non proporre più"} />
                {"\n            "}
                <Button data-involucro="" variant="secondary" size="default" className="btn btn-tenue" type="button" data-azione="evita-aggiungi">
                  {"Aggiungi"}
                </Button>
                {"\n          "}
              </div>
              {"\n        "}
            </div>
            {"\n      "}
          </details>
          {"\n      "}
          <details id="menu-fermate-evitate">
            {"\n        "}
            <summary>
              <span className="spazio">
                {"Fermate da evitare"}
              </span>
              <Icona nome="chevron-down" dim="16" />
            </summary>
            {"\n        "}
            <div className="info">
              {"\n          "}
              <div className="pref-chips" id="menu-fermate-evitate-lista" />
              {"\n          "}
              <p className="nota-piccola" style={{ margin: "8px 0 0" }}>
                {"Le fermate in questo elenco non vengono usate come cambio, ma restano scegliibili come partenza o arrivo."}
              </p>
              {"\n        "}
            </div>
            {"\n      "}
          </details>
          {"\n      "}
          <details id="admin-relay">
            {"\n        "}
            <summary>
              <span className="spazio">
                {"Relay HelloBus"}
              </span>
              <Icona nome="chevron-down" dim="16" />
            </summary>
            {"\n        "}
            <div className="info">
              {"\n          "}
              <div className="campo-relay">
                {"\n            "}
                <Input data-involucro="" id="input-proxy" type="url" placeholder="Indirizzo del relay" aria-label="Indirizzo del relay HelloBus" />
                {"\n            "}
                <Button data-involucro="" variant="secondary" size="default" className="btn btn-tenue" type="button" data-azione="salva-proxy">
                  {"Salva"}
                </Button>
                {"\n          "}
              </div>
              {"\n          "}
              <Button data-involucro="" variant="link" size="sm" className="link-mini" type="button" data-azione="azzera-proxy">
                {"Usa il relay predefinito"}
              </Button>
              {"\n        "}
            </div>
            {"\n      "}
          </details>
          {"\n      "}
          <Button data-involucro="" variant="ghost" size="lg" className="voce-menu" id="menu-errori" hidden={true}>
            {"\n        "}
            <Icona nome="triangle-alert" dim="20" />
            {"\n        "}
            <span className="spazio">
              {"Log errori"}
            </span>
            {"\n        "}
            <span className="nota" id="menu-errori-conteggio" />
            {"\n      "}
          </Button>
          {"\n      "}
          <div className="log-errori" id="log-errori" hidden={true} />
          {"\n    "}
        </div>
        {"\n  "}
      </div>
      {"\n"}
    </div>
  );
}

function Cerca() {
  return (
    <div className="cerca" id="cerca" hidden={true} role="dialog" aria-modal="true" aria-label="Cerca fermata, luogo o indirizzo">
      {"\n  "}
      <div className="cerca-campi">
        {"\n    "}
        <div className="cerca-campo">
          {"\n      "}
          <span className="cerca-pallino rosso" aria-hidden="true" />
          {"\n      "}
          <Input data-involucro="" id="cerca-partenza" type="text" placeholder="Da dove parti?" autoComplete="off" enterKeyHint="search" aria-label="Partenza" />
          {"\n    "}
        </div>
        {"\n    "}
        <div className="cerca-scambia-riga">
          {"\n      "}
          <Button data-involucro="" variant="ghost" size="icon" className="icona cerca-scambia" type="button" id="cerca-scambia" aria-label="Scambia partenza e destinazione">
            {"\n        "}
            <Icona nome="arrow-up-down" dim="18" />
            {"\n      "}
          </Button>
          {"\n    "}
        </div>
        {"\n    "}
        <div className="cerca-campo">
          {"\n      "}
          <span className="cerca-pallino nero" aria-hidden="true" />
          {"\n      "}
          <Input data-involucro="" id="cerca-input" type="text" placeholder="Dove vai?" autoComplete="off" enterKeyHint="search" aria-label="Destinazione" />
          {"\n      "}
          <Button data-involucro="" variant="ghost" size="icon" className="icona cerca-pulisci-campo" id="cerca-pulisci" aria-label="Cancella il testo" hidden={true}>
            {"\n        "}
            <Icona nome="x" dim="18" />
            {"\n      "}
          </Button>
          {"\n      "}
          <Button data-involucro="" variant="ghost" size="icon" className="icona" id="cerca-voce" aria-label="Cerca a voce" hidden={true}>
            {"\n        "}
            <Icona nome="mic" dim="20" />
            {"\n      "}
          </Button>
          {"\n    "}
        </div>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="icon" className="icona cerca-chiudi" id="cerca-indietro" aria-label="Chiudi la ricerca">
          {"\n      "}
          <Icona nome="x" dim="20" />
          {"\n    "}
        </Button>
        {"\n  "}
      </div>
      {"\n  "}
      <div className="cerca-preferiti" id="cerca-preferiti" role="group" aria-label="Scorciatoie di ricerca">
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="default" type="button" data-cerca-pref="casa">
          {"\n      "}
          <Icona nome="house" dim="17" />
          {"\n      Casa\n    "}
        </Button>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="default" type="button" data-cerca-pref="lavoro">
          {"\n      "}
          <Icona nome="briefcase" dim="17" />
          {"\n      Lavoro\n    "}
        </Button>
        {"\n  "}
      </div>
      {"\n  "}
      <div className="cerca-area-riga" id="cerca-area-riga" hidden={true}>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="default" className="cerca-area-btn" type="button" id="cerca-area" aria-pressed="false">
          {"\n      "}
          <Icona nome="locate-fixed" dim="16" />
          {"\n      "}
          <span>
            {"In area"}
          </span>
          {"\n    "}
        </Button>
        {"\n  "}
      </div>
      {"\n  "}
      <div className="cerca-lista" id="overlay-lista" role="listbox" aria-label="Fermate, luoghi e indirizzi suggeriti" aria-live="polite" aria-busy="false" />
      {"\n"}
    </div>
  );
}

function PropostaPush() {
  return (
    <div className="proposta-push" id="proposta-push" role="dialog" aria-labelledby="proposta-push-testo" hidden={true}>
      {"\n  "}
      <p id="proposta-push-testo" />
      {"\n  "}
      <div className="proposta-azioni">
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="default" className="proposta-ok" type="button" id="proposta-push-ok">
          {"Attiva"}
        </Button>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="default" className="proposta-no" type="button" id="proposta-push-no">
          {"Non ora"}
        </Button>
        {"\n  "}
      </div>
      {"\n"}
    </div>
  );
}

function AvvisoVisivo() {
  return (
    <div className="avviso-visivo" id="avviso-visivo" hidden={true} role="alertdialog" aria-modal="true" aria-labelledby="avviso-visivo-titolo" aria-describedby="avviso-visivo-testo">
      {"\n  "}
      <div className="avviso-visivo-box">
        {"\n    "}
        <span className="avviso-visivo-ico" id="avviso-visivo-ico" aria-hidden="true" />
        {"\n    "}
        <span className="avviso-visivo-occhiello">
          {"AVVISO DI VIAGGIO"}
        </span>
        {"\n    "}
        <h2 className="avviso-visivo-titolo" id="avviso-visivo-titolo" />
        {"\n    "}
        <p className="avviso-visivo-testo" id="avviso-visivo-testo" />
        {"\n    "}
        <p className="avviso-visivo-nota" id="avviso-visivo-nota" />
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="default" className="avviso-visivo-ok" type="button" id="avviso-visivo-ok">
          {"Ho capito"}
        </Button>
        {"\n  "}
      </div>
      {"\n"}
    </div>
  );
}

function FeedbackAvviso() {
  return (
    <div className="feedback-avviso" id="feedback-avviso" hidden={true} role="region" aria-live="polite" aria-label={"Qualità dell'avviso"}>
      {"\n  "}
      <p id="feedback-avviso-testo">
        {"Era corretto?"}
      </p>
      {"\n  "}
      <div className="feedback-avviso-azioni">
        {"\n    "}
        <Button data-involucro="" variant="secondary" size="default" className="btn btn-tenue" type="button" id="feedback-avviso-si">
          {"Sì, corretto"}
        </Button>
        {"\n    "}
        <Button data-involucro="" variant="secondary" size="default" className="btn btn-tenue" type="button" id="feedback-avviso-no">
          {"No, sbagliato"}
        </Button>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="icon" className="icona" type="button" id="feedback-avviso-chiudi" aria-label="Chiudi">
          {"\n      "}
          <Icona nome="x" dim="16" />
          {"\n    "}
        </Button>
        {"\n  "}
      </div>
      {"\n"}
    </div>
  );
}

function InvitoAvvisi() {
  return (
    <div className="invito-avvisi" id="invito-avvisi" hidden={true} role="region" aria-label="Attiva gli avvisi di viaggio">
      {"\n  "}
      <div className="invito-avvisi-testo">
        {"\n    "}
        <b>
          {"Vuoi che ti avvisi durante il viaggio?"}
        </b>
        {"\n    "}
        <span>
          {"Banner e vibrazione per discesa, cambio, ritardo e cancellazione. Restano finché non confermi."}
        </span>
        {"\n  "}
      </div>
      {"\n  "}
      <div className="invito-avvisi-azioni">
        {"\n    "}
        <Button data-involucro="" variant="default" size="default" className="btn btn-primario" type="button" id="invito-avvisi-attiva">
          {"Attiva e prova"}
        </Button>
        {"\n    "}
        <Button data-involucro="" variant="secondary" size="default" className="btn btn-tenue" type="button" id="invito-avvisi-dopo">
          {"Non ora"}
        </Button>
        {"\n    "}
        <Button data-involucro="" variant="ghost" size="icon" className="icona" type="button" id="invito-avvisi-chiudi" aria-label="Chiudi">
          {"\n      "}
          <Icona nome="x" dim="16" />
          {"\n    "}
        </Button>
        {"\n  "}
      </div>
      {"\n"}
    </div>
  );
}

function Shell() {
  return (
    <>
      <Splash />
      <Mappa />
      <AvvisoMappa />
      <AttesaMappa />
      <BarraSuperiore />
      <StrumentiMappa />
      <ScalaMappa />
      <MiniFermata />
      <Pannello />
      <SelettoreQuando />
      <Navigazione />
      <NavigazioneFondo />
      <NavigazioneReroute />
      <Onboarding />
      <MenuLaterale />
      <Impostazioni />
      <Admin />
      <Cerca />
      <PropostaPush />
      <AvvisoVisivo />
      <FeedbackAvviso />
      <InvitoAvvisi />
    </>
  );
}

export { Shell };
