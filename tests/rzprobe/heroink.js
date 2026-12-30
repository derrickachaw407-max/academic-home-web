const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB=process.env.WEB||'http://127.0.0.1:8094';
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const preset of ['obsidian', 'paper', 'cover', 'emerald']) for (const theme of ['light', 'dark']) {
  const ctx = await b.newContext({ viewport: { width: 414, height: 896 }, isMobile: true, hasTouch: true });
  await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
  await ctx.addInitScript(([l, pr, th]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_sch_locked', '0'); localStorage.setItem('mc_theme', th); localStorage.setItem('ah92_guide', 'new'); if (pr !== 'obsidian') localStorage.setItem('ah92_preset', pr); sessionStorage.s = 1; } }, [lg, preset, theme]);
  const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6500);
  console.log(preset, theme, await p.evaluate(() => { const g = (s) => { const e = document.querySelector('#screen-home ' + s); return e ? getComputedStyle(e).color : '-'; }; const h = document.querySelector('#screen-home .hero'); return 'hero bg ' + getComputedStyle(h).backgroundColor + ' | date ' + g('.s70-pill') + ' | greeting ' + g('#greeting') + ' | note ' + g('.ask-note') + ' | chip ' + g('.intent-chip'); }));
  await ctx.close(); }
  await b.close(); })();
