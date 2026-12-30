// opening and closing a sheet, frame by frame: how see-through and how far moved the sheet and its shade are
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const fs = require('fs');
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB=process.env.WEB||'http://127.0.0.1:8087';
const OPEN = JSON.parse(fs.readFileSync(__dirname + '/openers.json', 'utf8'));
const CLOSE = { chatsBackdrop: 'closeChats', dsBackdrop: 'closeDataSaver', memoryBackdrop: 'closeMemory', accountSettingsBackdrop: 'closeAccountSettings', searchBackdrop: 'closeSearch', aiToolsBackdrop: 'closeAITools', musicBackdrop: 'closeMusic' };
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const [W, H] = (process.env.SIZE || '390x844').split('x').map(Number);
  const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 900, hasTouch: W < 900 });
  await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
  await ctx.addInitScript((l) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); sessionStorage.s = 1; } }, lg);
  const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6500); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
  for (const id of (process.env.ONLY || Object.keys(CLOSE).join(',')).split(',')) {
    for (const act of ['open', 'close']) {
      const fr = await p.evaluate(async ([id, fn, act]) => { const bd = document.getElementById(id); const f = []; let on = true;
        const t0 = performance.now(); (function loop() { if (!on) return; const sh = bd.firstElementChild; const o = (e) => { let x = 1; for (let k = e; k && k.nodeType === 1; k = k.parentElement) x *= Number(getComputedStyle(k).opacity); return x; };
          const r = sh.getBoundingClientRect(); f.push([Math.round(performance.now() - t0), getComputedStyle(bd).display === 'none' ? 'hid' : Math.round(o(sh) * 100) / 100, Math.round(r.top), getComputedStyle(sh).animationName, getComputedStyle(bd).animationName]); requestAnimationFrame(loop); })();
        try { window[fn](); } catch (e) {} await new Promise((r) => setTimeout(r, 700)); on = false; return f; }, [id, act === 'open' ? OPEN[id] : CLOSE[id], act]);
      const ch = fr.filter((x, i) => !i || JSON.stringify(x.slice(1)) !== JSON.stringify(fr[i - 1].slice(1)));
      console.log(id, act, JSON.stringify(ch).slice(0, 500)); await sleep(300); } }
  await b.close(); })();
