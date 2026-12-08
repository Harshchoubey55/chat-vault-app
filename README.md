# Chat Vault

An installable offline web app for reading exported WhatsApp chats together with the phone's media folder. Everything is parsed, encrypted and stored on the device; the app has no server side and its Content Security Policy blocks every outgoing connection.

## Why

This grew out of [Chat Vault](https://github.com/Harshchoubey55/chat-vault), a single HTML file I wrote after WhatsApp on my phone opened on the setup screen and the newest backup turned out to be months old. The chats survived as exports from the desktop client; the full story is in that README. The single file was enough to read them. Reading them together with the phone's media folder, thousands of photos, videos and voice notes, and on the phone itself, needed more: storage that copes with gigabytes, an app that installs and works offline, and stronger key derivation.

## Which one to use

| | Single file ([chat-vault](https://github.com/Harshchoubey55/chat-vault)) | This app |
| --- | --- | --- |
| Setup | Download one HTML file and open it. Nothing to host. | Serve the folder from any static host (or use a hosted copy), then install it. |
| Media | Whatever is inside the chat exports | Also the whole WhatsApp media folder, linked to the right messages |
| Size it handles | Fine for chats and modest media | Built for gigabytes: chunked storage, streamed zips, backups split into parts |
| Passphrase → key | PBKDF2-SHA256, 600,000 iterations | Argon2id, 128 MiB |
| Moving between devices | Carry the encrypted vault file | Encrypted backup files |
| Extras | Search, stars, jump to date, merge exports | All of that, plus All media, documents opened in place, Bin, free up space, duplicate clean-up, fingerprint unlock, updates only when you approve |

Both run entirely in the browser and block every outgoing connection.

## Features

- Imports chat exports (`.zip`, `.txt`, `.md`) and the WhatsApp media folder, as a folder or as a zip of it (ZIP64 supported, large entries are streamed).
- Recognises the media folder layout: Images, Video, Audio, Voice Notes, Video Notes, Documents, Animated Gifs, Stickers, Sticker Packs (`.was`), Profile Photos, Wallpaper, `.Statuses`, AI Media, Business variants, `Sent` and `Private` subfolders.
- Links media to messages by file name, then by the time the phone saved the file, then by exact per-day counts. Anything left over stays in the vault as "Not linked" and can be attached from the message with a picker (close in time, within three days, or browse by month).
- All media view with categories, linked / not linked filters, per-chat filter and a lightbox.
- Search across all chats, starred messages, hidden chats (need the passphrase), archive, pin, rename, merge exports of the same chat.
- The other person's export of a chat can be added from chat info; their messages are matched to the right sides and only missing ones are added.
- Documents open inside the app: plain text and code, CSV/TSV as a table, Word, Excel and PowerPoint (and their OpenDocument versions), zip contents, audio, SVG; PDFs open in the browser's viewer.
- Deleted files go to a Bin: they leave the chat and All media, and can be restored to the same messages or deleted for good. A message whose file was deleted for good says so, and adding the same files again does not bring it back.
- Free up space: remove files by import, chat, kind or size, or pick them in All media. Chats and their text stay. A removed file leaves a note in its message and returns to the same place when the same file is added again.
- Duplicate clean-up: files stored twice (same SHA-256) and second copies wrongly linked by time inside a chat. Imports skip both.
- The phone back button steps back through the app and only leaves it from the chat list.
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
| Device unlock | Optional. A platform passkey with the PRF extension (fingerprint, face or screen lock) gives a secret that HKDF turns into an AES-256-GCM key wrapping the same master key. Kept on that device only, never in backups; the passphrase can be required again every 7 or 30 days. On a computer the prompt opens by itself when the app starts or its window is brought back. |
| Updates | A new version is downloaded in the background but only installed when the user taps Update. Settings can also check on demand. The dialog shows the release notes and which app files differ, compared byte for byte. |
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
