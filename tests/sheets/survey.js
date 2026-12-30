// every sheet, opened by its own opener, measured: on screen, close button in reach, solid, nothing cut; and for the
// sheet and its shade, how many style rules from how many layers set how it moves and looks (the older drawing left under the newer)
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const fs = require('fs');
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB=process.env.WEB||'http://127.0.0.1:8087';
const OPEN = JSON.parse(fs.readFileSync(__dirname + '/' + (process.env.OPENERS || 'openers.json'), 'utf8'));
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null, SHOTS = process.env.SHOTS;
const PROPS = ['transition', 'animation', 'transform', 'background', 'background-color', 'border-radius', 'max-height', 'height', 'width', 'max-width', 'padding', 'box-shadow', 'align-items', 'justify-content', 'z-index', 'backdrop-filter'];
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const out = [];
  for (const [dev, W, H] of (process.env.DEVS ? JSON.parse(process.env.DEVS) : [['phone', 390, 844], ['laptop', 1366, 800]])) for (const [design, theme] of (process.env.LOOKS ? JSON.parse(process.env.LOOKS) : [['folders', 'light'], ['cover', 'dark']])) {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 900, hasTouch: W < 900 });
    await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
    await ctx.addInitScript(([l, d, t]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_sch_locked', '0'); localStorage.setItem('ah_design', d); localStorage.setItem('mc_theme', t); sessionStorage.s = 1; } }, [lg, design, theme]);
    const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6500); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
    for (const [id, fn] of Object.entries(OPEN)) { if (ONLY && ONLY.indexOf(id) < 0) continue; const errs = []; const h = (e) => errs.push(String(e).slice(0, 120)); p.on('pageerror', h);
      await p.evaluate(([id, fn]) => { try { switchTab('home'); } catch (e) {}
        if (fn[0] === '@') { const tab = fn.slice(1); try { if (tab) switchTab(tab); } catch (e) {} const bd = document.getElementById(id); if (bd) bd.style.display = 'flex'; }   // a tool's own sheet: shown in its tool as its opener would, without the file it needs
        else try { const r = window[fn](); } catch (e) { window.__openErr = String(e).slice(0, 120); } }, [id, fn]); await sleep(900);
      const m = await p.evaluate(([id, PROPS]) => { const bd = document.getElementById(id); if (!bd) return { id, gone: 1 };
        const cs = getComputedStyle(bd); if (cs.display === 'none' || !bd.getClientRects().length) return { id, shown: false, err: window.__openErr || '' };
        const sh = bd.querySelector(':scope > .modal-sheet, :scope > .modal, :scope > div, :scope > section, :scope > form') || bd;
        const r = sh.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
        const close = [...sh.querySelectorAll('.modal-close, [aria-label^=Close], [aria-label=Back], button')].find((x) => /close|back|cancel|done|×/i.test((x.getAttribute('aria-label') || '') + ' ' + x.className + ' ' + x.textContent.trim().slice(0, 12)));
        const cr = close ? close.getBoundingClientRect() : null;
        const bgOf = (e) => { for (let k = e; k; k = k.parentElement) { const c = getComputedStyle(k).backgroundColor; const a = c.match(/rgba?\(([^)]+)\)/); if (a) { const v = a[1].split(',').map(Number); if ((v[3] === undefined ? 1 : v[3]) > 0) return [v, k === e]; } if (getComputedStyle(k).backgroundImage !== 'none') return [['img'], k === e]; } return [null]; };
        const bg = getComputedStyle(sh).backgroundColor, bgi = getComputedStyle(sh).backgroundImage;
        const cut = [...sh.querySelectorAll('*')].filter((e) => { if (!e.getClientRects().length || !e.children.length === undefined) return false; const s = getComputedStyle(e); if (!e.textContent.trim() || e.children.length) return false; return (s.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1) || (s.overflow === 'hidden' && e.scrollWidth > e.clientWidth + 2 && s.whiteSpace === 'nowrap'); }).map((e) => e.textContent.trim().slice(0, 30));
        // rules
        const who = (el) => { const res = {}; for (const prop of PROPS) { const list = []; for (const shh of document.styleSheets) { let rules; try { rules = shh.cssRules; } catch (x) { continue; } const walk = (rs, media) => { for (const ru of rs) { if (ru.cssRules && !ru.selectorText) { if (!ru.media || matchMedia(ru.media.mediaText).matches) walk(ru.cssRules, (ru.media && ru.media.mediaText) || ''); continue; } if (!ru.selectorText || !ru.style) continue; const v = ru.style.getPropertyValue(prop); if (!v) continue; let mm = false; try { mm = el.matches(ru.selectorText); } catch (x) {} if (mm) list.push(((shh.href || 'inline').split('/').pop().replace(/\.[0-9a-f]{10}\.css$/, '')) + ': ' + v.slice(0, 40)); } }; walk(rules, ''); }
          if (list.length) res[prop] = list; } return res; };
        return { id, shown: true, box: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], off: r.left < -1 || r.right > vw + 1 || r.top < -1 || r.bottom > vh + 1, close: cr ? (cr.top >= 0 && cr.bottom <= vh && cr.left >= 0 && cr.right <= vw ? 'in view' : 'off') : 'none', bg, bgi: bgi.slice(0, 40), cut, rulesBd: who(bd), rulesSh: sh === bd ? null : who(sh), shCls: sh.className, scroll: sh.scrollHeight > sh.clientHeight + 2 ? getComputedStyle(sh).overflowY : '' }; }, [id, PROPS]);
      m.dev = dev; m.look = design + '-' + theme; m.errs = errs; out.push(m); p.off('pageerror', h);
      if (SHOTS && m.shown) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: SHOTS + '/' + id + '-' + dev + '-' + design + '-' + theme + '.png' }); }
      await p.evaluate((id) => { const bd = document.getElementById(id); if (bd) bd.style.display = 'none'; document.body.style.overflow = ''; document.documentElement.classList.remove('modal-open'); try { document.querySelectorAll('.modal-backdrop').forEach((x) => { x.style.display = 'none'; }); } catch (e) {} window.__openErr = ''; }, id); await sleep(150);
    }
    await ctx.close(); }
  fs.writeFileSync(process.env.OUT || '/tmp/sheets.json', JSON.stringify(out, null, 1)); console.log('done', out.length); await b.close(); })();
