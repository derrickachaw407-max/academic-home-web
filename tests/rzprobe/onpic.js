// every piece of words, on every page, that stands straight on the background picture (no solid box between the words and the picture)
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB='http://127.0.0.1:8087', [W,H]=(process.env.SIZE||'390x844').split('x').map(Number);
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const all = {};
  for (const design of (process.env.DESIGNS || 'folders,cover').split(',')) for (const theme of ['light', 'dark']) {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 900, hasTouch: W < 900 });
    await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
    await ctx.addInitScript(([l, t, d, bg]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_sch_locked', '0'); localStorage.setItem('mc_theme', t); localStorage.setItem('ah_design', d); localStorage.setItem('ah94_bg', bg); sessionStorage.s = 1; } }, [lg, theme, design, process.env.BG || 'hills']);
    const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6000); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
    const tabs = await p.evaluate(() => [...document.querySelectorAll('.screen')].map((s) => s.id.replace('screen-', '')));
    for (const t of tabs) { await p.evaluate((x) => { try { switchTab(x); } catch (e) {} }, t); await sleep(700);
      const r = await p.evaluate(() => { const out = new Set(), tw = document.createTreeWalker(document.querySelector('.screen.active') || document.body, NodeFilter.SHOW_TEXT);
        while (tw.nextNode()) { const n = tw.currentNode; if (!n.textContent.trim()) continue; const e = n.parentElement; if (!e || !e.getClientRects().length) continue; const c0 = getComputedStyle(e); if (c0.visibility === 'hidden' || +c0.opacity === 0) continue;
          const rr = e.getBoundingClientRect(); if (rr.width < 1 || rr.height < 1) continue;
          let k = e, solid = false; while (k && k !== document.body) { const c = getComputedStyle(k), m = /rgba?\(([^)]+)\)/.exec(c.backgroundColor), a = m ? (m[1].split(',')[3] === undefined ? 1 : +m[1].split(',')[3]) : 0; if (a >= 0.9 || (c.backgroundImage !== 'none' && !/gradient\(.*transparent/.test(c.backgroundImage) && k.id !== 'x94Main')) { solid = true; break; } if (k.classList.contains('screen') && k.classList.contains('active')) break; k = k.parentElement; }
          if (!solid) out.add(e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '') + ' "' + n.textContent.trim().slice(0, 28) + '"'); }
        return [...out]; });
      r.forEach((x) => { const key = t + ' | ' + x; (all[key] = all[key] || []).push(design[0] + theme[0]); }); }
    await ctx.close(); }
  const keys = Object.keys(all).sort(); console.log(W + ' wide: ' + keys.length + ' pieces of words straight on the picture'); keys.forEach((k) => console.log('  ' + k + '  [' + all[k].join(',') + ']'));
  await b.close(); })();
