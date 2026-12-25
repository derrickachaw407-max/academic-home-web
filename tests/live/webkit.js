// the same as opens.js in the real WebKit engine (Safari's), signed in: a first visit, and a phone, iPad and laptop that hold the version
// before. Needs WebKitWebDriver --port=4444 and tests/live/serve.js on 8098 with PROXY=<test copy of the server> and ROOT=$LINK.
// LINK=<link the server shows> BEFORE=<folder> NOW=<folder>
const { session } = require('../ramz/wd.js'); const fs = require('fs'); const WEB = process.env.LIVE || 'http://localhost:8098', LINK = process.env.LINK, SET = (d) => { fs.rmSync(LINK, { force: true }); fs.symlinkSync(d, LINK); }, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, m, d) => { console.log((c ? 'PASS ' : 'FAIL ') + m + (c || d === undefined ? '' : ' ' + JSON.stringify(d).slice(0, 500))); if (!c) fails++; };
const ST = 'return { old: !!document.getElementById("ahOld"), app: typeof switchTab === "function", me: (typeof currentUser !== "undefined" && currentUser.email) || "", home: !!document.querySelector("#screen-home.active"), words: document.body.innerText.trim().slice(0, 80) }';
const SIGN = 'var d = arguments[arguments.length - 1]; fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "ama.test@example.com", password: "violet-river-42" }) }).then(function (r) { return r.json(); }).then(function (j) { localStorage.setItem("mc_auth_token", j.token); localStorage.setItem("mc_user", JSON.stringify(j.user)); ["ah94_tour_done", "mc_orient_v2", "mc_whatsnew_8_7", "mc_tour4_" + j.user.id].forEach(function (k) { localStorage.setItem(k, "1"); }); return navigator.serviceWorker.register("/sw.js"); }).then(function () { return navigator.serviceWorker.ready; }).then(function () { d("ready"); }, function (e) { d(String(e)); });';
(async () => {
  for (const [n, w, h] of [['iPhone size', 390, 844], ['iPad size', 820, 1180], ['laptop size', 1366, 768]].filter((x) => !process.env.ONLY || x[0].indexOf(process.env.ONLY) === 0)) {
    let s = await session(); try { await s.size(w, h); SET(process.env.NOW); await s.go(WEB + '/'); await sleep(3500); const a = await s.js(ST); ok(!a.old && a.app && /Welcome/.test(a.words + await s.js('return document.body.innerText')), 'WebKit, ' + n + ', first visit: the app opens', a); } finally { await s.quit(); }
    s = await session(); try {
      await s.size(w, h); SET(process.env.BEFORE); await s.go(WEB + '/'); await sleep(1500); const r = await s.jsa(SIGN); await s.go(WEB + '/'); await sleep(3000); const b = await s.js(ST); console.log('     before: ' + r + ' ' + JSON.stringify(b));
      SET(process.env.NOW); await s.go(WEB + '/'); let a; const t0 = Date.now(); for (let i = 0; i < 12; i++) { await sleep(1000); a = await s.js(ST).catch(() => null); if (a && !a.old && a.me) break; }
      ok(a && !a.old && a.app, 'WebKit, ' + n + ', holding the version before: the app opens by itself', a); ok(a && a.me === 'ama.test@example.com' && a.home, 'WebKit, ' + n + ': still signed in, on Home (' + Math.round((Date.now() - t0) / 1000) + ' s)', a);
    } finally { await s.quit(); }
  }
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.log('FAIL ' + e.message); process.exit(1); });
