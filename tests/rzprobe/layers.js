// Which layers draw over each other on a page? For every element a person can see, every style rule that applies to it is
// listed with the file it comes from; a property that two or more files set to different values is one layer drawing over
// another. Prints, for each page, the properties in dispute with the files and the selectors involved, most frequent first.
// Env: WEB, SIZE (414x896), PAGES (research), LANG (en), DESIGN (folders), THEME (light), TOP (40)
const { chromium } = require('playwright'); const { openPage } = require('../pages.js'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API = 'https://masterconvertbackend.onrender.com', LOCAL = 'http://127.0.0.1:5092', WEB = process.env.WEB || 'http://127.0.0.1:8087';
const [W, H] = (process.env.SIZE || '414x896').split('x').map(Number), PAGES = (process.env.PAGES || 'research').split(','), TOP = +(process.env.TOP || 40);
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 700, hasTouch: W < 1000 });
  await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
  await ctx.addInitScript(([l, ls]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour_done', '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_tour4_' + l.user.id, '1'); for (const k in ls) localStorage.setItem(k, ls[k]); sessionStorage.s = 1; } }, [lg, { ah95_lang: process.env.LANG2 || 'en', ah_design: process.env.DESIGN || 'folders', mc_theme: process.env.THEME || 'light', ah92_guide: 'some' }]);
  const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(7000); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
  for (const pg of PAGES) {
    await openPage(p, pg); await sleep(1500);
    const out = await p.evaluate(() => {
      const file = (s) => (s && s.href ? s.href.split('/').pop().split('?')[0].replace(/\.[0-9a-f]{10}\.css$/, '') : 'inline');
      const rules = []; const walk = (list, sheet, media) => { for (const r of list) { if (r.selectorText && r.style) rules.push({ sel: r.selectorText, style: r.style, f: file(sheet), media }); else if (r.cssRules && (!r.media || matchMedia(r.media.mediaText).matches) && (!r.conditionText || r.constructor.name !== 'CSSMediaRule' || matchMedia(r.conditionText).matches)) walk(r.cssRules, sheet, r.media ? r.media.mediaText : media); } };
      for (const s of document.styleSheets) { try { walk(s.cssRules, s, ''); } catch (e) {} }
      const all = [...document.querySelectorAll('.screen.active')], a = all[all.length - 1]; if (!a) return { err: 'no page' };
      const els = [a, ...a.querySelectorAll('*')].filter((e) => e.getClientRects().length && !e.closest('svg'));
      const tally = {};
      for (const e of els) { const by = {};
        for (const r of rules) { let m = false; try { m = e.matches(r.sel); } catch (x) {} if (!m) continue;
          for (let i = 0; i < r.style.length; i++) { const raw = r.style[i]; if (/^--/.test(raw)) continue; const prop = raw.replace(/^(border|background|padding|margin|font|outline|inset|grid|flex|transition|animation|text-decoration|overflow|gap|place|list-style|mask|-webkit-mask)(-.*)?$/, '$1').replace(/^(top|right|bottom|left)$/, 'inset').replace(/^(row|column)-gap$/, 'gap'); (by[prop] = by[prop] || []).push({ f: r.f, v: r.style.getPropertyValue(prop) + (r.style.getPropertyPriority(prop) ? ' !' : ''), sel: r.sel.slice(0, 70) }); } }
        for (const prop in by) { const fs = [...new Set(by[prop].map((x) => x.f))]; const vs = new Set(by[prop].map((x) => x.f + x.v)); const vals = new Set(by[prop].map((x) => x.v)); if (fs.length < 2 || vals.size < 2) continue;
          const key = prop + ' :: ' + fs.join(' > '); const t = tally[key] = tally[key] || { n: 0, ex: [...new Set(by[prop].map((x) => x.f + ' ' + x.sel))].slice(-4), el: (e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0]) }; t.n++; } }
      return { n: els.length, list: Object.entries(tally).sort((x, y) => y[1].n - x[1].n) };
    });
    if (out.err) { console.log(pg + ': ' + out.err); continue; }
    console.log('=== ' + pg + ': ' + out.n + ' elements, ' + out.list.length + ' properties set by more than one file');
    for (const [k, t] of out.list.slice(0, TOP)) { console.log(String(t.n).padStart(4) + '  ' + k + '   e.g. ' + t.el); for (const x of t.ex) console.log('        ' + x); }
  }
  await b.close();
})();
