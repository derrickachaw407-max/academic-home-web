// The chat on a slow phone: the processor six times slower. A chat of 80 messages has to open, type and scroll about as quickly as a chat
// of four, because only the messages near the ones in view are drawn. The times themselves depend on the computer, so what is checked is the
// long chat against the short one. Run it on its own: anything else running on the computer makes the times worse.
const { open } = require('./harness');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'PASS ' : 'FAIL ') + m + ' ' + JSON.stringify(x)); if (!c) fails++; };
const run = async (pairs) => {
  const c = await open(), { page } = c, cdp = await c.ctx.newCDPSession(page), r = {};
  await page.evaluate((n) => { for (let i = 0; i < n; i++) remyChatHistory.push({ role: 'user', content: 'Question ' + i + ' about sampling', at: Date.now() - 1e6 }, { role: 'assistant', content: 'Answer ' + i + '. ' + 'A small study can still be useful. '.repeat(8) + '\n\n1. **One** thing\n2. **Two** things', at: Date.now() - 1e6 }); renderRemyChatMessages(); }, pairs); await page.waitForTimeout(800); await c.load(); await page.waitForTimeout(1500);
  await page.evaluate(() => switchTab('home')); await page.waitForTimeout(1500); await cdp.send('Performance.enable'); let was = 0;
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 }); const take = async () => { const n = (await cdp.send('Performance.getMetrics')).metrics.find((x) => x.name === 'TaskDuration').value * 1000, d = Math.round(n - was); was = n; return d; }; await take();
  r.open = await page.evaluate(async () => { const t = performance.now(); switchTab('ramzai'); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return Math.round(performance.now() - t); }); await page.waitForTimeout(3000); await take();
  await page.focus('#remyInput'); await page.waitForTimeout(800); await take(); for (const ch of 'how does photosynthesis') { await page.keyboard.type(ch); await page.waitForTimeout(60); } r.typing = await take();
  r.frame = await page.evaluate(async () => { const p = document.querySelector('#aiRemyPanel'), d = []; let last = performance.now(); for (let i = 0; i < 60; i++) { p.scrollTop -= 60; await new Promise(requestAnimationFrame); const n = performance.now(); d.push(n - last); last = n; } d.sort((a, b) => a - b); return Math.round(d[30]); }); await take();
  await page.evaluate(() => { const p = document.querySelector('#aiRemyPanel'); p.scrollTop = p.scrollHeight; }); await page.waitForTimeout(500); await page.fill('#remyInput', 'how does photosynthesis work'); await page.press('#remyInput', 'Enter'); await page.waitForTimeout(100); await c.idle(); r.answer = await take();
  r.errors = c.errors.length; await c.browser.close(); return r;
};
(async () => {
  const s = await run(2), l = await run(40); console.log('four messages ' + JSON.stringify(s) + '\neighty messages ' + JSON.stringify(l));
  ok(l.open < s.open * 1.7 + 100, 'a long chat opens about as quickly as a short one', [s.open, l.open]); ok(l.typing < s.typing * 1.8 + 200, 'typing in it is about as quick', [s.typing, l.typing]);
  ok(l.frame <= 34, 'it scrolls smoothly: milliseconds between two pictures', l.frame); ok(l.answer < s.answer * 1.8 + 200, 'an answer is written about as quickly in it', [s.answer, l.answer]);
  ok(!s.errors && !l.errors, 'no errors', [s.errors, l.errors]); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.log(e); process.exit(1); });
