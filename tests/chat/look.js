// One design (11.6.3, asked for on Dec 25: "a color and font blend fix"): Ramz's chat, the quiz, flashcards and exam mode in every look of
// the app. Every word can be read on what it stands on (4.5 to 1; big letters 3 to 1), one font for all that is read or pressed, the
// heading font only for a page's title, Times New Roman only on a draft to hand in, and one colour for the one thing to do next.
const path = require('path'); const { open } = require('./harness'); const SHOTS = path.join(__dirname, 'shots'), G = module.exports = {};
const Q = [{ question: 'What does a load mean for a bridge?', type: 'short_answer', options: [], correct_answer: 'The forces it has to carry.', explanation: 'Its own weight and the traffic on it.', difficulty: 'medium' }, { question: 'Which of these is a main branch of engineering?', type: 'multiple_choice', options: ['Civil', 'History', 'Poetry', 'Law'], correct_answer: 'Civil', explanation: 'It deals with bridges and roads.', difficulty: 'easy' }];
const measure = () => {
  const P = (c) => { let v = (c.match(/[\d.]+/g) || [0, 0, 0, 0]).map(Number); if (/^color\(srgb/.test(c)) v = [v[0] * 255, v[1] * 255, v[2] * 255, v[3]]; return [v[0], v[1], v[2], v[3] === undefined ? 1 : v[3]]; }, over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const L = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const faint = [], fonts = {}, seen = new Set(), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) {
    const t = n.nodeValue.trim(), e = n.parentElement; if (!t || !e || seen.has(e) || /SCRIPT|STYLE|OPTION/.test(e.tagName) || e.closest('.w-brand, .sr-only, button[disabled], [aria-disabled=true]')) continue; seen.add(e);
    const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (b.width < 2 || b.height < 2 || b.bottom < 0 || b.top > innerHeight || b.right < 0 || b.left > innerWidth) continue;
    const s = getComputedStyle(e), top = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, b.left + b.width / 2)), Math.min(innerHeight - 1, Math.max(0, b.top + b.height / 2))); if (s.visibility === 'hidden' || !top || !(e.contains(top) || top.contains(e))) continue;
    const st = []; let op = 1; for (let k = e; k; k = k.parentElement) { const q = getComputedStyle(k), c = P(q.backgroundColor); op *= Number(q.opacity); if (c[3] > 0) st.push(c); if (c[3] >= 1) break; }
    let on = st.length && st[st.length - 1][3] >= 1 ? st.pop() : P(getComputedStyle(document.documentElement).backgroundColor); while (st.length) on = over(st.pop(), on);
    const fg = P(s.color); fg[3] *= op; const a = L(over(fg, on)), z = L(on), cr = (Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05), px = parseFloat(s.fontSize), big = px >= 24 || (px >= 18.6 && Number(s.fontWeight) >= 700);
    const f = s.fontFamily.split(',')[0].replace(/"/g, ''), own = !!e.closest('.rzc-k-draft .rzc-paper'); (fonts[own ? 'draft: ' + f : f] = fonts[own ? 'draft: ' + f : f] || []).push(t.slice(0, 20)); if (cr < (big ? 3 : 4.5)) faint.push([cr.toFixed(2), t.slice(0, 24), e.className]);
  }
  const main = [...new Set([...document.querySelectorAll('.btn-primary, .rzc-go, #qpRevealBtn, .rzc-u .rzc-p')].filter((e) => e.getClientRects().length && !e.disabled && !e.closest('[hidden]')).map((e) => getComputedStyle(e).backgroundColor))];
  return { faint, fonts, main };
};
const LOOKS = { 'Navy Gold, light': ['light'], 'Navy Gold, dark': ['dark'], Paper: ['light', 'paper', 'clay', 'classic'], 'Book Navy': ['dark', 'cover'], Emerald: ['dark', 'emerald'], 'Ocean, light': ['light', '', 'ocean'], 'Rose, light': ['light', '', 'rose'] };
G.look = async (ok) => {
  const left = Object.keys(LOOKS), one = async (name) => {
    const [scheme, preset, accent, font] = LOOKS[name], c = await open({ scheme, ls: Object.assign({}, preset ? { ah92_preset: preset } : {}, accent || font ? { ah88_look: JSON.stringify({ accent: accent || 'gold', font: font || 'modern' }) } : {}) }), { page } = c, all = { faint: [], fonts: {}, main: new Set() };
    const look = async (where) => { await page.waitForTimeout(300); await page.waitForFunction(() => !document.getAnimations().some((x) => x.playState === 'running' && x.effect.getTiming().iterations !== Infinity), null, { timeout: 4000 }).catch(() => {}); const m = await page.evaluate(measure); m.faint.forEach((x) => all.faint.push([where].concat(x))); Object.keys(m.fonts).forEach((f) => (all.fonts[f] = all.fonts[f] || []).push(where + ': ' + m.fonts[f][0])); m.main.forEach((x) => all.main.add(x)); };
    const click = (sel) => page.evaluate((s) => { const e = [...document.querySelectorAll(s)].filter((x) => x.getClientRects().length)[0]; if (e) e.click(); return !!e; }, sel);
    await page.waitForFunction(() => !document.querySelector('.toast.show'), null, { timeout: 6000 }).catch(() => {});
    await c.ask('how does photosynthesis work'); await look('chat'); await c.ask('write an email to my lecturer'); await look('draft'); await c.ask('check me on the stages'); await click('.rzc-opt'); await look('question'); await c.ask('what is the difference between mitosis and meiosis'); await look('table'); await page.screenshot({ path: path.join(SHOTS, 'look-' + name.replace(/\W+/g, '-').toLowerCase() + '.png') });
    await c.send('make a quiz on photosynthesis'); await page.waitForSelector('.rp-go'); await page.click('.rp-go'); await page.waitForSelector('.rzc-j-ready'); await look('card'); await page.click('.rzc-job [data-rz="open"]'); await page.waitForFunction(() => document.querySelector('#quizPractice'));
    const quiz = () => page.evaluate((q) => { quizGeneratedData.questions = JSON.parse(JSON.stringify(q)); startQuizPractice(); }, Q); await quiz(); await look('quiz'); await click('#qpRevealBtn'); await look('answer'); await quiz(); await click('#qp60Skip'); await page.evaluate(() => { const b = [...document.querySelectorAll('.qp-option')].filter((x) => /History/.test(x.innerText))[0]; if (b) b.click(); }); await look('wrong'); await click('#q70All'); await look('all questions');
    await quiz(); await click('.st-modes > :first-child'); await page.waitForTimeout(250); await click('#studySession .btn-primary'); await look('flashcards'); await click('#studySession [aria-label^=Close]'); await page.waitForTimeout(350); await click('.st-modes > :last-child'); await look('exam'); await page.evaluate(() => { const b = [...document.querySelectorAll('button')].filter((b) => /Start the exam/.test(b.innerText))[0]; if (b) b.click(); }); await look('exam on');
    ok(!all.faint.length, name + ': every word can be read on what it stands on', all.faint.slice(0, 8));
    const f = Object.keys(all.fonts), text = font === 'classic' ? 'AH Caslon Text' : 'Manrope', odd = f.filter((x) => !(x === text || x === 'draft: Times New Roman' || (x === 'AH Caslon' && all.fonts[x].every((y) => /^exam: Exam mode/.test(y))))); ok(f.includes(text) && f.includes('draft: Times New Roman') && !odd.length, name + ': one font for all that is read or pressed, Times New Roman only on a draft', odd.map((x) => [x, all.fonts[x].slice(0, 5)]));
    ok(all.main.size === 1, name + ': one colour for the one thing to do next', [...all.main]); ok(!c.errors.length, name + ': no errors', c.errors); await c.browser.close();
  }, lane = async () => { while (left.length) await one(left.shift()); };
  await Promise.all([lane(), lane()]);
};
