/* Registro azioni tra React e il motore: i pulsanti dell'involucro chiamano
 * eseguiAzione(nome) invece di aggiungere listener DOM a mano. app.js registra
 * le proprie funzioni all'avvio; i pulsanti generati da app.js continuano a
 * usare gli attributi data-azione e la delega. */
const gestori = new Map();

export function registraAzione(nome, gestore) {
  if (typeof nome !== 'string' || !nome || typeof gestore !== 'function') return;
  gestori.set(nome, gestore);
}

export function eseguiAzione(nome, dettaglio) {
  const gestore = gestori.get(nome);
  if (gestore) return gestore(dettaglio);
  return undefined;
}

export function azioneRegistrata(nome) {
  return gestori.has(nome);
}
