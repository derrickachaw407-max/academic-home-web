// How full is each page when opened by switchTab alone, and when opened by its own function? (elements a person can see)
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API = 'https://masterconvertbackend.onrender.com', LOCAL = 'http://127.0.0.1:5092', WEB = process.env.WEB || 'http://127.0.0.1:8087';
const OPEN = JSON.parse(process.env.OPEN || '{}');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const ctx = await b.newContext({ viewport: { width: 414, height: 896 }, isMobile: true, hasTouch: true });
  await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
  await ctx.addInitScript((l) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour_done', '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah_design', 'folders'); sessionStorage.s = 1; } }, lg);
  const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(7000); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
  const pages = await p.evaluate(() => [...document.querySelectorAll('.screen')].map((s) => s.id.replace('screen-', '')));
  const count = () => p.evaluate(() => { const a = document.querySelector('.screen.active'); return a ? a.id.replace('screen-', '') + ' ' + [...a.querySelectorAll('*')].filter((e) => e.getClientRects().length).length : 'none'; });
  for (const pg of pages) {
    await p.evaluate(() => { try { switchTab('home'); } catch (e) {} }); await sleep(400);
    await p.evaluate((t) => { try { switchTab(t); } catch (e) {} }, pg); await sleep(+(process.env.WAIT || 1200)); const a = await count();
    let c = '-'; const fn = OPEN[pg]; if (fn) { await p.evaluate(() => { try { switchTab('home'); } catch (e) {} }); await sleep(400); const r = await p.evaluate((fn) => { try { window[fn](); return 'ok'; } catch (e) { return String(e).slice(0, 60); } }, fn); await sleep(1500); c = fn + ' ' + r + ' -> ' + await count(); }
    console.log(pg.padEnd(12), 'switchTab -> ' + a.padEnd(18), c);
  }
  await b.close(); })();
