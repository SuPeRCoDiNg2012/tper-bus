/* Muovi Bologna — scheda del percorso
 * Solo HTML: nessuno stato e nessun accesso ai dati dell'app. app.js passa uno
 * snapshot ({ stato, esito, opzioni, modo, ... }) e la funzione che risolve i
 * nomi delle fermate, così il rendering resta isolato e verificabile a parte.
 */
(function (globale) {
  'use strict';

  const Icone = typeof require === 'function' ? require('./icone') : globale.Icone;
  const Utilita = typeof require === 'function' ? require('./utilita') : globale.Utilita;
  // Le impronte a 16px si leggono come due puntini: una figura intera è
  // riconoscibile anche a questa dimensione.
  const ICONA_PEDANA = Icone.svg('person-standing', 18);

  function esc(valore) {
    return String(valore == null ? '' : valore)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function due(valore) { return String(valore).padStart(2, '0'); }

  function hhmm(secondi) {
    const s = ((secondi % 86400) + 86400) % 86400;
    return due(Math.floor(s / 3600)) + ':' + due(Math.floor((s % 3600) / 60));
  }

  function minuti(secondi) { return Math.max(1, Math.round(secondi / 60)); }

  /** Minuti a un orario HH:MM rispetto a un'ora del giorno, in -720..720. */
  function minutiA(ora, adessoMinuti) {
    const parti = String(ora || '').split(':');
    const ore = parseInt(parti[0], 10);
    const min = parseInt(parti[1], 10);
    if (!isFinite(ore) || !isFinite(min)) return 0;
    const target = ((ore % 24) * 60 + min) % 1440;
    const adesso = ((adessoMinuti % 1440) + 1440) % 1440;
    return ((target - adesso + 720 + 1440) % 1440) - 720;
  }

  // HelloBus aggiunge la variante alla linea (13A, 19C) mentre il GTFS colora
  // e numera la linea base (13, 19): per confrontarle serve la stessa chiave.
  function chiaveLinea(linea) {
    const testo = String(linea == null ? '' : linea).trim().toUpperCase();
    const variante = /^(\d+)(?:[A-Z]+|\/)$/.exec(testo);
    return variante ? variante[1] : testo;
  }

  /**
   * Nomi delle linee presenti, già ridotti alla linea base: 13 e 13A danno una
   * chip sola, come la deduplica dell'elenco.
   */
  function lineeElenco(elenco) {
    const nomi = [];
    (elenco || []).forEach((voce) => {
      const nome = chiaveLinea(voce && voce.linea);
      if (nome && nomi.indexOf(nome) < 0) nomi.push(nome);
    });
    return nomi.sort((a, b) => a.localeCompare(b, 'it', { numeric: true }));
  }

  /**
   * Righe della linea scelta, confrontate sulla linea base: filtrare «13»
   * tiene anche le corse 13A, che la deduplica considera la stessa linea.
   */
  function filtraLinea(elenco, linea) {
    const righe = elenco || [];
    if (!linea) return righe.slice();
    const base = chiaveLinea(linea);
    return righe.filter((voce) => chiaveLinea(voce && voce.linea) === base);
  }

  /**
   * «Solo con pedana» è l'unico filtro che nasconde il dato sconosciuto. Senza
   * il filtro, una corsa con `pedana: null` resta nell'elenco: non si può
   * escludere un bus solo perché TPER non ha detto niente.
   */
  function filtraPedana(elenco, soloPedana) {
    const righe = elenco || [];
    return soloPedana ? righe.filter((voce) => voce && voce.pedana === true) : righe.slice();
  }

  /**
   * La prossima corsa della stessa linea e dello stesso verso dopo quella
   * cancellata. Il capolinea è obbligatorio: su una linea con due direzioni
   * non basta il numero per sapere dove sta andando il mezzo. Per i treni,
   * quando il dato GTFS c'è, conta anche la linea reale (S1A, S2A…), non solo
   * la categoria REG/RV mostrata sul badge.
   */
  function prossimaCorsaStessaLinea(partenze, tappa) {
    if (!tappa) return null;
    const base = chiaveLinea(tappa.linea);
    const capolinea = tappa.capolineaId == null ? '' : String(tappa.capolineaId);
    const partenza = Number(tappa.partenza);
    const lineaGtfs = tappa.tipo === 1 || tappa.tipo === 2
      ? String(tappa.lineaGtfs == null ? '' : tappa.lineaGtfs).trim().toUpperCase() : '';
    if (!base || !capolinea || !Number.isFinite(partenza)) return null;
    return (partenze || [])
      .filter((corsa) => {
        if (!corsa || chiaveLinea(corsa.linea) !== base) return false;
        if (corsa.capolineaId == null || String(corsa.capolineaId) !== capolinea) return false;
        if (lineaGtfs && corsa.lineaGtfs != null &&
            String(corsa.lineaGtfs).trim().toUpperCase() !== lineaGtfs) return false;
        return Number(corsa.orario) > partenza + 60;
      })
      .sort((a, b) => Number(a.orario) - Number(b.orario))[0] || null;
  }

  /**
   * Minuti al prossimo passaggio, senza l'ambiguità delle 12 ore: a mezzogiorno
   * esatto il calcolo circolare darebbe -720 (dodici ore fa) anche per una
   * corsa che deve ancora partire.
   */
  function minutiVerso(ora, adessoMinuti) {
    const minuti = minutiA(ora, adessoMinuti);
    if (minuti !== -720) return minuti;
    const parti = String(ora || '').split(':');
    const ore = parseInt(parti[0], 10);
    const min = parseInt(parti[1], 10);
    if (!isFinite(ore) || !isFinite(min)) return minuti;
    const target = ((ore % 24) * 60 + min) % 1440;
    const adesso = ((adessoMinuti % 1440) + 1440) % 1440;
    return target > adesso ? 720 : minuti;
  }

  /**
   * Un solo elenco di arrivi: corse in tempo reale e orari programmati,
   * ordinati per quanto manca. Se la stessa corsa (linea + ora) arriva da
   * entrambe le fonti vince quella con la posizione reale.
   * `realtime`: [{ linea, ora, tipo, bus }], `programmati`: [{ linea, ora, destinazione }].
   */
  // Tetto massimo della finestra fra corsa reale e programmata. Il valore
  // effettivo scende sulle linee frequenti: vedi `finestra` in arriviUniti.
  const SOGLIA_STESSA_CORSA = 8;

  function arriviUniti(realtime, programmati, adessoMinuti, opzioni) {
    const minimo = opzioni && opzioni.minimo != null ? opzioni.minimo : -1;
    // Nessun tetto di default: l'elenco della fermata è tutto quello che resta
    // nella giornata. Il limite si può passare quando serve (test).
    const massimo = opzioni && opzioni.massimo != null ? opzioni.massimo : Infinity;
    const soglia = opzioni && opzioni.soglia != null ? opzioni.soglia : SOGLIA_STESSA_CORSA;
    // Se una corsa programmata allo stesso minuto ha il nome della variante
    // (19C), quella riga è più precisa del 19 live: il nome della variante
    // vince sulla linea base anche quando il dato arriva dal satellite.
    const nomiVarianti = new Map();
    const ricordaVariante = (linea, ora) => {
      const nome = String(linea == null ? '' : linea).trim().toUpperCase();
      const base = chiaveLinea(nome);
      if (!base || nome === base) return;
      const chiave = base + '|' + ora;
      if (!nomiVarianti.has(chiave)) nomiVarianti.set(chiave, nome);
    };
    (realtime || []).forEach((arrivo) => {
      if (arrivo.tipo !== 'live') ricordaVariante(arrivo.linea, arrivo.ora);
    });
    (programmati || []).forEach((p) => ricordaVariante(p.linea, p.ora));
    const nomeConVariante = (linea, ora) => {
      const nome = String(linea == null ? '' : linea).trim().toUpperCase();
      const base = chiaveLinea(nome);
      // Una variante già presente (per esempio 19A live) è più precisa del
      // nome programmato: non si sostituisce.
      if (!base || nome !== base) return nome;
      return nomiVarianti.get(base + '|' + ora) || nome;
    };
    // Corse viste dal satellite e corse programmate (HelloBus «Previsto» e GTFS),
    // ridotte a una voce per linea e orario: le due fonti dicono la stessa cosa.
    const vivi = (realtime || [])
      .filter((arrivo) => arrivo.tipo === 'live')
      .map((arrivo) => {
        const nome = nomeConVariante(arrivo.linea, arrivo.ora);
        return {
          linea: nome,
          base: chiaveLinea(nome),
          minuti: minutiVerso(arrivo.ora, adessoMinuti),
          preso: false
        };
      });
    const candidate = [];
    const indiceCandidate = new Map();
    const aggiungiCandidata = (linea, ora) => {
      const nome = String(linea == null ? '' : linea).trim().toUpperCase();
      const base = chiaveLinea(nome);
      const chiave = base + '|' + ora;
      const variante = nome !== base;
      if (indiceCandidate.has(chiave)) {
        // 19 e 19C alla stessa ora sono la stessa corsa: resta la variante,
        // che è il nome più preciso che HelloBus ci dà.
        const indice = indiceCandidate.get(chiave);
        if (variante && !candidate[indice].variante) {
          candidate[indice] = {
            chiave: chiave, base: base, linea: nome, variante: true,
            minuti: minutiVerso(ora, adessoMinuti)
          };
        }
        return;
      }
      indiceCandidate.set(chiave, candidate.length);
      candidate.push({
        chiave: chiave, base: base, linea: nome, variante: variante,
        minuti: minutiVerso(ora, adessoMinuti)
      });
    };
    (realtime || []).forEach((arrivo) => {
      if (arrivo.tipo === 'live') return;
      aggiungiCandidata(arrivo.linea, arrivo.ora);
    });
    (programmati || []).forEach((p) => aggiungiCandidata(p.linea, p.ora));
    // Passo della linea: distanza tipica fra due corse programmate. Una linea
    // ogni 6 minuti non può avere la finestra di una ogni mezz'ora, altrimenti
    // un bus in ritardo assorbe quello precedente.
    const orariLinea = new Map();
    candidate.forEach((c) => {
      if (!orariLinea.has(c.base)) orariLinea.set(c.base, []);
      orariLinea.get(c.base).push(c.minuti);
    });
    const passi = new Map();
    orariLinea.forEach((minuti, base) => {
      const ordinati = minuti.slice().sort((a, b) => a - b);
      const scarti = [];
      for (let i = 1; i < ordinati.length; i += 1) {
        const scarto = ordinati[i] - ordinati[i - 1];
        // I vuoti di servizio (notte, domenica) non sono il passo della linea.
        if (scarto > 0 && scarto <= 60) scarti.push(scarto);
      }
      if (!scarti.length) return;
      scarti.sort((a, b) => a - b);
      passi.set(base, scarti[Math.floor(scarti.length / 2)]);
    });
    const finestra = (base) => {
      const passo = passi.get(base);
      if (!passo) return soglia;
      // Sempre meno del passo: la corsa prima della stessa linea resta in elenco.
      return Math.min(soglia, Math.max(0.5, passo - 1.5));
    };
    // Associazione una a una, dalla coppia più vicina: un bus reale non può
    // nascondere due corse. Una corsa che viene dopo il passaggio reale è più
    // probabilmente quella successiva, quindi costa qualche punto in più.
    const coppie = [];
    candidate.forEach((c) => {
      const limite = finestra(c.base);
      vivi.forEach((vivo, indice) => {
        if (vivo.base !== c.base) return;
        // Un 19 in tempo reale non è il 19C previsto un minuto dopo: senza
        // questo controllo la variante spariva dall'elenco. La variante live
        // può invece coprire la corsa base, perché il GTFS non la conosce.
        if (c.variante && vivo.linea !== c.linea) return;
        const scarto = vivo.minuti - c.minuti;
        if (Math.abs(scarto) > limite) return;
        coppie.push({ chiave: c.chiave, indice: indice, peso: Math.abs(scarto) + (scarto < 0 ? 4 : 0) });
      });
    });
    coppie.sort((a, b) => a.peso - b.peso);
    const nascoste = new Set();
    coppie.forEach((coppia) => {
      if (nascoste.has(coppia.chiave) || vivi[coppia.indice].preso) return;
      nascoste.add(coppia.chiave);
      vivi[coppia.indice].preso = true;
    });
    const visti = new Set();
    const elenco = [];
    const aggiungi = (voce) => {
      const chiave = chiaveLinea(voce.linea) + '|' + voce.ora;
      if (visti.has(chiave)) return;
      visti.add(chiave);
      // Anche la riga live prende il nome della variante, se allo stesso
      // minuto il GTFS conosce il nome più preciso.
      elenco.push(Object.assign({}, voce, {
        linea: nomeConVariante(voce.linea, voce.ora)
      }));
    };
    (realtime || []).forEach((arrivo) => {
      // HelloBus elenca anche i passaggi «Previsto» accanto a quelli reali:
      // quando il bus è localizzato resta solo la riga con il GPS.
      if (arrivo.tipo !== 'live' &&
        nascoste.has(chiaveLinea(arrivo.linea) + '|' + arrivo.ora)) return;
      aggiungi({
        linea: String(arrivo.linea),
        ora: arrivo.ora,
        tipo: arrivo.tipo === 'live' ? 'live' : 'orario',
        bus: arrivo.bus || null,
        // Tre stati: true solo se HelloBus dice «CON PEDANA», false solo se
        // dice esplicitamente «senza», null quando il dato non c'è.
        pedana: arrivo.pedana === true ? true : (arrivo.pedana === false ? false : null),
        destinazione: arrivo.destinazione || ''
      });
    });
    // Il capolinea si prende dal GTFS anche per le corse che restano fuori
    // dalla finestra: una riga live senza direzione non dice dove va il bus.
    const destinazioni = new Map();
    const perLinea = new Map();
    (programmati || []).forEach((p) => {
      const base = chiaveLinea(p.linea);
      const chiave = base + '|' + p.ora;
      if (p.destinazione) destinazioni.set(chiave, p.destinazione);
      if (!perLinea.has(base)) perLinea.set(base, []);
      if (p.destinazione) {
        perLinea.get(base).push({
          ora: p.ora,
          destinazione: p.destinazione,
          minuti: minutiVerso(p.ora, adessoMinuti)
        });
      }
      const minuti = minutiVerso(p.ora, adessoMinuti);
      if (minuti < minimo || minuti > massimo) return;
      // Stessa corsa già mostrata dal tempo reale: l'orario di tabella sparisce
      // invece di comparire come un secondo bus a pochi minuti di distanza.
      if (nascoste.has(base + '|' + p.ora)) return;
      aggiungi({
        linea: String(p.linea),
        ora: p.ora,
        tipo: 'orario',
        bus: null,
        pedana: null,
        destinazione: p.destinazione || ''
      });
    });
    elenco.forEach((voce) => {
      voce.minuti = minutiVerso(voce.ora, adessoMinuti);
      if (!voce.destinazione) {
        const base = chiaveLinea(voce.linea);
        let destinazione = destinazioni.get(base + '|' + voce.ora) || '';
        // HelloBus a volte anticipa o posticipa di qualche minuto rispetto al
        // GTFS: la corsa live non trova la riga con lo stesso orario e finiva
        // per mostrare «Bus 5554» al posto del capolinea. Si usa la corsa
        // programmata più vicina della stessa linea, entro 45 minuti.
        if (!destinazione) {
          const vicine = (perLinea.get(base) || [])
            .slice()
            .sort((a, b) => Math.abs(a.minuti - voce.minuti) - Math.abs(b.minuti - voce.minuti));
          if (vicine.length && Math.abs(vicine[0].minuti - voce.minuti) <= 45) {
            destinazione = vicine[0].destinazione;
          }
        }
        voce.destinazione = destinazione;
      }
    });
    return elenco.filter((voce) => voce.minuti >= minimo).sort((a, b) => a.minuti - b.minuti);
  }

  function cambiTesto(n) {
    return n === 0 ? 'diretto' : (n === 1 ? '1 cambio' : n + ' cambi');
  }

  /** Comandi data/ora sopra il percorso, più la soglia a piedi. */
  function controlli(giorno, orario, modo, camminata) {
    const arrivo = modo === 'arrivo';
    const minutiCammino = Math.min(25, Math.max(3, parseInt(camminata, 10) || 10));
    return '<div class="modo-quando" role="group" aria-label="Tipo di orario">' +
      '<button type="button" data-azione="modo-partenza" class="' + (arrivo ? '' : 'attivo') + '" aria-pressed="' + (arrivo ? 'false' : 'true') + '">Parti alle</button>' +
      '<button type="button" data-azione="modo-arrivo" class="' + (arrivo ? 'attivo' : '') + '" aria-pressed="' + (arrivo ? 'true' : 'false') + '">Arriva entro</button>' +
      '</div>' +
      '<div class="quando">' +
      '<input id="input-data" type="date" value="' + esc(giorno) + '" aria-label="Giorno">' +
      '<span class="sep"></span>' +
      '<input id="input-ora" type="time" step="300" value="' + esc(orario) + '" aria-label="' + (arrivo ? 'Ora di arrivo' : 'Ora di partenza') + '">' +
      (arrivo
        ? '<button type="button" class="adesso" data-azione="tra-un-ora">Tra 1 ora</button>'
        : '<button type="button" class="adesso" data-azione="ora-adesso">Adesso</button>') +
      '</div>' +
      // Quanto si è disposti a camminare: il pianificatore usa questa soglia per
      // le fermate raggiungibili a piedi e per i cambi a piedi.
      '<div class="camminata">' +
      '<label for="input-camminata">' + Icone.svg('person-standing', 16) + '<span>A piedi</span></label>' +
      '<input id="input-camminata" type="range" min="3" max="25" step="1" value="' + minutiCammino +
      '" aria-label="Minuti disposti a camminare" aria-valuetext="' + minutiCammino + ' minuti">' +
      '<output id="valore-camminata" for="input-camminata">' + minutiCammino + ' min</output>' +
      '</div>';
  }

  function piediHTML(testo) {
    return '<div class="piedi">' + ICONA_PEDANA + '<span>' + testo + '</span></div>';
  }

  /** Unico ingresso alla navigazione guidata con la posizione reale. */
  function navigaHTML() {
    return '<button type="button" class="btn btn-primario btn-naviga" data-azione="avvia-navigazione">' +
      Icone.svg('navigation', 16) + 'Avvia navigazione</button>';
  }

  // Sequenza compatta delle linee, nell'ordine in cui si prendono.
  // I minuti a piedi restano solo nel riepilogo: niente badge ripetuti e la
  // riga chiusa sta su una linea sola.
  function modiHTML(e) {
    const pezzi = [];
    e.tappe.forEach((tappa) => {
      const treno = tappa.tipo === 1 || tappa.tipo === 2;
      const stile = !treno && tappa.colore
        ? ' style="background:' + esc(tappa.colore) + ';color:' + esc(Utilita.testoSuColore(tappa.colore, tappa.coloreTesto)) + '"'
        : '';
      pezzi.push('<span class="opzione-linea' + (treno ? ' treno' : '') + '"' + stile + '>' + esc(tappa.linea) + '</span>');
    });
    return pezzi.slice(0, 9).join('');
  }

  // Pedana del mezzo, non della fermata. `undefined` = dato non richiesto,
  // `null` = HelloBus non lo dichiara: nessuno dei due è un «no».
  function pedanaHTML(tappa) {
    if (!tappa || tappa.tipo === 1 || tappa.tipo === 2) return '';
    if (tappa.pedana === true) {
      return ' · <span class="live-pedana">' + Icone.svg('accessibility', 14) + ' pedana</span>';
    }
    if (tappa.pedana === false) return ' · <span class="pedana-assente">senza pedana</span>';
    if (tappa.pedana === null) return ' · <span class="pedana-ignota">pedana non dichiarata</span>';
    return '';
  }

  // Stato della singola corsa. «In orario» richiede un dato live: un orario
  // solo programmato non è una promessa sull'arrivo. La stima storica resta
  // separata e dichiarata come tale; la cancellazione è sempre esplicita.
  function statoTrattaHTML(e, indice, tappa) {
    if (tappa && tappa.cancellataLive) {
      return '<span class="tratta-stato cancellata">Cancellata</span>';
    }
    if (tappa && tappa.mancanteLive) {
      return '<span class="tratta-stato cancellata">Non disponibile</span>';
    }
    const live = e && e.ritardi ? e.ritardi[indice] : null;
    // Solo un booleano esplicito vale: un valore vero per caso non basta.
    const liveValido = live != null && !!tappa && tappa.datoLive === true;
    const stima = liveValido ? null : (e && e.ritardiStimati ? e.ritardiStimati[indice] : null);
    if (!liveValido) {
      if (stima == null || Math.abs(stima) < 120) {
        return '<span class="tratta-stato previsto">Orario previsto</span>';
      }
      const segnoStima = stima > 0 ? '+' : '−';
      return '<span class="tratta-stato stimato">' + segnoStima +
        Math.round(Math.abs(stima) / 60) + ' min stimati</span>';
    }
    if (Math.abs(live) < 120) return '<span class="tratta-stato ok">In orario</span>';
    const segno = live > 0 ? '+' : '−';
    return '<span class="tratta-stato ritardo">' + segno +
      Math.round(Math.abs(live) / 60) + ' min</span>';
  }

  // Riempie la proposta di ogni tratta cancellata. La ricerca degli orari
  // resta al chiamante: la vista non conosce il giorno scelto dall'app.
  function preparaProposteTratte(tappe, prossimaDi) {
    (tappe || []).forEach((tappa) => {
      if (!tappa || (!tappa.cancellataLive && !tappa.mancanteLive)) {
        if (tappa) delete tappa.prossimaCorsa;
        return;
      }
      tappa.prossimaCorsa = prossimaDi ? prossimaDi(tappa) : null;
    });
  }

  // Chiavi da saltare per «Cerca la successiva»: prima quella premuta, poi
  // tutte le altre corse cancellate ancora presenti nel viaggio.
  function chiaviDaSaltare(tappe, chiave) {
    const saltate = chiave ? [chiave] : [];
    (tappe || []).forEach((tappa) => {
      if (!tappa || tappa.chiave === chiave) return;
      if (!tappa.cancellataLive && !tappa.mancanteLive) return;
      if (tappa.chiave) saltate.push(tappa.chiave);
    });
    return saltate;
  }

  // Per una corsa sparita si propone la stessa linea e lo stesso verso. Il
  // pulsante usa la chiave della corsa cancellata, non quella della prossima.
  function propostaTrattaHTML(tappa) {
    if (!tappa || (!tappa.cancellataLive && !tappa.mancanteLive)) return '';
    const prossima = tappa.prossimaCorsa;
    if (!prossima) {
      // Senza capolinea il verso non è noto: non si può dire né quale sia la
      // corsa dopo né che non ce ne siano altre.
      if (tappa.capolineaId == null) {
        return '<div class="corsa-proposta">Dati insufficienti per la corsa successiva.</div>';
      }
      return '<div class="corsa-proposta">Nessun\'altra corsa oggi.</div>';
    }
    return '<div class="corsa-proposta">La prossima <b>' +
      esc(prossima.nome || prossima.linea) + '</b>' +
      (prossima.capolinea ? ' per ' + esc(prossima.capolinea) : '') +
      ' passa alle <b>' + hhmm(prossima.orario) + '</b>.' +
      (tappa.chiave ? '<button type="button" class="live-azione" data-azione="corsa-successiva"' +
        ' data-corsa="' + esc(tappa.chiave) + '">Cerca la successiva</button>' : '') +
      '</div>';
  }

  // Affidabilità della singola tratta dallo storico: è il dato che spiega
  // perché una linea è più fragile, non un verdetto sul viaggio intero.
  function affidabilitaTrattaHTML(tappa) {
    const valore = Number(tappa && tappa.affidabilitaStorica);
    if (!Number.isFinite(valore)) return '';
    const classe = valore >= 0.75 ? 'buona' : valore >= 0.5 ? 'media' : 'scarsa';
    const testo = valore >= 0.75 ? 'affidabile' : valore >= 0.5 ? 'qualche ritardo' : 'ritardi frequenti';
    return ' · <span class="affidabilita ' + classe + '" title="Storico della linea"' +
      '>linea ' + testo + ' ' + Math.round(valore * 100) + '%</span>';
  }

  // Accessibilità delle due fermate della tratta. Non è l'accessibilità del
  // mezzo: la pedana resta un dato separato. Senza una fonte verificata la
  // fermata si dichiara non verificata, non si deduce un «sì».
  const ETICHETTE_ACCESS = {
    accessibile: 'Accessibile',
    parziale: 'Parzialmente accessibile',
    'non-accessibile': 'Non accessibile',
    sconosciuto: 'Accessibilità sconosciuta'
  };

  function accessibilitaTrattaHTML(tappa) {
    const a = tappa && tappa.accessibilita;
    if (!a) return '';
    const guasti = [];
    if (a.liveDa && a.liveDa.stepFree === false) guasti.push('ascensore o accesso guasto alla salita');
    if (a.liveA && a.liveA.stepFree === false) guasti.push('ascensore o accesso guasto alla discesa');
    if (!a.da && !a.a && !guasti.length) return '';
    const etichetta = (r) => (r ? r.etichetta : 'non verificata');
    const classeLivello = (livello) => livello === 'non-accessibile' ? 'scarsa'
      : livello === 'parziale' ? 'media'
      : livello === 'accessibile' ? 'buona' : 'sconosciuta';
    let testo;
    let classe;
    if (a.da && a.a) {
      const livello = a.tratta && a.tratta.livello ? a.tratta.livello
        : (a.da.livello === 'non-accessibile' || a.a.livello === 'non-accessibile' ? 'non-accessibile'
          : a.da.livello === 'parziale' || a.a.livello === 'parziale' ? 'parziale' : 'accessibile');
      testo = 'Fermate: ' + (a.tratta ? a.tratta.etichetta : ETICHETTE_ACCESS[livello]);
      classe = classeLivello(livello);
    } else {
      if (a.da && a.da.livello === 'non-accessibile' || a.a && a.a.livello === 'non-accessibile') {
        classe = 'scarsa';
      } else if (a.da && a.da.livello === 'parziale' || a.a && a.a.livello === 'parziale') {
        classe = 'media';
      } else {
        classe = 'sconosciuta';
      }
      testo = 'Fermate: salita ' + etichetta(a.da) + ' · discesa ' + etichetta(a.a);
    }
    if (guasti.length) {
      testo += ' · ' + guasti.join(' · ');
      classe = 'scarsa';
    }
    const fonti = [];
    if (a.da && a.da.fonte) fonti.push('salita: ' + a.da.fonte + (a.da.verificato ? ' (' + a.da.verificato + ')' : ''));
    if (a.a && a.a.fonte) fonti.push('discesa: ' + a.a.fonte + (a.a.verificato ? ' (' + a.a.verificato + ')' : ''));
    const titolo = fonti.length ? 'Fonte ' + fonti.join(' · ') : 'Nessun dato verificato per le fermate';
    return '<div class="corsa-access ' + classe + '" title="' + esc(titolo) + '">' +
      Icone.svg('accessibility', 13) + '<span>' + esc(testo) + '</span></div>';
  }

  /**
   * Punti della curva delle partenze. `partenza` è quando si esce, `arrivo`
   * quando si è a destinazione. Si tengono i dati reali; se mancano meno di
   * due punti la curva non si disegna.
   */
  function curvaPunti(punti) {
    const perPartenza = new Map();
    (Array.isArray(punti) ? punti : []).forEach((voce) => {
      if (!voce || typeof voce !== 'object') return;
      const partenza = Number(voce.partenza);
      const arrivo = Number(voce.arrivo);
      if (!Number.isFinite(partenza) || !Number.isFinite(arrivo)) return;
      const chiave = Math.round(partenza);
      const precedente = perPartenza.get(chiave);
      if (precedente == null || arrivo < precedente) perPartenza.set(chiave, arrivo);
    });
    const validi = Array.from(perPartenza, ([partenza, arrivo]) => ({ partenza: partenza, arrivo: arrivo }))
      .sort((a, b) => a.partenza - b.partenza);
    if (validi.length < 2) return { punti: [], consigliata: null };
    const consigliata = validi.slice().sort((a, b) => a.arrivo - b.arrivo || b.partenza - a.partenza)[0];
    return { punti: validi, consigliata: consigliata };
  }

  /** Curva «quando mi conviene partire»: dati GTFS, nessuna previsione. */
  function curvaHTML(punti) {
    const curva = curvaPunti(punti);
    if (curva.punti.length < 2) return '';
    const W = 320;
    const H = 132;
    const L = 40;
    const R = 10;
    const T = 10;
    const B = 26;
    const prima = curva.punti[0];
    const ultima = curva.punti[curva.punti.length - 1];
    const arrivi = curva.punti.map((voce) => voce.arrivo);
    const minA = Math.min.apply(null, arrivi);
    const maxA = Math.max.apply(null, arrivi);
    const x = (partenza) => L + (ultima.partenza === prima.partenza ? 0
      : (partenza - prima.partenza) / (ultima.partenza - prima.partenza)) * (W - L - R);
    const y = (arrivo) => T + (maxA === minA ? 0
      : (maxA - arrivo) / (maxA - minA)) * (H - T - B);
    const percorso = curva.punti.map((voce, indice) =>
      (indice ? 'L' : 'M') + x(voce.partenza).toFixed(1) + ' ' + y(voce.arrivo).toFixed(1)).join(' ');
    const griglia = [0.25, 0.5, 0.75].map((quota) => {
      const riga = T + quota * (H - T - B);
      return '<line class="curva-griglia" x1="' + L + '" y1="' + riga.toFixed(1) +
        '" x2="' + (W - R) + '" y2="' + riga.toFixed(1) + '"></line>';
    }).join('');
    const puntiSvg = curva.punti.map((voce) => {
      const consigliata = voce === curva.consigliata;
      return '<circle class="curva-punto' + (consigliata ? ' curva-punto-consigliato' : '') + '"' +
        ' cx="' + x(voce.partenza).toFixed(1) + '" cy="' + y(voce.arrivo).toFixed(1) + '"' +
        ' r="' + (consigliata ? 5 : 3.2) + '"><title>Esci alle ' + hhmm(voce.partenza) +
        ', arrivi alle ' + hhmm(voce.arrivo) + '</title></circle>';
    }).join('');
    const etichette =
      '<text class="curva-etichetta" x="' + L + '" y="' + (H - 8) + '" text-anchor="start">' + hhmm(prima.partenza) + '</text>' +
      '<text class="curva-etichetta" x="' + (W - R) + '" y="' + (H - 8) + '" text-anchor="end">' + hhmm(ultima.partenza) + '</text>' +
      '<text class="curva-etichetta" x="' + (L - 4) + '" y="' + (T + 4) + '" text-anchor="end">' + hhmm(maxA) + '</text>' +
      '<text class="curva-etichetta" x="' + (L - 4) + '" y="' + (H - B) + '" text-anchor="end">' + hhmm(minA) + '</text>';
    const consiglio = 'Esci alle ' + hhmm(curva.consigliata.partenza) +
      ' e arrivi alle ' + hhmm(curva.consigliata.arrivo) + '.';
    const nota = 'Orari GTFS, non tempo reale. La curva usa le prossime partenze reali e lo stesso percorso.';
    return '<section class="curva-partenze" aria-labelledby="curva-titolo">' +
      '<div class="curva-testa"><h3 id="curva-titolo">Quando conviene partire</h3><span>Orari GTFS</span></div>' +
      '<svg class="curva-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' +
      esc('Curva delle partenze da ' + hhmm(prima.partenza) + ' a ' + hhmm(ultima.partenza) +
        ', arrivo tra le ' + hhmm(minA) + ' e le ' + hhmm(maxA)) + '">' +
      griglia + '<path class="curva-linea" d="' + percorso + '"></path>' +
      puntiSvg + etichette + '</svg>' +
      '<p class="curva-consiglio">' + esc(consiglio) + '</p>' +
      '<p class="curva-nota">' + esc(nota) + '</p>' +
      '</section>';
  }

  /** Itinerario completo di una singola opzione. */
  function dettaglioHTML(e, etichetta) {
    let html = '<div class="viaggio">';
    if (e.camminoIniziale > 0) {
      html += piediHTML('A piedi <b>' + minuti(e.camminoIniziale) + ' min</b>');
    }
    e.tappe.forEach((tappa, indice) => {
      if (indice > 0) {
        // L'attesa è al netto del tratto a piedi, che ha la sua riga.
        const attesa = Math.round((tappa.attesa - (tappa.camminoPrima ? tappa.camminoPrima.secondi : 0)) / 60);
        // Un cambio che il ritardo della corsa precedente ha già mangiato non
        // va nascosto: è il motivo per cui il percorso potrebbe saltare.
        const rischio = (e.rischi || []).find((r) => r.indice === indice - 1);
        html += '<div class="cambio' + (rischio ? ' cambio-rischio' : '') + '">Cambio' +
          (attesa >= 1 ? ' · ' + attesa + ' min' : '') +
          (rischio ? ' · <b>a rischio</b>: ' + esc(rischio.motivo) : '') + '</div>';
      }
      if (tappa.camminoPrima && tappa.camminoPrima.secondi >= 45) {
        const minPiedi = Math.max(1, Math.round(tappa.camminoPrima.secondi / 60));
        html += piediHTML('A piedi <b>' + minPiedi + ' min</b> fino a ' + esc(etichetta(tappa.da)));
      }
      const durata = minuti(tappa.arrivo - tappa.partenza);
      const treno = tappa.tipo === 1 || tappa.tipo === 2;
      const peopleMover = String(tappa.linea).toUpperCase() === 'MEX';
      // Il badge porta il colore ufficiale della linea, lo stesso del tracciato.
      const colore = !treno && tappa.colore
        ? ' style="background:' + esc(tappa.colore) + ';color:' + esc(Utilita.testoSuColore(tappa.colore, tappa.coloreTesto)) + '"'
        : '';
      html += '<div class="corsa">' +
        '<span class="corsa-badge' + (treno ? ' treno' : '') + '"' + colore + '>' + esc(tappa.linea) + '</span>' +
        '<div class="corsa-corpo">' +
        '<div class="corsa-riga"><span class="corsa-ora">' + hhmm(tappa.partenza) + '</span><span class="corsa-fermata">' + esc(etichetta(tappa.da)) + '</span></div>' +
        '<div class="corsa-info">' + statoTrattaHTML(e, indice, tappa) + ' · ' +
        (peopleMover ? 'People mover' : treno ? 'Treno' : tappa.fermate + ' ' + (tappa.fermate === 1 ? 'fermata' : 'fermate')) + ' · ' + Utilita.durata(durata) +
        affidabilitaTrattaHTML(tappa) + pedanaHTML(tappa) +
        (tappa.ultimaCorsa ? ' · <b class="ultima-corsa">ultima corsa</b>' : '') + '</div>' +
        propostaTrattaHTML(tappa) +
        accessibilitaTrattaHTML(tappa) +
        '<div class="corsa-riga"><span class="corsa-ora">' + hhmm(tappa.arrivo) + '</span><span class="corsa-fermata">' + esc(etichetta(tappa.a)) + '</span></div>' +
        '</div></div>';
    });
    if (e.camminoFinale > 0) {
      html += piediHTML('A piedi <b>' + minuti(e.camminoFinale) + ' min</b> fino a destinazione');
    }
    // Una nota sola per tutto l'itinerario: il badge sulla singola corsa dice
    // il dato, questa riga dice che riguarda il mezzo.
    if (e.tappe.some((tappa) => tappa.tipo !== 1 && tappa.tipo !== 2 && tappa.pedana !== undefined)) {
      html += '<p class="nota-pedana">La pedana è del mezzo, non della fermata: «non dichiarata» non significa assente.</p>';
    }
    html += '</div>';
    return html;
  }

  /** Riga compatta (collassata) di un'opzione: si apre al clic. */
  function opzioneHTML(e, indice, vista, etichetta) {
    // L'orario mostrato è quello in cui si è davvero a destinazione: dopo
    // l'ultimo bus c'è il tratto a piedi fino alla fermata scelta.
    const arrivoDestinazione = e.arrivo + (e.camminoFinale || 0);
    const uscita = Math.max(0, e.partenza - e.camminoIniziale);
    const totale = minuti(arrivoDestinazione - uscita);
    const piedi = Math.round((e.camminoIniziale + e.camminoFinale) / 60);
    const extra = piedi >= 1 ? ' · ' + piedi + ' min a piedi' : '';
    const margine = vista.modo === 'arrivo' && e.margine != null
      ? Math.round(e.margine / 60) : null;
    return '<details class="opzione" data-opzione="' + indice + '"' + (vista.aperto === indice ? ' open' : '') + '>' +
      '<summary class="opzione-testa">' +
      '<span class="opzione-orari">' + hhmm(uscita) + '<span class="freccia">→</span>' + hhmm(arrivoDestinazione) + '</span>' +
      '<span class="opzione-meta">' + Utilita.durata(totale) + ' · ' + cambiTesto(e.cambi) + esc(extra) +
      (margine != null && margine >= 0 ? ' · ' + margine + ' min di margine' : '') +
      (e.tappe.some((tappa) => tappa.ultimaCorsa) ? ' · <b class="ultima-corsa">ultima corsa</b>' : '') + '</span>' +
      '<span class="opzione-linee">' + modiHTML(e) + '</span>' +
      Icone.svg('chevron-down', 16, 'opzione-freccia') +
      '</summary>' +
      '<div class="opzione-corpo">' + dettaglioHTML(e, etichetta) + '</div>' +
      '</details>';
  }

  /**
   * Corpo della scheda: scheletro, errore, avvisi, nessun collegamento oppure
   * le opzioni di viaggio (chiuse) con cambi e tratti a piedi.
   * @param vista { stato, esito, opzioni, modo, scadenza, orario, errore, piedi, aperto }
   * @param etichetta funzione id fermata → nome breve
   */
  function esito(vista, etichetta) {
    if (vista.stato === 'idle' || vista.stato === 'caricamento') {
      // Stessa griglia delle righe vere: minuti a sinistra, due righe a destra.
      const rigaSchema = '<div class="schema-riga" aria-hidden="true">' +
        '<span class="schema-barra schema-minuti"></span>' +
        '<span class="schema-corpo"><span class="schema-barra schema-orari"></span>' +
        '<span class="schema-barra schema-meta"></span></span></div>';
      return '<div class="schema" role="status" aria-label="Calcolo del percorso" aria-busy="true">' +
        rigaSchema + rigaSchema + rigaSchema + '</div>';
    }
    if (vista.stato === 'errore') {
      return '<div class="avviso-app avviso-app-errore" role="alert">' +
        Icone.svg('circle-x', 16) +
        '<div class="avviso-app-testo"><span>Percorso non calcolato. Controlla la connessione.</span>' +
        '<details class="errore-dettagli"><summary>Dettagli</summary><code>' + esc(vista.errore) + '</code></details>' +
        '<button type="button" class="avviso-app-azione" data-azione="riprova-percorso">Riprova</button></div></div>';
    }
    if (vista.stato === 'piedi') {
      return '<div class="avviso-app avviso-app-info" role="status">' +
        Icone.svg('info', 16) +
        '<div class="avviso-app-testo"><span>Partenza e arrivo distano ' + vista.piedi.metri +
        ' m: ci arrivi a piedi in circa ' + vista.piedi.minuti + ' min.</span></div></div>' + navigaHTML();
    }
    if (vista.stato === 'messaggio') {
      const codice = vista.esito && vista.esito.errore;
      let testo = 'Percorso non disponibile per queste fermate.';
      if (codice === 'senza-orari') testo = 'Nessuna fermata con orari entro ' + (vista.camminata || 10) + ' min a piedi: scegli una fermata bus vicina o aumenta i minuti a piedi.';
      return '<div class="avviso-app avviso-app-info" role="status">' +
        Icone.svg('info', 16) + '<div class="avviso-app-testo">' + esc(testo) + '</div></div>';
    }
    if (vista.stato === 'nessuno') {
      const testo = vista.modo === 'arrivo'
        ? 'Nessun viaggio arriva entro le ' + esc(vista.orario || '') + '.'
        : 'Nessun viaggio a quest\'ora: di domenica e in tarda serata i bus sono pochi.';
      return '<div class="avviso-app avviso-app-info" role="status">' +
        Icone.svg('info', 16) +
        '<div class="avviso-app-testo"><span>' + testo + '</span>' +
        '<button type="button" class="avviso-app-azione" data-azione="prova-domani">Prova domani alle 08:00</button></div></div>';
    }

    const opzioni = vista.opzioni && vista.opzioni.length ? vista.opzioni : [vista.esito];
    let html =
      // Riempito dall'app con il passaggio reale del primo bus (o l'avviso
      // che per i treni vale l'orario programmato).
      '<div class="live-percorso" id="live-percorso" hidden></div>' +
      '<div class="opzioni">' +
      opzioni.map((e, indice) => opzioneHTML(e, indice, vista, etichetta)).join('') + '</div>' +
      // La navigazione arriva dopo le alternative: prima si sceglie il viaggio,
      // poi si parte. In cima spingeva il confronto degli orari più in basso.
      navigaHTML();
    html += '<div class="avviso nota-tracciato" id="nota-tracciato" hidden>' +
      Icone.svg('triangle-alert', 16) +
      '<span>Senza tracciato: sulla mappa è una linea tratteggiata.</span></div>';
    return html;
  }

  const API = {
    controlli: controlli,
    esito: esito,
    dettaglio: dettaglioHTML,
    arriviUniti: arriviUniti,
    chiaveLinea: chiaveLinea,
    lineeElenco: lineeElenco,
    filtraLinea: filtraLinea,
    filtraPedana: filtraPedana,
    prossimaCorsaStessaLinea: prossimaCorsaStessaLinea,
    preparaProposteTratte: preparaProposteTratte,
    chiaviDaSaltare: chiaviDaSaltare,
    minutiA: minutiA,
    accessibilitaTrattaHTML: accessibilitaTrattaHTML,
    curvaPunti: curvaPunti,
    curvaHTML: curvaHTML,
    ICONA_PEDANA: ICONA_PEDANA
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else globale.VistaPercorso = API;
})(typeof window !== 'undefined' ? window : globalThis);
