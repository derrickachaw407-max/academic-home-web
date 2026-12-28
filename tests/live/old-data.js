// A phone that used 11.7.1 (signed in, a long Ramz chat, choices and work saved) opens the rebuilt 11.8: still signed in, every saved
// item still there with the same value (only the old look names are moved to Folders, as you chose), and the same chat in Ramz.
const { chromium } = require('playwright'); const fs = require('fs'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API = 'https://masterconvertbackend.onrender.com', LOCAL = 'http://127.0.0.1:5092', NEW = process.env.NEW || '/tmp/wt118', OLD = process.env.OLD || '/tmp/w1171';
const relink = (t) => { try { fs.unlinkSync('/tmp/ahlink2'); } catch (e) {} fs.symlinkSync(t, '/tmp/ahlink2'); };
let fails = 0, passes = 0; const ok = (c, m, d) => { if (c) { passes++; console.log('PASS ' + m); } else { fails++; console.log('FAIL ' + m + (d ? ' ' + JSON.stringify(d).slice(0, 500) : '')); } };
const KEEP = !!process.env.KEEP_LOOK, VER = new RegExp(process.env.VER || '11\\.8'), LOOK = KEEP ? /^$/ : /^(ah_design|ah92_preset|ah88_look|ah94_bg|ah_look_moved.*|ah118.*)$/;   // KEEP_LOOK: a version that keeps the looks as they were (11.7.2)   // the look keys that 11.8 moves on purpose
(async () => {
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const msgs = []; for (let i = 0; i < 30; i++) { msgs.push({ role: 'user', content: 'Saved question ' + i, at: Date.now() - 9e6 + i * 1e5 }); msgs.push({ role: 'assistant', content: 'Saved answer ' + i + ', with a few words more.', at: Date.now() - 9e6 + i * 1e5 + 5e4 }); }
  for (const [lang, theme] of [['en', 'dark'], ['fr', 'light']]) {
    relink(OLD); const dir = fs.mkdtempSync('/tmp/od-');
    const open = async () => { const c = await chromium.launchPersistentContext(dir, { executablePath: process.env.CHROME, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }); /* the saved data; the file cache's move is checked in old-choices.js */ await c.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } }); return c; };
    let ctx = await open(), p = ctx.pages()[0] || await ctx.newPage(); await p.goto('http://localhost:8088/'); await sleep(5000);
    await p.evaluate(([l, m, lang, theme]) => { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_sch_locked', '0');
      localStorage.setItem('mc_chats_' + l.user.id, JSON.stringify({ remy: m, cite: [], remyChat: { id: 'c9', title: 'Saved chat', created: Date.now() - 9e6 }, citeChat: null })); localStorage.setItem('ah95_lang', lang); localStorage.setItem('mc_theme', theme);
      localStorage.setItem('ah92_preset', 'paper'); localStorage.setItem('ah94_bg', 'glow'); localStorage.setItem('ah88_look', JSON.stringify({ density: 'roomy', font: 'classic' })); }, [lg, msgs, lang, theme]);
    await p.reload(); await sleep(7000); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} switchTab('ramzai'); }); await sleep(2500);
    const was = await p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return { ls: o, user: typeof currentUser !== 'undefined' && !!(currentUser && currentUser.id), msgs: document.querySelectorAll('#remyChatMessages .rzc-u, #remyChatMessages .rzc-a').length }; });
    await ctx.close(); relink(NEW); ctx = await open(); p = ctx.pages()[0] || await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto('http://localhost:8088/'); await sleep(9000); await p.reload(); await sleep(8000); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} switchTab('ramzai'); }); await sleep(2500);
    const now = await p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return { ls: o, ver: (document.getElementById('appVersionLabel') || {}).textContent, user: typeof currentUser !== 'undefined' && !!(currentUser && currentUser.id), lang: document.documentElement.lang, msgs: document.querySelectorAll('#remyChatMessages .rzc-u, #remyChatMessages .rzc-a').length, first: (document.querySelector('#remyChatMessages .rzc-u') || {}).textContent || '', d: document.documentElement.getAttribute('data-design'), pre: document.documentElement.getAttribute('data-preset'), dens: document.documentElement.getAttribute('data-density'), t: document.documentElement.getAttribute('data-theme') || 'dark' }; });
    const lost = Object.keys(was.ls).filter((k) => !LOOK.test(k) && !(k in now.ls)), changed = Object.keys(was.ls).filter((k) => !LOOK.test(k) && k in now.ls && now.ls[k] !== was.ls[k] && !/^(mc_data_used|ah_seen|ah_last|.*_at|.*time.*|.*_ts)$/i.test(k));
    const tag = lang + ', ' + theme + ': ';
    ok(VER.test(now.ver || '') && !errs.length, tag + 'the rebuilt 11.8 opens with no error', [now.ver, errs[0]]);
    ok(was.user && now.user, tag + 'still signed in');
    ok(!lost.length, tag + 'nothing saved is lost (' + Object.keys(was.ls).length + ' items)', lost);
    ok(!changed.length, tag + 'nothing saved is changed, other than the old look names', changed.map((k) => [k, String(was.ls[k]).slice(0, 60), String(now.ls[k]).slice(0, 60)]));
    ok(was.msgs >= 60 && now.msgs === was.msgs && /Saved question 0/.test(now.first), tag + 'the same chat shows in Ramz (' + now.msgs + ' messages)', [was.msgs, now.msgs, now.first.slice(0, 40)]);
    ok(now.lang === lang && now.t === theme && (KEEP ? now.pre === 'paper' : now.d === 'folders') && now.dens === 'roomy', tag + 'the same language, light or dark and spacing' + (KEEP ? ', and the same look' : ', now in Folders'), [now.lang, now.t, now.d, now.pre, now.dens]);
    await ctx.close(); fs.rmSync(dir, { recursive: true, force: true });
  }
  relink(OLD); console.log(fails ? fails + ' FAILED (' + (passes + fails) + ' checks)' : 'ALL PASS (' + passes + ' checks)'); process.exit(fails ? 1 : 0);
})();
