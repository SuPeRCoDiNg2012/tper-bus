import * as React from 'react';
import { Icona } from '../components/icona.jsx';
import { Button } from '../components/ui/button.jsx';
import { Input } from '../components/ui/input.jsx';
import { Select } from '../components/ui/select.jsx';
import { BannerConfig, BannerAvvisi, RigaStato, MenuRecente, PuntiOnboarding } from './viste.jsx';
import { SlideOnboarding } from './restanti.jsx';
import { useStatoInterfaccia } from './statoInterfaccia.js';
import { eseguiAzione } from './azioni.js';
import { BadgeMezzo } from './base.jsx';
import { SchedaMezzo } from './mezzo.jsx';

/* Involucro dell'app in componenti React (ex src/app/shell.html).
 * I nodi restano gli stessi: ID, classi, ruoli e attributi data-* sono il
 * contratto con app.js e con i test end-to-end. Le icone sono componenti
 * Icona (stesso SVG di icone.js), i pulsanti e i campi usano shadcn/ui. */

function Splash({ shell }) {
  const fuori = shell.avvio !== 'visibile';
  return (
    <div className={'avvio' + (fuori ? ' fuori' : '')} id="avvio" hidden={shell.avvio === 'nascosto'}>
      <img src="./icons/icon-192.svg" alt="" width="64" height="64" />
      <p className="avvio-titolo">Muovi Bologna</p>
      <p className="avvio-stato" id="avvio-stato" role="status" aria-live="polite">{shell.avvioStato}</p>
      <span className="avvio-barra" aria-hidden="true"><span /></span>
    </div>
  );
}

function Mappa({ shell }) {
  const classi = [shell.mappa.senzaMappa ? 'senza-mappa' : '', shell.mappa.suFermata ? 'su-fermata' : '']
    .filter(Boolean).join(' ');
  return (
    <div id="mappa" className={classi || undefined} role="region" aria-label="Mappa delle fermate" />
  );
}

function AvvisoMappa({ shell }) {
  const avviso = shell.avvisoMappa;
  return (
    <Button variant="outline" size="sm" className="mappa-avviso stato-riga sopra-mappa" type="button" id="mappa-avviso" aria-live="polite" hidden={!avviso} onClick={() => eseguiAzione('dettagli-stato')}>
      {avviso ? <RigaStato breve={avviso} /> : null}
    </Button>
  );
}

function AttesaMappa({ shell }) {
  return (
    <div className={'mappa-attesa' + (shell.attesa !== 'visibile' ? ' fuori' : '')} id="mappa-attesa" aria-hidden="true" hidden={shell.attesa === 'nascosto'}>
      <img src="./icons/icon-192.svg" alt="" width="48" height="48" />
      <span>Preparo la mappa…</span>
    </div>
  );
}

function BarraSuperiore({ menuAperto, shell }) {
  const barra = shell.barra;
  const etichettaCerca = barra.conPercorso
    ? 'Modifica il percorso: ' + barra.primo + ' ' + barra.secondo
    : 'Cerca dove vuoi andare';
  const riprova = () => eseguiAzione('riprova-offline');
  return (
    <header className={'barra' + (barra.torna ? ' torna' : '')} id="barra" data-stato={barra.stato}>
      <Button variant="ghost" size="icon" className="icona" id="btn-menu" aria-label="Apri il menu e i tuoi dati" aria-expanded={menuAperto ? 'true' : 'false'} aria-controls="drawer" onClick={() => eseguiAzione('apri-menu')}>
        <Icona nome="menu" dim="20" classe="ico-menu" />
      </Button>
      <Button variant="ghost" size="default" className={'search-box' + (barra.conPercorso ? ' con-percorso' : '')} id="barra-percorso" title={barra.conPercorso ? barra.primo + ' ' + barra.secondo : 'Cerca dove vuoi andare'} aria-label={etichettaCerca} aria-controls="cerca">
        <Icona nome="search" dim="18" classe="search-lente" />
        <span className="search-testo">
          <span id="barra-percorso-testo">{barra.primo}</span>
          <span id="barra-percorso-sotto" hidden={!barra.mostraSecondo}>{barra.secondo}</span>
        </span>
      </Button>
      <span className="topbar-titolo" id="topbar-titolo" hidden={!barra.mostraTitolo}>{barra.titolo}</span>
      <Button variant="ghost" size="icon" className="icona" id="btn-menu-destra" aria-label="Torna indietro" onClick={() => eseguiAzione('torna-indietro')}>
        <Icona nome="arrow-left" dim="20" classe="ico-indietro" />
      </Button>
      <span className="pill-offline" id="pill-offline" role="button" tabIndex={0} title="Riprova ad aggiornare i dati" hidden={!barra.mostraPillola} onClick={riprova} onKeyDown={(evento) => { if (evento.key === 'Enter' || evento.key === ' ') { evento.preventDefault(); riprova(); } }}>
        {barra.pillola}
      </span>
    </header>
  );
}

function StrumentiMappa({ shell }) {
  const mappa = shell.mappa;
  return (
    <div className="mappa-strumenti" id="mappa-strumenti" role="group" aria-label="Controlli della mappa" hidden={!mappa.strumenti || shell.bodyClassi.pannelloAlto}>
      <Button variant="ghost" size="icon" className="mappa-btn" id="btn-zoom-piu" aria-label="Ingrandisci la mappa">
        <Icona nome="plus" dim="18" />
      </Button>
      <Button variant="ghost" size="icon" className="mappa-btn" id="btn-zoom-meno" aria-label="Riduci la mappa">
        <Icona nome="minus" dim="18" />
      </Button>
      <Button variant="ghost" size="icon" className="mappa-btn" id="btn-bussola" aria-label="Riporta la mappa a nord" hidden={!mappa.bussola}>
        <Icona nome="compass" dim="16" style={{ '--icona-dim': '16px', transform: 'rotate(' + mappa.rotazione + 'deg)' }} />
      </Button>
      <Button variant="ghost" size="icon" className="mappa-btn" id="btn-geo" aria-label="Centra la mappa sulla mia posizione">
        <Icona nome="locate-fixed" dim="18" />
      </Button>
      <Button variant="ghost" size="icon" className="mappa-btn mappa-interruzioni" id="btn-interruzioni" data-funzione="deviazioni" aria-label="Interruzioni sulla mappa" hidden={!mappa.interruzioni}>
        <Icona nome="triangle-alert" dim="18" />
        <span className="mappa-badge" id="btn-interruzioni-badge">{mappa.interruzioniBadge}</span>
      </Button>
    </div>
  );
}

function ScalaMappa({ shell }) {
  const mappa = shell.mappa;
  return (
    <div className={'mappa-scala' + (mappa.scalaVisibile ? ' visibile' : '')} id="mappa-scala" aria-hidden="true" hidden={mappa.scalaNascosta}>
      <i id="mappa-scala-barra" style={mappa.scalaLarghezza ? { width: mappa.scalaLarghezza + 'px' } : undefined} />
      <b id="mappa-scala-testo">{mappa.scalaTesto}</b>
    </div>
  );
}

function MiniFermata({ shell }) {
  const mini = shell.mini;
  return (
    <div className="mini" id="mini-fermata" hidden={!mini.visibile} role="dialog" aria-label="Fermata selezionata">
      <Button variant="ghost" size="icon" className="icona mini-chiudi" id="mini-chiudi" aria-label="Chiudi">
        <Icona nome="x" dim="18" />
      </Button>
      <span className="mini-occhiello">Fermata</span>
      <Button variant="ghost" size="default" className="mini-nome" type="button" id="mini-nome" aria-label={mini.nome ? 'Apri gli orari di ' + mini.nome : undefined}>{mini.nome}</Button>
      <p className="mini-meta" id="mini-meta">{mini.meta}</p>
      <div className="mini-azioni mini-azioni-luogo">
        <Button variant="default" size="default" className="btn btn-primario" data-mini="orari">Orari</Button>
        <Button variant="secondary" size="default" className="btn btn-tenue" data-mini="indicazioni">Indicazioni</Button>
        <Button variant="secondary" size="default" className="btn btn-tenue mini-condividi" data-mini="condividi" aria-label="Condividi la fermata">
          <Icona nome="share-2" dim="17" />
        </Button>
      </div>
      <p className="mini-arrivi-label">Prossimi passaggi</p>
      <div className="mini-arrivi" id="mini-arrivi" aria-live="polite" />
    </div>
  );
}

function Pannello({ shell }) {
  return (
    <section className="sheet" id="sheet" data-contesto={shell.contesto} data-stato={shell.sheetStato} data-dettaglio={shell.sheetDettaglio ? 'aperto' : undefined} aria-label={shell.sheetEtichetta}>
      <div className="grab" id="grab" role="button" tabIndex="0" aria-label="Espandi o riduci il pannello"><span /></div>
      <div className="sheet-corpo" id="sheet-corpo">
        <div className={'config-banner' + (shell.bannerConfig ? ' config-banner-' + shell.bannerConfig.tipo : '')} id="config-banner" role="status" aria-live="polite" hidden={!shell.bannerConfig}>
          {shell.bannerConfig ? <BannerConfig {...shell.bannerConfig} /> : null}
        </div>
        <div className="avvisi-banner" id="avvisi-banner" hidden={!shell.bannerAvvisi}>
          {shell.bannerAvvisi ? <BannerAvvisi {...shell.bannerAvvisi} /> : null}
        </div>
        {shell.mappa.areaT ? (
          <div className="area-t-nota" id="area-t-nota" role="note">
            <span className="area-t-testa">
              <img className="area-t-logo" src="./icons/loghi/t-days.png" alt="" width="22" height="22" />
              <b>Area T-Days · weekend</b>
            </span>
            <span>{shell.mappa.areaT}</span>
          </div>
        ) : null}
        <div className={'vista' + (shell.conPercorso ? ' con-percorso' : '') + (shell.ingresso.vista === 'percorso' ? ' ingresso' : '')} id="vista-percorso" hidden={shell.vista !== 'percorso'} />
        <div className={'vista' + (shell.ingresso.vista === 'orari' ? ' ingresso' : '')} id="vista-orari" hidden={shell.vista !== 'orari'} />
        <div className={'vista' + (shell.ingresso.vista === 'linea' ? ' ingresso' : '')} id="vista-linea" hidden={shell.vista !== 'linea'} />
      </div>
      <p className="riga-stato" id="riga-stato" role="status" aria-live="polite" hidden={!shell.toast.visibile}>{shell.toast.testo}</p>
    </section>
  );
}

function SelettoreQuando({ shell }) {
  const quando = shell.quando;
  return (
    <>
    <div className="velo quando-velo" id="quando-velo" hidden={!quando.aperta} onClick={() => eseguiAzione('chiudi-quando')} />
    <section className="quando-modale" id="quando-modale" hidden={!quando.aperta} role="dialog" aria-modal="true" aria-labelledby="qm-titolo">
      <div className="qm-testa">
        <h2 id="qm-titolo">Data e ora</h2>
        <Button variant="ghost" size="icon" className="gm-tondo" type="button" id="qm-chiudi" aria-label="Chiudi data e ora" onClick={() => eseguiAzione('chiudi-quando')}>
          <Icona nome="x" dim="18" />
        </Button>
      </div>
      <div className="qm-tabs" role="tablist" aria-label="Tipo di orario">
        <Button variant="ghost" size="sm" className={quando.modo === 'partenza' ? 'attivo' : undefined} type="button" role="tab" data-qm-modo="partenza" aria-selected={quando.modo === 'partenza' ? 'true' : 'false'} onClick={() => eseguiAzione('quando-modo', 'partenza')}>Partenza</Button>
        <Button variant="ghost" size="sm" className={quando.modo === 'arrivo' ? 'attivo' : undefined} type="button" role="tab" data-qm-modo="arrivo" aria-selected={quando.modo === 'arrivo' ? 'true' : 'false'} onClick={() => eseguiAzione('quando-modo', 'arrivo')}>Arrivo</Button>
      </div>
      {"\n  "}
      <div className="qm-data-riga">
        {"\n    "}
        <Button variant="ghost" size="icon" className="qm-freccia" type="button" id="qm-prima" aria-label="Giorno precedente" onClick={() => eseguiAzione('quando-giorno', -1)}>
          {"\n      "}
          <Icona nome="chevron-left" dim="20" />
          {"\n    "}
        </Button>
        {"\n    "}
        <Button variant="ghost" size="sm" className="qm-oggi" type="button" id="qm-oggi" onClick={() => eseguiAzione('quando-oggi')}>
          {"Oggi"}
        </Button>
        {"\n    "}
        <Button variant="ghost" size="icon" className="qm-freccia" type="button" id="qm-dopo" aria-label="Giorno successivo" onClick={() => eseguiAzione('quando-giorno', 1)}>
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
        <Input id="qm-data" type="date" value={quando.data} onChange={(evento) => eseguiAzione('quando-campo', { campo: 'data', valore: evento.currentTarget.value })} />
      </label>
      {"\n  "}
      <label className="qm-campo qm-campo-ora" htmlFor="qm-ora">
        <span>
          {"Ora"}
        </span>
        <Input id="qm-ora" type="time" step="300" value={quando.ora} onChange={(evento) => eseguiAzione('quando-campo', { campo: 'ora', valore: evento.currentTarget.value })} />
      </label>
      {"\n  "}
      <Button variant="link" size="sm" className="qm-adesso" type="button" id="qm-adesso" onClick={() => eseguiAzione('quando-adesso')}>
        {"Ripristina ora attuale"}
      </Button>
      {"\n  "}
      <div className="qm-azioni">
        {"\n    "}
        <Button variant="secondary" size="default" className="btn btn-tenue" type="button" id="qm-annulla" onClick={() => eseguiAzione('chiudi-quando')}>
          {"Annulla"}
        </Button>
        {"\n    "}
        <Button variant="default" size="default" className="btn btn-primario" type="button" id="qm-imposta" onClick={() => eseguiAzione('applica-quando')}>
          {"Imposta"}
        </Button>
        {"\n  "}
      </div>
      {"\n"}
    </section>
    </>
  );
}

function Navigazione({ shell }) {
  const nav = shell.nav;
  const voce = nav.voce;
  return (
    <>
    <div className={'nav' + (nav.conBus || nav.conCantiere || nav.conAccessibilita ? ' con-bus' : '')} id="nav" hidden={!nav.visibile} role="status" aria-live="polite">
      {"\n  "}
      <Button variant="ghost" size="icon" className="nav-chiudi" type="button" id="nav-chiudi" aria-label="Termina la navigazione" onClick={() => eseguiAzione('ferma-navigazione')}>
        {"\n    "}
        <Icona nome="x" dim="18" />
        {"\n  "}
      </Button>
      {"\n  "}
      <span className={nav.ico.classe} id="nav-ico" aria-hidden="true">
        {nav.ico.nome ? <Icona nome={nav.ico.nome} dim={nav.ico.dim} strokeWidth={nav.ico.strokeWidth} /> : null}
      </span>
      {"\n  "}
      <div className="nav-testo">
        {"\n    "}
        <b id="nav-titolo">
          {nav.titolo}
        </b>
        {"\n    "}
        <span id="nav-sotto">
          {nav.sotto}
        </span>
        {"\n  "}
      </div>
      {"\n  "}
      <Button variant="ghost" size="icon" className="nav-chiudi nav-volume" type="button" id="nav-volume" aria-label={voce.attivo ? 'Disattiva la voce' : 'Attiva la voce'} aria-pressed={voce.attivo ? 'true' : 'false'} onClick={() => eseguiAzione('voce-navigazione')}>
        <Icona nome={voce.icona} dim={18} />
      </Button>
      {"\n  "}
      <div className="nav-destra">
        {"\n    "}
        <b id="nav-distanza">
          {nav.distanza}
        </b>
        {"\n  "}
      </div>
      {"\n  "}
      <div className="nav-progresso" id="nav-progresso" aria-hidden="true" hidden={nav.progresso.totale < 2}>
        {Array.from({ length: nav.progresso.totale }, (_, indice) => (
          <i key={indice} className={indice < nav.progresso.fatti ? 'fatto' : undefined}></i>
        ))}
      </div>
      {"\n  "}
      <div className="nav-bus" id="nav-bus" hidden={!nav.bus.visibile} role="status" aria-live="polite">{nav.bus.testo}</div>
      {"\n  "}
      <div className="nav-cantiere" id="nav-cantiere" hidden={!nav.cantiere.visibile} role="status">{nav.cantiere.testo}</div>
      {"\n  "}
      <div className="nav-accessibilita" id="nav-accessibilita" hidden={!nav.accessibilita.visibile} role="status">{nav.accessibilita.testo}</div>
      {"\n  "}
      <div className="nav-offline" id="nav-offline" hidden={!shell.navOffline} role="status">
        {"\n    "}
        <b>
          {"Sei offline"}
        </b>
        {" — il percorso salvato resta, ma ritardi e alternative non si aggiornano. Riprovo appena torna la rete.\n  "}
      </div>
      {"\n"}
    </div>
    <div className="riprendi-nav" id="riprendi-nav" hidden={!shell.riprendiNav} role="region" aria-label="Navigazione interrotta">
      {"\n  "}
      <span>
        {"Navigazione interrotta di recente. Riprendi da dove eri?"}
      </span>
      {"\n  "}
      <div className="riprendi-nav-azioni">
        {"\n    "}
        <Button variant="default" size="default" className="btn btn-primario" type="button" id="riprendi-nav-avvia" onClick={() => eseguiAzione('riprendi-navigazione')}>
          {"Riprendi"}
        </Button>
        {"\n    "}
        <Button variant="ghost" size="icon" className="icona" type="button" id="riprendi-nav-chiudi" aria-label="Non ora" onClick={() => eseguiAzione('riprendi-nav-chiudi')}>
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

function NavigazioneFondo({ shell }) {
  const nav = shell.nav;
  const voce = nav.voce;
  return (
    <div className="nav-fondo" id="nav-fondo" hidden={!nav.fondo}>
      {"\n  "}
      <div className="nav-riepilogo">
        {"\n    "}
        <b id="nav-eta">
          {nav.eta}
        </b>
        {"\n    "}
        <span id="nav-restanti">
          {nav.restanti}
        </span>
        {"\n  "}
      </div>
      {"\n  "}
      <Button variant="secondary" size="default" className="btn btn-tenue btn-icona" type="button" id="nav-centra" data-azione="centra-navigazione" aria-label="Centra la mappa sulla tua posizione" hidden={!nav.centra} onClick={() => eseguiAzione('centra-navigazione')}>
        {"\n    "}
        <Icona nome="locate-fixed" dim="18" />
        {"\n  "}
      </Button>
      {"\n  "}
      <Button variant="secondary" size="default" className="btn btn-tenue btn-icona" type="button" id="nav-voce" data-funzione="voce" data-azione="voce-navigazione" aria-label={voce.attivo ? 'Disattiva la voce' : 'Attiva la voce'} aria-pressed={voce.attivo ? 'true' : 'false'} onClick={() => eseguiAzione('voce-navigazione')}>
        {"\n    "}
        <Icona nome={voce.icona} dim={18} />
        {"\n  "}
      </Button>
      {"\n  "}
      <Button variant="secondary" size="default" className="btn btn-tenue btn-icona" type="button" id="nav-condividi" data-azione="condividi-eta" aria-label="Condividi arrivo previsto, data e ora" onClick={() => eseguiAzione('condividi-eta')}>
        {"\n    "}
        <Icona nome="share-2" dim="18" />
        {"\n  "}
      </Button>
      {"\n  "}
      <Button variant="secondary" size="default" className="btn btn-tenue" type="button" data-azione="perso-bus" onClick={() => eseguiAzione('perso-bus')}>
        {"Ho perso il bus"}
      </Button>
      {"\n  "}
      <Button variant="secondary" size="default" className="btn btn-tenue" type="button" data-azione="ferma-navigazione" onClick={() => eseguiAzione('ferma-navigazione')}>
        {"Termina"}
      </Button>
      {"\n"}
    </div>
  );
}

function NavigazioneReroute({ shell }) {
  const reroute = shell.nav.reroute;
  return (
    <div className="nav-reroute" id="nav-reroute" hidden={!reroute.visibile} role="group" aria-live="polite" aria-label="Alternativa proposta">
      {"\n  "}
      <div className="nav-reroute-testa">
        {"\n    "}
        <span className="nav-reroute-ico" id="nav-reroute-ico" aria-hidden="true"><Icona nome="navigation" dim={20} /></span>
        {"\n    "}
        <div className="nav-reroute-testo">
          {"\n      "}
          <b id="nav-reroute-motivo">{reroute.motivo}</b>
          {"\n      "}
          <span id="nav-reroute-dettaglio">{reroute.dettaglio}</span>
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
        <Button variant="default" size="default" className="btn btn-primario" type="button" data-azione="reroute-accetta" onClick={() => eseguiAzione('reroute-accetta')}>
          {"Accetta"}
        </Button>
        {"\n    "}
        <Button variant="secondary" size="default" className="btn btn-tenue" type="button" data-azione="reroute-ignora" onClick={() => eseguiAzione('reroute-ignora')}>
          {"Ignora"}
        </Button>
        {"\n  "}
      </div>
      {"\n"}
    </div>
  );
}

function SeguiBus({ shell }) {
  const s = shell.seguiBus;
  const segui = (nome, dettaglio) => eseguiAzione(nome, dettaglio);
  return (
    <section className="segui-bus" id="segui-bus" hidden={!s.attivo} role="region" aria-label="Segui questo bus">
      <div className="segui-bus-riga">
        <span className="segui-bus-badge">{s.linea}</span>
        <div className="segui-bus-testo">
          <b id="segui-bus-titolo">{'Segui bus ' + s.linea}</b>
          <span id="segui-bus-prossima"><b>{s.prossima}</b> <span>{s.arrivo}</span></span>
          {s.mezzo ? <span className="segui-bus-mezzo"><BadgeMezzo mezzo={s.mezzo} neutro /></span> : null}
        </div>
        <Button variant="ghost" size="icon" className="icona" type="button" id="segui-bus-chiudi" aria-label="Chiudi il seguito del bus" onClick={() => segui('segui-bus-chiudi')}>
          <Icona nome="x" dim={18} />
        </Button>
      </div>
      {s.avviso ? <div className="segui-bus-avviso" id="segui-bus-avviso" role="status">{s.avviso}</div> : null}
      {s.scendi ? (
        <div className="segui-bus-riga segui-bus-scendi" id="segui-bus-scendi">
          <div className="segui-bus-testo">
            <b>{'Scendi a: ' + s.scendi}</b>
            <span>{s.scendiArrivo}</span>
          </div>
          <Button variant="ghost" size="sm" type="button" id="segui-bus-cambia" onClick={() => segui('segui-bus-cambia')}>Cambia fermata</Button>
        </div>
      ) : (s.fermate.length ? (
        <label className="segui-bus-scelta" htmlFor="segui-bus-select">
          <span>{'Scendi a:'}</span>
          <Select id="segui-bus-select" value="" aria-label="Fermata di discesa" onChange={(evento) => segui('segui-bus-scendi', evento.currentTarget.value)}>
            <option value="">—</option>
            {s.fermate.map((f) => (
              <option key={f.id} value={f.id}>{f.nome}</option>
            ))}
          </Select>
        </label>
      ) : null)}
      {s.nota ? <small className="segui-bus-nota">{s.nota}</small> : null}
    </section>
  );
}

function Onboarding({ shell }) {
  const ob = shell.onboarding;
  const contenuto = React.useRef(null);
  React.useEffect(() => {
    if (contenuto.current) contenuto.current.scrollTop = 0;
  }, [ob.slide, ob.aperta]);
  return (
    <div className="onboarding" id="onboarding" hidden={!ob.aperta} role="dialog" aria-modal="true" aria-labelledby="ob-titolo">
      {"\n  "}
      <div className="ob-marchio">
        <span className="ob-marchio-riga">
          <img src="./icons/marchio.svg" alt="" width="22" height="22" />
          <span>
            {"Muovi Bologna"}
          </span>
        </span>
        <span className="ob-enti">
          <img src="./icons/loghi/comune-bologna.webp" alt="Comune di Bologna" width="20" height="24" />
          <img src="./icons/loghi/citta-metropolitana-bologna.svg" alt="Città metropolitana di Bologna" width="20" height="24" />
        </span>
      </div>
      {"\n  "}
      <Button variant="ghost" size="icon" className="icona ob-chiudi" type="button" id="ob-chiudi" aria-label="Chiudi la configurazione" hidden={!ob.chiudi} onClick={() => eseguiAzione('onboarding-chiudi')}>
        <Icona nome="x" dim="18" />
      </Button>
      <div className={'ob-slide' + (ob.slide !== 'benvenuto' ? ' ob-lungo' : '')} id="ob-contenuto" ref={contenuto}>
        {ob.aperta ? (
          <SlideOnboarding
            id={ob.slide}
            passo={ob.passi}
            scelte={ob.scelte}
            scelti={ob.scelti}
            catalogo={ob.catalogo}
            supportaVoce={ob.supportaVoce}
          />
        ) : null}
      </div>
      <div className="onboarding-piede" id="ob-piede" hidden={!ob.piede}>
        {"\n    "}
        <Button variant="secondary" size="default" className="btn btn-tenue" type="button" id="ob-indietro" onClick={() => eseguiAzione('onboarding-indietro')}>
          {"Indietro"}
        </Button>
        {"\n    "}
        <div className="ob-progresso">
          {"\n      "}
          <span className="ob-passi" id="ob-passi">{ob.passi}</span>
          <span className="ob-punti" id="ob-punti" aria-hidden="true">
            {ob.aperta && ob.slide !== 'benvenuto' && ob.totale > 0 ? (
              <PuntiOnboarding totale={ob.totale} passo={ob.passo} />
            ) : null}
          </span>
        </div>
        <Button variant="default" size="default" className="btn btn-primario" type="button" id="ob-avanti" onClick={() => eseguiAzione('onboarding-avanti')}>{ob.avanti}</Button>
        {"\n  "}
      </div>
      {"\n"}
    </div>
  );
}

function MenuLaterale({ aperto, shell }) {
  const menu = shell.menu;
  return (
    <>
    <div className="velo" id="drawer-velo" hidden={!aperto} onClick={() => eseguiAzione('chiudi-menu')} />
    <aside className={'drawer' + (aperto ? ' aperto' : '') + (shell.ingresso.menu ? ' ingresso' : '')} id="drawer" role="dialog" aria-modal="true" aria-label="Menu" aria-hidden={aperto ? 'false' : 'true'} inert={aperto ? undefined : true}>
      {"\n  "}
      <div className="drawer-testa">
        {"\n    "}
        <h2>
          {"Menu"}
        </h2>
        {"\n    "}
        <Button variant="ghost" size="icon" className="icona" id="drawer-chiudi" aria-label="Chiudi il menu" onClick={() => eseguiAzione('chiudi-menu')}>
          {"\n      "}
          <Icona nome="x" dim="18" />
          {"\n    "}
        </Button>
        {"\n  "}
      </div>
      {"\n  "}
      <div className="drawer-corpo">
        {"\n    "}
        <Button variant="ghost" size="lg" className="voce-menu" id="menu-posizione">
          {"\n      "}
          <Icona nome="locate-fixed" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"La mia posizione"}
          </span>
          {"\n      "}
          <span className="nota" id="menu-posizione-stato">{menu.posizione}</span>
          {"\n    "}
        </Button>
        {"\n    "}
        <div className="menu-sezione" id="menu-recente-sezione" hidden={!menu.recente}>
          {"Percorso attuale"}
        </div>
        <Button variant="ghost" size="default" className="menu-recente" id="menu-recente" hidden={!menu.recente}>
          {menu.recente ? <MenuRecente testo={menu.recente.testo} quando={menu.recente.quando} /> : null}
        </Button>
        <div className="menu-sezione" id="menu-viaggi-sezione" hidden={!menu.viaggiVisibile}>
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
          <Button variant="link" size="sm" className="menu-sezione-azione" type="button" id="menu-pref-modifica" data-azione="pref-modifica" aria-pressed={menu.preferitiModifica ? 'true' : 'false'}>
            {menu.preferitiModifica ? 'Fatto' : 'Modifica'}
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
        <Button variant="ghost" size="lg" className="voce-menu voce-menu-piede" id="menu-impostazioni" onClick={() => eseguiAzione('apri-impostazioni')}>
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
          {"\n    "}
        </div>
        {"\n  "}
      </div>
      {"\n"}
    </aside>
    </>
  );
}

function VoceLayer({ semplice, id, icona, testo }) {
  return (
    <label className={'voce-menu' + (semplice ? ' semplice-nascondi' : '')} htmlFor={id}>
      <Icona nome={icona} dim="20" />
      <span className="spazio">{testo}</span>
      <span className="interruttore">
        <input type="checkbox" id={id} />
        <span className="binario" />
      </span>
    </label>
  );
}

function Impostazioni({ aperta, shell }) {
  const notifiche = shell.notifiche;
  const menu = shell.menu;
  return (
    <section className="impostazioni" id="impostazioni" hidden={!aperta} role="dialog" aria-modal="true" aria-label="Impostazioni">
      {"\n  "}
      <div className="impostazioni-testa">
        {"\n    "}
        <Button variant="ghost" size="icon" className="icona" id="impostazioni-indietro" aria-label="Torna al menu" onClick={() => eseguiAzione('impostazioni-indietro')}>
          {"\n      "}
          <Icona nome="arrow-left" dim="20" />
          {"\n    "}
        </Button>
        {"\n    "}
        <h2>
          {"Impostazioni"}
        </h2>
        {"\n    "}
        <Button variant="ghost" size="icon" className="icona" id="impostazioni-chiudi" aria-label="Chiudi le impostazioni" onClick={() => eseguiAzione('chiudi-impostazioni')}>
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
        <Button variant="ghost" size="lg" className="voce-menu" id="menu-notifiche">
          {"\n      "}
          <Icona nome="bell" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Notifiche"}
          </span>
          {"\n      "}
          <span className="nota" id="menu-notifiche-stato">{notifiche.stato}</span>
          {"\n    "}
        </Button>
        {"\n    "}
        <label className="voce-menu" htmlFor="menu-push" hidden={!notifiche.pushPronto}>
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
        <p className="menu-nota-notifiche" id="menu-push-nota" hidden={!notifiche.notaPushVisibile}>{notifiche.notaPushTesto}</p>
        {"\n    "}
        <Button variant="ghost" size="lg" className="voce-menu" type="button" id="menu-push-prova" hidden={!notifiche.provaVisibile} disabled={notifiche.provaDisabilitato}>
          <Icona nome="bell" dim="20" />
          <span className="spazio">Invia una notifica di prova</span>
          <span className="nota">{notifiche.provaEtichetta}</span>
        </Button>
        {"\n    "}
        <label className="voce-menu" htmlFor="menu-push-ritardi" hidden={!notifiche.ritardiVisibile}>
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
        <p className="menu-nota-notifiche" id="menu-push-ritardi-nota" hidden={!notifiche.ritardiVisibile}>
          {"Un avviso quando il bus è in ritardo di almeno 2 minuti."}
        </p>
        {"\n    "}
        <div className="menu-sezione" id="menu-push-silenzio-sezione" hidden={!notifiche.silenzioVisibile}>
          {"Silenzio dei push"}
        </div>
        {"\n    "}
        <div className="feriale-riga push-silenzio-riga" id="menu-push-silenzio" hidden={!notifiche.silenzioVisibile}>
          {"\n      "}
          <label className="push-silenzio-campo" htmlFor="menu-push-silenzio-da">
            <span>
              {"Da"}
            </span>
            <Input id="menu-push-silenzio-da" type="time" step="300" defaultValue="23:00" aria-label="Inizio del silenzio dei push" />
          </label>
          {"\n      "}
          <label className="push-silenzio-campo" htmlFor="menu-push-silenzio-a">
            <span>
              {"A"}
            </span>
            <Input id="menu-push-silenzio-a" type="time" step="300" defaultValue="06:00" aria-label="Fine del silenzio dei push" />
          </label>
          {"\n    "}
        </div>
        {"\n    "}
        <p className="menu-nota-notifiche" id="menu-push-silenzio-nota" hidden={!notifiche.silenzioVisibile}>{notifiche.silenzioNota}</p>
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
          <Input id="menu-feriale-ora" type="time" step="300" defaultValue="07:35" aria-label="Ora del promemoria feriale" />
          {"\n      "}
          <Select id="menu-feriale-luogo" aria-label="Preferito da cui parte il promemoria" />
          {"\n    "}
        </div>
        {"\n    "}
        <p className="menu-nota-notifiche" id="menu-feriale-nota">{menu.ferialeNota}</p>
        {"\n    "}
        <p className="menu-nota-notifiche" id="menu-pendolarismo-nota">{menu.pendolarismoNota}</p>
        {"\n    "}
        <div className="menu-nota-notifiche" id="menu-pendolarismo-riepilogo" />
        {"\n\n    "}
        <div className="menu-sezione">
          {"Viaggio"}
        </div>
        {"\n    "}
        <label className={'voce-menu' + (menu.semplice ? ' semplice-nascondi' : '')} htmlFor="menu-abbonamento">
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
        <label className={'voce-menu' + (menu.semplice ? ' semplice-nascondi' : '')} htmlFor="menu-zone" data-funzione="zone">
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
        <VoceLayer semplice={menu.semplice} id="menu-layer-bus" icona="bus-front" testo="Bus in tempo reale sulla mappa" />
        {"\n    "}
        <VoceLayer semplice={menu.semplice} id="menu-layer-cantieri" icona="layers" testo="Cantieri sulla mappa" />
        {"\n    "}
        <VoceLayer semplice={menu.semplice} id="menu-layer-rivendite" icona="credit-card" testo="Rivendite sulla mappa" />
        {"\n    "}
        <VoceLayer semplice={menu.semplice} id="menu-layer-bici" icona="bike" testo="Bici in condivisione sulla mappa" />
        {"\n    "}
        <VoceLayer semplice={menu.semplice} id="menu-layer-colonnine" icona="zap" testo="Colonnine di ricarica sulla mappa" />
        {"\n    "}
        <label className={'voce-menu' + (menu.semplice ? ' semplice-nascondi' : '')} htmlFor="menu-schermo" hidden={!menu.schermoVisibile}>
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
        <p className="menu-nota-notifiche" id="menu-avvisi-visivi-nota">{notifiche.avvisiNota}</p>
        {"\n    "}
        <Button variant="ghost" size="lg" className="voce-menu" type="button" id="menu-avvisi-prova">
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
        <p className="menu-nota-notifiche" id="menu-avvisi-feedback-nota">{notifiche.feedbackNota}</p>
        {"\n    "}
        <Button variant="ghost" size="lg" className="voce-menu" type="button" id="menu-avvisi-silenzia" disabled={notifiche.silenziaDisabilitato}>
          <Icona nome="bell-off" dim="20" />
          <span className="spazio">{notifiche.silenziaTesto}</span>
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
          <Select className="menu-select" id="menu-testo-livello" aria-label="Dimensione del testo">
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
        <Button variant="ghost" size="lg" className={'voce-menu' + (shell.mappa.treD ? ' attivo' : '')} id="btn-3d" aria-pressed={shell.mappa.treD ? 'true' : 'false'} aria-label={shell.mappa.treD ? 'Disattiva la vista 3D' : 'Attiva la vista 3D'}>
          {"\n      "}
          <Icona nome="box" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Vista 3D"}
          </span>
          {"\n    "}
        </Button>
        {"\n    "}
        <Button variant="ghost" size="lg" className="voce-menu" id="btn-legenda" aria-expanded={menu.legenda ? 'true' : 'false'} aria-controls="legenda-pin">
          {"\n      "}
          <Icona nome="info" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Legenda della mappa"}
          </span>
          {"\n    "}
        </Button>
        {"\n    "}
        <div className="legenda-pin" id="legenda-pin" role="note" aria-label="Legenda dei simboli sulla mappa" hidden={!menu.legenda}>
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
          {"\n      "}
          <span>
            <i className="cantiere" />
            {"Cantiere stradale"}
          </span>
          {"\n      "}
          <span>
            <i className="rivendita" />
            {"Rivendita TPER"}
          </span>
          {"\n      "}
          <span>
            <i className="area-t" />
            <img className="legenda-logo" src="./icons/loghi/t-days.png" alt="" width="15" height="15" />
            {"Area T-Days (weekend)"}
          </span>
          {"\n    "}
        </div>
        {"\n    "}
        <div className="menu-sottosezione">
          {"Mappa offline"}
        </div>
        {"\n    "}
        <Button variant="ghost" size="lg" className="voce-menu" id="menu-mappa-area">
          {"\n      "}
          <Icona nome="grid-3x3" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Salva l'area visibile"}
          </span>
          {"\n    "}
        </Button>
        {"\n    "}
        <p className="menu-nota-notifiche" id="menu-mappa-nota">{menu.mappaNota}</p>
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
          <Button variant="ghost" size="lg" className="voce-menu" id="menu-mappa-salva">
            {"\n        "}
            <Icona nome="house" dim="20" />
            {"\n        "}
            <span className="spazio">
              {"Zona di casa"}
            </span>
            {"\n      "}
          </Button>
          {"\n      "}
          <Button variant="ghost" size="lg" className="voce-menu" id="menu-mappa-corridoio">
            {"\n        "}
            <Icona nome="route" dim="20" />
            {"\n        "}
            <span className="spazio">
              {"Corridoio dei viaggi"}
            </span>
            {"\n      "}
          </Button>
          {"\n      "}
          <Button variant="ghost" size="lg" className="voce-menu" id="menu-mappa-svuota">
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
        <Button variant="ghost" size="lg" className="voce-menu" id="menu-aggiorna-dati" disabled={shell.aggiornaDati.disabilitato} aria-busy={shell.aggiornaDati.disabilitato ? 'true' : undefined}>
          <Icona nome="refresh-cw" dim="20" />
          <span className="spazio">Aggiorna dati</span>
          <span className="nota" id="menu-aggiorna-dati-nota" aria-live="polite" hidden={!shell.aggiornaDati.notaVisibile}>{shell.aggiornaDati.nota}</span>
        </Button>
        {"\n    "}
        <Button variant="ghost" size="lg" className="voce-menu" id="menu-stato-servizio">
          {"\n      "}
          <Icona nome="activity" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Stato del servizio"}
          </span>
          {"\n      "}
          <span className="nota" id="menu-stato-nota" hidden={!shell.statoNota.visibile}>{shell.statoNota.testo}</span>
          {"\n    "}
        </Button>
        {"\n    "}
        <Button variant="ghost" size="lg" className="voce-menu" id="menu-notizie" data-funzione="notizie">
          {"\n      "}
          <Icona nome="newspaper" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Notizie TPER"}
          </span>
          {"\n      "}
          <span className="nota badge-nuovo" id="notizie-nuovi" hidden={!shell.badgeNotizie.visibile}>{shell.badgeNotizie.testo}</span>
          {"\n    "}
        </Button>
        {"\n    "}
        <Button variant="ghost" size="lg" className="voce-menu" id="menu-deviazioni" data-funzione="deviazioni">
          {"\n      "}
          <Icona nome="route-off" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Deviazioni"}
          </span>
          {"\n      "}
          <span className="nota badge-nuovo" id="deviazioni-nuovi" hidden={!shell.badgeDeviazioni.visibile}>{shell.badgeDeviazioni.testo}</span>
          {"\n    "}
        </Button>
        {"\n\n    "}
        <div className="menu-sezione">
          {"I tuoi dati"}
        </div>
        {"\n    "}
        <Button variant="ghost" size="lg" className="voce-menu" id="menu-dati">
          {"\n      "}
          <Icona nome="shield-check" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Cosa sa l'app di te"}
          </span>
          {"\n    "}
        </Button>
        {"\n    "}
        <Button variant="ghost" size="lg" className="voce-menu" id="menu-esporta">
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
        <Button variant="ghost" size="lg" className="voce-menu" id="menu-aggiorna" hidden={!menu.aggiornaVoce} onClick={() => eseguiAzione('aggiorna-app')}>
          <Icona nome="rotate-cw" dim="20" />
          <span className="spazio">Aggiorna app</span>
        </Button>
        <Button variant="ghost" size="lg" className="voce-menu" id="menu-installa" hidden={!menu.installaVoce} onClick={() => eseguiAzione('installa')}>
          <Icona nome="arrow-down-to-line" dim="20" />
          <span className="spazio">Installa app</span>
        </Button>
        {"\n    "}
        <Button variant="ghost" size="lg" className="voce-menu" type="button" id="menu-onboarding">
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
        <Button variant="ghost" size="lg" className="voce-menu" id="menu-faq">
          {"\n      "}
          <Icona nome="circle-help" dim="20" />
          {"\n      "}
          <span className="spazio">
            {"Domande frequenti"}
          </span>
          {"\n    "}
        </Button>
        {"\n    "}
        <Button variant="ghost" size="lg" className="voce-menu" id="menu-sos">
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

function Admin({ shell }) {
  return (
    <div className="admin" id="admin" hidden={!shell.admin}>
      {"\n  "}
      <div className="admin-foglio" role="dialog" aria-modal="true" aria-label="Impostazioni tecniche">
        {"\n    "}
        <div className="admin-testa">
          {"\n      "}
          <h2>
            {"Impostazioni tecniche"}
          </h2>
          {"\n      "}
          <Button variant="ghost" size="icon" className="icona" id="admin-chiudi" aria-label="Chiudi le impostazioni tecniche">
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
                <Input id="input-evita" type="text" inputMode="numeric" maxLength="5" placeholder="Numero di linea" aria-label={"Linea da non proporre più"} />
                {"\n            "}
                <Button variant="secondary" size="default" className="btn btn-tenue" type="button" data-azione="evita-aggiungi">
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
                <Input id="input-proxy" type="url" placeholder="Indirizzo del relay" aria-label="Indirizzo del relay HelloBus" />
                {"\n            "}
                <Button variant="secondary" size="default" className="btn btn-tenue" type="button" data-azione="salva-proxy">
                  {"Salva"}
                </Button>
                {"\n          "}
              </div>
              {"\n          "}
              <Button variant="link" size="sm" className="link-mini" type="button" data-azione="azzera-proxy">
                {"Usa il relay predefinito"}
              </Button>
              {"\n        "}
            </div>
            {"\n      "}
          </details>
          {"\n      "}
          <Button variant="ghost" size="lg" className="voce-menu" id="menu-errori" hidden={!shell.menu.errori.visibile}>
            <Icona nome="triangle-alert" dim="20" />
            <span className="spazio">Log errori</span>
            <span className="nota" id="menu-errori-conteggio">{shell.menu.errori.conteggio}</span>
          </Button>
          <div className="log-errori" id="log-errori" hidden={!shell.logErrori} />
          {"\n    "}
        </div>
        {"\n  "}
      </div>
      {"\n"}
    </div>
  );
}

function Cerca({ shell }) {
  const cerca = shell.cerca;
  return (
    <div className="cerca" id="cerca" hidden={!cerca.aperta} role="dialog" aria-modal="true" aria-label="Cerca fermata, luogo o indirizzo">
      {"\n  "}
      <div className="cerca-campi">
        {"\n    "}
        <div className="cerca-campo">
          {"\n      "}
          <span className="cerca-pallino rosso" aria-hidden="true" />
          {"\n      "}
          <Input id="cerca-partenza" type="text" placeholder="Da dove parti?" autoComplete="off" enterKeyHint="search" aria-label="Partenza" />
          {"\n    "}
        </div>
        {"\n    "}
        <div className="cerca-scambia-riga">
          {"\n      "}
          <Button variant="ghost" size="icon" className="icona cerca-scambia" type="button" id="cerca-scambia" aria-label="Scambia partenza e destinazione">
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
          <Input id="cerca-input" type="text" placeholder="Dove vai?" autoComplete="off" enterKeyHint="search" aria-label="Destinazione" />
          {"\n      "}
          <Button variant="ghost" size="icon" className="icona cerca-pulisci-campo" id="cerca-pulisci" aria-label="Cancella il testo" hidden={!cerca.pulisci}>
            <Icona nome="x" dim="18" />
          </Button>
          <Button variant="ghost" size="icon" className={'icona' + (cerca.ascolto ? ' in-ascolto' : '')} id="cerca-voce" aria-label="Cerca a voce" hidden={!cerca.voce}>
            {"\n        "}
            <Icona nome="mic" dim="20" />
            {"\n      "}
          </Button>
          {"\n    "}
        </div>
        {"\n    "}
        <Button variant="ghost" size="icon" className="icona cerca-chiudi" id="cerca-indietro" aria-label="Chiudi la ricerca">
          {"\n      "}
          <Icona nome="x" dim="20" />
          {"\n    "}
        </Button>
        {"\n  "}
      </div>
      {"\n  "}
      <div className="cerca-preferiti" id="cerca-preferiti" role="group" aria-label="Scorciatoie di ricerca" hidden={!cerca.preferiti}>
        {"\n    "}
        <Button variant="ghost" size="default" type="button" data-cerca-pref="casa">
          {"\n      "}
          <Icona nome="house" dim="17" />
          {"\n      Casa\n    "}
        </Button>
        {"\n    "}
        <Button variant="ghost" size="default" type="button" data-cerca-pref="lavoro">
          {"\n      "}
          <Icona nome="briefcase" dim="17" />
          {"\n      Lavoro\n    "}
        </Button>
        {"\n  "}
      </div>
      {"\n  "}
      <div className="cerca-area-riga" id="cerca-area-riga" hidden={!cerca.area}>
        <Button variant="ghost" size="default" className={'cerca-area-btn' + (cerca.areaAttiva ? ' attiva' : '')} type="button" id="cerca-area" aria-pressed={cerca.areaAttiva ? 'true' : 'false'} aria-label={cerca.areaAria}>
          <Icona nome="locate-fixed" dim="16" />
          <span>{cerca.areaEtichetta}</span>
          {"\n    "}
        </Button>
        {"\n  "}
      </div>
      {"\n  "}
      <div className="cerca-lista" id="overlay-lista" role="listbox" aria-label="Fermate, luoghi e indirizzi suggeriti" aria-live="polite" aria-busy={cerca.caricamento ? 'true' : 'false'} />
      {"\n"}
    </div>
  );
}

function PropostaPush({ shell }) {
  const proposta = shell.propostaPush;
  return (
    <div className="proposta-push" id="proposta-push" role="dialog" aria-labelledby="proposta-push-testo" hidden={!proposta}>
      <p id="proposta-push-testo">{proposta ? proposta.testo : ''}</p>
      <div className="proposta-azioni">
        <Button variant="ghost" size="default" className="proposta-ok" type="button" id="proposta-push-ok" onClick={() => eseguiAzione('proposta-push-ok')}>
          {proposta && proposta.okTesto ? proposta.okTesto : 'Attiva'}
        </Button>
        <Button variant="ghost" size="default" className="proposta-no" type="button" id="proposta-push-no" onClick={() => eseguiAzione('proposta-push-no')}>
          {proposta && proposta.noTesto ? proposta.noTesto : 'Non ora'}
        </Button>
      </div>
    </div>
  );
}

function AvvisoVisivo({ shell }) {
  const avviso = shell.avvisoVisivo;
  return (
    <div className="avviso-visivo" id="avviso-visivo" hidden={!avviso} data-tipo={avviso ? avviso.tipo : undefined} role="alertdialog" aria-modal="true" aria-labelledby="avviso-visivo-titolo" aria-describedby="avviso-visivo-testo">
      <div className="avviso-visivo-box">
        <span className="avviso-visivo-ico" id="avviso-visivo-ico" aria-hidden="true">
          {avviso ? <Icona nome={avviso.icona} dim={28} /> : null}
        </span>
        <span className="avviso-visivo-occhiello">AVVISO DI VIAGGIO</span>
        <h2 className="avviso-visivo-titolo" id="avviso-visivo-titolo">{avviso ? avviso.titolo : ''}</h2>
        <p className="avviso-visivo-testo" id="avviso-visivo-testo">{avviso ? avviso.testo : ''}</p>
        <p className="avviso-visivo-nota" id="avviso-visivo-nota">{avviso ? avviso.nota : ''}</p>
        <Button variant="ghost" size="default" className="avviso-visivo-ok" type="button" id="avviso-visivo-ok" onClick={() => eseguiAzione('avviso-ok')}>Ho capito</Button>
      </div>
    </div>
  );
}

function FeedbackAvviso({ shell }) {
  const feedback = shell.feedbackAvviso;
  return (
    <div className="feedback-avviso" id="feedback-avviso" hidden={!feedback} role="region" aria-live="polite" aria-label={"Qualità dell'avviso"}>
      <p id="feedback-avviso-testo">{feedback ? feedback.testo : 'Era corretto?'}</p>
      {"\n  "}
      <div className="feedback-avviso-azioni">
        {"\n    "}
        <Button variant="secondary" size="default" className="btn btn-tenue" type="button" id="feedback-avviso-si">
          {"Sì, corretto"}
        </Button>
        {"\n    "}
        <Button variant="secondary" size="default" className="btn btn-tenue" type="button" id="feedback-avviso-no">
          {"No, sbagliato"}
        </Button>
        {"\n    "}
        <Button variant="ghost" size="icon" className="icona" type="button" id="feedback-avviso-chiudi" aria-label="Chiudi">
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

function InvitoAvvisi({ shell }) {
  return (
    <div className="invito-avvisi" id="invito-avvisi" hidden={!shell.invitoAvvisi} role="region" aria-label="Attiva gli avvisi di viaggio">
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
        <Button variant="default" size="default" className="btn btn-primario" type="button" id="invito-avvisi-attiva">
          {"Attiva e prova"}
        </Button>
        {"\n    "}
        <Button variant="secondary" size="default" className="btn btn-tenue" type="button" id="invito-avvisi-dopo">
          {"Non ora"}
        </Button>
        {"\n    "}
        <Button variant="ghost" size="icon" className="icona" type="button" id="invito-avvisi-chiudi" aria-label="Chiudi">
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
  const stato = useStatoInterfaccia();
  const shell = stato.shell;
  React.useEffect(() => {
    const classi = document.body.classList;
    const b = shell.bodyClassi;
    classi.toggle('app-entrata', !!b.appEntrata);
    classi.toggle('in-navigazione', !!b.inNavigazione);
    classi.toggle('contesto-fermata', !!b.contestoFermata);
    classi.toggle('pannello-alto', !!b.pannelloAlto);
    classi.toggle('pannello-animato', !!b.pannelloAnimato);
  }, [shell.bodyClassi]);
  React.useEffect(() => {
    const radice = document.documentElement;
    const a = shell.aspetto;
    radice.setAttribute('data-tema', a.tema);
    radice.setAttribute('data-testo', a.testo);
    radice.setAttribute('data-contrasto', a.contrasto);
    radice.setAttribute('data-font', a.font);
    radice.setAttribute('data-semplice', a.semplice);
    const f = a.funzioni;
    radice.setAttribute('data-funzione-notizie', f.notizie);
    radice.setAttribute('data-funzione-deviazioni', f.deviazioni);
    radice.setAttribute('data-funzione-servizi-speciali', f.serviziSpeciali);
    radice.setAttribute('data-funzione-zone', f.zone);
    radice.setAttribute('data-funzione-meteo', f.meteo);
    radice.setAttribute('data-funzione-voce', f.voce);
    radice.setAttribute('data-funzione-accessibilita', f.accessibilita);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', a.tema === 'scuro' ? '#121212' : '#FFFFFF');
  }, [shell.aspetto]);
  React.useEffect(() => {
    if (shell.hSheet == null) return;
    document.documentElement.style.setProperty('--h-sheet', shell.hSheet);
  }, [shell.hSheet]);
  /* Con un dialogo modale aperto il resto della pagina diventa inerte: il
     Tab e i clic non arrivano più ai controlli sotto. I veli restano attivi
     perché servono a chiudere il dialogo con un tocco. */
  React.useEffect(() => {
    const figli = Array.from(document.body.children);
    let attivo = null;
    if (shell.avvisoVisivo) attivo = document.getElementById('avviso-visivo');
    else if (shell.onboarding.aperta) attivo = document.getElementById('onboarding');
    else if (shell.admin) attivo = document.getElementById('admin');
    else if (shell.quando.aperta) attivo = document.getElementById('quando-modale');
    else if (shell.mezzoScheda) attivo = document.getElementById('mezzo-scheda');
    else if (stato.pannelli.some((pannello) => pannello.visibile)) {
      const visibili = stato.pannelli.filter((pannello) => pannello.visibile)
        .map((pannello) => document.getElementById(pannello.id)).filter(Boolean);
      attivo = visibili[visibili.length - 1] || null;
    } else if (stato.impostazioniAperte) attivo = document.getElementById('impostazioni');
    else if (shell.cerca.aperta) attivo = document.getElementById('cerca');
    else if (stato.menuAperto) attivo = document.getElementById('drawer');
    if (!attivo) return undefined;
    let esente = attivo;
    while (esente.parentElement && esente.parentElement !== document.body) esente = esente.parentElement;
    const inertiti = [];
    figli.forEach((el) => {
      if (el === esente || el.id === 'drawer') return;
      if (el.classList.contains('velo')) return;
      if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || el.tagName === 'LINK') return;
      if (!el.inert) { el.inert = true; inertiti.push(el); }
    });
    return () => { inertiti.forEach((el) => { el.inert = false; }); };
  }, [stato.menuAperto, stato.impostazioniAperte, stato.pannelli, shell.avvisoVisivo, shell.onboarding.aperta, shell.quando.aperta, shell.mezzoScheda, shell.admin, shell.cerca.aperta]);
  return (
    <>
      <Splash shell={shell} />
      <Mappa shell={shell} />
      <AvvisoMappa shell={shell} />
      <AttesaMappa shell={shell} />
      <BarraSuperiore menuAperto={stato.menuAperto} shell={shell} />
      <StrumentiMappa shell={shell} />
      <ScalaMappa shell={shell} />
      <MiniFermata shell={shell} />
      <Pannello shell={shell} />
      <SelettoreQuando shell={shell} />
      <SchedaMezzo shell={shell} />
      <Navigazione shell={shell} />
      <NavigazioneFondo shell={shell} />
      <NavigazioneReroute shell={shell} />
      <SeguiBus shell={shell} />
      <Onboarding shell={shell} />
      <MenuLaterale aperto={stato.menuAperto} shell={shell} />
      <Impostazioni aperta={stato.impostazioniAperte} shell={shell} />
      <Admin shell={shell} />
      <Cerca shell={shell} />
      <PropostaPush shell={shell} />
      <AvvisoVisivo shell={shell} />
      <FeedbackAvviso shell={shell} />
      <InvitoAvvisi shell={shell} />
    </>
  );
}

export { Shell };
