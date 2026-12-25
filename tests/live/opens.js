// the app opens as it is served live, with its real security headers, and a phone that has the version before gets the new one.
// BEFORE and NOW are folders of two versions (git archive of each); /tmp/… LINK is the link the server shows. Prints PASS or FAIL.
const { chromium } = require('playwright'); const fs = require('fs'), os = require('os'), path = require('path');
const WEB = process.env.LIVE || 'http://localhost:8098', LINK = process.env.LINK, SET = (d) => { fs.rmSync(LINK, { force: true }); fs.symlinkSync(d, LINK); };
let fails = 0; const ok = (c, m, d) => { console.log((c ? 'PASS ' : 'FAIL ') + m + (c || d === undefined ? '' : ' ' + JSON.stringify(d).slice(0, 600))); if (!c) fails++; };
const look = (p) => p.evaluate(() => ({ old: !!window.AH_OLD, app: typeof switchTab === 'function' && !document.getElementById('ahOld'), words: document.body.innerText.trim().slice(0, 60) }));
(async () => {
  const run = async (name, before, wait) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ah-')), ctx = await chromium.launchPersistentContext(dir, { executablePath: process.env.CHROME, args: ['--no-sandbox'], viewport: { width: 390, height: 844 } }), page = ctx.pages()[0]; const refused = []; page.on('console', (m) => { if (/Content Security Policy|unsafe-eval/i.test(m.text())) refused.push(m.text().slice(0, 200)); });
    if (before) { SET(before); await page.goto(WEB + '/'); await page.waitForTimeout(3500); await page.evaluate(() => navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready)); await page.waitForTimeout(1500); await page.goto(WEB + '/'); await page.waitForTimeout(1500); console.log('     ' + name + ': before', JSON.stringify(await look(page))); refused.length = 0; }
    SET(process.env.NOW); await page.goto(WEB + '/'); await page.waitForTimeout(wait || 5000); let l = await look(page), v = await page.evaluate(() => caches.keys()); if (before && !l.app) { await page.waitForTimeout(4000); l = await look(page); }
    ok(l.app && !l.old, name + ': the app opens', [l, v]); ok(!refused.filter((r) => !/google|paystack/i.test(r)).length, name + ': nothing of the app is refused by the security header', refused); await ctx.close();
  };
  await run('a new phone', null);
  for (const b of (process.env.BEFORE || '').split(',').filter(Boolean)) await run('a phone on ' + path.basename(b), b);
  // a phone in the middle of something on a version that works is not reloaded under the person's hands: covered by the app's own Update now
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.log('FAIL ' + e.message); process.exit(1); });
