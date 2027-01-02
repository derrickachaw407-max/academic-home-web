// Ramz's "go to the newest" button (Version 3): it sits in the row above the message box, in the page's flow, so it never lies
// over the messages, another button or the top bar, and it stays inside the screen at every letter size. Read as text from the built files.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const pick = (re) => fs.readdirSync(ROOT).filter((f) => re.test(f) && index.includes(f));
const [jf] = pick(/^p-rzc\.[0-9a-f]{10}\.js$/), [cf] = pick(/^p-rzc\.[0-9a-f]{10}\.css$/);
ok(!!jf && !!cf, 'the chat files were found (' + jf + ', ' + cf + ')');
const src = fs.readFileSync(path.join(ROOT, jf), 'utf8'), css = fs.readFileSync(path.join(ROOT, cf), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
// 1. the row takes the button in: it is moved into #rz3Row whenever it is somewhere else
ok(/var dn = \$\("rzcDown"\); if \(dn && dn\.parentNode !== row\) row\.appendChild\(dn\);/.test(src), 'the button is held in the row above the message box');
// 2. nothing places it by hand over the messages
const down = src.slice(src.indexOf('  function downBtn() {'), src.indexOf('  // the app\'s older button for the same thing gives way'));
ok(down.length > 100, 'the button\'s own code was found');
ok(!/style\.(left|right|top|bottom|insetInline\w*)\s*=/.test(down), 'its code gives it no place of its own over the messages');
ok(!/place121/.test(src), 'the old floating placement is gone');
// 3. the style keeps it in the row's flow, ahead of every older rule that floated it
const mine = 'html.rzc-stage:not(#z1#z2#z3#z4#z5) body #screen-ai #rzcDown.rzc-down';
const rule = (css.match(/html\.rzc-stage:not\(#z1#z2#z3#z4#z5\) body #screen-ai #rzcDown\.rzc-down \{[^}]*\}/) || [''])[0];
ok(/position: static !important/.test(rule) && /inset: auto !important/.test(rule) && /transform: none !important/.test(rule), 'it stays in the row\'s flow (static, no offsets)');
const every = pick(/^(app|p)-[\w.-]+\.[0-9a-f]{10}\.css$/).map((f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')).join('\n');
const older = [...every.matchAll(/([^{}]*(?:#rzcDown|\.rzc-down)[^{}]*)\{([^}]*position:\s*(?:absolute|fixed)[^}]*)\}/g)].flatMap((m) => m[1].split(',').map((s) => s.trim())).filter((s) => !/::(after|before)/.test(s));
const weight = (s) => { const t = s.replace(/:not\(([^)]*)\)/g, ' $1 '); return [(t.match(/#[\w-]+/g) || []).length, (t.match(/\.[\w-]+|\[[^\]]+\]|:(?!:)[\w-]+/g) || []).length, (t.match(/(^|[\s>+~])[a-z]+/g) || []).length]; };
const beats = (a, b) => { const x = weight(a), y = weight(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return true; };
ok(older.every((s) => beats(mine, s)), 'every older rule that floated it gives way (' + older.length + ')');
// 4. on the smallest screens it gives way to the box, and hidden means hidden
ok(/html\.rzc-stage\.rzc-tiny:not\(#z1#z2#z3#z4#z5\) body #screen-ai #rzcDown\.rzc-down \{ display: none !important; \}/.test(css), 'on the tiniest screens it is not drawn');
ok(/#rzcDown\.rzc-down\[hidden\] \{ display: none !important; \}/.test(css), 'while hidden it takes no room');
// 5. its pressable area reaches 44 high (38 drawn, 3 more above and below)
ok(/height: 38px !important/.test(rule) && /#rzcDown\.rzc-down::after \{ content: ""; position: absolute; inset: -3px 0; \}/.test(css), 'its pressable area is 44 high');
console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
