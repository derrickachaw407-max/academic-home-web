// Static checks for the built app. Run: node tests/check.js  (no packages needed)
// Each check prints PASS or FAIL. Never weaken or delete a check to make it pass: fix the app.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; };

const index = read('index.html');
const sw = read('sw.js');

// 1. Every file the page loads is in the repository.
const appJs = (index.match(/src="\/?(app-[^"]+\.js)"/) || [])[1] || '';
const parts = appJs ? [...read(appJs).matchAll(/["'\/](p-[a-z]+\.[0-9a-f]{10}\.(?:js|css))["']/g)].map((m) => m[1]) : [];
const loaded = [...new Set([...index.matchAll(/(?:src|href)="\/?((?:app|p|lk|pl)-[^"]+\.(?:js|css))"/g)].map((m) => m[1]).concat(parts))];
ok(loaded.length > 10, 'index.html loads its script and style files (' + loaded.length + ')');
loaded.forEach((f) => ok(fs.existsSync(path.join(ROOT, f)), 'file exists: ' + f));

// 2. The offline copy (sw.js) keeps every file the page loads, once, under a new VERSION.
const list = (name) => { const m = sw.match(new RegExp('(?:const|var|let)\\s+' + name + '\\s*=\\s*\\[([\\s\\S]*?)\\]')); return m ? [...m[1].matchAll(/['"]\/?([^'"]+)['"]/g)].map((x) => x[1]) : null; };
const shell = list('SHELL'), files = list('FILES');
ok(Array.isArray(shell) || Array.isArray(files), 'sw.js has a SHELL or FILES list');
const saved = new Set([].concat(shell || [], files || []));
loaded.filter((f) => /^(app|p)-/.test(f)).forEach((f) => ok(saved.has(f), 'sw.js keeps ' + f));
[['SHELL', shell], ['FILES', files]].forEach(([n, l]) => { if (l) ok(new Set(l).size === l.length, 'no file twice in sw.js ' + n); });
const ver = (sw.match(/VERSION\s*=\s*['"]([^'"]+)['"]/) || [])[1] || '';
ok(/^ah-shell-\d/.test(ver), 'sw.js has a VERSION (' + ver + '); change it in every build so phones fetch the new files');

// 3. Every onclick in the page and its scripts calls a function that exists.
const code = loaded.filter((f) => /\.js$/.test(f)).map(read).join('\n') + index;
const defined = new Set([...code.matchAll(/function\s+([A-Za-z_$][\w$]*)\s*\(|window\.([A-Za-z_$][\w$]*)\s*=|(?:^|[;,{}\s])([A-Za-z_$][\w$]*)\s*=\s*(?:async\s+)?function\b/g)].map((m) => m[1] || m[2] || m[3]));
const builtin = new Set(['if', 'event', 'this', 'return', 'document', 'window', 'location', 'history', 'setTimeout', 'alert', 'confirm', 'void', 'typeof', 'navigator', 'localStorage']);
const called = new Set();
[...code.matchAll(/onclick=\\?["']([^"'\\]+)/g)].forEach((m) => {
  [...m[1].matchAll(/(?:^|[;\s(!&|?:])([A-Za-z_$][\w$]*)\s*\(/g)].forEach((c) => { if (!builtin.has(c[1])) called.add(c[1]); });
});
const missing = [...called].filter((f) => !defined.has(f) && !/^(String|Number|JSON|Math|Date|Object|Array|encodeURIComponent|parseInt)$/.test(f));
ok(called.size > 100, 'found the buttons\' click actions (' + called.size + ')');
ok(missing.length === 0, 'every click action exists' + (missing.length ? ': missing ' + missing.join(', ') : ''));

// 4b. The live site's security header (vercel.json, Content-Security-Policy) refuses code made out of words: new Function, eval, and
// setTimeout with words. 11.6 used one in its check for old browsers, and the app opened as "This browser is too old" everywhere.
const csp = ((JSON.parse(read('vercel.json')).headers || []).flatMap((h) => h.headers).find((h) => h.key === 'Content-Security-Policy') || {}).value || '';
if (!/unsafe-eval/.test(csp)) ['index.html', 'survey.html'].concat(fs.readdirSync(ROOT).filter((f) => /^(app|p)-.*\.js$/.test(f))).forEach((f) => { const t = read(f).replace(/\/\*[\s\S]*?\*\//g, ''), bad = t.match(/new\s+Function\s*\(|[^\w.$]eval\s*\(|set(?:Timeout|Interval)\s*\(\s*["'`]/); if (bad) ok(false, f + ' uses code the live site refuses: ' + bad[0]); });
ok(true, 'nothing in the app is code the live site refuses');

// 5. The version the app shows (menu, What's new) is the version that ships (sw.js VERSION).
const shipped = (ver.match(/^ah-shell-(\d+\.\d+)/) || [])[1] || '';
const shown = (index.match(/id="appVersionLabel">Academic-Home (\d+\.\d+)/) || [])[1] || '';
const wn = (index.match(/What’s new in (\d+\.\d+)/) || [])[1] || '';
ok(shown === shipped, 'the menu shows the version that ships (' + shown + ' vs ' + shipped + ')');
ok(wn === shipped, 'What’s new is about the version that ships (' + wn + ' vs ' + shipped + ')');
// A script writes the version over the page's own once the app runs (the menu's foot, the side menu, the help email).
fs.readdirSync(ROOT).filter((f) => /^p-[a-z0-9]+\.[0-9a-f]{10}\.js$/.test(f) && index.includes(f)).forEach((f) => {
  const m = /\bvar VER = "(\d+\.\d+)"/.exec(fs.readFileSync(path.join(ROOT, f), 'utf8'));
  if (m) ok(m[1] === shipped, f + ' writes the version that ships (' + m[1] + ' vs ' + shipped + ')');
});

// 4. No test page or plain handout text is shipped.
ok(!fs.readdirSync(ROOT).some((f) => /-demo\.html$/.test(f)), 'no check page (*-demo.html) left in the site');
ok(!fs.readdirSync(ROOT).some((f) => /handout.*\.md$/i.test(f)), 'no handout text in the site');

// The live site's security header (vercel.json) refuses eval and new Function unless it allows 'unsafe-eval':
// code that needs them throws on the live site only (11.6 showed "This browser is too old" to everyone).
{
  const v = JSON.parse(read('vercel.json'));
  const csp = ((v.headers || []).flatMap((g) => g.headers).find((x) => x.key === 'Content-Security-Policy') || {}).value || '';
  if (!/'unsafe-eval'/.test(csp)) {
    const inline = (index.match(/<script(?![^>]*\ssrc=)[^>]*>[\s\S]*?<\/script>/g) || []).join('\n');
    ok(!/\bnew Function\s*\(|\beval\s*\(/.test(inline), "index.html's own scripts use no eval or new Function (the live site refuses them)");
    const ours = fs.readdirSync(ROOT).filter((f) => /^(p-|app-)[^/]*\.js$/.test(f) && !/^p-(pdf|lk|vendor)/.test(f));
    const bad = ours.filter((f) => /[^\w.]new Function\s*\(\s*["'`]/.test(read(f)));
    ok(!bad.length, 'no app file builds code from text with new Function (' + bad.join(', ') + ')');
  }
}

// 5. Words stay short: a long explanation that comes back fails (tests/words).
fails += require('./words/run.js').run(console.log);

console.log(fails ? fails + ' FAILED' : 'ALL PASS');
process.exit(fails ? 1 : 0);
