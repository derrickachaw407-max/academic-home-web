// the dialogs (Look and feel and the other x88 sheets): frame by frame when opening, phone and laptop
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB=process.env.WEB||'http://127.0.0.1:8087';
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const [W, H] of [[390, 844], [1366, 800]]) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 900, hasTouch: W < 900 });
  await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
  await ctx.addInitScript((l) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); sessionStorage.s = 1; } }, lg);
  const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6500); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
  for (const fn of (process.env.FNS || 'openLookAndFeel').split(',')) {
    const fr = await p.evaluate(async (fn) => { const f = []; let on = true; const t0 = performance.now();
      (function loop() { if (!on) return; const d = [...document.querySelectorAll('dialog[open]')][0]; if (d) { let o = 1; for (let k = d; k && k.nodeType === 1; k = k.parentElement) o *= Number(getComputedStyle(k).opacity); const r = d.getBoundingClientRect(); f.push([Math.round(performance.now() - t0), d.id, Math.round(o * 100) / 100, Math.round(r.top), Math.round(r.height), d.classList.contains('x99-page'), getComputedStyle(d).animationName]); } requestAnimationFrame(loop); })();
      try { window[fn](); } catch (e) { f.push(String(e)); } await new Promise((r) => setTimeout(r, 800)); on = false; return f; }, fn);
    const ch = fr.filter((x, i) => !i || JSON.stringify(x.slice(1)) !== JSON.stringify(fr[i - 1].slice(1)));
    console.log(W, fn, JSON.stringify(ch).slice(0, 600));
    await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close())); await sleep(300); }
  await ctx.close(); }
  await b.close(); })();
