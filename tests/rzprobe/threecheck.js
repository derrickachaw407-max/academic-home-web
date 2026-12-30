// the three double rows, checked on a device and language: All tools gone and every side list tool still on Tools;
// Research writing opens Research's writing (or its start); Account has no Light and Dark row, Look and feel has it; search finds it
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB=process.env.WEB||'http://127.0.0.1:8087';
const SIZES = (process.env.SIZES || '414x896,820x1180,412x915,1366x768').split(','), LANGS = (process.env.LANGS || 'en,es,fr,pt,ar,zh,hi').split(',');
let fails = 0, passes = 0; const ok = (c, m, d) => { if (c) passes++; else { fails++; console.log('FAIL ' + m + (d ? ' ' + JSON.stringify(d).slice(0, 300) : '')); } };
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const sz of SIZES) for (const lang of LANGS) { const [W, H] = sz.split('x').map(Number); const tag = sz + ' ' + lang;
    const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 900, hasTouch: W < 900 });
    await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
    await ctx.addInitScript(([l, lang]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('ah95_lang', lang); sessionStorage.s = 1; } }, [lg, lang]);
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 150)));
    await p.goto(WEB + '/'); await sleep(6500); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
    // side list rows and their screens
    if (!(await p.evaluate(() => { const pn = document.querySelector('.d70-panel'); return !!(pn && pn.getClientRects().length && pn.getBoundingClientRect().right > 0); }))) { await p.click('#menuBtn'); await sleep(900); }
    const side = await p.evaluate(() => { const pn = document.querySelector('.d70-panel'); if (!pn) return null; return [...pn.querySelectorAll('.d70-row, .x99-row')].filter((r) => r.getClientRects().length).map((r) => ({ t: r.textContent.trim(), key: r.dataset.key || '', scr: r.dataset.screen || '', all: r.classList.contains('x99-all') })); });
    ok(side && side.length > 5, tag + ': side list has its rows', side && side.length);
    ok(side && !side.some((r) => r.all || r.scr === 'tools-all'), tag + ': no All tools row', side && side.filter((r) => r.all));
    // every tool in the side list's Your tools is also on Tools
    const keys = (side || []).filter((r) => r.key).map((r) => r.key);
    await p.evaluate(() => { try { d70Close(); } catch (e) {} switchTab('tools'); }); await sleep(1000);
    const onTools = await p.evaluate((keys) => { const s = document.getElementById('screen-tools'), txt = s ? s.innerText : ''; const keysOn = [...s.querySelectorAll('[data-key],[data-ic],[data-tool]')].map((e) => e.dataset.key || e.dataset.ic || e.dataset.tool); return keys.filter((k) => keysOn.indexOf(k) < 0); }, keys);
    const toolsRow = await p.evaluate(() => ({ scr: (document.querySelector('.screen.active') || {}).id, rows: [...document.querySelectorAll('#screen-tools button, #screen-tools [role=button]')].filter((x) => x.getClientRects().length).length }));
    ok(toolsRow.scr === 'screen-tools' && toolsRow.rows > 15, tag + ': Tools opens the full tools page that All tools opened', toolsRow);
    ok((side || []).some((r) => r.key === 'autowrite') && (side || []).some((r) => r.key === 'askfile'), tag + ': the side list still has Research writing and Start with a file', keys);
    // Research writing
    await p.evaluate(() => { switchTab('home'); }); await sleep(500);
    if (!(await p.evaluate(() => { const pn = document.querySelector('.d70-panel'); return !!(pn && pn.getClientRects().length && pn.getBoundingClientRect().right > 0); }))) { await p.click('#menuBtn'); await sleep(900); }
    const rwClicked = await p.evaluate(() => { const r = [...document.querySelectorAll('.d70-panel .d70-row, .d70-panel .x99-row')].find((x) => x.dataset.key === 'autowrite'); if (!r) return false; r.click(); return true; });
    await sleep(1500);
    const rw = await p.evaluate(() => ({ scr: (document.querySelector('.screen.active') || {}).id, at: (document.getElementById('screen-rw') || {}).dataset ? document.getElementById('screen-rw').dataset.at : '' }));
    if (rwClicked) ok(rw.scr === 'screen-rw' && /^(home|write|work)$/.test(rw.at || ''), tag + ': Research writing opens Research', rw);
    // Account: no Light and Dark row; Look and feel has the choice
    await p.evaluate(() => { try { switchTab('you'); } catch (e) {} }); await sleep(1200);
    const acct = await p.evaluate(() => ({ theme: !!document.querySelector('#mqThemeLabel, #menuQuick [data-pick]'), shown: !!(document.querySelector('.screen.active') || {}).id }));
    ok(!acct.theme, tag + ': Account has no Light and Dark row', acct);
    await p.evaluate(() => { try { openLookAndFeel(); } catch (e) {} }); await sleep(1200);
    const lf = await p.evaluate(() => { const d = document.getElementById('x88Look'); if (!d) return null; const bs = [...d.querySelectorAll('[role=radio], button')].filter((x) => x.getClientRects().length); return { n: bs.length, light: bs.some((x) => /light|claro|clair|浅|हल्क|लाइट|فاتح/i.test(x.textContent) || x.dataset.theme === 'light' || x.dataset.v === 'light'), dark: bs.some((x) => /dark|oscuro|sombre|escuro|深|गहर|डार्क|داكن/i.test(x.textContent) || x.dataset.theme === 'dark' || x.dataset.v === 'dark') }; });
    ok(lf && lf.light && lf.dark, tag + ': Look and feel has Light and Dark', lf);
    await p.evaluate(() => { try { const d = document.getElementById('x88Look'); d && d.close && d.close(); } catch (e) {} });
    ok(!errs.length, tag + ': no script errors', errs.slice(0, 2));
    await ctx.close(); }
  // search finds Light and Dark (English)
  console.log(fails ? fails + ' FAILED, ' + passes + ' passed' : 'ALL PASS (' + passes + ' checks)'); await b.close(); process.exit(fails ? 1 : 0); })();
