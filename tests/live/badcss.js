// 11.7.1: the main style file or another style file arrives empty, as a web page, or not at all, once: the page never shows
// without its design, signed in or out, at phone, iPad and laptop sizes. WEB is served with the live headers. Prints PASS or FAIL.
const { chromium } = require('playwright');
const WEB = process.env.WEB || 'http://localhost:8094', LOCAL = 'http://127.0.0.1:5092', API = 'https://masterconvertbackend.onrender.com';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); let fails = 0;
const ok = (c, m, x) => { console.log((c ? 'PASS ' : 'FAIL ') + m + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const login = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const [w, h, dev] of [[390, 844, 'phone'], [820, 1180, 'iPad'], [1366, 768, 'laptop']]) for (const signed of [false, true]) for (const [what, file] of [['empty', 'app-8.7'], ['web page', 'app-8.7'], ['refused', 'app-8.7'], ['empty', 'p-x96']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block' });
    await ctx.route(API + '/**', async (r) => { try { const resp = await r.fetch({ url: r.request().url().replace(API, LOCAL) }); await r.fulfill({ response: resp }); } catch (e) { await r.abort(); } });
    let n = 1; await ctx.route(new RegExp('/' + file.replace('.', '\\.') + '\\.[0-9a-f]{10}\\.css$'), async (r) => { if (n-- > 0) { if (what === 'refused') return r.abort(); return r.fulfill({ status: 200, contentType: what === 'empty' ? 'text/css' : 'text/html', body: what === 'empty' ? '' : '<!doctype html><p>Mobile data page</p>' }); } return r.continue(); });
    if (signed) await ctx.addInitScript((l) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_tour4_' + l.user.id, '1'); sessionStorage.setItem('s', '1'); } }, login);
    const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(7000);
    const st = await p.evaluate(() => { const rules = [...document.querySelectorAll('link[rel=stylesheet]')].filter((l) => /^(app|p)-/.test(l.getAttribute('href') || '')).map((l) => { try { return l.sheet.cssRules.length; } catch (e) { return -1; } }); const menu = document.querySelector('#menuBtn svg, .brand svg'); return { on: document.documentElement.classList.contains('css-on'), app: rules[0], least: Math.min(...rules), icon: menu ? Math.round(menu.getBoundingClientRect().width) : 0 }; });
    ok(st.on && st.app > 500 && st.least > 0 && st.icon < 60, dev + (signed ? ', signed in' : ', signed out') + ': ' + file + ' arrives ' + what + ' once, and the page opens whole', st);
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
