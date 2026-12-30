// Every language, every page: is anything still in English, and is any line of words cut?
// Opens each page (signed in with the made-up account, against the test copy of the server), scrolls it through, and reads every
// piece of words a person can see.
//   1. English left: a piece of words that is still exactly the English of a phrase the language's list translates.
//   2. Cut words: a box that hides part of its words (cut with "…", clipped at its edge, or a few lines cut short), or words past
//      the screen's left or right edge.
// Env: WEB, SIZES (414x896:iphone,1366x800:laptop), LOOKS (folders,cover), THEMES (light), LANGS (es,fr,pt,ar,zh,hi), PAGES (all)
const { chromium } = require('playwright'); const { openPage } = require('../pages.js'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API = 'https://masterconvertbackend.onrender.com', LOCAL = 'http://127.0.0.1:5092', WEB = process.env.WEB || 'http://127.0.0.1:8087';
const UA = { iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1', laptop: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36' };
const SIZES = (process.env.SIZES || '414x896:iphone,1366x800:laptop').split(','), LOOKS = (process.env.LOOKS || 'folders,cover').split(','), THEMES = (process.env.THEMES || 'light').split(','), LANGS = (process.env.LANGS || 'es,fr,pt,ar,zh,hi').split(',');
let fails = 0, checked = 0; const seen = {};
(async () => {
  let b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const sz of SIZES) for (const look of LOOKS) for (const theme of THEMES) for (const lang of LANGS) { let ctx; try {
    const [wh, dev] = sz.split(':'), [W, H] = wh.split('x').map(Number);
    ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: dev !== 'laptop', hasTouch: dev !== 'laptop', userAgent: UA[dev || 'iphone'] });
    await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
    const ls = { mc_theme: theme, ah92_guide: 'some', ah95_lang: lang, ah_design: look };
    await ctx.addInitScript(([l, ls]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour_done', '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_tour4_' + l.user.id, '1'); for (const k in ls) localStorage.setItem(k, ls[k]); sessionStorage.s = 1; } }, [lg, ls]);
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 120)));
    await p.goto(WEB + '/'); await sleep(7000); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
    let pages = await p.evaluate(() => [...document.querySelectorAll('.screen')].map((s) => s.id.replace('screen-', '')).filter((s) => s !== 'pdf-editor'));
    if (!pages.includes('rw')) pages.push('rw');
    if (process.env.PAGES && process.env.PAGES !== 'all') pages = process.env.PAGES.split(',');
    const tag = [W + 'x' + H, dev, look, theme, lang].join(' ');
    for (const pg of pages) {
      const got = await openPage(p, pg); await sleep(1500); if (got !== pg) console.log('NOTE ' + tag + ' | ' + pg + ' opened as ' + got);
      if (process.env.SELFTEST) await p.evaluate(() => { const a = document.querySelector('.screen.active') || document.body, d = document.createElement('div'); d.id = 'lgSelf'; d.style.cssText = 'position:relative;z-index:9;width:80px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;background:#fff;color:#000'; d.textContent = 'A long line of words that cannot fit'; a.prepend(d); const e = document.createElement('div'); e.style.cssText = 'position:relative;z-index:9;width:200px;height:20px;overflow:hidden;background:#fff;color:#000;line-height:20px'; e.textContent = 'one two three four five six seven eight nine ten eleven twelve thirteen'; a.prepend(e); });
      const steps = await p.evaluate(() => { const a = document.querySelector('.screen.active'); if (!a) return 0; let s = a; while (s && s !== document.body && !(s.scrollHeight > s.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement; window.__sc = s && s !== document.body ? s : document.scrollingElement; return Math.min(8, Math.ceil(window.__sc.scrollHeight / (innerHeight * 0.75))); });
      for (let st = 0; st < Math.max(1, steps); st++) {
        await p.evaluate((st) => { if (window.__sc) window.__sc.scrollTop = st * innerHeight * 0.75; }, st); await sleep(300);
        const res = await p.evaluate((lang) => {
          const dict = Object.assign({}, (window.AH95W || {})[lang] || {}), out = [], ok = new Set(['Ramz', 'Academic-Home', 'PDF', 'Word', 'Excel', 'PowerPoint', 'APA 7', 'Harvard', 'OK', 'AI', 'QR', 'CSV', 'JSON', 'MP3', 'MP4']);
          const vis = (e) => { for (let k = e; k && k !== document.body; k = k.parentElement) { const c = getComputedStyle(k); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < 0.05) return false; } return true; };
          const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), boxes = new Set();
          while (tw.nextNode()) { const n = tw.currentNode, t = n.textContent.replace(/\s+/g, ' ').trim(); if (t.length < 2) continue; const e = n.parentElement; if (!e || e.closest('svg, script, style, noscript, .sr-only, [translate=no], [data-user-text], textarea, [contenteditable=true], .x99-paper, .rzc-ramz-text')) continue;
            const r = document.createRange(); r.selectNodeContents(n); const q = [...r.getClientRects()].filter((q) => q.width > 2 && q.height > 2 && q.bottom > 0 && q.top < innerHeight); if (!q.length || !vis(e)) continue;
            out.push({ k: 'seen' });
            const nk = /\d/.test(t) ? (() => { let i = 0; return t.replace(/\d[\d,.]*\d|\d/g, () => '{' + (i++) + '}'); })() : '';   // a phrase with numbers in it, as the language list keeps it
            if (lang !== 'en' && ((dict[t] && dict[t] !== t) || (nk && dict[nk] && dict[nk] !== nk)) && !ok.has(t) && /[a-z]{3}/.test(t)) out.push({ k: 'english', t, sel: e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : '') + (e.id ? '#' + e.id : '') });
            // 11.8: in a language not written in Latin letters, a phrase of two or more English words is left in English even when the
            // language list has no entry for it (names, formats, codes and what people typed are left out)
            if (/^(ar|zh|hi)$/.test(lang) && !e.closest('[dir=ltr], .profile-name, .x90-toc, .x93-book .x90-cover > p, input, [data-user]')) { const words = t.replace(/Academic-Home|Slide Studio|Ramz|Paystack|PowerPoint|Excel|Word|PDF|APA 7|Harvard|GH₵[\d.,]*|https?:\S+|\S+@\S+|\.[a-z0-9]{2,5}\b|[A-Z]{2,}|KB|MB|GB/g, ' ').match(/[A-Za-z][a-z]{2,}/g) || [];
              if (words.length >= 2 && /[A-Za-z]{3,} [A-Za-z]{2,}/.test(t)) out.push({ k: 'latin', t: t.slice(0, 50), sel: e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : '') + (e.id ? '#' + e.id : '') }); }
            const inScroller = (() => { for (let k = e.parentElement; k && k !== document.body; k = k.parentElement) if (!/visible/.test(getComputedStyle(k).overflowX)) return true; return false; })();
            if (!inScroller) for (const x of q) if (x.right > innerWidth + 1 || x.left < -1) out.push({ k: 'edge', t: t.slice(0, 40), sel: e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') });
            boxes.add(e); }
          for (const e of boxes) { const c = getComputedStyle(e); const hidX = /hidden|clip/.test(c.overflowX) || c.textOverflow === 'ellipsis', hidY = /hidden|clip/.test(c.overflowY) || c.webkitLineClamp !== 'none' && c.webkitLineClamp;
            if (e.closest('[aria-hidden=true]') || e.getBoundingClientRect().width < 8) continue;
            const rr = document.createRange(); rr.selectNodeContents(e); const tb = rr.getBoundingClientRect(), eb = e.getBoundingClientRect(), bl = e.clientLeft, bt = e.clientTop;
            // the words themselves, not a decoration drawn beside them, run past the box's inner edge (a moving shine in a button is not words)
            const overX = hidX && (tb.left < eb.left + bl - 2 || tb.right > eb.left + bl + e.clientWidth + 2 || (c.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 2 && tb.width >= e.clientWidth - 4)), overY = hidY && e.clientHeight > 8 && (tb.top < eb.top + bt - 3 || tb.bottom > eb.top + bt + e.clientHeight + 3);
            if (overX || overY) out.push({ k: 'cut', t: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 50), sel: e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : '') + (e.id ? '#' + e.id : ''), d: [e.scrollWidth - e.clientWidth, e.scrollHeight - e.clientHeight] }); }
          if (lang !== 'en' && Object.keys(dict).length < 200) out.push({ k: 'nodict', t: String(Object.keys(dict).length), sel: 'AH95W' });
          return out; }, lang);
        for (const r of res) { if (r.k === 'seen') { checked++; continue; } const key = [tag, pg, r.k, r.sel, r.t].join(' | '); if (seen[key]) continue; seen[key] = 1; fails++;
          console.log('FAIL ' + tag + ' | ' + pg + ' | ' + (r.k === 'nodict' ? 'the language list did not load' : r.k === 'latin' ? 'English with no translation' : r.k === 'english' ? 'still in English' : r.k === 'edge' ? 'words past the edge of the screen' : 'words cut (' + r.d + ')') + ' | ' + r.sel + ' "' + r.t + '"'); }
      }
    }
    if (errs.length) console.log('NOTE script errors on ' + tag + ': ' + errs.slice(0, 2).join(' / '));
    console.log('done ' + tag);
  } catch (e) { console.log('NOTE stopped early on ' + [sz, look, theme, lang].join(' ') + ': ' + String(e).split('\n')[0].slice(0, 120)); if (!b.isConnected()) b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] }); }
  try { await ctx.close(); } catch (e) {} }
  console.log((fails ? fails + ' FAILED' : 'ALL PASS') + ' (' + checked + ' pieces of words read)');
  await b.close(); process.exit(fails ? 1 : 0);
})();
