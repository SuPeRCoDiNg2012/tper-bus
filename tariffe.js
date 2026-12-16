/* Muovi Bologna — stima zone e prezzo
 * Logica pura, senza DOM: la usa l'app e la verifica tests/tariffe.test.js.
 */
const Modulo = (function (globale) {
  'use strict';

  const ZONE_URBANE = new Set(['500', '501', '502', '503', '504', '505', '506', '507', '508', '509']);
  const TARIFFE_BUS = { 1: 2.30, 2: 2.90, 3: 3.70, 4: 4.50, 5: 5.40 };

  /* Dove si compra il titolo. L'app non vende biglietti e non chiede dati di
   * pagamento: apre il canale ufficiale. Roger è l'app TPER e non ha un
   * checkout web pubblico per il singolo biglietto; Trenitalia Tper e Marconi
   * Express hanno invece un checkout online diretto. */
  const ACQUISTO = {
    roger: { nome: 'Roger', url: 'https://rogerapp.it/', azione: 'Apri Roger' },
    trenitalia: { nome: 'Trenitalia Tper', url: 'https://www.trenitaliatper.com/B2CWeb/advancedSearchExternal.do', azione: 'Acquista su Trenitalia Tper' },
    mex: { nome: 'Marconi Express', url: 'https://ticketweb.tper.it/MEXReservation.aspx?lan=IT', azione: 'Acquista Marconi Express' },
    calcolatore: { nome: 'TPER', url: 'https://solweb.tper.it/web/tools/zone-calculator.aspx', azione: 'Calcola sul sito TPER' }
  };

  /* Tariffa regionale Trenitalia Tper, 2ª classe: il prezzo dipende dai km, a
   * scaglioni (tariffa ordinaria regionale valida dal 17/10/2026). Bologna–Imola
   * sono 34 km e costano 4,90 €, non i 3,10 € "a due zone" usati prima.
   * Le linee FER (Bologna–Portomaggiore, Bologna–Vignola) fanno eccezione: lì
   * valgono i titoli a zone, come i bus. */
  const SCAGLIONI_TRENO = [
    [10, 2.90], [20, 3.40], [30, 4.00], [40, 4.90], [50, 5.40], [60, 5.70],
    [70, 6.40], [80, 7.20], [90, 7.70], [100, 8.20], [125, 10.00],
    [150, 11.50], [175, 13.00], [200, 14.70]
  ];

  function isZonaUrbana(zona) {
    return ZONE_URBANE.has(String(zona));
  }

  /** Nome leggibile di una zona tariffaria: 500 urbana, 501–509 neutre, resto extraurbane. */
  function etichettaZona(zona) {
    const z = String(zona == null ? '' : zona);
    if (!z) return { titolo: 'Zona non nota', nota: '' };
    if (z === '500') return { titolo: 'Zona 500', nota: 'Area urbana di Bologna · 1 zona' };
    if (ZONE_URBANE.has(z)) return { titolo: 'Zona ' + z, nota: 'Zona neutra dell’area urbana (cuscinetto)' };
    return { titolo: 'Zona ' + z, nota: 'Extraurbana' };
  }

  /** Distanza in linea d'aria fra due punti; null se manca una coordinata. */
  function distanzaKm(a, b) {
    if (!a || !b) return null;
    if (a.lat == null || a.lon == null || b.lat == null || b.lon == null) return null;
    const raggio = 6371;
    const dLat = ((b.lat - a.lat) * Math.PI) / 180;
    const dLon = ((b.lon - a.lon) * Math.PI) / 180;
    const seno = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * raggio * Math.asin(Math.min(1, Math.sqrt(seno)));
  }

  /** Prezzo del biglietto regionale per una distanza in km (null oltre 200 km). */
  function prezzoTreno(km) {
    if (km == null || !isFinite(km) || km <= 0) return null;
    for (let i = 0; i < SCAGLIONI_TRENO.length; i += 1) {
      if (km <= SCAGLIONI_TRENO[i][0]) return SCAGLIONI_TRENO[i][1];
    }
    return null;
  }

  function avvisoConfine(fermataExtraurbana) {
    const zona = String(fermataExtraurbana.zona);
    if (zona === '571') {
      return 'L\'abbonamento urbano vale fino a Ceretolo - Vivaldi / Riale - Centro (linee 94/83) oppure fino a Casalecchio - Garibaldi (treno per Vignola). Da lì in poi serve l\'integrazione per Zola Predosa.';
    }
    if (zona === '581' || zona === '582') {
      return 'L\'abbonamento urbano copre fino a Casalecchio - Garibaldi. Da lì in poi serve l\'integrazione per raggiungere ' + fermataExtraurbana.nome + '.';
    }
    return 'L\'abbonamento urbano copre la zona 500 e le zone neutre (501–509). Per raggiungere ' + fermataExtraurbana.nome + ' (zona ' + zona + ') serve un\'integrazione extraurbana.';
  }

  /**
   * Tariffa separata del people mover Marconi Express. Non è un titolo TPER:
   * l'abbonamento urbano non la copre. Prezzi ufficiali al 2026:
   * aeroporto–Bologna Centrale 12,80 €, Bologna Centrale–Lazzaretto 2,30 €.
   */
  function calcolaMex(partenza, destinazione) {
    if (!partenza || !destinazione) return null;
    const ids = [String(partenza.id || ''), String(destinazione.id || '')];
    const aeroporto = ids.includes('TRN044');
    const lazzaretto = ids.includes('TRN043');
    const centrale = ids.includes('TRN001');
    if (!aeroporto && !(lazzaretto && centrale)) return null;
    return {
      badge: 'arancio',
      titolo: 'Biglietto Marconi Express',
      prezzo: aeroporto ? 12.80 : 2.30,
      prezzoNota: aeroporto
        ? 'Aeroporto–Bologna Centrale · tariffa Marconi Express'
        : 'Bologna Centrale–Lazzaretto · tariffa Marconi Express',
      prodotto: 'Marconi Express',
      validita: null,
      acquisto: ACQUISTO.mex,
      avviso: 'Il biglietto Marconi Express è separato dai titoli TPER: acquistalo sul sito o alle emettitrici. L\'abbonamento urbano non lo copre.'
    };
  }

  /**
   * @param opzioni { treno } — true se l'itinerario scelto usa un treno.
   */
  function calcola(partenza, destinazione, conAbbonamento, opzioni) {
    const pUrbana = isZonaUrbana(partenza.zona);
    const dUrbana = isZonaUrbana(destinazione.zona);

    if (pUrbana && dUrbana) {
      return {
        badge: conAbbonamento ? 'verde' : 'rosso',
        titolo: conAbbonamento ? 'Coperto dall\'abbonamento urbano' : 'Biglietto urbano necessario',
        prezzo: conAbbonamento ? 0 : TARIFFE_BUS[1],
        prezzoNota: conAbbonamento ? 'Nessun costo aggiuntivo' : '1 zona · Area Urbana Bologna',
        prodotto: 'Biglietto urbano',
        validita: 75,
        acquisto: conAbbonamento ? null : ACQUISTO.roger,
        avviso: null
      };
    }

    if (!pUrbana && !dUrbana) {
      return {
        badge: 'info',
        titolo: 'Tratta complessa',
        prezzo: null,
        prezzoNota: 'Numero di scatti variabile',
        prodotto: 'Tratta complessa',
        validita: null,
        acquisto: ACQUISTO.calcolatore,
        avviso: 'Tratta tra due zone extraurbane: il numero di scatti dipende dal percorso esatto. Usa il calcolatore ufficiale TPER per il prezzo preciso.'
      };
    }

    // Treno: il prezzo segue i km, non le zone. È il caso più frequente per
    // Bologna ↔ Imola, Pianoro, Porretta, dove la tariffa a zone sbagliava di
    // parecchio (Imola: 3,10 € a zone contro 4,90 € reali).
    // Sui suburbani FER (fer) valgono i titoli a zone, come sui bus.
    const conTreno = !!(opzioni && opzioni.treno && !opzioni.fer);
    const km = conTreno ? distanzaKm(partenza, destinazione) : null;
    const prezzoTrenoKm = prezzoTreno(km);
    if (prezzoTrenoKm != null) {
      const nota = Math.round(km) + ' km · tariffa regionale 2ª classe';
      return {
        badge: 'arancio',
        titolo: 'Biglietto regionale necessario',
        prezzo: prezzoTrenoKm,
        prezzoNota: nota,
        prodotto: 'Biglietto regionale 2ª classe',
        validita: null,
        acquisto: ACQUISTO.trenitalia,
        avviso: conAbbonamento
          ? 'L\'abbonamento urbano vale tra le stazioni dell\'area urbana di Bologna: per uscire serve il biglietto regionale fino a destinazione.'
          : null
      };
    }

    const extraurbana = pUrbana ? destinazione : partenza;

    if (conAbbonamento) {
      return {
        badge: 'arancio',
        titolo: 'Integrazione extraurbana necessaria',
        prezzo: TARIFFE_BUS[1],
        prezzoNota: '1 zona extraurbana oltre all\'abbonamento',
        prodotto: 'Integrazione extraurbana',
        validita: 60,
        acquisto: ACQUISTO.roger,
        avviso: avvisoConfine(extraurbana)
      };
    }

    return {
      badge: 'rosso',
      titolo: 'Biglietto a 2 zone necessario',
      prezzo: TARIFFE_BUS[2],
      prezzoNota: '2 zone',
      prodotto: 'Biglietto a 2 zone',
      validita: 60,
      acquisto: ACQUISTO.roger,
      avviso: null
    };
  }

  /**
   * Quanti biglietti servono per un viaggio. Il titolo dura 75 minuti (urbano)
   * o 60 (a zone): se il viaggio è più lungo e c'è un cambio, il secondo va
   * convalidato dopo la scadenza e quindi comprato. Senza cambi si può finire
   * la corsa anche oltre la scadenza, quindi basta un titolo.
   */
  function contaBiglietti(validita, minuti, cambi) {
    if (!validita || minuti == null || !isFinite(minuti) || minuti <= validita) return 1;
    return Number(cambi) > 0 ? 2 : 1;
  }

  /**
   * Confronto biglietti/abbonamento. Il prezzo dell'abbonamento non è nei dati
   * aperti TPER: lo passa chi lo paga, invece di inventarlo qui.
   * @param opzioni { corseSettimana, prezzoAbbonamento, prezzoCorsa }
   */
  function convenienza(opzioni) {
    const corseSettimana = Number(opzioni && opzioni.corseSettimana);
    const prezzoCorsa = Number(opzioni && opzioni.prezzoCorsa);
    if (!isFinite(corseSettimana) || corseSettimana <= 0) return null;
    if (!isFinite(prezzoCorsa) || prezzoCorsa <= 0) return null;
    const corseMese = Math.round((corseSettimana * 52) / 12);
    const spesaMese = Math.round(corseMese * prezzoCorsa * 100) / 100;
    const prezzoAbbonamento = Number(opzioni && opzioni.prezzoAbbonamento);
    if (!isFinite(prezzoAbbonamento) || prezzoAbbonamento <= 0) {
      return { corseMese: corseMese, spesaMese: spesaMese, sogliaCorse: null, risparmio: null, conviene: null };
    }
    const sogliaCorse = Math.ceil(prezzoAbbonamento / prezzoCorsa);
    const risparmio = Math.round((spesaMese - prezzoAbbonamento) * 100) / 100;
    return {
      corseMese: corseMese,
      spesaMese: spesaMese,
      sogliaCorse: sogliaCorse,
      risparmio: risparmio,
      conviene: risparmio > 0
    };
  }

  const API = {
    ZONE_URBANE: ZONE_URBANE,
    TARIFFE_BUS: TARIFFE_BUS,
    SCAGLIONI_TRENO: SCAGLIONI_TRENO,
    ACQUISTO: ACQUISTO,
    isZonaUrbana: isZonaUrbana,
    etichettaZona: etichettaZona,
    distanzaKm: distanzaKm,
    prezzoTreno: prezzoTreno,
    avvisoConfine: avvisoConfine,
    calcolaMex: calcolaMex,
    contaBiglietti: contaBiglietti,
    convenienza: convenienza,
    calcola: calcola
  };

  
  if (typeof window !== 'undefined') window.Tariffe = API;
  return API;
})(typeof window !== 'undefined' ? window : globalThis);

export default Modulo;
export const ZONE_URBANE = Modulo.ZONE_URBANE;
export const TARIFFE_BUS = Modulo.TARIFFE_BUS;
export const SCAGLIONI_TRENO = Modulo.SCAGLIONI_TRENO;
export const ACQUISTO = Modulo.ACQUISTO;
export const isZonaUrbana = Modulo.isZonaUrbana;
export const etichettaZona = Modulo.etichettaZona;
export const distanzaKm = Modulo.distanzaKm;
export const prezzoTreno = Modulo.prezzoTreno;
export const avvisoConfine = Modulo.avvisoConfine;
export const calcolaMex = Modulo.calcolaMex;
export const contaBiglietti = Modulo.contaBiglietti;
export const convenienza = Modulo.convenienza;
export const calcola = Modulo.calcola;
