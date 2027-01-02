/* ---------- the rest of the pages: a picture's words, name, options, zoom, checks, the finished file ---------- */
const _we58AltOf = (e) => (e ? (e.dataset.alt58 != null ? e.dataset.alt58 : e.dataset.alt0 || "") : "");
function we58AltText(e) {
  if (!we) return; if (!e) { const s = getSelection(), n = s.rangeCount && s.anchorNode; e = n && (n.nodeType === 1 ? n : n.parentElement).closest(".we-img, .we-pic"); } if (!e) return void showToast("Choose a picture first."); const F = _wxF, im = e.querySelector("img");
  _we58Modal("we58AltBackdrop", "Describe the picture", () => (im ? '<div class="wx-see wx-alt"><img src="' + _weEsc(im.currentSrc || im.src) + '" alt=""></div>' : "") + '<div class="wx-gr" id="wxAltB">' + F.box(F.long("we58AltIn", "What it shows", _we58AltOf(e), 1000)) + "</div>" + '<div class="wx-gr">' + F.box(F.sw("we58AltDec", "Only for decoration", e.dataset.dec58 === "1")) + "</div>", () => { const dec = _wxVal("we58AltDec"), t = dec ? "" : _wxVal("we58AltIn").replace(/\s+/g, " ").trim(); _weSnap("alt"); e.dataset.alt58 = t; if (dec) e.dataset.dec58 = "1"; else delete e.dataset.dec58; if (im) im.alt = t || (dec ? "" : "Picture"); _weChanged(); }, "Done");
  _wxLiveForm("we58AltBackdrop", () => _wxShowIf("wxAltB", !_wxVal("we58AltDec")));
}
function we58Rename() {
  if (!we) return; const F = _wxF; _we58Modal("we58RenameM", "Rename", () => F.box(F.text("we58RenameIn", "Name", we.name || "", 'maxlength="80" spellcheck="false"')), () => { weRename(_wxVal("we58RenameIn")); _we58Title(); if (_wxFileOn("info")) setTimeout(() => we58File("info")); }, "Done");
}
function we58Options() {
  if (!we) return; const F = _wxF, ed = _wxId("wordEd"), spell = _weDoc().getAttribute("spellcheck") === "true", marks = ed.classList.contains("we-marks"), touch = ed.classList.contains("we58-touch"), mini = _wxMiniOk(), bar = WX.bar, phone = _wePhone();
  _we58Modal("we58OptBackdrop", "Options", () => F.h("Tools") + F.box(F.sw("we58oMini", "Bar over chosen words", mini), phone ? "" : F.sw("we58oTouch", "More room between tools", touch), phone ? "" : F.pick("we58oRib", "Tool bar", [["full", "One row"], ["all", "All rows"], ["tabs", "Tabs only"], ["auto", "Hidden"]], bar)) + F.h("Page") + F.box(F.sw("we58oMarks", "Paragraph marks", marks), phone ? "" : F.sw("we58oRuler", "Ruler", !!we.ruler)) + F.h("Spelling") + F.box(F.sw("we58oSpell", "Underline spelling mistakes", spell)) + F.h("Saving") + F.box(F.line("Kept on this " + _deviceWord(), "Every change")), () => {
    try { localStorage.setItem("mc_we58_mini", _wxVal("we58oMini") ? "1" : "0"); } catch (e) {} if (!phone) { if (_wxVal("we58oTouch") !== touch) we58Touch(_wxVal("we58oTouch")); if (_wxVal("we58oRib") !== bar) we58Rib(_wxVal("we58oRib")); if (_wxVal("we58oRuler") !== !!we.ruler) weRulerToggle(); } if (_wxVal("we58oMarks") !== marks) weMarks(); if (_wxVal("we58oSpell") !== spell) weSpell();
  }, "Done");
}
function we58ZoomWin() {
  if (!we) return; const F = _wxF, z = we.z58 || {}, now = _we58ZPct(), k = WE58Z.ov ? "pages" : z.m === "pct" ? "pct" : z.m || "width";
  _we58Modal("we58ZoomBackdrop", "Zoom", () => F.choices("wxZk", [["width", "Page width"], ["text", "Text width"], ["page", "Whole page"], ["pages", "Several pages"], ["pct", "Percent"]], k, "Zoom") + '<div class="wx-gr" id="wxZnB">' + F.box(F.num("we58ZN", "Pages side by side", z.n || 2, "", { min: 1, max: 6 })) + "</div>" + '<div class="wx-gr" id="wxZpB">' + F.chips("zp", [["50", "50%"], ["75", "75%"], ["100", "100%"], ["150", "150%"], ["200", "200%"]], now, "Percent") + '<div class="wx-gr">' + F.box(F.num("we58ZP", "Percent", now, "%", { min: WE58Z.min, max: WE58Z.max, by: 5 })) + "</div></div>", () => {
    const m = _wxVal("wxZk"), n = _wxNumV("we58ZN", 2), p = _we58Clamp(_wxNumV("we58ZP", now)); setTimeout(() => { if (m === "pages") we58Pages(n); else if (m !== "pct") we58ZoomFit(m); else { if (WE58Z.ov) _we58PvClose(true); if (we.view && we.view !== "print" && we.view !== "web") weView("print"); we58ZoomTo(p); } _weFocusDoc(); }, 0);
  }, "Done");
  _wxLiveForm("we58ZoomBackdrop", () => { const m = _wxVal("wxZk"); _wxShowIf("wxZnB", m === "pages"); _wxShowIf("wxZpB", m === "pct"); _wxId("wxZpB").querySelectorAll("[data-zp]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.zp) === _wxNumV("we58ZP", now)))); });
  _wxId("we58ZoomBackdrop").onclick = (e) => { const b = e.target.closest("[data-zp]"); if (b) { const i = _wxId("we58ZP"); i.value = b.dataset.zp; i.dispatchEvent(new Event("input", { bubbles: true })); } };
}
/* what may be hard to read, or wrong, in the document: kind, what, what mends it, where */
function _we58Issues() {
  const d = _weDoc(), out = [], add = (kind, what, fix, el) => out.push({ kind: kind, what: what, fix: fix, el: el }), all = (q, f) => d.querySelectorAll(q).forEach(f), say = (e, n) => "“" + e.textContent.replace(/\s+/g, " ").trim().slice(0, n || 50) + "”"; let was = 0;
  all(".we-img, .we-pic", (e, i) => { if (e.dataset.dec58 !== "1" && !_we58AltOf(e).trim()) add("Error", _wxT("Picture {0} has no description", i + 1), "Say what it shows", e); });
  all(".we-xref.we-lost", (e) => add("Error", _wxT("The cross-reference {0} points to nothing", say(e)), "Point it at another place, or take it out", e)); all(".we58-cite-lost", (e) => add("Error", _wxT("The citation {0} has lost its source", say(e)), "Cite it again", e));
  all(":scope > .we-p", (e) => { const l = _weOutline(e); if (l == null) return; if (!_weHasWords(e)) return add("Warning", "An empty heading", "Write its words, or make it normal text", e); if (was && l > was) add("Warning", _wxT("{0} skips a heading level", say(e)), _wxT("Make it Heading {0}", was + 1), e); was = l + 1; });
  all(".we-tbl", (e, i) => { const t = e.matches("table") ? e : e.querySelector("table") || e, h = [e, t].map((x) => x.dataset.thdr || x.dataset.hdr0).find(Boolean); if (h !== "1" && e.querySelectorAll("tr").length > 1) add("Warning", _wxT("Table {0} has no heading row", i + 1), "Turn on Heading row in Table", e); });
  all("a[href]", (e) => { if (/^(click here|here|link|this|read more|more)$/i.test(e.textContent.trim())) add("Warning", _wxT("A link says only {0}", say(e)), "Let its words say where it goes", e); });
  const lum = (c) => c.slice(0, 3).map((x) => ((x /= 255) <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4))).reduce((a, x, i) => a + x * [0.2126, 0.7152, 0.0722][i], 0), rgb = (c) => (c.match(/[\d.]+/g) || []).map(Number), seen = new Set();
  all('[style*="color"], [data-hl]', (e) => { if (!e.textContent.trim() || seen.has(e.parentNode)) return; const c = rgb(getComputedStyle(e).color); let b = e, g = null; while (b && b !== d.parentNode) { const x = rgb(getComputedStyle(b).backgroundColor); if (x.length === 3 || x[3] > 0.5) { g = x; break; } b = b.parentElement; } const p = lum(c), q = g ? lum(g) : 1; if ((Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05) < (parseFloat(getComputedStyle(e).fontSize) >= 24 * _weK() ? 3 : 4.5)) { seen.add(e); add("Warning", _wxT("{0} is hard to read on its background", say(e, 40)), "Choose a colour that stands out more", e); } });
  if (!we.name || /^untitled/i.test(we.name)) add("Tip", "The document has no name", "Rename it", null); return out;
}
function _we58A11yShow(all) { WX.easy = all.filter((x) => x.kind !== "Tip").length; wxPaint(); }
function we58Check() {
  if (!we) return; const all = _we58Issues(), F = _wxF; _we58A11yShow(all);
  _we58Modal("we58CheckBackdrop", "Check the document", () => (all.length ? [["Error", "To mend"], ["Warning", "To look at"], ["Tip", "Ideas"]].map((k) => { const l = all.map((x, i) => [x, i]).filter((x) => x[0].kind === k[0]); return l.length ? F.h(k[1]) + F.box(l.map((x) => F.row(x[0].what, 'data-t="' + x[1] + '"', { s: x[0].fix, go: 1 }))) : ""; }).join("") : '<div class="wx-good">' + wxIc("tick", 40) + "<b>No problems found</b></div>"));
  _wxId("we58CheckBackdrop").onclick = (e) => { const b = e.target.closest("[data-t]"), x = b && all[b.dataset.t]; if (!x) return; _we58ModalClose("we58CheckBackdrop"); we58FileClose(); if (!x.el) return we58Rename(); if (!x.el.isConnected) return; if (x.el.matches(".we-img, .we-pic")) { x.el.scrollIntoView({ block: "center" }); return we58AltText(x.el); } _wxGoPlace(x.el.closest(".we-p") || x.el.querySelector(".we-p") || x.el); };
}
/* the Word file is made */
function _weSavedSheet(file, name) {
  const F = _wxF, mine = typeof _dl62Share === "function" && _dl62Share(), share = _shareableFile(file, name), cut = name.replace(/\.docx$/i, "");
  _we58Modal("wxSavedPage", mine ? "Your Word file is ready" : "Downloaded", () => '<div class="wx-done"><span class="wx-doneic" id="wxDonePg"></span><b translate="no">' + _weEsc(cut) + "</b><small>Word file, " + _wxSize(file.size) + "</small></div>" + F.box([["again", mine ? "Save" : "Download again", "down"], share ? ["share", "Share", "share"] : 0, ["pdf", "Make a PDF of it", "saveas"], ["ramz", "Ask Ramz about it", "star"]].filter(Boolean).map((r) => F.row(r[1], 'data-go="' + r[0] + '"' + (r[0] === "again" ? ' data-dl62-here="1"' : ""), { i: r[2], go: 1 }))) + '<div class="wx-gr">' + F.box(F.row("Close the document", 'data-go="close"', { i: "x" })) + "</div>", () => {}, "Keep writing");
  try { _wxMini(_wxId("wxDonePg"), 120); } catch (e) {}
  _wxId("wxSavedPage").onclick = (e) => { const b = e.target.closest("[data-go]"), k = b && b.dataset.go; if (k === "again") saveFileAs(file, name); else if (k === "share") navigator.share({ files: [share], title: name }).catch(() => {}); else if (k === "pdf") { weSavedClose(false); _weAsPdf(file, name); } else if (k === "ramz") { weSavedClose(true); _askRemyAbout(file, name); } else if (k === "close") weSavedClose(true); };
}
const _wxSize = (n) => (n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");
function weSavedClose(shut) { _we58ModalClose("wxSavedPage"); if (shut) { if (we) we.dirty = false; weClose(); } }
