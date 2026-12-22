const globale = typeof window !== 'undefined' ? window : globalThis;


  // Pesi in secondi equivalenti (Parte 7.1). Un unico posto da tarare.
  const PESI = {
    CAMBIO: 300,
    CAMMINO: 1.3,
    ATTESA: 0.6,
    RITARDO: 1.0,
    AFFIDABILITA: 120
  };

  const SOGLIE = {
    RITARDO_VISIBILE: 120,      // sotto i 2 minuti non si mostra nulla
    RITARDO_ABBANDONO: 900,     // oltre 15 min la corsa è da scartare
    OSSERVAZIONI_MINIME: 5,     // sotto, l'affidabilità resta neutra
    OSSERVAZIONI_MAX: 500,      // tetto per singola linea
    OSSERVAZIONI_TOTALI_MAX: 5000,
    GIORNI_STORICO: 30,
    RITARDO_MASSIMO: 1800       // oltre mezz'ora è rumore, non ritardo
  };

  /*
   * Confidenza live calibrata sull'anticipo e sull'età del feed.
   * Snapshot BusOne 20/12/2026: MAE 59 s vicino all'arrivo (entro 2 min),
   * 87 s tra 3 e 10 min. Le ancore sono i MAE misurati per fascia di
   * anticipo; l'età del feed aggiunge incertezza dopo 30 s (più peso vicino
   * all'arrivo). La confidenza è la probabilità stimata di restare entro
   * ±120 s, con MAE ≈ 0,8 σ e una coda logistica; il tetto è 0,92 perché
   * nessuna riga live deve dichiarare una certezza piena.
   */
  const TOLLERANZA_LIVE_SEC = 120;
  const ERRORE_LIVE_ANCORE = [
    [30, 56], [90, 71], [150, 79], [240, 82], [360, 86], [510, 86], [750, 93]
  ];
  function erroreAttesoSecondi(leadSecondi, etaSecondi) {
    const lead = leadSecondi == null || leadSecondi === '' ? null : Number(leadSecondi);
    const anticipo = Number.isFinite(lead) ? Math.max(0, lead) : 750;
    let base = ERRORE_LIVE_ANCORE[ERRORE_LIVE_ANCORE.length - 1][1];
    if (anticipo <= ERRORE_LIVE_ANCORE[0][0]) {
      base = ERRORE_LIVE_ANCORE[0][1];
    } else {
      for (let i = 1; i < ERRORE_LIVE_ANCORE.length; i += 1) {
        const da = ERRORE_LIVE_ANCORE[i - 1];
        const a = ERRORE_LIVE_ANCORE[i];
        if (anticipo <= a[0]) {
          base = da[1] + (a[1] - da[1]) * (anticipo - da[0]) / (a[0] - da[0]);
          break;
        }
      }
    }
    const eta = etaSecondi == null || etaSecondi === '' ? 0 : Number(etaSecondi);
    const etaSec = Number.isFinite(eta) ? Math.max(0, eta) : 0;
    const peso = anticipo <= 120 ? 0.45 : 0.05;
    const invecchiamento = Math.min(30, Math.max(0, etaSec - 30) * peso);
    return base + invecchiamento;
  }
  function confidenzaLive(opzioni) {
    const o = opzioni || {};
    const mae = Math.max(1, erroreAttesoSecondi(o.leadSecondi, o.etaSecondi));
    const z = TOLLERANZA_LIVE_SEC / (mae * 1.2533);
    const cdf = 1 / (1 + Math.exp(-1.702 * z));
    return Math.round(Math.max(0.35, Math.min(0.92, 2 * cdf - 1)) * 1000) / 1000;
  }

  /* ------------------------------------------------------------------ *
   * Livello 1 — ritardo reale e cambi a rischio
   * ------------------------------------------------------------------ */

  // Probabilità di perdere un cambio dato il buffer effettivo.
  // Con una distribuzione osservata (o le sue percentuali) si calcola la
  // quota di casi sopra il buffer; senza dati si usano le soglie storiche
  // 60/120/180 secondi come prior prudente.
  function probabilitaDaStatistiche(buffer, statisticheBuffer) {
    const s = statisticheBuffer || {};
    const p50 = Number(s.p50 != null ? s.p50 : s.mediana);
    const p80 = Number(s.p80);
    const p90 = Number(s.p90);
    if (!Number.isFinite(p50) || !Number.isFinite(p80) || !Number.isFinite(p90)) return null;
    if (buffer < p50) return Math.max(0.55, Math.min(0.98, 0.8 + (p50 - buffer) / 600));
    if (buffer < p80) return 0.5 + 0.3 * (p80 - buffer) / Math.max(1, p80 - p50);
    if (buffer < p90) return 0.2 + 0.3 * (p90 - buffer) / Math.max(1, p90 - p80);
    return Math.max(0.02, 0.2 * Math.exp(-(buffer - p90) / 300));
  }

  function probabilitaCambio(bufferSecondi, opzioni) {
    const o = opzioni && typeof opzioni === 'object' ? opzioni : {};
    const margine = Math.max(0, Number(o.margine) || 0);
    const buffer = Number(bufferSecondi);
    if (!Number.isFinite(buffer)) return 0;
    const netto = buffer - margine;
    const distribuzione = Array.isArray(o.distribuzione)
      ? o.distribuzione.map((v) => Number(v)).filter((v) => Number.isFinite(v))
      : null;
    if (distribuzione && distribuzione.length) {
      const sopra = distribuzione.filter((v) => v > netto).length;
      // Lisciatura di Laplace: un campione piccolo non arriva mai a 0 o 1.
      const p = (sopra + 0.5) / (distribuzione.length + 1);
      return Math.round(Math.max(0.02, Math.min(0.98, p)) * 1000) / 1000;
    }
    if (o.statistiche) {
      const p = probabilitaDaStatistiche(netto, o.statistiche);
      if (p != null) return Math.round(p * 1000) / 1000;
    }
    // Prior storico: stesse soglie di prima quando non ci sono osservazioni.
    if (netto < 0) return 0.9;
    if (netto < 60) return 0.9;
    if (netto < 120) return 0.7;
    if (netto < 180) return 0.4;
    return 0.05;
  }

  // Il ritardo che conta: prima il live, poi la mediana dello storico. Il
  // secondo è una stima, ma è meglio di un cambio dichiarato sicuro quando la
  // linea che arriva è cronica.
  function ritardoEffettivo(tappa) {
    if (!tappa) return 0;
    const live = Number(tappa.ritardoLive);
    if (Number.isFinite(live)) return Math.max(0, live);
    const previsto = Number(tappa.ritardoPrevisto);
    return Number.isFinite(previsto) ? Math.max(0, previsto) : 0;
  }

  // Ritardo all'arrivo della corsa: quello misurato alla fermata di discesa
  // se c'è, altrimenti il ritardo alla salita o la stima storica.
  function ritardoArrivo(tappa) {
    if (!tappa) return 0;
    const arrivo = Number(tappa.ritardoArrivo);
    if (Number.isFinite(arrivo)) return Math.max(0, arrivo);
    return ritardoEffettivo(tappa);
  }

  // Buffer effettivo = attesa prevista, più l'eventuale ritardo della corsa
  // successiva, meno il ritardo all'arrivo e il margine di accessibilità.
  function bufferEffettivo(tappaArrivo, tappaPartenza) {
    if (!tappaArrivo || !tappaPartenza) return null;
    const arrivo = Number(tappaArrivo.arrivo);
    const partenza = Number(tappaPartenza.partenza);
    if (!Number.isFinite(arrivo) || !Number.isFinite(partenza)) return null;
    const prossimo = Number(tappaPartenza.ritardoPartenza);
    const margine = Math.max(0, Number(tappaArrivo.margineAccessibilita) || 0);
    return partenza + (Number.isFinite(prossimo) ? Math.max(0, prossimo) : 0) -
      arrivo - ritardoArrivo(tappaArrivo) - margine;
  }

  function tipoCambio(arrivo, partenza) {
    const tipo = (t) => {
      if (!t) return 'bus';
      const linea = String(t.linea || '').toUpperCase();
      if (linea === 'MEX') return 'mex';
      if (t.tipo === 1 || t.tipo === 2 || /^(REG|RV|FR|IC|EC|AV)$/i.test(linea)) return 'treno';
      return 'bus';
    };
    const a = tipo(arrivo);
    const b = tipo(partenza);
    if (a === 'mex' || b === 'mex') return 'mex';
    if (a === 'treno' || b === 'treno') return 'treno';
    return 'bus';
  }

  // Elenca solo i cambi che rischiano davvero: sotto il 50% non è un
  // problema da mostrare, è la normalità di un cambio fatto bene.
  function rischioCambi(tappe) {
    const rischi = [];
    if (!Array.isArray(tappe)) return rischi;
    for (let i = 0; i < tappe.length - 1; i += 1) {
      const corrente = tappe[i];
      const dopo = tappe[i + 1];
      const buffer = bufferEffettivo(corrente, dopo);
      if (buffer === null) continue;
      const dati = {
        distribuzione: corrente && corrente.distribuzione,
        statistiche: corrente && corrente.statistiche
      };
      const probabilita = probabilitaCambio(buffer, dati);
      if (probabilita <= 0.5) continue;
      const live = haRitardo(corrente);
      const ritardo = Math.max(ritardoEffettivo(corrente), ritardoArrivo(corrente));
      const tipo = tipoCambio(corrente, dopo);
      const margine = Math.max(0, Number(corrente && corrente.margineAccessibilita) || 0);
      rischi.push({
        indice: i,
        buffer,
        probabilita,
        tipoCambio: tipo,
        margineAccessibilita: margine,
        stima: !live && ritardo > 0,
        motivo: ritardo > 0
          ? (live ? 'ritardo di ' : 'ritardo previsto di ') +
            Math.round(ritardo / 60) + ' min sulla corsa che arriva' +
            (margine >= 60 ? ' (margine accessibilità ' + Math.round(margine / 60) + ' min)' : '')
          : 'attesa di ' + Math.round(buffer / 60) + ' min: troppo poca' +
            (margine >= 60 ? ' (margine accessibilità ' + Math.round(margine / 60) + ' min)' : '')
      });
    }
    return rischi;
  }

  // Ritardo che si propaga alle tappe successive: chi arriva in ritardo parte
  // in ritardo, e il ritardo si somma finché non c'è margine per recuperarlo.
  function ritardoCascata(tappe) {
    if (!Array.isArray(tappe)) return 0;
    let accumulato = 0;
    tappe.forEach((tappa) => {
      accumulato = Math.max(accumulato,
        ritardoEffettivo(tappa),
        ritardoPartenzaTappa(tappa),
        Number.isFinite(Number(tappa && tappa.ritardoArrivo)) ? Math.max(0, Number(tappa.ritardoArrivo)) : 0);
    });
    return accumulato;
  }

  function ritardoPartenzaTappa(tappa) {
    if (!tappa) return 0;
    const partenza = Number(tappa.ritardoPartenza);
    return Number.isFinite(partenza) ? Math.max(0, partenza) : ritardoEffettivo(tappa);
  }

  /**
   * Ritardi propagati per ogni tappa: partir dal ritardo alla salita, togliere
   * il recupero tipico in corsa (10% fino a 2 minuti), usare il dato reale
   * alla discesa quando c'è. Restituisce anche gli orari aggiornati.
   * `opzioni.ritardiArrivo` è un array allineato alle tappe.
   */
  function propagaRitardi(tappe, valori, opzioni) {
    const corsa = Array.isArray(tappe) ? tappe : [];
    const scarti = Array.isArray(valori) ? valori : [];
    const o = opzioni || {};
    const arrivi = Array.isArray(o.ritardiArrivo) ? o.ritardiArrivo : [];
    return corsa.map((tappa, indice) => {
      const t = tappa || {};
      const livePartenza = Number.isFinite(Number(scarti[indice])) && scarti[indice] !== null
        ? Math.round(Number(scarti[indice])) : null;
      const liveArrivo = Number.isFinite(Number(arrivi[indice])) && arrivi[indice] != null
        ? Math.round(Number(arrivi[indice])) : (Number.isFinite(Number(t.ritardoArrivo)) ? Math.round(Number(t.ritardoArrivo)) : null);
      const stima = !Number.isFinite(Number(t.ritardoPrevisto)) ? null : Math.round(Number(t.ritardoPrevisto));
      const partenza = livePartenza != null ? livePartenza
        : (liveArrivo != null ? liveArrivo : (stima != null ? stima : 0));
      const recupero = Math.min(30, Math.round(Math.max(0, partenza) * 0.05));
      const arrivo = liveArrivo != null ? liveArrivo : Math.max(0, partenza - recupero);
      const fonte = livePartenza != null || liveArrivo != null ? 'live'
        : (stima != null ? 'storico' : 'programmato');
      const stato = fonte === 'live' ? 'live' : (fonte === 'storico' ? 'stimato' : 'programmato');
      const anticipo = Array.isArray(o.leadSecondi) ? o.leadSecondi[indice] : null;
      const eta = Array.isArray(o.etaSecondi) ? o.etaSecondi[indice] : null;
      const confidenza = stato === 'live'
        ? confidenzaLive({ leadSecondi: anticipo, etaSecondi: eta })
        : (stato === 'stimato' ? 0.5 : 0.6);
      return {
        indice: indice,
        ritardoPartenza: Math.max(0, partenza),
        ritardoArrivo: Math.max(0, arrivo),
        partenzaStimata: Math.round(Number(t.partenza) || 0) + Math.max(0, partenza),
        arrivoStimato: Math.round(Number(t.arrivo) || 0) + Math.max(0, arrivo),
        fonte: fonte,
        stato: stato,
        confidenza: confidenza
      };
    });
  }

  // `null` e `undefined` non sono zero: sono «HelloBus non ha risposto per
  // questa corsa». Confonderli con zero faceva sembrare in orario un viaggio
  // di cui conoscevamo una tappa sola.
  function haRitardo(tappa) {
    if (!tappa || tappa.ritardoLive == null || tappa.ritardoLive === '') return false;
    return Number.isFinite(Number(tappa.ritardoLive));
  }

  // 1 = tutto in orario, 0.2 = ritardo grave o cambio a rischio, null = non
  // abbiamo ricevuto niente da HelloBus per nessuna tappa.
  function affidabilitaRealtime(tappe) {
    if (!Array.isArray(tappe) || !tappe.length) return null;
    const conDato = tappe.filter(haRitardo);
    if (!conDato.length) return null;
    const ritardi = conDato.map((t) => Math.max(0, Number(t.ritardoLive)));
    const massimo = Math.max.apply(null, ritardi);
    const gravi = ritardi.filter((r) => r > 300).length;
    const rischi = rischioCambi(tappe).length;
    if (massimo > 600 || rischi > 0) return 0.2;
    if (massimo > 120 || gravi > 1) return 0.5;
    if (massimo > 0) return 0.8;
    return 1;
  }

  // Quante corse hanno davvero un ritardo noto. Serve a non spacciare per
  // «in orario» un viaggio in cui il feed ha risposto solo per una tappa. Da
  // quando anche i treni hanno il loro GTFS-RT, il verdetto copre tutte le
  // corse; `treni` resta per la diagnostica di campo.
  function coperturaRealtime(tappe) {
    if (!Array.isArray(tappe)) return { corse: 0, note: 0, treni: false, completa: false };
    const note = tappe.filter(haRitardo).length;
    return {
      corse: tappe.length,
      note: note,
      treni: tappe.some((t) => t && (t.tipo === 1 || t.tipo === 2)),
      completa: tappe.length > 0 && note === tappe.length
    };
  }

  // Una corsa si scarta se è troppo in ritardo per essere ancora quella che
  // l'utente aspetta, o se HelloBus dice che la linea non è gestita.
  function corsaDaScartare(tappa) {
    if (!tappa) return false;
    if (tappa.nonGestita === true || tappa.cancellata === true) return true;
    const ritardo = Number(tappa.ritardoLive);
    return Number.isFinite(ritardo) && ritardo > SOGLIE.RITARDO_ABBANDONO;
  }

  /* ------------------------------------------------------------------ *
   * Livello 2 — storico locale, mediana e dispersione
   * ------------------------------------------------------------------ */

  function mediana(valori) {
    if (!valori.length) return null;
    const ordinati = valori.slice().sort((a, b) => a - b);
    const mezzo = Math.floor(ordinati.length / 2);
    return ordinati.length % 2 ? ordinati[mezzo] : (ordinati[mezzo - 1] + ordinati[mezzo]) / 2;
  }

  function percentileOrdinato(valori, q) {
    if (!valori.length) return null;
    const pos = (valori.length - 1) * Math.max(0, Math.min(1, q));
    const basso = Math.floor(pos);
    const alto = Math.ceil(pos);
    if (basso === alto) return valori[basso];
    return valori[basso] + (valori[alto] - valori[basso]) * (pos - basso);
  }

  function percentilePonderato(coppie, q) {
    if (!coppie.length) return null;
    const totale = coppie.reduce((s, c) => s + c.peso, 0);
    if (!(totale > 0)) return null;
    const obiettivo = Math.max(0, Math.min(1, q)) * totale;
    let cumulato = 0;
    for (let i = 0; i < coppie.length; i += 1) {
      cumulato += coppie[i].peso;
      if (cumulato >= obiettivo) return coppie[i].valore;
    }
    return coppie[coppie.length - 1].valore;
  }

  // Mediana e MAD invece di media e deviazione standard: un bus in ritardo di
  // mezz'ora non deve spostare la stima di tutti gli altri giorni. I dati
  // recenti pesano di più; con timestamp uguali il peso è uniforme.
  function statistiche(osservazioni) {
    const grezzi = (Array.isArray(osservazioni) ? osservazioni : [])
      .map((o) => ({
        ritardo: Math.max(-300, Math.min(SOGLIE.RITARDO_MASSIMO, Number(o && o.ritardo))),
        ts: Number(o && o.ts)
      }))
      .filter((o) => Number.isFinite(o.ritardo))
      .slice(-SOGLIE.OSSERVAZIONI_MAX);
    const valori = grezzi.map((o) => o.ritardo);
    if (!valori.length) {
      return { n: 0, mediana: null, mad: null, affidabilita: 0.5, ritardoPrevisto: null,
        p50: null, p80: null, p90: null };
    }
    const m = mediana(valori);
    const scarti = valori.map((v) => Math.abs(v - m));
    const mad = mediana(scarti);
    const tempi = grezzi.map((o) => o.ts).filter((t) => Number.isFinite(t) && t > 0);
    const conTempi = tempi.length === grezzi.length && tempi.length > 0;
    const varia = conTempi && (Math.max.apply(null, tempi) - Math.min.apply(null, tempi) > 3600000);
    let p50 = m;
    let p80 = percentileOrdinato(valori.slice().sort((a, b) => a - b), 0.8);
    let p90 = percentileOrdinato(valori.slice().sort((a, b) => a - b), 0.9);
    if (varia) {
      const massimo = Math.max.apply(null, tempi);
      const coppie = grezzi.map((o) => {
        const giorni = Math.max(0, (massimo - o.ts) / (24 * 3600 * 1000));
        return { valore: o.ritardo, peso: Math.max(0.1, Math.exp(-giorni / 14)) };
      }).sort((a, b) => a.valore - b.valore);
      p50 = percentilePonderato(coppie, 0.5);
      p80 = percentilePonderato(coppie, 0.8);
      p90 = percentilePonderato(coppie, 0.9);
    }
    let affidabilita = 0.5;
    if (valori.length >= SOGLIE.OSSERVAZIONI_MINIME) {
      if (mad <= 60) affidabilita = 0.95;
      else if (mad <= 180) affidabilita = 0.75;
      else if (mad <= 300) affidabilita = 0.55;
      else affidabilita = 0.3;
    }
    return {
      n: valori.length, mediana: m, mad: mad, affidabilita: affidabilita,
      ritardoPrevisto: m, p50: p50, p80: p80, p90: p90
    };
  }

  // Aggiunge un'osservazione tenendo il tetto per linea e quello totale.
  // Nessuna coordinata, nessun identificativo di dispositivo: solo i campi
  // utili alla stima. Direzione, fermata e fonte si salvano solo se presenti.
  function registraOsservazione(elenco, osservazione, adesso) {
    const ora = Number.isFinite(Number(adesso)) ? Number(adesso) : Date.now();
    const lista = (Array.isArray(elenco) ? elenco : []).filter((o) => o && Number.isFinite(Number(o.ritardo)));
    const ritardo = Math.max(-300, Math.min(SOGLIE.RITARDO_MASSIMO, Number(osservazione && osservazione.ritardo)));
    if (!Number.isFinite(ritardo)) return lista;
    const voce = {
      linea: String((osservazione && osservazione.linea) || ''),
      giorno: Number((osservazione && osservazione.giorno) || 0),
      ora: Number((osservazione && osservazione.ora) || 0),
      ritardo,
      ts: ora
    };
    if (osservazione && osservazione.direzione != null && osservazione.direzione !== '') {
      voce.direzione = String(osservazione.direzione);
    }
    if (osservazione && osservazione.fermata != null && osservazione.fermata !== '') {
      voce.fermata = String(osservazione.fermata);
    }
    if (osservazione && osservazione.fonte) voce.fonte = String(osservazione.fonte);
    lista.push(voce);
    const limite = ora - SOGLIE.GIORNI_STORICO * 24 * 3600 * 1000;
    const recenti = lista.filter((o) => o.ts >= limite);
    // Tetto per linea: una linea molto osservata non cancella le altre.
    const perLinea = new Map();
    const limitate = [];
    for (let i = recenti.length - 1; i >= 0; i -= 1) {
      const linea = String(recenti[i].linea || '');
      const conteggio = perLinea.get(linea) || 0;
      if (conteggio >= SOGLIE.OSSERVAZIONI_MAX) continue;
      perLinea.set(linea, conteggio + 1);
      limitate.push(recenti[i]);
    }
    limitate.reverse();
    return limitate.slice(-SOGLIE.OSSERVAZIONI_TOTALI_MAX);
  }

  // Statistiche della linea: fascia (+ direzione, se indicata), poi giorno,
  // poi tutta la linea. Un livello si usa solo se ha abbastanza osservazioni.
  function statisticheLinea(elenco, linea, giorno, ora, extra) {
    const o = extra && typeof extra === 'object' ? extra : {};
    const dellaLinea = (Array.isArray(elenco) ? elenco : []).filter((v) => v && String(v.linea) === String(linea));
    if (!dellaLinea.length) return null;
    const minimo = SOGLIE.OSSERVAZIONI_MINIME;
    const direzione = o.direzione != null && o.direzione !== '' ? String(o.direzione) : null;
    let perFascia = dellaLinea.filter((v) => Number(v.giorno) === Number(giorno) && Number(v.ora) === Number(ora));
    if (direzione) perFascia = perFascia.filter((v) => v.direzione != null && String(v.direzione) === direzione);
    if (perFascia.length >= minimo) return Object.assign(statistiche(perFascia), { livello: direzione ? 'direzione' : 'fascia' });
    const perGiorno = dellaLinea.filter((v) => Number(v.giorno) === Number(giorno));
    if (perGiorno.length >= minimo) return Object.assign(statistiche(perGiorno), { livello: 'giorno' });
    if (dellaLinea.length >= minimo) return Object.assign(statistiche(dellaLinea), { livello: 'linea' });
    return Object.assign(statistiche(dellaLinea), { livello: 'linea' });
  }

  /**
   * Giudizio leggibile sullo storico di un'intera alternativa. Si ferma a
   * «dati insufficienti» invece di trasformare cinque campioni in un verdetto:
   * il numero di osservazioni e la finestra restano sempre visibili.
   */
  function giudizioAffidabilita(elenco, tappe, giorno) {
    const corsa = (Array.isArray(tappe) ? tappe : [])
      .filter((tappa) => tappa && tappa.linea);
    const coperte = [];
    corsa.forEach((tappa) => {
      const stats = statisticheLinea(elenco, tappa.linea, giorno,
        Math.floor(Number(tappa.partenza || 0) / 3600) % 24,
        { direzione: tappa.direzione, fermata: tappa.fermata });
      if (!stats || stats.n < SOGLIE.OSSERVAZIONI_MINIME || stats.mediana == null) return;
      coperte.push({
        linea: String(tappa.linea),
        n: stats.n,
        mediana: Math.max(0, Number(stats.mediana) || 0)
      });
    });
    const totale = corsa.length;
    if (!coperte.length) {
      return {
        testo: 'Dati insufficienti',
        dettaglio: 'Servono almeno ' + SOGLIE.OSSERVAZIONI_MINIME +
          ' osservazioni per corsa. Lo storico è locale e copre gli ultimi ' + SOGLIE.GIORNI_STORICO + ' giorni.',
        classe: 'insufficiente',
        n: 0,
        finestra: SOGLIE.GIORNI_STORICO,
        coperte: 0,
        totale: totale,
        parziale: totale > 0,
        mediana: null
      };
    }
    const mediana = Math.max.apply(null, coperte.map((voce) => voce.mediana));
    const n = coperte.reduce((somma, voce) => somma + voce.n, 0);
    let testo;
    let classe;
    if (mediana <= 120) {
      testo = 'Di solito in orario';
      classe = 'buona';
    } else if (mediana <= 300) {
      testo = 'Di solito +2–5 min';
      classe = 'media';
    } else if (mediana <= 600) {
      testo = 'Spesso +5–10 min';
      classe = 'scarsa';
    } else {
      testo = 'Spesso oltre 10 min';
      classe = 'scarsa';
    }
    const parziale = coperte.length < totale;
    return {
      testo: testo,
      dettaglio: testo + ': ' + n + ' osservazioni negli ultimi ' + SOGLIE.GIORNI_STORICO +
        ' giorni' + (parziale ? ' su ' + coperte.length + ' di ' + totale + ' corse' : '') +
        '. Dati dello storico locale del dispositivo, non un verdetto assoluto.',
      classe: classe,
      n: n,
      finestra: SOGLIE.GIORNI_STORICO,
      coperte: coperte.length,
      totale: totale,
      parziale: parziale,
      mediana: mediana
    };
  }

  /* ------------------------------------------------------------------ *
   * Livello 3 — contesto: meteo, ora, giorno, eventi
   * ------------------------------------------------------------------ */

  const FESTIVI = {
    // Calcolati per anno: Pasqua con l'algoritmo di Gauss, le altre sono fisse.
    2026: ['2026-01-01', '2026-01-06', '2026-04-06', '2026-04-25', '2026-05-01', '2026-06-02', '2026-08-15', '2026-11-01', '2026-12-08', '2026-12-25', '2026-12-26'],
    2027: ['2027-01-01', '2027-01-06', '2027-03-29', '2027-04-25', '2027-05-01', '2027-06-02', '2027-08-15', '2027-11-01', '2027-12-08', '2027-12-25', '2027-12-26']
  };

  function isoData(data) {
    const d = data instanceof Date ? data : new Date(data);
    if (Number.isNaN(d.getTime())) return null;
    const mese = String(d.getMonth() + 1).padStart(2, '0');
    const giorno = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + mese + '-' + giorno;
  }

  function festivo(data) {
    const iso = isoData(data);
    if (!iso) return false;
    const anno = FESTIVI[Number(iso.slice(0, 4))];
    return !!(anno && anno.indexOf(iso) !== -1);
  }

  function oraDi(data) {
    const d = data instanceof Date ? data : new Date(data);
    return Number.isNaN(d.getTime()) ? null : d.getHours();
  }

  // Aggiustamento meteo in secondi. Pioggia e vento pesano sul cammino, il
  // caldo e il freddo sull'attesa: sono i due pezzi che l'utente sente.
  function aggiustamentoMeteo(meteo, camminoMetri, attesaSecondi) {
    if (!meteo || typeof meteo !== 'object') return 0;
    const pioggia = Number(meteo.precipitazione);
    const vento = Number(meteo.vento);
    const temperatura = Number(meteo.temperatura);
    const cammino = Math.max(0, Number(camminoMetri) || 0);
    const attesa = Math.max(0, Number(attesaSecondi) || 0);
    let extra = 0;
    if (Number.isFinite(pioggia) && pioggia > 0.5 && cammino > 500) extra += cammino * 0.5 * 0.9;
    if (Number.isFinite(vento) && vento > 30) extra += cammino * 0.2 * 0.9;
    if (Number.isFinite(temperatura) && (temperatura > 35 || temperatura < 0)) extra += attesa * 0.2;
    return Math.round(extra);
  }

  // Rush hour e notte: non cambiano la verità del percorso, cambiano cosa
  // conviene. Valori in secondi, coerenti con i pesi.
  function aggiustamentoOra(data, cambi, attesaSecondi) {
    const ora = oraDi(data);
    if (ora === null) return 0;
    const nCambi = Math.max(0, Number(cambi) || 0);
    const attesa = Math.max(0, Number(attesaSecondi) || 0);
    let extra = 0;
    const rush = (ora >= 7 && ora <= 9) || (ora >= 17 && ora <= 19);
    if (rush) extra += Math.max(0, nCambi - 1) * 60;
    if (ora >= 22 || ora <= 6) {
      if (attesa > 900) extra += 120;
    }
    return extra;
  }

  // Eventi e disruzioni: si scarta una soluzione se tocca una fermata chiusa
  // o una linea deviata dentro la finestra dell'evento.
  function dentroFinestra(evento, quando) {
    if (!evento || !evento.data) return false;
    const data = quando instanceof Date ? quando : new Date(quando);
    if (Number.isNaN(data.getTime())) return false;
    if (isoData(data) !== String(evento.data)) return false;
    const ora = oraDi(data);
    if (ora === null) return true;
    const inizio = evento.ora_inizio ? Number(String(evento.ora_inizio).split(':')[0]) : 0;
    const fine = evento.ora_fine ? Number(String(evento.ora_fine).split(':')[0]) : 24;
    return ora >= inizio && ora < fine;
  }

  function disturboAttivo(eventi, quando) {
    const lista = Array.isArray(eventi) ? eventi : [];
    return lista.filter((evento) => dentroFinestra(evento, quando));
  }

  function toccaDisturbo(tappe, disturbi) {
    const colpiti = [];
    (Array.isArray(tappe) ? tappe : []).forEach((tappa) => {
      const linee = (disturbi || []).reduce((acc, d) => acc.concat(d.linee_deviate || []), []);
      const fermate = (disturbi || []).reduce((acc, d) => acc.concat(d.fermate_chiuse || []), []);
      const linea = String((tappa && tappa.linea) || '');
      const fermata = String((tappa && (tappa.fermataId || tappa.id)) || '');
      if (linee.indexOf(linea) !== -1) colpiti.push({ tipo: 'linea', valore: linea });
      if (fermata && fermate.indexOf(fermata) !== -1) colpiti.push({ tipo: 'fermata', valore: fermata });
    });
    return colpiti;
  }

  /* ------------------------------------------------------------------ *
   * Livello 4 — memoria direzionale e uscita consigliata
   * ------------------------------------------------------------------ */

  // Unisce il ritardo live (se c'è) con lo storico della linea, direzione e
  // fascia. Restituisce quando uscire: mai più di 6 minuti dopo l'orario
  // previsto e con almeno 2 minuti di margine alla fermata. Senza live né
  // storico sufficiente non inventa un consiglio.
  function pianoUscita(opzioni) {
    const o = opzioni && typeof opzioni === 'object' ? opzioni : {};
    const partenza = Number(o.partenza);
    if (!Number.isFinite(partenza)) return null;
    const cammino = Math.max(0, Number(o.cammino) || 0);
    const live = o.ritardoLive == null || o.ritardoLive === '' ? null : Number(o.ritardoLive);
    const liveOk = Number.isFinite(live);
    const s = o.statistiche && Number(o.statistiche.n) >= SOGLIE.OSSERVAZIONI_MINIME &&
      Number.isFinite(Number(o.statistiche.mediana)) ? o.statistiche : null;
    if (!liveOk && !s) return null;
    const atteso = Math.max(-180, Math.min(600, liveOk ? live : Number(s.mediana)));
    const prudenza = liveOk ? 0 : Math.min(180, Math.max(0, Number(s.mad) || 0));
    const margine = Math.max(120, Number(o.margine) || 0);
    const prevista = Math.round(partenza - cammino);
    const uscita = Math.min(prevista + 360, Math.max(0, Math.round(partenza + atteso - prudenza - cammino - margine)));
    const scarto = uscita - prevista;
    if (Math.abs(scarto) < 60) return null;
    return { uscita: uscita, minuti: Math.round(scarto / 60), prima: scarto < 0,
      fonte: liveOk ? 'live' : 'storico' };
  }

  /* ------------------------------------------------------------------ *
   * Livello 6 — previsione d'arrivo con banda e fiducia
   * ------------------------------------------------------------------ */

  // La banda nasce da ciò che sappiamo davvero: confidenza live e copertura,
  // dispersione storica (MAD), cambi a rischio e meteo. Senza live né storico
  // restituisce null: meglio l'orario che una fascia inventata.
  function previsioneViaggio(opzioni) {
    const o = opzioni && typeof opzioni === 'object' ? opzioni : {};
    const arrivo = Number(o.arrivo);
    const tappe = Array.isArray(o.tappe) ? o.tappe.filter(Boolean) : [];
    if (!Number.isFinite(arrivo) || !tappe.length) return null;
    const live = tappe.filter((t) => t.ritardoLive != null && Number.isFinite(Number(t.ritardoLive))).length;
    const storico = tappe.filter((t) => Number.isFinite(Number(t.ritardoPrevisto)) ||
      Number.isFinite(Number(t.affidabilitaStorica)) || Number.isFinite(Number(t.madStorico))).length;
    if (!live && !storico) return null;
    const completo = live === tappe.length;
    const misto = live > 0 && !completo;
    const confidenze = tappe.map((t) => Number(t.confidenzaStima)).filter(Number.isFinite);
    let conf = completo ? (confidenze.length ? Math.min.apply(null, confidenze) : 0.8)
      : (misto ? 0.68 : Math.min(0.65, Number(o.affidabilitaStorica) || 0.5));
    const mad = tappe.map((t) => Number(t.madStorico)).filter(Number.isFinite);
    const dispersione = o.dispersione != null ? Number(o.dispersione)
      : (mad.length ? Math.max.apply(null, mad) : 240);
    let larghezza = completo ? 90 + (1 - conf) * 360
      : (misto ? 150 + (1 - conf) * 360 : Math.max(120, Math.min(600, dispersione)));
    const rischi = Math.max(0, Number(o.rischi) || 0);
    const extra = Math.max(0, Number(o.extra) || 0);
    larghezza = Math.max(60, Math.min(900, Math.round((larghezza + rischi * 90 + extra) / 30) * 30));
    conf = Math.max(0.2, Math.min(0.92, conf - rischi * 0.1 - extra / 1800));
    const centro = Math.round(arrivo + Math.max(0, Number(o.ritardo) || 0));
    return {
      centro: centro, basso: Math.max(0, centro - larghezza), alto: centro + larghezza,
      larghezza: larghezza,
      livello: conf >= 0.75 ? 'alta' : (conf >= 0.5 ? 'media' : 'bassa'),
      fonte: completo ? 'live' : (misto ? 'misto' : 'storico')
    };
  }

  /* ------------------------------------------------------------------ *
   * Livello 7 — piano B automatico
   * ------------------------------------------------------------------ */

  // Si attiva solo se la soluzione scelta ha un rischio (cambio stretto o
  // corsa soppressa) e esiste un'alternativa con meno rischi, entro 10
  // minuti di costo in più. Altrimenti le alternative restano quelle visibili.
  function pianoRiserva(scelta, opzioni) {
    if (!scelta) return null;
    const lista = (Array.isArray(opzioni) ? opzioni : [])
      .filter((o) => o && o !== scelta && Array.isArray(o.tappe) && o.tappe.length);
    if (!lista.length) return null;
    const rischi = (e) => (Array.isArray(e.rischi) ? e.rischi.length : 0) +
      (e.cancellataLive ? 1 : 0) +
      (e.punteggio && e.punteggio.cambioRischioso && !(e.rischi && e.rischi.length) ? 1 : 0);
    const rScelta = rischi(scelta);
    if (!rScelta) return null;
    const costo = (e) => {
      const p = e && e.punteggio ? e.punteggio : {};
      return Number.isFinite(Number(p.costoCombinato)) ? Number(p.costoCombinato)
        : (Number.isFinite(Number(p.tempoTotale)) ? Number(p.tempoTotale) : Infinity);
    };
    const costoScelta = costo(scelta);
    if (!Number.isFinite(costoScelta)) return null;
    const migliore = lista.slice().sort((a, b) => (rischi(a) - rischi(b)) || (costo(a) - costo(b)))[0];
    const costoMigliore = costo(migliore);
    if (!Number.isFinite(costoMigliore) || rischi(migliore) >= rScelta) return null;
    if (costoMigliore > costoScelta + 600) return null;
    return { indice: opzioni.indexOf(migliore), opzione: migliore,
      minuti: Math.round((costoMigliore - costoScelta) / 60) };
  }

  /* ------------------------------------------------------------------ *
   * Punteggio unificato
   * ------------------------------------------------------------------ */

  function punteggioCombinato(base) {
    const b = base && typeof base === 'object' ? base : {};
    const numero = (valore) => (Number.isFinite(Number(valore)) ? Number(valore) : 0);
    let totale = numero(b.tempoTotale);
    totale += numero(b.cambi) * PESI.CAMBIO;
    totale += numero(b.metriCammino) * PESI.CAMMINO;
    totale += numero(b.tempoAttesa) * PESI.ATTESA;
    totale += numero(b.ritardoLive) * PESI.RITARDO;
    if (Number.isFinite(Number(b.affidabilita))) {
      totale += (0.5 - Number(b.affidabilita)) * PESI.AFFIDABILITA;
    }
    totale += numero(b.aggiustamentoMeteo) + numero(b.aggiustamentoOra) + numero(b.aggiustamentoPersonale);
    return Math.round(totale);
  }

  /* ------------------------------------------------------------------ *
   * Livello 5 — quale suggerimento mostrare
   * ------------------------------------------------------------------ */

  // Priorità della Parte 6.2: prima "il bus è passato", poi "sta arrivando",
  // poi il cambio a rischio, e così via. Uno solo, il più urgente.
  const PRIORITA_SUGGERIMENTI = ['N5', 'N2', 'N3', 'N1', 'N4', 'N6', 'N7', 'N8'];

  function scegliSuggerimento(candidati, ignorati) {
    const scartati = {};
    (Array.isArray(ignorati) ? ignorati : []).forEach((tipo) => {
      if (Number(tipo && tipo.volte) >= 3) scartati[tipo.tipo] = true;
    });
    const validi = (Array.isArray(candidati) ? candidati : [])
      .filter((c) => c && c.tipo && c.testo && !scartati[c.tipo]);
    if (!validi.length) return null;
    return validi.slice().sort((a, b) => {
      const pa = PRIORITA_SUGGERIMENTI.indexOf(a.tipo);
      const pb = PRIORITA_SUGGERIMENTI.indexOf(b.tipo);
      return (pa === -1 ? 99 : pa) - (pb === -1 ? 99 : pb);
    })[0];
  }

  function registraIgnorato(elenco, tipo) {
    const lista = (Array.isArray(elenco) ? elenco : []).filter((v) => v && v.tipo);
    const trovato = lista.filter((v) => v.tipo === tipo)[0];
    if (trovato) {
      trovato.volte = Number(trovato.volte || 0) + 1;
      return lista;
    }
    lista.push({ tipo, volte: 1 });
    return lista;
  }

  // Una spiegazione breve, al massimo due motivi, solo se le soluzioni
  // differiscono davvero (Parte 7.2).
  function spiegaConfronto(scelta, altra) {
    if (!scelta || !altra) return '';
    const motivi = [];
    const cambi = Number(altra.cambi || 0) - Number(scelta.cambi || 0);
    const cammino = Number(altra.metriCammino || 0) - Number(scelta.metriCammino || 0);
    const arrivo = Number(altra.arrivo || 0) - Number(scelta.arrivo || 0);
    if (cambi > 0) motivi.push(cambi + (cambi === 1 ? ' cambio in meno' : ' cambi in meno'));
    const km = (Math.round(cammino / 100) / 10).toFixed(1).replace('.', ',');
    if (cammino > 200) motivi.push(km + ' km a piedi in meno');
    if (arrivo > 300) motivi.push('arrivi ' + Math.round(arrivo / 60) + ' min prima');
    return motivi.slice(0, 2).join(' · ');
  }

  const API = {
    SOGLIE, erroreAttesoSecondi, confidenzaLive, TOLLERANZA_LIVE_SEC,
    probabilitaCambio, ritardoEffettivo, ritardoArrivo, ritardoPartenzaTappa,
    bufferEffettivo, rischioCambi, tipoCambio, ritardoCascata, propagaRitardi,
    affidabilitaRealtime, coperturaRealtime, corsaDaScartare, statistiche, registraOsservazione,
    statisticheLinea, giudizioAffidabilita, pianoUscita, previsioneViaggio, pianoRiserva
  };
  if (typeof window !== 'undefined') window.Intelligenza = API;
export default API;
export { PESI, SOGLIE, erroreAttesoSecondi, confidenzaLive, TOLLERANZA_LIVE_SEC,
  probabilitaCambio, ritardoEffettivo, ritardoArrivo, ritardoPartenzaTappa,
  bufferEffettivo, rischioCambi, tipoCambio, ritardoCascata, propagaRitardi,
  affidabilitaRealtime, coperturaRealtime, corsaDaScartare, mediana, statistiche,
  registraOsservazione, statisticheLinea, giudizioAffidabilita, pianoUscita, previsioneViaggio,
  pianoRiserva, festivo, aggiustamentoMeteo,
  aggiustamentoOra, disturboAttivo, toccaDisturbo, punteggioCombinato, scegliSuggerimento,
  registraIgnorato, spiegaConfronto, PRIORITA_SUGGERIMENTI };
