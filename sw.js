/* Keeps the app's own files on the device so it opens instantly and offline.
   It never stores chats or media (those live encrypted in IndexedDB) and never fetches anything else.
   A new version is downloaded in the background but only takes over once the user approves it in the app. */
'use strict';
const VERSION = 'cv-2.1.0';
// What this version changes, shown before the user installs it. Written by hand for every release.
const NOTES = [
  'Updates wait for your approval and list what they change.',
  'The phone back button moves back inside the app and only leaves it from the chat list.',
  'Passphrase fields have a show / hide button.',
  'Documents open inside the app: text, Word, Excel and PowerPoint files, and anything the browser can show.',
  'Messages and files can be deleted from the vault.',
  'Chat info has “Add their export” to merge the other person\'s copy of a chat.',
  'A clean-up finds files stored twice and second copies wrongly linked inside a chat. New imports avoid both.',
  'Optional fingerprint or screen-lock unlock, in Settings.'
];
const SHELL = './';
const FILES = [SHELL, 'app.css', 'app.js', 'vault.js', 'argon2.js', 'kdf-worker.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'];
// versions whose page has no update button: those are replaced straight away
const NO_PROMPT = ['cv-2.0.0', 'cv-2.0.1'];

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
    const old = await caches.keys();
    if (!self.registration.active || old.some(k => NO_PROMPT.includes(k))) await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Which app files really differ from the version in use: compares the bytes of both cached copies.
async function changedFiles(cur) {
  if (!cur || cur === VERSION || !(await caches.has(cur))) return null;
  const mine = await caches.open(VERSION), prev = await caches.open(cur);
  const hash = async r => r ? new Uint8Array(await crypto.subtle.digest('SHA-256', await r.arrayBuffer())).join(',') : '';
  const out = [];
  for (const f of FILES) if (await hash(await mine.match(f)) !== await hash(await prev.match(f))) out.push(f === SHELL ? 'index.html' : f);
  return out;
}
self.addEventListener('message', e => {
  const d = e.data || {}, port = e.ports && e.ports[0];
  if (d.t === 'ver' && port) port.postMessage({ v: VERSION });
  else if (d.t === 'info' && port) changedFiles(d.cur).then(files => port.postMessage({ v: VERSION, notes: NOTES, files }), () => port.postMessage({ v: VERSION, notes: NOTES, files: null }));
  else if (d.t === 'apply') self.skipWaiting();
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
