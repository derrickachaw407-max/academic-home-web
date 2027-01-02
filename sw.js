/* Academic-Home service worker — the app opens from the phone, at once, every time (3.11).

   - The app itself (the page, its script and styles, the font) is saved when a version installs, and opens
     straight from the phone, without waiting for the network: on slow mobile data and with no signal alike.
     The browser looks for a new version in the background (sw.js); a new one is saved whole, then the app
     offers Refresh.
   - Files named after their contents (app-…, p-…, fonts/…, img/…, lk-…, pl-…) never change, so a saved copy is used
     as it is. The parts of the app that load only when they're needed (Slide Studio, the PDF editor…) are
     saved the first time they're used, and kept across versions while they don't change: an update
     downloads only the parts that changed.
   - Any other file of this site: the network first, the saved copy when the network is slow or fails.
   - Requests to the Academic-Home server and to any other site are never touched or saved.
   - 8.5: the films (/films/) stream from the network as they play and are never saved here.
   - Off switch: publishing a sw.js whose KILL is true removes the saved copies and unregisters itself on
     every phone at its next update.
   SHELL, FILES and VERSION are written by the build (patches/split311.py). */
const VERSION = 'ah-shell-12.1.4-aa298f5d5f';
const KILL = false;
const NET_TIMEOUT_MS = 4000;
const SHELL = ["/", "/manifest.webmanifest", "/app-8.7.6a66638e56.js", "/app-8.7.e646fde741.css", "/p-x88.b59f134631.js", "/p-x88.5d3eb02e0f.css", "/p-x89.1c658130bb.js", "/p-x89.a192e3d454.css", "/p-x90.78b8f8432e.js", "/p-x90.5a61128a40.css", "/p-x91.9949bb0b22.js", "/p-x91.a3de8dc092.css", "/p-x92.8ed8175d56.css", "/p-x92.e47422eaae.js", "/p-x93.9b6cb886a1.css", "/p-x93.cf61bedc9a.js", "/p-x94.a6eef131c3.css", "/p-x94.3519750720.js", "/p-x95.d7a95b2722.css", "/p-x95.e4e2f6b115.js", "/p-x96.6118579b63.css", "/p-x96.f329c09224.js", "/p-r11.b5773e6627.css", "/p-r11.34736149a6.js", "/p-x97.e9c2008ba3.css", "/p-x97.3ba9bc895c.js", "/p-x98.dc9619a113.css", "/p-x98.59996c676f.js", "/p-x99.e1320a221a.css", "/p-x99.3a26aca773.js", "/p-x100.aac12e9807.css", "/p-x100.0d966dae94.js", "/p-x100q.5ec67a8739.js", "/fonts/manrope-latin.b42951014c.woff2", "/fonts/atkinson-latin.4d7c340c2a.woff2", "/survey.html", "/p-rzc.10c09f089e.js", "/p-rzc.436de3e924.css", "/p-look.a3d9dc8117.js", "/p-look.34e669b4cc.css"];
const FILES = ["/app-8.7.6a66638e56.js", "/app-8.7.e646fde741.css", "/p-x88.b59f134631.js", "/p-x88.5d3eb02e0f.css", "/p-x89.1c658130bb.js", "/p-x89.a192e3d454.css", "/p-x90.78b8f8432e.js", "/p-x90.5a61128a40.css", "/p-x91.9949bb0b22.js", "/p-x91.a3de8dc092.css", "/p-x92.8ed8175d56.css", "/p-x92.e47422eaae.js", "/p-x93.9b6cb886a1.css", "/p-x93.cf61bedc9a.js", "/p-x94.a6eef131c3.css", "/p-x94.3519750720.js", "/p-x95.d7a95b2722.css", "/p-x95.e4e2f6b115.js", "/p-x95w-es.85d796d4e6.js", "/p-x95w-fr.ced84b5714.js", "/p-x95w-pt.fa98549d97.js", "/p-x95w-ar.a64fa3a590.js", "/p-x95w-zh.c5d2a37d71.js", "/p-x95w-hi.5331034f4f.js", "/p-x95l-es.4c6d1240db.js", "/p-x95l-fr.033b3c72de.js", "/p-x95l-pt.1f42a2f102.js", "/p-x95l-ar.8d2fd4d183.js", "/p-x95l-zh.99d7d87a95.js", "/p-x95l-hi.58da1d28c7.js", "/p-x96.6118579b63.css", "/p-x96.f329c09224.js", "/p-r11.b5773e6627.css", "/p-r11.34736149a6.js", "/p-x97.e9c2008ba3.css", "/p-x97.3ba9bc895c.js", "/p-x98.dc9619a113.css", "/p-x98.59996c676f.js", "/p-x99.e1320a221a.css", "/p-x99.3a26aca773.js", "/p-x100.aac12e9807.css", "/p-x100.0d966dae94.js", "/p-x100q.5ec67a8739.js", "/p-r11es.e8654543ef.js", "/p-r11fr.ed626f66e1.js", "/p-r11pt.c938993eaf.js", "/p-r11ar.98b3c689f9.js", "/p-r11zh.bfff31ac9a.js", "/p-r11hi.4a32602c55.js", "/fonts/caslon-OFL.txt", "/fonts/caslon-latin-400.ce4653dcbd.woff2", "/fonts/caslon-latin-400i.f9fcb1b0fc.woff2", "/fonts/caslon-latin-700.3ddbe22355.woff2", "/fonts/caslon-latin-ext-400.5fcdbec1db.woff2", "/fonts/caslon-latin-ext-400i.5c60312117.woff2", "/fonts/caslon-latin-ext-700.1ab04b3e09.woff2", "/fonts/manrope-cyrillic-ext.5d8e0798a8.woff2", "/fonts/manrope-cyrillic.d8fc94bf7a.woff2", "/fonts/manrope-greek.1cb6f3caae.woff2", "/fonts/manrope-latin-ext.1f62546fa0.woff2", "/fonts/manrope-latin.b42951014c.woff2", "/fonts/manrope-vietnamese.89cd8db6d2.woff2", "/fonts/atkinson-latin.4d7c340c2a.woff2", "/fonts/sig-caveat.95b77c08e6.woff2", "/fonts/sig-dancing-script.b3c76332c9.woff2", "/fonts/sig-great-vibes.710b16b18f.woff2", "/fonts/signature-fonts-OFL.txt", "/img/app-blur.0898b81847.webp", "/img/app-blur-p.1a95c1221d.webp", "/img/desk-dark-l.c841721e76.jpg", "/img/desk-dark-p.fe0bfc0513.jpg", "/img/desk-light-l.414c501860.jpg", "/img/desk-light-p.6bd3540969.jpg", "/img/favicon.3ea1fad4be.png", "/img/favicon.69f77abd72.svg", "/img/feather.6fd7e606dc.png", "/img/tpl-academic.a4bfd916d5.webp", "/img/tpl-bold.1b4aee708e.webp", "/img/tpl-classic.63046e4253.webp", "/img/tpl-minimal.8226d449a5.webp", "/img/tpl-plain.6b155fee85.webp", "/img/word-academic.7f84efba71.webp", "/img/word-clean.0cbf340044.webp", "/img/word-compact.10c67b82fa.webp", "/img/word-report.4709cdf611.webp", "/img/word-same.171b8a4e50.webp", "/lk-2.22.4.js", "/lk-e2ee-2.22.4.js", "/p-legal.5c72dd699a.js", "/p-legal.8da565d483.css", "/p-listen.1793c9df24.js", "/p-listen.b16509a95b.css", "/p-meet.2cca970d3d.css", "/p-meet.3b4885b84f.js", "/p-pdf.d6f81a59b3.js", "/p-pdf.cb74e27f71.css", "/p-proof.ed02f94f64.js", "/p-proof.bb411cb91d.css", "/p-scan.18b3e77d04.css", "/p-scan.d753499c0c.js", "/p-slides.7aa0831d30.css", "/p-slides.f8347c3715.js", "/p-studio.6d04dbadd4.css", "/p-studio.4678f02e13.js", "/p-study.e4555be4be.js", "/p-study.98a0be6863.css", "/p-word.3e72265df9.css", "/p-word.9f5bff43f8.js", "/pdfjs/pdf.min.a4641a2626.js", "/pdfjs/pdf.worker.min.49162d546a.js", "/pl-1.17.1.js", "/vendor/qrcode.4c79be1679.js", "/p-rzc.10c09f089e.js", "/p-rzc.436de3e924.css", "/p-look.a3d9dc8117.js", "/p-look.34e669b4cc.css", "/p-rzcw.e0f7e685d4.js", "/fonts/atkinson-OFL.txt", "/fonts/noto-sans-arabic-OFL.txt", "/fonts/noto-sans-devanagari-OFL.txt", "/fonts/atkinson-latin-ext.350d215463.woff2", "/fonts/atkinson-latin-italic.8d05921a1f.woff2", "/fonts/sans-arabic.2e74dac6dd.woff2", "/fonts/sans-hindi.bb04b83348.woff2"];
const SIZES = {"/app-8.7.e646fde741.css": 682505, "/p-legal.8da565d483.css": 273, "/p-listen.b16509a95b.css": 1560, "/p-look.34e669b4cc.css": 43001, "/p-meet.2cca970d3d.css": 16527, "/p-pdf.cb74e27f71.css": 15472, "/p-proof.bb411cb91d.css": 3835, "/p-r11.b5773e6627.css": 8078, "/p-rzc.436de3e924.css": 147728, "/p-scan.18b3e77d04.css": 43729, "/p-slides.7aa0831d30.css": 293, "/p-studio.6d04dbadd4.css": 88998, "/p-study.98a0be6863.css": 23461, "/p-word.3e72265df9.css": 117105, "/p-x100.aac12e9807.css": 30489, "/p-x88.5d3eb02e0f.css": 12887, "/p-x89.a192e3d454.css": 7128, "/p-x90.5a61128a40.css": 2959, "/p-x91.a3de8dc092.css": 2020, "/p-x92.8ed8175d56.css": 11861, "/p-x93.9b6cb886a1.css": 16429, "/p-x94.a6eef131c3.css": 11381, "/p-x95.d7a95b2722.css": 3454, "/p-x96.6118579b63.css": 50237, "/p-x97.e9c2008ba3.css": 11241, "/p-x98.dc9619a113.css": 9705, "/p-x99.e1320a221a.css": 109811};
const KEPT = 'ah-files';
const NAMED = /(\.[0-9a-f]{10}\.(js|css|woff2|webp|png|jpg|svg)|\/(lk|pl)-[a-z0-9.-]+\.js)$/;

function isApp(url, req) {
  return req.mode === 'navigate' && (url.pathname === '/' || url.pathname === '/index.html');
}

// is the version in use one of those that couldn't open? (a phone still on 11.5 keeps its own store until a new version starts)
const SHUT = ['ah-shell-11.6-b2cf00bb4d', 'ah-shell-11.6.1-0b8aca9ff1'];
async function shut() {
  const names = (await caches.keys()).filter((n) => n.startsWith('ah-shell-') && n !== VERSION);
  return names.length > 0 && names.every((n) => SHUT.includes(n));
}


// 11.7.1: a file is kept only when it is whole and of the right kind. A style file that came empty, cut off on a weak
// connection or as a web page instead made the app open without its design, and a saved copy is used for good.
function kindOk(path, res) {
  const ext = path.split('?')[0].split('.').pop().toLowerCase(), ct = (res.headers.get('content-type') || '').toLowerCase();
  if (ext === 'css') return ct.includes('css');
  if (ext === 'js') return ct.includes('javascript') || ct.includes('ecmascript');
  if (/^(webp|png|jpg|jpeg|svg)$/.test(ext)) return ct.startsWith('image/');
  return !ct.includes('text/html');
}
async function whole(path, res) {
  if (!res || res.status !== 200 || (res.type !== 'basic' && res.type !== 'default') || !kindOk(path, res)) return null;
  let buf; try { buf = await res.clone().arrayBuffer(); } catch (e) { return null; }
  if (!buf.byteLength) return null;
  const len = +(res.headers.get('content-length') || 0), enc = res.headers.get('content-encoding');
  if (len && !enc && buf.byteLength < len) return null;   // fewer bytes than promised: cut off (a compressed answer promises fewer, never more)
  if (/\.(css|js)$/.test(path)) {
    const head = new TextDecoder().decode(buf.slice(0, 200)).replace(/^\uFEFF/, '').trimStart();
    if (head.startsWith('<')) return null;
  }
  // a style file must be exactly the size it was built at, and end where its rules end: a copy cut short is not whole
  const p = path.split('?')[0];
  if (/\.css$/.test(p)) {
    if (typeof SIZES === 'object' && SIZES[p] && buf.byteLength !== SIZES[p]) return null;
    const t = new TextDecoder().decode(buf).replace(/\/\*[\s\S]*?\*\//g, '').trimEnd();
    let open = 0; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); if (c === 123) open++; else if (c === 125) open--; }
    if (open !== 0 || (t.length && !t.endsWith('}') && !t.endsWith(';'))) return null;
  }
  return new Response(buf, { status: 200, statusText: 'OK', headers: res.headers });
}
async function keepWhole(kept, path, res) {
  const good = await whole(path, res);
  if (good) await kept.put(path, good).catch(() => {});
  return !!good;
}

// 12.1.2: the files of one language that this version names: its page words, its Privacy and Terms, its research words
async function langFiles(kept, page) {
  const r = await kept.match('/__ah95-lang'); if (!r) return;
  const l = (await r.text()).trim(); if (!/^(es|fr|pt|ar|zh|hi)$/.test(l)) return;
  const home = await page.match('/'); if (!home) return;
  const t = await home.text(), want = [];
  for (const k of ['x95w', 'x95l']) { const m = t.match(new RegExp('"' + l + '":"(/p-' + k + '-' + l + '\\.[0-9a-f]{10}\\.js)"')); if (m) want.push(m[1]); }
  const r11 = SHELL.find((u) => /^\/p-r11\.[0-9a-f]{10}\.js$/.test(u)), rr = r11 && (await kept.match(r11));
  if (rr) { const m = (await rr.text()).match(new RegExp('"' + l + '": "(p-r11' + l + '\\.[0-9a-f]{10}\\.js)"')); if (m) want.push('/' + m[1]); }
  for (const u of want) {
    if (!FILES.includes(u) || (await kept.match(u))) continue;
    try { await keepWhole(kept, u, await fetch(new Request(u, { cache: 'reload' }))); } catch (e) {}
  }
}
self.addEventListener('install', (event) => {
  if (KILL) { event.waitUntil(self.skipWaiting()); return; }
  event.waitUntil((async () => {
    const page = await caches.open(VERSION), kept = await caches.open(KEPT);
    // a file already saved under the same name is the same file: only what's new is downloaded
    const named = SHELL.filter((u) => NAMED.test(u)), others = SHELL.filter((u) => !NAMED.test(u));
    const missing = [];
    let bad = false;
    for (const u of named) { const r = await kept.match(u); if (!r || !(await whole(u, r))) { missing.push(u); if (r && /\.css$/.test(u)) bad = true; } }
    // the page fresh from the server (a copy the browser kept might be the version before)
    // 11.7.1: each file fetched fresh and kept only when whole; one that can't be had whole fails the install, as before
    const getOne = async (u) => { const r = await fetch(new Request(u, { cache: 'reload' })); if (!(await keepWhole(kept, u, r))) throw new Error('not whole: ' + u); };
    await Promise.all([Promise.all(missing.map(getOne)), page.addAll(others.map((u) => new Request(u, { cache: 'no-cache' })))]);
    // 12.1.2: the words of the language the person chose come with the version, so its first opening speaks it even with
    // no connection. The page tells its language (p-x95); a download that fails or takes too long leaves the rest as it is
    await Promise.race([langFiles(kept, page), new Promise((r) => setTimeout(r, 20000))]).catch(() => {});
    // 11.5: the new version takes over at once only when the app isn't open. While it's open, the new version waits:
    // the app (11.5 on) asks for it with Update now once everything typed is saved; an older version of the app, which
    // would lose what's being typed, simply gets the new version the next time it's opened fresh.
    const open = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    // 11.6.2: the first 11.6 opened as "This browser is too old" everywhere. That page holds nothing anyone typed, so this
    // version takes over from it at once
    // 11.7.1: a style file saved bad means the open page shows without its design; nothing typed can be kept on such a
    // page, so this version takes over at once and opens it again whole
    if (bad) await page.put('/__ah-healed', new Response('1')).catch(() => {});
    if (!open.length || bad || (await shut())) await self.skipWaiting();
  })());           // any failure fails the install: the version already here keeps working, and the browser tries again later
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const healed = !!(await (await caches.open(VERSION)).match('/__ah-healed')), again = healed || (await shut()), names = await caches.keys();
    if (healed) await (await caches.open(VERSION)).delete('/__ah-healed');
    await Promise.all(names.filter((n) => KILL || (n !== VERSION && n !== KEPT)).map((n) => caches.delete(n)));
    if (KILL) {
      await self.registration.unregister();
      return;
    }
    // the parts of earlier versions that this one doesn't use any more
    const kept = await caches.open(KEPT), keep = new Set(FILES);
    for (const req of await kept.keys()) {
      const p = new URL(req.url).pathname;
      if (p === '/__ah95-lang') continue;                 // 12.1.2: the person's language, told by the page
      if (!keep.has(p)) { await kept.delete(req); continue; }
      // 11.7.1: a copy saved empty, cut off or of the wrong kind goes; the next opening fetches it again
      if (/\.(css|js)$/.test(p)) { const r = await kept.match(req); if (!(await whole(p, r))) await kept.delete(req); }
    }
    await self.clients.claim();
    if (again) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});   // not waited for: the page is only served once this has ended
  })());
});

function saveCopy(cacheName, key, response) {
  if (response && response.ok && response.type === 'basic') {
    const copy = response.clone();
    caches.open(cacheName).then((cache) => cache.put(key, copy)).catch(() => {});
  }
  return response;
}

// 7.4: a file shared to the installed app from another app (Android's Share). The share comes here as a form; its files
// are kept a moment in their own store (only on this phone), and the app opens with ?go=share74 and offers what can be
// done with them (src/app-74.js 2). Words shared without a file go to Proofread, as before 7.4 (?go=proof&text=…).
const SHARE74 = 'ah-share74';
async function share74(req) {
  let form = null;
  try { form = await req.formData(); } catch (e) { return Response.redirect('/', 303); }
  const files = form.getAll('files').filter((f) => f && typeof f === 'object' && f.size > 0).slice(0, 20);
  if (files.length) {
    const c = await caches.open(SHARE74);
    for (const k of await c.keys()) await c.delete(k);
    let i = 0;
    for (const f of files) {
      await c.put('/share74/' + (i++), new Response(f, { headers: { 'Content-Type': f.type || 'application/octet-stream', 'X-Name': encodeURIComponent(f.name || 'Shared file') } }));
    }
    return Response.redirect('/?go=share74', 303);
  }
  const q = new URLSearchParams({ go: 'proof' });
  ['title', 'text', 'url'].forEach((k) => { const v = form.get(k); if (typeof v === 'string' && v) q.set(k, v.slice(0, 6000)); });
  return Response.redirect('/?' + q.toString(), 303);
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (!KILL && req.method === 'POST' && new URL(req.url).pathname === '/share74') { event.respondWith(share74(req)); return; }
  if (KILL || req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;     // the Academic-Home server and other sites: untouched
  if (url.pathname === '/sw.js') return;
  if (url.pathname.startsWith('/films/')) return;     // 8.5: the films stream as they play (never saved)

  // The app: from the phone, at once. (Each version's page is saved when it installs, with its own script and
  // styles, so they always match.)
  if (isApp(url, req)) {
    event.respondWith((async () => {
      const saved = await (await caches.open(VERSION)).match('/');
      return saved || fetch(req).then((res) => saveCopy(VERSION, '/', res));
    })());
    return;
  }
  // 7.5: a survey's page (/s/<id>): from the network; with no connection (or a very slow one), the page saved with this
  // version, so a phone collecting answers in the field keeps working with no internet (src/survey.html keeps the form
  // and the answers on the phone until they can be sent).
  if (req.mode === 'navigate' && /^\/s\/[0-9a-f]{32}\/?$/.test(url.pathname)) {
    event.respondWith((async () => {
      const saved = async () => (await caches.open(VERSION)).match('/survey.html');
      try {
        const res = await Promise.race([fetch(req), new Promise((resolve) => setTimeout(() => resolve(null), NET_TIMEOUT_MS * 2))]);
        if (res && res.ok) return res;
        return (await saved()) || res || Response.error();
      } catch (e) {
        return (await saved()) || Response.error();
      }
    })());
    return;
  }
  // Files named after their contents: the saved copy, or download and save it.
  if (NAMED.test(url.pathname)) {
    event.respondWith((async () => {
      const kept = await caches.open(KEPT);
      const saved = await kept.match(url.pathname);
      if (saved) return saved;
      const res = await fetch(req);
      if (res && res.ok && res.type === 'basic') await keepWhole(kept, url.pathname, res);
      return res;
    })());
    return;
  }
  // Anything else of this site (the policy pages, icons…): network first, the saved copy if it's slow or fails.
  event.respondWith((async () => {
    const fromNetwork = fetch(req).then((res) => saveCopy(VERSION, req, res));
    const cached = await caches.match(req, { cacheName: VERSION });
    if (!cached) return fromNetwork;
    const timer = new Promise((resolve) => setTimeout(() => resolve(null), NET_TIMEOUT_MS));
    const winner = await Promise.race([fromNetwork.then((r) => (r && r.ok ? r : null)).catch(() => null), timer]);
    if (winner) return winner;
    event.waitUntil(fromNetwork.catch(() => {}));
    return cached;
  })());
});

// The app asks which of its parts are saved here (Data saver shows it), and can save them all for later.
self.addEventListener('message', (event) => {
  const d = event.data || {};
  // which version this is: a page that's already this version needs no "new version" bar when this worker takes over
  if (d.type === 'version') {
    const to = (event.ports && event.ports[0]) || event.source;
    if (to) to.postMessage({ type: 'version', version: VERSION });
    return;
  }
  // 11.5: Update now, once the app has saved what's being typed
  if (d.type === 'skip') { event.waitUntil(self.skipWaiting()); return; }
  if (d.type === 'parts') {
    event.waitUntil((async () => {
      const kept = await caches.open(KEPT);
      const have = new Set((await kept.keys()).map((r) => new URL(r.url).pathname));
      if (d.save) {
        for (const p of d.save) {
          if (!have.has(p)) { try { await kept.add(p); have.add(p); } catch (e) { break; } }
        }
      }
      if (event.source) event.source.postMessage({ type: 'parts', have: [...have] });
    })());
  }
});

// Tapping an alert ("Your file is ready", "Round 1 done") brings Academic-Home to the
// front — the open window if there is one, otherwise a new one — at Your activity.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const go = (event.notification.data && event.notification.data.go) || '';
  event.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const w of wins) {
      if (new URL(w.url).origin === self.location.origin && 'focus' in w) {
        if (go === 'activity') w.postMessage({ type: 'open', go: 'activity' });
        return w.focus();
      }
    }
    if (self.clients.openWindow) return self.clients.openWindow(go === 'activity' ? '/?go=activity' : '/');
  })());
});
