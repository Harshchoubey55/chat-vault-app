/* Argon2 (RFC 9106, version 0x13) and BLAKE2b (RFC 7693) in plain JavaScript.
   Runs in a worker or the page. 64-bit words are kept as lo/hi pairs of 32-bit ints. */
'use strict';
(function (root) {
  const IV = new Uint32Array([0xf3bcc908, 0x6a09e667, 0x84caa73b, 0xbb67ae85, 0xfe94f82b, 0x3c6ef372, 0x5f1d36f1, 0xa54ff53a,
    0xade682d1, 0x510e527f, 0x2b3e6c1f, 0x9b05688c, 0xfb41bd6b, 0x1f83d9ab, 0x137e2179, 0x5be0cd19]);
  const SIGMA = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], [14, 10, 4, 8, 9, 15, 13, 6, 1, 12, 0, 2, 11, 7, 5, 3],
    [11, 8, 12, 0, 5, 2, 15, 13, 10, 14, 3, 6, 7, 1, 9, 4], [7, 9, 3, 1, 13, 12, 11, 14, 2, 6, 5, 10, 4, 0, 15, 8],
    [9, 0, 5, 7, 2, 4, 10, 15, 14, 1, 11, 12, 6, 8, 3, 13], [2, 12, 6, 10, 0, 11, 8, 3, 4, 13, 7, 5, 15, 14, 1, 9],
    [12, 5, 1, 15, 14, 13, 4, 10, 0, 7, 6, 3, 9, 2, 8, 11], [13, 11, 7, 14, 12, 1, 3, 9, 5, 0, 15, 4, 8, 6, 2, 10],
    [6, 15, 14, 9, 11, 3, 0, 8, 12, 2, 13, 7, 1, 4, 10, 5], [10, 2, 8, 4, 7, 6, 1, 5, 15, 11, 9, 14, 3, 12, 13, 0]];
  const TWO32 = 4294967296;

  // ---------- BLAKE2b ----------
  const bv = new Uint32Array(32), bm = new Uint32Array(32);
  function add(v, a, b) { const s = v[a] + v[b]; v[a] = s; v[a + 1] = v[a + 1] + v[b + 1] + (s >= TWO32 ? 1 : 0); }
  function addm(v, a, lo, hi) { const s = v[a] + lo; v[a] = s; v[a + 1] = v[a + 1] + hi + (s >= TWO32 ? 1 : 0); }
  function bg(v, m, a, b, c, d, x, y) {
    add(v, a, b); addm(v, a, m[x], m[x + 1]);
    let lo = v[d] ^ v[a], hi = v[d + 1] ^ v[a + 1]; v[d] = hi; v[d + 1] = lo;                          // rotr 32
    add(v, c, d);
    lo = v[b] ^ v[c]; hi = v[b + 1] ^ v[c + 1]; v[b] = (lo >>> 24) | (hi << 8); v[b + 1] = (hi >>> 24) | (lo << 8); // rotr 24
    add(v, a, b); addm(v, a, m[y], m[y + 1]);
    lo = v[d] ^ v[a]; hi = v[d + 1] ^ v[a + 1]; v[d] = (lo >>> 16) | (hi << 16); v[d + 1] = (hi >>> 16) | (lo << 16); // rotr 16
    add(v, c, d);
    lo = v[b] ^ v[c]; hi = v[b + 1] ^ v[c + 1]; v[b] = (hi >>> 31) | (lo << 1); v[b + 1] = (lo >>> 31) | (hi << 1);   // rotr 63
  }
  function compress(h, buf, t, last) {
    for (let i = 0; i < 16; i++) { bv[i] = h[i]; bv[i + 16] = IV[i]; }
    bv[24] ^= t % TWO32; bv[25] ^= Math.floor(t / TWO32);
    if (last) { bv[28] = ~bv[28]; bv[29] = ~bv[29]; }
    for (let i = 0; i < 32; i++) bm[i] = buf[i * 4] | (buf[i * 4 + 1] << 8) | (buf[i * 4 + 2] << 16) | (buf[i * 4 + 3] << 24);
    for (let r = 0; r < 12; r++) {
      const s = SIGMA[r % 10];
      bg(bv, bm, 0, 8, 16, 24, s[0] * 2, s[1] * 2); bg(bv, bm, 2, 10, 18, 26, s[2] * 2, s[3] * 2);
      bg(bv, bm, 4, 12, 20, 28, s[4] * 2, s[5] * 2); bg(bv, bm, 6, 14, 22, 30, s[6] * 2, s[7] * 2);
      bg(bv, bm, 0, 10, 20, 30, s[8] * 2, s[9] * 2); bg(bv, bm, 2, 12, 22, 24, s[10] * 2, s[11] * 2);
      bg(bv, bm, 4, 14, 16, 26, s[12] * 2, s[13] * 2); bg(bv, bm, 6, 8, 18, 28, s[14] * 2, s[15] * 2);
    }
    for (let i = 0; i < 16; i++) h[i] ^= bv[i] ^ bv[i + 16];
  }
  // blake2b(outLen 1..64, list of Uint8Array) -> Uint8Array
  function blake2b(outLen, parts) {
    if (!(outLen >= 1 && outLen <= 64)) throw new RangeError('blake2b length');
    const h = new Uint32Array(IV); h[0] ^= 0x01010000 ^ outLen;
    const buf = new Uint8Array(128); let fill = 0, t = 0;
    for (const p of parts) for (let i = 0; i < p.length; i++) {
      if (fill === 128) { t += 128; compress(h, buf, t, false); fill = 0; }
      buf[fill++] = p[i];
    }
    t += fill; buf.fill(0, fill); compress(h, buf, t, true);
    const out = new Uint8Array(outLen);
    for (let i = 0; i < outLen; i++) out[i] = h[i >> 2] >>> (8 * (i & 3));
    return out;
  }
  const le32 = n => new Uint8Array([n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]);
  // H' (variable-length hash)
  function hPrime(T, parts) {
    const all = [le32(T)].concat(parts);
    if (T <= 64) return blake2b(T, all);
    const out = new Uint8Array(T), r = Math.ceil(T / 32) - 2;
    let v = blake2b(64, all); out.set(v.subarray(0, 32), 0);
    for (let i = 1; i < r; i++) { v = blake2b(64, [v]); out.set(v.subarray(0, 32), i * 32); }
    v = blake2b(T - 32 * r, [v]); out.set(v, r * 32);
    return out;
  }

  // ---------- Argon2 compression G ----------
  // GB on four 64-bit words at u32 offsets a, b, c, d of v, where x + y becomes x + y + 2 * lo32(x) * lo32(y)
  function gb(v, a, b, c, d) {
    let al = v[a], ah = v[a + 1], bl = v[b], bh = v[b + 1], cl = v[c], ch = v[c + 1], dl = v[d], dh = v[d + 1], pl, ph, s, t;
    // a = a + b + 2ab ; d = rotr32(d ^ a)
    pl = Math.imul(al, bl) >>> 0; ph = mulHi(al, bl); ph = ((ph << 1) | (pl >>> 31)) >>> 0; pl = (pl << 1) >>> 0;
    s = al + bl + pl; al = s >>> 0; ah = (ah + bh + ph + (s - al) / TWO32) >>> 0;
    t = (dl ^ al) >>> 0; dl = (dh ^ ah) >>> 0; dh = t;
    // c = c + d + 2cd ; b = rotr24(b ^ c)
    pl = Math.imul(cl, dl) >>> 0; ph = mulHi(cl, dl); ph = ((ph << 1) | (pl >>> 31)) >>> 0; pl = (pl << 1) >>> 0;
    s = cl + dl + pl; cl = s >>> 0; ch = (ch + dh + ph + (s - cl) / TWO32) >>> 0;
    s = (bl ^ cl) >>> 0; t = (bh ^ ch) >>> 0; bl = ((s >>> 24) | (t << 8)) >>> 0; bh = ((t >>> 24) | (s << 8)) >>> 0;
    // a = a + b + 2ab ; d = rotr16(d ^ a)
    pl = Math.imul(al, bl) >>> 0; ph = mulHi(al, bl); ph = ((ph << 1) | (pl >>> 31)) >>> 0; pl = (pl << 1) >>> 0;
    s = al + bl + pl; al = s >>> 0; ah = (ah + bh + ph + (s - al) / TWO32) >>> 0;
    s = (dl ^ al) >>> 0; t = (dh ^ ah) >>> 0; dl = ((s >>> 16) | (t << 16)) >>> 0; dh = ((t >>> 16) | (s << 16)) >>> 0;
    // c = c + d + 2cd ; b = rotr63(b ^ c)
    pl = Math.imul(cl, dl) >>> 0; ph = mulHi(cl, dl); ph = ((ph << 1) | (pl >>> 31)) >>> 0; pl = (pl << 1) >>> 0;
    s = cl + dl + pl; cl = s >>> 0; ch = (ch + dh + ph + (s - cl) / TWO32) >>> 0;
    s = (bl ^ cl) >>> 0; t = (bh ^ ch) >>> 0; bl = ((t >>> 31) | (s << 1)) >>> 0; bh = ((s >>> 31) | (t << 1)) >>> 0;
    v[a] = al; v[a + 1] = ah; v[b] = bl; v[b + 1] = bh; v[c] = cl; v[c + 1] = ch; v[d] = dl; v[d + 1] = dh;
  }
  // the 16 permutations of one G (8 on rows, 8 on columns), each 8 GB calls, as u32 offsets
  const IDX = new Int32Array(16 * 8 * 4);
  (function () {
    const lanes = [];
    for (let r = 0; r < 8; r++) { const w = []; for (let k = 0; k < 16; k++) w.push(16 * r + k); lanes.push(w); }
    for (let c = 0; c < 8; c++) { const w = []; for (let k = 0; k < 8; k++) w.push(2 * c + 16 * k, 2 * c + 16 * k + 1); lanes.push(w); }
    const pat = [[0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15], [0, 5, 10, 15], [1, 6, 11, 12], [2, 7, 8, 13], [3, 4, 9, 14]];
    let n = 0; for (const w of lanes) for (const g of pat) for (const k of g) IDX[n++] = 2 * w[k];
  })();
  const R = new Uint32Array(256), Q = new Uint32Array(256);
  // out (at offset o in M) = G(X, Y), or out ^= G(X, Y) when xor is set. X, Y given as arrays + offsets.
  function G(M, o, X, xo, Y, yo, xor) {
    for (let i = 0; i < 256; i++) R[i] = X[xo + i] ^ Y[yo + i];
    Q.set(R);
    for (let k = 0; k < 512; k += 4) gb(Q, IDX[k], IDX[k + 1], IDX[k + 2], IDX[k + 3]);
    if (xor) for (let i = 0; i < 256; i++) M[o + i] ^= Q[i] ^ R[i];
    else for (let i = 0; i < 256; i++) M[o + i] = Q[i] ^ R[i];
  }

  // ---------- Argon2 ----------
  // opts: { pass, salt, secret?, ad?, m (KiB), t, p, len, type: 0 d | 1 i | 2 id, onProgress? }
  function argon2(opts) {
    const { pass, salt, t, p, len } = opts, m = opts.m, type = opts.type == null ? 2 : opts.type;
    const secret = opts.secret || new Uint8Array(0), ad = opts.ad || new Uint8Array(0);
    if (!(p >= 1 && t >= 1 && len >= 4 && m >= 8 * p && salt.length >= 8)) throw new RangeError('bad Argon2 parameters');
    const h0 = blake2b(64, [le32(p), le32(len), le32(m), le32(t), le32(0x13), le32(type),
      le32(pass.length), pass, le32(salt.length), salt, le32(secret.length), secret, le32(ad.length), ad]);
    const mp = 4 * p * Math.floor(m / (4 * p)), q = mp / p, seg = q / 4;
    // one u32 array holds everything (words in u32 units): 0..1023 scratch for the wasm code,
    // then the ZERO, Z (address input), T (temp) and A (address) blocks, then the memory matrix
    const ZERO = 1024, Z = 1280, T = 1536, A = 1792, BASE = 2048, size = (BASE + mp * 256) * 4;
    let M, Gx, mem = null;
    const wasm = !opts.noWasm && wasmModule();
    if (wasm) {
      mem = new WebAssembly.Memory({ initial: Math.ceil(size / 65536) });
      const g = new WebAssembly.Instance(wasm, { env: { mem } }).exports.g;
      M = new Uint32Array(mem.buffer);
      for (let k = 0; k < 512; k++) M[512 + k] = IDX[k] * 4; // GB table at byte 2048, byte offsets inside Q
      Gx = (d, x, y, xr) => g(d * 4, x * 4, y * 4, xr ? 1 : 0);
    } else {
      M = new Uint32Array(size / 4);
      Gx = (d, x, y, xr) => G(M, d, M, x, M, y, xr);
    }
    const at = (l, j) => BASE + (l * q + j) * 256;
    const toWords = (bytes, o) => { for (let i = 0; i < 256; i++) M[o + i] = bytes[i * 4] | (bytes[i * 4 + 1] << 8) | (bytes[i * 4 + 2] << 16) | (bytes[i * 4 + 3] << 24); };
    for (let l = 0; l < p; l++) {
      toWords(hPrime(1024, [h0, le32(0), le32(l)]), at(l, 0));
      toWords(hPrime(1024, [h0, le32(1), le32(l)]), at(l, 1));
    }
    const total = t * 4, report = opts.onProgress;
    for (let r = 0; r < t; r++) for (let s = 0; s < 4; s++) {
      for (let l = 0; l < p; l++) {
        const indep = type === 1 || (type === 2 && r === 0 && s < 2);
        let ctr = 0;
        const nextAddr = () => {
          M.fill(0, Z, Z + 256); M[Z] = r; M[Z + 2] = l; M[Z + 4] = s; M[Z + 6] = mp; M[Z + 8] = t; M[Z + 10] = type; M[Z + 12] = ++ctr;
          Gx(T, ZERO, Z, false); Gx(A, ZERO, T, false);
        };
        // as in the reference code: the first segment starts at block 2 with one address block made up front,
        // then a new address block every 128 blocks
        let start = 0;
        if (r === 0 && s === 0) { start = 2; if (indep) nextAddr(); }
        for (let i = start; i < seg; i++) {
          if (indep && i % 128 === 0) nextAddr();
          const j = s * seg + i, prev = j === 0 ? q - 1 : j - 1;
          let J1, J2;
          if (indep) { const k = A + 2 * (i % 128); J1 = M[k]; J2 = M[k + 1]; }
          else { const o = at(l, prev); J1 = M[o]; J2 = M[o + 1]; }
          const rl = r === 0 && s === 0 ? l : J2 % p;
          let W;
          if (rl === l) W = r === 0 ? s * seg + i - 1 : q - seg + i - 1;
          else W = (r === 0 ? s * seg : q - seg) - (i === 0 ? 1 : 0);
          // x = J1^2 >> 32, y = W * x >> 32
          const x = mulHi(J1, J1), y = mulHi(W, x), zz = W - 1 - y;
          const st = r === 0 ? 0 : ((s + 1) * seg) % q, ref = (st + zz) % q;
          Gx(at(l, j), at(l, prev), at(rl, ref), r > 0);
        }
      }
      if (report) report((r * 4 + s + 1) / total);
    }
    const C = new Uint32Array(256);
    for (let l = 0; l < p; l++) { const o = at(l, q - 1); for (let i = 0; i < 256; i++) C[i] ^= M[o + i]; }
    const cb = new Uint8Array(1024);
    for (let i = 0; i < 256; i++) { const w = C[i]; cb[i * 4] = w; cb[i * 4 + 1] = w >>> 8; cb[i * 4 + 2] = w >>> 16; cb[i * 4 + 3] = w >>> 24; }
    const out = hPrime(len, [cb]);
    M.fill(0); C.fill(0); cb.fill(0); R.fill(0); Q.fill(0); // wipe the memory matrix and scratch
    return out;
  }
  // the block function as WebAssembly (built by tools/build_wasm.py); null when the browser does not allow it
  const WASM_B64 = 'AGFzbQEAAAABCAFgBH9/f38AAgwBA2VudgNtZW0CAAEDAwIAAAcFAQFnAAEKnwMC3AEBBH4gACkDACEEIAEpAwAhBSACKQMAIQYgAykDACEHIAQgBXwgBEL/////D4MgBUL/////D4N+QgGGfCEEIAcgBIVCIIohByAGIAd8IAZC/////w+DIAdC/////w+DfkIBhnwhBiAFIAaFQhiKIQUgBCAFfCAEQv////8PgyAFQv////8Pg35CAYZ8IQQgByAEhUIQiiEHIAYgB3wgBkL/////D4MgB0L/////D4N+QgGGfCEGIAUgBoVCP4ohBSAAIAQ3AwAgASAFNwMAIAIgBjcDACADIAc3AwALvgECAX8BfkEAIQQDQCABIARqKQMAIAIgBGopAwCFIQUgBCAFNwMAIAQgBTcDgAggBEEIaiEEIARBgAhJDQALQQAhBANAIAQoAoAQQYAIaiAEKAKEEEGACGogBCgCiBBBgAhqIAQoAowQQYAIahAAIARBEGohBCAEQYAQSQ0AC0EAIQQDQCAEKQOACCAEKQMAhSEFIAMEQCAFIAAgBGopAwCFIQULIAAgBGogBTcDACAEQQhqIQQgBEGACEkNAAsL';
  let wasmMod;
  function wasmModule() {
    if (wasmMod !== undefined) return wasmMod;
    wasmMod = null;
    try {
      const le = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1; // wasm memory is little-endian
      if (le && typeof WebAssembly === 'object') {
        const bin = atob(WASM_B64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        wasmMod = new WebAssembly.Module(u);
      }
    } catch (e) { wasmMod = null; }
    return wasmMod;
  }
  // high 32 bits of a 32x32-bit product
  function mulHi(a, b) {
    const al = a & 0xffff, ah = a >>> 16, bl = b & 0xffff, bh = b >>> 16;
    const mid = ah * bl + al * bh, midLo = mid % 65536, midHi = (mid - midLo) / 65536;
    const lo = al * bl + midLo * 65536;
    return ah * bh + midHi + (lo >= TWO32 ? 1 : 0);
  }
  root.CVArgon2 = { argon2, blake2b, usesWasm: () => !!wasmModule() };
})(typeof self !== 'undefined' ? self : globalThis);
