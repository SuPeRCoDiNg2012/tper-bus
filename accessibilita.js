/* Muovi Bologna — accessibilità verificata di fermate e stazioni.
 *
 * Regola non negoziabile: senza fonte, data di verifica e link ufficiale il
 * livello resta «sconosciuto». Non si deduce mai un «sì» dal tipo di linea,
 * dalla presenza della pedana sul mezzo o da OpenStreetMap.
 *
 * La pedana è del mezzo (HelloBus), non della fermata: questo modulo parla
 * solo di fermate e stazioni.
 */
const Modulo = (function (globale) {
  'use strict';

  const SCHEMA = 2;
  const LIVELLI = ['accessibile', 'parziale', 'non-accessibile', 'sconosciuto'];
  const CARATTERISTICHE = [
    { chiave: 'banchina', it: 'Banchina', en: 'Platform' },
    { chiave: 'marciapiede', it: 'Marciapiede', en: 'Sidewalk' },
    { chiave: 'rampa', it: 'Rampa', en: 'Ramp' },
    { chiave: 'ascensore', it: 'Ascensore', en: 'Lift' },
    { chiave: 'percorsiTattili', it: 'Percorsi tattili', en: 'Tactile paths' },
    { chiave: 'annunciSonori', it: 'Annunci sonori', en: 'Audio announcements' },
    { chiave: 'assistenza', it: 'Assistenza', en: 'Assistance' }
  ];
  const ETICHETTE = {
    it: {
      accessibile: 'Accessibile',
      parziale: 'Parzialmente accessibile',
      'non-accessibile': 'Non accessibile',
      sconosciuto: 'Accessibilità sconosciuta'
    },
    en: {
      accessibile: 'Accessible',
      parziale: 'Partly accessible',
      'non-accessibile': 'Not accessible',
      sconosciuto: 'Accessibility unknown'
    }
  };
  const REPO = 'https://github.com/SuPeRCoDiNg2012/tper-bus';

  function testo(valore) {
    return String(valore == null ? '' : valore).replace(/\s+/g, ' ').trim();
  }

  function dataValida(valore) {
    const iso = testo(valore);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
    const parti = iso.split('-').map(Number);
    const data = new Date(parti[0], parti[1] - 1, parti[2]);
    return data.getFullYear() === parti[0] && data.getMonth() === parti[1] - 1 &&
      data.getDate() === parti[2];
  }

  function urlValida(valore) {
    return /^https?:\/\/[^\s]+$/i.test(testo(valore));
  }

  function livello(valore) {
    const pulito = testo(valore).toLowerCase();
    return LIVELLI.indexOf(pulito) >= 0 ? pulito : 'sconosciuto';
  }

  function booleano(valore) {
    return valore === true ? true : (valore === false ? false : null);
  }

  function normalizzaCaratteristiche(origine) {
    const dati = origine && typeof origine === 'object' ? origine : {};
    const risultato = {};
    CARATTERISTICHE.forEach((voce) => {
      risultato[voce.chiave] = booleano(dati[voce.chiave]);
    });
    return risultato;
  }

  function normalizzaLuogo(voce) {
    if (typeof voce === 'string') {
      const nome = testo(voce);
      return nome ? { nome: nome, accessibile: null, note: '' } : null;
    }
    if (!voce || typeof voce !== 'object') return null;
    const nome = testo(voce.nome || voce.id || voce.numero || '');
    if (!nome) return null;
    return {
      nome: nome,
      accessibile: booleano(voce.accessibile),
      note: testo(voce.note || voce.nota || '')
    };
  }

  function normalizzaElenco(valore) {
    return (Array.isArray(valore) ? valore : []).map(normalizzaLuogo).filter(Boolean);
  }

  function normalizzaSalaBlu(valore) {
    if (valore == null) return null;
    if (typeof valore === 'string') {
      const nome = testo(valore);
      return nome ? { disponibile: null, nome: nome, telefono: '', orari: '', note: '' } : null;
    }
    if (typeof valore !== 'object') return null;
    const nome = testo(valore.nome || 'Sala Blu RFI');
    const telefono = testo(valore.telefono || '');
    const orari = testo(valore.orari || '');
    const note = testo(valore.note || valore.nota || '');
    if (!nome && !telefono && !orari && !note && valore.disponibile == null) return null;
    return {
      disponibile: booleano(valore.disponibile),
      nome: nome,
      telefono: telefono,
      orari: orari,
      note: note
    };
  }

  function normalizzaStazione(valore) {
    if (!valore || typeof valore !== 'object') return null;
    const stazione = {
      ingressi: normalizzaElenco(valore.ingressi),
      binari: normalizzaElenco(valore.binari),
      ascensori: normalizzaElenco(valore.ascensori),
      uscite: normalizzaElenco(valore.uscite),
      salaBlu: normalizzaSalaBlu(valore.salaBlu),
      stepFree: booleano(valore.stepFree),
      note: testo(valore.note || valore.nota || ''),
      fonte: testo(valore.fonte || ''),
      fonteUrl: testo(valore.fonteUrl || valore.link || ''),
      verificato: dataValida(valore.verificato) ? testo(valore.verificato) : ''
    };
    const vuota = !stazione.ingressi.length && !stazione.binari.length &&
      !stazione.ascensori.length && !stazione.uscite.length && !stazione.salaBlu &&
      stazione.stepFree == null && !stazione.note;
    return vuota ? null : stazione;
  }

  /** Un record malformato non inventa un livello: viene declassato a sconosciuto. */
  function normalizzaFermata(voce) {
    if (!voce || typeof voce !== 'object') return null;
    const id = testo(voce.id);
    if (!id) return null;
    const fonte = testo(voce.fonte);
    const fonteUrl = testo(voce.fonteUrl || voce.link);
    const verificato = testo(voce.verificato || voce.verificatoIl);
    let livelloPulito = livello(voce.livello);
    const completo = !!fonte && urlValida(fonteUrl) && dataValida(verificato);
    if (livelloPulito !== 'sconosciuto' && !completo) livelloPulito = 'sconosciuto';
    return {
      id: id,
      nome: testo(voce.nome),
      livello: livelloPulito,
      caratteristiche: normalizzaCaratteristiche(voce.caratteristiche),
      fonte: fonte,
      fonteUrl: fonteUrl,
      verificato: dataValida(verificato) ? verificato : '',
      note: testo(voce.note || voce.nota),
      stazione: normalizzaStazione(voce.stazione)
    };
  }

  function sconosciuto(id) {
    const caratteristiche = {};
    CARATTERISTICHE.forEach((voce) => { caratteristiche[voce.chiave] = null; });
    return {
      id: testo(id),
      nome: '',
      livello: 'sconosciuto',
      caratteristiche: caratteristiche,
      fonte: '',
      fonteUrl: '',
      verificato: '',
      note: '',
      stazione: null,
      sconosciuto: true
    };
  }

  function normalizza(dati) {
    const origine = dati && typeof dati === 'object' ? dati : {};
    const fermate = [];
    const visti = new Set();
    (Array.isArray(origine.fermate) ? origine.fermate : []).forEach((voce) => {
      const pulito = normalizzaFermata(voce);
      if (!pulito || visti.has(pulito.id)) return;
      visti.add(pulito.id);
      fermate.push(pulito);
    });
    return {
      schema: SCHEMA,
      aggiornato: testo(origine.aggiornato),
      fonte: testo(origine.fonte),
      nota: testo(origine.nota),
      fermate: fermate
    };
  }

  function record(dati, id) {
    const contratto = dati && Array.isArray(dati.fermate) ? dati : normalizza(dati);
    const cercato = testo(id);
    const trovato = contratto.fermate.filter((voce) => voce.id === cercato)[0];
    return trovato || sconosciuto(cercato);
  }

  function etichetta(livelloValore, lingua) {
    const scelta = lingua === 'en' ? 'en' : 'it';
    return ETICHETTE[scelta][livello(livelloValore)];
  }

  function caratteristiche(recordValore) {
    return (recordValore && recordValore.caratteristiche) || normalizzaCaratteristiche({});
  }

  function stazione(recordValore) {
    return (recordValore && recordValore.stazione) || null;
  }

  function descrizione(recordValore, lingua) {
    const r = recordValore || sconosciuto('');
    if (r.livello !== 'sconosciuto') {
      return etichetta(r.livello, lingua) + (r.note ? ' · ' + r.note : '');
    }
    return lingua === 'en'
      ? 'No verified accessibility data for this stop. This does not mean it is inaccessible.'
      : 'Nessun dato di accessibilità verificato per questa fermata. Non significa che non sia accessibile.';
  }

  /**
   * Riepilogo di un itinerario. `ids` sono le fermate usate per salire,
   * scendere e cambiare: le sconosciute restano contate e non vengono escluse.
   */
  function riepilogo(dati, ids) {
    const unici = [];
    (Array.isArray(ids) ? ids : []).forEach((id) => {
      const pulito = testo(id);
      if (pulito && unici.indexOf(pulito) < 0) unici.push(pulito);
    });
    const risultato = {
      totale: unici.length,
      accessibili: 0,
      parziali: 0,
      nonAccessibili: 0,
      sconosciuti: 0,
      noti: 0,
      fermateNonAccessibili: [],
      fermateSconosciute: [],
      livello: 'sconosciuto'
    };
    unici.forEach((id) => {
      const r = record(dati, id);
      if (r.livello === 'accessibile') risultato.accessibili += 1;
      else if (r.livello === 'parziale') risultato.parziali += 1;
      else if (r.livello === 'non-accessibile') {
        risultato.nonAccessibili += 1;
        risultato.fermateNonAccessibili.push(id);
      } else {
        risultato.sconosciuti += 1;
        risultato.fermateSconosciute.push(id);
      }
      if (r.livello !== 'sconosciuto') risultato.noti += 1;
    });
    if (risultato.nonAccessibili) risultato.livello = 'non-accessibile';
    else if (risultato.sconosciuti) risultato.livello = 'sconosciuto';
    else if (risultato.parziali) risultato.livello = 'parziale';
    else if (risultato.accessibili) risultato.livello = 'accessibile';
    return risultato;
  }

  /**
   * Accessibilità delle due fermate di una tratta. La copertura è dichiarata:
   * con una fermata sconosciuta la tratta non diventa «accessibile».
   */
  function tratta(daRecord, aRecord) {
    const noto = (r) => (r && r.livello && r.livello !== 'sconosciuto' ? r : null);
    const da = noto(daRecord);
    const a = noto(aRecord);
    if (!da && !a) return null;
    const livelli = [];
    if (da) livelli.push(da.livello);
    if (a) livelli.push(a.livello);
    let livello = 'sconosciuto';
    if (da && a) {
      if (livelli.indexOf('non-accessibile') !== -1) livello = 'non-accessibile';
      else if (livelli.indexOf('parziale') !== -1) livello = 'parziale';
      else livello = 'accessibile';
    }
    const voce = (r) => (r ? {
      livello: r.livello,
      etichetta: etichetta(r.livello, 'it'),
      fonte: r.fonte || '',
      fonteUrl: r.fonteUrl || '',
      verificato: r.verificato || ''
    } : null);
    return {
      livello: livello,
      etichetta: etichetta(livello, 'it'),
      da: voce(da),
      a: voce(a),
      noti: livelli.length,
      copertura: livelli.length === 2 ? 'completa' : 'parziale',
      fonte: da && a && da.fonte === a.fonte ? da.fonte : '',
      fonteUrl: da && a && da.fonteUrl === a.fonteUrl ? da.fonteUrl : '',
      verificato: da && a && da.verificato === a.verificato ? da.verificato : ''
    };
  }

  /** Copertura del dataset: quanti dei record attesi hanno un livello noto. */
  function copertura(dati, ids) {
    const attese = Array.isArray(ids) && ids.length
      ? ids.map(testo).filter(Boolean)
      : (dati && Array.isArray(dati.fermate) ? dati.fermate.map((voce) => voce.id) : []);
    const uniche = [];
    attese.forEach((id) => { if (uniche.indexOf(id) < 0) uniche.push(id); });
    let noti = 0;
    uniche.forEach((id) => { if (record(dati, id).livello !== 'sconosciuto') noti += 1; });
    return {
      totale: uniche.length,
      noti: noti,
      sconosciuti: uniche.length - noti,
      percentuale: uniche.length ? noti / uniche.length : 0
    };
  }

  /**
   * Il percorso step-free richiede un grafo di ingressi, binari, ascensori e
   * percorsi: RFI descrive le dotazioni, non il grafo. Resta spento finché il
   * dataset non contiene un percorso esplicito verificato.
   */
  function stepFreePronto(dati) {
    const contratto = dati && Array.isArray(dati.fermate) ? dati : normalizza(dati);
    return contratto.fermate.some((voce) => voce.stazione && voce.stazione.stepFree === true);
  }

  /**
   * Problemi di accessibilità di una tratta per la navigazione: fermate
   * dichiarate non accessibili e guasti live recenti di ascensore o accesso.
   * Ogni voce dice se riguarda la salita o la discesa e ha un testo pronto.
   */
  function problemi(tratta, nomi) {
    const t = tratta && typeof tratta === 'object' ? tratta : {};
    const n = nomi && typeof nomi === 'object' ? nomi : {};
    const nomeDa = testo(n.da) || 'fermata di salita';
    const nomeA = testo(n.a) || 'fermata di discesa';
    const elenco = [];
    if (t.da && t.da.livello === 'non-accessibile') {
      elenco.push({ fase: 'salita', testo: 'Fermata di salita non accessibile · ' + nomeDa });
    }
    if (t.liveDa && t.liveDa.stepFree === false) {
      elenco.push({ fase: 'salita', testo: 'Ascensore o accesso guasto alla salita · ' + nomeDa });
    }
    if (t.a && t.a.livello === 'non-accessibile') {
      elenco.push({ fase: 'discesa', testo: 'Fermata di discesa non accessibile · ' + nomeA });
    }
    if (t.liveA && t.liveA.stepFree === false) {
      elenco.push({ fase: 'discesa', testo: 'Ascensore o accesso guasto alla discesa · ' + nomeA });
    }
    return elenco;
  }

  function urlSegnalazione(recordValore, fermataNome, base) {
    const r = recordValore || sconosciuto('');
    const nome = testo(fermataNome || r.nome || r.id) || r.id;
    const titolo = 'Accessibilità da verificare: ' + nome;
    const corpo = [
      'Segnalazione di un dato di accessibilità.',
      '',
      '| Campo | Valore |',
      '|---|---|',
      '| Fermata | ' + nome + ' |',
      '| Codice | ' + r.id + ' |',
      '| Livello mostrato | ' + r.livello + ' |',
      '| Fonte | ' + (r.fonte || 'nessuna') + ' |',
      '| Data verifica | ' + (r.verificato || 'nessuna') + ' |',
      '| Link ufficiale | ' + (r.fonteUrl || 'nessuno') + ' |',
      '',
      'Cosa non torna (aggiungi qui il dettaglio, se puoi con una foto del posto):',
      ''
    ].join('\n');
    return String(base || REPO).replace(/\/+$/, '') +
      '/issues/new?title=' + encodeURIComponent(titolo) +
      '&body=' + encodeURIComponent(corpo);
  }

  const API = {
    SCHEMA: SCHEMA,
    LIVELLI: LIVELLI,
    CARATTERISTICHE: CARATTERISTICHE,
    normalizza: normalizza,
    normalizzaFermata: normalizzaFermata,
    record: record,
    livello: livello,
    etichetta: etichetta,
    caratteristiche: caratteristiche,
    stazione: stazione,
    descrizione: descrizione,
    riepilogo: riepilogo,
    tratta: tratta,
    copertura: copertura,
    stepFreePronto: stepFreePronto,
    dataValida: dataValida,
    urlValida: urlValida,
    problemi: problemi,
    urlSegnalazione: urlSegnalazione
  };
  
  if (typeof window !== 'undefined') window.Accessibilita = API;
  return API;
})(typeof window !== 'undefined' ? window : globalThis);

export default Modulo;
export const SCHEMA = Modulo.SCHEMA;
export const LIVELLI = Modulo.LIVELLI;
export const CARATTERISTICHE = Modulo.CARATTERISTICHE;
export const normalizza = Modulo.normalizza;
export const normalizzaFermata = Modulo.normalizzaFermata;
export const record = Modulo.record;
export const livello = Modulo.livello;
export const etichetta = Modulo.etichetta;
export const caratteristiche = Modulo.caratteristiche;
export const stazione = Modulo.stazione;
export const descrizione = Modulo.descrizione;
export const riepilogo = Modulo.riepilogo;
export const tratta = Modulo.tratta;
export const copertura = Modulo.copertura;
export const stepFreePronto = Modulo.stepFreePronto;
export const dataValida = Modulo.dataValida;
export const urlValida = Modulo.urlValida;
export const problemi = Modulo.problemi;
export const urlSegnalazione = Modulo.urlSegnalazione;
