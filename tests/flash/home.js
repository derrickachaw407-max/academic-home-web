// Home, frame by frame: while Home is drawn again (a greeting refresh, a pull, a language, look or light change, coming back to the app),
// no frame may show an old coloured icon in Your tools, an empty Your tools card, or a row that jumps.
// Usage: WEB=... SIZE=390x844 node tests/flash/home.js   (Chrome); WK=1 uses Safari's engine through WebKitWebDriver (WD=...)
const { chromium } = require('playwright');
const API = 'https://masterconvertbackend.onrender.com', LOCAL = 'http://127.0.0.1:5092', WEB = process.env.WEB || 'http://127.0.0.1:8087';
const [W, H] = (process.env.SIZE || '390x844').split('x').map(Number);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); let fails = 0, passes = 0;
const ok = (c, m, d) => { if (c) { passes++; console.log('PASS ' + m); } else { fails++; console.log('FAIL ' + m + (d ? ' ' + JSON.stringify(d).slice(0, 400) : '')); } };
const WATCH = `window.__fr = []; (function loop() { var box = document.getElementById("x96Tools"), s = document.getElementById("screen-home");
  if (s && s.classList.contains("active") && box) { var bad = 0, rows = box.querySelectorAll(".x96-page:first-child .x96-trow"); box.querySelectorAll(".x96-page:first-child .x96-tic").forEach(function (t) { if (!t.getAttribute("data-ic") && t.querySelector("svg, img")) bad++; });
    var r = box.getBoundingClientRect(), st = rows[0] && rows[0].querySelector("strong"); window.__fr.push({ t: Math.round(performance.now()), bad: bad, hid: box.hidden || !r.height, n: rows.length, top: Math.round(r.top + scrollY), h: Math.round(r.height), x: st ? Math.round(st.getBoundingClientRect().left) : -1, name: st ? st.textContent : "" }); }
  if (window.__frOn !== false) requestAnimationFrame(loop); })(); 1`;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const login = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const design of ['folders', 'cover']) for (const theme of ['light', 'dark']) {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: W < 900, isMobile: W < 700, colorScheme: theme });
    await ctx.route(API + '/**', async (r) => { try { const resp = await r.fetch({ url: r.request().url().replace(API, LOCAL) }); await r.fulfill({ response: resp }); } catch (e) { await r.abort(); } });
    await ctx.addInitScript(([l, d, t]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('ah_design', d); localStorage.setItem('mc_theme', t); sessionStorage.s = 1; } }, [login, design, theme]);
    const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6500); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} switchTab('home'); });
    const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });   // a slow phone
    await sleep(1500); await p.evaluate(WATCH); await sleep(400);
    const steps = [
      ['the greeting refreshes', () => p.evaluate(() => { try { setGreeting(); } catch (e) {} try { _h70Apply(); } catch (e) {} })],
      ['Home is shown again', () => p.evaluate(() => { try { _homeContinueShow(); } catch (e) {} })],
      ['the app comes back', () => p.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('pageshow')); window.dispatchEvent(new Event('focus')); })],
      ['a pull down and back', async () => { await p.evaluate(() => { window.scrollTo(0, 0); window.dispatchEvent(new Event('scroll')); window.dispatchEvent(new Event('resize')); }); await p.mouse.move(W / 2, 300); await p.mouse.wheel(0, -400); await sleep(150); await p.mouse.wheel(0, 400); await sleep(150); await p.evaluate(() => window.scrollTo(0, 0)); }],
      ['light and dark', () => p.evaluate(() => { var b = document.getElementById('themeToggleBtn') || document.getElementById('themeToggleBtnAuth'); if (b) { b.click(); b.click(); } })],
      ['the language changes and back', async () => { await p.evaluate(() => x95.set('es')); await sleep(1400); await p.evaluate(() => x95.set('en')); }],
      ['Arrange Home opened and closed', () => p.evaluate(() => { try { h70Open(); h70Close(); } catch (e) {} })],
    ];
    for (const [name, go] of steps) {
      await p.evaluate(() => { window.__fr = []; }); await go(); await sleep(1600);
      const fr = await p.evaluate(() => window.__fr); const start = fr[0] || {};
      const lang = /language/.test(name), badF = fr.filter((f) => f.bad).length, hidF = fr.filter((f) => f.hid).length, jumps = fr.filter((f, i) => i && (Math.abs(f.top - fr[i - 1].top) > (lang ? 40 : 1) || (!lang && Math.abs(f.h - fr[i - 1].h) > 1) || (!lang && f.x >= 0 && fr[i - 1].x >= 0 && Math.abs(f.x - fr[i - 1].x) > 1) || (!lang && f.name !== fr[i - 1].name))).length;
      ok(fr.length > 20 && !badF && !hidF && !jumps, design + ' ' + theme + ', ' + name + ': ' + fr.length + ' frames, old icons in ' + badF + ', card empty in ' + hidF + ', jumps in ' + jumps, badF || hidF || jumps ? fr.filter((f, i) => f.bad || f.hid || (i && (f.top !== fr[i - 1].top || f.h !== fr[i - 1].h || f.x !== fr[i - 1].x || f.name !== fr[i - 1].name))).slice(0, 4) : null);
    }
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED (' + (passes + fails) + ' checks)' : 'ALL PASS (' + passes + ' checks)'); process.exit(fails ? 1 : 0);
})();
