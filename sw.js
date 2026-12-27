/* Élan : ouverture hors ligne.
   Fichier facultatif, à poser à côté de index.html chez ton hébergeur. */
const CACHE = 'elan-1';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.add('./')).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), copie = await cache.match('./');
    const reseau = fetch(e.request).then(r => { if (r.ok) cache.put('./', r.clone()); return r; });
    if (!copie) return reseau;
    /* réseau lent ou absent : on ouvre la copie gardée sur le téléphone */
    return Promise.race([reseau.catch(() => copie), new Promise(ok => setTimeout(ok, 2000, copie))]);
  })());
});
