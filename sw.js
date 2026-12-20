// Service worker do piloto PWA — Seu Zé Pilintra
const CACHE = 'ze-pilintra-v1';
const CORE = [
  '/seu-ze-pilintra/',
  '/seu-ze-pilintra/index.html',
  '/seu-ze-pilintra/manifest.webmanifest',
  '/seu-ze-pilintra/icon-192.png',
  '/seu-ze-pilintra/icon-512.png',
  '/seu-ze-pilintra/favicon.svg',
  '/seu-ze-pilintra/ebooks.html',
  '/seu-ze-pilintra/produtos.html',
  '/seu-ze-pilintra/artigos.html'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Páginas: rede primeiro, cache como reserva (offline)
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('/seu-ze-pilintra/index.html')))
    );
    return;
  }

  // Demais arquivos do site: cache primeiro, rede depois
  event.respondWith(
    caches.match(req).then((hit) => {
      const network = fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => hit);
      return hit || network;
    })
  );
});
