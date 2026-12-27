// Back never goes round in a circle: for each pair of pages A and B that can open each other, open A, then B, then A
// again, then press Back until Home. Back must reach Home, and no page may come up twice on the way.
// Ways back: the page's own Back (or the top bar's), and the browser's Back (the same path as the iPhone's edge swipe
// and Android's Back). Usage: WEB=... node tests/back/run.js   (SIZE=390x844, WAY=button|browser|both, PAGES=a,b,c, FROM=a,b to share the work)
const { chromium } = require('playwright');
const API = 'https://masterconvertbackend.onrender.com', LOCAL = 'http://127.0.0.1:5092', WEB = process.env.WEB || 'http://127.0.0.1:8094';
const [W, H] = (process.env.SIZE || '390x844').split('x').map(Number);
const WAYS = (process.env.WAY || 'both') === 'both' ? ['button', 'browser'] : [process.env.WAY];
const PAGES = (process.env.PAGES || 'tools,research,path,surveys,analyse,sample,interviews,cites,results,natural,aid,correct,projects,activity,convert,pricing,you,handout,library,pdftools,kept,proof,ai').split(',');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0, passes = 0;
const ok = (c, m) => { if (c) passes++; else { fails++; console.log('FAIL ' + m); } };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const login = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const ls = { mc_auth_token: login.token, mc_user: JSON.stringify(login.user), ah94_tour_done: '1', mc_orient_v2: '1', ['mc_tour4_' + login.user.id]: '1' };
  for (const way of WAYS) {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: W < 900, isMobile: W < 900 });
    await ctx.route(API + '/**', async (r) => { try { const resp = await r.fetch({ url: r.request().url().replace(API, LOCAL) }); await r.fulfill({ response: resp }); } catch (e) { await r.abort(); } });
    await ctx.addInitScript((ls) => { if (!sessionStorage.getItem('s')) { Object.keys(ls).forEach((k) => localStorage.setItem(k, ls[k])); sessionStorage.setItem('s', '1'); } }, ls);
    const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
    await page.goto(WEB + '/'); await sleep(6000);
    await page.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
    const have = await page.evaluate((P) => P.filter((p) => document.getElementById('screen-' + p)), PAGES);
    const act = () => page.evaluate(() => { const s = document.querySelector('.screen.active'); return s ? s.id.replace('screen-', '') : ''; });
    const press = async () => {
      if (way === 'browser') { await page.goBack({ timeout: 3000 }).catch(() => {}); return; }
      await page.evaluate(() => { const a = document.querySelector('.screen.active'); const own = a && [...a.querySelectorAll('button[aria-label^="Back"], .mini-x, .x96-back')].find((x) => x.getClientRects().length); const tb = document.getElementById('x98Back'); const btn = own || (tb && !tb.hidden ? tb : null); if (btn) { btn.click(); return 0; } return a && a.id !== 'screen-home' ? 1 : 0; }).then((h) => h ? page.goBack({ timeout: 3000 }).catch(() => {}) : 0);
    };
    const FROM = process.env.FROM ? process.env.FROM.split(',') : have;
    for (const a of have.filter((p) => FROM.includes(p))) for (const c of have) {
      if (a === c) continue;
      await page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => { try { d.close(); } catch (e) {} }); try { switchTab('home'); } catch (e) {} try { _miniStack = []; } catch (e) {} }); await sleep(250);
      for (const t of [a, c, a]) { await page.evaluate((t) => switchTab(t), t); await sleep(220); }
      const seen = [await act()];
      for (let i = 0; i < 7 && seen[seen.length - 1] !== 'home'; i++) { await press(); await sleep(420); seen.push(await act()); }
      const path = seen.join('>'), after = seen.slice(1), circle = after.some((p, i) => p !== 'home' && after.indexOf(p) !== i) || after.includes(a) && after.indexOf(a) < after.length - 1 && after[after.length - 1] !== 'home';
      ok(seen[seen.length - 1] === 'home' && !circle, way + ' ' + W + 'x' + H + ': ' + a + ' > ' + c + ' > ' + a + ', then Back reaches Home without a circle: ' + path);
    }
    if (errs.length) console.log('page errors', errs.slice(0, 3));
    await ctx.close();
  }
  await b.close();
  console.log(fails ? fails + ' FAILED (' + (passes + fails) + ' checks)' : 'ALL PASS (' + passes + ' checks)');
  process.exit(fails ? 1 : 0);
})();
