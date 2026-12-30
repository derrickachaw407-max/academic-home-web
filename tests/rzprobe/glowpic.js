const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB='http://127.0.0.1:8087';
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const [theme, tab, sel] of [['light', 'you', 'h3.profile-section-title'], ['dark', 'research', 'label.rs-label'], ['light', 'convert', '#cv51KindsH'], ['light', 'pricing', 'h2.faq-title']]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
    await ctx.addInitScript(([l, t]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_sch_locked', '0'); localStorage.setItem('mc_theme', t); localStorage.setItem('ah94_bg', 'hills'); sessionStorage.s = 1; } }, [lg, theme]);
    const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6000); await p.evaluate((x) => { try { closeWhatsNew(); } catch (e) {} switchTab(x); }, tab); await sleep(1000);
    const info = await p.evaluate((s) => { const e = [...document.querySelectorAll('.screen.active ' + s)].find((x) => x.getClientRects().length); if (!e) return null; e.scrollIntoView({ block: 'center' });
      let k = e, bgc = ''; while (k && k !== document.documentElement) { const c = getComputedStyle(k); if (c.backgroundColor !== 'rgba(0, 0, 0, 0)' && c.backgroundColor !== 'transparent') { bgc = k.tagName.toLowerCase() + '.' + String(k.className).split(' ')[0] + ' ' + c.backgroundColor; break; } k = k.parentElement; }
      const r = e.getBoundingClientRect(); return { box: bgc, y: Math.round(r.top), h: Math.round(r.height) }; }, sel);
    console.log(theme, tab, sel, JSON.stringify(info));
    if (info) await p.screenshot({ path: '/tmp/rz/glow-' + tab + '.png', clip: { x: 0, y: Math.max(0, info.y - 40), width: 390, height: 120 } });
    await ctx.close(); }
  await b.close(); })();
