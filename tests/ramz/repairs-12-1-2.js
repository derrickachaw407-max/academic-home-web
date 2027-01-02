// 12.1.2: read as text from the built files. Run: node tests/ramz/repairs-12-1-2.js
// 1. Every narrow-screen rule of Ramz's top row (max-width 359 and 299) also exists for a page that grows its letters by zoom,
//    where the style rules still see the full screen width and the name ran under the buttons beside it.
// 2. Right to left, the fade on the slides and quiz box sits at the left, the end of the words.
// 3. The exam's and the flashcards' count line has all six other languages.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..');
const css = fs.readdirSync(root).filter(f => /^p-rzc\.[0-9a-f]{10}\.css$/.test(f)).map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n');
const js = fs.readdirSync(root).filter(f => /^p-rzc\.[0-9a-f]{10}\.js$/.test(f)).map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n');
let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
function blocks(w) {
  const out = []; const re = new RegExp('@media \\(max-width: ' + w + 'px\\) \\{', 'g'); let m;
  while ((m = re.exec(css))) { let d = 1, i = re.lastIndex; while (d && i < css.length) { if (css[i] === '{') d++; else if (css[i] === '}') d--; i++; } out.push(css.slice(re.lastIndex, i - 1)); }
  return out.join('\n');
}
for (const w of [359, 299]) {
  const rules = (blocks(w).match(/[^{}]*rz77[^{}]*\{[^}]*\}/g) || []).map(r => r.trim());
  ok(rules.length > 0, 'the ' + w + ' rules of the top row were found (' + rules.length + ')');
  for (const r of rules) {
    const sel = r.slice(0, r.indexOf('{')).trim(), body = r.slice(r.indexOf('{'));
    const twin = sel.replace(/^html\./, 'html.r12-n' + w + '.');
    ok(css.includes(twin + ' ' + body.trim()) || css.includes(twin + ' ' + body), 'zoom twin of: ' + sel.slice(0, 90));
  }
}
ok(/html\[dir=rtl\][^{]*#summarizeInput:not\(:focus\)[^{]*#quizInput:not\(:focus\)\s*\{[^}]*linear-gradient\(to left/.test(css), 'right to left, the box fade sits at the left');
const lineOf = k => (js.split('\n').find(x => x.includes(k)) || '');
for (const l of ['es', 'fr', 'pt', 'ar', 'zh', 'hi']) ok(lineOf('answered$/').includes(' ' + l + ': "') && lineOf('of (\\d+)$/').includes(' ' + l + ': "'), 'count lines in ' + l);
console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0);
