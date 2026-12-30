// where "Research writing" leads: from Tools, from the side list, and openAutoResearch()
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB=process.env.WEB||'http://127.0.0.1:8087';
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const mk = async () => { const ctx = await b.newContext({ viewport: { width: 414, height: 896 }, isMobile: true, hasTouch: true });
    await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
    await ctx.addInitScript((l) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); sessionStorage.s = 1; } }, lg);
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 150))); await p.goto(WEB + '/'); await sleep(6500); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} }); return [ctx, p, errs]; };
  const where = (p) => p.evaluate(() => { const vis = (e) => e.getBoundingClientRect().height > 0 && getComputedStyle(e).visibility !== 'hidden';
    const tops = [...document.querySelectorAll('dialog[open], .x96-full, .x99-page, .modal-backdrop.open, .rzp.open, [role=dialog]')].filter(vis).map((e) => (e.id || e.className.split(' ')[0]) + ': ' + (e.querySelector('h1,h2,h3,.modal-title') || {}).textContent);
    return { screen: (document.querySelector('.screen.active') || {}).id, tops, head: ((document.querySelector('.screen.active h1, .screen.active .mini-title') || {}).textContent || '').trim().slice(0, 40) }; });
  for (const how of ['tools', 'side', 'fn']) { const [ctx, p, errs] = await mk();
    if (how === 'tools') { await p.evaluate(() => switchTab('tools')); await sleep(900); await p.evaluate(() => { const r = [...document.querySelectorAll('#screen-tools button, #screen-tools [role=button], #screen-tools a')].find((x) => /^Research writing/.test(x.textContent.trim())); r ? r.click() : console.log('no row'); }); }
    if (how === 'side') { await p.click('#menuBtn'); await sleep(900); await p.evaluate(() => { [...document.querySelectorAll('.d70-panel .d70-row')].find((x) => /Research writing/.test(x.textContent)).click(); }); }
    if (how === 'fn') await p.evaluate(() => openAutoResearch());
    await sleep(1800); console.log(how, JSON.stringify(await where(p)), errs.join(' | ')); await ctx.close(); }
  await b.close(); })();
