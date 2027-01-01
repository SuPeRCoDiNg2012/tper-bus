// sw.js — Service Worker di Muovi Bologna
// Cache-first per gli asset statici dell'app, stale-while-revalidate per i JSON dati.
// Le richieste verso altri domini (mappa, relay degli orari live) non vengono intercettate:
// gli orari in tempo reale non devono mai arrivare dalla cache.

const CACHE_STATICA = 'muovi-bologna-static-v568';
const CACHE_DATI = 'muovi-bologna-data-v568';
// Mappa: cache non versionata, così la zona salvata sopravvive agli aggiornamenti
// dell'app. Non entra in pulisciCacheVecchie (che guarda solo i nomi -vN).
const CACHE_MAPPA = 'muovi-bologna-mappa';
const MAPPA_HOST = 'tiles.openfreemap.org';
const MAPPA_MAX = 900;

const ASSET_STATICI = [
  './',
  './index.html',
  './app.min.js',
  './vendor/maplibre-gl.js',
  './vendor/maplibre-gl.css',
  './manifest.json',
  './privacy.html',
  './termini.html',
  './cookie.html',
  './note-legali.html',
  './changelog.html',
  './legale.css',
  './ui/legale.js',
  './ui/legale.css',
  './ui/changelog.js',
  './ui/changelog.css',
  './ui/pannelli.js',
  './ui/pannelli.css',
  './ui/lingua.js',
  './ui/app.js',
  './ui/app.css',
  './icons/icon-192.svg',
  './icons/icon-512.svg',
  './icons/marchio.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/loghi/comune-bologna.webp',
  './icons/loghi/citta-metropolitana-bologna.svg',
  './icons/loghi/tper.svg',
  './icons/loghi/trenitalia-tper.svg',
  './icons/loghi/trenitalia.svg',
  './icons/loghi/fs.webp',
  './icons/loghi/marconi-express.svg',
  './icons/loghi/t-days.png'
];

// L'indice indirizzi (1,5 MB) non è più nel precache dell'installazione: si
// scarica alla prima apertura della ricerca ed entra nella cache dati a runtime.

const ASSET_DATI = [
  './data/fermate.json',
  './data/linee-per-fermata.json',
  './data/linee-colori.json',
  './data/treni-rt.json',
  './data/busone-linee.json',
  './data/orari.json',
  './data/orari.json.gz',
  './data/varianti-orari.json',
  './data/tracciati.json',
  './data/tracciati.json.gz',
  './data/avvisi.json',
  './data/cantieri.json',
  './data/rivendite.json',
  './data/zone-30.json',
  './data/traffico.json',
  './data/notizie.json',
  './data/flotta.json',
  './data/servizi-speciali.json',
  './data/accessibilita.json',
  './data/accessibilita-live.json',
  './data/indirizzi.json'
];

// Le cache si accumulavano una per versione finché nessuno premeva "Aggiorna":
// qui si tengono solo la versione scaricata e quella ancora in uso.
function versioneCache(nome) {
  const trovata = String(nome).match(/-v(\d+)$/);
  return trovata ? Number(trovata[1]) : 0;
}

function pulisciCacheVecchie() {
  const attuale = versioneCache(CACHE_STATICA);
  return caches.keys().then((nomi) => Promise.all(
    nomi
      .filter((n) => versioneCache(n) && versioneCache(n) < attuale - 1)
      .map((n) => caches.delete(n))
  ));
}

// Potatura: nella cache statica restano le voci della versione in uso. I file
// che non esistono più (rinominati o rimossi) occupavano spazio per sempre.
const PATH_STATICI = new Set(ASSET_STATICI.map((p) => new URL(p, self.location.href).pathname));

function potaturaCache() {
  return caches.open(CACHE_STATICA).then((cache) =>
    cache.keys().then((richieste) => Promise.all(
      richieste
        .filter((richiesta) => {
          const percorso = new URL(richiesta.url).pathname;
          // Le foto della flotta sono un elenco dinamico in data/flotta.json:
          // si potano quando si rigenera il dataset, non a ogni installazione.
          return !PATH_STATICI.has(percorso) && !percorso.includes('/icons/flotta/');
        })
        .map((richiesta) => cache.delete(richiesta))
    ))
  );
}

// Le foto del parco mezzi sono tante ma piccole (~10 KB l'una): si mettono in
// cache all'installazione leggendo l'elenco dal JSON, senza elencarle qui.
function precacheFotoFlotta() {
  return fetch('./data/flotta.json', { cache: 'reload' })
    .then((risposta) => (risposta && risposta.ok ? risposta.json() : null))
    .then((dati) => {
      const elenco = dati && Array.isArray(dati.serie) ? dati.serie : [];
      const foto = Array.from(new Set(elenco
        .map((voce) => voce && voce.foto)
        .filter((foto) => typeof foto === 'string' && foto.startsWith('icons/flotta/'))));
      if (!foto.length) return undefined;
      return caches.open(CACHE_STATICA).then((cache) => Promise.allSettled(foto.map((percorso) =>
        cache.add(new Request('./' + percorso, { cache: 'reload' }))
      )));
    })
    .catch(() => undefined);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    // cache: 'reload' salta la cache HTTP del browser: senza, una nuova
    // versione del service worker poteva installare i file vecchi.
    // allSettled e non addAll: un singolo asset mancante (un'icona, una pagina)
    // faceva fallire tutta l'installazione e l'app restava senza cache offline.
    caches.open(CACHE_STATICA).then((cache) =>
      Promise.allSettled(ASSET_STATICI.map((url) =>
        cache.add(new Request(url, { cache: 'reload' }))
      )).then((esiti) => {
        const falliti = esiti.filter((esito) => esito.status === 'rejected');
        if (falliti.length) console.warn('[sw] asset non in cache:', falliti.length);
      })
    ).then(precacheFotoFlotta).then(pulisciCacheVecchie)
  );
  // La nuova versione resta in attesa finché l'utente non tocca "Aggiorna":
  // così si evita di servire metà app vecchia e metà nuova.
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((nomi) => Promise.all(
      nomi
        .filter((n) => n !== CACHE_STATICA && n !== CACHE_DATI && n !== CACHE_MAPPA)
        .map((n) => caches.delete(n))
    )).then(potaturaCache)
  );
  self.clients.claim();
});

// Notifiche locali: le mostra l'app con registration.showNotification(); il
// tocco riapre gli orari della fermata che le ha generate. Le stesse notifiche
// arrivano dal Worker (push/worker.js) quando l'app è chiusa, con lo stesso
// `tag`: se sono tutte e due in viaggio, la seconda sostituisce la prima.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const dati = event.notification.data || {};
  const fermata = dati.fermata || '';
  const linea = dati.linea || '';
  // Un avviso del viaggio apre la stessa card di reroute dell'app, non la
  // fermata generica. I parametri restano nell'URL così funzionano anche quando
  // la notifica ha aperto l'app da spenta.
  const evento = dati.evento ? {
    evento: String(dati.evento),
    sessione: String(dati.sessione || ''),
    tipo: String(dati.tipo || ''),
    titolo: String(dati.titolo || 'Avviso di viaggio'),
    corpo: String(dati.corpo || ''),
    nota: String(dati.nota || ''),
    linea: String(dati.linea || ''),
    prossimaLinea: String(dati.prossimaLinea || ''),
    fermata: String(dati.fermata || ''),
    indice: dati.indice == null ? '' : String(dati.indice),
    alternativa: String(dati.alternativa || '')
  } : null;
  let destinazione = './' + (fermata
    ? '?fermata=' + encodeURIComponent(fermata)
    : (linea ? '?linea=' + encodeURIComponent(linea) : ''));
  if (evento) {
    const parametri = new URLSearchParams();
    Object.keys(evento).forEach((chiave) => {
      if (evento[chiave] !== '') parametri.set(chiave, evento[chiave]);
    });
    destinazione = './?' + parametri.toString();
  }
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clienti) => {
      const aperto = clienti.find((c) => c.url.indexOf(self.location.origin) === 0);
      if (aperto) {
        aperto.focus();
        if (evento) aperto.postMessage({ tipo: 'evento', evento: evento });
        else if (fermata) aperto.postMessage({ tipo: 'fermata', id: fermata });
        else if (linea) aperto.postMessage({ tipo: 'linea', nome: linea });
        return null;
      }
      return self.clients.openWindow(destinazione);
    })
  );
});

self.addEventListener('push', (event) => {
  let dati = {};
  try { dati = event.data ? event.data.json() : {}; } catch (errore) { dati = {}; }
  // Spedita dal Worker (push/worker.js) quando l'app è chiusa: stessa forma
  // delle notifiche locali, così il tocco apre gli orari della fermata.
  event.waitUntil(self.registration.showNotification(dati.titolo || 'Muovi Bologna', {
    body: dati.corpo || '',
    icon: './icons/icon-192.png',
    badge: './icons/icon-192.png',
    tag: dati.tag || 'muovi-bologna-push',
    data: {
      fermata: dati.fermata || '',
      linea: dati.linea || '',
      evento: dati.evento || '',
      sessione: dati.sessione || '',
      tipo: dati.tipo || '',
      titolo: dati.titolo || '',
      corpo: dati.corpo || '',
      nota: dati.nota || '',
      prossimaLinea: dati.prossimaLinea || '',
      indice: dati.indice == null ? '' : dati.indice,
      alternativa: dati.alternativa || ''
    },
    // La corsa «ultima» può arrivare anche dalla notifica locale: stesso tag,
    // sostituzione silenziosa invece di due avvisi per la stessa corsa.
    renotify: !/^(ultima|guardia)-/.test(String(dati.tag || ''))
  }));
});

// Potatura della cache mappa: si tengono i tasselli più recenti. Senza, la
// mappa scaricata in mesi di uso poteva occupare centinaia di MB.
function potaMappa(cache) {
  return cache.keys().then((chiavi) => Promise.all(
    chiavi.slice(0, Math.max(0, chiavi.length - MAPPA_MAX)).map((richiesta) => cache.delete(richiesta))
  ));
}

// L'aggiornamento giornaliero chiede gli stessi JSON con un parametro diverso:
// senza questa potatura la cache conserverebbe una copia intera per ogni
// giorno. Si tiene solo la richiesta appena salvata, per percorso.
function potaDati(cache, richiesta) {
  const percorso = new URL(richiesta.url).pathname;
  return cache.keys().then((chiavi) => Promise.all(
    chiavi
      .filter((voce) => voce.url !== richiesta.url && new URL(voce.url).pathname === percorso)
      .map((voce) => cache.delete(voce))
  ));
}

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET') return;

  // Mappa vettoriale: cache-first. Quello che si è già visto non si riscarica
  // (meno dati) e la zona salvata si apre anche senza rete.
  if (url.hostname === MAPPA_HOST) {
    event.respondWith(
      caches.open(CACHE_MAPPA).then((cache) =>
        cache.match(event.request).then((rispostaCache) => {
          if (rispostaCache) return rispostaCache;
          return fetch(event.request).then((rispostaRete) => {
            if (rispostaRete && (rispostaRete.ok || rispostaRete.type === 'opaque')) {
              const copia = rispostaRete.clone();
              cache.put(event.request, copia).then(() => potaMappa(cache)).catch(() => {});
            }
            return rispostaRete;
          }).catch(() => rispostaCache || Response.error());
        })
      )
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Foto del parco mezzi: prima la copia locale, altrimenti rete e cache.
  if (url.pathname.includes('/icons/flotta/')) {
    event.respondWith(
      caches.open(CACHE_STATICA).then((cache) =>
        cache.match(event.request).then((rispostaCache) => {
          if (rispostaCache) return rispostaCache;
          return fetch(event.request).then((rispostaRete) => {
            if (rispostaRete && rispostaRete.ok) cache.put(event.request, rispostaRete.clone()).catch(() => {});
            return rispostaRete;
          }).catch(() => Response.error());
        })
      )
    );
    return;
  }

  // Il manifesto decide se scaricare il dataset: deve arrivare sempre dalla
  // rete. Una copia in cache, anche di pochi minuti, farebbe sembrare vecchio
  // un aggiornamento appena pubblicato (o nuovo un dataset ancora vecchio).
  if (url.pathname.endsWith('/data/versione.json')) {
    event.respondWith(fetch(event.request, { cache: 'no-store' }));
    return;
  }

  const isDato = ASSET_DATI.some((p) => url.pathname.endsWith(p.replace('./', '/')));

  if (isDato) {
    event.respondWith(
      caches.open(CACHE_DATI).then((cache) =>
        cache.match(event.request).then((rispostaCache) => {
          // no-cache: la rivalidazione non deve accontentarsi della copia
          // nella cache HTTP del browser, o i dati aggiornati non arriverebbero.
          const fetchPromise = fetch(event.request, { cache: 'no-cache' })
            .then((rispostaRete) => {
              // Solo risposte buone in cache: un 404 o un 500 salvato qui
              // restava servito per giorni come se fosse un dato valido.
              if (rispostaRete && rispostaRete.ok) {
                cache.put(event.request, rispostaRete.clone())
                  .then(() => potaDati(cache, event.request))
                  .catch(() => {});
              }
              return rispostaRete;
            })
            .catch(() => rispostaCache);
          return rispostaCache || fetchPromise;
        })
      )
    );
    return;
  }

  // Network-first per l'app (così un aggiornamento si vede al primo ricaricamento),
  // con la copia in cache come fallback offline.
  // Tutti i moduli dell'app vanno in network-first: se uno solo restasse
  // cache-first, un aggiornamento darebbe app.js nuovo con icone.js vecchio.
  const isApp = url.pathname.endsWith('/') || url.pathname.endsWith('/index.html') ||
    url.pathname.endsWith('/app.min.js') ||
    url.pathname.endsWith('/vendor/maplibre-gl.js') || url.pathname.endsWith('/vendor/maplibre-gl.css') ||
    url.pathname.endsWith('/manifest.json') ||
    url.pathname.endsWith('/privacy.html') || url.pathname.endsWith('/termini.html') ||
    url.pathname.endsWith('/cookie.html') || url.pathname.endsWith('/note-legali.html') ||
    url.pathname.endsWith('/ui/legale.js') || url.pathname.endsWith('/ui/legale.css') ||
    url.pathname.endsWith('/ui/changelog.js') || url.pathname.endsWith('/ui/changelog.css') ||
    url.pathname.endsWith('/ui/pannelli.js') || url.pathname.endsWith('/ui/pannelli.css') ||
    url.pathname.endsWith('/ui/app.js') || url.pathname.endsWith('/ui/app.css') ||
    url.pathname.endsWith('/changelog.html');
  if (isApp) {
    event.respondWith(
      // no-cache rivalida sempre: il network-first non basta se il browser
      // risponde dalla propria cache HTTP con l'app.js di ieri.
      fetch(event.request, { cache: 'no-cache' })
        .then((rispostaRete) => {
          if (rispostaRete && rispostaRete.ok) {
            const copia = rispostaRete.clone();
            caches.open(CACHE_STATICA).then((cache) => cache.put(event.request, copia)).catch(() => {});
          }
          return rispostaRete;
        })
        .catch(() => caches.open(CACHE_STATICA).then((cache) =>
          cache.match(event.request).then((r) => r || cache.match('./index.html'))))
    );
    return;
  }

  // Solo la cache della versione che sta servendo: caches.match() guarda in
  // tutte, compresa quella appena installata dalla versione in attesa, e
  // mescolerebbe file di due versioni diverse.
  event.respondWith(
    caches.open(CACHE_STATICA).then((cache) =>
      cache.match(event.request).then((rispostaCache) => {
        if (rispostaCache) return rispostaCache;
        // Una navigazione sconosciuta va in rete (così un URL inesistente
        // risponde 404 davvero) e solo offline ripiega sull'app.
        if (event.request.mode === 'navigate') {
          return fetch(event.request).catch(() => cache.match('./index.html').then((r) => r || Response.error()));
        }
        return fetch(event.request);
      })
    )
  );
});
