/* Muovi Bologna — indice delle linee
 * Puro, senza DOM: legge le corse compatte di data/orari.json e le raggruppa
 * per linea e per sequenza di fermate. La app lo usa per la ricerca «dove passa
 * il 20», per l'elenco delle fermate e per l'ultima corsa della giornata.
 * Le corse sono [linea, servizio, fermata0, ora0, Δfermata, Δora, …] con le
 * fermate come indici nell'array `fermate` degli orari.
 */
const Modulo = (function (globale) {
  'use strict';

  function normalizza(testo) {
    return String(testo == null ? '' : testo)
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/\blinea\b/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // «S1A» e «S1B» sono varianti della stessa S1: sulla mappa contano come una
  // linea sola. Lo stesso vale per le varianti dei bus: 19A, 19X e 19/ sono
  // tutte la 19. N5 resta N5, perché la lettera non è dopo un numero.
  function lineaBase(nome) {
    const pulito = String(nome == null ? '' : nome).trim().toUpperCase();
    const sfm = /^S(\d+)[A-Z]$/.exec(pulito);
    if (sfm) return 'S' + sfm[1];
    const bus = /^(\d+)(?:[A-Z]+|\/)$/.exec(pulito);
    return bus ? bus[1] : pulito;
  }

  // L'indice si costruisce una volta sola: gli orari non cambiano mentre l'app
  // è aperta. Se arrivano dati nuovi (ricaricamento) si ricostruisce.
  let cache = null;
  let fonte = null;

  /**
   * @param orari oggetto di data/orari.json
   * @returns Map nome linea → { nome, tipo, gruppi: Map firma → gruppo }
   *   gruppo = { fermate: [id], capolinea, offsets: [secondi], corsa, corse }
   */
  function indice(orari) {
    if (!orari) return new Map();
    if (fonte === orari && cache) return cache;
    const linee = new Map();
    const fermate = orari.fermate || [];
    const nomi = orari.linee || [];
    (orari.corse || []).forEach((voce, indiceCorsa) => {
      const info = nomi[voce[0]] || ['—', 3];
      const nome = String(info[0]).toUpperCase();
      const tipo = info[1];
      const fermateCorsa = [voce[2]];
      const tempi = [voce[3]];
      for (let j = 4; j < voce.length; j += 2) {
        fermateCorsa.push(fermateCorsa[fermateCorsa.length - 1] + voce[j]);
        tempi.push(tempi[tempi.length - 1] + voce[j + 1]);
      }
      if (fermateCorsa.length < 2) return;
      const ids = fermateCorsa.map((indice) => fermate[indice]);
      if (ids.some((id) => id == null)) return;
      const firma = ids.join('|');
      let linea = linee.get(nome);
      if (!linea) {
        linea = { nome: nome, tipo: tipo, gruppi: new Map() };
        linee.set(nome, linea);
      }
      let gruppo = linea.gruppi.get(firma);
      if (!gruppo) {
        gruppo = {
          fermate: ids,
          capolinea: ids[ids.length - 1],
          offsets: tempi.map((tempo) => tempo - tempi[0]),
          corsa: indiceCorsa,
          corse: []
        };
        linea.gruppi.set(firma, gruppo);
      }
      gruppo.corse.push({ servizio: voce[1], inizio: tempi[0], corsa: indiceCorsa });
    });
    cache = linee;
    fonte = orari;
    return linee;
  }

  function lineaDi(linee, nome) {
    if (!linee) return null;
    return linee.get(String(nome == null ? '' : nome).toUpperCase()) || null;
  }

  // Una voce per capolinea: è quello che l'utente chiama «direzione».
  function versi(linea) {
    if (!linea) return [];
    const perCapolinea = new Map();
    linea.gruppi.forEach((gruppo) => {
      const voce = perCapolinea.get(gruppo.capolinea);
      if (!voce) {
        perCapolinea.set(gruppo.capolinea, { capolinea: gruppo.capolinea, gruppi: [gruppo], corse: gruppo.corse.length });
      } else {
        voce.gruppi.push(gruppo);
        voce.corse += gruppo.corse.length;
      }
    });
    return Array.from(perCapolinea.values()).sort((a, b) => b.corse - a.corse);
  }

  function stessoCapolinea(a, b) {
    return a != null && b != null && String(a) === String(b);
  }

  function gruppoPrincipale(linea, capolinea) {
    if (!linea) return null;
    let migliore = null;
    linea.gruppi.forEach((gruppo) => {
      if (capolinea && !stessoCapolinea(gruppo.capolinea, capolinea)) return;
      if (!migliore || gruppo.corse.length > migliore.corse.length) migliore = gruppo;
    });
    return migliore;
  }

  function fermateVerso(linea, capolinea) {
    const gruppo = gruppoPrincipale(linea, capolinea);
    return gruppo ? gruppo.fermate.slice() : [];
  }

  function corsaVerso(linea, capolinea) {
    const gruppo = gruppoPrincipale(linea, capolinea);
    return gruppo ? gruppo.corsa : null;
  }

  function attivo(servizio, attive) {
    if (!attive) return true;
    if (typeof attive.has === 'function') return attive.has(servizio);
    return attive.indexOf(servizio) >= 0;
  }

  /**
   * Partenze attive di una linea, in ordine di orario.
   * `indiceFermata` è la posizione nell'elenco delle fermate del gruppo; senza,
   * si guarda la prima fermata (la partenza dal capolinea di origine).
   */
  function partenze(linea, capolinea, attive, indiceFermata) {
    if (!linea) return [];
    const elenco = [];
    linea.gruppi.forEach((gruppo) => {
      if (capolinea && !stessoCapolinea(gruppo.capolinea, capolinea)) return;
      const k = indiceFermata == null ? 0 : indiceFermata;
      // All'ultima fermata il bus arriva: non è una partenza.
      if (k < 0 || k >= gruppo.fermate.length - 1) return;
      gruppo.corse.forEach((corsa) => {
        if (!attivo(corsa.servizio, attive)) return;
        elenco.push({ secondi: corsa.inizio + gruppo.offsets[k], corsa: corsa.corsa, fermata: gruppo.fermate[k] });
      });
    });
    return elenco.sort((a, b) => a.secondi - b.secondi);
  }

  function ultima(linea, capolinea, attive) {
    const elenco = partenze(linea, capolinea, attive, 0);
    return elenco.length ? elenco[elenco.length - 1] : null;
  }

  /** Ultima partenza della linea da una fermata precisa (per il badge in scheda). */
  function ultimaAllaFermata(linea, capolinea, idFermata, attive) {
    if (!linea) return null;
    let massimo = null;
    linea.gruppi.forEach((gruppo) => {
      if (capolinea && !stessoCapolinea(gruppo.capolinea, capolinea)) return;
      const k = gruppo.fermate.lastIndexOf(idFermata);
      if (k < 0 || k >= gruppo.fermate.length - 1) return;
      gruppo.corse.forEach((corsa) => {
        if (!attivo(corsa.servizio, attive)) return;
        const secondi = corsa.inizio + gruppo.offsets[k];
        if (massimo == null || secondi > massimo.secondi) massimo = { secondi: secondi, corsa: corsa.corsa };
      });
    });
    return massimo;
  }

  /**
   * Tutti i tragitti che passano da una fermata: uno per gruppo di fermate,
   * quindi ogni variante e ogni senso di marcia resta disponibile. La chiave
   * `base` unisce le varianti SFM (S1A/S1B → S1) nel filtro della fermata.
   */
  function tragittiAllaFermata(linee, idFermata, massimo) {
    const elenco = [];
    if (!linee || idFermata == null) return elenco;
    linee.forEach((linea) => {
      const base = lineaBase(linea.nome);
      linea.gruppi.forEach((gruppo) => {
        if (gruppo.fermate.indexOf(idFermata) < 0) return;
        elenco.push({
          nome: linea.nome,
          base: base,
          tipo: linea.tipo,
          capolinea: gruppo.capolinea,
          corsa: gruppo.corsa,
          fermate: gruppo.fermate.slice(),
          corse: gruppo.corse.length
        });
      });
    });
    return typeof massimo === 'number' ? elenco.slice(0, massimo) : elenco;
  }

  /**
   * Il tragitto di una linea che passa davvero da una fermata, nel verso
   * scelto. `gruppoPrincipale` sceglie la variante più frequente: qui serve
   * quella che contiene la fermata, altrimenti la scheda contestuale
   * mostrerebbe un percorso che non tocca il punto da cui è stata aperta.
   */
  function tragittoAllaFermata(linea, capolinea, idFermata, attive) {
    if (!linea || idFermata == null) return null;
    let migliore = null;
    linea.gruppi.forEach((gruppo) => {
      if (capolinea && !stessoCapolinea(gruppo.capolinea, capolinea)) return;
      if (gruppo.fermate.findIndex((id) => String(id) === String(idFermata)) < 0) return;
      if (attive && !gruppo.corse.some((corsa) => attivo(corsa.servizio, attive))) return;
      if (!migliore || gruppo.corse.length > migliore.corse.length) migliore = gruppo;
    });
    return migliore;
  }

  /** Partenze di un tragitto già scelto, dalla fermata indicata. */
  function partenzeDaTragitto(tragitto, idFermata, attive) {
    if (!tragitto) return [];
    const k = tragitto.fermate.findIndex((id) => String(id) === String(idFermata));
    if (k < 0 || k >= tragitto.fermate.length - 1) return [];
    const elenco = [];
    (tragitto.corse || []).forEach((corsa) => {
      if (!attivo(corsa.servizio, attive)) return;
      elenco.push({
        secondi: corsa.inizio + tragitto.offsets[k],
        corsa: corsa.corsa,
        fermata: tragitto.fermate[k]
      });
    });
    return elenco.sort((a, b) => a.secondi - b.secondi);
  }

  /**
   * Fermate e orari assoluti di una corsa. Le corse compatte sono indici:
   * qui tornano gli id delle fermate, così la scheda può mostrarli senza
   * duplicare la decodifica del dataset.
   */
  function dettaglioCorsa(orari, indiceCorsa) {
    if (!orari || !Array.isArray(orari.corse) || !Array.isArray(orari.fermate)) return null;
    const voce = orari.corse[indiceCorsa];
    if (!Array.isArray(voce) || voce.length < 4) return null;
    const fermate = [];
    const tempi = [];
    let fermata = voce[2];
    let tempo = voce[3];
    fermate.push(orari.fermate[fermata]);
    tempi.push(tempo);
    for (let j = 4; j + 1 < voce.length; j += 2) {
      fermata += voce[j];
      tempo += voce[j + 1];
      if (orari.fermate[fermata] == null) return null;
      fermate.push(orari.fermate[fermata]);
      tempi.push(tempo);
    }
    return { fermate: fermate, tempi: tempi };
  }

  /**
   * Elenco fermata coerente con gli orari: tiene l'ordine ufficiale, scarta le
   * linee che non hanno corse nel GTFS e aggiunge quelle presenti solo negli
   * orari (per esempio le notturne). Se il GTFS non ha nessuna linea per la
   * fermata resta l'elenco ufficiale, per non svuotare fermate senza dati.
   */
  function allineaLinee(ufficiali, daOrari) {
    const reali = new Set(daOrari || []);
    if (!reali.size) return Array.isArray(ufficiali) ? ufficiali.slice() : [];
    const elenco = (ufficiali || []).filter((nome) => reali.has(nome));
    reali.forEach((nome) => {
      if (elenco.indexOf(nome) < 0) elenco.push(nome);
    });
    return elenco;
  }

  /**
   * Semplifica una polilinea con Douglas–Peucker, in metri locali. Serve alle
   * forme molto lunghe: la mappa non deve decodificare e disegnare migliaia di
   * vertici per una fermata. I capi restano sempre.
   */
  function semplifica(punti, tolleranza) {
    if (!Array.isArray(punti) || punti.length < 3) {
      return Array.isArray(punti) ? punti.map((punto) => [punto[0], punto[1]]) : [];
    }
    const metri = Number(tolleranza);
    if (!Number.isFinite(metri) || metri <= 0) return punti.map((punto) => [punto[0], punto[1]]);
    const lat0 = punti[Math.floor(punti.length / 2)][1] * Math.PI / 180;
    const coseno = Math.cos(lat0);
    // Coordinate locali in metri: la tolleranza è in metri, non in gradi.
    const px = punti.map((punto) => punto[0] * coseno * 111320);
    const py = punti.map((punto) => punto[1] * 110540);
    const tenere = new Uint8Array(punti.length);
    tenere[0] = 1;
    tenere[punti.length - 1] = 1;
    const pila = [[0, punti.length - 1]];
    while (pila.length) {
      const [inizio, fine] = pila.pop();
      if (fine <= inizio + 1) continue;
      const dx = px[fine] - px[inizio];
      const dy = py[fine] - py[inizio];
      const lunghezza = dx * dx + dy * dy;
      let massima = -1;
      let indice = -1;
      for (let i = inizio + 1; i < fine; i += 1) {
        const vx = px[i] - px[inizio];
        const vy = py[i] - py[inizio];
        let t = lunghezza ? (vx * dx + vy * dy) / lunghezza : 0;
        if (t < 0) t = 0;
        else if (t > 1) t = 1;
        const qx = vx - t * dx;
        const qy = vy - t * dy;
        const distanza = Math.sqrt(qx * qx + qy * qy);
        if (distanza > massima) { massima = distanza; indice = i; }
      }
      if (massima > metri) {
        tenere[indice] = 1;
        pila.push([inizio, indice], [indice, fine]);
      }
    }
    return punti.filter((punto, indice) => tenere[indice]).map((punto) => [punto[0], punto[1]]);
  }

  // Categoria mostrata per un treno: REG o RV. Serve alla ricerca «REG» e
  // «RV», mentre il nome interno (S1A, S2A…) resta quello degli orari.
  function categoriaTreno(nome, tipo) {
    if (tipo !== 1 && tipo !== 2) return '';
    const testo = String(nome == null ? '' : nome).trim();
    if (/^mex$/i.test(testo)) return 'mex';
    return /rv|veloce/i.test(testo) ? 'rv' : 'reg';
  }

  /**
   * Linee che rispondono a un testo: nome esatto, poi prefisso, poi contenuto.
   * «linea 20» e «20» danno lo stesso risultato. «REG», «RV» e «MEX» cercano
   * per categoria ferroviaria, non solo nel nome interno della linea.
   */
  function cerca(linee, testo) {
    const q = normalizza(testo);
    if (!linee || !q) return [];
    const categoriaCercata = /^(reg|regional[ei])$/.test(q) ? 'reg'
      : /^(rv|regional[ei] veloc[ei]|veloc[ei])$/.test(q) ? 'rv'
        : q === 'mex' ? 'mex' : '';
    const trovate = [];
    linee.forEach((linea) => {
      const nome = normalizza(linea.nome);
      let peso = -1;
      if (categoriaCercata) {
        if (categoriaTreno(linea.nome, linea.tipo) === categoriaCercata) peso = 0;
      } else {
        if (nome === q) peso = 0;
        else if (nome.indexOf(q) === 0) peso = 1;
        else if (nome.indexOf(q) > 0) peso = 2;
      }
      if (peso < 0) return;
      trovate.push({ linea: linea, peso: peso });
    });
    trovate.sort((a, b) => a.peso - b.peso ||
      a.linea.nome.localeCompare(b.linea.nome, 'it', { numeric: true }));
    return trovate.slice(0, 8).map((voce) => {
      const linea = voce.linea;
      return {
        nome: linea.nome,
        tipo: linea.tipo,
        versi: versi(linea).map((verso) => verso.capolinea)
      };
    });
  }

  const API = {
    indice: indice,
    base: lineaBase,
    lineaDi: lineaDi,
    versi: versi,
    gruppoPrincipale: gruppoPrincipale,
    fermateVerso: fermateVerso,
    corsaVerso: corsaVerso,
    partenze: partenze,
    tragittoAllaFermata: tragittoAllaFermata,
    partenzeDaTragitto: partenzeDaTragitto,
    dettaglioCorsa: dettaglioCorsa,
    tragittiAllaFermata: tragittiAllaFermata,
    allineaLinee: allineaLinee,
    semplifica: semplifica,
    ultima: ultima,
    ultimaAllaFermata: ultimaAllaFermata,
    cerca: cerca
  };

  
  if (typeof window !== 'undefined') window.Linee = API;
  return API;
})(typeof window !== 'undefined' ? window : globalThis);

export default Modulo;
export const indice = Modulo.indice;
export const base = Modulo.base;
export const lineaDi = Modulo.lineaDi;
export const versi = Modulo.versi;
export const gruppoPrincipale = Modulo.gruppoPrincipale;
export const fermateVerso = Modulo.fermateVerso;
export const corsaVerso = Modulo.corsaVerso;
export const partenze = Modulo.partenze;
export const tragittoAllaFermata = Modulo.tragittoAllaFermata;
export const partenzeDaTragitto = Modulo.partenzeDaTragitto;
export const dettaglioCorsa = Modulo.dettaglioCorsa;
export const tragittiAllaFermata = Modulo.tragittiAllaFermata;
export const allineaLinee = Modulo.allineaLinee;
export const semplifica = Modulo.semplifica;
export const ultima = Modulo.ultima;
export const ultimaAllaFermata = Modulo.ultimaAllaFermata;
export const cerca = Modulo.cerca;
