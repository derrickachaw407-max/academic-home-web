/* Check files: writes in a document at random with the marks on. After every step the words must read as if they had been written without
   marks; at the end, rejecting everything must give the first document back, and accepting everything the written one. */
window.revTest = async function (steps, seed, trace) {
  var R = function () { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }, D = document, doc = $("#weDoc"), bad = [], log = [], kinds = {};
  var live = function (p) { return _wxPlain2(p).replace(/\ufffc[^\u0000]*/g, "@"); };
  // the document as it reads with everything accepted: paragraphs whose end is struck run on into the next
  var read = function () { var out = [], run = null; $$("#weDoc .we-p").forEach(function (p) { var t = _wxTok(p).filter(function (x) { return !_wxInside(x.n, "we-out", p); }).map(function (x) { return x.i < 0 && x.c !== "\n" ? "@" : x.c; }).join(""); if (run != null) { out[out.length - 1] += t; } else out.push(t); run = p.dataset.pdel && p.nextElementSibling && p.nextElementSibling.classList.contains("we-p") ? 1 : null; }); return out; };
  var looks = function () { return $$("#weDoc .we-p").map(function (p) { var P = JSON.parse(JSON.stringify(_weP(p))); return JSON.stringify([P.style, P.align, P.list, P.runs.filter(function (r) { return r.x == null || r.x; }).map(function (r) { return [r.x || r.a || "@", r.b, r.i, r.u, r.c, r.z]; }).reduce(function (a, r) { var l = a[a.length - 1]; if (l && typeof r[0] === "string" && JSON.stringify(l.slice(1)) === JSON.stringify(r.slice(1))) l[0] += r[0]; else a.push(r); return a; }, [])]); }); };
  var edit = function (k, v) { var e = new InputEvent("beforeinput", { inputType: k, data: v || null, bubbles: true, cancelable: true }); if (doc.dispatchEvent(e)) D.execCommand({ deleteContentBackward: "delete", deleteContentForward: "forwardDelete", insertText: "insertText" }[k], false, v); };
  var spot = function () { var ps = $$("#weDoc > .we-p").filter(function (p) { return !p.classList.contains("we-lockp"); }), p = ps[Math.floor(R() * ps.length)], t = _wxTok(p); return [p, t, Math.floor(R() * (t.length + 1))]; };
  var put = function (a, b) { var s = getSelection(), r = D.createRange(), at = function (x, f) { var y = x[1][x[2]] || x[1][x[2] - 1], after = !x[1][x[2]]; if (!y) return r[f](x[0], 0); if (y.i < 0) return r[f](y.n.parentNode, [].indexOf.call(y.n.parentNode.childNodes, y.n) + (after ? 1 : 0)); r[f](y.n, after ? y.i + y.c.length : y.i); }; at(a, "setStart"); if (b) at(b, "setEnd"); else r.collapse(true); s.removeAllRanges(); s.addRange(r); };
  var say1 = function (w) { if (bad.length < 6) bad.push(w); };
  _wxRv().on = true; doc.focus(); var first = read(), firstLooks = looks(), names = ["type", "back", "fwd", "over", "cut", "enter", "word"];
  // the marks the file came with are settled first, so that what is left is mine
  for (var i = 0; i < steps; i++) {
    var k = names[Math.floor(R() * names.length)], a = spot(), was = read(), html = doc.innerHTML; kinds[k] = (kinds[k] || 0) + 1;
    try {
      if (k === "over" || k === "cut") { var b = R() < 0.7 ? [a[0], a[1], Math.floor(R() * (a[1].length + 1))] : spot(), A = a, B = b; if (a[0] === b[0] ? b[2] < a[2] : a[0].compareDocumentPosition(b[0]) & 2) { A = b; B = a; } if (A[0] === B[0] && A[2] === B[2]) continue; if (A[0].parentNode !== B[0].parentNode) continue; var tbl = false; for (var n = A[0]; n && n !== B[0]; n = n.nextElementSibling) if (!n.classList.contains("we-p")) tbl = true; if (tbl) continue; put(A, B); if (k === "cut") edit("deleteContentBackward"); else edit("insertText", "Q" + i); }
      else { put(a); if (k === "type") { edit("insertText", "a"); edit("insertText", "b" + i); } else if (k === "word") edit("insertText", " word" + i + " "); else if (k === "back") { edit("deleteContentBackward"); edit("deleteContentBackward"); } else if (k === "fwd") edit("deleteContentForward"); else edit("insertParagraph"); }
    } catch (e) { say1("step " + i + " " + k + ": " + e.message + " " + String(e.stack).split("\n")[1]); break; }
    var now = read(); log.push([k, was.join("¶").length, now.join("¶").length]);
    // what must be there: nothing but what the step could do
    var w = was.join("¶"), n2 = now.join("¶"), s = 0, e2 = 0; while (s < w.length && s < n2.length && w[s] === n2[s]) s++; while (e2 < w.length - s && e2 < n2.length - s && w[w.length - 1 - e2] === n2[n2.length - 1 - e2]) e2++;
    var gone = w.slice(s, w.length - e2), came = n2.slice(s, n2.length - e2), ok = k === "type" ? !gone && came.length === ("ab" + i).length : k === "word" ? !gone && came.replace(/\u00a0/g, " ").length === (" word" + i + " ").length : k === "back" ? !came && gone.length <= 2 : k === "fwd" ? !came && gone.length <= 1 : k === "enter" ? !gone && (came === "¶" || came === "") : k === "over" ? came.replace(/^.*?(Q\d+)$/, "$1").length <= ("Q" + i).length : !came;
    if (!ok) { say1("step " + i + " " + k + ": went [" + gone.slice(0, 60) + "] came [" + came.slice(0, 60) + "]" + (trace ? " before " + a[0].outerHTML.slice(0, 300) : "")); if (trace) { window.REVBAD = [html, doc.innerHTML]; break; } }
    if (i % 40 === 39) await wait(0);
  }
  var written = read(), keep = doc.innerHTML, mine = _wxChanges().length; wxAllChanges(true); var acc = read(); doc.innerHTML = keep; wxAllChanges(false); var rej = read(), rejLooks = looks();
  var diff = function (x, y) { for (var i = 0; i < Math.max(x.length, y.length); i++) if (x[i] !== y[i]) return "line " + i + ": [" + String(x[i]).slice(0, 220) + "] / [" + String(y[i]).slice(0, 220) + "]"; return ""; };
  say([steps + " steps", kinds, mine + " changes", bad.length ? bad : "every step right", "accept all: " + (diff(written, acc) || "same"), "reject all: " + (diff(first, rej) || "same words") + (diff(firstLooks, rejLooks) ? " but looks differ: " + diff(firstLooks, rejLooks) : ", same looks")]);
};
/* Each tool used once the way a person does, through its page or menu, then undone and redone: what it did, and whether undo gives back what was there. */
window.toolTest = async function (from, to) {
  var d = $("#weDoc"), q = function (s) { return document.querySelector(s); }, norm = function (h) { return h.replace(/\u200b/g, "").replace(/ (style|class|title|aria-label|data-ct|data-empty|data-ui|spellcheck)="[^"]*"/g, ""); };
  var H = function () { var x = we.data; return norm(d.innerHTML) + "\n##" + JSON.stringify([x.styles, x.hf, x.end, x.lists, x.sl, x.src58 && [x.src58.style, x.src58.list], x.hy, x.page]); };
  var page = function () { return $$("#wordEd .wx-page").filter(function (x) { return x.style.display === "flex"; }).pop(); }, ok = async function () { page().querySelector(".we58-ok").click(); await wait(160); };
  var set = function (id, v) { var e = $("#" + id); if (!e) throw new Error("no field " + id); if (e.type === "checkbox") e.checked = v; else if (e.type === "hidden") _wxSet(id, v); else e.value = v; _wxTell(e); };
  var at = function (w, end) { if (!words(w)) throw new Error("no words " + w); if (end) getSelection().collapseToEnd(); _weKeep(); _weToolState(); }, para = function (w) { return Array.from(d.querySelectorAll(".we-p")).find(function (p) { return p.textContent.indexOf(w) >= 0; }); }, ds = function (p) { var o = Object.assign({}, p.dataset); delete o.id; return JSON.stringify(o); };
  var press = function (s, t) { var b = Array.from(page().querySelectorAll(s)).find(function (x) { return !t || x.textContent.indexOf(t) >= 0; }); if (!b) throw new Error("no button " + s + " " + (t || "")); b.click(); };
  var menu = async function (m, name) { wxMenu(m); await wait(120); var b = $$("#wxPop button, #wxPlus button").find(function (x) { return x.textContent.trim().indexOf(name) === 0 || (x.getAttribute("aria-label") || "").indexOf(name) === 0; }); if (!b) throw new Error("no " + name + " in " + m + ": " + $$("#wxPop button").map(function (x) { return x.textContent.trim(); }).join(",").slice(0, 200)); b.click(); await wait(150); _weMenusClose(); };
  var T = [
    ["font page", async function () { at("few universities"); we58FontDlg(); set("we58FdSize", "15"); set("we58FdB", true); set("we58FdColor", "C00000"); set("we58FdU", "double"); set("we58FdCap", "sc"); set("we58FdSpK", "x"); set("we58FdSpV", "1.5"); await ok(); return norm(para("remedy").innerHTML).slice(-330); }],
    ["font page, no change", async function () { at("few universities"); we58FontDlg(); await ok(); return ""; }],
    ["paragraph page", async function () { at("The sample was", true); we58ParaDlg(); set("we58PdAlign", "justify"); set("we58PdSpecial", "f"); set("we58PdBefore", "12"); set("we58PdRule", "x"); set("we58PdAt", "18"); set("we58PdKn", true); await ok(); return ds(para("The sample was")); }],
    ["paragraph page, no change", async function () { at("The sample was", true); we58ParaDlg(); await ok(); return ds(para("The sample was")); }],
    ["style page", async function () { at("Introduction", true); we58StyleDlg("Heading1"); set("we58SdSize", "20"); set("we58SdColor", "1E7B34"); set("we58SdAlign", "center"); await ok(); return JSON.stringify(we.restyle); }],
    ["link to an address", async function () { at("few universities"); weLink(); set("weLinkUrl", "example.org/a"); await ok(); return norm(para("remedy").innerHTML).slice(-120); }],
    ["link where nothing is chosen", async function () { at("what they do.", true); weLink(); set("weLinkUrl", "ana@example.org"); set("weLinkText", "Write to Ana"); await ok(); return norm(para("remedy").innerHTML).slice(-120); }],
    ["link to a heading", async function () { at("few universities"); weLink(); set("wxLinkK", "here"); press("[data-t]", "Methods"); await ok(); return norm(para("remedy").innerHTML).slice(-120) + " " + ds(para("Methods")); }],
    ["link changed", async function () { at("example.org/paper"); weLink(); set("weLinkUrl", "https://example.org/other"); set("weLinkText", "the other paper"); await ok(); return norm(para("A link:").innerHTML); }],
    ["link taken out", async function () { at("example.org/paper"); weLink(); press("[data-rm]"); await wait(100); return norm(para("A link:").innerHTML); }],
    ["caption", async function () { at("The sample was", true); weCaptionOpen(); set("wxCapLab", "+"); set("wxCapName", "Field map"); set("weCapText", "Where the groups meet"); await ok(); return norm(para("Where the groups meet").outerHTML); }],
    ["header and footer", async function () { weHfOpen("h", 1); set("weHf-hl", "Reading groups"); set("weHf-fr", "Page {page} of {pages}"); set("weHfFirst", true); await ok(); return JSON.stringify(we.hfPlan); }],
    ["a new source, cited", async function () { at("remedy", true); we58SourceEdit("", true); set("we58SType", "book"); set("we58S_title", "How students read together"); set("we58S_year", "2019"); page().querySelector('[data-n="f"]').value = "Pereira"; page().querySelector('[data-n="g"]').value = "Inês"; await ok(); return norm(para("remedy").innerHTML).slice(60, 260); }],
    ["a source in the references only", async function () { _wxSrcAdd({ type: "book", au: [{ f: "Ruiz", g: "Carmen" }], year: "2022", title: "Sleep and recall", pub: "Northfield" }); we58Sources("doc"); press("[data-more]", "Sleep and recall"); press("[data-do=in]"); await wait(150); var t = norm(d.lastElementChild.previousElementSibling.textContent + "|" + d.lastElementChild.textContent); _we58ModalClose("we58SrcM"); return t; }],
    ["column break, two columns", async function () { at("This page is turned", true); wxColumns(2); return JSON.stringify(_wxSecs().map(function (s) { return [s.a, s.b, s.p.cols && s.p.cols.n]; })); }],
    ["section break, next page", async function () { at("The sample was"); getSelection().collapseToStart(); _weKeep(); _wxSecBreak("nextPage"); return JSON.stringify(_wxSecs().map(function (s) { return [s.a, s.b, s.p.st]; })); }],
    ["page break", async function () { at("The sample was"); getSelection().collapseToStart(); _weKeep(); wePageBreak(); var x = para("The sample was"); return ds(x) + " before: " + norm(x.previousElementSibling.outerHTML).slice(0, 160) + " pages " + we.pages; }],
    ["a section break taken away", async function () { at("This page is turned", true); var n = _wxSecs().length; wxBreakOff(); return n + " to " + _wxSecs().length + " " + JSON.stringify(_wxSecs().map(function (s) { return [s.a, s.b, s.p.w > s.p.h]; })); }],
    ["Enter at the end of a section", async function () { var p = d.children[_wxSecs()[0].b]; _weCaretAt(p, false); _weKeep(); type("\n"); await wait(120); return JSON.stringify(_wxSecs().map(function (s) { return [s.a, s.b]; })) + ds(p) + ds(p.nextElementSibling || p); }],
    ["Backspace at the start of a section", async function () { var p = d.children[_wxSecs()[1].a]; _weCaretAt(p, true); _weKeep(); var e = new InputEvent("beforeinput", { inputType: "deleteContentBackward", bubbles: true, cancelable: true }); if (d.dispatchEvent(e)) document.execCommand("delete"); await wait(120); return JSON.stringify(_wxSecs().map(function (s) { return [s.a, s.b]; })); }],
    ["line numbers", async function () { at("The sample was", true); wxLineNos({ by: 5 }); return JSON.stringify(_wxSecs().map(function (s) { return s.p.ln; })); }],
    ["a large first letter", async function () { at("Many first-year", true); wxDropCap("drop"); return ds(para("Many first-year")); }],
    ["right to left", async function () { at("The sample was", true); wxDir(true); return ds(para("The sample was")); }],
    ["list: one level in", async function () { at("Compare the marks", true); weIndent(1); return ds(para("Compare the marks")) + " " + para("Ask students").dataset.n; }],
    ["another list look", async function () { at("Compare the marks", true); wxListLook("number", 2); return $$("#weDoc [data-list]").map(function (p) { return p.dataset.n; }).join(" "); }],
    ["numbered headings", async function () { wxHeadNumbers(true); return $$("#weDoc .we-p").filter(function (p) { return _weOutline(p) != null; }).map(function (p) { return (p.dataset.n || "-") + " " + p.textContent; }).join(" | "); }],
    ["bookmark", async function () { at("The sample was", true); wxBookmarks(); set("wxBmIn", "the sample"); await ok(); return ds(para("The sample was")); }],
    ["cross-reference", async function () { at("drawn from the register.", true); wxCrossRef(); press("[data-t]", "Methods"); await wait(100); return norm(para("drawn from").innerHTML).slice(-160) + " " + ds(para("Methods")); }],
    ["text box", async function () { at("drawn from the register.", true); wxBox(); set("wxBoxIn", "Read on the bus"); await ok(); return norm(para("drawn from").innerHTML).slice(0, 260); }],
    ["hyphenation", async function () { wxDo("hyph"); return String(we.data.hy); }],
    ["picture description", async function () { we58AltText($("#weDoc .we-img, #weDoc .we-pic")); set("we58AltIn", "A chart of marks"); await ok(); return $("#weDoc .we-img, #weDoc .we-pic").dataset.alt58; }],
    ["rename", async function () { we58Rename(); set("we58RenameIn", "Groups"); await ok(); return we.name; }]
  ];
  if (Array.isArray(from)) { for (var z = 0; z < from.length; z++) try { await T[from[z]][1](); await wait(120); } catch (e) { say(T[from[z]][0] + " threw " + e.message); } return; }
  for (var i = from || 0; i < Math.min(to || T.length, T.length); i++) {
    d.focus(); var a = H(), n = we.undo.length, r = "", b, c, k = 0; try { r = await T[i][1](); } catch (e) { say(i + " " + T[i][0] + " THREW " + e.message + " " + String(e.stack).split("\n")[1]); $$("#wordEd .wx-page").forEach(function (x) { x.style.display = "none"; }); continue; }
    await wait(220); b = H(); var steps = we.undo.length - n, m = a === b ? "no change" : "changed"; for (var j = 0; j < steps; j++) { weUndo(); await wait(60); } await wait(160); c = H();
    if (c !== a) { while (a[k] === c[k]) k++; } var back = c === a ? "undo ok" : "UNDO DIFFERS was " + a.slice(Math.max(0, k - 50), k + 70) + " NOW " + c.slice(Math.max(0, k - 50), k + 70);
    for (j = 0; j < steps; j++) { weRedo(); await wait(60); } await wait(160); var e = H(), again = e === b ? "redo ok" : "REDO DIFFERS"; if (e !== b) { k = 0; while (b[k] === e[k]) k++; again += " was " + b.slice(Math.max(0, k - 50), k + 70) + " NOW " + e.slice(Math.max(0, k - 50), k + 70); } for (j = 0; j < steps; j++) { weUndo(); await wait(60); }
    say(i + " " + T[i][0] + ": " + m + ", " + steps + " steps, " + back + ", " + again + " -> " + r + (ERRS.length ? " ERR " + ERRS.join(" | ") : "")); ERRS.length = 0;
  }
};

// documents kept on the device, made up for the pictures of the File page
var keptDocs = function () {
  var now = Date.now(), day = 864e5, all = JSON.parse(JSON.stringify(WE_BLANK.styles)); Object.keys(WE57_DESIGNS.academic.styles).forEach(function (k) { if (all[k]) Object.assign(all[k], WE57_DESIGNS.academic.styles[k]); });
  var doc = function (id, name, tpl, at, words, saved) { var d = document.createElement("div"); _wxTplKids(WE57_TEMPLATES[tpl].lines, true).forEach(function (p) { d.appendChild(p); }); if (d.firstChild && tpl === "essay") { var tt = d.firstChild.querySelector("span") || d.firstChild; tt.textContent = name; } return { id: id, name: name, isNew: true, html: d.innerHTML, data: { styles: all, default: "Normal", end: { w: 595, h: 842, ml: 72, mr: 72, mt: 72, mb: 72 } }, at: at, words: words, dirty: !saved, savedAt: saved }; };
  if (window.we === undefined && typeof we !== "undefined" && we) we.name = "Weekly study groups and first-year marks"; var me = typeof we === "undefined" || !we ? doc("a", "Weekly study groups and first-year marks", "essay", now - 6e5, 1204, 0) : { id: _weSessionId(), name: we.name, html: _weDoc().innerHTML, data: we.data, images: we.images, assets: we.assets, at: now - 6e5, words: 1204, dirty: true };
  _w57All = function () { return Promise.resolve([me, doc("b", "Letter to Dr Nakamura", "letter", now - day, 96, 1), doc("c", "Cooling of water", "lab", now - 5 * day, 812, 1), doc("d", "How cities grow", "essay", now - 9 * day, 2310, 0), doc("e", "Minutes of the reading circle", "minutes", now - 30 * day, 244, 1)]); };
  var s = _we58Store(); s.pins = ["c"]; if (typeof we !== "undefined" && we) s.edit[we.docId] = { ms: 47 * 6e4, t: now }; _we58StoreSave(s);
};

// every tool used one after another in one document, then saved: what comes out goes to the real file writer
window.toolSave = async function (name) { await toolTest([0, 2, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16, 20, 21, 23, 24, 25, 26, 27, 28, 29, 30, 31]); await wait(200); await outSave(name); };

// a ready-made document filled in the way a person fills it, then saved
window.tplSave = async function (name) { var d = $("#weDoc"), w = document.createTreeWalker(d, NodeFilter.SHOW_TEXT), t, n = 0; while ((t = w.nextNode())) t.nodeValue = t.nodeValue.replace(/[\[\]]/g, ""); $$("#weDoc td .we-p, #weDoc td .we-tl").forEach(function (c) { if (!c.textContent.trim()) c.textContent = String(40 + 7 * n++); }); _weChanged(); await wait(200); await outSave(name); };

// what comes from the clipboard: a page's look, words only, lines, a picture
window.pasteTest = async function () {
  var d = $("#weDoc"), has = function (t) { return d.textContent.indexOf(t) >= 0; }, line = function (t) { return $$("#weDoc .we-p").find(function (p) { return p.textContent === t; }); };
  var put = function (h, t, f) { var x = new DataTransfer(); if (h) x.setData("text/html", h); if (t) x.setData("text/plain", t); if (f) x.items.add(f); d.dispatchEvent(new ClipboardEvent("paste", { clipboardData: x, bubbles: true, cancelable: true })); };
  var at = async function (t) { d.focus(); words(t); getSelection().collapseToEnd(); await wait(120); };
  await at("remedy"); var n = $$("#weDoc .we-tbl").length; put("<p>One <b>bold</b> <i>italic</i></p><ul><li>first<ul><li>inner</li></ul></li><li>second</li></ul><table><tr><td>a</td><td>b</td></tr></table>", "x"); await wait(250);
  var inner = line("inner"); say("with its look: bold " + $$("#weDoc b").some(function (b) { return b.textContent === "bold"; }) + ", inner level " + (inner ? inner.dataset.level : "none") + ", tables " + n + " to " + $$("#weDoc .we-tbl").length); weUndo(); await wait(150); say("undone " + !has("inner"));
  await at("Attendance"); WE58.textOnly = true; put("<b>plain words</b>", "plain words"); await wait(200); say("words only: bold " + $$("#weDoc b").some(function (b) { return /plain words/.test(b.textContent); }) + ", next one as usual " + !WE58.textOnly);
  await at("Confidence"); put("", "line one\nline two"); await wait(200); say("two lines: " + !!line("line two"));
  await at("Attendance"); n = $$("#weDoc .we-pic").length; put("", "", await pic(300, 200)); await wait(900); say("pictures " + n + " to " + $$("#weDoc .we-pic").length);
};
// another language chosen while a document is open
window.tongueTest = async function () {
  var eng = function () { return $$("#wordEd button, #wordEd label").filter(function (b) { return seen(b) && !b.closest("#weDoc") && /[A-Za-z]{4}/.test(b.textContent); }).map(function (b) { return b.textContent.trim(); }).slice(0, 14).join(" ; "); }, t0 = $("#weDoc").textContent, l = ["ar", "es", "hi", "en"];
  say("en: " + eng()); for (var i = 0; i < l.length; i++) { x95.set(l[i]); await wait(1200); say(l[i] + " " + (document.documentElement.dir || "ltr") + ": " + eng() + " | " + $("#weWords").textContent + " | " + $("#wePageNo").textContent); } say("the document's own words untouched " + ($("#weDoc").textContent === t0));
};
window.typeTest = async function () {
  var d = $("#weDoc"), has = function (t) { return d.textContent.indexOf(t) >= 0; }; d.focus(); words("remedy"); getSelection().collapseToEnd(); await wait(200); type(" and more"); await wait(200); say("typed " + has("remedy and more")); weFormat("bold"); type(" strong"); await wait(200);
  say("bold as you type " + $$("#weDoc b").some(function (b) { return /strong/.test(b.textContent); })); var n = we.undo.length; weUndo(); weUndo(); await wait(150); say("undo from " + n + " to " + we.undo.length + ", left " + has("strong") + " " + has("and more"));
  words("remedy"); getSelection().collapseToEnd(); await wait(100); type("\n"); type("- "); type("milk"); await wait(200); var p = $$("#weDoc .we-p").find(function (x) { return /milk/.test(x.textContent); }); say("a line started with a hyphen: " + (p ? (p.dataset.list || "no list") + " | " + p.textContent : "not found"));
};
// letters composed by a phone's keyboard, and a word it puts right, while changes are marked
window.compTest = async function () {
  var d = $("#weDoc"), ev = function (k, t, x, c) { var e = new InputEvent(k, { inputType: t, data: x, isComposing: c, bubbles: true, cancelable: true }); d.dispatchEvent(e); return e; };
  var near = function (t) { return $$("#weDoc .we-p").find(function (p) { return p.textContent.indexOf(t) >= 0; }); }, html = function (p) { return p.innerHTML.replace(/ (style|data-at|title)="[^"]*"/g, "").replace(/\d{4}-\d\d-\d\dT[\d:]+Z/g, "").slice(0, 420); };
  if (!_wxRv().on) wxMark(); await wait(200); d.focus(); words("remedy"); getSelection().collapseToEnd(); await wait(150);
  d.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true })); var s = getSelection(), n = s.anchorNode, o = s.anchorOffset, was = "";
  for (const t of [" f", " fo", " foo", " food"]) { ev("beforeinput", "insertCompositionText", t, true); n.nodeValue = n.nodeValue.slice(0, o) + t + n.nodeValue.slice(o + was.length); was = t; s.collapse(n, o + t.length); ev("input", "insertCompositionText", t, true); await wait(30); }
  d.dispatchEvent(new CompositionEvent("compositionend", { data: was, bubbles: true })); await wait(300); say("composed: " + html(near("remedy")));
  words("suggested"); await wait(100); var r = getSelection().getRangeAt(0); ev("beforeinput", "insertReplacementText", "proposed", false); n = r.startContainer; n.nodeValue = n.nodeValue.replace("suggested", "proposed"); s.collapse(n, n.nodeValue.indexOf("proposed") + 8); ev("input", "insertReplacementText", "proposed", false); await wait(300);
  say("put right: " + html(near("remedy"))); say("items " + _wxItems().map(function (x) { return x.c ? x.c.parts.map(function (p) { return p.textContent; }).join("+") : "note"; }).slice(0, 6).join(" | ")); weUndo(); await wait(150); say("undone " + (near("remedy").textContent.indexOf("proposed") < 0));
};
// a row put in or taken out by someone else: accepted, rejected, undone
window.rowTest = async function () {
  var done = function () { var p = {}; _wxPlanRv(p); return JSON.stringify(p.rows_done || []); };
  var rows = function () { return $$("#weDoc .we-tbl tr").map(function (r) { return (r.dataset.tr || "-").split("|")[0] + ":" + r.textContent.trim().slice(0, 14); }).join(" , "); }, item = function (k) { return _wxItems().find(function (x) { return x.c && x.c.parts.some(function (p) { return p.tagName === "TR" || (p.p && p.p.tagName === "TR"); }) && (!k || x.c.kind === k || x.c.t === k); }); };
  say("rows " + rows()); var l = _wxItems().filter(function (x) { return x.c; }); say("kinds " + l.map(function (x) { return (x.c.t || x.c.kind) + (x.c.row ? " row" : ""); }).join(", "));
  for (const yes of [true, false]) { var x = _wxItems().find(function (y) { return y.c && y.c.row; }); if (!x) { say("no row change found"); return; } var n = we.undo.length; _wxAct(x, yes); await wait(250); say((yes ? "accepted: " : "rejected: ") + rows() + " settled " + done()); weUndo(); await wait(250); say("undone: " + rows() + " settled " + done() + " steps " + n + "/" + we.undo.length); }
};
// the columns of a table turned to run from the right, undone, done again
window.dirTest = async function () {
  var d = $("#weDoc"), c = d.querySelector(".we-tbl td"), T = c.closest(".we-tbl"), at = function () { var q = $("#weDoc .we-tbl"), t = q.querySelector("table"), a = q.querySelectorAll("tr")[0].children; return (q.dataset.trtl || "0") + " " + (t.getAttribute("dir") || "ltr") + " first cell " + (a[0].getBoundingClientRect().left > a[a.length - 1].getBoundingClientRect().left ? "right" : "left"); };
  (c.querySelector(".we-p, .we-tl") || c).focus && c.focus(); _wxCaret2(c.querySelector(".we-p, .we-tl") || c); _weKeep(); _weToolState(); await wait(150); say("before " + at()); var n = we.undo.length;
  wxTblDir(); await wait(200); say("turned " + at()); weUndo(); await wait(200); say("undone " + at() + " steps " + n + "/" + we.undo.length); weRedo(); await wait(200); say("again " + at());
};
// the app's own button for chosen words stays away from the editor's name box and its pages
window.chipTest = async function () {
  var chip = function () { var c = document.querySelector(".x99-chip"); return !!(c && !c.hidden && c.getBoundingClientRect().width); }, pick = async function (f) { f.focus(); f.select(); document.dispatchEvent(new Event("selectionchange")); f.dispatchEvent(new MouseEvent("mouseup", { bubbles: true })); await wait(500); return chip(); };
  we58Rename(); await wait(500); var f = $("#we58RenameIn"); f.value = "Study groups"; say("rename box: " + await pick(f)); $$("#wordEd .wx-page").filter(function (x) { return x.style.display === "flex"; }).pop().querySelector(".wx-pgx").click(); await wait(200);
  $("#weDoc").focus(); words("few universities"); document.dispatchEvent(new Event("selectionchange")); await wait(500); say("words of the document: " + chip());
  var t = document.createElement("textarea"); t.value = "some words elsewhere"; t.style.cssText = "position:fixed;top:0;left:0;z-index:99999"; document.body.appendChild(t); say("a box outside the editor: " + await pick(t)); t.hidden = true;
};
// breaks put in while words are chosen: the words stay, and one Undo takes the break back
window.breakTest = async function () {
  var d = $("#weDoc"), txt = function () { return d.innerText.replace(/\s+/g, " ").trim(); }, was = txt();
  var go = async function (name, f) { d.focus(); words("few universities"); _weKeep(); _weToolState(); await wait(100); var n = we.undo.length, pg = we.pages; f(); await wait(500); var same = txt().replace(/ ?Column break ?/g, " ") === was; say(name + ": words kept " + same + ", pages " + pg + " to " + we.pages + ", steps " + (we.undo.length - n)); var k = we.undo.length - n; weUndo(); await wait(400); say("  one undo: " + (txt() === was && we.pages === pg ? "back" : "not back, pages " + we.pages)); while (--k > 0) weUndo(); await wait(200); };
  await go("page break", wePageBreak); await go("blank page", _we58iBlankPage); await go("next page section", function () { _wxSecBreak("nextPage"); }); await go("same page section", function () { _wxSecBreak("continuous"); }); await go("two columns", function () { wxColumns(2); });
};
// the documents kept on the device: which ones make room, and what is said when there is none
window.roomTest = async function () {
  var all = _w57All, del = _w57Delete, gone = [], list = [], i; for (i = 0; i < 34; i++) list.push({ id: "k" + i, at: 1000 - i, dirty: false, savedAt: 5, file: { size: 1e6 } }); list[33].dirty = true; list[32].dirty = true; var s = _we58Store(), was = s.pins; s.pins = ["k31"]; _we58StoreSave(s);
  _w57All = function () { return Promise.resolve(list.filter(function (e) { return gone.indexOf(e.id) < 0; })); }; _w57Delete = function (id) { gone.push(id); return Promise.resolve(); };
  await _wxRoom(); say("34 kept, past 30: " + gone.join(" ")); gone = []; await _wxRoom(true); say("the device is full: " + gone.join(" ")); list.forEach(function (e) { e.file.size = 2e7; }); gone = []; await _wxRoom(); say("20 MB each: " + (34 - gone.length) + " left, unsaved and pinned left " + ["k33", "k32", "k31"].every(function (k) { return gone.indexOf(k) < 0; }));
  var put = IDBObjectStore.prototype.put, label = function () { return ($("#weSaved") || $("#wxName small") || {}).textContent; }; gone = []; IDBObjectStore.prototype.put = function () { throw new DOMException("no room", "QuotaExceededError"); };
  $("#weDoc").focus(); words("remedy"); getSelection().collapseToEnd(); type(" x"); await wait(2600); say("no room at all: " + label() + " | said: " + ($("#toast") || {}).textContent + " | let go " + gone.length + ", unsaved and pinned left " + ["k33", "k32", "k31"].every(function (k) { return gone.indexOf(k) < 0; }));
  IDBObjectStore.prototype.put = put; type("y"); await wait(1600); say("room again: " + label()); _w57All = all; _w57Delete = del; s.pins = was; _we58StoreSave(s);
};

// this document compared with another file: what is marked, and that keeping all gives this one back and refusing all gives the other
window.cmpTest = async function () {
  var T = function (r) { return _wxLive(r || $("#weDoc")).replace(/\s+/g, " ").trim(); }, live = function () { return T(); };
  wxAllChanges(true); await wait(300); var mine = live(), other = await fixture("study2"), t = document.createElement("template"); t.innerHTML = other.blocks.map(_wxForeign).join("");
  var box = document.createElement("div"); box.appendChild(t.content.cloneNode(true)); var theirs = T(box);
  await _wxCompareWith(new File(["PK"], "study2.docx")); await wait(900);
  say("marked " + _wxChanges().length + ", said: " + (($("#toast") || $(".toast") || {}).textContent || ""));
  _wxChanges().slice(0, 14).forEach(function (c) { say((c.kind || c.k || "") + " " + (c.text || (c.el && c.el.textContent) || "").slice(0, 60)); });
  var diff = function (a, b) { if (a === b) return "same"; var k = 0; while (a[k] === b[k]) k++; return "at " + k + ": " + a.slice(Math.max(0, k - 20), k + 40) + " / " + b.slice(Math.max(0, k - 20), k + 40); };
  wxAllChanges(true); await wait(400); say("all kept: " + diff(live(), mine)); weUndo(); await wait(400);
  wxAllChanges(false); await wait(400); say("all refused: " + diff(live(), theirs)); weUndo(); await wait(300); weUndo(); await wait(400); say("two undos: " + diff(live(), mine));
  say("errors " + ERRS.join(" | "));
};
