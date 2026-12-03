'use strict';

/**
 * stato-fonti.js
 *
 * Stato dell'ultimo download riuscito per le fonti che non sono le fermate
 * (GTFS TPER, GTFS Trenitalia, PDF S2A/S1, PDF SFM, GTFS MEX). Vive fuori da
 * `data/`, di norma nella cache delle Actions, con lo stesso meccanismo di
 * `stato-fermate.json`: non aggiunge commit e `ripristina()` non lo cancella.
 *
 * Un download fallito fa già fallire la pipeline, quindi questo controllo non
 * è una tolleranza: serve a rendere visibile nel riepilogo da quanti giorni
 * una fonte non viene scaricata (per esempio se in futuro una fase diventa
 * facoltativa) e a fermare la run oltre la soglia.
 */

const fs = require('fs');
const path = require('path');
const { valutaFreschezza } = require('./freschezza');

const FILE_PREDEFINITO = path.join(__dirname, '..', '.tmp-dati', 'stato-fonti.json');
const CHIAVI = ['gtfs-tper', 'gtfs-treni', 'pdf-s2a', 'pdf-s1', 'sfm-pdf', 'mex-gtfs'];
const AVVISO_PREDEFINITO = 2;
const MAX_PREDEFINITO = 5;

function leggi(percorso) {
  try {
    const letto = JSON.parse(fs.readFileSync(percorso || FILE_PREDEFINITO, 'utf8'));
    return letto && typeof letto === 'object' ? letto : {};
  } catch (errore) {
    return {};
  }
}

function scrivi(stato, percorso) {
  const file = percorso || FILE_PREDEFINITO;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(stato || {}, null, 2) + '\n');
}

/** Registra un download riuscito oggi, conservando il dettaglio (versione, URL). */
function registraDownload(stato, chiave, oggi, dettaglio) {
  const nuovo = Object.assign({}, stato);
  nuovo[chiave] = {
    ultimoSuccesso: oggi,
    dettaglio: dettaglio || null
  };
  return nuovo;
}

/** Valuta tutte le fonti note; quelle mai viste restano `nessuno`. */
function valutaTutte(stato, oggi, chiavi, avviso, massimo) {
  const elenco = chiavi || CHIAVI;
  return elenco.map((nome) => {
    const voce = stato && stato[nome];
    const esito = valutaFreschezza(
      voce ? { ultimoSuccesso: voce.ultimoSuccesso } : {},
      oggi,
      avviso == null ? AVVISO_PREDEFINITO : avviso,
      massimo == null ? MAX_PREDEFINITO : massimo
    );
    return {
      nome: nome,
      ultimoSuccesso: voce ? voce.ultimoSuccesso : null,
      dettaglio: voce ? voce.dettaglio : null,
      giorni: esito.giorni,
      livello: esito.livello
    };
  });
}

module.exports = {
  FILE_PREDEFINITO,
  CHIAVI,
  AVVISO_PREDEFINITO,
  MAX_PREDEFINITO,
  leggi,
  scrivi,
  registraDownload,
  valutaTutte
};
