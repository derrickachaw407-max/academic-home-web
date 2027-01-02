// The version a phone gets is the version it shows. Run: node tests/version/version.test.js   (no packages needed)
// 1. sw.js names the version and its build: VERSION = 'ah-shell-<version>-<build>'
// 2. the page carries the same build (meta ah-build): the update bar compares the two, so a build that differs shows the bar for ever
// 3. the end of Your account says that version, and no script writes another version over it (the menu's foot, the side menu, the help email)
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('PASS ' + m); else { bad++; console.log('FAIL ' + m); } };
const sw = read('sw.js'), index = read('index.html');
const m = /const VERSION = 'ah-shell-(\d+\.\d+(?:\.\d+)?)-([0-9a-f]{10})'/.exec(sw) || [];
const ver = m[1] || '', build = m[2] || '';
ok(!!ver && !!build, 'sw.js names the version and its build (' + ver + ', ' + build + ')');
const meta = (/<meta name="ah-build" content="([0-9a-f]+)">/.exec(index) || [])[1] || '';
ok(meta === build, 'the page carries the build sw.js names (' + meta + ' vs ' + build + '), so the update bar shows only for a new version');
const label = (/id="appVersionLabel">Academic-Home ([^<]+)</.exec(index) || [])[1] || '';
ok(label === ver, 'the end of Your account says ' + ver + ' (' + label + ')');
fs.readdirSync(ROOT).filter((f) => /^(app|p)-[\w.-]+\.js$/.test(f) && index.includes(f)).forEach((f) => {
  const v = /\bvar VER = "([^"]+)"/.exec(read(f)); if (v) ok(v[1] === ver, f + ' writes the version that ships (' + v[1] + ' vs ' + ver + ')');
});
console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0);
