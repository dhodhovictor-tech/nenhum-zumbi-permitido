// Guarda o jogo para funcionar sem internet. Com internet, a versão mais nova sempre ganha.
// Fica nesta pasta para não se misturar com o cache dos outros jogos. Ao mudar o jogo, aumente o número.
const CACHE = 'ricochete-v4';
const ARQ = ['./', 'index.html', 'jogo.html', 'app.webmanifest', 'lib/planck.min.js', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', ...[1, 2, 3, 4, 5].map(n => `fotos/${n}.jpg`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQ)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('ricochete') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async c => {
    try { const r = await fetch(e.request, e.request.url.startsWith(self.location.origin) ? { cache: 'no-cache' } : undefined); if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }
    catch (x) { return (await c.match(e.request, { ignoreSearch: e.request.mode === 'navigate' })) || Response.error(); }
  }));
});
