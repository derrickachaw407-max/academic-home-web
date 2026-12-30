const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB='http://127.0.0.1:8087';
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const bg of ['hills', 'plain']) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
    await ctx.addInitScript(([l, g]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_sch_locked', '0'); localStorage.setItem('ah94_bg', g); sessionStorage.s = 1; } }, [lg, bg]);
    const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6000); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} switchTab('research'); }); await sleep(1000);
    console.log(bg, await p.evaluate(() => { const l = document.getElementById('rsUnsure'), prev = l.previousElementSibling, ta = document.querySelector('#screen-research textarea'), lab = document.querySelector('#screen-research .rs-label'); const r = (e) => e.getBoundingClientRect(); return JSON.stringify({ taBottom: Math.round(r(ta).bottom), linkTop: Math.round(r(l).top), linkBottom: Math.round(r(l).bottom), next: Math.round(r(l.parentElement.nextElementSibling || l).top), labelBottom: Math.round(r(lab).bottom), taTop: Math.round(r(ta).top), mt: getComputedStyle(l).marginTop }); }));
    await ctx.close(); }
  await b.close(); })();
