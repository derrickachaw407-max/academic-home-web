// The version a person reads once the app has run, not only the one written in the page.
// Run: node tests/research11/version.test.js   (needs jsdom, see boot.js)
const { boot } = require('./boot'), fs = require('fs'), path = require('path');
const shipped = /'ah-shell-(\d+\.\d+)/.exec(fs.readFileSync(path.resolve(__dirname, '../../sw.js'), 'utf8'))[1];
(async () => {
  const a = await boot({ answer: (p) => p.includes('/auth/') ? { user: { id: 7, name: 'Ama', email: 'a@example.com', plan: 'year' } } : {} });
  await a.sleep(1500); try { a.js('d70Open()'); } catch (e) {} await a.sleep(500);
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const said = ['appVersionLabel', 'd70Foot'].map((id) => a.d.getElementById(id)).filter(Boolean).map((e) => e.id + ' says ' + e.textContent.trim());
  ok(said.length >= 1 && said.every((s) => s.endsWith('Academic-Home ' + shipped)), 'the menu says Academic-Home ' + shipped + ' once the app has run (' + said.join('; ') + ')');
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.log('FAIL crash', e.stack); process.exit(1); });
