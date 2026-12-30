// Frames of Home's Your tools card while the greeting refreshes, as a slowed phone draws them (Chrome's own frame stream)
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const fs = require('fs');
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB=process.env.WEB, TAG=process.env.TAG, D=process.env.DESIGN||'folders', T=process.env.THEME||'light';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const ctx = await b.newContext({ recordVideo: { dir: '/tmp/sheets/vid-' + TAG + '-' + D + '-' + T, size: { width: 414, height: 848 } }, viewport: { width: 414, height: 848 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, colorScheme: T });
  await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
  await ctx.addInitScript(([l, d, t]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_sch_locked', '0'); localStorage.setItem('ah_design', d); localStorage.setItem('mc_theme', t); sessionStorage.s = 1; } }, [lg, D, T]);
  const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6500); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} switchTab('home'); }); await p.evaluate(() => document.getElementById('x96Tools').scrollIntoView({ block: 'center' })); await sleep(1500);
  const box = await p.evaluate(() => { const r = document.getElementById('x96Tools').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top) - 10, Math.round(r.width), Math.round(r.height) + 20]; });
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const frames = []; cdp.on('Page.screencastFrame', async (f) => { frames.push(f.data); try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch (e) {} });
  await cdp.send('Page.startScreencast', { format: 'png', everyNthFrame: 1 }); await sleep(600); const n0 = frames.length;
  await p.evaluate(() => { document.title = 'GO'; }); await sleep(300); const t0 = Date.now(); await p.evaluate(() => { try { setGreeting(); } catch (e) {} try { _h70Apply(); } catch (e) {} }); await sleep(1500); await cdp.send('Page.stopScreencast');
  const dir = '/tmp/sheets/home-' + TAG + '-' + D + '-' + T; fs.mkdirSync(dir, { recursive: true });
  frames.slice(Math.max(0, n0 - 1)).forEach((d, i) => fs.writeFileSync(dir + '/' + String(i).padStart(3, '0') + '.png', Buffer.from(d, 'base64')));
  fs.writeFileSync(dir + '/box.json', JSON.stringify(box)); fs.writeFileSync(dir + '/t0.txt', String(t0)); await ctx.close(); console.log(TAG, D, T, 'frames', frames.length - n0 + 1, 'box', box); await b.close();
})();
