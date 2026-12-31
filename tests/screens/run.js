// Screen checks (9.2, 9.3). See README.md. Prints PASS/FAIL lines and ALL PASS.
// Never weaken a check to make it pass: fix the app (AGENTS.md).
const path = require('path');
const fs = require('fs');
const { open } = require('./harness');
const SHOTS = path.join(__dirname, 'shots');
fs.mkdirSync(SHOTS, { recursive: true });
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; };
const quiet = (errors) => errors.filter((e) => !/Failed to load resource|google|gvt1|favicon/i.test(e));

const PROJECT = (days) => new Promise((res) => {
  const r = indexedDB.open('academic-home-projects', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('projects', { keyPath: 'id' }); r.result.createObjectStore('files', { keyPath: 'id' }); };
  r.onsuccess = () => {
    const due = new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);
    const t = r.result.transaction('projects', 'readwrite');
    t.objectStore('projects').put({ id: 'p1', name: 'Final-year project', course: 'EDU 400', due, goal: 8000, draft: '', notes: '', todos: [], files: [], created: Date.now(),
      research: [{ at: Date.now(), question: 'Peer tutoring', refs: [
        { title: 'Peer tutoring and reading', authors: 'Mensah, K., & Owusu, A.', year: '2021', cite: '(Mensah & Owusu, 2021)', ref: 'Mensah, K., & Owusu, A. (2021). Peer tutoring and reading. Journal of Reading, 12(2), 1-10.' },
        { title: 'Reading in primary schools', authors: 'Boateng, E., Asare, Y., & Lamptey, F.', year: '2019', ref: 'Boateng, E., Asare, Y., & Lamptey, F. (2019). Reading in primary schools. Education Review, 4, 20-31.' }] }] });
    t.oncomplete = () => { r.result.close(); res(); };
  };
});
const START = () => { try { tour47End(); } catch (e) {} };
const VISIBLE_TEXT = () => {
  const out = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n; while ((n = w.nextNode())) { const el = n.parentElement; if (!el || !n.nodeValue.trim()) continue; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); if (r.width && r.height && cs.visibility !== 'hidden' && cs.display !== 'none' && el.closest('[hidden]') === null) out.push(n.nodeValue.trim()); }
  return out.join(' \n ');
};

(async () => {
  // 1. No "AI" on any screen; titles without side comments by default; Beginner brings the explanations back
  {
    const { browser, page, errors } = await open({ ls: { mc_theme: 'dark' } });
    await page.evaluate(START);
    const where = [];
    for (const step of ["switchTab('home')", "switchTab('tools')", "switchTab('ramzai')", "switchTab('pricing')", "toggleNewPop()", 'openLookAndFeel()']) {
      await page.evaluate((s) => { try { (0, eval)(s); } catch (e) {} }, step);
      await page.waitForTimeout(700);
      const t = await page.evaluate(VISIBLE_TEXT);
      // Ramz is never called AI. The one exception is the AI detector, the tool Achaw asked for by that name (11.1): its own name and line
      const t2 = t.replace(/\bAI detector\b/g, '').replace(/Lines that read like AI/g, '');
      if (/\bA\.?I\b/.test(t2)) where.push(step + ': ' + (t2.match(/.{0,40}\bA\.?I\b.{0,40}/) || [''])[0]);
      await page.screenshot({ path: path.join(SHOTS, 'screen-' + step.replace(/\W+/g, '') + '.png') });
      await page.keyboard.press('Escape');
    }
    ok(where.length === 0, 'no screen shows the word AI' + (where.length ? ': ' + where.join(' | ') : ''));
    await page.evaluate(() => switchTab('home')); await page.waitForTimeout(400);
    const subs = await page.evaluate(() => [...document.querySelectorAll('.x89-tile small')].filter((s) => s.offsetParent).length);
    ok(subs === 0, 'Home tiles show titles only, with no side comments (' + subs + ' shown)');
    ok(await page.evaluate(() => { const b = document.getElementById('x98Search'); return !!b && b.getClientRects().length > 0; }), '11.2: Search is in the top bar on Home');
    const vers = await page.evaluate(() => [...document.querySelectorAll('#appVersionLabel, #d70Foot')].map((e) => e.textContent.trim()).filter(Boolean));
    const SHIPS = 'Academic-Home ' + (fs.readFileSync(path.join(__dirname, '..', '..', 'sw.js'), 'utf8').match(/VERSION = 'ah-shell-(\d+(?:\.\d+)+)/) || [])[1];
    ok(vers.length && vers.every((v) => v === SHIPS), 'the menus show the version that ships (' + SHIPS + '): ' + vers.join(', '));
    ok(quiet(errors).length === 0, 'no errors on the main screens ' + quiet(errors).join(' | '));
    await browser.close();
  }
  {
    const { browser, page } = await open({ ls: { mc_theme: 'dark', ah92_guide: 'new' } });
    await page.evaluate(START);
    const subs = await page.evaluate(() => [...document.querySelectorAll('.x89-tile small')].filter((s) => s.offsetParent).length);
    ok(subs === 4, 'Beginner shows the explaining line under each Home tile (' + subs + ')');
    await browser.close();
  }

  // 2. The four looks (Dec 25: "Yes, all as choices"), and light or dark following the phone
  {
    // someone who had an older look, Simple or Highlighter included, opens in Folders, dark as they had it, with their own spacing kept and nothing asked
    const { browser, page, ctx } = await open({ ls: { mc_theme: 'dark', ah92_preset: 'emerald', ah88_look: '{"accent":"clay","density":"roomy"}', ah94_bg: 'plain', ah_design: 'highlighter' } });
    await page.evaluate(START);
    const see = () => page.evaluate(() => { const h = document.documentElement, cs = getComputedStyle(h); return { d: h.getAttribute('data-design'), t: h.getAttribute('data-theme') || 'dark', page: cs.getPropertyValue('--lk-page').trim(), old: [h.getAttribute('data-preset'), h.getAttribute('data-accent'), localStorage.getItem('ah92_preset')].filter(Boolean).join(), sp: h.getAttribute('data-density'), kept: localStorage.getItem('ah_design') }; });
    const was = await see(); ok(was.d === 'folders' && was.t === 'dark' && was.page === '#2c3855' && !was.old && was.sp === 'roomy' && was.kept === 'folders', 'an older look opens in Folders, dark as it was, with the spacing kept ' + JSON.stringify(was));
    await page.evaluate(() => openLookAndFeel()); await page.waitForTimeout(500);
    const four = await page.evaluate(() => ({ n: [...document.querySelectorAll('#x92Presets [data-lk] .lk-n')].map((e) => e.textContent).join(), old: document.querySelectorAll('#x88Look [data-x92-preset], #x88Look [data-look="accent"], #x88Look [data-bg="glow"], #x88Look [data-bg="plain"]').length }));
    ok(four.n === 'Folders,Book cover' && !four.old, 'Look and feel holds the two looks, and no colour or background that would only repeat them ' + JSON.stringify(four));
    const seen = []; for (const id of ['cover', 'folders']) { await page.click('#x88Look [data-lk="' + id + '"]'); await page.waitForTimeout(250); const s = await see(); seen.push(s.d === id && s.kept === id && await page.evaluate((i) => [...document.querySelectorAll('#x88Look [aria-checked="true"][data-lk]')].map((b) => b.dataset.lk).join() === i, id)); }
    ok(seen.every(Boolean), 'each one shows at once, is kept and shows as chosen ' + JSON.stringify(seen));
    const bar = await page.evaluate(() => [[...document.querySelectorAll('meta[name="theme-color"]')].find((m) => !m.media || matchMedia(m.media).matches).content, getComputedStyle(document.documentElement).getPropertyValue(document.documentElement.getAttribute('data-design') === 'cover' ? '--lk-bar' : '--lk-page').trim()]); ok(bar[0] === bar[1], 'the strip a phone paints at the top goes with what is at the top of the page (Book cover its bar, Folders its page) ' + bar);
    const first = await page.evaluate(() => { const b = document.querySelector('#x88Look [data-bg118]:not([data-bg118="plain"]):not([data-bg118="mine"])'); return b && b.dataset.bg118; });
    await page.click('#x88Look [data-bg118="' + first + '"]'); await page.waitForTimeout(300); const pic = () => page.evaluate(() => /url\(/.test(getComputedStyle(document.body, '::before').backgroundImage)); const ph = await pic(); const keptBg = await page.evaluate(() => localStorage.getItem('ah94_bg'));
    await page.click('#x88Look [data-bg118="plain"]'); await page.waitForTimeout(300); ok(ph && keptBg === first && !(await pic()), 'a background picture shows behind the page and is kept, and Plain takes it away ' + first);
    await page.click('#x88LookReset'); await page.waitForTimeout(250); await page.click('#x88Look [data-lk="cover"]'); await page.waitForTimeout(200); await page.click('#x88LookReset'); await page.waitForTimeout(250); ok((await see()).d === 'folders', 'Go back to the app\'s own look opens Folders');
    await page.click('[data-x92-theme="auto"]'); await page.waitForTimeout(300);
    await page.emulateMedia({ colorScheme: 'dark' }); await page.waitForTimeout(300);
    const d1 = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    await page.emulateMedia({ colorScheme: 'light' }); await page.waitForTimeout(300);
    const d2 = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    ok(d1 !== 'light' && d2 === 'light', 'Same as phone follows the phone from dark (' + d1 + ') to light (' + d2 + ')');
    await page.click('[data-x92-guide="sure"]'); await page.waitForTimeout(200);
    ok(await page.evaluate(() => document.documentElement.getAttribute('data-guide') === 'sure' && localStorage.getItem('ah92_guide') === 'sure'), 'Help on screens: Confident is kept');
    await page.screenshot({ path: path.join(SHOTS, 'look.png') });
    await browser.close();
  }

  // 3. This week: a project due in 2 days shows on Home and opens that project
  {
    const { browser, page } = await open({ ls: { mc_theme: 'dark' } });
    await page.evaluate(PROJECT, 2);
    await page.evaluate(START); await page.evaluate(() => switchTab('home')); await page.waitForTimeout(1200);
    const row = await page.evaluate(() => { const r = document.querySelector('#x92Week .x92-due'); return r && r.offsetParent ? r.innerText.replace(/\s+/g, ' ') : null; });
    ok(row && /Final-year project/.test(row) && /Due/.test(row), 'This week lists the project due in 2 days: ' + row);
    await page.screenshot({ path: path.join(SHOTS, 'home-week.png'), fullPage: true });
    await page.click('#x92Week .x92-due'); await page.waitForTimeout(900);
    const title = await page.evaluate(() => (document.querySelector('.screen.active .mini-title') || {}).textContent);
    ok(title === 'Final-year project', 'tapping it opens the project (' + title + ')');
    await browser.close();
  }

  // 4. Ramz's answers: citations open source cards; Keep in a project; Helpful or not reaches the server
  {
    const { browser, page, errors } = await open({ ls: { mc_theme: 'dark' } });
    await page.evaluate(PROJECT, 30);
    await page.evaluate(START); await page.evaluate(() => switchTab('ramzai')); await page.waitForTimeout(600);
    await page.fill('#remyInput', 'Does spaced practice help?'); await page.keyboard.press('Enter');
    await page.waitForSelector('.chat-bubble-assistant .x93-amore', { timeout: 20000 });
    const cites = await page.evaluate(() => [...document.querySelectorAll('.chat-bubble-assistant .x92-cite')].map((b) => b.textContent));
    ok(cites.join('|') === 'Cepeda et al., 2006|Dunlosky et al., 2013', 'both citations in the answer are tappable: ' + cites.join(', '));
    await page.click('.x92-cite'); await page.waitForTimeout(500);
    const card = await page.evaluate(() => ({ t: (document.querySelector('#x92Src1 .x92-src-title') || {}).textContent, href: (document.querySelector('#x92Src1 a') || {}).href }));
    ok(card.t === 'Distributed practice in verbal recall tasks' && card.href === 'https://doi.org/10.1037/0033-2909.132.3.354', 'the source card shows the paper and opens its DOI ' + JSON.stringify(card));
    await page.click('#x92SrcKeep'); await page.waitForTimeout(500);
    await page.click('[data-x92-p="p1"]'); await page.waitForTimeout(800);
    const kept = await page.evaluate(() => new Promise((res) => { const r = indexedDB.open('academic-home-projects', 1); r.onsuccess = () => { const g = r.result.transaction('projects').objectStore('projects').get('p1'); g.onsuccess = () => { const p = g.result; r.result.close(); res(p.research.map((x) => x.refs.map((y) => y.title).join(';')).join('|')); }; }; }));
    ok(/Distributed practice in verbal recall tasks/.test(kept), 'Keep in a project adds the paper to the project: ' + kept);
    // 9.3: Copy, Listen and the ratings are in the answer's menu (the arrow on the answer)
    await page.click('.chat-bubble-assistant .x93-amore'); await page.waitForTimeout(300);
    const items = await page.evaluate(() => [...document.querySelectorAll('.x93-menu .x93-mi')].map((b) => b.textContent.trim()));
    ok(['Copy', 'Listen', 'Helpful', 'Not helpful'].every((w) => items.indexOf(w) !== -1), 'the answer’s menu holds Copy, Listen, Helpful and Not helpful: ' + items.join(', '));
    await page.evaluate(() => [...document.querySelectorAll('.x93-menu .x93-mi')].find((b) => b.textContent.trim() === 'Not helpful').click()); await page.waitForTimeout(300);
    await page.click('.x92-why [data-why="missed"]'); await page.waitForTimeout(800);
    const pressed = await page.evaluate(() => document.querySelector('.chat-bubble-assistant .x92-down').getAttribute('aria-pressed'));
    ok(pressed === 'true', 'Not helpful shows as chosen');
    ok(quiet(errors).length === 0, 'no errors on Ramz’s screen ' + quiet(errors).join(' | '));
    await page.screenshot({ path: path.join(SHOTS, 'ramz.png') });
    await browser.close();
    const { browser: b2, page: p2 } = await open({ email: 'owner.test@example.com', ls: { mc_theme: 'dark' } });
    await p2.evaluate(START);
    ok(await p2.evaluate(() => !!document.getElementById('x92RatingsItem')), 'the owner has Answer ratings in the menu');
    await p2.evaluate(() => document.getElementById('x92RatingsItem').click()); await p2.waitForTimeout(1200);
    const txt = await p2.evaluate(() => document.querySelector('#x92Ratings').innerText);
    ok(/Not helpful/.test(txt) && /Missed the question/.test(txt) && /Spaced practice/.test(txt), 'the owner reads the rating, its reason and the answer');
    ok(/Rated helpful/.test(txt), 'the share of helpful ratings is labelled Rated helpful');
    await p2.screenshot({ path: path.join(SHOTS, 'ratings.png') });
    await b2.close();
    const { browser: b3, page: p3 } = await open({ ls: { mc_theme: 'dark' } });
    await p3.evaluate(START);
    ok(await p3.evaluate(() => !document.getElementById('x92RatingsItem')), 'a person who isn’t the owner has no Answer ratings');
    await b3.close();
  }

  // 5. Sources beside the draft, on a wide screen and on a phone
  for (const vp of [{ width: 1280, height: 800, n: 'wide' }, { width: 390, height: 844, n: 'phone' }]) {
    const { browser, page, errors } = await open({ ls: { mc_theme: 'dark' }, viewport: vp });
    await page.evaluate(PROJECT, 30);
    await page.evaluate(START); await page.evaluate(() => openWrite()); await page.waitForTimeout(900);
    await page.getByText('Blank', { exact: true }).first().click(); await page.waitForTimeout(1800);
    await (await page.$('#wordEd [contenteditable="true"]')).click();
    await page.keyboard.type('Peer tutoring helps reading.');
    await page.click(vp.n === 'wide' ? '#x92SrcBtn' : '#x92SrcWp'); await page.waitForTimeout(700);
    const pane = await page.evaluate(() => { const r = document.getElementById('x92SrcPane').getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; });
    ok(vp.n === 'wide' ? pane.x >= 900 && pane.h >= 700 : pane.x === 0 && pane.y > 200, vp.n + ': sources sit ' + (vp.n === 'wide' ? 'beside the page' : 'in a sheet from the bottom') + ' ' + JSON.stringify(pane));
    await page.click('[data-cite="0"]'); await page.click('[data-ref="0"]'); await page.click('[data-ref="1"]'); await page.click('[data-ref="1"]'); await page.waitForTimeout(300);
    const doc = await page.evaluate(() => document.querySelector('#wordEd [contenteditable="true"]').innerText.replace(/\n+/g, '\n').trim());
    ok(doc === 'Peer tutoring helps reading. (Mensah & Owusu, 2021)\nReferences\nBoateng, E., Asare, Y., & Lamptey, F. (2019). Reading in primary schools. Education Review, 4, 20-31.\nMensah, K., & Owusu, A. (2021). Peer tutoring and reading. Journal of Reading, 12(2), 1-10.',
      vp.n + ': the citation goes in the text, and references are added once, in A to Z order');
    ok(quiet(errors).length === 0, vp.n + ': no errors in Write ' + quiet(errors).join(' | '));
    await page.screenshot({ path: path.join(SHOTS, 'write-' + vp.n + '.png') });
    await browser.close();
  }

  // 6. Prices: Year is GH₵450 with 146 points
  {
    const { browser, page } = await open({ ls: { mc_theme: 'dark' } });
    await page.evaluate(START); await page.evaluate(() => switchTab('pricing')); await page.waitForTimeout(800);
    await page.getByText('Year', { exact: true }).first().click(); await page.waitForTimeout(500);
    const t = await page.evaluate(() => document.getElementById('screen-pricing').innerText);
    ok(/GH₵450\b/.test(t) && /\b146\b/.test(t) && !/GH₵567/.test(t), 'the Year tab shows GH₵450 and 146 points');
    await page.screenshot({ path: path.join(SHOTS, 'pricing-year.png') });
    await browser.close();
  }

  // 7. Steps show the percentage; fields carry format hints; buttons name what they do
  {
    const { browser, page } = await open({ ls: { mc_theme: 'dark' } });
    await page.evaluate(START); await page.evaluate(() => openManualResearch()); await page.waitForTimeout(900);
    const c = await page.evaluate(() => (document.querySelector('.b75-count') || {}).textContent);
    ok(/^Step 1 of \d+ · 0% done$/.test(c || ''), 'research steps show how far along you are: ' + c);
    const ph = await page.evaluate(() => ['verifyCode', 'ecCode', 'settingEmailInput'].map((id) => (document.getElementById(id) || {}).placeholder));
    ok(ph.every((p) => p && !/^[·•.]+$/.test(p)), 'code and email fields show an example: ' + ph.join(' / '));
    const names = await page.evaluate(() => [...document.querySelectorAll('[onclick="confirmPurchase()"], [onclick="schKeyClose()"]')].map((b) => b.textContent.trim()));
    ok(names.length === 2 && names.indexOf('Continue') === -1, 'payment buttons say what they do: ' + names.join(', '));
    await browser.close();
  }

  // 8. Every tile and row on Home, Tools and New opens what its words say
  {
    const SAME = { // label -> the title it opens, where the words differ but say the same thing (each checked by eye)
      'Add days or points': 'Scholar', 'Ask your first question': 'Ramz', 'Practice quiz': 'Ramz', 'Make a quiz': 'Ramz', 'Your quizzes': 'Quizzes',
      'Ask Ramz': 'Ramz', 'Your chats': 'Chats', 'Word document': 'Write', 'Start with a file': 'file chooser',
    };
    const stem = (w) => w.toLowerCase().replace(/[^a-z]/g, '').slice(0, 5);
    const STOP = new Set(['a', 'an', 'the', 'your', 'my', 'of', 'and', 'or', 'to', 'in', 'on', 'for', 'with', 'from', 'add', 'make', 'start', 'open', 'new']);
    const words = (s) => String(s || '').split(/\s+/).filter((w) => w && !STOP.has(w.toLowerCase())).map(stem).filter(Boolean);
    const { browser, page } = await open({ ls: { mc_theme: 'dark' } });
    page.on('filechooser', async (fc) => { await page.evaluate(() => { window.__x92chooser = true; }); });
    const where = [["home", "#screen-home button.x89-tile, #screen-home .home-row, #screen-home .td-link"], ["tools", "#screen-tools .home-row"], ["new", "#screen-new .np-row"]];
    const results = [];
    for (const [tab, sel] of where) {
      await page.reload(); await page.waitForTimeout(2000); await page.evaluate(START);
      const n = await page.evaluate(([tab, sel]) => { if (tab === 'new') toggleNewPop(); else switchTab(tab); return document.querySelectorAll(sel).length; }, [tab, sel]);
      for (let i = 0; i < n; i++) {
        await page.reload(); await page.waitForTimeout(1800); await page.evaluate(START);
        const label = await page.evaluate(([tab, sel, i]) => { if (tab === 'new') toggleNewPop(); else switchTab(tab); const b = document.querySelectorAll(sel)[i]; if (!b || !b.offsetParent) return null; const t = (b.querySelector('strong, b') || b).textContent.trim().split('\n')[0]; b.click(); return t; }, [tab, sel, i]);
        if (!label) continue;
        await page.waitForTimeout(1200);
        const opened = await page.evaluate(() => {
          // what the person sees on top now: headings that aren't covered by anything, top first; and where the typing goes
          const top = [...document.querySelectorAll('h1, h2, [class*="title"]')].filter((e) => {
            const r = e.getBoundingClientRect(); if (!r.height || r.bottom < 0 || r.top > innerHeight || getComputedStyle(e).visibility === 'hidden') return false;
            const at = document.elementFromPoint(Math.min(innerWidth - 1, r.left + Math.min(r.width, 40) / 2 + 2), r.top + r.height / 2); return at && (at === e || e.contains(at));
          }).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top).map((e) => e.textContent.trim().split('\n')[0]).filter(Boolean);
          const a = document.activeElement, typing = a && /INPUT|TEXTAREA/.test(a.tagName) ? ' || typing in: ' + (a.placeholder || a.getAttribute('aria-label') || '') : '';
          return [...new Set(top)].slice(0, 4).join(' / ') + typing + ' || ' + (document.querySelector('.screen.active') || {}).id + (window.__x92chooser ? ' || file chooser' : '');
        });
        results.push([tab, label, opened]);
      }
    }
    const bad = results.filter(([tab, label, opened]) => {
      if (SAME[label] && opened.indexOf(SAME[label]) !== -1) return false;
      const lw = words(label), ow = words(opened);
      return !lw.some((w) => ow.indexOf(w) !== -1);
    });
    results.forEach((r) => console.log('     ' + r[0] + ': ' + r[1] + ' -> ' + r[2].slice(0, 90)));
    ok(results.length >= 20, 'tried ' + results.length + ' tiles and rows');
    ok(bad.length === 0, 'each opens what its words say' + (bad.length ? ': ' + bad.map((b) => b[1] + ' -> ' + b[2].slice(0, 60)).join(' | ') : ''));
    await browser.close();
  }

  // 9.3. Full screen and shrink; the exam panel at phone, tablet and laptop sizes; Ramz's menu; the bottom bar
  for (const [w, h, name] of [[390, 844, 'phone'], [820, 1180, 'tablet'], [1280, 800, 'laptop']]) {
    const { browser, page, errors } = await open({ viewport: { width: w, height: h }, ls: { mc_theme: 'dark' } });
    await page.evaluate(START);
    await page.evaluate(async () => {
      await _part('study');
      const qs = []; for (let i = 1; i <= 24; i++) qs.push({ type: 'multiple_choice', question: 'Made-up question ' + i, options: ['One', 'Two', 'Three', 'Four'], correct_answer: 'Two' });
      quizGeneratedData = { title: 'Made-up quiz', questions: qs }; studyExamSetup(); await new Promise((r) => setTimeout(r, 300)); studyExamStart();
    });
    await page.waitForTimeout(600);
    await page.click('#stBody .ex-opt >> nth=1'); await page.evaluate(() => _exJump(1)); await page.keyboard.press('f');
    await page.click('#x93Nav .x93-q[data-q="9"]'); await page.waitForTimeout(400);
    const st = await page.evaluate(() => { const n = document.getElementById('x93Nav'), r = n.getBoundingClientRect(), b = document.getElementById('stBody').getBoundingClientRect();
      return { right: r.left >= b.right - 2, top: r.bottom <= b.top + 2, n: n.querySelectorAll('.x93-q').length, done: [...n.querySelectorAll('.x93-q.done')].map((x) => x.textContent).join(','), flag: [...n.querySelectorAll('.x93-q.flag')].map((x) => x.textContent).join(','), now: (n.querySelector('.x93-q.now') || {}).textContent, says: document.querySelector('.ex-n').textContent }; });
    ok(st.n === 24 && st.done === '1' && st.flag === '2' && st.now === '10' && st.says === 'Question 10 of 24', name + ': the exam panel shows every question, answered 1, flagged 2, and a tap went to 10 ' + JSON.stringify(st));
    ok(w >= 740 ? st.right : st.top, name + ': the panel sits ' + (w >= 740 ? 'at the right of the questions' : 'above the question'));
    await page.screenshot({ path: path.join(SHOTS, 'exam-' + name + '.png') });
    await page.evaluate(() => studyClose(true)); await page.waitForTimeout(300);
    // a long answer opens over everything and shrinks back
    await page.evaluate(() => switchTab('ramzai')); await page.waitForTimeout(500);
    await page.fill('#remyInput', 'Does spaced practice help?'); await page.keyboard.press('Enter');
    await page.waitForSelector('#remyChatMessages .x93-grow', { timeout: 20000 });
    await page.click('#remyChatMessages .x93-grow'); await page.waitForTimeout(700);
    const cover = await page.evaluate(() => { const o = document.getElementById('x93Full'); const pts = [[5, 5], [innerWidth - 5, innerHeight - 5], [innerWidth / 2, innerHeight - 3], [3, innerHeight / 2]];
      return !o.hidden && pts.every(([x, y]) => { const e = document.elementFromPoint(x, y); return e && o.contains(e); }) && !!o.querySelector('.chat-bubble-assistant'); });
    ok(cover, name + ': the answer covers the whole screen, with nothing else showing');
    await page.click('#x93Shrink'); await page.waitForTimeout(600);
    ok(await page.evaluate(() => document.getElementById('x93Full').hidden && !!document.querySelector('#remyChatMessages .chat-bubble-assistant')), name + ': Shrink puts the answer back in the chat');
    await page.click('#screen-ai .rz77'); await page.waitForTimeout(300);
    const menu = await page.evaluate(() => [...document.querySelectorAll('.x93-menu .x93-mi')].map((b) => b.textContent.trim()).join(', '));
    ok(menu === 'New chat, Your chats, Search in this chat, Chat, Study or Research, More, Background', name + ': tapping Ramz at the top opens its menu: ' + menu);
    await page.keyboard.press('Escape');
    ok(quiet(errors).length === 0, name + ': no errors ' + quiet(errors).join(' | '));
    await browser.close();
  }
  {
    const { browser, page } = await open({ ls: { mc_theme: 'dark' } });
    await page.evaluate(START);
    ok(await page.evaluate(() => !document.querySelector('.tabbar, .tabbar-wrap, .x93-pill')), '11.2: there is no bottom bar, and no code left drawing one');
    const five = await page.evaluate(() => [...document.querySelectorAll('.x96-five .x96-fr')].map((b) => b.textContent.trim()).join(' '));
    ok(five === 'Home Tools Ramz New Search', '11.2: Home, Tools, Ramz, New and Search come first in the list at the top left (' + five + ')');
    const room = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('main')).paddingBottom));
    ok(room < 80, '11.2: the space the bar kept free at the bottom is gone (' + room + 'px left)');
    await page.click('#x98Search'); await page.waitForTimeout(600);
    ok(await page.evaluate(() => getComputedStyle(document.getElementById('searchBackdrop')).display !== 'none'), '11.2: Search in the top bar opens Search');
    await page.evaluate(() => { try { closeSearch(); } catch (e) { document.getElementById('searchBackdrop').style.display = 'none'; } }); await page.waitForTimeout(400);
    await page.evaluate(() => switchTab('tools')); await page.waitForTimeout(500);
    ok(await page.evaluate(() => { const b = document.getElementById('x98Back'); return !!b && !b.hidden && b.getClientRects().length > 0; }), '11.2: Tools has a Back button at the top');
    await page.click('#x98Back'); await page.waitForTimeout(600);
    ok(await page.evaluate(() => document.querySelector('.screen.active').id === 'screen-home'), '11.2: Back from Tools goes to where you came from (Home)');
    await page.evaluate(() => switchTab('ramzai')); await page.waitForTimeout(600);
    await page.click('#screen-ai .ai-top .x98-home'); await page.waitForTimeout(600);
    ok(await page.evaluate(() => document.querySelector('.screen.active').id === 'screen-home'), '11.2: Ramz has a Home button that goes Home');
    await page.evaluate(() => openHumanizer()); await page.waitForTimeout(600);
    await page.evaluate(() => [...document.querySelectorAll('#screen-natural .mini-top .x98-home')].find((b) => b.getClientRects().length).click()); await page.waitForTimeout(600);
    ok(await page.evaluate(() => document.querySelector('.screen.active').id === 'screen-home'), '11.2: a tool page like the Humanizer has a Home button that goes Home');
    const lone = await page.evaluate(() => [...document.querySelectorAll('.home-list')].filter((l) => getComputedStyle(l).display === 'grid').map((l) => { const k = [...l.children].filter((c) => c.getClientRects().length); if (!k.length) return 0; const last = k[k.length - 1].getBoundingClientRect(), r = l.getBoundingClientRect(); return Math.round(r.right - last.right); }));
    ok(lone.every((g) => g <= 2), 'no tool is left alone on the last row (gap at the end of each grid: ' + lone.join(', ') + ')');
    const old = await page.evaluate(() => document.body.innerText.indexOf('Your activity'));
    ok(old === -1, 'no screen says Your activity (the screen is Your files)');
    await browser.close();
  }
  {
    const { browser, page } = await open({ email: 'owner.test@example.com', ls: { mc_theme: 'dark' } });
    await page.evaluate(START);
    await page.evaluate(() => openHandout()); await page.waitForTimeout(2500);
    await page.click('#hoPage [data-part="1"]'); await page.waitForTimeout(900);
    // 11.3: the Research Book's drawings come locked from the server and show, with their captions, once they are in view
    await page.evaluate(() => { const f = document.querySelector('#hoPage .x90-fig'); if (f) f.scrollIntoView(); }); await page.waitForTimeout(2500);
    const figs = await page.evaluate(() => [...document.querySelectorAll('#hoPage .x90-fig')].map((f) => f.querySelector('img').naturalWidth > 0 && f.querySelector('figcaption').textContent.length > 5));
    ok(figs.length >= 1 && figs.every(Boolean), '11.3: the Research Book shows its drawings, each with its caption ' + figs.length);
    await page.evaluate(() => window.scrollTo(0, 0));
    const font = await page.evaluate(() => { const p = document.querySelector('#hoPage .x90-read p'), c = getComputedStyle(p); return c.fontFamily.split(',')[0] + ' ' + c.fontSize + ' ' + c.color; });
    ok(font === '"Times New Roman" 16px rgb(0, 0, 0)', 'the handout text is black Times New Roman 12 (' + font + ')');
    // 9.3.2 (the owner: "remove the short dashes"): no short line above the headings
    const lines = await page.evaluate(() => [...document.querySelectorAll('#hoPage .x90-read h3')].filter((h) => { const b = getComputedStyle(h, '::before'); return b.content !== 'none' && parseFloat(b.height) > 0; }).length);
    ok(lines === 0, 'the handout’s headings have no short line above them (' + lines + ' have one)');
    await page.screenshot({ path: path.join(SHOTS, 'handout.png') });
    await browser.close();
  }

  // 9.4: the tour, zoom, languages, full-size pages and the tablet side menu
  {
    const { browser, page } = await open({ email: 'ama.test@example.com' });
    await page.waitForTimeout(900);
    const zoom = await page.evaluate(() => document.querySelector('meta[name="viewport"]').getAttribute('content'));
    ok(!/user-scalable=no|maximum-scale/.test(zoom), '9.4: people can pinch to zoom (' + zoom + ')');
    await page.evaluate(() => x94.tourOpen(0)); await page.waitForTimeout(500);
    let seen = [];
    for (let i = 0; i < 10; i++) { seen.push(await page.evaluate(() => document.getElementById('x94TourT').textContent)); if (i < 9) { await page.click('#x94Next'); await page.waitForTimeout(450); } }
    ok(new Set(seen).size === 10 && seen[0] === 'Welcome to Academic-Home', '9.4: the tour has 10 steps, each with its own title');
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    ok(await page.evaluate(() => document.getElementById('x94Tour').hidden && localStorage.getItem('mc_orient_v2') === '1'), '9.4: Escape closes the tour and it does not come back by itself');
    const full = await page.evaluate(() => [Math.round(document.getElementById('root').getBoundingClientRect().width), innerWidth, parseFloat(getComputedStyle(document.documentElement).paddingLeft)]);
    ok(full[0] === full[1] && full[2] === 0, '9.4: pages fill the phone screen (' + full.join(', ') + ')');
    // 10.0: the six languages are offered in Look and feel; each one works, the choice is remembered, Arabic reads right to left, English comes back
    await page.evaluate(() => openLookAndFeel()); await page.waitForTimeout(800);
    const choice = await page.evaluate(() => [...document.querySelectorAll('#x95Lang .x95-lang')].map((b) => b.dataset.x95lang).join(' '));
    ok(choice === 'en es fr pt ar zh hi', '10.0: Look and feel offers English and the six languages (' + choice + ')');
    const TAB = { es: /Inicio Herramientas/, fr: /Accueil Outils/, pt: /Início Ferramentas/, ar: /الرئيسية/, zh: /首页/, hi: /होम/ };
    for (const L of ['es', 'fr', 'pt', 'ar', 'zh', 'hi']) {
      await page.click('#x95Lang [data-x95lang="' + L + '"]'); await page.waitForFunction((L) => document.documentElement.lang === L, L, { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(300);   // a language's words are fetched the first time it is chosen
      const st = await page.evaluate(() => [document.documentElement.lang, document.documentElement.dir, [...document.querySelectorAll('.x96-five .x96-fr')].map((b) => b.textContent.trim()).join(' '), document.querySelector('#x95Lang [aria-checked=true]').dataset.x95lang]);
      ok(st[0] === L && st[3] === L && st[1] === (L === 'ar' ? 'rtl' : 'ltr') && TAB[L].test(st[2]), '10.0: ' + L + ' works, ' + (L === 'ar' ? 'right to left' : 'left to right') + ' (' + st[2] + ')');
    }
    await page.reload(); await page.waitForTimeout(1500);
    const kept = await page.evaluate(() => [document.documentElement.lang, document.documentElement.dir, localStorage.getItem('ah95_lang')]);
    ok(kept.join(' ') === 'hi ltr hi', '10.0: the language chosen is remembered after the app opens again (' + kept.join(' ') + ')');
    await page.evaluate(() => openLookAndFeel()); await page.waitForTimeout(800);
    await page.click('#x95Lang [data-x95lang="en"]'); await page.waitForTimeout(700);
    const back = await page.evaluate(() => [document.documentElement.lang, document.documentElement.dir, [...document.querySelectorAll('.x96-five .x96-fr')].map((b) => b.textContent.trim()).join(' ')]);
    ok(back[0] === 'en' && back[1] === 'ltr' && /Home Tools Ramz New Search/.test(back[2]), '10.0: choosing English brings every word back (' + back[2] + ')');
    await browser.close();
  }
  // 10.0: a phone set to another language opens the app in it; a phone in English stays in English
  for (const [loc, L, re] of [['es-ES', 'es', /Inicio Herramientas/], ['ar-EG', 'ar', /الرئيسية/], ['en-GB', 'en', /Home Tools Ramz New Search/]]) {
    const { browser, page } = await open({ email: 'ama.test@example.com', locale: loc });
    await page.evaluate(START); await page.waitForTimeout(800);
    const st = await page.evaluate(() => [document.documentElement.lang, document.documentElement.dir, [...document.querySelectorAll('.x96-five .x96-fr')].map((b) => b.textContent.trim()).join(' ')]);
    ok(st[0] === L && st[1] === (L === 'ar' ? 'rtl' : 'ltr') && re.test(st[2]), '10.0: a phone set to ' + loc + ' opens the app in ' + L + ' (' + st[2] + ')');
    await browser.close();
  }
  // 10.0: the whole menu sits on the left on tablets and laptops; the menu button hides or shows it
  for (const [W, H, S] of [[820, 1180, 'light'], [1366, 860, 'dark']]) {
    const { browser, page } = await open({ email: 'ama.test@example.com', viewport: { width: W, height: H }, ls: { mc_theme: S } });
    await page.evaluate(START); await page.waitForTimeout(900);
    const rail = await page.evaluate(() => { const p = document.querySelector('#drawer70 .d70-panel'), r = p && p.getBoundingClientRect();
      return { on: document.documentElement.classList.contains('x96-rail'), x: r && Math.round(r.left), w: r && Math.round(r.width), five: [...document.querySelectorAll('#drawer70 .x96-fr')].map((b) => b.textContent.trim()).join(' '), groups: [...document.querySelectorAll('#drawer70 .x96-gh span')].map((g) => g.textContent).join(' '), homes: [...document.querySelectorAll('#drawer70 .d70-row')].filter((b) => b.getClientRects().length && b.textContent.trim() === 'Home').length, role: p && p.getAttribute('role'), short: [...document.querySelectorAll('#x99Short .x99-row')].filter((b) => b.getClientRects().length).map((b) => b.textContent.trim()), shown: [...document.querySelectorAll('#drawer70 .d70-group')].filter((g) => g.getClientRects().length).length }; });
    ok(rail.on && rail.x === 0 && rail.w === 248 && rail.five === 'Home Tools Ramz New Search' && rail.short.length >= 8 && rail.short.length <= 9 && !rail.short.includes('All tools') && rail.shown === 0 && rail.homes === 1 && rail.role === 'navigation', '11.3 (' + W + '): the list on the left is short: the five, your tools and four more (no All tools: Tools opens the same page, their choice of Dec 28), Home once ' + JSON.stringify(rail));
    await page.click('#x99Short .x99-row[data-screen="convert"]'); await page.waitForTimeout(1200);
    ok(await page.evaluate(() => document.querySelector('.screen.active').id === 'screen-convert' && document.querySelector('#x99Short .x99-row.on').textContent.trim() === 'Convert a file'), '10.0 (' + W + '): a row in the side list opens its page, and the page is marked');
    await page.evaluate(() => { const t = [...document.querySelectorAll('#drawer70 .d70-row, #drawer70 .x96-five button, #drawer70 [data-screen="tools"]')].find((b) => b.textContent.trim() === 'Tools'); t && t.click(); }); await page.waitForTimeout(900);
    ok(await page.evaluate(() => document.querySelector('.screen.active').id === 'screen-tools' && !document.querySelector('#x99Short .x99-all')), '11.3 (' + W + '): Tools in the side list opens Tools, where every tool is, and there is no second All tools row');
    await page.evaluate(() => switchTab('home')); await page.waitForTimeout(600);
    await page.click('#menuBtn'); await page.waitForTimeout(500);
    const off = await page.evaluate(() => [document.documentElement.classList.contains('x96-rail'), getComputedStyle(document.querySelector('#drawer70 .d70-panel')).transform]);
    await page.click('#menuBtn'); await page.waitForTimeout(500);
    ok(!off[0] && await page.evaluate(() => document.documentElement.classList.contains('x96-rail')), '10.0 (' + W + '): the menu button hides the side list and shows it again');
    await browser.close();
  }
  {
    // phone: the menu button slides the same list in from the left, full height; no ring around a box while typing; no black surfaces
    const { browser, page } = await open({ email: 'ama.test@example.com', viewport: { width: 390, height: 844 }, ls: { mc_theme: 'dark' } });
    await page.evaluate(START); await page.waitForTimeout(900);
    await page.click('#menuBtn'); await page.waitForTimeout(700);
    const ph = await page.evaluate(() => { const r = document.querySelector('#drawer70 .d70-panel').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.bottom), innerHeight, [...document.querySelectorAll('#drawer70 .x96-fr')].length]; });
    ok(ph[0] === 0 && ph[1] === 0 && ph[2] === ph[3] && ph[4] === 5, '10.0 phone: the menu slides in from the left, from top to bottom ' + JSON.stringify(ph));
    await page.keyboard.press('Escape'); await page.waitForTimeout(500);
    await page.evaluate(() => switchTab('ramzai')); await page.waitForTimeout(600);
    await page.click('#remyInput'); await page.keyboard.type('Hello', { delay: 10 });
    const ring = await page.evaluate(() => { const i = document.getElementById('remyInput'), b = i.closest('.ai-box') || i.parentElement, a = getComputedStyle(i), c = getComputedStyle(b); return [a.outlineStyle, a.boxShadow, c.outlineStyle, c.boxShadow]; });
    ok(ring[0] === 'none' && ring[1] === 'none' && ring[2] === 'none' && ring[3] === 'none', '10.0: no ring around Ramz\'s box while typing ' + JSON.stringify(ring));
    const dark = await page.evaluate(() => { const lum = (c) => { const m = c.match(/[\d.]+/g); if (!m || (m[3] !== undefined && +m[3] < .5)) return 1; const [r, g, b] = m.slice(0, 3).map(Number); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
      const out = []; ['body', '#screen-ai', '.ai-box', '#drawer70 .d70-panel'].forEach((s) => { const e = document.querySelector(s); if (e) { const bg = getComputedStyle(e).backgroundColor, l = lum(bg); if (l < 0.07) out.push(s + ' ' + bg); } });
      const cs = getComputedStyle(document.documentElement); return { black: out, base: cs.getPropertyValue('--d-base').trim(), card: cs.getPropertyValue('--charcoal').trim(), plain: cs.getPropertyValue('--obsidian').trim() }; });
    ok(!dark.black.length && dark.base === dark.plain && dark.base !== dark.card, 'pages, cards and the plain background are never black, and a card differs from the page behind it ' + JSON.stringify(dark));   // 11.8: the colours themselves are the look's (Folders or Book cover)
    await page.evaluate(() => switchTab('home')); await page.waitForTimeout(700);
    const yt = await page.evaluate(() => ({ pages: document.querySelectorAll('.x96-page').length, rows: [...document.querySelectorAll('.x96-page')][0].querySelectorAll('.x96-trow').length, cut: [...document.querySelectorAll('.x96-tt small')].slice(0, 6).filter((e) => e.scrollHeight > e.clientHeight + 2).length }));
    ok(yt.pages >= 6 && yt.rows === 3 && yt.cut === 0, '10.0: Your tools on Home shows three tools a page, with no description cut off ' + JSON.stringify(yt));
    await page.evaluate(() => { let f; D70_GROUPS.forEach((g) => (g[1] || []).forEach((t) => { if (t[0] === 'survey') f = t[2]; })); f(); }); await page.waitForTimeout(1500);
    ok(await page.evaluate(() => { const n = document.querySelector('.v75-note'); return !!n && n.getClientRects().length > 0 && /kept in your account until you delete them/.test(n.textContent) && !!n.querySelector('.k70-link'); }), '10.0: Survey links still shows where answers are kept, with the Privacy notice link');
    ok(await page.evaluate(() => !!document.querySelector('.x96-empty .x96-tag')), '10.0: an empty Survey links page shows an example marked Example');
    await browser.close();
  }

  {
    // 10.1: every feature can be found: the side list, search and the guides reach the four that were missing
    const { browser, page } = await open({ email: 'ama.test@example.com', viewport: { width: 1366, height: 860 } });
    await page.evaluate(START); await page.waitForTimeout(900);
    const rows = await page.evaluate(() => [...document.querySelectorAll('#x99Short .x99-row')].map((b) => b.textContent.trim()));
    await page.evaluate(() => switchTab('tools')); await page.waitForTimeout(900);
    const tl = await page.evaluate(() => document.getElementById('screen-tools').innerText);
    ok(['Projects', 'Humanizer', 'AI detector', 'Research words', 'Research Book'].every((n) => tl.includes(n)) && ['Your files', 'Your account', 'Look and feel', 'Help'].every((n) => rows.includes(n)) && !rows.includes('All tools'), '11.3: Tools holds Projects, the Humanizer, the AI detector, Research words and the Research Book, and the side list reaches Tools, Your files, Your account, Look and feel and Help');
    await page.evaluate(() => switchTab('home')); await page.waitForTimeout(500);
    const labs = await page.evaluate(() => SEARCH_ACTIONS.map((a) => a[0]));
    ok(['Research Book', 'Humanizer', 'AI detector', 'Projects', 'Research words', 'Look and feel', 'Your payments', "What's new", 'Flashcards'].every((n) => labs.includes(n)) && labs.filter((n) => /^Delete (my )?account$/.test(n)).length === 1, '10.1: search finds every feature, with no entry twice');
    await page.evaluate(() => SEARCH_ACTIONS.find((a) => a[0] === 'Projects')[3]()); await page.waitForTimeout(1200);
    ok(await page.evaluate(() => document.querySelector('.screen.active').id === 'screen-projects'), '10.1: searching Projects opens Projects');
    const g = await page.evaluate(() => GUIDES.map((x) => x.id));
    ok(['look', 'projects', 'path', 'sample', 'surveys', 'interviews', 'analyse', 'words', 'handout', 'cites', 'correct', 'proof', 'natural', 'aid'].every((i) => g.includes(i)), '10.1: every tool has a guide (' + g.length + ' guides)');
    // screen readers: Ramz's menu button is not hidden; file choosers have a name
    await page.evaluate(() => switchTab('ramzai')); await page.waitForTimeout(800);
    ok(await page.evaluate(() => { const t = document.querySelector('#screen-ai .ai-top-title'); return t && t.getAttribute('aria-hidden') === null && t.getAttribute('role') === 'button'; }), '10.1: a screen reader can reach Ramz\'s menu button');
    await browser.close();
  }
  {
    // 10.1: signed out on a laptop, no side list beside the welcome card; the welcome card offers the six languages, and Arabic reads right to left
    const { browser, page } = await open({ signedIn: false, viewport: { width: 1366, height: 860 } });
    await page.waitForTimeout(1500);
    const st = await page.evaluate(() => [document.documentElement.classList.contains('x96-rail'), (() => { const d = document.getElementById('drawer70'); return !d || getComputedStyle(d).display === 'none' || !d.getClientRects().length; })(), !!document.getElementById('x95AuthLang')]);
    ok(!st[0] && st[1] && st[2], '10.1: signed out on a laptop, only the welcome card shows, with a language choice ' + JSON.stringify(st));
    await page.selectOption('#x95AuthLang', 'ar'); await page.waitForTimeout(1000);
    ok(await page.evaluate(() => document.documentElement.dir === 'rtl' && /اللغة/.test(document.getElementById('x95AuthLang').getAttribute('aria-label'))), '10.1: choosing Arabic on the welcome card turns the page right to left and names the choice in Arabic');
    await page.selectOption('#x95AuthLang', 'en'); await page.waitForTimeout(600);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    ok(await page.evaluate(() => { const cs = getComputedStyle(document.querySelector('#authScreen button')); return !/transform|all|left|top|width|height/.test(cs.transitionProperty) && parseFloat(cs.transitionDuration) <= 0.15 && parseFloat(cs.animationDuration) < 0.01; }), '11.1: a phone set to reduce motion gets no movement (nothing slides or grows), only short fades');
    await browser.close();
  }

  {
    // 11.1: the Humanizer and the AI detector
    const { browser, page, errors } = await open({ ls: { mc_theme: 'dark' }, viewport: { width: 360, height: 740 } });
    await page.evaluate(START);
    const where = await page.evaluate(() => ({
      search: SEARCH_ACTIONS.map((a) => a[0]).filter((x) => /Humanizer|AI detector|Natural writing/.test(x)),
      menu: D70_GROUPS.map((g) => g[1].map((r) => r[1])).flat().filter((x) => /Humanizer|AI detector|Natural writing/.test(x)),
      guides: GUIDES.filter((g) => g.id === 'natural' || g.id === 'aid').map((g) => g.title) }));
    ok(JSON.stringify(where) === JSON.stringify({ search: ['Humanizer', 'AI detector'], menu: ['Humanizer', 'AI detector'], guides: ['Humanizer', 'AI detector'] }), '11.1: Natural writing is called the Humanizer everywhere, and the AI detector is in Search, the side list and the guides ' + JSON.stringify(where));
    await page.evaluate(() => switchTab('tools')); await page.waitForTimeout(600);
    ok(await page.evaluate(() => !/Natural writing/.test(document.body.innerText) && !!document.querySelector('#screen-tools .tool-aid .x96-tgi')), '11.1: the Tools page lists the Humanizer and the AI detector, each with its picture');
    const HUMAN = 'I nearly missed the bus on Monday, so I ran. My bag split open and my notes went everywhere, which was funny afterwards but not then. ';
    const AI = 'Moreover, education plays a crucial role in shaping society, highlighting the importance of collaboration. Furthermore, technology fosters innovation and empowers learners to delve into complex subjects. ';
    const r = await page.evaluate(([h, a]) => {
      const run = (t) => { openAidDetector(t); return document.getElementById('aidVerdict').textContent; };
      return { short: run(h), human: run(h.repeat(12)), ai: run(a.repeat(12)), marked: document.querySelectorAll('#aidMarks mark').length, limits: !!document.querySelector('.x97-limits'), sum: document.getElementById('aidSum').textContent };
    }, [HUMAN, AI]);
    ok(r.short === 'Too short to judge', '11.1: under 250 words the detector gives no overall verdict (' + r.short + ')');
    ok(r.human === 'Reads like a person wrote it' && r.ai === 'Many signs of AI writing' && r.marked > 0, '11.1: the detector tells a plain personal story from stock AI-style text, and marks the lines ' + JSON.stringify([r.human, r.ai, r.marked]));
    ok(!r.limits && /That is not proof that AI wrote it/.test(r.sum), '11.1: no box of limits and test figures (Achaw asked to take it out); the result keeps one short line that a score is not proof');
    await page.evaluate(() => document.getElementById('aidHum').click()); await page.waitForTimeout(500);
    const hz = await page.evaluate(() => { document.getElementById('nwCheck').click(); document.getElementById('nwFix').click(); const c = document.querySelector('#nwDiff .x88-text').cloneNode(true); c.querySelectorAll('del').forEach((e) => e.remove()); return { title: document.querySelector('#screen-natural .mini-title').textContent, after: c.textContent }; });
    ok(hz.title === 'Humanizer' && !/\b(Moreover|Furthermore|delve|fosters|crucial)\b/.test(hz.after) && /education/i.test(hz.after), '11.1: the Humanizer rewrites stock words in plain ones on the phone and keeps the meaning');
    ok(await page.evaluate(() => !/get past|bypass|undetect|beat (the )?(ai )?detector/i.test(document.getElementById('screen-natural').innerText + document.getElementById('screen-aid').innerText)), '11.1: nothing in the Humanizer or the detector promises to get past a checker');
    ok(quiet(errors).length === 0, '11.1: no errors in the Humanizer or the detector ' + quiet(errors).join(' | '));
    await browser.close();
  }
  {
    // 11.1: long text in full, menus inside the screen, no blur at the top
    const { browser, page, errors } = await open({ ls: { mc_theme: 'dark' }, viewport: { width: 320, height: 568 } });
    await page.evaluate(START);
    const p = 'Sentence one explains how the sample was chosen and why it matters for the study. '.repeat(14);
    await page.evaluate((t) => { citeChatHistory.push({ content: '# Chapter Three\n\n## 3.1 Design\n\n' + t + '\n\n## 3.2 Sample\n\n' + t, references: [] }); previewCiteChatMessage(citeChatHistory.length - 1); }, p);
    await page.waitForTimeout(800);
    ok(await page.evaluate(() => !document.querySelector('.x92-more-btn, .x92-clamp') && getComputedStyle(document.querySelector('#docPreviewBody .ap84-bar')).position !== 'sticky'), '11.1: the Word preview shows every line, with no Read more cut and no bar over the text');
    await page.evaluate(() => closeDocPreview());
    await page.evaluate(() => { switchTab('ramzai'); document.documentElement.style.setProperty('--x97-top', '47px'); }); await page.waitForTimeout(700);
    await page.click('#screen-ai .ai-top-title'); await page.waitForTimeout(400);
    const m1 = await page.evaluate(() => { const r = document.querySelector('.x93-menu').getBoundingClientRect(); return [r.top, r.bottom, innerHeight]; });
    ok(m1[0] >= 57 && m1[1] <= m1[2] - 10, '11.1: Ramz\'s menu stays below the status bar and inside the screen ' + JSON.stringify(m1));
    await page.evaluate(() => { const b = [...document.querySelectorAll('.x93-mi')].find((x) => /More/.test(x.textContent)); b.click(); }); await page.waitForTimeout(600);
    const m2 = await page.evaluate(() => { const m = document.getElementById('aiMorePop'); const r = m.getBoundingClientRect(); return [r.top, r.bottom, innerHeight]; });
    ok(m2[0] >= 57 && m2[1] <= m2[2] - 9, '11.1: Ramz\'s More list (Your chats, memory, ideas) opens below the status bar and inside the screen ' + JSON.stringify(m2));
    const blur = await page.evaluate(() => [...document.querySelectorAll('.mini-top, #screen-ai .ai-top, .x96-bar, header.topbar, .x93-menu, #aiMorePop')].filter((e) => e.getClientRects().length).map((e) => getComputedStyle(e).backdropFilter).filter((b) => b && b !== 'none'));
    ok(blur.length === 0, '11.1: no blur at the top of the pages or in the menus ' + JSON.stringify(blur));
    ok(quiet(errors).length === 0, '11.1: no errors in the preview or the menus ' + quiet(errors).join(' | '));
    await browser.close();
  }

  {
    // 11.1: on an iPhone with a status bar, a page's title bar stays flush at the top while the page scrolls (no band, no text
    // showing through), the app's top bar is solid, pop-up messages are navy, and the detector uses one word count
    const { browser, ctx, page, errors } = await open({ ls: { mc_theme: 'light' }, viewport: { width: 390, height: 844 }, wait: 10 });
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 47, topMax: 47, bottom: 34, bottomMax: 34, left: 0, leftMax: 0, right: 0, rightMax: 0 } });
    await page.addInitScript(() => { Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' }); });
    await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(2500);
    await page.evaluate(START);
    const T = 'Moreover, education plays a crucial role in shaping society, highlighting the importance of collaboration. '.repeat(25);
    const bars = [];
    for (const go of ['openAidDetector', 'openHumanizer', 'openLookAndFeel']) {
      await page.evaluate(([g, t]) => { try { window[g](t); } catch (e) {} }, [go, T]); await page.waitForTimeout(500);
      for (const y of [600, 1800]) {
        await page.evaluate((y) => { window.scrollTo(0, y); document.querySelectorAll('.x88-sheet, #x88Look, .modal-body').forEach((e) => { if (e.getClientRects().length) e.scrollTop = y; }); }, y); await page.waitForTimeout(250);
        bars.push(await page.evaluate(() => {
          const bar = [...document.querySelectorAll('.x88-sheet-head, .modal-head')].find((h) => h.getClientRects().length && h.getBoundingClientRect().top < 5) || document.querySelector('.screen.active .mini-top');
          if (!bar) return 'none';
          const b = bar.getBoundingClientRect(), title = bar.querySelector('h1, h2, .mini-title, .modal-title, [class*=title]');
          const pts = [2, 30, Math.round(b.bottom) - 2].map((yy) => { const e = document.elementFromPoint(195, yy); return e && (bar.contains(e) || !!e.closest('.top59')); });
          const ok = b.top <= 1 && pts.every(Boolean) && (!title || title.getBoundingClientRect().top >= 47);
          return ok ? 'ok' : JSON.stringify([b.top, b.bottom, pts, title && title.getBoundingClientRect().top]); }));
      }
      await page.keyboard.press('Escape'); await page.evaluate(() => { try { closeLookAndFeel(); } catch (e) {} });
    }
    ok(await page.evaluate(() => document.documentElement.classList.contains('ios59')) && bars.every((b) => b === 'ok'), '11.1: on an iPhone, a scrolled page\'s or panel\'s title bar stays flush at the top, its title below the status bar, with nothing showing above or through it ' + bars.join(','));
    await page.evaluate(() => switchTab('tools')); await page.waitForTimeout(400);
    const tb = await page.evaluate(() => { const h = document.querySelector('header.topbar'); return ['::before', '::after'].map((p) => { const c = getComputedStyle(h, p); return [c.backdropFilter, c.backgroundColor, c.maskImage || c.webkitMaskImage || 'none']; }); });
    ok(tb.every(([f, bg, m]) => (f === 'none' || !f) && !/rgba\([^)]*,\s*0?\.\d+\)$/.test(bg) && m === 'none'), '11.1: the app\'s top bar and the band behind it are solid, with no blur or fade ' + JSON.stringify(tb));
    const toast = await page.evaluate(() => { showToast('Saved'); const t = document.querySelector('.toast'); const m = getComputedStyle(t).backgroundColor.match(/\d+/g).map(Number); const L = (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; return { bg: getComputedStyle(t).backgroundColor, L, blue: m[2] - m[0] }; });
    ok(toast.L > 0.08 && toast.blue > 20, '11.1: pop-up messages are navy, not near-black ' + JSON.stringify(toast));
    await page.waitForTimeout(3500);
    const hz = await page.evaluate((t) => { openHumanizer(t); document.getElementById('nwCheck').click(); document.getElementById('nwFix').click(); const said = document.getElementById('x97Said'); const shown = [...document.querySelectorAll('.toast.show')].length; return { said: said && !said.hidden ? said.textContent : '', shown }; }, T);
    ok(hz.said && hz.shown === 0, '11.1: the Humanizer says what changed in the page, not in a pop-up over the text ' + JSON.stringify(hz));
    const wc = await page.evaluate((t) => { openAidDetector(t); const under = document.getElementById('aidCount').textContent.match(/\d[\d,]*/)[0]; const res = document.getElementById('aidNum').textContent.match(/from ([\d,]+) words/)[1]; return [under, res]; }, T);
    ok(wc[0] === wc[1], '11.1: the detector shows one word count, under the box and in the result ' + JSON.stringify(wc));
    ok(quiet(errors).length === 0, '11.1: no errors on the iPhone checks ' + quiet(errors).join(' | '));
    await browser.close();
  }

  {
    // 11.1: the app rests when nobody touches it; notes nobody asked for are gone; open previews fill the screen edge to edge
    const { browser, page, errors } = await open({ ls: { mc_theme: 'light' }, viewport: { width: 390, height: 844 } });
    await page.evaluate(START); await page.waitForTimeout(13000);
    const busy = await page.evaluate(() => new Promise((res) => { let c = 0; const mo = new MutationObserver((l) => { c += l.length; }); mo.observe(document.body, { childList: true, subtree: true, attributes: true }); setTimeout(() => { mo.disconnect(); res(c); }, 3000); }));
    ok(busy < 30, '11.1: with nobody touching it, the app stops changing the page (it used to rework Home on every frame): ' + busy + ' changes in 3 seconds');
    await page.evaluate(() => { citeChatHistory.push({ content: '# Chapter\n\n## Part\n\n' + 'A line of the chapter. '.repeat(40), references: [] }); previewCiteChatMessage(citeChatHistory.length - 1); }); await page.waitForTimeout(800);
    const pv = await page.evaluate(() => { const p = document.querySelector('#docPreviewBody .word-page').getBoundingClientRect(), s = document.querySelector('#docPreviewBackdrop .modal-sheet').getBoundingClientRect(); const note = [...document.querySelectorAll('#docPreviewBody .rd59-tools > span')].filter((e) => e.getClientRects().length && !e.classList.contains('rd59-acts')).length; return { pageL: Math.round(p.left), pageW: Math.round(p.width), sheet: [Math.round(s.top), Math.round(s.width)], note, acts: [...document.querySelectorAll('#docPreviewBackdrop .modal-head .x98-act')].filter((b) => b.getClientRects().length).length === 2 }; });
    ok(pv.pageL === 0 && pv.pageW === 390 && pv.sheet[0] === 0 && pv.sheet[1] === 390 && pv.note === 0 && pv.acts, '11.4: an open Word preview is a full page on a phone (the page full width, from the top of the screen), with its actions and without the font and zoom note ' + JSON.stringify(pv));
    await page.evaluate(() => closeDocPreview());
    const gone = await page.evaluate(() => { const sel = ['#todayLine', '.pt64-foot', '#ptRamzLine', '#weRamzLine', '#aiHelloSub', '#chatsNote', '#actNote', '#pfNote', '.x88-note', '.h70-how']; return sel.filter((q) => [...document.querySelectorAll(q)].some((e) => e.getClientRects().length)); });
    ok(gone.length === 0, '11.1: notes and tips nobody asked for are gone ' + JSON.stringify(gone));
    ok(await page.evaluate(() => { try { SEARCH_ACTIONS.find((a) => a[0] === 'Survey links')[3](); } catch (e) {} return new Promise((r) => setTimeout(() => r([...document.querySelectorAll('#surveysPage *')].some((e) => e.children.length < 3 && /kept in your account until you delete them/.test(e.textContent) && /Privacy notice/.test(e.textContent) && e.getClientRects().length)), 700)); }), '11.1: the Survey links privacy note stays, as Achaw asked');
    ok(quiet(errors).length === 0, '11.1: no errors with notes taken out ' + quiet(errors).join(' | '));
    await browser.close();
  }

  {
    // 11.2: one slim bar on previews; actions for chosen words; Your files says what to do next; Home shows only what you can carry on with
    const { browser, page, errors } = await open({ ls: { mc_theme: 'light' }, viewport: { width: 390, height: 844 } });
    await page.evaluate(START); await page.waitForTimeout(1500);
    await page.evaluate(() => { citeChatHistory.push({ content: '# Chapter\n\n## Part one\n\nIn today’s fast-paced world, social media plays a crucial role in the lives of students.\n\n## Part two\n\n' + 'A line of the chapter. '.repeat(20), references: [] }); previewCiteChatMessage(citeChatHistory.length - 1); });
    await page.waitForTimeout(900);
    const bar = await page.evaluate(() => { const h = document.querySelector('#docPreviewBackdrop .modal-head'), r = h.getBoundingClientRect(); return { rows: [...document.querySelectorAll('#docPreviewBody .ap84-bar, #docPreviewBody .rd59-tools')].filter((e) => e.getClientRects().length).length, goto: !!h.querySelector('.x98-goto select'), acts: h.querySelectorAll('.x98-act').length, h: Math.round(r.height) }; });
    ok(bar.rows === 0 && bar.goto && bar.acts === 2 && bar.h < 120, '11.2: the Word preview keeps Go to, Open in Word and Download in its one slim bar ' + JSON.stringify(bar));
    const pb = await page.evaluate(() => { const p = [...document.querySelectorAll('#docPreviewBody p')].find((x) => /fast-paced/.test(x.textContent)); const r = p.getBoundingClientRect(); return { x: r.x + 30, y: r.y + r.height / 2 }; });
    await page.mouse.click(pb.x, pb.y, { button: 'right' }); await page.waitForTimeout(500);
    const sb = await page.evaluate(() => [...document.querySelectorAll('.x99-menu .x99-mi')].map((x) => x.textContent).join(', '));
    ok(/Copy/.test(sb) && /Select text/.test(sb) && /Ask Ramz1 point/.test(sb) && /AI detector/.test(sb) && !/Plainer/.test(sb), '11.3: pressing a paragraph in a preview opens the menu, with the cost on the one that uses points (' + sb + ')');
    const lit = await page.evaluate(() => !!document.querySelector('.x99-lift') && !!document.querySelector('.x99-lifted'));
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    ok(lit && await page.evaluate(() => !document.querySelector('.x99-menu') && !document.querySelector('.x99-lifted')), '11.3: the pressed paragraph lifts while the menu is open, and Escape closes it');
    await page.evaluate(() => { getSelection().removeAllRanges(); closeDocPreview(); }); await page.waitForTimeout(400);
    await page.evaluate(() => openHumanizer('In today’s fast-paced world, social media plays a crucial role in the lives of students.')); await page.waitForTimeout(700);
    await page.evaluate(() => { const t = document.querySelector('#screen-natural textarea'); t.focus(); t.setSelectionRange(0, t.value.length); }); await page.waitForTimeout(700);
    await page.click('.x99-chip'); await page.waitForTimeout(400);
    await page.evaluate(() => [...document.querySelectorAll('.x99-menu .x99-mi')].find((b) => /Plainer words/.test(b.textContent)).click()); await page.waitForTimeout(500);
    const plain = await page.evaluate(() => document.querySelector('#screen-natural textarea').value);
    ok(!/fast-paced|crucial role/.test(plain) && /social media/i.test(plain), '11.2: Plainer words changes chosen words in a box you write in, on the phone (' + plain + ')');
    await page.evaluate(() => { switchTab('home'); switchTab('activity'); }); await page.waitForTimeout(1200);
    const fe = await page.evaluate(() => { const e = document.getElementById('x98FilesEmpty'); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility === 'visible' && /Start something new/.test(e.textContent); });
    ok(fe, '11.2: Your files with nothing in it says so and offers Start something new');
    await page.evaluate(() => switchTab('home')); await page.waitForTimeout(800);
    const hs = await page.evaluate(() => ({ starter: [...document.querySelectorAll('#homeContinue .n70-s')].filter((e) => e.getClientRects().length).length, films: !!(document.getElementById('films70') && document.getElementById('films70').getClientRects().length), bg: document.documentElement.getAttribute('data-x94-bg') }));
    ok(hs.starter === 0 && !hs.films && hs.bg === 'plain', '11.8: Home shows no getting-started rows or film card, and its background is the look\'s own plain page ' + JSON.stringify(hs));
    // 11.2.1: eight films of the whole app in See it at work, and no guide sends anyone to the bottom bar
    await page.evaluate(() => { const a = SEARCH_ACTIONS.find((x) => x[0] === 'See it at work'); a[3](); }); await page.waitForTimeout(1200);
    const fl = await page.evaluate(() => ({ n: [...document.querySelectorAll('.x98-films .f70-card')].length, old: [...document.querySelectorAll('#filmsPage .f70-card')].length }));
    ok(fl.n === 8 && fl.old >= 13, '11.2.1: See it at work has the eight films of the app above the tool films ' + JSON.stringify(fl));
    ok(await page.evaluate(() => document.getElementById('f70H').textContent === 'The tools at work'), '11.2.1: the heading over the five tool films says what they are');
    await page.evaluate(() => document.querySelectorAll('.x98-films .f70-card')[6].click()); await page.waitForTimeout(1500);
    const fv = await page.evaluate(() => { const v = document.getElementById('f85Video'); return { src: v.getAttribute('src'), ok: v.readyState > 0 && v.videoWidth > 0, cap: document.querySelector('#f70Player .f70-cap').textContent, cta: document.querySelector('#f70Player .f70-cta').textContent }; });
    ok(/guide-7-research/.test(fv.src) && fv.ok && fv.cap === 'Research, step by step' && fv.cta === 'Open Research path', '11.2.1: a film of the app plays in the player, with its own name and button ' + JSON.stringify(fv));
    await page.evaluate(() => { document.getElementById('f85Video').pause(); document.querySelector('#f70Player .f70-cta').click(); }); await page.waitForTimeout(900);
    ok(await page.evaluate(() => document.querySelector('.screen.active').id !== 'screen-films'), '11.2.1: the film’s button opens the part of the app it shows');
    const gl = await page.evaluate(() => GUIDES.filter((g) => /the bar\b|in the bar|Text size/.test([g.line].concat(g.steps || []).join(' '))).map((g) => g.id));
    ok(gl.length === 0 || (gl.length === 1 && gl[0] === 'word'), '11.2.1: no guide mentions the bottom bar or Text size (the Word guide’s own bar is fine) ' + gl.join(','));
    ok(quiet(errors).length === 0, '11.2: no errors ' + quiet(errors).join(' | '));
    await browser.close();
  }

  {
    // 11.3: no notes under References (a left-out section is said once), every panel a whole page, a preview that shrinks to a card,
    // pages that end where they end, the long press menu on files, loading shapes, and the Research Book name
    const { browser, page, errors } = await open({ ls: { mc_theme: 'dark' }, viewport: { width: 1280, height: 800 } });
    await page.evaluate(START); await page.waitForTimeout(1200);
    ok(await page.evaluate(() => !!document.getElementById('x99Boot') || /x99Boot/.test(document.documentElement.innerHTML)), '11.3: the first screen is drawn as grey shapes of Home, not a spinner');
    await page.evaluate(() => { switchTab('ramzai'); try { setAIMode('cite'); } catch (e) {} }); await page.waitForTimeout(500);
    await page.click('#citeInput');   // 11.3.1: the message is for writing asked for on this page
    await page.evaluate(() => {
      citeChatHistory.push({ role: 'user', content: 'Write chapter one' });
      citeChatHistory.push({ content: '## 1.1 Background\n\nSocial media is common (Ali, 2025).', references: [{ text: 'Ali, A. (2025). Social media. *J*, 2(1), 4.' }], refTitle: 'References', sourceNote: 'Ramz checked every sentence twice against its papers’ own words. No paper found here supports “Sleep Hygiene”, so that section was left out.', evidence: [{}] });
      renderCiteChatMessages(); });
    await page.waitForTimeout(1200);
    const rf = await page.evaluate(() => { const r = document.querySelector('#citeChatMessages .cite-refs'); return { notes: [...r.querySelectorAll('.ref-note, .cite-refs-h small')].filter((e) => e.getClientRects().length).length, list: r.querySelectorAll('.ref-list li, li').length, msg: !!document.getElementById('x99Notice') || /Left out, because/.test(document.body.innerText) }; });
    ok(rf.notes === 0 && rf.list >= 1 && !rf.msg, '11.3.1: References show the list alone, and no message about a left-out section shows (the owner: "Take it out completely") ' + JSON.stringify(rf));
    // 11.3.1 (the owner, 23 Dec: "Why am I seeing this", the message over Home): a piece read back from before never shows it,
    // not on Home, Tools or Ramz, not after the app is opened again; a new piece shows it once in Ramz, and leaving Ramz takes it away
    {
      const on = () => page.evaluate(() => !!document.getElementById('x99Notice') || /Left out, because|couldn’t be checked\. Check their|have no source\. Check them/.test(document.body.innerText));
      try { saveChats(); } catch (e) {}
      const seen = [];
      for (let r = 0; r < 2; r++) {
        await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(4500); await page.evaluate(START); await page.waitForTimeout(800);
        const saved = await page.evaluate(() => citeChatHistory.length);
        await page.evaluate(() => switchTab('home')); await page.waitForTimeout(500); const h = await on();
        await page.evaluate(() => switchTab('tools')); await page.waitForTimeout(500); const t = await on();
        await page.evaluate(() => { switchTab('ramzai'); try { setAIMode('cite'); } catch (e) {} }); await page.waitForTimeout(900); const z = await on();
        seen.push({ saved, home: h, tools: t, ramz: z });
      }
      ok(seen.every((x) => x.saved >= 2 && !x.home && !x.tools && !x.ramz), '11.3.1: opening the app with an old left-out piece in the saved chat shows no message on Home, Tools or Ramz (laptop), also when opened again ' + JSON.stringify(seen));
      await page.click('#citeInput');
      await page.evaluate(() => { citeChatHistory.push({ role: 'user', content: 'Write chapter two' }); citeChatHistory.push({ content: '## 2.1 Method\n\nA new piece.', references: [{ text: 'Boateng, K. (2024). Sleep.' }], refTitle: 'References', sourceNote: 'No paper found here supports “Screen Time at Night”, so that section was left out.' }); renderCiteChatMessages(); });
      await page.waitForTimeout(1200);
      const inRamz = await on();
      await page.evaluate(() => switchTab('home')); await page.waitForTimeout(600); const home = await on();
      ok(!inRamz && !home, '11.3.1: a newly finished piece with a left-out section shows no message either, in Ramz or on Home ' + JSON.stringify({ inRamz, home }));
    }
    await page.evaluate(() => openLookAndFeel()); await page.waitForTimeout(800);
    const lf = await page.evaluate(() => { const d = document.querySelector('dialog.x88-sheet[open]'), r = d.getBoundingClientRect(), tb = document.querySelector('header.topbar').getBoundingClientRect(); return { page: d.classList.contains('x99-page'), left: Math.round(r.left), right: Math.round(innerWidth - r.right), top: Math.round(r.top), tb: Math.round(tb.bottom), same: [...d.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Same as this device'), phone: [...d.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Same as phone') }; });
    ok(lf.page && lf.left === 248 && lf.right === 0 && lf.top >= lf.tb && lf.same && !lf.phone, '11.3: Look and feel opens as a whole page beside the list on a laptop, and says Same as this device ' + JSON.stringify(lf));
    // 11.8: browsers that draw ::-webkit-scrollbar (Chrome, Edge, Safari) get the slim 8px bar with no arrow ends; the others the standard thin one
    const sbw = await page.evaluate(() => { const d = document.querySelector('dialog.x88-sheet[open]'), cs = getComputedStyle(d);
      if (!CSS.supports('selector(::-webkit-scrollbar)')) return cs.scrollbarWidth;
      const w = getComputedStyle(d, '::-webkit-scrollbar').width, btn = getComputedStyle(d, '::-webkit-scrollbar-button').display;
      return cs.scrollbarWidth === 'auto' && w === '8px' && btn === 'none' ? 'thin' : cs.scrollbarWidth + ' ' + w + ' ' + btn; });
    ok(sbw === 'thin', '11.3: scroll bars are slim, with no arrow ends (' + sbw + ')');
    await page.evaluate(() => document.querySelector('dialog.x88-sheet[open]').close());
    await page.evaluate(() => { citeChatHistory.push({ content: '# Chapter\n\n' + 'A line of the chapter. '.repeat(40), references: [] }); previewCiteChatMessage(citeChatHistory.length - 1); });
    await page.waitForTimeout(1200);
    const pv = await page.evaluate(() => { const r = document.querySelector('#docPreviewBackdrop .modal-sheet').getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), shrink: !!document.querySelector('#docPreviewBackdrop .x99-shrink') }; });
    ok(pv.w < 1280 && pv.h < 800 && pv.shrink, '11.3: a preview opens over the page, not over the whole screen, with a button to make it small ' + JSON.stringify(pv));
    await page.click('#docPreviewBackdrop .x99-shrink'); await page.waitForTimeout(500);
    const mn = await page.evaluate(() => ({ card: !!document.querySelector('#x99Mini.on'), hid: getComputedStyle(document.getElementById('docPreviewBackdrop')).display }));
    await page.click('#x99Mini .x99-mini-open'); await page.waitForTimeout(500);
    const back = await page.evaluate(() => ({ open: getComputedStyle(document.getElementById('docPreviewBackdrop')).display, card: !!document.querySelector('#x99Mini.on') }));
    ok(mn.card && mn.hid === 'none' && back.open === 'flex' && !back.card, '11.3: the preview shrinks to a small file card, and the card opens it again ' + JSON.stringify([mn, back]));
    await page.evaluate(() => closeDocPreview());
    await page.evaluate(() => Promise.resolve(keepFile(new Blob(['Made-up notes for a test.'], { type: 'text/plain' }), 'Test notes.txt', 'Notes')).catch(() => {}));
    await page.evaluate(() => { const t = document.getElementById('x94Tour'); if (t && !t.hidden) document.getElementById('x94Skip').click(); switchTab('home'); switchTab('activity'); actRender(); }); await page.waitForTimeout(1500);
    await page.waitForSelector('.act-row', { timeout: 6000 }).catch(() => {});
    const row = await page.$('.act-row');
    if (row) { const rb = await row.boundingBox(); await page.mouse.click(rb.x + 80, rb.y + rb.height / 2, { button: 'right' }); await page.waitForTimeout(1200); }
    const fm = await page.evaluate(() => [...document.querySelectorAll('.x99-menu .x99-mi')].map((b) => b.textContent));
    ok(fm.some((t) => /^Download/.test(t)) && fm.some((t) => /^Remove/.test(t)), '11.3: pressing a saved file opens its menu beside it, with Download and Remove ' + fm.join(', '));
    await page.keyboard.press('Escape');
    await page.evaluate(() => switchTab('home')); await page.waitForTimeout(700);
    const hn = await page.evaluate(() => ({ old: document.body.innerText.indexOf('Research handout'), book: document.body.innerText.indexOf('Research Book') }));
    ok(hn.old === -1 && hn.book >= 0, '11.3: the app says Research Book, never Research handout ' + JSON.stringify(hn));
    ok(quiet(errors).length === 0, '11.3: no errors ' + quiet(errors).join(' | '));
    await browser.close();
  }
  {
    const { browser, page } = await open({ ls: { mc_theme: 'light' }, viewport: { width: 390, height: 844 } });
    await page.evaluate(START); await page.waitForTimeout(1200);
    const ends = await page.evaluate(async () => { const out = {}; for (const [k, c] of [['ramz', () => switchTab('ramzai')], ['files', () => openActivityPage()]]) { c(); await new Promise((r) => setTimeout(r, 900)); out[k] = document.scrollingElement.scrollHeight - innerHeight; } return out; });
    ok(ends.ramz <= 0 && ends.files <= 0, '11.3: a short page doesn’t scroll past its end ' + JSON.stringify(ends));
    await browser.close();
  }

  {
    // 11.3.3: the full check. Laptop Home ends with its content; one page header; no leftover notes; no Meetings row while it is off
    const { browser, page } = await open({ ls: { mc_theme: 'light' }, viewport: { width: 1280, height: 800 } });
    await page.evaluate(START); await page.waitForTimeout(2600);
    const home = await page.evaluate(() => { switchTab('home'); const last = [...document.querySelectorAll('#screen-home > *')].filter((e) => e.offsetParent).pop(); return document.scrollingElement.scrollHeight - Math.round(last.getBoundingClientRect().bottom + scrollY); });
    ok(home < 120, '11.3.3: Home on a laptop ends where its last card ends (' + home + 'px under it)');
    const off = await page.evaluate(() => meetConfig().then((c) => !(c && c.enabled)));
    const meet = await page.evaluate(() => { switchTab('tools'); return [...document.querySelectorAll('.meet-entry')].filter((e) => e.getClientRects().length).length; });
    ok(!off || meet === 0, '11.3.3: no Meetings row leads to a page that is switched off (' + meet + ' shown)');
    const path = await page.evaluate(() => new Promise((r) => { openPath ? openPath() : switchTab('path'); setTimeout(() => { const t = document.querySelector('#screen-path .mini-top .mini-title'), big = document.querySelector('#screen-path .s70-title'); r([t && t.getClientRects().length && t.textContent.trim(), big ? big.getClientRects().length : 0]); }, 900); })).catch(() => page.evaluate(() => { switchTab('path'); const t = document.querySelector('#screen-path .mini-top .mini-title'); return [t && t.getClientRects().length && t.textContent.trim(), 0]; }));
    ok(path[0] && !path[1], '11.3.3: Research path has one title, in the top bar ' + JSON.stringify(path));
    const notes = await page.evaluate(() => [...document.querySelectorAll('.x96-empty figcaption, #surveysPage .s70-head .s70-sub, #surveysPage .v75-empty > p, #docPreviewBody .word-tools > span:first-child')].filter((e) => e.getClientRects().length).length);
    ok(notes === 0, '11.3.3: no leftover notes under examples, on Survey links or in the Word preview (' + notes + ')');
    const bars = await page.evaluate(() => new Promise((r) => { switchTab('activity'); setTimeout(() => { const b = document.querySelector('#screen-activity > .x99-pt'); r(!!(b && b.getClientRects().length && b.querySelector('.mini-x') && b.querySelector('.x98-home') && b.querySelector('.mini-title').textContent.trim())); }, 1400); }));
    ok(bars, '11.3.3: Your files has the same page bar as every page: Back, its name, Home');
    const book = await page.evaluate(() => { switchTab('home'); const g = document.querySelector('#x90HoCard .x96-glyph'); if (!g) return 'none'; const c = getComputedStyle(g).backgroundColor; return c === 'rgba(0, 0, 0, 0)' || c === 'transparent' ? 'clear' : c; });
    ok(book === 'clear' || book === 'none', '11.3.3: the Research Book row has no gold tile behind its icon (' + book + ')');
    await page.setViewportSize({ width: 360, height: 760 });
    const word = await page.evaluate(() => new Promise((r) => { switchTab('ramzai'); rzPanel(true); setTimeout(() => { const m = document.querySelector('.rz-mode[data-mode=research]'); const s = m && [...m.querySelectorAll('span')].find((e) => !e.classList.contains('sch-lock')); r(s ? [s.scrollWidth <= s.clientWidth + 1, s.textContent.trim()] : [false, 'none']); }, 900); }));
    ok(word[0], '11.3.3: the whole word Research shows in Ramz’s panel on a narrow phone ' + JSON.stringify(word));
    await browser.close();
  }

  // 11.4: in French, each tool keeps its own icon (picked from what it does, not its English name), the day letters are French,
  // Tools' groups keep their coloured dots, and a long whole-page panel (Look and feel) scrolls to its end
  {
    const { browser, page } = await open({ ls: { ah95_lang: 'fr', mc_theme: 'light' }, viewport: { width: 390, height: 844 } });
    await page.evaluate(START); await page.evaluate(() => { try { closeWhatsNew(); } catch (e) {} switchTab('ramzai'); rzPanel(true); }); await page.waitForTimeout(600);
    const ics = await page.evaluate(() => ['openAutoResearch()', 'openManualResearch()', 'resOpen()', 'ccOpen()', 'cwOpen()', 'rzChats()', 'openLibrary()'].map((o) => { const r = document.querySelector('#rzPanel [onclick="' + o + '"]'); const g = r && r.querySelector('[data-ic]'); return g ? g.dataset.ic : '-'; }).join(','));
    ok(ics === 'autowrite,manualwrite,results,footnotes,tidy,chats,library', '11.4: in French, Ramz\'s panel shows each tool\'s own icon: ' + ics);
    await page.evaluate(() => { rzPanel(false); switchTab('tools'); }); await page.waitForTimeout(900);
    const dots = await page.evaluate(() => ['toolsFilesH', 'toolsWriteH', 'toolsResearchH', 'toolsPlanH'].filter((id) => { const h = document.getElementById(id); return h && h.firstElementChild && h.firstElementChild.tagName === 'I'; }).length);
    ok(dots === 4, '11.4: in French, every Tools group keeps its coloured dot (' + dots + ' of 4)');
    await page.evaluate(() => openExamDates()); await page.waitForTimeout(900);
    const days = await page.evaluate(() => [...document.querySelectorAll('.x96-days > i')].filter((e) => e.getClientRects().length).map((e) => e.textContent).join(''));
    ok(days === 'LMMJVSD', '11.4: in French, the Exam dates example has French day letters: ' + days);
    await page.evaluate(() => { try { miniClose(); } catch (e) {} document.querySelectorAll('.modal-backdrop').forEach((b) => b.classList.remove('show', 'open')); openLookAndFeel(); }); await page.waitForTimeout(900);
    await page.mouse.move(195, 600); await page.mouse.wheel(0, 3000); await page.waitForTimeout(700);
    const lf = await page.evaluate(() => { const d = document.getElementById('x88Look'); const last = [...d.querySelectorAll('.x88-sheet-body > *')].filter((e) => e.getClientRects().length).pop(); return [d.scrollTop, last ? Math.round(last.getBoundingClientRect().bottom) : -1, Math.round(d.querySelector('.x88-sheet-head').getBoundingClientRect().top)]; });
    ok(lf[0] > 100 && lf[1] <= 844 && lf[2] <= 1, '11.4: Look and feel scrolls to its end on a phone, with its title bar still at the top ' + JSON.stringify(lf));
    const v115 = await page.evaluate(() => {
      const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:0;top:0;width:390px'; document.body.appendChild(box);
      box.innerHTML = '<div class="snackbar">x</div><button class="tpl-pcard" data-sch="open">x</button><button class="tpl-pcard" data-sch="1">x</button>';
      const al = document.getElementById('activityList') || box; const row = document.createElement('div'); row.className = 'act-row'; row.innerHTML = '<div class="act-txt"><strong>A very long file name that goes on and on past the edge.pptx</strong><small>Slide Studio deck</small></div>'; al.appendChild(row);
      const sn = getComputedStyle(box.querySelector('.snackbar')).backgroundColor; const open = getComputedStyle(box.querySelector('[data-sch=open]'), '::after').display; const shut = getComputedStyle(box.querySelector('[data-sch="1"]'), '::after').display;
      const ws = getComputedStyle(row.querySelector('strong')).whiteSpace; showToast('10 things fewer to look at now'); const t = (document.querySelector('.toast') || {}).textContent || '';
      const ink = document.createElement('div'); ink.style.background = 'var(--lk-ink)'; box.appendChild(ink); const lk = getComputedStyle(ink).backgroundColor;
      row.remove(); box.remove(); return { sn, lk, open, shut, ws, t };
    });
    ok(v115.sn === v115.lk, '11.8: the Undo pop-up in Slide Studio has the look\'s ink colour like every other pop-up ' + v115.sn + ' ' + v115.lk);
    ok(v115.open === 'none' && v115.shut !== 'none', '11.5: designs you can already use show no lock, designs you can\'t keep theirs ' + JSON.stringify([v115.open, v115.shut]));
    ok(v115.ws === 'normal', '11.5: Your files shows a file\'s whole name ' + v115.ws);
    ok(!/things fewer/.test(v115.t) && /10/.test(v115.t), '11.5: the Humanizer message reads plainly in French: ' + v115.t);
    await browser.close();
  }

  console.log(fails ? fails + ' FAILED' : 'ALL PASS');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
