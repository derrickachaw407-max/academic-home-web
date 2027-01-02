// 12.1.2: read as text from the built files. Run: node tests/ramz/repairs-12-1-2.js
// 1. Ramz's top row with big letters on phones that grow the letters by zoom: the row's narrow state follows the width the letters
//    really leave, and the name and its mode fit by measuring the words as drawn (Version 3), so none of it hangs on the screen width alone.
// 2. Right to left, the fade on the slides and quiz box sits at the left, the end of the words.
// 3. The exam's and the flashcards' count line has all six other languages.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..');
const css = fs.readdirSync(root).filter(f => /^p-rzc\.[0-9a-f]{10}\.css$/.test(f)).map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n');
const js = fs.readdirSync(root).filter(f => /^p-rzc\.[0-9a-f]{10}\.js$/.test(f)).map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n');
let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
const fn = (name) => { const i = js.indexOf('  function ' + name + '() {'); if (i < 0) return ''; const j = js.indexOf('\n  }\n', i); return js.slice(i, j); };
const widths = fn('widths'), name = fn('name');
ok(/\(H\.clientWidth \|\| innerWidth\) \/ zoom\(\)/.test(widths) && /rz-mid/.test(widths) && /rz-slim/.test(widths), 'the row\'s narrow state follows the width left after the letter size (zoom counted)');
ok(/widths\(\)[\s\S]{0,40}name\(\)|name\(\);/.test(widths), 'the name is fitted again whenever the width changes');
ok(/createRange\(\)/.test(name) && /getBoundingClientRect\(\)/.test(name), 'the name is measured by its words as drawn');
ok(/rz3-two/.test(name) && /rz3-tight/.test(name) && /rz3-wrap/.test(name), 'too long: under the name, then smaller, then a second line, never cut');
ok(/function zoom\(\) \{ try \{ return _x76Zoom\(\) \|\| 1;/.test(js), 'the zoom is the app\'s own letter size zoom');
ok(/html\[dir=rtl\][^{]*#summarizeInput:not\(:focus\)[^{]*#quizInput:not\(:focus\)\s*\{[^}]*linear-gradient\(to left/.test(css), 'right to left, the box fade sits at the left');
const lineOf = k => (js.split('\n').find(x => x.includes(k)) || '');
for (const l of ['es', 'fr', 'pt', 'ar', 'zh', 'hi']) ok(lineOf('answered$/').includes(' ' + l + ': "') && lineOf('of (\\d+)$/').includes(' ' + l + ': "'), 'count lines in ' + l);
console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0);
