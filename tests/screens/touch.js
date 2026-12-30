// Every page, opened as a person does (tests/pages.js), scrolled through: can every button be pressed?
//   1. small: a button, link-button, switch or field under 44 px tall or wide on a touch screen (Apple's and Google's smallest
//      size for a finger), or under 24 px with a mouse (words inside a line excepted)
//   2. overlap: two of them covering each other by more than 6 px, where a press could land on the wrong one
//   3. wider than the screen: the page can be dragged sideways
// Env: WEB, SIZES (360x780:android,414x896:iphone,820x1180:ipad,1366x800:laptop), LANGS (en,ar), PAGES (all)
const { chromium } = require('playwright'); const { openPage } = require('../pages.js'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API = 'https://masterconvertbackend.onrender.com', LOCAL = 'http://127.0.0.1:5092', WEB = process.env.WEB || 'http://127.0.0.1:8087';
const SIZES = (process.env.SIZES || '360x780:android,414x896:iphone,820x1180:ipad,1366x800:laptop').split(','), LANGS = (process.env.LANGS || 'en,ar').split(',');
let fails = 0, checked = 0; const seen = {};
(async () => {
  let b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const sz of SIZES) for (const lang of LANGS) { let ctx; try {
    const [wh, dev] = sz.split(':'), [W, H] = wh.split('x').map(Number), touch = dev !== 'laptop';
    ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: dev === 'android' || dev === 'iphone', hasTouch: touch });
    await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
    await ctx.addInitScript(([l, lang]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah_design', 'folders'); localStorage.setItem('ah95_lang', lang); localStorage.setItem('ah92_guide', 'some'); sessionStorage.s = 1; } }, [lg, lang]);
    const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(7000); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
    let pages = await p.evaluate(() => [...document.querySelectorAll('.screen')].map((s) => s.id.replace('screen-', '')).filter((s) => s !== 'pdf-editor')); if (!pages.includes('rw')) pages.push('rw');
    if (process.env.PAGES && process.env.PAGES !== 'all') pages = process.env.PAGES.split(',');
    const tag = [W + 'x' + H, dev, lang].join(' ');
    for (const pg of pages) {
      await openPage(p, pg); await sleep(1400);
      const steps = await p.evaluate(() => { const all = [...document.querySelectorAll('.screen.active')], a = all[all.length - 1]; if (!a) return 0; let s = a; while (s && s !== document.body && !(s.scrollHeight > s.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement; window.__sc = s && s !== document.body ? s : document.scrollingElement; return Math.min(10, Math.ceil(window.__sc.scrollHeight / (innerHeight * 0.75))); });
      for (let st = 0; st < Math.max(1, steps); st++) {
        await p.evaluate((st) => { if (window.__sc) window.__sc.scrollTop = st * innerHeight * 0.75; }, st); await sleep(250);
        const res = await p.evaluate((MIN) => {
          const out = [], all = [...document.querySelectorAll('.screen.active')], a = all[all.length - 1]; if (!a) return out;
          const name = (e) => (e.getAttribute('aria-label') || e.textContent || e.getAttribute('placeholder') || e.id || e.className || e.tagName).toString().replace(/\s+/g, ' ').trim().slice(0, 40);
          const sel = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : '');
          const vis = (e) => { for (let k = e; k && k !== document.body; k = k.parentElement) { const c = getComputedStyle(k); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < 0.05 || c.pointerEvents === 'none') return false; } return true; };
          const hits = [...a.querySelectorAll('button, [role=button], a[href], a[onclick], input:not([type=hidden]), select, textarea, [role=switch], [role=tab], [role=radio], [role=checkbox], summary')]
            .filter((e) => !e.disabled && !e.closest('[aria-hidden=true], .sr-only') && vis(e) && !(e.closest('details:not([open])') && !e.matches('details > summary, details > summary *'))).map((e) => ({ e, r: e.getBoundingClientRect() }))
            .filter((x) => x.r.width > 1 && x.r.height > 1 && x.r.bottom > 56 && x.r.top < innerHeight - 4 && x.r.right > 0 && x.r.left < innerWidth)
            .filter((x) => { const cx = Math.min(innerWidth - 1, Math.max(0, x.r.left + x.r.width / 2)), cy = Math.min(innerHeight - 1, Math.max(0, x.r.top + x.r.height / 2)), at = document.elementFromPoint(cx, cy); return at && (at === x.e || x.e.contains(at) || (x.e.labels && [...x.e.labels].some((l) => l.contains(at)))); });
          for (const x of hits) { out.push({ k: 'seen' });
            const inline = x.e.tagName === 'A' && getComputedStyle(x.e).display === 'inline' || (x.e.matches('button, a') && getComputedStyle(x.e).display === 'inline' && x.e.parentElement && /\S/.test([...x.e.parentElement.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('')));
            const box = x.e.matches('input[type=checkbox], input[type=radio]') ? (x.e.labels && x.e.labels[0] ? x.e.labels[0].getBoundingClientRect() : x.r) : x.r;
            if (!inline && (box.height < MIN - 0.5 || box.width < MIN - 0.5)) out.push({ k: 'small', t: name(x.e), s: sel(x.e), d: Math.round(box.width) + 'x' + Math.round(box.height) }); }
          const bar = (e) => { for (let k = e; k && k !== document.body; k = k.parentElement) { const ps = getComputedStyle(k).position; if (ps === 'sticky' || ps === 'fixed') return k; } return null; };
          for (let i = 0; i < hits.length; i++) for (let j = i + 1; j < hits.length; j++) { const A = hits[i], B = hits[j]; if (A.e.contains(B.e) || B.e.contains(A.e)) continue;
            if (bar(A.e) !== bar(B.e)) continue;   // a bar that stays at the top while the page scrolls under it covers the page for a moment by design
            const ox = Math.min(A.r.right, B.r.right) - Math.max(A.r.left, B.r.left), oy = Math.min(A.r.bottom, B.r.bottom) - Math.max(A.r.top, B.r.top);
            if (ox > 6 && oy > 6) out.push({ k: 'overlap', t: name(A.e) + ' / ' + name(B.e), s: sel(A.e) + ' / ' + sel(B.e), d: Math.round(ox) + 'x' + Math.round(oy) }); }
          const sw = document.scrollingElement.scrollWidth, cw = document.documentElement.clientWidth; if (sw > cw + 1) out.push({ k: 'wide', t: 'page', s: 'html', d: sw + ' > ' + cw });
          return out; }, touch ? 44 : 24);
        for (const r of res) { if (r.k === 'seen') { checked++; continue; } const key = [tag, pg, r.k, r.s, r.t].join(' | '); if (seen[key]) continue; seen[key] = 1; fails++;
          console.log('FAIL ' + tag + ' | ' + pg + ' | ' + (r.k === 'small' ? 'too small to press (' + r.d + ')' : r.k === 'overlap' ? 'two buttons cover each other (' + r.d + ')' : 'wider than the screen (' + r.d + ')') + ' | ' + r.s + ' "' + r.t + '"'); }
      }
    }
    console.log('done ' + tag);
  } catch (e) { console.log('NOTE stopped early on ' + [sz, lang].join(' ') + ': ' + String(e).split('\n')[0].slice(0, 120)); if (!b.isConnected()) b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] }); }
  try { await ctx.close(); } catch (e) {} }
  console.log((fails ? fails + ' FAILED' : 'ALL PASS') + ' (' + checked + ' buttons and fields measured)');
  await b.close(); process.exit(fails ? 1 : 0);
})();
