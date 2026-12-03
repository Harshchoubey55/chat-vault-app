/* Runs Argon2id off the main thread. Input and output are raw bytes; nothing is kept after a run. */
'use strict';
importScripts('argon2.js');
self.onmessage = e => {
  const { id, pass, salt, ad, m, t, p, len } = e.data;
  try {
    let last = 0;
    const out = self.CVArgon2.argon2({ pass, salt, ad, m, t, p, len, type: 2, onProgress: f => { if (f - last >= 0.08 || f === 1) { last = f; self.postMessage({ id, progress: f }); } } });
    pass.fill(0);
    self.postMessage({ id, key: out }, [out.buffer]);
  } catch (err) {
    self.postMessage({ id, error: String(err && err.message || err) });
  }
};
