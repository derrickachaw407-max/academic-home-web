/* ---------- sections: each ends at a paragraph that keeps its settings (data-sec); the last one's are the document's own ---------- */
const WXG = 18, WX_STARTS = { nextPage: "Next page", continuous: "Same page", evenPage: "Next even page", oddPage: "Next odd page" };
function _wxEnd() { const d = we.data; if (!d.end) { d.end = Object.assign({ st: "nextPage", hd: 36, fd: 36 }, d.page || { w: 612, h: 792, ml: 72, mr: 72, mt: 72, mb: 72 }, we.page || {}); d.end0 = JSON.stringify(Object.assign({ st: "nextPage", hd: 36, fd: 36 }, d.page || {})); } return d.end; }
const _wxSecOf = (p) => { try { return p.dataset.sec ? JSON.parse(p.dataset.sec) : Object.assign({}, _wxEnd()); } catch (e) { return Object.assign({}, _wxEnd()); } };
function _wxSecs() {
  const kids = _weDoc().children, out = []; let a = 0;
  for (let i = 0; i < kids.length; i++) if (kids[i].dataset.sect) { out.push({ p: _wxSecOf(kids[i]), el: kids[i], a: a, b: i }); a = i + 1; }
  out.push({ p: _wxEnd(), el: null, a: a, b: kids.length - 1 }); return out;
}
// the block of the document a place is in, and the section the cursor is in
function _wxTop(n) { const d = _weDoc(); while (n && n.parentNode !== d) n = n.parentNode; return n; }
function _wxSecHere(secs) {
  secs = secs || _wxSecs(); if (secs.length < 2) return 0; const d = _weDoc(), s = getSelection(); let n = s.rangeCount ? s.anchorNode : null;
  if (!n || n === d || !d.contains(n)) n = _weKeptSel && d.contains(_weKeptSel.startContainer) && _weKeptSel.startContainer !== d ? _weKeptSel.startContainer : d.firstChild; n = _wxTop(n); if (!n) return 0;
  const i = Array.prototype.indexOf.call(d.children, n); return Math.max(0, secs.findIndex((x) => i <= x.b));
}
function _wePage() { if (!we) return { w: 612, h: 792, ml: 72, mr: 72, mt: 72, mb: 72, hd: 36, fd: 36 }; const s = _wxSecs(); return s[_wxSecHere(s)].p; }
// the page the editor is sized by: the widest one; a phone fits the page most of the words are on, and a wider one is swiped
function _wxSheet(fit) {
  const s = _wxSecs(); if (s.length === 1) return s[0].p; let best = s[0];
  if (fit && _we60Phone()) { const n = {}; s.forEach((x) => (n[x.p.w] = (n[x.p.w] || 0) + x.b - x.a + 1)); s.forEach((x) => { if (n[x.p.w] > n[best.p.w]) best = x; }); } else s.forEach((x) => { if (x.p.w > best.p.w + 0.5) best = x; });
  return best.p;
}
// settings changed for the section the cursor is in, or for all of them
function _wxSecSet(fn, here) {
  const s = _wxSecs(), at = _wxSecHere(s); _weSnap("page");
  s.forEach((x, i) => { if (here && i !== at) return; const p = Object.assign({}, x.p); fn(p, x); if (x.el) x.el.dataset.sec = JSON.stringify(p); else we.data.end = p; });
  _weMenusClose(); _weChanged(); _weFit(); wxPaint();
}
// a change of the page goes to the section the cursor is in, unless the whole document is asked for
const _wxOneSec = () => !we.allsec && _wxSecs().length > 1;
function wePaperSize(name) { const t = WE_PAPERS[name]; if (t) _wxSecSet((p) => { const wide = p.w > p.h; p.w = t[wide ? 1 : 0]; p.h = t[wide ? 0 : 1]; }, _wxOneSec()); }
function weOrient(way) { _wxSecSet((p) => { const a = Math.min(p.w, p.h), b = Math.max(p.w, p.h); p.w = way === "landscape" ? b : a; p.h = way === "landscape" ? a : b; }, _wxOneSec()); }
function weMargins(name) { const t = WE_MARGINS[name]; if (t) _wxSecSet((p) => { p.mt = t[0]; p.mr = t[1]; p.mb = t[2]; p.ml = t[3]; }, _wxOneSec()); }
// how wide the words run where the cursor is: a column's width where there are columns
function _wxWide() { const p = _wePage(), w = p.w - p.ml - p.mr, c = _wxCols(p, w, 1); return c ? c.w[0] : w; }
// all that Undo gives back besides the words: pages, headers, lists, styles and sources. Steps that changed none of it share one copy
const _wxPState = () => { const d = we.data, t = JSON.stringify([_wxEnd(), d.hf || null, we.hfPlan || null, we.seck || null, !!d.hy, d.lists || {}, d.sl || null, d.styles || {}, we.restyle || null, d.src58 || null]); return we.pstate === t ? we.pstate : (we.pstate = t); };
function _wxPBack(t) {
  if (t === _wxPState()) return; const [end, hf, plan, keys, hy, lists, sl, styles, restyle, src] = JSON.parse(t), d = we.data, css = JSON.stringify(d.styles) !== JSON.stringify(styles); Object.assign(d, { end: end, hf: hf, hy: hy, lists: lists, sl: sl, styles: styles }); if (src) d.src58 = src; else delete d.src58; we.hfPlan = plan; we.seck = keys; we.restyle = restyle; if (css) _weStylesCss(); _wxHyphen();
}
function _wxPlanPages(plan) {
  const d = we.data; if (JSON.stringify(_wxEnd()) !== d.end0) plan.end = d.end; if (!!d.hy !== !!d.hy0) plan.hy = !!d.hy;
  const used = new Set(); _weDoc().querySelectorAll(".we-p[data-list]").forEach((p) => used.add(p.dataset.num)); if (d.sl) { plan.stylelists = d.sl; Object.values(d.sl).forEach((v) => v && used.add(v.num)); }
  const own = Object.keys(d.lists || {}).filter((n) => /^wx/.test(n) && used.has(n)); if (own.length) { plan.lists = {}; own.forEach((n) => (plan.lists[n] = d.lists[n])); }
}
function _wxLoadPages() { const d = we.data; if (d.end) { if (!d.end0) d.end0 = JSON.stringify(d.end); } else _wxEnd(); if (d.hy0 == null) d.hy0 = !!d.hy; _wxHyphen(); }
// words cut at the end of a line, by the rules of the document's own language
function _wxHyphen() { const e = _weDoc(), l = we.data.lang || document.documentElement.lang || "en"; e.lang = l; e.classList.toggle("we-hy", !!we.data.hy); }
function wxHyphens(on) { _weSnap("page"); we.data.hy = !!on; _wxHyphen(); _weMenusClose(); _weChanged(); _wePagSoon(); wxPaint(); }
// the start of each section shows on the break before it
function _wxSecLabels(secs) { secs.forEach((s, i) => { if (s.el) { const st = secs[i + 1].p.st || "nextPage"; if (s.el.dataset.st !== st) s.el.dataset.st = st; } }); }
function _wxSecBreak(st) {
  _wxBackBefore(); const r = getSelection().rangeCount ? getSelection().getRangeAt(0) : null, p = r && _weParaOf(r.startContainer); if (!p || p.parentNode !== _weDoc()) return showToast("Put the cursor in the text first, outside a table.");
  const secs = _wxSecs(), i = _wxSecHere(secs), own = Object.assign({}, secs[i].p); _weSnap("page"); _weEnter(); const b = _weParaOf(getSelection().getRangeAt(0).startContainer), a = b && b.previousElementSibling; if (!a || !a.classList.contains("we-p")) return;
  a.dataset.sect = "1"; a.dataset.sec = JSON.stringify(own); const next = Object.assign({}, own, { st: st }); if (secs[i].el) { const e = b.dataset.sect ? b : secs[i].el; e.dataset.sec = JSON.stringify(next); } else we.data.end = next;
  const hf = we.data.hf || (we.data.hf = []); while (hf.length < secs.length) hf.push({ tp: false, h: null, f: null }); const h = hf[i] || {}, lk = (x) => (x ? Object.assign({}, x, { lk: true }) : null); hf.splice(i + 1, 0, { tp: false, h: lk(h.h), f: lk(h.f), h1: null, f1: null }); _wxHfMove(i + 1, 1);
  _weMenusClose(); _weChanged(); _wePagSoon(); wxPaint();
}
// headers go by their section's number: one put in or taken out moves those after it
function _wxHfMove(at, by) { const o = we.hfPlan; if (!o) return; const n = {}; Object.keys(o).forEach((k) => { k = +k; if (by < 0 && k === at) return; n[k >= at + (by < 0 ? 1 : 0) ? k + by : k] = o[k]; }); we.hfPlan = n; }
// a break that went (its paragraph was deleted or joined): its section becomes part of the next, and the header goes along
function _wxSecGone() {
  const keys = Array.from(_weDoc().children).filter((e) => e.dataset.sect).map((e) => e.dataset.seck || (e.dataset.seck = "k" + we.uid++)), old = we.seck || keys; we.seck = keys; if (!we.data.hf || old === keys || !old.some((k) => !keys.includes(k))) return;
  for (let i = old.length - 1; i >= 0; i--) if (!keys.includes(old[i]) && we.data.hf.length > 1) { const [g] = we.data.hf.splice(i, 1), n = we.data.hf[i]; if (n && g) ["h", "f"].forEach((k) => { if (n[k] && n[k].lk && g[k]) n[k] = g[k]; else if (!n[k] && g[k]) n[k] = g[k]; }); _wxHfMove(i, -1); }
}
// the columns of a section, in the screen's own measure
function _wxCols(p, w, k) {
  const c = p.cols; if (!c || c.n < 2) return null; const sp = (c.sp == null ? 36 : c.sp) * k, x = []; let ws;
  if (c.cw) ws = c.cw.map((v) => v[0] * k); else { const one = Math.max(20, (w - sp * (c.n - 1)) / c.n); ws = Array.from({ length: c.n }, () => one); }
  ws.reduce((at, v, i) => { x.push(at); return at + v + (c.cw ? c.cw[i][1] * k : sp); }, 0); return { n: c.n, w: ws, x: x, gap: c.cw ? (x[1] || 0) - ws[0] : sp, own: !!c.cw, sep: !!c.sep };
}
function _wxSecCss(secs, base, k) {
  const el = document.getElementById("weSecCss") || document.head.appendChild(Object.assign(document.createElement("style"), { id: "weSecCss" })), kids = _weDoc().children, css = []; let any = false;
  if (secs) secs.forEach((s, i) => {
    const p = s.p, w = (p.w - p.ml - p.mr) * k, bw = (base.w - base.ml - base.mr) * k; s.sx = _we60Phone() ? 0 : ((base.w - p.w) * k) / 2; s.x = s.sx + (p.ml - base.ml) * k; s.w = w; s.cols = _wxCols(p, w, k);
    s.key = s.cols || Math.abs(s.x) > 0.5 || Math.abs(w - bw) > 0.5 ? String(i) : ""; if (s.key) { any = true; css.push('#weDoc>[data-zs="' + i + '"]{left:' + s.x.toFixed(2) + "px;--zw:" + (s.cols ? s.cols.w[0] : w).toFixed(2) + "px}"); }
  });
  if (any || WXP.any) for (let i = 0, s = 0; i < kids.length; i++) { while (secs && s < secs.length - 1 && i > secs[s].b) s++; const key = secs ? secs[s].key : ""; if ((kids[i].dataset.zs || "") !== key) { if (key) kids[i].dataset.zs = key; else delete kids[i].dataset.zs; } }
  WXP.any = any; const t = css.join(""); if (el.textContent !== t) el.textContent = t;
}
const WXP = { any: false, pg: [], soon: 0 };

/* ---------- where each line falls ---------- */
function _weUngap() {
  const d = _weDoc(); d.querySelectorAll(".we-gap").forEach((e) => e.remove());
  d.querySelectorAll("[data-push], [data-zc]").forEach((e) => { delete e.dataset.push; delete e.dataset.zc; ["--zt", "--zx", "--zy", "--zw", "--zh", "--zn", "--zg"].forEach((v) => e.style.removeProperty(v)); if (!e.getAttribute("style")) e.removeAttribute("style"); });
}
const _wxSpacer = (css) => { const s = document.createElement("span"); s.className = "we-gap we-gapf"; s.contentEditable = "false"; s.setAttribute("aria-hidden", "true"); s.style.cssText = css; return s; };
// breaks inside a paragraph: before its words, after them, or at a height; col: to the next column
function _wxBreaks(el, z) {
  if (!el.classList.contains("we-p")) return []; const all = el.querySelectorAll(".we-break"); if (!all.length) return []; const top = el.getBoundingClientRect().top, r = document.createRange(), words = () => /\S/.test(r.toString().replace(/\u200b/g, "")) || !!r.cloneContents().querySelector("img, .we-atom:not(.we-break)");
  return Array.from(all).map((b) => { r.setStart(el, 0); r.setEndBefore(b); const before = words(); r.setStartAfter(b); r.setEnd(el, el.childNodes.length); const col = !b.classList.contains("we-pbreak"); return { col: col, at: words() ? (before ? (b.getBoundingClientRect().top - top) / z : "before") : "after" }; });
}
function _wePaginate() {
  const paper = document.getElementById("wePaper"), doc = _weDoc(), sheets = document.getElementById("weSheets"); if (!we || !paper || !sheets) return; if (we.composing || we.pinching) return void (we.pagLater = true); we.pagLater = false; _weUngap();
  const secs = _wxSecs(); _wxSecLabels(secs); _wxSecGone();
  if (!paper.classList.contains("paged")) { _wxSecCss(null); sheets.innerHTML = ""; we.pages = 1; we.pageSect = null; WXP.pg = []; doc.style.minHeight = doc.style.height = ""; _wePageNo(1, 1); return _weRulerDraw(); }
  const k = _weK() * WE_PX, z = _weZ(), base = _wxSheet(); _wxSecCss(secs, base, k); doc.style.height = ""; const top0 = doc.getBoundingClientRect().top, pg = [], ops = [], seps = [];
  const M = Array.from(doc.children, (el) => { const r = el.getBoundingClientRect(); return { el: el, t: (r.top - top0) / z, h: r.height / z }; });
  const space = (i) => (i ? M[i].t - M[i - 1].t - M[i - 1].h : M[0].t - base.mt * k), under = (i) => (i > 0 ? parseFloat(getComputedStyle(M[i - 1].el).marginBottom) || 0 : 0);
  const newPage = (si, blank) => {
    const s = secs[si], p = s.p, l = pg[pg.length - 1], top = l ? l.top + l.h + WXG : 0, h = p.h * k, n = { s: si, top: top, h: h, w: p.w * k, x: s.sx, y0: top + p.mt * k, y1: top + h - p.mb * k, blank: !!blank }, first = !l || l.s !== si;
    n.no = first && p.pn && p.pn.s != null ? p.pn.s : l ? l.no + 1 : 1; n.label = _weNumText(n.no, p.pn && p.pn.f) || String(n.no); pg.push(n); return n;
  };
  const on = () => pg[pg.length - 1], past = (v, si) => { while (v >= on().top + on().h + WXG) newPage(si); return on(); };
  let y = 0, F = base.mt * k, brk = false, used = false; // y: where the last block ends; F: where the document's own flow stands; used: something stands on the page
  const settle = (i, a, h) => { const need = a - F, n = space(i); if (Math.abs(need - n) > 0.5) { const m = under(i); ops.push({ k: "push", el: M[i].el, v: need >= m ? need : need - m }); } F = a + h; y = a + h; used = true; };
  const plain = (s, si) => {
    for (let i = s.a; i <= s.b; i++) {
      const el = M[i].el, kind = _weBlockKind(el), br = _wxBreaks(el, z), has = (w) => br.some((b) => b.at === w); let a = y + space(i), h = M[i].h, moved = false, P = past(a, si); const U = P.y1 - P.y0, down = () => { P = newPage(si); a = P.y0; moved = true; };
      const forced = brk || el.dataset.pb || el.dataset.pbb || has("before"); brk = false; let to = a;
      if ((forced && i > 0 && a > P.y0 + 1) || a > P.y1) { P = newPage(si); to = P.y0; } else if (a < P.y0 - 0.5) to = P.y0;
      if (to === a && el.dataset.kn && i + 1 < M.length && a > P.y0 + 1 && !has("after") && (!el.dataset.sect || el.dataset.st === "continuous")) {
        let t = i, n = h, stop = false;
        for (; t + 1 < M.length && M[t].el.dataset.kn && t < i + 6;) { const A = M[t], B = M[t + 1]; if (B.el.dataset.pb || B.el.dataset.pbb || (A.el.dataset.sect && A.el.dataset.st !== "continuous")) { stop = true; break; } n += Math.max(0, B.t - A.t - A.h) + (B.el.dataset.kn ? B.h : _weFirstPart(B.el, U, z)); t++; }
        if (!stop && t > i && n <= U && a + n > P.y1 + 0.5) { P = newPage(si); to = P.y0; }
      }
      if (to > a + 0.5 || (to !== a && !used)) { moved = true; a = to; }
      const mid = br.filter((b) => typeof b.at === "number");
      if (kind === "p" && (a + h > P.y1 + 0.5 || mid.length)) {
        const w = _weLinesOf(el, z), L = w.lines;
        if (L.length) {
          mid.forEach((b) => { for (let n = 1; n < L.length; n++) if (L[n].t >= b.at - w.pad - 1) { L[n].brk = true; break; } });
          const cut = (e) => (e + 1 < L.length ? (L[e].b + L[e + 1].t) / 2 : L[e].b), fl = []; let grow = 0, from = 0;
          for (let t = 0; t < L.length; t++) {
            const ends = t + 1 < L.length && L[t + 1].brk, g = a + w.pad + cut(t) + grow; if (g <= P.y1 + 0.5 && !ends) continue; let b;
            if (g > P.y1 + 0.5) { b = t; if (from === 0 && !fl.length && !moved && a > P.y0 + 1 && (el.dataset.kl ? h <= U : b < 2)) { down(); t = -1; continue; } if (b <= from) continue; if (L.length - b < 2 && b - from > 2) b--; } else b = t + 1;
            P = newPage(si); const at = P.y0 - a - w.pad; fl.push({ y: cut(b - 1) + grow + 1, to: at }); grow = at - cut(b - 1); from = b; t = b - 1;
          }
          if (fl.length) ops.push({ k: "floats", el: el, f: fl }); h += grow;
        }
      } else if (kind === "tbl" && a + h > P.y1 + 0.5) {
        const rows = Array.from(el.querySelectorAll("tr")).filter((r) => r.closest(".we-tbl") === el), o = el.getBoundingClientRect().top; let p = 0;
        for (let t = 0; t < rows.length; t++) {
          const r = rows[t].getBoundingClientRect(), r0 = (r.top - o) / z + p + a, r1 = (r.bottom - o) / z + p + a; if (r1 <= P.y1 + 0.5) continue; if (t === 0 && !moved && a > P.y0 + 1) { down(); t = -1; continue; }
          if (r1 - r0 > U || t === 0) { P = newPage(si); P = past(r1, si); continue; } P = newPage(si); const g = P.y0 - r0; ops.push({ k: "row", tr: rows[t], v: g, cols: Math.max(1, rows[t].children.length) }); p += g;
        }
        h += p;
      } else if (kind === "lines" && a + h > P.y1 + 0.5) {
        const tl = Array.from(el.querySelectorAll(":scope > .we-tl")), o = el.getBoundingClientRect().top; let c = 0, last = a;
        for (let t = 0; t < tl.length; t++) {
          const r = tl[t].getBoundingClientRect(), r0 = (r.top - o) / z + c + a, r1 = (r.bottom - o) / z + c + a; if (r1 <= P.y1 + 0.5) { last = r1; continue; } if (t < 2 && !moved && a > P.y0 + 1 && h <= 4 * U) { down(); t = -1; c = 0; last = a; continue; } if (r1 - r0 > U) { last = r1; continue; }
          P = newPage(si); const b = P.y0 - r0; ops.push({ k: "push", el: tl[t], v: Math.max(0, r0 - last) + b }); c += b; last = r1 + b;
        }
        h += c;
      } else if (a + h > P.y1 + 0.5 && h <= U && a > P.y0 + 1 && !moved) down();
      settle(i, a, h); if (has("after")) brk = true;
    }
  };
  // words in columns: each block goes to its column; one that runs on into the next column, or onto the next page, is cut at a line
  const columns = (s, si, even) => {
    const C = s.cols, IT = []; let P = on(), R = used ? y + under(s.a) : P.y0; const skip = Math.max(0, space(s.a) - (used ? under(s.a) : 0)); if (R > P.y1 - 24 * k) { P = newPage(si); R = P.y0; }
    for (let i = s.a; i <= s.b; i++) {
      const el = M[i].el, br = _wxBreaks(el, z), w = _weBlockKind(el) === "p" ? _weLinesOf(el, z) : null, L = w ? w.lines : []; br.forEach((b) => { if (typeof b.at === "number") for (let n = 1; n < L.length; n++) if (L[n].t >= b.at - w.pad - 1) { L[n].brk = b.col ? "col" : "page"; break; } });
      IT.push({ i: i, el: el, h: M[i].h, m: i === s.a ? skip : space(i), L: L, pad: w ? w.pad : 0, kn: !!el.dataset.kn, kl: !!el.dataset.kl, before: el.dataset.pb || el.dataset.pbb || br.some((b) => b.at === "before" && !b.col) ? "page" : br.some((b) => b.at === "before") ? "col" : "", after: br.some((b) => b.at === "after") ? (br.find((b) => b.at === "after").col ? "col" : "page") : "" });
    }
    const cut = (L, e) => (e + 1 < L.length ? (L[e].b + L[e + 1].t) / 2 : L[e].b), full = s.p.h * k - (s.p.mt + s.p.mb) * k;
    // st: the item and line to start from; H: the height of the first columns; one: a single page only
    const run = (st, H, one) => {
      const out = []; let c = 0, q = 0, yy = 0, ok = true, low = 0; const next = () => { c++; yy = 0; if (c >= C.n) { if (one) { ok = false; return; } c = 0; q++; H = full; } };
      for (let j = st.j; j < IT.length && ok; j++) {
        const it = IT[j], L = it.L, start = j === st.j ? st.ln : 0; if (it.before && (j > st.j || yy)) { if (it.before === "page" && (c || yy)) { c = C.n - 1; next(); } else if (yy) next(); if (!ok) break; }
        if (it.kn && yy && IT[j + 1]) { let n = it.h + it.m, t = j; while (IT[t].kn && IT[t + 1] && t < j + 6) { const B = IT[t + 1]; n += B.m + (B.kn ? B.h : B.L.length >= 4 ? cut(B.L, 1) + B.pad : B.h); t++; } if (yy + n > H + 0.5 && n <= full) { next(); if (!ok) break; } }
        for (let tries = 0; ; tries++) {
          const chain = [], keep = [c, q, yy, H]; let f = start, fits = true;
          for (;;) {
            const m = yy && !f ? it.m : j === st.j && !st.ln && !yy && !c && !q ? it.m : 0, y1 = yy + m, from = f ? L[f].t : -it.pad, whole = (f ? it.h - it.pad - L[f].t : it.h);
            if (y1 + whole <= H + 0.5 && !L.some((l, n) => n > f && l.brk)) { chain.push({ c: c, q: q, y: y1, f: f, b: L.length, h: whole }); yy = y1 + whole; break; }
            let b = f; while (b < L.length && y1 + L[b].b - from <= H + 0.5 && !(b > f && L[b].brk)) b++; const hard = b > f && b < L.length && L[b].brk;
            if (!hard) { if (b < L.length && L.length - b < 2 && b - f > 2) b--; if (f === 0 && yy && (b < 2 || (it.kl && it.h <= full))) b = f; }
            if (b > f && b === L.length) { chain.push({ c: c, q: q, y: y1, f: f, b: b, h: whole }); yy = y1 + whole; break; } // every line stands here, only the space under them goes past
            if (b === f || !L.length) { if (yy) { next(); if (!ok) { fits = false; break; } if (!f) { keep[0] = c; keep[1] = q; keep[2] = yy; keep[3] = H; } continue; } if (!L.length || f + 1 >= L.length) { chain.push({ c: c, q: q, y: y1, f: f, b: L.length, h: whole }); yy = y1 + whole; break; } b = f + 1; }
            chain.push({ c: c, q: q, y: y1, f: f, b: b, h: cut(L, b - 1) - from }); yy = y1 + cut(L, b - 1) - from; if (hard === "page") c = C.n - 1; next(); if (!ok) { fits = false; break; } f = b;
          }
          if (!fits) break; const a = chain[0], e = chain[chain.length - 1]; if (chain.length > 1 && a.q !== e.q && !(chain.length === 2 && a.c === C.n - 1 && e.c === 0) && tries < 2 && a.y > 0.5) { [c, q, yy, H] = keep; next(); if (!ok) break; continue; }
          out.push({ it: it, j: j, ch: chain }); break;
        }
        if (ok && it.after && j + 1 < IT.length) { if (it.after === "page") c = C.n - 1; next(); } low = Math.max(low, yy);
      }
      return ok ? { out: out, q: q } : null;
    };
    const parts = []; let H = P.y1 - R, st = { j: 0, ln: 0 }, got = run(st, H);
    if (even) { // columns of one height where the next section goes on below: on the page they end on
      const last = got.out.findIndex((o) => o.ch[o.ch.length - 1].q === got.q), o = got.out[last], fr = o.ch.find((x) => x.q === got.q), head = got.q ? { out: got.out.slice(0, last).concat(fr.f ? [Object.assign({}, o, { ch: o.ch.filter((x) => x.q < got.q) })] : []) } : { out: [] }, s2 = { j: o.j, ln: fr.f }, top = got.q ? full : H;
      if (!IT.some((x, j) => j >= o.j && (x.before || x.after || x.L.some((l) => l.brk)))) { let lo = 0, hi = top, best = null; for (let n = 0; n < 14; n++) { const m = (lo + hi) / 2, t = run(s2, m, true); if (t) { best = t; best.H = m; hi = m; } else lo = m; } if (best && fr.f && best.out[0].ch.length > 1) { const m = o.it.h - o.it.pad - o.it.L[fr.f].t + 0.6; best = m <= top ? run(s2, m, true) : null; if (best) best.H = m; } if (best && !(fr.f && best.out[0].ch.length > 1)) { best.out.forEach((x) => x.ch.forEach((c) => (c.q = got.q))); if (fr.f) { const a = head.out[head.out.length - 1]; a.ch = a.ch.concat(best.out[0].ch); best.out.shift(); } got = { out: head.out.concat(best.out), q: got.q, H: best.H }; } }
    }
    const pages = [{ P: P, R: R, H: got.q || got.H == null ? H : got.H }]; for (let n = 1; n <= got.q; n++) { const N = newPage(si); pages.push({ P: N, R: N.y0, H: n === got.q && got.H != null ? got.H : full }); } const low = pages.map(() => 0);
    got.out.forEach((o) => {
      const el = o.it.el, i = o.it.i, a = o.ch[0], e = o.ch[o.ch.length - 1], p = pages[a.q], top = F + space(i), x = s.x + C.x[a.c]; o.ch.forEach((f) => (low[f.q] = Math.max(low[f.q], f.y + f.h)));
      if (o.ch.length === 1) { ops.push({ k: "col", el: el, v: { "--zx": x, "--zy": p.R + a.y - top, "--zw": C.w[a.c] } }); F = top + o.it.h; }
      else if (a.q === e.q) { const g = getComputedStyle(el), pad = ["paddingLeft", "paddingRight", "borderLeftWidth", "borderRightWidth"].reduce((n, v) => n + (parseFloat(g[v]) || 0), 0), n = o.ch.length, box = Math.max(p.H, e.h) + 1; ops.push({ k: "run", el: el, y: a.y, v: { "--zx": x, "--zy": p.R - top, "--zw": C.w[a.c] * n + C.gap * (n - 1), "--zh": box, "--zg": C.gap + pad }, n: n }); F = top + box; }
      else { const q = pages[e.q], h1 = a.h - o.it.pad + 1, to = q.R - p.R - a.y - o.it.pad; ops.push({ k: "over", el: el, x: C.x[a.c], h1: h1, to: to, w2: s.w - C.w[0], h2: e.h + 2, v: { "--zx": s.x, "--zy": p.R + a.y - top, "--zw": s.w } }); F = top + to + o.it.pad + e.h; }
    });
    if (C.sep) pages.forEach((p, n) => { for (let c = 1; c < C.n; c++) seps.push({ x: s.x + base.ml * k + C.x[c] - C.gap / 2, y: p.R, h: (n < pages.length - 1 ? p.H : low[n]) || 0 }); });
    const z1 = pages[pages.length - 1]; y = z1.R + low[low.length - 1]; used = true; if (IT[IT.length - 1].after) brk = true;
  };
  let first = true;
  secs.forEach((s, si) => {
    if (s.b < s.a) return; if (first) { newPage(si); y = on().y0; first = false; }
    else {
      const p = s.p, was = secs[on().s].p, same = Math.abs(p.w - was.w) < 0.5 && Math.abs(p.h - was.h) < 0.5;
      if (p.st !== "continuous" || !same || brk) { let P; if (!used) { pg.pop(); } P = newPage(si); if ((p.st === "oddPage" && P.no % 2 === 0) || (p.st === "evenPage" && P.no % 2 === 1)) { P.blank = true; if (p.pn && p.pn.s != null) P.no = pg.length > 1 ? pg[pg.length - 2].no + 1 : 1; P = newPage(si); } y = P.y0; used = false; brk = false; }
    }
    const nx = secs.slice(si + 1).find((x) => x.b >= x.a); if (s.cols) columns(s, si, !!nx && nx.p.st === "continuous" && Math.abs(nx.p.w - s.p.w) < 0.5 && Math.abs(nx.p.h - s.p.h) < 0.5); else plain(s, si);
  });
  if (!pg.length) newPage(secs.length - 1); if (brk) newPage(on().s); past(y - 1, on().s);
  const px = (v) => v.toFixed(2) + "px";
  ops.forEach((o) => {
    if (o.k === "push") { o.el.dataset.push = ""; o.el.style.setProperty("--zt", px(o.v)); }
    else if (o.k === "floats") { const at = o.el.firstChild; let n = 0; o.f.forEach((f) => { o.el.insertBefore(_wxSpacer("height:" + px(Math.max(0, f.to - n)) + ";shape-outside:inset(" + px(Math.max(0, f.y - n)) + " 0 0 0)"), at); n = f.to; }); }
    else if (o.k === "row") { const t = document.createElement("tr"); t.className = "we-gap we-gaprow"; t.setAttribute("aria-hidden", "true"); t.innerHTML = '<td colspan="' + o.cols + '" style="height:' + px(o.v) + '"></td>'; o.tr.parentNode.insertBefore(t, o.tr); }
    else {
      o.el.dataset.zc = o.k; Object.keys(o.v).forEach((v) => o.el.style.setProperty(v, px(o.v[v]))); const at = o.el.firstChild;
      if (o.k === "run") { o.el.style.setProperty("--zn", String(o.n)); if (o.y > 0.5) o.el.insertBefore(_wxSpacer("height:" + px(o.y)), at); }
      if (o.k === "over") { const X = px(o.x), Y = px(o.h1); o.el.insertBefore(_wxSpacer("height:" + px(o.to) + ";shape-outside:polygon(0 0," + X + " 0," + X + " " + Y + ",100% " + Y + ",100% 100%,0 100%)"), at); o.el.insertBefore(_wxSpacer("float:right;clear:both;width:" + px(o.w2) + ";height:" + px(o.h2)), at); }
    }
  });
  const end = on(), total = end.top + end.h; doc.style.minHeight = px(total); if (F > total + 1) doc.style.height = px(total);
  we.pages = pg.length; we.pageSect = pg.map((p) => p.s); WXP.pg = pg; WXP.seps = seps; _weSheets(pg, secs, seps, k); _wxLineNos(secs, k, z); _weTocPages(); _wxRefs(); _wePageNo(); _weRulerDraw();
}
// the page a height is on (0 for the first)
function _wxPgAt(y) { const p = WXP.pg; let i = p.length - 1; while (i > 0 && p[i].top - WXG / 2 > y) i--; return Math.max(0, i); }
const _wxYOf = (el) => (el.getBoundingClientRect().top - _weDoc().getBoundingClientRect().top) / _weZ();
function _wePageOfEl(el) { if (!document.getElementById("wePaper").classList.contains("paged") || !WXP.pg.length) return ""; return WXP.pg[_wxPgAt(_wxYOf(el) + 2)].label; }
function _wePageNo(at, of) {
  const n = document.getElementById("wePageNo"), paper = document.getElementById("wePaper"); if (!n || !we) return; of = of || we.pages || 1; if (!paper.classList.contains("paged")) { n.textContent = ""; n.hidden = true; return; }
  if (!at) { const s = getSelection(); let r = null, y = null; if (s.rangeCount && _weDoc().contains(s.anchorNode)) { r = s.getRangeAt(0).getBoundingClientRect(); if (!r || (!r.top && !r.bottom)) { const p = _weParaOf(s.anchorNode); r = p ? p.getBoundingClientRect() : null; } if (r && (r.top || r.bottom)) y = (r.top - paper.getBoundingClientRect().top) / _weZ(); } if (y == null) y = document.getElementById("weScroll").scrollTop + 40 - paper.offsetTop; at = Math.min(of, _wxPgAt(y) + 1); }
  n.hidden = false; n.textContent = "Page " + at + " of " + of;
}
function _weTocPages() {
  const d = _weDoc(); if (!d.querySelector(":scope > .we-toc[data-new-toc]")) return; const at = {};
  d.querySelectorAll(":scope > .we-p").forEach((p) => { const o = _weOutline(p), cap = o == null && _weIsCaption(p); if (o == null && !cap) return; const t = _weTocKey(_weTextOf(p)); if (t) (at[t] = at[t] || []).push({ pg: _wePageOfEl(p), lv: cap ? -1 : o }); });
  d.querySelectorAll(":scope > .we-toc[data-new-toc]").forEach((toc) => { const seen = {}; toc.querySelectorAll(".we-te").forEach((e) => { const all = at[e.dataset.t], out = e.querySelector(".we-tpg"); if (!all || !out) return; const m = /^TOC(\d)$/i.exec(e.dataset.style || ""), lv = m ? +m[1] - 1 : null; let r = seen[e.dataset.t] || 0; while (r < all.length && lv != null && all[r].lv !== lv) r++; if (r >= all.length) r = Math.min(seen[e.dataset.t] || 0, all.length - 1); seen[e.dataset.t] = r + 1; if (out.textContent !== all[r].pg) out.textContent = all[r].pg; }); });
}

/* ---------- the sheets under the words: header, footer, page number, the lines between columns ---------- */
function _weHfHtml(part, side, page, total, k, p) {
  if (!part || !part.lines || !part.lines.length) return "";
  const rows = part.lines.map((l) => {
    const st = _weStyleOf(l.s || (side === "h" ? "Header" : "Footer")), text = (l.x || []).map((x) => (typeof x === "string" ? x : x.f === "PAGE" ? page : x.f === "NUMPAGES" ? String(total) : "")).join(""), look = "font-size:" + ((st.sz || 11) * k).toFixed(2) + "px;" + (st.f ? "font-family:" + _weFont(st.f) + ";" : "") + (st.b ? "font-weight:700;" : "") + (st.i ? "font-style:italic;" : ""), c = text.split("\t");
    return c.length > 1 ? '<div class="we-hfl we-hf3" dir="' + (l.rtl ? "rtl" : "ltr") + '" style="' + look + '"><span dir="auto">' + _weEsc(c[0]) + '</span><span dir="auto">' + _weEsc(c[1]) + '</span><span dir="auto">' + _weEsc(c.slice(2).join(" ")) + "</span></div>" : '<div class="we-hfl" dir="auto" style="' + look + "text-align:" + (l.al === "justify" ? "left" : l.al || "left") + '">' + (_weEsc(text) || "&nbsp;") + "</div>";
  });
  return '<div class="we-hf we-hf-' + side + '" style="' + (side === "h" ? "top" : "bottom") + ":" + (((side === "h" ? p.hd : p.fd) || 36) * k).toFixed(1) + "px;left:" + (p.ml * k).toFixed(1) + "px;right:" + (p.mr * k).toFixed(1) + 'px">' + rows.join("") + "</div>";
}
function _weSheets(pg, secs, seps, k) {
  const hf = (we.data && we.data.hf) || [], n = pg.length, zk = _weK();
  document.getElementById("weSheets").innerHTML = pg.map((g, i) => {
    const p = secs[g.s].p, d = hf[Math.min(g.s, Math.max(0, hf.length - 1))] || {}, own = d.tp && (!i || pg[i - 1].s !== g.s), h = own ? d.h1 : d.h, f = own ? d.f1 : d.f, num = we.numbers && !own && !_weHfHasPage(h) && !_weHfHasPage(f);
    const inner = g.blank ? "" : _weHfHtml(h, "h", g.label, n, k, p) + _weHfHtml(f, "f", g.label, n, k, p) + (num ? '<span class="we-pgnum we-pg-' + we.numbers + '" style="font-size:' + Math.max(7, 10.5 * zk).toFixed(1) + 'px">' + _wePageWords(g.label, n) + "</span>" : "");
    return '<div class="we-sheet" data-pg="' + (i + 1) + '" style="top:' + Math.round(g.top) + "px;left:" + Math.round(g.x) + "px;height:" + Math.round(g.h) + "px;width:" + Math.round(g.w) + 'px">' + inner + "</div>";
  }).join("") + seps.map((s) => '<i class="we-sep" style="left:' + s.x.toFixed(1) + "px;top:" + s.y.toFixed(1) + "px;height:" + s.h.toFixed(1) + 'px"></i>').join("");
}
// a number beside every line, or every fifth, where a section asks for it
function _wxLineNos(secs, k, z) {
  if (!secs.some((s) => s.p.ln)) return; const doc = _weDoc(), o = doc.getBoundingClientRect(), kids = doc.children, out = []; let n = null, page = -1, was = null;
  secs.forEach((s) => {
    const l = s.p.ln; if (!l) { was = null; return; } if (n == null || l.re === "newSection" || !was) n = l.re === "continuous" && n != null ? n : l.s || 1; was = l;
    for (let i = s.a; i <= s.b; i++) {
      const el = kids[i]; if (!el || !el.classList.contains("we-p") || el.dataset.nln) continue; const r = document.createRange(); r.selectNodeContents(el); const rows = []; let all = Array.from(r.getClientRects()).filter((c) => c.height > 1 && c.width >= 0); if (!all.length) all = [el.getBoundingClientRect()];
      all.forEach((c) => { const t = (c.top - o.top) / z, b = (c.bottom - o.top) / z, x = (c.left - o.left) / z, w = rows.find((q) => Math.min(b, q.b) - Math.max(t, q.t) > 0.5 * Math.min(b - t, q.b - q.t) && Math.abs(x - q.x) < 2000 && (!s.cols || _wxColOf(s, x) === q.c)); if (w) { w.t = Math.min(w.t, t); w.b = Math.max(w.b, b); } else rows.push({ t: t, b: b, x: x, c: s.cols ? _wxColOf(s, x) : 0 }); });
      const gaps = el.querySelectorAll(".we-gap"); rows.filter((q) => !Array.from(gaps).some((g) => { const c = g.getBoundingClientRect(); return Math.abs((c.top - o.top) / z - q.t) < 0.5 && Math.abs(c.height / z - (q.b - q.t)) < 0.5; })).forEach((q) => { const at = _wxPgAt(q.t + 1); if (at !== page) { if (page >= 0 && l.re === "newPage") n = l.s || 1; page = at; } if (n % l.by === 0) out.push('<b class="we-lno" style="top:' + q.t.toFixed(1) + "px;height:" + (q.b - q.t).toFixed(1) + "px;left:" + (_wxColLeft(s, q.c, k) - (l.d || 18) * k).toFixed(1) + 'px">' + n + "</b>"); n++; });
    }
  });
  document.getElementById("weSheets").insertAdjacentHTML("beforeend", out.join(""));
}
const _wxColOf = (s, x) => { let c = 0; s.cols.x.forEach((v, i) => { if (x >= _wxColLeft(s, i) - 2) c = i; }); return c; };
const _wxColLeft = (s, c) => parseFloat(getComputedStyle(_weDoc()).paddingLeft) + s.x + (s.cols ? s.cols.x[c] : 0);
function _weHfDbl(e) {
  if (!we || !document.getElementById("wePaper").classList.contains("paged") || !WXP.pg.length) return; const k = _weK() * WE_PX, y = (e.clientY - _weDoc().getBoundingClientRect().top) / _weZ(), i = _wxPgAt(y), g = WXP.pg[i], p = _wxSecs()[g.s].p, at = y - g.top;
  if (at < p.mt * k * 0.92) { e.preventDefault(); weHfOpen("h", i + 1); } else if (at > g.h - 0.92 * p.mb * k && at < g.h) { e.preventDefault(); weHfOpen("f", i + 1); }
}

/* ---------- pages as pictures of themselves: side by side, in the list of pages, before printing, and on paper ---------- */
function _we58PagesInfo() {
  const paper = document.getElementById("wePaper"), doc = _weDoc(), z = _weZ(), o = doc.getBoundingClientRect(), kids = Array.from(doc.children), pg = WXP.pg.length ? WXP.pg : [{ top: 0, h: paper.offsetHeight, w: paper.offsetWidth, x: 0 }], rects = kids.map((e) => { const r = e.getBoundingClientRect(); return { t: (r.top - o.top) / z, b: (r.bottom - o.top) / z, l: (r.left - o.left) / z, w: r.width / z }; });
  const pages = pg.map(() => []); rects.forEach((r, i) => { const a = _wxPgAt(r.t + 1), b = Math.max(a, _wxPgAt(Math.max(r.t, r.b - 2))); for (let n = a; n <= b; n++) pages[n].push(i); });
  return { W: Math.max(...pg.map((p) => p.w)), H: Math.max(...pg.map((p) => p.h)), P: pg.length, pg: pg, kids: kids, rects: rects, pages: pages, paper: paper, doc: doc, sheets: document.getElementById("weSheets") };
}
function _we58PageEl(f, n) {
  const g = f.pg[n], paper = document.createElement("div"), sheets = document.createElement("div"), doc = document.createElement("div"); paper.id = "wePaper"; paper.className = f.paper.className; paper.setAttribute("style", f.paper.getAttribute("style") || "");
  Object.assign(paper.style, { width: g.w + "px", height: g.h + "px", minHeight: "0", position: "relative", overflow: "hidden", transform: "", margin: "0 auto" }); sheets.id = "weSheets"; sheets.className = f.sheets ? f.sheets.className : "we-sheets";
  const s = f.sheets && f.sheets.querySelector('.we-sheet[data-pg="' + (n + 1) + '"]'); if (s) { const c = s.cloneNode(true); c.style.top = c.style.left = "0px"; sheets.appendChild(c); }
  if (f.sheets) f.sheets.querySelectorAll(".we-sep, .we-lno").forEach((e) => { const y = parseFloat(e.style.top); if (y < g.top - 1 || y > g.top + g.h) return; const c = e.cloneNode(true); c.style.top = y - g.top + "px"; c.style.left = parseFloat(e.style.left) - g.x + "px"; sheets.appendChild(c); });
  const list = f.pages[n] || [], cs = getComputedStyle(f.doc); doc.id = "weDoc"; doc.className = f.doc.className;
  if (list.length && !list.some((i) => f.kids[i].dataset.zc)) {
    doc.style.cssText = "position:absolute;left:" + (-g.x).toFixed(2) + "px;width:" + f.paper.offsetWidth + "px;top:" + (f.rects[list[0]].t - g.top).toFixed(2) + "px;padding:0 " + cs.paddingRight + " 0 " + cs.paddingLeft + ";min-height:0;height:auto;margin:0;display:flow-root;box-sizing:border-box";
    list.forEach((i, at) => { const c = f.kids[i].cloneNode(true); c.removeAttribute("id"); if (!at) c.style.setProperty("margin-top", "0", "important"); doc.appendChild(c); });
  } else { doc.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;padding:0;min-height:0;margin:0"; list.forEach((i) => { const c = f.kids[i].cloneNode(true), r = f.rects[i], set = (a, v) => c.style.setProperty(a, v, "important"); c.removeAttribute("id"); set("position", "absolute"); set("margin", "0"); set("top", (r.t - g.top).toFixed(2) + "px"); set("left", (r.l - g.x).toFixed(2) + "px"); set("width", r.w.toFixed(2) + "px"); set("box-sizing", "border-box"); doc.appendChild(c); }); }
  paper.appendChild(sheets); paper.appendChild(doc); return paper;
}
// a page in a frame of its own size, made smaller by s
const _wxTileSize = (t, g, s) => { const w = Math.round(g.w * s) + "px", h = Math.round(g.h * s) + "px"; Object.assign(t.style, { width: w, height: h, containIntrinsicSize: w + " " + h }); t.firstChild.style.transform = "scale(" + s.toFixed(5) + ")"; };
function _wxPgTile(cls, f, n, s) { const t = document.createElement("div"), i = document.createElement("div"), g = f.pg[n]; t.className = cls; t.dataset.pg = String(n + 1); i.className = "we58-pvscale"; i.style.width = g.w + "px"; i.style.height = g.h + "px"; i.appendChild(_we58PageEl(f, n)); t.appendChild(i); _wxTileSize(t, g, s || 1); return t; }
// the first page as a small picture w wide, whatever way the document is being read
// one page drawn small, as it really is; a very small one comes nearer, so that its words can be read. o: g its paper, kids the blocks on it, look the rules of its styles where it isn't this document
function _wxSmall(host, w, o) {
  const f = w < 130 ? 0.42 : w < 170 ? 0.52 : 1, m = (v) => (f < 1 ? Math.min(v * f, 32) : v), g = { w: o.g.w * f, h: o.g.h * f, ml: m(o.g.ml), mr: m(o.g.mr), mt: m(o.g.mt), mb: m(o.g.mb) }, W = g.w * WE_PX, H = g.h * WE_PX, k = w / W, d = document.createElement("div"), i = document.createElement("div"), paper = document.createElement("div"), doc = document.createElement("div"), wrap = _we58PvWrap(), px = (v) => (v * WE_PX).toFixed(1) + "px"; i.className = "we58-pvscale"; i.style.cssText = "width:" + W + "px;height:" + H + "px;transform:scale(" + k.toFixed(5) + ")"; d.style.cssText = "width:" + w + "px;height:" + Math.round(H * k) + "px;overflow:hidden;position:relative";
  paper.id = "wePaper"; paper.className = "we-paper paged"; paper.style.cssText = "--wk:1;position:relative;width:" + W + "px;height:" + H + "px;min-height:0;margin:0;overflow:hidden;background:#fff;box-shadow:none"; doc.id = "weDoc"; doc.dir = "ltr"; doc.className = _weDoc().className; doc.style.cssText = "position:absolute;left:0;top:0;width:100%;box-sizing:border-box;min-height:0;margin:0;padding:" + [g.mt, g.mr, 0, g.ml].map(px).join(" ");
  o.kids.forEach((c) => { c.removeAttribute("id"); if (c.dataset.push) c.style.removeProperty("margin-top"); delete c.dataset.push; delete c.dataset.zc; ["--zt", "--zx", "--zy", "--zw", "--zh", "--zn", "--zg"].forEach((v) => c.style.removeProperty(v)); doc.appendChild(c); }); doc.querySelectorAll("[contenteditable]").forEach((e) => e.removeAttribute("contenteditable")); paper.appendChild(doc); i.appendChild(paper); d.appendChild(i); wrap.appendChild(d); const r = host.shadowRoot || host.attachShadow({ mode: "open" }), sheets = _we58PvSheets().slice(); doc.classList.toggle("wx-near", f < 1); const own = new CSSStyleSheet(); own.replaceSync(o.look != null ? o.look : (document.getElementById("weStyleCss") || {}).textContent || ""); sheets[1] = own; r.adoptedStyleSheets = sheets; r.replaceChildren(wrap); host.style.width = w + "px"; host.style.height = Math.round(H * k) + "px";
}
const _wxMini = (host, w) => _wxSmall(host, w, { g: _wxSecs()[0].p, kids: Array.from(_weDoc().children).slice(0, 40).map((e) => e.cloneNode(true)) });
// printing: each page a sheet of its own paper size. A browser that gives the whole print one size gets wider pages fitted to it
function we58PrintPages() {
  if (!we) return; const was = we.view || "print", root = document.documentElement, old = document.getElementById("we58Print"); if (was !== "print") weView("print"); if (WE58Z.ov) _we58PvClose(); WE58Z.forceR = 1; _weFit(); const f = _we58PagesInfo(), secs = _wxSecs(), box = document.createElement("div"), look = new CSSStyleSheet(), names = {}; delete WE58Z.forceR;
  if (old) old.remove(); box.id = "we58Print"; box.setAttribute("aria-hidden", "true"); look.replaceSync("#wePaper{box-shadow:none!important;margin:0!important}.we-sheet{box-shadow:none!important}"); const first = f.pg[0], own = !!(window.CSS && CSS.supports && CSS.supports("page", "a")), base = _we58PvSheets().concat([look]); let css = "";
  f.pg.forEach((g, n) => {
    const p = secs[g.s || 0].p, size = p.w.toFixed(1) + "pt " + p.h.toFixed(1) + "pt", s = document.createElement("div"), w = _we58PvWrap(); if (!names[size]) { names[size] = "wxp" + Object.keys(names).length; css += "@page" + (n && own ? " " + names[size] : "") + "{size:" + (n && !own ? "" : size) + ";margin:0}"; if (!n && own) css += "@page " + names[size] + "{size:" + size + ";margin:0}"; }
    const fit = own ? 1 : Math.min(1, first.w / g.w, first.h / g.h); s.className = "wx-prs"; if (own) s.style.setProperty("page", names[size]); s.style.width = (own ? g.w : first.w).toFixed(2) + "px"; s.style.height = ((own ? g.h : first.h) - 1).toFixed(2) + "px"; const el = _we58PageEl(f, n); if (fit < 1) { el.style.transformOrigin = "0 0"; el.style.transform = "scale(" + fit.toFixed(4) + ")"; }
    w.appendChild(el); const r = s.attachShadow({ mode: "open" }); r.adoptedStyleSheets = base; r.appendChild(w); box.appendChild(s);
  });
  document.body.appendChild(box); const st = document.getElementById("we58PrintCss") || document.head.appendChild(Object.assign(document.createElement("style"), { id: "we58PrintCss" }));
  if (!own) css = css.replace(/@page\{size:;margin:0\}/g, ""); st.textContent = "@media print{" + css + "html.we58-printing,html.we58-printing body{zoom:1!important;background:#fff!important;margin:0!important;padding:0!important;height:auto!important;overflow:visible!important}html.we58-printing>:not(body),html.we58-printing:not(#a#b#c#d#e) body>*:not(#we58Print){display:none!important}html.we58-printing:not(#a#b#c#d#e),html.we58-printing:not(#a#b#c#d#e) body{background:#fff!important}html.we58-printing:not(#a#b#c#d#e) body::before,html.we58-printing:not(#a#b#c#d#e) body::after{content:none!important}html.we58-printing #we58Print{display:block!important}.wx-prs{position:relative;overflow:hidden;break-after:page}.wx-prs:last-child{break-after:auto}}#we58Print{display:none}";
  root.classList.add("we58-printing"); let done = false; const end = () => { if (done) return; done = true; root.classList.remove("we58-printing"); const b = document.getElementById("we58Print"); if (b) b.remove(); if (we) { if (was !== "print") weView(was); else _weFit(); } }; window.addEventListener("afterprint", end, { once: true }); setTimeout(() => { try { window.print(); } catch (e) {} setTimeout(() => { if (!(window.matchMedia && matchMedia("print").matches)) end(); }, 1500); }, 60);
}

/* ---------- the ruler: the page's width where the cursor is, and the indents of its paragraph ---------- */
function _weRulerDraw() {
  const rul = document.getElementById("weRuler"), paper = document.getElementById("wePaper"); if (!rul || !we) return; const show = we.ruler && paper.classList.contains("paged") && document.getElementById("weScroll").clientWidth >= 640 && we.view !== "read"; rul.hidden = !show; if (!show) return;
  const p = _wePage(), base = _wxSheet(), zk = _weK(), k = WE_PX * zk, W = paper.offsetWidth, x0 = ((base.w - p.w) * k) / 2, a = x0 + p.ml * k, b = x0 + (p.w - p.mr) * k, inner = document.getElementById("weRulerIn"), cv = rul.querySelector("canvas"), dpr = window.devicePixelRatio || 1; inner.style.width = W + "px";
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(22 * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(22 * dpr); } cv.style.width = W + "px"; cv.style.height = "22px"; const c = cv.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, 22); c.fillStyle = "#C9CDD4"; c.fillRect(x0, 3, p.w * k, 16); c.fillStyle = "#FFFFFF";
  const cols = _wxCols(p, p.w - p.ml - p.mr, 1); if (cols) cols.x.forEach((x, i) => c.fillRect(a + x * k, 3, cols.w[i] * k, 16)); else c.fillRect(a, 3, b - a, 16);
  const cm = _weCm(), unit = (cm ? 72 / 2.54 : 72) * k, parts = cm ? 4 : 8; c.strokeStyle = "#3D4451"; c.fillStyle = "#26292E"; c.lineWidth = 1; c.font = "600 " + Math.max(8, Math.min(11, 9.5 * Math.max(0.8, zk))).toFixed(1) + "px Calibri, Carlito, Arial, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
  const s = getSelection(), P = s.rangeCount && _weDoc().contains(s.anchorNode) ? _weParaOf(s.anchorNode) : null, rtl = !!P && P.dataset.rtl === "1", zero = rtl ? b : a, way = rtl ? -1 : 1;
  for (const d of [-1, 1]) for (let t = d > 0 ? 0 : 1; ; t++) { const x = zero + (d * way * t * unit) / parts; if (x < x0 || x > x0 + p.w * k) break; if (t && t % parts === 0) { c.fillText(String(t / parts), x, 11.5); continue; } if (!t) continue; const h = t % (parts / 2) === 0 ? 6 : 3; c.beginPath(); c.moveTo(Math.round(x) + 0.5, 11 - h / 2); c.lineTo(Math.round(x) + 0.5, 11 + h / 2); c.stroke(); }
  const g = P ? getComputedStyle(P) : null, top = P && P.parentNode === _weDoc(), box = P ? P.getBoundingClientRect() : null, in0 = inner.getBoundingClientRect(), z = _weZ(), edge = P ? (top ? (rtl ? box.right : box.left) - in0.left : 0) / z : 0, from = P && top && P.dataset.zc !== "over" ? edge : zero, pad = g ? parseFloat(g.paddingInlineStart) || 0 : 0, ti = g ? parseFloat(g.textIndent) || 0 : 0;
  [["weRulFirst", pad + ti], ["weRulLeft", pad], ["weRulBox", pad]].forEach(([id, v]) => { const e = document.getElementById(id); if (e) { e.style.left = (from + way * v).toFixed(1) + "px"; e.hidden = !P || !!P.dataset.list; } }); we.rulP = P;
}
function _weRulDown(e, what) {
  if (!we || !we.rulP) return; e.preventDefault(); const p = we.rulP, k = WE_PX * _weK(), z = _weZ(), rul = document.getElementById("weRuler"), sel = _weSelParas().filter((x) => !x.dataset.list), all = sel.length ? sel : [p], step = _weCm() ? 72 / 2.54 / 4 : 4.5, g = getComputedStyle(p), in0 = (parseFloat(g.paddingInlineStart) || 0) / k, first0 = (parseFloat(g.textIndent) || 0) / k, x0 = e.clientX, way = p.dataset.rtl === "1" ? -1 : 1, r2 = (v) => String(Math.round(v * 100) / 100); _weSnap("format");
  const move = (ev) => { const d = Math.round((way * (ev.clientX - x0)) / z / k / step) * step; all.forEach((q) => { let a = in0, f = first0; if (what === "first") f = first0 + d; else { a = in0 + d; if (what === "left") f = first0 - d; } a = Math.max(0, Math.min(432, a)); f = Math.max(-a, Math.min(432, f)); q.dataset.ind = r2(a); q.dataset.first = r2(f); _we58Look(q); }); _weRulerDraw(); }, up = () => { document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up); _weChanged(); _wePagSoon(); };
  document.addEventListener("pointermove", move); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up); try { if (e.pointerId != null) rul.setPointerCapture(e.pointerId); } catch (x) {}
}
