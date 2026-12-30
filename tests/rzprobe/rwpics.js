// before (11.7.3) and after (rebuild): the side list's Research writing, with no research and with one open, phone and laptop
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', OUT = '/tmp/rz/rwpics/'; require('fs').mkdirSync(OUT, { recursive: true });
const WORK = JSON.stringify({ works: [{ id: 'w1', way: 'scratch', at: Date.now(), v: { topic: 'Phone use in bed and sleep quality' }, stage: 'topic' }], cur: 'w1' });
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const [ver, web] of [['before', 'http://127.0.0.1:8093'], ['after', 'http://127.0.0.1:8087']]) for (const [dev, W, H] of [['phone', 390, 844], ['laptop', 1366, 800]]) for (const work of ['', WORK]) {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 900, hasTouch: W < 900, deviceScaleFactor: W < 900 ? 2 : 1 });
    await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
    await ctx.addInitScript(([l, work]) => { if (!sessionStorage.s) { localStorage.clear(); localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_theme', 'light'); if (work) localStorage.setItem('x99_rw1', work); sessionStorage.s = 1; } }, [lg, work]);
    const p = await ctx.newPage(); await p.goto(web + '/'); await sleep(6500); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
    if (!(await p.evaluate(() => { const pn = document.querySelector('.d70-panel'); return !!(pn && pn.getClientRects().length && pn.getBoundingClientRect().right > 0); }))) { await p.click('#menuBtn'); await sleep(900); }
    await p.evaluate(() => { const r = [...document.querySelectorAll('.d70-panel .x99-row, .d70-panel .d70-row')].find((x) => x.getClientRects().length && /Research writing/.test(x.textContent)); r && r.click(); }); await sleep(2200);
    await p.screenshot({ path: OUT + ver + '-' + dev + '-' + (work ? 'research-open' : 'no-research') + '.png' });
    if (ver === 'after') { await p.evaluate(() => { const t = document.querySelector('#rwPage .x99-rw-tile[data-rw=how][data-v=auto]'); t && t.click(); }); await sleep(900); await p.screenshot({ path: OUT + 'after-' + dev + '-' + (work ? 'research-open' : 'no-research') + '-automatic.png' }); }
    await ctx.close(); }
  await b.close(); })();
