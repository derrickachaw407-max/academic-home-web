// The tools' own sheets (PDF editor, Write, Slide Studio, Scan, Meetings), each opened inside its tool with something in it,
// the way a person reaches it. For every sheet, on every size, look, theme and language:
//   reach    it fits the screen; scrolled to its end, its last line and button are on the screen
//   solid    the sheet is a solid box (no see-through, no blur)
//   readable every line of words is at least 4.5:1 against the box behind it (3:1 for large words)
//   words    nothing left in English, no English with no translation, nothing cut, nothing past the screen's edge
//   press    every button is at least 44 px on a touch screen and 24 px with a mouse
// A sheet whose own opener needs something the test can't make (a locked PDF, a finished rehearsal) is shown as its tool shows
// it and marked "shown by the test"; its layout, words and colours are still measured.
// Env: WEB, SIZES (390x844:iphone,412x915:android,820x1180:ipad,1366x800:laptop), LOOKS (folders,cover), THEMES (light,dark),
//      LANGS (en,ar), TOOLS (pdf,write,slides,scan,meet,app)
const { chromium } = require('playwright'); const { openPage } = require('../pages.js'); const fs = require('fs'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API = 'https://masterconvertbackend.onrender.com', LOCAL = 'http://127.0.0.1:5092', WEB = process.env.WEB || 'http://127.0.0.1:8087';
const UA = { iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1', android: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36', ipad: 'Mozilla/5.0 (iPad; CPU OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1', laptop: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36' };
const SIZES = (process.env.SIZES || '390x844:iphone,412x915:android,820x1180:ipad,1366x800:laptop').split(','), LOOKS = (process.env.LOOKS || 'folders,cover').split(','), THEMES = (process.env.THEMES || 'light,dark').split(','), LANGS = (process.env.LANGS || 'en,ar').split(',');
const PDF64 = fs.readFileSync(__dirname + '/sample.pdf').toString('base64');
// each tool: the page it lives on, what a person does first so its sheets have something in them, and its sheets with their openers
const TOOLS = {
  pdf: { page: 'pdftools', prep: 'pdf', sheets: { peSignBackdrop: 'peOpenSign()', pePagesBackdrop: 'peOpenPages()', peSplitBackdrop: 'peOpenSplit()', peGuideBackdrop: 'peGuideOpen()', peMoreBackdrop: 'peOpenMore()', peNoteBackdrop: '', pePwBackdrop: '', peSavedBackdrop: '' } },
  write: { page: 'word-editor', prep: 'write', sheets: { weCountBackdrop: 'weCountOpen()', weFileBackdrop: 'weFileOpen()', weHfBackdrop: 'weHfOpen()', weCapBackdrop: 'weCaptionOpen()', weLinkBackdrop: '', weSavedBackdrop: "_weSavedSheet(new Blob(['x']),'Chapter 3.docx')" } },
  slides: { page: 'slides', prep: 'slides', sheets: { studioAddBackdrop: 'studioNewSlideMenu()', dgBackdrop: 'studioOpenDiagram()', studioDesignBackdrop: 'studioOpenDesign()', studioFindBackdrop: 'studioOpenFind()', studioCheckBackdrop: 'studioOpenCheck()', studioKeysBackdrop: 'studioOpenKeys()', studioGuideBackdrop: 'studioOpenGuide()', studioMoreBackdrop: 'studioOpenMore()', studioAllBackdrop: 'studioOpenAll()', studioFixBackdrop: 'studioOpenFix()', studioStyleBackdrop: 'studioOpenStyle()', studioAnimBackdrop: 'studioOpenAnim()', studioTransBackdrop: 'studioOpenTrans()', studioDraftBackdrop: 'studioOpenDraftPrompt()', studioExportBackdrop: 'studioOpenExport()', rhStartBackdrop: '', rhResultBackdrop: '' } },
  scan: { page: 'scan', prep: 'scan', sheets: { scanPageBackdrop: 'scanPage(SCN.pages[0].id)', shrinkBackdrop: 'shrinkStart()' } },
  meet: { page: 'meet', prep: '', sheets: { meetNewBackdrop: 'meetNewSheet()', meetShareBackdrop: '', meetInviteBackdrop: 'meetInviteSheet()', meetAgendaBackdrop: 'meetAgendaOpen()', meetRqBackdrop: 'meetRqOpen()', meetNotesBackdrop: 'meetNotes()' } },
  app: { page: 'home', prep: '', sheets: {"forgotPasswordBackdrop": "openForgotPasswordModal()", "purchaseBackdrop": "openPurchaseModal()", "accountSettingsBackdrop": "openAccountSettings()", "emailChangeBackdrop": "openEmailChange()", "privacyBackdrop": "openPrivacyPolicy()", "termsBackdrop": "openTerms()", "whatsNewBackdrop": "maybeShowWhatsNew()", "searchBackdrop": "openSearch()", "chatsBackdrop": "openChats()", "keptBackdrop": "k57List()", "aiToolsBackdrop": "openAITools()", "aiIdeasBackdrop": "openAIIdeas()", "quizzesBackdrop": "openQuizzes()", "examBackdrop": "studyExamSetup()", "examDatesBackdrop": "openExamDates()", "dsBackdrop": "openDataSaver()", "listenBackdrop": "openListenSettings()", "memoryBackdrop": "openMemory()", "paymentsBackdrop": "openPayments()", "deleteAccountBackdrop": "openDeleteAccount()", "musicBackdrop": "openMusic()", "quizSetupBackdrop": "openQuizSetup()", "promoBackdrop": "openPromoGenerator()", "studioStartBackdrop": "openSlideStudio()", "notifBackdrop": "toggleNotifications()", "paySheetBackdrop": "", "payConfirmBackdrop": "", "filePreviewBackdrop": "", "docPreviewBackdrop": "", "actSheetBackdrop": "", "confirmBackdrop": "", "keepBackdrop": ""} },   // the sheets every page shares (account, search, chats, kept, quizzes, payments, ...): opened only to look, nothing is sent or paid (the old profile sheet is left out: the profile button opens the You page now)
};
const PICK = process.env.TOOLS ? process.env.TOOLS.split(',') : Object.keys(TOOLS);
let fails = 0, checked = 0, sheets = 0, knobsSeen = 0; const seen = {}, forced = new Set(), missing = new Set(), DUMPED = {};   // DUMP=file: every line of words seen, by sheet (to list what needs translating)
const fail = (key, line) => { if (seen[key]) return; seen[key] = 1; fails++; console.log('FAIL ' + line); };
// switches: the knob stays inside its track, switched on and off (transitions held still while measuring)
async function knobs(p, rootSel) { return p.evaluate((rootSel) => { const out = [], roots = rootSel === 'ACTIVE' ? [...document.querySelectorAll('.screen.active, #rwPage')] : [document.querySelector(rootSel)].filter(Boolean); if (!roots.length) return out;
  const sel = (e) => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : '') + (e.id ? '#' + e.id : '');
  const vis = (e) => { if (e.checkVisibility && !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false; const q = e.getBoundingClientRect(); return q.width > 1 && q.height > 1; };
  const still = document.createElement('style'); still.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; }'; document.head.appendChild(still);
  const tracks = new Set(); for (const root of roots) { for (const e of root.querySelectorAll('.ios-switch, .switch-track, [role=switch]')) tracks.add(e); for (const k of root.querySelectorAll('.a81-knob, .k62-knob, .knob')) if (k.parentElement) tracks.add(k.parentElement); }
  const knobBox = (tr) => { const el = tr.querySelector(':scope > span, :scope > .a81-knob, :scope > .k62-knob, :scope > .knob'); if (el) return el.getBoundingClientRect();
    const b = getComputedStyle(tr, '::before'); if (!b || b.content === 'none' || !(parseFloat(b.width) > 0)) return null; const r = tr.getBoundingClientRect(), m = new DOMMatrixReadOnly(b.transform === 'none' ? undefined : b.transform);
    const x = r.left + tr.clientLeft + (parseFloat(b.left) || 0) + m.m41, y = r.top + tr.clientTop + (parseFloat(b.top) || 0) + m.m42, w = parseFloat(b.width), h = parseFloat(b.height); return { left: x, right: x + w, top: y, bottom: y + h }; };
  const trackBox = (tr) => { const r = tr.getBoundingClientRect(), c = getComputedStyle(tr); if (c.backgroundClip === 'content-box') return { left: r.left + parseFloat(c.paddingLeft), right: r.right - parseFloat(c.paddingRight), top: r.top + parseFloat(c.paddingTop), bottom: r.bottom - parseFloat(c.paddingBottom) }; return r; };
  const flip = (tr) => { const inp = tr.querySelector('input[type=checkbox]') || (tr.previousElementSibling && tr.previousElementSibling.matches('input[type=checkbox]') ? tr.previousElementSibling : null) || (tr.closest('label') && tr.closest('label').querySelector('input[type=checkbox]'));
    if (inp) inp.checked = !inp.checked; for (const e of new Set([tr, tr.closest('[role=switch]')].filter(Boolean))) { e.classList.toggle('on'); if (e.hasAttribute('aria-checked')) e.setAttribute('aria-checked', e.getAttribute('aria-checked') === 'true' ? 'false' : 'true'); } };
  let n = 0; for (const tr of tracks) { if (!vis(tr)) continue; n++;
    for (const state of [0, 1]) { if (state) flip(tr); const t = trackBox(tr), k = knobBox(tr);
      if (k && (k.left < t.left - 1 || k.right > t.right + 1 || k.top < t.top - 1 || k.bottom > t.bottom + 1)) out.push({ k: 'knob', t: (state ? 'switched over' : 'as shown') + ': knob ' + Math.round(k.left) + '-' + Math.round(k.right) + ' x ' + Math.round(k.top) + '-' + Math.round(k.bottom) + ', track ' + Math.round(t.left) + '-' + Math.round(t.right) + ' x ' + Math.round(t.top) + '-' + Math.round(t.bottom), sel: sel(tr) });
      if (state) flip(tr); } }
  still.remove(); out.push({ k: 'count', n }); return out; }, rootSel); }
async function prep(p, kind) {
  if (kind === 'pdf') await p.evaluate(async (b64) => { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); try { await peOpen(new File([u], 'Chapter 3 sources.pdf', { type: 'application/pdf' })); } catch (e) {} }, PDF64);
  if (kind === 'write') await p.evaluate(() => { try { weNew(); } catch (e) {} const ed = document.querySelector('#screen-word-editor [contenteditable=true], .we-page[contenteditable], [contenteditable=true]'); if (ed) { ed.focus(); ed.innerHTML = '<h1>Chapter 3 methodology</h1><p>This study uses a mixed design with a survey of 120 students and six interviews.</p>'; ed.dispatchEvent(new Event('input', { bubbles: true })); } });
  if (kind === 'slides') await p.evaluate(() => { try { studioNewDeck(); } catch (e) {} });
  if (kind === 'scan') await p.evaluate(async () => { const c = document.createElement('canvas'); c.width = 600; c.height = 840; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 600, 840); x.fillStyle = '#223'; x.font = '28px serif'; x.fillText('Chapter 3 notes', 60, 100); const bl = await new Promise((r) => c.toBlob(r, 'image/png')); try { await _scTake([new File([bl], 'page.png', { type: 'image/png' })]); } catch (e) {} });
  await sleep(kind === 'pdf' || kind === 'scan' ? 4500 : 1500);
}
(async () => {
  let b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const lg = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const sz of SIZES) for (const look of LOOKS) for (const theme of THEMES) for (const lang of LANGS) { let ctx; try {
    const [wh, dev] = sz.split(':'), [W, H] = wh.split('x').map(Number), touch = dev !== 'laptop', tag = [W + 'x' + H, dev, look, theme, lang].join(' ');
    ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: touch, hasTouch: touch, userAgent: UA[dev] });
    await ctx.route(API + '/**', async (r) => { try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, LOCAL) }) }); } catch (e) { await r.abort(); } });
    const ls = { mc_theme: theme, ah92_guide: 'some', ah95_lang: lang, ah_design: look };
    await ctx.addInitScript(([l, ls]) => { if (!sessionStorage.s) { localStorage.setItem('mc_auth_token', l.token); localStorage.setItem('mc_user', JSON.stringify(l.user)); localStorage.setItem('mc_tour_done', '1'); localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_tour4_' + l.user.id, '1'); for (const k in ls) localStorage.setItem(k, ls[k]); sessionStorage.s = 1; } }, [lg, ls]);
    const p = await ctx.newPage(); if (process.env.DUMP) await p.addInitScript(() => { window.__dumpAll = 1; }); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 140)));
    await p.goto(WEB + '/'); await sleep(7000); await p.evaluate(() => { try { closeWhatsNew(); } catch (e) {} });
    if (process.env.PAGES) { let pages = await p.evaluate(() => [...document.querySelectorAll('.screen')].map((s) => s.id.replace('screen-', '')).filter((s) => s !== 'pdf-editor')); if (!pages.includes('rw')) pages.push('rw');
      for (const pg of pages) { if (process.env.SAY) console.log('PAGE ' + pg); await p.evaluate(() => { document.querySelectorAll('.modal-backdrop').forEach((x) => { x.style.display = 'none'; }); }); await openPage(p, pg); await sleep(1400);
        for (const x of await knobs(p, 'ACTIVE')) { if (x.k === 'count') { knobsSeen += x.n; continue; } fail([tag, pg, x.k, x.sel, x.t].join('|'), tag + ' | page ' + pg + ' | switch knob outside its track | ' + x.sel + ' "' + x.t + '"'); } }
      console.log('done ' + tag + ' pages'); await ctx.close(); continue; }   // pages only in this run: a fresh window measures the sheets
    for (const tool of PICK) { const T = TOOLS[tool];
      for (const [id, opener] of Object.entries(T.sheets)) { if (process.env.ONLY && !process.env.ONLY.split(',').includes(id)) continue; if (process.env.SAY) console.log('OPEN ' + id);
        // every sheet from a fresh start of its tool, so one sheet's leftovers never change the next
        await p.evaluate(() => { document.querySelectorAll('.modal-backdrop').forEach((x) => { x.style.display = 'none'; }); document.body.style.overflow = ''; });
        const got = await openPage(p, T.page); if (got !== T.page) console.log('NOTE ' + tag + ' | ' + tool + ' opened as ' + got);
        await sleep(1200); if (T.prep) await prep(p, T.prep);
        const how = await p.evaluate(([id, op]) => { const bd = document.getElementById(id); if (!bd) return 'missing'; if (op) { try { (0, eval)(op); } catch (e) {} }
          return 'wait'; }, [id, opener]);
        if (how === 'missing') { missing.add(id); continue; }
        await sleep(900);
        const shown = await p.evaluate((id) => { const bd = document.getElementById(id); if (getComputedStyle(bd).display !== 'none') return 'own'; bd.style.display = 'flex'; return 'test'; }, id);
        if (shown === 'test') { forced.add(id); await sleep(400); }
        if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '/' + [tag.replace(/\W+/g, '-'), id].join('-') + '.png' });   // a picture of the sheet as a person first sees it
        sheets++;
        const r = process.env.KNOBONLY ? { out: [], n: 0, texts: [] } : await p.evaluate(([id, lang, touch]) => {
          const bd = document.getElementById(id), sh = bd.querySelector(':scope > .modal-sheet, :scope > .x99-page') || bd.querySelector('[role=dialog]:not([hidden])') || bd.firstElementChild || bd, out = [];
          const sel = (e) => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : '') + (e.id ? '#' + e.id : '');
          const rgba = (s) => { const m = s.match(/[\d.]+/g) || [0, 0, 0, 0]; return [+m[0], +m[1], +m[2], m[3] === undefined ? 1 : +m[3]]; };
          const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
          const cs = getComputedStyle(sh), shBg = rgba(cs.backgroundColor);
          const solidUp = (() => { for (let k = sh.parentElement; k; k = k.parentElement) { const a = rgba(getComputedStyle(k).backgroundColor); if (a[3] >= 0.99) return true; if (k === bd) return false; } return false; })();   /* a page-wide sheet whose backdrop is the solid page */
          if (shBg[3] < 0.99 && cs.backgroundImage === 'none' && !solidUp) out.push({ k: 'solid', t: 'background ' + cs.backgroundColor, sel: sel(sh) });
          if (cs.backdropFilter && cs.backdropFilter !== 'none') out.push({ k: 'solid', t: 'blur ' + cs.backdropFilter, sel: sel(sh) });
          // scroll every scroller inside the sheet to its end, then measure the end
          [sh, ...sh.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(e).overflowY)).forEach((e) => { e.scrollTop = e.scrollHeight; });
          const vis = (e) => { if (e.checkVisibility && !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false; const q = e.getBoundingClientRect(); return q.width > 1 && q.height > 1; };
          const shown = (e) => { const q = e.getBoundingClientRect(); for (let k = e.parentElement; k && k !== bd; k = k.parentElement) { const st = getComputedStyle(k); if (st.overflowY !== 'visible' || st.overflowX !== 'visible') { const kr = k.getBoundingClientRect(); if (q.bottom <= kr.top + 1 || q.top >= kr.bottom - 1) return false; } } return true; };
          const parts = [...sh.querySelectorAll('button, input, select, textarea, a, p, li, label, small, strong, h2, h3, h4')].filter((e) => vis(e) && shown(e));
          const sr = sh.getBoundingClientRect(), last = parts.reduce((a, e) => Math.max(a, e.getBoundingClientRect().bottom), 0);
          if (sr.bottom > innerHeight + 1 || last > innerHeight + 1 || sr.top < -1) out.push({ k: 'reach', t: 'sheet ' + Math.round(sr.top) + ' to ' + Math.round(sr.bottom) + ', last line ' + Math.round(last) + ', screen ' + innerHeight, sel: sel(sh) });
          if (sr.right > innerWidth + 1 || sr.left < -1) out.push({ k: 'reach', t: 'sheet ' + Math.round(sr.left) + ' to ' + Math.round(sr.right) + ' across, screen ' + innerWidth, sel: sel(sh) });
          // press sizes
          const min = touch ? 44 : 24;
          for (const e of sh.querySelectorAll('button, a[href], [role=button], [role=radio], [role=tab], [role=switch], select, input[type=checkbox], input[type=radio]')) { if (!vis(e) || !shown(e)) continue; if (e.tagName === 'A' && getComputedStyle(e).display === 'inline' && e.parentElement && /P|LI|SPAN|SMALL/.test(e.parentElement.tagName) && e.parentElement.textContent.trim().length > e.textContent.trim().length + 3) continue;
            let q = e.getBoundingClientRect(); if (/INPUT/.test(e.tagName) && e.closest('label')) q = e.closest('label').getBoundingClientRect();
            if (Math.round(q.height) < min || Math.round(q.width) < min) out.push({ k: 'press', t: (e.getAttribute('aria-label') || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30) + ' ' + Math.round(q.width) + 'x' + Math.round(q.height), sel: sel(e) }); }
          // words: language, cut, edge, contrast
          const dict = Object.assign({}, (window.AH95W || {})[lang] || {}), ok = new Set(['Ramz', 'Academic-Home', 'PDF', 'Word', 'Excel', 'PowerPoint', 'APA 7', 'Harvard', 'OK', 'QR', 'CSV', 'JSON']);
          const tw = document.createTreeWalker(sh, NodeFilter.SHOW_TEXT), boxes = new Set(), texts = []; let n2 = 0;
          while (tw.nextNode()) { const n = tw.currentNode, t = n.textContent.replace(/\s+/g, ' ').trim(); if (t.length < 2) continue; const e = n.parentElement; if (!e || e.closest('svg, script, style, .sr-only, [translate=no], [data-user-text], textarea, [contenteditable=true], .x99-paper, .studio-slide, .studio-canvas, .we-page')) continue;   /* a drawn slide or page is the person's work, not the app's words */
            if (!vis(e) || !shown(e)) continue; const rg = document.createRange(); rg.selectNodeContents(n); const q = [...rg.getClientRects()].filter((q) => q.width > 2 && q.height > 2); if (!q.length) continue; n2++; texts.push(t);
            const nk = /\d/.test(t) ? (() => { let i = 0; return t.replace(/\d[\d,.]*\d|\d/g, () => '{' + (i++) + '}'); })() : '';
            if (lang !== 'en' && ((dict[t] && dict[t] !== t) || (nk && dict[nk] && dict[nk] !== nk)) && !ok.has(t) && /[a-z]{3}/.test(t)) out.push({ k: 'english', t: t.slice(0, 50), sel: sel(e) });
            if (/^(ar|zh|hi)$/.test(lang) && !e.closest('[dir=ltr], input, [data-user], kbd')) { const w = t.replace(/Academic-Home|Slide Studio|App Store|Google Play|Samsung Internet|Google Calendar|LiveKit|Anthropic|OpenAlex|Semantic Scholar|Europe PMC|Crossref|doi\.org|Open Library|Paystack|Cloudflare|Apple|Google|Scholar|Pro|Chrome|Safari|YouTube|Render|Vercel|[a-z0-9-]+\.vercel\.app|\(hash\)|Ramz|PowerPoint|Excel|Word|PDF|APA 7|Harvard|Chapter 3[^,.]*|https?:\S+|\S+@\S+|\.[a-z0-9]{2,5}\b|[A-Z]{2,}|Ctrl|Shift|Alt|Cmd|KB|MB|GB/g, ' ').match(/[A-Za-z][a-z]{2,}/g) || []; if (w.length >= 2 && /[A-Za-z]{3,} [A-Za-z]{2,}/.test(t)) out.push({ k: 'latin', t: t.slice(0, 50), sel: sel(e) }); }
            const inScroller = (() => { for (let k = e.parentElement; k && k !== sh; k = k.parentElement) if (!/visible/.test(getComputedStyle(k).overflowX)) return true; return false; })();
            if (!inScroller) for (const x of q) if (x.right > innerWidth + 1 || x.left < -1) { out.push({ k: 'edge', t: t.slice(0, 40), sel: sel(e) }); break; }
            // the colour behind the words: the nearest solid fill up the chain (a picture or a see-through fill on the way makes it unknown)
            let bg = null; for (let k = e; k; k = k.parentElement) { const c = getComputedStyle(k); if (c.backgroundImage !== 'none' && !/gradient/.test(c.backgroundImage) ) break; const a = rgba(c.backgroundColor); if (/gradient/.test(c.backgroundImage)) break; if (a[3] >= 0.99) { bg = a; break; } if (a[3] > 0.05) break; if (k === bd) break; }
            if (bg) { const c = getComputedStyle(e), fg = rgba(c.color), op = +c.opacity; if (fg[3] > 0.99 && op > 0.99) { const L1 = lum(fg), L2 = lum(bg), cr = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05), sz = parseFloat(c.fontSize), big = sz >= 24 || (sz >= 18.6 && +c.fontWeight >= 700), dis = e.closest(':disabled, [aria-disabled=true]'); if (!dis && cr < (big ? 3 : 4.5)) out.push({ k: 'contrast', t: t.slice(0, 30) + ' ' + cr.toFixed(2) + ' on ' + c.color + '/' + bg.slice(0, 3).join(','), sel: sel(e) }); } }
            boxes.add(e); }
          // what a box says before anything is typed in it (its placeholder) is read too
          for (const e of sh.querySelectorAll('[placeholder]')) { const t = (e.getAttribute('placeholder') || '').trim(); if (t.length < 2 || !vis(e) || !shown(e) || e.closest('[translate=no], .notranslate')) continue; texts.push(t);
            const nk = /\d/.test(t) ? (() => { let i = 0; return t.replace(/\d[\d,.]*\d|\d/g, () => '{' + (i++) + '}'); })() : '';
            if (lang !== 'en' && ((dict[t] && dict[t] !== t) || (nk && dict[nk] && dict[nk] !== nk)) && /[a-z]{3}/.test(t)) out.push({ k: 'english', t: 'placeholder: ' + t.slice(0, 50), sel: sel(e) });
            if (/^(ar|zh|hi)$/.test(lang) && /[A-Za-z]{3,} [A-Za-z]{2,}/.test(t.replace(/DRAFT|e\.g\.|https?:\S+|\S+@\S+/g, ''))) out.push({ k: 'latin', t: 'placeholder: ' + t.slice(0, 50), sel: sel(e) }); }
          if (window.__dumpAll) for (const e of sh.querySelectorAll('[placeholder], [aria-label], [title]')) for (const a of ['placeholder', 'aria-label', 'title']) { const t = (e.getAttribute(a) || '').trim(); if (t.length > 1) texts.push(t); }
          for (const e of boxes) { const c = getComputedStyle(e); const hidX = /hidden|clip/.test(c.overflowX) || c.textOverflow === 'ellipsis', hidY = /hidden|clip/.test(c.overflowY) || (c.webkitLineClamp !== 'none' && c.webkitLineClamp);
            if (e.closest('[aria-hidden=true]') || e.getBoundingClientRect().width < 8) continue;
            const rr = document.createRange(); rr.selectNodeContents(e); const tb = rr.getBoundingClientRect(), eb = e.getBoundingClientRect(), bl = e.clientLeft, bt = e.clientTop;
            const overX = hidX && (tb.left < eb.left + bl - 2 || tb.right > eb.left + bl + e.clientWidth + 2 || (c.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 2 && tb.width >= e.clientWidth - 4)), overY = hidY && e.clientHeight > 8 && (tb.top < eb.top + bt - 3 || tb.bottom > eb.top + bt + e.clientHeight + 3);
            if (overX || overY) out.push({ k: 'cut', t: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 50), sel: sel(e) }); }
          if (window.__dumpAll) { const w2 = document.createTreeWalker(sh, NodeFilter.SHOW_TEXT); while (w2.nextNode()) { const n = w2.currentNode, t = n.textContent.replace(/\s+/g, ' ').trim(), e = n.parentElement; if (t.length > 1 && e && !e.closest('svg, script, style, .studio-canvas, .studio-slide, .we-page, [contenteditable=true]')) texts.push(t); } }   // every line the sheet holds, seen or scrolled away
          return { out, n: n2, texts }; }, [id, lang, touch]);
        checked += r.n; if (process.env.DUMP) for (const t of r.texts) (DUMPED[id] = DUMPED[id] || new Set()).add(t);
        const NAME = { knob: 'switch knob outside its track', solid: 'not a solid box', reach: 'does not fit the screen', press: 'too small to press', english: 'still in English', latin: 'English with no translation', edge: 'words past the edge of the screen', cut: 'words cut', contrast: 'words too faint for their box' };
        for (const x of await knobs(p, '#' + id)) { if (x.k === 'count') { knobsSeen += x.n; continue; } r.out.push(x); }
        for (const x of r.out) fail([tag, id, x.k, x.sel, x.t].join('|'), tag + ' | ' + tool + ' | ' + id + (shown === 'test' ? ' (shown by the test)' : '') + ' | ' + NAME[x.k] + ' | ' + x.sel + ' "' + x.t + '"');
        await p.evaluate((id) => { const bd = document.getElementById(id); if (bd) bd.style.display = 'none'; document.body.style.overflow = ''; }, id);
      }
    }
    if (errs.length) console.log('NOTE script errors on ' + tag + ': ' + [...new Set(errs)].slice(0, 3).join(' / '));
    console.log('done ' + tag);
  } catch (e) { console.log('NOTE stopped early on ' + [sz, look, theme, lang].join(' ') + ': ' + String(e).split('\n')[0].slice(0, 140)); if (!b.isConnected()) b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] }); }
  try { await ctx.close(); } catch (e) {} }
  if (process.env.DUMP) fs.writeFileSync(process.env.DUMP, JSON.stringify(Object.fromEntries(Object.entries(DUMPED).map(([k, v]) => [k, [...v]])), null, 1));
  if (missing.size) console.log('NOTE not in the page: ' + [...missing].join(', '));
  if (forced.size) console.log('NOTE shown by the test (their opener needs something the test cannot make): ' + [...forced].join(', '));
  console.log((fails ? fails + ' FAILED' : 'ALL PASS') + ' (' + sheets + ' sheets measured, ' + checked + ' pieces of words read, ' + knobsSeen + ' switches measured on and off)');
  await b.close(); process.exit(fails ? 1 : 0);
})();
