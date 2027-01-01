// 12.1: four plain faults in Ramz's chat seen on a real iPhone (Dec 30): the round down button over words, a long wall of
// suggestion buttons, answers in two different grounds, and a flat strip under the message box. Pictures in OUT.
const { open } = require('./harness');
const OUT = process.env.OUT || '/tmp/rs/rz', TAG = process.env.TAG || 'now';
const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148', AND = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/160.0 Mobile Safari/537.36';
const S = { 'an iPhone': { w: 414, h: 848, inset: { top: 48, bottom: 34 }, screen: { width: 414, height: 896 }, ua: IOS, icon: true }, 'an Android phone': { w: 412, h: 915, ua: AND }, 'an iPad': { w: 820, h: 1180, ua: 'Mozilla/5.0 (iPad; CPU OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148', inset: { top: 24, bottom: 20 } } };
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'PASS ' : 'FAIL ') + m + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  for (const name of (process.env.DEVICES || 'an iPhone,an Android phone,an iPad,a laptop').split(',')) for (const look of (process.env.LOOKS || 'folders,cover').split(',')) {
    const o = S[name]; const c = await open(o ? { shape: o, ua: o.ua, ls: { ah_design: look } } : { size: 'laptop', ls: { ah_design: look } }), { page } = c;
    if (o && o.inset) { const cdp = await c.ctx.newCDPSession(page); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: o.inset }); await c.load(); }
    const tag = `${TAG}-${name.replace(/^an? /, '').replace(/ /g, '-')}-${look}`;
    try {
      await page.evaluate(() => { try { closeWhatsNew(); } catch (e) {} switchTab('ai'); }); await page.waitForTimeout(1500);
      for (const q of ['What is engineering?', 'Explain more simply', 'Give an example', 'What is the difference between coding and programming?']) await c.ask(q);
      await page.waitForTimeout(800);
      // the suggestion buttons after the last answer
      const chips = await page.evaluate(() => { const v = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'; const f = [...document.querySelectorAll('#remyChatMessages .remy-followups')].filter(v).pop(); return f ? [...f.querySelectorAll('button')].filter(v).map((b) => b.innerText.trim()) : []; });
      ok(chips.length <= 4, `${name}, ${look}: at most three suggestions and More after an answer`, chips);
      // every answer has the same ground
      const grounds = await page.evaluate(() => [...new Set([...document.querySelectorAll('#remyChatMessages .chat-bubble-assistant')].filter((e) => e.getClientRects().length && e.innerText.trim().length > 20).map((e) => getComputedStyle(e).backgroundColor))]);
      ok(grounds.length === 1, `${name}, ${look}: every answer on one ground`, grounds);
      await page.screenshot({ path: `${OUT}/${tag}-1-end.png` });
      // scroll up a little: the down button shows and covers no words
      const drag = async (dy) => { if (c.touch && o) { await c.touch('touchStart', 200, 300); for (let i = 1; i <= 8; i++) { await c.touch('touchMove', 200, 300 + i * dy / 8); await page.waitForTimeout(16); } await c.touch('touchEnd'); } else { await page.mouse.move(400, 400); await page.mouse.wheel(0, -dy); } await page.waitForTimeout(900); };
      await drag(330);
      const cover = await page.evaluate(() => { const d = [...document.querySelectorAll('.rzc-down')].filter((e) => e.getClientRects().length && getComputedStyle(e).opacity > 0.1 && getComputedStyle(e).visibility !== 'hidden')[0]; if (!d) { const p = document.getElementById('aiRemyPanel'); return { down: false, room: p ? p.scrollHeight - p.clientHeight - p.scrollTop : 0 }; } const r = d.getBoundingClientRect(), hits = [];
        const w = document.createTreeWalker(document.getElementById('remyChatMessages'), NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { if (!n.textContent.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) if (q.right > r.left + 2 && q.left < r.right - 2 && q.bottom > r.top + 2 && q.top < r.bottom - 2) hits.push(n.textContent.trim().slice(0, 30)); }
        return { down: true, hits: [...new Set(hits)], at: [Math.round(r.left), Math.round(r.top)] }; });
      ok(cover.down ? !cover.hits.length : cover.room < 180, `${name}, ${look}: the down button covers no words`, cover);
      await page.screenshot({ path: `${OUT}/${tag}-2-down.png` });
      // the bottom of the screen: the chat's own background reaches it, with no flat strip under the message box
      const bottom = await page.evaluate(() => { const g = document.getElementById('rzcBg'), r = g && g.getBoundingClientRect(); return { bg: r ? Math.round(r.bottom) : null, h: innerHeight, shown: !!g && getComputedStyle(g).display !== 'none' }; });
      ok(!bottom.shown || bottom.bg >= bottom.h, `${name}, ${look}: the chat's picture reaches the bottom of the screen`, bottom);
    } catch (e) { ok(false, `${name}, ${look}: ran`, e.message.slice(0, 200)); }
    if (c.errors.length) ok(false, `${name}: no page errors`, c.errors.slice(0, 3));
    await c.browser.close();
  }
  console.log(fails ? fails + ' FAILED' : 'ALL PASS');
})();
