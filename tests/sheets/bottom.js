// laptop: a sheet drawn as a whole page beside the side list; can its last line be reached, scrolled to the end?
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const fs = require('fs');
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB=process.env.WEB||'http://127.0.0.1:8087';
const OPEN = JSON.parse(fs.readFileSync(__dirname + '/openers.json', 'utf8'));
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const [W, H] = (process.env.SIZE || '1366x800').split('x').map(Number);
  const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 900, hasTouch: W < 900 });
  await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
  await ctx.addInitScript((l) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); sessionStorage.s = 1; } }, lg);
  const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6500); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
  for (const id of (process.env.ONLY || 'searchBackdrop,accountSettingsBackdrop,termsBackdrop,memoryBackdrop').split(',')) {
    await p.evaluate((fn) => { try { switchTab('home'); window[fn](); } catch (e) {} }, OPEN[id]); await sleep(900);
    const r = await p.evaluate((id) => { const bd = document.getElementById(id); const sh = bd.firstElementChild;
      // every element that scrolls inside: scroll it to its end
      const sc = [bd, ...bd.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(e).overflowY));
      sc.forEach((e) => { e.scrollTop = e.scrollHeight; });
      const leaves = [...sh.querySelectorAll('button, input, p, li, h2, h3, a, label, small, strong')].filter((e) => e.getClientRects().length);
      const last = leaves.reduce((a, e) => { const y = e.getBoundingClientRect().bottom; return y > a[0] ? [y, e.textContent.trim().slice(0, 40)] : a; }, [0, '']);
      const shr = sh.getBoundingClientRect(), bdr = bd.getBoundingClientRect();
      return { id, bd: [bdr.top, bdr.height].map(Math.round), sh: [shr.top, shr.height, shr.bottom].map(Math.round), scrollers: sc.map((e) => (e.id || e.className.split(' ')[0]) + ' ' + e.clientHeight + '/' + e.scrollHeight), lastBottom: Math.round(last[0]), last: last[1], vh: innerHeight, docScroll: document.scrollingElement.scrollHeight > innerHeight + 2 }; }, id);
    console.log(JSON.stringify(r));
    if (process.env.SHOT) await p.screenshot({ path: '/tmp/rz/bottom-' + id + '.png' });
    await p.evaluate((id) => { document.getElementById(id).style.display = 'none'; }, id); }
  await b.close(); })();
