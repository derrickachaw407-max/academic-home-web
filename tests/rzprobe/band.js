const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB=process.env.WEB||'http://127.0.0.1:8093', OUT='/tmp/rz/band/'; require('fs').mkdirSync(OUT, { recursive: true });
const CSS = { now: '', a: 'html:not([data-x94-bg=plain]) body header.topbar::before { background: transparent !important; }',
  b: 'html body header.topbar::before { background: transparent !important; } html body header.topbar::after { top: calc(-8px - env(safe-area-inset-top, 0px)) !important; left: calc(-1 * max(12px, env(safe-area-inset-left, 0px))) !important; right: calc(-1 * max(12px, env(safe-area-inset-right, 0px))) !important; bottom: 0 !important; border-radius: 0 0 24px 24px !important; }' };
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const [w, h] of [[414, 896], [1366, 768]]) for (const theme of ['light', 'dark']) for (const v of ['now', 'a', 'b']) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900, deviceScaleFactor: 2 });
    await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
    await ctx.addInitScript(([l, th]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_sch_locked', '0'); localStorage.setItem('mc_theme', th); localStorage.setItem('ah94_bg', 'photo'); localStorage.setItem('ah92_guide', 'new'); sessionStorage.s = 1; } }, [lg, theme]);
    const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6500); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
    if (CSS[v]) await p.addStyleTag({ content: CSS[v] }); await sleep(300);
    await p.screenshot({ path: OUT + [w, theme, v, 'top'].join('-') + '.png', clip: { x: 0, y: 0, width: w, height: 260 } });
    await p.evaluate(() => { (document.scrollingElement).scrollTop = 360; }); await sleep(500);
    await p.screenshot({ path: OUT + [w, theme, v, 'scrolled'].join('-') + '.png', clip: { x: 0, y: 0, width: w, height: 260 } });
    await ctx.close(); }
  await b.close(); })();
