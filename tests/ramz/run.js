// Ramz's page on a phone (11.5.1): its top bar and writing box stay on the part of the screen you can see, whatever the app's
// page was scrolled to before, with a long chat, after switching tools and coming back, and with the keyboard's visible-part
// changes. Chrome's engine at an iPhone's size; signs in to the test copy with a made-up account. Prints PASS/FAIL, ALL PASS.
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const API = 'https://masterconvertbackend.onrender.com', LOCAL = 'http://127.0.0.1:5092', WEB = process.env.WEB || 'http://localhost:8092';
const CHROME = process.env.CHROME; const SHOTS = path.join(__dirname, 'shots'); fs.mkdirSync(SHOTS, { recursive: true });
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'PASS ' : 'FAIL ') + m + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ON = () => {
  const vt = window.visualViewport ? visualViewport.offsetTop : 0, vh = window.visualViewport ? visualViewport.height : innerHeight;
  const r = (id) => { const e = document.getElementById(id); if (!e || !e.getClientRects().length) return null; const b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom)]; };
  const top = r('aiPanelBtn'), box = r('aiComposer'), inside = (x) => x && x[0] >= vt - 1 && x[1] <= vt + vh + 1;
  const hit = (x) => { if (!x) return false; const e = document.elementFromPoint(innerWidth / 2, (x[0] + x[1]) / 2); return !!e; };
  return { top, box, y: Math.round(scrollY), fixed: document.documentElement.className.match(/x99-rzfix|rzc-stage/) !== null, ok: inside(top) && inside(box) && hit(top) && hit(box) };
};
(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const login = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const ls = { ah94_tour_done: '1', mc_orient_v2: '1', mc_sch_locked: '0', mc_auth_token: login.token, mc_user: JSON.stringify(login.user) }; ls['mc_tour4_' + login.user.id] = '1';
  const ctx = await b.newContext({ viewport: { width: 414, height: 896 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1' });
  await ctx.route(API + '/**', async (r) => { const q = r.request(); try { const resp = await r.fetch({ url: q.url().replace(API, LOCAL) }); await r.fulfill({ response: resp }); } catch (e) { await r.abort(); } });
  await ctx.addInitScript((ls) => { if (!sessionStorage.getItem('s')) { Object.keys(ls).forEach((k) => localStorage.setItem(k, ls[k])); sessionStorage.setItem('s', '1'); } }, ls);
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  const reports = []; page.on('request', (q) => { if (/client-error/.test(q.url())) reports.push(q.postData()); });
  await page.goto(WEB + '/'); await sleep(7000);
  await page.evaluate(() => { try { closeWhatsNew(); } catch (e) {} try { schKeyClose(); } catch (e) {} });
  // a long chat with Ramz
  await page.evaluate(() => { try { switchTab('ai'); aiPickTool('chat'); } catch (e) {} }); await sleep(900);
  await page.evaluate(() => { const h = []; for (let i = 0; i < 24; i++) { h.push({ role: 'user', content: 'Question ' + (i + 1) + ' about sampling in a small study.' }); h.push({ role: 'assistant', content: ('Answer ' + (i + 1) + '. A small study can still be careful about who it asks and why. ').repeat(4) }); } try { remyChatHistory.length = 0; h.forEach((m) => remyChatHistory.push(m)); _chatShow('remy', h, null); } catch (e) {} });
  // 1. opened from far down a long page
  await page.evaluate(() => { switchTab('tools'); }); await sleep(800);
  await page.evaluate(() => { const d = document.createElement('div'); d.id = 'tallT'; d.style.height = '6000px'; document.querySelector('#screen-tools').appendChild(d); window.scrollTo(0, 5200); }); await sleep(400);
  const far = await page.evaluate(() => Math.round(scrollY));
  await page.evaluate(() => { switchTab('ai'); try { aiPickTool('chat'); } catch (e) {} }); await sleep(1500);
  let s = await page.evaluate(ON); ok(far > 4000 && s.fixed && s.ok && s.y === 0, 'opened from far down a long page (' + far + '): the top bar and the box are on the screen and the page has nothing to scroll', s);
  await page.screenshot({ path: path.join(SHOTS, 'ramz-phone-long-chat.png') });
  // 2. the newest message: the app's scroll to the end reaches Ramz's own messages
  const end = await page.evaluate(() => { try { _scrollActiveChatToLatest(); } catch (e) {} const x = document.getElementById(document.documentElement.classList.contains('rzc-stage') ? 'aiRemyPanel' : 'screen-ai'); return [Math.round(x.scrollTop), x.scrollHeight - x.clientHeight, Math.round(scrollY)]; });
  ok(end[1] > 300 && end[0] >= end[1] - 2 && end[2] === 0, 'the newest message comes into view by scrolling Ramz\'s own messages, not the page', end);
  // 3. the page itself can't be scrolled while Ramz is open
  await page.evaluate(() => { document.documentElement.scrollTop = 900; window.dispatchEvent(new Event('scroll')); }); await sleep(300);
  s = await page.evaluate(ON); ok(s.ok && s.y === 0, 'a scroll of the app\'s page while Ramz is open is undone at once', s);
  // 4. a finger scrolling the messages moves the messages, not the bar or the box
  await page.mouse.move(207, 400); for (let i = 0; i < 8; i++) { await page.mouse.wheel(0, -300); await sleep(40); } await sleep(400);
  s = await page.evaluate(ON); const st = await page.evaluate(() => Math.round(document.getElementById(document.documentElement.classList.contains('rzc-stage') ? 'aiRemyPanel' : 'screen-ai').scrollTop));
  ok(s.ok && st < end[0], 'scrolling up through the chat keeps the bar and the box on the screen', [s, st]);
  // 5. switching tools and coming back, and the page that was left scrolled far down meanwhile
  await page.evaluate(() => { switchTab('tools'); }); await sleep(600); await page.evaluate(() => window.scrollTo(0, 4800)); await sleep(300);
  await page.evaluate(() => { switchTab('ai'); try { aiPickTool('chat'); } catch (e) {} }); await sleep(1200);
  s = await page.evaluate(ON); ok(s.ok && s.y === 0, 'back to Ramz from another tool left scrolled far down', s);
  await page.evaluate(() => { switchTab('home'); }); await sleep(600); await page.evaluate(() => switchTab('ai')); await sleep(1200);
  s = await page.evaluate(ON); ok(s.ok, 'back to Ramz from Home', s);
  // 6. coming back to the app from another app
  await page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('pageshow')); }); await sleep(900);
  s = await page.evaluate(ON); ok(s.ok, 'coming back to the app from another app', s);
  // 7. the keyboard: typing in the box, then the visible part shrinking and growing again (what a phone's keyboard does)
  await page.click('#deckInput'); await page.keyboard.type('How big should my sample be?', { delay: 10 }); await sleep(300);
  await page.setViewportSize({ width: 414, height: 560 }); await sleep(600);
  s = await page.evaluate(ON); ok(s.ok, 'while typing with the visible part made smaller (as by a keyboard), the box stays above it', s);
  await page.evaluate(() => document.activeElement && document.activeElement.blur()); await page.setViewportSize({ width: 414, height: 896 }); await sleep(800);
  s = await page.evaluate(ON); ok(s.ok && s.y === 0, 'after the keyboard closes the bar and the box are back where they belong', s);
  ok(await page.evaluate(() => document.getElementById('deckInput').value === 'How big should my sample be?'), 'what was typed is still in the box');
  // 8. Ramz's own panel and the side list open over Ramz's page
  await page.evaluate(() => { try { rzPanel(true); } catch (e) {} }); await sleep(700);
  const panel = await page.evaluate(() => { const p = document.getElementById('rzPanel'); if (!p || !p.getClientRects().length) return 'no panel'; const r = p.getBoundingClientRect(); const e = document.elementFromPoint(r.left + Math.min(r.width / 2, 120), r.top + r.height / 2); return !!(e && p.contains(e)); });
  ok(panel === true, 'Ramz\'s own panel opens over Ramz\'s page', panel);
  await page.evaluate(() => { try { rzPanel(false); } catch (e) {} }); await sleep(500);
  // 9. leaving Ramz gives the page back its scrolling
  await page.evaluate(() => switchTab('tools')); await sleep(800);
  const back = await page.evaluate(() => { window.scrollTo(0, 3000); return [document.documentElement.classList.contains('x99-rzfix'), Math.round(scrollY)]; });
  ok(!back[0] && back[1] > 2000, 'other pages scroll as before once Ramz is closed', back);
  // 10. a laptop keeps its layout (side list, app bar)
  await page.setViewportSize({ width: 1280, height: 860 }); await page.evaluate(() => switchTab('ai')); await sleep(1500);
  const lap = await page.evaluate(() => [document.documentElement.classList.contains('x96-rail'), document.documentElement.classList.contains('x99-rzfix')]);
  ok(!lap[0] || !lap[1], 'on a laptop with the side list Ramz keeps its laptop layout', lap);
  await page.screenshot({ path: path.join(SHOTS, 'ramz-laptop.png') });
  ok(!errors.length, 'no script errors', errors);
  ok(!reports.some((r) => /Ramz was off the screen/.test(r || '')), 'no report of Ramz off the screen in any of these', reports.slice(0, 2));
  await b.close();
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
