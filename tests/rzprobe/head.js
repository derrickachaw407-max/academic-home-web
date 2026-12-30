const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB=process.env.WEB||'http://127.0.0.1:8087';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const [d, t] of [['cover', 'dark'], ['cover', 'light'], ['folders', 'light'], ['folders', 'dark']]) {
  const ctx = await b.newContext({ viewport: { width: 414, height: 848 }, hasTouch: true, isMobile: true, colorScheme: t });
  await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
  await ctx.addInitScript(([l, d, t]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_sch_locked', '0'); localStorage.setItem('ah_design', d); localStorage.setItem('mc_theme', t); sessionStorage.s = 1; } }, [lg, d, t]);
  const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6000); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} switchTab('ramzai'); }); await sleep(2000);
  const o = await p.evaluate(() => { const g = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return [Math.round(r.top), Math.round(r.bottom), c.backgroundColor, c.backgroundImage.slice(0, 60), c.position]; };
    return { top: g('#screen-ai .ai-top'), panel: g('#aiRemyPanel'), comp: g('#aiComposer'), bg: g('#rzcBg'), head: getComputedStyle(document.getElementById('aiRemyPanel')).getPropertyValue('--rzc-head') }; });
  console.log(d, t, JSON.stringify(o)); await ctx.close(); }
  await b.close();
})();
