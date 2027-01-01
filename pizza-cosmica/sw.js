// Para jugar sin internet: la página se pide a la red y, si no hay, sale de la copia guardada.
const CACHE = 'pizza-cosmica-1', FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('pizza-cosmica-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return; const page = r.mode === 'navigate', key = page ? './' : r;
  const net = () => fetch(r).then(x => { if (x.ok) { const c = x.clone(); e.waitUntil(caches.open(CACHE).then(k => k.put(key, c))); } return x; });
  e.respondWith(page ? net().catch(() => caches.match('./')) : caches.match(r).then(x => x || net()));
});
