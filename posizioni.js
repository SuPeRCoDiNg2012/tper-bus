const globale = typeof window !== 'undefined' ? window : globalThis;
const RAGGIO_TERRA = 6371000;

  /** Distanza in metri tra due punti [lat, lon]. */
  function distanzaMetri(a, b) {
    const lat = (a[0] + b[0]) * Math.PI / 360;
    const dlat = (b[0] - a[0]) * Math.PI / 180;
    const dlon = (b[1] - a[1]) * Math.PI / 180;
    const x = dlon * Math.cos(lat);
    return Math.sqrt(x * x + dlat * dlat) * RAGGIO_TERRA;
  }

  /**
   * Vertice del tracciato per ogni fermata della corsa.
   * La tabella arriva come coppie [fermata, vertice, …]; si segue l'ordine
   * della corsa senza tornare indietro, così le linee ad anello prendono
   * l'occorrenza giusta e non sempre la prima.
   */
  function vertici(tabella, fermate) {
    const risultato = [];
    if (!tabella || !tabella.length || !fermate) return risultato;
    let ultimo = 0;
    // Il cursore avanza nella tabella: quando la stessa fermata compare due
    // volte nella corsa (anello o ritorno) la seconda prende l'occorrenza
    // dopo, non di nuovo la prima.
    let cursore = 0;
    for (let i = 0; i < fermate.length; i += 1) {
      const fermata = fermate[i];
      let vertice = -1;
      let prossimo = cursore;
      for (let k = cursore; k < tabella.length; k += 2) {
        if (tabella[k] !== fermata) continue;
        if (tabella[k + 1] < ultimo) continue;
        vertice = tabella[k + 1];
        prossimo = k + 2;
        break;
      }
      if (vertice < 0) continue;
      ultimo = vertice;
      cursore = prossimo;
      risultato[i] = vertice;
    }
    return risultato;
  }

  /**
   * Dove si trova il bus all'istante dato (secondi della giornata della corsa).
   * Restituisce { lat, lon, fermataDa, frazione } oppure null quando la corsa
   * non è ancora partita, è già finita o la geometria non copre quel tratto:
   * meglio nessun puntino che un puntino nel posto sbagliato.
   */
  function stimaPosizione(opzioni) {
    const o = opzioni || {};
    const punti = o.punti;
    const orari = o.orari;
    const fermate = o.fermate;
    const istante = Number(o.istante);
    if (!punti || punti.length < 2) return null;
    if (!orari || !fermate || !isFinite(istante)) return null;
    if (orari.length !== fermate.length || orari.length < 2) return null;
    if (istante <= orari[0] || istante >= orari[orari.length - 1]) return null;

    let segmento = -1;
    for (let i = 0; i < orari.length - 1; i += 1) {
      if (istante >= orari[i] && istante <= orari[i + 1]) { segmento = i; break; }
    }
    if (segmento < 0) return null;

    const tabella = vertici(o.posizioni, fermate);
    const da = tabella[segmento];
    const a = tabella[segmento + 1];
    if (da == null || a == null || a <= da) return null;
    if (da < 0 || a >= punti.length) return null;

    const durata = orari[segmento + 1] - orari[segmento];
    const frazione = durata > 0
      ? Math.min(1, Math.max(0, (istante - orari[segmento]) / durata))
      : 1;

    let totale = 0;
    const tratti = [];
    for (let i = da; i < a; i += 1) {
      const metri = distanzaMetri(punti[i], punti[i + 1]);
      tratti.push(metri);
      totale += metri;
    }
    if (!(totale > 0)) {
      const punto = punti[da];
      return { lat: punto[0], lon: punto[1], fermataDa: segmento, frazione: frazione };
    }
    let resto = totale * frazione;
    for (let i = 0; i < tratti.length; i += 1) {
      if (resto <= tratti[i] || i === tratti.length - 1) {
        const parte = tratti[i] > 0 ? Math.min(1, resto / tratti[i]) : 1;
        const p = punti[da + i];
        const q = punti[da + i + 1];
        return {
          lat: p[0] + (q[0] - p[0]) * parte,
          lon: p[1] + (q[1] - p[1]) * parte,
          fermataDa: segmento,
          frazione: frazione
        };
      }
      resto -= tratti[i];
    }
    return null;
  }

  /** Distanza progressiva (metri) lungo i vertici del tracciato. */
  function progressive(punti) {
    const distanze = [0];
    for (let i = 1; i < punti.length; i += 1) {
      distanze[i] = distanze[i - 1] + distanzaMetri(punti[i - 1], punti[i]);
    }
    return distanze;
  }

  /** Proiezione di un punto sul tracciato: vertice, tratto e distanza. */
  function proiettaSuTracciato(punti, lat, lon) {
    if (!punti || punti.length < 2) return null;
    if (!Number.isFinite(Number(lat)) || !Number.isFinite(Number(lon))) return null;
    const lat0 = Number(lat);
    const lon0 = Number(lon);
    const cos = Math.cos(lat0 * Math.PI / 180);
    const rad = Math.PI / 180;
    const xy = (p) => [(p[1] - lon0) * rad * RAGGIO_TERRA * cos,
      (p[0] - lat0) * rad * RAGGIO_TERRA];
    const progressiva = progressive(punti);
    let migliore = null;
    for (let i = 0; i < punti.length - 1; i += 1) {
      const a = xy(punti[i]);
      const b = xy(punti[i + 1]);
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const lung = dx * dx + dy * dy;
      const t = lung > 0 ? Math.max(0, Math.min(1, -(a[0] * dx + a[1] * dy) / lung)) : 0;
      const px = a[0] + dx * t;
      const py = a[1] + dy * t;
      const distanza = Math.sqrt(px * px + py * py);
      if (!migliore || distanza < migliore.distanza) {
        const latP = punti[i][0] + (punti[i + 1][0] - punti[i][0]) * t;
        const lonP = punti[i][1] + (punti[i + 1][1] - punti[i][1]) * t;
        migliore = {
          indice: i,
          frazione: t,
          lat: latP,
          lon: lonP,
          distanza: distanza,
          s: progressiva[i] + (progressiva[i + 1] - progressiva[i]) * t,
          lunghezza: progressiva[progressiva.length - 1]
        };
      }
    }
    return migliore;
  }

  /** Orario di arrivo stimato dalla posizione GPS del mezzo. */
  function stimaArrivoDaPosizione(o) {
    o = o || {};
    const punti = o.punti, orari = o.orari, fermate = o.fermate, v = o.veicolo;
    if (!punti || punti.length < 2 || !orari || !fermate || !v) return null;
    if (orari.length !== fermate.length || orari.length < 2) return null;
    const lat = Number(v.lat), lon = Number(v.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    const pr = proiettaSuTracciato(punti, lat, lon);
    if (!pr) return null;
    if (pr.distanza > 250) return { etaSecondi: null, superata: false, fuoriPercorso: true, confidenza: 0, distanzaPercorso: pr.distanza };
    const tab = vertici(o.posizioni, fermate), prog = progressive(punti);
    let target = fermate.length - 1;
    if (o.targetFermata != null) {
      const k = fermate.findIndex((f) => String(f) === String(o.targetFermata));
      if (k >= 0) target = k;
    }
    const it = tab[target];
    if (it == null || prog[it] == null) return null;
    if (pr.s > prog[it] + 40) {
      return { etaSecondi: null, superata: true, fuoriPercorso: false, confidenza: 0,
        distanzaFermata: distanzaMetri([lat, lon], punti[it]), distanzaPercorso: pr.distanza };
    }
    let seg = 0;
    for (let i = 0; i < fermate.length - 1; i += 1) {
      const a = tab[i], b = tab[i + 1];
      if (a == null || b == null) continue;
      if (pr.s >= prog[a] && pr.s <= prog[b]) { seg = i; break; }
      if (pr.s > prog[b]) seg = i + 1;
    }
    let teo;
    if (seg >= fermate.length - 1) teo = orari[orari.length - 1];
    else {
      const a = tab[seg], b = tab[seg + 1];
      const da = a == null ? 0 : prog[a], db = b == null ? da : prog[b];
      const f = db > da ? Math.max(0, Math.min(1, (pr.s - da) / (db - da))) : 0;
      teo = orari[seg] + (orari[seg + 1] - orari[seg]) * f;
    }
    let eta = Math.round(orari[target] - teo);
    if (eta < -43200) eta += 86400;
    if (eta < 0) eta = 0;
    const df = distanzaMetri([lat, lon], punti[it]);
    let ev = null;
    if (v.ts != null && o.adessoMs != null) ev = Math.max(0, o.adessoMs / 1000 - Number(v.ts));
    if (ev != null && ev > 150) {
      return { etaSecondi: null, superata: false, fuoriPercorso: false, confidenza: 0,
        distanzaFermata: df, distanzaPercorso: pr.distanza, gpsVecchio: true };
    }
    let c = 0.35;
    if (pr.distanza <= 80 && (ev == null || ev <= 60)) c = 0.9;
    else if (pr.distanza <= 150 && (ev == null || ev <= 120)) c = 0.65;
    return { etaSecondi: eta, superata: false, fuoriPercorso: false, confidenza: c,
      distanzaFermata: Math.round(df), distanzaPercorso: Math.round(pr.distanza),
      progresso: Math.round(pr.s), lunghezza: Math.round(pr.lunghezza),
      fermataProssima: tab[seg + 1] == null ? target : seg + 1, istanteTeorico: Math.round(teo) };
  }

  
const API = { stimaPosizione, stimaArrivoDaPosizione };
if (typeof window !== 'undefined') window.Posizioni = API;
export default API;
export { stimaPosizione, stimaArrivoDaPosizione, proiettaSuTracciato, progressive, vertici, distanzaMetri };
