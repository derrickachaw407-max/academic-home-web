// Ramz's round "go to the newest" button: it never lies over another button or the top bar, it stays inside the
// visible screen at every letter size, and where there is no clear spot (a short screen, the keyboard up) it stays hidden.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..');
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const file = fs.readdirSync(ROOT).find((f) => /^p-rzc\.[0-9a-f]{10}\.js$/.test(f) && index.includes(f));
const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
const a = src.indexOf('  function place121(b, c) {'), b = src.indexOf('  function downBtn() {');
ok(a > 0 && b > a, 'the placing code was found in ' + file);
const place = src.slice(a, b);
ok(/if \(far && place121\(b, c\) === false\) b\.hidden = true;/.test(src), 'the button hides when no clear spot is found');
ok(/if \(far\) downSettle\(\);/.test(src) && /function downSettle\(\)[\s\S]{0,900}ResizeObserver[\s\S]{0,400}visualViewport/.test(src), 'the spot is checked again once the page settles and when sizes change');

const R = (l, t, w, h) => ({ left: l, top: t, width: w, height: h, right: l + w, bottom: t + h });
function el(o) {
  return Object.assign({ style: {}, children: [], getClientRects() { return this.rect && this.rect.width ? [this.rect] : []; },
    getBoundingClientRect() { return this.rect; }, contains(e) { return e === this || this.children.includes(e); }, closest() { return null; },
    querySelectorAll() { return []; } }, o);
}
// one screen: w wide, h tall; top bar of height bar; message box from cTop to h; button 44 drawn at zoom k, 46 above the box
function run(o) {
  const k = o.k || 1, c = el({ rect: R(0, o.cTop, o.w, o.h - o.cTop), offsetWidth: o.w / k, clientTop: 0, clientLeft: 0 });
  // the box is drawn at zoom k; the button sits 46 above it; while it rises into view it is drawn 22 lower, which must not count
  const btn = el({ offsetWidth: 44, offsetHeight: 44, offsetTop: -46, offsetParent: c });
  const drawn = (l) => R(c.rect.left + l * k, o.cTop - 46 * k + (o.rising ? 22 : 0), 44 * k, 44 * k);
  btn.getBoundingClientRect = function () { return drawn(parseFloat(this.style.left) || 0); };
  const topBar = el({ rect: R(0, 0, o.w, o.bar) });
  const others = (o.buttons || []).map((r) => el({ rect: r }));
  const screen = el({ querySelectorAll: (q) => /button/.test(q) ? others.concat([btn]) : [] });
  c.closest = () => screen;
  const list = el({ rect: R(0, o.bar, o.w, o.cTop - o.bar) });
  const bub = (o.words || []).map((q) => el({ rect: q, words: [q] }));
  list.querySelectorAll = () => bub;
  const ctx = { window: {}, innerWidth: o.w, innerHeight: o.h, D: { querySelector: (q) => /ai-top/.test(q) ? topBar : null, createTreeWalker(b) { let done = false; return { nextNode: () => done ? null : (done = true, { textContent: 'words', owner: b }) }; }, createRange() { let n = null; return { selectNodeContents(x) { n = x; }, getClientRects() { return n && n.owner.words ? n.owner.words : []; } }; } },
    $: (id) => id === 'remyChatMessages' ? list : null, rtl: () => !!o.rtl, getComputedStyle: () => ({ visibility: 'visible', top: '-46px' }), NodeFilter: { SHOW_TEXT: 4 } };
  ctx.window.visualViewport = o.kb ? { offsetLeft: 0, offsetTop: 0, width: o.w, height: o.h } : null;
  vm.createContext(ctx); vm.runInContext(place + '\nthis.res = place121(B, C);', Object.assign(ctx, { B: btn, C: c }));
  const r = btn.getBoundingClientRect();
  const clear = !others.some((e) => { const q = e.rect; return q.right > r.left && q.left < r.right && q.bottom > r.top && q.top < r.bottom; }) && r.top >= o.bar;
  return { res: ctx.res, r, clear, inside: r.left >= 0 && r.right <= o.w };
}
// 360 wide, Largest letters (zoom 1.38), plenty of room: shown, inside the screen, clear of the top bar
let t = run({ w: 360, h: 800, bar: 179, cTop: 680, k: 1.38 });
ok(t.res !== false && t.inside && t.clear, '360 wide, Largest letters: shown inside the screen (' + Math.round(t.r.left) + ' to ' + Math.round(t.r.right) + ')');
// 414 wide, normal letters: at the end of the row, as before
t = run({ w: 414, h: 896, bar: 100, cTop: 820 });
ok(t.res !== false && Math.round(t.r.right) === 400, '414 wide: at the end of the row, 14 from the edge (' + Math.round(t.r.right) + ')');
// right to left: at the start
t = run({ w: 414, h: 896, bar: 100, cTop: 820, rtl: 1 });
ok(t.res !== false && Math.round(t.r.left) === 14, 'right to left: at the other end (' + Math.round(t.r.left) + ')');
// a short screen (340 tall, Largest): the top bar reaches below where the button would go, so it stays hidden
t = run({ w: 360, h: 340, bar: 179, cTop: 221, k: 1.38 });
ok(t.res === false, '360 by 340, Largest letters: hidden, because it would lie over the top bar');
t = run({ w: 320, h: 340, bar: 179, cTop: 221, k: 1.38 });
ok(t.res === false, '320 by 340, Largest letters: hidden too');
// the keyboard up: the visible screen ends above the box top; the button must fit in it
t = run({ w: 320, h: 482, bar: 179, cTop: 399, k: 1.38, kb: 1 });
ok(t.res !== false && t.inside && t.clear, '320 wide, keyboard up, Largest: shown, inside and clear (' + Math.round(t.r.left) + ',' + Math.round(t.r.top) + ')');
// a round button where the end spot is: the button moves to the middle
t = run({ w: 414, h: 896, bar: 100, cTop: 820, buttons: [R(340, 760, 60, 60)] });
ok(t.res !== false && t.clear, 'another round button at the end: it moves clear (' + Math.round(t.r.left) + ')');
// the keyboard leaves too little: the button would reach under the keyboard's top
t = run({ w: 320, h: 380, bar: 179, cTop: 399, k: 1.38, kb: 1 });
ok(t.res === false, 'keyboard up, visible screen ends above the button: hidden');
// measured while it is still rising into view: the same answer as when it has settled
t = run({ w: 414, h: 896, bar: 100, cTop: 820, rising: 1 });
ok(t.res !== false && Math.round(t.r.right) === 400, 'measured while it rises into view: still at the end of the row');
// words under every spot and no button: it still shows, as before, at the end of the row
t = run({ w: 414, h: 896, bar: 100, cTop: 820, words: [R(0, 760, 414, 60)] });
ok(t.res !== false && Math.round(t.r.right) === 400, 'words under every spot: still shown (words give way only where they can)');
// words at the end, none in the middle: it goes to the middle
t = run({ w: 414, h: 896, bar: 100, cTop: 820, words: [R(300, 760, 114, 60)] });
ok(t.res !== false && t.r.left < 300, 'words at the end only: it moves to a spot with no words (' + Math.round(t.r.left) + ')');
// buttons at all three spots: hidden
t = run({ w: 414, h: 896, bar: 100, cTop: 820, buttons: [R(0, 770, 414, 40)] });
ok(t.res === false, 'buttons under every spot: hidden');
console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
