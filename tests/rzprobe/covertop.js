const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  for (const tab of ['home', 'tools', 'library']) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await ctx.addInitScript(() => { if (!sessionStorage.s) { localStorage.setItem('ah_design', 'cover'); localStorage.setItem('mc_theme', 'light'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); sessionStorage.s = 1; } });
    const p = await ctx.newPage(); await p.goto('http://127.0.0.1:8087/'); await sleep(5000); await p.evaluate((t) => { try { closeWhatsNew(); } catch (e) {} try { switchTab(t); } catch (e) {} }, tab); await sleep(1200);
    console.log(tab, await p.evaluate(() => [document.documentElement.getAttribute('data-ah-bg'), localStorage.getItem('ah94_bg'), document.documentElement.getAttribute('data-x94-bg')].join(' ')));
    await p.screenshot({ path: '/tmp/rz/covertop-' + tab + '.png', clip: { x: 0, y: 0, width: 390, height: 160 } }); await ctx.close(); }
  await b.close(); })();
