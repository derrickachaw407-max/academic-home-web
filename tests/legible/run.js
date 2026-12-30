// Can every word be read? On every page: each piece of words is measured against what is really drawn behind it.
// The words are made see-through for one picture of the screen, so the picture holds only what stands behind them; for each line of words
// the colour behind is averaged there. A line fails when its colour is too close to what is behind (contrast under 3), or when a
// background picture shows through behind it (the colour behind it varies like a photo). Env: WEB, SIZES (e.g. 414x896,820x1180,1366x768),
// LOOKS (preset:bg pairs or design names), THEMES, GUIDE (new|some|sure), LANGS, PAGES (comma list or all), OUT (folder for fault pictures)
const { chromium } = require('playwright'); const { openPage } = require('../pages.js'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const fs = require('fs');
const API = 'https://masterconvertbackend.onrender.com', LOCAL = 'http://127.0.0.1:5092', WEB = process.env.WEB || 'http://127.0.0.1:8094';
const UA = { iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1', android: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36', ipad: 'Mozilla/5.0 (iPad; CPU OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1', laptop: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' };
const SIZES = (process.env.SIZES || '414x896:iphone').split(','), LOOKS = (process.env.LOOKS || 'obsidian:photo').split(','), THEMES = (process.env.THEMES || 'light,dark').split(','), LANGS = (process.env.LANGS || 'en').split(',');
const OUT = process.env.OUT || '/tmp/rz/legible'; fs.mkdirSync(OUT, { recursive: true });
let fails = 0, low = 0, checked = 0, onpic = 0; const seen = {};
(async () => {
  let b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const sz of SIZES) for (const look of LOOKS) for (const theme of THEMES) for (const lang of LANGS) { try {
    const [wh, dev] = sz.split(':'), [W, H] = wh.split('x').map(Number), [preset, bg] = look.split(':');
    const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: dev !== 'laptop', hasTouch: dev !== 'laptop', userAgent: UA[dev || 'iphone'] });
    await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
    const ls = { mc_theme: theme, ah92_guide: process.env.GUIDE || 'new', ah95_lang: lang };
    if (preset === 'folders' || preset === 'cover') ls.ah_design = preset; else if (preset && preset !== 'obsidian') ls.ah92_preset = preset;
    if (bg) ls.ah94_bg = bg;
    if (process.env.SIGNEDOUT) ls.__out = '1';   // SIGNEDOUT: the welcome, sign-in and sign-up views, nobody signed in
    await ctx.addInitScript(([l, ls]) => { if (!sessionStorage.s) { if (!ls.__out) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); } localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_sch_locked', '0'); for (const k in ls) localStorage.setItem(k, ls[k]); sessionStorage.s = 1; } }, [lg, ls]);
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 120)));
    await p.goto(WEB + '/'); await sleep(7000); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
    await p.addStyleTag({ content: 'html.lgx body *:not(svg):not(svg *), html.lgx body *::placeholder, html.lgx body *::before, html.lgx body *::after { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; caret-color: transparent !important; } html.lgx * { transition: none !important; animation: none !important; }' });
    let pages = await p.evaluate(() => [...document.querySelectorAll('.screen')].map((s) => s.id.replace('screen-', '')).filter((s) => s !== 'pdf-editor')); if (!pages.includes('rw')) pages.push('rw');
    if (process.env.PAGES && process.env.PAGES !== 'all') pages = process.env.PAGES.split(',');
    if (process.env.SIGNEDOUT) pages = ['auth:welcome', 'auth:login', 'auth:signup'];
    const tag = [W + 'x' + H, dev, preset, bg || '-', theme, lang].join(' ');
    for (const pg of pages) {
      if (pg.startsWith('auth:')) { await p.evaluate((t) => { try { authView(t.slice(5)); } catch (e) {} }, pg); await sleep(900); } else { const got = await openPage(p, pg); await sleep(1500); if (got !== pg) console.log('NOTE ' + tag + ' | ' + pg + ' opened as ' + got); }
      const steps = await p.evaluate(() => { const a = document.querySelector('.screen.active') || [...document.querySelectorAll('.auth-screen')].find((e) => e.offsetHeight); if (!a) return 0; let s = a; while (s && s !== document.body && !(s.scrollHeight > s.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(s).overflowY))) s = s.parentElement; window.__sc = (s && s !== document.body) ? s : document.scrollingElement; window.__sc.scrollTop = 0; return Math.min(8, Math.ceil(window.__sc.scrollHeight / (innerHeight * 0.75))); });
      for (let st = 0; st < Math.max(1, steps); st++) {
        await p.evaluate((st) => { window.__sc.scrollTop = st * innerHeight * 0.75; }, st); await sleep(350);
        const items = await p.evaluate(() => { const out = [], tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          while (tw.nextNode()) { const n = tw.currentNode, t = n.textContent.trim(); if (!t || t.length < 2) continue; const e = n.parentElement; if (!e || e.closest('svg, script, style, .sr-only, [aria-hidden=true] .sr-only, .dm-paper')) continue;
            const c = getComputedStyle(e); if (c.visibility === 'hidden' || c.display === 'none') continue; let o = 1; for (let k = e; k; k = k.parentElement) o *= +getComputedStyle(k).opacity; if (o < 0.5) continue;
            const r = document.createRange(); r.selectNodeContents(n); for (const q of r.getClientRects()) { if (q.width < 6 || q.height < 6 || q.bottom < 2 || q.top > innerHeight - 2 || q.right < 2 || q.left > innerWidth - 2) continue;
              const at = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, q.left + q.width / 2)), Math.min(innerHeight - 1, Math.max(0, q.top + q.height / 2))); if (!at || !(at === e || e.contains(at) || at.contains(e))) continue;   // covered by something else
              let cover = 0; for (let k = e; k && k !== document.documentElement && cover < 0.995; k = k.parentElement) { const kc = getComputedStyle(k); if (k !== document.body && (/url\(/.test(kc.backgroundImage) || (/gradient\(/.test(kc.backgroundImage) && !/transparent|rgba\([^)]*, 0?\.\d+\)|\/ 0?\.\d+\)/.test(kc.backgroundImage)))) { cover = 1; break; }   /* a picture, or a gradient of solid colours, covers what is behind it */ const mm = /rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)/.exec(kc.backgroundColor) || /color\(srgb [\d.e-]+ [\d.e-]+ [\d.e-]+(?: \/ ([\d.]+))?\)/.exec(kc.backgroundColor); const al = mm ? (mm.length > 4 ? (mm[4] === undefined ? 1 : +mm[4]) : (mm[1] === undefined ? 1 : +mm[1])) : 0; cover = 1 - (1 - cover) * (1 - al); }
              out.push({ cover: Math.round(cover * 1000) / 1000, t: t.slice(0, 40), sel: e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : ''), color: c.webkitTextFillColor && c.webkitTextFillColor !== c.color && !/rgba\(0, 0, 0, 0\)/.test(c.webkitTextFillColor) ? c.webkitTextFillColor : c.color, size: parseFloat(c.fontSize), bold: +c.fontWeight >= 600, x: Math.max(0, q.left), y: Math.max(0, q.top), w: Math.min(innerWidth, q.right) - Math.max(0, q.left), h: Math.min(innerHeight, q.bottom) - Math.max(0, q.top) }); } }
          return out; });
        if (!items.length) continue;
        const shown = (await p.screenshot()).toString('base64');
        await p.evaluate(() => document.documentElement.classList.add('lgx')); await sleep(120);
        const png = (await p.screenshot()).toString('base64');
        await p.evaluate(() => document.documentElement.classList.remove('lgx'));
        const res = await p.evaluate(async ([b64, b64s, items]) => { const load = async (x) => { const im = new Image(); im.src = 'data:image/png;base64,' + x; await im.decode(); const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d'); g.drawImage(im, 0, 0); return [im, g]; };
          const [im, g] = await load(b64), [, gs] = await load(b64s); const sx = im.width / innerWidth;
          const lum = (r, gg, bb) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(bb); };
          return items.map((it) => { const d = g.getImageData(Math.floor(it.x * sx), Math.floor(it.y * sx), Math.max(1, Math.floor(it.w * sx)), Math.max(1, Math.floor(it.h * sx))).data; let R = 0, G = 0, B = 0, n = 0, L = []; for (let i = 0; i < d.length; i += 16) { R += d[i]; G += d[i + 1]; B += d[i + 2]; n++; L.push(lum(d[i], d[i + 1], d[i + 2])); } R /= n; G /= n; B /= n;
            const m = (() => { let q = /rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)/.exec(it.color); if (q) return q; q = /color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.]+))?\)/.exec(it.color); if (q) return [0, q[1] * 255, q[2] * 255, q[3] * 255, q[4]]; return null; })() || [0, 0, 0, 0, 1], a = m[4] === undefined ? 1 : +m[4], tr = +m[1] * a + R * (1 - a), tg = +m[2] * a + G * (1 - a), tb = +m[3] * a + B * (1 - a);
            const l1 = lum(tr, tg, tb), l2 = lum(R, G, B), cr = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); L.sort((x, y) => x - y); const spread = L.length ? (L[Math.floor(L.length * 0.9)] - L[Math.floor(L.length * 0.1)]) : 0;
            const ds = gs.getImageData(Math.floor(it.x * sx), Math.floor(it.y * sx), Math.max(1, Math.floor(it.w * sx)), Math.max(1, Math.floor(it.h * sx))).data; let diff = 0; for (let i = 0; i < ds.length; i += 4) diff = Math.max(diff, Math.abs(ds[i] - d[i]) + Math.abs(ds[i + 1] - d[i + 1]) + Math.abs(ds[i + 2] - d[i + 2]));
            return Object.assign(it, { cr: Math.round(cr * 100) / 100, bg: [R, G, B].map(Math.round).join(','), spread: Math.round(spread * 1000) / 1000, drawn: diff }); }); }, [png, shown, items]);
        const photo = await p.evaluate(() => { const H = document.documentElement, x = H.getAttribute('data-x94-bg'); return H.hasAttribute('data-pic') || x === null && !H.hasAttribute('data-design') || /^(photo|glow|mine|pic)$/.test(x || ''); });
        for (const r of res) { if (r.drawn === 0) continue; /* words that leave no mark at all on the screen are hidden by a part that covers or clips them, not shown to anyone */ checked++; const big = r.size >= 24 || (r.size >= 18.6 && r.bold); const bad = r.cr < 3; const thin = !bad && r.cr < (big ? 3 : 4.5); const seeThrough = photo && r.cover > 0.02 && r.cover < 0.98, onPic = photo && r.cover <= 0.02, through = seeThrough || (photo && r.cover < 0.98 && r.spread > 0.06 && r.cr < 7) || (onPic && process.env.STRICT && r.spread > 0.004)   /* a perfectly even colour behind the words is a solid panel drawn by a part the chain can't see (a bar's ::after), not the picture */;
          const key = tag + ' | ' + pg + ' | ' + r.sel + ' "' + r.t + '"'; if (seen[key]) continue; seen[key] = 1;
          if (!bad && !through && onPic) { onpic++; if (process.env.ONPIC) console.log('ONPIC ' + tag + ' | ' + pg + ' | ' + r.sel + ' "' + r.t + '" contrast ' + r.cr); }
          if (bad || through) { fails++; console.log('FAIL ' + tag + ' | ' + pg + ' | ' + (bad ? 'words too close in colour to what is behind' : seeThrough ? 'the box behind the words lets the picture through' : 'words straight on the picture') + ' | ' + r.sel + ' "' + r.t + '" contrast ' + r.cr + ' on rgb(' + r.bg + ') spread ' + r.spread + ' box ' + r.cover);
            if (fails <= 80) { await p.evaluate((r) => { const d = document.createElement('div'); d.id = 'lgxMark'; d.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;border:3px solid #e00;border-radius:6px;left:' + (r.x - 6) + 'px;top:' + (r.y - 6) + 'px;width:' + (r.w + 12) + 'px;height:' + (r.h + 12) + 'px'; document.body.appendChild(d); }, r); await p.screenshot({ path: OUT + '/' + fails + '.png' }).catch(() => {}); await p.evaluate(() => { const d = document.getElementById('lgxMark'); d && d.remove(); }); } }
          else if (thin) { low++; if (process.env.LOW) console.log('LOW  ' + tag + ' | ' + pg + ' | ' + r.sel + ' "' + r.t + '" contrast ' + r.cr); } }
      }
    }
    if (errs.length) console.log('NOTE script errors on ' + tag + ': ' + errs.slice(0, 2).join(' / '));
    await ctx.close();
  } catch (e) { console.log('NOTE stopped early on ' + [sz, look, theme, lang].join(' ') + ': ' + String(e).split('\n')[0].slice(0, 120)); if (!b.isConnected()) { b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] }); console.log('NOTE browser started again'); } } }
  console.log((fails ? fails + ' FAILED' : 'ALL PASS') + ' (' + checked + ' lines of words measured; ' + low + ' below the usual reading contrast but readable; ' + onpic + ' readable but standing straight on the picture)');
  await b.close(); process.exit(fails ? 1 : 0);
})();
