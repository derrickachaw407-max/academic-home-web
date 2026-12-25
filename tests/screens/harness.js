// Drives the app in a real browser against the test copy of the server (made-up accounts; no real email, payment or Ramz calls).
// The test copy is tests/local_server.py in the server repository. Set CHROME to a Chrome or Chromium executable.
const { chromium } = require('playwright');
const API = 'https://masterconvertbackend.onrender.com';
const LOCAL = 'http://127.0.0.1:5092';
const WEB = process.env.WEB || 'http://localhost:8092';
async function token(email) {
  const r = await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: email || 'ama.test@example.com', password: 'violet-river-42' }) });
  const j = await r.json(); if (!j.token) throw new Error('login ' + JSON.stringify(j)); return j;
}
async function open(opts) {
  opts = opts || {};
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--disable-web-security', '--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 390, height: 844 }, deviceScaleFactor: 1, colorScheme: opts.scheme || 'dark', serviceWorkers: 'block', locale: opts.locale || 'en-US' });
  await ctx.route(API + '/**', async (route) => {
    const u = route.request().url().replace(API, LOCAL);
    try {
      const resp = await route.fetch({ url: u });
      await route.fulfill({ response: resp });
    } catch (e) { await route.abort(); }
  });
  // a person who has seen this version's What's new (since 11.5.4 it shows once after the tour, as it should);
  // opts.whatsNew leaves it unseen
  if (!opts.whatsNew) opts.ls = Object.assign({ mc_whatsnew_8_7: '1' }, opts.ls || {});
  const errors = [];
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  if (opts.signedIn !== false) {
    const j = await token(opts.email);
    await page.addInitScript(([t, u, ls]) => { try { localStorage.setItem('mc_auth_token', t); localStorage.setItem('mc_user', JSON.stringify(u)); Object.keys(ls || {}).forEach(k => localStorage.setItem(k, ls[k])); } catch (e) {} }, [j.token, j.user, opts.ls || {}]);
  } else if (opts.ls) {
    await page.addInitScript((ls) => { Object.keys(ls).forEach(k => localStorage.setItem(k, ls[k])); }, opts.ls);
  }
  await page.goto(WEB + (opts.path || '/'), { waitUntil: 'load' });
  await page.waitForTimeout(opts.wait || 2500);
  return { browser, ctx, page, errors };
}
module.exports = { open, token };
