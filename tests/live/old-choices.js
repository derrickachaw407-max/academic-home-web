const { chromium } = require('playwright'); const fs = require('fs');
const relink = (t) => { try { fs.unlinkSync('/tmp/ahlink2'); } catch (e) {} fs.symlinkSync(t, '/tmp/ahlink2'); };
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME }); const out = [];
  const cases = [
    { name: 'Emerald, Plum, Desk photo, dark, classic, roomy, sharp, calm', set: { ah92_preset: 'emerald', ah88_look: JSON.stringify({ accent: 'plum', font: 'classic', density: 'roomy', corners: 'sharp', motion: 'calm' }), ah94_bg: 'desk', mc_theme: 'dark' }, want: { t: 'dark', font: 'classic', density: 'roomy', corners: 'sharp', motion: 'calm' } },
    { name: 'Paper, Gold, Soft glow, light', set: { ah92_preset: 'paper', ah88_look: JSON.stringify({ accent: 'gold' }), ah94_bg: 'glow', mc_theme: 'light' }, want: { t: 'light' } },
    { name: 'Navy Gold, The app background', set: { ah92_preset: 'navygold', ah94_bg: 'app', mc_theme: 'dark' }, want: { t: 'dark' } },
    { name: 'Ocean, their own photo, light', photo: 1, set: { ah88_look: JSON.stringify({ accent: 'ocean' }), mc_theme: 'light' }, want: { t: 'light', mine: 1 } },
  ];
  for (const c of cases) {
    relink('/tmp/w117'); const dir = fs.mkdtempSync('/tmp/oc-'); const open = () => chromium.launchPersistentContext(dir, { executablePath: process.env.CHROME, viewport: { width: 390, height: 844 } }); let ctx = await open(); let p = ctx.pages()[0] || await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8088/'); await p.waitForTimeout(6000);
    if (c.photo) { await p.evaluate(() => { try { closeWhatsNew() } catch (e) {}; openLookAndFeel(); }); await p.waitForTimeout(1000);
      const btn = await p.$('#x88Look [data-bg="photo"], #x88Look [data-bg="mine"]') || (await p.$$('#x88Look button')).find(async () => false); const bs = await p.$$('#x88Look button'); let yb = null; for (const x of bs) { if (/Your photo/.test(await x.textContent())) yb = x; } if (yb) { const [fc] = await Promise.all([p.waitForEvent('filechooser', { timeout: 5000 }).catch(() => null), yb.click()]); if (fc) { await fc.setFiles('/tmp/myphoto.jpg'); await p.waitForTimeout(3000); } else out.push('no file chooser'); } else out.push('no Your photo'); }
    await p.evaluate((ls) => { for (const k in ls) localStorage.setItem(k, ls[k]); }, c.set);
    const before = await p.evaluate(() => document.documentElement.getAttribute('data-x94-bg') + '/' + localStorage.getItem('ah94_bg'));
    await ctx.close(); relink('/tmp/wt118'); ctx = await open(); p = ctx.pages()[0] || await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto('http://localhost:8088/'); await p.waitForTimeout(9000); await ctx.close(); ctx = await open(); p = ctx.pages()[0] || await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto('http://localhost:8088/'); await p.waitForTimeout(8000);
    const s = await p.evaluate(() => { const h = document.documentElement; const pic = getComputedStyle(document.body, '::before').backgroundImage; return { ver: (document.getElementById('appVersionLabel') || {}).textContent, d: h.getAttribute('data-design'), t: h.getAttribute('data-theme') || 'dark', font: h.getAttribute('data-font'), density: h.getAttribute('data-density'), corners: h.getAttribute('data-corners'), motion: h.getAttribute('data-motion'), accent: h.getAttribute('data-accent'), preset: h.getAttribute('data-preset'), bg: h.getAttribute('data-ah-bg'), css: h.classList.contains('css-on'), pic: /url\(/.test(pic) }; });
    const okk = /11\.8/.test(s.ver || '') && s.d === 'folders' && s.css && !errs.length && s.t === c.want.t && ['font', 'density', 'corners', 'motion'].every(k => !c.want[k] || s[k] === c.want[k]) && !s.accent && !s.preset && (!c.want.mine || (s.bg === 'mine' && s.pic));
    out.push((okk ? 'PASS ' : 'FAIL ') + c.name + ' (11.7 had ' + before + ') ' + JSON.stringify(s) + (errs.length ? ' ERR ' + errs[0] : ''));
    await ctx.close(); fs.rmSync(dir, { recursive: true, force: true }); }
  relink('/tmp/w117'); console.log(out.join('\n')); await b.close(); })();
