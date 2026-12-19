import * as React from 'react';
import { Bell, Bus, Database, LayoutDashboard, LogOut, RefreshCw, Settings } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Esito, Nota } from './ui.jsx';
import {
  WORKER, LIMITE_GIRI, SCHEDE, INTERVALLO_AUTO,
  chiama, messaggio, password, salvaPassword, schedaDaIndirizzo,
  dataOra, oraBreve, plurale,
  configVuota, configDaServer, normalizzaConfig,
  servizioDaModifica, serviziNormalizzati, serviziValidi, nuovoServizio, problemiQuadro
} from './lib';
import { Panoramica } from './Panoramica.jsx';
import { Configurazione } from './Configurazione.jsx';
import { Servizi } from './Servizi.jsx';
import { Notifica } from './Notifica.jsx';
import { Dati } from './Dati.jsx';

const VOCI = [
  { id: 'panoramica', etichetta: 'Panoramica', Icona: LayoutDashboard },
  { id: 'config', etichetta: 'Configurazione', Icona: Settings },
  { id: 'servizi', etichetta: 'Servizi speciali', Icona: Bus },
  { id: 'notifica', etichetta: 'Notifica a tutti', Icona: Bell },
  { id: 'dati', etichetta: 'Dati e sistema', Icona: Database }
];

const ESITO_VUOTO = { testo: '', errore: false };

export default function AdminApp() {
  const [loggato, setLoggato] = React.useState(false);
  const [scheda, setScheda] = React.useState(() => schedaDaIndirizzo());
  const [quadro, setQuadro] = React.useState(null);
  const [esiti, setEsiti] = React.useState({
    accesso: ESITO_VUOTO,
    stato: ESITO_VUOTO,
    config: ESITO_VUOTO,
    servizi: ESITO_VUOTO,
    notifica: ESITO_VUOTO
  });
  const [accesso, setAccesso] = React.useState({ valore: '', mostra: false, controllo: false });
  const [caricandoTutto, setCaricandoTutto] = React.useState(false);
  const [config, setConfig] = React.useState(configVuota);
  const [configOriginale, setConfigOriginale] = React.useState(null);
  const [salvandoConfig, setSalvandoConfig] = React.useState(false);
  const [servizi, setServizi] = React.useState([]);
  const [serviziOriginale, setServiziOriginale] = React.useState(null);
  const [serviziOrigine, setServiziOrigine] = React.useState('Caricamento…');
  const [filtroServizi, setFiltroServizi] = React.useState('');
  const [salvandoServizi, setSalvandoServizi] = React.useState(false);
  const [notifica, setNotifica] = React.useState({ titolo: '', testo: '', fermata: '', linea: '' });
  const [inviandoNotifica, setInviandoNotifica] = React.useState(false);
  const [notifiche, setNotifiche] = React.useState(null);

  const sessione = React.useRef(0);
  const inCorso = React.useRef({ quadro: null, config: null, servizi: null });
  const seqNotifiche = React.useRef(0);

  const configModificata = configOriginale !== null &&
    JSON.stringify(normalizzaConfig(config)) !== configOriginale;
  const serviziModificati = serviziOriginale !== null &&
    JSON.stringify(serviziNormalizzati(servizi)) !== serviziOriginale;
  const problemi = problemiQuadro(quadro);

  const haUrgenti = problemi.some((voce) => voce.livello === 'urgente');
  const haAttenzione = problemi.some((voce) => voce.livello === 'attenzione');
  const statoGeneraleTesto = !quadro
    ? 'Caricamento…'
    : haUrgenti
      ? 'Da controllare'
      : haAttenzione
        ? 'Attenzione'
        : 'Tutto ok';
  const varianteStatoGenerale = !quadro ? 'ok' : haUrgenti ? 'urgente' : haAttenzione ? 'attenzione' : 'ok';

  const setEsito = (chiave, testo, errore) => {
    setEsiti((precedente) => ({
      ...precedente,
      [chiave]: { testo: testo || '', errore: !!errore }
    }));
  };

  function blocca(testo) {
    salvaPassword('');
    sessione.current += 1;
    inCorso.current = { quadro: null, config: null, servizi: null };
    seqNotifiche.current += 1;
    setLoggato(false);
    setQuadro(null);
    setConfig(configVuota());
    setConfigOriginale(null);
    setSalvandoConfig(false);
    setServizi([]);
    setServiziOriginale(null);
    setServiziOrigine('Caricamento…');
    setFiltroServizi('');
    setSalvandoServizi(false);
    setNotifica({ titolo: '', testo: '', fermata: '', linea: '' });
    setInviandoNotifica(false);
    setNotifiche(null);
    setCaricandoTutto(false);
    setAccesso({ valore: '', mostra: false, controllo: false });
    setEsiti({
      accesso: { testo: testo || '', errore: false },
      stato: ESITO_VUOTO,
      config: ESITO_VUOTO,
      servizi: ESITO_VUOTO,
      notifica: ESITO_VUOTO
    });
  }

  function segnaScheda(nome) {
    setScheda(nome);
    if (location.hash !== '#' + nome) {
      try { history.replaceState(null, '', '#' + nome); } catch (errore) { /* file locale */ }
    }
  }

  function mostraScheda(nome, carica) {
    if (SCHEDE.indexOf(nome) === -1) nome = 'panoramica';
    segnaScheda(nome);
    if (carica) {
      if (nome === 'panoramica' || nome === 'dati') caricaQuadro();
      if (nome === 'config' && !configModificata && configOriginale === null) caricaConfig();
      if (nome === 'servizi' && !serviziModificati && serviziOriginale === null) caricaServizi();
      if (nome === 'notifica') caricaNotifiche();
    }
  }

  function vaiA(nome) {
    mostraScheda(nome, true);
    window.setTimeout(() => {
      const tab = document.getElementById('tab-' + nome);
      if (tab) tab.focus();
    }, 0);
  }

  function apri() {
    sessione.current += 1;
    setLoggato(true);
    const nome = schedaDaIndirizzo();
    segnaScheda(nome);
    caricaTutto();
  }

  async function caricaTutto() {
    setCaricandoTutto(true);
    try {
      await Promise.all([caricaQuadro(), caricaConfig(), caricaServizi(), caricaNotifiche()]);
    } finally {
      setCaricandoTutto(false);
    }
  }

  async function caricaQuadro() {
    if (inCorso.current.quadro) return;
    const token = {};
    inCorso.current.quadro = token;
    const mio = sessione.current;
    try {
      const r = await chiama('/admin/quadro', { timeout: 30000 });
      if (mio !== sessione.current) return;
      if (r.stato === 401) { blocca('Password non più valida: rientra.'); return; }
      if (r.stato !== 200 || !r.dati) {
        setEsito('stato', messaggio(r.stato), true);
        return;
      }
      setQuadro(r.dati);
      setEsito('stato', '');
    } finally {
      if (inCorso.current.quadro === token) inCorso.current.quadro = null;
    }
  }

  async function caricaConfig() {
    if (inCorso.current.config) return;
    const token = {};
    inCorso.current.config = token;
    const mio = sessione.current;
    try {
      const r = await chiama('/admin/config');
      if (mio !== sessione.current) return;
      if (r.stato === 401) { blocca('Password non più valida: rientra.'); return; }
      if (r.stato !== 200 || !r.dati) {
        setEsito('config', messaggio(r.stato), true);
        return;
      }
      const c = configDaServer(r.dati.config || r.dati);
      setConfig(c);
      setConfigOriginale(JSON.stringify(normalizzaConfig(c)));
      setEsito('config', '');
    } finally {
      if (inCorso.current.config === token) inCorso.current.config = null;
    }
  }

  async function caricaServizi() {
    if (inCorso.current.servizi) return;
    const token = {};
    inCorso.current.servizi = token;
    const mio = sessione.current;
    try {
      const r = await chiama('/admin/servizi');
      if (mio !== sessione.current) return;
      if (r.stato === 401) { blocca('Password non più valida: rientra.'); return; }
      if (r.stato !== 200 || !r.dati) {
        setServiziOrigine(messaggio(r.stato));
        return;
      }
      const elenco = Array.isArray(r.dati.servizi) ? r.dati.servizi : [];
      const modificabili = elenco.map(servizioDaModifica);
      setServizi(modificabili);
      setServiziOrigine(
        (r.dati.origine === 'admin'
          ? 'Salvati da questa pagina' + (r.dati.aggiornato ? ' il ' + dataOra(r.dati.aggiornato) : '')
          : 'File incluso nell\'app: il primo salvataggio crea la copia modificabile') +
        ' · ' + elenco.length + ' ' + plurale(elenco.length, 'servizio', 'servizi')
      );
      setServiziOriginale(JSON.stringify(serviziNormalizzati(modificabili)));
      setEsito('servizi', '');
    } finally {
      if (inCorso.current.servizi === token) inCorso.current.servizi = null;
    }
  }

  async function caricaNotifiche() {
    const seq = ++seqNotifiche.current;
    const mio = sessione.current;
    const r = await chiama('/admin/notifiche');
    if (mio !== sessione.current || seq !== seqNotifiche.current) return;
    if (r.stato === 401) { blocca('Password non più valida: rientra.'); return; }
    if (r.stato !== 200 || !r.dati) return;
    setNotifiche(Array.isArray(r.dati.notifiche) ? r.dati.notifiche : []);
  }

  async function entra(evento) {
    evento.preventDefault();
    const valore = accesso.valore.trim();
    if (!valore) return;
    setAccesso((precedente) => ({ ...precedente, controllo: true }));
    setEsito('accesso', 'Controllo…');
    const r = await chiama('/admin/login', { metodo: 'POST', corpo: { password: valore }, password: '' });
    setAccesso((precedente) => ({ ...precedente, controllo: false }));
    if (r.stato !== 200) {
      setEsito('accesso', messaggio(r.stato), true);
      return;
    }
    salvaPassword(valore);
    setEsito('accesso', '');
    apri();
  }

  function aggiornaTutto() {
    if ((configModificata || serviziModificati) &&
        !window.confirm('Ci sono modifiche non salvate. Ricaricare i dati e perderle?')) return;
    caricaTutto();
  }

  async function salvaConfig() {
    const payload = normalizzaConfig(config);
    if (payload.banner.attivo && !payload.banner.testo) {
      setEsito('config', 'Scrivi il testo del messaggio globale.', true);
      return;
    }
    if (payload.manutenzione.attiva && !payload.manutenzione.testo) {
      setEsito('config', 'Scrivi il testo della manutenzione.', true);
      return;
    }
    setSalvandoConfig(true);
    setEsito('config', 'Salvo…');
    const mio = sessione.current;
    try {
      const r = await chiama('/admin/config', { metodo: 'PUT', corpo: { config: payload } });
      if (mio !== sessione.current) return;
      if (r.stato === 401) { blocca('Password non più valida: rientra.'); return; }
      if (r.stato !== 200) {
        setEsito('config', messaggio(r.stato), true);
        return;
      }
      const nuova = configDaServer(r.dati && r.dati.config ? r.dati.config : payload);
      setConfig(nuova);
      setConfigOriginale(JSON.stringify(normalizzaConfig(nuova)));
      setEsito('config', 'Salvato. L\'app lo applica alla prossima apertura.');
      caricaQuadro();
    } finally {
      setSalvandoConfig(false);
    }
  }

  function annullaConfig() {
    if (configModificata && !window.confirm('Annullare le modifiche non salvate?')) return;
    if (configOriginale !== null) {
      try {
        setConfig(JSON.parse(configOriginale));
      } catch (errore) {
        setConfig(configVuota());
      }
    } else {
      const vuota = configVuota();
      setConfig(vuota);
      setConfigOriginale(JSON.stringify(normalizzaConfig(vuota)));
    }
    setEsito('config', '');
  }

  async function salvaServizi() {
    const payload = serviziNormalizzati(servizi);
    if (!serviziValidi(payload)) {
      setEsito('servizi', 'Controlla ID univoci, date MM-GG, corse MM-GGTHH:MM e coordinate della fermata.', true);
      return;
    }
    setSalvandoServizi(true);
    setEsito('servizi', 'Salvo…');
    const mio = sessione.current;
    try {
      const r = await chiama('/admin/servizi', { metodo: 'PUT', corpo: { servizi: payload } });
      if (mio !== sessione.current) return;
      if (r.stato === 401) { blocca('Password non più valida: rientra.'); return; }
      if (r.stato !== 200) {
        setEsito('servizi', messaggio(r.stato), true);
        return;
      }
      setServiziOriginale(JSON.stringify(payload));
      setEsito('servizi', 'Salvato. L\'app lo usa alla prossima apertura.');
      caricaQuadro();
    } finally {
      setSalvandoServizi(false);
    }
  }

  function ricaricaServizi() {
    if (serviziModificati && !window.confirm('Ci sono modifiche non salvate. Ricaricare i servizi e perderle?')) return;
    caricaServizi();
  }

  function aggiungiServizio() {
    setServizi((precedente) => [...precedente, nuovoServizio(precedente)]);
  }

  function inviaDalModulo(evento) {
    evento.preventDefault();
    const titolo = notifica.titolo.trim();
    if (!titolo) return;
    if (quadro && quadro.sistema && !quadro.sistema.vapid) {
      setEsito('notifica', 'Le notifiche push non sono configurate: manca la chiave VAPID.', true);
      return;
    }
    if (!window.confirm('Inviare la notifica a tutti gli iscritti? Non si può annullare.')) return;
    inviaNotifica({
      titolo,
      corpo: notifica.testo.trim(),
      fermata: notifica.fermata.trim(),
      linea: notifica.linea.trim()
    });
  }

  async function inviaNotifica(corpo) {
    setInviandoNotifica(true);
    const tag = 'admin-' + Date.now();
    const mio = sessione.current;
    let inviati = 0;
    let falliti = 0;
    let rimossi = 0;
    let cursore = null;
    let giri = 0;
    try {
      do {
        const richiesta = Object.assign({ tag: tag }, corpo);
        if (cursore) richiesta.cursore = cursore;
        const r = await chiama('/admin/notifica', { metodo: 'POST', corpo: richiesta });
        if (mio !== sessione.current) return;
        if (r.stato === 401) { blocca('Password non più valida: rientra.'); return; }
        if (r.stato !== 200 || !r.dati) {
          setEsito('notifica', messaggio(r.stato), true);
          return;
        }
        inviati += r.dati.inviati || 0;
        falliti += r.dati.falliti || 0;
        rimossi += r.dati.rimossi || 0;
        cursore = r.dati.cursore || null;
        giri += 1;
        setEsito('notifica', 'Inviati ' + inviati + '…');
      } while (cursore && giri < LIMITE_GIRI);
      setEsito('notifica',
        'Fatto: ' + inviati + ' inviate, ' + falliti + ' fallite' +
        (rimossi ? ', ' + rimossi + ' iscrizioni scadute rimosse' : '') + '.' +
        (cursore ? ' Restano altri iscritti: premi di nuovo per continuare.' : ''));
      setNotifica({ titolo: '', testo: '', fermata: '', linea: '' });
      await chiama('/admin/notifiche', {
        metodo: 'POST',
        corpo: {
          titolo: corpo.titolo,
          corpo: corpo.corpo,
          fermata: corpo.fermata,
          linea: corpo.linea,
          inviati,
          falliti,
          rimossi,
          tag
        }
      });
      if (mio !== sessione.current) return;
      caricaNotifiche();
      caricaQuadro();
    } finally {
      setInviandoNotifica(false);
    }
  }

  async function svuotaStorico() {
    if (!window.confirm('Svuotare lo storico delle notifiche? I telefoni non cambiano.')) return;
    const mio = sessione.current;
    const r = await chiama('/admin/notifiche', { metodo: 'DELETE' });
    if (mio !== sessione.current) return;
    if (r.stato === 401) { blocca('Password non più valida: rientra.'); return; }
    if (r.stato !== 200) {
      setEsito('notifica', messaggio(r.stato), true);
      return;
    }
    setNotifiche([]);
    setEsito('notifica', 'Storico svuotato.');
  }

  // Riapertura della scheda: la password c'è ancora, ma va verificata.
  React.useEffect(() => {
    if (!password()) return;
    let attivo = true;
    (async () => {
      const r = await chiama('/admin/stato');
      if (!attivo) return;
      if (r.stato === 200) apri();
      else if (r.stato === 401) blocca('La password non è più valida: rientra.');
      else if (r.stato === 0) setEsito('accesso', messaggio(0), true);
    })();
    return () => { attivo = false; };
  }, []);

  // La panoramica si ricontrolla da sola ogni 5 minuti, solo se la scheda è visibile.
  React.useEffect(() => {
    if (!loggato || scheda !== 'panoramica') return undefined;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') caricaQuadro();
    }, INTERVALLO_AUTO);
    return () => window.clearInterval(timer);
  }, [loggato, scheda]);

  return (
    <>
      <header className="barra-superiore sticky top-0 z-30 border-b bg-card text-card-foreground">
        <div className="mx-auto flex max-w-[1220px] flex-wrap items-center justify-between gap-4 px-5 py-2.5">
          <div className="marchio flex min-w-0 items-center gap-3">
            <a
              className="marchio-logo grid size-10 shrink-0 place-items-center rounded-md bg-primary text-sm font-extrabold tracking-wide text-primary-foreground no-underline"
              href="./"
              aria-label="Torna all'app"
            >
              MB
            </a>
            <div className="min-w-0">
              <a className="marchio-app inline-flex min-h-6 items-center text-xs font-semibold text-muted-foreground no-underline hover:text-foreground" href="./">
                Muovi Bologna
              </a>
              <h1 className="mt-0.5 text-[19px] font-semibold leading-tight tracking-tight">Centro di controllo</h1>
            </div>
          </div>
          <div id="barra-azioni" hidden={!loggato} className="barra-azioni flex flex-wrap items-center justify-end gap-2">
            <Badge
              id="stato-generale"
              role="status"
              variant={varianteStatoGenerale}
              className="min-h-[30px] px-2.5 text-xs"
            >
              <span className="inline-block size-1.5 rounded-full bg-current" aria-hidden="true" />
              {statoGeneraleTesto}
            </Badge>
            <span id="ultimo-aggiornamento" className="ultimo-aggiornamento whitespace-nowrap text-[11.5px] text-muted-foreground">
              {quadro && quadro.generato ? 'Controllato alle ' + oraBreve(quadro.generato) : 'Mai aggiornato'}
            </span>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              id="aggiorna-tutto"
              disabled={caricandoTutto}
              onClick={aggiornaTutto}
            >
              <RefreshCw className="size-3.5" aria-hidden="true" />
              {caricandoTutto ? 'Aggiorno…' : 'Aggiorna tutto'}
            </Button>
            <Button type="button" variant="secondary" size="sm" id="esci" onClick={() => blocca('Sei uscito.')}>
              <LogOut className="size-3.5" aria-hidden="true" />
              Esci
            </Button>
          </div>
        </div>
      </header>

      <main className="contenitore mx-auto w-full max-w-[1220px] px-5 pb-12 pt-[22px]">
        <section
          id="accesso"
          hidden={loggato}
          className="accesso mx-auto mt-[7vh] w-full max-w-[440px] rounded-xl border bg-card p-6 text-card-foreground shadow-xs"
        >
          <div className="accesso-marchio mb-4 grid size-11 place-items-center rounded-md bg-primary text-[15px] font-extrabold text-primary-foreground">
            MB
          </div>
          <p className="occhiello mb-1 text-[11px] font-bold uppercase tracking-[0.11em] text-rosso">Area riservata</p>
          <h2 className="text-2xl font-semibold tracking-tight">Centro di controllo</h2>
          <p className="nota mt-2 border-l-[3px] border-border pl-3 text-[13px] text-muted-foreground">
            Qui puoi seguire il servizio, configurare l'app e inviare notifiche. La password è controllata dal Worker e non è scritta in questa pagina.
          </p>
          <form id="form-accesso" autoComplete="on" onSubmit={entra} className="mt-4">
            <Label htmlFor="password" className="mb-1.5">Password</Label>
            <div className="campo-password flex items-stretch gap-2">
              <Input
                id="password"
                name="password"
                type={accesso.mostra ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={accesso.valore}
                onChange={(evento) => setAccesso((precedente) => ({ ...precedente, valore: evento.target.value }))}
                className="flex-1"
              />
              <Button
                type="button"
                variant="secondary"
                id="mostra-password"
                aria-pressed={accesso.mostra ? 'true' : 'false'}
                onClick={() => setAccesso((precedente) => ({ ...precedente, mostra: !precedente.mostra }))}
                className="shrink-0"
              >
                {accesso.mostra ? 'Nascondi' : 'Mostra'}
              </Button>
            </div>
            <Nota>La password resta solo in questa scheda del browser. Alla chiusura sparisce.</Nota>
            <p className="mt-3.5">
              <Button type="submit" id="entra" disabled={accesso.controllo}>Entra</Button>
            </p>
          </form>
          <Esito id="esito-accesso" esito={esiti.accesso} className="mt-3" />
        </section>

        {loggato ? (
          <div id="pannello">
            <Tabs value={scheda} onValueChange={(valore) => mostraScheda(valore, true)} orientation="vertical">
              <div className="guscio grid items-start gap-[22px] md:grid-cols-[205px_minmax(0,1fr)]">
                <aside className="laterale min-w-0 md:sticky md:top-[74px]">
                  <p className="etichetta-laterale mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Sezioni
                  </p>
                  <TabsList
                    aria-label="Sezioni"
                    className="tabs flex h-auto w-full flex-col items-stretch gap-1 rounded-xl bg-muted p-1.5 max-md:grid max-md:grid-cols-2"
                  >
                    {VOCI.map(({ id, etichetta, Icona }) => (
                      <TabsTrigger
                        key={id}
                        id={'tab-' + id}
                        data-scheda={id}
                        aria-controls={'scheda-' + id}
                        value={id}
                        className="h-auto w-full justify-start gap-2 rounded-md px-2.5 py-2 text-left text-[13.5px] font-semibold data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-xs"
                      >
                        <Icona className="size-4" aria-hidden="true" />
                        {etichetta}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  <div className="laterale-piede mt-4 hidden border-t pt-3 md:block">
                    <span className="block text-[11px] text-muted-foreground">Accesso rapido</span>
                    <a href="./" target="_blank" rel="noopener" className="inline-flex min-h-8 items-center text-[12.5px] font-medium text-rosso">
                      Apri l'app ↗
                    </a>
                  </div>
                </aside>

                <div className="contenuto min-w-0">
                  <TabsContent value="panoramica" id="scheda-panoramica" aria-labelledby="tab-panoramica" className="mt-0">
                    <Panoramica
                      quadro={quadro}
                      problemi={problemi}
                      notifiche={notifiche}
                      onVai={vaiA}
                      esitoStato={esiti.stato}
                    />
                  </TabsContent>
                  <TabsContent value="config" id="scheda-config" aria-labelledby="tab-config" className="mt-0">
                    <Configurazione
                      config={config}
                      setConfig={setConfig}
                      modificata={configModificata}
                      salvando={salvandoConfig}
                      esito={esiti.config}
                      onSalva={salvaConfig}
                      onAnnulla={annullaConfig}
                    />
                  </TabsContent>
                  <TabsContent value="servizi" id="scheda-servizi" aria-labelledby="tab-servizi" className="mt-0">
                    <Servizi
                      servizi={servizi}
                      setServizi={setServizi}
                      filtro={filtroServizi}
                      setFiltro={setFiltroServizi}
                      originale={serviziOriginale}
                      origine={serviziOrigine}
                      salvando={salvandoServizi}
                      esito={esiti.servizi}
                      onSalva={salvaServizi}
                      onRicarica={ricaricaServizi}
                      onAggiungi={aggiungiServizio}
                    />
                  </TabsContent>
                  <TabsContent value="notifica" id="scheda-notifica" aria-labelledby="tab-notifica" className="mt-0">
                    <Notifica
                      notifica={notifica}
                      setNotifica={setNotifica}
                      quadro={quadro}
                      notifiche={notifiche}
                      esito={esiti.notifica}
                      inviando={inviandoNotifica}
                      onInvia={inviaDalModulo}
                      onAggiorna={caricaNotifiche}
                      onSvuota={svuotaStorico}
                    />
                  </TabsContent>
                  <TabsContent value="dati" id="scheda-dati" aria-labelledby="tab-dati" className="mt-0">
                    <Dati quadro={quadro} />
                  </TabsContent>
                </div>
              </div>
            </Tabs>
          </div>
        ) : null}
      </main>
    </>
  );
}
