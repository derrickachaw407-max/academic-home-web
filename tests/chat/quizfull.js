// 12.1: the practice quiz opened full screen (seen on an iPhone, Dec 30): its own ground and colours, nothing at the screen's edges,
// no empty blink on the way in or out. Pictures go to OUT (default /tmp/rs/qf). Run: node tests/chat/quizfull.js
const path = require('path'); const { open } = require('./harness'); const SHOTS = path.join(__dirname, 'shots'), G = module.exports = {};
const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148', AND = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/160.0 Mobile Safari/537.36';
const S = { 'an iPhone': { w: 414, h: 848, inset: { top: 48, bottom: 34 }, screen: { width: 414, height: 896 }, ua: IOS, icon: true, kb: 484, pan: 90 }, 'an Android phone': { w: 412, h: 915, ua: AND, kb: 560, pan: 0 }, 'a smaller iPhone': { w: 390, h: 797, inset: { top: 47, bottom: 34 }, screen: { width: 390, height: 844 }, ua: IOS, icon: true, kb: 460, pan: 90 }, 'an iPad': { w: 820, h: 1180, ua: IOS.replace('iPhone;', 'iPad;'), kb: 800, pan: 0 }, 'a laptop': null };
const Q = [{ question: 'A town council hires a professional to design a bridge that must carry a certain load, fit within a fixed budget, and be built within eighteen months. How would this role be distinguished from that of a pure scientist studying the physics of structural loads?', type: 'short_answer', options: [], correct_answer: 'The engineer builds within limits.', explanation: 'Engineering uses science under limits of cost and time.', difficulty: 'easy' }, { question: 'Which of these is a main branch of engineering?', type: 'multiple_choice', options: ['Civil', 'History', 'Poetry', 'Law'], correct_answer: 'Civil', explanation: 'It deals with bridges and roads.', difficulty: 'easy' }, { question: 'What does a load mean for a bridge?', type: 'short_answer', options: [], correct_answer: 'The forces it has to carry.', explanation: 'Its own weight and the traffic on it.', difficulty: 'medium' }];
async function on(name) {
  const o = S[name], c = await open(o ? { shape: o, ua: o.ua } : { size: 'laptop' }), { page } = c;
  if (o && o.inset) { const cdp = await c.ctx.newCDPSession(page); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: o.inset }); await c.ctx.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true })); await c.load(); }
  c.o = o || {}; return c;
}
async function quizOn(c) {
  const { page } = c; await c.send('make a quiz on photosynthesis'); await page.waitForSelector('.rp-go'); await page.click('.rp-go'); await page.waitForSelector('.rzc-j-ready'); await page.click('.rzc-job [data-rz="open"]'); await page.waitForFunction(() => { const q = document.querySelector('#quizPractice'); return q && q.getClientRects().length && window.quizGeneratedData !== null; });
  c.quiz = async () => { await page.evaluate((q) => { quizGeneratedData.questions = JSON.parse(JSON.stringify(q)); startQuizPractice(); document.querySelector('#aiQuizPanel').scrollTop = 0; }, Q); await page.waitForTimeout(150); }; await c.quiz(); await page.waitForTimeout(500);
}
const OUT = process.env.OUT || '/tmp/rs/qf', TAG = process.env.TAG || 'now', fs = require('fs'); fs.mkdirSync(OUT, { recursive: true });
const LOOKS = (process.env.LOOKS || 'folders').split(','), THEMES = (process.env.THEMES || 'light').split(',');
(async () => {
  let bad = 0; const ok = (g, m, d) => { console.log((g ? 'PASS ' : 'FAIL ') + m + (g ? '' : ' ' + JSON.stringify(d || ''))); if (!g) bad++; };
  for (const name of (process.env.DEVICES || 'an iPhone,an Android phone,an iPad,a laptop').split(',')) for (const look of LOOKS) for (const theme of THEMES) {
    const c = await on(name), { page } = c; const tag = name.replace(/^an? /, '').replace(/ /g, '-') + '-' + look + '-' + theme;
    await page.evaluate(([l, t]) => { try { localStorage.setItem('ah_design', l); localStorage.setItem('mc_theme', t); } catch (e) {} }, [look, theme]); await c.load();
    await quizOn(c);
    await page.screenshot({ path: `${OUT}/${TAG}-${tag}-1-in-chat.png` });
    // frames while it grows: is the screen ever empty?
    const blank = await page.evaluate(() => new Promise((res) => {
      const g = document.querySelector('#quizOutput .x93-grow'); if (!g) return res({ nogrow: true }); const seen = []; let n = 0;
      const look = () => { const e = document.elementFromPoint(innerWidth / 2, innerHeight / 2); const q = document.querySelector('#quizOutput'); seen.push(!!(q && q.getClientRects().length && e && (q.contains(e) || e.closest('#x93Full')))); if (++n < 40) requestAnimationFrame(look); else res({ frames: seen.length, empty: seen.filter((x) => !x).length }); };
      g.click(); requestAnimationFrame(look); }));
    await page.waitForTimeout(700); await page.screenshot({ path: `${OUT}/${TAG}-${tag}-2-full.png` });
    const m = await page.evaluate(() => {
      const q = document.querySelector('#quizOutput'), f = document.querySelector('#x93Full'), cs = (e) => getComputedStyle(e), r = (e) => e.getBoundingClientRect();
      const bg = (e) => { while (e && e !== document.documentElement) { const b = cs(e).backgroundColor; if (b && b !== 'rgba(0, 0, 0, 0)' && b !== 'transparent') return b; e = e.parentElement; } return 'none'; };
      const head = q.querySelector('.quiz-title-block'), show = [...q.querySelectorAll('button')].find((b) => /Show answer/.test(b.textContent));
      const edge = [...q.querySelectorAll('.quiz-title-block *, button')].filter((e) => e.getClientRects().length).map((e) => [e.textContent.trim().slice(0, 20), Math.round(r(e).left), Math.round(innerWidth - r(e).right)]).filter((x) => x[1] < 8 || x[2] < 8);
      return { full: !f.hidden, ground: bg(q.querySelector('.quiz-question, .qp-q, #qpQuestion') || q), headBg: head ? bg(head) : null, show: show ? cs(show).backgroundColor : null, edge: edge.slice(0, 6), cut: head ? head.scrollWidth > head.clientWidth + 1 : null };
    });
    console.log(tag, JSON.stringify({ blank, m }));
    await page.click('#x93Shrink'); await page.waitForTimeout(700); await page.screenshot({ path: `${OUT}/${TAG}-${tag}-3-back.png` });
    await c.browser.close();
  }
  console.log(bad ? bad + ' FAILED' : 'done');
})();
