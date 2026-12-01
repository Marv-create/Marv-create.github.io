/* Service worker : rend le jeu jouable hors ligne.
   Stratégie : on répond depuis le cache (instantané, marche sans réseau)
   et on met le cache à jour en arrière-plan. Une nouvelle version
   publiée sur le site est donc prise en compte au lancement suivant.
   ➜ Change CACHE à chaque mise à jour importante pour forcer le rafraîchissement. */
const CACHE = 'gomoku-v36';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png?v=2',
  './icon-512.png?v=2',
  './icon-maskable-512.png?v=2'
];

self.addEventListener('install', (e) => {
  // cache: 'reload' : télécharge vraiment la nouvelle version (sans passer par le cache du navigateur)
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: true });
      const network = fetch(req, { cache: 'no-cache' })
        .then((res) => { if (res && res.ok) cache.put(req, res.clone()); return res; })
        .catch(() => cached);
      return cached || network;
    })
  );
});
