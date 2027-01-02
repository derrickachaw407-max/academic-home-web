/* Comments and tracked changes. In the page a change is a span (we-in, we-out) with who and when, and a comment is a span (we-cm) with its
   numbers; the comments themselves are in we.data.rv. Marks are read from the file, made while writing when marking is on, and saved as Word's own. */
const WXR = { open: [], at: null, pre: null, old: null, ends: null, mode: "" };
const _wxRv = () => we.data.rv || (we.data.rv = { c: [], c0: "[]", on: false, on0: false, n: 0 });
const _wxOn = () => !!(we && we.data && we.data.rv && we.data.rv.on);
const _wxMe = () => String((typeof currentUser !== "undefined" && currentUser && currentUser.name) || "").trim().slice(0, 80) || "You";
const _wxInit = (n) => { const w = String(n || "").trim().split(/\s+/).filter(Boolean); return (w.length > 1 ? [...w[0]][0] + [...w[w.length - 1]][0] : [...(w[0] || "?")].slice(0, 2).join("")).toUpperCase(); };
const _wxStamp = () => new Date().toISOString().replace(/\.\d+Z$/, "Z");
function _wxWhen(s) {
  const d = new Date(s || ""); if (isNaN(d)) return ""; const now = new Date(), day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(), ago = Math.round((day(now) - day(d)) / 864e5), l = document.documentElement.lang || "en";
  const t = d.toLocaleTimeString(l, { hour: "numeric", minute: "2-digit" });
  if (ago === 0 || ago === 1) { const w = new Intl.RelativeTimeFormat(l, { numeric: "auto" }).format(-ago, "day"); return w[0].toUpperCase() + w.slice(1) + ", " + t; }
  return d.toLocaleDateString(l, { day: "numeric", month: "short", year: d.getFullYear() === now.getFullYear() ? undefined : "numeric" }) + ", " + t;
}

/* ---------- drawn from the file ---------- */
function _wxLoadRv() {
  const d = we.data, c = (d.comments || []).map((x) => ({ id: x.id, by: x.by, ini: x.ini, at: x.at, text: x.text, re: x.re || "", done: x.done ? 1 : 0 }));
  d.rv = { c: c, on: !!d.track, on0: !!d.track, n: 0 }; d.rv.c0 = JSON.stringify(c); delete d.comments; WXR.open = []; WXR.at = WXR.pre = null;
}
const _wxTag = (cls, m) => '<span class="' + cls + '" role="' + (cls === "we-in" ? "insertion" : "deletion") + '" data-by="' + _weEsc(m[0]) + '" data-at="' + _weEsc(m[1]) + '">';
function _wxRuns(runs) {
  return (runs || []).map((r) => {
    if (r.cs) { WXR.open.push({ id: r.cs, n: 0 }); return ""; }
    if (r.ce) { const i = WXR.open.findIndex((x) => x.id === r.ce), o = WXR.open[i]; if (i >= 0) WXR.open.splice(i, 1); const re = _wxRv().c.some((c) => c.id === r.ce && c.re); return o && !o.n ? '<span class="we-cm we-cm0' + (re ? " we-cmr" : "") + '" data-cm="' + _weEsc(r.ce) + '">\u200b</span>' : ""; }
    let h = _weRunHtml(r);
    if (r.fc) h = '<span class="we-fc" data-by="' + _weEsc(r.fc[0]) + '" data-at="' + _weEsc(r.fc[1]) + '" data-was="' + _weEsc(JSON.stringify(r.was || {})) + '">' + h + "</span>";
    if (r.del) h = _wxTag("we-out", r.del) + h + "</span>";
    if (r.ins) h = _wxTag("we-in", r.ins) + h + "</span>";
    if (WXR.open.length) { WXR.open.forEach((x) => x.n++); h = '<span class="we-cm" data-cm="' + WXR.open.map((x) => _weEsc(x.id)).join(" ") + '">' + h + "</span>"; }
    return h;
  }).join("");
}
const _wxPAttr = (b) => ["pins", "pdel", "pfc"].filter((k) => b[k]).map((k) => 'data-' + k + '="' + _weEsc(b[k][0] + "|" + b[k][1]) + '"').concat(b.pwas ? ['data-pwas="' + _weEsc(JSON.stringify(b.pwas)) + '"'] : []);

/* ---------- written for the file ---------- */
// what a run carries: its marks, and a look that was settled
function _wxMarksOf(node, p, o) {
  o.ins = o.del = o.fd = null;
  for (let a = node.parentNode; a && a !== p; a = a.parentNode) {
    const c = a.classList; if (!c) continue; const m = a.dataset.by + "|" + a.dataset.at;
    if (!o.ins && c.contains("we-in")) o.ins = m; else if (!o.del && c.contains("we-out")) o.del = m; if (a.dataset.fd) o.fd = 1;
  }
  return o;
}
const _wxPair = (s) => { const i = s.lastIndexOf("|"); return [s.slice(0, i), s.slice(i + 1)]; };
function _wxPlanOut(P, t) { // names back to what the server reads
  P.runs.forEach((r) => { ["ins", "del"].forEach((k) => { if (r[k]) r[k] = _wxPair(r[k]); else delete r[k]; }); if (!r.fd) delete r.fd; });
  ["pins", "pdel"].forEach((k) => { if (t[k]) P[k] = _wxPair(t[k]); }); if (t.fd) P.fd = 1; if (t.fr) P.fr = 1; return P;
}
// where each comment starts and ends in the document
function _wxEnds() {
  if (WXR.ends) return WXR.ends; const m = new Map(), first = {}, last = {}, put = (e, k, id) => { const x = m.get(e) || { s: [], e: [] }; x[k].push(id); m.set(e, x); };
  _weDoc().querySelectorAll(".we-cm").forEach((e) => e.dataset.cm.split(" ").forEach((id) => { if (!first[id]) first[id] = e; if (!last[id] || !last[id].contains(e)) last[id] = e; }));
  Object.keys(first).forEach((id) => { put(first[id], "s", id); put(last[id], "e", id); });
  WXR.ends = m; Promise.resolve().then(() => (WXR.ends = null)); return m;
}
const _wxAnchored = () => { const s = new Set(); _weDoc().querySelectorAll(".we-cm").forEach((e) => e.dataset.cm.split(" ").forEach((x) => s.add(x))); return s; };
function _wxComments() { const s = _wxAnchored(); return _wxRv().c.filter((c) => s.has(c.id) || (c.re && s.has(c.re))).filter((c) => c.text || !c.fresh); }
function _wxPlanRv(plan) {
  plan.marks = 1; const r = _wxRv(), c = _wxComments().map((x) => ({ id: x.id, by: x.by, ini: x.ini, at: x.at, text: x.text, re: x.re, done: x.done }));
  if (JSON.stringify(c) !== r.c0) plan.comments = c; if (r.on !== r.on0) plan.track = r.on; const rows = Array.from(_weDoc().querySelectorAll(".we-tbl[data-id] tr[data-r0]:not([data-tr])"), (x) => x.closest(".we-tbl").dataset.id + ":" + x.dataset.r0); if (rows.length) plan.rows_done = rows;
}

/* ---------- a paragraph as a row of signs, each knowing where it stands ---------- */
function _wxTok(p) {
  const out = [], go = (n) => {
    for (let c = n.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3) { let i = 0; for (const ch of c.nodeValue) { if (ch !== "\u200b") { const l = out[out.length - 1]; if (l && l.n === c && l.i + l.c.length === i && /^[\p{M}\u200d\ufe0e\ufe0f]$/u.test(ch)) l.c += ch; else out.push({ c: ch, n: c, i: i }); } i += ch.length; } }
      else if (c.nodeType === 1) { if (c.classList.contains("we-atom")) out.push({ c: "\ufffc" + (c.dataset.m || c.dataset.pic || c.dataset.cite || c.textContent), n: c, i: -1 }); else if (c.classList.contains("we-gap")) continue; else if (c.tagName === "BR") out.push({ c: "\n", n: c, i: -1 }); else go(c); }
    }
  };
  go(p); const l = out[out.length - 1]; if (l && l.c === "\n" && l.n.nodeType === 1) out.pop(); return out;
}
function _wxAt(t, node, off) {
  const r = document.createRange(); r.setStart(node, off); let k = 0;
  while (k < t.length) { const x = t[k], after = x.n === node ? x.i >= off : x.i < 0 ? r.comparePoint(x.n.parentNode, Array.prototype.indexOf.call(x.n.parentNode.childNodes, x.n)) >= 0 : r.comparePoint(x.n, x.i) >= 0; if (after) break; k++; }
  return k;
}
const _wxInside = (n, cls, p) => { const e = (n.nodeType === 1 ? n : n.parentNode).closest("." + cls); return e && p.contains(e) ? e : null; };
const _wxMine = (e) => e && e.dataset.by === _wxMe();
// the signs from a to b as whole nodes, last first, so that those before them keep their places
function _wxParts(t, a, b) {
  const out = []; let k = b - 1;
  while (k >= a) { const x = t[k]; let j = k; if (x.i < 0) { out.push(x.n); k--; continue; } while (j > a && t[j - 1].n === x.n) j--; let n = x.n; const end = x.i + x.c.length, st = t[j].i; if (end < n.nodeValue.length) n.splitText(end); if (st > 0) n = n.splitText(st); out.push(n); k = j - 1; }
  return out;
}
const _wxSpan = (cls, by, at) => { const d = document.createElement("div"); d.innerHTML = _wxTag(cls, [by || _wxMe(), at || _wxStamp()]) + "</span>"; return d.firstChild; };
const _wxWrap = (n, w) => { n.parentNode.insertBefore(w, n); w.appendChild(n); return w; };
const _wxUnwrap = (e) => { while (e.firstChild) e.parentNode.insertBefore(e.firstChild, e); e.remove(); };
// the paragraph's own child after a place in it, its looks split so that something can stand between
function _wxCut(p, node, off) {
  let n = node, after = null;
  if (n.nodeType === 3) { if (off <= 0) after = n; else if (off >= n.nodeValue.length) after = null; else after = n.splitText(off); if (n.parentNode === p) return after || n.nextSibling; if (!after) after = n.nextSibling; n = n.parentNode; }
  else { after = n.childNodes[off] || null; if (n === p) return after; }
  for (;;) { const up = n.parentNode; let next; if (!after) next = n.nextSibling; else if (after === n.firstChild) next = n; else { const c = n.cloneNode(false); while (after) { const x = after.nextSibling; c.appendChild(after); after = x; } up.insertBefore(c, n.nextSibling); next = c; } if (up === p) return next; after = next; n = up; }
}
// a node taken out of a mark around it, which goes on at both sides
function _wxOut(node, mark) {
  const r = document.createRange(), tail = mark.cloneNode(false), mid = mark.cloneNode(false); r.setStartAfter(node); r.setEnd(mark, mark.childNodes.length); tail.appendChild(r.extractContents());
  r.setStartBefore(node); r.setEnd(mark, mark.childNodes.length); mid.appendChild(r.extractContents()); mark.after(mid, tail); [mark, tail].forEach((x) => { if (!x.textContent.length && !x.querySelector(".we-atom, br")) x.remove(); }); const first = mid.firstChild; _wxUnwrap(mid); return first;
}
function _wxMarkIns(p, t, a, b, by, at) {
  let last = null;
  _wxParts(t, a, b).forEach((n) => {
    last = last || n; for (const cls of ["we-out", "we-in"]) { const e = _wxInside(n, cls, p); if (e && !(cls === "we-in" && (by ? e.dataset.by === by : _wxMine(e)))) _wxOut(n, e); }
    if (!_wxInside(n, "we-in", p)) _wxWrap(n, _wxSpan("we-in", by, at));
  });
  return last;
}
function _wxMarkDel(p, t, a, b, by, at) {
  const parts = _wxParts(t, a, b); let first = null, last = null;
  parts.forEach((n) => {
    if (_wxInside(n, "we-out", p)) { first = n; last = last || n; return; } const i = _wxInside(n, "we-in", p);
    if (i && (by ? i.dataset.by === by : _wxMine(i))) { n.remove(); if (!i.textContent && !i.querySelector(".we-atom")) i.remove(); return; }
    _wxWrap(n, _wxSpan("we-out", by, at)); first = n; last = last || n;
  });
  return { first: first, last: last };
}
// words that were there, put back as struck out: each with the looks it had
function _wxStruck(old, t, a, b, by, at) {
  const f = document.createDocumentFragment(); let k = a;
  while (k < b) {
    const x = t[k]; let j = k + 1; if (x.i >= 0) while (j < b && t[j].n === x.n) j++; const i = _wxInside(x.n, "we-in", old);
    if (i && (by ? i.dataset.by === by : _wxMine(i)) && !_wxInside(x.n, "we-out", old)) { k = j; continue; }
    let n = x.i < 0 ? x.n.cloneNode(true) : document.createTextNode(t.slice(k, j).map((y) => y.c).join("")); if (!_wxInside(x.n, "we-out", old)) { const s = _wxSpan("we-out", by, at); s.appendChild(n); n = s; }
    for (let e = x.n.parentNode; e && e !== old; e = e.parentNode) { const c = e.cloneNode(false); c.appendChild(n); n = c; }
    f.appendChild(n); k = j;
  }
  return f;
}
// neighbours that say the same thing become one
function _wxTidy(p) {
  const same = (a, b) => a && b && a.nodeType === 1 && b.nodeType === 1 && a.tagName === b.tagName && a.tagName !== "BR" && !/\bwe-(atom|cm0)\b/.test(a.className + b.className) && a.attributes.length === b.attributes.length &&
    Array.from(a.attributes).every((x) => b.getAttribute(x.name) === x.value || (x.name === "data-at" && /we-(in|out)/.test(a.className) && Math.abs(new Date(x.value) - new Date(b.getAttribute("data-at"))) < 6e5));
  const go = (n) => { for (let c = n.firstChild; c;) { const x = c.nextSibling; if (same(c, x)) { while (x.firstChild) c.appendChild(x.firstChild); x.remove(); continue; } if (c.nodeType === 1 && !c.classList.contains("we-atom")) { if (/\bwe-(in|out|cm|fc)\b/.test(c.className) && !c.firstChild) { c.remove(); c = x; continue; } go(c); } c = x; } };
  go(p);
}
const _wxCaret = (n, end) => { const s = getSelection(), r = document.createRange(); if (n.nodeType === 3) r.setStart(n, end ? n.nodeValue.length : 0); else if (end) r.setStartAfter(n); else r.setStartBefore(n); r.collapse(true); s.removeAllRanges(); s.addRange(r); };

/* ---------- marks made while writing ---------- */
const _wxEmpty = (p) => !_wxTok(p).length;
// two paragraphs made one: the first keeps its look unless it is empty
function _wxJoin(p) {
  const n = p.nextElementSibling; if (!n || !n.classList.contains("we-p") || n.classList.contains("we-lockp")) { delete p.dataset.pins; delete p.dataset.pdel; return null; }
  if (_wxEmpty(p)) { p.remove(); return n; }
  const l = p.lastChild; if (l && l.nodeName === "BR") l.remove(); if (!_wxEmpty(n)) while (n.firstChild) p.appendChild(n.firstChild);
  ["pins", "pdel"].forEach((k) => { if (n.dataset[k]) p.dataset[k] = n.dataset[k]; else delete p.dataset[k]; }); _wxTakeBreak(p, n); n.remove(); return p;
}
const _wxParas = (r) => { const a = _weParaOf(r.startContainer), b = _weParaOf(r.endContainer); return Array.prototype.filter.call(_weDoc().querySelectorAll(".we-p"), (p) => (p === a || p === b || r.intersectsNode(p)) && !p.classList.contains("we-lockp")); };
// the chosen words struck out instead of taken away
function _wxStrike(r, back) {
  const ps = _wxParas(r); if (!ps.length) return; const box = ps[0].parentNode, one = ps.filter((p) => p.parentNode === box).length === ps.length; let first = null, last = null;
  const cut = ps.map((p) => { const t = _wxTok(p); return [p, t, p.contains(r.startContainer) ? _wxAt(t, r.startContainer, r.startOffset) : 0, p.contains(r.endContainer) ? _wxAt(t, r.endContainer, r.endOffset) : t.length]; });
  cut.forEach(([p, t, a, b], i) => { const was = b < t.length ? t[b] : null, at = a > 0 ? t[a - 1] : null, m = _wxMarkDel(p, t, a, b); if (i === 0) first = at ? { aft: at } : m.first || { inp: p }; last = m.last || last || (at ? { aft: at } : was ? { bef: was } : { inp: p }); });
  if (one) for (let i = ps.length - 2; i >= 0; i--) { const p = ps[i]; if (p.dataset.pins && _wxPair(p.dataset.pins)[0] === _wxMe()) _wxJoin(p); else if (!p.dataset.pdel) p.dataset.pdel = _wxMe() + "|" + _wxStamp(); }
  ps.forEach((p) => p.isConnected && (_weFixEmpty(p)));
  const x = back ? first : last; if (x.inp) _wxCaret2(x.inp.isConnected ? x.inp : ps.find((p) => p.isConnected) || _weDoc().querySelector(".we-p")); else if (x.aft) _wxPlaceBy(x.aft, true); else if (x.bef) _wxPlaceBy(x.bef, false); else if (x.isConnected) _wxCaret(x, !back);
}
const _wxPlaceBy = (t, after) => { if (t.i < 0) return _wxCaret(t.n, after); const s = getSelection(), r = document.createRange(); r.setStart(t.n, Math.min(t.n.nodeValue.length, after ? t.i + t.c.length : t.i)); r.collapse(true); s.removeAllRanges(); s.addRange(r); };
const _wxCaret2 = (p) => { const s = getSelection(), r = document.createRange(); r.setStart(p, 0); r.collapse(true); s.removeAllRanges(); s.addRange(r); };
// before the browser changes the words. True: it has been done here
function _wxPre(e) {
  if (!_wxOn() || WXR.pre) return false; const s = getSelection(); if (!s.rangeCount) return false; const r = s.getRangeAt(0), t = e.inputType || "", p = _weParaOf(r.startContainer); if (!p || !_weDoc().contains(p)) return false;
  const late = e.isComposing || /Composition|Replacement/.test(t), del = /^delete/.test(t);
  if (!r.collapsed && !late && !/^format/.test(t)) { _weSnap("delete"); _wxStrike(r.cloneRange(), del && !/Forward/.test(t)); if (del) { _wxDone(p); return true; } }
  else if (r.collapsed && del && !late) {
    const tk = _wxTok(p), k = _wxAt(tk, r.startContainer, r.startOffset), back = !/Forward/.test(t);
    if (back ? k === 0 : k === tk.length) {
      const a = back ? p.previousElementSibling : p, b = back ? p : p.nextElementSibling; if (!a || !b || !a.classList.contains("we-p") || !b.classList.contains("we-p") || /we-lockp/.test(a.className + b.className)) return back ? !p.dataset.list : true;
      _weSnap("delete"); const at = _wxTok(a), l = at[at.length - 1];
      if (a.dataset.pins && _wxPair(a.dataset.pins)[0] === _wxMe()) { const j = _wxJoin(a); if (back) { if (l && l.n.isConnected) _wxPlaceBy(l, true); else _wxCaret2(j); } }
      else { if (!a.dataset.pdel) a.dataset.pdel = _wxMe() + "|" + _wxStamp(); if (back) { if (l) _wxPlaceBy(l, true); else _wxCaret2(a); } else { const n = _wxTok(b)[0]; if (n) _wxPlaceBy(n, false); else _wxCaret2(b); } }
      _wxDone(p); return true;
    }
  }
  const now = getSelection().rangeCount && _weParaOf(getSelection().getRangeAt(0).startContainer);
  WXR.pre = { p: now || p, old: (now || p).cloneNode(true), n: _weDoc().querySelectorAll(".we-p").length, fwd: /Forward/.test(t) }; return false;
}
const _wxDone = (p) => { _weNormalize(); _weRenumber(); _weKeep(); _weChanged(); _wePagSoon(); };
// after it: what came in is marked, what went is put back struck out
function _wxPost() {
  const x = WXR.pre; WXR.pre = null; if (!x || !_wxOn()) return; const s = getSelection(), p = s.rangeCount ? _weParaOf(s.getRangeAt(0).startContainer) : null;
  if (!p || p !== x.p || _weDoc().querySelectorAll(".we-p").length !== x.n) return _wxCompare(we.undo.length ? we.undo[we.undo.length - 1].html : "");
  const O = _wxTok(x.old), N = _wxTok(p), r = s.getRangeAt(0); let c = _wxAt(N, r.startContainer, r.startOffset), e = 0, k = 0;
  while (e < Math.min(O.length, N.length - c) && O[O.length - 1 - e].c === N[N.length - 1 - e].c) e++; if (e < N.length - c) c = N.length - e;
  const od = O.length - e; while (k < Math.min(od, c) && O[k].c === N[k].c) k++; if (k === od && k === c) return;
  const keep = k > 0 ? N[k - 1] : null, putIn = k < c; let last = putIn ? _wxMarkIns(p, N, k, c) : null, struck = k < od ? _wxStruck(x.old, O, k, od) : null, sf = null, sl = null;
  if (struck && struck.firstChild) {
    sf = struck.firstChild; sl = struck.lastChild; let at;
    if (putIn) { let q = _wxFirstIn(p, last, c - k); at = _wxCut(p, q, 0); } else if (keep) at = keep.i < 0 ? _wxCut(p, keep.n.parentNode, Array.prototype.indexOf.call(keep.n.parentNode.childNodes, keep.n) + 1) : _wxCut(p, keep.n, keep.i + keep.c.length); else at = p.firstChild;
    const br = p.lastChild; if (!N.length && br && br.nodeName === "BR") { br.remove(); at = null; } p.insertBefore(struck, at);
  }
  // the cursor: after what came in; before what was struck out going back, after it going on
  const t2 = _wxTok(p), txt = (n) => t2.find((y) => n.contains ? n.contains(y.n) : n === y.n); if (last) _wxCaret(last, true); else if (sf) { if (x.fwd) { const z = t2.filter((y) => sl.contains(y.n)).pop(); z ? _wxPlaceBy(z, true) : _wxCaret(sl, true); } else if (keep && keep.n.isConnected) _wxPlaceBy(keep, true); else { const z = txt(sf); z ? _wxPlaceBy(z, false) : _wxCaret2(p); } }
  _wxSeam(p);
}
const _wxFirstIn = (p, last, n) => { const t = _wxTok(p); let i = t.length - 1; while (i >= 0 && t[i].n !== last) i--; return t[Math.max(0, i - n + 1)].n; };
// joins neighbours without losing the cursor
function _wxSeam(p) {
  const s = getSelection(), r = s.rangeCount ? s.getRangeAt(0) : null, n = r && r.startContainer, o = r && r.startOffset; _wxTidy(p); _weFixEmpty(p);
  if (n && n.isConnected && n.nodeType === 3) { const c = document.createRange(); c.setStart(n, Math.min(o, n.nodeValue.length)); c.collapse(true); s.removeAllRanges(); s.addRange(c); }
}
// Enter: the new end of a paragraph is marked as put in
function _wxEntered(a, b) { if (!_wxOn() || !a || !b) return; ["pins", "pdel"].forEach((k) => { if (a.dataset[k]) b.dataset[k] = a.dataset[k]; delete a.dataset[k]; }); a.dataset.pins = _wxMe() + "|" + _wxStamp(); }

// what a tool did (paste, replace, Ramz): every difference from before is marked, once the tool has finished
function _wxLate() { clearTimeout(WXR.t); WXR.t = setTimeout(() => { const h = WXR.old; WXR.old = null; if (!h || !_wxOn()) return; const t = document.createElement("template"); t.innerHTML = h; if (_wxLive(t.content) === _wxLive(_weDoc()) && !_weDoc().querySelector(".we-atom")) return; const s = _weSelSave(); _wxCompare(h); _weSelLoad(s); _weNormalize(); _weRenumber(); _weChanged(); _wePagSoon(); _wxList(); }, 0); }
// the words as they read with the changes accepted
function _wxLive(root) { if (!root.querySelector(".we-out, .we-gap")) return root.innerText != null ? root.innerText : root.textContent; let s = ""; const go = (n) => n.childNodes.forEach((c) => { if (c.nodeType === 3) s += c.nodeValue; else if (c.nodeType === 1 && !/\bwe-(out|gap)\b/.test(c.className)) { if (c.tagName === "BR") s += "\n"; else go(c); if (/^(P|TD|DIV)$/.test(c.tagName)) s += "\n"; } }); go(root); return s; }

/* ---------- two versions compared ---------- */
// the longest run in the same order: pairs [i, j]. Past a size that would hold up the phone, only what is alike at both ends counts
function _wxLcs(a, b, eq) {
  let s = 0, e = 0; const out = []; while (s < a.length && s < b.length && eq(a[s], b[s])) { out.push([s, s]); s++; } while (e < a.length - s && e < b.length - s && eq(a[a.length - 1 - e], b[b.length - 1 - e])) e++;
  const n = a.length - s - e, m = b.length - s - e;
  if (n && m && n * m <= 6e6) { const w = m + 1, T = new Uint16Array((n + 1) * w); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i * w + j] = eq(a[s + i], b[s + j]) ? T[(i + 1) * w + j + 1] + 1 : Math.max(T[(i + 1) * w + j], T[i * w + j + 1]); for (let i = 0, j = 0; i < n && j < m;) { if (eq(a[s + i], b[s + j])) out.push([s + i++, s + j++]); else if (T[(i + 1) * w + j] >= T[i * w + j + 1]) i++; else j++; } }
  for (let k = e; k > 0; k--) out.push([a.length - k, b.length - k]); return out;
}
const _wxWords = (t) => { const out = []; t.forEach((x, i) => { const w = /^[\p{L}\p{N}\p{M}\x27’-]/u.test(x.c) && !/[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff]/.test(x.c), l = out[out.length - 1]; if (w && l && l.w && l.b === i) { l.s += x.c; l.b = i + 1; } else out.push({ s: x.c, a: i, b: i + 1, w: w }); }); return out; };
function _wxMarkPair(o, n, by, at) {
  const O = _wxTok(o), N = _wxTok(n), a = _wxWords(O), b = _wxWords(N), L = _wxLcs(a, b, (x, y) => x.s === y.s).concat([[a.length, b.length]]), ops = []; let i = 0, j = 0;
  L.forEach(([x, y]) => { if (x > i || y > j) ops.push([i < a.length ? a[i].a : O.length, x > i ? a[x - 1].b : i < a.length ? a[i].a : O.length, j < b.length ? b[j].a : N.length, y > j ? b[y - 1].b : j < b.length ? b[j].a : N.length]); i = x + 1; j = y + 1; });
  ops.reverse().forEach(([oa, ob, na, nb]) => {
    const f = ob > oa ? _wxStruck(o, O, oa, ob, by, at) : null; if (nb > na) _wxMarkIns(n, N, na, nb, by, at); if (!f || !f.firstChild) return;
    const k = na > 0 ? N[na - 1] : null, t = k ? null : n.firstChild; if (!N.length) { n.replaceChildren(f); return; }
    n.insertBefore(f, k ? (k.i < 0 ? _wxCut(n, k.n.parentNode, Array.prototype.indexOf.call(k.n.parentNode.childNodes, k.n) + 1) : _wxCut(n, k.n, k.i + k.c.length)) : t);
  });
  if (ops.length) _wxTidy(n);
}
const _wxPlain2 = (p) => _wxTok(p).filter((x) => !_wxInside(x.n, "we-out", p)).map((x) => x.c).join("");
function _wxAlike(a, b) { const A = _wxWordsOf(a), B = _wxWordsOf(b); if (!A.length || !B.length) return 0; const m = new Map(); A.forEach((x) => m.set(x, (m.get(x) || 0) + 1)); let n = 0; B.forEach((x) => { const c = m.get(x); if (c) { n++; m.set(x, c - 1); } }); return (2 * n) / (A.length + B.length); }
// every difference between an earlier state of the document and this one, marked in this one
function _wxCompare(html, by, at) {
  if (!html) return; const t = document.createElement("template"); t.innerHTML = typeof html === "string" ? html : ""; const old = typeof html === "string" ? t.content : html, doc = _weDoc(), pick = (r) => Array.prototype.filter.call(r.querySelectorAll(".we-p"), (p) => !p.closest(".we-toc, .we-locked") && !p.classList.contains("we-lockp"));
  const A = pick(old), B = pick(doc), ka = A.map(_wxPlain2), kb = B.map(_wxPlain2), me = (by || _wxMe()) + "|" + (at || _wxStamp()), L = _wxLcs(ka, kb, (x, y) => x === y).concat([[A.length, B.length]]); let i = 0, j = 0, prev = null;
  const gone = (o) => { const c = document.importNode(o, true), tk = _wxTok(c); _wxMarkDel(c, tk, 0, tk.length, by, at); if (_wxEmpty(c) && o.dataset.pins) return; c.dataset.pdel = me; if (c.dataset.id && doc.querySelector('[data-id="' + CSS.escape(c.dataset.id) + '"]')) { c.dataset.from = c.dataset.id; delete c.dataset.id; } const cell = o.closest(".we-cell"); if (prev && !(cell && !prev.closest(".we-cell"))) prev.after(c); else if (B[0]) B[0].before(c); else doc.prepend(c); prev = c; };
  const came = (n) => { const tk = _wxTok(n); _wxMarkIns(n, tk, 0, tk.length, by, at); if (!n.dataset.pins && !n.dataset.pdel) n.dataset.pins = me; prev = n; };
  L.forEach(([x, y]) => {
    const as = A.slice(i, x), bs = B.slice(j, y), score = as.map((_, p) => bs.map((_, q) => (as.length * bs.length > 4e4 ? 0 : _wxAlike(ka[i + p], kb[j + q])))); let q0 = 0;
    const pairs = []; if (as.length === bs.length && as.length === 1) pairs.push([0, 0]); else as.forEach((_, p) => { let best = -1, v = 0.45; for (let q = q0; q < bs.length; q++) if (score[p][q] > v) { v = score[p][q]; best = q; } if (best >= 0) { pairs.push([p, best]); q0 = best + 1; } });
    let p = 0, q = 0; pairs.concat([[as.length, bs.length]]).forEach(([u, v]) => { while (p < u) gone(as[p++]); while (q < v) came(bs[q++]); if (u < as.length) { _wxMarkPair(as[u], bs[v], by, at); prev = bs[v]; p = u + 1; q = v + 1; } });
    if (y < B.length) prev = B[y]; i = x + 1; j = y + 1;
  });
}

/* ---------- the list of changes and comments, in the order they stand ---------- */
function _wxChanges() {
  const out = []; let g = null;
  const add = (k, by, at, x, text) => { const turn = g && g.k !== k; if (!g || g.by !== by || g.one || (turn && g.turned) || k === "fc") { g = { k: k, by: by, at: at, parts: [], one: k === "fc", was: "", now: "" }; out.push(g); } else if (turn) g.turned = true; g.parts.push(x); if (at > g.at) g.at = at; if (k === "del") g.was += text; else if (k === "ins") g.now += text; else g.now += text; g.k2 = k; };
  const name = (e) => (e.classList.contains("we-eq") ? " " + WXQ.line(e.dataset.m) + " " : /we-(pic|img)/.test(e.className) ? " [picture] " : e.textContent);
  const words = (e) => { let s = ""; const w = (n) => n.childNodes.forEach((c) => { if (c.nodeType === 3) s += c.nodeValue.replace(/\u200b/g, ""); else if (c.nodeType === 1) { if (c.classList.contains("we-atom")) s += name(c); else if (c.tagName === "BR") s += " "; else w(c); } }); w(e); return s; };
  const go = (n) => {
    for (let c = n.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3) { if (c.nodeValue.replace(/\u200b/g, "")) g = null; continue; } if (c.nodeType !== 1) continue; const k = c.classList;
      if (k.contains("we-in") && c.querySelector(".we-out")) { go2(c); continue; }
      if (k.contains("we-in")) add("ins", c.dataset.by, c.dataset.at, c, words(c)); else if (k.contains("we-out")) add("del", c.dataset.by, c.dataset.at, c, words(c)); else if (k.contains("we-fc")) { add("fc", c.dataset.by, c.dataset.at, c, words(c)); g = null; }
      else if (k.contains("we-atom")) g = null; else if (c.tagName === "TR" && c.dataset.tr) { const [t, b, a] = c.dataset.tr.split("|"); g = null; add(t === "del" ? "del" : "ins", b, a, c, words(c).trim()); g.row = true; g = null; } else if (k.contains("we-locked")) g = null; else if (k.contains("we-p")) para(c); else go(c);
    }
  };
  const go2 = (i) => { i.querySelectorAll(".we-out").forEach((d) => add("del", d.dataset.by, d.dataset.at, d, words(d))); const rest = i.cloneNode(true); rest.querySelectorAll(".we-out").forEach((d) => d.remove()); if (words(rest)) add("ins", i.dataset.by, i.dataset.at, i, words(rest)); };
  const para = (p) => {
    if (p.dataset.pfc) { const [b, a] = _wxPair(p.dataset.pfc); g = null; add("fc", b, a, { p: p, k: "pfc" }, words(p)); g = null; }
    go(p); const e = p.dataset.pins ? "pins" : p.dataset.pdel ? "pdel" : ""; if (!e) return void (g = null); const [b, a] = _wxPair(p.dataset[e]); add(e === "pins" ? "ins" : "del", b, a, { p: p, k: e }, " ¶ ");
  };
  go(_weDoc()); return out;
}
const _wxAtEl = (x) => (x.p ? x.p : x);
function _wxItems() {
  const out = _wxChanges().map((c, i) => ({ c: c, el: _wxAtEl(c.parts[0]), key: "c" + i })), seen = new Set(), by = {}; _wxRv().c.forEach((c) => (by[c.id] = c));
  _weDoc().querySelectorAll(".we-cm").forEach((e) => e.dataset.cm.split(" ").forEach((id) => { const c = by[id]; if (!c || c.re || seen.has(id)) return; seen.add(id); out.push({ n: c, el: e, key: "n" + id }); }));
  return out.sort((a, b) => { if (a.el === b.el) return a.n ? 1 : -1; const p = a.el.compareDocumentPosition(b.el); return p & 16 ? (a.n ? -1 : 1) : p & 8 ? (b.n ? 1 : -1) : p & 4 ? -1 : 1; });
}
function _wxSay(c) {
  const q = (s) => { s = s.replace(/\s*¶\s*/g, " ").replace(/\s+/g, " ").trim(); const w = s.split(" "); return "“" + (w.length > 40 ? w.slice(0, 28).join(" ") + " … " + w.slice(-8).join(" ") : s) + "”"; }, has = (s) => s.replace(/[¶\s]/g, "");
  if (c.row) return [c.k === "del" ? "Row taken out" : "Row added"]; if (c.k === "fc") return ["Look changed", q(c.now)];
  if (has(c.was) && has(c.now)) return ["Changed", q(c.was), _wxT("to@changed"), q(c.now)]; if (has(c.was)) return ["Removed", q(c.was)]; if (has(c.now)) return ["Added", q(c.now)];
  return [c.k === "del" ? "Paragraphs joined" : "New paragraph"];
}

/* ---------- accept and reject ---------- */
function _wxSettle(c, yes) {
  c.parts.slice().reverse().forEach((x) => {
    if (x.p) {
      const p = x.p; if (!p.isConnected) return; if (x.k === "pfc") { if (!yes) { _wxOldPara(p); p.dataset.fr = "1"; } delete p.dataset.pfc; delete p.dataset.pwas; p.dataset.fd = "1"; return; }
      if ((x.k === "pins") === yes) delete p.dataset[x.k]; else { delete p.dataset[x.k]; _wxJoin(p); } return;
    }
    if (!x.isConnected) return; const p = x.closest(".we-p"), k = x.classList;
    if (x.tagName === "TR") return void _wxRow(x, x.dataset.tr.startsWith("ins") === yes);
    if (k.contains("we-fc")) { if (!yes) _wxOldLook(x); const s = document.createElement("span"); s.dataset.fd = "1"; while (x.firstChild) s.appendChild(x.firstChild); x.replaceWith(s); return; }
    if (k.contains("we-in") === yes) _wxUnwrap(x); else if (x.querySelector(".we-out") && !yes) { x.remove(); } else x.remove(); if (p) _weFixEmpty(p);
  });
}
function _wxOldLook(x) {
  let w = {}; try { w = JSON.parse(x.dataset.was); } catch (e) {} const css = {}, s = document.createElement("span"); s.setAttribute("data-w314", "");
  if ("b" in w) css.fontWeight = w.b ? "700" : "400"; if ("i" in w) css.fontStyle = w.i ? "italic" : "normal"; if ("u" in w || "s" in w) css.textDecoration = [w.u && "underline", w.s && "line-through"].filter(Boolean).join(" ") || "none";
  if (w.sz) { s.dataset.z = w.sz; css.fontSize = _wePx(w.sz); } if (w.f) { s.dataset.f = w.f; css.fontFamily = _weFont(w.f); } if ("c" in w) { s.dataset.c = w.c || "000000"; css.color = "#" + (w.c || "000000"); } if ("hl" in w) { s.dataset.hl = w.hl || "none"; css.background = WE_HL[w.hl] || "transparent"; }
  const t = document.createTreeWalker(x, NodeFilter.SHOW_TEXT), all = []; while (t.nextNode()) all.push(t.currentNode); all.forEach((n) => { const c = s.cloneNode(false); Object.assign(c.style, css); _wxWrap(n, c); if (w.va) _wxWrap(c, document.createElement(w.va === "sup" ? "sup" : "sub")); else if ("va" in w) { const u = c.closest("sup, sub"); if (u && x.contains(u)) _wxUnwrap(u); } });
}
function _wxOldPara(p) { let w = {}; try { w = JSON.parse(p.dataset.pwas || "{}"); } catch (e) {} if (w.style) p.dataset.style = w.style; if (w.align) p.dataset.align = w.align; else delete p.dataset.align; p.removeAttribute("style"); }
function _wxRow(tr, keep) {
  const box = tr.closest(".we-tbl"); if (!keep && box.dataset.merged) return void showToast("Joined cells: change rows and columns in Word");
  delete tr.dataset.tr; if (keep) return; if (_we58TRows(box).length === 1) return void box.remove();
  tr.remove(); if (box.dataset.new) _weRenameCells(box); else box.dataset.st58 = "rows"; _we58TblDraw(box);
}
function _wxAct(it, yes) { _weSnap("review"); const top = _weScrollKeep(); _wxSettle(it.c, yes); _weNormalize(); _weRenumber(); _weChanged(); _wePagSoon(); top(); _wxList(); }
function wxAllChanges(yes) {
  const l = _wxChanges(); if (!l.length) return void showToast("No changes to settle"); _weSnap("review"); l.reverse().forEach((c) => _wxSettle(c, yes)); _weNormalize(); _weRenumber(); _weChanged(); _wePagSoon(); _wxList(); showToast(yes ? "All changes accepted" : "All changes rejected");
}
const _weScrollKeep = () => { const s = _wxId("weScroll"), t = s.scrollTop; return () => { s.scrollTop = t; }; };
// the tools in the row: they settle the change the cursor is in, or the next one, and go on
function wxSettle(yes) {
  const l = _wxItems().filter((x) => x.c); if (!l.length) return void showToast("No changes to settle"); let it = l.find((x) => x.key === WXR.at) || l.find((x) => _wxHas(x)) || l.find((x) => _wxAfterCaret(x.el)) || l[0]; const i = l.indexOf(it); _wxAct(it, yes); const n = _wxItems().filter((x) => x.c); if (n.length) _wxGo(n[Math.min(i, n.length - 1)]);
}
const _wxHas = (x) => { const s = getSelection(); return s.rangeCount && x.c && x.c.parts.some((p) => _wxAtEl(p).contains(s.anchorNode) && !p.p); };
const _wxAfterCaret = (el) => { const s = getSelection(); return s.rangeCount && _weDoc().contains(s.anchorNode) ? !!(s.anchorNode.compareDocumentPosition(el) & 4) : true; };
function wxMark() { _weBack(); const r = _wxRv(); r.on = !r.on; WXR.pre = null; _weChanged(); wxPaint(); _wxList(); showToast(r.on ? "Changes are marked from now on" : "Changes are no longer marked"); }

/* ---------- comments ---------- */
function wxNote() {
  _weBack(); const s = getSelection(); if (!s.rangeCount || !_weDoc().contains(s.anchorNode)) return void showToast("Put the cursor in the words first."); let r = s.getRangeAt(0).cloneRange();
  if (r.collapsed) { const p = _weParaOf(r.startContainer); if (!p) return; const t = _wxTok(p), k = _wxAt(t, r.startContainer, r.startOffset), w = (x) => x && /[\p{L}\p{N}\p{M}\x27’-]/u.test(x.c); let a = k, b = k; while (w(t[a - 1])) a--; while (w(t[b])) b++; if (a === b && t.length) { if (a > 0) a--; else b++; } if (a < b) { const x = t[a], y = t[b - 1]; x.i < 0 ? r.setStartBefore(x.n) : r.setStart(x.n, x.i); y.i < 0 ? r.setEndAfter(y.n) : r.setEnd(y.n, y.i + y.c.length); } }
  _weSnap("comment"); const rv = _wxRv(), id = "n" + (++rv.n) + Date.now().toString(36).slice(-5); let any = false;
  const ps = _wxParas(r); ps.map((p) => { const t = _wxTok(p); return [p, t, p.contains(r.startContainer) ? _wxAt(t, r.startContainer, r.startOffset) : 0, p.contains(r.endContainer) ? _wxAt(t, r.endContainer, r.endOffset) : t.length]; }).forEach(([p, t, a, b]) => {
    _wxParts(t, a, b).forEach((n) => { const c = _wxInside(n, "we-cm", p); if (c && c.textContent === n.textContent) c.dataset.cm += " " + id; else { const e = document.createElement("span"); e.className = "we-cm"; e.dataset.cm = (c ? c.dataset.cm + " " : "") + id; _wxWrap(n, e); } any = true; }); _wxTidy(p);
  });
  if (!any) { const e = document.createElement("span"); e.className = "we-cm we-cm0"; e.dataset.cm = id; e.textContent = "\u200b"; const p = ps[0]; const b = p.lastChild; if (b && b.nodeName === "BR") b.remove(); p.appendChild(e); }
  rv.c.push({ id: id, by: _wxMe(), ini: _wxInit(_wxMe()), at: _wxStamp(), text: "", re: "", done: 0, fresh: 1 }); WXR.at = "n" + id; WXR.edit = id; wxReview(true, "one");
}
const _wxThread = (id) => _wxRv().c.filter((c) => c.id === id || c.re === id);
function _wxNoteSave(id, text) { const c = _wxRv().c.find((x) => x.id === id); if (!c) return; text = text.trim(); if (!text) return _wxNoteDrop(id, true); if (c.text !== text) { if (!c.fresh) _weSnap("comment"); c.text = text; c.at = _wxStamp(); } delete c.fresh; WXR.edit = null; _weChanged(); _wxList(); }
function _wxNoteDrop(id, quiet) {
  const rv = _wxRv(), c = rv.c.find((x) => x.id === id); if (!c) return; if (!quiet) _weSnap("comment"); const out = c.re ? [id] : _wxThread(id).map((x) => x.id);
  _weDoc().querySelectorAll(".we-cm").forEach((e) => { const l = e.dataset.cm.split(" ").filter((x) => out.indexOf(x) < 0); if (l.length) e.dataset.cm = l.join(" "); else if (e.classList.contains("we-cm0")) e.remove(); else _wxUnwrap(e); });
  rv.c = rv.c.filter((x) => out.indexOf(x.id) < 0); WXR.edit = null; _weChanged(); _wxList();
}
function _wxReply(id) { const rv = _wxRv(), c = rv.c.find((x) => x.id === id), n = "n" + (++rv.n) + Date.now().toString(36).slice(-5); if (!c) return; rv.c.push({ id: n, by: _wxMe(), ini: _wxInit(_wxMe()), at: _wxStamp(), text: "", re: id, done: 0, fresh: 1 }); WXR.edit = n; _wxList(); }

/* ---------- beside the page, or under it on a phone ---------- */
function wxReview(open, one) {
  const box = _wxId("wxRev"), was = !box.hidden; if (open === undefined) open = !was; if (!open) { box.hidden = true; WXR.edit = null; _wxEd().classList.remove("wx-rev1", "wx-rev2"); setTimeout(_weFit, 0); wxPaint(); return; }
  weAiClose(); weGuideClose(true); if (_wePhone()) { wxPlusOff(); WXR.mode = one === "all" ? "all" : "one"; } else WXR.mode = "all";
  box.hidden = false; if (!was) setTimeout(_weFit, 0); const l = _wxItems(); if (!l.some((x) => x.key === WXR.at)) WXR.at = (l.find((x) => _wxHas(x)) || l.find((x) => _wxAfterCaret(x.el)) || l[0] || {}).key || null; _wxList(true); wxPaint();
}
const _wxCard = (x, one) => {
  const e = _weEsc, on = x.key === WXR.at, top = (c) => '<div class="wx-ch"><span class="wx-av" aria-hidden="true">' + e(c.ini || _wxInit(c.by)) + "</span><div><b translate=\"no\">" + e(c.by || _wxT("Someone")) + "</b><small>" + e(_wxWhen(c.at)) + "</small></div></div>";
  const ed = (c, ph) => '<textarea class="wx-ci" data-ed="' + e(c.id) + '" rows="2" maxlength="8000" placeholder="' + ph + '" aria-label="' + ph + '">' + e(c.text) + '</textarea><div class="wx-ca2"><button type="button" class="wx-yes" data-do="keep" data-id="' + e(c.id) + '">' + (c.re ? "Reply" : "Save") + '</button><button type="button" data-do="drop" data-id="' + e(c.id) + '">Cancel</button></div>';
  let h;
  if (x.c) { const s = _wxSay(x.c); h = top(x.c) + "<p>" + s.map((t, i) => (i % 2 ? '<q translate="no">' + e(t.slice(1, -1)) + "</q>" : "<span>" + t + "</span>")).join(" ") + '</p><div class="wx-ca2"><button type="button" class="wx-yes" data-do="yes">' + (one ? wxIc("tick", 19) : "") + '<span>Accept</span></button><button type="button" data-do="no">' + (one ? wxIc("x", 19) : "") + "<span>Reject</span></button></div>"; }
  else {
    const c = x.n, all = _wxThread(c.id).filter((y) => y.id !== c.id); if (WXR.edit === c.id) h = top(c) + ed(c, "Comment");
    else h = top(c) + '<p translate="no">' + e(c.text).replace(/\n/g, "<br>") + "</p>";
    h += all.map((r) => '<div class="wx-cr">' + top(r) + (WXR.edit === r.id ? ed(r, "Reply") : '<p translate="no">' + e(r.text).replace(/\n/g, "<br>") + "</p>") + "</div>").join("");
    if (!WXR.edit || !_wxThread(c.id).some((y) => y.id === WXR.edit)) { const mine = all.concat([c]).filter((y) => y.by === _wxMe()).sort((a, b) => (a.at < b.at ? 1 : -1))[0]; h += '<div class="wx-ca2"><button type="button" class="wx-yes" data-do="reply">Reply</button><button type="button" data-do="done">' + (c.done ? "Open again" : "Done") + "</button>" + (mine ? '<button type="button" data-do="edit" data-id="' + e(mine.id) + '">Change</button>' : "") + '<button type="button" data-do="del">Delete</button></div>'; }
  }
  return '<article class="wx-card' + (on ? " wx-now" : "") + (x.n && x.n.done ? " wx-settled" : "") + '" data-key="' + e(x.key) + '" tabindex="0"' + (on ? ' aria-current="true"' : "") + ">" + h + "</article>";
};
function _wxList(go) {
  const box = _wxId("wxRev"); if (!box || box.hidden || !we) { if (we) _wxNowMark(null); return; } const l = _wxItems(), body = _wxId("wxRevB"), one = WXR.mode === "one", ch = l.filter((x) => x.c).length; if (!l.some((x) => x.key === WXR.at)) WXR.at = l.length ? l[0].key : null;
  const i = l.findIndex((x) => x.key === WXR.at), keep = body.querySelector("[data-ed]"), typed = keep ? [keep.dataset.ed, keep.value] : null, top = body.scrollTop; box.classList.toggle("wx-one", one); _wxEd().classList.toggle("wx-rev1", one); _wxEd().classList.toggle("wx-rev2", !one);
  const show = _wxShow(), seg = '<div class="wx-seg" role="group" aria-label="Show">' + [["", "Marked"], ["final", "Final"], ["before", "Before"]].map((s) => '<button type="button" data-show="' + s[0] + '" aria-pressed="' + (show === s[0]) + '">' + s[1] + "</button>").join("") + "</div>";
  _wxId("wxRevT").innerHTML = one ? "" : seg + (ch ? '<div class="wx-ra"><button type="button" data-do="all">Accept all</button><button type="button" data-do="none">Reject all</button></div>' : "");
  if (!l.length) body.innerHTML = '<div class="wx-none2">' + wxIc("note", 28) + '<b>No comments or changes</b><button type="button" class="wx-bt wx-go" data-do="new">Comment</button><button type="button" class="wx-bt" data-do="mark">' + (_wxOn() ? "Stop marking changes" : "Mark changes") + "</button></div>";
  else if (one) body.innerHTML = '<div class="wx-rn"><button type="button" class="wx-tb" data-do="prev" aria-label="Previous"' + (i <= 0 ? " disabled" : "") + ">" + wxIc("back", 20) + "</button><small>" + (i + 1) + " of " + l.length + '</small><button type="button" class="wx-tb wx-fl" data-do="next" aria-label="Next"' + (i >= l.length - 1 ? " disabled" : "") + ">" + wxIc("back", 20) + '</button><span class="wx-gap"></span><button type="button" class="wx-tb" data-do="shut" aria-label="Close">' + wxIc("x", 20) + "</button></div>" + _wxCard(l[i], true) + '<div class="wx-rb2"><button type="button" data-do="list">All changes</button>' + (ch ? '<button type="button" data-do="all">Accept all</button>' : "") + '<button type="button" data-do="mark">' + (_wxOn() ? "Stop marking" : "Mark changes") + "</button></div>";
  else { body.innerHTML = l.map((x) => _wxCard(x, false)).join(""); body.scrollTop = top; }
  const f = body.querySelector("[data-ed]"); if (f) { if (typed && typed[0] === f.dataset.ed) f.value = typed[1]; _wxGrow(f); f.focus({ preventScroll: one }); f.setSelectionRange(f.value.length, f.value.length); }
  _wxNowMark(l[i]); if (go && l[i]) _wxGo(l[i], true);
}
const _wxGrow = (f) => { f.style.height = "auto"; f.style.height = Math.min(200, f.scrollHeight + 2) + "px"; };
function _wxNowMark(x) { _weDoc().querySelectorAll(".wx-at").forEach((e) => { e.classList.remove("wx-at"); if (!e.className) e.removeAttribute("class"); }); if (!x) return; (x.c ? x.c.parts.filter((p) => !p.p) : Array.from(_weDoc().querySelectorAll(".we-cm")).filter((e) => e.dataset.cm.split(" ").indexOf(x.n.id) >= 0)).forEach((e) => e.classList.add("wx-at")); }
function _wxGo(x, still) {
  WXR.at = x.key; if (!still) return _wxList(true); const s = _wxId("weScroll"), b = s.getBoundingClientRect(), r = x.el.getBoundingClientRect(), z = _vz(); if (r.top < b.top + 30 || r.bottom > b.bottom - 30) s.scrollTop += (r.top - b.top) / z - Math.min(160, b.height / z / 3);
  const c = _wxId("wxRevB").querySelector('[data-key="' + CSS.escape(x.key) + '"]'); if (c && WXR.mode !== "one") { const q = _wxId("wxRevB"), a = c.getBoundingClientRect(), d = q.getBoundingClientRect(); if (a.top < d.top) q.scrollTop += (a.top - d.top) / z - 8; else if (a.bottom > d.bottom) q.scrollTop += (a.bottom - d.bottom) / z + 8; }
}
const _wxShow = () => (_wxEd().classList.contains("wx-rf") ? "final" : _wxEd().classList.contains("wx-ro") ? "before" : "");
function wxShowChanges(k) { _wxEd().classList.toggle("wx-rf", k === "final"); _wxEd().classList.toggle("wx-ro", k === "before"); _wePagSoon(); _wxList(); }
function _wxRevPress(e) {
  const b = e.target.closest("button"), card = e.target.closest(".wx-card"), l = _wxItems(), x = card && l.find((y) => y.key === card.dataset.key); if (!b) { if (x && !e.target.closest("textarea")) { WXR.at = x.key; _wxList(true); } return; }
  if (b.dataset.show != null) return wxShowChanges(b.dataset.show); const d = b.dataset.do, i = l.findIndex((y) => y.key === WXR.at);
  if (x) WXR.at = x.key;
  if (d === "yes" || d === "no") { _wxAct(x, d === "yes"); const n = _wxItems(); if (n.length) _wxGo(n[Math.min(l.indexOf(x), n.length - 1)]); }
  else if (d === "all" || d === "none") wxAllChanges(d === "all"); else if (d === "prev" || d === "next") _wxGo(l[i + (d === "next" ? 1 : -1)]); else if (d === "shut") wxReview(false); else if (d === "list") wxReview(true, "all"); else if (d === "mark") wxMark(); else if (d === "new") wxNote();
  else if (d === "reply") _wxReply(x.n.id); else if (d === "done") { _weSnap("comment"); _wxThread(x.n.id).forEach((c) => (c.done = c.done ? 0 : 1)); _weChanged(); _wxList(); } else if (d === "del") _wxNoteDrop(x.n.id); else if (d === "edit") { WXR.edit = b.dataset.id; _wxList(); }
  else if (d === "keep") _wxNoteSave(b.dataset.id, _wxId("wxRevB").querySelector("[data-ed]").value); else if (d === "drop") { const c = _wxRv().c.find((y) => y.id === b.dataset.id); if (c && c.fresh) _wxNoteDrop(c.id, true); else { WXR.edit = null; _wxList(); } }
}
// a mark pressed in the page shows its card
function _wxMarkPress(t) {
  const box = _wxId("wxRev"); if (box.hidden && (_wePhone() ? _wxEd().classList.contains("we-kb") : false)) return false; const m = t.closest(".we-in, .we-out, .we-fc, .we-cm"); if (!m) return false; if (box.hidden && !m.classList.contains("we-cm") && _wePhone() && _wxOn()) return false;
  const x = _wxItems().find((y) => (y.c ? y.c.parts.some((p) => !p.p && (p === m || p.contains(m) || m.contains(p))) : m.classList.contains("we-cm") && m.dataset.cm.split(" ").indexOf(y.n.id) >= 0)); if (!x) return false; WXR.at = x.key; if (box.hidden) wxReview(true, "one"); else _wxList(true); return true;
}
/* ---------- another file compared with this one ---------- */
function wxCompareFile() {
  const f = document.createElement("input"); f.type = "file"; f.accept = ".docx,.doc,.odt,.rtf"; f.onchange = () => { const x = f.files && f.files[0]; if (x) _wxCompareWith(x); }; f.click();
}
async function _wxCompareWith(file) {
  if (!/\.(docx|doc|odt|rtf)$/i.test(file.name)) return void showToast("Choose a Word file (.docx or .doc)."); if (file.size > 20971520) return void showToast("That file is over 20 MB — please make it smaller first."); const id = we.docId, a = new FormData(); a.append("file", file, file.name); showToast(_wxT("Comparing with {0}…", file.name)); let d;
  try { const r = await authFetch("/api/word/open", { method: "POST", body: a }, 12e4); d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || "This file couldn’t be opened — please try again."); } catch (e) { return void showToast(e); }
  if (!we || we.docId !== id) return; const t = document.createElement("template"); t.innerHTML = (d.blocks || []).map(_wxForeign).join(""); WXR.open = [];
  _weSnap("compare"); const before = _wxChanges().length; _wxCompare(t.content); _weNormalize(); _weRenumber(); _weChanged(); _wePagSoon(); const n = _wxChanges().length - before; if (n <= 0) return void showToast("The words are the same in both"); wxReview(true, "one"); showToast(n + (n === 1 ? " difference marked" : " differences marked"));
}
// a block of another file, its looks written out, without that file's own numbers
function _wxForeign(b) {
  if (b.t === "table") return "<div>" + (b.rows || []).map((r) => r.map((c) => (c.blocks || []).map(_wxForeign).join("")).join("")).join("") + "</div>"; if (b.t !== "p" || b.locked) return "";
  const at = (r) => { const s = []; if ("b" in r) s.push("font-weight:" + (r.b ? 700 : 400)); if ("i" in r) s.push("font-style:" + (r.i ? "italic" : "normal")); if (r.u || r.s) s.push("text-decoration:" + [r.u && "underline", r.s && "line-through"].filter(Boolean).join(" ")); if (r.sz) s.push("font-size:" + _wePx(r.sz)); if (r.f) s.push("font-family:" + _weFont(r.f)); if (r.c) s.push("color:#" + r.c); return s.join(";").replace(/\x22/g, "'"); };
  return '<p class="we-p" data-style="' + _weEsc((we.data.styles || {})[b.style] ? b.style : we.data.default) + '"' + (b.align ? ' data-align="' + b.align + '"' : "") + ">" + (b.runs || []).filter((r) => !r.del).map((r) => { if (r.m) return _wxEqHtml(WXQ.clean(r.m), { line: r.line }); if (r.x == null) return ""; const h = '<span data-w314=""' + (r.f ? ' data-f="' + _weEsc(r.f) + '"' : "") + (r.sz ? ' data-z="' + r.sz + '"' : "") + (r.c ? ' data-c="' + _weEsc(r.c) + '"' : "") + ' style="' + at(r) + '">' + _weEsc(r.x).replace(/\n/g, "<br>") + "</span>"; return r.va ? "<" + (r.va === "sup" ? "sup" : "sub") + ">" + h + "</" + (r.va === "sup" ? "sup" : "sub") + ">" : h; }).join("") + "</p>";
}
