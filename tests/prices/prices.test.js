// Run: node tests/prices/prices.test.js   (no packages needed)
// Prices come only from the server. The app holds no price, pass points or Free numbers of its own, so a person never
// sees one price and pays another. Checks: (1) no built-in numbers in the app, (2) the price reader (PR12) takes only a
// usable list, (3) the Scholar page's words hold no amount before the server's list arrives.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const index = read('index.html');
const appJs = (index.match(/src="\/?(app-8\.7\.[0-9a-f]{10}\.js)"/) || [])[1];
const app = read(appJs);

// 1. no numbers of the app's own for a price, a pass's points, or the Free plan
[[/\[160,30,/, 'Month GH₵160'], [/\[480,182,/, 'Half year GH₵480'], [/\[1200,365,/, 'Year GH₵1,200'], [/\[(?:20,1|60,7|480,120|40,0),/, 'old passes'],
 [/PAYSTACK_DEFAULT_GHS=\{monthly:100/, 'old pay amounts'], [/PAYSTACK_DEFAULT_GHS,\{[^}]*\d/, 'pay amounts added later'],
 [/SCH_RESEARCH_DEFAULT=\{month:\d/, 'research points'], [/SCH_RESEARCH_DEFAULT,\{month:\d/, 'research points added later'], [/SCH_RESEARCH_DEFAULT\.month=\d/, 'research points set later'],
 [/\|\|300,points:|ghs:300\b/, 'a full research at GH₵300'], [/ghs:\s*325\b/, 'a full research at GH₵325'],
 [/free_points\|\|5\)/, 'Free points 5'], [/free_research\|\|2\)/, 'Free research 2']
].forEach(([re, what]) => ok(!re.test(app), 'no built-in number in the app: ' + what));

// 2. the reader: only a usable list counts; a signed-in record from the server fills in
const a = app.indexOf('var PR12 = (function'), b = a < 0 ? -1 : app.indexOf('})();', a);
ok(a >= 0 && b > a, 'the price reader is in the app');
if (a >= 0 && b > a) {
  const box = { paystackCfg: null, console };
  vm.createContext(box); vm.runInContext(app.slice(a, b + 5) + ';this.PR12=PR12;', box);
  const P = box.PR12;
  const live = { enabled: true, plans: { month: { amount_ghs: 75.6, days: 30, points: 24, research_points: 0 }, half: { amount_ghs: 226.8, days: 182, points: 73, research_points: 73 }, year: { amount_ghs: 450, days: 365, points: 146, research_points: 100 } }, packs: { research: { amount_ghs: 325, points: 105, research_points: 105 } } };
  ok(P.plan('month') === null && P.pack() === null && !P.all(), 'with no list, no price at all');
  box.paystackCfg = {}; ok(!P.good(box.paystackCfg) && P.plan('half') === null, 'an empty reply counts as no list');
  box.paystackCfg = { plans: { month: { amount_ghs: 'x', days: 30, points: 24 }, half: { days: 182, points: 73 }, year: { amount_ghs: 0, days: 365, points: 146 } } };
  ok(!P.good(box.paystackCfg) && !P.plan('month') && !P.plan('half') && !P.plan('year'), 'a broken list counts as no list (no amount, nought, not a number)');
  box.paystackCfg = { plans: { month: live.plans.month, half: { days: 182, points: 73 } } };
  ok(P.good(box.paystackCfg) && P.plan('month').amount_ghs === 75.6 && P.plan('half') === null && !P.all(), 'half a list: the good plan shows, the broken one stays unknown');
  box.paystackCfg = live; ok(P.plan('half').amount_ghs === 226.8 && P.plan('year').points === 146 && P.pack().amount_ghs === 325 && P.all(), 'the live list gives the live prices');
  box.paystackCfg = null; P.note({ user: { plans: live.plans, packs: live.packs } });
  ok(P.plan('year').amount_ghs === 450 && P.pack().points === 105, 'with no list, the signed-in record from the server fills in');
  box.paystackCfg = { plans: { month: { amount_ghs: 80, days: 30, points: 25 }, half: live.plans.half, year: live.plans.year } };
  ok(P.plan('month').amount_ghs === 80, 'the price list comes before the record when both are there');
}

// 3. the Scholar page's own words hold no amount or pass points before the server's list arrives
const page = (index.match(/<section[^>]*id="screen-pricing"[\s\S]*?<\/section>/) || [''])[0];
ok(page.length > 500, 'the Scholar page is in index.html');
const bare = page.replace(/<details>\s*<summary>Is there a limit in a day\?<\/summary>[\s\S]*?<\/details>/, '');
ok(!/GH₵\s?\d/.test(bare), 'no cedi amount written in the Scholar page');
ok(!/\b(?:\d+) of the \d+ points\b|\b\d+ points and one free\b|Half year: \d+ points/.test(bare), 'no pass or Free points written in the Scholar page');

// 4. the new words are in all six languages
['Getting the prices…', 'The prices couldn’t be loaded. Check your connection and try again.'].forEach((k) => {
  ['es', 'fr', 'pt', 'ar', 'zh', 'hi'].forEach((g) => {
    const f = fs.readdirSync(ROOT).find((n) => new RegExp('^p-x95w-' + g + '\\.[0-9a-f]{10}\\.js$').test(n));
    const w = {}; w.window = w; vm.runInNewContext(read(f), w);
    const v = w.AH95W && w.AH95W[g] && w.AH95W[g][k]; ok(!!v && v !== k, g + ' has "' + k + '"');
  });
});
console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
