// signed out: the layers behind the welcome lines
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WEB = process.env.WEB || 'http://127.0.0.1:8093';
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 414, height: 896 }, isMobile: true, hasTouch: true });
  await ctx.route('https://masterconvertbackend.onrender.com/**', (r) => r.abort());
  await ctx.addInitScript((e) => { if (!sessionStorage.s) { const ls = JSON.parse(e.LS || '{}'); for (const k in ls) localStorage.setItem(k, ls[k]); sessionStorage.s = 1; } }, process.env);
  const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6000);
  console.log(await p.evaluate(() => { const out = [];
    for (const sel of ['.auth-welcome-lead', '.auth-brand-name']) { const n = document.querySelector(sel); if (!n) { out.push(sel + ' none'); continue; } out.push('== ' + sel + ' ' + getComputedStyle(n).color);
      for (let k = n; k && k !== document.documentElement; k = k.parentElement) for (const ps of [null, '::before', '::after']) { const c = getComputedStyle(k, ps); if (ps && (c.content === 'none' || c.content === 'normal')) continue; if (c.backgroundColor !== 'rgba(0, 0, 0, 0)' || c.backgroundImage !== 'none' || c.backdropFilter !== 'none') out.push('  ' + k.tagName + '#' + k.id + '.' + String(k.className).split(' ').slice(0, 3).join('.') + (ps || '') + ' bg=' + c.backgroundColor + ' img=' + c.backgroundImage.slice(0, 50) + ' blur=' + c.backdropFilter); } }
    return out.join('\n'); }));
  await b.close(); })();
