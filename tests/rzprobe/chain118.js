// the layers behind a line of words on the rebuild: each ancestor's background, alpha and the rule's element
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB=process.env.WEB||'http://127.0.0.1:8087';
const [W,H]=(process.env.SIZE||'412x915').split('x').map(Number);
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 900, hasTouch: W < 900 });
  await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
  await ctx.addInitScript(([l, e]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_sch_locked', '0'); localStorage.setItem('mc_theme', e.THEME || 'light'); localStorage.setItem('ah_design', e.DESIGN || 'folders'); localStorage.setItem('ah94_bg', e.BG || 'dunes'); localStorage.setItem('ah92_guide', 'new'); sessionStorage.s = 1; } }, [lg, process.env]);
  const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(7000); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
  await p.evaluate((t) => switchTab(t), process.env.TAB || 'research'); await sleep(1500);
  console.log(await p.evaluate((txt) => { const out = []; const tw = document.createTreeWalker(document.querySelector('.screen.active'), NodeFilter.SHOW_TEXT); let n;
    while (tw.nextNode()) if (tw.currentNode.textContent.trim() === txt) { n = tw.currentNode.parentElement; break; } if (!n) return 'not found';
    for (let k = n; k && k !== document.documentElement; k = k.parentElement) { const c = getComputedStyle(k); if (c.backgroundColor !== 'rgba(0, 0, 0, 0)' || c.backgroundImage !== 'none') out.push(k.tagName + '#' + k.id + '.' + String(k.className).split(' ').join('.') + ' bg=' + c.backgroundColor + ' img=' + c.backgroundImage.slice(0, 60)); }
    return out.join('\n'); }, process.env.TXT));
  await b.close(); })();
