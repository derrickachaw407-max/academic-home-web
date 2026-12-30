// Home and Account as their iPhone shows them: 414 x 896, Navy Gold, desk photo, light, explanations on (Beginner)
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', OUT='/tmp/rz/ba/'; require('fs').mkdirSync(OUT, { recursive: true });
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1';
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const [tag, web] of [['before', 'http://127.0.0.1:8094'], ['after', 'http://127.0.0.1:8093']]) for (const theme of (process.env.THEMES || 'light').split(',')) {
    const ctx = await b.newContext({ viewport: { width: 414, height: 896 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, userAgent: UA });
    await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
    await ctx.addInitScript(([l, th]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_sch_locked', '0'); localStorage.setItem('mc_theme', th); localStorage.setItem('ah94_bg', 'photo'); localStorage.setItem('ah92_guide', 'new'); sessionStorage.s = 1; } }, [lg, theme]);
    const p = await ctx.newPage(); await p.goto(web + '/'); await sleep(7000); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} }); await sleep(500);
    await p.screenshot({ path: OUT + 'home-' + theme + '-' + tag + '.png' });
    await p.evaluate(() => { const tw = document.createTreeWalker(document.querySelector('.screen.active'), NodeFilter.SHOW_TEXT); while (tw.nextNode()) if (/^Your tools$/i.test(tw.currentNode.textContent.trim())) { const e = tw.currentNode.parentElement; (document.scrollingElement).scrollTop = e.getBoundingClientRect().top + scrollY - 260; break; } }); await sleep(1200);
    await p.screenshot({ path: OUT + 'home-scrolled-' + theme + '-' + tag + '.png' });
    await p.evaluate(() => { document.scrollingElement.scrollTop = 0; }); await sleep(600);
    await p.evaluate(() => switchTab('you')); await sleep(1500);
    await p.evaluate(() => { const tw = document.createTreeWalker(document.querySelector('.screen.active'), NodeFilter.SHOW_TEXT); while (tw.nextNode()) if (tw.currentNode.textContent.trim() === 'Account settings') { const e = tw.currentNode.parentElement; const y = e.getBoundingClientRect().top + scrollY - 410; document.scrollingElement.scrollTop = y; return; } }); await sleep(700);
    await p.screenshot({ path: OUT + 'account-' + theme + '-' + tag + '.png' });
    await p.evaluate(() => { document.scrollingElement.scrollTop = 0; switchTab('research'); }); await sleep(1500);
    await p.screenshot({ path: OUT + 'research-' + theme + '-' + tag + '.png' });
    await ctx.close(); }
  await b.close(); })();
