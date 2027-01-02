// Every language, read as text only (no browser): is each line of the app's words translated in all six languages?
//   1. Each language's list has every line the other lists have, no empty line, the same {placeholders}, and no line left in English.
//   2. Every line in the page's own words (text, labels, hints and titles in index.html) has a translation in all six.
// Env: DIR (the app's folder, default this copy), OLD (another copy to compare with: lines only the new one lacks count as faults).
const fs = require('fs'), path = require('path'), vm = require('vm');
const LANGS = ['es', 'fr', 'pt', 'ar', 'zh', 'hi'];
function lists(dir) {
  // the app's word lists: p-x95w (the whole app) and p-r11 (the research pages), one file per language
  const out = {}, names = fs.readdirSync(dir);
  for (const g of LANGS) {
    const files = names.filter((n) => new RegExp('^p-(x95w-' + g + '|r11' + g + ')\\.[0-9a-f]+\\.js$').test(n));
    if (!files.length) { out[g] = null; continue; }
    const w = {}; w.window = w;
    for (const f of files) vm.runInNewContext(fs.readFileSync(path.join(dir, f), 'utf8'), w, { timeout: 5000 });
    out[g] = Object.assign({}, (w.AH95W || {})[g] || {}, (w.R11W || {})[g] || {});
  }
  return out;
}
function pageLines(dir) {
  const h = fs.readFileSync(path.join(dir, 'index.html'), 'utf8').replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<svg[\s\S]*?<\/svg>/gi, '').replace(/<!--[\s\S]*?-->/g, '');
  const dec = (s) => s.replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n)).replace(/\s+/g, ' ').trim();
  const set = new Set();
  h.replace(/>([^<>]+)</g, (m, t) => { t = dec(t); if (/[A-Za-z]{2}/.test(t)) set.add(t); return m; });
  h.replace(/\s(?:aria-label|placeholder|title|alt|data-tip)="([^"]+)"/g, (m, t) => { t = dec(t); if (/[A-Za-z]{2}/.test(t)) set.add(t); return m; });
  return set;
}
const KEEP = /^(Academic-Home [0-9.]+|Ramz|Academic-Home|Word|Excel|PDF|PowerPoint|APA|MLA|Harvard|Chicago|IEEE|Vancouver|OK|AM|PM|Email|Google|Apple|Paystack|SPSS|Stata|R|CSV|DOI|ISBN|ORCID|[A-Z]{1,5}|[\d.,:%₵$ -]+)$/;
const SAME = JSON.parse(fs.readFileSync(path.join(__dirname, 'same.json'), 'utf8'));   // lines the same in a language on purpose: names, cognates, examples of English spelling
function check(dir) {
  const L = lists(dir), faults = [], keys = new Set();
  for (const g of LANGS) { if (!L[g]) faults.push(g + ': no list'); else Object.keys(L[g]).forEach((k) => keys.add(k)); }
  const ph = (s) => [...new Set(s.match(/\{[a-z0-9_]+\}/gi) || [])].sort().join(',');
  for (const g of LANGS) if (L[g]) for (const k of keys) {
    const v = L[g][k];
    if (v === undefined) { faults.push(g + ' missing: ' + k); continue; }
    if (!String(v).trim()) faults.push(g + ' empty: ' + k);
    else if (ph(k) !== ph(v)) faults.push(g + ' placeholders differ: ' + k);
    else if (v === k && /[a-z]{3}/.test(k) && !KEEP.test(k) && !(SAME[g] || []).includes(k) && !(SAME.all || []).includes(k)) faults.push(g + ' still English: ' + k);
    else if (/^(ar|zh|hi)$/.test(g)) {
      // English words left inside a line: a Latin word of 4 or more letters, written in lower case in the English line too (names keep their capital)
      const lower = new Set((k.match(/\b[a-z]{4,}\b/g) || []));
      const left = (String(v).replace(/\{[^}]*\}|https?:\/\/\S+|\S+\.(com|app|pdf|pptx|xlsx|csv|docx)\b/g, '').match(/\b[a-z]{4,}\b/g) || []).filter((x) => lower.has(x));
      if (left.length >= 2 || (left.length && left.length === (k.match(/\b[a-z]{4,}\b/g) || []).length)) if (!(SAME[g] || []).includes(k) && !(SAME.all || []).includes(k)) faults.push(g + ' English words inside: ' + k + ' (' + left.slice(0, 4).join(', ') + ')');
    }
  }
  const page = pageLines(dir), notIn = [];
  for (const t of page) if (!keys.has(t) && !KEEP.test(t)) notIn.push(t);
  return { faults, notIn, keys: keys.size, page: page.size };
}
const NEW = process.env.DIR || path.resolve(__dirname, '../..'), OLD = process.env.OLD;
const a = check(NEW);
console.log('lines in the lists: ' + a.keys + ', lines in the page: ' + a.page);
let bad = a.faults.slice();
if (OLD) {
  const b = check(OLD), was = new Set(b.notIn), wasF = new Set(b.faults);
  const newNot = a.notIn.filter((t) => !was.has(t));
  bad = a.faults.filter((f) => !wasF.has(f));
  console.log('page lines with no translation: ' + a.notIn.length + ' here, ' + b.notIn.length + ' in the other copy; new here: ' + newNot.length);
  newNot.forEach((t) => bad.push('page line with no translation (new): ' + t));
  console.log('list faults: ' + a.faults.length + ' here, ' + b.faults.length + ' in the other copy');
} else console.log('page lines with no translation: ' + a.notIn.length);
(process.env.ALL ? bad : bad.slice(0, 80)).forEach((f) => console.log('FAIL ' + f));
console.log(bad.length ? 'FAULTS ' + bad.length : 'ALL PASS');
process.exit(bad.length ? 1 : 0);
