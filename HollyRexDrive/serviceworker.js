const CACHE = 'holly-rex-drive-v3'; // Aggiornato versione per forzare refresh cache

// INSTALLAZIONE: Salva i file base con percorsi RELATIVI
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll([
      './',                    // La home page (index.html)
      './static/manifest.json', // Manifest nella cartella static
      './static/bau-192x192.png', // Icone relative alla posizione del SW
      './static/bau-512x512.png'
    ]))
  );
  self.skipWaiting();
});

// ATTIVAZIONE: Cancella le vecchie cache (v2, v1, ecc.)
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key !== CACHE).map(key => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

// FETCH: Strategia NETWORK-FIRST con controllo metodo
self.addEventListener('fetch', e => {
  // IMPORTANTE: Il Service Worker cachano solo le richieste GET! Ignoriamo POST, PUT, ecc.
  if (e.request.method !== 'GET') return;

  e.respondWith(
    fetch(e.request)
      .then(response => {
        if (response && response.status === 200) {
          const responseClone = response.clone();
          caches.open(CACHE).then(cache => {
            cache.put(e.request, responseClone);
          });
        }
        return response;
      })
      .catch(() => {
        // Se offline, cerca nella cache
        return caches.match(e.request);
      })
  );
});