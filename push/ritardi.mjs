/* Ritardo di una corsa dalle risposte HelloBus.
 *
 * Modulo puro: nessuna rete, nessun KV. Il Worker lo usa per decidere se la
 * corsa salvata è in ritardo di almeno due minuti; i test lo provano con
 * stringhe vere del web service, senza dipendere da TPER.
 */

// Le corse utili sono quelle live: «Previsto» è l'orario di tabella, non un
// ritardo osservato. Si confronta l'ora live con quella programmata, in minuti
// circolari (23:58 visto alle 00:04 è +6, non −1434).
export function ritardoDellaCorsa(testo, linea, partenzaSecondi) {
  const cercata = String(linea || '').trim().toUpperCase();
  const programmata = Math.floor((Number(partenzaSecondi) || 0) / 60);
  if (!testo || !cercata) return null;
  const espressione = /([A-Za-z0-9]{1,5})\s+(DaSatellite|Previsto)\s+(\d{1,2}):(\d{2})/g;
  let trovato;
  while ((trovato = espressione.exec(String(testo)))) {
    if (trovato[1].toUpperCase() !== cercata) continue;
    if (!/dasatellite/i.test(trovato[2])) continue;
    const live = (parseInt(trovato[3], 10) % 24) * 60 + parseInt(trovato[4], 10);
    const scarto = ((live - programmata + 720 + 1440) % 1440) - 720;
    // Un bus più di cinque minuti in anticipo è quasi sempre quello prima:
    // si salta. Oltre mezz'ora di ritardo è quasi sempre quello dopo: meglio
    // tacere che avvisare della corsa sbagliata.
    if (scarto < -5) continue;
    if (scarto > 30) continue;
    return scarto * 60;
  }
  return null;
}

// «09:05» dai secondi del giorno: serve solo al testo della notifica.
export function orarioDaSecondi(secondi) {
  const s = ((Math.round(Number(secondi) || 0) % 86400) + 86400) % 86400;
  return String(Math.floor(s / 3600)).padStart(2, '0') + ':' +
    String(Math.floor((s % 3600) / 60)).padStart(2, '0');
}
