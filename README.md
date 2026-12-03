# Chat Vault

An installable offline web app for reading exported WhatsApp chats together with the phone's media folder. Everything is parsed, encrypted and stored on the device; the app has no server side and its Content Security Policy blocks every outgoing connection.

## Features

- Imports chat exports (`.zip`, `.txt`, `.md`) and the WhatsApp media folder, as a folder or as a zip of it (ZIP64 supported, large entries are streamed).
- Recognises the media folder layout: Images, Video, Audio, Voice Notes, Video Notes, Documents, Animated Gifs, Stickers, Sticker Packs (`.was`), Profile Photos, Wallpaper, `.Statuses`, AI Media, Business variants, `Sent` and `Private` subfolders.
- Links media to messages by file name, then by the time the phone saved the file, then by exact per-day counts. Anything left over stays in the vault as "Not linked" and can be attached from the message with a picker (close in time, within three days, or browse by month).
- All media view with categories, linked / not linked filters, per-chat filter and a lightbox.
- Search across all chats, starred messages, hidden chats (need the passphrase), archive, pin, rename, merge exports of the same chat.
- Incremental saves: only changed chats and metadata are re-encrypted.
- Encrypted backups to `.cvb` files (split into ~1 GB parts), restore, and import of vault files from the earlier single-page version.

## Security model

| Piece | Choice |
| --- | --- |
| Passphrase → key | Argon2id (RFC 9106), 128 MiB, 3 passes, 1 lane, 16-byte salt, vault id as associated data. Runs in a worker; the block function is a small WebAssembly module with a pure JS fallback. |
| Key hierarchy | The Argon2id output only wraps a random 256-bit master key (AES-256-GCM). HKDF-SHA256 derives separate non-extractable record and file keys. Changing the passphrase re-wraps the master key. |
| Records | Chats, settings and media metadata are gzip'd JSON, AES-256-GCM, bound to their record name through AAD. |
| Files | 1 MiB chunks, AES-256-GCM, AAD = file id, chunk index and chunk count, last chunk padded to 4 KiB. Thumbnails are encrypted the same way. |
| Storage | IndexedDB (`chat-vault-2`). Persistent storage is requested. Only one tab can hold the vault open (Web Locks). |
| Page | Strict CSP (`connect-src 'none'`, no inline scripts, no frames), no referrer, frame busting, auto-lock after inactivity, blur when hidden. |
| Backups | The stored ciphertext is copied as is, so a backup opens with the same passphrase. Restore checks every part and decrypts the main record before replacing anything. |

Nothing can recover a forgotten passphrase.

## Layout

```
index.html            shell and CSP
app.css               styles
app.js                UI, parsing, import and linking
vault.js              encrypted storage, backups
argon2.js             Argon2id / BLAKE2b (WASM G function + JS fallback)
kdf-worker.js         runs Argon2id off the main thread
sw.js                 caches the app files for offline use
manifest.webmanifest  install metadata
_headers              response headers for static hosts that support them
tools/build_wasm.py   rebuilds the WebAssembly block embedded in argon2.js
tools/make_icons.py   draws the icons in icons/
```

## Running

Serve the folder over HTTPS (or `localhost`) from any static host, open it, create a vault, then add chats and media with **+**. Service workers need a secure origin; opening `index.html` from disk is not supported.

```
python -m http.server 8000 --bind 127.0.0.1
```

Browsers: current Chrome, Edge, Brave, Firefox and Safari. Choosing a whole folder needs a desktop browser; on phones, add zips.
