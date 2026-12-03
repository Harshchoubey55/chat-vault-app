/* Keeps the app's own files on the device so it opens instantly and offline.
   It never stores chats or media (those live encrypted in IndexedDB) and never fetches anything else. */
'use strict';
const VERSION = 'cv-2.0.1';
const SHELL = './';
const FILES = [SHELL, 'app.css', 'app.js', 'vault.js', 'argon2.js', 'kdf-worker.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'];

// Hosts may answer a file with a redirect (for example index.html -> /). A redirected response cannot be
// handed to a page navigation, so store a plain copy of the final response instead.
async function plain(res) {
  if (!res.redirected) return res;
  return new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers });
}
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    for (const f of FILES) {
      const res = await fetch(new Request(f, { cache: 'reload' }));
      if (!res.ok) throw new Error('could not cache ' + f);
      await c.put(f, await plain(res));
    }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const hit = await c.match(r.mode === 'navigate' ? SHELL : r, { ignoreSearch: true });
    if (hit) return plain(hit);
    return plain(await fetch(r));
  })());
});
