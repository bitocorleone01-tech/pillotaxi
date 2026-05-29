const CACHE_NAME = 'pillotaxi-v1';
const OFFLINE_URL = '/';
const PRECACHE_ASSETS = ['/', '/manifest.json', '/icon-192x192.png', '/icon-512x512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(PRECACHE_ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((names) => Promise.all(names.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n)))));
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (e.request.url.includes('/api/')) return;
  if (e.request.url.includes('tile.openstreetmap.org') || e.request.url.includes('unpkg.com')) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => { if (res.status === 200) { const clone = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(e.request, clone)); } return res; })
      .catch(() => caches.match(e.request).then((cached) => cached || (e.request.mode === 'navigate' ? caches.match(OFFLINE_URL) : new Response('Sin conexión', { status: 503 }))))
  );
});
