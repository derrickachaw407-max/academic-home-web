// Words stay short. Run: node tests/words/run.js   (no packages needed; tests/check.js runs it too)
// Someone using the app should know a screen from its labels and layout. This fails when a long explanation comes back:
//   1. every text on the screens is in the translation list, and one longer than LIMIT words has to be in words.json
//   2. the long explanations that were taken out or shortened (words.json, "gone") are in no file any more
//   3. a new sentence longer than LIMIT words in the app's own files fails, translated or not
// Errors, prices, delete warnings, privacy and legal lines may be longer: they are listed by hand, with the reason, in words.json.
// Never add a text to words.json only to make this pass: shorten it, or show the thing instead of describing it.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..', '..'), LIMIT = 12;
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const files = fs.readdirSync(ROOT).filter((f) => /^(index\.html|survey\.html|app-[^/]*\.js|p-[^/]*\.js)$/.test(f) && !/^p-(x95w|x95l|rzcw|legal|r11[a-z]{2}|word-)/.test(f));
const list = JSON.parse(read('tests/words/words.json'));
const plain = (s) => s.replace(/\\u2019|’/g, "'").replace(/\\u201[cd]|[“”]/g, '"').replace(/\\'/g, "'").replace(/\\"/g, '"').replace(/&amp;/g, '&').replace(/\\n|\s+/g, ' ').trim();
const count = (s) => (s.match(/[A-Za-z0-9'{}₵]+/g) || []).length;
const mark = (s) => crypto.createHash('sha256').update(plain(s).toLowerCase()).digest('hex').slice(0, 12);
// sentences a person reads: the strings of the scripts (without their tags) and the text of the pages
function sentences(f) {
  let t = read(f), parts = [];
  if (/\.html$/.test(f)) parts = [t.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style)\b[\s\S]*?<\/\1>/g, '')];
  else {
    t = t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/[^\n]*/gm, '');
    for (const m of t.matchAll(/"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)) parts.push(m[1] ?? m[2] ?? m[3]);
  }
  return parts.flatMap((p) => p.split(/<[^>]*>/)).map(plain).filter((s) => count(s) > LIMIT && /[a-z] [a-z]/.test(s) && !/[{};=]|function|=>|px\b|\\[dsb]/.test(s.replace(/\{\w\}/g, '')));
}
function run(say) {
  let bad = 0; const fail = (m) => { bad++; say('FAIL ' + m); }, allowed = new Set(Object.values(list.allowed).flat().map(plain)), old = new Set(list.older);
  const wf = fs.readdirSync(ROOT).find((f) => /^p-x95w-fr\./.test(f)), w = read(wf), map = JSON.parse(w.slice(w.indexOf('={"') + 1, w.lastIndexOf('}') + 1));
  // the Word editor's own list, in its English
  const wd = fs.readdirSync(ROOT).find((f) => /^p-word-fr\./.test(f)); if (wd) { const t = read(wd); Object.keys(JSON.parse(t.slice(t.indexOf('={"') + 1, t.lastIndexOf('}') + 1))).forEach((k) => { if (!old.has(mark(k))) map[k] = 1; }); }
  const long = Object.keys(map).filter((k) => count(k) > LIMIT && !allowed.has(plain(k)));
  long.forEach((k) => fail('long text on a screen (' + count(k) + ' words): ' + k)); if (!long.length) say('PASS no text on a screen is longer than ' + LIMIT + ' words, apart from the ' + allowed.size + ' listed in words.json');
  const all = files.map((f) => [f, plain(read(f))]); const back = list.gone.filter((g) => all.some(([, t]) => t.includes(plain(g))));
  back.forEach((g) => fail('an explanation that was taken out is back: ' + g)); if (!back.length) say('PASS none of the ' + list.gone.length + ' explanations taken out or shortened is back');
  const fresh = []; files.forEach((f) => sentences(f).forEach((s) => { if (!allowed.has(s) && !old.has(mark(s))) fresh.push(f + ': ' + s.slice(0, 200)); }));
  fresh.forEach((s) => fail('a new long sentence in ' + s)); if (!fresh.length) say('PASS no new sentence longer than ' + LIMIT + ' words in the app’s files');
  return bad;
}
module.exports = { run, sentences, count, plain, mark, files, LIMIT };
if (require.main === module) { const bad = run(console.log); console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); }
