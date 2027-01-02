/* ---------- the pages of the tools: link, word count, caption, header and footer, go to a page, keys, font, paragraph, style ---------- */
const _wxKeptR = () => { _weKeep(); return _weKeptSel && _weDoc().contains(_weKeptSel.commonAncestorContainer) ? _weKeptSel : null; };
const _wxShowIf = (id, on) => { const e = _wxId(id); if (e) e.hidden = !on; };
// every field of a page tells the same function when it changes
const _wxLiveForm = (id, fn) => { const b = _wxId(id).querySelector(".wx-pgb"); b.oninput = b.onchange = (e) => fn(e.target); fn(); };

/* a link: to an address, or to a place in this document */
const WXL = { a: null, t: null, list: [] };
const _wxLinkOf = (r) => { const n = r && r.startContainer, e = n && (n.nodeType === 1 ? n : n.parentElement).closest("a[href]"); return e && _weDoc().contains(e) ? e : null; };
function weLink() {
  if (!we) return; const r = _wxKeptR(), a = _wxLinkOf(r), href = a ? a.getAttribute("href") : "", here = href[0] === "#", words = r ? r.toString().trim() : "", F = _wxF;
  WXL.a = a; WXL.list = _wxTargets("h").concat(_wxTargets("b")); WXL.t = here ? WXL.list.findIndex((t) => _wxNames(t.p).some((n) => n.split("|")[0] === href.slice(1)) && (!t.name || t.name === href.slice(1))) : -1;
  _we58Modal("wxLinkPage", "Link", () => F.choice("wxLinkK", [["web", "Web or email address"], ["here", "Place in this document"]], here ? "here" : "web", "What it opens") +
    '<div class="wx-gr" id="wxLinkWeb">' + F.box(F.text("weLinkUrl", "Address", here ? "" : href, 'inputmode="url" autocapitalize="off" spellcheck="false" placeholder="https://" maxlength="2000"')) + "</div>" +
    '<div class="wx-gr" id="wxLinkHere">' + (WXL.list.length ? F.box(WXL.list.map((t, i) => F.row(t.t.slice(0, 140), 'data-t="' + i + '" aria-pressed="' + (i === WXL.t) + '"', { mine: 1, lv: t.in, i: t.name ? "mark" : "", tick: 1 }))) : F.none("No headings or bookmarks yet")) + "</div>" +
    (words && !a ? "" : F.box(F.text("weLinkText", "Words to show", a ? a.textContent : "", 'maxlength="300" placeholder="The address"'))) + (a ? F.box(F.row("Remove the link", 'data-rm="1"', { i: "off" })) : ""), weLinkOk, a ? "Done" : "Add");
  _wxLiveForm("wxLinkPage", () => { const web = _wxVal("wxLinkK") === "web"; _wxShowIf("wxLinkWeb", web); _wxShowIf("wxLinkHere", !web); });
  _wxId("wxLinkPage").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.rm) { _we58ModalClose("wxLinkPage"); weLinkRemove(); } else if (b.dataset.t != null) { WXL.t = Number(b.dataset.t); _wxId("wxLinkHere").querySelectorAll("[data-t]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); } };
}
// the name of a place: its own, or a new hidden one
function _wxNameOf(t, label) {
  const names = _wxNames(t.p); let n = t.name || (names.find((x) => /^_Ref/.test(x) && /\|n$/.test(x) === !!label) || "").split("|")[0];
  if (!n) { n = "_Ref" + String(Math.floor(1e8 + Math.random() * 9e8)); t.p.dataset.bm = names.concat(n + (label ? "|n" : "")).join(" "); } return n;
}
function weLinkOk() {
  const t = _wxVal("wxLinkK") === "here" ? WXL.list[WXL.t] : null, a = WXL.a, words = (_wxVal("weLinkText") || "").trim(); let u = t ? "" : _wxVal("weLinkUrl").trim(); const old = !t && a && _wxVal("wxLinkK") === "here" ? a.getAttribute("href") : ""; if (/^#/.test(old)) u = old;
  if (!t && !/^#/.test(u) && (!u || _wxVal("wxLinkK") === "here")) { showToast(_wxVal("wxLinkK") === "here" ? "Choose a place first." : "Write the address first."); return false; }
  if (!t && !/^(https?:|mailto:|tel:|#)/i.test(u)) u = (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(u) ? "mailto:" : /^\+?[\d\s()-]{7,}$/.test(u) ? "tel:" : "https://") + u;
  _weBack(); _weSnap("link"); if (t) u = "#" + _wxNameOf(t); const s = getSelection();
  if (a && a.isConnected) { a.setAttribute("href", u); if (words && words !== a.textContent.trim() && !a.querySelector(".we-atom")) { const w = document.createTreeWalker(a, 4), all = []; while (w.nextNode()) all.push(w.currentNode); all.forEach((n, i) => (n.nodeValue = i ? "" : words)); } }
  else {
    if (s.rangeCount && s.getRangeAt(0).collapsed) { const say = words || (t ? t.t : u.replace(/^(mailto|tel):/i, "")); document.execCommand("insertText", false, say); const r = getSelection().getRangeAt(0), n = r.startContainer; if (n.nodeType !== 3 || r.startOffset < say.length) return; const q = document.createRange(); q.setStart(n, r.startOffset - say.length); q.setEnd(n, r.startOffset); s.removeAllRanges(); s.addRange(q); }
    document.execCommand("createLink", false, u); s.collapseToEnd();
  }
  _weDoc().querySelectorAll("a[href]:not(.we-a)").forEach((x) => x.classList.add("we-a")); _weNormalize(); _weKeep(); _weChanged(); _wePagSoon();
}
function weLinkRemove() {
  _weBack(); const s = getSelection(), a = _wxLinkOf(s.rangeCount ? s.getRangeAt(0) : null); if (!a) return; _weSnap("link");
  const r = document.createRange(), end = a.lastChild; a.querySelectorAll("[data-c], font[color]").forEach((x) => { const c = (x.dataset.c || x.getAttribute("color") || "").replace("#", "").toUpperCase(); if (!/^(0563C1|0000FF|467886)$/.test(c)) return; delete x.dataset.c; x.removeAttribute("color"); x.style.color = x.style.textDecoration = ""; if (x.dataset.u) delete x.dataset.u; }); a.querySelectorAll("u").forEach((x) => x.replaceWith(...x.childNodes)); while (a.firstChild) a.parentNode.insertBefore(a.firstChild, a); a.remove(); if (end) { r.setStartAfter(end); r.collapse(true); s.removeAllRanges(); s.addRange(r); } _weNormalize(); _weChanged(); _wePagSoon();
}
// Ctrl and a press, or Open the link: an address opens beside the app, a place is gone to
function _wxFollow(href) { if (/^#./.test(href)) return _wxGoPlace(_wxSpot(decodeURIComponent(href.slice(1)))); if (/^(https?:|mailto:|tel:)/i.test(href)) window.open(href, "_blank", "noopener"); }

/* how much is written */
function _wxCount(text, notes) { const t = String(text || "").replace(/\u200b/g, ""), one = (s) => ({ w: _wxWordsIn(s), c: s.replace(/\n/g, "").length, b: s.replace(/\s/g, "").length }), a = one(t); (notes || []).forEach((n) => { const x = one(n); a.w += x.w; a.c += x.c; a.b += x.b; }); return a; }
function weCountOpen() {
  if (!we) return; const r = _wxKeptR(), d = _weDoc(), notes = Array.from(d.querySelectorAll(".we-note[data-ntext]"), (n) => n.dataset.ntext || ""), F = _wxF, say = (n) => Number(n).toLocaleString(), q = (k, n) => '<div class="wx-ct"><b>' + say(n) + "</b><span>" + k + "</span></div>";
  const some = r && !r.collapsed ? _wxCount(_wxLive(r.cloneContents())) : null, paras = Array.from(d.querySelectorAll(".we-p")).filter((p) => p.textContent.replace(/[\u200b\s]/g, "")).length;
  const body = () => { const c = _wxCount(_wxLive(d), notes.length && WE58.cntNotes ? notes : null); return '<div class="wx-cts">' + q(_wxT(c.w === 1 ? "Word@count" : "Words@count"), c.w) + q(_wxT(we.pages === 1 ? "Page" : "Pages@count"), we.pages || 1) + "</div>" + (some && some.w ? F.h("Chosen words") + F.box(F.line(_wxT("Words@count"), say(some.w)), F.line("Characters", say(some.c)), F.line("Characters, no spaces", say(some.b))) : "") + F.h("Whole document") + F.box(F.line("Characters", say(c.c)), F.line("Characters, no spaces", say(c.b)), F.line("Paragraphs", say(paras)), F.line("Time to read", _wxT("{0} min", Math.max(1, Math.round(c.w / 230)))), F.line("Time to speak", _wxT("{0} min", Math.max(1, Math.round(c.w / 130))))) + (notes.length ? F.box(F.sw("wxCtNotes", "Count the notes too", WE58.cntNotes)) : ""); };
  _we58Modal("wxCountPage", "Word count", body); const b = _wxId("wxCountPage").querySelector(".wx-pgb"); b.onchange = () => { WE58.cntNotes = _wxVal("wxCtNotes"); b.innerHTML = body(); };
}

/* a caption: its label, its number and what it says, above or below */
const _wxLabSay = (l) => String(l).replace(/_/g, " ");
function weCaptionOpen() {
  if (!we) return; _wxKeptR(); const top = _weTopBlock(), F = _wxF, T = _wxLabel("Table"), at = top && top.classList.contains("we-tbl") ? T : top && top.querySelector(".we-img, .we-pic") ? _wxLabel("Figure") : we.capLab || T, labs = Array.from(new Set(["Table", "Figure", "Equation"].map(_wxLabel).concat(Array.from(_weDoc().querySelectorAll(".we-seq"), (s) => s.dataset.seq)))).filter(Boolean);
  _we58Modal("wxCapPage", "Caption", () => '<p class="wx-see wx-cap" translate="no" id="weCapSee" aria-live="polite"></p>' + F.h("Label") + F.choices("wxCapLab", labs.map((l) => [l, _wxLabSay(l)]).concat([["+", "Other"]]), at, "Label") + '<div class="wx-gr" id="wxCapNew">' + F.box(F.text("wxCapName", "Your own label", "", 'maxlength="30" placeholder="Map"')) + "</div>" + '<div class="wx-gr">' + F.box(F.text("weCapText", "Words", "", 'maxlength="300"')) + "</div>" + F.h("Where it stands") + F.choice("wxCapAt", [["above", "Above"], ["below", "Below"]], at === T ? "above" : "below", "Where it stands"), weCaptionOk, "Insert");
  _wxLiveForm("wxCapPage", (t) => { const k = _wxVal("wxCapLab"); _wxShowIf("wxCapNew", k === "+"); if (t && t.id === "wxCapLab") _wxSet("wxCapAt", k === T ? "above" : "below"); const l = _wxCapNow(), w = _wxVal("weCapText").trim(); let n = 1; _weDoc().querySelectorAll(".we-seq").forEach((s) => { if (s.dataset.seq.toLowerCase() === l.replace(/\s+/g, "_").toLowerCase() && (!top || top.contains(s) || top.compareDocumentPosition(s) & 2)) n++; }); _wxId("weCapSee").textContent = l + " " + n + (w ? ": " + w : ""); });
}
const _wxCapNow = () => { const k = _wxVal("wxCapLab"); return k === "+" ? _wxVal("wxCapName").replace(/[^\p{L}\p{M}\p{N}\s-]/gu, "").replace(/\s+/g, " ").trim() || "Map" : _wxLabSay(k); };
function weCaptionOk() {
  const lab = _wxCapNow(), w = _wxVal("weCapText").trim(), above = _wxVal("wxCapAt") === "above", st = we.data.styles || (we.data.styles = {}); we.capLab = lab.replace(/ /g, "_"); _weBack(); _weSnap("table");
  if (!st.Caption) { st.Caption = Object.assign({}, st[we.data.default] || {}, { name: "caption", sz: 9, i: true, b: false, c: "0E2841", after: 10, missing: true }); _weStylesCss(); }
  const p = document.createElement("p"), at = _weTopBlock() || _weDoc().lastElementChild, seq = lab.replace(/ /g, "_"); p.className = "we-p"; p.dataset.style = "Caption"; p.innerHTML = _weEsc(lab) + ' <span class="we-atom we-seq" contenteditable="false" data-seq="' + _weEsc(seq) + '">1</span>' + (w ? ": " + _weEsc(w) : ":&nbsp;");
  if (above) { p.dataset.kn = p.dataset.kn58 = "1"; at.before(p); } else at.after(p); _wxDirs([p], _wxRtlAt(at)); _weEnsureAfter(p); _weRenumber(); _weCaretAt(p, false); _weKeep(); _weChanged(); _wePagSoon();
}

/* the top and bottom of every page */
function weHfOpen(which, page, sect) {
  if (!we) return; _weKeep(); _weMenusClose(); const all = we.data.hf || (we.data.hf = []), F = _wxF; if (!all.length) all.push({ tp: false, h: null, f: null });
  const pg = page || Number((_wxId("wePageNo").textContent.match(/\d+/) || [1])[0]), at = (we.hfAt = sect != null ? sect : Math.min(all.length - 1, (we.pageSect || [])[pg - 1] || 0)), o = all[at] || (all[at] = {}), ok = { h: !o.h || o.h.edit !== false, f: !o.f || o.f.edit !== false }, is = (we.hfOrig = { h: _weHfSlots(o.h), f: _weHfSlots(o.f) });
  const part = (k, n) => F.h(n) + (ok[k] ? F.box([["l", "Left"], ["c", "Middle"], ["r", "Right"]].map((s) => F.text("weHf-" + k + s[0], s[1], is[k][s[0]], 'maxlength="200"'))) : F.none("It has pictures or several lines, so it stays as it is"));
  _we58Modal("wxHfPage", "Header and footer", () => '<div class="wx-see wx-hf" translate="no" id="wxHfSee" aria-hidden="true"></div>' + (all.length > 1 ? F.box(F.pick("wxHfSec", _wxT("Section@place"), all.map((x, i) => [i, i + 1 + " of " + all.length]), at)) : "") + part("h", "Header") + part("f", "Footer") + '<div class="wx-gr">' + F.chips("tk", [["{page}", "Page number"], ["{pages}", "Number of pages"]], "", "Add") + "</div>" + '<div class="wx-gr">' + F.box(F.sw("weHfFirst", "Nothing on the first page", o.tp)) + "</div>", weHfOk, "Done");
  const box = _wxId("wxHfPage"), first = _wxId("weHf-" + (which === "h" ? "hl" : "fc")) || box.querySelector('input[id^="weHf-"]'); we.hfLast = first && first.type === "text" ? first : null;
  _wxLiveForm("wxHfPage", (t) => { if (t && t.id === "wxHfSec") { weHfOk(); return weHfOpen(which, 0, Number(t.value)); } const row = (k) => ["l", "c", "r"].map((s) => '<span dir="auto">' + _weEsc(ok[k] ? _wxVal("weHf-" + k + s).replace(/\{page\}/g, pg).replace(/\{pages\}/g, we.pages || 1) : s === "c" ? "…" : "") + "</span>").join(""); _wxId("wxHfSee").innerHTML = '<div class="wx-hfr" dir="ltr">' + row("h") + "</div>" + '<i class="wx-ln"></i>'.repeat(3) + '<i class="wx-ln wx-sh"></i><div class="wx-hfr" dir="ltr">' + row("f") + "</div>"; });
  box.onclick = (e) => { const b = e.target.closest("[data-tk]"), i = we.hfLast; if (!b || !i) return; const a = i.selectionStart == null ? i.value.length : i.selectionStart, z = i.selectionEnd == null ? a : i.selectionEnd; i.value = i.value.slice(0, a) + b.dataset.tk + i.value.slice(z); i.focus(); i.setSelectionRange(a + b.dataset.tk.length, a + b.dataset.tk.length); i.dispatchEvent(new Event("input", { bubbles: true })); };
  if (first && !_wxId("wxHfPage").dataset.soft) setTimeout(() => { first.focus(); }, 40);
}
document.addEventListener("focusin", (e) => { if (we && /^weHf-/.test(e.target.id || "")) we.hfLast = e.target; });
function weHfOk() {
  const all = we.data.hf, at = we.hfAt || 0, o = all[at], tp = _wxVal("weHfFirst"), now = {}, to = ["h", "f"].filter((k) => { if (!_wxId("weHf-" + k + "l")) return false; now[k] = {}; ["l", "c", "r"].forEach((s) => (now[k][s] = _wxVal("weHf-" + k + s).replace(/[\t\r\n]+/g, " ").trim())); return JSON.stringify(now[k]) !== JSON.stringify(we.hfOrig[k]); }); if (!to.length && tp === !!o.tp) return;
  _weSnap("page"); const plan = we.hfPlan || (we.hfPlan = {}); if (tp !== !!o.tp) { (plan[at] || (plan[at] = {})).tp = tp; o.tp = tp; }
  // a header that follows the section before is changed where it stands, and in every section that follows it
  to.forEach((k) => { let i = at; while (i > 0 && all[i] && all[i][k] && all[i][k].lk) i--; const part = _weHfPart(now[k], k === "h" ? "Header" : "Footer"); (plan[i] || (plan[i] = {}))[k] = now[k]; (all[i] = all[i] || {})[k] = part; for (let j = i + 1; j < all.length && all[j] && all[j][k] && all[j][k].lk; j++) all[j][k] = Object.assign({}, part, { lk: true }); }); _weChanged(); _wePagSoon();
}

/* go to a page, or to a heading */
function we58GoTo() {
  if (!we) return; if (we.view !== "print") weView("print"); const n = we.pages || 1, heads = _wxTargets("h"), F = _wxF, now = Number((_wxId("wePageNo").textContent.match(/\d+/) || [1])[0]);
  _we58Modal("wxGoPage", "Go to a page", () => F.box(F.num("we58GoIn", "Page", now, _wxT("of {t}").replace("{t}", n), { min: 1, max: n })) + (heads.length ? F.h("Headings") + F.box(heads.map((t, i) => F.row(t.t.slice(0, 140), 'data-t="' + i + '"', { mine: 1, lv: t.in, end: _wePageOfEl(t.p) || "" }))) : ""), () => { const k = Math.round(_wxNumV("we58GoIn", now)); setTimeout(() => _wxToPage(k), 0); }, "Go");
  _wxId("wxGoPage").onclick = (e) => { const b = e.target.closest("[data-t]"); if (b) { _we58ModalClose("wxGoPage"); _wxGoPlace(heads[b.dataset.t].p); } };
}
function _wxToPage(k) {
  const s = _wxId("weSheets").querySelector('.we-sheet[data-pg="' + k + '"]'), b = _wxId("weScroll"); if (!s) return; for (let i = 0; i < 2; i++) b.scrollTop += (s.getBoundingClientRect().top - b.getBoundingClientRect().top - 12) / _vz();
  const top = s.getBoundingClientRect().top - 2, p = Array.from(_weDoc().children).find((e) => e.getBoundingClientRect().top >= top); if (p && p.classList.contains("we-p")) { _weCaretAt(p, true); _weKeep(); } _wePageNo(k, we.pages || 1);
}

/* every shortcut */
function we58Keys() {
  const m = _we58Mod(), F = _wxF, all = WE58_KEYS.map((k) => [m + "+" + k[0], k[1]]).concat([["Z", "Undo"], ["Y", "Redo"], ["S", "Download"], ["K", "Link"], ["C", "Copy"], ["X", "Cut"], ["V", "Paste"], ["Shift+V", "Paste the text only"]].map((k) => [m + "+" + k[0], k[1]]), WE58_FKEYS.map((k) => [k[0], k[1]]), WE58.moreKeys || []);
  _we58Modal("wxKeysPage", "Keyboard shortcuts", () => F.box(F.text("wxKeyQ", "Search", "", 'type="search" spellcheck="false"')) + '<div class="wx-kys">' + all.map((k) => '<div class="wx-ky"><span>' + _weEsc(k[1]) + "</span><kbd>" + _weEsc(k[0]) + "</kbd></div>").join("") + "</div>");
  _wxLiveForm("wxKeysPage", () => { const q = _wxVal("wxKeyQ").trim().toLowerCase(); _wxId("wxKeysPage").querySelectorAll(".wx-ky").forEach((k) => (k.hidden = q && !k.textContent.toLowerCase().includes(q))); });
}

/* all font settings */
const WX_ALS = [["left", "", "Align left", "al"], ["center", "", "Centre", "ac"], ["right", "", "Align right", "ar"], ["justify", "", "Justify", "aj"]];
const _wxUnders = () => [["", "None"], ["single", "Single"]].concat(Object.keys(WE58_UK).map((k) => [k, WE58_UK[k]]));
function we58FontDlg() {
  if (!we) return; const e = _we58Here(); if (!e) return void showToast("Put the cursor in the words first."); const f = e.f, s = e.st, or = (a, b) => (a != null ? a : b), F = _wxF;
  const o = (WE58.fontCur = { font: f.f || s.f || "", size: f.z || s.sz || 11, b: !!or(f.b, s.b), i: !!or(f.i, s.i), color: f.c || "", u: or(f.u, s.u) ? f.uk || "single" : "", s: !!f.s && !f.ds, ds: !!f.ds, sup: f.va === "sup", sub: f.va === "sub", sc: !!or(f.sc, s.sc), caps: !!or(f.caps, s.caps), sp: f.sp || 0 }); o.say = e.text.replace(/\s+/g, " ").trim().slice(0, 60) || _weTextOf(e.p).slice(0, 60) || "Aa Bb Cc";
  _we58Modal("we58FontBackdrop", "Font", () => '<div class="wx-see" translate="no" id="we58FdPrev" aria-live="polite"></div>' + F.box(F.font("we58FdFont", "Font", o.font), F.num("we58FdSize", "Size", o.size, "pt", { min: 1, max: 400 })) + '<div class="wx-gr">' + F.toggles([["we58FdB", "Bold", o.b, "<b>B</b>"], ["we58FdI", "Italic", o.i, "<i>I</i>"], ["we58FdSup", "Superscript", o.sup, "x²"], ["we58FdSub", "Subscript", o.sub, "x₂"]]) + "</div>" + F.h("Colour") + F.color("we58FdColor", o.color) + F.h("Lines") + F.box(F.pick("we58FdU", "Underline", _wxUnders(), o.u), F.pick("we58FdSt", "Strike-out", [["", "None"], ["s", "Single"], ["ds", "Double"]], o.ds ? "ds" : o.s ? "s" : "")) + F.h("Capitals") + F.choice("we58FdCap", [["", "As written"], ["sc", "Small"], ["caps", "All"]], o.caps ? "caps" : o.sc ? "sc" : "", "Capitals") + F.h("Space between letters") + F.choice("we58FdSpK", [["", "Normal"], ["x", "Wider"], ["c", "Closer"]], o.sp > 0 ? "x" : o.sp < 0 ? "c" : "", "Space between letters") + '<div class="wx-gr" id="we58FdSpB">' + F.box(F.num("we58FdSpV", "By", o.sp ? Math.abs(o.sp) : 1, "pt", { min: 0.1, max: 20, by: 0.1 })) + "</div>", _we58FontApply, "Done");
  _wxLiveForm("we58FontBackdrop", (t) => { if (t && t.checked && /^we58FdSu[pb]$/.test(t.id)) _wxId(t.id === "we58FdSup" ? "we58FdSub" : "we58FdSup").checked = false; _wxShowIf("we58FdSpB", !!_wxVal("we58FdSpK")); _wxLetters("we58FdPrev", _we58FontRead(), o.say); });
}
// a line of words drawn with the settings of a page
function _wxLetters(id, t, say) {
  const e = _wxId(id), lines = [t.u && "underline", (t.s || t.ds) && "line-through"].filter(Boolean).join(" ") || "none"; e.innerHTML = "<span></span>"; const x = e.firstChild; x.textContent = say;
  x.style.cssText = "font-family:" + (_weFont(t.font) || "inherit") + ";font-size:" + (4 * Math.max(8, Math.min(40, t.size))) / 3 + "px;font-weight:" + (t.b ? 700 : 400) + ";font-style:" + (t.i ? "italic" : "normal") + ";color:" + (t.color ? "#" + t.color : "#000") + ";text-decoration-line:" + lines + ";text-decoration-style:" + ((t.ds && !t.u) || t.u === "double" ? "double" : t.u === "dotted" ? "dotted" : t.u === "dash" ? "dashed" : t.u === "wave" ? "wavy" : "solid") + (t.u === "thick" ? ";text-decoration-thickness:.15em" : "") + ";font-variant-caps:" + (t.sc ? "small-caps" : "normal") + ";text-transform:" + (t.caps ? "uppercase" : "none") + ";letter-spacing:" + (4 * (t.sp || 0)) / 3 + "px;vertical-align:" + (t.sup ? "super" : t.sub ? "sub" : "baseline");
  e.style.textAlign = t.align || "";
}
function _we58FontRead() {
  const k = _wxVal("we58FdSpK"), by = _wxNumV("we58FdSpV", 1), cap = _wxVal("we58FdCap"), st = _wxVal("we58FdSt"); return { font: _wxVal("we58FdFont").trim(), size: Math.round(2 * _wxNumV("we58FdSize", WE58.fontCur.size)) / 2, b: _wxVal("we58FdB"), i: _wxVal("we58FdI"), color: _wxVal("we58FdColor"), u: _wxVal("we58FdU"), s: st === "s", ds: st === "ds", sup: _wxVal("we58FdSup"), sub: _wxVal("we58FdSub"), sc: cap === "sc", caps: cap === "caps", sp: k === "x" ? by : k === "c" ? -by : 0 };
}
const _wxFontOk = (f) => !f || /^[\p{L}\p{N}][\p{L}\p{N} .\-]{0,59}$/u.test(f) || (showToast("That isn't a font's name."), false);
function _we58FontApply() {
  const n = _we58FontRead(), o = WE58.fontCur, is = (k) => n[k] !== o[k]; if (is("font") && !_wxFontOk(n.font)) return false; if (!Object.keys(n).some(is)) return; _weBack(); _weSnap("format"); we.one = 1;
  const go = (f) => { _weBack(); try { f(); } catch (e) {} _weKeep(); }, state = (c) => { try { return document.queryCommandState(c); } catch (e) { return false; } }, run = (c) => document.execCommand(c, false, null);
  // an order that ends with the words the way the page says, whatever mix of both was chosen
  const set = (c, on) => go(() => { const now = state(c); if (on ? !now : true) run(c); if (!on && !now && state(c)) run(c); });
  try { document.execCommand("styleWithCSS", false, false); } catch (e) {}
  if (n.font && is("font")) go(() => _weWrapSel("f", n.font, { fontFamily: _weFont(n.font) })); if (is("size")) go(() => _weWrapSel("z", String(n.size), { fontSize: _wePx(n.size) })); if (is("b")) set("bold", n.b); if (is("i")) set("italic", n.i);
  if (is("color")) go(() => (n.color ? document.execCommand("foreColor", false, "#" + n.color) : _weWrapSel("c", "auto", { color: "" })));
  if (is("u")) { if (n.u && n.u !== "single") { set("underline", false); go(() => _weWrapSel("uk", n.u, {})); } else { go(() => _weWrapSel("uk", n.u ? "single" : "", {})); set("underline", !!n.u); } }
  if (is("s") || is("ds")) { set("strikeThrough", false); if (n.s) set("strikeThrough", true); go(() => _weWrapSel("ds", n.ds ? "1" : "0", {})); } if (is("sup") || is("sub")) { set("superscript", false); set("subscript", false); if (n.sup) set("superscript", true); else if (n.sub) set("subscript", true); }
  ["sc", "caps"].forEach((k) => { if (is(k)) go(() => _weWrapSel(k, n[k] ? "1" : "0", {})); }); if (is("sp")) go(() => _weWrapSel("sp", String(n.sp), { letterSpacing: n.sp ? _wePx(n.sp) : "normal" })); we.one = 0; _weNormalize(); _weChanged(); _weToolState(); _wePagSoon();
}

/* all paragraph settings */
const WX_RULES = [["1", "Single"], ["1.5", "1.5 lines"], ["2", "Double"], ["m", "Multiple"], ["l", "At least"], ["x", "Exactly"]], WX_FIRSTS = [["", "None"], ["f", "First line"], ["h", "Hanging"]];
function _wxSpaceRows(k, f, u) {
  const F = _wxF, inch = u.n === "in", len = (id, n, v, off) => F.num(k + id, n, _we58Fix(v / u.pt, u.dp), u.n, { raw: v, off: off, max: inch ? 22 : 55, by: inch ? 0.1 : 0.5 }), pts = (id, n, v) => F.num(k + id, n, _we58Fix(v, 1), "pt", { raw: v, max: f.most, by: 2 });
  return F.h("Indents") + F.box(len("Left", "Left", f.left, f.list), len("Right", "Right", f.right, f.list)) + '<div class="wx-gr">' + F.choice(k + "Special", WX_FIRSTS, f.special, "First line", f.list) + "</div>" + '<div class="wx-gr" id="' + k + 'ByB">' + F.box(len("By", "By", f.by || 36, f.list)) + "</div>" + F.h("Spacing") + F.box(pts("Before", "Before", f.before), pts("After", "After", f.after));
}
function we58ParaDlg() {
  if (!we) return; const h = _we58Here(); if (!h) return void showToast("Put the cursor in a paragraph first."); const d = h.p.dataset, s = h.st, sp = d.sp0 ? _we58Sp0(h.p) : null, ind = d.ind0 ? d.ind0.split(",").map(Number) : null, u = _we58Unit(), F = _wxF, pick = (v, a, b) => (v != null && v !== "" ? Number(v) : a != null ? Number(a) : b || 0);
  let rule = "m", at; if (d.lx) { rule = "x"; at = Number(d.lx); } else if (d.ll) { rule = "l"; at = Number(d.ll); } else { const l = d.ls ? Number(d.ls) : sp && sp[2] ? sp[2] : s.line; if (l < 0) { rule = d.lr0 === "atLeast" ? "l" : "x"; at = -l; } else { at = l || 1; rule = ["1", "1.5", "2"].find((r) => Math.abs(at - Number(r)) < 0.01) || "m"; } }
  const first = pick(d.first, ind && ind[1], s.first), yes = (a, b) => (a ? a === "1" : !!b), f = (WE58.paraCur = { align: _wxAlignOf(h.p), left: pick(d.ind, ind && ind[0], s.left), right: pick(d.ri, d.ri0, s.right), special: first > 0 ? "f" : first < 0 ? "h" : "", by: Math.abs(first), before: pick(d.sb, sp && sp[0], s.before), after: pick(d.sa, sp && sp[1], s.after), rule: rule, at: at, cs: d.cs === "1", wc: !d.wc || d.wc === "1", kn: yes(d.kn58, d.kn), kl: yes(d.kl58, d.kl), pbb: yes(d.pbb58, d.pbb || d.pb), list: !!d.list, most: 1584 });
  _we58Modal("we58ParaBackdrop", "Paragraph", () => '<div class="wx-see wx-pp" id="we58PdPrev" aria-hidden="true"></div>' + F.choice("we58PdAlign", WX_ALS, f.align, "Alignment") + _wxSpaceRows("we58Pd", f, u) + F.box(F.pick("we58PdRule", "Between lines", WX_RULES, f.rule), '<div id="we58PdAtB">' + F.num("we58PdAt", "At", _we58Fix(f.at, 2), /[lx]/.test(f.rule) ? "pt" : "lines", { raw: f.at, min: 0.5, max: /[lx]/.test(f.rule) ? 1584 : 5, by: /[lx]/.test(f.rule) ? 1 : 0.05 }) + "</div>", F.sw("we58PdCs", "No space between paragraphs of one style", f.cs)) + F.h("Lines and pages") + F.box(F.sw("we58PdWc", "Never one line alone on a page", f.wc), F.sw("we58PdKn", "Stay with the next paragraph", f.kn), F.sw("we58PdKl", "Keep its lines together", f.kl), F.sw("we58PdPbb", "Start on a new page", f.pbb)), _we58ParaApply, "Done");
  _wxLiveForm("we58ParaBackdrop", (t) => { const r = _wxVal("we58PdRule"), e = _wxId("we58PdAt"); if (t && t.id === "we58PdRule") { const pt = /[lx]/.test(r); e.value = pt ? "12" : r === "m" ? "1.15" : r; e.dataset.by = pt ? 1 : 0.05; e.dataset.max = pt ? 1584 : 5; e.parentNode.querySelector("small").textContent = pt ? "pt" : "lines"; } _wxShowIf("we58PdAtB", /[mlx]/.test(r)); _wxShowIf("we58PdByB", !!_wxVal("we58PdSpecial")); _wxParaSee("we58PdPrev", _we58ParaRead()); });
}
const _wxSpaceRead = (k, u) => ({ left: _wxPt(k + "Left", u.pt), right: _wxPt(k + "Right", u.pt), special: _wxVal(k + "Special"), by: _wxPt(k + "By", u.pt), before: _wxPt(k + "Before"), after: _wxPt(k + "After") });
function _we58ParaRead() { const r = _wxVal("we58PdRule"), w = (id) => _wxVal("we58Pd" + id); return Object.assign(_wxSpaceRead("we58Pd", _we58Unit()), { align: w("Align"), rule: r, at: /[mlx]/.test(r) ? (r === WE58.paraCur.rule && _wxId("we58PdAt").value === _wxId("we58PdAt").defaultValue ? WE58.paraCur.at : _wxNumV("we58PdAt", 1)) : Number(r), cs: w("Cs"), wc: w("Wc"), kn: w("Kn"), kl: w("Kl"), pbb: w("Pbb") }); }
// a small drawing of the paragraph between two others: its indents, its place and its spaces
function _wxParaSee(id, t) {
  const e = _wxId(id), k = e.clientWidth / (_wxWide() * 1.05) || 0.6, line = /[lx]/.test(t.rule) ? t.at / 12 : t.at, gap = Math.max(3, Math.min(22, 7 * line - 2)), w = [100, 97, 99, 58], bar = (cls, width, pad, last) => '<i class="wx-ln' + cls + '" style="width:' + width + ";margin-inline-start:" + pad + ";margin-bottom:" + last + 'px"></i>', grey = (a) => a.map((x) => bar("", x + "%", 0, 6)).join("");
  const rows = w.map((x, i) => { const fl = (i === 0 && t.special === "f") || (i && t.special === "h") ? Math.min(160, t.by) * k : 0, last = i === 3 && t.align !== "justify" ? 1 : 0, full = t.align === "justify" && i < 3 ? 100 : x, free = "calc((100% - " + fl + "px) * " + (100 - full) / 100 + ")", rtl = WX.st.rtl, lead = t.align === "center" ? "calc(" + fl + "px + " + free + " / 2)" : (t.align === "right") !== !!rtl ? "calc(" + fl + "px + " + free + ")" : fl + "px"; return bar(" on", "calc((100% - " + fl + "px) * " + full / 100 + ")", lead, i === 3 ? 0 : gap); }).join("");
  e.innerHTML = grey([96, 72]) + '<div style="margin:' + (4 + Math.min(40, t.before) * k) + "px " + Math.min(200, t.right) * k + "px " + (10 + Math.min(40, t.after) * k) + "px " + Math.min(200, t.left) * k + 'px">' + rows + "</div>" + grey([98, 64]);
}
function _we58ParaApply() {
  const n = _we58ParaRead(), o = WE58.paraCur, is = (k) => n[k] !== o[k], fl = (x) => (x.special === "f" ? x.by : x.special === "h" ? -x.by : 0); if (!Object.keys(n).some((k) => k !== "by" && is(k)) && fl(n) === fl(o)) return; _weBack(); const all = _weSelParas().filter((p) => !p.classList.contains("we-lockp")); if (!all.length) return; _weSnap("format");
  all.forEach((p) => { const d = p.dataset; if (is("align")) d.align = n.align; if (!d.list) { if (is("left")) d.ind = String(n.left); if (fl(n) !== fl(o)) d.first = String(fl(n)); if (is("right")) d.ri = String(n.right); } if (is("before")) d.sb = String(n.before); if (is("after")) d.sa = String(n.after); if (is("rule") || (is("at") && /[mlx]/.test(n.rule))) { delete d.ls; delete d.lx; delete d.ll; d[n.rule === "x" ? "lx" : n.rule === "l" ? "ll" : "ls"] = String(n.at); } if (is("cs")) d.cs = n.cs ? "1" : "0"; if (is("wc")) d.wc = n.wc ? "1" : "0"; ["kn", "kl", "pbb"].forEach((k) => { if (!is(k)) return; d[k + "58"] = n[k] ? "1" : "0"; if (n[k]) d[k] = "1"; else delete d[k]; if (k === "pbb" && !n[k]) delete d.pb; }); _we58Look(p); });
  _weRenumber(); _weChanged(); _weToolState(); _wePagSoon();
}

/* a style, everywhere it is used */
function we58StyleDlg(id) {
  if (!we) return; if (!id) { const h = _we58Here(); id = (h && h.p.dataset.style) || we.data.default; } const t = (we.data.styles || {})[id]; if (!t) return; _weMenusClose(); WE58.styleId = id; const u = _we58Unit(), F = _wxF, first = t.first || 0, name = _weStyleName(id, t), f = { left: t.left || 0, right: t.right || 0, special: first > 0 ? "f" : first < 0 ? "h" : "", by: Math.abs(first), before: t.before || 0, after: t.after || 0, most: 96 };
  _we58Modal("we58StyleBackdrop", name, () => '<div class="wx-see" id="we58SdPrev" aria-live="polite"></div>' + F.box(F.font("we58SdFont", "Font", t.f || ""), F.num("we58SdSize", "Size", t.sz || 11, "pt", { min: 6, max: 96 })) + '<div class="wx-gr">' + F.toggles([["we58SdB", "Bold", t.b, "<b>B</b>"], ["we58SdI", "Italic", t.i, "<i>I</i>"], ["we58SdU", "Underline", t.u, "<u>U</u>"]]) + "</div>" + F.h("Colour") + F.color("we58SdColor", t.c || "") + F.h("Capitals") + F.choice("we58SdCap", [["", "As written"], ["sc", "Small"], ["caps", "All"]], t.caps ? "caps" : t.sc ? "sc" : "", "Capitals") + F.h("Alignment") + F.choice("we58SdAlign", WX_ALS, t.align || "left", "Alignment") + _wxSpaceRows("we58Sd", f, u) + F.box(F.num("we58SdLine", "Between lines", t.line > 0 ? _we58Fix(t.line, 2) : t.line < 0 ? "" : 1, "lines", { min: 0.8, max: 3, by: 0.05 }), F.sw("we58SdKn", "Stay with the next paragraph", t.kn || t.ol != null)), _we58StyleApply, "Done");
  WE58.styleWas = _wxStyleRead(); _wxLiveForm("we58StyleBackdrop", () => { _wxShowIf("we58SdByB", !!_wxVal("we58SdSpecial")); _wxLetters("we58SdPrev", _wxStyleRead(), name); });
}
function _wxStyleRead() { const w = (k) => _wxVal("we58Sd" + k), s = _wxSpaceRead("we58Sd", _we58Unit()), cap = w("Cap"); return Object.assign(s, { font: w("Font").trim(), size: Math.round(2 * _wxNumV("we58SdSize", 11)) / 2, b: w("B"), i: w("I"), u: w("U"), color: w("Color"), sc: cap === "sc", caps: cap === "caps", align: w("Align"), line: _wxNumV("we58SdLine", 0), kn: w("Kn") }); }
function _we58StyleApply() {
  const n = _wxStyleRead(), o = WE58.styleWas, to = {}, is = (k) => n[k] !== o[k], first = (x) => (x.special === "f" ? x.by : x.special === "h" ? -x.by : 0); if (is("font") && !_wxFontOk(n.font)) return false;
  if (is("font") && n.font) to.f = n.font; if (is("size")) to.sz = n.size; if (is("color")) to.c = n.color || null; ["b", "i", "u", "caps", "sc", "align", "before", "after", "left", "right", "kn"].forEach((k) => { if (is(k)) to[k] = n[k]; }); if (is("line") && n.line) to.line = n.line; if (first(n) !== first(o)) to.first = first(n);
  if (Object.keys(to).length) { _weSnap("style"); _we58Restyle(WE58.styleId, to); }
}
