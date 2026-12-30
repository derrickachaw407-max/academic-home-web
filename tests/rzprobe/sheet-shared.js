// pictures for the shared-parts report: the title bar of four pages on a 320 phone (French), and the top of Home with a picture in Folders, with the strip colour drawn above
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB='http://127.0.0.1:8087', OUT='/tmp/rz/shared/'; require('fs').mkdirSync(OUT, { recursive: true });
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  async function ctxFor(w, h, o) { const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
    await ctx.addInitScript(([l, o]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_sch_locked', '0'); for (const k in o) localStorage.setItem(k, o[k]); sessionStorage.s = 1; } }, [lg, o]);
    const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6000); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} }); return [ctx, p]; }
  let [c, p] = await ctxFor(320, 640, { ah95_lang: 'fr' });
  for (const t of ['research', 'library', 'results', 'analyse-data']) { await p.evaluate((x) => { try { switchTab(x); } catch (e) {} }, t); await sleep(900); await p.screenshot({ path: OUT + 'title-320-fr-' + t + '.png', clip: { x: 0, y: 0, width: 320, height: 150 } }); }
  await c.close();
  for (const [design, theme] of [['folders', 'light'], ['folders', 'dark'], ['cover', 'light']]) { [c, p] = await ctxFor(390, 844, { ah_design: design, mc_theme: theme, ah94_bg: 'hills' }); await sleep(800);
    const col = await p.evaluate(() => document.querySelector('meta[name=theme-color]').content);
    await p.evaluate((col) => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;right:0;top:0;height:34px;z-index:2147483647;background:' + col + ';box-shadow:0 1px 0 rgba(0,0,0,.25)'; document.body.appendChild(d); document.documentElement.style.paddingTop = '0'; }, col);
    await p.screenshot({ path: OUT + 'strip-' + design + '-' + theme + '-hills.png', clip: { x: 0, y: 0, width: 390, height: 220 } }); console.log(design, theme, col); await c.close(); }
  await b.close(); })();
