const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB='http://127.0.0.1:8087', OUT='/tmp/rz/shared/';
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const [theme, design, tab, bg] of [['light', 'folders', 'research', 'hills'], ['dark', 'folders', 'research', 'hills'], ['light', 'cover', 'scan', 'hills'], ['dark', 'folders', 'activity', 'hills'], ['light', 'folders', 'research', 'plain']]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
    await ctx.addInitScript(([l, t, d, g]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_sch_locked', '0'); localStorage.setItem('mc_theme', t); localStorage.setItem('ah_design', d); localStorage.setItem('ah94_bg', g); sessionStorage.s = 1; } }, [lg, theme, design, bg]);
    const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6000); await p.evaluate((x) => { try { closeWhatsNew(); } catch (e) {} switchTab(x); }, tab); await sleep(1200);
    await p.screenshot({ path: OUT + 'pic-' + tab + '-' + design + '-' + theme + '-' + bg + '.png' }); await ctx.close(); }
  await b.close(); })();
