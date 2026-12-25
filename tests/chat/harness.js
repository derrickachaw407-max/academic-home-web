// Opens the app signed in with a made-up account against a test copy of the server, on Ramz's chat.
// The API address is changed inside the page (not through the test tool), so an answer that arrives word by word on a
// phone arrives word by word here too. window.__net makes the connection bad on purpose: see bad().
const { chromium } = require('playwright');
const API = 'https://masterconvertbackend.onrender.com', BE = process.env.BE || 'http://127.0.0.1:5092', WEB = process.env.WEB || 'http://localhost:8092';
const EMAIL = process.env.TEST_EMAIL || 'chat.test@example.com', PASS = process.env.TEST_PASSWORD || 'violet-river-42';
const SIZES = { phone: { width: 390, height: 844 }, small: { width: 320, height: 568 }, tablet: { width: 820, height: 1180 }, laptop: { width: 1366, height: 820 } };
let signedIn = null;
function login() { return signedIn || (signedIn = fetch(BE + '/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: EMAIL, password: PASS }) }).then((r) => r.json()).then((j) => { if (!j.token) throw new Error('no sign-in on the test copy: ' + JSON.stringify(j)); return j; })); }
async function open(o = {}) {
  const j = await login(), touch = !['laptop'].includes(o.size || 'phone');
  const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox', '--disable-web-security', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  const ctx = await browser.newContext(Object.assign({ userAgent: o.ua || undefined, deviceScaleFactor: o.dpr || 1, viewport: o.shape ? { width: o.shape.w, height: o.shape.h } : SIZES[o.size || 'phone'], screen: (o.shape && o.shape.screen) || undefined, colorScheme: o.scheme || 'light', serviceWorkers: 'block', locale: o.locale || 'en-US', reducedMotion: o.calm ? 'reduce' : 'no-preference', permissions: ['microphone', 'clipboard-read', 'clipboard-write'], acceptDownloads: true }, touch ? { isMobile: true, hasTouch: true } : {}, o.video ? { recordVideo: { dir: o.video, size: SIZES[o.size || 'phone'] } } : {}));
  await ctx.addInitScript(({ API, BE }) => {
    const f = window.fetch; window.__sent = []; window.__net = {};
    window.fetch = function (u, i) {
      const url = typeof u === 'string' ? u : (u && u.url) || '';
      if (typeof u === 'string') u = u.replace(API, BE); else if (url.indexOf(API) === 0) u = new Request(url.replace(API, BE), u);
      if (/\/api\/(sage|remy\/plan|once\/|feedback|quiz\/generate|summarize|study-notes|slides\/draft)/.test(url)) window.__sent.push({ url: url.replace(API, ''), body: i && typeof i.body === 'string' ? JSON.parse(i.body) : null, at: Date.now() });
      const net = window.__net, made = /\/api\/(quiz\/generate|summarize|study-notes|slides\/draft)/.test(url), sage = /\/api\/sage/.test(url);
      if (made && net.madeFail) { net.madeFail--; return Promise.resolve(new Response(JSON.stringify({ error: 'The quiz couldn\'t be made this time. Try again.' }), { status: 502, headers: { 'content-type': 'application/json' } })); }
      if (sage && net.refuse) { net.refuse--; return Promise.reject(new TypeError('Failed to fetch')); }
      if (sage && net.error) { const e = net.error; net.error = null; return Promise.resolve(new Response(JSON.stringify({ error: e }), { status: 502, headers: { 'content-type': 'application/json' } })); }
      const p = f.call(this, u, i);
      // cut: the connection goes after that many characters, though the server finishes its answer
      if (sage && net.cut) { const n = net.cut; net.cut = 0; return p.then((r) => { const rd = r.body.getReader(); let got = 0; return new Response(new ReadableStream({ async pull(c) { const x = await rd.read(); if (x.done) return c.close(); got += x.value.length; if (got > n) { rd.cancel(); c.error(new TypeError('network')); } else c.enqueue(x.value); } }), { status: r.status, headers: r.headers }); }); }
      return p;
    };
    const X = XMLHttpRequest.prototype.open; XMLHttpRequest.prototype.open = function (m, u) { arguments[1] = String(u).replace(API, BE); return X.apply(this, arguments); };
  }, { API, BE });
  const page = await ctx.newPage(), errors = []; page.setDefaultTimeout(9000); page.on('pageerror', (e) => errors.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  const ls = Object.assign({ mc_hx: touch ? 'ios' : '', ah94_tour_done: '1', mc_orient_v2: '1', mc_theme: o.scheme === 'dark' ? 'dark' : 'light', mc_sch_locked: '0', mc_auth_token: j.token, mc_user: JSON.stringify(j.user), ['mc_tour4_' + j.user.id]: '1' }, o.ls || {});
  await page.goto(WEB + '/robots.txt'); await page.evaluate((ls) => Object.keys(ls).forEach((k) => localStorage.setItem(k, ls[k])), ls);
  const c = { browser, ctx, page, errors, user: j.user };
  c.load = async () => { await page.goto(WEB + '/', { waitUntil: 'domcontentloaded', timeout: 25000 }); await page.waitForFunction(() => typeof switchTab === 'function' && window.rzc && typeof currentUser !== 'undefined' && currentUser, null, { timeout: 25000 }); await page.waitForTimeout(o.wait || 700); await page.evaluate(() => { try { closeWhatsNew(); } catch (e) {} switchTab('ramzai'); }); await page.waitForTimeout(500); };
  c.type = (t) => page.fill('#remyInput', t);
  c.send = async (t) => { await c.type(t); await page.press('#remyInput', 'Enter'); };
  c.idle = () => page.waitForFunction(() => { const l = remyChatHistory; return l.length && !RP.busy && !l.some((e) => e.pending || e.wait) && !Object.keys(rzc.state.A).length; }, null, { timeout: 25000 }).then(() => page.waitForTimeout(150));
  c.ask = async (t) => { await c.send(t); await page.waitForTimeout(60); await c.idle(); };
  c.list = () => page.evaluate(() => remyChatHistory.map((e) => ({ role: e.role, text: String(e.content || ''), wait: !!e.wait, error: !!e.error, pending: !!e.pending, stopped: !!e.stopped, id: e.id, next: e.next, choices: e.choices, br: e.br && [e.br.i, e.br.v.length], rx: e.rx, quote: e.quote, tap: e.tap, rate: e.rate, plan: !!e.plan, ask: !!e.ask })));
  c.sent = (re) => page.evaluate((re) => window.__sent.filter((s) => new RegExp(re).test(s.url)), re || '.');
  c.text = (sel) => page.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length).map((e) => e.innerText.replace(/\s+/g, ' ').trim()), sel);
  let cdp = null; c.touch = async (type, x, y) => { cdp = cdp || await ctx.newCDPSession(page); return cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); };
  c.at = (sel) => page.evaluate((s) => { const n = [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length).pop(); if (!n) return null; n.scrollIntoView({ block: 'center' }); const r = n.getBoundingClientRect(); return [r.left + Math.min(60, r.width / 2), r.top + Math.min(24, r.height / 2)]; }, sel);
  c.hold = async (sel, ms) => { const b = await c.at(sel); if (!b) return false; await page.waitForTimeout(80); await c.touch('touchStart', b[0], b[1]); await page.waitForTimeout(ms || 700); await c.touch('touchEnd'); await page.waitForTimeout(250); return true; };
  await c.load(); return c;
}
module.exports = { open, SIZES };
