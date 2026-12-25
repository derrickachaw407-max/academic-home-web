// More of Ramz on a phone (11.5.2), from the iPhone recordings of Dec 24: "Open the quiz" in an older chat opens the finished
// quiz (saved in Your quizzes), the quiz box offers no contact AutoFill, a finger on the top bar or around the box can't drag
// the page, Ramz's page shows no scroll line, and the first saved quiz on the Practice quiz page isn't covered by the box.
// Chrome's engine at an iPhone's size, made-up account on the test copy. Prints PASS/FAIL lines, then ALL PASS.
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const API = 'https://masterconvertbackend.onrender.com', LOCAL = 'http://127.0.0.1:5092', WEB = process.env.WEB || 'http://localhost:8092';
const CHROME = process.env.CHROME; const SHOTS = path.join(__dirname, 'shots'); fs.mkdirSync(SHOTS, { recursive: true });
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'PASS ' : 'FAIL ') + m + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const login = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const ls = { ah94_tour_done: '1', mc_orient_v2: '1', mc_sch_locked: '0', mc_auth_token: login.token, mc_user: JSON.stringify(login.user) }; ls['mc_tour4_' + login.user.id] = '1';
  const ctx = await b.newContext({ viewport: { width: 414, height: 848 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1' });
  await ctx.route(API + '/**', async (r) => { const q = r.request(); try { const resp = await r.fetch({ url: q.url().replace(API, LOCAL) }); await r.fulfill({ response: resp }); } catch (e) { await r.abort(); } });
  await ctx.addInitScript((ls) => { if (!sessionStorage.getItem('s')) { Object.keys(ls).forEach((k) => localStorage.setItem(k, ls[k])); sessionStorage.setItem('s', '1'); } }, ls);
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(WEB + '/'); await sleep(6500);
  await page.evaluate(() => { try { closeWhatsNew(); } catch (e) {} try { schKeyClose(); } catch (e) {} });
  // a finished quiz saved in Your quizzes, as the server's quiz from Dec 24 was, and an older chat whose line says Ramz is making it
  await page.evaluate(async () => {
    const id = 'q-test-1152', key = _quizKey(id), db = await _quizDb();
    const qs = [1, 2, 3, 4].map((i) => ({ type: 'mcq', question: 'Made-up question ' + i + ' about bridges?', options: ['A', 'B', 'C', 'D'], correct_answer: 'A' }));
    await new Promise((res) => { const t = db.transaction(['meta', 'body'], 'readwrite'); t.objectStore('meta').put({ key, uid: _chatUid(), id, title: 'What Engineering Is', created: Date.now() - 60000, used: Date.now() - 60000, count: 4, style: 'mixed', audience: 'student', attempts: [], best: null, lastMissed: [], flagged: [], exam: null, cards: null, find: 'what engineering is' }); t.objectStore('body').put({ key, questions: qs }); t.oncomplete = res; t.onerror = res; });
  });
  await page.evaluate(() => { switchTab('ai'); aiPickTool('chat'); const h = [{ role: 'user', content: 'Quiz me on what engineering is' }, { role: 'assistant', content: 'Ramz is making a practice quiz.', routed: true }]; remyChatHistory.length = 0; h.forEach((m) => remyChatHistory.push(m)); _chatShow('remy', h, null); }); await sleep(5500);
  const line = await page.evaluate(() => { const b = document.querySelector('#remyChatMessages .rzc-job'); return b ? { open: !!b.querySelector('[data-rz="open"]'), text: b.textContent } : null; });
  // (the chat shows it as a card with Open on it, in place of the line)
  ok(line && line.open && /quiz/i.test(line.text) && !/is making/i.test(line.text), 'an older chat\'s quiz line no longer says that Ramz is making it, and has Open', line);
  await page.click('#remyChatMessages .rzc-job [data-rz="open"]'); await sleep(2500);
  const opened = await page.evaluate(() => ({ tool: document.getElementById('screen-ai').dataset.tool, title: (typeof quizGeneratedData !== 'undefined' && quizGeneratedData && quizGeneratedData.title) || '', toast: (document.querySelector('.toast') || {}).textContent || '' }));
  ok(opened.tool === 'quiz' && opened.title === 'What Engineering Is', '"Open the quiz" opens the finished quiz, not an empty quiz page', opened);
  await page.screenshot({ path: path.join(SHOTS, 'quiz-opened-saved.png') });
  // the quiz box: no contact AutoFill, a hint without "name"
  const qi = await page.evaluate(() => { const e = document.getElementById('quizInput'); return { ac: e.getAttribute('autocomplete'), ph: e.getAttribute('placeholder') }; });
  ok(qi.ac === 'off' && !/name/i.test(qi.ph), 'the quiz box offers no contact AutoFill and its hint doesn\'t ask for a name', qi);
  const nm = await page.evaluate(() => { const e = document.getElementById('authName'); return e ? e.getAttribute('autocomplete') : 'none'; });
  ok(nm === 'name' || nm === 'none', 'the sign-up name box still offers the name', nm);
  // a finger dragging the top bar or the box area moves nothing
  const drag = await page.evaluate(() => {
    const out = {};
    [['bar', '#screen-ai .ai-top'], ['box', '#aiComposer .ai-box']].forEach(([n, sel]) => {
      const el = document.querySelector(sel); if (!el) { out[n] = 'none'; return; }
      const r = el.getBoundingClientRect(), mk = (y) => new Touch({ identifier: 1, target: el, clientX: r.left + 30, clientY: y });
      el.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, cancelable: true, touches: [mk(r.top + 10)] }));
      const mv = new TouchEvent('touchmove', { bubbles: true, cancelable: true, touches: [mk(r.top + 60)] }); el.dispatchEvent(mv);
      el.dispatchEvent(new TouchEvent('touchend', { bubbles: true, cancelable: true, touches: [] }));
      out[n] = mv.defaultPrevented;
    });
    // (since 11.6.3 the page's own panel scrolls, and only when there is more to see: a page that fits stays still)
    const p = document.getElementById('aiQuizPanel'), m = document.getElementById('quizOutput'), r = m.getBoundingClientRect(), t = (y) => new Touch({ identifier: 2, target: m, clientX: r.left + 40, clientY: y });
    const move = () => { m.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, cancelable: true, touches: [t(r.top + 140)] })); const mv = new TouchEvent('touchmove', { bubbles: true, cancelable: true, touches: [t(r.top + 80)] }); m.dispatchEvent(mv); m.dispatchEvent(new TouchEvent('touchend', { bubbles: true, cancelable: true, touches: [] })); return mv.defaultPrevented; };
    out.fits = p.scrollHeight <= p.clientHeight + 1; out.short = move(); const more = document.createElement('div'); more.style.height = '1200px'; m.appendChild(more); out.long = move(); more.remove();
    return out;
  });
  ok(drag.bar === true && drag.box === true && drag.short === drag.fits && drag.long === false, 'dragging the top bar or the box area moves nothing; dragging inside the page scrolls it, when there is more to see', drag);
  const sb = await page.evaluate(() => { const s = document.getElementById('aiQuizPanel'), a = document.getElementById('screen-ai'); return { w: s.offsetWidth - s.clientWidth, css: getComputedStyle(s).scrollbarWidth, ob: getComputedStyle(s).overscrollBehaviorY, page: /auto|scroll/.test(getComputedStyle(a).overflowY) }; });
  ok(sb.w === 0 && sb.css === 'none' && /none|contain/.test(sb.ob) && !sb.page, 'Ramz\'s page shows no scroll line and doesn\'t bounce the whole page', sb);
  // Practice quiz page with saved quizzes: the first one isn't covered by the box
  await page.evaluate(() => { try { quizGeneratedData = null; } catch (e) {} aiPickTool('chat'); aiPickTool('quiz'); }); await sleep(1500);
  const cover = await page.evaluate(() => { const s = document.getElementById('screen-ai'), c = document.getElementById('aiComposer').getBoundingClientRect(); s.scrollTop = 0; const rows = [].slice.call(s.querySelectorAll('button, a, [role=button], li')).filter((e) => { const r = e.getBoundingClientRect(); return r.height > 20 && r.top > 80 && !document.getElementById('aiComposer').contains(e) && !e.closest('.ai-top'); }); const r = rows[0] && rows[0].getBoundingClientRect(); return r ? { first: rows[0].textContent.trim().slice(0, 40), b: Math.round(r.bottom), boxTop: Math.round(c.top) } : { none: true }; });
  ok(cover.none || cover.b <= cover.boxTop + 1, 'on the Practice quiz page the first row is above the box, not under it', cover);
  await page.screenshot({ path: path.join(SHOTS, 'quiz-page.png') });
  ok(!errors.length, 'no script errors', errors.slice(0, 3));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
