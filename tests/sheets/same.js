// phones: each sheet that opens as a page looks exactly as before (11.7.3 against 11.7.4), pixel for pixel, at the top and scrolled to its end
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const fs = require('fs');
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092';
const OPEN = JSON.parse(fs.readFileSync(__dirname + '/openers.json', 'utf8'));
let fails = 0, passes = 0; const ok = (c, m, d) => { if (c) passes++; else { fails++; console.log('FAIL ' + m + (d ? ' ' + JSON.stringify(d).slice(0, 200) : '')); } };
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox', '--font-render-hinting=none'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const [W, H] of [[390, 844], [412, 915]]) for (const theme of ['light', 'dark']) {
    const shots = {};
    for (const web of [process.env.A || 'http://127.0.0.1:8096', process.env.B || 'http://127.0.0.1:8093']) {
      const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
      await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
      await ctx.addInitScript(([l, theme]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_theme', theme); sessionStorage.s = 1; } }, [lg, theme]);
      const p = await ctx.newPage(); await p.goto(web + '/'); await sleep(6500); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
      await p.addStyleTag({ content: '*{caret-color:transparent!important} .x96-hello, [data-time], time {visibility:hidden!important}' });
      for (const [id, fn] of Object.entries(OPEN)) {
        await p.evaluate((fn) => { try { switchTab('home'); } catch (e) {} try { window[fn](); } catch (e) {} }, fn); await sleep(1200);
        const pg = await p.evaluate((id) => { const bd = document.getElementById(id); return !!(bd && getComputedStyle(bd).display !== 'none' && bd.querySelector(':scope > .x99-page')); }, id);
        if (pg) { const a = await p.screenshot(); await p.evaluate((id) => { const sh = document.querySelector('#' + id + ' > .x99-page'); sh.scrollTop = sh.scrollHeight; }, id); await sleep(400); const z = await p.screenshot(); (shots[id] = shots[id] || []).push([a, z]); }
        await p.evaluate((id) => { const bd = document.getElementById(id); if (bd) bd.style.display = 'none'; document.querySelectorAll('.modal-backdrop').forEach((x) => { x.style.display = 'none'; }); document.body.style.overflow = ''; }, id); await sleep(120);
      }
      await ctx.close(); }
    for (const [id, l] of Object.entries(shots)) { if (l.length < 2) { ok(false, W + ' ' + theme + ' ' + id + ': a page in one version only'); continue; }
      const same = Buffer.compare(l[0][0], l[1][0]) === 0 && Buffer.compare(l[0][1], l[1][1]) === 0;
      if (!same && process.env.KEEP) { fs.mkdirSync('/tmp/rz/same', { recursive: true }); fs.writeFileSync('/tmp/rz/same/' + W + theme + id + '-a.png', l[0][1]); fs.writeFileSync('/tmp/rz/same/' + W + theme + id + '-b.png', l[1][1]); fs.writeFileSync('/tmp/rz/same/' + W + theme + id + '-a0.png', l[0][0]); fs.writeFileSync('/tmp/rz/same/' + W + theme + id + '-b0.png', l[1][0]); }
      ok(same, W + 'x' + H + ' ' + theme + ' ' + id + ': same pixels as 11.7.3, top and end'); }
  }
  console.log(fails ? fails + ' FAILED, ' + passes + ' passed' : 'ALL PASS (' + passes + ' checks)'); await b.close(); process.exit(fails ? 1 : 0); })();
