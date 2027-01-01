/* Network-first: do not cache online articles, game builds or simulator code. */
const OFFLINE_CACHE = 'rohit-site-offline-v1';
const OFFLINE_URL = new URL('offline.html', self.registration.scope).href;
const BASE = new URL(self.registration.scope).pathname;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(OFFLINE_CACHE).then(cache => cache.add(OFFLINE_URL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('rohit-site-offline-') && key !== OFFLINE_CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || request.mode !== 'navigate' || url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;
  const relative = url.pathname.slice(BASE.length).replace(/\/$/, '');
  if (relative !== '' && relative !== 'about' && relative !== 'books' && !relative.startsWith('posts/')) return;
  event.respondWith(fetch(request).catch(async () => (await caches.match(OFFLINE_URL)) || Response.error()));
});
