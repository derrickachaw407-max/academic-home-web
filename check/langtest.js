/* Every screen opened in another language: the English words still to be seen, and where. part 1: tools and menus, part 2: pages and panes */
window.langTest = async function (part) {
  var out = {}, n = 0, all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }, q = function (s) { return document.querySelector(s); };
  var ok = /^(Ramz|Word|PDF|PNG|JPG|Scholar|Academic|Home|DOI|APA|Harvard|MLA|Chicago|Vancouver|IEEE|Times|New|Roman|Arial|Calibri|Cambria|Georgia|Garamond|Verdana|Tahoma|Trebuchet|MS|Century|Gothic|Courier|Aptos|Palatino|Linotype|Helvetica|Segoe|UI|Ctrl|Alt|Shift|Enter|Esc|Tab|Space|Google|Docs|MB|KB|cm|in|pt|Smith|Aa|docx|doc|txt|pdf|Legal|Letter|II|III|ii|iii|F\d+)$/;
  var left = function (t) { return !!t && /[A-Za-z]{2}/.test(t) && t.split(/[^A-Za-z]+/).some(function (w) { return w.length > 1 && !ok.test(w); }); };
  var L = _wxLang(), M = {}, V = {}, norm = function (t) { return t.replace(/\d[\d,.]*\d|\d/g, "#").replace(/\{\d\}/g, "#"); };
  if (/^(es|fr|pt)$/.test(L)) { var m = _wxMap(); Object.keys(m).forEach(function (k) { M[norm(k.replace(/@\w+$/, ""))] = norm(m[k]); V[norm(m[k])] = 1; }); var l0 = left; left = function (t) { if (!l0(t)) return false; t = norm(t.replace(/\s+/g, " ").trim()); return !V[t] && !V[t.replace(/ \([^()]*\)$/, "")] && !/^(.*): (.*)$/.test(t) || (M[t] && M[t] !== t && !V[t]); }; }
  var seen = function (r, where) {
    var w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { var p = w.currentNode.parentElement, t = w.currentNode.nodeValue.replace(/\s+/g, " ").trim(); if (!left(t) || out[t] || p.closest("[contenteditable],[translate=no],.notranslate,textarea,script,style,math,kbd,option") || !p.getClientRects().length || getComputedStyle(p).visibility === "hidden") continue; out[t] = where; }
    all("[aria-label],[placeholder],[title],option", r).forEach(function (e) {
      if (e.closest("#weDoc,#weSheets,[translate=no]") || !(e.tagName === "OPTION" ? e.parentNode : e).getClientRects().length) return;
      (e.tagName === "OPTION" ? ["text"] : ["aria-label", "placeholder", "title"]).forEach(function (k) { var t = k === "text" ? e.textContent : e.getAttribute(k); if (left(t) && !out[t]) out[t] = where + " [" + k + "]"; });
    });
  };
  var take = async function (where) { await wait(140); n++; ["#wordEd", "#wxStart", "#toast, .toast"].forEach(function (s) { all(s).forEach(function (r) { seen(r, where); }); }); };
  var back = function () {
    try { wxShut(); all("#wordEd .wx-page").forEach(function (p) { if (p.style.display === "flex") _we58ModalClose(p.id); }); we58FileClose(); } catch (e) {}
    try { if (!_wxId("weAi").hidden) weAiClose(); } catch (e) {} try { weGuideClose(true); } catch (e) {} try { if (!_wxId("we58NotesPane").hidden) we58NotesClose(); } catch (e) {} try { if (!_wxId("weNav").hidden) weNavClose(); } catch (e) {} try { if (!_wxId("wxRev").hidden) wxReview(false); } catch (e) {} try { weFindClose(); } catch (e) {}
  };
  var go = async function (where, f) { try { await f(); await take(where); } catch (e) { out["!! " + where + ": " + e.message] = ""; } back(); await wait(60); };
  var cell = function () { var c = q("#weDoc .we-cell, #weDoc td"), r = document.createRange(), s = getSelection(); r.selectNodeContents(c); r.collapse(false); s.removeAllRanges(); s.addRange(r); _weKeep(); _weToolState(); };
  var at = function (w) { words(w); _weKeep(); _weToolState(); };
  await wait(700); await take("editor");
  if (part !== 2) {
    at("few universities"); for (var t of WX_TABS) await go("tab " + t[0], async function () { wxTab(t[0]); });
    if (_wePhone()) await go("panel", async function () { wxPlus(); });
    cell(); await go("table tools", async function () { wxTab("table"); });
    for (var k of Object.keys(WX_M)) { if (/^(keep|citation|one)$/.test(k)) continue; if (/^t/.test(k)) cell(); else at("few universities"); await go("menu " + k, async function () { wxMenu(k, _wePhone() ? undefined : q('[data-t="' + k + '"]') || q("#wxTabs button")); }); }
    WX.held = "cite"; await go("menu keep", async function () { wxMenu("keep", _wePhone() ? undefined : q("#wxTabs button")); });
    at("few universities"); _wxIndex().forEach(function (x) { var s = _wxT(x.n); if (left(s)) out["(search) " + s] = "search"; if (x.where && left(_wxT(x.where))) out["(search in) " + x.where] = "search"; });
    await go("search", async function () { wxSearch(); q("#wxQ").value = "a"; q("#wxQ").dispatchEvent(new Event("input", { bubbles: true })); });
  }
  if (part !== 1) {
    at("few universities");
    var P = {
      font: function () { we58FontDlg(); }, paragraph: function () { we58ParaDlg(); }, style: function () { we58StyleDlg("Heading1"); }, link: function () { weLink(); },
      "link here": function () { weLink(); _wxSet("wxLinkK", "here"); _wxTell(_wxId("wxLinkK")); }, caption: function () { weCaptionOpen(); }, header: function () { weHfOpen("h"); }, xref: function () { wxCrossRef(); },
      bookmarks: function () { wxBookmarks(); }, box: function () { wxBox(); }, count: function () { weCountOpen(); }, goto: function () { we58GoTo(); }, keys: function () { we58Keys(); }, options: function () { we58Options(); }, zoom: function () { we58ZoomWin(); },
      check: function () { we58Check(); }, sources: function () { we58Sources(); }, projects: function () { we58Sources("mine"); }, equation: function () { wxEq(); }, rename: function () { we58Rename(); }, notes: function () { we58NotesOpen(); }, review: function () { wxReview(); },
      find: function () { weFindOpen(true); }, ramz: function () { weAiOpen(); }, research: function () { weGuideOpen(); }, alt: function () { we58AltText(q("#weDoc .we-pic, #weDoc .we-img")); }, contents: function () { weNavOpen(); }
    };
    for (var p in P) await go(p, async function () { P[p](); await wait(150); });
    for (var s of WE58_SKIND.map(function (x) { return x[0]; })) await go("source " + s, async function () { we58SourceEdit("", true); var e = _wxId("we58SType"); e.value = s; _wxTell(e); });
    for (var f of ["new", "open", "info", "copy", "print", "account"]) await go("file " + f, async function () { we58File(f); await wait(350); });
    for (var g of ["pages", "results"]) await go("contents " + g, async function () { weNavOpen(); var b = q('#weNav [data-nav="' + g + '"]'); if (b) b.click(); await wait(200); });
  }
  var l = Object.keys(out); say(n + " screens, " + l.length + " left"); l.forEach(function (x) { say(out[x] + " ~ " + x); });
};
