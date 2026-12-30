const { chromium } = require('playwright'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); await p.goto('http://127.0.0.1:8087/'); await sleep(5000);
  console.log(await p.evaluate(() => JSON.stringify({ html: [...document.documentElement.attributes].map((a) => a.name + '=' + a.value.slice(0, 40)), body: document.body.className, vis: [...document.querySelectorAll('body > *')].filter((e) => e.getClientRects().length && getComputedStyle(e).display !== 'none').map((e) => e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 40)) })));
  await b.close(); })();
