// Ramz's page with a phone's keyboard open (11.5.2). Repeats what an iPhone did on Dec 24 (its own report and two recordings):
// the keyboard shrinks the visible part by its height and the iPhone moves the visible part down to the box (visible part
// 481 tall, 367 down, on a 414 x 848 screen). iOS keeps the page's full height under the keyboard, which Chrome's engine
// doesn't do by itself, so the visible part's size and place are given to the page here (window.visualViewport and
// innerHeight), as the iPhone reported them. For each of Ramz's tools, 1 second later the box and the top bar must be fully
// inside the visible part, the box must be the thing under a finger there, and the newest message or row must be reachable
// above the box. With the keyboard closed Ramz's page must fill the screen, nothing may show under the box, and the first
// row of a tool must not be covered. Also an Android phone (its visible part simply gets shorter), a small iPhone, a phone
// turned sideways and an iPad. Ramz's own chat fills the screen by itself (html.rzc-stage): its messages scroll in
// #aiRemyPanel, its round button is #rzcDown, and under its floating box the messages fade out over a still picture. The
// other tools are pinned by html.x99-rzfix. Prints PASS/FAIL lines, then ALL PASS or the number failed.
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const API = 'https://masterconvertbackend.onrender.com', LOCAL = 'http://127.0.0.1:5092', WEB = process.env.WEB || 'http://localhost:8092';
const CHROME = process.env.CHROME; const SHOTS = path.join(__dirname, 'shots'); fs.mkdirSync(SHOTS, { recursive: true });
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'PASS ' : 'FAIL ') + m + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ONLY = process.env.ONLY || '';
const TOOLS = [['chat', 'remyInput'], ['quiz', 'quizInput'], ['deck', 'deckInput'], ['summarize', 'summarizeInput'], ['write', null]];
const DEVICES = [
  // name, width, height, keyboard height, iOS (keeps the page's height and moves the visible part) or Android (the page gets shorter)
  ['iPhone, installed', 414, 848, 367, 'ios'],
  ['small iPhone', 375, 667, 260, 'ios'],
  ['Android phone', 412, 915, 330, 'android'],
  ['phone turned sideways', 844, 390, 200, 'ios'],
  ['iPad upright', 820, 1180, 400, 'ios'],
  ['iPad sideways', 1180, 820, 380, 'ios'],
  ['iPad, split keyboard', 820, 1180, 250, 'ios'],
  ['iPad, floating keyboard', 820, 1180, 0, 'ios'],
  ['laptop window', 1280, 800, 0, 'none'],
  ['small laptop window', 1024, 640, 0, 'none'],
];
// measured inside the page: everything in the coordinates of the page's layout, the visible part as the page is told it
const LOOK = (box) => {
  const vv = window.visualViewport, vt = vv.offsetTop, vh = vv.height, H = document.documentElement.clientHeight;
  const R = (e) => { if (!e || !e.getClientRects().length) return null; const b = e.getBoundingClientRect(); return { t: Math.round(b.top), b: Math.round(b.bottom), l: b.left, r: b.right }; };
  const s = document.getElementById('screen-ai'), comp = document.getElementById('aiComposer'), bar = document.getElementById('aiPanelBtn');
  const inp = box ? document.getElementById(box) : (comp && comp.querySelector('textarea:not([hidden]),input[type=text]'));
  const sR = R(s), cR = R(comp), bR = R(bar), iR = R(inp);
  const inside = (x) => !!x && x.t >= vt - 1 && x.b <= vt + vh + 1;
  const under = (x, el) => { if (!x || !el) return false; const y = Math.min(Math.max((x.t + x.b) / 2, vt + 2), vt + vh - 2); const e = document.elementFromPoint((x.l + x.r) / 2, y - (window.__visualClient ? vt : 0)); return !!e && (el === e || el.contains(e)); };
  const hitAt = (() => { if (!cR) return ''; const e = document.elementFromPoint((cR.l + cR.r) / 2, (cR.t + cR.b) / 2); const q = []; for (let x = e; x && q.length < 4; x = x.parentElement) q.push((x.id || '') + '.' + String(x.className).slice(0, 30) + ':' + getComputedStyle(x).position); return q.join(' < '); })();
  // every part of the box a finger can touch: its typing area and each of its buttons, at their own centres
  const parts = comp ? [inp].concat([].slice.call(comp.querySelectorAll('button'))).filter((e) => e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden') : [];
  const covered = parts.filter((e) => { const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return false; const x = r.left + r.width / 2, y = r.top + r.height / 2; if (y < vt || y > vt + vh) return false; const h = document.elementFromPoint(x, y); return !(h && (h === e || e.contains(h) || (e === inp && comp.contains(h) && !h.closest('#rz76Down, #rzcDown')))); }).map((e) => (e.id || e.getAttribute('aria-label') || e.tagName));
  const own = document.documentElement.classList.contains('rzc-stage'), dn = document.getElementById(own ? 'rzcDown' : 'rz76Down'), fade = document.getElementById('rz76Fade');
  const vis = (e) => e && !e.hidden && e.getClientRects().length && getComputedStyle(e).opacity !== '0';
  const over = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  let jumpOver = [];
  if (vis(dn)) { const d = dn.getBoundingClientRect(); jumpOver = [].slice.call(document.querySelectorAll('#screen-ai button, #screen-ai a, #aiComposer')).filter((e) => e !== dn && e !== comp && e.getClientRects().length && over(d, e.getBoundingClientRect())).concat(own ? [inp].filter((e) => e && over(d, (e.closest('.ai-box') || e).getBoundingClientRect())) : over(d, comp.getBoundingClientRect()) ? [comp] : []).map((e) => e.id || e.textContent.trim().slice(0, 20)); }
  if (vis(fade) && cR) { const f = fade.getBoundingClientRect(); if (f.bottom > cR.t + 2 && f.top < cR.b) jumpOver.push('fade over the box'); }
  const sc = own ? document.getElementById('aiRemyPanel') : s && document.documentElement.classList.contains('x99-rzfix') ? s : document.scrollingElement;
  const rest = Math.round(sc.scrollHeight - sc.clientHeight - sc.scrollTop);
  return { covered, jump: vis(dn), jumpOver, rest, hitAt, vt: Math.round(vt), vh: Math.round(vh), H, screen: sR, bar: bR, comp: cR, input: iR, barIn: inside(bR), compIn: inside(cR), inputIn: inside(iR), boxUnder: under(cR, comp), fixed: /x99-rzfix|rzc-stage/.test(document.documentElement.className) };
};
(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const login = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const ls = { ah94_tour_done: '1', mc_orient_v2: '1', mc_sch_locked: '0', mc_auth_token: login.token, mc_user: JSON.stringify(login.user) }; ls['mc_tour4_' + login.user.id] = '1';
  for (const [dname, W, H, K, kind] of DEVICES) {
    if (ONLY && dname.indexOf(ONLY) < 0) continue;
    const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: kind !== 'none', hasTouch: kind !== 'none', deviceScaleFactor: 2, userAgent: kind === 'none' ? undefined : kind === 'ios' ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1' : 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/160.0 Mobile Safari/537.36' });
    await ctx.route(API + '/**', async (r) => { const q = r.request(); try { const resp = await r.fetch({ url: q.url().replace(API, LOCAL) }); await r.fulfill({ response: resp }); } catch (e) { await r.abort(); } });
    await ctx.addInitScript((ls) => { if (!sessionStorage.getItem('s')) { Object.keys(ls).forEach((k) => localStorage.setItem(k, ls[k])); sessionStorage.setItem('s', '1'); } }, ls);
    // the visible part as an iPhone reports it: smaller by the keyboard, moved down to the box; innerHeight follows it
    await ctx.addInitScript(() => {
      const et = new EventTarget(), f = { h: null, top: 0 }, IH = Object.getOwnPropertyDescriptor(window, 'innerHeight') || Object.getOwnPropertyDescriptor(Window.prototype, 'innerHeight');
      const realH = () => (IH && IH.get ? IH.get.call(window) : document.documentElement.clientHeight);
      const fake = { get width() { return document.documentElement.clientWidth; }, get height() { return f.h == null ? realH() : f.h; }, get offsetTop() { return f.top; }, offsetLeft: 0, get pageTop() { return f.top + scrollY; }, pageLeft: 0, scale: 1,
        addEventListener: et.addEventListener.bind(et), removeEventListener: et.removeEventListener.bind(et), dispatchEvent: et.dispatchEvent.bind(et), onresize: null, onscroll: null };
      Object.defineProperty(window, 'visualViewport', { get() { return fake; }, configurable: true });
      Object.defineProperty(window, 'innerHeight', { get() { return f.h == null ? realH() : f.h; }, configurable: true });
      window.__kb = (h, top) => { f.h = h; f.top = top || 0; et.dispatchEvent(new Event('resize')); et.dispatchEvent(new Event('scroll')); window.dispatchEvent(new Event('resize')); };
    });
    const page = await ctx.newPage(); const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
    const reports = []; page.on('request', (q) => { if (/client-error/.test(q.url())) reports.push(q.postData()); });
    await page.goto(WEB + '/'); await sleep(6500);
    await page.evaluate(() => { try { closeWhatsNew(); } catch (e) {} try { schKeyClose(); } catch (e) {} });
    await page.evaluate(() => { try { switchTab('ai'); aiPickTool('chat'); } catch (e) {} }); await sleep(900);
    // a long chat, so that there is something to scroll
    await page.evaluate(() => { const h = []; for (let i = 0; i < 14; i++) { h.push({ role: 'user', content: 'Question ' + (i + 1) + ' about sampling.' }); h.push({ role: 'assistant', content: ('Answer ' + (i + 1) + '. A small study can still be careful about who it asks and why. ').repeat(4) }); } try { remyChatHistory.length = 0; h.forEach((m) => remyChatHistory.push(m)); _chatShow('remy', h, null); } catch (e) {} });
    for (const [tool, box] of TOOLS) {
      const name = dname + ', ' + tool;
      await page.evaluate((t) => { try { switchTab('ai'); aiPickTool(t); } catch (e) {} }, tool); await sleep(900);
      const rail = false; // every layout is checked, the laptop layout with its side list too
      // keyboard closed: Ramz's page fills the screen, nothing under the box, the box doesn't cover the first row
      let s = await page.evaluate(LOOK, box);
      if (!s.input) { ok(true, name + ': no typing box on this tool\'s first page'); continue; }
      // (beside the list, on an iPad and a laptop, the app's own bar stays above the chat)
      const bar0 = await page.evaluate(() => { const b = document.querySelector('header.topbar'); return document.documentElement.matches('.rzc-stage.x96-rail') && b ? b.getBoundingClientRect().bottom : 0; });
      const fill = s.screen && s.screen.t <= bar0 + 1 && s.screen.b >= s.H - 1;
      const below = await page.evaluate(() => { const c = document.getElementById('aiComposer'), H = document.documentElement.clientHeight, cb = c.getBoundingClientRect().bottom; const e = document.elementFromPoint(c.getBoundingClientRect().left + 40, H - 2); const bg = getComputedStyle(c).backgroundColor; const own = document.documentElement.classList.contains('rzc-stage'); return { solid: own ? (() => { const v = ['aiRemyPanel', 'aiQuizPanel', 'aiDeckPanel', 'aiCitePanel'].map((i) => document.getElementById(i)).filter((x) => x && x.getClientRects().length); return v.length > 0 && v.every((x) => x.getBoundingClientRect().bottom <= c.getBoundingClientRect().top + 1); })() : !/rgba\([^)]*,\s*0\)|transparent/.test(bg), bg, gap: Math.round(H - cb), under: own || !!(e && (c.contains(e) || !e.closest('#screen-ai'))), what: e ? (e.id || e.className || e.tagName) + '' : '' }; });
      ok((s.fixed ? fill : true) && s.compIn && below.gap <= 2 && below.under && below.solid && !s.covered.length && !s.jumpOver.length, name + ', keyboard closed: Ramz fills the screen and the box sits at its bottom with nothing showing under it', [s.screen, s.comp, s.H, below]);
      const first = await page.evaluate(() => { const s = document.getElementById('screen-ai'), c = document.getElementById('aiComposer'); const cs = c.getBoundingClientRect(); const items = [].slice.call(s.querySelectorAll('.quiz-hist-item,.qh-row,[class*=hist] button,[class*=recent] button,.chat-bubble,.x96-saved-row')).filter((e) => e.getClientRects().length && !c.contains(e)); const hidden = items.filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > cs.top + 2 && r.top < cs.bottom && s.scrollHeight <= s.clientHeight + 2; }); return { n: items.length, covered: hidden.length }; });
      ok(first.covered === 0, name + ', keyboard closed: the box covers nothing on a page that doesn\'t scroll', first);
      // keyboard open: the visible part shrinks and moves down (iPhone), or the page gets shorter (Android)
      await page.focus('#' + (box || (await page.evaluate(() => { const i = document.querySelector('#aiComposer textarea:not([hidden]),#aiComposer input[type=text]'); return i && i.id; }))));
      if (kind === 'ios' && K) await page.evaluate(([h, t]) => window.__kb(h, t), [H - K, K]);
      else if (kind === 'android') await page.setViewportSize({ width: W, height: H - K });
      await sleep(1000);
      s = await page.evaluate(LOOK, box);
      ok(s.compIn && s.inputIn && !s.covered.length && !s.jumpOver.length && (s.barIn || !s.fixed), name + ', keyboard open: 1 second later the box is fully inside the visible part and nothing lies over the box or its buttons', s);
      await page.keyboard.type('a', { delay: 5 });
      // the newest message or the last row can be scrolled into view above the box
      const reach = await page.evaluate(() => { const s = document.getElementById('screen-ai'), c = document.getElementById('aiComposer'); const own = document.documentElement.classList.contains('rzc-stage') ? document.getElementById('aiRemyPanel') : s; own.scrollTop = own.scrollHeight; const kids = [].slice.call(s.querySelectorAll('#remyChatMessages > *, .chat-action-bar')).filter((e) => e.getClientRects().length); const last = kids[kids.length - 1]; if (!last) return { none: true }; const lr = last.getBoundingClientRect(), cr = c.getBoundingClientRect(); return { lastBottom: Math.round(lr.bottom), boxTop: Math.round(cr.top) }; });
      ok(reach.none || reach.lastBottom <= reach.boxTop + 1, name + ', keyboard open: the end of the page can be scrolled into view above the box', reach);
      await page.evaluate(() => { const s = document.getElementById('screen-ai'); if (/x99-rzfix|rzc-stage/.test(document.documentElement.className)) s.dispatchEvent(new Event('scroll')); else { window.scrollTo(0, document.documentElement.scrollHeight); window.dispatchEvent(new Event('scroll')); } }); await sleep(+(process.env.ENDWAIT || 600));
      const atEnd = await page.evaluate(LOOK, box);
      ok(!atEnd.jump && !atEnd.covered.length, name + ', keyboard open: with the last message in view the go-to-latest button is gone and nothing covers the box', atEnd);
      if (tool === 'chat' || tool === 'quiz') await page.evaluate(() => { const s = document.getElementById(document.documentElement.classList.contains('rzc-stage') ? 'aiRemyPanel' : 'screen-ai'); if (/x99-rzfix|rzc-stage/.test(document.documentElement.className)) { s.scrollTop = Math.max(0, s.scrollHeight - s.clientHeight - 700); s.dispatchEvent(new Event('scroll')); } else { window.scrollTo(0, Math.max(0, document.documentElement.scrollHeight - document.documentElement.clientHeight - 700)); window.dispatchEvent(new Event('scroll')); } });
      if (tool === 'chat') { await sleep(500); const mid = await page.evaluate(LOOK, box); ok(!mid.covered.length && !mid.jumpOver.length, name + ', keyboard open, scrolled up: the go-to-latest button shows without covering the box or any button', mid); }
      if (tool === 'chat' || tool === 'quiz') await page.screenshot({ path: path.join(SHOTS, ('kb-open-' + dname + '-' + tool).replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.png') });
      // keyboard closed again
      await page.evaluate(() => { document.activeElement && document.activeElement.blur(); });
      if (kind === 'ios' && K) await page.evaluate(() => window.__kb(null, 0)); else if (kind === 'android') await page.setViewportSize({ width: W, height: H });
      await sleep(800);
      s = await page.evaluate(LOOK, box);
      ok(s.compIn && !s.covered.length && (!s.fixed || (s.barIn && s.screen && s.screen.b >= s.H - 1)), name + ', keyboard closed again: the bar and the box are back and the page fills the screen', s);
      await page.evaluate((b) => { const e = b && document.getElementById(b); if (e) { e.value = ''; e.dispatchEvent(new Event('input', { bubbles: true })); } }, box);
    }
    await page.evaluate(() => { try { switchTab('ai'); aiPickTool('chat'); } catch (e) {} }); await sleep(600);
    await page.screenshot({ path: path.join(SHOTS, ('kb-closed-' + dname).replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.png') });
    ok(!errors.length, dname + ': no script errors', errors.slice(0, 3));
    ok(!reports.some((r) => /Ramz was off the screen/.test(r || '')), dname + ': no report of Ramz off the screen', reports.slice(0, 1));
    await ctx.close();
  }
  await b.close();
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
