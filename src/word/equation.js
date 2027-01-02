/* Equations in the document: shown as MathML, saved as Word's own. Built and changed on the Equation page. */
const _wxMathOk = (() => { // browsers without MathML show the line that was typed
  let ok = null;
  return () => {
    if (ok !== null) return ok;
    const d = document.createElement("div"); d.style.cssText = "position:absolute;visibility:hidden";
    d.innerHTML = '<math><mspace width="9px" height="60px"></mspace></math>'; document.body.appendChild(d);
    ok = d.offsetHeight > 50; d.remove(); return ok;
  };
})();
const _wxMath = (m, block) => (_wxMathOk() ? "<math" + (block ? ' display="block"' : "") + ">" + m + "</math>" : '<span class="we-eqt">' + _weEsc(WXQ.line(m)) + "</span>");
function _wxEqHtml(m, o) {
  return '<span class="we-atom we-eq" contenteditable="false" role="img" aria-label="' + _weEsc(WXQ.line(m)) + '"' + (o.a ? ' data-a="' + _weEsc(o.a) + '"' : "") + ' data-m="' + _weEsc(m) + '"' + (o.line ? ' data-line="1"' : "") + (o.keep ? ' data-keep="1"' : "") + ">" + _wxMath(m, o.line) + "</span>";
}
const _wxEqNode = (m, o) => { const d = document.createElement("div"); d.innerHTML = _wxEqHtml(m, o); return d.firstChild; };

// puts something at the cursor, in the words or on a line of its own, and the cursor after it
function _wxPut(node, own) {
  _weBack(); const s = getSelection(), doc = _weDoc();
  let r = s.rangeCount && doc.contains(s.getRangeAt(0).commonAncestorContainer) ? s.getRangeAt(0) : null, p = r && _weParaOf(r.startContainer);
  if (!p) { p = doc.lastElementChild; if (!p || !p.classList.contains("we-p")) { p = _we58Para(we.data.default); doc.appendChild(p); } r = document.createRange(); r.selectNodeContents(p); r.collapse(false); }
  if (!r.collapsed) { r.deleteContents(); p = _weParaOf(r.startContainer) || p; }
  const put = (el, at, last) => { const c = document.createRange(); if (last) c.setStartAfter(el); else c.setStart(el, at); c.collapse(true); s.removeAllRanges(); s.addRange(c); };
  if (!own) { r.insertNode(node); put(node, 0, true); _weFixEmpty(p); }
  else {
    const full = (x) => _weHasWords(x) || x.querySelector(".we-atom"); let to = p;
    if (full(p)) {
      const end = document.createRange(); end.setStart(r.startContainer, r.startOffset); end.setEnd(p, p.childNodes.length); const rest = end.extractContents(), tail = p.cloneNode(false);
      delete tail.dataset.id; if (p.dataset.id) tail.dataset.from = p.dataset.id; tail.appendChild(rest); to = _we58Para(we.data.default);
      if (!full(p)) { p.before(to); p.append(...tail.childNodes); } else { p.after(to); _weFixEmpty(p); if (full(tail)) { to.after(tail); _weFixEmpty(tail); } }
    }
    to.replaceChildren(node); let next = to.nextElementSibling;
    if (!next || !next.classList.contains("we-p")) { next = _we58Para(we.data.default); next.innerHTML = "<br>"; to.after(next); }
    put(next, 0);
  }
  _weNormalize(); _weRenumber(); _weKeep(); _weChanged(); _wePagSoon(); _weCaretIntoView();
}

/* ---------- the page ---------- */
const WXE = { at: null, own: false, tab: "SHAPES", all: false };
function wxEq(atom) {
  if (!we) return;
  const s = getSelection(), sel = atom || !s.rangeCount || !_weDoc().contains(s.anchorNode) ? "" : s.toString().trim(), p = s.rangeCount && _weParaOf(s.anchorNode);
  WXE.at = atom || null; WXE.all = false; WXE.own = atom ? atom.dataset.line === "1" : !p || !_weHasWords(p);
  _weFloatHide();
  const page = _we58Modal("wxEqPage", "Equation", _wxEqBody, _wxEqDone, atom ? "Done" : "Insert");
  const f = _wxId("wxEqIn"); f.value = atom ? WXQ.line(atom.dataset.m) : sel.length < 200 && !/\n/.test(sel) ? sel : "";
  page.classList.add("wx-eqp"); _wxEqSee(); _wxEqPick();
  if (!f.dataset.on) {
    f.dataset.on = "1"; f.addEventListener("input", _wxEqSee);
    f.addEventListener("keydown", (e) => {
      if (e.key === "Tab" && !e.shiftKey && _wxEqNext()) return e.preventDefault();
      if (e.key === "Enter") { e.preventDefault(); if (!_wxEqNext()) page.querySelector(".we58-ok").click(); }
    });
    f.addEventListener("focus", () => page.classList.add("wx-eqt")); f.addEventListener("blur", () => page.classList.remove("wx-eqt"));
    page.addEventListener("mousedown", (e) => { if (e.target.closest(".wx-eqk, .wx-eqs, .wx-eqv")) e.preventDefault(); });
    page.addEventListener("click", _wxEqClick);
  }
}
function _wxEqBody() {
  return '<div class="wx-eqv" id="wxEqSee" aria-live="polite"></div><textarea class="wx-eqi" id="wxEqIn" rows="1" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" enterkeyhint="next" aria-label="Equation" placeholder="x̄ = (∑x)/n"></textarea>' +
    '<div class="wx-seg wx-eqo" role="group"><button type="button" data-own="1">On its own line</button><button type="button" data-own="">In the text</button></div>' +
    '<div class="wx-eqr"><div class="wx-eqh"><h3>Ready-made</h3><button type="button" data-all="1"></button></div><div class="wx-rdy"></div></div>' +
    '<div class="wx-seg wx-eqs" role="tablist">' + [["SHAPES", "Shapes"], ["SIGNS", "Signs"], ["GREEK", "Greek"], ["ARROWS", "Arrows"]].map((t) => '<button type="button" role="tab" data-tab="' + t[0] + '">' + t[1] + "</button>").join("") + '</div><div class="wx-eqk"></div>' +
    (WXE.at ? '<button type="button" class="wx-eqx" data-rm="1">' + wxIc("del", 20) + "Remove the equation</button>" : "");
}
function _wxEqPick() {
  const page = _wxId("wxEqPage"), q = (s) => page.querySelector(s), first = ["Mean", "Standard deviation", "Sample size", "Chi-square"];
  page.querySelectorAll("[data-own]").forEach((b) => b.setAttribute("aria-pressed", String(!!b.dataset.own === WXE.own)));
  q("[data-all]").textContent = WXE.all ? "Fewer" : "All " + WXQ.READY.length;
  q(".wx-rdy").innerHTML = WXQ.READY.map((r, i) => (WXE.all || first.indexOf(r[0]) >= 0 ? '<button type="button" data-eq="' + i + '"><span>' + _wxMath(WXQ.read(r[1])) + "</span><b>" + r[0] + "</b></button>" : "")).join("");
  page.querySelectorAll("[data-tab]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === WXE.tab)));
  const k = q(".wx-eqk"); k.className = "wx-eqk" + (WXE.tab === "SHAPES" ? " wx-shp" : "");
  k.innerHTML = WXQ[WXE.tab].map((x) => (WXE.tab === "SHAPES" ? '<button type="button" data-in="' + _weEsc(x[1]) + '" aria-label="' + x[0] + '" title="' + x[0] + '">' + _wxMath(WXQ.read(x[1])) + "</button>" : '<button type="button" data-in="' + _weEsc(x) + '">' + _weEsc(x) + "</button>")).join("");
}
function _wxEqSee() {
  const f = _wxId("wxEqIn"), v = _wxId("wxEqSee"), t = f.value.trim(), page = _wxId("wxEqPage");
  v.innerHTML = t ? "<span>" + _wxMath(WXQ.read(t), true) + "</span>" : ""; page.querySelector(".we58-ok").disabled = !t;
  const m = v.firstChild; if (m) { m.style.fontSize = ""; const k = Math.min(1, (v.clientWidth - 32) / m.scrollWidth, (v.clientHeight - 20) / m.offsetHeight); if (k < 1) m.style.fontSize = Math.max(0.42, k) + "em"; }
  f.style.height = "auto"; f.style.height = Math.min(132, f.scrollHeight) + "px";
}
// the next place still to fill, chosen so that typing fills it
function _wxEqNext(from) {
  const f = _wxId("wxEqIn"), at = f.selectionEnd || 0; let i = f.value.indexOf("□", from != null ? from : at); if (i < 0 && from == null) i = f.value.indexOf("□");
  if (i < 0) return false; f.focus(); f.setSelectionRange(i, i + 1); return true;
}
function _wxEqAdd(t) {
  const f = _wxId("wxEqIn"), a = f.selectionStart, b = f.selectionEnd, had = f.value.slice(a, b); let put = t, used = false;
  if (had && had !== "□" && put.indexOf("□") >= 0) { const wrap = /^[□]$/.test(put[0]) && had.length > 1 && !/[|\[]/.test(put); put = put.replace("□", () => (wrap ? "(" + had + ")" : had)); used = true; }
  else if (had === "□" && (/[√∛^_/]/.test(f.value[a - 1] || "") || /[/^_]/.test(f.value[b] || "")) && /[/^_√∑∫]/.test(put)) put = "(" + put + ")";
  else if (!had && /^□[\^_]/.test(put) && /[\p{L}\p{N}\p{M})\]]/u.test(f.value[a - 1] || "")) put = put.slice(1); // a power goes on what stands before it
  if (WXE.tab === "SHAPES" && /^[^\^_]/.test(put)) { const l = f.value[a - 1], n = f.value[b]; if (l && /[\p{L}\p{N}□)\]]/u.test(l)) put = " " + put; if (n && /[\p{L}\p{N}□(\[]/u.test(n)) put += " "; }
  f.focus(); f.setRangeText(put, a, b, "end"); const n = put.indexOf("□"); if (n >= 0) f.setSelectionRange(a + n, a + n + 1); else if (used) f.setSelectionRange(a + put.length, a + put.length);
  _wxEqSee();
}
function _wxEqClick(e) {
  const b = e.target.closest("button"), f = _wxId("wxEqIn"), q = e.target.closest("#wxEqSee .qb");
  if (q) { const n = Array.from(_wxId("wxEqSee").querySelectorAll(".qb")).indexOf(q); let i = -1; for (let k = 0; k <= n; k++) i = f.value.indexOf("□", i + 1); if (i >= 0) { f.focus(); f.setSelectionRange(i, i + 1); } return; }
  if (e.target.closest("#wxEqSee")) return f.focus(); if (!b) return; const d = b.dataset;
  if (d.own != null) { WXE.own = !!d.own; _wxEqPick(); }
  else if (d.all) { WXE.all = !WXE.all; _wxEqPick(); }
  else if (d.tab) { WXE.tab = d.tab; _wxEqPick(); }
  else if (d.eq) { f.value = WXQ.READY[d.eq][1]; f.setSelectionRange(f.value.length, f.value.length); _wxEqSee(); _wxId("wxEqPage").querySelector(".wx-pgb").scrollTop = 0; }
  else if (d.in) _wxEqAdd(d.in);
  else if (d.rm) { const at = WXE.at; _we58ModalClose("wxEqPage"); _wxAtomOut(at); }
}
function _wxEqDone() {
  const t = _wxId("wxEqIn").value.trim(), at = WXE.at; if (!t) return false;
  const m = WXQ.read(t), now = at && at.isConnected;
  if (now && m === at.dataset.m && WXE.own === (at.dataset.line === "1")) return;
  const n = _wxEqNode(m, { a: now ? at.dataset.a : "", line: WXE.own }); if (now && at.dataset.a) n.dataset.c58chg = "1";
  _weBack(); _weSnap("equation"); if (!now) return void _wxPut(n, WXE.own);
  at.replaceWith(n); _weChanged(); _wePagSoon();
}

/* ---------- an equation pressed in the document ---------- */
function _wxEqBar(a) {
  const b = (n, f) => '<button type="button" onclick="' + f + '">' + n + "</button>", at = "_wxId('weFloat')._atom", line = a.dataset.line === "1";
  return a.dataset.keep ? "<span>Kept as it is</span>" + b("Remove", "wePicRemove()") : b("Change", "wxEq(" + at + ")") + b(line ? "In the text" : "On its own line", "_wxEqLine(" + at + ")") + b("Remove", "wePicRemove()");
}
function _wxEqLine(a) {
  _weSnap("equation"); _weFloatHide(); const own = a.dataset.line !== "1", p = a.closest(".we-p"), n = _wxEqNode(a.dataset.m, { a: a.dataset.a, line: own }); if (a.dataset.a) n.dataset.c58chg = "1";
  if (!own || !_weHasWords(p)) { a.replaceWith(n); _weChanged(); _wePagSoon(); return; }
  const r = document.createRange(); r.setStartBefore(a); r.setEndAfter(a); r.deleteContents(); const s = getSelection(); s.removeAllRanges(); s.addRange(r); _weKeep(); delete n.dataset.a; delete n.dataset.c58chg; _wxPut(n, true);
}
function _wxAtomOut(a) {
  if (!a || !a.isConnected) return; const p = a.closest(".we-p"); _weSnap("remove"); _weFloatHide(); a.remove(); if (p) _weFixEmpty(p); _weNormalize(); _weChanged(); _wePagSoon();
}
// what comes back from the clipboard as the thing it was: an equation (also from a web page), a picture or a citation of this document
function _wxPasted(o) {
  const t = o.localName;
  if (t === "math") { const m = WXQ.clean(o.outerHTML); return m ? _wxEqNode(m, { line: o.getAttribute("display") === "block" }) : null; }
  if (!o.classList || !o.classList.contains("we-atom")) return null; const d = o.dataset;
  if (d.m) return _wxEqNode(WXQ.clean(d.m), { line: d.line === "1" });
  const node = (cls, keys) => { const n = document.createElement("span"); n.className = cls; n.contentEditable = "false"; keys.forEach((k) => d[k] != null && (n.dataset[k] = d[k])); return n; };
  if (d.cite != null && /^[\w,]*$/.test(d.cite)) { const n = node("we-atom we58-cite", ["cite", "pg", "narr", "ct"]); n.textContent = d.ct || o.textContent; return n; }
  if (d.box) { try { const b = JSON.parse(d.box); b.ps = (b.ps || []).map((x) => Object.assign({}, x, { x: String(x.x || "") })); b.at = /^(left|right|center|line)$/.test(b.at) ? b.at : "line"; ["f", "c"].forEach((k) => b.ps.forEach((x) => { if (/[\x22<>;]/.test(x[k] || "")) delete x[k]; })); if (!/^[0-9A-F]{6}$/i.test(b.fill || "")) b.fill = ""; return _wxEl(_wxBoxHtml(Object.assign(b, { a: "", h: 0 }))); } catch (e) { return null; } }
  if (d.to) return /^\w{1,60}$/.test(d.to) && /^(text|no|page|above)$/.test(d.w) && _wxSpot(d.to) ? _wxEl(_wxRefHtml({ to: d.to, w: d.w, x: o.textContent })) : null;
  const key = d.pic && we.assets[d.pic] ? d.pic : null; if (!key) return null;
  const n = node("we-atom we-pic", ["pic", "w", "alt58", "dec58"]); n.innerHTML = '<img src="' + _weUrl(key, we.assets[key]) + '" alt="' + _weEsc(d.alt58 || "A picture you added") + '" draggable="false" style="width:' + _wePx(Number(d.w) || 300) + '">'; return n;
}
