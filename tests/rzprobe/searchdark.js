const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB=process.env.WEB||'http://127.0.0.1:8087';
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const lang of (process.env.LANGS || 'en,es,fr,pt,ar,zh,hi').split(',')) {
    const ctx = await b.newContext({ viewport: { width: 414, height: 896 }, isMobile: true, hasTouch: true });
    await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
    await ctx.addInitScript(([l, lang]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('ah95_lang', lang); sessionStorage.s = 1; } }, [lg, lang]);
    const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6500); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} openSearch(); }); await sleep(800);
    const out = [];
    for (const q of ['dark', 'light', 'theme']) { await p.fill('#searchInput', ''); await p.type('#searchInput', q, { delay: 30 }); await sleep(700);
      out.push(q + ': ' + await p.evaluate(() => { const box = document.getElementById('searchResults'); const rows = [...box.querySelectorAll('button, a, [role=option], li')].filter((x) => x.getClientRects().length && x.textContent.trim()).map((x) => x.textContent.trim().replace(/\s+/g, ' ').slice(0, 30)); return rows.slice(0, 4).join(' | '); })); }
    await p.screenshot({ path: '/tmp/rz/search-' + lang + '.png' }); console.log(lang, out.join(' ;; '), await p.evaluate(() => { const i = document.getElementById('searchInput'); const r = i.getBoundingClientRect(); return JSON.stringify({ vis: r.height, val: i.value, open: [...document.querySelectorAll('[id*=earch]')].filter((e) => e.getClientRects().length).map((e) => e.id).join(',') }); })); await ctx.close(); }
  await b.close(); })();
