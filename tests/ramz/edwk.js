// 12.1: the Word editor in the real WebKit engine at an iPhone's size (414 x 896): the More panel closes when you type or tap
// the page, stays open while you use it, and the small More button for chosen words goes when the File page covers them.
const { session } = require('./wd.js');
const WEB = process.env.WEBWK || 'http://localhost:8094', LOCAL = 'http://127.0.0.1:5092', OUT = process.env.OUT || '/tmp/rs/ed', TAG = process.env.TAG || 'wk';
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0.1 Mobile/15E148 Safari/604.1';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'PASS ' : 'FAIL ') + m + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
const tap = (x, y) => [{ type: 'pointer', id: 'f', parameters: { pointerType: 'mouse' }, actions: [{ type: 'pointerMove', x: Math.round(x), y: Math.round(y) }, { type: 'pointerDown', button: 0 }, { type: 'pause', duration: 60 }, { type: 'pointerUp', button: 0 }] }];
const keys = (t) => [{ type: 'key', id: 'k', actions: [...t].flatMap((c) => [{ type: 'keyDown', value: c }, { type: 'keyUp', value: c }]) }];
(async () => {
  const login = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const ls = { ah94_tour_done: '1', mc_orient_v2: '1', mc_sch_locked: '0', mc_auth_token: login.token, mc_user: JSON.stringify(login.user) }; ls['mc_tour4_' + login.user.id] = '1';
  const s = await session(UA);
  const panel = () => s.js('var n = document.getElementById("wePhoneMore"); return !!n && !n.hidden;');
  const chip = () => s.js('var c = document.querySelector(".x99-chip"); return !!c && !c.hidden && c.getClientRects().length > 0;');
  try {
    await s.size(414, 896); await s.go(WEB + '/'); await sleep(2500);
    await s.js('var l = arguments[0]; Object.keys(l).forEach(function (k) { localStorage.setItem(k, l[k]); });', [ls]); await s.go(WEB + '/'); await sleep(8000);
    await s.js('try { closeWhatsNew(); } catch (e) {} openWrite(); weNew();'); await sleep(4000);
    const d = await s.js('var r = document.getElementById("weDoc").getBoundingClientRect(); return [r.left + 60, r.top + 30, document.documentElement.scrollWidth, innerWidth];');
    ok(d[2] <= d[3], 'the editor is no wider than the phone', d);
    await s.act(tap(d[0], d[1])); await sleep(500); await s.act(keys('The first line')); await sleep(600);
    await s.shot(`${OUT}/${TAG}-1-editor.png`);
    await s.js('wpMore();'); await sleep(900); ok(await panel(), 'More opens');
    const row = await s.js('var b = [].slice.call(document.querySelectorAll("#wePhoneMore .we-prow")).filter(function (e) { return e.getClientRects().length && /^Text colour/.test(e.textContent.trim()); })[0]; if (!b) return null; var r = b.getBoundingClientRect(); return [r.left + 60, r.top + r.height / 2];');
    if (row) { await s.act(tap(row[0], row[1])); await sleep(600); ok(await panel(), 'a row that opens more choices keeps More open, as before'); }
    await s.shot(`${OUT}/${TAG}-2-more.png`);
    await s.js('try { _weMenusClose(); } catch (e) {} document.getElementById("weDoc").focus();'); await sleep(300); ok(await panel(), 'More still open with the page focused');
    await s.act(keys(' more')); await sleep(700);
    ok(!(await panel()), 'typing closes More'); await s.shot(`${OUT}/${TAG}-3-typing.png`);
    await s.js('wpMore();'); await sleep(900);
    const top = await s.js('var r = document.getElementById("weDoc").getBoundingClientRect(); return [r.left + 30, r.top + 12];');
    await s.act(tap(top[0], top[1])); await sleep(700); ok(!(await panel()), 'a tap on the page closes More');
    await s.js('var d = document.getElementById("weDoc"), r = document.createRange(); r.selectNodeContents(d.firstElementChild || d); var g = getSelection(); g.removeAllRanges(); g.addRange(r);'); await sleep(900);
    ok(await chip(), 'chosen words show the small More button'); await s.shot(`${OUT}/${TAG}-4-chosen.png`);
    await s.act(tap(27, 27)); await sleep(1600);
    const bs = await s.js('var e = document.elementFromPoint(200, 300); return e ? (e.closest("#wordEd") ? "editor" : "other") + ":" + String(e.className).slice(0, 30) : null;');
    ok(!(await chip()), 'the File page hides the small More button', bs); await s.shot(`${OUT}/${TAG}-5-file.png`);
  } catch (e) { console.log('ERR', e.message); fails++; } finally { await s.quit(); }
  console.log(fails ? fails + ' FAILED' : 'ALL PASS');
})();
