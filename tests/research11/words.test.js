// The words of p-r11.js in the six languages. Run: node tests/research11/words.test.js  (no packages needed)
// Never weaken or delete a check to make it pass: translate the words.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '../..');
let fails = 0;
const ok = (c, m, more) => { console.log((c ? 'PASS ' : 'FAIL ') + m + (c || !more ? '' : ': ' + String(more).slice(0, 400))); if (!c) fails++; };
const files = fs.readdirSync(ROOT), one = (re) => files.filter((f) => re.test(f));
const main = one(/^p-r11\.[0-9a-f]{10}\.js$/);
ok(main.length === 1, 'one p-r11.js in the app');
const src = fs.readFileSync(path.join(ROOT, main[0]), 'utf8'), sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const LANGS = ['es', 'fr', 'pt', 'ar', 'zh', 'hi'], W = {};
LANGS.forEach((l) => {
  const f = one(new RegExp('^p-r11' + l + '\\.[0-9a-f]{10}\\.js$'));
  ok(f.length === 1 && src.includes(f[0]) && sw.includes('/' + f[0]), l + ': its words are one file, named in p-r11.js and kept offline by sw.js', f);
  const box = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(ROOT, f[0]), 'utf8'), box); W[l] = box.window.R11W;
});
const keys = Object.keys(W.es.es), slots = (s) => [...new Set(s.match(/\{\w+\}/g) || [])].sort().join();
ok(keys.length > 900, keys.length + ' phrases');
LANGS.forEach((l) => {
  const d = W[l][l];
  ok(keys.every((k) => typeof d[k] === 'string' && d[k].trim()) && Object.keys(d).length === keys.length, l + ' has every phrase', keys.find((k) => !d[k]));
  ok(keys.every((k) => slots(k) === slots(d[k])), l + ' keeps every blank to be filled in', keys.find((k) => slots(k) !== slots(d[k])));
  const same = keys.filter((k) => d[k] === k && /[a-z]{4}/.test(k));
  ok(same.length <= 25, l + ' is translated, not copied (' + same.length + ' phrases are the same word in both)', same.join(' | '));
  ok(keys.every((k) => !/—/.test(d[k])), l + ' has no long dashes');
  if (l === 'ar' || l === 'zh' || l === 'hi') { const re = { ar: /[؀-ۿ]/, zh: /[一-鿿]/, hi: /[ऀ-ॿ]/ }[l], bare = keys.filter((k) => /[A-Za-z]{4}/.test(k) && !re.test(d[k])); ok(bare.length <= 8, l + ' is written in its own letters', bare.join(' | ')); }
  ok(!/\b(?:IA|AI)\b|人工智能|الذكاء الاصطناعي|कृत्रिम बुद्धि/.test(keys.map((k) => d[k]).join('\n')), l + ' never names AI');
});
// every phrase written in p-r11.js itself can be said in every language
const said = new Set(); let m; const re = /\b[TH]\("((?:[^"\\]|\\.)+)"/g;
while ((m = re.exec(src))) said.add(JSON.parse('"' + m[1] + '"'));
const missing = [...said].filter((k) => !W.es.es[k]);
ok(said.size > 60 && !missing.length, 'every phrase of p-r11.js is in the lists (' + said.size + ')', missing.join(' | '));
// and so can what the page itself says about 11 (What's new), while a later version's What's new has not replaced it
const page = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), news = [...page.matchAll(/data-r11-say="([^"]+)">([^<]*)</g)];
ok((news.length === 0 || news.length >= 11) && news.every((n) => n[1] === n[2] && W.es.es[n[1]]), 'What’s new in 11.0 is in the lists (' + news.length + ' phrases)', (news.find((n) => n[1] !== n[2] || !W.es.es[n[1]]) || [])[1]);
console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
