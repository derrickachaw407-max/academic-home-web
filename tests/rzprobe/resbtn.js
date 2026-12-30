const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB=process.env.WEB||'http://127.0.0.1:8087';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
  await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
  await ctx.addInitScript((l) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_sch_locked', '0'); sessionStorage.s = 1; } }, lg);
  const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6000); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} resOpen(); }); await sleep(1800);
  const o = await p.evaluate(() => { const s = document.querySelector('.screen.active'); const btn = s && [...s.querySelectorAll('button.x98-home')].find((x) => x.getClientRects().length); if (!btn) return { none: true, id: s && s.id };
    const chain = []; for (let k = btn; k && k !== document.body; k = k.parentElement) { const r = k.getBoundingClientRect(), c = getComputedStyle(k); chain.push([k.tagName.toLowerCase() + (k.id ? '#' + k.id : '') + '.' + String(k.className).split(' ').slice(0, 2).join('.'), Math.round(r.left), Math.round(r.right), c.display, c.flexWrap, c.gap, c.paddingRight, c.minWidth]); }
    const bar = btn.parentElement; return { id: s.id, kids: [...bar.children].filter((x) => x.getClientRects().length).map((x) => [x.tagName.toLowerCase() + '.' + String(x.className).split(' ')[0], Math.round(x.getBoundingClientRect().left), Math.round(x.getBoundingClientRect().width), (x.textContent || '').trim().slice(0, 30)]), chain: chain.slice(0, 4) }; });
  console.log(JSON.stringify(o, null, 1)); await p.screenshot({ path: '/tmp/rz/res360.png' }); await b.close();
})();
