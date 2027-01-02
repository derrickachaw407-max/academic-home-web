/* ---------- words with one look, and the things that stand between them ---------- */
function _weRunHtml(r) {
  if (r.a) return _weAtomHtml(r);
  const e = _weEsc, css = [], at = ['data-o="' + e(r.o) + '"'], has = (k) => r[k] != null, d = (k, v) => at.push("data-" + k + '="' + e(v) + '"');
  if (r.sp) css.push("letter-spacing:" + _wePx(r.sp)); if ("b" in r) css.push("font-weight:" + (r.b ? 700 : 400)); if ("i" in r) css.push("font-style:" + (r.i ? "italic" : "normal"));
  if ("u" in r || "s" in r) css.push("text-decoration:" + ([r.u && "underline", r.s && "line-through"].filter(Boolean).join(" ") || "none"));
  if (r.sz) css.push("font-size:" + _wePx(r.sz)); if (r.f) css.push("font-family:" + _weFont(r.f)); if (r.c) css.push("color:#" + r.c); if (r.hl) css.push("background:" + (WE_HL[r.hl] || "transparent")); if (r.caps) css.push("text-transform:uppercase");
  if (r.dc) d("c", r.dc); if (has("sc")) d("sc", r.sc ? 1 : 0); if (r.caps) d("caps", 1); if (has("ds")) d("ds", r.ds ? 1 : 0); if (r.uk && WE58_UK[r.uk]) d("uk", r.uk); if (r.sp) d("sp", Number(r.sp));
  let h = "<span " + at.join(" ") + (css.length ? ' style="' + css.join(";") + '"' : "") + ">" + e(r.x).replace(/\n/g, "<br>") + "</span>"; if (r.va === "sup" || r.va === "sub") h = "<" + r.va + ">" + h + "</" + r.va + ">";
  return r.h && /^(https?:|mailto:|#)/i.test(String(r.h).trim()) ? '<a href="' + e(r.h) + '" class="we-a">' + h + "</a>" : h;
}
function _weAtomHtml(r) {
  const e = _weEsc, label = e(r.label || ""), atom = (cls, data, inner) => '<span class="we-atom ' + cls + '" contenteditable="false" data-a="' + e(r.a) + '"' + Object.entries(data || {}).map(([k, v]) => (v == null ? "" : k === "title" ? ' title="' + e(v) + '"' : " data-" + k + '="' + e(v) + '"')).join("") + ">" + inner + "</span>";
  if (r.k === "img" && we.images[r.a]) return atom("we-img", { alt0: r.alt || "" }, '<img src="' + _weUrl(r.a, we.images[r.a]) + '" alt="' + e(r.alt || "Picture") + '" draggable="false"' + (r.w ? ' style="width:' + _wePx(r.w) + '"' : "") + ">");
  if (r.k === "math" && r.m) return _wxEqHtml(WXQ.clean(r.m), { a: r.a, line: r.line, keep: !r.e });
  if (r.k === "box" && r.box) return _wxBoxHtml(Object.assign({}, r.box, { a: r.a, w: r.w, h: r.h }));
  if (r.k === "note") return atom("we-note", r.nt && r.fn != null ? { nt: r.nt, fn: r.fn, ntext: r.text || "", ntext0: r.text || "", title: "Footnote " + (r.label || "") } : { title: "Footnote " + (r.label || "") }, "<sup>" + label + "</sup>");
  if (r.k === "break") return atom("we-break" + (r.label === "Page break" ? " we-pbreak" : ""), null, label);
  if (r.k === "field" && r.seq) return atom("we-seq", { seq: r.seq, n0: r.label }, label);
  if (r.k === "field" && r.ref) return _wxRefHtml({ a: r.a, x: r.label, to: r.ref.to, w: r.ref.w });
  if (r.k === "cite" && r.c) { const p = String(r.c).split("|"), of = (k) => { const x = p.slice(2).find((v) => v.indexOf(k + "=") === 0); return x ? x.slice(k.length + 1) : ""; }; return atom("we58-cite", { cite: (p[1] || "").split(",").filter(Boolean).join(","), pg: of("p"), narr: of("n") === "1" ? "1" : "", c0: r.label || "", ct: r.label || "" }, label); }
  return atom((r.k === "cite-w" ? "we58-citew " : "") + "we-chip we-k-" + e(r.k || "chip"), { tags: r.k === "cite-w" ? (r.tags || []).join(",") : null, title: "Kept as it is" }, label || "•");
}
// the same things as the saving plan needs them
function _wxAtomPlan(n) {
  const d = n.dataset, c = n.classList, pic = (o) => (d.alt58 != null ? Object.assign(o, { alt: d.alt58 }) : o);
  if (d.to) return d.a ? (d.x0 === n.textContent ? { a: d.a } : { a: d.a, rx: n.textContent }) : { ref: d.to, w: d.w, x: n.textContent };
  if (d.box) return _wxBoxPlan(n);
  if (d.a && !d.c58chg) return pic({ a: d.a }); if (d.seq) return { seq: d.seq, x: n.textContent }; if (d.pic) return pic({ pic: d.pic, w: Number(d.w) || 300 }); if (d.brk) return { brk: d.brk };
  if (c.contains("we58-cite")) {
    const ids = _we58CiteIds(n).filter((x) => /^[A-Za-z0-9_]{1,40}$/.test(x)); if (!ids.length) return d.a ? { a: d.a } : null; const pg = String(d.pg || "").replace(/\|/g, " ").slice(0, 60), o = { c: "ah58c|" + ids.join(",") + (pg ? "|p=" + pg : "") + (d.narr === "1" ? "|n=1" : ""), x: d.ct || n.textContent }, p = n.closest(".we-p"), f = p ? _weFmt(n, p) : {};
    ["b", "u", "s", "f", "sz", "c", "hl"].forEach((k) => { if (f[k] != null && f[k] !== false) o[k] = f[k]; }); return { cite: o };
  }
  if (d.m) return d.line ? { eq: d.m, line: 1 } : { eq: d.m }; return c.contains("we58-note") && d.nk ? { note: d.nt === "end" ? "end" : "foot", text: d.ntext || "" } : null;
}
