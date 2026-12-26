// 11.7.1 in Safari's engine (WebKitGTK through WebKitWebDriver on 4444): a device whose saved copy of the main style file is bad,
// on the version before, gets the update; the first opening after it must already have the full design. One session: WebKit keeps no
// profile between sessions here, so the bad copy is planted from a small page of the same site before the app's page is ever loaded.
const { session } = require('../ramz/wd.js'); const fs = require('fs');
const WEB = process.env.LIVE || 'http://localhost:8088', LINK = process.env.LINK, OLD = process.env.OLD, NOW = process.env.NOW;
const SIZE = (process.env.SIZE || '414x896').split('x').map(Number), SIGNED = !!process.env.SIGNED;
const SET = (d) => { fs.rmSync(LINK, { force: true }); fs.symlinkSync(d, LINK); };
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0.1 Mobile/15E148 Safari/604.1';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); let fails = 0;
const ok = (c, m, x) => { console.log((c ? 'PASS ' : 'FAIL ') + SIZE.join('x') + (SIGNED ? ' signed in: ' : ' signed out: ') + m + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
const STATE = 'var ls = [].filter.call(document.querySelectorAll("link[rel=stylesheet]"), function (l) { return /^app-8\\.7/.test(l.getAttribute("href") || ""); }); var n = -1; ls.forEach(function (l) { try { n = Math.max(n, l.sheet.cssRules.length); } catch (e) {} }); return { on: document.documentElement.classList.contains("css-on"), rules: n, kept: localStorage.getItem("ah_heal_probe"), signed: !!localStorage.getItem("mc_auth_token") };';
(async () => {
  const kinds = [['empty', '', 'text/css'], ['web page', '<!doctype html><p>Mobile data page</p>', 'text/html'], ['cut off', 'html{color:red}body{margin:0', 'text/css'], ['cut off at a rule\'s end', 'CUT60', 'text/css'], ['the first third of it', 'CUT33', 'text/css']];
  let login = null; if (SIGNED) login = await (await fetch('http://127.0.0.1:5092/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const [kind, body, type] of kinds) {
    if (process.env.KINDS && !process.env.KINDS.split(',').includes(kind)) continue;
    SET(OLD); const site = WEB.replace('localhost', 'localhost') ; const s = await session(UA);
    try {
      await s.size(SIZE[0], SIZE[1]);
      const port = 8000 + Math.floor(Math.random() * 0); // same address each time: a new session starts empty
      await s.go(WEB + '/survey.html'); await sleep(1500);
      const r = await s.jsa('var b = arguments[0], t = arguments[1], login = arguments[2], d = arguments[arguments.length - 1];' +
        'localStorage.setItem("ah_heal_probe", "kept"); if (login) { localStorage.setItem("mc_auth_token", login.token); localStorage.setItem("mc_user", JSON.stringify(login.user)); localStorage.setItem("ah94_tour_done", "1"); localStorage.setItem("mc_orient_v2", "1"); localStorage.setItem("mc_tour4_" + login.user.id, "1"); }' +
        'navigator.serviceWorker.register("/sw.js").then(function () { return navigator.serviceWorker.ready; }).then(function () { return new Promise(function (res) { setTimeout(res, 3000); }); })' +
        '.then(function () { return caches.open("ah-files"); }).then(function (c) { return c.keys().then(function (ks) { var k = ks.map(function (x) { return new URL(x.url).pathname; }).filter(function (p) { return /^\\/app-8\\.7\\.[0-9a-f]{10}\\.css$/.test(p); })[0];' +
        ' return c.match(k).then(function (full) { return full.text(); }).then(function (txt) { if (/^CUT/.test(b)) { var cut = txt.slice(0, Math.floor(txt.length * +b.slice(3) / 100)); if (b === "CUT60") cut = cut.slice(0, cut.lastIndexOf("}") + 1); b = cut; }' +
        ' return c.put(k, new Response(b, { headers: { "Content-Type": t } })).then(function () { return k + " " + b.length; }); }); }); }).then(d, function (e) { d("err " + e); });', [body, type, login]);
      await s.go(WEB + '/'); await sleep(6000);
      const before = await s.js(STATE); ok(before.rules < 6000, kind + ': the version before opens without all of its design (' + r + ')', before);
      SET(NOW);
      await s.go(WEB + '/?update=1'); await sleep(14000);
      const first = await s.js(STATE); ok(first.on && first.rules > 6000, kind + ': the first opening after the update has its full design', first);
      await s.go(WEB + '/?again=1'); await sleep(7000);
      const after = await s.js(STATE); ok(after.on && after.rules > 6000 && after.kept === 'kept' && after.signed === SIGNED, kind + ': the next opening too, with what was saved kept' + (SIGNED ? ' and still signed in' : ''), after);
      await s.shot('/tmp/heal-webkit-' + kind.replace(/\W+/g, '-') + '-' + SIZE.join('x') + (SIGNED ? '-in' : '') + '.png');
    } catch (e) { ok(false, kind + ': ran', String(e).slice(0, 200)); }
    await s.quit(); await sleep(1000);
  }
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
