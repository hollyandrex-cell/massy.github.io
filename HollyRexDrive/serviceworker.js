const CACHE = 'holly-rex-drive-v2';

// INSTALLAZIONE: Salva i file base
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll([
      '/', 
      '/static/manifest.json', 
      '/static/bau-192x192.png', 
      '/static/bau-512x512.png'
    ]))
  );
  self.skipWaiting();
});

// ATTIVAZIONE: Cancella le vecchie cache (v3, v2, ecc.)
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key !== CACHE).map(key => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

// --- FETCH: STRATEGIA NETWORK FIRST CON CONTROLLO METODO ---
self.addEventListener('fetch', e => {
  // IMPORTANTE: I Service Worker cachano solo le richieste GET! Ignoriamo POST, PUT, ecc.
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
              return caches.match(e.request).then(r => r || caches.match('./index.html'));
          })
  );
});