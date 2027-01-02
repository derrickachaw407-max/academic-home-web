/* ---------- a paragraph as the page shows it ---------- */
function _weBlockHtml(b) {
  if (b.t === "table") return _weTableHtml(b); if (b.t === "toc" || (b.t === "locked" && (b.lines || b.toc))) return _weTocHtml(b); const e = _weEsc;
  if (b.t === "locked") return '<div class="we-locked" contenteditable="false" data-id="' + e(b.id) + '" data-why="' + e(b.why) + '" tabindex="0" role="note" aria-label="Kept as it is: ' + e(b.text.slice(0, 80)) + '">' + e(b.text) + "</div>";
  const a = ['class="we-p' + (b.locked ? " we-lockp" : "") + '"'], d = (k, v) => a.push("data-" + k + '="' + e(v) + '"'), nums = (v) => v.map((x) => Number(x) || 0).join(","); d("id", b.id); d("style", b.style || we.data.default); if (b.align) d("align", b.align);
  if (b.list) { d("list", b.list.kind); d("level", b.list.level || 0); d("num", b.list.num || ""); if (b.list.in) d("lin", nums(b.list.in)); }
  if (b.sect) { d("sect", 1); if (typeof b.sect === "object") d("sec", JSON.stringify(b.sect)); } ["kn", "kl", "pbb", "cs"].forEach((k) => b[k] && d(k, 1)); if (b.wc === false) d("wc", 0);
  if (b.sp) d("sp0", nums(b.sp)); if (b.lr) d("lr0", b.lr === "atLeast" ? "atLeast" : "exact"); if (b.ind) d("ind0", nums(b.ind)); if (b.ri) d("ri0", Number(b.ri)); if (b.bdr) d("bdr0", String(b.bdr).replace(/[^tlbr ]/g, "")); if (/^[0-9A-F]{6}$/i.test(b.shd || "")) d("shd0", b.shd.toUpperCase());
  if (b.rtl) { d("rtl", 1); d("rtl0", 1); a.push('dir="rtl"'); } if (b.nln) { d("nln", 1); d("nln0", 1); } if (b.bm) { d("bm", b.bm.join(" ")); d("bm0", 1); } if (b.dc) d("dc", b.dc[0] + b.dc[1]); a.push(..._wxPAttr(b));
  if (b.locked) { a.push('contenteditable="false" tabindex="0"'); d("why", b.locked); return "<p " + a.join(" ") + ">" + (e(b.text) || "&nbsp;") + "</p>"; }
  let runs = b.runs; if (b.dc && b.dc[2]) { const i = runs.findIndex((r) => r.x); runs = i < 0 ? runs : runs.map((r, n) => (n === i ? Object.assign({}, r, { x: b.dc[2] + r.x }) : r)); }
  return "<p " + a.join(" ") + ">" + (_wxRuns(runs) || "<br>") + "</p>";
}
// what it says of itself when saving, beside its words and looks
function _wxPlanLay(P, t) {
  if (t.sect) P.sect = t.sec ? JSON.parse(t.sec) : {}; if (t.rtl || t.rtl0) P.rtl = t.rtl === "1"; if (t.nln || t.nln0) P.nln = t.nln === "1"; if (t.bm || t.bm0) P.bm = (t.bm || "").split(" ").filter(Boolean); if (t.noind) P.noind = true; if (t.dc) P.dc = [t.dc.replace(/\d+$/, ""), +(/\d+$/.exec(t.dc) || [3])[0]]; return P;
}
function _we58Look(p) {
  if (!p || !p.classList || !p.classList.contains("we-p")) return; const t = p.dataset, s = p.style, st = _weStyleOf(t.style), sp = t.sp0 ? _we58Sp0(p) : null, i0 = t.ind0 ? t.ind0.split(",").map(Number) : null, num = (v, d) => (v != null && v !== "" ? Number(v) : d);
  const sb = num(t.sb, sp ? sp[0] : null), sa = num(t.sa, sp ? sp[1] : null); s.marginTop = sb != null ? _wePx(sb) : ""; s.marginBottom = sa != null ? _wePx(sa) : ""; ["paddingLeft", "marginLeft", "paddingRight", "marginRight"].forEach((k) => (s[k] = ""));
  const lh = t.lx ? _wePx(t.lx) : t.ll ? "max(" + _wePx(t.ll) + ", 1.17em)" : t.ls ? Math.max(1, 1.17 * Number(t.ls)).toFixed(3) : sp && sp[2] ? (sp[2] > 0 ? Math.max(1, 1.17 * sp[2]).toFixed(3) : t.lr0 === "atLeast" ? "max(" + _wePx(-sp[2]) + ", 1.17em)" : _wePx(-sp[2])) : ""; if (lh) s.setProperty("line-height", lh, "important"); else s.removeProperty("line-height");
  const bd = (t.bdr != null ? t.bdr : t.bdr0 || "").split(" "), on = (k) => bd.includes(k), line = "calc(var(--wk) * 1px) solid #000", shd = t.shd != null ? t.shd : t.shd0 || "", fill = /^[0-9A-F]{6}$/i.test(shd), box = bd.join("") !== "" || fill;
  let ind = t.list ? null : num(t.ind, i0 ? i0[0] : null), ri = num(t.ri, t.ri0 ? Number(t.ri0) : null); const first = t.list ? null : num(t.first, i0 ? i0[1] : null); if (box) { if (!t.list) ind = ind != null ? ind : st.left || 0; ri = ri != null ? ri : st.right || 0; }
  const px = (v) => _wePx(Math.max(0, v)); s.marginInlineStart = box && ind != null ? px(ind) : ""; s.paddingInlineStart = box && !t.list ? _wePx(on("l") ? 4 : 0) : ind != null ? px(ind) : ""; s.textIndent = first != null ? _wePx(first) : ""; s.marginInlineEnd = box ? px(ri) : ""; s.paddingInlineEnd = box ? _wePx(on("r") ? 4 : 0) : ri != null ? px(ri) : "";
  if (box && (ind || ri)) s.setProperty("--bl", px((ind || 0) + (ri || 0))); else s.removeProperty("--bl"); s.borderTop = on("t") ? line : ""; s.borderBottom = on("b") ? line : ""; s.borderLeft = on("l") ? line : ""; s.borderRight = on("r") ? line : ""; s.paddingTop = on("t") ? _wePx(1) : ""; s.paddingBottom = on("b") ? _wePx(1) : ""; s.backgroundColor = fill ? "#" + shd : "";
  if (t.rtl === "1") p.dir = "rtl"; else if (p.dir) p.removeAttribute("dir");
}

/* ---------- styles, spacing and indents; Enter; breaks that go ---------- */
function _weStylesCss() {
  const all = we.data.styles || {}, base = we.data.default, css = (v) => ["font-size:" + _wePx(v.sz || 11), "font-weight:" + (v.b ? 700 : 400), "font-style:" + (v.i ? "italic" : "normal"), "text-decoration:" + (v.u ? "underline" : "none"), "color:" + (v.c ? "#" + v.c : "#000"), "text-align:" + (v.align === "left" || !v.align ? "start" : v.align), "margin:" + _wePx(v.before || 0) + " 0 " + _wePx(v.after || 0), "padding-inline-start:" + _wePx(Math.max(0, v.left || 0)), v.right ? "padding-inline-end:" + _wePx(v.right) : "", "text-indent:" + _wePx(v.first || 0), "line-height:" + (v.line > 0 ? Math.max(1, 1.17 * v.line).toFixed(3) : v.line < 0 ? _wePx(-v.line) : "1.2") + "!important", v.f ? "font-family:" + _weFont(v.f) : "", v.caps ? "text-transform:uppercase" : "", v.sc ? "font-variant:small-caps" : ""].filter(Boolean).join(";");
  document.getElementById("weStyleCss").textContent = "#weDoc .we-p,#weDoc .we-tl{" + css(all[base] || {}) + "}" + Object.keys(all).filter((k) => k !== base).map((k) => { const n = k.replace(/["\\]/g, ""); return '#weDoc .we-p[data-style="' + n + '"],#weDoc .we-tl[data-style="' + n + '"]{' + css(all[k]) + "}"; }).join("");
}
function weSpacing(v) { if (!we) return; _weBack(); const all = _weSelParas(); if (!all.length) return; _weSnap("format"); all.forEach((p) => { p.dataset.ls = String(v); delete p.dataset.lx; delete p.dataset.ll; _we58Look(p); }); _weMenusClose(); _weChanged(); _wePagSoon(); _weFocusDoc(); }
// the left indent a paragraph has now, in points
const _wxInd = (p) => { const t = p.dataset, v = (x) => x != null && x !== ""; return v(t.ind) ? Number(t.ind) || 0 : t.ind0 ? Number(t.ind0.split(",")[0]) || 0 : _weStyleOf(t.style).left || 0; };
function weIndentP(by) {
  if (!we) return; _weBack(); const all = _weSelParas(); if (!all.length) return; if (all.every((p) => p.dataset.list)) return weIndent(by); _weSnap("format");
  all.forEach((p) => { if (p.dataset.list) return; p.dataset.ind = String(Math.max(0, Math.min(432, 36 * Math.round((_wxInd(p) + 36 * by) / 36)))); p.dataset.first = "0"; _we58Look(p); }); _weChanged(); _wePagSoon(); _weFocusDoc();
}
// a paragraph made a list, moved to another level or taken out of one leaves the indents it had of its own
const _wxOwnInd = (p) => { const t = p.dataset; if (t.lin || t.ind0 || t.ind) t.noind = "1"; ["lin", "ind0", "ind", "first"].forEach((k) => delete t[k]); };
function weList(kind) {
  if (!we) return; _weBack(); const all = _weSelParas(); if (!all.length) return; _weSnap("list"); if (all.every((p) => p.dataset.list === kind)) all.forEach((p) => { _wxOwnInd(p); _wxUnlist(p); });
  else { let b = all[0].previousElementSibling; while (b && !b.classList.contains("we-p")) b = b.previousElementSibling; const num = b && b.dataset.list === kind ? b.dataset.num : kind === "number" ? "new" + we.nums++ : ""; all.forEach((p) => { if (!p.dataset.list) _wxOwnInd(p); p.dataset.list = kind; p.dataset.level = p.dataset.level || "0"; p.dataset.num = num || ""; _we58Look(p); }); }
  _weRenumber(); _weChanged(); _weToolState(); _weFocusDoc();
}
function weIndent(by) { if (!we) return; _weBack(); const all = _weSelParas().filter((p) => p.dataset.list); if (!all.length) return showToast("Levels are for lists. Make it a list first."); _weSnap("list"); all.forEach((p) => { const l = Math.max(0, Math.min(8, _wxLv(p) + by)); if (l === _wxLv(p)) return; _wxOwnInd(p); p.dataset.level = String(l); }); _weRenumber(); _weChanged(); _wePagSoon(); _weFocusDoc(); }
// the end of a section stands at the end of its last paragraph, whichever paragraph that is now
function _wxTakeBreak(to, from) { ["sect", "sec", "st", "seck"].forEach((k) => { if (from && from.dataset[k] != null) to.dataset[k] = from.dataset[k]; else delete to.dataset[k]; }); }
const WX_SAME = "style align list level num lin noind ind first ind0 ls lx ll lr0 sb sa sp0 ri ri0 bdr bdr0 shd shd0 kn kl kn58 kl58 wc cs rtl rtl0 nln nln0".split(" ");
function _weEnter() {
  const s = getSelection(); if (!s.rangeCount) return; const r = s.getRangeAt(0);
  if (!r.collapsed) { const a = _weParaOf(r.startContainer), b = _weParaOf(r.endContainer); r.deleteContents(); if (a && b && a !== b) { _weFixEmpty(a); _weFixEmpty(b); _weCaretAt(b, true); _weRenumber(); return void _weChanged(); } }
  const p = _weParaOf(r.startContainer); if (!p || p.classList.contains("we-lockp")) return;
  if (p.dataset.list && !_weHasWords(p)) { _wxOwnInd(p); if (_wxLv(p)) p.dataset.level = String(_wxLv(p) - 1); else _wxUnlist(p); _weRenumber(); return void _weChanged(); }
  const rest = document.createRange(); rest.setStart(r.startContainer, r.startOffset); rest.setEnd(p, p.childNodes.length); const n = document.createElement("p"); n.className = "we-p"; WX_SAME.forEach((k) => { if (p.dataset[k] != null) n.dataset[k] = p.dataset[k]; }); n.appendChild(rest.extractContents());
  if (p.dataset.id || p.dataset.from) n.dataset.from = p.dataset.id || p.dataset.from; const next = _weStyleOf(p.dataset.style).next, was = p.dataset.style;
  if (!_weHasWords(n) && next && next !== was && (we.data.styles || {})[next]) { WX_SAME.concat("from").forEach((k) => { if (!/^(rtl|align|nln)$/.test(k) || (k === "align" && p.dataset.rtl !== "1")) delete n.dataset[k]; }); n.dataset.style = next; _wxStyleList(n); }
  _weFixEmpty(p); _weFixEmpty(n); p.after(n); if (p.dataset.sect) { _wxTakeBreak(n, p); _wxTakeBreak(p); } if (!_weHasWords(p)) ["bm", "bm0", "dc"].forEach((k) => { if (p.dataset[k] != null) { n.dataset[k] = p.dataset[k]; delete p.dataset[k]; } });
  _we58Look(n); _wxEntered(p, n); _weCaretAt(n, true); _weRenumber(); _weChanged();
}
/* Deleting beside a section's break takes the break out first and leaves the words; a stretch deleted across breaks keeps the last
   paragraph's own, as the words that stay belong to the section after it. True: it has been done here. */
function _wxBreakKey(e) {
  const t = e.inputType || "", s = getSelection(); WXG2.cut = null; if (!s.rangeCount || !_weDoc().querySelector(":scope > [data-sect]")) return false; const r = s.getRangeAt(0), a = _wxTop(r.startContainer), b = _wxTop(r.endContainer); if (!a || !b) return false;
  if (!r.collapsed) { if (a !== b && /^(delete|insert)/.test(t)) WXG2.cut = { a: a, b: b, from: b.cloneNode(false) }; return false; }
  if (!/^delete/.test(t) || !a.classList.contains("we-p")) return false; const fwd = /Forward/.test(t), q = document.createRange(); q.selectNodeContents(a); if (fwd) q.setStart(r.startContainer, r.startOffset); else q.setEnd(r.startContainer, r.startOffset); if (q.toString().replace(/\u200b/g, "") || q.cloneContents().querySelector(".we-atom")) return false;
  const at = fwd ? a : a.previousElementSibling; if (!at || !at.dataset.sect) return false; _weSnap("page"); _wxTakeBreak(at); _weChanged(); _wePagSoon(); wxPaint(); return true;
}
const WXG2 = { cut: null };
function _wxBreakKept() { const c = WXG2.cut; WXG2.cut = null; if (c && c.a.isConnected && !c.b.isConnected && c.a.parentNode === _weDoc()) _wxTakeBreak(c.a, c.from); }
function wxBreakOff() { const secs = _wxSecs(), i = _wxSecHere(secs), el = secs[i].el || (secs[i - 1] || {}).el; if (!el) return; _weSnap("page"); _wxTakeBreak(el); _weMenusClose(); _weChanged(); _wePagSoon(); wxPaint(); }

/* ---------- lists: each level its own number or sign, and its own indent ---------- */
const _wxLevel = (kind, l) => (kind === "bullet" ? ["bullet", "•◦▪"[l % 3], 1, 36 * (l + 1), 18] : [["decimal", "lowerLetter", "lowerRoman"][l % 3], "%" + (l + 1) + ".", 1, 36 * (l + 1), 18]);
const _wxLv = (p) => Math.max(0, Math.min(8, parseInt(p.dataset.level, 10) || 0));
function _weRenumber() {
  const L = we.data.lists || {}, at = {};
  _weDoc().querySelectorAll(".we-p[data-list]").forEach((p) => {
    const t = p.dataset, num = t.num || "", l = _wxLv(p), lv = L[num] || {}, d = lv[l] || _wxLevel(t.list, l), two = (v) => v.split(",").map(Number), own = t.ind ? [Number(t.ind), -(Number(t.first) || 0)] : t.ind0 ? [two(t.ind0)[0], -two(t.ind0)[1]] : t.lin ? two(t.lin) : d.length > 4 ? [d[3], d[4]] : [36 * (l + 1), 18]; let s;
    if (d[0] === "bullet" || d[0] === "none") s = d[0] === "none" ? "" : d[1] || "•";
    else { const c = at[num] || (at[num] = []); c[l] = (c[l] == null ? (d[2] == null ? 1 : d[2]) - 1 : c[l]) + 1; for (let k = l + 1; k < 9; k++) c[k] = null; s = String(d[1] == null ? "%" + (l + 1) + "." : d[1]).replace(/%(\d)/g, (m, n) => { const q = lv[n - 1] || _wxLevel("number", n - 1); return _weNumText(c[n - 1] == null ? q[2] || 1 : c[n - 1], q[0]); }); }
    if (t.n !== s) t.n = s; if (p.style.getPropertyValue("--li") !== String(own[0])) p.style.setProperty("--li", own[0]); if (p.style.getPropertyValue("--lh") !== String(own[1])) p.style.setProperty("--lh", own[1]); if (own[1] <= 0) p.style.setProperty("--lw", 18); else p.style.removeProperty("--lw");
  });
  _wxTight(); _weSeqNumber(); _we58NotesNumber();
}
// no space between paragraphs of one style, where the style or the file asks for it
function _wxTight() { const d = _weDoc(), put = (p, k, on) => { if (on) p.dataset[k] = "1"; else if (p.dataset[k]) delete p.dataset[k]; }, same = (p, q) => !!q && q.classList.contains("we-p") && q.dataset.style === p.dataset.style; d.querySelectorAll('.we-p[data-cs="1"], .we-p[data-nt], .we-p[data-nb]').forEach((p) => { const on = p.dataset.cs === "1"; put(p, "nt", on && same(p, p.previousElementSibling)); put(p, "nb", on && same(p, p.nextElementSibling)); }); }
const _wxUnlist = (p) => { ["list", "level", "num", "n", "lin"].forEach((k) => delete p.dataset[k]); ["--li", "--lh", "--lw", "--wl"].forEach((v) => p.style.removeProperty(v)); _we58Look(p); };
// a style can carry its own list (numbered headings): the paragraph follows the style it is given
function _wxStyleList(p, was) { const a = was && (_weStyleOf(was).list || null), b = _weStyleOf(p.dataset.style).list || null; if (b) { p.dataset.list = b.kind; p.dataset.level = String(b.level || 0); p.dataset.num = b.num; } else if (a && p.dataset.num === a.num) _wxUnlist(p); }
function weSetStyle(id) {
  if (!we) return; _weBack(); const all = _weSelParas(); if (!all.length) return; _weSnap("style"); all.forEach((p) => { const was = p.dataset.style; p.dataset.style = id; p.removeAttribute("style"); _wxStyleList(p, was); _we58Look(p); }); _weRenumber(); _weChanged(); _weToolState(); _weFocusDoc();
}
const WX_LISTS = {
  number: [["1.  a.  i.", [["decimal", "%."], ["lowerLetter", "%."], ["lowerRoman", "%."]]], ["1)  a)  i)", [["decimal", "%)"], ["lowerLetter", "%)"], ["lowerRoman", "%)"]]], ["1.  1.1  1.1.1", "deep"], ["I.  A.  1.", [["upperRoman", "%."], ["upperLetter", "%."], ["decimal", "%."]]], ["A.  1.  a.", [["upperLetter", "%."], ["decimal", "%."], ["lowerLetter", "%."]]], ["a.  i.  1.", [["lowerLetter", "%."], ["lowerRoman", "%."], ["decimal", "%."]]], ["(1)  (a)  (i)", [["decimal", "(%)"], ["lowerLetter", "(%)"], ["lowerRoman", "(%)"]]]],
  bullet: [["•  ◦  ▪", "•◦▪"], ["–  –  –", "–––"], ["▪  ▫  •", "▪▫•"], ["➢  •  ◦", "➢•◦"], ["✓  •  ◦", "✓•◦"], ["→  –  •", "→–•"]],
};
function _wxLevels(kind, look, start) {
  const o = {}; for (let l = 0; l < 9; l++) { const s = l ? 1 : start || 1; if (kind === "bullet") o[l] = ["bullet", look[l % look.length], 1, 36 * (l + 1), 18]; else if (look === "deep") o[l] = ["decimal", Array.from({ length: l + 1 }, (_, i) => "%" + (i + 1)).join(".") + (l ? "" : "."), s, [18, 46, 82, 122, 166, 214, 266, 322, 382][l], [18, 28, 36, 44, 52, 60, 68, 76, 84][l]]; else { const d = look[l % look.length]; o[l] = [d[0], d[1].replace("%", "%" + (l + 1)), s, 36 * (l + 1), 18]; } } return o;
}
// the paragraphs of the list the cursor is in, or those chosen
function _wxListHere() { const sel = _weSelParas(), p = sel.find((x) => x.dataset.list); if (!p) return { p: null, all: sel }; const num = p.dataset.num || "", kind = p.dataset.list; return { p: p, all: Array.from(_weDoc().querySelectorAll(".we-p[data-list]")).filter((x) => (x.dataset.num || "") === num && x.dataset.list === kind) }; }
function wxListLook(kind, i) {
  _weBack(); const h = _wxListHere(); if (!h.all.length) return showToast("Put the cursor in the text first."); _weSnap("list"); const key = "wx" + we.uid++; (we.data.lists || (we.data.lists = {}))[key] = _wxLevels(kind, WX_LISTS[kind][i][1]);
  h.all.forEach((p) => { p.dataset.list = kind; p.dataset.num = key; p.dataset.level = p.dataset.level || "0"; _wxOwnInd(p); _we58Look(p); }); _weRenumber(); _weMenusClose(); _weChanged(); _weToolState(); _wePagSoon();
}
// this number starts the list again, or goes on from the list before it
function wxListStart(n) {
  _weBack(); const h = _wxListHere(); if (!h.p || h.p.dataset.list !== "number") return showToast("Put the cursor in a numbered line first."); const from = h.all.slice(h.all.indexOf(h.p)), old = (we.data.lists || {})[h.p.dataset.num]; _weSnap("list"); let key;
  if (n == null) { const all = Array.from(_weDoc().querySelectorAll('.we-p[data-list="number"]')), b = all.slice(0, all.indexOf(h.p)).reverse().find((x) => x.dataset.num !== h.p.dataset.num); if (!b) return showToast("There is no numbered list before this one."); key = b.dataset.num; }
  else { key = "wx" + we.uid++; const o = {}, l = _wxLv(h.p); for (let k = 0; k < 9; k++) { const d = ((old && old[k]) || _wxLevel("number", k)).slice(); while (d.length < 5) d.push(d.length === 3 ? 36 * (k + 1) : 18); if (k === l) d[2] = Math.max(0, Math.round(n)); o[k] = d; } (we.data.lists || (we.data.lists = {}))[key] = o; }
  from.forEach((p) => (p.dataset.num = key)); _weRenumber(); _weMenusClose(); _weChanged(); _wePagSoon();
}
// headings numbered 1, 1.1, 1.1.1: the style carries the numbers, so every new heading has one too
const _wxHeads = () => Object.keys(we.data.styles || {}).filter((k) => /^Heading[1-6]$/.test(k));
const _wxHeadsOn = () => _wxHeads().some((k) => we.data.styles[k].list);
function wxHeadNumbers(on) {
  _weSnap("list"); const sl = we.data.sl || (we.data.sl = {}), key = "wx" + we.uid++; if (on) (we.data.lists || (we.data.lists = {}))[key] = Object.fromEntries(Object.entries(_wxLevels("number", "deep")).map(([l, d]) => [l, [d[0], d[1].replace(/\.$/, ""), 1, 22 + 7 * l, 22 + 7 * l]]));
  _wxHeads().forEach((k) => { const was = we.data.styles[k].list, l = Number(k.slice(-1)) - 1; we.data.styles[k].list = on ? { kind: "number", level: l, num: key } : null; sl[k] = on ? { num: key, level: l } : null; _weDoc().querySelectorAll('.we-p[data-style="' + k + '"]').forEach((p) => { if (on) _wxStyleList(p); else if (was && p.dataset.num === was.num) _wxUnlist(p); else if (p.dataset.list) _wxUnlist(p); }); });
  _weRenumber(); _weMenusClose(); _weChanged(); _wePagSoon(); wxPaint();
}
function wxDir(rtl) {
  _weBack(); const all = _weSelParas(); if (!all.length) return; _weSnap("format"); all.forEach((p) => { const was = p.dataset.rtl === "1"; if (was === rtl) return; if (rtl) p.dataset.rtl = "1"; else delete p.dataset.rtl; const a = p.dataset.align, st = _weStyleOf(p.dataset.style).align || "left"; if (a === "left" || a === "right") p.dataset.align = a === "left" ? "right" : "left"; else if (!a && rtl && st !== "left") p.dataset.align = st; if (rtl && p.dataset.align === "right") delete p.dataset.align; else if (!rtl && p.dataset.align === "left" && st === "left") delete p.dataset.align; _we58Look(p); }); _weChanged(); _weToolState(); _wePagSoon();
}

/* ---------- a large first letter ---------- */
function _wxCaps() {
  _weDoc().querySelectorAll(".we-p[data-dc]").forEach((p) => { const c = getComputedStyle(p), fs = parseFloat(c.fontSize) || 16, lh = parseFloat(c.lineHeight) || fs * 1.17, n = Number(/\d+$/.exec(p.dataset.dc)) || 3, s = ((n - 1) * lh + 0.66 * fs) / 0.66, a = (s / fs).toFixed(3), b = ((n * lh) / s).toFixed(3); if (p.style.getPropertyValue("--cs") !== a) p.style.setProperty("--cs", a); if (p.style.getPropertyValue("--cl") !== b) p.style.setProperty("--cl", b); });
}
function wxDropCap(kind, lines) {
  _weBack(); const p = _weSelParas().find((x) => x.parentNode === _weDoc()) || null; if (!p) return showToast("Put the cursor in a paragraph first."); if (kind && !/^[\s\u200b]*[“‘"'«¿¡(\[]?[\p{L}\p{N}]/u.test(_weTextOf(p))) return showToast("The paragraph has to start with a letter."); _weSnap("format"); if (kind) { const had = Number(/\d+$/.exec(p.dataset.dc || "")) || 3; p.dataset.dc = kind + (lines || had); } else { delete p.dataset.dc; ["--cs", "--cl"].forEach((v) => p.style.removeProperty(v)); } _wxCaps(); _weMenusClose(); _weChanged(); _wePagSoon();
}

/* ---------- columns, and numbers beside the lines ---------- */
// n: 1, 2 or 3 alike; "left" or "right": that one narrow, the other wide
function wxColumns(n) { _wxSecSet((p) => { const c = p.cols || {}, sp = c.sp == null ? 36 : c.sp, w = p.w - p.ml - p.mr - sp, thin = Math.round(w / 3); if (n === 1) { delete p.cols; return; } p.cols = { n: typeof n === "number" ? n : 2, sp: sp }; if (c.sep) p.cols.sep = 1; if (typeof n !== "number") p.cols.cw = n === "left" ? [[thin, sp], [w - thin, 0]] : [[w - thin, sp], [thin, 0]]; }, _wxOneSec()); }
function wxColSet(k, v) { _wxSecSet((p) => { if (!p.cols) return; const c = Object.assign({}, p.cols); if (k === "sep") { if (v) c.sep = 1; else delete c.sep; } else { const was = c.sp == null ? 36 : c.sp, sp = Math.max(0, Math.min(144, v)); c.sp = sp; if (c.cw) c.cw = c.cw.map((w, i) => [Math.round(w[0] + (was - sp) / c.cw.length), i < c.cw.length - 1 ? sp : 0]); } p.cols = c; }, _wxOneSec()); }
const _wxColKind = () => { const c = _wePage().cols; return !c ? 1 : !c.cw ? c.n : c.cw[0][0] < c.cw[c.cw.length - 1][0] - 1 ? "left" : c.cw[0][0] > c.cw[c.cw.length - 1][0] + 1 ? "right" : c.n; };
function wxLineNos(o) { _wxSecSet((p) => { if (!o) { delete p.ln; return; } p.ln = Object.assign({ by: 1, s: 1, re: "newPage", d: 0 }, p.ln || {}, o); }, _wxOneSec()); }
function wxNoLineNo() { _weBack(); const all = _weSelParas(); if (!all.length) return; _weSnap("format"); const off = !all.every((p) => p.dataset.nln === "1"); all.forEach((p) => { if (off) p.dataset.nln = "1"; else delete p.dataset.nln; }); _weMenusClose(); _weChanged(); _wePagSoon(); }
function wxPageFmt(o) { _wxSecSet((p) => { const n = Object.assign({}, p.pn || {}, o); if (!n.f || n.f === "decimal") delete n.f; if (n.s == null || n.s === "") delete n.s; if (Object.keys(n).length) p.pn = n; else delete p.pn; }, true); }
function wxColBreak() { _weBack(); const n = document.createElement("span"); n.className = "we-atom we-break"; n.contentEditable = "false"; n.dataset.brk = "column"; n.textContent = "Column break"; _weSnap("enter"); _weMenusClose(); _wxPut(n); }

/* ---------- named places, and words that point at them ---------- */
const _wxNames = (p) => (p.dataset.bm || "").split(" ").filter(Boolean);
const _wxSpot = (name) => Array.from(_weDoc().querySelectorAll(".we-p[data-bm]")).find((p) => _wxNames(p).some((n) => n.split("|")[0] === name)) || null;
const _wxMarksAll = () => Array.from(_weDoc().querySelectorAll(".we-p[data-bm]")).flatMap((p) => _wxNames(p).map((n) => n.split("|")[0]).filter((n) => n[0] !== "_").map((n) => ({ n: n, p: p })));
function _wxGoPlace(p) { if (!p) return; _weFloatHide(); p.scrollIntoView({ block: "center" }); _weCaretAt(p, true); _weKeep(); p.classList.add("wx-here"); setTimeout(() => p.classList.remove("wx-here"), 1400); }
function wxBookmarks() {
  const p = _weSelParas()[0] || null, all = _wxMarksAll(); _we58Modal("wxBmPage", "Bookmarks", () => '<div class="wx-form"><label class="wx-fl"><span>Name for this place</span><input id="wxBmIn" maxlength="40" autocomplete="off" spellcheck="false"></label></div><div class="wx-tiles">' + all.map((m, i) => '<div class="wx-row2"><button type="button" class="wx-rw" data-go="' + i + '">' + wxIc("mark", 20) + "<span><b>" + _weEsc(m.n.replace(/_/g, " ")) + "</b><small>" + _weEsc(_weTextOf(m.p).slice(0, 60)) + '</small></span></button><button type="button" class="wx-rb" data-rm="' + i + '" aria-label="Remove">' + wxIc("del", 20) + "</button></div>").join("") + "</div>", () => {
    const v = _wxId("wxBmIn").value.trim(); if (!v) return; let n = v.replace(/[^\p{L}\p{N}_]+/gu, "_").replace(/^_+/, "").slice(0, 40); if (!/^\p{L}/u.test(n)) n = "p_" + n; if (!p) { showToast("Put the cursor in the text first."); return false; } if (_wxSpot(n)) { showToast("That name is used already."); return false; } _weSnap("format"); p.dataset.bm = _wxNames(p).concat(n).join(" "); _weChanged();
  }, "Add");
  const page = _wxId("wxBmPage"); page.onclick = (e) => { const g = e.target.closest("[data-go]"), r = e.target.closest("[data-rm]"); if (g) { _we58ModalClose("wxBmPage"); _wxGoPlace(all[g.dataset.go].p); } else if (r) { const m = all[r.dataset.rm]; _weSnap("format"); m.p.dataset.bm = _wxNames(m.p).filter((n) => n !== m.n).join(" "); _weChanged(); wxBookmarks(); } };
}
const WXX = { kind: "h", what: "", at: null };
const _wxCapLabel = (p) => { const s = p.querySelector(".we-seq"); return s ? s.dataset.seq || "" : ""; };
function _wxKinds() { const labs = new Set(["Table", "Figure"]); _weDoc().querySelectorAll(".we-seq").forEach((s) => labs.add(s.dataset.seq)); return [["h", "Headings"]].concat(Array.from(labs, (l) => ["c:" + l, l === "Table" ? "Tables" : l === "Figure" ? "Figures" : l]), [["n", "Numbered lines"], ["b", "Bookmarks"]]); }
function _wxTargets(k) {
  const ps = Array.from(_weDoc().querySelectorAll(".we-p:not(.we-lockp)")); if (k === "h") return ps.filter((p) => _weOutline(p) != null && _weTextOf(p)).map((p) => ({ p: p, t: (p.dataset.list && p.dataset.list !== "bullet" ? p.dataset.n + " " : "") + _weTextOf(p), in: _weOutline(p) }));
  if (k === "n") return ps.filter((p) => p.dataset.list === "number" && _weOutline(p) == null).map((p) => ({ p: p, t: p.dataset.n + " " + _weTextOf(p), in: _wxLv(p) })); if (k === "b") return _wxMarksAll().map((m) => ({ p: m.p, t: m.n.replace(/_/g, " "), name: m.n, in: 0 })); const l = k.slice(2); return ps.filter((p) => _wxCapLabel(p) === l).map((p) => ({ p: p, t: _weTextOf(p), in: 0 }));
}
const _wxWhats = (k) => (k === "h" ? [["text", "The heading"], ["no", "Its number"], ["page", "Page number"], ["above", "Above or below"]] : k === "n" ? [["no", "Its number"], ["text", "The words"], ["page", "Page number"], ["above", "Above or below"]] : k === "b" ? [["text", "The words"], ["page", "Page number"], ["above", "Above or below"]] : [["label", k.slice(2) + " 1"], ["text", "The whole caption"], ["page", "Page number"], ["above", "Above or below"]]);
// what a cross-reference says now
function _wxRefText(p, w, name, from) {
  const t = p.dataset; if (w === "page") return _wePageOfEl(p) || ""; if (w === "above") return from.compareDocumentPosition(p) & 2 ? "above" : "below"; if (w === "no") return String(t.n || "").replace(/\.$/, "") || "0";
  if (_wxNames(p).includes(name + "|n")) { const s = p.querySelector(".we-seq"), r = document.createRange(); if (s) { r.setStart(p, 0); r.setEndAfter(s); return r.toString().replace(/[\u200b\s]+/g, " ").trim(); } } return _weTextOf(p);
}
function _wxRefs() { _weDoc().querySelectorAll(".we-xref").forEach((x) => { const p = _wxSpot(x.dataset.to); x.classList.toggle("we-lost", !p); if (!p) return; const t = _wxRefText(p, x.dataset.w, x.dataset.to, x); if (t && x.textContent !== t) x.textContent = t; }); }
const _wxRefHtml = (d) => '<span class="we-atom we-xref" contenteditable="false"' + (d.a ? ' data-a="' + _weEsc(d.a) + '" data-x0="' + _weEsc(d.x || "") + '"' : "") + ' data-to="' + _weEsc(d.to) + '" data-w="' + _weEsc(d.w) + '">' + _weEsc(d.x || "…") + "</span>";
function wxCrossRef(atom) {
  if (!we) return; WXX.at = atom || null; if (!_wxKinds().some((k) => k[0] === WXX.kind)) WXX.kind = "h"; _weFloatHide(); _we58Modal("wxRefPage", "Cross-reference", _wxRefBody, null); _wxId("wxRefPage").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; const d = b.dataset; if (d.k) { WXX.kind = d.k; WXX.what = ""; } else if (d.w) WXX.what = d.w; else if (d.t != null) { const t = _wxTargets(WXX.kind)[d.t]; _we58ModalClose("wxRefPage"); return _wxRefPut(t, WXX.what || _wxWhats(WXX.kind)[0][0]); } else return; _wxId("wxRefPage").querySelector(".wx-pgb").innerHTML = _wxRefBody(); };
}
function _wxRefBody() {
  const all = _wxTargets(WXX.kind), what = _wxWhats(WXX.kind), on = WXX.what || what[0][0], chip = (a, v, cur, n) => '<button type="button" data-' + a + '="' + _weEsc(v) + '" aria-pressed="' + (v === cur) + '">' + _weEsc(n) + "</button>";
  return '<div class="wx-chips" role="group" aria-label="What to point at">' + _wxKinds().map((k) => chip("k", k[0], WXX.kind, k[1])).join("") + '</div><h3 class="wx-fh">It says</h3><div class="wx-chips" role="group">' + what.map((w) => chip("w", w[0], on, w[1])).join("") + '</div><div class="wx-tiles wx-ttl">' + (all.length ? all.map((t, i) => '<button type="button" class="wx-rw" data-t="' + i + '" style="--in:' + t.in + '"><span>' + _weEsc(t.t.slice(0, 140)) + "</span></button>").join("") : '<p class="wx-none2">None in this document yet</p>') + "</div>";
}
function _wxRefPut(t, what) {
  _weBack(); _weSnap("link"); const names = _wxNames(t.p), lab = what === "label"; let n = t.name || (names.find((x) => /^_Ref/.test(x) && /\|n$/.test(x) === lab) || "").split("|")[0]; if (!n) { n = "_Ref" + String(Math.floor(1e8 + Math.random() * 9e8)); t.p.dataset.bm = names.concat(n + (lab ? "|n" : "")).join(" "); }
  const w = lab ? "text" : what, x = _wxEl(_wxRefHtml({ to: n, w: w, x: "…" })), at = WXX.at; if (at && at.isConnected) { at.replaceWith(x); _weChanged(); } else _wxPut(x); x.textContent = _wxRefText(t.p, w, n, x) || "…"; _wePagSoon();
}
const _wxRefBar = () => { const b = (n, f) => '<button type="button" onclick="' + f + '">' + n + "</button>", at = "_wxId('weFloat')._atom"; return b("Go there", "_wxGoPlace(_wxSpot(" + at + ".dataset.to))") + b("Change", "wxCrossRef(" + at + ")") + b("Remove", "wePicRemove()"); };

/* ---------- a box of words beside the text ---------- */
const WXB = { at: null, b: null };
const WX_SIDES = [["left", "Left"], ["right", "Right"], ["center", "Middle"], ["line", "In the line"]];
function _wxBoxCss(b) { const wide = _wePage(), full = wide.w - wide.ml - wide.mr; return "width:" + _wePx(Math.min(b.w || 180, Math.max(60, full))) + ";" + (b.h && b.a ? "min-height:" + _wePx(b.h) + ";" : "") + (b.ln ? "border:calc(var(--wk) * 1px) solid #000;" : "") + (b.fill ? "background:#" + b.fill + ";" : ""); }
const _wxBoxLines = (b) => b.ps.map((p) => { const s = p.sp || []; return '<span class="we-bl" style="' + (p.al ? "text-align:" + p.al + ";" : "") + (p.sz ? "font-size:" + _wePx(p.sz) + ";" : "") + (p.f ? "font-family:" + _weFont(p.f) + ";" : "") + (p.c ? "color:#" + p.c + ";" : "") + (p.b ? "font-weight:700;" : "") + (p.i ? "font-style:italic;" : "") + (p.u ? "text-decoration:underline;" : "") + "margin:" + _wePx(s[0] || 0) + " 0 " + _wePx(s[1] || 0) + ";line-height:" + (s[2] > 0 ? Math.max(1, 1.17 * s[2]).toFixed(3) : s[2] < 0 ? _wePx(-s[2]) : "1.2") + '">' + (_weEsc(p.x) || "&nbsp;") + "</span>"; }).join("");
function _wxBoxHtml(b) {
  if (b.x != null && b.at === "left") { const p = _wePage(); if (b.x > (p.w - p.ml - p.mr) * 0.45) b = Object.assign({}, b, { at: "right" }); } const keep = Object.assign({}, b); delete keep.a;
  return '<span class="we-atom we-box" contenteditable="false"' + (b.a ? ' data-a="' + _weEsc(b.a) + '"' : "") + ' data-at="' + b.at + '" data-box="' + _weEsc(JSON.stringify(keep)) + '" style="' + _wxBoxCss(b) + '">' + _wxBoxLines(b) + "</span>";
}
const _wxBoxOf = (a) => Object.assign(JSON.parse(a.dataset.box), a.dataset.a ? { a: a.dataset.a } : {});
function wxBox(atom) {
  if (!we) return; const s = getSelection().toString().trim(), base = _weStyleOf(we.data.default), b = atom ? _wxBoxOf(atom) : { ps: (s.length < 600 ? s : "").split(/\n+/).map((x) => ({ x: x, sz: base.sz, f: base.f, sp: [0, 0, 1] })), at: "right", ln: 1, w: 180, e: 1 }; WXB.at = atom || null; WXB.b = b; _weFloatHide(); _we58Modal("wxBoxPage", "Text box", _wxBoxBody, _wxBoxDone, atom ? "Done" : "Insert"); const page = _wxId("wxBoxPage"); _wxBoxSee();
  page.onclick = (e) => { const t = e.target.closest("button"); if (!t) return; const d = t.dataset, x = WXB.b; if (d.at) x.at = d.at; else if (d.wd) x.w = Math.round(_wxWide() * Number(d.wd)); else if (d.ln) x.ln = x.ln ? 0 : 1; else if (d.al) { x.ps.forEach((p) => (p.al = d.al)); x.chg = 1; } else if (d.fill != null) { x.fill = d.fill; } else if (d.look) { const on = !x.ps.every((p) => p[d.look]); x.ps.forEach((p) => (p[d.look] = on)); x.chg = 1; } else return; _wxBoxSee(); };
  const f = _wxId("wxBoxIn"); if (f) f.oninput = () => { const old = WXB.b.ps; WXB.b.ps = f.value.split("\n").map((x, i) => Object.assign({}, old[Math.min(i, old.length - 1)] || {}, { x: x })); WXB.b.chg = 1; f.style.height = "auto"; f.style.height = Math.min(220, f.scrollHeight) + "px"; _wxBoxSee(); };
}
function _wxBoxBody() {
  const b = WXB.b, seg = (k, list) => '<div class="wx-seg" role="group">' + list.map((x) => '<button type="button" data-' + k + '="' + x[0] + '">' + x[1] + "</button>").join("") + "</div>";
  return '<div class="wx-boxv" id="wxBoxSee"></div>' + (b.e ? '<textarea class="wx-eqi" id="wxBoxIn" rows="3" aria-label="Words in the box">' + _weEsc(b.ps.map((p) => p.x).join("\n")) + "</textarea>" : '<p class="wx-none2">Its words are kept as they are</p>') + (b.e ? '<div class="wx-seg" role="group">' + [["b", "<b>B</b>", "Bold"], ["i", "<i>I</i>", "Italic"]].map((x) => '<button type="button" data-look="' + x[0] + '" aria-label="' + x[2] + '">' + x[1] + "</button>").join("") + [["left", "al", "Align left"], ["center", "ac", "Centre"], ["right", "ar", "Align right"]].map((x) => '<button type="button" data-al="' + x[0] + '" aria-label="' + x[2] + '">' + wxIc(x[1], 20) + "</button>").join("") + "</div>" : "") +
    '<h3 class="wx-fh">Where it stands</h3>' + seg("at", WX_SIDES) + '<h3 class="wx-fh">Width</h3>' + seg("wd", [["0.25", "¼"], ["0.333", "⅓"], ["0.5", "½"], ["0.667", "⅔"], ["1", "Full"]]) + '<h3 class="wx-fh">Look</h3><button type="button" class="wx-sw1" role="switch" data-ln="1"><span>A line round it</span><i></i></button><div class="wx-sws">' + [["", "No colour"]].concat(WE58_SHADES.filter((c) => c[0])).map((c) => '<button type="button" class="wx-sw' + (c[0] ? "" : " wx-none") + '" data-fill="' + c[0] + '" aria-label="' + _weEsc(c[1]) + '" style="--sw:' + (c[0] ? "#" + c[0] : "transparent") + '"></button>').join("") + "</div>";
}
function _wxBoxSee() {
  const b = WXB.b, page = _wxId("wxBoxPage"), v = _wxId("wxBoxSee"), q = (s, f) => page.querySelectorAll(s).forEach((e) => e.setAttribute(e.getAttribute("role") === "switch" ? "aria-checked" : "aria-pressed", String(!!f(e.dataset)))), wide = _wxWide(); v.style.setProperty("--wk", Math.min(1, (v.clientWidth - 40) / (wide * WE_PX)).toFixed(3)); const line = '<i class="wx-ln"></i>';
  v.innerHTML = '<div class="wx-boxp">' + (b.at === "line" ? '<i class="wx-ln wx-sh"></i>' : "") + _wxBoxHtml(b) + line.repeat(b.at === "line" ? 2 : 6) + "</div>"; q("[data-at]", (d) => d.at === b.at); q("[data-wd]", (d) => Math.abs(d.wd * wide - b.w) < 4); q("[data-ln]", () => b.ln); q("[data-fill]", (d) => d.fill === (b.fill || "")); q("[data-al]", (d) => b.ps.every((p) => (p.al || "left") === d.al)); q("[data-look]", (d) => b.ps.every((p) => p[d.look])); page.querySelector(".we58-ok").disabled = !b.ps.some((p) => String(p.x).trim());
}
function _wxBoxDone() {
  const b = WXB.b, at = WXB.at, now = at && at.isConnected; if (now && JSON.stringify(Object.assign({}, b, { chg: undefined })) === JSON.stringify(_wxBoxOf(at))) return; delete b.x; b.h = 0; const n = _wxEl(_wxBoxHtml(Object.assign({}, b, now ? {} : { a: "" }))); _weBack(); _weSnap("equation"); if (now) { n.dataset.chg = "1"; at.replaceWith(n); _weChanged(); _wePagSoon(); } else { const p = b.at === "line" ? null : _weSelParas()[0]; if (p && p.parentNode === _weDoc()) { p.insertBefore(n, p.firstChild); _weChanged(); _wePagSoon(); } else _wxPut(n); }
}
// only what was changed is sent, so the rest of a box from the file stays as its maker left it
function _wxBoxPlan(n) {
  const d = n.dataset; if (d.a && !d.chg) return { a: d.a }; const b = JSON.parse(d.box), line = (p) => { const o = { x: p.x }; ["al", "b", "i"].forEach((x) => { if (p[x] != null && (b.chg || p[x])) o[x] = p[x]; }); return o; }, o = { at: b.at, w: b.w, h: Math.ceil(n.offsetHeight / (_weK() * WE_PX)) || 40, ln: b.ln ? 1 : 0, fill: b.fill || "" };
  if (b.chg || !d.a) o.ps = b.ps.map(line); return d.a ? { a: d.a, box: o } : { box: o };
}
const _wxBoxBar = () => { const b = (n, f) => '<button type="button" onclick="' + f + '">' + n + "</button>"; return b("Change", "wxBox(_wxId('weFloat')._atom)") + b("Remove", "wePicRemove()"); };

