// "Research writing" lands on the ways to write, with a research open or not, from the side list, Tools, Home and search;
// each way works; Research's own row still opens Research's start; Back goes the way it came
const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API='https://masterconvertbackend.onrender.com', LOCAL='http://127.0.0.1:5092', WEB=process.env.WEB||'http://127.0.0.1:8087';
const SIZES = (process.env.SIZES || '414x896,820x1180,412x915,1366x768').split(','), LANGS = (process.env.LANGS || 'en,es,fr,pt,ar,zh,hi').split(',');
const DEEP = process.env.DEEP !== '0';
let fails = 0, passes = 0; const ok = (c, m, d) => { if (c) passes++; else { fails++; console.log('FAIL ' + m + (d ? ' ' + JSON.stringify(d).slice(0, 300) : '')); } };
const WORK = JSON.stringify({ works: [{ id: 'w1', way: 'scratch', at: Date.now(), v: { topic: 'Phone use in bed and sleep quality' }, stage: 'topic' }], cur: 'w1' });
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const mk = async (W, H, lang, work) => { const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 900, hasTouch: W < 900 });
    await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
    await ctx.addInitScript(([l, lang, work]) => { if (!sessionStorage.s) { localStorage.clear(); localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour4_' + l.user.id, '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('ah95_lang', lang); if (work) localStorage.setItem('x99_rw1', work); sessionStorage.s = 1; } }, [lg, lang, work]);
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 150)));
    await p.goto(WEB + '/'); await sleep(6500); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} }); return [ctx, p, errs]; };
  const state = (p) => p.evaluate(() => { const s = document.getElementById('screen-rw'), act = (document.querySelector('.screen.active') || {}).id;
    const tiles = [...document.querySelectorAll('#rwPage .x99-rw-tile[data-rw=write], #rwPage .x99-rw-tile[data-rw=how]')].filter((t) => t.getClientRects().length);
    const vw = document.documentElement.clientWidth, cut = tiles.filter((t) => { const r = t.getBoundingClientRect(), st = t.querySelector('strong'); return r.left < -1 || r.right > vw + 1 || (st && st.scrollWidth > st.clientWidth + 1); }).map((t) => t.dataset.v);
    let cur = ''; try { cur = JSON.parse(localStorage.getItem('x99_rw1') || '{}').cur || ''; } catch (e) {}
    const strip = document.getElementById('rwStrip'), rail = document.querySelector('#rwPage .x99-rw-rail .x99-rw-steps');   // phones: a strip above; tablets and laptops: down the side
    return { act, at: s ? s.dataset.at : '', tiles: tiles.map((t) => t.dataset.rw + ':' + t.dataset.v), cut, cur, strip: !!((strip && !strip.hidden && strip.getClientRects().length) || (rail && rail.getClientRects().length)), title: (document.getElementById('rwTitle') || {}).textContent || '' }; });
  const sideOpen = async (p) => { if (!(await p.evaluate(() => { const pn = document.querySelector('.d70-panel'); return !!(pn && pn.getClientRects().length && pn.getBoundingClientRect().right > 0); }))) { await p.click('#menuBtn'); await sleep(900); } };
  const want = (s, work, tag) => { ok(s.act === 'screen-rw' && s.at === 'write', tag + ': lands on the ways to write', s);
    ok(s.tiles.join() === 'how:auto,write:manual', tag + ': the choice of Automatic or Manual research writing, and nothing else', s.tiles);
    ok(!s.cut.length, tag + ': nothing past the edge or cut', s.cut);
    if (work) { ok(s.cur === 'w1', tag + ': the open research stays the one being written', s.cur); ok(s.strip, tag + ': its steps show above', s); }
    else ok(!s.strip, tag + ': no steps strip with no research', s); };
  for (const sz of SIZES) for (const lang of LANGS) for (const work of ['', WORK]) { const [W, H] = sz.split('x').map(Number); const tag = sz + ' ' + lang + (work ? ' research open' : ' no research');
    const [ctx, p, errs] = await mk(W, H, lang, work);
    // side list
    await sideOpen(p); const clicked = await p.evaluate(() => { const r = [...document.querySelectorAll('.d70-panel .d70-row, .d70-panel .x99-row')].find((x) => x.dataset.key === 'autowrite'); if (!r) return false; r.click(); return true; });
    await sleep(1300); ok(clicked, tag + ': side list has Research writing'); want(await state(p), work, tag + ', side list');
    if (work) {   // Still missing, by step: every missing box by name, whole, with touch room, inside its box
      const mi = await p.evaluate(() => { const c = document.querySelector('#rwPage .x99-rw-misscard'); if (!c) return null; const cr = c.getBoundingClientRect();
        const items = [...c.querySelectorAll('.x99-rw-mitem')], heads = [...c.querySelectorAll('.x99-rw-mh')];
        return { groups: c.querySelectorAll('.x99-rw-mg').length, heads: heads.filter((h) => h.textContent.trim()).length, items: items.length, chips: c.querySelectorAll('.x99-rw-chip').length,
          bad: items.filter((e) => { const r = e.getBoundingClientRect(); return r.height < 40 || r.left < cr.left - 1 || r.right > cr.right + 1 || !e.textContent.trim(); }).map((e) => e.textContent.trim().slice(0, 20)),
          rtl: document.documentElement.dir === 'rtl', firstInline: items[0] ? Math.round(items[0].getBoundingClientRect()[document.documentElement.dir === 'rtl' ? 'right' : 'left'] - (document.documentElement.dir === 'rtl' ? cr.right : cr.left)) : 0 }; });
      ok(mi && mi.groups >= 5 && mi.heads === mi.groups && mi.items >= 25 && !mi.chips && !mi.bad.length, tag + ': Still missing by step, every box named, whole and easy to tap', mi);
      if (mi && mi.rtl) ok(mi.firstInline < 0, tag + ': Arabic reads from the right', mi.firstInline);
      if (lang === 'en' && sz === SIZES[0]) { const kk = await p.evaluate(() => { const l = [...document.querySelectorAll('#rwPage .x99-rw-mitem')]; const b = l[Math.floor(l.length / 2)]; b.click(); return b.dataset.k; }); await sleep(900);
        const gt = await p.evaluate((kk) => ({ k: kk, at: document.getElementById('screen-rw').dataset.at, f: !!document.querySelector('#rwPage [data-f="' + kk + '"]') }), kk); ok(gt.at === 'stage' && gt.f, tag + ': a missing box opens its own place', gt);
        await p.evaluate(() => rwOpenWriting()); await sleep(900); }
    }
    await p.evaluate(() => { const t = document.querySelector('#rwPage .x99-rw-tile[data-rw=how][data-v=auto]'); t && t.click(); }); await sleep(900);
    const au = await state(p); ok(au.at === 'write' && au.tiles.join() === 'write:auto,write:proposal,write:res' && !au.cut.length, tag + ': Automatic shows Full research, Proposal, Results and discussion, whole', au);
    if (work) ok(au.cur === 'w1', tag + ': Automatic keeps the open research', au.cur);
    await p.evaluate(() => document.getElementById('rwX').click()); await sleep(900);
    const ba = await state(p); ok(ba.at === 'write' && ba.tiles.join() === 'how:auto,write:manual', tag + ': Back from Automatic returns to the choice', ba);
    // Back
    await p.evaluate(() => { const b = document.getElementById('rwX'); if (b) b.click(); else history.back(); }); await sleep(1100);
    const bk = await state(p); ok(work ? (bk.act === 'screen-rw' && bk.at === 'work') : bk.act !== 'screen-rw', tag + ': Back goes ' + (work ? 'to the research' : 'where it came from'), bk);
    // Home's tools (the same D70 entry, maybe behind Show more)
    await p.evaluate(() => switchTab('home')); await sleep(900);
    const hc = await p.evaluate(() => { const row = [...document.querySelectorAll('#screen-home .x96-trow')].find((x) => x.getClientRects().length && x.querySelector('[data-ic=autowrite], [data-k=autowrite], [data-key=autowrite]') || /^(Research writing|Redacción de investigación|Rédaction de recherche|Escrita de pesquisa|كتابة البحث|研究写作|शोध लेखन)/.test((x.querySelector('strong') || {}).textContent || '')); if (!row) return 'none'; const bt = row.querySelector('button') || row; bt.click(); return 'yes'; });
    await sleep(1300); if (hc === 'yes') want(await state(p), work, tag + ', Home'); else if (lang === 'en') console.log('note ' + tag + ': Research writing not in sight on Home');
    // search (English): its Research writing film; the film's own button goes to the same place
    if (lang === 'en') { await p.evaluate(() => { switchTab('home'); try { openSearch(); } catch (e) {} }); await sleep(800);
      const sq = await p.evaluate(async () => { const i = document.querySelector('#searchBackdrop input, #searchInput'); if (!i) return 'no box'; i.value = 'Research writing'; i.dispatchEvent(new Event('input', { bubbles: true })); await new Promise((r) => setTimeout(r, 700));
        const rs = [...document.querySelectorAll('#searchBackdrop button, #searchBackdrop [role=option]')].filter((x) => x.getClientRects().length);
        const r = rs.find((x) => /^Film: Research writing/.test(x.textContent.trim())); if (!r) return 'names: ' + rs.slice(0, 8).map((x) => x.textContent.trim().slice(0, 40)).join(' / '); r.click(); return 'yes'; });
      await sleep(1500); ok(sq === 'yes', tag + ': search finds the Research writing film', sq);
      const cta = await p.evaluate(() => { const bs = [...document.querySelectorAll('#screen-films button, .f70 button, [class*=f70] button')].filter((x) => x.getClientRects().length && /^Research writing$/.test(x.textContent.trim())); if (!bs.length) return 'no button: ' + [...document.querySelectorAll('.screen.active button')].filter((x) => x.getClientRects().length).map((x) => x.textContent.trim().slice(0, 20)).join(' / ').slice(0, 300); bs[bs.length - 1].click(); return 'yes'; });
      await sleep(1300); ok(cta === 'yes', tag + ': the film has its Research writing button', cta); if (cta === 'yes') want(await state(p), work, tag + ', search, film button'); }
    await p.evaluate(() => { try { closeSearch(); } catch (e) {} }); await sleep(400);
    // Research's own row on Tools: its start (no research) or the research (open); Research writing is reached through it
    await p.evaluate(() => { try { d70Close(); } catch (e) {} switchTab('tools'); }); await sleep(1000);
    const tr = await p.evaluate(() => { const r = [...document.querySelectorAll('#screen-tools button, #screen-tools [role=button]')].filter((x) => x.getClientRects().length).find((x) => /^(Research|Investigación|Recherche|Pesquisa|البحث|研究|शोध)$/.test(((x.querySelector('strong, b, .t') || x).textContent || '').trim())); if (!r) return false; r.click(); return true; });
    await sleep(1200); const rr = await state(p); ok(tr && rr.act === 'screen-rw' && rr.at === (work ? 'work' : 'home'), tag + ': Tools, Research still opens Research ' + (work ? '(the research)' : '(its start)'), [tr, rr]);
    // each way works (English, every size)
    if (DEEP && lang === 'en') {
      for (const k of ['auto', 'manual', 'res', 'proposal']) {
        await p.evaluate(() => { try { rwOpenWriting(); } catch (e) {} }); await sleep(900);
        if (k !== 'manual') { await p.evaluate(() => { const t = document.querySelector('#rwPage .x99-rw-tile[data-rw=how][data-v=auto]'); t && t.click(); }); await sleep(800); }
        await p.evaluate((k) => { const t = document.querySelector('#rwPage .x99-rw-tile[data-rw=write][data-v="' + k + '"]'); t && t.click(); }, k); await sleep(1600);
        const got = await p.evaluate(() => { const vis = (e) => e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
          let b5 = null; try { b5 = BRIEF50 && BRIEF50.cur ? { kind: BRIEF50.kind, tpl: BRIEF50.cur.tpl || '', rw: BRIEF50.cur.rwId || '', piece: BRIEF50.cur.piece || '' } : null; } catch (e) {}
          const tops = [...document.querySelectorAll('dialog[open], .modal-backdrop, .x96-full, [role=dialog]')].filter((e) => vis(e) && e.getBoundingClientRect().height > 50).map((e) => e.id || e.className.split(' ')[0]);
          return { act: (document.querySelector('.screen.active') || {}).id, b5, tops, guide: vis(document.getElementById('weGuide')) }; });
        const good = k === 'res' ? got.act === 'screen-results' || got.tops.length
          : k === 'manual' ? got.act === 'screen-word' || got.guide || got.tops.length
          : k === 'proposal' ? (got.b5 && got.b5.tpl === 'proposal54') || got.tops.length
          : (got.b5 && got.b5.kind === 'auto') || got.act === 'screen-ai' || got.act === 'screen-ramzai' || got.tops.length;
        ok(good, tag + ': ' + k + ' opens its writing', got);
        if (work && (k === 'auto' || k === 'proposal')) ok(got.b5 && got.b5.rw === 'w1', tag + ': ' + k + ' writes the open research', got.b5);
        if (process.env.SHOW) console.log(tag, k, JSON.stringify(got));
        await p.evaluate(() => { try { document.querySelectorAll('.modal-backdrop').forEach((m) => { if (getComputedStyle(m).display !== 'none') m.style.display = 'none'; }); } catch (e) {} try { switchTab('home'); } catch (e) {} }); await sleep(500);
      } }
    ok(!errs.length, tag + ': no script errors', errs.slice(0, 2));
    await ctx.close(); }
  console.log(fails ? fails + ' FAILED, ' + passes + ' passed' : 'ALL PASS (' + passes + ' checks)'); await b.close(); process.exit(fails ? 1 : 0); })();
