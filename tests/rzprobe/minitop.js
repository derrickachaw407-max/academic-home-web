// every page's title bar at a given size: what is squeezed (a round button narrower than it is tall), cut (past the edge) or wrapped to more than two lines
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB=process.env.WEB||'http://127.0.0.1:8087', [W,H]=(process.env.SIZE||'360x740').split('x').map(Number);
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 900 });
  await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
  await ctx.addInitScript(([l, lang]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_sch_locked', '0'); if (lang) localStorage.setItem('ah95_lang', lang); sessionStorage.s = 1; } }, [lg, process.env.LANG2 || '']);
  const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6500); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
  const ids = await p.evaluate(() => [...document.querySelectorAll('.screen.mini')].map((s) => s.id.replace('screen-', '')));
  const bad = [];
  for (const id of ids) {
    await p.evaluate((t) => { try { switchTab(t); } catch (e) {} }, id); await sleep(700);
    const r = await p.evaluate(() => { const s = document.querySelector('.screen.active'), t = s && s.querySelector('.mini-top'); if (!t || !t.getClientRects().length) return null; const out = [];
      [...t.children].filter((x) => x.getClientRects().length).forEach((x) => { const b = x.getBoundingClientRect(), c = getComputedStyle(x), name = x.tagName.toLowerCase() + '.' + String(x.className).split(' ')[0];
        if (b.right > innerWidth + 0.5 || b.left < -0.5) out.push('cut ' + name + ' ' + Math.round(b.left) + '..' + Math.round(b.right));
        if (/ai-round|x98-home/.test(x.className) && b.width + 1 < b.height) out.push('squeezed ' + name + ' ' + Math.round(b.width) + 'x' + Math.round(b.height));
        if (/mini-title/.test(x.className)) { const lines = Math.round(b.height / parseFloat(c.lineHeight || 1)); if (lines > 2) out.push('title in ' + lines + ' lines'); if (x.scrollWidth > x.clientWidth + 1) out.push('title cut'); } });
      return { id: s.id, out }; });
    if (r && r.out.length) bad.push(r);
  }
  console.log(W + 'x' + H + ' ' + (process.env.LANG2 || 'en') + ': ' + ids.length + ' pages, with a fault: ' + bad.length); bad.forEach((x) => console.log('  ' + x.id + ': ' + x.out.join('; ')));
  await b.close();
})();
