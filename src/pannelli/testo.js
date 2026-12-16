/* I testi nascono in italiano: la traduzione resta nel dizionario di lingua.js,
 * così le voci del changelog linguistico non si duplicano. traduci() applica il
 * dizionario solo quando la lingua attiva è l'inglese, come fa l'observer
 * storico; in italiano restituisce il testo originale. */
export function traduci(testo) {
  if (typeof testo !== 'string' || !testo) return testo;
  const lingua = typeof window !== 'undefined' ? window.Lingua : null;
  if (!lingua || typeof lingua.traduci !== 'function') return testo;
  if (typeof lingua.lingua === 'function' && lingua.lingua() !== 'en') return testo;
  return lingua.traduci(testo);
}
