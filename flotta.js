/* Riconoscimento del modello di autobus dalla matricola.
 *
 * `data/flotta.json` contiene gli intervalli attivi del parco TPER Bologna,
 * costruiti da `scripts/aggiorna-flotta.js` a partire dal censimento TPLItalia.
 * Qui vive solo la logica pura: pulizia della matricola, scelta dell'intervallo
 * più stretto in caso di sovrapposizione e stato del mezzo.
 */
const SCHEMA = 1;
const STATI = { OK: 'ok', NON_DISPONIBILE: 'non-disponibile', ALTRO_OPERATORE: 'altro-operatore' };

/**
 * Estrae le cifre da qualsiasi formato di matricola HelloBus:
 * "B7015" -> 7015, "BUS 1120" -> 1120, " 5921 " -> 5921.
 * Restituisce null se non ci sono cifre o il numero non è positivo.
 */
function normalizzaMatricola(valore) {
  if (valore == null) return null;
  if (typeof valore === 'number') {
    return Number.isInteger(valore) && valore > 0 ? valore : null;
  }
  const gruppi = String(valore).match(/\d+/g);
  if (!gruppi) return null;
  const cifre = gruppi.join('');
  if (!cifre) return null;
  const numero = parseInt(cifre, 10);
  return Number.isFinite(numero) && numero > 0 ? numero : null;
}

function intero(valore) {
  const n = Number(valore);
  return Number.isInteger(n) ? n : null;
}

function normalizzaSerie(dati) {
  const elenco = Array.isArray(dati) ? dati : (dati && Array.isArray(dati.serie) ? dati.serie : []);
  const serie = [];
  elenco.forEach((voce) => {
    if (!voce || typeof voce !== 'object') return;
    const min = intero(voce.min);
    const max = intero(voce.max);
    if (min == null || max == null || min <= 0 || max < min) return;
    const escluse = Array.isArray(voce.escluse)
      ? [...new Set(voce.escluse.map(intero).filter((n) => n != null && n >= min && n <= max))]
        .sort((a, b) => a - b)
      : [];
    serie.push({
      min,
      max,
      ...(escluse.length ? { escluse } : {}),
      modello: typeof voce.modello === 'string' ? voce.modello : '',
      tipo: typeof voce.tipo === 'string' ? voce.tipo : '',
      alimentazione: typeof voce.alimentazione === 'string' ? voce.alimentazione : '',
      servizio: typeof voce.servizio === 'string' ? voce.servizio : '',
      ...(typeof voce.foto === 'string' && voce.foto ? { foto: voce.foto } : {})
    });
  });
  return serie;
}

/**
 * Cerca la serie attiva che contiene la matricola. Se più intervalli si
 * sovrappongono vince il più stretto (e a parità di larghezza il primo).
 * Ritorna null quando la matricola non contiene cifre.
 */
function cerca(dati, matricola) {
  const numero = normalizzaMatricola(matricola);
  if (numero == null) return null;
  const serie = normalizzaSerie(dati);
  const candidate = serie.filter((voce) => numero >= voce.min && numero <= voce.max);
  if (!candidate.length) {
    return { stato: STATI.ALTRO_OPERATORE, numero, motivo: 'fuori-parco', serie: null };
  }
  // A parità di sovrapposizione vince l'intervallo più stretto; i dati
  // pubblicati non hanno sovrapposizioni, ma una modifica a mano sì.
  candidate.sort((a, b) => (a.max - a.min) - (b.max - b.min) || a.min - b.min || a.max - b.max);
  const scelta = candidate[0];
  if ((scelta.escluse || []).includes(numero)) {
    return { stato: STATI.NON_DISPONIBILE, numero, motivo: 'esclusa', serie: null };
  }
  return {
    stato: STATI.OK,
    numero,
    matricola: String(numero),
    serie: scelta,
    modello: scelta.modello,
    tipo: scelta.tipo,
    alimentazione: scelta.alimentazione,
    servizio: scelta.servizio,
    ...(scelta.foto ? { foto: scelta.foto } : {}),
    ...(scelta.escluse ? { escluse: scelta.escluse.slice() } : {})
  };
}

/** Scheda del mezzo, con il numero normalizzato anche quando il modello manca. */
function scheda(dati, matricola) {
  const numero = normalizzaMatricola(matricola);
  if (numero == null) return null;
  const esito = cerca(dati, numero);
  if (!esito) return null;
  const base = { ...esito, matricola: String(numero) };
  if (esito.stato === STATI.OK) {
    base.lunghezza = lunghezzaBreve(esito.tipo);
    base.etichetta = etichettaBreve(esito.alimentazione);
    base.icona = iconaAlimentazione(esito.alimentazione);
    base.colore = coloreAlimentazione(esito.alimentazione);
  }
  return base;
}

/** Etichetta breve per il badge compatto; il dettaglio usa il testo intero. */
function etichettaBreve(alimentazione) {
  switch (alimentazione) {
    case 'Idrogeno': return 'Idrogeno';
    case 'Elettrico': return 'Elettrico';
    case 'Filobus / Elettrico': return 'Filobus';
    case 'Ibrido': return 'Ibrido';
    case 'Metano (CNG)': return 'Metano';
    case 'Metano Liquido (LNG)': return 'LNG';
    default: return alimentazione || 'Diesel';
  }
}

/** Testo breve della lunghezza per il badge: Minibus, 12m, 18m. */
function lunghezzaBreve(tipo) {
  if (tipo === 'Minibus') return 'Minibus';
  if (tipo === 'Autobus 12m') return '12m';
  if (tipo === 'Autosnodato 18m' || tipo === 'Filosnodato 18m') return '18m';
  return '';
}

/** Icona Lucide associata all'alimentazione. */
function iconaAlimentazione(alimentazione) {
  switch (alimentazione) {
    case 'Idrogeno': return 'droplet';
    case 'Elettrico': return 'zap';
    case 'Filobus / Elettrico': return 'plug';
    case 'Ibrido': return 'leaf';
    case 'Metano (CNG)':
    case 'Metano Liquido (LNG)': return 'flame';
    default: return 'fuel';
  }
}

/** Chiave CSS semantica per il colore del badge. */
function coloreAlimentazione(alimentazione) {
  switch (alimentazione) {
    case 'Idrogeno':
    case 'Elettrico': return 'elettrico';
    case 'Filobus / Elettrico':
    case 'Ibrido': return 'ibrido';
    case 'Metano (CNG)':
    case 'Metano Liquido (LNG)': return 'metano';
    default: return 'diesel';
  }
}

/**
 * Caricatore unico del dataset flotta: evita richieste doppie, ma dopo un
 * errore o una risposta vuota azzera lo stato così il tentativo successivo
 * riparte davvero (rete tornata, aggiornamento dati, nuovo avvio).
 */
function creaCaricatore(caricaGrezzi, alCaricamento) {
  let dati = null;
  let caricamento = null;
  function carica() {
    if (dati) return Promise.resolve(dati);
    if (caricamento) return caricamento;
    caricamento = Promise.resolve()
      .then(caricaGrezzi)
      .then((grezzi) => {
        const serie = grezzi ? normalizzaSerie(grezzi) : [];
        if (!serie.length) {
          caricamento = null;
          return null;
        }
        dati = serie;
        if (typeof alCaricamento === 'function') alCaricamento(dati);
        return dati;
      })
      .catch(() => {
        caricamento = null;
        return null;
      });
    return caricamento;
  }
  return { carica, caricato: () => !!dati, dati: () => dati };
}

const API = {
  SCHEMA,
  STATI,
  normalizzaMatricola,
  normalizzaSerie,
  creaCaricatore,
  cerca,
  scheda,
  lunghezzaBreve,
  etichettaBreve,
  iconaAlimentazione,
  coloreAlimentazione
};
if (typeof window !== 'undefined') window.Flotta = API;
export default API;
export { SCHEMA, STATI, normalizzaMatricola, normalizzaSerie, creaCaricatore, cerca, scheda, lunghezzaBreve,
  etichettaBreve, iconaAlimentazione, coloreAlimentazione };
