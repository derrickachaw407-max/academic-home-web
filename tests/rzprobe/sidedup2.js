// the side list: every row, and the page each opens; rows that open the same page are listed together
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB=process.env.WEB||'http://127.0.0.1:8093';
const [W,H]=(process.env.SIZE||'414x896').split('x').map(Number);
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const mk = async () => { const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 900, hasTouch: W < 900 });
    await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
    await ctx.route('**/paystack**', (r) => r.abort());
    await ctx.addInitScript((l) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_sch_locked', '0'); sessionStorage.s = 1; } }, lg);
    const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6500); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} }); return [ctx, p]; };
  const openList = async (p) => { if (W < 900) { await p.click('#menuBtn'); await sleep(900); } };
  let [ctx, p] = await mk(); await openList(p);
  const rows = await p.evaluate(() => { const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
    const box = [...document.querySelectorAll('nav, aside, [role=navigation], .x94-side, .side, .drawer')].filter(vis).sort((a, c) => c.querySelectorAll('button, a').length - a.querySelectorAll('button, a').length)[0];
    return box ? [...box.querySelectorAll('button, a')].filter(vis).map((e, i) => ({ i, t: (e.textContent || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40), sel: e.id ? '#' + e.id : null })) : []; });
  await ctx.close(); const res = [];
  for (const r of rows) { [ctx, p] = await mk(); await openList(p);
    const dest = await p.evaluate((r) => { const vis = (e) => { const q = e.getBoundingClientRect(); return q.width > 0 && q.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
      const box = [...document.querySelectorAll('nav, aside, [role=navigation], .x94-side, .side, .drawer')].filter(vis).sort((a, c) => c.querySelectorAll('button, a').length - a.querySelectorAll('button, a').length)[0];
      const el = [...box.querySelectorAll('button, a')].filter(vis)[r.i]; if (!el) return 'gone'; el.click(); return 'ok'; }, r); await sleep(1600);
    const where = await p.evaluate(() => { const top = [...document.querySelectorAll('.modal-backdrop.open, dialog[open], .x96-full.open, .x99-page.open, .x96-full:not([hidden]), .x99-page:not([hidden])')].filter((e) => e.getBoundingClientRect().height > 0).pop();
      const s = document.querySelector('.screen.active'); return (top ? (top.id || top.className.split(' ')[0]) + ' / ' : '') + (s ? s.id : '') + (document.querySelector('#screen-ai.active, .ramz-open') ? ' (Ramz)' : ''); });
    if (/^(Ramz|Research writing)$/.test(r.t)) console.log(r.t, '::', (await p.evaluate(() => { const s = [...document.querySelectorAll('#screen-ai, .x96-full, .x99-page, dialog[open]')].filter((e) => e.getBoundingClientRect().height > 0); return s.map((e) => e.innerText).join(' || '); })).replace(/\s+/g, ' ').slice(0, 320)); res.push([r.t, dest === 'ok' ? where : dest]); await ctx.close(); }
  const by = {}; for (const [t, d] of res) (by[d] = by[d] || []).push(t);
  for (const [t, d] of res) console.log(t + '  =>  ' + d);
  console.log('\nSAME PAGE:'); for (const [d, ts] of Object.entries(by)) if (ts.length > 1) console.log(d + ': ' + ts.join(' | '));
  await b.close(); })();
