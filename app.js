(() => {
'use strict';
// never run inside someone else's page
if (window.top !== window.self) { document.documentElement.textContent = ''; return; }
/* ---------- constants & helpers ---------- */
const WIN = 240, MAXWIN = 720;
const PAL = ['#d6459d','#2f7cf6','#11a37f','#e0703e','#8b5cf6','#bf8f00','#0ea5e9','#e0245e','#5f9e12','#c026d3','#6366f1','#0891b2'];
const MON = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const INVIS = /[‎‏‪-‮⁦-⁩﻿]/g;
const te = new TextEncoder(), td = new TextDecoder();
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rid = () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join('');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const nf = n => Number(n).toLocaleString('en-IN');
const cleanPass = p => Vault.cleanPass(p);
const coarse = matchMedia('(pointer:coarse)').matches;
const CAN_DIR = 'webkitdirectory' in document.createElement('input');
const P = {
  search:'M10.5 4a6.5 6.5 0 1 0 4.03 11.6l4.43 4.43 1.41-1.41-4.43-4.43A6.5 6.5 0 0 0 10.5 4Zm0 2a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Z',
  star:'m12 2.5 3 6.1 6.7 1-4.9 4.7 1.2 6.7-6-3.2-6 3.2 1.2-6.7-4.9-4.7 6.7-1L12 2.5Z',
  staro:'m12 6.9 1.3 2.7.5 1 1.1.2 3 .4-2.2 2.1-.8.8.2 1.1.5 3-2.7-1.4-.9-.5-.9.5-2.7 1.4.5-3 .2-1.1-.8-.8-2.2-2.1 3-.4 1.1-.2.5-1L12 6.9m0-4.4L9 8.6l-6.7 1 4.9 4.7-1.2 6.7 6-3.2 6 3.2-1.2-6.7 4.9-4.7-6.7-1L12 2.5Z',
  add:'M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6V5Z',
  sliders:'M4 6h9v2H4V6Zm13 0h3v2h-3v2h-2V4h2v2ZM4 16h3v-2h2v6H7v-2H4v-2Zm7 0h9v2h-9v-2Zm-7-5h12v2H4v-2Zm14 0h2v2h-2v-2Z',
  lock:'M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5Zm-3 8V7a3 3 0 1 1 6 0v3H9Zm3 3.5a2 2 0 0 1 1 3.7V19h-2v-1.8a2 2 0 0 1 1-3.7Z',
  back:'M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20v-2Z',
  calendar:'M7 2h2v2h6V2h2v2h2a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2V2ZM5 10v9h14v-9H5Zm2 2h4v4H7v-4Z',
  info:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1 5h2v2h-2V7Zm0 4h2v6h-2v-6Z',
  close:'m6.4 5 5.6 5.6L17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6 10.6 12 5 6.4 6.4 5Z',
  up:'m12 8-6 6 1.4 1.4 4.6-4.6 4.6 4.6L18 14l-6-6Z',
  down:'m12 16 6-6-1.4-1.4-4.6 4.6-4.6-4.6L6 10l6 6Z',
  copy:'M8 3h11a2 2 0 0 1 2 2v11h-2V5H8V3ZM5 7h10a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm0 2v11h10V9H5Z',
  image:'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm0 2v10.6l3.5-3.5 3 3 4-4.5L19 14V5H5Zm4 1.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z',
  video:'M4 5h11a2 2 0 0 1 2 2v2.5l4-3v11l-4-3V17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z',
  mic:'M12 2a3 3 0 0 1 3 3v6a3 3 0 1 1-6 0V5a3 3 0 0 1 3-3Zm-7 9h2a5 5 0 0 0 10 0h2a7 7 0 0 1-6 6.9V21h-2v-3.1A7 7 0 0 1 5 11Z',
  file:'M6 2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm7 1.5V9h5.5L13 3.5Z',
  ban:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 2a8 8 0 0 1 6.3 12.9L7.1 5.7A8 8 0 0 1 12 4ZM5.7 7.1l11.2 11.2A8 8 0 0 1 5.7 7.1Z',
  group:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7.5 0a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2 20c0-3.3 3.1-6 7-6s7 2.7 7 6v1H2v-1Zm15.5-6c-.6 0-1.2.1-1.8.2A7.5 7.5 0 0 1 18 20v1h4v-1c0-3.3-2-6-4.5-6Z',
  fwd:'M14 8V4l7 7-7 7v-4.1c-5 0-8.5 1.6-11 5.1 1-5 4-10 11-11Z',
  pin:'M16 3l5 5-2.2.8-3.3 3.3.4 4.6-1.4 1.4-4-4L6 19.6 4.4 18l4.5-4.5-4-4 1.4-1.4 4.6.4 3.3-3.3L16 3Z',
  archive:'M4 4h16l1.2 4H2.8L4 4ZM3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Zm6 3v2h6v-2H9Z',
  link:'M10.6 13.4a1 1 0 0 0 1.4 0l4-4a3 3 0 0 0-4.2-4.2l-1.5 1.5 1.4 1.4 1.5-1.5a1 1 0 0 1 1.4 1.4l-4 4a1 1 0 0 0 0 1.4Zm2.8-2.8a1 1 0 0 0-1.4 0l-4 4a3 3 0 0 0 4.2 4.2l1.5-1.5-1.4-1.4-1.5 1.5a1 1 0 0 1-1.4-1.4l4-4a1 1 0 0 0 0-1.4Z',
  phone:'M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.33.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1L6.6 10.8Z',
  pinmap:'M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z',
  storage:'M4 4h16v6H4zM15 6v2h2V6zM4 14h16v6H4zM15 16v2h2v-2z',
  check:'M9.5 16.2 5.3 12l-1.4 1.4 5.6 5.6L20.1 8.4 18.7 7l-9.2 9.2Z',
  eye:'M12 5c-5 0-9.3 3.1-11 7 1.7 3.9 6 7 11 7s9.3-3.1 11-7c-1.7-3.9-6-7-11-7Zm0 11.5a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9Zm0-7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z',
  eyeoff:'M2.8 2.8 1.4 4.2l3.3 3.3C3 8.7 1.8 10.2 1 12c1.7 3.9 6 7 11 7 1.6 0 3.1-.3 4.5-.9l3.3 3.3 1.4-1.4L2.8 2.8Zm9.2 13.7a4.5 4.5 0 0 1-4.1-6.3l1.5 1.5a2.5 2.5 0 0 0 2.9 2.9l1.5 1.5c-.6.3-1.2.4-1.8.4ZM12 5c5 0 9.3 3.1 11 7-.6 1.4-1.5 2.7-2.6 3.7l-3.3-3.3c.2-.4.4-.9.4-1.4A4.5 4.5 0 0 0 11.4 7.5L8.9 5.4C9.9 5.1 10.9 5 12 5Z',
  trash:'M9 3h6l1 1h4v2H4V4h4l1-1ZM5 8h14l-1 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 8Zm4 3v8h2v-8H9Zm4 0v8h2v-8h-2Z',
  finger:'M12 2c-2.2 0-4.2.8-5.8 2.1l1.3 1.5A7 7 0 0 1 19 11v1h2v-1a9 9 0 0 0-9-9ZM4.9 5.6A9 9 0 0 0 3 11v3h2v-3c0-1.7.6-3.2 1.5-4.4L4.9 5.6ZM12 6a5 5 0 0 0-5 5v4c0 1.9.6 3.7 1.6 5.2l1.7-1.1A7 7 0 0 1 9 15v-4a3 3 0 0 1 6 0v1h2v-1a5 5 0 0 0-5-5Zm-1 5v4c0 3 1.2 5.6 3.2 7.4l1.4-1.4A8 8 0 0 1 13 15v-4h-2Zm4 3v1c0 1.6.5 3.1 1.3 4.3l1.7-1.1A6 6 0 0 1 17 15v-1h-2Z'
};
const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const ART = `<svg class="art" viewBox="0 0 320 240" aria-hidden="true"><ellipse class="a-sh" cx="160" cy="227" rx="118" ry="9"/><rect class="a-wall" x="38" y="14" width="244" height="202" rx="20"/>
<path class="a-in" d="M52 40h128a9 9 0 0 1 9 9v22a9 9 0 0 1-9 9H71a9 9 0 0 1-9-9V50z"/><rect class="a-line" x="74" y="52" width="92" height="7" rx="3.5"/><rect class="a-line" x="74" y="64" width="58" height="7" rx="3.5"/>
<path class="a-out" d="M268 90H140a9 9 0 0 0-9 9v22a9 9 0 0 0 9 9h109a9 9 0 0 0 9-9v-21z"/><rect class="a-oline" x="143" y="102" width="98" height="7" rx="3.5"/><rect class="a-oline" x="143" y="114" width="64" height="7" rx="3.5"/>
<path class="a-in" d="M52 140h100a9 9 0 0 1 9 9v22a9 9 0 0 1-9 9H71a9 9 0 0 1-9-9v-21z"/><rect class="a-line" x="74" y="152" width="66" height="7" rx="3.5"/><rect class="a-line" x="74" y="164" width="40" height="7" rx="3.5"/>
<circle class="a-ring" cx="244" cy="178" r="38"/><circle class="a-acc" cx="244" cy="178" r="32"/><path class="a-ws" d="M234 174v-6a10 10 0 0 1 20 0v6"/><rect class="a-w" x="229" y="173" width="30" height="22" rx="4"/><circle class="a-acc" cx="244" cy="183" r="3.2"/></svg>`;

/* ---------- state ---------- */
let S = blank(), K = false, heldFiles = null, onCancel = null, JOB = null;
const URLS = new Map(), THUMBS = new Map();
const F = { dirty: new Set(), meta: false, state: false };
const UI = { chat: null, start: 0, end: 0, q: '', filter: 'all', showHidden: false, sel: -1, find: null, info: false, archived: false, tab: 'media', open: new Set(), ipage: null, gridN: 300, gtab: 'image', galChat: '', galLink: 'all' };
let ORDER = null;
function blank() { return { v: 2, settings: { me: ['You'], lock: 5, blur: true, theme: 'system', keepAll: true }, chats: [], media: {} }; }
const ROOT_THEME = document.documentElement.getAttribute('data-theme');
function applyTheme(t) { const r = document.documentElement; if (t === 'light' || t === 'dark') r.setAttribute('data-theme', t); else if (ROOT_THEME) r.setAttribute('data-theme', ROOT_THEME); else r.removeAttribute('data-theme'); }

/* ---------- names, colours, dates ---------- */
const nn = s => String(s ?? '').replace(INVIS, '').replace(/^~\s*/, '').replace(/\s*\(you\)\s*$/i, '').trim().toLowerCase();
const isMe = n => !!n && S.settings.me.some(m => nn(m) && nn(m) === nn(n));
const normText = s => String(s ?? '').replace(INVIS, '').replace(/[*_~`]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
function hash(s) { let h = 0; for (const ch of nn(s)) h = (h * 31 + ch.codePointAt(0)) | 0; return Math.abs(h); }
const col = s => PAL[hash(s) % PAL.length];
const sname = (c, m) => m.s >= 0 ? c.senders[m.s] : '';
const others = c => c.senders.filter(n => !isMe(n));
const isGroup = c => others(c).length > 1;
function initials(t) { const w = String(t).replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/).filter(Boolean); if (!w.length) return '#'; return ([...w[0]][0] + (w.length > 1 ? [...w[1]][0] : '')).toUpperCase(); }
const D = t => new Date(t * 1000);
const ymd = t => { const d = D(t); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
const lymd = d => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
function hms(t) { const d = D(t); let h = d.getUTCHours(); const ap = h < 12 ? 'am' : 'pm'; h = h % 12 || 12; return h + ':' + String(d.getUTCMinutes()).padStart(2, '0') + ':' + String(d.getUTCSeconds()).padStart(2, '0') + ' ' + ap; }
const WD = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function hm(t) { const d = D(t); let h = d.getUTCHours(); const ap = h < 12 ? 'am' : 'pm'; h = h % 12 || 12; return h + ':' + String(d.getUTCMinutes()).padStart(2, '0') + ' ' + ap; }
const longDate = t => { const d = D(t); return d.getUTCDate() + ' ' + MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); };
const shortDate = t => { const d = D(t); return d.getUTCDate() + ' ' + MON[d.getUTCMonth()].slice(0, 3) + ' ' + d.getUTCFullYear(); };
function rel(t) { const k = ymd(t), now = new Date(), y = new Date(now); y.setDate(now.getDate() - 1); if (k === lymd(now)) return 'Today'; if (k === lymd(y)) return 'Yesterday'; return null; }
const dayLabel = t => rel(t) || longDate(t);
function listDate(t) { const r = rel(t); if (r === 'Today') return hm(t); if (r) return r; const d = D(t); return d.getUTCDate() + ' ' + MON[d.getUTCMonth()].slice(0, 3) + (d.getUTCFullYear() === new Date().getFullYear() ? '' : ' ' + d.getUTCFullYear()); }
const isoDay = t => { const d = D(t); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0'); };
const localISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const size = z => z > 1048576 ? (z / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(z / 1024)) + ' KB';

/* ---------- zip reading (ZIP64 included, no libraries) ---------- */
async function zipOpen(blob) {
  const n = blob.size, tl = Math.min(n, 65557);
  const tail = new DataView(await blob.slice(n - tl).arrayBuffer());
  let e = -1; for (let i = tl - 22; i >= 0; i--) if (tail.getUint32(i, true) === 0x06054b50) { e = i; break; }
  if (e < 0) throw new Error('not a zip file');
  let count = tail.getUint16(e + 10, true), cdSize = tail.getUint32(e + 12, true), cdOff = tail.getUint32(e + 16, true);
  // ZIP64: a locator sits just before the end record; use it whenever it is there
  let loc = null;
  if (e >= 20 && tail.getUint32(e - 20, true) === 0x07064b50) loc = Number(tail.getBigUint64(e - 12, true));
  else if (n - tl + e >= 20) { const l = new DataView(await blob.slice(n - tl + e - 20, n - tl + e).arrayBuffer()); if (l.getUint32(0, true) === 0x07064b50) loc = Number(l.getBigUint64(8, true)); }
  if (loc != null) {
    const z = new DataView(await blob.slice(loc, loc + 56).arrayBuffer());
    if (z.getUint32(0, true) !== 0x06064b50) throw new Error('damaged zip');
    count = Number(z.getBigUint64(32, true)); cdSize = Number(z.getBigUint64(40, true)); cdOff = Number(z.getBigUint64(48, true));
  }
  if (cdOff + cdSize > n) throw new Error('damaged or incomplete zip');
  const cd = new DataView(await blob.slice(cdOff, cdOff + cdSize).arrayBuffer()); const entries = []; let p = 0;
  for (let i = 0; i < count && p + 46 <= cd.byteLength; i++) {
    if (cd.getUint32(p, true) !== 0x02014b50) break;
    const flags = cd.getUint16(p + 8, true), method = cd.getUint16(p + 10, true), crc = cd.getUint32(p + 16, true);
    let csize = cd.getUint32(p + 20, true), usize = cd.getUint32(p + 24, true), off = cd.getUint32(p + 42, true);
    const nl = cd.getUint16(p + 28, true), xl = cd.getUint16(p + 30, true), cl = cd.getUint16(p + 32, true);
    const nb = new Uint8Array(cd.buffer, cd.byteOffset + p + 46, nl);
    const name = flags & 0x800 ? td.decode(nb) : (() => { try { return new TextDecoder('utf-8', { fatal: true }).decode(nb); } catch { return String.fromCharCode(...nb); } })();
    if (csize === 0xFFFFFFFF || usize === 0xFFFFFFFF || off === 0xFFFFFFFF) {
      for (let q = p + 46 + nl, end = q + xl; q + 4 <= end;) { const id = cd.getUint16(q, true), len = cd.getUint16(q + 2, true);
        if (id === 1) { let r = q + 4; if (usize === 0xFFFFFFFF) { usize = Number(cd.getBigUint64(r, true)); r += 8; } if (csize === 0xFFFFFFFF) { csize = Number(cd.getBigUint64(r, true)); r += 8; } if (off === 0xFFFFFFFF) off = Number(cd.getBigUint64(r, true)); }
        q += 4 + len; }
    }
    const dd = cd.getUint16(p + 14, true), dt = cd.getUint16(p + 12, true), wt = dd ? Date.UTC(1980 + (dd >> 9), ((dd >> 5) & 15) - 1, dd & 31, dt >> 11, (dt >> 5) & 63, (dt & 31) * 2) / 1000 : null;
    entries.push({ name, method, crc, csize, usize, off, flags, wt }); p += 46 + nl + xl + cl;
  }
  return { blob, entries };
}
async function dataStart(z, e) { const h = new DataView(await z.blob.slice(e.off, e.off + 30).arrayBuffer()); if (h.getUint32(0, true) !== 0x04034b50) throw new Error('damaged zip'); return e.off + 30 + h.getUint16(26, true) + h.getUint16(28, true); }
async function zipBlob(z, e, type = '') {
  if (e.flags & 1) throw new Error('the zip is password-protected');
  const s = await dataStart(z, e), raw = z.blob.slice(s, s + e.csize);
  if (e.method === 0) return raw.slice(0, raw.size, type);
  if (e.method === 8) { const b = await new Response(raw.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob(); return b.slice(0, b.size, type); }
  throw new Error('unsupported zip compression');
}
const zipBytes = async (z, e) => new Uint8Array(await (await zipBlob(z, e)).arrayBuffer());
// what the vault reads a zip entry from: a slice when stored, a stream of pieces when compressed
async function zipSource(z, e) {
  if (e.flags & 1) throw new Error('the zip is password-protected');
  const s = await dataStart(z, e), raw = z.blob.slice(s, s + e.csize);
  if (e.method === 0) return raw;
  if (e.method !== 8) throw new Error('unsupported zip compression');
  const rd = raw.stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
  return { [Symbol.asyncIterator]() { return { next: () => rd.read().then(r => ({ done: r.done, value: r.value })), return: () => { rd.cancel().catch(() => {}); return Promise.resolve({ done: true }); } }; } };
}

/* ---------- vault files from the older single-page version (PBKDF2, one zip) ---------- */
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const pipe = (u8, ts) => new Response(new Blob([u8]).stream().pipeThrough(ts)).arrayBuffer().then(b => new Uint8Array(b));
const gunz = u8 => pipe(u8, new DecompressionStream('gzip'));
async function isLegacyVault(blob) { try { const z = await zipOpen(blob); return z.entries.some(e => e.name === 'chat-vault.json') && z.entries.some(e => e.name === 'data.bin'); } catch { return false; } }
async function legacyOpen(blob, pass) {
  const z = await zipOpen(blob), map = new Map(z.entries.map(e => [e.name, e])), he = map.get('chat-vault.json');
  if (!he || !map.get('data.bin')) throw new Error('This zip is not a Chat Vault file.');
  const h = JSON.parse(td.decode(await zipBytes(z, he)));
  if (h.app !== 'chat-vault' || !h.kdf || !h.kdf.salt) throw new Error('This zip is not a Chat Vault file.');
  const base = await crypto.subtle.importKey('raw', te.encode(Vault.cleanPass(pass)), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unb64(h.kdf.salt), iterations: h.kdf.iter || 600000 }, base, 256));
  const key = await crypto.subtle.importKey('raw', bits, 'AES-GCM', false, ['decrypt']); bits.fill(0);
  const dec = async u8 => new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u8.subarray(0, 12) }, key, u8.subarray(12)));
  let st; try { st = JSON.parse(td.decode(await gunz(await dec(await zipBytes(z, map.get('data.bin')))))); } catch { throw new Error('That passphrase does not open this vault file.'); }
  return { st, file: async id => { const e = map.get('m/' + id); return e ? new Blob([await dec(await zipBytes(z, e))]) : null; } };
}

/* ---------- saving: only what changed is written ---------- */
let saveT = 0, saveP = null;
const NOU = (k, v) => k[0] === '_' ? undefined : v;
function markDirty(c) { if (c) F.dirty.add(c.id); F.state = true; S.settings.mod = Date.now(); schedule(); }
function markMeta() { F.meta = true; F.state = true; S.settings.mod = Date.now(); schedule(); }
function schedule() { clearTimeout(saveT); if (K) saveT = setTimeout(() => persist().catch(e => toast('Could not save: ' + e.message)), 700); }
async function persist() {
  if (!K) return;
  while (saveP) await saveP.catch(() => {});
  clearTimeout(saveT);
  const dirty = [...F.dirty], meta = F.meta; F.dirty.clear(); F.meta = false; F.state = false;
  const map = { state: { v: 2, settings: S.settings, order: S.chats.map(c => c.id) } };
  for (const id of dirty) map['c:' + id] = S.chats.find(x => x.id === id) || null;
  if (meta) map.mm = S.media;
  saveP = Vault.putRecs(map, NOU);
  try { await saveP; } catch (e) { for (const id of dirty) F.dirty.add(id); if (meta) F.meta = true; F.state = true; throw e; } finally { saveP = null; }
}
async function loadAll(onStep) {
  const st = await Vault.getRec('state'); S = blank();
  if (st && st.settings) S.settings = { ...S.settings, ...st.settings };
  const chats = new Map(), names = (await Vault.recNames()).filter(n => n.startsWith('c:'));
  let i = 0; for (const n of names) { const c = await Vault.getRec(n); if (c && c.id && Array.isArray(c.msgs)) chats.set(c.id, c); if (onStep && ++i % 10 === 0) onStep(i / names.length); }
  const order = (st && st.order) || [];
  S.chats = order.filter(id => chats.has(id)).map(id => chats.get(id));
  for (const [id, c] of chats) if (!order.includes(id)) S.chats.push(c);
  S.media = (await Vault.getRec('mm')) || {};
  await Vault.sweep(new Set(Object.keys(S.media))).catch(() => 0);
  rebuildPool();
}

/* ---------- parsing exports ---------- */
const KIND = { album: 'Album', location: 'Location', image: 'Photo', video: 'Video', audio: 'Audio', sticker: 'Sticker', gif: 'GIF', doc: 'Document', contact: 'Contact card', media: 'Media' };
const EXTK = { jpg: 'image', jpeg: 'image', png: 'image', webp: 'image', heic: 'image', heif: 'image', avif: 'image', bmp: 'image', gif: 'gif', mp4: 'video', '3gp': 'video', mov: 'video', mkv: 'video', webm: 'video', m4v: 'video', avi: 'video', opus: 'audio', ogg: 'audio', oga: 'audio', m4a: 'audio', mp3: 'audio', aac: 'audio', amr: 'audio', wav: 'audio', flac: 'audio', vcf: 'contact' };
const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', heic: 'image/heic', mp4: 'video/mp4', '3gp': 'video/3gpp', mov: 'video/quicktime', webm: 'video/webm', mkv: 'video/x-matroska', opus: 'audio/ogg', ogg: 'audio/ogg', m4a: 'audio/mp4', mp3: 'audio/mpeg', aac: 'audio/aac', amr: 'audio/amr', wav: 'audio/wav', flac: 'audio/flac', oga: 'audio/ogg', heif: 'image/heif', avif: 'image/avif', bmp: 'image/bmp', m4v: 'video/mp4', avi: 'video/x-msvideo', pdf: 'application/pdf', vcf: 'text/vcard', txt: 'text/plain', csv: 'text/csv', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', zip: 'application/zip', was: 'application/zip', apk: 'application/vnd.android.package-archive', epub: 'application/epub+zip' };
const MEDIA_RX = /\.(jpe?g|png|webp|gif|heic|heif|avif|bmp|mp4|3gp|mov|mkv|webm|m4v|avi|opus|ogg|oga|m4a|mp3|aac|amr|wav|flac|pdf|docx?|xlsx?|pptx?|odt|ods|odp|csv|rtf|epub|vcf|apk|rar|7z|was)$/i;
const ext = n => (String(n).split('.').pop() || '').toLowerCase();
const kindOf = n => /^stk-/i.test(n) && ext(n) === 'webp' ? 'sticker' : (EXTK[ext(n)] || 'doc');
const mimeOf = n => MIME[ext(n)] || 'application/octet-stream';
function kindWord(w) { w = w.toLowerCase(); if (/album/.test(w)) return 'album'; if (/location/.test(w)) return 'location'; if (/image|photo/.test(w)) return 'image'; if (/video/.test(w)) return 'video'; if (/audio|voice/.test(w)) return 'audio'; if (/sticker/.test(w)) return 'sticker'; if (/gif/.test(w)) return 'gif'; if (/contact/.test(w)) return 'contact'; if (/doc|file/.test(w)) return 'doc'; return 'media'; }
function mediaOf(x) {
  const t = x.trim(); let r;
  const doc = (k, c) => { c = (c || '').trim(); if (k === 'doc' && c && !c.includes('\n') && c.length <= 120) return { k, n: c, c: '' }; return { k, c }; };
  if ((r = /^<(image|photo|video|audio|voice message|voice note|sticker|gif|document|contact card|video note|album message|album|location)(?:\s+omitted)?>(?:\s+([\s\S]*))?$/i.exec(t))) return doc(kindWord(r[1]), r[2]);
  if ((r = /^(image|photo|video|audio|voice message|voice note|sticker|gif|document|contact card|video note)\s+omitted$/i.exec(t))) return { k: kindWord(r[1]) };
  if (/^<media omitted>$/i.test(t)) return { k: 'media' };
  if ((r = /^<attached:\s*([^>]+?)\s*>\s*([\s\S]*)$/i.exec(t))) return { k: kindOf(r[1]), n: r[1], c: r[2] };
  if ((r = /^([^\n<>]+?\.[A-Za-z0-9]{2,5})\s+\(file attached\)\s*([\s\S]*)$/i.exec(t))) return { k: kindOf(r[1]), n: r[1].trim(), c: r[2] };
  if ((r = /^([^\n]+?)\s*(?:•[^\n]*)?\s+document omitted$/i.exec(t))) return { k: 'doc', n: r[1].trim() };
  if ((r = /^\[(photo|image|video|audio|voice message|voice note|sticker|gif|document|file|contact|album message|album|location)\](?:\s+([\s\S]*))?$/i.exec(t))) return doc(kindWord(r[1]), r[2]);
  return null;
}
const REPLY_RX = /^(?:[↪↳]\s*)?(?:replying to|in reply to|reply to|replied to)\s+(.+?):\s*(.*)$/i;
function decorate(m) {
  let x = String(m.x ?? '').replace(INVIS, '').replace(/\s+$/, '');
  if (m.s < 0) { m.x = x.trim().replace(/^[-–—]\s+/, '').replace(/^\[([^\[\]\n]+)\]$/, '$1'); return; }
  const FW = /^\[forwarded\]\s*/i; if (FW.test(x)) { x = x.replace(FW, ''); m.f = (m.f | 0) | 16; }
  if (/\s*<this message was edited>$/i.test(x)) { x = x.replace(/\s*<this message was edited>$/i, ''); m.f = (m.f | 0) | 2; }
  const L = x.split('\n'); let k = 0, qa = '', qx = [];
  const rp = REPLY_RX.exec(L[0] || '');
  if (rp) { qa = rp[1]; qx.push(rp[2]); k = 1; while (k < L.length && /^>/.test(L[k])) qx.push(L[k++].replace(/^>\s?/, '')); }
  else if (/^>/.test(L[0] || '')) {
    while (k < L.length && /^>/.test(L[k])) qx.push(L[k++].replace(/^>\s?/, ''));
    const uw = /^_([\s\S]*)_$/.exec(qx.join('\n').trim()); if (uw) qx = uw[1].split('\n');
    const am = /^\*{0,2}([^*:\n]{1,80}?):\*{0,2}\s+([\s\S]*)$/.exec(qx[0]); if (am) { qa = am[1]; qx[0] = am[2]; }
  }
  if (qx.length && k < L.length && L.slice(k).join('').trim()) {
    const qt = qx.join('\n').trim(), km = /^(image|photo|video|gif|audio|voice message|sticker|document|contact card|contact|location|album)(?::\s*([\s\S]*))?$/i.exec(qt);
    m.q = { a: qa.replace(/\*\*/g, '').trim(), x: km ? (km[2] || '').trim() : qt }; if (km) m.q.k = kindWord(km[1]);
    x = L.slice(k).join('\n').replace(/^\s+/, '');
    if (FW.test(x)) { x = x.replace(FW, ''); m.f = (m.f | 0) | 16; }
  }
  if (/^(?:this message was deleted|you deleted this message)\.?$/i.test(x.trim())) { m.f = (m.f | 0) | 1; x = ''; }
  else { const md = mediaOf(x); if (md) { m.f = (m.f | 0) | 8; m.k = md.k; if (md.n) m.n = md.n; x = (md.c || '').trim(); } }
  m.x = x;
}
const TS = /^\[?(\d{1,4})[\/.\-](\d{1,2})[\/.\-](\d{2,4}),?\s+(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?(?:\s*([AaPp])\.?\s?[Mm]\.?)?(?:\]\s?|\s[-–—]\s)([\s\S]*)$/;
function to24(h, ap) { if (!ap) return h; const pm = /p/i.test(ap); return h === 12 ? (pm ? 12 : 0) : (pm ? h + 12 : h); }
function toT(p, o) { const a = +p[1], b = +p[2], c = +p[3]; let y, mo, d; if (o === 'YMD') { y = a; mo = b; d = c; } else if (o === 'DMY') { d = a; mo = b; y = c; } else { mo = a; d = b; y = c; } if (y < 100) y += 2000; return Math.floor(Date.UTC(y, mo - 1, d, to24(+p[4], p[7]), +p[5], +(p[6] || 0)) / 1000); }
function dateOrder(ps, mp) {
  if (ps[0][1].length === 4) return 'YMD';
  let a12 = false, b12 = false; for (const p of ps) { if (+p[1] > 12) a12 = true; if (+p[2] > 12) b12 = true; }
  if (a12 !== b12) return (ORDER = a12 ? 'DMY' : 'MDY');
  if (mp && mp.days.size) { let dm = 0, md = 0; for (const p of ps) { const y = (+p[3] < 100 ? 2000 : 0) + +p[3]; if (mp.days.has(y * 10000 + +p[2] * 100 + +p[1])) dm++; if (mp.days.has(y * 10000 + +p[1] * 100 + +p[2])) md++; } if (dm !== md) return (ORDER = dm > md ? 'DMY' : 'MDY'); }
  return ORDER || 'MDY';
}
function fromRaw(items, pre) {
  const counts = new Map(); for (const it of items) if (it.who) counts.set(it.who, (counts.get(it.who) || 0) + 1);
  for (const it of items) if (it.who && counts.get(it.who) === 1 && it.who.length > 30 && !isMe(it.who)) { it.text = it.who + ': ' + it.text; it.who = null; }
  const senders = [], idx = new Map(), msgs = [];
  const sid = w => { const k = nn(w); if (!idx.has(k)) { idx.set(k, senders.length); senders.push(w.replace(INVIS, '').trim()); } return idx.get(k); };
  if (pre && pre.length && items.length) msgs.push({ t: items[0].t, s: -1, x: pre.join('\n') });
  for (const it of items) { const m = { t: it.t, s: it.who == null ? -1 : sid(it.who), x: it.text }; decorate(m); if (m.s < 0 && !m.x) continue; msgs.push(m); }
  return { senders, msgs };
}
function parseTxt(text, mp) {
  const raw = [], pre = [];
  for (const line of text.replace(/\r\n?/g, '\n').split('\n')) {
    const L = line.replace(INVIS, ''), m = TS.exec(L);
    if (m) raw.push({ p: m, b: [m[8]] }); else if (raw.length) raw[raw.length - 1].b.push(L); else if (L.trim()) pre.push(L.trim());
  }
  if (!raw.length) return null;
  const o = dateOrder(raw.map(r => r.p), mp);
  return fromRaw(raw.map(r => { const body = r.b.join('\n').replace(/\s+$/, ''), sm = /^([^:\n]{1,80}?):(?:\s|$)([\s\S]*)$/.exec(body); return { t: toT(r.p, o), who: sm ? sm[1].trim() : null, text: sm ? sm[2] : body }; }), pre);
}
const mon = s => ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(String(s).slice(0, 3).toLowerCase()) + 1;
function parseMd(text) {
  let title = null, y = 0, mo = 0, d = 0, cur = null, blank = 0; const msgs = [], days = new Set();
  for (const line of text.replace(/\r\n?/g, '\n').split('\n')) {
    const L = line.replace(INVIS, ''); let r;
    if (!title && !y && (r = /^#\s+(.+?)\s*$/.exec(L))) { title = r[1].replace(/^(?:whatsapp\s+chat\s+export|whatsapp\s+chat\s+with|chat\s+export)\s*[:\-–]?\s*/i, '').trim() || null; continue; }
    if ((r = /^##\s+(\d{1,2})\s+([A-Za-z]{3,})\.?,?\s+(\d{4})\s*$/.exec(L)) || (r = /^##\s+([A-Za-z]{3,})\.?\s+(\d{1,2}),?\s+(\d{4})\s*$/.exec(L))) {
      let dd = +r[1], mm = mon(r[2]); if (isNaN(dd)) { dd = +r[2]; mm = mon(r[1]); }
      if (mm) { d = dd; mo = mm; y = +r[3]; days.add(y * 10000 + mo * 100 + d); } cur = null; continue;
    }
    if (/^-{3,}\s*$/.test(L)) { cur = null; continue; }
    if (y && (r = /^\[(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?(?:\s*([AaPp])\.?\s?[Mm]\.?)?\]\s*([\s\S]*)$/.exec(L))) {
      const sm = /^\*\*(.+?):\*\*\s?([\s\S]*)$/.exec(r[5]);
      cur = { t: Math.floor(Date.UTC(y, mo - 1, d, to24(+r[1], r[4]), +r[2], +(r[3] || 0)) / 1000), who: sm ? sm[1].trim() : null, x: sm ? sm[2] : r[5].replace(/^_(.*)_$/, '$1') };
      msgs.push(cur); blank = 0; continue;
    }
    if (cur) { if (!L.trim()) { blank++; continue; } cur.x += (cur.x ? (blank ? '\n\n' : '\n') : '') + L; blank = 0; }
  }
  return { title, days, msgs };
}
function attachMdQuotes(P, mp) {
  const qs = [];
  for (const r of mp.msgs) { if (!/^>|^(?:[↪↳]\s*)?(?:replying to|in reply to|reply to|replied to)\s/im.test(r.x)) continue; const o = { s: 0, x: r.x }; decorate(o); if (o.q) qs.push({ t: r.t, who: r.who, o }); }
  if (!qs.length) return;
  const idx = new Map();
  P.msgs.forEach((m, i) => { if (m.s < 0) return; const k = Math.floor(m.t / 60) + '|' + nn(P.senders[m.s]); (idx.get(k) || idx.set(k, []).get(k)).push(i); });
  for (const z of qs) {
    const c = idx.get(Math.floor(z.t / 60) + '|' + nn(z.who || '')); if (!c) continue;
    const want = normText(z.o.x).slice(0, 40);
    let bi = c.find(i => !P.msgs[i].q && want && normText(P.msgs[i].x).includes(want)); if (bi == null) bi = c.find(i => !P.msgs[i].q); if (bi == null) continue;
    const m = P.msgs[bi]; m.q = z.o.q;
    if (normText(m.x).startsWith(normText(z.o.q.x)) && m.x.length > z.o.q.x.length) m.x = m.x.slice(z.o.q.x.length).replace(/^\s+/, '');
  }
}
function attachMdNames(P, mp) {
  const want = [];
  for (const r of mp.msgs) { if (!r.who) continue; const o = { s: 0, x: r.x }; decorate(o); if (o.f & 8 && o.n) want.push({ t: r.t, who: r.who, n: o.n, k: o.k }); }
  if (!want.length) return;
  const idx = new Map();
  P.msgs.forEach(m => { if (m.s < 0 || !(m.f & 8) || m.n) return; const k = Math.floor(m.t / 60) + '|' + nn(P.senders[m.s]); (idx.get(k) || idx.set(k, []).get(k)).push(m); });
  for (const w of want) { const a = idx.get(Math.floor(w.t / 60) + '|' + nn(w.who)); if (!a || !a.length) continue; const m = a.shift(); m.n = w.n; if (m.k === 'media') m.k = w.k; }
}
function buildChat(txt, md, title) {
  const mp = md ? parseMd(md) : null;
  let P = txt ? parseTxt(txt, mp) : null;
  if (!P && mp && mp.msgs.length) P = fromRaw(mp.msgs.map(m => ({ t: m.t, who: m.who, text: m.x })), []);
  if (!P || !P.msgs.length) return null;
  if (mp && txt) { attachMdQuotes(P, mp); attachMdNames(P, mp); }
  return { id: rid(), title: (mp && mp.title) || title || 'Untitled chat', senders: P.senders, msgs: P.msgs };
}
const cleanTitle = s => String(s).replace(/^whatsapp\s+chat\s*(?:with|-)\s*/i, '').replace(/\.(zip|txt|md)$/i, '').trim();

/* ---------- import ---------- */
async function collectDrop(dt) {
  const ents = [...(dt.items || [])].map(i => i.webkitGetAsEntry && i.webkitGetAsEntry()).filter(Boolean), flat = [...dt.files];
  if (!ents.length) return flat.map(f => ({ file: f, path: f.name }));
  const out = [];
  async function walk(en, path) {
    if (en.isFile) { const f = await new Promise((res, rej) => en.file(res, rej)); out.push({ file: f, path: path + f.name }); }
    else if (en.isDirectory) { const rd = en.createReader(); let b; do { b = await new Promise((res, rej) => rd.readEntries(res, rej)); for (const e of b) await walk(e, path + en.name + '/'); } while (b.length); }
  }
  for (const en of ents) await walk(en, '');
  return out;
}
// folders WhatsApp keeps on the phone; everything inside them is media, never a chat
const WADIR = /(^|\/)(?:whatsapp(?: business)? (?:images|video|audio|documents|animated gifs|stickers|voice notes|video notes|profile photos|sticker packs|backup excluded stickers|bug report attachments|ai media|wallpaper)|\.statuses)\//i;
const SKIP_DIR = /(^|\/)(\.thumbnails|\.thumbs|\.trash|\.shared|\.links|databases|backups)\//i;
const CATS = { image: 'Photos', video: 'Videos', gif: 'GIFs', sticker: 'Stickers', voice: 'Voice notes', audio: 'Audio', vnote: 'Video notes', doc: 'Documents', pack: 'Sticker packs', profile: 'Profile photos', status: 'Status', wall: 'Wallpapers', other: 'Other' };
function catOf(dir, name) {
  const d = dir.toLowerCase(), w = WAN.exec(name), k = kindOf(name);
  if (/\.statuses\//.test(d + '/')) return 'status';
  if (/profile photos/.test(d)) return 'profile';
  if (ext(name) === 'was') return 'pack';
  if (/sticker packs/.test(d)) return k === 'image' || k === 'sticker' ? 'sticker' : 'pack';
  if (/stickers/.test(d)) return 'sticker';
  if (/animated gifs/.test(d)) return 'gif';
  if (/voice notes/.test(d)) return 'voice';
  if (/video notes/.test(d)) return 'vnote';
  if (/wallpaper/.test(d)) return 'wall';
  if (/bug report/.test(d)) return 'other';
  if (w) return { IMG: 'image', VID: 'video', AUD: 'audio', PTT: 'voice', STK: 'sticker', DOC: 'doc' }[w[1].toUpperCase()];
  if (/whatsapp audio/.test(d)) return k === 'audio' ? 'audio' : 'doc';
  if (/whatsapp video/.test(d)) return k === 'video' ? 'video' : 'doc';
  if (/whatsapp images/.test(d)) return k === 'image' ? 'image' : 'doc';
  if (/whatsapp documents/.test(d)) return 'doc';
  return { image: 'image', video: 'video', gif: 'gif', audio: 'audio', sticker: 'sticker', contact: 'doc' }[k] || 'doc';
}
// the message kind a file from that folder can belong to
const CAT2KIND = { image: 'image', video: 'video', gif: 'gif', sticker: 'sticker', voice: 'audio', audio: 'audio', vnote: 'video', doc: 'doc', status: null, profile: null, pack: null, wall: null, other: null };
async function gather(list, rep) {
  const groups = new Map(), olds = [], baks = [];
  const G = dir => groups.get(dir) || groups.set(dir, { dir, txt: [], md: [], media: [] }).get(dir);
  const add = (dir, vf) => {
    const n = vf.name.toLowerCase(); if (n[0] === '.' || SKIP_DIR.test(dir + '/')) return; vf.dir = dir;
    if (WADIR.test(dir + '/')) { G(dir).media.push(vf); return; }
    if (n.endsWith('.txt')) G(dir).txt.push(vf); else if (n.endsWith('.md')) G(dir).md.push(vf); else if (MEDIA_RX.test(n) || /^(IMG|VID|AUD|PTT|STK|DOC)-\d{8}-WA/i.test(vf.name)) G(dir).media.push(vf);
  };
  async function addZip(blob, label, depth) {
    let z; try { z = await zipOpen(blob); } catch (e) { rep.skip.push([label + '.zip', 'not a readable zip file']); return; }
    if (z.entries.some(e => e.name === 'chat-vault.json')) { olds.push({ blob, label }); return; }
    let k = 0;
    for (const e of z.entries) {
      if (e.name.endsWith('/') || /(^|\/)(__MACOSX|\.DS_Store)/.test(e.name)) continue;
      const parts = e.name.split('/'), name = parts.pop(), dir = (label + '/' + parts.join('/')).replace(/\/+$/, '');
      if (/\.zip$/i.test(name) && depth < 3 && !WADIR.test(dir + '/') && e.usize < 2 * 1073741824) { try { await addZip(await zipBlob(z, e), label + '/' + name.replace(/\.zip$/i, ''), depth + 1); } catch (err) { rep.skip.push([name, err.message]); } continue; }
      add(dir, { name, size: e.usize, wt: e.wt, text: async () => td.decode(await zipBytes(z, e)), blob: () => zipBlob(z, e), source: () => zipSource(z, e) });
      if (++k % 500 === 0) { progress('Reading ' + label + '…', null); await sleep(0); }
    }
  }
  let i = 0;
  for (const x of list) {
    const f = x.file, n = f.name.toLowerCase(), parts = x.path.split('/'); parts.pop();
    const dir = '~/' + parts.join('/'), inWA = WADIR.test(dir + '/');
    if (n.endsWith('.cvb')) baks.push(f);
    else if (n.endsWith('.zip') && !inWA) await addZip(f, f.name.replace(/\.zip$/i, ''), 0);
    else add(dir, { name: f.name, size: f.size, wt: wall(f.lastModified), text: () => f.text(), blob: async () => f, source: async () => f });
    if (++i % 200 === 0) { progress('Reading files…', i / list.length); await sleep(0); }
  }
  const pool = []; for (const [k, g] of groups) if (!g.txt.length && !g.md.length) { pool.push(...g.media); groups.delete(k); }
  return { groups, olds, baks, pool };
}
const WAN = /^(IMG|VID|AUD|PTT|STK|DOC)-(\d{8})-WA(\d{1,6})/i;
const wall = ms => { if (!ms) return null; const d = new Date(ms); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds()) / 1000; };
const near = d => { const x = new Date(Date.UTC(Math.floor(d / 10000), Math.floor(d / 100) % 100 - 1, d % 100) + 864e5); return [d, x.getUTCFullYear() * 10000 + (x.getUTCMonth() + 1) * 100 + x.getUTCDate()]; };
const gap = (f, m) => f.ft == null ? 1e12 : Math.abs(f.ft - m.t);
const isVis = t => (/^image\//.test(t) && t !== 'image/heic' && t !== 'image/heif') || /^video\//.test(t);
const MAXF = 4 * 1073741824;
// POOL: files not linked to any message. Those already in the vault have an id; new ones from this import carry vf until stored.
const POOL = { files: [], byName: new Map(), byDay: new Map(), used: new Set(), seen: new Set() };
const nameKey = n => String(n).toLowerCase().replace(/\s*\(\d+\)(?=\.[^.]+$)/, '').trim();
const dayKind = k => ({ image: 'image', album: 'image', video: 'video', gif: 'gif', audio: 'audio', sticker: 'sticker' })[k] || null;
function poolAdd(f) {
  f.i = POOL.files.length; POOL.files.push(f);
  const nk = nameKey(f.name); (POOL.byName.get(nk) || POOL.byName.set(nk, []).get(nk)).push(f);
  const mk = CAT2KIND[f.cat];
  if (f.day && mk) { const k = (dayKind(mk) || mk) + '|' + f.day + '|' + (f.sent ? 1 : 0); (POOL.byDay.get(k) || POOL.byDay.set(k, []).get(k)).push(f); }
}
function linkedIds() { const s = new Set(); for (const c of S.chats) { for (const m of c.msgs) if (m.m) s.add(m.m); if (c.files) for (const id of c.files) s.add(id); } return s; }
function rebuildPool() {
  POOL.files = []; POOL.byName.clear(); POOL.byDay.clear(); POOL.used.clear(); POOL.seen.clear();
  const linked = linkedIds();
  for (const s of S.settings.gone || []) POOL.seen.add(s); // deleted on purpose: not added again
  for (const [id, x] of Object.entries(S.media)) {
    if (x.src) POOL.seen.add(x.src);
    if (linked.has(id) || x.bin) continue;
    poolAdd({ id, name: x.n, size: x.z, ft: x.ft ?? null, cat: x.cat || catOf('', x.n), day: x.day || 0, seq: x.seq || 0, sent: !!x.sent });
  }
  for (const a of POOL.byDay.values()) a.sort((x, y) => x.seq - y.seq);
}
function addPool(list, rep) {
  let n = 0;
  for (const v of list) {
    const key = v.name + '|' + (v.size || 0); if (POOL.seen.has(key)) { rep.dup++; continue; } POOL.seen.add(key);
    if (v.size > MAXF) { rep.big++; continue; }
    const w = WAN.exec(v.name); let ft = v.wt != null && isFinite(v.wt) ? v.wt : null;
    if (ft != null && w) { const fd = ymd(ft), nd = +w[2]; if (!near(nd).includes(fd)) ft = null; }
    poolAdd({ vf: v, name: v.name, size: v.size || 0, ft, cat: catOf(v.dir || '', v.name), day: w ? +w[2] : 0, seq: w ? +w[3] : 0, sent: /(^|\/)sent(\/|$)/i.test(v.dir || ''), priv: /(^|\/)private(\/|$)/i.test(v.dir || '') });
    n++;
  }
  for (const a of POOL.byDay.values()) a.sort((x, y) => x.seq - y.seq);
  return n;
}
function cands(c, m, wide) {
  if (!POOL.files.length || m.s < 0) return [];
  const free = f => !POOL.used.has(f.i);
  if (m.n && !wide) { const a = (POOL.byName.get(nameKey(m.n)) || []).filter(free); if (a.length) return a; }
  const d = ymd(m.t), me = isMe(c.senders[m.s]) ? 1 : 0, dk = dayKind(m.k), out = [];
  const kinds = dk ? [dk] : m.k === 'media' ? ['image', 'video', 'gif', 'audio', 'sticker'] : m.k === 'doc' ? ['doc'] : [];
  const days = wide ? [-3, -2, -1, 0, 1, 2, 3].map(o => ymd(m.t + o * 86400)) : near(d);
  for (const k of kinds) for (const dd of days) for (const s of [me, 1 - me]) for (const f of POOL.byDay.get(k + '|' + dd + '|' + s) || []) if (free(f)) out.push(f);
  if (wide && m.k === 'doc') for (const f of POOL.files) if (free(f) && f.cat === 'doc' && !f.day && f.ft != null && Math.abs(f.ft - m.t) < 3 * 86400) out.push(f);
  out.sort((a, b) => (a.sent === !!me ? 0 : 1) - (b.sent === !!me ? 0 : 1) || gap(a, m) - gap(b, m) || a.day - b.day || a.seq - b.seq);
  return out;
}

// ---------- putting files into the vault ----------
async function makeThumb(blob, type) {
  try {
    if (/^image\//.test(type) && !/heic|heif/.test(type)) {
      const bm = await createImageBitmap(blob); const s = Math.min(1, 360 / Math.max(bm.width, bm.height));
      const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(bm.width * s)); cv.height = Math.max(1, Math.round(bm.height * s));
      const g = cv.getContext('2d'); if (type === 'image/png' || type === 'image/webp') { g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); }
      g.drawImage(bm, 0, 0, cv.width, cv.height); bm.close();
      return await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.74));
    }
    if (/^video\//.test(type)) return await new Promise(res => {
      const u = URL.createObjectURL(blob), v = document.createElement('video'); let done = false;
      const end = r => { if (done) return; done = true; clearTimeout(tm); v.removeAttribute('src'); try { v.load(); } catch {} URL.revokeObjectURL(u); res(r); };
      const tm = setTimeout(() => end(null), 4000);
      v.muted = true; v.playsInline = true; v.preload = 'auto';
      v.onloadeddata = () => { try { v.currentTime = Math.min(0.4, (v.duration || 1) / 4); } catch { end(null); } };
      v.onseeked = () => { try { const s = Math.min(1, 360 / Math.max(v.videoWidth, v.videoHeight)); const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(v.videoWidth * s)); cv.height = Math.max(1, Math.round(v.videoHeight * s)); cv.getContext('2d').drawImage(v, 0, 0, cv.width, cv.height); cv.toBlob(b => end(b), 'image/jpeg', 0.7); } catch { end(null); } };
      v.onerror = () => end(null); v.src = u;
    });
  } catch { }
  return null;
}
// store one pool file in the vault and return its id
async function storeFile(f, cid) {
  if (f.id) return f.id;
  const v = f.vf, type = mimeOf(v.name), id = rid(), job = JOB;
  const src = await v.source();
  try { await Vault.putFile(id, src, f.size, b => { if (job) job.tick(b); }, job && job.ctl.signal); }
  catch (e) { await Vault.delFiles([[id, f.size]]).catch(() => {}); throw e; }
  const meta = { n: v.name, t: type, z: f.size, src: v.name + '|' + f.size, cat: f.cat }; if (f._h) meta.h = f._h; if (IMP) meta.imp = IMP.id;
  if (cid) meta.c = cid; if (f.ft != null) meta.ft = f.ft; if (f.day) { meta.day = f.day; meta.seq = f.seq; } if (f.sent) meta.sent = 1; if (f.priv) meta.priv = 1; if (f.own) meta.own = 1;
  if ((/^image\//.test(type) && f.size > 160 * 1024) || (/^video\//.test(type) && f.size < 1073741824)) {
    const b = src instanceof Blob ? src.slice(0, src.size, type) : (await v.blob()).slice(0, f.size, type), th = await makeThumb(b, type);
    if (th) { await Vault.putThumb(id, th); meta.th = 1; }
  }
  S.media[id] = meta; f.id = id; delete f.vf; markMeta();
  if (job) job.files++;
  return id;
}
async function attach(c, m, f, how, rep) {
  // a guessed link must not show the same picture a second time a few minutes away in the same chat
  // (a copy saved within a minute of its own message is a real second send and is kept)
  if ((how === 'date' || (how === 'time' && !(f.ft != null && Math.abs(f.ft - m.t) <= 60))) && await sameNearby(c, m, f).catch(() => false)) { POOL.used.add(f.i); if (rep) rep.same = (rep.same || 0) + 1; return false; }
  if (!f.id) { try { await storeFile(f, c.id); } catch (e) { if (e && e.name === 'AbortError') throw e; if (rep) rep.fail.push([f.name, e.message]); return false; } }
  else if (S.media[f.id]) S.media[f.id].c = c.id;
  m.m = f.id; delete m.o; delete m.b; delete m.xd; if (how === 'date' || how === 'time') m.d = 1; else if (how !== 'back') delete m.d; POOL.used.add(f.i);
  if (rep) { const k = { name: 'mName', time: 'mTime', date: 'mDate', back: 'mBack' }[how] || 'mPick'; rep[k] = (rep[k] || 0) + 1; }
  markDirty(c); markMeta();
  return true;
}
function detach(c, m) {
  const id = m.m; if (!id) return; delete m.m; delete m.d; markDirty(c);
  const x = S.media[id]; if (!x) return;
  const f = POOL.files.find(p => p.id === id); if (f) POOL.used.delete(f.i); else poolAdd({ id, name: x.n, size: x.z, ft: x.ft ?? null, cat: x.cat || catOf('', x.n), day: x.day || 0, seq: x.seq || 0, sent: !!x.sent });
}
async function linkMedia(rep) {
  if (!POOL.files.length) return;
  const pending = []; for (const c of S.chats) for (const m of c.msgs) if (m.f & 8 && !m.m && !m.b && !m.xd && m.s >= 0) pending.push([c, m]);
  const free = f => !POOL.used.has(f.i);
  let k = 0;
  // 0) a file removed earlier to save space goes back to the messages that showed it
  const back = new Map();
  for (const [c, m] of pending) {
    const key = m.o; if (!key) continue;
    if (back.has(key)) { m.m = back.get(key); delete m.o; markDirty(c); rep.mBack = (rep.mBack || 0) + 1; continue; }
    const [n, z] = splitSrc(key), a = (POOL.byName.get(nameKey(n)) || []).filter(f => free(f) && f.name === n && f.size === z);
    if (a.length && await attach(c, m, a[0], 'back', rep)) back.set(key, m.m);
  }
  // the others wait for their own file; no other file is guessed for them
  for (let j = pending.length - 1; j >= 0; j--) if (pending[j][1].o || pending[j][1].m) pending.splice(j, 1);
  // 1) the export names the file: take the copy saved closest to the message
  for (const [c, m] of pending) {
    if (m.n && !m.m) { const a = (POOL.byName.get(nameKey(m.n)) || []).filter(free); if (a.length) { a.sort((x, y) => gap(x, m) - gap(y, m)); await attach(c, m, a[0], 'name', rep); } }
    if (++k % 50 === 0) { JOB && JOB.say('Linking by file name…'); await sleep(0); }
  }
  // 2) the time the phone saved the file (kept by most copies), close to the message time
  const pairs = [];
  for (const [c, m] of pending) {
    if (m.m) continue; const dk = dayKind(m.k), ks = dk ? [dk] : m.k === 'media' ? ['image', 'video', 'gif', 'audio', 'sticker'] : m.k === 'doc' ? ['doc'] : null; if (!ks) continue;
    const me = isMe(c.senders[m.s]) ? 1 : 0;
    for (const kk of ks) for (const dd of near(ymd(m.t))) for (const f of POOL.byDay.get(kk + '|' + dd + '|' + me) || []) {
      if (f.ft == null || !free(f)) continue; const g = f.ft - m.t; if (g >= -300 && g <= 900) pairs.push([Math.abs(g), c, m, f]);
    }
  }
  pairs.sort((a, b) => a[0] - b[0] || a[2].t - b[2].t || a[3].seq - b[3].seq);
  for (const [, c, m, f] of pairs) { if (m.m || !free(f)) continue; await attach(c, m, f, 'time', rep); }
  // 3) files without a usable time: only when a day has exactly as many files as messages
  const groups = new Map();
  for (const [c, m] of pending) { if (m.m) continue; const dk = dayKind(m.k); if (!dk) continue; const key = dk + '|' + ymd(m.t) + '|' + (isMe(c.senders[m.s]) ? 1 : 0); (groups.get(key) || groups.set(key, []).get(key)).push([c, m]); }
  for (const [key, list] of groups) {
    const all = (POOL.byDay.get(key) || []).filter(free); if (!all.length || all.some(f => f.ft != null)) continue;
    if (all.length === list.length) { list.sort((a, b) => a[1].t - b[1].t); for (let j = 0; j < list.length; j++) await attach(list[j][0], list[j][1], all[j], 'date', rep); }
  }
  rep.pick = 0; for (const [c, m] of pending) if (!m.m && cands(c, m).length) rep.pick++;
}
async function buildGroup(g, rep, direct) {
  const last = g.dir.split('/').filter(Boolean).pop() || '', fallback = last === '~' ? '' : cleanTitle(last);
  const stem = n => n.replace(/\.(txt|md)$/i, '').toLowerCase();
  const txts = [], mds = [];
  for (const t of g.txt) { try { txts.push({ vf: t, text: await t.text() }); } catch (e) { rep.skip.push([t.name, e.message]); } }
  for (const m of g.md) { try { mds.push({ vf: m, text: await m.text() }); } catch (e) { rep.skip.push([m.name, e.message]); } }
  const pairs = [];
  if (txts.length <= 1 && mds.length <= 1) pairs.push({ t: txts[0], m: mds[0] });
  else { const mb = new Map(mds.map(m => [stem(m.vf.name), m])); for (const t of txts) { pairs.push({ t, m: mb.get(stem(t.vf.name)) }); mb.delete(stem(t.vf.name)); } for (const m of mb.values()) pairs.push({ m }); }
  const media = new Map(g.media.map(v => [v.name.toLowerCase(), v])), built = [];
  for (const p of pairs) {
    if (!p.t && !p.m) continue;
    const name = (p.t || p.m).vf.name, many = pairs.length > 1;
    const chat = buildChat(p.t && p.t.text, p.m && p.m.text, many ? cleanTitle(stem(name)) : (fallback || cleanTitle(stem(name))));
    if (!chat) { if (p.t && many) media.set(p.t.vf.name.toLowerCase(), p.t.vf); else rep.skip.push([name, 'no chat messages found in it']); continue; }
    built.push(chat);
  }
  // files that came inside the chat's own export are linked by name; the rest of them stay with that chat
  const used = new Set();
  for (const chat of built) for (const m of chat.msgs) { if (!m.n) continue; const key = m.n.toLowerCase(), v = media.get(key); if (v) { direct.push({ chat, m, v }); used.add(key); } }
  if (built.length === 1) for (const [k, v] of media) if (!used.has(k)) direct.push({ chat: built[0], v, extra: true });
  for (const chat of built) integrate(chat, rep);
}
function overlap(a, b) { const A = new Set(a.senders.map(nn)), B = b.senders.map(nn); if (!B.length || !A.size) return true; return B.filter(x => A.has(x)).length >= Math.ceil(Math.min(A.size, B.length) / 2); }
function integrate(chat, rep) {
  // the other person's export of a chat: kept apart until the merge dialog maps who is who
  if (rep.into) { chat.title = rep.into.title + ' · their export'; chat.theirs = 1; S.chats.push(chat); rep.theirs.push(chat); rep.chats++; rep.msgs += chat.msgs.length; markDirty(chat); return; }
  const hit = S.chats.find(c => nn(c.title) === nn(chat.title) && overlap(c, chat));
  if (hit) { rep.merged++; rep.added += mergeMsgs(hit, chat, m => chat.senders[m.s]); chat._into = hit; markDirty(hit); return; }
  if (S.chats.some(c => nn(c.title) === nn(chat.title))) chat.title += ' (2)';
  S.chats.push(chat); rep.chats++; rep.msgs += chat.msgs.length; markDirty(chat);
}
// the same message from two exports of one chat gets the same key
const msgKey = (t, n, m) => Math.floor(t / 60) + '|' + nn(n) + '|' + (m.f & 1 ? '#del' : m.f & 8 ? '#media' : normText(m.x));
function mergeMsgs(dst, src, nameOf) {
  const key = msgKey;
  const have = new Map(); for (const m of dst.msgs) { const k = key(m.t, sname(dst, m), m); (have.get(k) || have.set(k, []).get(k)).push(m); }
  // messages deleted from the vault stay deleted when the same export is added again
  for (const k of dst.gone || []) (have.get(k) || have.set(k, []).get(k)).push({ _gone: 1 });
  const idx = new Map(dst.senders.map((n, i) => [nn(n), i]));
  const sid = n => { const k = nn(n); if (!idx.has(k)) { idx.set(k, dst.senders.length); dst.senders.push(n); } return idx.get(k); };
  const add = [], E2E = /end-to-end encrypted/i, hasE2E = dst.msgs.some(m => m.s < 0 && E2E.test(m.x));
  for (const m of src.msgs) {
    if (m.s < 0 && hasE2E && E2E.test(m.x)) continue;
    const n = m.s < 0 ? '' : nameOf(m), h = have.get(key(m.t, n, m));
    if (h && h.length) { const ex = h.pop(); if (m.m && !ex.m) { ex.m = m.m; ex.n = m.n; ex.k = m.k; delete ex.o; } else if (m.n && !ex.n) { ex.n = m.n; if (ex.k === 'media') ex.k = m.k; } if (m.q && !ex.q) ex.q = m.q; if (m.f & 4) ex.f = (ex.f | 0) | 4; m._ex = ex; continue; }
    const c = { ...m, s: m.s < 0 ? -1 : sid(n) }; delete c._qi; delete c._ex; add.push(c); m._ex = c;
  }
  if (add.length) { dst.msgs = dst.msgs.concat(add).map((m, i) => [m, i]).sort((a, b) => a[0].t - b[0].t || a[1] - b[1]).map(a => a[0]); }
  for (const m of dst.msgs) delete m._qi; delete dst._lc;
  for (const id of Object.keys(S.media)) if (S.media[id].c === src.id) S.media[id].c = dst.id;
  if (src.files) dst.files = (dst.files || []).concat(src.files);
  return add.length;
}
const lastT = c => c.msgs.length ? c.msgs[c.msgs.length - 1].t : 0;
const sortChats = () => S.chats.sort((a, b) => (b.p || 0) - (a.p || 0) || lastT(b) - lastT(a));

// one import at a time; shows bytes, speed and a Stop button
function startJob(title) {
  const ctl = new AbortController(), t0 = Date.now();
  const job = { ctl, total: 0, done: 0, files: 0, title, line: '', tick(b) { this.done += b; this.draw(); }, say(l) { this.line = l; this.draw(); },
    draw() { const now = Date.now(); if (now - (this._d || 0) < 250) return; this._d = now; const f = this.total ? Math.min(1, this.done / this.total) : null, el = $('#jobL'); if (!el) return;
      $('#pgB').classList.toggle('ind', f == null); if (f != null) $('#pgB').style.width = Math.round(f * 100) + '%';
      const sp = this.done / Math.max(1, (now - t0) / 1000), left = this.total > this.done && sp > 0 ? (this.total - this.done) / sp : 0;
      el.textContent = this.line + (this.total ? ` ${gb(this.done)} of ${gb(this.total)}${left > 5 ? ' · about ' + dur(left) + ' left' : ''}` : ''); } };
  modal(`<div class="prog-dlg"><h2 id="pgT">${esc(title)}</h2><div class="prog"><i id="pgB" class="ind"></i></div><p class="muted" id="jobL"></p><p class="muted">Everything is processed and encrypted on this device. Keep this page open.</p><div class="acts"><button class="btn" id="jobStop">Stop</button></div></div>`, { close: false });
  $('#jobStop').onclick = () => { ctl.abort(); $('#jobStop').disabled = true; $('#jobStop').textContent = 'Stopping…'; };
  JOB = job; return job;
}
const gb = z => z >= 1073741824 ? (z / 1073741824).toFixed(2) + ' GB' : z >= 1048576 ? (z / 1048576).toFixed(0) + ' MB' : Math.max(1, Math.round(z / 1024)) + ' KB';
const dur = s => s >= 3600 ? Math.floor(s / 3600) + ' h ' + Math.round((s % 3600) / 60) + ' min' : s >= 90 ? Math.round(s / 60) + ' min' : Math.round(s) + ' s';

async function handleFiles(list, opt = {}) {
  if (!list.length) return;
  if (JOB) return toast('An import is already running.');
  if (REMOVING) return toast('Wait until the files are removed, then add them.');
  const into = opt.into ? S.chats.find(c => c.id === opt.into) : null;
  if (!K) { if (opt.into) return; heldFiles = list; const h = await Vault.head(); showGate(h ? 'unlock' : 'create'); $('#gSub').textContent = h ? `Unlock first. The ${nf(list.length)} file${list.length > 1 ? 's' : ''} you added will go into your vault.` : `Create your vault first. The ${nf(list.length)} file${list.length > 1 ? 's' : ''} you added will go into it.`; return; }
  const rep = { chats: 0, msgs: 0, merged: 0, added: 0, media: 0, skip: [], fail: [], pool: 0, dup: 0, mName: 0, mTime: 0, mDate: 0, mPick: 0, pick: 0, big: 0, stored: 0, bytes: 0, stopped: false, into, theirs: [] };
  if (opt.into && !into) return;
  progress('Reading files…', 0);
  let g; try { g = await gather(list, rep); } catch (e) { closeModal(); return toast('Could not read the files: ' + e.message); }
  if (g.baks.length) { closeModal(); return restoreDlg(g.baks); }
  if (g.olds.length && !g.groups.size && !g.pool.length) { closeModal(); return legacyDlg(g.olds[0]); }
  for (const v of g.olds) rep.skip.push([v.label + '.zip', 'old vault files are added on their own: drop just that file']);
  const groups = [...g.groups.values()], direct = []; let i = 0;
  for (const gr of groups) { progress('Building chats…', i / groups.length); try { await buildGroup(gr, rep, direct); } catch (e) { rep.skip.push([gr.dir.replace(/^~\/?/, '') || 'files', e.message]); } if (++i % 3 === 0) await sleep(0); }
  // new files only: the same name and size already in the vault are skipped
  const fresh = direct.filter(d => !POOL.seen.has(d.v.name + '|' + (d.v.size || 0)));
  rep.pool = addPool(g.pool, rep);
  const newBytes = POOL.files.filter(f => f.vf).reduce((a, f) => a + f.size, 0) + fresh.reduce((a, d) => a + (d.v.size || 0), 0);
  closeModal();
  let keepAll = S.settings.keepAll !== false;
  if (newBytes > 300 * 1048576 || rep.pool > 500) {
    const u = await Vault.usage(), free = u.quota ? u.quota - u.used : 0;
    const choice = await choose({ title: 'Add these files to your vault?', body: `<p>${nf(rep.pool + fresh.length)} new files, ${gb(newBytes)}. ${free ? `This browser can still store about ${gb(free)} here.` : ''}</p><p>Keeping every file lets you browse all of them and link the rest to messages later. Only matching files keeps the vault smaller.</p>${free && free < newBytes * 1.05 ? '<p class="err">There may not be enough space for all of them.</p>' : ''}`, options: [['all', 'Keep every file', true], ['linked', 'Only files that match a message'], ['cancel', 'Cancel']] });
    if (!choice || choice === 'cancel') { for (const f of POOL.files.filter(f => f.vf)) POOL.used.add(f.i); rebuildPool(); return; }
    keepAll = choice === 'all';
  }
  const job = startJob('Adding to your vault'); job.total = keepAll ? newBytes : 0;
  IMP = { id: rid(), at: Date.now(), what: impLabel(list) };
  try {
    // files inside a chat's own export
    let k = 0;
    for (const d of direct) {
      if (d.m && d.m._ex && d.m._ex._gone) continue; // its message was deleted from the vault
      const key = d.v.name + '|' + (d.v.size || 0), into = d.chat._into || d.chat;
      if ((S.settings.gone || []).includes(key)) continue; // a file deleted from the vault
      let id = null;
      if (POOL.seen.has(key) && !fresh.includes(d)) { const ex = POOL.files.find(f => f.id && S.media[f.id] && S.media[f.id].src === key && !POOL.used.has(f.i)); if (ex) { POOL.used.add(ex.i); id = ex.id; } else id = Object.keys(S.media).find(x => S.media[x].src === key) || null; }
      if (id && S.media[id] && S.media[id].bin) continue; // in the Bin
      if (d.m && ((d.m._ex || d.m).xd || (d.m._ex || d.m).b)) continue; // its file is in the Bin or was deleted
      if (!id) { job.say('Storing chat files…'); id = await storeFile({ vf: d.v, name: d.v.name, size: d.v.size || 0, ft: null, cat: catOf(d.v.dir || '', d.v.name), own: true }, into.id); POOL.seen.add(key); rep.media++; }
      if (d.extra) { into.files = into.files || []; if (!into.files.includes(id)) into.files.push(id); markDirty(into); }
      else { const target = d.m._ex || d.m; target.m = id; delete target.o; markDirty(into); }
      if (++k % 100 === 0) await checkpoint();
    }
    if (POOL.files.length && S.chats.length) { job.say('Linking media to messages…'); await linkMedia(rep); }
    if (keepAll) {
      let n = 0; const bySize = sizeIndex();
      for (const f of POOL.files) {
        if (!f.vf || POOL.used.has(f.i)) continue;
        job.say(`Storing ${CATS[f.cat] ? CATS[f.cat].toLowerCase() : 'files'}…`);
        // the same content under another name is not stored a second time
        if (await storedCopy(f, bySize).catch(() => null)) { rep.same = (rep.same || 0) + 1; job.tick(f.size); POOL.used.add(f.i); continue; }
        try { await storeFile(f); rep.stored++; (bySize.get(f.size) || bySize.set(f.size, []).get(f.size)).push(f.id); } catch (e) { if (e && e.name === 'AbortError') throw e; rep.fail.push([f.name, e.message]); }
        if (++n % 150 === 0) await checkpoint();
      }
    }
  } catch (e) {
    if (e && e.name === 'AbortError') rep.stopped = true; else rep.fail.push(['import', e.message]);
  }
  // files from this import that were not stored are forgotten again
  POOL.files.forEach(f => { if (f.vf) { POOL.seen.delete(f.vf.name + '|' + (f.vf.size || 0)); } });
  impDone();
  try { await checkpoint(); } catch (e) { rep.fail.push(['saving', e.message]); }
  rebuildPool();
  rep.bytes = job.done; JOB = null; closeModal();
  sortChats(); if (UI.chat && !S.chats.includes(UI.chat)) UI.chat = null; renderList(); if (UI.chat) renderMsgs(); else showEmpty(); banner();
  if (into && rep.theirs.length && S.chats.includes(into) && !rep.stopped) return mergeDlg(rep.theirs[0], into);
  if (into && !rep.theirs.length) rep.skip.push(['their export', 'no chat was found in the files you chose']);
  showReport(rep);
}
async function checkpoint() { F.state = true; await persist(); }
// each import is remembered (when, and which folders or files were chosen) so its files can be removed together later
let IMP = null;
function impLabel(list) {
  const top = [...new Set(list.map(x => { const p = String(x.path || '').split('/').filter(Boolean); return p.length > 1 ? p[0] + ' (folder)' : (x.file && x.file.name) || p[0] || 'files'; }))].sort();
  return top.slice(0, 2).join(', ') + (top.length > 2 ? ` and ${nf(top.length - 2)} more` : '');
}
function impDone() {
  const r = IMP; IMP = null; if (!r || !Object.values(S.media).some(x => x.imp === r.id)) return;
  (S.settings.imps || (S.settings.imps = [])).push(r); F.state = true;
}
function showReport(r) {
  const parts = [];
  if (r.chats) parts.push(`<li><b>${nf(r.chats)}</b> new chat${r.chats > 1 ? 's' : ''} · ${nf(r.msgs)} messages</li>`);
  if (r.merged) parts.push(`<li><b>${nf(r.merged)}</b> already here · ${nf(r.added)} new messages added, duplicates skipped</li>`);
  if (r.media) parts.push(`<li><b>${nf(r.media)}</b> files from inside the chat exports</li>`);
  if (r.pool) parts.push(`<li><b>${nf(r.pool)}</b> new files found in your media folders${r.dup ? ` · ${nf(r.dup)} were already in the vault` : ''}</li>`);
  else if (r.dup) parts.push(`<li>${nf(r.dup)} files from your media folders were already in the vault</li>`);
  const ln = r.mName + r.mTime + r.mDate;
  if (ln) parts.push(`<li><b>${nf(ln)}</b> linked to their messages · ${nf(r.mName)} by file name, ${nf(r.mTime)} by the time the phone saved them${r.mDate ? `, ${nf(r.mDate)} by day` : ''}</li>`);
  if (r.mBack) parts.push(`<li><b>${nf(r.mBack)}</b> file${r.mBack > 1 ? 's' : ''} removed earlier to save space ${r.mBack > 1 ? 'are' : 'is'} back in ${r.mBack > 1 ? 'their messages' : 'its message'}</li>`);
  if (r.stored) parts.push(`<li><b>${nf(r.stored)}</b> more files kept in the vault. Find them in All media, under “Not linked”.</li>`);
  if (r.pick) parts.push(`<li><b>${nf(r.pick)}</b> messages have possible files that could not be told apart. Tap “Choose a file” on them.</li>`);
  if (r.same) parts.push(`<li>${r.same === 1 ? 'One file was a copy' : nf(r.same) + ' files were copies'} of a file already in the vault, so ${r.same === 1 ? 'it was' : 'they were'} not stored or linked twice</li>`);
  if (r.big) parts.push(`<li>${nf(r.big)} files over 4 GB were left out</li>`);
  if (r.bytes) parts.push(`<li>${gb(r.bytes)} encrypted and saved</li>`);
  if (r.stopped) parts.push('<li><b>Stopped.</b> Everything up to that point is saved. Add the same files again to continue; files already in the vault are skipped.</li>');
  const sk = r.skip.length ? `<h3>Skipped ${r.skip.length}</h3><ul class="rep">${r.skip.slice(0, 30).map(([n, w]) => `<li>${esc(n)}: ${esc(w)}</li>`).join('')}${r.skip.length > 30 ? `<li>and ${r.skip.length - 30} more</li>` : ''}</ul>` : '';
  const fl = r.fail.length ? `<h3>Could not be added: ${r.fail.length}</h3><ul class="rep">${r.fail.slice(0, 20).map(([n, w]) => `<li>${esc(n)}: ${esc(w)}</li>`).join('')}</ul>` : '';
  const ok = r.chats || r.merged || ln || r.mBack || r.pool || r.stored || r.media;
  const me = guessMe();
  const d = modal(`<h2>${ok ? (r.stopped ? 'Import stopped' : 'Import finished') : 'Nothing new was added'}</h2>${parts.length ? `<ul class="rep">${parts.join('')}</ul>` : ''}${sk}${fl}${me ? `<div class="ban"><span>Is <b>${esc(me)}</b> you? It appears in almost every chat.</span><button class="btn sm pri" id="meYes">Yes, that's me</button></div>` : ''}<div class="acts"><button class="btn pri" data-x>OK</button></div>`);
  d.querySelector('[data-x]').onclick = closeModal;
  const y = d.querySelector('#meYes'); if (y) y.onclick = () => { S.settings.me = [...new Set([...S.settings.me, me])]; for (const c of S.chats) for (const m of c.msgs) delete m._qi; markDirty(); renderList(); if (UI.chat) { renderHead(); keepScroll(renderMsgs); } y.closest('.ban').remove(); toast('Messages from ' + me + ' now show as yours.'); };
}
// the name that shows up in nearly every chat is almost always the owner of the exports
function guessMe() {
  if (S.chats.length < 3 || S.settings.me.some(n => nn(n) !== 'you' && S.chats.some(c => c.senders.some(s => nn(s) === nn(n))))) return null;
  const cnt = new Map(); for (const c of S.chats) for (const s of new Set(c.senders.map(nn))) if (s && s !== 'you') cnt.set(s, (cnt.get(s) || 0) + 1);
  const best = [...cnt].sort((a, b) => b[1] - a[1])[0]; if (!best || best[1] < Math.max(3, S.chats.length * 0.6)) return null;
  for (const c of S.chats) { const n = c.senders.find(s => nn(s) === best[0]); if (n) return n; }
  return null;
}

/* ---------- media ---------- */
// Decrypted files live as object URLs for a while. Past a size limit the oldest are let go.
const URL_CAP = 384 * 1048576, THUMB_CAP = 1200, PENDING = new Map();
let urlBytes = 0;
async function mediaBlob(id) { const x = S.media[id]; if (!x || !K) return null; return Vault.getFile(id, x.z, x.t); }
function touchMap(map, id) { const v = map.get(id); map.delete(id); map.set(id, v); return v; }
function mediaURL(id) {
  if (URLS.has(id)) return Promise.resolve(touchMap(URLS, id).u);
  const key = 'f' + id; if (PENDING.has(key)) return PENDING.get(key);
  const p = (async () => {
    const b = await mediaBlob(id); if (!b || !K) return null;
    const u = URL.createObjectURL(b); URLS.set(id, { u, z: b.size }); urlBytes += b.size;
    const cur = LB && LB.list[LB.k] && LB.list[LB.k][0];
    for (const [k, v] of URLS) { if (urlBytes <= URL_CAP) break; if (k === id || k === cur) continue; URL.revokeObjectURL(v.u); urlBytes -= v.z; URLS.delete(k); }
    return u;
  })().finally(() => PENDING.delete(key));
  PENDING.set(key, p); return p;
}
// small preview: the stored thumbnail, or the image itself when it is small
function thumbURL(id) {
  const x = S.media[id]; if (!x) return Promise.resolve(null);
  if (!x.th) return /^image\//.test(x.t) && !/heic|heif/.test(x.t) ? mediaURL(id) : Promise.resolve(null);
  if (THUMBS.has(id)) return Promise.resolve(touchMap(THUMBS, id));
  const key = 't' + id; if (PENDING.has(key)) return PENDING.get(key);
  const p = (async () => {
    const b = await Vault.getThumb(id); if (!b || !K) return null;
    const u = URL.createObjectURL(b); THUMBS.set(id, u);
    while (THUMBS.size > THUMB_CAP) { const [k, v] = THUMBS.entries().next().value; URL.revokeObjectURL(v); THUMBS.delete(k); }
    return u;
  })().finally(() => PENDING.delete(key));
  PENDING.set(key, p); return p;
}
function dropURLs() { for (const v of URLS.values()) URL.revokeObjectURL(v.u); for (const u of THUMBS.values()) URL.revokeObjectURL(u); URLS.clear(); THUMBS.clear(); urlBytes = 0; }
// elements load their file only when they come near the screen
const LZ = new Map();
function lazy(root, key) {
  if (!root) return; if (LZ.has(key)) LZ.get(key).disconnect();
  const load = el => {
    const th = el.dataset.th, src = el.dataset.src; el.removeAttribute('data-th'); el.removeAttribute('data-src');
    if (th) thumbURL(th).then(u => { if (u) { el.src = u; el.closest('.mimg,.tile,.pk') && el.closest('.mimg,.tile,.pk').classList.add('ld'); } }).catch(() => {});
    if (src) mediaURL(src).then(u => { if (u) el.src = u; }).catch(() => {});
  };
  const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); load(e.target); } }, { root: root.scrollHeight > root.clientHeight + 4 ? root : null, rootMargin: '700px 0px' });
  LZ.set(key, io); for (const el of root.querySelectorAll('[data-th],[data-src]')) io.observe(el);
}
const hydrate = root => lazy(root, root.id || 'x');
const kIcon = k => ({ image: 'image', album: 'image', sticker: 'image', gif: 'video', video: 'video', audio: 'mic', voice: 'mic', vnote: 'video', status: 'image', profile: 'image', wall: 'image', pack: 'image' })[k] || 'file';
const playIc = () => `<span class="tv">${ic('video')}</span>`;
function mediaHTML(m, c, i) {
  const meta = m.m && S.media[m.m], label = KIND[m.k] || 'Media';
  if (meta) {
    const t = meta.t;
    if (/^image\//.test(t) && !/heic|heif/.test(t)) return `<button class="mimg${m.k === 'sticker' ? ' stkimg' : ''}" data-view="${m.m}" aria-label="Open photo"><img alt="" data-th="${m.m}"></button>`;
    if (/^video\//.test(t)) return m.k === 'gif' && meta.z < 24 * 1048576 ? `<div class="gifw"><video class="mvid" autoplay loop muted playsinline data-src="${m.m}"></video><span class="gifb">GIF</span></div>` : `<button class="mimg mv" data-view="${m.m}" aria-label="Play video"><img alt="" data-th="${m.m}">${playIc()}<span class="vz">${size(meta.z)}</span></button>`;
    if (/^audio\//.test(t)) return `<div class="aud">${ic('mic')}<audio class="maud" controls preload="none" data-src="${m.m}"></audio></div>`;
    return `<div class="mchip">${ic('file')}<span><b>${esc(meta.n)}</b><small>${esc(ext(meta.n).toUpperCase() || label)} · ${size(meta.z)}</small></span>${canView(meta) ? `<button class="btn sm" data-doc="${m.m}">Open</button>` : `<button class="btn sm" data-open="${m.m}">Save</button>`}</div>`;
  }
  if (m.b && S.media[m.b]) return `<div class="mchip off">${ic('trash')}<span><b>${esc(label)} deleted</b><small>${esc(S.media[m.b].n)} · in the Bin</small></span><button class="btn sm" data-unbin="${m.b}">Restore</button></div>`;
  if (m.xd) return `<div class="mchip off">${ic('trash')}<span><b>${esc(label)} deleted</b><small>Deleted from this vault</small></span></div>`;
  if (m.o) { const [on, oz] = splitSrc(m.o); return `<div class="mchip off">${ic(kIcon(m.k))}<span><b>${esc(on)}</b><small>${esc(label)} · ${size(oz)} · removed from this vault to save space. Adding the same file again brings it back here.</small></span></div>`; }
  const n = c && POOL.files.length ? cands(c, m).length : 0;
  const btn = c && i != null && POOL.files.length ? `<button class="rm" data-pick="${i}">${n ? `Choose from ${nf(n)} possible file${n > 1 ? 's' : ''}` : 'Choose a file'}</button>` : '';
  return `<div class="mchip">${ic(kIcon(m.k))}<span><b>${esc(m.n || label)}</b><small>${m.n ? esc(label) + ' · ' : ''}${POOL.files.length ? 'not linked to a file yet' : 'not included in the export'}</small>${btn}</span></div>`;
}
let LB = null;
function viewMedia(id, scope) {
  let list = [];
  if (scope === 'gal') list = GAL.vis.slice();
  else { const c = scope ? S.chats.find(x => x.id === scope) : UI.chat; if (c) c.msgs.forEach((m, i) => { const meta = m.m && S.media[m.m]; if (meta && isVis(meta.t)) list.push([m.m, i, c]); }); }
  let k = list.findIndex(x => x[0] === id); if (k < 0) { list = [[id, -1, null]]; k = 0; }
  LB = { list, k }; drawLB();
}
async function drawLB() {
  if (!LB) return; const [id, i, lc] = LB.list[LB.k], meta = S.media[id]; if (!meta) return;
  const big = meta.z > 40 * 1048576, want = LB.k;
  if (big) { const d = modal(`<div class="lbh"><span class="grow"><b>Opening ${esc(meta.n)}</b><small>${size(meta.z)} · decrypting</small></span><button class="ib" data-lb="x" aria-label="Close">${ic('close')}</button></div><div class="lb"><div class="prog"><i class="ind"></i></div></div>`, { wide: true }); d.classList.add('lbd'); d.onclick = e => { if (e.target.closest('[data-lb=x]')) closeModal(); }; }
  let u; try { u = await mediaURL(id); } catch (e) { if (LB) { closeModal(); toast('Could not open the file: ' + e.message); } return; }
  if (!u || !LB || LB.k !== want) return;
  const c = lc, m = i >= 0 && c ? c.msgs[i] : null, who = m ? (isMe(sname(c, m)) ? 'You' : sname(c, m)) : meta.n, many = LB.list.length > 1;
  const when = m ? longDate(m.t) + ', ' + hm(m.t) : meta.ft != null ? 'Saved ' + longDate(meta.ft) + ', ' + hm(meta.ft) : '';
  const body = /^video\//.test(meta.t) ? `<video src="${esc(u)}" controls autoplay playsinline></video>` : `<img alt="" src="${esc(u)}">`;
  const d = modal(`<div class="lbh"><span class="grow"><b>${esc(who)}</b><small>${c && c !== UI.chat ? esc(c.title) + ' · ' : !m ? (CATS[meta.cat] ? CATS[meta.cat] + ' · ' : '') + 'not linked · ' : ''}${when ? esc(when) + ' · ' : ''}${LB.k + 1} of ${nf(LB.list.length)}</small></span>${m ? '<button class="btn sm" data-lb="go">Show in chat</button>' : ''}<button class="btn sm" data-lb="save">Save</button><button class="ib" data-lb="del" title="Delete from vault" aria-label="Delete from vault">${ic('trash')}</button><button class="ib" data-lb="x" aria-label="Close">${ic('close')}</button></div>
    <div class="lb">${many ? `<button class="ib lbn p" data-lb="prev" aria-label="Previous">${ic('back')}</button>` : ''}${body}${many ? `<button class="ib lbn n" data-lb="next" aria-label="Next">${ic('back', 'rev')}</button>` : ''}</div>${m && m.x ? `<p class="lbc">${fmt(m.x)}</p>` : ''}`, { wide: true });
  d.classList.add('lbd');
  d.onclick = e => { const b = e.target.closest('[data-lb]'); if (!b) return; const a = b.dataset.lb;
    if (a === 'x') closeModal(); else if (a === 'prev' || a === 'next') stepLB(a === 'next' ? 1 : -1); else if (a === 'save') saveMedia(id); else if (a === 'del') delFileDlg(id);
    else if (a === 'go') { closeModal(); if (c !== UI.chat || !$('#gal').hidden) openChat(c, i); else { if (matchMedia('(max-width:760px)').matches) { UI.info = false; $('#info').hidden = true; } jumpTo(i); } } };
  const lb = d.querySelector('.lb'); let sx = null;
  lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) stepLB(dx < 0 ? 1 : -1); });
  // warm the next one
  if (many) { const nx = LB.list[(LB.k + 1) % LB.list.length][0]; if (S.media[nx] && S.media[nx].z < 8 * 1048576) mediaURL(nx).catch(() => {}); }
}
function stepLB(d) { if (!LB || LB.list.length < 2) return; LB.k = (LB.k + d + LB.list.length) % LB.list.length; drawLB(); }
async function saveMedia(id) {
  const meta = S.media[id]; if (!meta) return;
  let blob; try { if (meta.z > 40 * 1048576) progress('Decrypting ' + meta.n + '…', null); blob = await mediaBlob(id); } catch (e) { closeModal(); return toast('Could not read the file: ' + e.message); }
  if (meta.z > 40 * 1048576) closeModal(); if (!blob) return;
  const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = meta.n; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000);
}
function pollHTML(x) {
  const L = x.split('\n').map(v => v.trim()).filter(Boolean), q = L[1] || '', o = [];
  for (const l of L.slice(2)) { const r = /^option:\s*(.+?)\s*\((\d+)\s*votes?\)$/i.exec(l); if (r) o.push([r[1], +r[2]]); }
  if (!o.length) return '';
  const mx = Math.max(1, ...o.map(a => a[1])), tot = o.reduce((a, b) => a + b[1], 0);
  return `<div class="poll"><b>${fmt(q)}</b><small>Poll · ${nf(tot)} vote${tot === 1 ? '' : 's'}</small>${o.map(([t, v]) => `<div class="po"><span>${esc(t)}</span><b>${nf(v)}</b><i style="width:${v / mx * 100}%"></i></div>`).join('')}</div>`;
}

/* ---------- choosing a file for a message ---------- */
const VISCATS = new Set(['image', 'video', 'gif', 'sticker', 'profile', 'status', 'wall', 'vnote']);
function catsFor(m) {
  return { image: ['image', 'status', 'profile', 'wall', 'doc'], album: ['image'], video: ['video', 'vnote', 'status', 'doc'], gif: ['gif', 'video'], audio: ['voice', 'audio', 'doc'], sticker: ['sticker'], doc: ['doc', 'other', 'pack', 'image', 'video', 'audio'], contact: ['doc'] }[m.k] || null;
}
const fileDay = f => f.ft != null ? ymd(f.ft) : f.day || 0;
const dayTs = d => d ? Date.UTC(Math.floor(d / 10000), Math.floor(d / 100) % 100 - 1, d % 100) / 1000 : 0;
const fileT = f => f.ft != null ? f.ft : dayTs(f.day) + 43200;
function pickTile(f) {
  const x = S.media[f.id], t = x ? x.t : mimeOf(f.name), vis = /^image\//.test(t) && !/heic|heif/.test(t) || (/^video\//.test(t) && x && x.th);
  const when = f.ft != null ? shortDate(f.ft) + ', ' + hm(f.ft) : f.day ? shortDate(dayTs(f.day)) : '';
  return `<button class="pk" data-pf="${f.i}" title="${esc(f.name)}">${vis ? `<img alt="" data-th="${f.id}">${/^video\//.test(t) ? playIc() : ''}` : `<span class="pk-f">${ic(kIcon(f.cat))}${esc(f.name)}</span>`}${when ? `<span class="pkt">${esc(when)}</span>` : ''}${f.sent ? '<em>Sent</em>' : ''}</button>`;
}
function pickDlg(i, replace) {
  const c = UI.chat, m = c && c.msgs[i]; if (!m) return;
  if (!POOL.files.length) return toast('Every file in the vault is already linked. Add your media folder to bring in more.');
  const near0 = cands(c, m), wide0 = cands(c, m, true), cats = catsFor(m), free = f => !POOL.used.has(f.i) && f.id;
  const pool = POOL.files.filter(f => free(f) && (!cats || cats.includes(f.cat)));
  const months = [...new Set(pool.map(f => Math.floor(fileDay(f) / 100)).filter(Boolean))].sort((a, b) => b - a);
  const mk = Math.floor(ymd(m.t) / 100), st = { view: near0.length ? 'near' : wide0.length ? 'wide' : 'month', month: months.includes(mk) ? mk : months.find(x => x <= mk) || months[0] || 0, n: 240 };
  const who = isMe(sname(c, m)) ? 'you' : sname(c, m);
  const mLabel = k => MON[k % 100 - 1] + ' ' + Math.floor(k / 100);
  const d = modal(`<h2>Choose the file for this message</h2><p>${esc(KIND[m.k] || 'Media')} from ${esc(who)}, ${esc(longDate(m.t))} at ${esc(hm(m.t))}.${m.n ? ` The export calls it <b>${esc(m.n)}</b>.` : ''}</p>
    <div class="chips pkc"><button class="chip" data-pv="near">Close in time · ${nf(near0.length)}</button><button class="chip" data-pv="wide">Within 3 days · ${nf(wide0.length)}</button><button class="chip" data-pv="month">Browse by month</button>${months.length ? `<select id="pkM" aria-label="Month">${months.map(k => `<option value="${k}">${mLabel(k)}</option>`).join('')}</select>` : ''}</div>
    <p class="hint" id="pkH"></p><div class="pkg" id="pkG"></div><div class="acts"><button class="btn" data-x>Cancel</button></div>`, { wide: true });
  const draw = () => {
    let list, hint;
    if (st.view === 'near') { list = near0; hint = m.n && (POOL.byName.get(nameKey(m.n)) || []).some(free) ? 'These files have the same name.' : 'Unused files saved on that day or the next, closest in time first. Each shows when the phone saved it.'; }
    else if (st.view === 'wide') { list = wide0; hint = 'Unused files saved up to 3 days before or after the message.'; }
    else { list = pool.filter(f => Math.floor(fileDay(f) / 100) === st.month).sort((a, b) => Math.abs(fileT(a) - m.t) - Math.abs(fileT(b) - m.t)); hint = st.month ? `${nf(list.length)} unused ${cats ? 'files of this kind' : 'files'} from ${mLabel(st.month)}, closest to the message first.` : 'No unused files of this kind.'; }
    $$('[data-pv]', d).forEach(b => b.classList.toggle('on', b.dataset.pv === st.view)); const sel = $('#pkM', d); if (sel) { sel.hidden = st.view !== 'month'; sel.value = st.month; }
    $('#pkH', d).textContent = hint;
    const g = $('#pkG', d); g.innerHTML = list.slice(0, st.n).map(pickTile).join('') + (list.length > st.n ? `<button class="btn morebtn" data-pmore>Show more (${nf(list.length - st.n)} left)</button>` : '') || '<p class="none">Nothing here. Try another view.</p>';
    lazy(g, 'pick');
  };
  draw();
  d.querySelector('[data-x]').onclick = closeModal;
  const sel = $('#pkM', d); if (sel) sel.onchange = () => { st.month = +sel.value; st.n = 240; draw(); };
  d.addEventListener('click', async e => {
    const v = e.target.closest('[data-pv]'); if (v) { st.view = v.dataset.pv; st.n = 240; draw(); return; }
    if (e.target.closest('[data-pmore]')) { st.n += 240; draw(); return; }
    const b = e.target.closest('[data-pf]'); if (!b) return; const f = POOL.files[+b.dataset.pf]; closeModal();
    if (replace) detach(c, m);
    if (await attach(c, m, f, 'pick', null)) { keepScroll(renderMsgs); if (UI.info) renderInfo(); toast('File linked to the message.'); }
  });
}

/* ---------- all media ---------- */
const GAL = { vis: [] };
const LRX = /\bhttps?:\/\/[^\s<]+[^\s<.,:;!?)\]]/g;
function linkMap() {
  const out = new Map();
  for (const c of S.chats) { if (c.h && !UI.showHidden) continue; c.msgs.forEach((m, i) => { if (m.m) out.set(m.m, [c, i]); }); if (c.files) for (const id of c.files) if (!out.has(id)) out.set(id, [c, -1]); }
  return out;
}
const hiddenIds = () => new Set(S.chats.filter(c => c.h).map(c => c.id));
const catOfMeta = x => x.cat || catOf('', x.n);
function galItems() {
  const L = linkMap(), hid = UI.showHidden ? new Set() : hiddenIds(), out = { links: [] };
  for (const k of Object.keys(CATS)) out[k] = [];
  for (const [id, x] of Object.entries(S.media)) {
    if (x.bin) continue;
    const lk = L.get(id), c = lk && lk[0];
    if (!lk && x.c && hid.has(x.c)) continue;
    if (lk && hid.has(c.id)) continue;
    if (UI.galChat && (lk ? c.id !== UI.galChat : x.c !== UI.galChat)) continue;
    if (UI.galLink === 'linked' && !lk) continue; if (UI.galLink === 'free' && lk) continue;
    const t = lk && lk[1] >= 0 ? c.msgs[lk[1]].t : x.ft != null ? x.ft : dayTs(x.day);
    (out[catOfMeta(x)] || out.other).push({ id, c, i: lk ? lk[1] : -1, t });
  }
  if (UI.galLink !== 'free') for (const c of S.chats) { if ((c.h && !UI.showHidden) || (UI.galChat && c.id !== UI.galChat)) continue; c.msgs.forEach((m, i) => { if (m.s >= 0) for (const u of (m.x || '').match(LRX) || []) out.links.push({ c, i, u, t: m.t }); }); }
  for (const k in out) out[k].sort((a, b) => b.t - a.t);
  return out;
}
function gTile(it, label) {
  const x = S.media[it.id], vid = /^video\//.test(x.t), canSee = (/^image\//.test(x.t) && !/heic|heif/.test(x.t)) || x.th, sel = UI.gsel;
  return `<button class="tile${sel ? ' gs' + (sel.has(it.id) ? ' on' : '') : ''}" ${sel ? `data-gs="${it.id}"` : `data-view="${it.id}" data-vc="gal"`} title=""${esc((it.c ? it.c.title + ' · ' : '') + (it.t ? shortDate(it.t) : x.n))}">${canSee ? `<img alt="" data-th="${it.id}">` : `<span class="pk-f">${ic(kIcon(x.cat))}${esc(x.n)}</span>`}${vid ? playIc() : ''}${label && it.c ? `<span class="tc">${esc(it.c.title)}</span>` : !it.c ? '<span class="tc nl">Not linked</span>' : ''}${sel ? `<span class="gck">${ic('check')}</span>` : ''}</button>`;
}
function gGrid(list, label, limit) {
  let h = '', last = '', open = false;
  for (const it of list.slice(0, limit)) {
    const key = it.t ? MON[D(it.t).getUTCMonth()] + ' ' + D(it.t).getUTCFullYear() : 'Date unknown';
    if (key !== last) { if (open) h += '</div>'; h += `<h4 class="mh">${key}</h4><div class="grid">`; open = true; last = key; }
    h += gTile(it, label);
  }
  if (open) h += '</div>';
  if (list.length > limit) h += `<button class="btn morebtn" data-act="more-grid">Show more (${nf(list.length - limit)} left)</button>`;
  return h;
}
function gRow(it, label) {
  const x = S.media[it.id], m = it.c && it.i >= 0 ? it.c.msgs[it.i] : null, w = m ? (isMe(sname(it.c, m)) ? 'You' : sname(it.c, m)) : '', who = label && it.c && w === it.c.title ? '' : w;
  const pack = ext(x.n) === 'was';
  if (UI.gsel) return `<button class="drow gsr${UI.gsel.has(it.id) ? ' on' : ''}" data-gs="${it.id}"><span class="gck">${ic('check')}</span><span><b>${esc(x.n.slice(0, 140))}</b><small>${label && it.c ? esc(it.c.title) + ' · ' : ''}${who ? esc(who) + ' · ' : ''}${it.t ? esc(shortDate(it.t)) + ' · ' : ''}${size(x.z)}${it.c ? '' : ' · not linked'}</small></span></button>`;
  return `<div class="drow">${ic(/^audio\//.test(x.t) ? 'mic' : kIcon(x.cat))}<span><b>${esc(x.n.slice(0, 140))}</b><small>${label && it.c ? esc(it.c.title) + ' · ' : ''}${who ? esc(who) + ' · ' : ''}${it.t ? esc(shortDate(it.t)) + ' · ' : ''}${size(x.z)}${it.c ? '' : ' · not linked'}</small>${/^audio\//.test(x.t) && x.z < 64 * 1048576 ? `<audio controls preload="none" data-src="${it.id}"></audio>` : ''}</span>${pack ? `<button class="btn sm" data-pack="${it.id}">Open</button>` : canView(x) && !/^audio\//.test(x.t) ? `<button class="btn sm" data-doc="${it.id}">Open</button>` : ''}<button class="btn sm" data-open="${it.id}">Save</button>${it.c && it.i >= 0 ? `<button class="ib" data-go="${it.c.id}:${it.i}" title="Show in chat" aria-label="Show in chat">${ic('back', 'rev')}</button>` : ''}</div>`;
}
// on a phone, closing All media goes back to where it was opened from: the chat, or the chat list
function closeGal() { UI.gsel = null; $('#gal').hidden = true; $('#gal').innerHTML = ''; GAL.vis = []; if (UI.chat) { $('#chat').hidden = false; if (!UI.galFrom && narrow()) $('#main').classList.remove('open'); } else { $('#main').classList.remove('open'); showEmpty(); } }
function renderGallery(keepTop) {
  const g = $('#gal'), all = galItems(), names = { ...CATS, links: 'Links' };
  const tabs = Object.keys(names).filter(k => all[k].length || k === 'image' || k === UI.gtab);
  if (!tabs.includes(UI.gtab)) UI.gtab = tabs[0];
  const tab = UI.gtab, items = all[tab], label = !UI.galChat, vis = S.chats.filter(c => !c.h || UI.showHidden).sort((a, b) => a.title.localeCompare(b.title));
  GAL.vis = VISCATS.has(tab) ? items.filter(it => isVis(S.media[it.id].t)).map(it => [it.id, it.i, it.c]) : [];
  let body;
  if (tab === 'links') body = items.length ? items.slice(0, UI.gridN).map(it => linkRow(it.c, it.i, it.u, label)).join('') + (items.length > UI.gridN ? `<button class="btn morebtn" data-act="more-grid">Show more (${nf(items.length - UI.gridN)} left)</button>` : '') : '<p class="none">No links.</p>';
  else if (!items.length) body = `<p class="none">${UI.galLink === 'free' ? 'Every file of this kind is linked to a message.' : 'Nothing here yet. Add your media folder with + to bring in your photos, videos, voice notes and more.'}</p>`;
  else if (VISCATS.has(tab)) body = gGrid(items, label, UI.gridN);
  else body = items.slice(0, UI.gridN).map(it => gRow(it, label)).join('') + (items.length > UI.gridN ? `<button class="btn morebtn" data-act="more-grid">Show more (${nf(items.length - UI.gridN)} left)</button>` : '');
  const lf = [['all', 'All'], ['linked', 'In chats'], ['free', 'Not linked']];
  if (tab === 'links') UI.gsel = null;
  const sel = UI.gsel, allOn = sel && items.length && items.every(it => sel.has(it.id));
  g.innerHTML = `<header class="head"><button class="ib" data-act="gal-x" aria-label="Back">${ic('back')}</button><b>All media</b>${tab !== 'links' && !sel ? '<button class="btn sm" data-act="g-sel">Select</button>' : ''}<select id="galChat" aria-label="Show media from"><option value="">All chats</option>${vis.map(c => `<option value="${c.id}"${UI.galChat === c.id ? ' selected' : ''}>${esc(c.title)}</option>`).join('')}</select></header>
    ${sel ? `<div class="gselbar"><button class="ib" data-act="g-sel-x" aria-label="Stop selecting">${ic('close')}</button><b id="gsN">${gsLabel()}</b><button class="btn sm" data-act="g-sel-all">${allOn ? 'Clear this list' : 'Select this list'}</button><button class="btn sm danger" data-act="g-sel-del">${ic('trash')}Remove</button></div>` : ''}
    <div class="chips itabs gtabs">${tabs.map(k => `<button class="chip${tab === k ? ' on' : ''}" data-gtab="${k}">${names[k]} <small>${nf(all[k].length)}</small></button>`).join('')}</div>
    ${tab === 'links' ? '' : `<div class="chips gfil">${lf.map(([v, l]) => `<button class="chip sm${UI.galLink === v ? ' on' : ''}" data-glink="${v}">${l}</button>`).join('')}</div>`}<div class="gbody">${body}</div>`;
  const gb = g.querySelector('.gbody'); lazy(gb, 'gal');
  if (keepTop != null) gb.scrollTop = keepTop;
}
const gsLabel = () => { const n = UI.gsel ? UI.gsel.size : 0, z = n ? [...UI.gsel].reduce((a, id) => a + ((S.media[id] && S.media[id].z) || 0), 0) : 0; return n ? `${nf(n)} selected · ${gb(z)}` : 'Tap files to select'; };
function openGallery() {
  UI.gridN = 300; UI.gsel = null; select(-1); closeBars(); UI.galFrom = $('#main').classList.contains('open');
  $('#empty').hidden = true; $('#chat').hidden = true; $('#gal').hidden = false; $('#main').classList.add('open');
  renderGallery();
}
// sticker packs (.was) are zips of stickers: show what is inside
async function openPack(id) {
  progress('Opening the sticker pack…', null); const urls = [];
  try {
    const z = await zipOpen(await mediaBlob(id)), imgs = z.entries.filter(e => /\.(webp|png)$/i.test(e.name) && e.usize < 4 * 1048576).slice(0, 200);
    for (const e of imgs) { const b = await zipBlob(z, e, mimeOf(e.name)); urls.push(URL.createObjectURL(b)); }
    const info = z.entries.find(e => /(^|\/)(title|author)\.txt$/i.test(e.name)), title = info ? (await zipBytes(z, info).then(u => td.decode(u)).catch(() => '')).slice(0, 80) : '';
    const d = modal(`<h2>${esc(title || S.media[id].n)}</h2><p>${nf(imgs.length)} stickers</p><div class="pkg stk">${urls.map(u => `<span class="pk"><img alt="" src="${u}"></span>`).join('')}</div><div class="acts"><button class="btn pri" data-x>Close</button></div>`, { wide: true });
    const done = () => { closeModal(); for (const u of urls) URL.revokeObjectURL(u); };
    d.querySelector('[data-x]').onclick = done; onCancel = () => { for (const u of urls) URL.revokeObjectURL(u); };
  } catch (e) { closeModal(); for (const u of urls) URL.revokeObjectURL(u); toast('Could not open the sticker pack: ' + e.message); }
}

/* ---------- text ---------- */
function fmt(s) {
  let h = esc(s);
  h = h.replace(/```([\s\S]+?)```/g, '<code>$1</code>');
  h = h.replace(/(^|[\s(])\*(?=\S)([^*\n]*?\S)\*(?=$|[\s).,!?:;&])/gm, '$1<b>$2</b>');
  h = h.replace(/(^|[\s(])_(?=\S)([^_\n]*?\S)_(?=$|[\s).,!?:;&])/gm, '$1<i>$2</i>');
  h = h.replace(/(^|[\s(])~(?=\S)([^~\n]*?\S)~(?=$|[\s).,!?:;&])/gm, '$1<s>$2</s>');
  h = h.replace(/(^|[\s(])@(\+?\d{6,15}|\p{L}[\p{L}\p{N}_]{0,30})/gmu, '$1<span class="men">@$2</span>');
  return h.replace(/\bhttps?:\/\/[^\s<]+[^\s<.,:;!?)\]]/g, u => `<a href="${u}" target="_blank" rel="noopener noreferrer nofollow">${u}</a>`);
}
const EMO = /\p{Extended_Pictographic}/gu;
function jumbo(x) { const t = x.trim(); if (!t || t.length > 40) return false; if (/[\p{L}\p{N}]/u.test(t.replace(/[⃣️‍]/g, ''))) return false; const n = (t.match(EMO) || []).length; return n > 0 && n <= 3; }
function snip(t, n) { const lc = t.toLowerCase(), i = lc.indexOf(n); if (i < 0) return esc(t.slice(0, 140)); const s = Math.max(0, i - 50); return (s > 0 ? '…' : '') + esc(t.slice(s, i)) + '<mark>' + esc(t.slice(i, i + n.length)) + '</mark>' + esc(t.slice(i + n.length, i + n.length + 90)); }
function markAll(root, q) {
  const n = q.toLowerCase(); if (!n) return;
  for (const el of root.querySelectorAll('.txt,.mchip b')) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    for (const t of nodes) { const v = t.nodeValue, lc = v.toLowerCase(); let i = lc.indexOf(n); if (i < 0) continue; const fr = document.createDocumentFragment(); let last = 0; while (i >= 0) { fr.append(v.slice(last, i)); const mk = document.createElement('mark'); mk.textContent = v.slice(i, i + n.length); fr.append(mk); last = i + n.length; i = lc.indexOf(n, last); } fr.append(v.slice(last)); t.replaceWith(fr); }
  }
}
const lcOf = c => c._lc || (c._lc = c.msgs.map(m => (m.x || '').toLowerCase() + (m.n ? '\n' + m.n.toLowerCase() : '')));
function resolveQ(c, i) {
  const m = c.msgs[i]; if (m._qi !== undefined) return m._qi; m._qi = -1;
  const q = m.q, want = normText(q.x), w = want.slice(0, 80), qa = q.a ? nn(q.a) : '', qme = q.a && isMe(q.a);
  const kw = q.k || (/^(photo|image|video|audio|voice message|sticker|gif|document)$/.test(want) ? kindWord(want) : null), cw = q.k ? want.slice(0, 60) : '';
  for (let j = i - 1, n = 0; j >= 0 && n < 30000; j--, n++) {
    const o = c.msgs[j]; if (o.s < 0) continue;
    if (qa) { const on = c.senders[o.s]; if (!(nn(on) === qa || (qme && isMe(on)))) continue; }
    if (kw) {
      if (o.f & 8 && (o.k === kw || o.k === 'media' || (kw === 'image' && o.k === 'album'))) { const ot = normText((o.n || '') + ' ' + (o.x || '')); if (!cw || ot.startsWith(cw) || ot.includes(cw)) { m._qi = j; break; } }
      continue;
    }
    const ot = normText(o.x); if (!ot || !w) continue;
    if (ot === want || ot.startsWith(w) || (w.length >= 12 && ot.includes(w)) || (ot.length >= 12 && want.startsWith(ot))) { m._qi = j; break; }
  }
  return m._qi;
}

/* ---------- chat list ---------- */
const chatsFor = all => { let a = S.chats.filter(c => (!c.h || UI.showHidden) && (all || (UI.archived ? c.a : !c.a))); if (UI.filter === 'groups') a = a.filter(isGroup); return a; };
const avHTML = (c, big) => `<span class="av${big ? ' big' : ''}" style="--c:${col(c.title)}">${isGroup(c) ? ic('group') : esc(initials(c.title))}</span>`;
function preview(c, m) {
  if (!m) return ''; const n = sname(c, m), who = m.s < 0 ? '' : isMe(n) ? 'You: ' : isGroup(c) ? n + ': ' : '';
  const pq = /^poll:\s*\n\s*([^\n]+)/i.exec(m.x || ''), lq = /^(?:live )?location\s*:\s*https?:/i.test(m.x || '');
  const body = pq ? 'Poll: ' + pq[1] : lq ? 'Location' : m.f & 1 ? 'This message was deleted' : m.f & 8 ? (KIND[m.k] || 'Media') + (m.x ? ' · ' + m.x : m.n && m.k === 'doc' ? ' · ' + m.n : '') : m.x;
  return who + String(body).split('\n')[0].slice(0, 120);
}
const itemHTML = c => { const m = c.msgs[c.msgs.length - 1]; return `<button class="item${UI.chat === c ? ' on' : ''}" data-c="${c.id}">${avHTML(c)}<span class="it-main"><span class="it-top"><span class="it-name">${esc(c.title)}</span><span class="it-time">${m ? esc(listDate(m.t)) : ''}</span></span><span class="it-sub">${c.h ? ic('lock', 'sm') : ''}${m && m.f & 8 ? ic(kIcon(m.k), 'st') : ''}<span class="tx">${esc(preview(c, m))}</span>${c.p ? `<span class="pinI" title="Pinned">${ic('pin', 'sm')}</span>` : ''}</span></span></button>`; };
function resHTML(c, i, q) { const m = c.msgs[i], n = sname(c, m), who = m.s < 0 ? '' : isMe(n) ? 'You: ' : isGroup(c) ? n + ': ' : ''; const body = m.x || m.n || KIND[m.k] || ''; return `<button class="item" data-r="${c.id}:${i}">${avHTML(c)}<span class="it-main"><span class="it-top"><span class="it-name">${esc(c.title)}</span><span class="it-time">${esc(shortDate(m.t))}</span></span><span class="it-sub wrap"><span class="tx">${esc(who)}${q ? snip(body, q) : esc(body.slice(0, 160))}</span></span></span></button>`; }
function renderList() {
  const L = $('#list'), q = UI.q.trim().toLowerCase();
  if (UI.filter === 'starred') {
    const out = []; for (const c of chatsFor(true)) c.msgs.forEach((m, i) => { if (m.f & 4 && (!q || lcOf(c)[i].includes(q))) out.push([c, i]); });
    out.sort((a, b) => b[0].msgs[b[1]].t - a[0].msgs[a[1]].t);
    L.innerHTML = `<div class="sec">Starred messages · ${nf(out.length)}</div>` + (out.length ? out.map(([c, i]) => resHTML(c, i, q)).join('') : '<p class="none">Tap any message, then the star, to keep it here.</p>'); return;
  }
  if (q) {
    const a = chatsFor(true), ch = a.filter(c => c.title.toLowerCase().includes(q)), hits = [];
    for (const c of a) { const lc = lcOf(c); for (let i = 0; i < lc.length; i++) if (lc[i].includes(q)) hits.push([c, i]); }
    hits.sort((x, y) => y[0].msgs[y[1]].t - x[0].msgs[x[1]].t);
    let h = ch.length ? '<div class="sec">Chats</div>' + ch.map(itemHTML).join('') : '';
    h += `<div class="sec">Messages · ${nf(hits.length)}</div>` + (hits.length ? hits.slice(0, 300).map(([c, i]) => resHTML(c, i, q)).join('') : `<p class="none">No messages contain “${esc(UI.q.trim())}”.</p>`);
    if (hits.length > 300) h += '<p class="none">Showing the latest 300. Add another word to narrow it down.</p>';
    L.innerHTML = h; return;
  }
  const a = chatsFor(), hid = S.chats.filter(c => c.h).length, arc = S.chats.filter(c => c.a && (!c.h || UI.showHidden)).length; let h = '';
  if (UI.archived) h += `<button class="item" data-act="arch-back"><span class="av soft">${ic('back')}</span><span class="it-main"><span class="it-top"><span class="it-name">Archived</span></span><span class="it-sub"><span class="tx">Back to all chats</span></span></span></button>`;
  else if (arc) h += `<button class="item" data-act="archived"><span class="av soft">${ic('archive')}</span><span class="it-main"><span class="it-top"><span class="it-name">Archived</span><span class="it-time">${arc}</span></span></span></button>`;
  if (hid && !UI.showHidden) h += `<button class="item" data-act="show-hidden"><span class="av soft">${ic('lock')}</span><span class="it-main"><span class="it-top"><span class="it-name">Hidden chats</span></span><span class="it-sub"><span class="tx">${hid} chat${hid > 1 ? 's' : ''} · needs your passphrase</span></span></span></button>`;
  if (hid && UI.showHidden) h += `<button class="item" data-act="hide-hidden"><span class="av soft">${ic('lock')}</span><span class="it-main"><span class="it-top"><span class="it-name">Hide hidden chats again</span></span><span class="it-sub"><span class="tx">They stay hidden until you unlock them</span></span></span></button>`;
  h += a.map(itemHTML).join('');
  if (!a.length) h += `<p class="none">${UI.archived ? 'No archived chats.' : UI.filter === 'groups' ? 'No group chats.' : S.chats.length ? 'All your chats are hidden or archived.' : 'No chats yet. Use + to add your exports.'}</p>`;
  L.innerHTML = h;
}
function banner() {
  const b = $('#banner'); if (!b) return; let h = ''; const s = S.settings;
  const ban = (cls, html, act, label, pri) => `<div class="ban ${cls}"><span>${html}</span><button class="btn sm${pri ? ' pri' : ''}" data-act="${act}">${label}</button></div>`;
  if (K && S.chats.length) {
    if (!s.bk) h = ban('warn', '<b>No backup yet.</b> If this browser\'s data is cleared, the vault goes with it.', 'backup', 'Back up', true);
    else if ((s.mod || 0) > s.bk && Date.now() - s.bk > 7 * 864e5) h = ban('', 'Your last backup is from ' + esc(new Date(s.bk).toLocaleDateString()) + '. Things have changed since.', 'backup', 'Back up', false);
  }
  b.innerHTML = h;
}
function showEmpty() {
  $('#chat').hidden = true; $('#gal').hidden = true; $('#empty').hidden = false;
  const a = S.chats.filter(c => !c.h || UI.showHidden); let n = 0, f = Infinity, l = 0;
  for (const c of a) { n += c.msgs.length; if (c.msgs.length) { f = Math.min(f, c.msgs[0].t); l = Math.max(l, lastT(c)); } }
  $('#emStats').textContent = a.length ? `${nf(a.length)} chats · ${nf(n)} messages · ${shortDate(f)} to ${shortDate(l)}` : 'No chats yet. Use + to add your exports.';
  $('#emLock').textContent = `Encrypted on this device · locks after ${S.settings.lock} min without use`;
}

/* ---------- conversation ---------- */
function openChat(c, at) {
  if (UI.chat !== c) { UI.find = null; UI.sel = -1; UI.open = new Set(); UI.tab = 'media'; UI.ipage = null; UI.gridN = 300; closeBars(); $('#selBar').hidden = true; }
  if (!$('#gal').hidden) { $('#gal').hidden = true; $('#gal').innerHTML = ''; }
  UI.chat = c; $('#main').classList.add('open'); $('#empty').hidden = true; $('#chat').hidden = false;
  renderHead();
  if (at == null) { UI.start = Math.max(0, c.msgs.length - WIN); UI.end = c.msgs.length; renderMsgs(); const b = $('#msgs'); b.scrollTop = b.scrollHeight; }
  else jumpTo(at, true);
  $$('#list .item.on').forEach(e => e.classList.remove('on')); const it = $(`#list [data-c="${c.id}"]`); if (it) it.classList.add('on');
  if (UI.info) renderInfo();
}
function closeChat() { UI.chat = null; UI.info = false; $('#info').hidden = true; $('#main').classList.remove('open'); showEmpty(); renderList(); }
function renderHead() {
  const c = UI.chat, n = c.msgs.length, o = others(c);
  $('#chAv').innerHTML = avHTML(c); $('#chName').textContent = c.title;
  $('#chSub').textContent = isGroup(c) ? o.slice(0, 5).join(', ') + (o.length > 5 ? ` and ${o.length - 5} more` : '') : `${nf(n)} messages · ${shortDate(c.msgs[0].t)} to ${shortDate(c.msgs[n - 1].t)}`;
}
const cutText = x => { let t = x.split('\n').slice(0, 18).join('\n'); if (t.length > 760) t = t.slice(0, 760); return t.replace(/\s+\S*$/, ''); };
function msgHTML(c, i, grp) {
  const m = c.msgs[i], p = i > UI.start ? c.msgs[i - 1] : null, day = ymd(m.t); let h = '';
  if (!p || ymd(p.t) !== day) h += `<div class="day"><span>${esc(dayLabel(m.t))}</span></div>`;
  if (m.s < 0) return h + `<div class="sys" data-i="${i}"><span>${fmt(m.x)}</span></div>`;
  const name = c.senders[m.s], me = isMe(name), cont = p && p.s === m.s && ymd(p.t) === day; let b = '';
  if (grp && !me && !cont) b += `<div class="who" style="color:${col(name)}">${esc(name)}</div>`;
  if (m.f & 16) b += `<div class="fwd">${ic('fwd', 'st')}Forwarded</div>`;
  if (m.q) {
    const qi = resolveQ(c, i), on = qi >= 0 ? sname(c, c.msgs[qi]) : '';
    const qa = m.q.a ? (isMe(m.q.a) ? 'You' : m.q.a) : on ? (isMe(on) ? 'You' : on) : 'Quoted message';
    b += `<button class="quote${qi >= 0 ? ' link' : ''}" ${qi >= 0 ? `data-q="${qi}" title="Go to the original message"` : 'title="The original message is not in this export" tabindex="-1"'} style="--qc:${qa === 'You' ? 'var(--accent)' : col(qa)}"><b>${esc(qa)}</b>${m.q.k ? `<span class="qk">${ic(kIcon(m.q.k), 'st')}${esc(m.q.x || KIND[m.q.k] || 'Media')}</span>` : `<span>${esc(m.q.x)}</span>`}</button>`;
  }
  if (m.f & 8) b += mediaHTML(m, c, i);
  let spc = false;
  const sp = 58 + (m.f & 4 ? 16 : 0) + (m.f & 2 ? 44 : 0);
  if (m.f & 1) b += `<div class="txt del">${ic('ban', 'sm')}${me ? 'You deleted this message' : 'This message was deleted'}<span class="sp" style="width:${sp}px"></span></div>`;
  else if (m.x) {
    const tx = m.x.trim(), loc = /^(?:live )?location\s*:\s*(https?:\/\/\S+)$/i.exec(tx), call = tx.length < 80 && /^(missed )?(group )?(voice|video) call\b/i.exec(tx), poll = /^poll:\s*\n/i.test(m.x) ? pollHTML(m.x) : '';
    if (loc) { spc = true; b += `<a class="loc" href="${esc(loc[1])}" target="_blank" rel="noopener noreferrer nofollow">${ic('pinmap')}<span><b>Location</b><small>Open in maps</small></span></a>`; }
    else if (call) { spc = true; b += `<div class="call${call[1] ? ' miss' : ''}">${ic(call[3].toLowerCase() === 'video' ? 'video' : 'phone')}<b>${esc(tx)}</b></div>`; }
    else if (poll) { spc = true; b += poll; }
    else b += `<div class="txt${jumbo(m.x) ? ' jumbo' : ''}">${fmt(m.x)}<span class="sp" style="width:${sp}px"></span></div>`;
  }
  b += `<span class="meta">${m.f & 4 ? ic('star', 'st') : ''}${m.f & 2 ? 'Edited ' : ''}${hm(m.t)}</span>`;
  return h + `<div class="row ${me ? 'out' : 'in'}${cont ? '' : ' tail'}${UI.sel === i ? ' sel' : ''}" data-i="${i}"><div class="bub${(!(m.f & 1) && !m.x) || spc ? ' notext' : ''}${m.f & 8 && m.k === 'sticker' && m.m && !m.x && !m.q && S.media[m.m] && /^image\//.test(S.media[m.m].t) ? ' stk' : ''}">${b}</div></div>`;
}
function renderMsgs() {
  const c = UI.chat, box = $('#msgs'), grp = isGroup(c); let h = '';
  h += UI.start > 0 ? '<div class="more" id="topS">Loading earlier messages…</div>' : `<div class="sys"><span>Start of this export · ${nf(c.msgs.length)} messages${c.files && c.files.length ? ` · ${c.files.length} more files in chat info` : ''}</span></div>`;
  h += '<div class="dg">';
  for (let i = UI.start; i < UI.end; i++) { if (i > UI.start && ymd(c.msgs[i - 1].t) !== ymd(c.msgs[i].t)) h += '</div><div class="dg">'; h += msgHTML(c, i, grp); }
  h += '</div>';
  if (UI.end < c.msgs.length) h += '<div class="more" id="botS">Loading newer messages…</div>';
  box.innerHTML = h;
  if (UI.find && UI.find.q) markAll(box, UI.find.q);
  hydrate(box); watch(); fab();
}
function fab() { const b = $('#msgs'), c = UI.chat; $('#toEnd').hidden = !(c && (UI.end < c.msgs.length || b.scrollHeight - b.scrollTop - b.clientHeight > 500)); }
function anchorRow(box) { const top = box.getBoundingClientRect().top; for (const el of box.querySelectorAll('[data-i]')) { if (el.dataset.i == null) continue; if (el.getBoundingClientRect().bottom > top) return el; } return null; }
function keepScroll(fn) { const box = $('#msgs'), a = anchorRow(box), top = a ? a.getBoundingClientRect().top : 0, ai = a ? a.dataset.i : null; fn(); if (ai != null) { const el = box.querySelector(`[data-i="${ai}"]`); if (el) box.scrollTop += el.getBoundingClientRect().top - top; } }
let io = null, busy = false;
function watch() {
  if (io) io.disconnect();
  io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting && !busy) { busy = true; io.disconnect(); requestAnimationFrame(() => { extend(e.target.id === 'topS' ? -1 : 1); busy = false; }); break; } }, { root: $('#msgs'), rootMargin: '900px 0px' });
  for (const id of ['topS', 'botS']) { const el = document.getElementById(id); if (el) io.observe(el); }
}
function extend(dir) {
  const c = UI.chat; if (!c) return; const n = c.msgs.length;
  if (dir < 0 && UI.start === 0 || dir > 0 && UI.end === n) return watch();
  keepScroll(() => {
    if (dir < 0) { UI.start = Math.max(0, UI.start - 200); if (UI.end - UI.start > MAXWIN) UI.end = UI.start + MAXWIN; }
    else { UI.end = Math.min(n, UI.end + 200); if (UI.end - UI.start > MAXWIN) UI.start = UI.end - MAXWIN; }
    renderMsgs();
  });
}
function jumpTo(i, force) {
  const c = UI.chat, n = c.msgs.length, box = $('#msgs'); i = Math.max(0, Math.min(n - 1, i));
  if (force || i < UI.start || i >= UI.end) { UI.start = Math.max(0, i - WIN / 2); UI.end = Math.min(n, i + WIN / 2); renderMsgs(); }
  const el = box.querySelector(`[data-i="${i}"]`); if (!el) return;
  box.scrollTop = el.offsetTop - box.clientHeight / 2 + el.offsetHeight / 2;
  el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
}
function select(i) {
  UI.sel = i; $$('#msgs .row.sel').forEach(r => r.classList.remove('sel'));
  const bar = $('#selBar'); if (i < 0 || !UI.chat) { bar.hidden = true; return; }
  const r = $(`#msgs [data-i="${i}"]`); if (r) r.classList.add('sel');
  const st = UI.chat.msgs[i].f & 4; $('#selStar').innerHTML = ic(st ? 'star' : 'staro'); $('#selStar').setAttribute('aria-label', st ? 'Unstar' : 'Star'); bar.hidden = false;
}
function closeBars(clear) { $('#findBar').hidden = true; $('#dateBar').hidden = true; if (clear && UI.find) { UI.find = null; if (UI.chat) keepScroll(renderMsgs); } }
function openBar(id, quiet) {
  closeBars(); $('#' + id).hidden = false; const c = UI.chat;
  if (id === 'findBar') { const inp = $('#findIn'); inp.value = UI.find ? UI.find.q : ''; updFind(); if (!quiet) inp.focus(); }
  else { const d = $('#dateIn'); d.min = isoDay(c.msgs[0].t); d.max = isoDay(lastT(c)); if (!d.value || d.value < d.min || d.value > d.max) d.value = d.max; if (!quiet) d.focus(); }
}
function findHits(c, q) { const n = q.toLowerCase(), lc = lcOf(c), hits = []; for (let i = 0; i < lc.length; i++) if (lc[i].includes(n)) hits.push(i); return hits; }
function runFind(q) {
  const c = UI.chat; q = q.trim();
  if (!q) { UI.find = null; updFind(); keepScroll(renderMsgs); return; }
  const hits = findHits(c, q); UI.find = { q, hits, k: hits.length - 1 }; updFind(); keepScroll(renderMsgs);
  if (hits.length) jumpTo(hits[UI.find.k]);
}
function stepFind(d) { const f = UI.find; if (!f || !f.hits.length) return; f.k = (f.k + d + f.hits.length) % f.hits.length; updFind(); jumpTo(f.hits[f.k]); }
function updFind() { const f = UI.find; $('#findCnt').textContent = !f ? '' : f.hits.length ? `${f.k + 1} of ${nf(f.hits.length)}` : 'No results'; }
function goDate() {
  const v = $('#dateIn').value; if (!v) return; const [y, m, d] = v.split('-').map(Number), k = y * 10000 + m * 100 + d, a = UI.chat.msgs;
  let lo = 0, hi = a.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (ymd(a[mid].t) < k) lo = mid + 1; else hi = mid; }
  if (lo >= a.length) lo = a.length - 1; jumpTo(lo);
  if (ymd(a[lo].t) !== k) toast('No messages that day. Showing the nearest one after it.');
}
function openResult(c, i) {
  openChat(c, i); const q = UI.q.trim();
  if (q && UI.filter !== 'starred') { const hits = findHits(c, q); UI.find = { q, hits, k: Math.max(0, hits.indexOf(i)) }; openBar('findBar', true); keepScroll(renderMsgs); jumpTo(i); }
}

/* ---------- chat info & management ---------- */
function chatMedia(c) {
  const T = { media: [], docs: [], links: [], starred: [], unl: 0 }, LRX = /\bhttps?:\/\/[^\s<]+[^\s<.,:;!?)\]]/g;
  c.msgs.forEach((m, i) => {
    if (m.s < 0) return; const meta = m.m && S.media[m.m];
    if (m.f & 8) { if (meta) (isVis(meta.t) ? T.media : T.docs).push(i); else if (m.k === 'doc') T.docs.push(i); else T.unl++; }
    if (m.f & 4) T.starred.push(i);
    for (const u of (m.x || '').match(LRX) || []) T.links.push([i, u]);
  });
  return T;
}
function tile(c, i, scope, label) {
  const m = c.msgs[i], meta = S.media[m.m], vid = /^video\//.test(meta.t), see = (/^image\//.test(meta.t) && !/heic|heif/.test(meta.t)) || meta.th;
  return `<button class="tile" data-view="${m.m}" data-vc="${scope}" title="${esc(c.title + ' · ' + shortDate(m.t))}">${see ? `<img alt="" data-th="${m.m}">` : `<span class="pk-f">${ic(kIcon(m.k))}</span>`}${vid ? playIc() : ''}${label ? `<span class="tc">${esc(c.title)}</span>` : ''}</button>`;
}
function monthGrid(items, scope, label, limit) {
  let h = '', last = '', open = false;
  for (const [c, i] of items.slice(0, limit)) {
    const d = D(c.msgs[i].t), key = MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
    if (key !== last) { if (open) h += '</div>'; h += `<h4 class="mh">${key}</h4><div class="grid">`; open = true; last = key; }
    h += tile(c, i, scope, label);
  }
  if (open) h += '</div>';
  if (items.length > limit) h += `<button class="btn morebtn" data-act="more-grid">Show more (${nf(items.length - limit)} left)</button>`;
  return h;
}
function docRow(c, i, go) {
  const m = c.msgs[i], meta = m.m && S.media[m.m], n = sname(c, m), who = isMe(n) ? 'You' : n;
  const name = meta ? meta.n : (m.n || (m.x || '').split('\n')[0] || KIND[m.k] || 'Document');
  return `<div class="drow">${ic(meta && /^audio\//.test(meta.t) ? 'mic' : 'file')}<span><b>${esc(name.slice(0, 140))}</b><small>${go ? esc(c.title) + ' · ' : ''}${esc(who)} · ${esc(shortDate(m.t))}${meta ? ' · ' + size(meta.z) : ' · not linked to a file'}</small></span>${meta ? `<button class="btn sm" data-open="${m.m}">Save</button>` : ''}<button class="ib" data-go="${c.id}:${i}" title="Show in chat" aria-label="Show in chat">${ic('back', 'rev')}</button></div>`;
}
function linkRow(c, i, u, go) {
  const m = c.msgs[i], n = sname(c, m), who = isMe(n) ? 'You' : n;
  return `<div class="drow">${ic('link')}<span><a href="${esc(u)}" target="_blank" rel="noopener noreferrer nofollow"><b>${esc(u)}</b></a><small>${go ? esc(c.title) + ' · ' : ''}${esc(who)} · ${esc(shortDate(m.t))}</small></span><button class="ib" data-go="${c.id}:${i}" title="Show in chat" aria-label="Show in chat">${ic('back', 'rev')}</button></div>`;
}
function renderInfo(keepTop) {
  const c = UI.chat, el = $('#info'); if (!c) { el.hidden = true; return; }
  if (UI.ipage) return renderInfoPage(keepTop);
  const T = chatMedia(c), cnt = new Map(), months = new Map(); let mine = 0;
  for (const m of c.msgs) { if (m.s < 0) continue; const n = c.senders[m.s]; cnt.set(n, (cnt.get(n) || 0) + 1); if (isMe(n)) mine++; const d = D(m.t), k = d.getUTCFullYear() * 12 + d.getUTCMonth(); months.set(k, (months.get(k) || 0) + 1); }
  const tot = [...cnt.values()].reduce((a, b) => a + b, 0), people = [...cnt].sort((a, b) => b[1] - a[1]), ks = [...months.keys()].sort((a, b) => a - b);
  let mh = '';
  if (ks.length) { const to = ks[ks.length - 1], span = []; for (let k = Math.max(ks[0], to - 35); k <= to; k++) span.push([k, months.get(k) || 0]); const mx = Math.max(...span.map(s => s[1])); mh = span.map(([k, v]) => `<div class="mrow"><span>${MON[k % 12].slice(0, 3)} ${Math.floor(k / 12)}</span><i style="width:${mx ? (v ? Math.max(2, v / mx * 100) : 0) : 0}%"></i><b>${nf(v)}</b></div>`).join(''); }
  const files = c.files && c.files.length ? `<h3>Other files in this export · ${c.files.length}</h3><div class="files">${c.files.map(id => mediaHTML({ m: id, k: kindOf(S.media[id] ? S.media[id].n : ''), f: 8 })).join('')}</div>` : '';
  const strip = T.media.slice(-8).reverse(), grp = isGroup(c);
  el.innerHTML = `<header class="head"><button class="ib" data-act="info-x" aria-label="Close chat info">${ic('close')}</button><b>${grp ? 'Group info' : 'Contact info'}</b></header>
  <div class="ibody">
    <div class="ihero">${avHTML(c, true)}<h2>${esc(c.title)}</h2><p>${grp ? 'Group · ' + cnt.size + ' people' : 'Chat'} · ${nf(c.msgs.length)} messages${c.h ? ' · hidden' : ''}${c.a ? ' · archived' : ''}</p></div>
    <button class="irow" data-ipage="media"><span>Media, links and docs</span><b>${nf(T.media.length + T.docs.length + T.links.length)}</b>${ic('back', 'rev')}</button>
    ${strip.length ? `<div class="strip">${strip.map(i => tile(c, i, c.id)).join('')}</div>` : ''}
    <button class="irow" data-ipage="starred">${ic('star')}<span>Starred messages</span><b>${nf(T.starred.length)}</b>${ic('back', 'rev')}</button>
    <div class="isec">
      <button class="irow" data-act="pin">${ic('pin')}<span>${c.p ? 'Unpin chat' : 'Pin chat'}</span></button>
      <button class="irow" data-act="archive">${ic('archive')}<span>${c.a ? 'Unarchive chat' : 'Archive chat'}</span></button>
      <button class="irow" data-act="hide">${ic('lock')}<span>${c.h ? 'Unhide this chat' : 'Hide this chat'}</span></button>
      <button class="irow" data-act="rename">${ic('sliders')}<span>Rename</span></button>
      <button class="irow" data-act="theirs">${ic('add')}<span>Add their export of this chat</span></button>
      <button class="irow" data-act="merge">${ic('group')}<span>Merge into another chat</span></button>
      <button class="irow dan" data-act="delete">${ic('ban')}<span>Delete from vault</span></button>
    </div>
    <h3>${grp ? cnt.size + ' people' : 'People'}</h3>${people.map(([n, v]) => `<div class="prow"><span class="dot" style="background:${col(n)}"></span><span class="pn">${esc(n)}${isMe(n) && nn(n) !== 'you' ? ' (you)' : ''}</span><span class="pb"><i style="width:${v / people[0][1] * 100}%;background:${col(n)}"></i></span><b>${nf(v)}</b></div>`).join('') || '<p class="none">No messages from people.</p>'}
    <h3>About this export</h3>
    <div class="stats"><div><b>${nf(tot)}</b><span>messages</span></div><div><b>${nf(mine)}</b><span>sent by you</span></div><div><b>${nf(T.media.length + T.docs.length)}</b><span>linked files</span></div><div><b>${esc(shortDate(c.msgs[0].t))}</b><span>first message</span></div></div>
    <h3>Messages per month${ks.length && ks[ks.length - 1] - ks[0] > 35 ? ' · last 3 years' : ''}</h3><div class="months">${mh}</div>
    ${files}
  </div>`;
  el.hidden = false; lazy(el.querySelector('.ibody'), 'info');
  const ib = el.querySelector('.ibody'); if (ib && keepTop != null) ib.scrollTop = keepTop;
}
function renderInfoPage(keepTop) {
  const c = UI.chat, el = $('#info'), T = chatMedia(c), star = UI.ipage === 'starred', tab = star ? 'starred' : UI.tab;
  const names = { media: 'Media', docs: 'Docs', links: 'Links' };
  const tabs = star ? '' : `<div class="chips itabs">${Object.keys(names).map(k => `<button class="chip${tab === k ? ' on' : ''}" data-tab="${k}">${names[k]} ${nf(T[k].length)}</button>`).join('')}</div>`;
  let body = '';
  if (tab === 'media') body = (T.media.length ? monthGrid(T.media.slice().reverse().map(i => [c, i]), c.id, false, UI.gridN) : '<p class="none">No photos or videos are linked in this chat yet.</p>') + (T.unl ? `<p class="none">${nf(T.unl)} more photos, videos or voice notes are not linked to a file yet. Add your media folder to link them.</p>` : '');
  else if (tab === 'docs') body = T.docs.length ? T.docs.slice().reverse().slice(0, UI.gridN).map(i => docRow(c, i)).join('') : '<p class="none">No documents in this chat.</p>';
  else if (tab === 'links') body = T.links.length ? T.links.slice().reverse().slice(0, UI.gridN).map(([i, u]) => linkRow(c, i, u)).join('') : '<p class="none">No links in this chat.</p>';
  else body = T.starred.length ? T.starred.slice().reverse().map(i => { const m = c.msgs[i], n = sname(c, m); return `<button class="jrow" data-jump="${i}">${ic('star')}<span><b>${esc((m.x || m.n || KIND[m.k] || '').split('\n')[0].slice(0, 140))}</b><small>${esc(isMe(n) ? 'You' : n)} · ${esc(shortDate(m.t))}</small></span></button>`; }).join('') : '<p class="none">Tap a message, then the star, to keep it here.</p>';
  el.innerHTML = `<header class="head"><button class="ib" data-act="ipage-x" aria-label="Back to chat info">${ic('back')}</button><b>${star ? 'Starred messages' : 'Media, links and docs'}</b></header>${tabs}<div class="ibody">${body}</div>`;
  el.hidden = false; lazy(el.querySelector('.ibody'), 'info');
  const ib = el.querySelector('.ibody'); if (ib && keepTop != null) ib.scrollTop = keepTop;
}
async function toggleHide() {
  const c = UI.chat;
  if (c.h) { delete c.h; toast('This chat is visible again.'); if (UI.info) renderInfo(); }
  else { c.h = 1; toast('Hidden. Open “Hidden chats” with your passphrase to see it.'); UI.showHidden = false; closeChat(); }
  renderList(); markDirty(c);
}
function rename() {
  const c = UI.chat, d = modal(`<h2>Rename chat</h2><form id="rf"><label class="fld"><span>Name</span><input id="rn" type="text" value="${esc(c.title)}" maxlength="120" required></label><div class="acts"><button type="button" class="btn" data-x>Cancel</button><button class="btn pri">Save</button></div></form>`);
  d.querySelector('[data-x]').onclick = closeModal;
  $('#rf').onsubmit = e => { e.preventDefault(); const v = $('#rn').value.trim(); if (!v) return; c.title = v; closeModal(); renderHead(); renderList(); if (UI.info) renderInfo(); markDirty(c); };
}
async function delChat() {
  const c = UI.chat, own = Object.keys(S.media).filter(id => S.media[id].c === c.id && S.media[id].own), linked = new Set();
  for (const m of c.msgs) if (m.m && S.media[m.m] && !S.media[m.m].own) linked.add(m.m);
  if (!(await ask({ title: `Delete “${c.title}”?`, body: `Its messages${own.length ? ` and the ${nf(own.length)} files that came inside its export` : ''} are removed from this vault. ${linked.size ? `${nf(linked.size)} files from your media folder stay, under “Not linked” in All media. ` : ''}Your original files are not touched.`, ok: 'Delete', danger: true }))) return;
  S.chats = S.chats.filter(x => x !== c);
  const gone = own.map(id => [id, S.media[id].z]); for (const id of own) delete S.media[id];
  for (const id of linked) if (S.media[id]) delete S.media[id].c;
  closeChat(); markDirty(c); markMeta(); rebuildPool();
  try { await persist(); if (gone.length) await Vault.delFiles(gone); } catch (e) { toast('Could not save: ' + e.message); return; }
  toast('Chat deleted from the vault.');
}
function guessMap(src, dst, sw) {
  const cnt = new Map(); for (const m of dst.msgs) if (m.s >= 0) cnt.set(m.s, (cnt.get(m.s) || 0) + 1);
  const dMe = dst.senders.find(isMe) || 'You', top = dst.senders.map((n, i) => [n, cnt.get(i) || 0]).filter(([n]) => !isMe(n)).sort((a, b) => b[1] - a[1]).map(a => a[0])[0];
  const oneToOne = src.senders.filter(n => !isMe(n)).length <= 1;
  const g = src.senders.map(n => { if (sw && isMe(n)) return top || '__new'; if (sw && oneToOne) return dMe; const ex = dst.senders.find(x => nn(x) === nn(n)); if (ex) return ex; if (isMe(n)) return dMe; return '__new'; });
  const open = g.filter(x => x === '__new').length;
  if (open === 1 && src.senders.length <= 2 && !g.some(x => nn(x) === nn(dMe))) g[g.indexOf('__new')] = dMe;
  return g;
}
// open a chat's info and pick the other person's export of it
function theirsDlg() {
  const c = UI.chat; if (!c) return;
  const d = modal(`<h2>Add their export of “${esc(c.title)}”</h2>
    <p>Ask the other person to export this chat from their phone (Chat → More → Export chat, with media if you want their photos too) and send you the zip. Choose it here.</p>
    <p>Their messages are added to this chat in the right places, messages you already have are skipped, and you confirm who is who before anything changes.</p>
    <div class="acts"><button class="btn" data-x>Cancel</button><button class="btn pri" id="thGo">Choose their export</button></div>`);
  d.querySelector('[data-x]').onclick = closeModal;
  $('#thGo').onclick = () => { closeModal(); const inp = $('#inTheirs'); inp.dataset.c = c.id; inp.click(); };
}
function mergeDlg(from, fixed) {
  const src = from || UI.chat, targets = fixed ? [fixed] : S.chats.filter(c => c !== src).sort((a, b) => a.title.localeCompare(b.title));
  if (!targets.length) return toast('There is no other chat to merge into.');
  const sw = !!(fixed || src.theirs);
  const d = modal(`<h2>${fixed ? `Add their export to “${esc(fixed.title)}”` : `Merge “${esc(src.title)}” into another chat`}</h2>
    <p>${fixed ? `Their export has ${nf(src.msgs.length)} messages. Messages that are already in your chat are skipped, and their photos are added to the matching messages. If you cancel, it stays as a separate chat named “${esc(src.title)}”.` : 'Use this when you get the same chat from someone else\'s export. Messages that are already there are skipped, and any photos in this export are added to the matching messages.'}</p>
    <label class="fld"${fixed ? ' hidden' : ''}><span>Chat to merge into</span><select id="mT">${targets.map(c => `<option value="${c.id}">${esc(c.title)}</option>`).join('')}</select></label>
    <label class="chk"><input type="checkbox" id="mSw"${sw ? ' checked' : ''}><span>This export came from the other person's phone, so their “You” means them</span></label>
    <div id="mMap"></div>
    <div class="acts"><button class="btn" data-x>Cancel</button><button class="btn pri" id="mGo">Merge</button></div>`, { wide: true });
  const dst = () => S.chats.find(c => c.id === $('#mT').value);
  const draw = () => { const t = dst(), g = guessMap(src, t, $('#mSw').checked);
    $('#mMap').innerHTML = '<h3>Who is who</h3>' + src.senders.map((n, i) => `<div class="maprow"><span>${esc(n)}</span>${ic('back', 'flip')}<select data-s="${i}" aria-label="Match ${esc(n)}">${t.senders.map(x => `<option value="${esc(x)}"${nn(x) === nn(g[i]) ? ' selected' : ''}>${esc(x)}${isMe(x) ? ' (you)' : ''}</option>`).join('')}<option value="__new"${g[i] === '__new' ? ' selected' : ''}>Someone new: ${esc(n)}</option></select></div>`).join(''); };
  draw(); $('#mT').onchange = draw; $('#mSw').onchange = draw;
  d.querySelector('[data-x]').onclick = () => { closeModal(); if (fixed) { renderList(); toast(`Kept as a separate chat: “${src.title}”.`); } };
  if (fixed) onCancel = () => renderList();
  $('#mGo').onclick = () => {
    const t = dst(), map = src.senders.map((n, i) => { const v = $(`#mMap select[data-s="${i}"]`).value; return v === '__new' ? n : v; });
    const added = mergeMsgs(t, src, m => map[m.s]); S.chats = S.chats.filter(c => c !== src); sortChats();
    closeModal(); UI.info = false; $('#info').hidden = true; openChat(t); renderList(); markDirty(t); markDirty(src); markMeta(); toast(`Added ${nf(added)} message${added === 1 ? '' : 's'} to “${t.title}”.`);
  };
}

/* ---------- dialogs ---------- */
function modal(html, { wide = false, close = true } = {}) {
  const m = $('#modal'); m.innerHTML = `<div class="dlg${wide ? ' wide' : ''}" role="dialog" aria-modal="true">${html}</div>`; m.hidden = false; m.dataset.close = close ? '1' : '';
  onCancel = null; eyes(m); const f = m.querySelector('[autofocus],input:not([type=checkbox]),select,button'); setTimeout(() => f && f.focus(), 30); syncSoon(); return m.firstElementChild;
}
function closeModal() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; LB = null; syncSoon(); }
function dismiss() { if ($('#modal').hidden || !$('#modal').dataset.close) return false; const c = onCancel; onCancel = null; closeModal(); if (c) c(); return true; }
function ask({ title, body = '', ok = 'OK', cancel = 'Cancel', danger = false }) {
  return new Promise(res => {
    const d = modal(`<h2>${esc(title)}</h2>${body ? `<p>${body}</p>` : ''}<div class="acts"><button class="btn" data-x="0">${esc(cancel)}</button><button class="btn ${danger ? 'danger' : 'pri'}" data-x="1">${esc(ok)}</button></div>`);
    onCancel = () => res(null);
    d.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (b) { onCancel = null; closeModal(); res(b.dataset.x === '1'); } });
  });
}
function progress(t, f) {
  if (!$('#modal .prog-dlg')) modal('<div class="prog-dlg"><h2 id="pgT"></h2><div class="prog"><i id="pgB"></i></div><p class="muted">Everything is processed on this device.</p></div>', { close: false });
  $('#pgT').textContent = t; const b = $('#pgB'); b.classList.toggle('ind', f == null); if (f != null) b.style.width = Math.round(f * 100) + '%';
}
function strength(p) { p = cleanPass(p); let s = 0; if (p.length >= 10) s++; if (p.length >= 16) s++; if (p.length >= 22) s++; if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++; if (/\d/.test(p)) s++; if (/[^A-Za-z0-9 ]/.test(p)) s++; if (p.split(' ').length >= 4) s += 2; const l = s < 3 ? 'weak' : s < 5 ? 'okay' : 'strong'; return { p: Math.min(100, s * 14 + 10), l, t: l === 'weak' ? 'Weak. Make it longer.' : l === 'okay' ? 'Okay. Longer is better.' : 'Strong.' }; }
function passModal({ mode, err = '' }) {
  return new Promise(res => {
    const create = mode === 'change';
    const title = { change: 'Choose a new passphrase', current: 'Enter your current passphrase', verify: 'Enter your passphrase', restore: 'Passphrase of the backup', legacy: 'Passphrase of the old vault file' }[mode] || 'Enter your passphrase';
    const note = { verify: 'Hidden chats need your passphrase.', change: 'Four or five random words work well. If you forget it, no one can recover your chats.', restore: 'Enter the passphrase the vault had when this backup was made.', legacy: K ? 'Its chats and files are added to this vault.' : 'Your new vault will use the same passphrase. You can change it later in Settings.' }[mode] || '';
    const d = modal(`<h2>${title}</h2>${note ? `<p>${note}</p>` : ''}
      <form id="pf"><label class="fld"><span>Passphrase</span><input type="password" id="p1" autocomplete="${create ? 'new-password' : 'current-password'}"></label>
      ${create ? '<label class="fld"><span>Type it again</span><input type="password" id="p2" autocomplete="new-password"></label><div class="meter"><i id="pm"></i></div><p class="hint" id="ph"></p>' : ''}
      <p class="err" id="pe">${esc(err)}</p>
      <div class="acts"><button type="button" class="btn" data-x>Cancel</button><button class="btn pri">${create ? 'Change' : 'Continue'}</button></div></form>`);
    onCancel = () => res(null);
    d.querySelector('[data-x]').onclick = () => { onCancel = null; closeModal(); res(null); };
    const p1 = $('#p1'), p2 = $('#p2');
    if (p2) p1.oninput = () => { const s = strength(p1.value); $('#pm').style.width = s.p + '%'; $('#pm').dataset.l = s.l; $('#ph').textContent = s.t; };
    $('#pf').onsubmit = e => {
      e.preventDefault(); const v = p1.value;
      if (!cleanPass(v)) return;
      if (create) { if (cleanPass(v).length < 10) return ($('#pe').textContent = 'Use at least 10 characters.'); if (cleanPass(v) !== cleanPass(p2.value)) return ($('#pe').textContent = 'The two entries are different.'); }
      onCancel = null; closeModal(); res({ pass: v });
    };
  });
}
function choose({ title, body = '', options }) {
  return new Promise(res => {
    const d = modal(`<h2>${esc(title)}</h2>${body}<div class="acts col">${options.map(([v, l, pri]) => `<button class="btn${pri ? ' pri' : ''}" data-v="${esc(v)}">${esc(l)}</button>`).join('')}</div>`);
    onCancel = () => res(null);
    d.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) { onCancel = null; closeModal(); res(b.dataset.v); } });
  });
}
let tT = 0;
function toast(t) { if (!t) return; const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => el.classList.remove('on'), 3800); }

/* ---------- vault actions ---------- */
// one tab at a time writes to the vault
let releaseLock = null;
function takeLock() {
  if (releaseLock) return Promise.resolve(true);
  if (!navigator.locks) return Promise.resolve(true);
  return new Promise(res => {
    navigator.locks.request('chat-vault-writer', { ifAvailable: true }, l => { if (!l) { res(false); return; } res(true); return new Promise(r => { releaseLock = r; }); }).catch(() => res(true));
  });
}
function freeLock() { if (releaseLock) { releaseLock(); releaseLock = null; } }
const OTHER_TAB = 'Chat Vault is already open in another tab or window. Close it there, then try again.';
function kdfBar(el) { return f => { if (el) { el.hidden = false; el.firstElementChild.classList.remove('ind'); el.firstElementChild.style.width = Math.round(f * 100) + '%'; } }; }
async function afterOpen(onStep) {
  K = true; F.dirty.clear(); F.meta = false; F.state = false;
  await loadAll(onStep);
  enterApp();
}
async function gateCreate(pass) {
  if (!(await takeLock())) throw new Error(OTHER_TAB);
  await Vault.create(pass, kdfBar($('#gcProg')));
  S = blank(); K = true; F.state = true; await persist();
  enterApp();
  toast('Your vault is ready. Add your chats and media with +.');
}
async function gateUnlock(pass) {
  if (!(await takeLock())) throw new Error(OTHER_TAB);
  try { await Vault.unlock(pass, kdfBar($('#gProg'))); } catch (e) { freeLock(); throw e; }
  Vault.bioPassUsed().catch(() => {});
  $('#gProgT').textContent = 'Opening your chats…';
  await afterOpen(kdfBar($('#gProg')));
}
async function changePass() {
  const cur = await passModal({ mode: 'current' }); if (!cur) return;
  const r = await passModal({ mode: 'change' }); if (!r) return;
  progress('Changing the passphrase…', 0);
  try { await Vault.rekey(cur.pass, r.pass, f => progress('Changing the passphrase…', f)); closeModal(); toast('Passphrase changed. Backups made before today still open with the old one.'); }
  catch (e) { closeModal(); toast(e.message); }
}
async function showHidden() {
  let err = '';
  for (;;) { const r = await passModal({ mode: 'verify', err }); if (!r) return; progress('Checking…', 0); const ok = await Vault.verify(r.pass, f => progress('Checking…', f)).catch(() => false); closeModal(); if (ok) break; err = 'That passphrase is not right.'; }
  UI.showHidden = true; renderList(); showEmpty();
}
async function eraseVault() {
  const d = modal(`<h2>Erase the vault on this device?</h2><p>Every chat and file stored here is deleted. This cannot be undone. Only a backup file can bring them back.</p><form id="ef"><label class="fld"><span>Type <b>erase</b> to confirm</span><input id="eIn" type="text" autocomplete="off"></label><div class="acts"><button type="button" class="btn" data-x>Cancel</button><button class="btn danger">Erase</button></div></form>`);
  d.querySelector('[data-x]').onclick = closeModal;
  return new Promise(res => {
    onCancel = () => res(false);
    $('#ef').onsubmit = async e => {
      e.preventDefault(); if ($('#eIn').value.trim().toLowerCase() !== 'erase') { $('#eIn').focus(); return; }
      onCancel = null; closeModal(); if (JOB) JOB.ctl.abort();
      await wipe(); await Vault.destroy(); freeLock(); showGate('create'); toast('The vault was erased from this device.'); res(true);
    };
  });
}
function wipe() {
  clearTimeout(saveT); dropURLs();
  S = blank(); K = false; F.dirty.clear(); F.meta = false; F.state = false; applyTheme('system');
  POOL.files = []; POOL.byName.clear(); POOL.byDay.clear(); POOL.used.clear(); POOL.seen.clear();
  Object.assign(UI, { chat: null, info: false, showHidden: false, sel: -1, find: null, q: '', archived: false, tab: 'media', open: new Set(), ipage: null, gridN: 300, gtab: 'image', galChat: '', galLink: 'all', gsel: null });
  $('#gal').hidden = true; $('#gal').innerHTML = ''; GAL.vis = [];
  $('#q').value = ''; $('#list').innerHTML = ''; $('#msgs').innerHTML = ''; $('#info').hidden = true; $('#info').innerHTML = ''; $('#selBar').hidden = true;
  $('#chat').hidden = true; $('#empty').hidden = false; $('#main').classList.remove('open'); closeBars(); closeModal(); veil(false);
}
let locking = false;
async function lock(why = 'manual') {
  if (!K || locking) return; locking = true; gateWhy = why;
  try {
    if (JOB) { JOB.ctl.abort(); for (let i = 0; JOB && i < 100; i++) await sleep(100); }
    clearTimeout(saveT); try { await persist(); } catch { }
    wipe(); Vault.lock(); freeLock(); showGate('unlock');
  } finally { locking = false; }
}
async function lockBtn() {
  if (JOB && !(await ask({ title: 'Stop the import and lock?', body: 'Everything added so far is kept. Add the same files again later to continue.', ok: 'Stop and lock' }))) return;
  lock();
}
function settings() {
  const s = S.settings;
  const d = modal(`<h2>Settings</h2>
    <label class="fld"><span>Your names in the chats</span><input id="sMe" type="text" value="${esc(s.me.join(', '))}"><small>Messages from these names show on the right as yours. Separate them with commas.</small></label>
    <label class="fld"><span>Lock automatically</span><select id="sLock">${[1, 2, 5, 10, 15, 30, 60].map(v => `<option value="${v}"${v === s.lock ? ' selected' : ''}>After ${v} minute${v > 1 ? 's' : ''} without use</option>`).join('')}</select></label>
    <label class="fld"><span>Theme</span><select id="sTheme">${[['system', 'Same as my device'], ['light', 'Light'], ['dark', 'Dark']].map(([v, l]) => `<option value="${v}"${v === (s.theme || 'system') ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
    <label class="chk"><input type="checkbox" id="sBlur"${s.blur ? ' checked' : ''}><span>Blur the chats when I switch to another tab or app</span></label>
    <label class="chk"><input type="checkbox" id="sKeep"${s.keepAll !== false ? ' checked' : ''}><span>When adding a media folder, keep every file, not only the ones that match a message</span></label>
    <h3>Storage</h3><p class="muted" id="sUse">Checking…</p>
    <div class="acts left"><button class="btn" data-act="m-backup">Back up</button><button class="btn" data-act="m-restore">Restore a backup</button><button class="btn" data-act="m-pass">Change passphrase</button>${BIO_OK ? '<button class="btn" data-act="bio">Fingerprint unlock</button>' : ''}<button class="btn" data-act="storage">Storage and Bin</button>${INSTALL ? '<button class="btn" data-act="install">Install app</button>' : ''}<button class="btn danger-o" data-act="m-erase">Erase this device</button></div>
    <h3>App</h3><p class="muted" id="sVer">${SWOK ? 'Checking the version…' : 'Updates work in the installed app or on the https page.'}</p>
    ${SWOK ? `<div class="acts left"><button class="btn" data-act="chk-upd">${UPD ? 'A new version is ready: see what it changes' : 'Check for updates'}</button></div>` : ''}
    <div class="acts"><button class="btn pri" data-x>Done</button></div>`);
  if (SWOK) swAsk(navigator.serviceWorker.controller, { t: 'ver' }).then(r => { const el = $('#sVer'); if (el) el.textContent = r ? `Version ${String(r.v).replace(/^cv-/, '')}. New versions are only installed when you choose Update.` : 'Version unknown. Reload the page once.'; });
  (async () => { const u = await Vault.usage(), p = navigator.storage && navigator.storage.persisted ? await navigator.storage.persisted().catch(() => false) : false, n = Object.keys(S.media).length, z = Object.values(S.media).reduce((a, x) => a + (x.z || 0), 0);
    const el = $('#sUse'); if (el) el.textContent = `${nf(S.chats.length)} chats · ${nf(n)} files (${gb(z)}). Using ${gb(u.used)}${u.quota ? ` of about ${gb(u.quota)} this browser allows` : ''}. ${p ? 'The browser keeps this storage until you erase it.' : 'The browser may clear this storage if the device runs low on space, so keep a backup.'}${s.bk ? ` Last backup: ${new Date(s.bk).toLocaleDateString()}.` : ' No backup yet.'}`; })();
  d.querySelector('[data-x]').onclick = () => {
    const me = $('#sMe').value.split(',').map(x => x.trim()).filter(Boolean), lk = +$('#sLock').value, bl = $('#sBlur').checked, kp = $('#sKeep').checked, th = $('#sTheme').value;
    closeModal();
    if (th !== (s.theme || 'system')) { s.theme = th; applyTheme(th); }
    const meCh = me.join('|') !== s.me.join('|');
    s.me = me.length ? me : ['You']; s.lock = lk; s.blur = bl; s.keepAll = kp; markDirty();
    if (meCh) { for (const c of S.chats) for (const m of c.msgs) delete m._qi; renderList(); if (UI.chat) { renderHead(); keepScroll(renderMsgs); if (UI.info) renderInfo(); } else showEmpty(); }
  };
}
function importDlg() {
  const d = modal(`<h2>Add chats and media</h2><p>Choose your chat exports (.zip or .txt) and your WhatsApp media folder, or a zip of it. Drop them anywhere on this page works too. Chats you already have only gain the messages that are new, and files already in the vault are skipped.</p>${coarse ? '<p class="muted">On a phone: choose your media folder with “Choose a folder”. If your phone only lets you pick files, open the folder and select everything in it. Add the chat zip with “Choose files”.</p>' : ''}<div class="acts"><button class="btn" data-x>Cancel</button>${CAN_DIR ? '<button class="btn" data-act="pick-dir">Choose a folder</button>' : ''}<button class="btn pri" data-act="pick-files">Choose files</button></div>`);
  d.querySelector('[data-x]').onclick = closeModal;
}

/* ---------- backups ---------- */
const stamp = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
async function backup() {
  if (JOB) return toast('Wait for the import to finish first.');
  const z = Object.values(S.media).reduce((a, x) => a + (x.z || 0), 0);
  const what = await choose({ title: 'Back up your vault', body: `<p>The backup is encrypted the same way as the vault and opens with your passphrase. Keep it on a drive, a computer or a cloud folder you trust.</p><p class="muted">Big backups are split into parts of about 1 GB. Keep all the parts together.</p>`, options: [['all', `Chats and all files (about ${gb(z)})`, true], ['none', 'Chats only (small)'], ['cancel', 'Cancel']] });
  if (!what || what === 'cancel') return;
  try { await persist(); } catch (e) { return toast('Could not save first: ' + e.message); }
  let dir = null;
  if (window.showDirectoryPicker && !coarse) { try { dir = await showDirectoryPicker({ id: 'chat-vault-backup', mode: 'readwrite' }); } catch (e) { if (e && e.name === 'AbortError') return; dir = null; } }
  const base = 'chat-vault-' + stamp(), total = what === 'all' ? Object.values(S.media).reduce((a, x) => a + Vault.chunks(x.z) + (x.th ? 1 : 0), 0) : 0;
  let n = 0, parts = 0; progress('Writing the backup…', total ? 0 : null);
  try {
    await Vault.backupParts({ media: what, live: id => !!S.media[id], onEntry: () => { if (++n % 50 === 0) progress('Writing the backup…', Math.min(1, n / Math.max(1, total))); },
      onPart: async (blob, part, last) => {
        const name = part === 0 && last ? base + '.cvb' : `${base}-part${part + 1}.cvb`; parts++;
        if (dir) { const fh = await dir.getFileHandle(name, { create: true }), w = await fh.createWritable(); await w.write(blob); await w.close(); }
        else { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 120000); await sleep(800); }
      } });
  } catch (e) { closeModal(); return toast('The backup did not finish: ' + e.message); }
  S.settings.bk = Date.now(); F.state = true; await persist().catch(() => {});
  closeModal(); banner();
  ask({ title: 'Backup saved', body: `${parts > 1 ? `${parts} files` : 'One file'} named ${esc(base)}${parts > 1 ? '-part…' : ''}.cvb${dir ? ' in the folder you chose' : ' in your downloads'}. To restore, choose ${parts > 1 ? 'all the parts together' : 'it'} with “Restore a backup”.`, ok: 'OK', cancel: 'Close' });
}
async function restoreDlg(files) {
  files = [...files].filter(f => /\.cvb$/i.test(f.name));
  if (!files.length) return toast('Choose the .cvb backup files.');
  const had = !!(await Vault.head());
  if (had && !(await ask({ title: 'Replace the vault on this device?', body: 'The chats and files stored here now are replaced by the backup. This cannot be undone, so back up first if you need them.', ok: 'Replace', danger: true }))) return;
  const r = await passModal({ mode: 'restore' }); if (!r) return;
  if (!(await takeLock())) return toast(OTHER_TAB);
  if (K) { clearTimeout(saveT); wipe(); }
  progress('Checking the backup…', 0);
  try { await Vault.restore(files, r.pass, f => progress(f < 0.5 ? 'Checking the backup…' : 'Restoring…', f)); }
  catch (e) { closeModal(); if (!(await Vault.head())) showGate('create'); else if (!K) showGate('unlock'); return toast(e.message); }
  progress('Opening your chats…', null);
  try { await afterOpen(); closeModal(); toast('Backup restored.'); } catch (e) { closeModal(); toast('Restored, but could not open it: ' + e.message); }
}
// vault files from the older single-page version
async function legacyDlg(item) {
  const blob = item.blob || item;
  const r = await passModal({ mode: 'legacy' }); if (!r) return;
  progress('Opening the old vault file…', null);
  let L; try { L = await legacyOpen(blob, r.pass); } catch (e) { closeModal(); return toast(e.message); }
  if (!K) {
    if (!(await takeLock())) { closeModal(); return toast(OTHER_TAB); }
    progress('Creating your vault…', 0);
    try { await Vault.create(r.pass, f => progress('Creating your vault…', f)); S = blank(); K = true; F.state = true; await persist(); enterApp(); }
    catch (e) { closeModal(); freeLock(); return toast('Could not create the vault: ' + e.message); }
  }
  const st = L.st, ids = Object.keys(st.media || {}), map = new Map();
  if (st.settings && st.settings.me && S.settings.me.length === 1 && nn(S.settings.me[0]) === 'you') S.settings.me = [...new Set(['You', ...st.settings.me])];
  const job = startJob('Moving the old vault file'); job.total = ids.reduce((a, id) => a + (st.media[id].z || 0), 0);
  IMP = { id: rid(), at: Date.now(), what: 'Old vault file' };
  const rep = { chats: 0, msgs: 0, merged: 0, added: 0, media: 0, skip: [], fail: [], pool: 0, dup: 0, mName: 0, mTime: 0, mDate: 0, mPick: 0, pick: 0, big: 0, stored: 0, bytes: 0, stopped: false };
  try {
    const bySrc = new Map(Object.entries(S.media).filter(([, v]) => !v.bin).map(([i, v]) => [v.src, i]));
    for (const id of ids) {
      const x = st.media[id]; job.say('Moving files…');
      const ex = x.z ? bySrc.get(x.n + '|' + x.z) : null; // already in the vault from the media folder
      if (ex) { map.set(id, ex); job.tick(x.z); rep.dup++; continue; }
      if (x.z && (S.settings.gone || []).includes(x.n + '|' + x.z)) { job.tick(x.z); continue; }
      try { const b = await L.file(id); if (!b) continue; const nid = await storeFile({ vf: { name: x.n, size: b.size, dir: '', blob: async () => b, source: async () => b }, name: x.n, size: b.size, ft: null, cat: catOf('', x.n), own: !!x.c }, x.c); map.set(id, nid); rep.media++; }
      catch (e) { if (e && e.name === 'AbortError') throw e; rep.fail.push([x.n, e.message]); }
    }
    for (const c of st.chats || []) {
      for (const m of c.msgs) if (m.m) { if (map.has(m.m)) m.m = map.get(m.m); else delete m.m; }
      if (c.files) c.files = c.files.map(id => map.get(id)).filter(Boolean);
      integrate(c, rep);
    }
  } catch (e) { if (e && e.name === 'AbortError') rep.stopped = true; else rep.fail.push(['old vault', e.message]); }
  impDone();
  try { await checkpoint(); } catch (e) { rep.fail.push(['saving', e.message]); }
  rebuildPool(); rep.bytes = job.done; JOB = null; closeModal();
  sortChats(); renderList(); showEmpty(); banner(); showReport(rep);
}

/* ---------- screens ---------- */
function showGate(mode) {
  const u = mode === 'unlock';
  $('#main').hidden = true; $('#gate').hidden = false; veil(false);
  $('#gUnlock').hidden = !u; $('#gCreate').hidden = u; $('#gErr').textContent = ''; $('#gcErr').textContent = '';
  for (const id of ['#gProg', '#gcProg']) { $(id).hidden = true; $(id).firstElementChild.style.width = '0%'; }
  $('#gProgT').textContent = ''; hidePass(); gateBio();
  $('#gTitle').textContent = u ? 'Your chats are locked' : 'Create your vault';
  $('#gSub').textContent = u ? UNLOCK_SUB : 'Choose a passphrase. Your chats and media are encrypted with it on this device, and nothing can open them without it. If you forget it, no one can recover them.';
  setTimeout(() => (u ? $('#gPass') : $('#gcP1')).focus(), 60);
}
function enterApp() {
  $('#gate').hidden = true; $('#main').hidden = false; UI.chat = null; UI.showHidden = false;
  applyTheme(S.settings.theme); sortChats(); renderList(); showEmpty(); banner();
  if (heldFiles) { const l = heldFiles; heldFiles = null; setTimeout(() => handleFiles(l), 50); }
}
function veil(on) { $('#veil').hidden = !(on && K && S.settings.blur && !$('#main').hidden); }

/* ---------- app updates: downloaded in the background, installed only when the user says so ---------- */
const SWOK = 'serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname));
let UPD = null, UPD_GO = false, updAt = 0;
function swAsk(w, msg) {
  return new Promise(res => {
    if (!w) return res(null);
    const ch = new MessageChannel(), t = setTimeout(() => res(null), 6000);
    ch.port1.onmessage = e => { clearTimeout(t); res(e.data); };
    w.postMessage(msg, [ch.port2]);
  });
}
async function swSetup() {
  if (!SWOK) return;
  let reg; try { reg = await navigator.serviceWorker.register('sw.js'); } catch { return; }
  const ready = w => { if (w && navigator.serviceWorker.controller) { UPD = w; $('#upd').hidden = false; } };
  ready(reg.waiting);
  reg.addEventListener('updatefound', () => { const w = reg.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed') ready(reg.waiting); }); });
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (UPD_GO) { UPD_GO = false; setTimeout(() => location.reload(), 50); } });
  const check = () => { if (Date.now() - updAt < 1800e3) return; updAt = Date.now(); reg.update().catch(() => {}); };
  check(); setInterval(check, 3600e3); document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
}
async function updDlg() {
  if (!UPD) return;
  const cur = await swAsk(navigator.serviceWorker.controller, { t: 'ver' }), info = await swAsk(UPD, { t: 'info', cur: cur && cur.v });
  if (!info || !Array.isArray(info.notes)) return toast('Could not read the update. Try again in a moment.');
  const v = s => esc(String(s || '').replace(/^cv-/, ''));
  const d = modal(`<h2>Update to version ${v(info.v)}</h2><p class="muted">You are using version ${cur ? v(cur.v) : '(older)'}.</p>
    <h3>What it changes</h3><ul class="rep">${info.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
    ${Array.isArray(info.files) ? `<h3>App files that differ</h3><p class="muted">${info.files.length ? info.files.map(esc).join(', ') : 'None'}. Found by comparing the downloaded files with the ones in use.</p>` : ''}
    <p class="muted">${K ? 'Your vault locks while the app restarts. Chats, files and settings stay as they are.' : 'The app restarts. Your vault stays as it is.'}</p>
    <div class="acts"><button class="btn" data-x>Later</button><button class="btn pri" id="updGo">Update now</button></div>`);
  d.querySelector('[data-x]').onclick = closeModal;
  $('#updGo').onclick = async () => {
    if (JOB) return toast('Wait for the import to finish first.');
    closeModal(); if (K) { clearTimeout(saveT); try { await persist(); } catch { } }
    await sleep(400); // closing the dialog steps the history back; a reload during that step is dropped
    UPD_GO = true; UPD.postMessage({ t: 'apply' });
    setTimeout(() => location.reload(), 5000);
  };
}

/* ---------- the phone's back button steps back inside the app ---------- */
// While anything is open (a chat on a phone, info, media, a dialog...) one extra history entry is kept.
// Back removes it and closes the top thing; on the chat list there is none, so Back leaves the app.
const narrow = () => matchMedia('(max-width:760px)').matches;
let BK = false, BKskip = false;
function deep() {
  if (!$('#modal').hidden) return true;
  if ($('#main').hidden) return false;
  return UI.sel >= 0 || !$('#findBar').hidden || !$('#dateBar').hidden || !!UI.info || !$('#gal').hidden || (narrow() ? $('#main').classList.contains('open') : !!UI.chat);
}
function syncBack() {
  const d = deep();
  if (d && !BK) { history.pushState({ cv: 1 }, ''); BK = true; }
  else if (!d && BK && history.state && history.state.cv) { BK = false; BKskip = true; history.back(); }
}
const syncSoon = () => setTimeout(syncBack, 0);
function stepBack() {
  if (!$('#modal').hidden) { dismiss(); return; }
  if (!$('#veil').hidden) return veil(false);
  if (UI.sel >= 0) return select(-1);
  if (!$('#findBar').hidden || !$('#dateBar').hidden) return closeBars(true);
  if (UI.info) { if (UI.ipage) { UI.ipage = null; UI.gridN = 300; renderInfo(); } else { UI.info = false; $('#info').hidden = true; } return; }
  if (!$('#gal').hidden) { if (UI.gsel) { UI.gsel = null; return renderGallery($('#gal .gbody').scrollTop); } return closeGal(); }
  if (UI.chat) { if (narrow()) { $('#main').classList.remove('open'); select(-1); closeBars(); } else closeChat(); }
}
function backSetup() {
  if (history.state && history.state.cv) history.replaceState(null, '');
  addEventListener('popstate', () => { if (BKskip) { BKskip = false; return; } if (!BK) return; BK = false; stepBack(); syncSoon(); });
  document.addEventListener('click', syncSoon); document.addEventListener('keydown', syncSoon);
}

/* ---------- show / hide passphrase ---------- */
function eyes(root = document) {
  for (const inp of root.querySelectorAll('input[type=password]:not([data-eye])')) {
    inp.dataset.eye = '1'; inp.spellcheck = false; inp.setAttribute('autocapitalize', 'off'); inp.setAttribute('autocorrect', 'off');
    const w = document.createElement('span'); w.className = 'pw'; inp.replaceWith(w); w.append(inp);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ib eye'; b.setAttribute('aria-label', 'Show passphrase'); b.innerHTML = ic('eye'); w.append(b);
    b.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation(); const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password'; b.innerHTML = ic(show ? 'eyeoff' : 'eye'); b.setAttribute('aria-label', show ? 'Hide passphrase' : 'Show passphrase'); inp.focus();
    });
  }
}
function hidePass() { for (const inp of $$('input[data-eye]')) if (inp.type !== 'password') { inp.type = 'password'; const b = inp.nextElementSibling; if (b) { b.innerHTML = ic('eye'); b.setAttribute('aria-label', 'Show passphrase'); } } }

/* ---------- opening documents inside the app ---------- */
// Everything is read on this device. Text is shown as text, never run as a page; Office files are read from their XML.
const TEXTX = new Set(['txt', 'csv', 'tsv', 'json', 'log', 'md', 'xml', 'html', 'htm', 'js', 'css', 'py', 'java', 'c', 'cpp', 'h', 'cs', 'kt', 'ts', 'sql', 'ini', 'cfg', 'conf', 'yml', 'yaml', 'srt', 'vtt', 'ics', 'vcf', 'rtf', 'tex', 'bat', 'sh', 'ps1', 'properties', 'gradle', 'svg']);
const OFFX = new Set(['docx', 'odt', 'xlsx', 'ods', 'pptx', 'odp']);
const XLIM = 40 * 1048576;
function canView(x) { if (!x) return false; const e = ext(x.n), t = x.t || ''; return /^(image|video|audio)\//.test(t) || TEXTX.has(e) || OFFX.has(e) || e === 'zip' || e === 'epub' || e === 'pdf'; }
function decodeText(buf) {
  const u = new Uint8Array(buf);
  if (u[0] === 0xff && u[1] === 0xfe) return new TextDecoder('utf-16le').decode(u.subarray(2));
  if (u[0] === 0xfe && u[1] === 0xff) return new TextDecoder('utf-16be').decode(u.subarray(2));
  try { return new TextDecoder('utf-8', { fatal: true }).decode(u); } catch { return new TextDecoder('windows-1252').decode(u); }
}
function textView(buf, e, cut) {
  let s = decodeText(buf);
  if (e === 'json') try { s = JSON.stringify(JSON.parse(s), null, 2); } catch { }
  if (e === 'rtf') s = s.replace(/\\par[d]?\s?/g, '\n').replace(/\{\\\*[^{}]*\}/g, '').replace(/\\'[0-9a-f]{2}/gi, '').replace(/\\[a-z]+-?\d* ?/gi, '').replace(/[{}]/g, '');
  if (e === 'csv' || e === 'tsv') {
    const sep = e === 'tsv' ? '\t' : (s.split('\n', 1)[0].split(';').length > s.split('\n', 1)[0].split(',').length ? ';' : ','), rows = [];
    let row = [], cell = '', q = false;
    for (let i = 0; i < s.length && rows.length < 2000; i++) { const ch = s[i]; if (q) { if (ch === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; } else if (ch === '"') q = true; else if (ch === sep) { row.push(cell); cell = ''; } else if (ch === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; } else cell += ch; }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return tableHTML(rows) + (cut || rows.length >= 2000 ? '<p class="muted">Only the start is shown. Save the file to see all of it.</p>' : '');
  }
  return `<pre class="txtv">${esc(s)}</pre>${cut ? '<p class="muted">Only the first 2 MB are shown. Save the file to see all of it.</p>' : ''}`;
}
function tableHTML(rows) {
  const w = Math.min(60, Math.max(0, ...rows.map(r => r.length)));
  return `<div class="xt"><table>${rows.map(r => `<tr>${Array.from({ length: w }, (_, i) => `<td>${esc(r[i] == null ? '' : String(r[i]).slice(0, 500))}</td>`).join('')}</tr>`).join('')}</table></div>`;
}
async function zipXML(z, name) {
  const e = z.entries.find(x => x.name === name); if (!e) return null;
  if ((e.usize || 0) > XLIM) throw new Error('This document is too big to show here. Use Save.');
  return new DOMParser().parseFromString(td.decode(await zipBytes(z, e)), 'application/xml');
}
const byTag = (n, tag) => [...n.getElementsByTagNameNS('*', tag)];
const numSort = (a, b) => (+(/(\d+)\.xml$/.exec(a.name) || [0, 0])[1]) - (+(/(\d+)\.xml$/.exec(b.name) || [0, 0])[1]);
async function officeView(blob, e) {
  const z = await zipOpen(blob);
  if (e === 'docx') {
    const doc = await zipXML(z, 'word/document.xml'); if (!doc) throw new Error('This Word file could not be read.');
    const out = [];
    for (const p of byTag(doc, 'p')) {
      let s = ''; const walk = n => { for (const k of n.childNodes) { if (k.nodeType !== 1) continue; const l = k.localName; if (l === 't') s += k.textContent; else if (l === 'tab') s += '\t'; else if (l === 'br' || l === 'cr') s += '\n'; else if (l !== 'p') walk(k); } };
      walk(p); const st = byTag(p, 'pStyle')[0], h = st && /^(heading|title)/i.test(st.getAttribute('w:val') || st.getAttributeNS(st.namespaceURI, 'val') || '');
      out.push(h ? `<h3>${esc(s)}</h3>` : s ? `<p>${esc(s)}</p>` : '<p class="sp"></p>');
      if (out.length > 20000) break;
    }
    return `<div class="docx">${out.join('')}</div>`;
  }
  if (e === 'odt' || e === 'odp') {
    const doc = await zipXML(z, 'content.xml'); if (!doc) throw new Error('This file could not be read.');
    if (e === 'odp') return byTag(doc, 'page').map((pg, i) => `<h3>Slide ${i + 1}</h3>${byTag(pg, 'p').map(p => `<p>${esc(p.textContent)}</p>`).join('')}`).join('') || '<p class="muted">No text in this file.</p>';
    return `<div class="docx">${byTag(doc, '*').filter(n => n.localName === 'p' || n.localName === 'h').slice(0, 20000).map(n => n.localName === 'h' ? `<h3>${esc(n.textContent)}</h3>` : `<p>${esc(n.textContent)}</p>`).join('')}</div>`;
  }
  if (e === 'pptx') {
    const sl = z.entries.filter(x => /^ppt\/slides\/slide\d+\.xml$/.test(x.name)).sort(numSort); let h = '';
    for (const [i, s] of sl.entries()) { const doc = await zipXML(z, s.name); h += `<h3>Slide ${i + 1}</h3>` + byTag(doc, 'p').map(p => byTag(p, 't').map(t => t.textContent).join('')).filter(Boolean).map(t => `<p>${esc(t)}</p>`).join(''); }
    return h || '<p class="muted">No slides found.</p>';
  }
  if (e === 'xlsx') {
    const ss = await zipXML(z, 'xl/sharedStrings.xml'), strs = ss ? byTag(ss, 'si').map(si => byTag(si, 't').map(t => t.textContent).join('')) : [];
    const wb = await zipXML(z, 'xl/workbook.xml'), names = wb ? byTag(wb, 'sheet').map(s => s.getAttribute('name')) : [];
    const sheets = z.entries.filter(x => /^xl\/worksheets\/sheet\d+\.xml$/.test(x.name)).sort(numSort).slice(0, 12); let h = '';
    const col = r => { let n = 0; for (const ch of /^[A-Z]+/.exec(r || 'A')[0]) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
    for (const [i, s] of sheets.entries()) {
      const doc = await zipXML(z, s.name), rows = [];
      for (const r of byTag(doc, 'row').slice(0, 1000)) { const row = []; for (const c of byTag(r, 'c')) { const k = col(c.getAttribute('r')), t = c.getAttribute('t'), v = byTag(c, 'v')[0]; if (k > 59) continue; row[k] = t === 's' ? strs[+(v && v.textContent)] : t === 'inlineStr' ? byTag(c, 't').map(x => x.textContent).join('') : t === 'b' ? (v && v.textContent === '1' ? 'TRUE' : 'FALSE') : v ? v.textContent : ''; } rows.push(row); }
      h += `<h3>${esc(names[i] || 'Sheet ' + (i + 1))}</h3>` + (rows.length ? tableHTML(rows) : '<p class="muted">Empty</p>');
    }
    return h || '<p class="muted">No sheets found.</p>';
  }
  if (e === 'ods') {
    const doc = await zipXML(z, 'content.xml'); if (!doc) throw new Error('This file could not be read.'); let h = '';
    for (const tb of byTag(doc, 'table').slice(0, 12)) {
      const rows = byTag(tb, 'table-row').slice(0, 1000).map(r => { const row = []; for (const c of byTag(r, 'table-cell')) { const rep = Math.min(+(c.getAttribute('table:number-columns-repeated') || 1), 60 - row.length); for (let k = 0; k < rep; k++) row.push(c.textContent); if (row.length >= 60) break; } while (row.length && !row[row.length - 1]) row.pop(); return row; });
      while (rows.length && !rows[rows.length - 1].length) rows.pop();
      h += `<h3>${esc(tb.getAttribute('table:name') || 'Sheet')}</h3>` + (rows.length ? tableHTML(rows) : '<p class="muted">Empty</p>');
    }
    return h || '<p class="muted">No sheets found.</p>';
  }
  throw new Error('This file type cannot be shown here.');
}
async function zipList(blob) {
  const z = await zipOpen(blob), list = z.entries.filter(x => !x.name.endsWith('/'));
  return `<p class="muted">${nf(list.length)} files inside</p><ul class="zl">${list.slice(0, 3000).map(x => `<li><span>${esc(x.name)}</span><small>${size(x.usize || 0)}</small></li>`).join('')}</ul>`;
}
async function viewDoc(id) {
  const x = S.media[id]; if (!x) return; const e = ext(x.n), t = x.t || '';
  if (/^(image|video)\//.test(t) && !/heic|heif/.test(t)) return viewMedia(id, null);
  const refs = refsOf(id), where = refs.length ? ` · ${esc(refs[0][0].title)}` : ' · not linked';
  const d = modal(`<div class="lbh"><span class="grow"><b>${esc(x.n)}</b><small>${esc((e || 'file').toUpperCase())} · ${size(x.z)}${where}</small></span>${refs.length ? `<button class="btn sm" data-dv="go">Show in chat</button>` : ''}<button class="btn sm" data-dv="save">Save</button><button class="ib" data-dv="del" title="Delete from vault" aria-label="Delete from vault">${ic('trash')}</button><button class="ib" data-dv="x" aria-label="Close">${ic('close')}</button></div><div class="docv" id="docv"><div class="prog"><i class="ind"></i></div></div>`, { wide: true });
  d.classList.add('docd');
  d.onclick = ev => { const b = ev.target.closest('[data-dv]'); if (!b) return; const a = b.dataset.dv;
    if (a === 'x') closeModal(); else if (a === 'save') saveMedia(id); else if (a === 'del') delFileDlg(id);
    else if (a === 'go') { const [c, i] = refs[0]; closeModal(); UI.info = false; $('#info').hidden = true; openChat(c, i); } };
  let html;
  try {
    const big = x.z > XLIM;
    if (/^audio\//.test(t)) html = `<audio controls autoplay src="${esc(await mediaURL(id))}"></audio>`;
    else if (e === 'pdf') html = await pdfView(id, x);
    else if (TEXTX.has(e)) { if (e === 'svg') html = `<img class="svgv" alt="" src="${esc(await mediaURL(id))}">`; else { const b = await mediaBlob(id); html = textView(await b.slice(0, 2 * 1048576).arrayBuffer(), e, b.size > 2 * 1048576); } }
    else if (big) throw new Error('This file is too big to show here. Use Save.');
    else if (OFFX.has(e)) html = await officeView(await mediaBlob(id), e);
    else if (e === 'zip' || e === 'epub') html = await zipList(await mediaBlob(id));
    else throw new Error('This kind of file cannot be shown inside the app. Use Save to open it with another app.');
  } catch (er) { html = `<p class="muted">${esc(er.message || 'This file could not be read.')}</p>`; }
  if ($('#modal').firstElementChild === d) $('#docv').innerHTML = html;
}
// PDFs open in the browser's own viewer in a new tab, from memory. Nothing is written to disk by the app.
async function pdfView(id, x) {
  return `<div class="pdfo">${ic('file')}<p>PDFs open in your browser's own PDF viewer, in a new tab.</p><button class="btn pri" data-pdf="${id}">Open the PDF</button><p class="muted">${coarse ? 'On some phones the browser saves a copy to Downloads instead of showing it. Delete that copy when you are done.' : 'Close that tab when you are done.'}</p></div>`;
}
async function openPdf(id) {
  const b = await mediaBlob(id).catch(() => null); if (!b) return toast('Could not read the file.');
  const u = URL.createObjectURL(b.slice(0, b.size, 'application/pdf')), w = window.open(u, '_blank');
  if (!w) toast('The browser blocked the new tab. Allow pop-ups for this site, or use Save.');
  setTimeout(() => URL.revokeObjectURL(u), 120000);
}

/* ---------- deleting from the vault ---------- */
function refsOf(id) { const out = []; for (const c of S.chats) c.msgs.forEach((m, i) => { if (m.m === id) out.push([c, i]); }); return out; }
const srcOf = x => x.src || x.n + '|' + (x.z || 0);
const splitSrc = s => { const k = s.lastIndexOf('|'); return [s.slice(0, k), +s.slice(k + 1) || 0]; };
// Removes files everywhere in the vault.
// keep: the messages keep a note of the file (name and size), and adding the same file again puts it back there.
// Otherwise the file is remembered as deleted, so adding the same folder again does not bring it back.
async function delFiles(ids, keep = false, onStep) {
  ids = [...new Set(ids)].filter(id => S.media[id]); if (!ids.length) return 0;
  const set = new Set(ids), gone = S.settings.gone || (S.settings.gone = []), had = new Set(gone);
  for (const c of S.chats) {
    let ch = false;
    for (const m of c.msgs) {
      if (m.m && set.has(m.m)) { if (keep) m.o = srcOf(S.media[m.m]); else { delete m.d; m.xd = 1; } delete m.m; ch = true; }
      else if (m.b && set.has(m.b)) { delete m.b; delete m.d; m.xd = 1; ch = true; }
    }
    if (c.files && c.files.some(x => set.has(x))) { c.files = c.files.filter(x => !set.has(x)); ch = true; }
    if (ch) markDirty(c);
  }
  const items = ids.map(id => [id, S.media[id].z || 0]);
  for (const id of ids) {
    const x = S.media[id], k = srcOf(x); if (!keep && !had.has(k)) { gone.push(k); had.add(k); } delete S.media[id];
    const u = URLS.get(id); if (u) { URL.revokeObjectURL(u.u); urlBytes -= u.z; URLS.delete(id); }
    const th = THUMBS.get(id); if (th) { URL.revokeObjectURL(th); THUMBS.delete(id); }
  }
  markMeta(); markDirty(); rebuildPool();
  clearTimeout(saveT); await persist();
  for (let i = 0; i < items.length; i += 200) { await Vault.delFiles(items.slice(i, i + 200)); if (onStep) onStep(Math.min(1, (i + 200) / items.length)); }
  return ids.length;
}
// Deleting moves files to the Bin: they leave the chats and All media but stay encrypted here,
// so they can be restored to the same messages or deleted for good later.
function binFiles(ids) {
  ids = ids.filter(id => S.media[id] && !S.media[id].bin); if (!ids.length) return 0;
  const set = new Set(ids), at = Date.now();
  for (const id of ids) S.media[id].bin = { at, f: [] };
  for (const c of S.chats) {
    let ch = false;
    for (const m of c.msgs) if (m.m && set.has(m.m)) { m.b = m.m; delete m.m; ch = true; }
    if (c.files && c.files.some(x => set.has(x))) { for (const x of c.files) if (set.has(x)) S.media[x].bin.f.push(c.id); c.files = c.files.filter(x => !set.has(x)); ch = true; }
    if (ch) markDirty(c);
  }
  for (const id of ids) { const u = URLS.get(id); if (u) { URL.revokeObjectURL(u.u); urlBytes -= u.z; URLS.delete(id); } }
  markMeta(); rebuildPool();
  return ids.length;
}
function unbinFiles(ids) {
  ids = ids.filter(id => S.media[id] && S.media[id].bin); if (!ids.length) return 0;
  const set = new Set(ids);
  for (const c of S.chats) {
    let ch = false;
    for (const m of c.msgs) if (m.b && set.has(m.b)) { if (!m.m) m.m = m.b; delete m.b; ch = true; }
    for (const id of ids) if (S.media[id].bin.f.includes(c.id)) { c.files = c.files || []; if (!c.files.includes(id)) c.files.push(id); ch = true; }
    if (ch) markDirty(c);
  }
  for (const id of ids) delete S.media[id].bin;
  markMeta(); rebuildPool();
  return ids.length;
}
const binIds = () => Object.keys(S.media).filter(id => S.media[id].bin);
// asks how to remove files, then removes them. pref: which choice comes first ('bin' or 'keep')
let REMOVING = false;
async function removeDlg(ids, pref = 'bin') {
  ids = [...new Set(ids)].filter(id => S.media[id] && !S.media[id].bin); if (!ids.length) return false;
  if (JOB) { toast('Wait for the import to finish first.'); return false; }
  const z = ids.reduce((a, id) => a + (S.media[id].z || 0), 0), shown = ids.filter(id => refsOf(id).length).length, one = ids.length === 1;
  const opts = [['bin', 'Move to the Bin'], ['keep', 'Remove from this device']]; if (pref === 'keep') opts.reverse(); opts[0][2] = true; opts.push(['cancel', 'Cancel']);
  const what = await choose({ title: one ? `Remove ${S.media[ids[0]].n}?` : `Remove ${nf(ids.length)} files (${gb(z)})?`,
    body: `<ul class="rep"><li><b>Move to the Bin</b>: ${one ? 'the file leaves' : 'the files leave'} ${shown ? (one ? 'its chat and ' : 'their chats and ') : ''}All media. From the Bin you can restore ${one ? 'it' : 'them'} to the same place, or delete ${one ? 'it' : 'them'} for good. ${one ? 'It still uses' : 'They still use'} space until then.</li>
    <li><b>Remove from this device</b>: frees ${gb(z)} now. ${shown ? (one ? 'Its message keeps' : 'Their messages keep') + ' a note of the file, and adding' : 'Adding'} the same file again brings it back.</li></ul>
    <p class="muted">Messages and their text stay either way. Your original files on the phone or computer are not touched.</p>`, options: opts });
  if (!what || what === 'cancel') return false;
  if (what === 'bin') {
    binFiles(ids); clearTimeout(saveT);
    try { await persist(); } catch (e) { toast('Could not save: ' + e.message); }
    redraw(); toast(`${one ? 'Moved' : `Moved ${nf(ids.length)} files`} to the Bin.`); return true;
  }
  progress('Removing files…', 0); REMOVING = true;
  try { await delFiles(ids, true, f => progress('Removing files…', f)); } catch (e) { closeModal(); toast('Could not remove: ' + e.message); return false; }
  finally { REMOVING = false; }
  closeModal(); redraw(); toast(`${one ? 'Removed' : `Removed ${nf(ids.length)} files`}. ${gb(z)} freed.`);
  return true;
}
// the Bin: restore files to where they were, or delete them for good
function binDlg() {
  if (JOB) return toast('Wait for the import to finish first.');
  const hid = UI.showHidden ? new Set() : hiddenIds(), use = new Map();
  for (const c of S.chats) for (const m of c.msgs) if (m.b) (use.get(m.b) || use.set(m.b, new Set()).get(m.b)).add(c);
  let hidN = 0;
  const list = binIds().map(id => ({ id, x: S.media[id], cs: [...(use.get(id) || [])] })).filter(it => { const h = it.cs.some(c => hid.has(c.id)) || it.x.bin.f.some(cid => hid.has(cid)) || (!it.cs.length && it.x.c && hid.has(it.x.c)); if (h) hidN++; return !h; }).sort((a, b) => b.x.bin.at - a.x.bin.at);
  const sel = new Set(); let lim = 200;
  const day = t => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  const row = it => { const x = it.x, vis = (/^image\//.test(x.t) && !/heic|heif/.test(x.t)) || x.th;
    return `<button class="drow gsr bnr${sel.has(it.id) ? ' on' : ''}" data-bs="${it.id}"><span class="gck">${ic('check')}</span>${vis ? `<img class="bth" alt="" data-th="${it.id}">` : ic(kIcon(x.cat))}<span><b>${esc(x.n.slice(0, 140))}</b><small>${it.cs.length ? esc(it.cs.map(c => c.title).join(', ')) : 'Not linked'} · ${size(x.z)} · deleted ${esc(day(x.bin.at))}</small></span></button>`; };
  const d = modal(`<h2>Bin</h2><p class="muted" id="bnSum"></p><div class="gselbar bnbar"><button class="btn sm" id="bnAll">Select all</button><button class="btn sm" id="bnBack" disabled>Restore</button><button class="btn sm danger" id="bnDel" disabled>Delete for good</button></div><div class="bnl" id="bnL"></div><div class="acts"><button class="btn pri" data-x>Close</button></div>`, { wide: true });
  const draw = () => {
    const z = list.reduce((a, it) => a + (it.x.z || 0), 0), sz = list.filter(it => sel.has(it.id)).reduce((a, it) => a + (it.x.z || 0), 0);
    $('#bnSum', d).textContent = list.length ? `${nf(list.length)} file${list.length > 1 ? 's' : ''}, ${gb(z)}. Files here still use space in this browser until you delete them for good.${hidN ? ` ${nf(hidN)} more from hidden chats show when hidden chats are shown.` : ''}` : `The Bin is empty.${hidN ? ` ${nf(hidN)} files from hidden chats show when hidden chats are shown.` : ''}`;
    $('#bnL', d).innerHTML = list.slice(0, lim).map(row).join('') + (list.length > lim ? `<button class="btn morebtn" id="bnMore">Show more (${nf(list.length - lim)} left)</button>` : '');
    lazy($('#bnL', d), 'bin');
    $('#bnAll', d).textContent = list.length && sel.size === list.length ? 'Clear' : 'Select all'; $('#bnAll', d).disabled = !list.length;
    $('#bnBack', d).disabled = $('#bnDel', d).disabled = !sel.size;
    $('#bnBack', d).textContent = sel.size ? `Restore ${nf(sel.size)}` : 'Restore'; $('#bnDel', d).innerHTML = `${ic('trash')}${sel.size ? `Delete ${nf(sel.size)} for good (${gb(sz)})` : 'Delete for good'}`;
  };
  d.querySelector('[data-x]').onclick = closeModal;
  d.addEventListener('click', async e => {
    const r = e.target.closest('[data-bs]'); if (r) { const id = r.dataset.bs; if (sel.has(id)) sel.delete(id); else sel.add(id); r.classList.toggle('on', sel.has(id)); draw(); return; }
    if (e.target.closest('#bnMore')) { lim += 200; draw(); return; }
    if (e.target.closest('#bnAll')) { if (sel.size === list.length) sel.clear(); else for (const it of list) sel.add(it.id); draw(); return; }
    if (e.target.closest('#bnBack')) {
      const ids = [...sel]; unbinFiles(ids); clearTimeout(saveT); try { await persist(); } catch (er) { toast('Could not save: ' + er.message); }
      closeModal(); redraw(); toast(`Restored ${ids.length === 1 ? 'the file' : nf(ids.length) + ' files'} to where ${ids.length === 1 ? 'it was' : 'they were'}.`); return;
    }
    if (e.target.closest('#bnDel')) {
      const ids = [...sel], z = ids.reduce((a, id) => a + (S.media[id].z || 0), 0);
      const ok = await ask({ title: `Delete ${ids.length === 1 ? 'this file' : nf(ids.length) + ' files'} for good?`, body: `${ids.length === 1 ? 'It is' : 'They are'} erased from this vault and ${gb(z)} is freed. Messages that showed ${ids.length === 1 ? 'it' : 'them'} say the file was deleted, and adding the same files again does not bring ${ids.length === 1 ? 'it' : 'them'} back. This cannot be undone. Your original files on the phone or computer are not touched.`, ok: 'Delete for good', danger: true });
      if (!ok) return binDlg();
      progress('Deleting…', 0); REMOVING = true;
      try { await delFiles(ids, false, f => progress('Deleting…', f)); } catch (er) { closeModal(); return toast('Could not delete: ' + er.message); } finally { REMOVING = false; }
      closeModal(); redraw(); toast(`Deleted for good. ${gb(z)} freed.`);
    }
  });
  draw();
}
// one place for everything about space: what is stored, free up space, the Bin, duplicates
function storageDlg() {
  const bins = binIds(), bz = bins.reduce((a, id) => a + (S.media[id].z || 0), 0), live = Object.keys(S.media).length - bins.length, lz = Object.values(S.media).reduce((a, x) => a + (x.bin ? 0 : x.z || 0), 0);
  const d = modal(`<h2>Storage</h2><p class="muted" id="stUse">${nf(live)} files in your chats and All media, ${gb(lz)}.</p>
    <div class="stl"><button class="strow" data-act="free">${ic('storage')}<span><b>Free up space</b><small>Choose files by import, chat, kind or size and remove them. Chats and their text stay.</small></span></button>
    <button class="strow" data-act="bin">${ic('trash')}<span><b>Bin</b><small>${bins.length ? `${nf(bins.length)} file${bins.length > 1 ? 's' : ''}, ${gb(bz)}. Restore or delete for good.` : 'Empty. Deleted files wait here until you restore them or delete them for good.'}</small></span></button>
    <button class="strow" data-act="dups">${ic('copy')}<span><b>Find duplicates</b><small>Files stored twice, and second copies linked by mistake.</small></span></button></div>
    <div class="acts"><button class="btn pri" data-x>Done</button></div>`);
  d.querySelector('[data-x]').onclick = closeModal;
  Vault.usage().then(u => { const el = $('#stUse'); if (el && u.used) el.textContent += ` This browser uses ${gb(u.used)} for the vault${u.quota ? `, of about ${gb(u.quota)} it allows` : ''}.`; });
}
function redraw() { renderList(); if (UI.chat && S.chats.includes(UI.chat)) { keepScroll(renderMsgs); if (UI.info) renderInfo($('#info .ibody') && $('#info .ibody').scrollTop); } if (!$('#gal').hidden) renderGallery($('#gal .gbody') && $('#gal .gbody').scrollTop); }
async function delFileDlg(id) { if (S.media[id] && !S.media[id].bin) { if (await removeDlg([id]) && LB) closeModal(); } }
async function delMsgDlg() {
  const c = UI.chat, i = UI.sel; if (!c || i < 0) return; const m = c.msgs[i], x = m.m && S.media[m.m];
  if (c.msgs.length < 2) return toast('This is the only message. Delete the chat instead, from its info.');
  const shared = x ? refsOf(m.m).length > 1 : false;
  const what = x && !shared
    ? await choose({ title: 'Delete this message?', body: '<p>It is removed from this vault and does not come back when you add the same export again. Your original export is not changed.</p>', options: [['both', 'Delete the message, move its file to the Bin', true], ['msg', 'Delete the message, keep the file in All media'], ['cancel', 'Cancel']] })
    : (await ask({ title: 'Delete this message?', body: `It is removed from this vault and does not come back when you add the same export again.${shared ? ' Its file stays, because another message shows it too.' : ''} Your original export is not changed.`, ok: 'Delete', danger: true })) ? 'msg' : null;
  if (!what || what === 'cancel') return;
  const fid = what === 'both' ? m.m : null;
  select(-1);
  (c.gone || (c.gone = [])).push(msgKey(m.t, sname(c, m), m));
  c.msgs.splice(i, 1); for (const o of c.msgs) delete o._qi; delete c._lc;
  if (UI.end > c.msgs.length) UI.end = c.msgs.length; if (UI.start >= UI.end) UI.start = Math.max(0, UI.end - WIN);
  UI.find = null; UI.open = new Set(); markDirty(c); rebuildPool();
  if (fid) binFiles([fid]);
  try { clearTimeout(saveT); await persist(); } catch (e) { toast('Could not save: ' + e.message); }
  redraw(); toast('Message deleted from the vault.');
}

/* ---------- the same file stored twice ---------- */
const hex = u8 => [...u8].map(b => b.toString(16).padStart(2, '0')).join('');
const HASHMAX = 256 * 1048576;
async function sha(blob) { return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer()))); }
async function hashOf(id) {
  const x = S.media[id]; if (!x) return null; if (x.h) return x.h; if (!x.z || x.z > HASHMAX) return null;
  const b = await mediaBlob(id); if (!b) return null; x.h = await sha(b); markMeta(); return x.h;
}
async function hashPool(f) {
  if (f.id) return hashOf(f.id); if (f._h) return f._h; if (!f.size || f.size > HASHMAX || !f.vf) return null;
  return (f._h = await sha(await f.vf.blob()));
}
// is the same content already linked to a message within 20 minutes of this one, in the same chat?
async function sameNearby(c, m, f) {
  const L = c.msgs; let lo = 0, hi = L.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (L[mid].t < m.t - 1200) lo = mid + 1; else hi = mid; }
  const near = [];
  for (let j = lo; j < L.length && L[j].t <= m.t + 1200; j++) { const o = L[j]; if (o !== m && o.m && S.media[o.m] && S.media[o.m].z === f.size) near.push(o.m); }
  if (!near.length) return false;
  const h = await hashPool(f); if (!h) return false;
  for (const id of near) if ((await hashOf(id)) === h) return true;
  return false;
}
// is a file with the same content already in the vault?
async function storedCopy(f, bySize) {
  const same = bySize.get(f.size); if (!same || !same.length) return null;
  const h = await hashPool(f); if (!h) return null;
  for (const id of same) if ((await hashOf(id)) === h) return id;
  return null;
}
function sizeIndex(noBin) { const m = new Map(); for (const [id, x] of Object.entries(S.media)) if (x.z && !(noBin && x.bin)) (m.get(x.z) || m.set(x.z, []).get(x.z)).push(id); return m; }
async function dupsDlg() {
  if (JOB) return toast('Wait for the import to finish first.');
  const cand = [...sizeIndex(true).entries()].filter(([z, a]) => a.length > 1 && z <= HASHMAX).map(a => a[1]);
  const job = startJob('Looking for files stored twice'); job.total = cand.reduce((a, l) => a + l.reduce((s, id) => s + S.media[id].z, 0), 0);
  const groups = [];
  try {
    for (const ids of cand) {
      const by = new Map();
      for (const id of ids) { if (job.ctl.signal.aborted) throw new DOMException('Stopped', 'AbortError'); job.say('Comparing files that have the same size…'); const h = await hashOf(id); job.tick(S.media[id].z); if (h) (by.get(h) || by.set(h, []).get(h)).push(id); }
      for (const g of by.values()) if (g.length > 1) groups.push(g);
    }
  } catch (e) { JOB = null; closeModal(); if (e.name !== 'AbortError') toast('Could not compare the files: ' + e.message); return; }
  JOB = null; closeModal();
  const refs = new Map(), inFiles = new Set();
  for (const c of S.chats) { c.msgs.forEach((m, i) => { if (m.m) (refs.get(m.m) || refs.set(m.m, []).get(m.m)).push({ c, i, m, id: m.m }); }); for (const id of c.files || []) inFiles.add(id); }
  const gap = u => { const f = S.media[u.id]; return f && f.ft != null ? Math.abs(f.ft - u.m.t) : Infinity; };
  const unlink = [], drop = [];
  for (const g of groups) {
    const uses = g.flatMap(id => refs.get(id) || []), byChat = new Map();
    for (const u of uses) (byChat.get(u.c) || byChat.set(u.c, []).get(u.c)).push(u);
    for (const list of byChat.values()) {
      list.sort((a, b) => a.m.t - b.m.t); let run = [];
      // within 20 minutes in one chat, a second copy linked by a guess (the time the phone saved it) is a wrong link
      // (a copy saved within a minute of its own message is a real second send and stays)
      const flush = () => { if (run.length > 1 && run.some(u => u.m.d)) { const keep = run.find(u => !u.m.d) || run.reduce((a, b) => gap(a) <= gap(b) ? a : b); for (const u of run) if (u !== keep && u.m.d && gap(u) > 60) unlink.push(u); } run = []; };
      for (const u of list) { if (run.length && u.m.t - run[run.length - 1].m.t > 1200) flush(); run.push(u); } flush();
    }
    const still = new Set(uses.filter(u => !unlink.includes(u)).map(u => u.id));
    const keep = g.find(id => still.has(id) || inFiles.has(id)) || g.slice().sort((a, b) => (S.media[a].ft ?? 9e12) - (S.media[b].ft ?? 9e12))[0];
    for (const id of g) if (id !== keep && !still.has(id) && !inFiles.has(id)) drop.push(id);
  }
  const compared = cand.reduce((a, l) => a + l.length, 0);
  if (!unlink.length && !drop.length) return ask({ title: 'No duplicates found', body: `${nf(compared)} files share their size with another file, and none of them is a second copy that can go. A photo that was really sent more than once keeps every message.`, ok: 'OK', cancel: 'Close' });
  const freed = drop.reduce((a, id) => a + (S.media[id].z || 0), 0), chats = [...new Set(unlink.map(u => u.c.title))];
  const ok = await ask({ title: 'Clean up duplicates?', ok: 'Clean up', body: `<ul class="rep">${unlink.length ? `<li><b>${nf(unlink.length)}</b> message${unlink.length > 1 ? 's show' : ' shows'} a second copy of a photo or file that a message a few minutes away already shows. Those links were guessed from the time the phone saved the file, so they are removed and the message gets “Choose a file” again. In: ${esc(chats.slice(0, 8).join(', '))}${chats.length > 8 ? ` and ${chats.length - 8} more` : ''}.</li>` : ''}${drop.length ? `<li><b>${nf(drop.length)}</b> extra cop${drop.length > 1 ? 'ies' : 'y'} of files that are already stored ${drop.length > 1 ? 'are' : 'is'} deleted, ${gb(freed)}. Messages keep their file.</li>` : ''}</ul><p class="muted">A photo that was really sent more than once keeps every message. Your original files are not changed.</p>` });
  if (!ok) return;
  for (const u of unlink) { delete u.m.m; delete u.m.d; markDirty(u.c); }
  try { if (drop.length) await delFiles(drop); else { rebuildPool(); clearTimeout(saveT); await persist(); } } catch (e) { return toast('Could not finish: ' + e.message); }
  const pl = (n, one, many) => nf(n) + ' ' + (n === 1 ? one : many);
  redraw(); toast('Cleaned up: ' + [unlink.length && pl(unlink.length, 'wrong link removed', 'wrong links removed'), drop.length && pl(drop.length, 'extra copy deleted', 'extra copies deleted')].filter(Boolean).join(', ') + '.');
}

/* ---------- free up space: remove files by import, chat, kind or size ---------- */
function fileUse() { const u = new Map(), add = (id, c) => (u.get(id) || u.set(id, new Set()).get(id)).add(c); for (const c of S.chats) { for (const m of c.msgs) if (m.m) add(m.m, c); for (const id of c.files || []) add(id, c); } return u; }
function freeDlg() {
  if (JOB) return toast('Wait for the import to finish first.');
  const use = fileUse(), hid = UI.showHidden ? new Set() : hiddenIds(), skipped = { n: 0 };
  const all = [];
  for (const [id, x] of Object.entries(S.media)) {
    if (x.bin) continue;
    const cs = use.get(id); if (cs ? [...cs].some(c => hid.has(c.id)) : x.c && hid.has(x.c)) { skipped.n++; continue; }
    all.push({ id, x, cs: cs || null, cat: catOfMeta(x) });
  }
  const imps = (S.settings.imps || []).map(r => ({ ...r, n: all.filter(f => f.x.imp === r.id).length })).filter(r => r.n).reverse(), old = all.filter(f => !f.x.imp).length;
  const chats = S.chats.filter(c => !hid.has(c.id) && all.some(f => f.cs && f.cs.has(c))).sort((a, b) => a.title.localeCompare(b.title));
  const cats = Object.keys(CATS).filter(k => all.some(f => f.cat === k));
  const st = { imp: '', chat: '', cats: new Set(cats), min: 0 };
  const day = t => new Date(t).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  const d = modal(`<h2>Free up space</h2><p>Remove files from the vault on this device. Chats, messages, their text and links stay. Choose which files:</p>
    <label class="fld"><span>Added</span><select id="frImp"><option value="">Any time</option>${imps.map(r => `<option value="${r.id}">${esc(day(r.at))} · ${esc(r.what || 'files')} · ${nf(r.n)} file${r.n > 1 ? 's' : ''}</option>`).join('')}${old && imps.length ? `<option value="-">Before imports were recorded · ${nf(old)} files</option>` : ''}</select>${imps.length ? '' : '<small>Imports are recorded from this version on. Earlier files can be chosen by chat, kind and size.</small>'}</label>
    <label class="fld"><span>Chat</span><select id="frChat"><option value="">Every chat</option><option value="-">Not linked to any chat</option>${chats.map(c => `<option value="${c.id}">${esc(c.title)}</option>`).join('')}</select></label>
    <div class="fld"><span>Kinds</span><div class="frk">${cats.map(k => `<label class="chk"><input type="checkbox" value="${k}" checked><span>${esc(CATS[k])}</span></label>`).join('')}</div></div>
    <label class="fld"><span>Size</span><select id="frMin"><option value="0">Any size</option><option value="1048576">Bigger than 1 MB</option><option value="10485760">Bigger than 10 MB</option><option value="104857600">Bigger than 100 MB</option></select></label>
    <p class="frsum" id="frSum"></p>${skipped.n ? `<p class="muted">${nf(skipped.n)} file${skipped.n > 1 ? 's' : ''} of hidden chats ${skipped.n > 1 ? 'are' : 'is'} left alone. Show hidden chats first to include them.</p>` : ''}
    <div class="acts"><button class="btn" data-x>Cancel</button><button class="btn danger" id="frGo">Remove</button></div>`);
  const pick = () => all.filter(f => (!st.imp || (st.imp === '-' ? !f.x.imp : f.x.imp === st.imp)) && (!st.chat || (st.chat === '-' ? !f.cs : f.cs && [...f.cs].some(c => c.id === st.chat))) && st.cats.has(f.cat) && (f.x.z || 0) > st.min);
  const draw = () => { const l = pick(), z = l.reduce((a, f) => a + (f.x.z || 0), 0); $('#frSum').innerHTML = l.length ? `<b>${nf(l.length)}</b> file${l.length > 1 ? 's' : ''}, <b>${gb(z)}</b>` : 'No files match.'; $('#frGo').disabled = !l.length; $('#frGo').textContent = l.length ? `Remove ${nf(l.length)}` : 'Remove'; };
  d.querySelector('[data-x]').onclick = closeModal;
  d.addEventListener('change', e => { const t = e.target; if (t.id === 'frImp') st.imp = t.value; else if (t.id === 'frChat') st.chat = t.value; else if (t.id === 'frMin') st.min = +t.value; else if (t.closest('.frk')) { if (t.checked) st.cats.add(t.value); else st.cats.delete(t.value); } draw(); });
  $('#frGo').onclick = () => { const ids = pick().map(f => f.id); closeModal(); removeDlg(ids, 'keep'); };
  draw();
}

/* ---------- choosing a new version by hand ---------- */
async function checkUpd() {
  if (!SWOK) return toast('Updates work in the installed app or on the https page.');
  if (UPD) return updDlg();
  const reg = await navigator.serviceWorker.getRegistration().catch(() => null);
  if (!reg) return toast('The app is not ready for updates yet. Reload the page and try again.');
  progress('Checking for a new version…', null);
  try { await reg.update(); } catch { closeModal(); return toast('Could not check. Are you online?'); }
  updAt = Date.now(); const saw = !!reg.installing;
  for (let i = 0; i < 150 && !UPD && reg.installing; i++) await sleep(200);
  if (!UPD && reg.waiting && navigator.serviceWorker.controller) { UPD = reg.waiting; $('#upd').hidden = false; }
  closeModal();
  if (UPD) return updDlg();
  if (saw) return toast('A new version was found but did not finish downloading. Try again in a moment.');
  const cur = await swAsk(navigator.serviceWorker.controller, { t: 'ver' });
  ask({ title: 'You have the latest version', body: `Version ${esc(cur ? String(cur.v).replace(/^cv-/, '') : '')}. Nothing newer is published. When there is, a bar at the bottom offers it, and nothing changes until you choose Update.`, ok: 'OK', cancel: 'Close' });
}

/* ---------- fingerprint, face or screen-lock unlock (passkey PRF) ---------- */
const BIO_OK = !!(window.PublicKeyCredential && navigator.credentials && window.isSecureContext);
async function bioReady() { if (!BIO_OK) return null; try { return await Vault.bioInfo(); } catch { return null; } }
const bioDue = b => !!(b.days && Date.now() - b.pw > b.days * 864e5);
async function prfGet(cred, salt) {
  const a = await navigator.credentials.get({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), allowCredentials: [{ type: 'public-key', id: cred }], userVerification: 'required', timeout: 120000, extensions: { prf: { eval: { first: salt } } } } });
  const r = a && a.getClientExtensionResults().prf, out = r && r.results && r.results.first;
  if (!out) throw new Error('This device did not give the key back, so device unlock does not work here. Use your passphrase.');
  return new Uint8Array(out);
}
// On a computer the fingerprint prompt opens by itself: when the app starts, when you come back to its window,
// or when the mouse moves after the vault locked itself for inactivity. Not right after you lock it yourself.
let gateWhy = 'start', bioArm = null;
const UNLOCK_SUB = 'Enter your passphrase to open them.';
async function gateBio() {
  const b = $('#gBio'), or = $('#gOr'); b.hidden = true; or.hidden = true; bioArm = null;
  const why = gateWhy; gateWhy = 'manual';
  if ($('#gUnlock').hidden) return;
  const info = await bioReady(); if (!info || $('#gUnlock').hidden || K) return;
  const due = bioDue(info); b.hidden = false; or.hidden = due; b.disabled = due;
  b.lastElementChild.textContent = due ? `Enter your passphrase: it is asked every ${info.days} days` : 'Unlock with fingerprint or screen lock';
  if (!due && $('#gSub').textContent === UNLOCK_SUB) $('#gSub').textContent = 'Use your fingerprint or screen lock, or your passphrase.';
  if (due || coarse) return;
  bioArm = { focus: true, move: why === 'idle' ? 0 : -1 };
  if (why === 'start') bioAuto();
}
function bioAuto() {
  if (!bioArm || K || $('#gUnlock').hidden || $('#gBio').hidden || $('#gBio').disabled || document.hidden || !document.hasFocus() || $('#gPass').value) return;
  bioArm = null; bioUnlock(true);
}
async function bioUnlock(auto) {
  const info = await bioReady(); if (!info || bioDue(info) || K) return;
  const b = $('#gBio'); b.disabled = true; $('#gErr').textContent = ''; const t0 = Date.now();
  try {
    if (!(await takeLock())) throw new Error(OTHER_TAB);
    try { const prf = await prfGet(unb64(info.cred), unb64(info.salt)); await Vault.bioUnlock(prf); }
    catch (e) { freeLock(); throw e; }
    $('#gProgT').textContent = 'Opening your chats…';
    await afterOpen(kdfBar($('#gProg')));
  } catch (e) {
    $('#gProg').hidden = true; $('#gProgT').textContent = '';
    if (e && e.name === 'NotAllowedError') {
      // a prompt that timed out means nobody was there: ask again once the mouse moves
      if (auto && Date.now() - t0 > 100e3) bioArm = { focus: false, move: 0 };
      $('#gErr').textContent = auto ? '' : 'Device unlock was cancelled or timed out.';
    } else $('#gErr').textContent = e.message;
  }
  finally { b.disabled = false; }
}
async function bioDlg() {
  if (!BIO_OK) return ask({ title: 'Not available here', body: 'This browser cannot use passkeys, so only the passphrase works.', ok: 'OK', cancel: 'Close' });
  const info = await bioReady();
  if (info) {
    const r = await choose({ title: 'Fingerprint or screen-lock unlock', body: `<p>On for this device since ${esc(new Date(info.at).toLocaleDateString())}. ${info.days ? `Your passphrase is asked every ${info.days} days.` : 'Your passphrase is not asked again while this is on.'}</p>`, options: [['off', 'Turn off on this device', true], ['cancel', 'Close']] });
    if (r === 'off') { await Vault.bioRemove(); toast('Turned off. You can also delete the “Chat Vault” passkey from your password manager.'); }
    return;
  }
  const d = modal(`<h2>Unlock with fingerprint or screen lock</h2>
    <p>This device keeps a passkey for Chat Vault. When you unlock, the device checks your fingerprint, face or screen lock, and only then gives back the secret that opens the vault. Your passphrase is not stored and keeps working.</p>
    <p class="muted">Anyone who knows this device's PIN, pattern or password can use this too, because devices accept the screen lock in place of a fingerprint. It is set up on this device only and is not part of backups.</p>
    <label class="fld"><span>Ask for the passphrase again</span><select id="bDays"><option value="7" selected>Every 7 days (recommended)</option><option value="30">Every 30 days</option><option value="0">Never</option></select></label>
    <div class="acts"><button class="btn" data-x>Cancel</button><button class="btn pri" id="bGo">Continue</button></div>`);
  d.querySelector('[data-x]').onclick = closeModal;
  $('#bGo').onclick = async () => {
    const days = +$('#bDays').value; closeModal();
    let err = '', pass;
    for (;;) { const r = await passModal({ mode: 'current', err }); if (!r) return; progress('Checking your passphrase…', 0); const ok = await Vault.verify(r.pass, f => progress('Checking your passphrase…', f)).catch(() => false); closeModal(); if (ok) { pass = r.pass; break; } err = 'That passphrase is not right.'; }
    const salt = crypto.getRandomValues(new Uint8Array(32));
    let cred, prf;
    try {
      const c = await navigator.credentials.create({ publicKey: { rp: { name: 'Chat Vault' }, user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'Chat Vault', displayName: 'Chat Vault' }, challenge: crypto.getRandomValues(new Uint8Array(32)), pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', residentKey: 'preferred', userVerification: 'required' }, attestation: 'none', timeout: 120000, extensions: { prf: { eval: { first: salt } } } } });
      const ex = c.getClientExtensionResults().prf;
      if (!ex || ex.enabled === false) throw new Error('This device made a passkey but cannot use it to unlock the vault. Only the passphrase works here. You can delete the “Chat Vault” passkey from your password manager.');
      cred = new Uint8Array(c.rawId);
      prf = ex.results && ex.results.first ? new Uint8Array(ex.results.first) : await prfGet(cred, salt);
    } catch (e) { return toast(e && e.name === 'NotAllowedError' ? 'Cancelled.' : e.message); }
    progress('Setting it up…', 0);
    try { await Vault.bioEnroll(pass, cred, salt, prf, days, f => progress('Setting it up…', f)); closeModal(); toast('Done. Next time, unlock with your fingerprint or screen lock.'); }
    catch (e) { closeModal(); toast(e.message); }
  };
}

/* ---------- actions & events ---------- */
let INSTALL = null;
async function act(a) {
  const c = UI.chat;
  switch (a) {
    case 'pick-files': $('#inFiles').click(); return;
    case 'pick-dir': $('#inDir').click(); return;
    case 'import': return importDlg();
    case 'settings': return settings();
    case 'lock': return lockBtn();
    case 'backup': return backup();
    case 'back': $('#main').classList.remove('open'); select(-1); closeBars(); return;
    case 'find': return $('#findBar').hidden ? openBar('findBar') : closeBars(true);
    case 'date': return $('#dateBar').hidden ? openBar('dateBar') : closeBars();
    case 'bar-x': return closeBars(true);
    case 'find-up': return stepFind(-1);
    case 'find-down': return stepFind(1);
    case 'date-go': return goDate();
    case 'date-first': return jumpTo(0);
    case 'date-last': return jumpTo(c.msgs.length - 1);
    case 'info': UI.info = !UI.info; if (UI.info) renderInfo(); else $('#info').hidden = true; return;
    case 'info-x': UI.info = false; $('#info').hidden = true; return;
    case 'sel-x': return select(-1);
    case 'sel-info': { const si = UI.sel, m = c.msgs[si], n = sname(c, m), d = D(m.t), fl = [m.f & 16 && 'Forwarded', m.f & 2 && 'Edited', m.f & 4 && 'Starred', m.f & 1 && 'Deleted'].filter(Boolean), x = m.m && S.media[m.m];
      const dl = modal(`<h2>Message info</h2><ul class="rep"><li><b>From:</b> ${esc(isMe(n) ? 'You' : n)}</li><li><b>Sent:</b> ${WD[d.getUTCDay()]}, ${esc(longDate(m.t))} at ${esc(hms(m.t))}</li>${fl.length ? `<li><b>Marked:</b> ${fl.join(', ')}</li>` : ''}${m.f & 8 ? `<li><b>Attachment:</b> ${esc(KIND[m.k] || 'Media')}${m.n ? ' · ' + esc(m.n) : ''}${x ? ` · ${esc(x.n)}, ${size(x.z)}${x.ft != null ? ', saved on the phone ' + esc(shortDate(x.ft) + ' ' + hm(x.ft)) : ''}${m.d ? ' · matched automatically by time, so check it' : ''}` : m.b && S.media[m.b] ? ` · ${esc(S.media[m.b].n)}, in the Bin` : m.xd ? ' · deleted from this vault' : m.o ? ` · ${esc(splitSrc(m.o)[0])}, removed from this vault to save space` : ' (not linked to a file)'}</li>` : ''}</ul><p class="hint">Exports do not include when a message was delivered or read.</p><div class="acts">${x ? '<button class="btn" id="miUn">Unlink file</button>' : ''}${m.f & 8 && POOL.files.length ? `<button class="btn" id="miPick">${m.m ? 'Choose a different file' : 'Choose a file'}</button>` : ''}<button class="btn pri" data-x>OK</button></div>`);
      dl.querySelector('[data-x]').onclick = closeModal;
      const pb = dl.querySelector('#miPick'); if (pb) pb.onclick = () => { closeModal(); pickDlg(si, !!m.m); };
      const ub = dl.querySelector('#miUn'); if (ub) ub.onclick = () => { closeModal(); detach(c, m); keepScroll(renderMsgs); if (UI.info) renderInfo(); toast('Unlinked. The file stays in All media, under “Not linked”.'); };
      return; }
    case 'to-end': { const n = c.msgs.length; if (UI.end < n) { UI.start = Math.max(0, n - WIN); UI.end = n; renderMsgs(); } const b = $('#msgs'); b.scrollTop = b.scrollHeight; fab(); return; }
    case 'pin': if (c.p) delete c.p; else c.p = Date.now(); sortChats(); renderList(); renderInfo($('#info .ibody') && $('#info .ibody').scrollTop); markDirty(c); toast(c.p ? 'Chat pinned' : 'Chat unpinned'); return;
    case 'archive': if (c.a) delete c.a; else c.a = 1; renderList(); renderInfo($('#info .ibody') && $('#info .ibody').scrollTop); markDirty(c); toast(c.a ? 'Chat archived' : 'Chat unarchived'); return;
    case 'gallery': return openGallery();
    case 'gal-x': return closeGal();
    case 'ipage-x': UI.ipage = null; UI.gridN = 300; return renderInfo();
    case 'more-grid': { UI.gridN += 300; if (!$('#gal').hidden) renderGallery($('#gal .gbody').scrollTop); else renderInfo($('#info .ibody') && $('#info .ibody').scrollTop); return; }
    case 'archived': UI.archived = true; renderList(); $('#list').scrollTop = 0; return;
    case 'arch-back': UI.archived = false; renderList(); return;
    case 'sel-star': { const i = UI.sel, m = c.msgs[i]; m.f = (m.f | 0) ^ 4; if (!m.f) delete m.f; keepScroll(renderMsgs); select(i); markDirty(c); toast(m.f & 4 ? 'Starred' : 'Unstarred'); if (UI.filter === 'starred') renderList(); return; }
    case 'sel-copy': { const m = c.msgs[UI.sel], t = m.x || m.n || ''; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Copied'), () => toast('Copying was blocked here. Select the text and copy it instead.')); return select(-1); }
    case 'show-hidden': return showHidden();
    case 'hide-hidden': UI.showHidden = false; if (c && c.h) closeChat(); else { renderList(); if (!c) showEmpty(); } return;
    case 'rename': return rename();
    case 'hide': return toggleHide();
    case 'merge': return mergeDlg();
    case 'theirs': return theirsDlg();
    case 'sel-del': return delMsgDlg();
    case 'upd': return updDlg();
    case 'dups': closeModal(); return dupsDlg();
    case 'free': closeModal(); return freeDlg();
    case 'storage': closeModal(); return storageDlg();
    case 'bin': closeModal(); return binDlg();
    case 'chk-upd': closeModal(); return checkUpd();
    case 'g-sel': UI.gsel = new Set(); return renderGallery($('#gal .gbody').scrollTop);
    case 'g-sel-x': UI.gsel = null; return renderGallery($('#gal .gbody').scrollTop);
    case 'g-sel-all': { const it = galItems()[UI.gtab] || []; const on = it.every(x => UI.gsel.has(x.id)); for (const x of it) on ? UI.gsel.delete(x.id) : UI.gsel.add(x.id); return renderGallery($('#gal .gbody').scrollTop); }
    case 'g-sel-del': { if (!UI.gsel || !UI.gsel.size) return toast('Tap files to select them first.'); const ids = [...UI.gsel]; if (await removeDlg(ids)) { UI.gsel = null; renderGallery($('#gal .gbody') && $('#gal .gbody').scrollTop); } return; }
    case 'bio': closeModal(); return bioDlg();
    case 'g-bio': return bioUnlock();
    case 'delete': return delChat();
    case 'g-restore': case 'm-restore': closeModal(); $('#inRestore').click(); return;
    case 'g-legacy': $('#inLegacy').click(); return;
    case 'g-erase': case 'm-erase': closeModal(); return eraseVault();
    case 'm-pass': closeModal(); return changePass();
    case 'm-backup': closeModal(); return backup();
    case 'install': closeModal(); if (INSTALL) { const p = INSTALL; INSTALL = null; p.prompt(); } return;
  }
}
function bind() {
  for (const el of $$('[data-ic]')) el.outerHTML = ic(el.dataset.ic, el.className);
  for (const el of $$('[data-art]')) el.innerHTML = ART;
  if (coarse) for (const el of $$('[data-desk]')) el.hidden = true;
  document.addEventListener('click', e => {
    const t = e.target;
    if (t === $('#modal')) { dismiss(); return; }
    const a = t.closest('[data-act]'); if (a) { e.preventDefault(); act(a.dataset.act); return; }
    const tb = t.closest('[data-tab]'); if (tb) { UI.tab = tb.dataset.tab; UI.gridN = 300; renderInfo(); return; }
    const ip = t.closest('[data-ipage]'); if (ip) { UI.ipage = ip.dataset.ipage; UI.tab = 'media'; UI.gridN = 300; renderInfo(); return; }
    const gt = t.closest('[data-gtab]'); if (gt) { UI.gtab = gt.dataset.gtab; UI.gridN = 300; renderGallery(); return; }
    const gl = t.closest('[data-glink]'); if (gl) { UI.galLink = gl.dataset.glink; UI.gridN = 300; renderGallery(); return; }
    const go = t.closest('[data-go]'); if (go) { const [cid, gi] = go.dataset.go.split(':'), gc = S.chats.find(x => x.id === cid); if (gc) { if (matchMedia('(max-width:760px)').matches || gc !== UI.chat) { UI.info = false; $('#info').hidden = true; } openChat(gc, +gi); } return; }
    const pkb = t.closest('[data-pack]'); if (pkb) { openPack(pkb.dataset.pack); return; }
    const jp = t.closest('[data-jump]'); if (jp) { if (matchMedia('(max-width:760px)').matches) { UI.info = false; $('#info').hidden = true; } jumpTo(+jp.dataset.jump); return; }
    const rm = t.closest('[data-more]'); if (rm) { UI.open.add(+rm.dataset.more); keepScroll(renderMsgs); return; }
    const f = t.closest('[data-f]'); if (f) { UI.filter = f.dataset.f; $$('.chips [data-f]').forEach(x => x.classList.toggle('on', x === f)); renderList(); return; }
    const it = t.closest('[data-c]'); if (it) { const c = S.chats.find(x => x.id === it.dataset.c); if (c) openChat(c); return; }
    const r = t.closest('[data-r]'); if (r) { const [id, i] = r.dataset.r.split(':'), c = S.chats.find(x => x.id === id); if (c) openResult(c, +i); return; }
    const ub = t.closest('[data-unbin]'); if (ub) { if (unbinFiles([ub.dataset.unbin])) { clearTimeout(saveT); persist().catch(er => toast('Could not save: ' + er.message)); redraw(); toast('Restored.'); } return; }
    const gs = t.closest('[data-gs]'); if (gs) { if (UI.gsel) { const id = gs.dataset.gs; if (UI.gsel.has(id)) UI.gsel.delete(id); else UI.gsel.add(id); gs.classList.toggle('on', UI.gsel.has(id)); const n = $('#gsN'); if (n) n.textContent = gsLabel(); } return; }
    const v = t.closest('[data-view]'); if (v) { viewMedia(v.dataset.view, v.dataset.vc); return; }
    const dv = t.closest('[data-doc]'); if (dv) { viewDoc(dv.dataset.doc); return; }
    const pdf = t.closest('[data-pdf]'); if (pdf) { openPdf(pdf.dataset.pdf); return; }
    const op = t.closest('[data-open]'); if (op) { saveMedia(op.dataset.open); return; }
    const pk = t.closest('[data-pick]'); if (pk) { pickDlg(+pk.dataset.pick); return; }
    const q = t.closest('.quote.link'); if (q) { jumpTo(+q.dataset.q); return; }
    if (t.closest('a,video,audio,button,input,select,label,.dlg')) return;
    const row = t.closest('#msgs .row'); if (row && !String(getSelection()).trim()) { const i = +row.dataset.i; select(i === UI.sel ? -1 : i); }
  });
  document.addEventListener('keydown', e => {
    if (LB && !$('#modal').hidden && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); stepLB(e.key === 'ArrowRight' ? 1 : -1); return; }
    if (e.key !== 'Escape') return;
    if (dismiss()) return;
    if (!$('#veil').hidden) return veil(false);
    if (UI.sel >= 0) return select(-1);
    if (!$('#findBar').hidden || !$('#dateBar').hidden) return closeBars(true);
    if (UI.info) { UI.info = false; $('#info').hidden = true; return; }
    if (UI.gsel && !$('#gal').hidden) { UI.gsel = null; renderGallery($('#gal .gbody').scrollTop); }
  });
  document.addEventListener('change', e => { if (e.target.id === 'galChat') { UI.galChat = e.target.value; UI.gridN = 300; renderGallery(); } });
  let qT = 0; $('#q').addEventListener('input', e => { clearTimeout(qT); qT = setTimeout(() => { UI.q = e.target.value; renderList(); }, 180); });
  let fT = 0; $('#findIn').addEventListener('input', e => { clearTimeout(fT); fT = setTimeout(() => runFind(e.target.value), 250); });
  $('#findIn').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(fT); if (!UI.find || UI.find.q !== e.target.value.trim()) runFind(e.target.value); else stepFind(e.shiftKey ? 1 : -1); } });
  $('#dateIn').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); goDate(); } });
  $('#inFiles').onchange = e => { const l = [...e.target.files].map(f => ({ file: f, path: f.name })); e.target.value = ''; closeModal(); handleFiles(l); };
  $('#inDir').onchange = e => { const l = [...e.target.files].map(f => ({ file: f, path: f.webkitRelativePath || f.name })); e.target.value = ''; closeModal(); handleFiles(l); };
  $('#inRestore').onchange = e => { const l = [...e.target.files]; e.target.value = ''; if (l.length) restoreDlg(l); };
  $('#inTheirs').onchange = e => { const t = e.target, l = [...t.files].map(f => ({ file: f, path: f.name })), cid = t.dataset.c; t.value = ''; delete t.dataset.c; if (l.length && cid) handleFiles(l, { into: cid }); };
  $('#inLegacy').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) legacyDlg(f); };
  const busyBtn = (b, on, label) => { b.disabled = on; b.textContent = label; };
  $('#gForm').onsubmit = async e => {
    e.preventDefault(); const p = $('#gPass').value; if (!cleanPass(p)) { if (!$('#gBio').hidden && !$('#gBio').disabled) bioUnlock(); return; } hidePass();
    const b = $('#gGo'); busyBtn(b, true, 'Unlocking…'); $('#gErr').textContent = ''; $('#gProgT').textContent = 'Checking your passphrase…';
    try { await gateUnlock(p); $('#gPass').value = ''; }
    catch (err) { $('#gErr').textContent = err.message; $('#gProg').hidden = true; $('#gProgT').textContent = ''; $('#gPass').select(); }
    finally { busyBtn(b, false, 'Unlock'); }
  };
  const p1 = $('#gcP1'); p1.oninput = () => { const s = strength(p1.value); $('#gcM').style.width = s.p + '%'; $('#gcM').dataset.l = s.l; $('#gcH').textContent = s.t; };
  $('#gcForm').onsubmit = async e => {
    e.preventDefault(); const v = p1.value, er = $('#gcErr');
    if (cleanPass(v).length < 10) return (er.textContent = 'Use at least 10 characters.');
    if (cleanPass(v) !== cleanPass($('#gcP2').value)) return (er.textContent = 'The two entries are different.');
    const b = $('#gcGo'); busyBtn(b, true, 'Creating…'); er.textContent = '';
    try { await gateCreate(v); p1.value = ''; $('#gcP2').value = ''; }
    catch (err) { er.textContent = err.message; $('#gcProg').hidden = true; }
    finally { busyBtn(b, false, 'Create vault'); }
  };
  const hasFiles = e => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
  let dn = 0;
  addEventListener('dragenter', e => { if (!hasFiles(e)) return; e.preventDefault(); dn++; if (K) $('#dropov').hidden = false; });
  addEventListener('dragover', e => { if (!hasFiles(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = K ? 'copy' : 'none'; });
  addEventListener('dragleave', e => { if (!hasFiles(e)) return; if (--dn <= 0) { dn = 0; $('#dropov').hidden = true; } });
  addEventListener('drop', e => { if (!hasFiles(e)) return; e.preventDefault(); dn = 0; $('#dropov').hidden = true; if (!K) return toast('Unlock or create your vault first.'); collectDrop(e.dataTransfer).then(handleFiles, err => toast('Could not read the dropped files: ' + err.message)); });
  let lastAct = Date.now(); const touch = () => { lastAct = Date.now(); };
  for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(ev, touch, { passive: true, capture: true });
  $('#msgs').addEventListener('scroll', () => { touch(); fab(); }, { passive: true });
  const idle = () => { if (JOB) { touch(); return; } if (K && S.settings.lock > 0 && Date.now() - lastAct > S.settings.lock * 60000) lock('idle'); };
  setInterval(idle, 10000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { veil(true); if (K) persist().catch(() => {}); } else idle(); });
  addEventListener('pagehide', () => { if (K) persist().catch(() => {}); });
  addEventListener('blur', () => veil(true)); addEventListener('focus', () => { veil(false); if (bioArm && bioArm.focus) setTimeout(bioAuto, 150); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && bioArm && bioArm.focus) setTimeout(bioAuto, 150); });
  let mv = null; $('#gate').addEventListener('pointermove', e => { if (!bioArm || bioArm.move < 0 || e.pointerType !== 'mouse') { mv = null; return; } if (!mv) { mv = [e.clientX, e.clientY]; return; } if (Math.hypot(e.clientX - mv[0], e.clientY - mv[1]) > 24) { mv = null; bioAuto(); } });
  $('#gPass').addEventListener('input', () => { bioArm = null; });
  $('#veil').addEventListener('click', () => veil(false));
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); INSTALL = e; });
  addEventListener('beforeunload', e => { if (JOB) { e.preventDefault(); e.returnValue = ''; } });
}
async function init() {
  bind();
  const need = [window.crypto && crypto.subtle, typeof DecompressionStream !== 'undefined', typeof CompressionStream !== 'undefined', window.indexedDB, window.Worker];
  if (need.some(x => !x)) { showGate('create'); $('#gTitle').textContent = 'This browser is too old for Chat Vault'; $('#gSub').textContent = 'Please open it in an up-to-date Chrome, Edge, Brave, Firefox or Safari.'; $('#gCreate').hidden = true; return; }
  swSetup(); backSetup(); eyes();
  showGate((await Vault.head()) ? 'unlock' : 'create');
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.__cv = { get S() { return S; }, get K() { return K; }, get F() { return F; }, get UI() { return UI; }, get POOL() { return POOL; }, get JOB() { return JOB; }, Vault, persist, loadAll, handleFiles, buildChat, zipOpen, rebuildPool, lock };
}
init();
})();
