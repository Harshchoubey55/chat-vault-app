/* Keeps the app's own files on the device so it opens instantly and offline.
   It never stores chats or media (those live encrypted in IndexedDB) and never fetches anything else. */
'use strict';
const VERSION = 'cv-2.0.0';
const FILES = ['./', 'index.html', 'app.css', 'app.js', 'vault.js', 'argon2.js', 'kdf-worker.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const hit = await c.match(r.mode === 'navigate' ? 'index.html' : r, { ignoreSearch: true });
    return hit || fetch(r);
  })());
});
