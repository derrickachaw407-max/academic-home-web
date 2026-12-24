// Things follow the account (11.5): what one person types or keeps on this device is set aside when they log out,
// the next person to sign in on the same phone or computer sees none of it, the first person gets all of it back when
// they sign in again, and "Log out and remove my things" leaves none of it. Covers the Research page, fields kept
// through a refresh, research writing's resume point, data files kept for the analysis, and Projects, also in a
// browser that can't list its databases. Signs in through the app's own form, against the test copy of the server.
// Run: NODE_PATH=… CHROME=… node tests/accounts/run.js
const { chromium } = require('playwright');
const API = 'https://masterconvertbackend.onrender.com', LOCAL = 'http://127.0.0.1:5092', WEB = process.env.WEB || 'http://localhost:8092';
const A = 'ama.test@example.com', B = 'owner.test@example.com', PW = 'violet-river-42', MARK = 'ALPHAMARK';
let fails = 0; const ok = (c, m, d) => { if (c) console.log('PASS ' + m); else { fails++; console.log('FAIL ' + m + (d ? ' ' + JSON.stringify(d).slice(0, 500) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function signIn(page, email) {
  await page.waitForFunction(() => document.querySelector('#authEmail, .auth-choice') && [...document.querySelectorAll('#authEmail, button, [role=button], .auth-choice')].some((e) => e.getClientRects().length), null, { timeout: 30000 });
  if (!(await page.isVisible('#authEmail'))) { await page.evaluate(() => { const b = [...document.querySelectorAll('button, [role=button], .auth-choice, a')].find((x) => x.getClientRects().length && /^\s*Sign in\s*$/.test(x.innerText.replace(/[›>]/g, ''))); b && b.click(); }); }
  await page.waitForSelector('#authEmail', { state: 'visible', timeout: 20000 });
  await page.fill('#authEmail', email); await page.fill('#authPassword', PW); await page.click('#authSubmitBtn');
  await page.waitForFunction((e) => typeof currentUser !== 'undefined' && currentUser && currentUser.email === e && !document.getElementById('k78Cover')?.getClientRects().length, email, { timeout: 30000 });
  await sleep(2500); await page.evaluate(() => { try { closeWhatsNew(); } catch (e) {} try { schKeyClose(); } catch (e) {} }); await sleep(600);
}
async function logOut(page, how) { await page.evaluate((how) => logout(how), how); await page.waitForFunction(() => typeof currentUser === 'undefined' || !currentUser || !currentUser.id, null, { timeout: 30000 }); await sleep(2500); }
// every place on this device that still holds the first person's words
const FIND = async (page, mark) => page.evaluate(async (mark) => {
  const hits = [];
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if ((localStorage.getItem(k) || '').indexOf(mark) >= 0) hits.push('localStorage ' + k); }
  for (let i = 0; i < sessionStorage.length; i++) { const k = sessionStorage.key(i); if ((sessionStorage.getItem(k) || '').indexOf(mark) >= 0) hits.push('sessionStorage ' + k); }
  const names = indexedDB.databases ? (await indexedDB.databases()).map((d) => d.name) : ['academic-home-projects', 'ah-rw-files', 'docente-wordedit', 'docente-studio', 'docente-versions', 'docente-files', 'docente-chats', 'academic-home-scan', 'ah-library', 'docente-pdfedit', 'docente-quizzes'];
  for (const n of names) {
    if (n === 'ah-vault78' || n.indexOf('~') >= 0) continue; // where the app sets each person's things aside, per account, out of others' sight
    await new Promise((res) => { const r = indexedDB.open(n); r.onerror = () => res(); r.onsuccess = () => { const db = r.result; const st = [].slice.call(db.objectStoreNames); if (!st.length) { db.close(); return res(); } const t = db.transaction(st, 'readonly'); st.forEach((s) => { t.objectStore(s).getAll().onsuccess = (e) => { const s2 = JSON.stringify(e.target.result || [], (k, v) => (v instanceof Blob ? '[blob]' : v)); if (s2.indexOf(mark) >= 0) hits.push('database ' + n + '/' + s); }; }); t.oncomplete = () => { db.close(); res(); }; t.onerror = () => { db.close(); res(); }; }; });
  }
  return hits;
}, mark);
async function fill(page) {
  // the Research page
  await page.evaluate(() => { switchTab('home'); rwOpen('home'); }); await sleep(800);
  await page.click('[data-rw="way"][data-v="scratch"]'); await sleep(600);
  await page.fill('#rwf_topic', MARK + ' research topic'); await sleep(800);
  // a field kept through a refresh (Research a question)
  await page.evaluate(() => { switchTab('home'); openResearch(); }); await sleep(900);
  await page.fill('#rsQ', MARK + ' question kept through a refresh'); await sleep(800);
  // research writing's resume point
  await page.evaluate(() => { switchTab('home'); briefOpen('auto', { fresh: true }); }); await sleep(1200);
  await page.evaluate(() => { const b = [...document.querySelectorAll('#b50Page .b75-opt')].find((x) => x.getClientRects().length); b && b.click(); }); await sleep(1200);
  await page.evaluate((m) => { const t = document.getElementById('b50Topic'); if (t) { t.value = m + ' brief'; t.dispatchEvent(new Event('input', { bubbles: true })); } }, MARK); await sleep(900);
  await page.evaluate(() => { try { briefClose(); } catch (e) {} }); await sleep(600);
  // a Write document
  await page.evaluate(() => { switchTab('home'); openWrite(); }); await sleep(1000);
  await page.evaluate(() => { const b = document.getElementById('weRow-new'); b && b.click(); }); await sleep(2200);
  await page.evaluate((m) => { const e = [...document.querySelectorAll('[contenteditable=true]')].filter((x) => x.getClientRects().length).sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0]; if (e) { e.focus(); document.execCommand('insertText', false, m + ' chapter in Write'); } }, MARK); await sleep(3500);
  await page.evaluate(() => { try { switchTab('home'); } catch (e) {} }); await sleep(1500);
  // a Slides deck (its speaker notes), after a refresh that closes the Write editor
  await page.reload(); await sleep(4000); await page.evaluate(() => { try { closeWhatsNew(); } catch (e) {} try { schKeyClose(); } catch (e) {} }); await sleep(600);
  await page.evaluate(() => { switchTab('home'); openSlides(); }); await sleep(2500);
  await page.click('#slRow-studio'); await sleep(2500);
  await page.click('#studioStartBackdrop .door-slides'); await sleep(3500);
  await page.evaluate((m) => { const n = document.getElementById('studioNotesPane'); if (!n) return; const t = n.matches('textarea,[contenteditable=true]') ? n : n.querySelector('textarea,[contenteditable=true]'); if (!t) return; t.focus(); if (t.tagName === 'TEXTAREA') { t.value = m + ' slide notes'; t.dispatchEvent(new Event('input', { bubbles: true })); } else document.execCommand('insertText', false, m + ' slide notes'); }, MARK); await sleep(3500);
  await page.evaluate(() => { try { switchTab('home'); } catch (e) {} }); await sleep(1500);
  // a data file kept for the analysis, and a project
  await page.evaluate((m) => Promise.all([
    new Promise((res) => { const r = indexedDB.open('ah-rw-files', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => { const t = r.result.transaction('f', 'readwrite'); t.objectStore('f').put({ name: m + '-data.csv', text: m }, 'w1'); t.oncomplete = () => { r.result.close(); res(); }; }; }),
    new Promise((res) => { const r = indexedDB.open('academic-home-projects', 1); r.onupgradeneeded = () => { r.result.createObjectStore('projects', { keyPath: 'id' }); r.result.createObjectStore('files', { keyPath: 'id' }); }; r.onsuccess = () => { const t = r.result.transaction('projects', 'readwrite'); t.objectStore('projects').put({ id: 'p-' + m, name: m + ' project', at: Date.now() }); t.oncomplete = () => { r.result.close(); res(); }; }; }),
  ]), MARK);
  await sleep(500);
}
async function round(browser, label, noList) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'light', serviceWorkers: 'block' });
  await ctx.route(API + '/**', async (route) => { const rq = route.request(); try { const resp = await route.fetch({ url: rq.url().replace(API, LOCAL), method: rq.method(), headers: rq.headers(), postData: rq.postDataBuffer() || undefined }); await route.fulfill({ response: resp }); } catch (e) { await route.abort(); } });
  await ctx.addInitScript((noList) => { try { if (!sessionStorage.getItem('t-seeded')) { localStorage.setItem('ah94_tour_done', '1'); localStorage.setItem('mc_orient_v2', '1'); localStorage.setItem('mc_sch_locked', '0'); localStorage.setItem('mc_tour4_1', '1'); localStorage.setItem('mc_tour4_2', '1'); sessionStorage.setItem('t-seeded', '1'); } } catch (e) {} if (noList) { try { Object.defineProperty(IDBFactory.prototype, 'databases', { value: undefined, configurable: true }); } catch (e) {} } }, noList);
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(WEB + '/'); await sleep(2500);
  await signIn(page, A); await fill(page);
  const before = await FIND(page, MARK);
  ok(before.length >= 6 && before.some((h) => /wordedit/.test(h)) && before.some((h) => /studio/.test(h)), label + ': the first person\'s work is on the device while they are signed in', before);
  // a refresh keeps it
  await page.reload(); await sleep(4000); const refreshed = await FIND(page, MARK);
  ok(refreshed.length >= before.length, label + ': a refresh keeps all of it', { before, refreshed });
  await logOut(page, { keep: true });
  await signIn(page, B);
  const seen = await FIND(page, MARK);
  ok(seen.length === 0, label + ': the next person to sign in finds none of the first person\'s work on the device', seen);
  await page.evaluate(() => { switchTab('home'); rwOpen('home'); }); await sleep(900);
  const shown = await page.evaluate((m) => document.body.innerText.indexOf(m) >= 0, MARK);
  ok(!shown, label + ': the next person\'s Research page shows none of it');
  await logOut(page, { keep: true });
  await signIn(page, A); await sleep(1500);
  const back = await FIND(page, MARK);
  ok(back.length >= before.length - 1 && back.some((h) => /rw1/.test(h)), label + ': the first person gets their work back when they sign in again', { before, back });
  await page.evaluate(() => { switchTab('home'); rwOpen('home'); }); await sleep(900);
  ok(await page.evaluate((m) => document.body.innerText.indexOf(m) >= 0, MARK), label + ': their Research page shows it again');
  await logOut(page, { remove: true });
  const left = await FIND(page, MARK); const vault = await page.evaluate(() => new Promise((res) => { const r = indexedDB.open('ah-vault78'); r.onsuccess = () => { const db = r.result; const st = [].slice.call(db.objectStoreNames); if (!st.length) { db.close(); return res(0); } const t = db.transaction(st, 'readonly'); let n = 0; st.forEach((s) => { t.objectStore(s).count().onsuccess = (e) => { n += e.target.result; }; }); t.oncomplete = () => { db.close(); res(n); }; }; r.onerror = () => res(-1); }));
  ok(left.length === 0, label + ': "Log out and remove my things" leaves none of it', left);
  ok(errors.length === 0, label + ': no script errors', errors.slice(0, 3));
  await ctx.close(); return vault;
}
(async () => {
  const browser = await chromium.launch(Object.assign({ args: ['--no-sandbox'] }, process.env.CHROME ? { executablePath: process.env.CHROME } : {}));
  await round(browser, 'Chrome engine');
  await round(browser, 'a browser that can\'t list its databases', true);
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
