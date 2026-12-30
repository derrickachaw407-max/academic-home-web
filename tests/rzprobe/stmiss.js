// Still missing on Research writing, before and after, phone and laptop, with many boxes missing and with two
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const fs = require('fs');
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', OUT = '/tmp/rz/stmiss/'; fs.mkdirSync(OUT, { recursive: true });
const WORK = { works: [{ id: 'w1', way: 'scratch', at: 1798400000000, v: { topic: 'Phone use in bed and sleep quality' }, stage: 'topic' }], cur: 'w1' };
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const [ver, web] of [['before', 'http://127.0.0.1:8099'], ['after', 'http://127.0.0.1:8087']]) for (const [dev, W, H] of [['phone', 390, 844], ['laptop', 1366, 800]]) for (const st of ['many', 'two']) {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 900, hasTouch: W < 900, deviceScaleFactor: W < 900 ? 2 : 1 });
    await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
    await ctx.addInitScript(([l, work, lang]) => { if (!sessionStorage.s) { localStorage.clear(); localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_theme', 'light'); localStorage.setItem('ah95_lang', lang); localStorage.setItem('x99_rw1', JSON.stringify(work)); sessionStorage.s = 1; } }, [lg, WORK, process.env.LANG2 || 'en']);
    const p = await ctx.newPage(); await p.goto(web + '/'); await sleep(6500); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
    if (st === 'two') {
      await p.evaluate(() => rwOpenWriting()); await sleep(900);
      await p.evaluate(() => { const ks = [...document.querySelectorAll('#rwPage [data-rw=goto]')].map((e) => [e.dataset.v, e.dataset.k]); const w = JSON.parse(localStorage.getItem('x99_rw1')); const keep = [ks[2], ks[ks.length - 4]].map((x) => x[1]); ks.forEach(([s, k]) => { if (keep.indexOf(k) < 0) w.works[0].v[k] = k === 'title' ? 'Phone use in bed and sleep quality among university students' : 'x'; }); localStorage.setItem('x99_rw1', JSON.stringify(w)); });
      await p.reload(); await sleep(6500); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
    }
    await p.evaluate(() => rwOpenWriting()); await sleep(1200);
    const n = await p.evaluate(() => document.querySelectorAll('#rwPage [data-rw=goto]').length);
    const tag = ver + '-' + dev + '-' + st + (process.env.LANG2 ? '-' + process.env.LANG2 : '');
    await p.screenshot({ path: OUT + tag + '.png', fullPage: false });
    // the Still missing box alone, whole
    const card = await p.$('#rwPage .x99-rw-misscard') || await p.evaluateHandle(() => [...document.querySelectorAll('#rwPage .x99-rw-card')].find((c) => /Still missing|Falta|manque|Ainda|ينقص|缺|बाकी/.test(c.textContent)));
    await p.addStyleTag({ content: '#screen-rw .mini-top, #rwStrip { position: static !important; } .x94-skiplink { display: none !important; }' }); await sleep(300);
    try { await card.screenshot({ path: OUT + tag + '-box.png' }); } catch (e) { console.log('no box', tag); }
    if (ver === 'after') { await p.evaluate(() => { const t = document.querySelector('#rwPage .x99-rw-tile[data-rw=how][data-v=auto]'); t && t.click(); }); await sleep(900); await p.screenshot({ path: OUT + tag + '-automatic.png' }); }
    console.log(tag, n, 'missing'); await ctx.close(); }
  await b.close(); })();
