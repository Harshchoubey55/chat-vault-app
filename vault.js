/* Encrypted storage for Chat Vault.

   Keys
     passphrase --Argon2id (salt, vault id as associated data)--> KEK (AES-256-GCM, wrap only)
     KEK unwraps a random 256-bit master key, which never leaves this file and is wiped after use.
     master key --HKDF-SHA256 (salt = vault id)--> record key and file key (AES-256-GCM, non-extractable).

   Storage (IndexedDB "chat-vault-2")
     head  'h'          plaintext: format, vault id, KDF parameters and salt, wrapped master key
     head  'bio'        optional, this device only: passkey id, PRF salt, master key wrapped with a key from the passkey's PRF output
     rec   <name>       {iv, ct}  gzip(JSON), AAD "cv2|r|<name>"
     blob  <id>|<i>     {iv, ct}  file chunk i of n (1 MiB, last one zero-padded to 4 KiB), AAD "cv2|b|<id>|<i>|<n>"
     blob  t|<id>       {iv, ct}  thumbnail, AAD "cv2|t|<id>"
   Each value is bound to its own name, so stored pieces cannot be swapped, reordered or cut short unnoticed. */
'use strict';
(function (root) {
  const DB = 'chat-vault-2', FORMAT = 2, CH = 1 << 20, PADQ = 4096;
  const KDF = { alg: 'argon2id', m: 131072, t: 3, p: 1 }; // 128 MiB, 3 passes
  const te = new TextEncoder(), td = new TextDecoder();
  const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const rand = n => crypto.getRandomValues(new Uint8Array(n));
  const pipe = (data, ts) => new Response(new Blob([data]).stream().pipeThrough(ts)).arrayBuffer().then(b => new Uint8Array(b));
  const cleanPass = p => String(p).normalize('NFC').trim().replace(/\s+/g, ' ');

  // ---------- IndexedDB ----------
  let dbP = null;
  function db() {
    return dbP || (dbP = new Promise((res, rej) => {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => { const d = r.result; for (const s of ['head', 'rec', 'blob']) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s); };
      r.onsuccess = () => { const d = r.result; d.onversionchange = () => { d.close(); dbP = null; }; res(d); };
      r.onerror = () => { dbP = null; rej(r.error); };
      r.onblocked = () => rej(new Error('Close Chat Vault in your other tabs, then try again.'));
    }));
  }
  const req = q => new Promise((res, rej) => { q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
  async function tx(stores, mode, fn) {
    const d = await db();
    return new Promise((res, rej) => {
      const t = d.transaction(stores, mode); let out;
      t.oncomplete = () => res(out); t.onerror = () => rej(t.error || new Error('storage error')); t.onabort = () => rej(t.error || new Error('Storage is full or was blocked.'));
      Promise.resolve(fn(t)).then(v => { out = v; }, e => { try { t.abort(); } catch (_) {} rej(e); });
    });
  }
  const get = (store, key) => tx([store], 'readonly', t => req(t.objectStore(store).get(key)));
  const keys = (store, range) => tx([store], 'readonly', t => req(t.objectStore(store).getAllKeys(range)));
  const getMany = (store, ks) => tx([store], 'readonly', t => { const s = t.objectStore(store); return Promise.all(ks.map(k => req(s.get(k)))); });

  // ---------- key derivation in a worker ----------
  let worker = null, wid = 0; const waits = new Map();
  function kdf(pass, salt, ad, prm, onProgress) {
    if (!worker) {
      worker = new Worker('kdf-worker.js');
      worker.onmessage = e => { const w = waits.get(e.data.id); if (!w) return; if (e.data.progress != null) { if (w.p) w.p(e.data.progress); return; } waits.delete(e.data.id); if (e.data.error) w.rej(new Error(e.data.error)); else w.res(new Uint8Array(e.data.key)); };
      worker.onerror = e => { for (const w of waits.values()) w.rej(new Error('The key could not be worked out on this device' + (e.message ? ': ' + e.message : '.'))); waits.clear(); worker = null; };
    }
    const id = ++wid, pw = te.encode(cleanPass(pass));
    return new Promise((res, rej) => { waits.set(id, { res, rej, p: onProgress }); worker.postMessage({ id, pass: pw, salt, ad, m: prm.m, t: prm.t, p: prm.p, len: 32 }, [pw.buffer]); });
  }
  async function kekFrom(pass, head, onProgress) {
    const id = unb64(head.id), raw = await kdf(pass, unb64(head.kdf.salt), te.encode('chat-vault/2/' + head.id), head.kdf, onProgress);
    try { return await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']); } finally { raw.fill(0); id.fill(0); }
  }
  async function unwrap(kek, head) {
    try { return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(head.wrap.iv), additionalData: te.encode('cv2|wrap|' + head.id) }, kek, unb64(head.wrap.ct))); }
    catch (_) { return null; }
  }
  async function wrap(kek, id, mk) {
    const iv = rand(12), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: te.encode('cv2|wrap|' + id) }, kek, mk));
    return { iv: b64(iv), ct: b64(ct) };
  }
  async function subkeys(mk, id) {
    const base = await crypto.subtle.importKey('raw', mk, 'HKDF', false, ['deriveKey']); mk.fill(0);
    const k = info => crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: unb64(id), info: te.encode(info) }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    return { rec: await k('cv2 records'), file: await k('cv2 files') };
  }

  async function bioKey(prf, id) {
    if (!(prf instanceof Uint8Array) || prf.length < 32) throw new Error('The device did not return a key.');
    const base = await crypto.subtle.importKey('raw', prf, 'HKDF', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: unb64(id), info: te.encode('cv2 device unlock') }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }

  // ---------- state ----------
  let K = null, HEAD = null;
  const need = () => { if (!K) throw new Error('The vault is locked.'); };
  async function seal(key, aad, data) { const iv = rand(12); return { iv, ct: await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: te.encode(aad) }, key, data) }; }
  async function open(key, aad, v) {
    const ct = v.ct instanceof Blob ? await v.ct.arrayBuffer() : v.ct;
    try { return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: v.iv, additionalData: te.encode(aad) }, key, ct)); }
    catch (_) { throw new Error('Part of the vault could not be decrypted. It may be damaged.'); }
  }

  const Vault = {
    CH, KDF, cleanPass,
    get unlocked() { return !!K; },
    get id() { return HEAD && HEAD.id; },
    async head() { try { return (await get('head', 'h')) || null; } catch (_) { return null; } },
    async create(pass, onProgress) {
      const id = b64(rand(16)), head = { format: FORMAT, id, kdf: { ...KDF, salt: b64(rand(16)) }, created: new Date().toISOString() };
      const kek = await kekFrom(pass, head, onProgress), mk = rand(32);
      head.wrap = await wrap(kek, id, mk);
      const keys2 = await subkeys(mk, id);
      await tx(['head', 'rec', 'blob'], 'readwrite', t => { t.objectStore('head').clear(); t.objectStore('rec').clear(); t.objectStore('blob').clear(); t.objectStore('head').put(head, 'h'); });
      K = keys2; HEAD = head;
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    },
    async unlock(pass, onProgress) {
      const head = await this.head(); if (!head) throw new Error('There is no vault on this device.');
      if (head.format !== FORMAT || head.kdf.alg !== 'argon2id') throw new Error('This vault was made by a newer version of Chat Vault.');
      const mk = await unwrap(await kekFrom(pass, head, onProgress), head);
      if (!mk) throw new Error('That passphrase is not right. Try again.');
      K = await subkeys(mk, head.id); HEAD = head;
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    },
    async verify(pass, onProgress) { need(); const mk = await unwrap(await kekFrom(pass, HEAD, onProgress), HEAD); if (!mk) return false; mk.fill(0); return true; },
    async rekey(oldPass, newPass, onProgress) {
      need(); const mk = await unwrap(await kekFrom(oldPass, HEAD, onProgress), HEAD); if (!mk) throw new Error('That passphrase is not right.');
      const head = { ...HEAD, kdf: { ...KDF, salt: b64(rand(16)) } };
      head.wrap = await wrap(await kekFrom(newPass, head, onProgress), head.id, mk); mk.fill(0);
      await tx(['head'], 'readwrite', t => t.objectStore('head').put(head, 'h')); HEAD = head;
    },

    // ---------- optional device unlock (fingerprint, face or screen lock through a passkey) ----------
    // The passkey's PRF output is a secret that only the authenticator can produce, after it has checked the user.
    // It wraps the same master key a second time. This wrap is stored on this device only ('head' / 'bio')
    // and is never part of a backup; the passphrase keeps working everywhere.
    async bioInfo() {
      const [h, b] = await Promise.all([this.head(), get('head', 'bio').catch(() => null)]);
      return h && b && b.id === h.id ? { cred: b.cred, salt: b.salt, at: b.at, pw: b.pw || 0, days: b.days || 0 } : null;
    },
    async bioEnroll(pass, cred, salt, prf, days, onProgress) {
      need(); const mk = await unwrap(await kekFrom(pass, HEAD, onProgress), HEAD);
      if (!mk) { prf.fill(0); throw new Error('That passphrase is not right.'); }
      try {
        const key = await bioKey(prf, HEAD.id), iv = rand(12), aad = te.encode('cv2|bio|' + HEAD.id + '|' + b64(cred));
        const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: aad }, key, mk));
        const rec = { id: HEAD.id, cred: b64(cred), salt: b64(salt), wrap: { iv: b64(iv), ct: b64(ct) }, at: new Date().toISOString(), pw: Date.now(), days: days | 0 };
        await tx(['head'], 'readwrite', t => t.objectStore('head').put(rec, 'bio'));
      } finally { mk.fill(0); prf.fill(0); }
    },
    async bioUnlock(prf) {
      const head = await this.head(), b = await get('head', 'bio').catch(() => null);
      if (!head || !b || b.id !== head.id) { prf.fill(0); throw new Error('Device unlock is not set up for this vault.'); }
      let mk;
      try {
        const key = await bioKey(prf, head.id);
        mk = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(b.wrap.iv), additionalData: te.encode('cv2|bio|' + head.id + '|' + b.cred) }, key, unb64(b.wrap.ct)));
      } catch (_) { throw new Error('Device unlock did not work. Use your passphrase.'); }
      finally { prf.fill(0); }
      K = await subkeys(mk, head.id); HEAD = head;
    },
    async bioRemove() { await tx(['head'], 'readwrite', t => t.objectStore('head').delete('bio')); },
    // remembers when the passphrase was last used, for the "ask again after some days" rule
    async bioPassUsed() { const b = await get('head', 'bio').catch(() => null); if (b && HEAD && b.id === HEAD.id) { b.pw = Date.now(); await tx(['head'], 'readwrite', t => t.objectStore('head').put(b, 'bio')); } },

    lock() { K = null; HEAD = null; if (worker) { worker.terminate(); worker = null; waits.clear(); } },
    async destroy() {
      this.lock(); const d = await db().catch(() => null); if (d) d.close(); dbP = null;
      await new Promise(res => { const r = indexedDB.deleteDatabase(DB); r.onsuccess = r.onerror = r.onblocked = () => res(); });
    },

    // records: small encrypted JSON documents
    async putRecs(map, replacer) { // { name: object | null (delete) }
      need(); const out = [];
      for (const [name, obj] of Object.entries(map)) out.push([name, obj == null ? null : await seal(K.rec, 'cv2|r|' + name, await pipe(te.encode(JSON.stringify(obj, replacer)), new CompressionStream('gzip')))]);
      await tx(['rec'], 'readwrite', t => { const s = t.objectStore('rec'); for (const [n, v] of out) v ? s.put(v, n) : s.delete(n); });
    },
    async getRec(name) { need(); const v = await get('rec', name); if (!v) return null; return JSON.parse(td.decode(await pipe(await open(K.rec, 'cv2|r|' + name, v), new DecompressionStream('gzip')))); },
    recNames() { return keys('rec'); },

    // files: read from a Blob (or an async chunk source) and stored in encrypted chunks
    chunks: size => Math.max(1, Math.ceil(size / CH)),
    async putFile(id, src, size, onBytes, signal) {
      need(); const n = this.chunks(size); let done = 0, batch = [], bytes = 0;
      const flush = async () => { const b = batch; batch = []; bytes = 0; await tx(['blob'], 'readwrite', t => { const s = t.objectStore('blob'); for (const [k, v] of b) s.put(v, k); }); };
      const reader = src instanceof Blob ? null : src; // async iterator of Uint8Array for compressed zip entries
      let carry = new Uint8Array(0), it = reader && reader[Symbol.asyncIterator]();
      for (let i = 0; i < n; i++) {
        if (signal && signal.aborted) throw new DOMException('Stopped', 'AbortError');
        const want = Math.min(CH, size - i * CH);
        let part;
        if (!reader) part = new Uint8Array(await src.slice(i * CH, i * CH + want).arrayBuffer());
        else {
          while (carry.length < want) { const r = await it.next(); if (r.done) break; const c = new Uint8Array(carry.length + r.value.length); c.set(carry); c.set(r.value, carry.length); carry = c; }
          part = carry.subarray(0, want); carry = carry.slice(want);
        }
        if (part.length !== Math.max(0, want)) throw new Error('The file ended early.');
        let plain = part;
        if (i === n - 1) { const padded = Math.ceil(Math.max(1, part.length) / PADQ) * PADQ; if (padded !== part.length) { plain = new Uint8Array(padded); plain.set(part); } }
        const v = await seal(K.file, `cv2|b|${id}|${i}|${n}`, plain); v.ct = new Blob([v.ct]);
        batch.push([id + '|' + i, v]); bytes += plain.length; done += part.length;
        if (bytes >= 8 * CH || i === n - 1) await flush();
        if (onBytes) onBytes(part.length);
      }
      return n;
    },
    async getFile(id, size, type) {
      need(); const n = this.chunks(size), parts = [];
      const vals = await tx(['blob'], 'readonly', t => { const s = t.objectStore('blob'); return Promise.all(Array.from({ length: n }, (_, i) => req(s.get(id + '|' + i)))); });
      for (let i = 0; i < n; i++) {
        if (!vals[i]) throw new Error('A stored file is missing part of its data.');
        const p = await open(K.file, `cv2|b|${id}|${i}|${n}`, vals[i]);
        parts.push(i === n - 1 ? p.subarray(0, size - i * CH) : p);
      }
      return new Blob(parts, { type: type || '' });
    },
    async delFiles(items) { // [[id, size]]
      await tx(['blob'], 'readwrite', t => { const s = t.objectStore('blob'); for (const [id, size] of items) { for (let i = 0; i < this.chunks(size); i++) s.delete(id + '|' + i); s.delete('t|' + id); } });
    },
    async putThumb(id, blob) { need(); const v = await seal(K.file, 'cv2|t|' + id, await blob.arrayBuffer()); v.ct = new Blob([v.ct]); await tx(['blob'], 'readwrite', t => t.objectStore('blob').put(v, 't|' + id)); },
    async getThumb(id) { need(); const v = await get('blob', 't|' + id); if (!v) return null; return new Blob([await open(K.file, 'cv2|t|' + id, v)], { type: 'image/jpeg' }); },
    async hasThumbs() { return new Set((await keys('blob', IDBKeyRange.bound('t|', 't|￿'))).map(k => k.slice(2))); },
    // remove chunks and thumbnails of files the vault no longer lists (left over from an interrupted import)
    async sweep(live) {
      const all = await keys('blob'), dead = all.filter(k => { const id = k.startsWith('t|') ? k.slice(2) : k.slice(0, k.lastIndexOf('|')); return !live.has(id); });
      for (let i = 0; i < dead.length; i += 500) { const part = dead.slice(i, i + 500); await tx(['blob'], 'readwrite', t => { const s = t.objectStore('blob'); for (const k of part) s.delete(k); }); }
      return dead.length;
    },
    async usage() { try { const e = await navigator.storage.estimate(); return { used: e.usage || 0, quota: e.quota || 0 }; } catch (_) { return { used: 0, quota: 0 }; } },

    // ---------- backup files ----------
    // A backup holds the same encrypted pieces as this device, so it opens with the same passphrase.
    // Layout per part: "CVBK" | u8 2 | vault id (16) | u32 part | u32 head length | head JSON | entries
    // entry: u8 type (1 record, 2 chunk or thumbnail, 255 end) | u16 key length | key | iv (12) | u32 length | ciphertext
    async backupParts({ media = 'all', live, maxPart = 1024 * CH, onPart, onEntry }) {
      need(); const head = te.encode(JSON.stringify(HEAD)), idb = unb64(HEAD.id);
      let part = 0, pieces = [], bytes = 0;
      const start = () => { const h = new DataView(new ArrayBuffer(29)); [67, 86, 66, 75].forEach((c, i) => h.setUint8(i, c)); h.setUint8(4, FORMAT); new Uint8Array(h.buffer).set(idb, 5); h.setUint32(21, part, true); h.setUint32(25, head.length, true); pieces = [h.buffer, head]; bytes = 29 + head.length; };
      const entry = (type, key, v) => { const kb = te.encode(key), h = new DataView(new ArrayBuffer(3 + kb.length + 12 + 4)); h.setUint8(0, type); h.setUint16(1, kb.length, true); new Uint8Array(h.buffer).set(kb, 3); new Uint8Array(h.buffer).set(v.iv, 3 + kb.length); const len = v.ct instanceof Blob ? v.ct.size : v.ct.byteLength; h.setUint32(3 + kb.length + 12, len, true); pieces.push(h.buffer, v.ct); bytes += h.byteLength + len; };
      const cut = async last => { if (last) { const e = new DataView(new ArrayBuffer(3)); e.setUint8(0, 255); pieces.push(e.buffer); } await onPart(new Blob(pieces, { type: 'application/octet-stream' }), part, last); part++; start(); };
      start();
      const names = await keys('rec'), rv = await getMany('rec', names);
      names.forEach((n, i) => entry(1, n, rv[i]));
      if (media !== 'none') {
        const want = (await keys('blob')).filter(k => live(k.startsWith('t|') ? k.slice(2) : k.slice(0, k.lastIndexOf('|'))));
        for (let i = 0; i < want.length; i += 100) {
          const ks = want.slice(i, i + 100), vs = await getMany('blob', ks);
          for (let j = 0; j < ks.length; j++) { entry(2, ks[j], vs[j]); if (onEntry) onEntry(); if (bytes >= maxPart) await cut(false); }
        }
      }
      await cut(true);
    },
    // read backup parts (Blobs) and check the passphrase and the contents; only then replace this device's vault
    async restore(files, pass, onProgress) {
      const parts = [];
      for (const f of files) {
        const h = new DataView(await f.slice(0, 29).arrayBuffer());
        if (h.byteLength < 29 || td.decode(new Uint8Array(h.buffer, 0, 4)) !== 'CVBK') throw new Error(`“${f.name}” is not a Chat Vault backup.`);
        if (h.getUint8(4) !== FORMAT) throw new Error(`“${f.name}” was made by a different version of Chat Vault.`);
        const hl = h.getUint32(25, true), head = JSON.parse(td.decode(await f.slice(29, 29 + hl).arrayBuffer()));
        parts.push({ f, no: h.getUint32(21, true), head, off: 29 + hl });
      }
      parts.sort((a, b) => a.no - b.no);
      const id = parts[0].head.id;
      if (parts.some(p => p.head.id !== id)) throw new Error('These files come from different vaults. Choose the parts of one backup.');
      parts.forEach((p, i) => { if (p.no !== i) throw new Error(`Part ${i + 1} of this backup is missing. Choose all of its files together.`); });
      // stage everything in a fresh database name first? IndexedDB has no rename, so check the whole set before writing
      const total = parts.reduce((a, p) => a + p.f.size, 0); let seen = 0, ended = false;
      const plan = [];
      for (const p of parts) {
        let o = p.off; const f = p.f;
        while (o < f.size) {
          const t = new DataView(await f.slice(o, o + 3).arrayBuffer()), type = t.getUint8(0);
          if (type === 255) { if (p !== parts[parts.length - 1]) throw new Error('This backup is damaged.'); ended = true; o += 1; break; }
          const kl = t.getUint16(1, true), hb = new Uint8Array(await f.slice(o + 3, o + 3 + kl + 16).arrayBuffer());
          if (hb.length !== kl + 16 || (type !== 1 && type !== 2)) throw new Error('This backup is damaged.');
          const key = td.decode(hb.subarray(0, kl)), iv = hb.slice(kl, kl + 12), len = new DataView(hb.buffer, kl + 12, 4).getUint32(0, true), s = o + 3 + kl + 16;
          if (s + len > f.size) throw new Error('This backup is cut short. Choose all of its files together.');
          plan.push([type === 1 ? 'rec' : 'blob', key, { iv, ct: type === 1 ? await f.slice(s, s + len).arrayBuffer() : f.slice(s, s + len) }]);
          o = s + len; seen += len; if (onProgress && plan.length % 200 === 0) onProgress(0.5 * seen / total);
        }
      }
      if (!ended) throw new Error('The last part of this backup is missing. Choose all of its files together.');
      // the passphrase must open this backup, and its main record must decrypt, before anything here is replaced
      const head = parts[0].head;
      if (head.format !== FORMAT || !head.kdf || head.kdf.alg !== 'argon2id' || !head.wrap) throw new Error('This backup is damaged.');
      const mk = await unwrap(await kekFrom(pass, head), head);
      if (!mk) throw new Error('That passphrase does not open this backup.');
      const k2 = await subkeys(mk, head.id), st = plan.find(p => p[0] === 'rec' && p[1] === 'state');
      if (!st) throw new Error('This backup is damaged.');
      await open(k2.rec, 'cv2|r|state', st[2]);
      await this.destroy();
      await tx(['head'], 'readwrite', t => t.objectStore('head').put(head, 'h'));
      for (let i = 0; i < plan.length; i += 64) {
        const b = plan.slice(i, i + 64);
        await tx(['rec', 'blob'], 'readwrite', t => { for (const [s, k, v] of b) t.objectStore(s).put(v, k); });
        if (onProgress) onProgress(0.5 + 0.5 * Math.min(1, (i + 64) / plan.length));
      }
      K = k2; HEAD = head;
    },
  };
  root.Vault = Vault;
})(typeof self !== 'undefined' ? self : globalThis);
