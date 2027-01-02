// address: /check/frames.html#<commit>/<name of a set in check/sets.json, or the set itself as JSON>
var P0 = decodeURIComponent(location.hash.slice(1)), SHA = P0.split("/")[0], NAME = P0.slice(SHA.length + 1).replace(/^(\w+)\.\d$/, "$1"), ONE = +(/^[\w\/]+\.(\d)$/.exec(P0) || [0, 0])[1], W = document.getElementById("w"), out = document.getElementById("o"), left = 0, RUN = Date.now().toString(36), FR = [];
var RAW = /^[0-9a-f]{40}$/.test(SHA) ? "https://raw.githubusercontent.com/derrickachaw407-max/academic-home-web/" + SHA + "/" : "/";
var DEV = {
  phone: { w: 414, h: 896, touch: 1, kb: 414, sat: 48, sab: 34, r: 40 }, small: { w: 375, h: 667, touch: 1, kb: 304, sat: 20, sab: 0, r: 4 }, tiny: { w: 320, h: 568, touch: 1, kb: 260, sat: 20, sab: 0, r: 4 },
  android: { w: 412, h: 915, touch: 1, kb: 350, sat: 0, sab: 0, r: 22, droid: 1 }, land: { w: 896, h: 414, touch: 1, kb: 214, sat: 0, sab: 21, sal: 48, r: 30 },
  ipad: { w: 820, h: 1180, touch: 1, kb: 420, sat: 24, sab: 20, r: 18 }, ipadl: { w: 1180, h: 820, touch: 1, kb: 500, sat: 24, sab: 20, r: 18 },
  laptop: { w: 1366, h: 768, r: 6 }, wide: { w: 1920, h: 1000, r: 6 }, half: { w: 760, h: 800, r: 6 }
};
function el(t, c) { var e = document.createElement(t); if (c) e.style.cssText = c; return e; }
(async function () {
  if (NAME.indexOf("look:") === 0) { var lk = document.createElement("script"); lk.textContent = await (await fetch(RAW + "check/look.js")).text(); document.head.appendChild(lk); return LOOK(NAME.slice(5)); }
  var C = NAME[0] === "{" ? JSON.parse(NAME) : (await (await fetch(RAW + "check/sets.json")).json())[NAME] || { f: [] };
  if (ONE) C.f = [C.f[ONE - 1]]; left = C.f.length; if (C.bg) document.body.style.background = C.bg; if (C.txt) W.style.visibility = "hidden";
  C.f.forEach(function (f, i) {
    f = Object.assign({}, DEV[f.dev || (C.all || {}).dev] || {}, C.all || {}, DEV[f.dev] || {}, f); FR[i] = f;
    var s = f.s || C.s || 1, d = el("div"); d.className = "f"; var cap = el("div", "font-size:" + (C.cap || 13) + "px;height:" + Math.round((C.cap || 13) * 1.5) + "px"); cap.className = "c"; cap.textContent = f.t || ""; if (!C.nocap) d.appendChild(cap);
    var b = el("div", "width:" + f.w * s + "px;height:" + f.h * s + "px;border-radius:" + (f.r || 0) * s + "px;box-shadow:0 0 0 1.5px #8d93a5;background:#fff;overflow:hidden;position:relative"), F = el("iframe", "width:" + f.w + "px;height:" + f.h + "px;transform:scale(" + s + ")"); f.box = b; f.sc = s;
    F.src = "/check/app.html?" + new URLSearchParams({ sha: f.sha || SHA, i: i, run: f.keep || RUN + "-" + i, f: JSON.stringify({ n: f.n || "", js: f.js || "", d: f.d || "folders", m: f.m || "light", g: f.g || "en", ls: f.ls || {}, a: f.a || "", touch: f.touch ? 1 : 0, kb: f.nokb ? 0 : f.kb || 0, sat: f.sat || 0, sab: f.sab || 0, sal: f.sal || 0, droid: f.droid || 0, fix: f.fix || "", bars: f.bars || 0 }) });
    b.appendChild(F); d.appendChild(b); W.appendChild(d);
    if (f.sat >= 40) { var st = el("div", "position:absolute;left:0;right:0;top:0;height:" + 44 * s + "px;display:flex;justify-content:space-between;align-items:center;padding:0 " + 26 * s + "px;font:600 " + 15 * s + "px system-ui;pointer-events:none;mix-blend-mode:normal"); st.innerHTML = "<span>9:41</span><span>▮▮▮</span>"; st.className = "sb"; if (f.sbc) st.style.color = f.sbc; b.appendChild(st); f.sb = st; }
    if (f.sab >= 30) b.appendChild(el("div", "position:absolute;left:50%;bottom:" + 8 * s + "px;width:" + 134 * s + "px;height:" + 5 * s + "px;margin-left:" + -67 * s + "px;border-radius:9px;background:#8888;pointer-events:none"));
  });
})();
// one frame at a time takes its steps, so each has the keyboard to itself
var RD = {}, AT = 0;
function turn() { if (RD[AT] === 1) { RD[AT] = 2; var w = FR[AT].box.querySelector("iframe").contentWindow; w.focus(); w.postMessage({ go: 1 }, location.origin); } }
function keys(f, on) {
  if (f.kbEl) { f.kbEl.remove(); f.kbEl = null; } if (!on) return;
  var s = f.sc, dark = f.m === "dark", k = el("div", "position:absolute;left:0;right:0;bottom:0;height:" + f.kb * s + "px;background:" + (dark ? "#2b2c30" : "#d5d8de") + ";pointer-events:none;box-sizing:border-box;padding:" + (f.w < 700 && f.kb > 380 ? 52 : 8) * s + "px " + 4 * s + "px 0;z-index:3"), rows = ["qwertyuiop", "asdfghjkl", "zxcvbnm", " "], rh = Math.min(54, (f.kb - 60) / 4.6) * s;
  if (f.w < 700 && f.kb > 380) k.appendChild(el("div", "position:absolute;left:" + 20 * s + "px;right:" + 20 * s + "px;top:" + 6 * s + "px;height:" + 40 * s + "px;border-radius:99px;background:" + (dark ? "#3c3d42" : "#f6f7f9")));
  rows.forEach(function (r) { var w = el("div", "display:flex;justify-content:center;gap:" + 5 * s + "px;margin-bottom:" + 9 * s + "px"); r.split("").forEach(function (c) { var b = el("div", "height:" + rh + "px;width:" + (c === " " ? f.w * 0.5 : Math.min(60, f.w / 10 - 6)) * s + "px;border-radius:" + 6 * s + "px;background:" + (dark ? "#56585e" : "#fff") + ";color:" + (dark ? "#fff" : "#111") + ";font:400 " + 19 * s + "px/" + rh + "px system-ui;text-align:center"); w.appendChild(b); }); k.appendChild(w); });
  f.box.appendChild(k); f.kbEl = k;
}
// a file the page saved, drawn as black and white squares so a saved picture of this page carries it out exactly
function pixels(name, bytes) {
  W.style.display = "none"; out.style.display = "none"; var c = document.getElementById("px"); if (!c) { c = el("canvas", "position:fixed;left:0;top:0"); c.id = "px"; document.body.appendChild(c); }
  var B = 2, cw = innerWidth - innerWidth % B, ch = innerHeight - innerHeight % B, nx = cw / B, ny = ch / B, cap = Math.floor(nx * ny * 3 / 8) - 16; c.width = cw; c.height = ch;
  var page = window.PXPAGE || 0, part = bytes.slice(page * cap, (page + 1) * cap), head = new Uint8Array(16), dv = new DataView(head.buffer); dv.setUint32(0, 0x41485058); dv.setUint32(4, bytes.length); dv.setUint32(8, page); dv.setUint32(12, part.length);
  var all = new Uint8Array(16 + part.length); all.set(head); all.set(part, 16); var x = c.getContext("2d"), im = x.createImageData(cw, ch), bit = function (n) { return n >> 3 < all.length ? (all[n >> 3] >> (7 - (n & 7))) & 1 : 0; };
  for (var i = 0; i < nx * ny; i++) { var r = bit(i * 3) * 255, g = bit(i * 3 + 1) * 255, b = bit(i * 3 + 2) * 255, px = i % nx, py = Math.floor(i / nx); for (var a = 0; a < B; a++) for (var q = 0; q < B; q++) { var o = ((py * B + a) * cw + px * B + q) * 4; im.data[o] = r; im.data[o + 1] = g; im.data[o + 2] = b; im.data[o + 3] = 255; } }
  x.putImageData(im, 0, 0); document.title = "pixels " + name + " " + bytes.length + " page " + page + " of " + Math.ceil(bytes.length / cap);
  c.onclick = function () { window.PXPAGE = page + 1; pixels(name, bytes); };
}
addEventListener("message", function (e) {
  if (e.origin !== location.origin || !e.data) return; var m = e.data, f = FR[m.i];
  if (m.kb != null && f) return keys(f, m.kb);
  if (m.size && f) { f.w = m.size[0]; f.h = m.size[1]; f.box.style.width = f.w * f.sc + "px"; f.box.style.height = f.h * f.sc + "px"; Object.assign(f.box.querySelector("iframe").style, { width: f.w + "px", height: f.h + "px" }); return; }   // the phone turned
  if (m.sb && f && f.sb) { f.sb.style.color = m.sb; return; }
  if (m.ready) { RD[m.i] = 1; return turn(); }
  if (m.px) return pixels(m.px, new Uint8Array(m.bytes));
  if (!m.check) return; if (m.now) { document.title = "at " + m.check; return; }
  var p = document.createElement("div"); p.textContent = (FR.length > 1 && f ? "[" + (f.t || m.i) + "] " : "") + m.check; out.appendChild(p);
  if (m.done) { AT++; turn(); }
  if (m.done && --left <= 0) { if (document.activeElement) document.activeElement.blur(); document.title = "Check done"; if (W.style.visibility === "hidden") W.innerHTML = ""; }
});
