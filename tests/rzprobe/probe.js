const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB=process.env.WEB||'http://127.0.0.1:8087';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const ctx = await b.newContext({ viewport: { width: 414, height: 848 }, hasTouch: true, isMobile: true });
  await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
  const msgs = []; for (let i = 0; i < 40; i++) { msgs.push({ role: 'user', content: 'Question number ' + i + ' about my study plan and the chapter I am writing this week?', t: Date.now() - 1e6 + i * 1000 }); msgs.push({ role: 'assistant', content: 'Answer ' + i + '. Here is a longer reply with a few sentences so the chat scrolls. Keep your chapter short and clear, and check each source before you cite it. Then read it aloud once.', t: Date.now() - 1e6 + i * 1000 + 500 }); }
  await ctx.addInitScript(([l, m]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_chats_' + l.user.id, JSON.stringify({ remy: m, cite: [], remyChat: { id: 'c1', title: 'Study plan', created: Date.now() - 1e6 }, citeChat: null })); sessionStorage.s = 1; } }, [lg, msgs]);
  const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6500);
  await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} switchTab('ramzai'); }); await sleep(2500);
  const out = await p.evaluate(() => {
    const res = []; const root = document.querySelector('.screen.active');
    const all = [document.documentElement, document.body, root].concat([].slice.call(root.querySelectorAll('*')));
    all.forEach((el) => { const c = getComputedStyle(el); const r = el.getBoundingClientRect(); if (!r.width && el !== document.documentElement) return;
      const f = {}; ['maskImage', 'webkitMaskImage', 'backdropFilter', 'webkitBackdropFilter', 'filter', 'textShadow', 'willChange', 'contain', 'transform', 'contentVisibility', 'opacity'].forEach((k) => { const v = c[k]; if (v && v !== 'none' && v !== 'auto' && v !== 'normal' && v !== '1' && v !== 'visible') f[k] = v.slice(0, 90); });
      if (Object.keys(f).length) res.push({ el: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 3).join('.') : ''), pos: c.position, top: Math.round(r.top), h: Math.round(r.height), f }); });
    const seen = {}; return res.filter((x) => { const k = x.el.replace(/\d+/g, '') + JSON.stringify(x.f); if (seen[k]) return false; seen[k] = 1; return true; });
  });
  out.forEach((x) => console.log(JSON.stringify(x)));
  const ps = await p.evaluate(() => { const o = []; document.querySelectorAll('.screen.active *, .screen.active').forEach((el) => { ['::before', '::after'].forEach((w) => { const c = getComputedStyle(el, w); if (c.content === 'none' || c.display === 'none') return; const f = {}; ['backdropFilter', 'webkitBackdropFilter', 'filter', 'maskImage', 'webkitMaskImage', 'backgroundImage', 'backgroundColor', 'opacity'].forEach((k) => { const v = c[k]; if (v && v !== 'none' && v !== 'rgba(0, 0, 0, 0)' && v !== '1') f[k] = v.slice(0, 120); }); if (Object.keys(f).length) o.push((el.id || el.className) + w + ' ' + c.position + ' ' + JSON.stringify(f)); }); }); return o; });
  ps.forEach((x) => console.log('PSEUDO ' + x.slice(0, 330)));
  const fx = await p.evaluate(() => { const o = []; document.querySelectorAll('body *').forEach((el) => { const c = getComputedStyle(el); if ((c.position === 'fixed' || c.position === 'sticky') && el.getClientRects().length) { const r = el.getBoundingClientRect(); o.push((el.id || String(el.className).slice(0, 40)) + ' ' + c.position + ' ' + Math.round(r.top) + '..' + Math.round(r.bottom) + ' bg ' + c.backgroundColor + ' bd ' + c.backdropFilter); } }); return o; });
  fx.forEach((x) => console.log('FIXED ' + x));
  const scr = await p.evaluate(() => { const c = document.scrollingElement; const m = document.getElementById('remyChatMessages'); return { docH: c.scrollHeight, inner: innerHeight, msgs: m && m.children.length, msgScroll: m && [m.scrollHeight, m.clientHeight, getComputedStyle(m).overflowY], htmlBg: getComputedStyle(document.documentElement).backgroundColor, bodyBg: getComputedStyle(document.body).backgroundColor }; });
  console.log(JSON.stringify(scr));
  await p.screenshot({ path: '/tmp/rz/chat.png' }); await b.close();
})();
