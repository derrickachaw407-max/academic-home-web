// A long press on Ramz's chat (11.5.1): one menu, with every useful action once, nothing else opening, no text chosen by the
// phone, the page not moved; the same on your own message and on the buttons under an answer. A line that another tool is
// making something opens that tool. Chrome's engine with real touch events at an iPhone's size. Prints PASS/FAIL, ALL PASS.
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const API = 'https://masterconvertbackend.onrender.com', LOCAL = 'http://127.0.0.1:5092', WEB = process.env.WEB || 'http://localhost:8092';
const SHOTS = path.join(__dirname, 'shots'); fs.mkdirSync(SHOTS, { recursive: true });
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'PASS ' : 'FAIL ') + m + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const login = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const ls = { ah94_tour_done: '1', mc_orient_v2: '1', mc_sch_locked: '0', mc_theme: 'light', mc_auth_token: login.token, mc_user: JSON.stringify(login.user) }; ls['mc_tour4_' + login.user.id] = '1';
  const ctx = await b.newContext({ viewport: { width: 414, height: 896 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: 'light', userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1' });
  await ctx.route(API + '/**', async (r) => { const q = r.request(); try { const resp = await r.fetch({ url: q.url().replace(API, LOCAL) }); await r.fulfill({ response: resp }); } catch (e) { await r.abort(); } });
  await ctx.addInitScript((ls) => { if (!sessionStorage.getItem('s')) { Object.keys(ls).forEach((k) => localStorage.setItem(k, ls[k])); sessionStorage.setItem('s', '1'); } }, ls);
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(WEB + '/'); await sleep(7000);
  await page.evaluate(() => { try { closeWhatsNew(); } catch (e) {} try { schKeyClose(); } catch (e) {} switchTab('ai'); try { aiPickTool('chat'); } catch (e) {} }); await sleep(900);
  await page.evaluate(() => {
    const h = [{ role: 'user', content: 'Make a quiz from Written response' }, { role: 'assistant', content: 'What is \'Written response\' about? What topic or subject is it for?' },
      { role: 'user', content: 'What is engineering' }, { role: 'assistant', content: 'Ramz is making a practice quiz.', routed: true },
      { role: 'user', content: 'What is engineering' }, { role: 'assistant', content: 'Engineering is the use of science, maths and practical experience to design and build things that solve real problems, such as bridges, machines, software, power systems and medical devices. Its main branches include civil, mechanical, electrical, chemical and computer engineering.' }];
    remyChatHistory.length = 0; h.forEach((m) => remyChatHistory.push(m)); _chatShow('remy', h, null); try { _scrollActiveChatToLatest(); } catch (e) {} });
  await sleep(1500);
  const cdp = await ctx.newCDPSession(page);
  const press = async (x, y, ms) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(ms); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  const state = () => page.evaluate(() => ({ menus: [...document.querySelectorAll('.x99-menu, .x93-menu')].filter((m) => m.getClientRects().length).map((m) => m.className + ': ' + [...m.querySelectorAll('button')].map((x) => x.textContent.trim()).join(', ')),
    sel: String(getSelection()).length, y: Math.round(scrollY), st: Math.round(document.getElementById('screen-ai').scrollTop),
    lift: (() => { const l = document.querySelector('.x99-lift'); return l ? getComputedStyle(l).borderRadius : ''; })(),
    own: (() => { const l = document.querySelector('.x99-lifted'), k = l && getComputedStyle(l); return k ? ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius'].map((x) => parseFloat(k[x]) + 2) : []; })() }));
  const close = async () => { await page.evaluate(() => { const d = document.querySelector('.x99-dim'); if (d) d.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); document.querySelectorAll('.x93-menu').forEach((m) => m.remove()); getSelection().removeAllRanges(); }); await sleep(400); };
  const box = (sel) => page.evaluate((s) => { const e = [...document.querySelectorAll(s)].filter((x) => x.getClientRects().length).pop(); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + Math.min(r.height / 2, 60)) }; }, sel);
  // 1. Ramz's answer
  let at = await box('#remyChatMessages .chat-bubble-assistant:not(.routed)'); const before = await state();
  await press(at.x, at.y, 900); await sleep(500);
  let s = await state(); await page.screenshot({ path: path.join(SHOTS, 'press-answer.png') });
  const items = s.menus.length === 1 ? s.menus[0] : '';
  const once = (w) => (items.match(new RegExp('\\b' + w + '\\b', 'g')) || []).length === 1;
  ok(s.menus.length === 1 && /x99-menu/.test(items), 'a long press on Ramz\'s answer opens one menu', s.menus);
  ok(['Copy', 'Select text', 'Listen', 'Humanizer'].every(once) && /AI detector/.test(items) && /Helpful/.test(items) && /Not helpful/.test(items) && /Full screen/.test(items), 'that menu has every action of the answer, each once (Copy, Select text, Listen, Helpful, Not helpful, Full screen, Humanizer, AI detector)', items);
  ok(s.sel === 0, 'the phone\'s own text picker didn\'t start', s.sel);
  ok(s.y === 0 && Math.abs(s.st - before.st) < 3, 'the page didn\'t move', [before, s]);
  // 11.7: each part of an answer is a bubble of its own, so the outline is compared with that bubble's corners
  const four = ((v) => [v[0], v[1] === undefined ? v[0] : v[1], v[2] === undefined ? v[0] : v[2], v[3] === undefined ? (v[1] === undefined ? v[0] : v[1]) : v[3]])(s.lift.split(' ').map(parseFloat));
  ok(s.own.length === 4 && s.own.every((x) => x > 2) && String(four) === String(s.own), 'the lit outline follows the message\'s own corners (' + s.lift + ')', s.lift);
  await sleep(1300); s = await state(); ok(s.menus.length === 1, 'a moment later still only one menu', s.menus);
  await close();
  // 2. your own message
  at = await box('#remyChatMessages .chat-bubble-user'); await press(at.x, at.y, 900); await sleep(1500);
  s = await state(); await page.screenshot({ path: path.join(SHOTS, 'press-own-message.png') });
  ok(s.menus.length === 1 && s.sel === 0 && s.y === 0, 'a long press on your own message: one menu, no text chosen, page still', s); await close();
  // 3. the buttons under an answer
  at = await box('#remyChatMessages .remy-followups .intent-chip, #remyChatMessages .remy-followups button');
  if (at) { await press(at.x, at.y, 900); await sleep(1300); s = await state(); ok(s.menus.length === 0 && s.sel === 0 && s.y === 0, 'a long press on a button under an answer: no menu over it, no text chosen, page still', s); await close(); }
  else ok(false, 'buttons under the answer found');
  // 4. Select text still chooses text on purpose
  at = await box('#remyChatMessages .chat-bubble-assistant:not(.routed)'); await press(at.x, at.y, 900); await sleep(500);
  await page.evaluate(() => { const b = [...document.querySelectorAll('.x99-menu .x99-mi')].find((x) => /Select text/.test(x.textContent)); b && b.click(); }); await sleep(600);
  s = await state(); ok(s.sel > 40, 'Select text chooses the answer\'s text', s.sel);
  at = await box('#remyChatMessages .chat-bubble-assistant:not(.routed)'); await press(at.x, at.y, 900); await sleep(1200);
  s = await state(); ok(s.menus.length === 0, 'a long press on text you chose leaves the phone\'s own handles, with no menu over them', s.menus);
  await page.evaluate(() => document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await close();
  // 5. the line that another tool is making a quiz: it opens the quiz, and says so when the quiz is ready
  const line = await page.evaluate(() => { const l = document.querySelector('#remyChatMessages .rzc-job'); return l ? [l.textContent, !!l.querySelector('[data-rz=open]')] : null; });   // 11.7: the line is the card of the quiz itself
  ok(line && /practice quiz/i.test(line[0]) && line[1], 'the "making a practice quiz" line has a way to open the quiz', line);
  await page.evaluate(() => { const g = document.querySelector('#remyChatMessages .rzc-job [data-rz=open]'); g && g.click(); }); await sleep(900);
  ok(await page.evaluate(() => document.getElementById('screen-ai').dataset.tool === 'quiz'), 'its button opens the practice quiz');
  await page.screenshot({ path: path.join(SHOTS, 'quiz-opened.png') });
  await page.keyboard.press('Escape'); await sleep(400);   // 11.7: with no quiz kept, Open leads to the page Your quizzes, which is closed as a person would
  // 6. no blur at the top of Ramz's page
  const blur = await page.evaluate(() => { const t = document.querySelector('#screen-ai .ai-top'); const c = getComputedStyle(t); return [c.backdropFilter || c.webkitBackdropFilter || 'none', c.backgroundImage]; });
  ok(/none/.test(blur[0]) && blur[1] === 'none', 'no blur and no fading band at the top of Ramz\'s page', blur);
  // 7. Full screen from the one menu opens the answer over everything
  await page.evaluate(() => { try { aiPickTool('chat'); } catch (e) {} }); await sleep(800);
  at = await box('#remyChatMessages .chat-bubble-assistant:not(.routed)'); await press(at.x, at.y, 900); await sleep(500);
  await page.evaluate(() => { const b = [...document.querySelectorAll('.x99-menu .x99-mi')].find((x) => /Full screen/.test(x.textContent)); b && b.click(); }); await sleep(900);
  const full = await page.evaluate(() => { const f = document.getElementById('x93Full'); return { menus: [...document.querySelectorAll('.x93-menu, .x99-menu')].map((m) => m.className + ':' + m.textContent.slice(0, 80)), full: !!(f && f.getClientRects().length && !f.hidden) }; });
  ok(full.menus.length === 0 && full.full, 'Full screen from the menu opens the answer full screen, with no menu left open', full);
  await page.screenshot({ path: path.join(SHOTS, 'answer-full-screen.png') });
  ok(!errors.length, 'no script errors', errors);
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
