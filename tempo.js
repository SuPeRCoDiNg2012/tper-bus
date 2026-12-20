/* Muovi Bologna — tempo ufficiale, fuso Europe/Rome e giornata di servizio. */
const FUSO = 'Europe/Rome';
const CUTOFF_SERVIZIO = 3;
const SOGLIA_SFASAMENTO_MS = 120000;
let fmt = null;
let cacheChiave = null;
let cacheValore = null;
let riferimento = null;

function numero(v) {
  if (v == null || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
function roma(ms) {
  const n = numero(ms == null ? adesso() : ms);
  if (n == null || Number.isNaN(new Date(n).getTime())) return null;
  const chiave = Math.floor(n / 1000);
  if (chiave === cacheChiave && cacheValore) return Object.assign({}, cacheValore);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
    });
  }
  const p = {};
  fmt.formatToParts(new Date(n)).forEach((x) => { if (x.type !== 'literal') p[x.type] = x.value; });
  const anno = parseInt(p.year, 10), mese = parseInt(p.month, 10), giorno = parseInt(p.day, 10);
  const ora = parseInt(p.hour, 10) % 24, minuto = parseInt(p.minute, 10), secondo = parseInt(p.second, 10);
  const due = (x) => String(x).padStart(2, '0');
  const r = {
    anno, mese, giorno, ora, minuto, secondo,
    settimana: new Date(Date.UTC(anno, mese - 1, giorno)).getUTCDay(),
    iso: String(anno).padStart(4, '0') + '-' + due(mese) + '-' + due(giorno),
    oraHHMM: due(ora) + ':' + due(minuto), ms: new Date(n).getTime()
  };
  cacheChiave = chiave;
  cacheValore = r;
  return Object.assign({}, r);
}
function iso(ms) { const p = roma(ms); return p ? p.iso : ''; }
function giornoSettimana(ms) { const p = roma(ms); return p ? p.settimana : null; }
function secondiGiorno(ms) { const p = roma(ms); return p ? p.ora * 3600 + p.minuto * 60 + p.secondo : 0; }
function minutiGiorno(ms) { const p = roma(ms); return p ? p.ora * 60 + p.minuto : 0; }
function giornoServizio(ms, cutoff) {
  const c = Number.isFinite(Number(cutoff)) ? Number(cutoff) : CUTOFF_SERVIZIO;
  const p = roma(ms);
  if (!p) return '';
  if (p.ora >= c) return p.iso;
  const d = new Date(Date.UTC(p.anno, p.mese - 1, p.giorno));
  d.setUTCDate(d.getUTCDate() - 1);
  const due = (x) => String(x).padStart(2, '0');
  return d.getUTCFullYear() + '-' + due(d.getUTCMonth() + 1) + '-' + due(d.getUTCDate());
}
function secondiServizio(ms, cutoff) {
  const c = Number.isFinite(Number(cutoff)) ? Number(cutoff) : CUTOFF_SERVIZIO;
  const p = roma(ms);
  if (!p) return 0;
  const s = p.ora * 3600 + p.minuto * 60 + p.secondo;
  return p.ora < c ? s + 86400 : s;
}
function istanteDaGiornoOra(giorno, ora) {
  const g = /^(\d{4})-(\d{2})-(\d{2})$/.exec(giorno || '');
  const t = /^(\d{1,2}):(\d{2})$/.exec(ora || '');
  if (!g || !t) return null;
  const base = Date.UTC(+g[1], +g[2] - 1, +g[3], +t[1], +t[2], 0);
  const off = (ms) => {
    const p = roma(ms);
    return p ? Date.UTC(p.anno, p.mese - 1, p.giorno, p.ora, p.minuto, p.secondo) - Math.floor(ms / 1000) * 1000 : 0;
  };
  return base - off(base - off(base));
}
function minutiVerso(oraHHMM, adessoMs) {
  const parti = String(oraHHMM || '').split(':');
  const ore = parseInt(parti[0], 10), min = parseInt(parti[1], 10);
  if (!isFinite(ore) || !isFinite(min)) return 0;
  const target = ((ore % 24) * 60 + min) % 1440;
  return ((target - (minutiGiorno(adessoMs) % 1440) + 720 + 1440) % 1440) - 720;
}
function adesso() {
  if (riferimento && riferimento.fonte) {
    if (typeof performance !== 'undefined' && typeof performance.now === 'function' && riferimento.perf != null) {
      return riferimento.serverMs + (performance.now() - riferimento.perf);
    }
    return Date.now() + riferimento.offsetMs;
  }
  return Date.now();
}
function aggiornaDaServer(epochMs, fonte) {
  let ms = numero(epochMs);
  if (ms == null) return null;
  if (ms > 0 && ms < 1e11) ms *= 1000;
  const d = new Date(ms);
  if (Number.isNaN(d.getTime()) || d.getUTCFullYear() < 2020 || d.getUTCFullYear() > 2100) return null;
  const locale = Date.now();
  riferimento = {
    fonte: fonte || 'server', serverMs: ms, offsetMs: ms - locale,
    perf: typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : null,
    ts: locale
  };
  cacheChiave = null;
  cacheValore = null;
  return riferimento.offsetMs;
}
function aggiornaDaRisposta(risposta, fonte) {
  if (!risposta || !risposta.headers) return null;
  let data = null;
  if (typeof risposta.headers.get === 'function') {
    try { data = risposta.headers.get('date'); } catch (errore) { data = null; }
  } else if (risposta.headers.date) data = risposta.headers.date;
  if (!data) return null;
  const ms = Date.parse(data);
  if (!Number.isFinite(ms)) return null;
  // L'header HTTP ha il secondo intero: il valore vero cade nel secondo dopo.
  const candidato = ms + 500;
  // Una risposta vecchia (cache HTTP o service worker) non deve riavvolgere
  // l'orologio già sincronizzato da una risposta di rete più recente.
  if (riferimento && candidato + 5000 < adesso()) return null;
  return aggiornaDaServer(candidato, fonte || 'http');
}
function aggiornaDaFeed(valore, fonte) {
  if (valore == null || valore === '') return null;
  // Il timestamp del feed è l'istante di generazione del dato (6–12 s prima
  // del fetch): non deve mai spostare indietro un orologio HTTP già agganciato.
  if (riferimento && riferimento.fonte === 'http') return null;
  let ms = numero(valore);
  if (ms == null) {
    ms = Date.parse(String(valore));
    if (!Number.isFinite(ms)) return null;
  } else if (ms < 1e11) ms *= 1000;
  return aggiornaDaServer(ms, fonte || 'feed');
}
function scartoDispositivoMs() {
  return riferimento && riferimento.fonte ? adesso() - Date.now() : 0;
}
function orologioSfasato() { return Math.abs(scartoDispositivoMs()) >= SOGLIA_SFASAMENTO_MS; }
function descriviSfasamento() {
  if (!orologioSfasato()) return '';
  const minuti = Math.max(1, Math.round(Math.abs(scartoDispositivoMs()) / 60000));
  return "L'orologio del telefono è " + (scartoDispositivoMs() > 0 ? 'avanti' : 'indietro') + ' di ' +
    minuti + (minuti === 1 ? ' minuto' : ' minuti') + ' rispetto alla rete: gli orari usano l\'ora di riferimento.';
}
function etaSecondi(lettoIl, quando) {
  const t = numero(lettoIl);
  if (t == null) return null;
  const ad = quando == null ? adesso() : numero(quando);
  return ad == null ? null : Math.max(0, Math.round((ad - t) / 1000));
}
function dimentica() {
  riferimento = null;
  cacheChiave = null;
  cacheValore = null;
}

const API = {
  FUSO, CUTOFF_SERVIZIO, SOGLIA_SFASAMENTO_MS, roma, iso, giornoSettimana, secondiGiorno,
  minutiGiorno, giornoServizio, minutiVerso, adesso, aggiornaDaRisposta, aggiornaDaFeed,
  orologioSfasato, descriviSfasamento, etaSecondi
};
if (typeof window !== 'undefined') window.Tempo = API;
export default API;
export { FUSO, CUTOFF_SERVIZIO, SOGLIA_SFASAMENTO_MS, roma, iso, giornoSettimana, secondiGiorno,
  minutiGiorno, giornoServizio, secondiServizio, istanteDaGiornoOra, minutiVerso, adesso,
  aggiornaDaServer, aggiornaDaRisposta, aggiornaDaFeed, scartoDispositivoMs, orologioSfasato,
  descriviSfasamento, etaSecondi, dimentica };
export function dataGiornoSettimana(g) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(g || '');
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay() : null;
}
export function distanzaOraria(a, b) {
  const x = numero(a), y = numero(b);
  if (x == null || y == null) return null;
  const d = Math.abs(x - y) % 86400;
  return d > 43200 ? 86400 - d : d;
}
