/* ---------- the File page: new, open, details, save as another kind, print, share, account. On a wide screen its parts stand in a list beside it ---------- */
const WXF = { part: "info", tab: "recent", q: "", list: null, k: 1, two: false, pages: 1 };
const WXF_NAV = ["new", "open", "-", "info", "copy", "print", "-", "setup", "check", "opts", "keys", "account", "-", "close"];
const WXF_PARTS = {
  new: { n: "New", i: "plus", body: _wxNewBody, after: _wxSeeAll },
  open: { n: "Open", i: "open", body: _wxOpenBody, after: () => _wxDocsLoad() },
  info: { n: "Details", i: "info", body: _wxInfoBody, after: _wxInfoAfter },
  copy: { n: "Save and share", i: "saveas", body: _wxKindBody },
  print: { n: "Print", i: "print", body: _wxPrintBody, after: () => _wxPrintSee(), ok: () => { we58PrintPages(); return false; }, okName: "Print" },
  account: { n: "Account", i: "user", body: _wxAccountBody },
};
function we58File(part) {
  if (!we) return; part = { save: "copy", export: "copy", share: "copy", home: "open" }[part] || part; if (part === "close") return void (we58FileClose(), weClose()); if (part === "options") return void we58Options(); if (!WXF_PARTS[part]) part = "info";
  const P = WXF_PARTS[part], page = _we58Modal("wxFile", P.n, P.body, P.ok, P.okName); WXF.part = part; page.classList.add("wx-file");
  if (!page.querySelector(".wx-fside")) page.insertAdjacentHTML("afterbegin", '<nav class="wx-fside" aria-label="File">' + WXF_NAV.map((k) => { const t = WXF_PARTS[k] || WX_T[k]; return k === "-" ? "<hr>" : '<button type="button" data-' + (WXF_PARTS[k] ? "part" : "tool") + '="' + k + '">' + wxIc(t.i, 20) + "<span>" + t.n + "</span></button>"; }).join("") + "</nav>");
  let now = null; page.querySelectorAll(".wx-fside [data-part]").forEach((b) => { if (b.dataset.part === part) { now = b; b.setAttribute("aria-current", "page"); } else b.removeAttribute("aria-current"); });
  page.onclick = _wxFileClick; page.oninput = _wxFileInput; if (P.after) P.after(page); if (!_wePhone() && now) setTimeout(() => now.focus({ preventScroll: true }), 40);
}
function we58FileClose() { const e = _wxId("wxFile"); if (e && e.style.display === "flex") _we58ModalClose("wxFile"); }
const _wxFileOn = (part) => { const e = _wxId("wxFile"); return !!e && e.style.display === "flex" && WXF.part === part; };
function _wxFileClick(e) {
  const b = e.target.closest("button"); if (!b || b.disabled) return; const d = b.dataset;
  if (d.part) return we58File(d.part);
  if (d.tool) { if (d.tool === "setup" || d.tool === "close") we58FileClose(); return void WX_T[d.tool].f(); }
  if (d.tpl != null) return _we58NewFrom(d.tpl);
  if (d.save) { const n = _wxId("wxFileName"); if (n) weRename(n.value); return _wxSaveAs(d.save); }
  if (d.tab) { WXF.tab = d.tab; b.parentNode.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); return _wxDocsDraw(); }
  if (d.open) return d.open === _weSessionId() ? we58FileClose() : _we58OpenKept(d.open);
  if (d.pin) return _wxDocPin(d.pin);
  if (d.bin) return _wxDocBin(d.bin);
  if (d.see) return _wxPrintGo(Number(d.see));
  if (d.two) { WXF.two = !WXF.two; return _wxPrintSee(); }
  if (d.do === "browse") { we58FileClose(); return _wxId("weFileInput").click(); }
  if (d.do === "rename") return we58Rename();
  if (d.do === "count") return weCountOpen();
}
function _wxFileInput(e) { const t = e.target; if (t.id === "wxTplQ") _wxTplFind(t.value); else if (t.id === "wxDocQ") { WXF.q = t.value; _wxDocsDraw(); } }
window.addEventListener("resize", () => { clearTimeout(WXF.rt); WXF.rt = setTimeout(() => { const e = _wxId("wxFile"); if (we && e && e.style.display === "flex") WXF.part === "print" ? _wxPrintSee() : _wxSeeAll(e); }, 200); });
const _wxLook = (id, n, v) => '<div class="wx-fb"><label class="wx-fr wx-fq">' + wxIc("search", 20) + '<input type="search" id="' + id + '" placeholder="' + n + '" aria-label="' + n + '" value="' + _weEsc(v || "") + '" autocomplete="off" spellcheck="false"></label></div>';

/* ---------- a new document: every ready-made one drawn as a small real page ---------- */
const WX_TPLS = ["", "essay", "report", "letter", "cv", "minutes", "proposal", "assignment", "lab"];
const _wxTplName = (id) => (id ? WE57_TEMPLATES[id].name : "Blank");
const _wxTplGrid = () => '<div class="wx-tps" style="--ar:' + (_we57Letter() ? "612/792" : "595/842") + '">' + WX_TPLS.map((id) => '<button type="button" class="wx-tp" data-tpl="' + id + '"><span class="wx-sp" aria-hidden="true"' + (id ? ' data-small="t:' + id + '">' : ">" + wxIc("plus", 30)) + "</span><b>" + _wxTplName(id) + "</b></button>").join("") + "</div>";
function _wxNewBody() { return _wxLook("wxTplQ", "Search") + _wxTplGrid() + '<p class="wx-no" id="wxTplNone" hidden>Nothing has that name</p>'; }
function _wxTplFind(q) { q = String(q || "").trim().toLowerCase(); let n = 0; document.querySelectorAll("#wxFile .wx-tp").forEach((b) => { b.hidden = !!q && !b.querySelector("b").textContent.toLowerCase().includes(q); if (!b.hidden) n++; }); _wxId("wxTplNone").hidden = n > 0; }
// the blocks of a ready-made document: as it opens, or (see) as its small page shows it, with examples and plain words where it has hints
function _wxTplKids(lines, see) {
  const out = [], tab = _wxT("Table").replace(/\s+/g, "_"); let n = 0, key = "";
  for (const l of lines) {
    const has = (x) => (" " + (l[2] || "") + " ").includes(" " + x + " "); if (see && ((has("pb") && out.length) || out.length > 26)) break;
    if (l[0] === "table") { const d = document.createElement("div"); d.innerHTML = _weNewTableHtml(l[1].length, l[1][0].length, ((see && l[3]) || l[1]).map((r) => r.map(_wxTplSay)), true, _wxRtl()); out.push(d.firstElementChild); n = 0; continue; }
    const p = document.createElement("p"), t = p.dataset, say = _wxTplSay(l[1]), w = _weEsc((see && l[3] && _wxTplSay(l[3])) || (see ? say.replace(/[[\]]/g, "") : say)); p.className = "we-p" + (has("toc") ? " we58-tochere" : ""); t.style = l[0];
    p.innerHTML = has("cap") ? tab.replace(/_/g, " ") + ' <span class="we-atom we-seq" contenteditable="false" data-seq="' + tab + '">1</span>: ' + w : !w ? "<br>" : has("B") ? "<b>" + w + "</b>" : w; if (has("cap")) t.kn = t.kn58 = "1";
    if (has("ph") && !see) t.ph = say; if (_wxRtl()) { t.rtl = "1"; p.dir = "rtl"; } if (has("c")) t.align = "center"; if (has("r")) t.align = _wxRtl() ? "left" : "right"; if (has("pb")) t.pb = "1";
    if (has("n") || has("b")) { n = has("n") ? n + 1 : 0; if (n === 1 && !see) key = "new" + we.nums++; t.list = has("n") ? "number" : "bullet"; t.level = "0"; t.num = has("n") ? key : ""; if (see) { t.n = has("n") ? n + "." : "•"; p.style.setProperty("--li", 36); p.style.setProperty("--lh", 18); } } else n = 0;
    out.push(p);
  }
  return out;
}
function _we57Fill() {
  const t = we && WE57_TEMPLATES[we.tpl57], d = _weDoc(); if (!t) return false; d.replaceChildren(..._wxTplKids(t.lines)); const at = d.querySelector(".we58-tochere");
  if (at) try { _weTocStyles(); const box = document.createElement("div"); box.innerHTML = _weTocNewHtml("toc", "", _wxT("Contents"), _weTocEntries("toc", "")); const list = box.firstElementChild; if (at.dataset.pb && list) list.dataset.pb = "1"; at.replaceWith(list); } catch (e) {}
  _weRenumber(); d.querySelectorAll('[data-style="Caption"][data-ph]').forEach((p) => (p.dataset.ph = p.textContent)); _weCount(); return true;
}
function _wxTplPage(id) {
  const all = JSON.parse(JSON.stringify(WE_BLANK.styles)), s = WE_PAPERS[_we57Letter() ? "Letter" : "A4"]; Object.entries(WE57_DESIGNS.academic.styles).forEach(([k, v]) => { if (all[k]) Object.assign(all[k], v); });
  return { g: { w: s[0], h: s[1], ml: 72, mr: 72, mt: 72, mb: 72 }, kids: _wxTplKids(WE57_TEMPLATES[id].lines, true), look: _wxStyleRules(all, "Normal") };
}
// the first page of a document kept on this device
function _wxKeptPage(x) {
  const t = document.createElement("template"), d = x.data || {}; t.innerHTML = String(x.html || "").slice(0, 200000); const kids = Array.from(t.content.children).slice(0, 30), s = kids.find((e) => e.dataset.sec); let g = d.end || x.page || d.page; if (s) try { g = JSON.parse(s.dataset.sec); } catch (e) {}
  const pic = (q, k, from) => kids.forEach((e) => e.querySelectorAll(q).forEach((i) => { const b = (from || {})[i.closest(".we-atom").dataset[k]]; i.removeAttribute("src"); if (b) { i.src = URL.createObjectURL(b); i.onload = i.onerror = () => URL.revokeObjectURL(i.src); } })); pic(".we-atom[data-a] img", "a", x.images); pic(".we-atom[data-pic] img", "pic", x.assets);
  return { g: Object.assign({ w: 612, h: 792, ml: 72, mr: 72, mt: 72, mb: 72 }, g || {}), kids: kids, look: _wxStyleRules(d.styles || {}, d.default) };
}
// every small page on a full page, one after another so that nothing waits for all of them
function _wxSeeAll(root) {
  const all = Array.from(root.querySelectorAll("[data-small]")), run = (WXF.run = (WXF.run || 0) + 1), next = () => {
    const h = all.shift(); if (!h || run !== WXF.run) return; const [k, id] = [h.dataset.small.slice(0, 1), h.dataset.small.slice(2)], w = Number(h.dataset.w) || h.parentNode.clientWidth;
    try { const x = k === "d" && (WXF.list || []).find((e) => e.id === id); if (w && k === "m") _wxMini(h, w); else if (w && (k === "t" || x)) _wxSmall(h, w, k === "t" ? _wxTplPage(id) : _wxKeptPage(x)); } catch (e) {} if (all.length) setTimeout(next, 0);
  }; next();
}

/* ---------- open: a file, or a document kept here ---------- */
const _wxNWords = (n) => _wxT(n === 1 ? "{0} word" : "{0} words", Number(n).toLocaleString());
const _wxPins = () => _we58Store().pins;
function _wxOpenBody() { WXF.q = ""; const F = _wxF; return F.box(F.row("Open a Word file", 'data-do="browse"', { i: "open", end: ".docx, .doc", go: 1 })) + F.h("Your documents") + '<div class="wx-f2">' + _wxLook("wxDocQ", "Search") + F.seg("tab", [["recent", "Recent"], ["pinned", "Pinned"]], WXF.tab, "Your documents") + '</div><div class="wx-ds" id="wxDocs"><div class="wx-sk"><i></i><i></i><i></i></div></div>'; }
function _wxDocsLoad() { const now = _weSessionId(); return Promise.resolve(we ? _weStoreNow() : null).catch(() => {}).then(_w57All).then((all) => { WXF.list = all.filter((e) => e.dirty || e.savedAt || e.id === now); _wxDocsDraw(); }); }
function _wxDayAt(ms) { try { const d = typeof _chatDay === "function" ? _chatDay(ms) : "", at = _wxTime(ms, { hour: "numeric", minute: "2-digit" }); return d === "Today" || d === "Yesterday" ? _wxT(d) + ", " + at : _wxTime(ms, { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return ""; } }
function _wxDocCard(e, pins, now) {
  const on = pins.includes(e.id), id = _weEsc(e.id), name = _weEsc(_wxName(e.name)), b = (k, i, n, x) => '<button type="button" class="wx-dl" data-' + k + '="' + id + '" aria-label="' + _wxT(n) + ": " + name + '"' + (x || "") + ">" + wxIc(i, 20) + "</button>";
  return '<div class="wx-d' + (e.id === now ? " wx-now" : "") + '"><button type="button" class="wx-dm" data-open="' + id + '"><span class="wx-dp" aria-hidden="true"><span data-small="d:' + id + '" data-w="74"></span></span><span class="wx-dt"><b translate="no">' + name + "</b><small>" + (e.id === now ? "Open now" : _weEsc(_wxDayAt(e.at))) + "</small>" + (e.words ? "<small>" + _wxNWords(e.words) + "</small>" : "") + (e.id !== now && (e.dirty || !e.savedAt) ? "<small>Not saved yet</small>" : "") + "</span></button>" + b("pin", "keep", on ? "Unpin" : "Pin", ' aria-pressed="' + on + '"') + (e.id === now ? "" : b("bin", "del", "Remove")) + "</div>";
}
function _wxDocsDraw() {
  const box = _wxId("wxDocs"); if (!box || !WXF.list) return; const pins = _wxPins(), q = WXF.q.trim().toLowerCase(), now = we ? _weSessionId() : "", all = WXF.list.filter((e) => (WXF.tab !== "pinned" || pins.includes(e.id)) && (!q || _wxName(e.name).toLowerCase().includes(q))).sort((a, b) => pins.includes(b.id) - pins.includes(a.id) || (b.at || 0) - (a.at || 0));
  box.innerHTML = all.length ? all.map((e) => _wxDocCard(e, pins, now)).join("") : _wxF.none(q ? "Nothing has that name" : WXF.tab === "pinned" ? "Nothing pinned yet" : "No documents yet"); _wxSeeAll(box);
}
function _wxDocPin(id) { const s = _we58Store(), i = s.pins.indexOf(id); if (i < 0) s.pins.push(id); else s.pins.splice(i, 1); _we58StoreSave(s); _wxDocsDraw(); _wxStartDraw(); const b = Array.from(document.querySelectorAll("[data-pin]")).find((x) => x.dataset.pin === id && x.offsetParent); if (b) b.focus({ preventScroll: true }); }
function _wxDocBin(id) {
  const x = (WXF.list || []).find((e) => e.id === id); if (!x) return;
  askConfirm({ title: "Remove this document?", message: (x.dirty || !x.savedAt ? "It has changes that were not saved as a Word file: they will be lost. " : "") + "It is removed from this " + _deviceWord() + ". A Word file you saved from it stays in Your files.", confirmLabel: "Remove" }).then((ok) => { if (ok) _w57Delete(id).then(() => { try { w57Hub(); homeContinueRefresh(); } catch (e) {} showToast("Removed."); return _wxDocsLoad(); }); });
}

/* ---------- details ---------- */
const _wxCm = (v) => { const u = _we58Unit(); return (Math.round((v / u.pt) * 100) / 100).toLocaleString() + " " + _wxT(u.n + "@unit"); };
const _wxPaperName = (p) => (_wxPaper() === "Letter" ? _wxT("Letter@paper") : _wxPaper()) || _wxCm(p.w) + " × " + _wxCm(p.h);
const _wxUser = () => (_wxMe() === "You" ? "" : _wxMe());
function _wxInfoBody() {
  const F = _wxF, c = _we58Counts(), p = _wePage(), n = (v) => Number(v).toLocaleString(), ms = ((_we58Store().edit[we.docId] || {}).ms) || 0, m = Math.round(ms / 6e4), t = ms < 6e4 ? "Less than a minute" : ms < 36e5 ? _wxT(m === 1 ? "{0} minute" : "{0} minutes", m) : _wxT("{0} hours", (ms / 36e5).toFixed(1).replace(/\.0$/, ""));
  return '<div class="wx-fb wx-me"><span class="wx-dp" aria-hidden="true"><span data-small="m:" data-w="' + (_wePhone() ? 104 : 150) + '"></span></span><div><h3 translate="no">' + _weEsc(_wxName(we.name)) + "</h3><p>" + (we.view === "print" || !we.view ? _wxT(we.pages > 1 ? "{0} pages" : "{0} page", n(we.pages || 1)) + "<br>" : "") + _wxNWords(c.words) + '</p><button type="button" class="wx-bt" data-do="rename">Rename</button></div></div>' +
    F.h("Document") + F.box(F.line("Characters", n(c.chars)), F.line("Paragraphs", n(c.paras)), F.line("Tables", n(c.tables)), F.line("Pictures", n(c.pics)), F.row("Word count", 'data-do="count"', { go: 1 })) +
    F.h("Page") + F.box(F.line("Paper size", _wxPaperName(p)), F.line("Orientation", p.w > p.h ? "Landscape" : "Portrait"), F.line("Top and bottom margins", _wxCm(p.mt) + ", " + _wxCm(p.mb)), F.line("Left and right margins", _wxCm(p.ml) + ", " + _wxCm(p.mr))) +
    F.h("Writing") + F.box(_wxUser() && F.line("Author", _wxUser(), "", _wxNo), F.line("Last changed", "", "wxMod"), F.line("Time spent writing", t), F.line("Saved as a Word file", we.savedAt ? _wxDayAt(we.savedAt) : "Not yet"), F.line("Kept", "On this " + _deviceWord()));
}
function _wxInfoAfter(page) { _wxSeeAll(page); _w57All().then((all) => { const e = all.find((x) => x.id === _weSessionId()), b = _wxId("wxMod"); if (b) b.textContent = e && e.at ? _wxDayAt(e.at) : "Now"; }); }

/* ---------- save as another kind, and share ---------- */
function _wxKindBody() { const F = _wxF; return F.box(F.text("wxFileName", "Name", we.name || "", 'maxlength="80" spellcheck="false"')) + F.box(F.row("Word file", 'data-save="docx"', { i: "pno", s: "Opens in Word, Google Docs and other programs", end: ".docx", go: 1 }), F.row("PDF", 'data-save="pdf"', { i: "copy", s: "Looks the same everywhere", end: ".pdf", go: 1 }), F.row("Plain text", 'data-save="txt"', { i: "al", s: "Only the words", end: ".txt", go: 1 })); }
function _wxSaveAs(kind) {
  we58FileClose(); if (kind !== "txt") return kind === "pdf" ? weSavePdf() : weSave();
  const words = Array.from(_weDoc().children).map((b) => (b.dataset.list ? "  ".repeat(_wxLv(b)) + (b.dataset.n || "") + " " : "") + (b.innerText || "").replace(/\u200b/g, "").replace(/\s+$/, "")).join("\n\n").replace(/\n{3,}/g, "\n\n").trim() + "\n"; saveFileAs(new Blob([words], { type: "text/plain;charset=utf-8" }), (we.name || "Document") + ".txt"); showToast("Saved as plain text");
}

/* ---------- print: the pages as they will come out, with the paper, its turn and its margins ---------- */
function _wxPrintBody() {
  const F = _wxF, p = _wePage(), near = (a, b) => Math.abs(a - b) < 2, as = [["", "As it is"]], paper = Object.keys(WE_PAPERS).find((k) => near(Math.min(p.w, p.h), WE_PAPERS[k][0]) && near(Math.max(p.w, p.h), WE_PAPERS[k][1])) || "", mar = Object.keys(WE_MARGINS).find((k) => near(WE_MARGINS[k][0], p.mt) && near(WE_MARGINS[k][1], p.mr) && near(WE_MARGINS[k][2], p.mb) && near(WE_MARGINS[k][3], p.ml)) || ""; WXF.k = 1;
  const b = (d, i, n) => '<button type="button" class="wx-dl" data-see="' + d + '" aria-label="' + n + '">' + wxIc(i, 20) + "</button>";
  return '<div class="wx-prt"><div class="wx-pvs"><div class="wx-pv" id="wxPv" role="img"></div><div class="wx-pvb">' + b(-1, "back", "Previous page") + '<label><input type="text" inputmode="numeric" id="wxPvN" aria-label="Page" value="1" onchange="_wxPrintGo(0, this.value)"><span id="wxPvOf"></span></label>' + b(1, "chev", "Next page") + '<button type="button" class="wx-bt" data-two="1" aria-pressed="false">Two pages</button></div></div><div>' + F.choice("wxPrOri", [["portrait", "Portrait"], ["landscape", "Landscape"]], p.w > p.h ? "landscape" : "portrait", "Orientation") + F.box(F.pick("wxPrPaper", "Paper", (paper ? [] : as).concat(Object.keys(WE_PAPERS).map((k) => [k, k])), paper), F.pick("wxPrMar", "Margins", (mar ? [] : as).concat(Object.keys(WE_MARGINS).map((k) => [k, k])), mar)) + "</div></div>";
}
document.addEventListener("change", (e) => { const t = e.target, f = { wxPrOri: weOrient, wxPrPaper: wePaperSize, wxPrMar: weMargins }[t.id]; if (!f || !we || !t.value || !_wxFileOn("print")) return; f(t.value); setTimeout(_wxPrintSee, 250); });
function _wxPrintGo(by, to) { const n = Number(to) || WXF.k + by * (WXF.two ? 2 : 1); WXF.k = Math.max(1, Math.min(WXF.pages, Math.round(n))); _wxPrintSee(); }
function _wxPrintSee() {
  const h = _wxId("wxPv"); if (!h || !we || !_wxFileOn("print")) return; const was = we.view || "print"; if (was !== "print") weView("print"); if (WE58Z.ov) _we58PvClose(); WE58Z.forceR = 1; _weFit(); const f = _we58PagesInfo(); delete WE58Z.forceR;
  const many = WXF.two && f.P > 1 ? 2 : 1, a = Math.max(1, Math.min(f.P, WXF.k)), from = many === 2 && a % 2 === 0 ? a - 1 : a, k = Math.max(0.05, Math.min((h.clientWidth - 12 * (many - 1)) / many / f.W, h.clientHeight / f.H)), wrap = _we58PvWrap(), row = document.createElement("div"); WXF.pages = f.P; WXF.k = from; row.className = "we58-prow";
  for (let n = from; n < from + many && n <= f.P; n++) row.appendChild(_wxPgTile("we58-prpage", f, n - 1, k)); wrap.appendChild(row); const r = h.shadowRoot || h.attachShadow({ mode: "open" }); r.adoptedStyleSheets = _we58PvSheets(); r.replaceChildren(wrap); if (was !== "print") weView(was); else _weFit();
  const p = _wxId("wxFile"); _wxId("wxPvN").value = String(from); _wxId("wxPvOf").textContent = "of " + f.P; p.querySelector('[data-see="-1"]').disabled = from <= 1; p.querySelector('[data-see="1"]').disabled = from + many > f.P; const two = p.querySelector("[data-two]"); two.hidden = f.P < 2; two.setAttribute("aria-pressed", String(many === 2)); h.setAttribute("aria-label", "Page " + from + " of " + f.P);
}

/* ---------- account ---------- */
function _wxAccountBody() {
  const F = _wxF, n = _wxUser(), plan = typeof _isProPlan === "function" && currentUser && _isProPlan(currentUser.plan) ? "Scholar" : "Free";
  return '<div class="wx-fb wx-me wx-acc" translate="no"><i>' + _weEsc((n || "You").split(/\s+/).map((w) => w.charAt(0)).join("").slice(0, 2).toUpperCase()) + "</i><div><h3>" + _weEsc(n || _wxT("You")) + "</h3></div></div>" + F.box(F.line("Your plan", plan));
}

/* ---------- time spent writing, and the keys that open these pages ---------- */
const WE58T = { last: 0 };
setInterval(() => { const ed = _wxId("wordEd"); if (!we || !we.docId || Date.now() - WE58T.last > 6e4 || document.hidden || !ed || ed.hidden) return; const s = _we58Store(), e = s.edit[we.docId] || { ms: 0 }; e.ms = (e.ms || 0) + 3e4; e.t = Date.now(); s.edit[we.docId] = e; _we58StoreSave(s); }, 3e4);
let _we58A11yT = 0;
function _we58A11ySoon() { clearTimeout(_we58A11yT); _we58A11yT = setTimeout(() => { if (we && !_wxId("wordEd").hidden) try { _we58A11yShow(_we58Issues()); } catch (e) {} }, 1500); }
function wePrint() { we58File("print"); }
WE58_KEYS.push(["O", "Open", (e) => !e.shiftKey && !e.altKey && e.key.toLowerCase() === "o", () => we58File("open")], ["N", "New blank document", (e) => !e.shiftKey && !e.altKey && e.key.toLowerCase() === "n", () => _we58NewFrom("")]);
WE58_FKEYS.push(["F12", "Save and share", (e) => !e.shiftKey && !e.altKey && e.key === "F12", () => we58File("copy")]);
