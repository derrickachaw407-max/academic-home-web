// which style rules set given properties on an element inside an open sheet, in order, with layer and media
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const fs = require('fs');
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB=process.env.WEB||'http://127.0.0.1:8087';
const OPEN = JSON.parse(fs.readFileSync(__dirname + '/openers.json', 'utf8'));
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const [W, H] = (process.env.SIZE || '1366x800').split('x').map(Number);
  const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 900, hasTouch: W < 900 });
  await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
  await ctx.addInitScript(([l, ls]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); for (const k in ls) localStorage.setItem(k, ls[k]); sessionStorage.s = 1; } }, [lg, JSON.parse(process.env.LS || '{}')]);
  const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6500); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
  const id = process.env.ID || 'accountSettingsBackdrop'; await p.evaluate((fn) => { try { window[fn](); } catch (e) {} }, OPEN[id]); await sleep(900);
  const r = await p.evaluate(([sel, props]) => { const e = document.querySelector(sel); if (!e) return 'no element'; const out = [];
    for (const prop of props) { out.push('== ' + prop + ' = ' + getComputedStyle(e).getPropertyValue(prop));
      for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch (x) { continue; } const walk = (rs, media) => { for (const ru of rs) { if (ru.cssRules && !ru.selectorText) { walk(ru.cssRules, (ru.media && ru.media.mediaText) || ru.conditionText || ''); continue; } if (!ru.selectorText || !ru.style) continue; const v = ru.style.getPropertyValue(prop); if (!v) continue; let m = false; try { m = e.matches(ru.selectorText); } catch (x) {} if (m) out.push('  ' + ((sh.href || 'inline').split('/').pop()) + (media ? ' @' + media + (matchMedia(media).matches ? '' : ' (off)') : '') + ' | ' + ru.selectorText.slice(0, 160) + ' | ' + v + (ru.style.getPropertyPriority(prop) ? ' !' : '')); } }; walk(rules, ''); }
      const inl = e.style.getPropertyValue(prop); if (inl) out.push('  inline | ' + inl); }
    return out.join('\n'); }, [process.env.SEL || '#' + id + ' > .modal-sheet', (process.env.PROPS || 'top,height,max-height,margin-top,position,inset').split(',')]);
  console.log(r); await b.close(); })();
