const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB=process.env.WEB||'http://127.0.0.1:8087';
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
  await ctx.addInitScript(([l, ls]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); for (const k in ls) localStorage.setItem(k, ls[k]); sessionStorage.s = 1; } }, [lg, JSON.parse(process.env.LS || '{}')]);
  const p = await ctx.newPage(); await p.goto(WEB + '/'); await sleep(6500); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
  await p.evaluate((js) => { try { eval(js); } catch (e) { console.log(e); } }, process.env.OPENJS || ''); await sleep(900);
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
  const r = await p.evaluate(([sel, props]) => { const e = document.querySelector(sel); if (!e) return 'no element'; const out = [];
    for (const prop of props) { out.push('== ' + prop + ' = ' + getComputedStyle(e).getPropertyValue(prop));
      for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch (x) { continue; } const walk = (rs, media) => { for (const ru of rs) { if (ru.cssRules && !ru.selectorText) { walk(ru.cssRules, (ru.media && ru.media.mediaText) || ru.conditionText || ''); continue; } if (!ru.selectorText || !ru.style) continue; const v = ru.style.getPropertyValue(prop); if (!v) continue; let m = false; try { m = e.matches(ru.selectorText); } catch (x) {} if (m) out.push('  ' + ((sh.href || 'inline').split('/').pop().split('?')[0]) + (media ? ' @' + media + (matchMedia(media).matches ? '' : ' (off)') : '') + ' | ' + ru.selectorText.slice(0, 200) + ' | ' + v.slice(0, 120) + (ru.style.getPropertyPriority(prop) ? ' !' : '')); } }; walk(rules, ''); } }
    return out.join('\n'); }, [process.env.SEL, (process.env.PROPS || 'background-color').split(',')]);
  console.log(r); await b.close(); })();
