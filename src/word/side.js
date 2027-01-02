/* ---------- the contents list beside the page: headings, pages as small pictures, and what a search finds ---------- */
const WE58K = { tab: "headings", q: "", fold: {}, hits: [], raf: 0, at: -1 };
const _wxNavOn = () => { const e = _wxId("weNav"); return !!e && !e.hidden; };
function weNavOpen() {
  if (!we) return; _wxCover(); const e = _wxId("weNav"); e.hidden = false; _wxEd().classList.add("we-nav-open");
  if (!_wxId("we58nTop").firstChild) _wxId("we58nTop").innerHTML = '<label class="wx-fr wx-fq">' + wxIc("search", 19) + '<input type="search" id="we58nQ" placeholder="Search" aria-label="Search the document" autocomplete="off" spellcheck="false"></label>' + _wxF.seg("nav", [["headings", "Headings"], ["pages", "Pages"], ["results", "Results"]], WE58K.tab, "Contents");
  we58NavTab(WE58K.tab); setTimeout(_weFit, 0);
}
function weNavClose() { const e = _wxId("weNav"), p = _wxId("we58nPages"); if (e.hidden) return; e.hidden = true; _wxEd().classList.remove("we-nav-open"); if (p && p.shadowRoot) p.shadowRoot.replaceChildren(); setTimeout(_weFit, 0); }
function we58NavTab(k) { WE58K.tab = k; document.querySelectorAll("#weNav [data-nav]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.nav === k))); (k === "pages" ? _we58nPages : k === "results" ? _we58nResults : _we58nHeadings)(); }
// it follows the writing and the scrolling
function _we58nSoon() { if (!_wxNavOn()) return; clearTimeout(WE58K.t2); WE58K.t2 = setTimeout(() => { if (!we || !_wxNavOn()) return; if (WE58K.tab === "headings") _we58nHeadings(); else if (WE58K.tab === "results") _we58nResults(); }, 400); }
document.addEventListener("scroll", (e) => { if (!we || !e.target || e.target.id !== "weScroll" || !_wxNavOn()) return; clearTimeout(WE58K.t3); WE58K.t3 = setTimeout(_we58nMark, 120); }, true);
function _wxNavPress(e) {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.nav) return we58NavTab(d.nav); if (d.fold) return _we58nFold(Number(d.fold)); if (d.head) return _we58nGo(Number(d.head)); if (d.hit) return _we58nHit(Number(d.hit)); if (d.do === "print") { weView("print"); setTimeout(() => we58NavTab("pages"), 60); } if (d.do === "close") weNavClose();
}
function _wxNavType(e) { if (e.target.id !== "we58nQ") return; clearTimeout(WE58K.t4); WE58K.t4 = setTimeout(() => { WE58K.q = e.target.value; we58NavTab(WE58K.q.trim() ? "results" : WE58K.tab === "results" ? "headings" : WE58K.tab); }, 160); }
function _wxNavKey(e) {
  const t = e.target, k = e.key; if (t.id === "we58nQ") { if (k === "Enter") { e.preventDefault(); WE58K.q = t.value; if (WE58K.hits.length) _we58nHit((WE58K.at + 1) % WE58K.hits.length); else we58NavTab("results"); } if (k === "Escape" && t.value) { e.preventDefault(); e.stopPropagation(); t.value = WE58K.q = ""; we58NavTab("headings"); } return; }
  const all = Array.from(_wxId("weNavList").querySelectorAll("[data-head], [data-hit]")), i = all.indexOf(t); if (i >= 0 && (k === "ArrowDown" || k === "ArrowUp")) { e.preventDefault(); const n = all[i + (k === "ArrowDown" ? 1 : -1)]; if (n) n.focus(); }
}
const _we58nHeads = () => Array.from(_weDoc().querySelectorAll(":scope > .we-p")).filter((e) => _weOutline(e) != null && e.textContent.replace(/[\u200b\s]/g, "")).map((e) => ({ el: e, lv: Math.min(8, _weOutline(e)), text: e.textContent.replace(/\u200b/g, "").trim().slice(0, 120), n: e.dataset.n || "" }));
function _we58nHeadings() {
  const box = _wxId("weNavList"), all = _we58nHeads(); we.navHs = all.map((h) => h.el); if (!all.length) return void (box.innerHTML = _wxF.none("No headings yet")); const now = _we58nCurrent(all); let shut = 99, s = "";
  all.forEach((h, i) => {
    if (h.lv > shut) return; shut = 99; const kids = i + 1 < all.length && all[i + 1].lv > h.lv, off = !!WE58K.fold[h.lv + "|" + h.text]; if (kids && off) shut = h.lv;
    s += '<div class="wx-nh" data-i="' + i + '" role="treeitem" aria-level="' + (h.lv + 1) + '"' + (kids ? ' aria-expanded="' + !off + '"' : "") + (i === now ? ' aria-current="location"' : "") + ' style="--in:' + h.lv + '">' + (kids ? '<button type="button" class="wx-dl" data-fold="' + i + '" aria-label="' + _weEsc(_wxT(off ? "Show what is under {0}" : "Hide what is under {0}", h.text)) + '">' + wxIc("chev", 16) + "</button>" : "<i></i>") + '<button type="button" data-head="' + i + '"' + _wxNo + ">" + (h.n ? "<em>" + _weEsc(h.n) + "</em> " : "") + _weEsc(h.text) + "</button></div>";
  }); box.innerHTML = '<div role="tree" aria-label="Headings">' + s + "</div>";
}
function _we58nFold(i) { const h = _we58nHeads()[i]; if (!h) return; const k = h.lv + "|" + h.text; WE58K.fold[k] = !WE58K.fold[k]; _we58nHeadings(); const b = _wxId("weNavList").querySelector('[data-fold="' + i + '"]'); if (b) b.focus(); }
function _we58nGo(i) { const h = we && we.navHs && we.navHs[i], box = _wxId("weScroll"); if (!h || !h.isConnected) return _we58nHeadings(); if (!_weWide()) weNavClose(); box.scrollTop += (h.getBoundingClientRect().top - box.getBoundingClientRect().top - 24) / _vz(); _weCaretAt(h, true); setTimeout(_we58nMark, 30); }
function _we58nCurrent(all) { const top = _wxId("weScroll").getBoundingClientRect().top + 40; let n = -1; all.forEach((h, i) => { if (h.el.getBoundingClientRect().top <= top) n = i; }); return n; }
function _we58nMark() { if (!we || WE58K.tab !== "headings" || !_wxNavOn()) return; const n = _we58nCurrent(_we58nHeads()); _wxId("weNavList").querySelectorAll(".wx-nh").forEach((e) => { if (Number(e.dataset.i) === n) e.setAttribute("aria-current", "location"); else e.removeAttribute("aria-current"); }); }
function _we58nPages() {
  const box = _wxId("weNavList"); if ((we.view || "print") !== "print") return void (box.innerHTML = '<div class="wx-none2"><b>Pages show in the Pages view</b><button type="button" class="wx-bt" data-do="print">Show the pages</button></div>');
  box.innerHTML = '<div id="we58nPages" role="list" aria-label="Pages"></div>'; const root = _wxId("we58nPages").attachShadow({ mode: "open" }), f = _we58PagesInfo(), wrap = _we58PvWrap(), list = document.createElement("div"), k = Math.min(150, Math.max(90, box.clientWidth - 90)) / f.W, now = _we58PageNow(), look = new CSSStyleSheet(); list.className = "wx-npl";
  for (let n = 0; n < f.P; n++) { const d = document.createElement("div"), t = _wxPgTile("wx-npt", f, n, k), s = document.createElement("span"); d.className = "wx-npg" + (n + 1 === now ? " on" : ""); d.setAttribute("role", "listitem"); t.setAttribute("role", "button"); t.tabIndex = 0; t.setAttribute("aria-label", _wxT("Page {0} of {1}", n + 1, f.P)); s.textContent = String(n + 1); d.append(t, s); list.appendChild(d); }
  look.replaceSync(".wx-npl{display:grid;justify-content:center;gap:16px;padding:8px 4px 24px}.wx-npg{display:grid;justify-items:center;gap:7px}.wx-npt{position:relative;overflow:hidden;background:#fff;border-radius:3px;box-shadow:0 4px 14px -4px rgba(27,42,85,.4);cursor:pointer;content-visibility:auto;outline:none}.wx-npg>span{min-width:26px;padding:3px 8px;border-radius:10px;text-align:center;font:600 13px var(--ui);color:var(--k2)}.wx-npg.on>span{background:var(--nv);color:var(--nvk)}.wx-npt:focus-visible{box-shadow:0 0 0 2px var(--k)}");
  wrap.appendChild(list); root.adoptedStyleSheets = _we58PvSheets().concat([look]); root.replaceChildren(wrap);
  const go = (t) => { const n = Number(t.dataset.pg) || 1; root.querySelectorAll(".wx-npg").forEach((e) => e.classList.toggle("on", e.contains(t))); if (!_weWide()) weNavClose(); const s = document.querySelector('#weSheets .we-sheet[data-pg="' + n + '"]'), v = _wxId("weScroll"); if (s) v.scrollTop += (s.getBoundingClientRect().top - v.getBoundingClientRect().top - 12) / _vz(); };
  root.addEventListener("click", (e) => { const t = e.target.closest(".wx-npt"); if (t) go(t); });
  root.addEventListener("keydown", (e) => { const t = e.target.closest(".wx-npt"); if (!t) return; if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(t); } if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const o = root.querySelector('.wx-npt[data-pg="' + (Number(t.dataset.pg) + (e.key === "ArrowDown" ? 1 : -1)) + '"]'); if (o) o.focus(); } });
  const on = root.querySelector(".wx-npg.on"); if (on) setTimeout(() => on.scrollIntoView({ block: "nearest" }), 0);
}
function _we58nResults() {
  const box = _wxId("weNavList"), q = WE58K.q.trim(), low = q.toLowerCase(), out = []; WE58K.hits = []; WE58K.at = -1; if (!q) return void (box.innerHTML = _wxF.none("Type a word to find"));
  for (const b of _weDoc().children) {
    if (out.length >= 500) break; const at = [], w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); let n, t = "", was = null;
    while ((n = w.nextNode())) { const p = n.parentElement; if (p.closest(".we-gap")) continue; const c = p.closest(".we-tl, .we-cell, .we-tpg, td, li"); if (t && c !== was && !/\s$/.test(t)) t += " "; was = c; at.push({ n: n, at: t.length }); t += n.nodeValue; }
    const l = t.toLowerCase(); for (let i = l.indexOf(low); i >= 0 && out.length < 500; i = l.indexOf(low, i + Math.max(1, low.length))) out.push({ block: b, text: t, i: i, len: q.length, nodes: at });
  }
  WE58K.hits = out; if (!out.length) return void (box.innerHTML = _wxF.none("Nothing found")); const cut = (s) => _weEsc(s.replace(/\u200b/g, ""));
  box.innerHTML = '<p class="wx-sum" role="status">' + _wxT(out.length >= 500 ? "500 or more results" : out.length === 1 ? "{0} result" : "{0} results", out.length) + '</p><div class="wx-fb">' + out.map((h, k) => { const a = Math.max(0, h.i - 40), b = Math.min(h.text.length, h.i + h.len + 60); return '<button type="button" class="wx-nr" data-hit="' + k + '"' + _wxNo + ">" + (a > 0 ? "…" : "") + cut(h.text.slice(a, h.i)) + "<mark>" + cut(h.text.slice(h.i, h.i + h.len)) + "</mark>" + cut(h.text.slice(h.i + h.len, b)) + (b < h.text.length ? "…" : "") + "</button>"; }).join("") + "</div>";
}
function _we58nHit(k) {
  const h = WE58K.hits[k]; if (!h || !h.block.isConnected) return _we58nResults(); const at = (i) => { for (let j = h.nodes.length - 1; j >= 0; j--) if (h.nodes[j].at <= i) return [h.nodes[j].n, Math.min(i - h.nodes[j].at, h.nodes[j].n.nodeValue.length)]; return null; }, a = at(h.i), b = at(h.i + h.len); if (!a || !b) return; if (!_weWide()) weNavClose();
  const r = document.createRange(), s = getSelection(), box = _wxId("weScroll"); r.setStart(a[0], a[1]); r.setEnd(b[0], b[1]); s.removeAllRanges(); s.addRange(r); _weKeep(); const q = r.getBoundingClientRect(), c = box.getBoundingClientRect(); if (q.top < c.top + 40 || q.bottom > c.bottom - 40) box.scrollTop += (q.top - c.top - c.height / 3) / _vz();
  WE58K.at = k; _wxId("weNavList").querySelectorAll(".wx-nr").forEach((e) => e.setAttribute("aria-pressed", String(Number(e.dataset.hit) === k)));
}

/* ---------- footnotes and endnotes: the words of every note in one place ---------- */
function we58NotesOpen(key) {
  if (!we) return; _wxCover(); const pane = _wxId("we58NotesPane"); _we58NotesNumber(); const all = Array.from(_weDoc().querySelectorAll(".we-note[data-nt]")), list = (k, name, add) => { const l = all.filter((e) => (e.dataset.nt === "end") === (k === "end")); return '<div class="wx-nhd"><h3 class="wx-fh">' + name + '</h3><button type="button" class="wx-bt" data-add="' + k + '" aria-label="' + add + '">' + wxIc("plus", 18) + "Add</button></div>" + (l.length ? '<div class="wx-fb">' + l.map((e) => { const id = _weEsc(_we58NoteKey(e)), n = _weEsc((e.querySelector("sup") || e).textContent), t = _wxT(k === "end" ? "Endnote {0}" : "Footnote {0}", n); return '<div class="wx-nt" data-key="' + id + '"><button type="button" class="wx-nn" data-go="1" aria-label="' + _wxT("Go to {0}", t) + '">' + n + '</button><textarea rows="1" aria-label="' + t + '" placeholder="Words of the note">' + _weEsc(e.dataset.ntext || "") + '</textarea><button type="button" class="wx-dl" data-del="1" aria-label="' + _wxT("Delete {0}", t) + '">' + wxIc("del", 20) + "</button></div>"; }).join("") + "</div>" : _wxF.none(k === "end" ? "No endnotes yet" : "No footnotes yet")); };
  _wxId("we58NotesList").innerHTML = list("foot", "Footnotes", "Add a footnote") + list("end", "Endnotes", "Add an endnote"); pane.hidden = false; _wxEd().classList.add("we58-notes-open"); pane.querySelectorAll("textarea").forEach(_we58NoteFit); setTimeout(_weFit, 0);
  if (key) { const t = Array.from(pane.querySelectorAll(".wx-nt")).find((e) => e.dataset.key === key); if (t) setTimeout(() => { const a = t.querySelector("textarea"); a.focus(); a.scrollIntoView({ block: "nearest" }); }, 60); }
}
function we58NotesClose() { _wxId("we58NotesPane").hidden = true; _wxEd().classList.remove("we58-notes-open"); setTimeout(_weFit, 0); _wxBackToDoc(); }
function _wxNotesPress(e) { const b = e.target.closest("button"); if (!b) return; const d = b.dataset, row = b.closest(".wx-nt"); if (d.add) return we58Note(d.add); if (d.go) return _we58NoteGo(row.dataset.key); if (d.del) return _we58NoteDel(row.dataset.key); if (d.do === "close") we58NotesClose(); }
function _we58NoteFit(t) { t.style.height = "auto"; t.style.height = Math.min(320, t.scrollHeight) + "px"; }
let _we58NoteTimer = 0;
function _we58NoteType(t) { if (t.tagName !== "TEXTAREA") return; _we58NoteFit(t); const m = _we58NoteMark(t.closest(".wx-nt").dataset.key); if (m) m.dataset.ntext = t.value.slice(0, 4000); clearTimeout(_we58NoteTimer); _we58NoteTimer = setTimeout(() => { if (we) { _we58NotesNumber(); _weChanged(); } }, 250); }
const _we58NoteMark = (key) => Array.from(_weDoc().querySelectorAll(".we-note[data-nt]")).find((e) => _we58NoteKey(e) === key);
function _we58NoteGo(key) { const m = _we58NoteMark(key); if (!m) return; if (!_weWide()) we58NotesClose(); m.scrollIntoView({ block: "center" }); const r = document.createRange(), s = getSelection(); r.setStartAfter(m); r.collapse(true); _weDoc().focus(); s.removeAllRanges(); s.addRange(r); _weKeep(); }
function _we58NoteDel(key) { const m = _we58NoteMark(key); if (!m) return; _weSnap("delete"); m.remove(); _weNormalize(); _we58NotesNumber(); _weChanged(); we58NotesOpen(); }
