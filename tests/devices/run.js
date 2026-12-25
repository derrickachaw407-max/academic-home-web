// Device checks (11.6): every main screen on phones, tablets and laptops, held either way up and with large text,
// in the Chrome engine (Blink), and in the real WebKit engine (Safari's) when WebKitWebDriver is installed.
// It fails on: a script error, a page wider than the screen, content running off the right edge, a button that a tap
// can't reach because something else sits on it, Scan's buttons under the top bar, a preview page wider than a phone,
// a title bar that loses Home at large text, and a too-old browser left with a blank page.
// Needs the test copy of the server on 127.0.0.1:5092 and the site on WEB (see ../screens/README.md).
// Run: NODE_PATH=… CHROME=… node tests/devices/run.js        (add WEBKIT=1 for the WebKit pass; WEBWK = a site address
// whose /api goes to the test copy, since WebKit can't be routed)
const { chromium } = require('playwright'); const { SCREENS, CHECK, prep } = require('./screens.js');
const API = 'https://masterconvertbackend.onrender.com', LOCAL = 'http://127.0.0.1:5092', WEB = process.env.WEB || 'http://localhost:8092';
const CHROME = process.env.CHROME;
const UA = { android: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/160.0.0.0 Mobile Safari/537.36', tab: 'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/160.0.0.0 Safari/537.36', win: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/160.0.0.0 Safari/537.36' };
const P = {
  'small phone': { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, userAgent: UA.android },
  'phone': { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, userAgent: UA.android },
  'phone sideways': { viewport: { width: 915, height: 412 }, isMobile: true, hasTouch: true, userAgent: UA.android },
  'tablet': { viewport: { width: 800, height: 1280 }, isMobile: true, hasTouch: true, userAgent: UA.tab },
  'laptop': { viewport: { width: 1366, height: 768 }, userAgent: UA.win },
  'laptop at 200%': { viewport: { width: 640, height: 400 }, deviceScaleFactor: 2, userAgent: UA.win },
  'phone with large text': { viewport: { width: 260, height: 563 }, deviceScaleFactor: 4, isMobile: true, hasTouch: true, userAgent: UA.android },
};
let fails = 0; const ok = (c, m, d) => { if (c) console.log('PASS ' + m); else { fails++; console.log('FAIL ' + m + (d ? ' ' + JSON.stringify(d).slice(0, 600) : '')); } };
async function login() { const r = await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) }); return r.json(); }
function lsFor(j) { const ls = { ah94_tour_done: '1', mc_orient_v2: '1', mc_theme: 'light', mc_sch_locked: '0', mc_auth_token: j.token, mc_user: JSON.stringify(j.user) }; ls['mc_tour4_' + j.user.id] = '1'; return ls; }
function judge(engine, prof, res, errors) {
  ok(errors.length === 0, engine + ', ' + prof + ': no script errors on any screen', errors.slice(0, 5));
  const bad = res.filter((s) => s.overflowX || s.wide.length || s.covered.length || (s.open && s.open.err));
  ok(bad.length === 0, engine + ', ' + prof + ': every screen fits and every button can be tapped (' + res.length + ' screens)', bad.map((s) => ({ screen: s.name, wider: s.overflowX ? s.scrollW + '>' + s.w : undefined, off: s.wide.slice(0, 2), covered: s.covered.slice(0, 2), err: s.open && s.open.err })));
}
(async () => {
  const browser = await chromium.launch(Object.assign({ args: ['--no-sandbox'] }, CHROME ? { executablePath: CHROME } : {}));
  const j = await login(), ls = lsFor(j);
  for (const [prof, opt] of Object.entries(P)) {
    const ctx = await browser.newContext(Object.assign({ colorScheme: 'light', serviceWorkers: 'block' }, opt));
    await ctx.route(API + '/**', async (route) => { const rq = route.request(); try { const resp = await route.fetch({ url: rq.url().replace(API, LOCAL), method: rq.method(), headers: rq.headers(), postData: rq.postDataBuffer() || undefined }); await route.fulfill({ response: resp }); } catch (e) { await route.abort(); } });
    const page = await ctx.newPage(); const errors = []; let cur = 'sign-in';
    page.on('pageerror', (e) => errors.push(cur + ': ' + e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|google|paystack|vibrate/i.test(m.text())) errors.push(cur + ': ' + m.text().slice(0, 160)); });
    await page.goto(WEB + '/', { waitUntil: 'load' }); await page.waitForTimeout(2000);
    const res = [Object.assign({ name: 'sign-in' }, await page.evaluate(CHECK))];
    await page.evaluate((ls) => Object.keys(ls).forEach((k) => localStorage.setItem(k, ls[k])), ls);
    await page.goto(WEB + '/', { waitUntil: 'load' }); await page.waitForTimeout(3000);
    for (const [n, code, wait] of SCREENS) {
      cur = n;
      // the screen's code runs as the evaluated script itself, not through eval inside the page: the live site's security header
      // (served by the test server too) refuses eval, as it would for the app
      const t = await page.evaluate('(async () => { try { ' + prep + '\n } catch (e) {} await new Promise((r) => setTimeout(r, 250)); try { ' + code + '\n } catch (e) { return { err: String(e.message || e) }; } return {}; })()');
      await page.waitForTimeout(wait || 1200); res.push(Object.assign({ name: n, open: t }, await page.evaluate(CHECK)));
    }
    judge('Chrome engine', prof, res, errors);
    // the fixes this check was written for, looked at directly
    if (prof === 'laptop' || prof === 'tablet') {
      await page.evaluate(() => { try { switchTab('home'); } catch (e) {} openScan(); }); await page.waitForTimeout(1200);
      const sc = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.getAttribute('aria-label') === 'Back from Scan'); const r = b.getBoundingClientRect(); const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!(at && b.contains(at)); });
      ok(sc, 'Chrome engine, ' + prof + ': Scan\'s Back button is on top, not under the app\'s top bar');
    }
    if (prof === 'phone with large text') {
      await page.evaluate(() => { try { switchTab('home'); } catch (e) {} openHumanizer(); }); await page.waitForTimeout(1200);
      const hb = await page.evaluate(() => { const h = [...document.querySelectorAll('.mini-top .x98-home')].find((x) => x.getClientRects().length); return h ? Math.round(h.getBoundingClientRect().right) : -1; });
      ok(hb > 0 && hb <= 260, 'Chrome engine, phone with large text: the title bar keeps Home on screen', { right: hb });
    }
    await ctx.close();
  }
  // a browser too old for the app gets a plain message, not a blank page
  { const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); const page = await ctx.newPage(); await page.addInitScript(() => localStorage.setItem('ah_test_old', '1'));
    await page.goto(WEB + '/', { waitUntil: 'load' }); await page.waitForTimeout(1000);
    const m = await page.evaluate(() => { const e = document.getElementById('ahOld'); return e && e.getClientRects().length ? e.innerText : ''; });
    ok(/too old/.test(m) && /Update this browser/.test(m), 'a browser too old for the app sees a plain message in its language', m.slice(0, 80)); await ctx.close(); }
  await browser.close();
  if (process.env.WEBKIT) {
    const { session } = require('./wd.js'); const WEBWK = process.env.WEBWK || 'http://localhost:8094';
    const iUA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0.1 Mobile/15E148 Safari/604.1';
    for (const [prof, w, h, ua] of [['iPhone size', 375, 667, iUA], ['iPad size', 820, 1180, iUA.replace('iPhone; CPU iPhone OS', 'iPad; CPU OS')]]) {
      const s = await session(ua);
      try {
        await s.size(w, h); await s.go(WEBWK + '/'); await new Promise((r) => setTimeout(r, 3000));
        await s.js('var l = arguments[0]; Object.keys(l).forEach(function (k) { localStorage.setItem(k, l[k]); });', [ls]); await s.go(WEBWK + '/'); await new Promise((r) => setTimeout(r, 5000));
        await s.js('window.__errs = []; window.addEventListener("error", function (e) { window.__errs.push(String(e.message)); });');
        const res = [];
        for (const [n, code, wait] of SCREENS) {
          await s.js('try { ' + prep + '\n } catch (e) {} ', []); await new Promise((r) => setTimeout(r, 250));
          const t = await s.js('try { ' + code + '\n; return {}; } catch (e) { return { err: String(e.message || e) }; }', []);
          await new Promise((r) => setTimeout(r, wait || 1400)); res.push(Object.assign({ name: n, open: t }, await s.js('return ' + CHECK)));
        }
        judge('WebKit', prof, res, await s.js('return window.__errs'));
      } finally { await s.quit(); }
    }
  }
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
