// every element on every page that, as drawn now, has a glow behind its words (text-shadow) or a fading edge (a gradient mask)
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB='http://127.0.0.1:8087', [W,H]=(process.env.SIZE||'390x844').split('x').map(Number);
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const theme of ['light', 'dark']) for (const design of ['folders', 'cover']) {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 900, hasTouch: W < 900 });
    await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
    await ctx.addInitScript(([l, t, d, out]) => { if (!sessionStorage.s) { if (!out) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); } localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_sch_locked', '0'); localStorage.setItem('mc_theme', t); localStorage.setItem('ah_design', d); sessionStorage.s = 1; } }, [lg, theme, design, !!process.env.OUT]);
    const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6000); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
    const tabs = process.env.OUT ? ['-'] : await p.evaluate(() => ['home'].concat([...document.querySelectorAll('.screen')].map((s) => s.id.replace('screen-', '')).filter((x) => x !== 'home')));
    const found = {};
    for (const t of tabs) { if (t !== '-') { await p.evaluate((x) => { try { switchTab(x); } catch (e) {} }, t); await sleep(700); }
      const r = await p.evaluate(() => { const out = []; for (const e of document.querySelectorAll('body *')) { if (!e.getClientRects().length) continue; const c = getComputedStyle(e), m = c.webkitMaskImage || c.maskImage || 'none';
          const glow = c.textShadow !== 'none' && (e.textContent || '').trim(); const fade = /gradient/.test(m);
          if (glow || fade) { const r = e.getBoundingClientRect(); if (r.width < 2 || r.bottom < 0 || r.top > innerHeight * 3) continue; out.push((glow ? 'glow ' + c.textShadow.slice(0, 40) : 'fade ' + m.slice(0, 60)) + ' @ ' + e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + '.' + String(e.className).split(' ').slice(0, 2).join('.') + ' "' + (e.textContent || '').trim().slice(0, 24) + '"'); } } return out; });
      r.forEach((x) => { (found[x] = found[x] || []).push(t); }); }
    console.log('== ' + (process.env.OUT ? 'signed out ' : '') + design + ' ' + theme + ' ' + W + ': ' + Object.keys(found).length);
    for (const k in found) console.log('  ' + k + '  [' + [...new Set(found[k])].slice(0, 6).join(',') + ']');
    await ctx.close(); }
  await b.close(); })();
