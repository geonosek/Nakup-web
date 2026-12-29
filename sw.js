// Uloží aplikaci do telefonu, aby se otevřela i bez signálu.
const CACHE = 'nakup';
const SOUBORY = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SOUBORY)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// Nejdřív uložená verze, novou stáhne na pozadí pro příští otevření.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const ulozene = await c.match(e.request, { ignoreSearch: true });
    const sit = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!ulozene) return sit;
    e.waitUntil(sit.catch(() => {}));
    return ulozene;
  }));
});
