/* Muovi Bologna — calcolo percorsi
 * Usa data/orari.json(.gz), generato da scripts/preprocess-orari.js a partire
 * dal GTFS ufficiale TPER. Algoritmo: RAPTOR a round (una corsa per round),
 * con tempo minimo di cambio alla stessa fermata.
 * Nessuna dipendenza esterna.
 */
const Modulo = (function (globale) {
  'use strict';

  // Il cambio non costa lo stesso tempo per tutti i mezzi, e non costa nemmeno
  // lo stesso passare da una linea all'altra o aspettare la corsa dopo della
  // stessa linea: due minuti per un cambio di linea sono un cambio che si perde
  // alla prima porta chiusa in anticipo.
  const BUFFER_MINIMO = 180;        // cambio tra linee diverse: 3 minuti
  const BUFFER_STESSA_LINEA = 30;   // stessa linea alla stessa fermata: è attesa
  const CAMBIO_TRENO = 240;         // bus ↔ treno: banchina e scale
  const CAMBIO_TRENO_TRENO = 360;   // treno ↔ treno: coincidenza fragile, un ritardo non si recupera
  const CAMMINO_CAMBIO_MASSIMO = 300;   // secondi di cammino per un cambio a piedi
  const INF = 0x7fffffff;

  /* ------------------------------------------------------------------ *
   * Pesi del percorso migliore
   * Tutti i numeri che pesano l'attrito di un viaggio stanno qui: si tarano
   * senza toccare né la ricerca né la scheda. L'utente non sceglie niente:
   * il motore confronta le soluzioni trovate e restituisce quella migliore.
   * ------------------------------------------------------------------ */
  const PESI_MIGLIORE = {
    MAX_RITARDO: 0.15,            // +15% di tempo massimo rispetto al veloce
    PESO_CAMBIO: 300,             // un cambio vale 5 minuti
    PESO_CAMMINO: 1.3,            // 1 m a piedi ≈ 1,3 s
    PESO_FERMATA: 8,              // ogni fermata extra ≈ 8 s
    PESO_ATTESA: 0.6,             // aspettare pesa meno che stare in moto
    PESO_LINEA_DIVERSA: 60,       // cambiare linea è fastidioso di suo
    PENALITA_CAMBIO_CORTO: 600,   // cambio < 120 s: rischio di perderlo
    PENALITA_ATTESA_LUNGA: 900,   // attesa > 45 min
    PENALITA_CAMMINO_800: 1200,
    PENALITA_CAMMINO_1500: 1800,
    PENALITA_CAMBI_2PLUS: 2400    // più di due cambi
  };
  const PASSO_PEDONALE = 1.25;    // m/s, la stessa stima usata per i cammini brevi
  // Quanto pesa un metro a piedi. L'app lo alza quando piove o tira vento: il
  // motore non sa niente di meteo, riceve solo un moltiplicatore.
  let pesoCammino = 1;
  // Motore dell'intelligenza (intelligenza.js). Si inietta con
  // `impostaIntelligenza`; senza, il punteggio resta quello storico e il
  // criterio "combinato" vale come "ottimizzato".
  let intelligenza = null;
  const CAMBIO_CORTO = 120;       // secondi sotto i quali un cambio è a rischio
  const ATTESA_LUNGA = 45 * 60;   // secondi oltre i quali l'attesa è "lunga"

  let dati = null;
  let indiceFermate = null;
  let tracciati = null;            // geometrie reali delle linee (data/tracciati.json)
  // Fermate vicine raggiungibili a piedi: Map indice → [[indice, secondi]].
  // Servono per i cambi tra paline opposte o fermate della stessa piazza.
  let cammini = new Map();
  let caricamentoTracciati = null;
  const formeDecodificate = new Map();
  const reti = new Map();

  function isoDi(data) {
    const mese = String(data.getMonth() + 1).padStart(2, '0');
    const giorno = String(data.getDate()).padStart(2, '0');
    return data.getFullYear() + '-' + mese + '-' + giorno;
  }

  function chiaveDi(data) {
    return isoDi(data).replace(/-/g, '');
  }

  let caricamento = null;

  async function carica(urlGz, urlRaw) {
    if (dati) return dati;
    if (caricamento) return caricamento;
    caricamento = scarica(urlGz, urlRaw).catch((errore) => {
      caricamento = null;
      throw errore;
    });
    return caricamento;
  }

  async function scaricaJSON(urlGz, urlRaw) {
    let risultato = null;

    if (urlGz && typeof DecompressionStream !== 'undefined') {
      try {
        // 'default' (non force-cache): il file si rivalida, così un aggiornamento
        // dei dati arriva davvero; offline ci pensa il service worker.
        const risposta = await fetch(urlGz, { cache: 'default' });
        if (risposta.ok && risposta.body) {
          const flusso = risposta.body.pipeThrough(new DecompressionStream('gzip'));
          risultato = JSON.parse(await new Response(flusso).text());
        }
      } catch (errore) { /* si prova il file non compresso */ }
    }

    if (!risultato && urlRaw) {
      const risposta = await fetch(urlRaw, { cache: 'default' });
      if (!risposta.ok) throw new Error('Dati non disponibili');
      risultato = await risposta.json();
    }
    if (!risultato) throw new Error('Dati non caricabili in questo browser');
    return risultato;
  }

  async function scarica(urlGz, urlRaw) {
    const risultato = await scaricaJSON(urlGz, urlRaw);
    dati = risultato;
    indiceFermate = new Map();
    dati.fermate.forEach((id, indice) => indiceFermate.set(id, indice));
    return dati;
  }

  /**
   * Sostituisce il dataset in memoria con una nuova edizione (aggiornamento
   * giornaliero). Reti, geometrie e cambi a piedi appartengono al vecchio
   * dataset: vanno buttati, non riusati con indici diversi.
   */
  async function ricarica(urlGz, urlRaw) {
    dati = null;
    indiceFermate = null;
    tracciati = null;
    cammini = new Map();
    caricamento = null;
    caricamentoTracciati = null;
    formeDecodificate.clear();
    reti.clear();
    return carica(urlGz, urlRaw);
  }

  function serviziAttivi(chiave) {
    // Dataset non ancora caricato: nessun servizio del giorno. Senza questa
    // uscita il primo tocco su una fermata andava in errore e la scheda non
    // si apriva.
    if (!dati) return new Set();
    const data = new Date(
      parseInt(chiave.slice(0, 4), 10),
      parseInt(chiave.slice(4, 6), 10) - 1,
      parseInt(chiave.slice(6, 8), 10),
      12, 0, 0
    );
    const indiceGiorno = (data.getDay() + 6) % 7; // 0 = lunedì
    const bit = 1 << indiceGiorno;
    const numero = parseInt(chiave, 10);
    const attivi = new Set();
    dati.servizi.forEach((servizio, indice) => {
      if ((servizio[0] & bit) && numero >= servizio[1] && numero <= servizio[2]) attivi.add(indice);
    });
    const eccezioni = dati.eccezioni[chiave];
    if (eccezioni) {
      if (eccezioni.a) eccezioni.a.forEach((indice) => attivi.add(indice));
      if (eccezioni.r) eccezioni.r.forEach((indice) => attivi.delete(indice));
    }
    return attivi;
  }

  /**
   * Espande le corse attive in una rete utilizzabile dall'algoritmo:
   * - per ogni corsa, fermate e orari come array tipizzati
   * - per ogni fermata, l'elenco delle corse che la servono con la posizione
   */
  function costruisciRete(chiave) {
    if (reti.has(chiave)) return reti.get(chiave);
    const attivi = serviziAttivi(chiave);
    const numeroFermate = dati.fermate.length;

    const corse = [];
    const conteggio = new Uint32Array(numeroFermate + 1);

    for (let i = 0; i < dati.corse.length; i += 1) {
      const voce = dati.corse[i];
      if (!attivi.has(voce[1])) continue;
      const quante = (voce.length - 4) / 2 + 1;
      if (quante < 2) continue;
      const fermate = new Uint16Array(quante);
      const orari = new Uint32Array(quante);
      let fermata = voce[2];
      let tempo = voce[3];
      fermate[0] = fermata;
      orari[0] = tempo;
      // Anche la prima fermata della corsa va indicizzata: da lì si sale
      // esattamente come dalle altre. Senza, una corsa che parte dalla
      // fermata scelta risultava inesistente.
      conteggio[fermata] += 1;
      for (let j = 4; j < voce.length; j += 2) {
        const posizione = (j - 2) / 2;
        fermata += voce[j];
        tempo += voce[j + 1];
        fermate[posizione] = fermata;
        orari[posizione] = tempo;
        conteggio[fermata] += 1;
      }
      const linea = dati.linee[voce[0]] || ['—', 3];
      corse.push({
        // L'indice resta per diagnostica, ma la variante usa `chiave`: non
        // cambia se un aggiornamento sposta le corse nell'array.
        indice: i,
        chiave: null,
        fermate: fermate,
        orari: orari,
        linea: voce[0],
        // Nome e tipo servono nel ciclo caldo: verificare le linee vietate e
        // scegliere il tempo di cambio senza altre ricerche negli array.
        nome: String(linea[0]).toUpperCase(),
        tipo: linea[1],
        forma: tracciati && tracciati.corse ? tracciati.corse[i] : -1
      });
    }

    // Offset per fermata → elenco delle corse che la servono.
    const offset = new Uint32Array(numeroFermate + 1);
    let somma = 0;
    for (let i = 0; i < numeroFermate; i += 1) {
      offset[i] = somma;
      somma += conteggio[i];
      conteggio[i] = offset[i];
    }
    offset[numeroFermate] = somma;

    const perCorsa = new Uint32Array(somma);
    const perPosizione = new Uint16Array(somma);
    corse.forEach((corsa, indiceCorsa) => {
      for (let p = 0; p < corsa.fermate.length; p += 1) {
        const fermata = corsa.fermate[p];
        const posto = conteggio[fermata];
        perCorsa[posto] = indiceCorsa;
        perPosizione[posto] = p;
        conteggio[fermata] = posto + 1;
      }
    });

    const rete = {
      chiave: chiave,
      corse: corse,
      offset: offset,
      perCorsa: perCorsa,
      perPosizione: perPosizione
    };
    if (reti.size > 2) reti.clear();
    reti.set(chiave, rete);
    return rete;
  }

  function secondiDa(data) {
    return data.getHours() * 3600 + data.getMinutes() * 60 + data.getSeconds();
  }

  function nomeLinea(indiceLinea) {
    const linea = dati.linee[indiceLinea] || ['—', 3];
    return { linea: linea[0], tipo: linea[1] };
  }

  function idFermata(indice) {
    const fermata = dati && dati.fermate ? dati.fermate[indice] : null;
    return fermata && typeof fermata === 'object' ? String(fermata.id) : String(fermata);
  }

  // Nome della linea senza la variante: 19C -> 19, 11/ -> 11, S1A -> S1.
  // È la stessa regola usata da scripts/genera-varianti-orari.py.
  function baseLinea(nome) {
    const testo = String(nome == null ? '' : nome).trim().toUpperCase();
    const sfm = /^S(\d+)[A-Z]$/.exec(testo);
    if (sfm) return 'S' + sfm[1];
    const bus = /^(\d+)(?:[A-Z]+|\/)$/.exec(testo);
    return bus ? bus[1] : testo;
  }

  // FNV-1a a 64 bit, in esadecimale. Il generatore Python usa lo stesso
  // algoritmo: la chiave resta uguale anche se cambia l'indice della corsa.
  function improntaCorsa(testo) {
    let hash = 0xcbf29ce484222325n;
    for (let i = 0; i < testo.length; i += 1) {
      hash ^= BigInt(testo.charCodeAt(i));
      hash = BigInt.asUintN(64, hash * 0x100000001b3n);
    }
    return hash.toString(16).padStart(16, '0');
  }

  /**
   * Chiave stabile di una corsa: linea base, ora di partenza e sequenza delle
   * fermate. Non usa l'indice del dataset, quindi resta valida dopo un
   * aggiornamento di orari.json. Le fermate sono gli ID esterni, in ordine.
   */
  function chiaveCorsa(nome, inizio, fermate) {
    const ids = (fermate || []).map((fermata) => String(fermata));
    return improntaCorsa(baseLinea(nome) + '|' + Number(inizio) + '|' + ids.join(','));
  }

  // La chiave si calcola solo per le corse che una fermata mostra davvero:
  // calcolarla per tutti i 32.000 tragitti all'avvio farebbe lavoro inutile.
  function chiavePerCorsa(corsa) {
    if (!corsa) return null;
    const ids = Array.from(corsa.fermate, (indice) => idFermata(indice));
    return chiaveCorsa(nomeLinea(corsa.linea).linea, corsa.orari[0], ids);
  }

  function insiemeEsclusi(opzioni) {
    const elenco = opzioni && (opzioni.escludiFermate || opzioni.fermateEscluse);
    if (!Array.isArray(elenco) || !elenco.length) return null;
    return new Set(elenco.map((voce) => String(voce)));
  }

  // Corse singole da saltare, senza vietare tutta la linea: serve dopo una
  // cancellazione, quando la stessa linea può ancora essere utile più tardi.
  function insiemeCorseSaltate(opzioni) {
    const elenco = opzioni && opzioni.saltaCorse;
    return Array.isArray(elenco) && elenco.length
      ? new Set(elenco.map((voce) => String(voce))) : null;
  }

  // I treni si chiamano per categoria, non per linea: RV per i regionali
  // veloci, REG per tutti gli altri. Anche le SFM (S1A, S2A…) sono regionali:
  // il badge dice REG, non la sigla del ramo. MEX è un people mover, non un
  // regionale: il badge deve restare MEX.
  function etichettaTreno(nome) {
    const testo = String(nome == null ? '' : nome).trim();
    if (/^mex$/i.test(testo)) return 'MEX';
    return /rv|veloce/i.test(testo) ? 'RV' : 'REG';
  }

  /**
   * RAPTOR: ad ogni round si può salire su una corsa in più.
   * orario[fermata] = prima ora di arrivo conosciuta; giri[fermata] = con
   * quante corse ci si arriva; predecessori[giro][fermata] = la corsa usata
   * in quel giro. Le tratte stanno per giro (e non per fermata), così la
   * ricostruzione non può entrare in loop quando una fermata migliora due volte.
   */
  function pianifica(chiave, origini, destinazioni, oraPartenza, maxCambi, vietate, camminoMax, esclusi, saltate) {
    const limitePiedi = camminoMax != null ? camminoMax : CAMMINO_CAMBIO_MASSIMO;
    const salta = saltate && saltate.size ? saltate : null;
    const esclusa = (indice) => !!(esclusi && esclusi.has(idFermata(indice)));
    const rete = costruisciRete(chiave);
    const numeroFermate = dati.fermate.length;
    let orario = new Int32Array(numeroFermate).fill(INF);
    const giri = new Int32Array(numeroFermate).fill(-1);
    // Tipo di linea con cui si arriva in ogni fermata: serve a decidere se il
    // cambio è tra bus o coinvolge un treno.
    const tipoArrivo = new Int8Array(numeroFermate).fill(3);
    // Linea con cui si arriva: se è la stessa che si sta per prendere non serve
    // il buffer di cambio, basta quello di banchina.
    const lineaArrivo = new Int16Array(numeroFermate).fill(-1);
    const tempoDiCambio = (fermata, corsa) => {
      if (lineaArrivo[fermata] === corsa.linea) return BUFFER_STESSA_LINEA;
      // Due treni di fila sono il cambio più fragile: banchina, scale e un
      // ritardo del primo che non si recupera con la coincidenza dopo.
      const trenoPrima = tipoArrivo[fermata] === 2;
      const trenoDopo = corsa.tipo === 2;
      if (trenoPrima && trenoDopo) return CAMBIO_TRENO_TRENO;
      return (trenoPrima || trenoDopo) ? CAMBIO_TRENO : BUFFER_MINIMO;
    };
    const predecessori = [];
    const camminoOrigine = new Map();

    let marcate = [];
    origini.forEach((origine) => {
      if (esclusa(origine.indice)) return;
      const etichetta = oraPartenza + (origine.cammino || 0);
      if (etichetta < orario[origine.indice]) {
        orario[origine.indice] = etichetta;
        giri[origine.indice] = 0;
        camminoOrigine.set(origine.indice, origine.cammino || 0);
        marcate.push(origine.indice);
      }
    });

    // Etichette a doppio buffer: in un round si sale solo sulle fermate
    // raggiunte nei round precedenti. Senza questo, una corsa presa nello
    // stesso round ne apriva un'altra e l'itinerario usava molti più cambi di
    // quelli richiesti (arrivando anche prima, ma con giri assurdi).
    for (let round = 0; round <= maxCambi && marcate.length; round += 1) {
      // Cambio a piedi tra fermate vicine: non consuma un cambio di bus, quindi
      // si applica prima di salire e resta nello stesso giro. Senza questo una
      // palina opposta sembrava un'altra città e l'itinerario faceva giri di ore.
      if (cammini.size) {
        if (!predecessori[round]) predecessori[round] = new Array(numeroFermate).fill(null);
        // Si chiude a punto fisso, così etichette e predecessori restano
        // coerenti anche quando si attraversano due paline di fila. Il cammino
        // totale è limitato: un cambio a piedi resta un cambio, non una gita.
        const piediTotali = new Int32Array(numeroFermate);
        const coda = marcate.slice();
        const inCoda = new Set(coda);
        const migliorate = [];
        let passi = 0;
        while (coda.length && passi < 200000) {
          const fermata = coda.shift();
          inCoda.delete(fermata);
          passi += 1;
          const vicini = cammini.get(fermata);
          if (!vicini) continue;
          for (let v = 0; v < vicini.length; v += 1) {
            const altra = vicini[v][0];
            const secondi = vicini[v][1];
            if (esclusa(altra)) continue;
            if (piediTotali[fermata] + secondi > limitePiedi) continue;
            const arrivo = orario[fermata] + secondi;
            if (arrivo >= orario[altra]) continue;
            orario[altra] = arrivo;
            giri[altra] = giri[fermata];
            piediTotali[altra] = piediTotali[fermata] + secondi;
            tipoArrivo[altra] = tipoArrivo[fermata];
            lineaArrivo[altra] = lineaArrivo[fermata];
            predecessori[round][altra] = { piedi: true, da: fermata, secondi: secondi };
            migliorate.push(altra);
            if (!inCoda.has(altra)) { coda.push(altra); inCoda.add(altra); }
          }
        }
        if (migliorate.length) marcate = marcate.concat(migliorate);
      }
      const nuovo = orario.slice();
      const predecessoreGiro = new Array(numeroFermate).fill(null);
      const migliorCorsa = new Map();   // corsa → istante di salita già valutato
      const cambiate = new Set();
      // Le fermate con arrivo più basso per prime: si sale prima sulla corsa migliore.
      marcate.sort((a, b) => orario[a] - orario[b]);

      for (let m = 0; m < marcate.length; m += 1) {
        const fermata = marcate[m];
        if (esclusa(fermata)) continue;
        for (let k = rete.offset[fermata]; k < rete.offset[fermata + 1]; k += 1) {
          const indiceCorsa = rete.perCorsa[k];
          const posizione = rete.perPosizione[k];
          const corsa = rete.corse[indiceCorsa];
          // Linea vietata: si sta cercando un'alternativa diversa da quella
          // già trovata, non la stessa corsa con qualche minuto di scarto.
          if (vietate && vietate.has(corsa.nome)) continue;
          // Corsa cancellata: si salta solo questa, non tutte quelle della linea.
          if (salta) {
            if (!corsa.chiave) corsa.chiave = chiavePerCorsa(corsa);
            if (salta.has(corsa.chiave)) continue;
          }
          const attesaMinima = round === 0 ? 0 : tempoDiCambio(fermata, corsa);
          const pronto = orario[fermata] + attesaMinima;
          if (corsa.orari[posizione] < pronto) continue;
          // Se la stessa corsa è già stata presa a una fermata raggiunta prima,
          // risalirci più avanti non può migliorare nessun arrivo.
          const giaPresa = migliorCorsa.get(indiceCorsa);
          if (giaPresa !== undefined && giaPresa <= pronto) continue;
          migliorCorsa.set(indiceCorsa, pronto);
          for (let p = posizione + 1; p < corsa.fermate.length; p += 1) {
            const prossima = corsa.fermate[p];
            // Una fermata esclusa non può essere né discesa né cambio: la corsa
            // si può prendere solo se si scende a una fermata ammessa.
            if (esclusa(prossima)) continue;
            const arrivo = corsa.orari[p];
            if (arrivo < nuovo[prossima]) {
              nuovo[prossima] = arrivo;
              giri[prossima] = round + 1;
              tipoArrivo[prossima] = corsa.tipo;
              lineaArrivo[prossima] = corsa.linea;
              predecessoreGiro[prossima] = { corsa: indiceCorsa, salita: posizione, discesa: p, da: fermata };
              cambiate.add(prossima);
            }
          }
        }
      }
      predecessori[round + 1] = predecessoreGiro;
      orario = nuovo;
      marcate = Array.from(cambiate);
    }

    // Il più veloce è porta-a-porta: all'arrivo del bus va sommato il tratto a
    // piedi fino alla destinazione, altrimenti vince una fermata lontana.
    let destinazione = null;
    let miglioreTotale = INF;
    let giroDestinazione = -1;
    destinazioni.forEach((dest) => {
      if (esclusa(dest.indice)) return;
      if (orario[dest.indice] === INF) return;
      const totale = orario[dest.indice] + (dest.cammino || 0);
      if (totale < miglioreTotale) {
        miglioreTotale = totale;
        destinazione = dest;
        giroDestinazione = giri[dest.indice];
      }
    });
    if (!destinazione) return null;

    // Ricostruzione a ritroso, giro per giro: se una fermata è migliorata in un
    // giro successivo, il giro prima non ha una tratta nuova e si scende di uno
    // senza cambiare fermata. I passaggi a piedi restano nello stesso giro.
    const passi = [];
    let fermata = destinazione.indice;
    let guardia = 0;
    let giro = giroDestinazione;
    while (giro > 0 && guardia < 40) {
      guardia += 1;
      const passo = predecessori[giro] ? predecessori[giro][fermata] : null;
      if (!passo) { giro -= 1; continue; }
      if (passo.piedi) {
        passi.push({ piedi: true, da: passo.da, a: fermata, secondi: passo.secondi });
        fermata = passo.da;
        continue;
      }
      const corsa = rete.corse[passo.corsa];
      passi.push({
        corsa: corsa,
        salita: passo.salita,
        discesa: passo.discesa,
        da: corsa.fermate[passo.salita],
        a: corsa.fermate[passo.discesa],
        partenza: corsa.orari[passo.salita],
        arrivo: corsa.orari[passo.discesa]
      });
      fermata = corsa.fermate[passo.salita];
      giro -= 1;
    }

    // Tratto a piedi prima della prima corsa: dalla fermata di partenza alla
    // palina da cui si sale.
    let camminoExtra = 0;
    for (let g = 0; g < 10; g += 1) {
      const passo = predecessori[0] ? predecessori[0][fermata] : null;
      if (!passo || !passo.piedi) break;
      camminoExtra += passo.secondi;
      fermata = passo.da;
    }
    const origine = fermata;
    const camminoIniziale = (camminoOrigine.get(origine) || 0) + camminoExtra;
    passi.reverse();
    // Cammino finale: se la fermata di destinazione si raggiunge a piedi da una
    // palina vicina, quel tratto si somma alla camminata verso la destinazione.
    let camminoDopo = 0;
    while (passi.length && passi[passi.length - 1].piedi) {
      camminoDopo += passi.pop().secondi;
    }
    if (!passi.length) return null;
    // L'arrivo è quello etichettato: la differenza dall'ultima corsa è il
    // cammino che manca davvero, anche se in mezzo c'erano più paline.
    const ultimaCorsa = passi[passi.length - 1];
    camminoDopo = Math.max(camminoDopo, orario[destinazione.indice] - ultimaCorsa.arrivo);

    const tappe = [];
    let camminoPrima = null;
    passi.forEach((passo) => {
      if (passo.piedi) {
        // Più passi a piedi di fila diventano un solo tratto: conta il tempo
        // totale e la fermata da cui si è partiti.
        if (camminoPrima) camminoPrima.secondi += passo.secondi;
        else camminoPrima = { da: dati.fermate[passo.da], secondi: passo.secondi };
        return;
      }
      const info = nomeLinea(passo.corsa.linea);
      if (!passo.corsa.chiave) passo.corsa.chiave = chiavePerCorsa(passo.corsa);
      const precedente = tappe.length ? tappe[tappe.length - 1] : null;
      const ferroviario = info.tipo === 1 || info.tipo === 2;
      // Il capolinea della corsa intera, non della tratta: serve a BusOne per
      // riconoscere il verso giusto anche quando si scende prima del termine.
      const capolineaCorsa = passo.corsa.fermate[passo.corsa.fermate.length - 1];
      const fermataCapolinea = dati.fermate[capolineaCorsa];
      tappe.push({
        linea: ferroviario ? etichettaTreno(info.linea) : info.linea,
        // Linea GTFS reale: per i treni il badge mostra la categoria (REG),
        // ma la proposta deve restare sulla stessa linea (per esempio S1A).
        lineaGtfs: info.linea,
        // Le linee FER (suburbani S1A/S2A: Bologna–Vignola, –Portomaggiore)
        // viaggiano con i titoli a zone, non con la tariffa a km.
        fer: ferroviario && /^s\d/i.test(String(info.linea)),
        tipo: info.tipo,
        da: dati.fermate[passo.da],
        a: dati.fermate[passo.a],
        partenza: passo.partenza,
        arrivo: passo.arrivo,
        fermate: passo.discesa - passo.salita,
        // Orario della prima fermata dell'intera corsa: serve al Worker per
        // riconoscere le cancellazioni TPER, che arrivano senza fermate.
        inizioCorsa: passo.corsa.orari && Number.isFinite(Number(passo.corsa.orari[0]))
          ? Number(passo.corsa.orari[0]) : null,
        forma: passo.corsa.forma,
        chiave: passo.corsa.chiave,
        capolineaId: fermataCapolinea && typeof fermataCapolinea === 'object'
          ? fermataCapolinea.id : fermataCapolinea,
        // Fermate della corsa tra salita e discesa: servono a tagliare il
        // tracciato nel verso giusto (anelli e linee con fermate ripetute).
        sequenza: Array.prototype.slice.call(passo.corsa.fermate, passo.salita, passo.discesa + 1),
        stops: Array.prototype.slice.call(passo.corsa.fermate, passo.salita, passo.discesa + 1).map((indice) => dati.fermate[indice]),
        // Cammino fatto per raggiungere la palina di salita (cambio a piedi).
        camminoPrima: camminoPrima,
        attesa: precedente ? passo.partenza - precedente.arrivo : passo.partenza - (oraPartenza + camminoIniziale)
      });
      camminoPrima = null;
    });
    if (!tappe.length) return null;

    return {
      chiave: chiave,
      da: dati.fermate[origine],
      a: dati.fermate[destinazione.indice],
      richiesta: oraPartenza,
      partenza: tappe[0].partenza,
      arrivo: orario[destinazione.indice],
      durata: orario[destinazione.indice] - oraPartenza,
      viaggio: orario[destinazione.indice] - tappe[0].partenza,
      attesaIniziale: tappe[0].partenza - (oraPartenza + camminoIniziale),
      camminoIniziale: camminoIniziale,
      camminoFinale: (destinazione.cammino || 0) + camminoDopo,
      cambi: tappe.length - 1,
      tappe: tappe
    };
  }

  /**
   * Calcola il percorso tra due codici fermata.
   * @param {string} daId codice fermata di partenza
   * @param {string} aId codice fermata di destinazione
   * @param {Date} quando ora di partenza desiderata
   */
  function normalizzaElenco(valore) {
    const elenco = Array.isArray(valore) ? valore : [{ id: valore, cammino: 0 }];
    const risultato = [];
    const visti = new Set();
    elenco.forEach((voce) => {
      const id = typeof voce === 'string' ? voce : voce.id;
      const cammino = typeof voce === 'string' ? 0 : (voce.cammino || 0);
      const indice = indiceFermate.get(id);
      if (indice === undefined || visti.has(indice)) return;
      visti.add(indice);
      risultato.push({ indice: indice, cammino: cammino });
    });
    return risultato;
  }

  function calcola(daId, aId, quando, opzioni) {
    if (!dati) throw new Error('Orari non ancora caricati');
    const data = quando || new Date();
    const maxCambi = opzioni && opzioni.maxCambi != null ? opzioni.maxCambi : 3;
    // Linee da evitare: si usa per chiedere un'alternativa davvero diversa.
    const vietate = opzioni && Array.isArray(opzioni.vietate) && opzioni.vietate.length
      ? new Set(opzioni.vietate.map((nome) => String(nome).toUpperCase())) : null;
    // Quanto si è disposti a camminare (secondi) per un cambio a piedi tra
    // fermate: lo decide l'utente dalla scheda (3–25 minuti).
    const camminoMax = opzioni && opzioni.camminoMax != null ? Number(opzioni.camminoMax) : null;
    const esclusi = insiemeEsclusi(opzioni);
    const saltate = insiemeCorseSaltate(opzioni);
    const origini = normalizzaElenco(daId);
    const destinazioni = normalizzaElenco(aId);
    if (!origini.length || !destinazioni.length) return { errore: 'senza-orari' };
    if (origini.length === 1 && destinazioni.length === 1 && origini[0].indice === destinazioni[0].indice) {
      return { errore: 'stessa-fermata' };
    }

    const ora = secondiDa(data);
    // Dopo mezzanotte le corse serali appartengono al giorno precedente e
    // hanno orari oltre 24:00: pianificaQuando confronta entrambi i giorni
    // sullo stesso asse temporale (mezzanotte del giorno prima).
    const esito = pianificaQuando(data, ora, origini, destinazioni, maxCambi, vietate, camminoMax, esclusi, saltate) || null;
    if (esito) punteggio(esito);
    return esito;
  }

  /**
   * Tutte le partenze di una fermata in una giornata, in ordine di orario.
   * È il quadro completo che affianca il tempo reale: la rete del giorno è già
   * indicizzata per fermata, quindi non si scorre tutto il dataset.
   */
  function partenzeFermata(id, quando) {
    if (!dati) return [];
    const indice = indiceFermate.get(id);
    if (indice === undefined) return [];
    const data = quando || new Date();
    const rete = costruisciRete(chiaveDi(data));
    const elenco = [];
    for (let k = rete.offset[indice]; k < rete.offset[indice + 1]; k += 1) {
      const corsa = rete.corse[rete.perCorsa[k]];
      const posizione = rete.perPosizione[k];
      // All'ultima fermata il bus non parte: non è un orario utile.
      if (posizione >= corsa.fermate.length - 1) continue;
      const info = nomeLinea(corsa.linea);
      const ferroviario = info.tipo === 1 || info.tipo === 2;
      if (!corsa.chiave) corsa.chiave = chiavePerCorsa(corsa);
      const ultima = dati.fermate[corsa.fermate[corsa.fermate.length - 1]];
      const oggetto = ultima && typeof ultima === 'object';
      elenco.push({
        linea: ferroviario ? etichettaTreno(info.linea) : info.linea,
        lineaGtfs: info.linea,
        tipo: info.tipo,
        fer: ferroviario && /^s\d/i.test(String(info.linea)),
        orario: corsa.orari[posizione],
        capolinea: oggetto ? ultima.nome : (ultima || ''),
        capolineaId: oggetto ? ultima.id : (ultima || null),
        forma: corsa.forma,
        indice: corsa.indice,
        chiave: corsa.chiave,
        // La corsa intera serve a stimare dove si trova il bus: fermate,
        // orari e forma vengono dalla stessa rete già costruita per il giorno.
        tragitto: corsa
      });
    }
    elenco.sort((a, b) => a.orario - b.orario || String(a.linea).localeCompare(String(b.linea)));
    return elenco;
  }

  /**
   * Pool di soluzioni attorno alla richiesta, senza sceglierne una: serve
   * all'app che deve comunque mostrare le alternative. La scelta della
   * migliore la fa `migliore`.
   */
  function alternative(daId, aId, quando, opzioni) {
    if (!dati) throw new Error('Orari non ancora caricati');
    const data = quando || new Date();
    const maxCambi = opzioni && opzioni.maxCambi != null ? opzioni.maxCambi : 3;
    const vietate = opzioni && Array.isArray(opzioni.vietate) && opzioni.vietate.length
      ? opzioni.vietate.map((nome) => String(nome).toUpperCase()) : [];
    const camminoMax = opzioni && opzioni.camminoMax != null ? Number(opzioni.camminoMax) : null;
    const esclusi = insiemeEsclusi(opzioni);
    const saltate = insiemeCorseSaltate(opzioni);
    const origini = normalizzaElenco(daId);
    const destinazioni = normalizzaElenco(aId);
    if (!origini.length || !destinazioni.length) return [];
    if (origini.length === 1 && destinazioni.length === 1 && origini[0].indice === destinazioni[0].indice) return [];
    return soluzioni(data, origini, destinazioni, maxCambi, camminoMax, vietate, esclusi, saltate);
  }

  /* ------------------------------------------------------------------ *
   * Punteggio e scelta del percorso migliore
   * ------------------------------------------------------------------ */
  // Firma di un viaggio: linee con i loro orari più i tratti a piedi. Due
  // soluzioni con la stessa firma sono la stessa proposta.
  function firmaEsito(e) {
    return e.tappe.map((tappa) => tappa.linea + '@' + tappa.partenza + '-' + tappa.arrivo).join('>') +
      '|' + Math.round(e.camminoIniziale || 0) + '|' + Math.round(e.camminoFinale || 0);
  }

  /**
   * Misura un esito e ci attacca `esito.punteggio`. Il tempo totale è
   * porta-a-porta: dall'ora richiesta all'arrivo a destinazione, cammino
   * finale compreso.
   */
  function punteggio(esito) {
    if (!esito || !Array.isArray(esito.tappe) || !esito.tappe.length) return null;
    if (esito.punteggio) return esito.punteggio;
    const tappe = esito.tappe;
    const camminoIniziale = esito.camminoIniziale || 0;
    const camminoFinale = esito.camminoFinale || 0;
    const tempoCammino = camminoIniziale + camminoFinale;
    const inizio = esito.richiesta != null
      ? esito.richiesta
      : tappe[0].partenza - (esito.attesaIniziale || 0) - camminoIniziale;
    const tempoTotale = Math.max(0, esito.arrivo + camminoFinale - inizio);
    let tempoInMoto = 0;
    let tempoAttesa = 0;
    let numeroFermate = 0;
    let cambioRischioso = false;
    let attesaLunga = false;
    const linee = new Set();
    tappe.forEach((tappa, indice) => {
      tempoInMoto += Math.max(0, tappa.arrivo - tappa.partenza);
      numeroFermate += tappa.fermate || 0;
      linee.add(tappa.linea);
      const attesa = Math.max(0, tappa.attesa || 0);
      tempoAttesa += attesa;
      // L'attesa prima della prima corsa non è un cambio: non è "a rischio".
      if (indice > 0) {
        if (attesa < CAMBIO_CORTO) cambioRischioso = true;
        if (attesa > ATTESA_LUNGA) attesaLunga = true;
      }
    });
    const numeroCambi = esito.cambi != null ? esito.cambi : Math.max(0, tappe.length - 1);
    const numeroLinee = linee.size;
    const metriCammino = Math.round(tempoCammino * PASSO_PEDONALE);
    const p = PESI_MIGLIORE;
    let costoOttimizzato = tempoTotale +
      numeroCambi * p.PESO_CAMBIO +
      metriCammino * p.PESO_CAMMINO * pesoCammino +
      numeroFermate * p.PESO_FERMATA +
      tempoAttesa * p.PESO_ATTESA +
      Math.max(0, numeroLinee - 1) * p.PESO_LINEA_DIVERSA;
    if (cambioRischioso) costoOttimizzato += p.PENALITA_CAMBIO_CORTO;
    if (attesaLunga) costoOttimizzato += p.PENALITA_ATTESA_LUNGA;
    if (metriCammino > 1500) costoOttimizzato += p.PENALITA_CAMMINO_1500;
    else if (metriCammino > 800) costoOttimizzato += p.PENALITA_CAMMINO_800;
    if (numeroCambi > 2) costoOttimizzato += p.PENALITA_CAMBI_2PLUS;
    const misure = {
      tempoTotale: Math.round(tempoTotale),
      tempoInMoto: Math.round(tempoInMoto),
      tempoAttesa: Math.round(tempoAttesa),
      tempoCammino: Math.round(tempoCammino),
      metriCammino: metriCammino,
      numeroCambi: numeroCambi,
      numeroFermate: numeroFermate,
      numeroLinee: numeroLinee,
      cambioRischioso: cambioRischioso,
      attesaLunga: attesaLunga,
      costoVeloce: Math.round(tempoTotale),
      costoOttimizzato: Math.round(costoOttimizzato)
    };
    // Ritardo che si propaga all'arrivo finale: se una tappa ha un ritardo
    // live, chi scende dopo paga quel tempo. Zero quando il dato non c'è.
    const motore = motoreIntelligenza();
    const ritardoCascata = motore && typeof motore.ritardoCascata === 'function'
      ? Math.max(0, Number(motore.ritardoCascata(tappe)) || 0) : 0;
    // L'ora pesa solo sui cambi nelle fasce di punta e sulle attese notturne:
    // il giorno non serve, basta l'ora della corsa.
    let aggiustamentoOra = 0;
    if (motore && typeof motore.aggiustamentoOra === 'function') {
      const ora = new Date(2000, 0, 1, Math.floor(((inizio + 86400) % 86400) / 3600), 0, 0);
      aggiustamentoOra = Number(motore.aggiustamentoOra(ora, numeroCambi, tempoAttesa)) || 0;
    }
    let costoCombinato = costoOttimizzato;
    if (motore && typeof motore.punteggioCombinato === 'function') {
      // Il criterio combinato somma i termini nuovi (ritardo, ora,
      // affidabilità) al costo storico, senza perdere le penalità già tarate:
      // fermate, linee diverse, cambi corti, attese lunghe e pioggia. Il
      // termine personale è tutto ciò che il costo storico aggiunge oltre a
      // tempo, cambi, cammino e attesa; il moltiplicatore del cammino non è
      // nei pesi dell'intelligenza e si passa a parte.
      const extraRouting = costoOttimizzato -
        (tempoTotale + numeroCambi * p.PESO_CAMBIO +
          metriCammino * p.PESO_CAMMINO * pesoCammino + tempoAttesa * p.PESO_ATTESA);
      costoCombinato = motore.punteggioCombinato({
        tempoTotale: tempoTotale,
        cambi: numeroCambi,
        metriCammino: metriCammino,
        tempoAttesa: tempoAttesa,
        ritardoLive: ritardoCascata,
        affidabilita: esito.affidabilita != null
          ? esito.affidabilita : esito.affidabilitaStorica,
        aggiustamentoOra: aggiustamentoOra,
        aggiustamentoPersonale: extraRouting +
          metriCammino * p.PESO_CAMMINO * (pesoCammino - 1)
      });
    }
    misure.affidabilita = esito.affidabilita != null
      ? Number(esito.affidabilita)
      : (Number.isFinite(Number(esito.affidabilitaStorica)) ? Number(esito.affidabilitaStorica) : null);
    misure.ritardoCascata = Math.round(ritardoCascata);
    misure.aggiustamentoOra = Math.round(aggiustamentoOra);
    misure.arrivoStimato = Math.round(esito.arrivo + camminoFinale + ritardoCascata);
    misure.costoCombinato = Math.round(costoCombinato);
    esito.punteggio = misure;
    return misure;
  }

  // Un esito per firma: due soluzioni con le stesse corse sono la stessa.
  function poolPulito(pool) {
    const elenco = [];
    const visti = new Set();
    (pool || []).forEach((esito) => {
      if (!esito || esito.errore || !punteggio(esito)) return;
      const firma = firmaEsito(esito);
      if (visti.has(firma)) return;
      visti.add(firma);
      elenco.push(esito);
    });
    return elenco;
  }

  const perTempo = (a, b) => a.punteggio.tempoTotale - b.punteggio.tempoTotale;

  function motoreIntelligenza() {
    if (intelligenza) return intelligenza;
    const modulo = globale && globale.Intelligenza;
    return modulo && typeof modulo.punteggioCombinato === 'function' ? modulo : null;
  }

  /**
   * Costo su cui ordina il criterio scelto. "combinato" usa i pesi di
   * intelligenza.js (cambi, cammino, attesa, ritardo a cascata, ora); senza il
   * modulo resta il costo storico, così il motore non si rompe da solo.
   */
  function costoDi(esito, criterio) {
    const misure = esito.punteggio || {};
    if (criterio === 'combinato' && Number.isFinite(Number(misure.costoCombinato))) {
      return Number(misure.costoCombinato);
    }
    // Preferenza «meno cammino»: dentro la soglia del 15% si sceglie il
    // percorso con meno metri a piedi, non quello col costo combinato minore.
    if (criterio === 'cammino' && Number.isFinite(Number(misure.metriCammino))) {
      return Number(misure.metriCammino);
    }
    // «Più affidabile»: l'affidabilità decide, il tempo resta il criterio di
    // spareggio. Il valore è già dentro la soglia del 15% calcolata da
    // `migliore`, quindi non può proporre un percorso molto più lento.
    if (criterio === 'affidabile') {
      const rel = Number(misure.affidabilita);
      const base = Number.isFinite(rel) ? rel : 0.5;
      return Math.round((1 - Math.max(0, Math.min(1, base))) * 100000 + Number(misure.tempoTotale));
    }
    return Number(misure.costoOttimizzato);
  }

  function perCosto(criterio) {
    return (a, b) => costoDi(a, criterio) - costoDi(b, criterio) ||
      a.punteggio.tempoTotale - b.punteggio.tempoTotale;
  }

  /**
   * La soluzione migliore di un pool già calcolato, senza altre ricerche.
   * Vince il minor costo complessivo entro il 15% di tempo in più rispetto
   * alla più veloce: dentro la soglia contano cambi, cammino e attese, fuori
   * si resta sulla più veloce. È una regola sola, quindi la scheda mostra un
   * percorso e non un confronto.
   */
  function migliore(pool, opzioni) {
    const elenco = poolPulito(pool);
    if (!elenco.length) return null;
    const veloce = elenco.slice().sort(perTempo)[0];
    const limite = veloce.punteggio.tempoTotale * (1 + PESI_MIGLIORE.MAX_RITARDO);
    const ammesse = elenco.filter((esito) => esito.punteggio.tempoTotale <= limite);
    return ammesse.slice().sort(perCosto(opzioni && opzioni.criterio))[0] || veloce;
  }

  /** Pool ordinato: prima la migliore, poi le altre per arrivo. */
  function graduatoria(pool, opzioni) {
    const elenco = poolPulito(pool);
    if (!elenco.length) return [];
    const scelto = migliore(elenco, opzioni);
    const resto = elenco.filter((esito) => esito !== scelto).sort(perTempo);
    return scelto ? [scelto].concat(resto) : resto;
  }

  // Come `calcola`, ma per la data scelta: dopo mezzanotte le corse serali
  // appartengono al giorno precedente e vanno confrontate sullo stesso asse.
  function pianificaQuando(data, ora, origini, destinazioni, maxCambi, vietate, camminoMax, esclusi, saltate) {
    if (data.getHours() < 4) {
      const ieri = new Date(data.getTime() - 86400000);
      const diIeri = pianifica(chiaveDi(ieri), origini, destinazioni, ora + 86400, maxCambi, vietate, camminoMax, esclusi, saltate);
      const diOggi = pianifica(chiaveDi(data), origini, destinazioni, ora, maxCambi, vietate, camminoMax, esclusi, saltate);
      if (!diIeri) return diOggi || null;
      if (!diOggi) return diIeri;
      return diIeri.arrivo <= diOggi.arrivo + 86400 ? diIeri : diOggi;
    }
    return pianifica(chiaveDi(data), origini, destinazioni, ora, maxCambi, vietate, camminoMax, esclusi, saltate) || null;
  }

  /**
   * Pool di soluzioni per un solo calcolo: la migliore, poi le alternative
   * ottenute vietando a turno le prime due linee. È lo stesso spazio di
   * ricerca che l'app esplora con i suoi tentativi, in piccolo.
   */
  function soluzioni(data, origini, destinazioni, maxCambi, camminoMax, vietateBase, esclusi, saltate) {
    const ora = secondiDa(data);
    const pool = [];
    const firme = new Set();
    const raccogli = (vietate) => {
      const esito = pianificaQuando(data, ora, origini, destinazioni, maxCambi, vietate, camminoMax, esclusi, saltate);
      if (!esito) return null;
      const firma = firmaEsito(esito);
      if (!firme.has(firma)) { firme.add(firma); pool.push(esito); }
      return esito;
    };
    const prima = raccogli(new Set(vietateBase || []));
    if (!prima) return pool;
    const linee = [];
    prima.tappe.forEach((tappa) => {
      if (linee.length < 2 && linee.indexOf(tappa.linea) === -1) linee.push(tappa.linea);
    });
    linee.forEach((linea) => raccogli(new Set([].concat(Array.from(vietateBase || []), linea))));
    if (linee.length === 2) raccogli(new Set([].concat(Array.from(vietateBase || []), linee)));
    return pool;
  }

  /* --- Geometria delle corse ------------------------------------------ */

  // Le forme sono polilinee codificate (vedi scripts/preprocess-orari.js):
  // si decodificano una volta sola, alla prima tratta che le usa.
  function decodifica(testo) {
    const punti = [];
    let indice = 0;
    let lat = 0;
    let lon = 0;
    const numero = () => {
      let risultato = 0;
      let shift = 0;
      let byte;
      do {
        byte = testo.charCodeAt(indice++) - 63;
        risultato |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);
      return (risultato & 1) ? ~(risultato >> 1) : (risultato >> 1);
    };
    while (indice < testo.length) {
      lat += numero();
      lon += numero();
      punti.push([lat / 1e5, lon / 1e5]);
    }
    return punti;
  }

  function forma(indiceForma) {
    if (!tracciati || indiceForma == null || indiceForma < 0) return null;
    if (!formeDecodificate.has(indiceForma)) {
      formeDecodificate.set(indiceForma, decodifica(tracciati.forme[indiceForma] || ''));
    }
    return formeDecodificate.get(indiceForma);
  }

  /**
   * Pezzo di tracciato tra due fermate, in coordinate GeoJSON [lon, lat].
   * Usa la tabella fermata→punto calcolata in fase di preprocessing: niente
   * proiezioni approssimate, e le linee ad anello seguono il verso giusto.
   * Restituisce null se la geometria non è disponibile.
   */
  function tratta(indiceForma, da, a, sequenza) {
    const punti = forma(indiceForma);
    if (!punti || punti.length < 2) return null;
    const tabella = tracciati.posizioni && tracciati.posizioni[indiceForma];
    if (!tabella || !tabella.length) return null;

    let salita = -1;
    let discesa = -1;

    if (sequenza && sequenza.length >= 2) {
      // Si segue l'ordine reale delle fermate della corsa: ogni fermata prende
      // la prima occorrenza sul tracciato che non torna indietro.
      let ultimo = 0;
      for (let i = 0; i < sequenza.length; i += 1) {
        const fermata = sequenza[i];
        let vertice = -1;
        for (let k = 0; k < tabella.length; k += 2) {
          if (tabella[k] !== fermata) continue;
          if (tabella[k + 1] >= ultimo) { vertice = tabella[k + 1]; break; }
        }
        if (vertice < 0) continue;
        ultimo = vertice;
        if (salita < 0) salita = vertice;
        discesa = vertice;
      }
    } else {
      const indiceDa = indiceFermate.get(da);
      const indiceA = indiceFermate.get(a);
      if (indiceDa === undefined || indiceA === undefined) return null;
      let minimo = Infinity;
      for (let k = 0; k < tabella.length; k += 2) {
        if (tabella[k] !== indiceDa) continue;
        for (let j = k + 2; j < tabella.length; j += 2) {
          if (tabella[j] !== indiceA) continue;
          const salto = j - k;
          if (salto < minimo) { minimo = salto; salita = tabella[k + 1]; discesa = tabella[j + 1]; }
          break;
        }
      }
    }

    if (salita < 0 || discesa <= salita) return null;
    return punti.slice(salita, discesa + 1).map((punto) => [punto[1], punto[0]]);
  }

  async function caricaTracciati(urlGz, urlRaw) {
    if (tracciati) return tracciati;
    if (caricamentoTracciati) return caricamentoTracciati;
    caricamentoTracciati = scaricaJSON(urlGz, urlRaw).then((risultato) => {
      tracciati = risultato;
      // Le reti già costruite non conoscono le geometrie: si ricostruiscono.
      reti.clear();
      return tracciati;
    }).catch((errore) => {
      caricamentoTracciati = null;
      throw errore;
    });
    return caricamentoTracciati;
  }

  // Cambi a piedi: coppie [idA, idB, secondi] tra fermate vicine. Si passano
  // una volta sola dopo il caricamento degli orari; restano fuori dalla rete.
  function impostaCammini(coppie) {
    cammini = new Map();
    if (!indiceFermate || !Array.isArray(coppie)) return;
    coppie.forEach((voce) => {
      if (!voce) return;
      const a = indiceFermate.get(voce[0]);
      const b = indiceFermate.get(voce[1]);
      const secondi = voce[2];
      if (a === undefined || b === undefined || a === b || !(secondi >= 0)) return;
      if (!cammini.has(a)) cammini.set(a, []);
      if (!cammini.has(b)) cammini.set(b, []);
      cammini.get(a).push([b, secondi]);
      cammini.get(b).push([a, secondi]);
    });
    cammini.forEach((elenco) => elenco.sort((x, y) => x[1] - y[1]));
  }

  /** Tracciato intero di una corsa in coordinate GeoJSON [lon, lat]. */
  function formaCorsa(indiceCorsa) {
    if (!tracciati || !tracciati.corse || indiceCorsa == null || indiceCorsa < 0) return null;
    const punti = forma(tracciati.corse[indiceCorsa]);
    return punti && punti.length > 1 ? punti.map((punto) => [punto[1], punto[0]]) : null;
  }

  /** Tracciato decodificato e tabella fermata→vertice di una forma. */
  function formaDettaglio(indiceForma) {
    if (!tracciati || indiceForma == null || indiceForma < 0) return null;
    const punti = forma(indiceForma);
    if (!punti || punti.length < 2) return null;
    return {
      punti: punti,
      posizioni: tracciati.posizioni ? tracciati.posizioni[indiceForma] : null
    };
  }

  const API = {
    carica: carica,
    ricarica: ricarica,
    // Dati grezzi e servizi del giorno: servono all'indice delle linee (linee.js)
    // e all'ultima corsa, senza duplicare qui la lettura del dataset.
    orari: function () { return dati; },
    serviziDelGiorno: function (chiave) { return Array.from(serviziAttivi(chiave)); },
    formaCorsa: formaCorsa,
    formaDettaglio: formaDettaglio,
    // Indice numerico di una fermata nel dataset: è il valore usato nelle
    // tabelle fermata→vertice di tracciati.posizioni.
    indiceFermata: function (id) {
      return indiceFermate ? indiceFermate.get(String(id)) : undefined;
    },
    impostaCammini: impostaCammini,
    caricaTracciati: caricaTracciati,
    tratta: tratta,
    calcola: calcola,
    alternative: alternative,
    partenzeFermata: partenzeFermata,
    chiaveCorsa: chiaveCorsa,
    punteggio: punteggio,
    migliore: migliore,
    graduatoria: graduatoria,
    costoDi: costoDi,
    PESI_MIGLIORE: PESI_MIGLIORE,
    /** Inietta intelligenza.js: da quel momento il criterio "combinato" ha i pesi. */
    impostaIntelligenza: function (modulo) {
      intelligenza = modulo && typeof modulo.punteggioCombinato === 'function' ? modulo : null;
    },
    /** Moltiplicatore del peso del cammino (1 = tempo asciutto, 2 = pioggia). */
    impostaPesoCammino: function (valore) {
      const numero = Number(valore);
      pesoCammino = isFinite(numero) && numero > 0 ? Math.min(4, Math.max(0.5, numero)) : 1;
    },
    disponibile: function () { return !!dati; },
    fermateDisponibili: function () { return indiceFermate ? Array.from(indiceFermate.keys()) : []; },
    etichettaTreno: etichettaTreno
  };

  
  if (typeof window !== 'undefined') window.TPERRouting = API;
  return API;
})(typeof window !== 'undefined' ? window : globalThis);

export default Modulo;
export const carica = Modulo.carica;
export const ricarica = Modulo.ricarica;
export const orari = Modulo.orari;
export const serviziDelGiorno = Modulo.serviziDelGiorno;
export const formaCorsa = Modulo.formaCorsa;
export const formaDettaglio = Modulo.formaDettaglio;
export const indiceFermata = Modulo.indiceFermata;
export const impostaCammini = Modulo.impostaCammini;
export const caricaTracciati = Modulo.caricaTracciati;
export const tratta = Modulo.tratta;
export const calcola = Modulo.calcola;
export const alternative = Modulo.alternative;
export const partenzeFermata = Modulo.partenzeFermata;
export const chiaveCorsa = Modulo.chiaveCorsa;
export const punteggio = Modulo.punteggio;
export const migliore = Modulo.migliore;
export const graduatoria = Modulo.graduatoria;
export const costoDi = Modulo.costoDi;
export const PESI_MIGLIORE = Modulo.PESI_MIGLIORE;
export const impostaIntelligenza = Modulo.impostaIntelligenza;
export const impostaPesoCammino = Modulo.impostaPesoCammino;
export const disponibile = Modulo.disponibile;
export const fermateDisponibili = Modulo.fermateDisponibili;
export const etichettaTreno = Modulo.etichettaTreno;
