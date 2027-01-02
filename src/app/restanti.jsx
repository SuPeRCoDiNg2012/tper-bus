import * as React from 'react';
import { Icona, Pulsante, Select } from './base.jsx';
import { eseguiAzione } from './azioni.js';

/* Viste rimaste fuori dai primi blocchi: onboarding, info, log errori,
 * indicatori della mappa e del menu. Stessi ID, classi e testi dei test. */

export function MappaNonDisponibile() {
  return <p>Mappa non disponibile.</p>;
}

export function ZonaIndicatore({ fuori, nome, prezzo }) {
  if (fuori) return <>{nome}</>;
  return (
    <>
      <span className="zona-punto"></span>
      <span className="zona-nome">{nome}</span>
      {prezzo ? <span className="zona-prezzo">{prezzo}</span> : null}
    </>
  );
}

export function ZonaScheda({ titolo, nota }) {
  return (
    <div className="zona-scheda">
      <b>{titolo}</b>
      <span>{nota}</span>
    </div>
  );
}

export function PinUtente() {
  return (
    <div className="pin-utente" aria-hidden="true">
      <span className="pin-utente-alone"></span>
      <span className="pin-utente-punto"></span>
    </div>
  );
}

export function MenuPunto({ onScegli }) {
  return (
    <div className="punto-menu">
      <Pulsante data-punto="partenza" onClick={() => onScegli && onScegli('partenza')}>Imposta come partenza</Pulsante>
      <Pulsante data-punto="destinazione" onClick={() => onScegli && onScegli('destinazione')}>Imposta come destinazione</Pulsante>
    </div>
  );
}

export function MarkerPin({ ruolo, scuro, onApri }) {
  const scelta = ruolo === 'fermata';
  const etichetta = scelta
    ? 'Fermata selezionata'
    : (ruolo === 'partenza' ? 'Fermata di partenza' : 'Fermata di destinazione');
  return (
    <div
      className={'pin-mappa' + (scelta ? ' scelta' : '')}
      role={scelta ? 'img' : 'button'}
      aria-label={etichetta}
      onClick={(evento) => {
        evento.stopPropagation();
        if (onApri) onApri();
      }}
    >
      <Icona
        nome="map-pin-pieno"
        dim={34}
        fill={ruolo === 'destinazione' ? (scuro ? '#F3F3F3' : '#1A1A1A') : '#C1121F'}
        stroke="#fff"
        strokeWidth={1.3}
      />
    </div>
  );
}

export function MarkerInterruzione({ etichetta, onApri }) {
  return (
    <button type="button" className="marker-interruzione" aria-label={etichetta} onClick={onApri}>
      <Icona nome="triangle-alert" dim={16} />
    </button>
  );
}

export function MarkerCantiere({ id, etichetta, restrizione, onApri }) {
  return (
    <button
      type="button"
      className={'marker-cantiere' + (restrizione ? ' restrizione' : '')}
      data-cantiere={id || undefined}
      aria-label={etichetta}
      onClick={(evento) => {
        evento.preventDefault();
        evento.stopPropagation();
        if (onApri) onApri();
      }}
    >
      <Icona nome="triangle-alert" dim={15} />
    </button>
  );
}

export function CantiereScheda({ indirizzo, quartiere, stato, misura, descrizione, note, fine, fonteUrl }) {
  const link = /^https?:\/\//i.test(String(fonteUrl || '')) ? fonteUrl : '';
  const meta = [stato || 'In corso', quartiere, fine ? 'fino al ' + fine : ''].filter(Boolean).join(' · ');
  return (
    <div className="cantiere-scheda">
      <b>{indirizzo || 'Cantiere stradale'}</b>
      <span className="cantiere-scheda-meta">{meta}</span>
      <p className="cantiere-scheda-misura">
        {misura || 'Nessuna restrizione al traffico segnalata'}
      </p>
      {descrizione ? <p>{descrizione}</p> : null}
      {note ? <small>{note}</small> : null}
      {link ? (
        <a href={link} target="_blank" rel="noopener noreferrer">Fonte: Comune di Bologna</a>
      ) : null}
    </div>
  );
}

export function MarkerRivendita({ id, etichetta, onApri }) {
  return (
    <button
      type="button"
      className="marker-rivendita"
      data-rivendita={id || undefined}
      aria-label={etichetta}
      onClick={(evento) => {
        evento.preventDefault();
        evento.stopPropagation();
        if (onApri) onApri();
      }}
    >
      <Icona nome="credit-card" dim={15} />
    </button>
  );
}

export function RivenditaScheda({ nome, indirizzo, cap, comune, orari, chiusura, sosta, fonteUrl, stato, statoTesto }) {
  const link = /^https?:\/\//i.test(String(fonteUrl || '')) ? fonteUrl : '';
  const luogo = [indirizzo, [cap, comune].filter(Boolean).join(' ')].filter(Boolean).join(' · ');
  return (
    <div className="rivendita-scheda">
      <b>{nome || 'Rivendita TPER'}</b>
      {statoTesto ? <span className={'rivendita-scheda-stato ' + (stato || '')}>{statoTesto}</span> : null}
      {luogo ? <span className="rivendita-scheda-luogo">{luogo}</span> : null}
      <p className="rivendita-scheda-orari">
        {Array.isArray(orari) && orari.length ? 'Orari: ' + orari.join(' · ') : 'Orari non indicati'}
      </p>
      {chiusura ? <span className="rivendita-scheda-meta">{'Chiuso: ' + chiusura}</span> : null}
      {sosta ? <small>{'Vende anche titoli di sosta'}</small> : null}
      {link ? (
        <a href={link} target="_blank" rel="noopener noreferrer">Fonte: Comune di Bologna</a>
      ) : null}
    </div>
  );
}

export function MarkerPuntoMappa({ id, tipo, etichetta, onApri }) {
  const bici = tipo === 'bici';
  return (
    <button
      type="button"
      className={'marker-punto ' + (bici ? 'marker-bici' : 'marker-colonnina')}
      data-punto-mappa={id || undefined}
      aria-label={etichetta}
      title={etichetta}
      onClick={(evento) => {
        evento.preventDefault();
        evento.stopPropagation();
        if (onApri) onApri();
      }}
    >
      <Icona nome={bici ? 'bike' : 'zap'} dim={15} />
    </button>
  );
}

export function PuntoMobilitaScheda({ punto }) {
  if (!punto) return null;
  const link = /^https?:\/\//i.test(String(punto.fonteUrl || '')) ? punto.fonteUrl : '';
  const nome = String(punto.nome || '').trim();
  const titolo = nome || (punto.tipo === 'bici' ? 'Bici in condivisione' : 'Colonnina di ricarica');
  // Il titolo è già il nome: non si ripete tra i dettagli.
  const righe = (Array.isArray(punto.righe) ? punto.righe : []).filter((riga) => String(riga).trim() !== titolo);
  return (
    <div className="mobilita-scheda">
      <span className="mobilita-scheda-tipo">{punto.tipo === 'bici' ? 'Bici in condivisione' : 'Colonnina di ricarica'}</span>
      <b>{titolo}</b>
      {righe.map((riga, indice) => (
        <span key={indice} className={indice === 0 ? 'mobilita-scheda-principale' : 'mobilita-scheda-riga'}>{riga}</span>
      ))}
      {link ? (
        <a href={link} target="_blank" rel="noopener noreferrer">Fonte: OpenStreetMap</a>
      ) : null}
    </div>
  );
}

export function MarkerBusTutti({ linea, zoomBasso, colore, testoColore, onApri }) {
  return (
    <button
      type="button"
      className={'bus-punto-mappa' + (zoomBasso ? ' solo-punto' : '')}
      style={{ '--bus-colore': colore, '--bus-testo': testoColore }}
      aria-label={'Bus ' + linea + ' in tempo reale'}
      title={'Linea ' + linea}
      onClick={(evento) => {
        evento.preventDefault();
        evento.stopPropagation();
        if (onApri) onApri();
      }}
    >
      {linea}
    </button>
  );
}

export function MarkerBus({
  linea, quanti, direzione, live, gps, vecchio, colore, testoColore, lato, compatta, onApri
}) {
  const apri = (evento) => {
    evento.preventDefault();
    evento.stopPropagation();
    if (onApri) onApri();
  };
  const classi = 'bus-mappa' + (live ? '' : ' stimato') + (gps ? ' gps' : '') + (vecchio ? ' vecchio' : '');
  return (
    <div
      className={classi}
      role="button"
      tabIndex={0}
      aria-label={'Linea ' + linea + ', ' + quanti + ' minuti' + (direzione ? ', direzione ' + direzione : '')}
      style={{ '--bus-colore': colore, '--bus-testo': testoColore }}
      onClick={apri}
      onKeyDown={(evento) => { if (evento.key === 'Enter' || evento.key === ' ') apri(evento); }}
    >
      <span className={'bus-mappa-tag' + (compatta ? ' compatta' : '')} data-lato={lato || undefined}>
        {linea + ' · ' + quanti + ' min'}
        {direzione ? <span className="bus-mappa-dest">{'→ ' + direzione}</span> : null}
      </span>
      <span className="bus-mappa-punto"><Icona nome="bus-front" dim={18} /></span>
    </div>
  );
}

export function OpzioniFeriale({ opzioni }) {
  return (
    <>
      {opzioni.map((voce) => (
        <option key={voce.slot} value={voce.slot}>{voce.etichetta}</option>
      ))}
    </>
  );
}

export function RiepilogoPendolarismo({ voci }) {
  return (
    <>
      {voci.map((voce, indice) => (
        <span key={indice} className="pendolarismo-linea">
          <b>{voce.linea}</b> · {voce.n} corse · mediana{' '}
          {(voce.mediana >= 0 ? '+' : '−') + Math.abs(Math.round(voce.mediana / 60))} min
        </span>
      ))}
    </>
  );
}

export function NotaPannello({ testo }) {
  return <p className="menu-nota-notifiche">{testo}</p>;
}

export function BusNavMarker({ linea }) {
  return (
    <div className="bus-nav-marker">
      <span className="bus-nav-punto"></span>
      <b>{linea}</b>
    </div>
  );
}

export function InfoMenu({ aggiornato }) {
  return (
    <>
      <div><h3>Tempo reale</h3><p>Gli arrivi dei bus arrivano da HelloBus, il servizio TPER. LIVE = posizione reale del bus. ORARIO = orario programmato. Per i treni, dove la stazione è coperta, il ritardo arriva dal GTFS-RT nazionale Trenitalia pubblicato da BusOne; altrove resta l'orario programmato.</p></div>
      <div><h3>Dati</h3><p>Fermate, zone e linee: open data TPER / Regione Emilia-Romagna (CC BY 3.0 IT). Orari bus: GTFS TPER. Orari treni: GTFS Trenitalia via BusOne, uso non commerciale con attribuzione; PDF ufficiali SFMBO. Ritardi treni: ViaggiaTreno con ripiego GTFS-RT BusOne. Percorsi a piedi: Valhalla (OpenStreetMap) tramite FOSSGIS.</p>
      <p>Treni coperti: Bologna C.le, Imola, Bologna–Pianoro, la S1 Bologna–Porretta e la S2A Bologna–Vignola.</p>
      <p>{`Fermate aggiornate al ${aggiornato}. Prezzi indicativi: verifica su tper.it.`}</p>
      <a href="https://www.tper.it" target="_blank" rel="noopener">Apri tper.it</a></div>
      <div><h3>Privacy</h3><p>Nessun dato personale lascia il telefono: preferenze e percorsi recenti restano in localStorage, la posizione serve solo a trovare le fermate vicine e non viene salvata. Nessun tracciamento, nessuno cookie, nessuna statistica.</p>
      <p><a href="privacy.html">Informativa privacy</a> · <a href="termini.html">Termini</a> · <a href="cookie.html">Cookie</a> · <a href="note-legali.html">Note legali</a></p>
      <p><Pulsante className="link-mini" data-azione="cancella-dati">Cancella tutti i dati</Pulsante></p></div>
      <div>
        <h3>Fonti e operatori</h3>
        <div className="fonti-loghi" id="fonti-loghi">
          <span className="fonte-logo"><img src="./icons/loghi/comune-bologna.webp" alt="" width="40" height="24" /><span>Comune di Bologna</span></span>
          <span className="fonte-logo"><img src="./icons/loghi/citta-metropolitana-bologna.svg" alt="" width="40" height="24" /><span>Città metropolitana di Bologna</span></span>
          <span className="fonte-logo"><img src="./icons/loghi/tper.svg" alt="" width="40" height="24" /><span>TPER</span></span>
          <span className="fonte-logo"><img src="./icons/loghi/trenitalia-tper.svg" alt="" width="40" height="24" /><span>Trenitalia TPER</span></span>
          <span className="fonte-logo"><img src="./icons/loghi/trenitalia.svg" alt="" width="40" height="24" /><span>Trenitalia</span></span>
          <span className="fonte-logo"><img src="./icons/loghi/fs.webp" alt="" width="40" height="24" /><span>FS Italiane</span></span>
          <span className="fonte-logo"><img src="./icons/loghi/marconi-express.svg" alt="" width="40" height="24" /><span>Marconi Express</span></span>
          <span className="fonte-logo"><img src="./icons/loghi/t-days.png" alt="" width="40" height="24" /><span>Area T-Days</span></span>
        </div>
        <p className="fonte-nota">Dati e foto del parco mezzi: <a href="https://www.tplitalia.it/TPER/TPER.php" target="_blank" rel="noopener">TPLItalia</a> (censimento TPER Bologna).</p>
        <p className="fonte-nota">Loghi dei rispettivi enti e operatori, mostrati solo per indicare fonti e servizi.</p>
      </div>
      <p><b>App non ufficiale</b>: non è realizzata, approvata né supportata da TPER, e non è l'app del servizio pubblico. Orari e prezzi possono essere imprecisi: per decisioni importanti verifica sempre su <a href="https://www.tper.it" target="_blank" rel="noopener">tper.it</a>.</p>
    </>
  );
}

export function LogErrori({ voci }) {
  if (!voci || !voci.length) return <p>Nessun errore registrato.</p>;
  return (
    <>
      {voci.map((voce, indice) => (
        <div key={indice} className="voce-log">
          <b>{voce.tipo}</b>{' · '}{voce.quando}<br />{voce.messaggio}
        </div>
      ))}
      <div className="log-azioni">
        <Pulsante className="link-mini" data-azione="copia-log">Copia log</Pulsante>
        <Pulsante className="link-mini" data-azione="cancella-log">Cancella il log</Pulsante>
      </div>
    </>
  );
}

function Testata({ icona, titolo, testo, passo }) {
  return (
    <>
      <span className="ob-ico" aria-hidden="true"><Icona nome={icona} dim={24} /></span>
      <span className="ob-num">{passo}</span>
      <h2 className="ob-titolo" id="ob-titolo">{titolo}</h2>
      <p className="ob-testo">{testo}</p>
    </>
  );
}

function Interruttore({ campo, titolo, testo, attivo, disabilitato }) {
  return (
    <label className="ob-riga">
      <span className="ob-riga-testo">
        <strong>{titolo}</strong>
        {testo ? <small>{testo}</small> : null}
      </span>
      <span className="interruttore">
        <input
          type="checkbox"
          data-ob-campo={campo}
          checked={!!attivo}
          disabled={!!disabilitato}
          onChange={(evento) => eseguiAzione('onboarding-campo', {
            nome: campo,
            valore: evento.currentTarget.checked
          })}
        />
        <span className="binario"></span>
      </span>
    </label>
  );
}

export function SlideOnboarding({ id, passo, scelte, scelti, catalogo, supportaVoce }) {
  if (id === 'benvenuto') {
    return (
      <>
        <span className="ob-ico" aria-hidden="true"><Icona nome="map-pin" dim={26} /></span>
        <span className="ob-num">Configurazione iniziale</span>
        <h2 className="ob-titolo" id="ob-titolo">Come vuoi iniziare?</h2>
        <p className="ob-testo">Scegli come partire: potrai cambiare tutto più tardi dalle Impostazioni.</p>
        <div className="ob-scelte">
          <Pulsante className="ob-scelta" data-ob-profilo="diretto" onClick={() => eseguiAzione('onboarding-profilo', 'diretto')}>
            <span className="ob-scelta-testo">
              <strong>Inizia subito</strong>
              <small>Profilo essenziale: potrai attivare tutto dopo.</small>
            </span>
            <span className="ob-scelta-freccia"><Icona nome="chevron-right" dim={18} /></span>
          </Pulsante>
          <Pulsante className="ob-scelta ob-scelta-primaria" data-ob-profilo="personalizza" onClick={() => eseguiAzione('onboarding-profilo', 'personalizza')}>
            <span className="ob-consigliato">Consigliato</span>
            <span className="ob-scelta-testo">
              <strong>Personalizza</strong>
              <small>Ti chiediamo passo passo cosa ti serve per vista e accessibilità, e se vuoi la voce.</small>
            </span>
            <span className="ob-scelta-freccia"><Icona nome="chevron-right" dim={18} /></span>
          </Pulsante>
        </div>
        <p className="ob-nota">«Inizia subito» equivale a configurare più tardi.</p>
      </>
    );
  }

  if (id === 'bisogni') {
    return (
      <>
        <Testata icona="accessibility" titolo="Di cosa hai bisogno?"
          testo="Seleziona tutte le voci che ti riguardano. Se non ne hai, tocca Avanti: l'app resta minimale."
          passo={passo} />
        <div className="ob-bisogni" role="group" aria-label="Scelte">
          {catalogo.map((bisogno) => {
            const scelto = scelti.indexOf(bisogno.id) !== -1;
            return (
              <label key={bisogno.id} className={'ob-bisogno' + (scelto ? ' scelto' : '')}>
                <input
                  type="checkbox"
                  data-ob-bisogno={bisogno.id}
                  checked={scelto}
                  onChange={(evento) => eseguiAzione('onboarding-bisogno', {
                    id: bisogno.id,
                    scelto: evento.currentTarget.checked
                  })}
                />
                <span className="ob-bisogno-ico" aria-hidden="true"><Icona nome={bisogno.icona} dim={18} /></span>
                <span className="ob-bisogno-testo">
                  <strong>{bisogno.titolo}</strong>
                  <small>{bisogno.testo}</small>
                </span>
              </label>
            );
          })}
        </div>
        <p className="ob-nota">Potrai cambiare queste scelte in qualsiasi momento.</p>
      </>
    );
  }

  if (id === 'vista') {
    return (
      <>
        <Testata icona="eye" titolo="Vedere meglio"
          testo="Scegli come leggere più facilmente testi, orari e indicazioni."
          passo={passo} />
        <div className="ob-campi">
          <label className="ob-riga">
            <span className="ob-riga-testo">
              <strong>Dimensione del testo</strong>
              <small>Ingrandisce il contenuto del pannello e del menu.</small>
            </span>
            <Select
              data-ob-campo="testo"
              aria-label="Dimensione del testo"
              value={scelte.testo || 'normale'}
              onChange={(evento) => eseguiAzione('onboarding-campo', {
                nome: 'testo',
                valore: evento.currentTarget.value
              })}
            >
              <option value="normale">Normale</option>
              <option value="grande">Grande</option>
              <option value="molto-grande">Molto grande</option>
            </Select>
          </label>
          <Interruttore key="contrasto" campo="contrasto" titolo="Alto contrasto" testo="Bordi e testi più netti, senza ombre." attivo={scelte.contrasto} />
          <Interruttore key="font" campo="font" titolo="Caratteri leggibili" testo="Lettere più distinte, utili in caso di dislessia." attivo={scelte.font} />
          <Interruttore key="tema" campo="tema" titolo="Tema scuro" testo="Sfondo scuro per ridurre il bagliore." attivo={scelte.tema} />
        </div>
        <p className="ob-nota">Le scelte si applicano quando tocchi Inizia.</p>
      </>
    );
  }

  if (id === 'udito') {
    return (
      <>
        <Testata icona="ear" titolo="Voce facoltativa"
          testo="La voce legge i prossimi passi. È un'opzione separata e facoltativa; non è pensata come soluzione per chi non sente."
          passo={passo} />
        <div className="ob-campi">
          <Interruttore key="voce" campo="voce" titolo="Voce durante la navigazione"
            testo={supportaVoce ? 'Legge a voce i prossimi passi del viaggio, se la attivi.' : 'Questo browser non supporta la sintesi vocale.'}
            attivo={scelte.voce} disabilitato={!supportaVoce} />
          <Interruttore key="avvisiVisivi" campo="avvisiVisivi" titolo="Avvisi visivi e vibrazione"
            testo="Banner e vibrazione per discesa, cambio, ritardo e cancellazione."
            attivo={scelte.avvisiVisivi} />
        </div>
        <p className="ob-nota">Orari, fermate e avvisi restano sempre scritti e leggibili sullo schermo: la voce è in più.</p>
        <p className="ob-nota">Se non senti, attiva «Avvisi visivi e vibrazione» nelle Impostazioni: banner e vibrazione accompagnano discesa, cambio, ritardo e cancellazione.</p>
      </>
    );
  }

  if (id === 'accessibilita') {
    return (
      <>
        <Testata icona="accessibility" titolo="Muoversi meglio"
          testo="Scegli come calcolare i percorsi quando ci sono fermate o tratti a piedi."
          passo={passo} />
        <div className="ob-campi">
          <Interruttore key="accessibilita" campo="accessibilita" titolo="Evita fermate non accessibili"
            testo="Esclude solo le fermate dichiarate non accessibili; le sconosciute restano disponibili."
            attivo={scelte.accessibilita} />
          <Interruttore key="menoCammino" campo="menoCammino" titolo="Preferisci meno cammino"
            testo="Dà priorità ai percorsi con meno metri a piedi."
            attivo={scelte.menoCammino} />
        </div>
      </>
    );
  }

  if (id === 'concentrazione') {
    return (
      <>
        <Testata icona="sparkles" titolo="Meno distrazioni"
          testo="Riduci le opzioni intorno a ricerca, mappa e posizione."
          passo={passo} />
        <div className="ob-campi">
          <Interruttore key="semplice" campo="semplice" titolo="Modalità semplice"
            testo="Mostra solo l'essenziale e ingrandisce il testo."
            attivo={scelte.semplice} />
        </div>
        <p className="ob-nota">Potrai disattivarla dalle Impostazioni.</p>
      </>
    );
  }

  // Riepilogo: solo le necessità scelte, con le impostazioni che verranno
  // salvate. Se non ne è stata scelta nessuna, il profilo resta minimale.
  const ha = (bisogno) => scelti.indexOf(bisogno) !== -1;
  const voci = [];
  if (ha('vista')) {
    const nomiTesto = { normale: 'Normale', grande: 'Grande', 'molto-grande': 'Molto grande' };
    voci.push('Testo: ' + (scelte.semplice ? 'Grande (modalità semplice)' : nomiTesto[scelte.testo]));
    voci.push(scelte.contrasto ? 'Alto contrasto attivo' : 'Contrasto normale');
    if (scelte.font) voci.push('Caratteri leggibili attivi');
    voci.push(scelte.tema ? 'Tema scuro' : 'Tema chiaro');
  }
  if (ha('udito')) {
    voci.push(scelte.voce ? 'Voce di navigazione attiva' : 'Voce di navigazione spenta');
  }
  if (scelti.length || scelte.avvisiVisivi) {
    voci.push(scelte.avvisiVisivi ? 'Avvisi visivi e vibrazione attivi' : 'Avvisi visivi e vibrazione spenti');
  }
  if (ha('accessibilita')) {
    voci.push(scelte.accessibilita ? 'Fermate non accessibili evitate' : 'Fermate non accessibili incluse');
    voci.push(scelte.menoCammino ? 'Meno cammino attivo' : 'Percorso più rapido');
  }
  if (ha('concentrazione')) voci.push(scelte.semplice ? 'Modalità semplice attiva' : 'Modalità semplice spenta');
  if (!voci.length) voci.push('Profilo minimale: testo normale, voce spenta.');
  const minimale = scelti.length === 0;
  const titoli = scelti.map((idBisogno) => {
    const trovato = catalogo.filter((bisogno) => bisogno.id === idBisogno)[0];
    return trovato ? trovato.titolo : idBisogno;
  });
  return (
    <>
      <Testata icona="circle-check" titolo="Tutto pronto"
        testo="Controlla il riepilogo e tocca Inizia. Potrai modificare tutto dalle Impostazioni."
        passo={passo} />
      <div className="ob-riepilogo">
        <div className="ob-riep-riga">
          <b>Profilo</b>
          <span>{minimale ? 'Minimale' : 'Personalizzato'}</span>
        </div>
        <div className="ob-riep-riga">
          <b>Scelte</b>
          <span>
            {titoli.length ? titoli.map((titolo, indice) => (
              <React.Fragment key={indice}>
                {indice > 0 ? ' · ' : null}
                <span>{titolo}</span>
              </React.Fragment>
            )) : <span>Nessuna</span>}
          </span>
        </div>
        <div className="ob-riep-riga">
          <b>Impostazioni</b>
          <ul className="ob-riep-lista">
            {voci.map((voce, indice) => <li key={indice}>{voce}</li>)}
          </ul>
        </div>
      </div>
      <Interruttore key="avvisiVisivi-riepilogo" campo="avvisiVisivi" titolo="Avvisi visivi e vibrazione"
        testo="Banner e vibrazione per discesa, cambio, ritardo e cancellazione. Puoi provarli dalle Impostazioni."
        attivo={scelte.avvisiVisivi} />
    </>
  );
}
