// before (11.7.3, 8093) and after (rebuild, 8087): side list open, Account's top, and where Research writing leads
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const fs = require('fs');
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', OUT='/tmp/rz/three/'; fs.mkdirSync(OUT, { recursive: true });
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const [tag, web] of [['before', 'http://127.0.0.1:8093'], ['after', 'http://127.0.0.1:8087']]) {
    const mk = async () => { const ctx = await b.newContext({ viewport: { width: 414, height: 896 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
      await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
      await ctx.addInitScript((l) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_theme', 'light'); sessionStorage.s = 1; } }, lg);
      const p = await ctx.newPage(); await p.goto(web + '/'); await sleep(6500); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} }); return [ctx, p]; };
    let [ctx, p] = await mk();
    await p.click('#menuBtn'); await sleep(1200); await p.evaluate(() => { const s = document.querySelector('.d70-scroll') || document.querySelector('.d70-panel'); if (s) s.scrollTop = s.scrollHeight; }); await sleep(500);
    await p.screenshot({ path: OUT + 'side-list-' + tag + '.png' });
    await p.evaluate(() => { [...document.querySelectorAll('.d70-panel .d70-row, .d70-panel .x99-row')].find((x) => /Research writing/.test(x.textContent)).click(); }); await sleep(2000);
    await p.screenshot({ path: OUT + 'research-writing-' + tag + '.png' }); await ctx.close();
    [ctx, p] = await mk(); await p.evaluate(() => switchTab('you')); await sleep(1500); await p.screenshot({ path: OUT + 'account-' + tag + '.png' }); await ctx.close(); }
  await b.close(); })();
