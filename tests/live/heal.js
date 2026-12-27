// 11.7.1: a phone that already holds a bad copy of the main style file heals, signed in and with nothing lost.
// LINK is a link the server at WEB shows (tests/live/serve.js); OLD and NOW are folders of the two versions. Prints PASS or FAIL.
const { chromium } = require('playwright'); const fs = require('fs'), os = require('os'), path = require('path');
const SIZE = (process.env.SIZE || '390x844').split('x').map(Number), SIGNED = !!process.env.SIGNED, KINDS = process.env.KINDS ? process.env.KINDS.split(',') : null;
const WEB = process.env.LIVE || 'http://localhost:8088', LINK = process.env.LINK, OLD = process.env.OLD, NOW = process.env.NOW;
const SET = (d) => { fs.rmSync(LINK, { force: true }); fs.symlinkSync(d, LINK); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); let fails = 0;
const ok = (c, m, x) => { console.log((c ? 'PASS ' : 'FAIL ') + SIZE.join('x') + (SIGNED ? ' signed in: ' : ' signed out: ') + m + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
const STATE = () => { const l = document.querySelector('link[rel=stylesheet][href^="app-8.7"]'); let n = -1; try { n = l.sheet.cssRules.length; } catch (e) {} return { on: document.documentElement.classList.contains('css-on'), rules: n, kept: localStorage.getItem('ah_heal_probe'), signed: !!localStorage.getItem('mc_auth_token') }; };
const KEPT = async () => { const c = await caches.open('ah-files'); const l = document.querySelector('link[rel=preload][as=style][href^="app-8.7"]'); const r = await c.match('/' + l.getAttribute('href')); return r ? (await r.text()).length : -1; };
(async () => {
  for (const [kind, body, type] of [['empty', '', 'text/css'], ['web page', '<!doctype html><p>Mobile data page</p>', 'text/html'], ['cut off', 'html{color:red}body{margin:0', 'text/css'], ['cut off at a rule\'s end', 'CUT60', 'text/css'], ['the first third of it', 'CUT33', 'text/css']]) {
    if (KINDS && !KINDS.includes(kind)) continue;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'heal-'));
    const open = () => chromium.launchPersistentContext(dir, { executablePath: process.env.CHROME, args: ['--no-sandbox'], viewport: { width: SIZE[0], height: SIZE[1] } });
    SET(OLD);
    let ctx = await open(), p = ctx.pages()[0] || await ctx.newPage();
    await p.goto(WEB + '/'); await sleep(5000); await p.reload(); await sleep(4000);
    await p.evaluate(() => localStorage.setItem('ah_heal_probe', 'kept'));
    if (SIGNED) { const login = await (await fetch('http://127.0.0.1:5092/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
      await p.evaluate((l) => { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_tour4_' + l.user.id, '1'); }, login); }
    await p.evaluate(async ([b, t]) => { const c = await caches.open('ah-files'); const l = document.querySelector('link[rel=preload][as=style][href^="app-8.7"]'); const key = '/' + l.getAttribute('href');
      if (/^CUT/.test(b)) { const full = await (await c.match(key)).text(); let cut = full.slice(0, Math.floor(full.length * +b.slice(3) / 100)); if (b === 'CUT60') cut = cut.slice(0, cut.lastIndexOf('}') + 1); b = cut; }
      await c.put(key, new Response(b, { headers: { 'Content-Type': t } })); }, [body, type]);
    await ctx.close();
    ctx = await open(); p = ctx.pages()[0] || await ctx.newPage(); await p.goto(WEB + '/'); await sleep(5000);
    const before = await p.evaluate(STATE); ok(before.rules < 6000, kind + ': the version before opens without all of its design from the bad copy (the fault)', before);
    await ctx.close();
    SET(NOW);
    ctx = await open(); p = ctx.pages()[0] || await ctx.newPage(); await p.goto(WEB + '/'); await sleep(9000);
    const first = await p.evaluate(STATE), keptNow = await p.evaluate(KEPT);
    ok(first.on && first.rules > 500, kind + ': the first opening after the update already has its full design', first);
    await ctx.close();
    ctx = await open(); p = ctx.pages()[0] || await ctx.newPage(); await p.goto(WEB + '/'); await sleep(7000);
    const after = await p.evaluate(STATE), kept2 = await p.evaluate(KEPT);
    ok(keptNow > 100000 || kept2 > 100000, kind + ': the update puts a whole copy back in the saved files', [keptNow, kept2]);
    ok(after.on && after.rules > 500, kind + ': the next opening has its full design', after);
    ok(after.kept === 'kept' && after.signed === SIGNED, kind + ': what was saved on the phone is still there' + (SIGNED ? ', still signed in' : ''), after);
    await ctx.close(); fs.rmSync(dir, { recursive: true, force: true });
  }
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
