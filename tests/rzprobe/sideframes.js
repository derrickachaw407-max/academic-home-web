// the side list opening and closing, frame by frame: the panel's place and how see-through it and each row are
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB=process.env.WEB||'http://127.0.0.1:8087';
const [W,H]=(process.env.SIZE||'414x896').split('x').map(Number);
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 900, hasTouch: W < 900 });
  await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
  await ctx.addInitScript(([l, e]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); const ls = JSON.parse(e.LS || '{}'); for (const k in ls) localStorage.setItem(k, ls[k]); sessionStorage.s = 1; } }, [lg, process.env]);
  const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6500); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
  const watch = () => p.evaluate(() => { window.__fr = []; window.__on = true; (function loop() { const pn = document.querySelector('.d70-panel'), bd = document.getElementById('profileBackdrop');
    if (pn) { const r = pn.getBoundingClientRect(), cs = getComputedStyle(pn), rows = [...pn.querySelectorAll('.d70-row')].slice(0, 12);
      let minOp = 1, moving = 0; rows.forEach((x) => { let o = 1; for (let k = x; k && k !== pn; k = k.parentElement) o *= +getComputedStyle(k).opacity; minOp = Math.min(minOp, o); if (getComputedStyle(x).transform !== 'none') moving++; });
      window.__fr.push({ t: Math.round(performance.now()), disp: bd ? getComputedStyle(bd).display + '/' + getComputedStyle(bd).visibility : '-', shown: !!(pn.offsetParent || pn.getClientRects().length), x: Math.round(r.left), w: Math.round(r.width), op: +cs.opacity, bd: bd ? +getComputedStyle(bd).opacity : -1, minRow: +minOp.toFixed(2), moving, n: rows.length }); }
    if (window.__on) requestAnimationFrame(loop); })(); });
  for (const step of ['open', 'close']) {
    await watch(); if (step === 'open') await p.click('#menuBtn'); else { const how = await p.evaluate(() => typeof closeProfile); console.log('closeProfile is', how); await p.click('.d70-x'); }
    await sleep(1200); const fr = await p.evaluate(() => { window.__on = false; return window.__fr; });
    const t0 = fr.length ? fr[0].t : 0; const ch = fr.filter((f, i) => i === 0 || JSON.stringify({ ...f, t: 0 }) !== JSON.stringify({ ...fr[i - 1], t: 0 }));
    console.log('== ' + step + ' ' + fr.length + ' frames; changes:'); ch.slice(0, 40).forEach((f) => console.log('  +' + (f.t - t0) + 'ms', JSON.stringify({ ...f, t: undefined })));
  }
  await b.close(); })();
