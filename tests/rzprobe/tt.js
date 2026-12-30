const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB='http://127.0.0.1:8087';
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
  await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
  await ctx.addInitScript((l) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_sch_locked', '0'); localStorage.setItem('ah95_lang', 'fr'); sessionStorage.s = 1; } }, lg);
  const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6500); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
  for (const id of ['research', 'library']) { await p.evaluate((t) => switchTab(t), id); await sleep(900);
    console.log(id, JSON.stringify(await p.evaluate(() => { const t = document.querySelector('.screen.active .mini-title'), c = getComputedStyle(t); return { text: t.textContent.trim(), sw: t.scrollWidth, cw: t.clientWidth, ws: c.whiteSpace, ov: c.overflow, to: c.textOverflow, wb: c.wordBreak, hy: c.hyphens, fs: c.fontSize, words: t.textContent.trim().split(/\s+/).map((w) => w.length) }; })));
    await p.screenshot({ path: '/tmp/rz/fr-' + id + '.png', clip: { x: 0, y: 0, width: 360, height: 130 } }); }
  await b.close(); })();
