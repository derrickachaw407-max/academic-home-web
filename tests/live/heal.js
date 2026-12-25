// 11.7.1: a phone that already holds a bad copy of the main style file heals, signed in and with nothing lost.
// LINK is a link the server at WEB shows (tests/live/serve.js); OLD and NOW are folders of the two versions. Prints PASS or FAIL.
const { chromium } = require('playwright'); const fs = require('fs'), os = require('os'), path = require('path');
const WEB = process.env.LIVE || 'http://localhost:8088', LINK = process.env.LINK, OLD = process.env.OLD, NOW = process.env.NOW;
const SET = (d) => { fs.rmSync(LINK, { force: true }); fs.symlinkSync(d, LINK); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); let fails = 0;
const ok = (c, m, x) => { console.log((c ? 'PASS ' : 'FAIL ') + m + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
const STATE = () => { const l = document.querySelector('link[rel=stylesheet][href^="app-8.7"]'); let n = -1; try { n = l.sheet.cssRules.length; } catch (e) {} return { on: document.documentElement.classList.contains('css-on'), rules: n, kept: localStorage.getItem('ah_heal_probe') }; };
const KEPT = async () => { const c = await caches.open('ah-files'); const l = document.querySelector('link[rel=preload][as=style][href^="app-8.7"]'); const r = await c.match('/' + l.getAttribute('href')); return r ? (await r.text()).length : -1; };
(async () => {
  for (const [kind, body, type] of [['empty', '', 'text/css'], ['web page', '<!doctype html><p>Mobile data page</p>', 'text/html'], ['cut off', 'html{color:red}body{margin:0', 'text/css']]) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'heal-'));
    const open = () => chromium.launchPersistentContext(dir, { executablePath: process.env.CHROME, args: ['--no-sandbox'], viewport: { width: 390, height: 844 } });
    SET(OLD);
    let ctx = await open(), p = ctx.pages()[0] || await ctx.newPage();
    await p.goto(WEB + '/'); await sleep(5000); await p.reload(); await sleep(4000);
    await p.evaluate(() => localStorage.setItem('ah_heal_probe', 'kept'));
    await p.evaluate(async ([b, t]) => { const c = await caches.open('ah-files'); const l = document.querySelector('link[rel=preload][as=style][href^="app-8.7"]'); await c.put('/' + l.getAttribute('href'), new Response(b, { headers: { 'Content-Type': t } })); }, [body, type]);
    await ctx.close();
    ctx = await open(); p = ctx.pages()[0] || await ctx.newPage(); await p.goto(WEB + '/'); await sleep(5000);
    const before = await p.evaluate(STATE); ok(before.rules < 500, kind + ': the version before opens without its design from the bad copy (the fault)', before);
    await ctx.close();
    SET(NOW);
    ctx = await open(); p = ctx.pages()[0] || await ctx.newPage(); await p.goto(WEB + '/'); await sleep(9000);
    const first = await p.evaluate(STATE), keptNow = await p.evaluate(KEPT); console.log('     ' + kind + ': the first opening after the update', JSON.stringify(first));
    await ctx.close();
    ctx = await open(); p = ctx.pages()[0] || await ctx.newPage(); await p.goto(WEB + '/'); await sleep(7000);
    const after = await p.evaluate(STATE), kept2 = await p.evaluate(KEPT);
    ok(keptNow > 100000 || kept2 > 100000, kind + ': the update puts a whole copy back in the saved files', [keptNow, kept2]);
    ok(after.on && after.rules > 500, kind + ': the next opening has its full design', after);
    ok(after.kept === 'kept', kind + ': what was saved on the phone is still there', after);
    await ctx.close(); fs.rmSync(dir, { recursive: true, force: true });
  }
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
