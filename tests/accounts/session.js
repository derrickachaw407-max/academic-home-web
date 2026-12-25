// Logging out for real (11.7): what the app does with the server's safer sign-in. Against the test copy of the server,
// made-up accounts only. Run: NODE_PATH=… CHROME=… node tests/accounts/session.js
const { chromium } = require('playwright');
const API = 'https://masterconvertbackend.onrender.com', LOCAL = 'http://127.0.0.1:5092', WEB = process.env.WEB || 'http://localhost:8092';
const A = 'ama.test@example.com', PW = 'violet-river-42';
let fails = 0; const ok = (c, m, d) => { console.log((c ? 'PASS ' : 'FAIL ') + m + (c || d === undefined ? '' : ' ' + JSON.stringify(d).slice(0, 400))); if (!c) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const login = async () => (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: A, password: PW }) })).json();
const me = async (tok) => (await fetch(LOCAL + '/api/auth/me', { headers: { Authorization: 'Bearer ' + tok } })).status;
let b;
async function open(j, o) {
  o = o || {}; const ls = Object.assign({ ah94_tour_done: '1', mc_orient_v2: '1', mc_whatsnew_8_7: '1' }, o.ls || {});
  if (j) { ls.mc_auth_token = j.token; ls.mc_user = JSON.stringify(j.user); ls['mc_tour4_' + j.user.id] = '1'; }
  const ctx = await b.newContext({ viewport: { width: o.w || 412, height: o.h || 915 } });
  await ctx.route(API + '/**', async (r) => { const q = r.request(); try { const resp = await r.fetch({ url: q.url().replace(API, LOCAL) }); await r.fulfill({ response: resp }); } catch (e) { await r.abort(); } });
  await ctx.addInitScript((ls) => { if (!sessionStorage.getItem('s')) { localStorage.clear(); Object.keys(ls).forEach((k) => localStorage.setItem(k, ls[k])); sessionStorage.setItem('s', '1'); } }, ls);
  const page = await ctx.newPage(); page.errors = []; page.on('pageerror', (e) => page.errors.push(String(e)));
  await page.goto(WEB + (o.path || '/')); await sleep(5500);
  await page.evaluate(() => { try { closeWhatsNew(); } catch (e) {} try { schKeyClose(); } catch (e) {} });
  return page;
}
(async () => {
  b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  { // 1. Log out ends the sign-in on the server; nothing of it is kept on the phone
    const j = await login(); ok((await me(j.token)) === 200, 'a fresh sign-in works on the server');
    const page = await open(j);
    await page.evaluate(() => logout()); await sleep(2000);
    ok((await me(j.token)) === 401, 'after Log out the old sign-in no longer works on the server');
    const kept = await page.evaluate(() => Object.keys(localStorage).filter((k) => (localStorage.getItem(k) || '').length > 20 && /\./.test(localStorage.getItem(k) || '') && localStorage.getItem(k).split('.').length === 3));
    ok(!kept.length, 'no sign-in is left on the phone after Log out', kept);
    ok(!page.errors.length, 'log out: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }
  { // 2. Log out with no connection: the login screen at once, and the sign-in ends once the connection is back
    const j = await login(); const page = await open(j);
    await page.context().setOffline(true);
    await page.evaluate(() => { Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => false }); logout(); }); await sleep(800);
    const shown = await page.evaluate(() => { const a = document.getElementById('authScreen'); return !!(a && a.getClientRects().length && getComputedStyle(a).display !== 'none'); });
    const stored = await page.evaluate((t) => Object.keys(localStorage).some((k) => localStorage.getItem(k) === t || (localStorage.getItem(k) || '').indexOf(t) >= 0), j.token);
    ok(shown && !stored, 'offline, Log out shows the login screen at once and keeps the sign-in nowhere on the phone', { shown, stored });
    await page.context().setOffline(false); await page.evaluate(() => { delete navigator.onLine; window.dispatchEvent(new Event('online')); }); await sleep(2000);
    ok((await me(j.token)) === 401, 'once back online, that sign-in ends on the server too');
    await page.context().close();
  }
  { // 3. Sign out of all devices
    const j1 = await login(), j2 = await login(); const page = await open(j1, { ls: { ah95_lang: 'fr' } });
    await page.evaluate(() => openAccountSettings()); await sleep(1500);
    const row = await page.evaluate(() => { const r = document.getElementById('x100AllOut'); return r && r.getClientRects().length ? r.textContent.trim() : ''; });
    ok(/tous les appareils/.test(row), 'Sign out of all devices is in Sign-in and security, in the chosen language', row);
    await page.click('#x100AllOut'); await sleep(900);
    await page.evaluate(() => { const bt = [...document.querySelectorAll('button')].filter((x) => x.getClientRects().length).find((x) => /^Se déconnecter$|^Sign out$/.test(x.textContent.trim()) && x.id !== 'x100AllOut'); bt.click(); }); await sleep(3500);
    ok((await me(j1.token)) === 401 && (await me(j2.token)) === 401, 'after Sign out of all devices, every sign-in of the account has ended', [await me(j1.token), await me(j2.token)]);
    ok(!page.errors.length, 'sign out of all devices: no script errors', page.errors.slice(0, 3)); await page.context().close();
  }
  { // 4. Email me a sign-in code: the same words for every email
    const page = await open(null);
    await page.evaluate(() => { const b = [...document.querySelectorAll('button, [role=button], .auth-choice, a')].find((x) => x.getClientRects().length && /log in|sign in/i.test(x.textContent)); if (b && !document.querySelector('#authEmail:not([hidden])')?.getClientRects().length) b.click(); }); await sleep(800);
    for (const email of [A, 'nobody.here@example.com']) {
      await page.evaluate(() => { try { document.querySelectorAll('#v79Code .modal-close, #v79Code [aria-label^=Close], #v79Code [aria-label^=Back]').forEach((x) => x.click()); } catch (e) {} }); await sleep(400);
      await page.fill('#authEmail', email); await page.click('#x90CodeLink'); await sleep(2500);
      const lead = await page.evaluate(() => (document.getElementById('v79CodeLead') || {}).textContent || '');
      ok(/If .+ has an account, a 6-digit code is on its way/.test(lead) && lead.indexOf(email.slice(0, 2)) >= 0 && lead.indexOf('@example.com') >= 0,   // the server gives the email partly hidden
        'the code screen says the same for ' + (email === A ? 'an email with an account' : 'an email without one'), lead);
    }
    await page.context().close();
  }
  { // 5. A reset link: the token is taken out of the address at once
    const page = await open(null, { path: '/#reset_token=abc123' });
    const r = await page.evaluate(() => ({ shown: getComputedStyle(document.getElementById('resetPasswordScreen')).display !== 'none', url: location.href }));
    ok(r.shown && r.url.indexOf('reset_token') < 0, 'a reset link opens the new password page with no token left in the address', r);
    await page.context().close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
