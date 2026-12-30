// The worst faults from the signed-in check of Dec 25 (11.5.4): each one is shown on screen the way it was found, mostly
// at 1366x768. Made-up account on the test copy; nothing is sent to Ramz. Prints PASS/FAIL lines, then ALL PASS.
// WEB picks the address (default the working tree on 8092); ONLY=<word> runs the checks whose name has that word.
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const API = 'https://masterconvertbackend.onrender.com', LOCAL = 'http://127.0.0.1:5092', WEB = process.env.WEB || 'http://localhost:8092';
const ROOT = process.env.ROOT || path.join(__dirname, '..', '..'); const ONLY = process.env.ONLY || '';
const SHOTS = path.join(__dirname, 'shots'); fs.mkdirSync(SHOTS, { recursive: true });
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'PASS ' : 'FAIL ') + m + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let b, login;
async function open(o) {
  o = o || {}; const ls = Object.assign({}, o.ls || {});
  const who = o.as || login;   // o.as: another made-up account on the test copy
  if (!o.out) { ls.mc_auth_token = who.token; ls.mc_user = JSON.stringify(who.user); }
  if (!o.tour) { ls.ah94_tour_done = '1'; ls.mc_orient_v2 = '1'; ls['mc_tour4_' + login.user.id] = '1'; }
  const ctx = await b.newContext({ viewport: { width: o.w || 1366, height: o.h || 768 }, colorScheme: o.dark ? 'dark' : 'light' });
  await ctx.route(API + '/**', async (r) => { const q = r.request(); try { const resp = await r.fetch({ url: q.url().replace(API, LOCAL) }); await r.fulfill({ response: resp }); } catch (e) { await r.abort(); } });
  await ctx.addInitScript((ls) => { if (!sessionStorage.getItem('s')) { localStorage.clear(); Object.keys(ls).forEach((k) => localStorage.setItem(k, ls[k])); sessionStorage.setItem('s', '1'); } }, ls);
  const page = await ctx.newPage(); page.errors = []; page.on('pageerror', (e) => page.errors.push(String(e)));
  await page.goto(WEB + '/'); await sleep(6000);
  if (!o.tour) await page.evaluate(() => { try { closeWhatsNew(); } catch (e) {} try { schKeyClose(); } catch (e) {} });
  return page;
}
const want = (n) => !ONLY || n.toLowerCase().indexOf(ONLY.toLowerCase()) >= 0;
// the contrast of two CSS colours (WCAG), with the background laid on white or navy as the page shows it
const CONTRAST = `(function(){ function rgb(c){ const m = c.match(/[\\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; }
  function lum(c){ const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); }
  function bg(el){ for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.a > 0.5) return c; } return document.documentElement.hasAttribute('data-theme') ? { r: 255, g: 255, b: 255 } : { r: 16, g: 22, b: 40 }; }
  window.__contrast = function(el){ const f = rgb(getComputedStyle(el).color), k = bg(el), a = lum(f), z = lum(k); return Math.round((Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05) * 10) / 10; }; })()`;
const WORK = (extra) => JSON.stringify({ cur: 'w1', works: [{ id: 'w1', way: 'scratch', at: Date.now() - 60000, stage: 'topic', v: Object.assign({ topic: 'Phone use in bed and sleep quality among nursing students', level: 'Undergraduate', work: 'Research proposal' }, extra || {}) }] });
(async () => {
  b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  login = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();

  if (want('dark')) {   // 1. dark theme: Research's pages and the writing pages can be read
    const page = await open({ ls: { mc_theme: 'dark', x99_rw1: WORK() } }); await page.evaluate(CONTRAST);
    const theme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    await page.evaluate(() => { rwOpen('work'); }); await sleep(800);
    await page.evaluate(() => { document.querySelector('#rwPage [data-rw="stage"][data-v="topic"]').click(); }); await sleep(800);
    await page.evaluate(() => { const t = document.querySelector('#rwPage textarea[data-k="topic"]'); t.value = t.value || 'Typed words'; });
    const rw = await page.evaluate(() => ({ label: __contrast(document.querySelector('#rwPage .x99-rw-lab')), typed: __contrast(document.querySelector('#rwPage .x99-rw-in')), title: __contrast(document.getElementById('rwTitle')) }));
    await page.screenshot({ path: path.join(SHOTS, 'dark-research-topic.png') });
    ok(theme === null && rw.label >= 4.5 && rw.typed >= 4.5, 'dark theme: the labels and typed words on Research\'s pages can be read', rw);
    await page.evaluate(() => { briefOpen('auto', { fresh: true }); }); await sleep(900);
    await page.evaluate(() => { BRIEF50.cur.topic = 'Phone use in bed'; BRIEF50.step = 'topic'; _b50Paint(); }); await sleep(500);
    const bf = await page.evaluate(() => { const i = document.querySelector('#b50Page textarea, #b50Page input.b50-in'); return { box: i ? __contrast(i) : 0, head: __contrast(document.querySelector('#b50Page .b50-h, #b50Page h2, #b50Page label')) }; });
    await page.screenshot({ path: path.join(SHOTS, 'dark-writing.png') });
    ok(bf.box >= 4.5 && bf.head >= 4.5, 'dark theme: the writing pages\' boxes and headings can be read', bf);
    ok(!page.errors.length, 'dark theme: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }

  if (want('kept')) {   // 2. Write the proposal, opened again, keeps what was answered; Research learns it too
    const page = await open({ ls: { x99_rw1: WORK() } });
    await page.evaluate(() => { rwOpen('write'); }); await sleep(800); await page.evaluate(() => { const h = document.querySelector('#rwPage [data-rw="how"][data-v="auto"]'); if (h) h.click(); }); await sleep(600);   /* since Dec 28 Research writing asks first: automatic or manual */
    await page.evaluate(() => { document.querySelector('#rwPage [data-rw="write"][data-v="proposal"]').click(); }); await sleep(1200);
    const first = await page.evaluate(() => { const c = BRIEF50.cur; _b75Place(c, 'A teaching hospital in a large city'); _p54P(c).population = 'Final-year nursing students'; _p54P(c).popSize = '420'; c.lang = c.lang || 'English'; BRIEF50.step = 'study'; _b50Keep(); _b50Paint(); return { id: c.id, step: BRIEF50.step }; });
    await page.evaluate(() => briefClose()); await sleep(700);
    const rwv = await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('x99_rw1')); return s.works[0].v; });
    ok(/teaching hospital/.test(rwv.setting || '') && /nursing/.test(rwv.population || ''), 'after Save and close, Research holds the setting and population answered in the writing pages', { setting: rwv.setting, population: rwv.population });
    await page.evaluate(() => { rwOpen('write'); }); await sleep(800); await page.evaluate(() => { const h = document.querySelector('#rwPage [data-rw="how"][data-v="auto"]'); if (h) h.click(); }); await sleep(600);   /* since Dec 28 Research writing asks first: automatic or manual */
    const miss = await page.evaluate(() => [...document.querySelectorAll('#rwPage [data-rw="goto"]')].map((x) => x.textContent).join(', '));
    ok(!/Research setting|Population/.test(miss), 'Research\'s Still missing no longer lists them', miss.slice(0, 160));
    await page.evaluate(() => { document.querySelector('#rwPage [data-rw="write"][data-v="proposal"]').click(); }); await sleep(1200);
    const again = await page.evaluate(() => { const c = BRIEF50.cur, p = _p54P(c); return { id: c.id, place: c.place, pop: p.population, size: p.popSize, step: BRIEF50.step, live: (document.getElementById('b50Live') || {}).textContent }; });
    await page.screenshot({ path: path.join(SHOTS, 'writing-opened-again.png') });
    ok(again.id === first.id && /teaching hospital/.test(again.place || '') && again.pop === 'Final-year nursing students' && again.size === '420', 'Write the proposal opened again carries on with the kept answers', again);
    ok(again.step === 'study', 'it opens on the page where it was left', again.step);
    ok(!page.errors.length, 'kept answers: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }

  if (want('place')) {  // 3. "It isn't about one place" is accepted; the writing goes on
    const page = await open({ ls: { x99_rw1: WORK() } });
    await page.evaluate(() => { rwOpen('write'); }); await sleep(800); await page.evaluate(() => { const h = document.querySelector('#rwPage [data-rw="how"][data-v="auto"]'); if (h) h.click(); }); await sleep(600);   /* since Dec 28 Research writing asks first: automatic or manual */
    await page.evaluate(() => { document.querySelector('#rwPage [data-rw="write"][data-v="proposal"]').click(); }); await sleep(1200);
    await page.evaluate(() => { BRIEF50.step = 'where75'; _b50Paint(); }); await sleep(400);
    await page.click('#b75NoPlace'); await sleep(600);
    await page.evaluate(() => { BRIEF50.step = 'study'; _b50Paint(); }); await sleep(500);
    const st = await page.evaluate(() => ({ setting: !!document.getElementById('p54-setting'), pop: !!document.getElementById('p54-population') }));
    await page.fill('#p54-population', 'Nurses in several hospitals');
    await page.click('#b50Next'); await sleep(900);
    const after = await page.evaluate(() => ({ step: BRIEF50.step, err: (document.getElementById('b50Err') || {}).hidden === false ? document.getElementById('b50Err').textContent : '' }));
    await page.screenshot({ path: path.join(SHOTS, 'no-place-goes-on.png') });
    ok(!st.setting && st.pop, 'after "It isn\'t about one place" the place isn\'t asked again', st);
    ok(after.step !== 'study' && !after.err, 'Next goes on without a place', after);
    ok(!page.errors.length, 'no place: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }

  if (want('place')) {  // 3b (11.6, points 14c and 14d): a place typed first, then "It isn't about one place": the answer wins and stays
    const page = await open({ ls: { x99_rw1: WORK({ setting: 'A teaching hospital in a large city' }) } });
    await page.evaluate(() => { rwOpen('write'); }); await sleep(800); await page.evaluate(() => { const h = document.querySelector('#rwPage [data-rw="how"][data-v="auto"]'); if (h) h.click(); }); await sleep(600);   /* since Dec 28 Research writing asks first: automatic or manual */
    await page.evaluate(() => { document.querySelector('#rwPage [data-rw="write"][data-v="proposal"]').click(); }); await sleep(1200);
    await page.evaluate(() => { BRIEF50.step = 'where75'; _b50Paint(); }); await sleep(400);
    await page.fill('#b75Where', 'Two district hospitals'); await page.click('#b75Next'); await sleep(600);
    await page.evaluate(() => { BRIEF50.step = 'where75'; _b50Paint(); }); await sleep(400);
    await page.click('#b75NoPlace'); await sleep(600);
    await page.evaluate(() => { BRIEF50.step = 'study'; _b50Paint(); }); await sleep(500);
    const c1 = await page.evaluate(() => ({ boxShown: !!document.getElementById('p54-setting'), setting: _p54P(BRIEF50.cur).setting, place: BRIEF50.cur.place, at: (document.querySelector('#b50Page .b75-at') || {}).textContent || '' }));
    ok(!c1.boxShown && !c1.setting && !c1.place && /one place/.test(c1.at), 'a place typed first gives way to "It isn\'t about one place"', c1);
    await page.fill('#p54-population', 'Nurses in several hospitals'); await page.evaluate(() => { _b50Read(); _b50Keep(); });
    await page.evaluate(() => briefClose()); await sleep(700);
    const rwv = await page.evaluate(() => JSON.parse(localStorage.getItem('x99_rw1')).works[0].v);
    ok(rwv.setting === 'Not limited to one place', 'after Save and close, Research says the study isn\'t limited to one place', rwv.setting);
    await page.evaluate(() => { rwOpen('write'); }); await sleep(800); await page.evaluate(() => { const h = document.querySelector('#rwPage [data-rw="how"][data-v="auto"]'); if (h) h.click(); }); await sleep(600);   /* since Dec 28 Research writing asks first: automatic or manual */
    await page.evaluate(() => { document.querySelector('#rwPage [data-rw="write"][data-v="proposal"]').click(); }); await sleep(1200);
    const c2 = await page.evaluate(() => { BRIEF50.step = 'study'; _b50Paint(); const c = BRIEF50.cur; return { noPlace: c.noPlace, place: c.place, setting: _p54P(c).setting, boxShown: !!document.getElementById('p54-setting') }; });
    await page.screenshot({ path: path.join(SHOTS, 'no-place-kept.png') });
    ok(c2.noPlace === true && !c2.place && !c2.setting && !c2.boxShown, 'opened again, the old place doesn\'t come back', c2);
    await page.evaluate(() => { BRIEF50.step = 'where75'; _b50Paint(); }); await sleep(400);
    await page.fill('#b75Where', 'One rural clinic'); await page.click('#b75Next'); await sleep(600);
    const c3 = await page.evaluate(() => ({ noPlace: BRIEF50.cur.noPlace, setting: _p54P(BRIEF50.cur).setting }));
    ok(c3.noPlace === false && /rural clinic/.test(c3.setting || ''), 'a place typed afterwards (Change) is taken', c3);
    ok(!page.errors.length, 'place typed first: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }

  if (want('step8')) {  // 4. the objectives page asks Ramz nothing until something is pressed
    const page = await open({ ls: { x99_rw1: WORK({ setting: 'A teaching hospital in a large city', population: 'Final-year nursing students' }) } });
    await page.evaluate(() => { window.__asked = []; const f = window.fetch; window.fetch = function (u) { window.__asked.push(String(u && u.url || u)); return f.apply(this, arguments); }; });
    await page.evaluate(() => { rwOpen('write'); }); await sleep(800); await page.evaluate(() => { const h = document.querySelector('#rwPage [data-rw="how"][data-v="auto"]'); if (h) h.click(); }); await sleep(600);   /* since Dec 28 Research writing asks first: automatic or manual */
    await page.evaluate(() => { document.querySelector('#rwPage [data-rw="write"][data-v="proposal"]').click(); }); await sleep(1200);
    await page.evaluate(() => { window.__asked.length = 0; BRIEF50.step = 'study'; _b50Paint(); }); await sleep(400);
    await page.click('#b50Next'); await sleep(2500);
    const r = await page.evaluate(() => ({ step: BRIEF50.step, asked: window.__asked.filter((u) => /\/api\//.test(u)), sum: [...document.querySelectorAll('#b50Page .p54-sum dd')].map((d) => d.textContent.trim()) }));
    await page.screenshot({ path: path.join(SHOTS, 'objectives-page.png') });
    ok(r.step === 'plan' && !r.asked.length, 'the objectives page opens without asking Ramz anything', r);
    ok(!r.sum.some((t) => /^\.?$/.test(t)), 'no lone full stop where nothing is suggested yet', r.sum);
    ok(!page.errors.length, 'step 8: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }

  if (want('tour')) {   // 5. the welcome tour shows once, not at every opening
    const page = await open({ tour: true });
    const shown = await page.evaluate(() => { const t = document.getElementById('x94Tour'); return !!t && !t.hidden; });
    if (shown) await page.click('#x94Skip'); await sleep(500);
    await page.reload(); await sleep(6500);
    const again = await page.evaluate(() => { const t = document.getElementById('x94Tour'); return !!t && !t.hidden; });
    ok(shown && !again, 'the welcome tour shows at the first opening and not again after Skip', { shown, again });
    ok(!page.errors.length, 'tour: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }

  if (want('arrange')) {  // 6. Arrange Home changes Home
    const page = await open();
    await page.evaluate(() => h70Open()); await sleep(900);
    const listed = await page.evaluate(() => ({ tools: [...document.querySelectorAll('#h70Tools .h70-row')].length, home: [...document.querySelectorAll('#x96Tools .x96-trow')].length }));
    ok(listed.tools >= listed.home && listed.home > 0, 'Arrange Home lists every tool Home can show', listed);
    // one switch at a time: each press draws the rows again
    const flip = (sel, re) => page.evaluate(([sel, re]) => { const r = [...document.querySelectorAll(sel + ' .h70-row')].find((x) => new RegExp(re).test(x.textContent)); if (r) r.querySelector('input[data-act="show"]').click(); return !!r; }, [sel, re]);
    const off = { tool: await flip('#h70Tools', 'Convert a file'), part: await flip('#h70Parts', 'Today') };
    await sleep(500); await page.evaluate(() => h70Close()); await sleep(800);
    const home = await page.evaluate(() => { const vis = (e) => !!e && e.getBoundingClientRect().height > 0 && getComputedStyle(e).display !== 'none'; return { convert: [...document.querySelectorAll('#x96Tools .x96-trow')].some((x) => /Convert a file/.test(x.textContent)), today: vis(document.getElementById('todayCard')) }; });
    await page.screenshot({ path: path.join(SHOTS, 'arranged-home.png') });
    ok(off.tool && off.part && !home.convert && !home.today, 'switching off Convert a file and Today\'s study takes them off Home', { off, home });
    await page.evaluate(() => { h70Open(); }); await sleep(600); await page.evaluate(() => { h70Reset(); h70Close(); }); await sleep(700);
    const back = await page.evaluate(() => ({ convert: [...document.querySelectorAll('#x96Tools .x96-trow')].some((x) => /Convert a file/.test(x.textContent)), today: document.getElementById('todayCard').getBoundingClientRect().height > 0 }));
    ok(back.convert && back.today, 'Put Home back as it was brings them back', back);
    ok(!page.errors.length, 'arrange: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }

  if (want('account')) {  // 7. Back from a row of Your account returns to Your account
    const page = await open();
    await page.evaluate(() => { switchTab('ai'); }); await sleep(800);
    await page.evaluate(() => { toggleProfile(); }); await sleep(900);
    await page.evaluate(() => { [...document.querySelectorAll('#screen-you button')].find((x) => /Account settings/.test(x.textContent)).click(); }); await sleep(1300);
    const opened = await page.evaluate(() => currentTab);
    // Account settings' own Back (the first button on its page)
    await page.evaluate(() => { const pg = document.getElementById('accountSettingsBackdrop'); const bk = [...pg.querySelectorAll('button')].find((x) => x.getBoundingClientRect().height > 0); bk.click(); }); await sleep(1000);
    const back = await page.evaluate(() => ({ tab: currentTab, tool: document.getElementById('screen-ai').dataset.tool }));
    ok(opened === 'you' && back.tab === 'you', 'Account settings opens from Your account and its Back returns there, not to Ramz', { opened, back });
    ok(!page.errors.length, 'account: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }

  if (want('account')) for (const [w, h] of [[1366, 768], [820, 992], [500, 900]]) {  // 7b (11.6, point 18b): the pages that went Home on Back
    const page = await open({ w, h });
    const back = () => page.evaluate(() => { const c = [...document.querySelectorAll('button')].filter((x) => x.getClientRects().length && /^(Back|Close)/.test(x.getAttribute('aria-label') || '') && x.getBoundingClientRect().top < 140); c[c.length - 1].click(); });
    const row = (re) => page.evaluate((re) => { [...document.querySelectorAll('#screen-you button, #screen-you [onclick]')].find((x) => new RegExp(re).test(x.textContent.trim())).click(); }, re);
    await page.evaluate(() => switchTab('tools')); await sleep(600); await page.evaluate(() => switchTab('you')); await sleep(900);
    await row('^Manage'); await sleep(1000); const m1 = await page.evaluate(() => currentTab); await back(); await sleep(1000); const m2 = await page.evaluate(() => currentTab);
    ok(m1 === 'pricing' && m2 === 'you', 'Manage, then Back, returns to Your account (' + w + ' wide)', [m1, m2]);
    await row('^Guides'); await sleep(1200);
    await page.evaluate(() => { [...document.querySelectorAll('button,a,[role=button]')].find((x) => x.getClientRects().length && /Points and plans/.test(x.textContent)).click(); }); await sleep(1000);
    await page.evaluate(() => { [...document.querySelectorAll('button,a')].find((x) => x.getClientRects().length && /See the plans/.test(x.textContent)).click(); }); await sleep(1000);
    const g1 = await page.evaluate(() => currentTab); await back(); await sleep(1000); const g2 = await page.evaluate(() => currentTab);
    ok(g1 === 'pricing' && g2 === 'guides', 'Guides, Points and plans, See the plans, then Back, returns to Guides (' + w + ' wide)', [g1, g2]);
    await page.evaluate(() => switchTab('you')); await sleep(900); await row('^Kept on this device'); await sleep(1200);
    await page.evaluate(() => { [...document.querySelectorAll('#screen-kept button')].filter((x) => x.getClientRects().length && /^Open/.test(x.textContent.trim()))[1].click(); }); await sleep(1200);
    const k1 = await page.evaluate(() => currentTab); await back(); await sleep(1000); const k2 = await page.evaluate(() => currentTab);
    ok(k1 === 'activity' && k2 === 'kept', 'Kept on this device, Open, then Back, returns to Kept on this device (' + w + ' wide)', [k1, k2]);
    ok(!page.errors.length, 'Back from account pages: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }

  if (want('notif')) for (const [w, h] of [[1366, 768], [820, 992]]) {  // 9b (11.6, point 75): Notifications from a scrolled page keeps the side list
    const page = await open({ w, h });
    for (const tab of ['home', 'tools']) {
      await page.evaluate((t) => switchTab(t), tab); await sleep(900);
      await page.mouse.move(w - 200, 500); for (let i = 0; i < 8; i++) { await page.mouse.wheel(0, 400); await sleep(120); } await sleep(600);
      const y0 = await page.evaluate(() => scrollY);
      await page.evaluate(() => document.getElementById('bellBtn').click()); await sleep(1200);
      const r = await page.evaluate(() => { const p = document.querySelector('nav.d70-panel'); const rows = p ? [...p.querySelectorAll('button.d70-row')].filter((x) => x.getClientRects().length) : []; const first = rows[0]; if (!first) return { rows: 0 }; const q = first.getBoundingClientRect(), hit = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return { rows: rows.length, first: first.textContent.trim().slice(0, 20), top: Math.round(q.top), pressable: first === hit || first.contains(hit), panelTop: Math.round(p.getBoundingClientRect().top) }; });
      await page.screenshot({ path: path.join(SHOTS, 'notif-scrolled-' + tab + '-' + w + '.png') });
      ok(r.rows && r.top >= 0 && r.pressable && r.panelTop >= 0, 'Notifications from ' + tab + ' scrolled down: the side list stays in the window and can be pressed (' + w + ' wide)', r);
      await page.evaluate(() => closeNotifications()); await sleep(700);
      const y1 = await page.evaluate(() => scrollY);
      ok(y0 > 100 && Math.abs(y1 - y0) < 4, 'closing Notifications goes back to the same place on ' + tab + ' (' + w + ' wide)', [y0, y1]);
    }
    ok(!page.errors.length, 'Notifications scrolled: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }

  if (want('smudge')) for (const [w, h, dark] of [[500, 900, false], [500, 900, true], [1366, 768, false], [1366, 768, true]]) {  // 9c (11.6, points 24 and 25): no coloured patches behind the words
    const page = await open({ w, h, dark, ls: dark ? { mc_theme: 'dark' } : {} });
    for (const tab of ['pdftools', 'tools', 'guides', 'activity']) {
      await page.evaluate((t) => switchTab(t), tab); await sleep(1300);
      const png = (await page.screenshot()).toString('base64');
      const r = await page.evaluate(async (png) => {
        const img = new Image(); img.src = 'data:image/png;base64,' + png; await img.decode();
        const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0);
        const k = img.width / innerWidth; let worst = 0, at = null, n = 0;
        for (let y = 90; y < innerHeight - 10; y += 23) for (let i = 4; i < innerWidth - 4; i += 23) {
          const e = document.elementFromPoint(i, y); if (!e) continue;
          // only the page's own background: no card, row, button, picture or words there
          if (e.closest('button, a, input, textarea, img, svg, canvas, video, nav, header, .card, [class*=card], [class*=row], [class*=list], li, table, [class*=tile], [class*=chip]')) continue;
          if (e.textContent.trim() && e.children.length === 0) continue;
          const d = x.getImageData(Math.round(i * k), Math.round(y * k), 1, 1).data, s = Math.max(d[0], d[1], d[2]) - Math.min(d[0], d[1], d[2]); n++;
          if (s > worst) { worst = s; at = [i, y, d[0], d[1], d[2]]; }
        }
        return { worst, at, n };
      }, png);
      ok(r.n > 10 && r.worst <= 45, 'no strong colour behind the words on ' + tab + ' (' + w + ' wide, ' + (dark ? 'dark' : 'light') + ')', r);
    }
    ok(!page.errors.length, 'colour behind words: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }

  if (want('scan')) for (const [w, h] of [[1366, 768], [820, 1180], [1180, 820]]) {   // 8. Scan with the side list open: its own Back and Settings can be pressed
    const page = await open({ w, h });
    await page.evaluate(() => openScan()); await sleep(2500);
    const r = await page.evaluate(() => ['Back from Scan', 'Settings'].map((n) => { const e = document.querySelector('#screen-scan [aria-label="' + n + '"]'); if (!e) return [n, 'none']; const q = e.getBoundingClientRect(), h = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return [n, e === h || e.contains(h)]; }));
    await page.screenshot({ path: path.join(SHOTS, 'scan-' + w + '.png') });
    ok(r.every((x) => x[1] === true), 'Scan\'s own Back and Settings are on top and can be pressed (' + w + ' wide)', r);
    ok(!page.errors.length, 'scan: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }

  if (want('new')) for (const [w, h] of [[1366, 768], [820, 1180]]) {    // 9. New pressed while Notifications is open shows in front
    const page = await open({ w, h });
    await page.evaluate(() => toggleNotifications()); await sleep(800);
    const at = await page.evaluate(() => { const e = [...document.querySelectorAll('#drawer70 .d70-row')].find((x) => /^\s*New\s*$/.test(x.textContent)); const q = e.getBoundingClientRect(); return [q.left + 20, q.top + q.height / 2]; });
    await page.mouse.click(at[0], at[1]); await sleep(900);
    // 11.6: New is a page of its own (point 26); it must still come in front of Notifications
    const r = await page.evaluate(() => { const p = document.getElementById('screen-new'), row = p && p.querySelector('.np-row'), q = row && row.getBoundingClientRect(), h = q && document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return { open: !!(p && p.classList.contains('active')), front: !!(row && row.contains(h)), notif: document.documentElement.classList.contains('notif-open') }; });
    await page.screenshot({ path: path.join(SHOTS, 'new-after-notifications-' + w + '.png') });
    ok(r.open && r.front, 'New opened from Notifications shows in front, not behind (' + w + ' wide)', r);
    ok(!page.errors.length, 'new: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }

  if (want('new')) for (const [w, h] of [[1366, 768], [820, 992], [500, 900], [414, 848]]) {  // 9d (11.6, point 26): New is a full page with a title and Back
    const page = await open({ w, h });
    await page.evaluate(() => switchTab('tools')); await sleep(700);
    await page.evaluate(() => toggleNewPop()); await sleep(1000);
    const r = await page.evaluate(() => { const s = document.getElementById('screen-new'); if (!s || !s.classList.contains('active')) return { page: false }; const rows = [...s.querySelectorAll('.np-row')].filter((x) => x.getClientRects().length); const last = rows[rows.length - 1].getBoundingClientRect(); const pop = document.getElementById('newPop'); return { page: true, title: (s.querySelector('h1') || {}).textContent, rows: rows.length, lastBottom: Math.round(last.bottom + scrollY), pageH: document.documentElement.scrollHeight, popShown: !!(pop && !pop.hidden && pop.getClientRects().length), ownScroll: [...s.querySelectorAll('*')].some((x) => x.scrollHeight > x.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(x).overflowY)), back: !!s.querySelector('[aria-label="Back"]') }; });
    await page.screenshot({ path: path.join(SHOTS, 'new-page-' + w + '.png') });
    ok(r.page && r.title === 'New' && r.rows >= 6 && !r.popShown && !r.ownScroll && r.back && r.lastBottom <= r.pageH, 'New opens as a full page with its title, Back and every row, no small window (' + w + ' wide)', r);
    await page.evaluate(() => { [...document.querySelectorAll('#screen-new .np-row')].find((x) => /Word document/.test(x.textContent)).click(); }); await sleep(1500);
    const opened = await page.evaluate(() => !!document.querySelector('#wordEd:not([hidden]), .word-ed, #screen-ai.active') || document.querySelector('.screen.active').id);
    ok(opened && opened !== 'screen-new', 'New\'s Word document row still opens the Word page (' + w + ' wide)', opened);
    await page.reload(); await sleep(5000); await page.evaluate(() => { try { closeWhatsNew(); } catch (e) {} switchTab('tools'); }); await sleep(600);
    await page.evaluate(() => toggleNewPop()); await sleep(900);
    await page.evaluate(() => document.querySelector('#screen-new [aria-label="Back"]').click()); await sleep(900);
    const back = await page.evaluate(() => currentTab);
    ok(back === 'tools', 'Back from New returns to the page before (' + w + ' wide)', back);
    ok(!page.errors.length, 'New page: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }

  if (want('homeside')) for (const [w, h] of [[1366, 768], [1920, 992]]) {  // 9e (11.6): Home uses the right side when Today's study is off
    const page = await open({ w, h });
    const m = () => page.evaluate(() => { const s = document.getElementById('screen-home'), side = s.querySelector(':scope > .x96-side'), g = s.querySelector('.x89-tiles') || s.firstElementChild; return { tiles: Math.round(g.getBoundingClientRect().width), side: side ? Math.round(side.getBoundingClientRect().width) : 0, sideH: side ? Math.round(side.getBoundingClientRect().height) : 0, room: Math.round(s.getBoundingClientRect().width) }; });
    await page.evaluate(() => switchTab('home')); await sleep(1500); const on = await m();
    await page.evaluate(() => { const t = _h70Get(); t.off.today = true; localStorage.setItem(_h70Key(), JSON.stringify(t)); H70.st = null; switchTab('tools'); switchTab('home'); }); await sleep(2200); const off = await m();
    await page.screenshot({ path: path.join(SHOTS, 'home-today-off-' + w + '.png') });
    ok(on.side > 250 && on.sideH > 50, 'with Today\'s study on, it stands on the right (' + w + ' wide)', on);
    ok(off.tiles > on.tiles + 200 && off.tiles >= Math.min(980, off.room - 80), 'with Today\'s study off, the rest of Home takes the room on the right (' + w + ' wide)', { on, off });
    ok(!page.errors.length, 'Home side: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }

  if (want('researchrow')) for (const [w, h] of [[1366, 768], [414, 848]]) {  // 9f (11.7, point 43): Research stands in the Research group, like the other tools
    const page = await open({ w, h });
    await page.evaluate(() => switchTab('tools')); await sleep(2500);
    const r = await page.evaluate(() => { const row = document.getElementById('x99RwTool'), book = document.getElementById('x90HoRow'); if (!row) return { row: false }; const ic = row.querySelector('.x96-tgi svg'); return { row: true, sameGroup: !!(book && row.closest('.home-list') === book.closest('.home-list')), icon: !!(ic && ic.getBoundingClientRect().width > 10), line: !!(row.querySelector('.hr-txt small') || {}).textContent, open: !!row.querySelector('.x96-open') }; });
    ok(r.row && r.sameGroup && r.icon && r.line && r.open, 'Tools: Research stands in the Research group with its icon, line and Open (' + w + ' wide)', r);
    await page.click('#x99RwTool'); await sleep(1500);
    const at = await page.evaluate(() => (document.querySelector('.screen.active') || {}).id || '');
    ok(/rw|research/.test(at), 'Tools: Research opens the Research page (' + w + ' wide)', at);
    ok(!page.errors.length, 'Research row: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }

  if (want('help')) for (const [w, h] of [[1366, 768], [414, 848]]) {  // 9g (11.7, point 36): Help & Support shows the address, with Copy
    const page = await open({ w, h });
    await page.evaluate(() => { window.__went = ''; switchTab('you'); }); await sleep(900);
    await page.evaluate(() => document.getElementById('supportMenuItem').click()); await sleep(900);
    const r = await page.evaluate(() => { const b = document.getElementById('x100Help'); return { shown: !!(b && getComputedStyle(b).display !== 'none'), text: b ? b.innerText : '', away: location.href.indexOf('mailto') === 0 }; });
    ok(r.shown && /@/.test(r.text) && /Copy address/.test(r.text) && /Write an email/.test(r.text) && !r.away, 'Help & Support shows the address with Copy and Write an email (' + w + ' wide)', r);
    ok(!page.errors.length, 'Help & Support: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }

  if (want('mistakes')) {  // 9h (11.7, point 29): Your mistakes with none kept doesn't open a bare full screen
    const page = await open({ w: 1366, h: 768 });
    await page.evaluate(() => switchTab('home')); await sleep(800);
    await page.evaluate(() => studyMistakes()); await sleep(1800);
    const r = await page.evaluate(() => ({ player: !document.getElementById('studySession').hidden, bar: (document.getElementById('stBar') || {}).style ? document.getElementById('stBar').style.width : '' }));
    ok(!r.player, 'Your mistakes with none kept stays on the page and says so', r);
    ok(!page.errors.length, 'Your mistakes: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }

  if (want('library')) for (const [w, h] of [[1366, 768], [414, 848]]) {  // 9i (11.7, point 40): an empty Saved papers says so and offers Find papers
    const page = await open({ w, h });
    await page.evaluate(() => openLibrary()); await sleep(1200);
    const r = await page.evaluate(() => { const b = document.getElementById('x100LbNone'); return { shown: !!(b && !b.hidden && b.offsetHeight), txt: b ? b.innerText : '' }; });
    ok(r.shown && /Find papers/.test(r.txt), 'Empty Saved papers says so and offers Find papers (' + w + ' wide)', r);
    if (r.shown) { await page.evaluate(() => document.getElementById('x100LbFind').click()); await sleep(1200); }
    const on = await page.evaluate(() => { const s = document.getElementById('screen-research'); return !!(s && getComputedStyle(s).display !== 'none' && s.offsetHeight); });
    ok(on, 'Find papers opens Research (' + w + ' wide)');
    ok(!page.errors.length, 'Library: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }

  if (want('sidepress')) {  // 9j (11.7, point 30): with a page over the window, the first press on the side list or top bar works
    const page = await open({ w: 1366, h: 768 });
    for (const js of ['openSearch()', 'openExamDates()', 'openChats()', 'openResearchWords()']) {
      await page.evaluate(() => switchTab('home')); await sleep(600);
      await page.evaluate(js); await sleep(1000);
      const p = await page.evaluate(() => { const r = [...document.querySelectorAll('#drawer70 button')].find(x => /^\s*Tools\s*$/.test(x.textContent) && x.offsetHeight); const b = r.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; });
      await page.mouse.click(p[0], p[1]); await sleep(1200);
      const r = await page.evaluate(() => ({ layers: [...document.querySelectorAll('.modal-backdrop')].filter(b => getComputedStyle(b).display !== 'none').map(b => b.id).concat([...document.querySelectorAll('dialog')].filter(d => d.open).map(d => d.id)), tools: (() => { const s = document.getElementById('screen-tools'); return !!(s && getComputedStyle(s).display !== 'none' && s.offsetHeight); })() }));
      ok(r.tools && !r.layers.length, 'One press on Tools in the side list works over ' + js, r);
    }
    await page.evaluate(() => openSearch()); await sleep(900);
    const q = await page.evaluate(() => { const b = document.getElementById('bellBtn').getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; });
    await page.mouse.click(q[0], q[1]); await sleep(1200);
    const n = await page.evaluate(() => ({ search: getComputedStyle(document.getElementById('searchBackdrop')).display !== 'none', notif: [...document.querySelectorAll('[id*=otif]')].some(e => e.offsetHeight > 100 && getComputedStyle(e).display !== 'none') }));
    ok(!n.search && n.notif, 'One press on the bell works over Search', n);
    ok(!page.errors.length, 'Side list over pages: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }

  if (want('kept')) for (const [w, h] of [[1366, 768], [414, 848]]) {  // 9k (11.7, point 31): kept writing shows in Your files > Research and in Kept on this device
    const page = await open({ w, h });
    await page.evaluate(() => { const s = _b50Load(); s.d.unshift(Object.assign(_b50New('auto'), { topic: 'Peer tutoring and reading', step: 'level' })); _b50Save(s); switchTab('activity'); }); await sleep(800);
    await page.evaluate(() => { const c = document.querySelector('#actFilters .chip[data-f="research"]'); c && c.click(); }); await sleep(1200);
    const a = await page.evaluate(() => { const b = document.getElementById('x100Drafts'); return { shown: !!(b && b.offsetHeight), txt: b ? b.innerText : '', empty: [...document.querySelectorAll('#activityList .act-empty')].some((e) => e.offsetHeight) }; });
    ok(a.shown && /Peer tutoring/.test(a.txt) && !a.empty, 'Your files > Research lists kept writing (' + w + ' wide)', a);
    if (a.shown) { await page.evaluate(() => document.querySelector('[data-x100draft]').click()); await sleep(1000); }
    const b = await page.evaluate(() => ({ open: !document.getElementById('brief50').hidden, step: BRIEF50.step }));
    ok(b.open && b.step === 'level', 'Carry on opens the writing where it was left (' + w + ' wide)', b);
    await page.evaluate(() => { try { briefClose(false); } catch (e) {} k70Open(); }); await sleep(2500);
    const c = await page.evaluate(() => { const r = document.querySelector('#keptPage .k70-row[data-k="chats"] small'); return r ? r.textContent : ''; });
    ok(/writing kept/.test(c), 'Kept on this device counts kept writing (' + w + ' wide)', c);
    ok(!page.errors.length, 'Kept writing: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }

  if (want('strip')) {  // 9l (11.7, point 28): pages opened inside the PDF editor fill the screen, with no empty strip where the side list was
    const page = await open({ w: 1366, h: 768 });
    const b64 = 'JVBERi0xLjQKMSAwIG9iago8PCAvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFIgPj4KZW5kb2JqCjIgMCBvYmoKPDwgL1R5cGUgL1BhZ2VzIC9LaWRzIFszIDAgUl0gL0NvdW50IDEgPj4KZW5kb2JqCjMgMCBvYmoKPDwgL1R5cGUgL1BhZ2UgL1BhcmVudCAyIDAgUiAvTWVkaWFCb3ggWzAgMCA1OTUgODQyXSAvQ29udGVudHMgNCAwIFIgL1Jlc291cmNlcyA8PCAvRm9udCA8PCAvRjEgNSAwIFIgPj4gPj4gPj4KZW5kb2JqCjQgMCBvYmoKPDwgL0xlbmd0aCA0MiA+PgpzdHJlYW0KQlQgL0YxIDI0IFRmIDcyIDc2MCBUZCAoU2FtcGxlIHBhZ2UpIFRqIEVUCmVuZHN0cmVhbQplbmRvYmoKNSAwIG9iago8PCAvVHlwZSAvRm9udCAvU3VidHlwZSAvVHlwZTEgL0Jhc2VGb250IC9IZWx2ZXRpY2EgPj4KZW5kb2JqCnhyZWYKMCA2CjAwMDAwMDAwMDAgNjU1MzUgZiAKMDAwMDAwMDAwOSAwMDAwMCBuIAowMDAwMDAwMDU4IDAwMDAwIG4gCjAwMDAwMDAxMTUgMDAwMDAgbiAKMDAwMDAwMDI0MSAwMDAwMCBuIAowMDAwMDAwMzMzIDAwMDAwIG4gCnRyYWlsZXIKPDwgL1NpemUgNiAvUm9vdCAxIDAgUiA+PgpzdGFydHhyZWYKNDAzCiUlRU9GCg==';   // a one-page PDF made for this check
    await page.evaluate(async (b64) => { const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)); await peOpen(new File([bin], 'sample.pdf', { type: 'application/pdf' })); }, b64); await sleep(3500);
    for (const [n, js] of [['Guide', 'peGuideOpen()'], ['More for this PDF', 'peOpenMore()']]) {
      await page.evaluate(js); await sleep(900);
      const r = await page.evaluate(() => { const b = [...document.querySelectorAll('.modal-backdrop')].find((x) => getComputedStyle(x).display !== 'none'); const q = b && b.querySelector('.modal-sheet').getBoundingClientRect(); return q ? { left: Math.round(q.left), width: Math.round(q.width) } : null; });
      ok(r && r.left === 0 && r.width === 1366, 'PDF editor: ' + n + ' fills the screen', r);
      await page.evaluate(() => { try { peGuideClose(); } catch (e) {} try { peMoreClose(); } catch (e) {} }); await sleep(400);
    }
    await page.evaluate(() => { try { peClose(); } catch (e) {} switchTab('home'); }); await sleep(600);
    await page.evaluate('openSearch()'); await sleep(900);
    const s = await page.evaluate(() => Math.round(document.querySelector('#searchBackdrop .modal-sheet').getBoundingClientRect().left));
    ok(s > 200, 'Search still sits beside the side list', s);
    ok(!page.errors.length, 'PDF editor pages: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }

  if (want('locks')) {  // 9m (11.7, point 27): on Free, tools that come with Half year or Year show one thin lock; on a plan, none
    const free = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'free.test@example.com', password: 'violet-river-42' }) })).json();
    for (const [as, want, label] of [[free, true, 'Free'], [null, false, 'Scholar']]) {
      const page = await open({ w: 390, h: 844, as: as || undefined, ls: as ? { ['mc_tour4_' + as.user.id]: '1' } : {} });
      await page.evaluate(() => switchTab('tools')); await sleep(1800);
      const r = await page.evaluate(() => { const l = [...document.querySelectorAll('#screen-tools .x96-tl')].filter((x) => x.querySelector('.x100-lock')).map((x) => x.querySelector('strong').firstChild.textContent.trim()); const big = [...document.querySelectorAll('#screen-tools .x100-lock svg')].some((s) => s.getBoundingClientRect().width > 18); return { l, big }; });
      if (want) ok(['Research path', 'Interviews', 'Analyse my data', 'Sample size'].every((n) => r.l.includes(n)) && !r.l.includes('Research') && !r.l.includes('Survey links') && !r.big, 'Free: a thin lock on each locked row in Tools, and none on open ones', r);
      else ok(!r.l.length, 'Scholar: no locks in Tools', r);
      ok(!page.errors.length, label + ' locks: no script errors', page.errors.slice(0, 3)); await page.context().close();
    }
  }

  if (want('blend')) for (const dark of [false, true]) {  // 9n (11.7, colour and font blend): one title font, and every word can be read
    const page = await open({ w: 390, h: 844, dark });
    if (dark) { await page.evaluate(() => { try { setThemePick('dark'); } catch (e) {} }); await sleep(600); }
    const fams = new Set(), bad = {};
    for (const [n, js, sel] of [['tools', "switchTab('tools')", '#screen-tools .s70-title'], ['convert', "switchTab('convert')", '#screen-convert .mini-title'], ['search', 'openSearch()', '#searchBackdrop .modal-title'], ['pricing', "switchTab('pricing')", null], ['you', "switchTab('you')", null]]) {
      await page.evaluate(() => { document.querySelectorAll('.modal-backdrop').forEach((b) => { if (getComputedStyle(b).display !== 'none') { const c = b.querySelector('.modal-close'); c ? c.click() : b.style.display = 'none'; } }); switchTab('home'); }); await sleep(300);
      await page.evaluate(js); await sleep(1000);
      if (sel) fams.add(await page.evaluate((sel) => { const e = document.querySelector(sel); return e ? getComputedStyle(e).fontFamily.split(',')[0] + ' ' + getComputedStyle(e).fontSize : 'none'; }, sel));
      const low = await page.evaluate(() => {
        const rgb = (c) => { const m = c.match(/[\d.]+/g); if (!m) return null; const v = m.map(Number); if (/^color\(srgb/.test(c)) { v[0] *= 255; v[1] *= 255; v[2] *= 255; } return v; };
        const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
        const bg = (e) => { const st = []; for (let n = e; n; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c && (c[3] === undefined || c[3] > 0)) { st.push(c); if (c[3] === undefined || c[3] >= .99) break; } } let out = document.documentElement.getAttribute('data-theme') === 'light' ? [255, 255, 255] : [24, 35, 58]; for (const c of st.reverse()) { const a = c[3] === undefined ? 1 : c[3]; out = out.map((v, i) => v * (1 - a) + c[i] * a); } return out; };
        const out = [];
        for (const e of document.querySelectorAll('body *')) { if (![...e.childNodes].some((t) => t.nodeType === 3 && t.textContent.trim().length > 1)) continue; const r = e.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity < .5 || e.closest('[aria-hidden=true], .x89-tile, #x90HoCard')) continue; const L1 = lum(rgb(cs.color)), L2 = lum(bg(e)); const q = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05); const big = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.6 && +cs.fontWeight >= 700); if (q < (big ? 3 : 4.5)) out.push(e.textContent.trim().slice(0, 24) + ' ' + q.toFixed(2)); }
        return out.slice(0, 5);
      });
      if (low.length) bad[n] = low;
    }
    ok(fams.size === 1, (dark ? 'dark' : 'light') + ': page titles share one font and size', [...fams]);
    ok(!Object.keys(bad).length, (dark ? 'dark' : 'light') + ': every word on five pages can be read (4.5 to 1, 3 to 1 for big letters)', bad);
    ok(!page.errors.length, 'blend: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }

  if (want('ramzback')) for (const [w, h] of [[390, 844], [1366, 768]]) {  // 9o (11.7): leaving Ramz by Back puts the page it opened over where it was, on a slow computer too
    const page = await open({ w, h });
    const cdp = await page.context().newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
    await page.evaluate(() => switchTab('tools')); await sleep(900);
    await page.evaluate(() => window.scrollTo(0, 500)); await sleep(500);
    const before = await page.evaluate(() => Math.round(window.scrollY));
    await page.evaluate(() => switchTab('ramzai')); await sleep(1500);
    await page.goBack().catch(() => {}); await sleep(2000);
    const r = await page.evaluate(() => ({ tab: currentTab, y: Math.round(window.scrollY) }));
    ok(before > 300 && r.tab === 'tools' && Math.abs(r.y - before) < 10, 'Back from Ramz keeps the place on Tools (' + w + ' wide)', { before, r });
    ok(!page.errors.length, 'Back from Ramz: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }

  if (want('more')) {   // 10. Ramz's More shows its menu on the screen
    for (const [w, h] of [[1366, 768], [820, 1180], [500, 900], [414, 848]]) {
      const page = await open({ w, h });
      await page.evaluate(() => { switchTab('ai'); }); await sleep(900);
      await page.evaluate(() => aiMore(true)); await sleep(700);
      const r = await page.evaluate(() => { const p = document.getElementById('aiMorePop'), q = p.getBoundingClientRect(), row = [...p.querySelectorAll('.np-row')].find((x) => !x.hidden); const rq = row && row.getBoundingClientRect(); const h = rq && document.elementFromPoint(rq.left + rq.width / 2, rq.top + rq.height / 2); const rows = [...p.querySelectorAll('.np-row')].filter((x) => !x.hidden && x.getBoundingClientRect().height > 0); const used = rows.reduce((a, x) => a + x.getBoundingClientRect().height, 0); return { left: Math.round(q.left), right: Math.round(q.right), top: Math.round(q.top), bottom: Math.round(q.bottom), vw: innerWidth, vh: innerHeight, front: !!(row && row.contains(h)), rows: rows.length, empty: Math.round(q.height - used) }; });
      await page.screenshot({ path: path.join(SHOTS, 'ramz-more-' + w + '.png') });
      ok(r.left >= 0 && r.right <= r.vw && r.top >= 0 && r.top < r.vh - 80 && r.front && r.rows >= 2 && r.empty < 160, 'Ramz\'s More shows its menu on the screen (' + w + ' wide)', r);
      ok(!page.errors.length, 'more: no script errors', page.errors.slice(0, 3)); await page.context().close();
    }
  }

  if (want('terms')) {  // 11. Terms say what is sold; both links on Create an account open
    const legal = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8') && fs.readdirSync(ROOT).filter((f) => /^p-legal\.[0-9a-f]{10}\.js$/.test(f));
    const app = fs.readdirSync(ROOT).filter((f) => /^app-8\.7\.[0-9a-f]{10}\.js$/.test(f))[0];
    const used = (fs.readFileSync(path.join(ROOT, app), 'utf8').match(/p-legal\.[0-9a-f]{10}\.js/) || [''])[0];
    const texts = [['terms.html', fs.readFileSync(path.join(ROOT, 'terms.html'), 'utf8')], [used, used ? fs.readFileSync(path.join(ROOT, used), 'utf8') : '']];
    texts.forEach(([n, t]) => {
      const bad = ['310 points', '780', 'Month pass (50 points)', 'at most 60 points', '3 points once', 'two full research works', '500 (five)'].filter((x) => t.indexOf(x) >= 0);
      const good = ['Month pass (24 points)', '73 points', '146', 'at most 150 points', '2 points each month'].filter((x) => t.indexOf(x) < 0);
      ok(t && !bad.length && !good.length, 'Terms (' + n + ') give the points that are sold', { bad, missing: good });
    });
    ok(legal.length === 1 && legal[0] === used, 'one legal file, the one the app loads', { legal, used });
    const page = await open({ out: true });
    await page.evaluate(() => { try { showAuthMode ? showAuthMode('signup') : null; } catch (e) {} const t = document.getElementById('authTerms'); if (t) t.hidden = false; });
    for (const [n, id] of [['Terms', 'termsBackdrop'], ['Privacy Policy', 'privacyBackdrop']]) {
      await page.evaluate((n) => { [...document.querySelectorAll('#authTerms a')].find((a) => a.textContent.trim() === n).click(); }, n); await sleep(2500);
      const r = await page.evaluate((id) => { const e = document.getElementById(id); if (!e) return { none: true }; const q = e.getBoundingClientRect(); return { w: Math.round(q.width), h: Math.round(q.height), shown: q.height > 100 && getComputedStyle(e).display !== 'none' }; }, id);
      await page.screenshot({ path: path.join(SHOTS, 'signup-' + id + '.png') });
      ok(r.shown, 'on Create an account, ' + n + ' opens', r);
      await page.evaluate(() => { try { closeTerms(); } catch (e) {} try { closePrivacyPolicy(); } catch (e) {} }); await sleep(400);
    }
    ok(!page.errors.length, 'terms: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
