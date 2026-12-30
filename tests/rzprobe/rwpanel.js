// what 11.7.3's side list "Research writing" shows: Ramz's panel, its buttons and what each runs
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB=process.env.WEB||'http://127.0.0.1:8093';
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const ctx = await b.newContext({ viewport: { width: 414, height: 896 }, isMobile: true, hasTouch: true });
  await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
  await ctx.addInitScript((l) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); sessionStorage.s = 1; } }, lg);
  const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6500); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
  await p.click('#menuBtn'); await sleep(900); await p.evaluate(() => { [...document.querySelectorAll('.d70-panel .d70-row')].find((x) => /Research writing/.test(x.textContent)).click(); }); await sleep(2000);
  await p.screenshot({ path: '/tmp/rwpanel.png' });
  console.log(await p.evaluate(() => { const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top < innerHeight && getComputedStyle(e).visibility !== 'hidden'; };
    return [...document.querySelectorAll('button, [role=button]')].filter(vis).map((e) => e.textContent.trim().replace(/\s+/g, ' ').slice(0, 60) + ' | ' + (e.getAttribute('onclick') || e.dataset.go || e.dataset.tool || e.dataset.act || Object.keys(e.dataset).map((k) => k + '=' + e.dataset[k]).join(',')).slice(0, 120)).join('\n'); }));
  await b.close(); })();
