// every sheet that opens as a whole page: scrolled to its end, its last line and button are on the screen
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const fs = require('fs');
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB=process.env.WEB||'http://127.0.0.1:8087';
const OPEN = JSON.parse(fs.readFileSync(__dirname + '/openers.json', 'utf8'));
const SIZES = (process.env.SIZES || '390x844,412x915,820x1180,1180x820,1366x800').split(','), LANGS = (process.env.LANGS || 'en,es,fr,pt,ar,zh,hi').split(','), THEMES = (process.env.THEMES || 'light,dark').split(',');
let fails = 0, passes = 0, pages = 0; const ok = (c, m, d) => { if (c) passes++; else { fails++; console.log('FAIL ' + m + (d ? ' ' + JSON.stringify(d).slice(0, 300) : '')); } };
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const combos = []; for (const sz of SIZES) for (const theme of THEMES) for (const lang of LANGS) combos.push([sz, theme, lang]);
  for (let ci = 0; ci < combos.length; ci++) { const [sz, theme, lang] = combos[ci]; const [W, H] = sz.split('x').map(Number); const tag = sz + ' ' + theme + ' ' + lang; const f0 = fails, p0 = passes;
   try {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 900, hasTouch: W < 900 });
    await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
    await ctx.addInitScript(([l, lang, theme]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('ah95_lang', lang); localStorage.setItem('mc_theme', theme); sessionStorage.s = 1; } }, [lg, lang, theme]);
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 120)));
    await p.goto(WEB + '/'); await sleep(6500); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
    for (const [id, fn] of Object.entries(OPEN)) {
      await p.evaluate((fn) => { try { switchTab('home'); } catch (e) {} try { window[fn](); } catch (e) {} }, fn); await sleep(800);
      const r = await p.evaluate((id) => { const bd = document.getElementById(id); if (!bd || getComputedStyle(bd).display === 'none') return null; const sh = bd.querySelector(':scope > .x99-page'); if (!sh) return { small: 1 };
        [sh, ...sh.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(e).overflowY)).forEach((e) => { e.scrollTop = e.scrollHeight; });
        const clipped = (e) => { const q = e.getBoundingClientRect(); for (let k = e.parentElement; k && k !== sh; k = k.parentElement) { const st = getComputedStyle(k); if (st.overflowY !== 'visible' || st.overflowX !== 'visible') { const r = k.getBoundingClientRect(); if (q.top >= r.bottom - 1 || q.bottom <= r.top + 1) return true; } } return false; };
        const vis = [...sh.querySelectorAll('button, input, a, p, li, label, small, strong, h2, h3')].filter((e) => { const q = e.getBoundingClientRect(); return q.width && q.height && (!e.checkVisibility || e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) && !e.closest('details:not([open]) > :not(summary)') && !clipped(e); });
        const last = vis.reduce((a, e) => { const y = e.getBoundingClientRect().bottom; return y > a[0] ? [y, e.textContent.trim().slice(0, 30)] : a; }, [0, '']); const sr = sh.getBoundingClientRect();
        return { bottom: Math.round(sr.bottom), last: Math.round(last[0]), what: last[1], vh: innerHeight }; }, id);
      if (r && !r.small) { pages++; ok(r.bottom <= r.vh + 1 && r.last <= r.vh + 1, tag + ' ' + id + ': ends on the screen, last line in reach', r); }
      await p.evaluate((id) => { const bd = document.getElementById(id); if (bd) bd.style.display = 'none'; document.querySelectorAll('.modal-backdrop').forEach((x) => { x.style.display = 'none'; }); document.body.style.overflow = ''; }, id); await sleep(120);
    }
    ok(!errs.length, tag + ': no script errors', errs.slice(0, 2)); await ctx.close(); console.log('done ' + tag + ' ' + (passes - p0) + ' passed');
   } catch (e) {   // the browser's page crashed (memory): once more, from the start of this case
     fails = f0; passes = p0; combos.__r = (combos.__r || {}); combos.__r[ci] = (combos.__r[ci] || 0) + 1; console.log('again ' + tag + ': ' + String(e).slice(0, 80));
     if (combos.__r[ci] < 3) ci--; else ok(false, tag + ': page crashed three times');
   } }
  console.log((fails ? fails + ' FAILED, ' + passes + ' passed' : 'ALL PASS (' + passes + ' checks)') + ', ' + pages + ' page sheets measured'); await b.close(); process.exit(fails ? 1 : 0); })();
