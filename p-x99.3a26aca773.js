/* Academic-Home 11.3: calmer and more modern. No notes under References, every panel is a whole page, a short side list,
   a preview that shrinks to a file card, scrolling that stops where the page ends, a long press menu, and loading shapes. */
(function () {
  "use strict";
  var D = document, H = D.documentElement;
  function $(id) { return D.getElementById(id); }
  function T(s) { try { if (window.x95 && x95.t) return x95.t(s); } catch (e) {} return s; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function svg(d, w) { return '<svg viewBox="0 0 24 24" width="' + (w || 18) + '" height="' + (w || 18) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + d + "</svg>"; }
  function go(tab) { try { switchTab(tab); } catch (e) {} }
  var coarse = function () { try { return matchMedia("(hover: none) and (pointer: coarse)").matches; } catch (e) { return false; } };
  function toast(m) { try { showToast(m); } catch (e) {} }

  /* ================================================================ 1. References without notes */
  // The notes under References are hidden (CSS hides .ref-note, the "each free to read" line and the report tip). 11.3.1 (the
  // owner, 23 Dec: "Take it out completely"): nothing replaces them, so no message about a left-out section or unchecked
  // sentences is shown anywhere.

  /* ================================================================ 2. every panel is a whole page, on every screen */
  var BACK = svg('<path d="M15 18l-6-6 6-6"/>', 20);
  var PREVIEWS = "#docPreviewBackdrop, #filePreviewBackdrop";
  function pages() {
    D.querySelectorAll("dialog.x88-sheet[open], .modal-backdrop .modal-sheet").forEach(function (sh) {
      if (sh.classList.contains("x99-page") || !sh.getClientRects().length) return;
      if (sh.closest(PREVIEWS)) return;                                  // previews have their own shape (see 4)
      var titled = sh.matches("dialog.x88-sheet") || !!sh.querySelector(".modal-head, .x88-sheet-head");
      if (!titled && sh.scrollHeight < innerHeight * 0.45) return;      // a short question stays a small card
      if (sh.closest("[role=alertdialog]") || /confirm|alert/i.test(sh.className) || sh.closest("#actSheetBackdrop")) return;
      sh.classList.add("x99-page");
      if (window.x99SheetHome) { try { window.x99SheetHome(); } catch (e) {} }   // its Home button arrives with it, not a beat later
      var x = sh.querySelector(".x88-sheet-head button, .modal-head .modal-close, .modal-head button[aria-label=Close]");
      if (x && !x.dataset.x96 && !x.dataset.x99) { x.dataset.x99 = x.innerHTML; x.innerHTML = BACK; x.setAttribute("aria-label", T("Back")); x.classList.add("x96-back"); }
    });
    D.querySelectorAll(".x99-page").forEach(function (sh) {
      if (sh.getClientRects().length) return;
      sh.classList.remove("x99-page");
      var x = sh.querySelector("[data-x99]"); if (x) { x.innerHTML = x.dataset.x99; x.setAttribute("aria-label", T("Close")); x.classList.remove("x96-back"); delete x.dataset.x99; }
    });
    // pages sit beside the side list on a laptop, like every other page
    var rail = H.classList.contains("x96-rail") && $("drawer70") && $("drawer70").querySelector(".d70-panel"), left = 0;
    // 11.7: only when the side list can be seen; a full-screen tool (the PDF editor, Slide Studio) lies over it and its pages
    // then fill the screen, with no empty strip
    function seen(el, x, y) {
      var hit = (D.elementsFromPoint ? D.elementsFromPoint(x, y) : []).filter(function (e) { return e !== D.documentElement && e !== D.body && !e.closest(".modal-backdrop, .x99-page, dialog[open], .x88-sheet"); })[0];
      return !hit || el.contains(hit);   // nothing found: a modal page has made the rest of the app inert, and the list still stands beside it
    }
    function seenAny(el, sel) { var bs = el.querySelectorAll(sel); for (var i = 0; i < bs.length && i < 6; i++) { var q = bs[i].getBoundingClientRect(); if (q.width && q.height && q.top >= 0 && q.top < innerHeight && seen(el, q.left + q.width / 2, q.top + q.height / 2)) return true; } return false; }
    if (rail) { var r = rail.getBoundingClientRect(); if (r.width && r.left < 40 && seenAny($("drawer70"), "button, a")) left = Math.round(r.right); }
    var lv = left + "px"; if (H.style.getPropertyValue("--x99-left") !== lv) H.style.setProperty("--x99-left", lv);
    var tb = D.querySelector("header.topbar"), tv = "0px";
    if (innerWidth >= 700 && tb && tb.getClientRects().length) { var q = tb.getBoundingClientRect(); if (seenAny(tb, "button, a")) tv = Math.round(q.bottom + 8) + "px"; }
    if (H.style.getPropertyValue("--x99-top") !== tv) H.style.setProperty("--x99-top", tv);
    // "Same as phone" means the device you're on
    D.querySelectorAll("button, label, span").forEach(function (b) {
      if (b.children.length || b.dataset.x99same) return;
      var t = (b.textContent || "").trim(); if (t !== "Same as phone" && t !== T("Same as phone")) return;
      b.dataset.x99same = "1"; b.textContent = T("Same as this device");
    });
  }

  /* ================================================================ 3. a short, calm side list */
  var IC = {
    autowrite: '<path d="M6 3.5h8l4 4V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20z"/><path d="M14 3.5V8h4"/><path d="M9 12h6M9 15.5h4"/>',
    word: '<path d="M6 3.5h8l4 4V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20z"/><path d="M14 3.5V8h4"/><path d="m9 12 1.2 4.5L12 12.8l1.8 3.7L15 12"/>',
    convert: '<path d="M4 8h13l-3.5-3.5"/><path d="M20 16H7l3.5 3.5"/>',
    pdf: '<path d="M6 3.5h8l4 4V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20z"/><path d="M14 3.5V8h4"/><path d="M9 16v-4h1.5a1.3 1.3 0 0 1 0 2.6H9"/>',
    scan: '<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><path d="M7.5 12h9"/>',
    slides: '<rect x="3.5" y="4.5" width="17" height="11" rx="1.5"/><path d="M12 15.5v4M8.5 20h7"/>',
    meet: '<rect x="3.5" y="6.5" width="12" height="11" rx="2"/><path d="m15.5 10.5 5-3v9l-5-3"/>',
    natural: '<path d="M4 20c4.5 0 6-2 7-6l2-8"/><path d="M13 6c2.5-1 4.5-.5 6.5 1.5-2 1.6-4 2.2-6.8 1.4"/><path d="M4 20h16"/>',
    aid: '<path d="M12 3.5 19 6v5.5c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6z"/><path d="m9 12 2 2 4-4"/>',
    ramz: '<path d="M12 3.2c.5 4.1 2.7 6.4 8.6 8.8-5.9 2.4-8.1 4.7-8.6 8.8-.5-4.1-2.7-6.4-8.6-8.8 5.9-2.4 8.1-4.7 8.6-8.8z"/>',
    results: '<path d="M4 20h16"/><rect x="6" y="11" width="3" height="6" rx=".6"/><rect x="11" y="7" width="3" height="10" rx=".6"/><rect x="16" y="13" width="3" height="4" rx=".6"/>',
    analyse: '<path d="M4 19c3-9 5-13 8-13s5 4 8 13"/><path d="M12 6v13"/>',
    quiz: '<circle cx="12" cy="12" r="8.5"/><path d="M9.8 9.6a2.3 2.3 0 0 1 4.4.9c0 1.6-2.2 2-2.2 3.4M12 16.8h.01"/>',
    footnotes: '<path d="M7 7h10M7 11h10M7 15h6"/><path d="m14.5 17.5 1.8 1.8 3.2-3.6"/>',
    tidy: '<path d="m4 20 4-1 10.5-10.5a2.1 2.1 0 0 0-3-3L5 16z"/><path d="m13.5 7.5 3 3"/>',
    grammar: '<path d="M5 18 9.5 6h1L15 18"/><path d="M6.8 13.5h6.4"/><path d="m15.5 16.5 1.8 1.8 3.2-3.6"/>',
    library: '<path d="M5 4.5h3v15H5zM10 4.5h3v15h-3z"/><path d="m15.2 5.3 2.9-.8 3.2 14.6-2.9.8z"/>',
    exam: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3.5v3M16 3.5v3M4 10h16"/>',
    focus: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M10 3h4"/>',
    path: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6"/>',
    survey: '<rect x="6" y="3.5" width="12" height="17" rx="2"/><path d="M9.5 8.5h5M9.5 12h5M9.5 15.5h3"/>',
    interviews: '<path d="M4.5 15.5V6a1.5 1.5 0 0 1 1.5-1.5h9A1.5 1.5 0 0 1 16.5 6v6a1.5 1.5 0 0 1-1.5 1.5H8z"/><path d="M19.5 9v9.5L17 16.5h-5"/>',
    sample: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c.6-3.3 2.7-5 5.5-5s4.9 1.7 5.5 5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.5 14.3c2.6-.4 4.5 1.2 5 4.2"/>',
    words: '<path d="M5 4.5h10a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3z"/><path d="M5 16.5a3 3 0 0 1 3-3h10"/>',
    handout: '<path d="M12 6.5c-2-1.5-4.8-2-8-1.5v13c3.2-.5 6 0 8 1.5 2-1.5 4.8-2 8-1.5V5c-3.2-.5-6 0-8 1.5z"/><path d="M12 6.5v13"/>',
    projects: '<path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4l2 2h8a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z"/>',
    files: '<path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4l2 2h8a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z"/>',
    askfile: '<path d="M6 3.5h8l4 4V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20z"/><path d="M14 3.5V8h4"/><path d="M10.3 12.2a1.8 1.8 0 1 1 2.5 1.7c-.5.2-.8.6-.8 1.1M12 17.5h.01"/>',
    account: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 19.5c.9-3.6 3.6-5.5 7-5.5s6.1 1.9 7 5.5"/>',
    look: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.4 0 1.8-1 1.3-2-.6-1.3.2-2.5 1.7-2.5H17a3.5 3.5 0 0 0 3.5-3.5"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7.5" r="1"/>',
    help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.8 9.6a2.3 2.3 0 0 1 4.4.9c0 1.6-2.2 2-2.2 3.4M12 16.8h.01"/>',
    all: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>'
  };
  var BYNAME = [[/humaniz/i, "natural"], [/detector/i, "aid"], [/research path/i, "path"], [/research writing|automatic/i, "autowrite"], [/survey/i, "survey"], [/interview/i, "interviews"],
    [/sample/i, "sample"], [/analys/i, "analyse"], [/results/i, "results"], [/research words/i, "words"], [/research (handout|book)/i, "handout"], [/quiz/i, "quiz"], [/citation/i, "footnotes"],
    [/correct/i, "tidy"], [/proofread/i, "grammar"], [/library/i, "library"], [/exam/i, "exam"], [/focus/i, "focus"], [/project/i, "projects"], [/convert/i, "convert"], [/pdf/i, "pdf"],
    [/scan/i, "scan"], [/^write$/i, "word"], [/slides/i, "slides"], [/meeting/i, "meet"], [/start with a file/i, "askfile"], [/ask ramz/i, "ramz"]];
  function iconOf(key, name) { if (IC[key]) return IC[key]; for (var i = 0; i < BYNAME.length; i++) if (BYNAME[i][0].test(name)) return IC[BYNAME[i][1]]; return IC.all; }
  var USE_KEY = "ah96_tools_used";
  var SKIP = { home: 1, files: 1, bell: 1, points: 1, account: 1, saver: 1, arrange: 1, video: 1, help: 1, map: 1 };
  var DEF = ["autowrite", "convert", "natural", "pdf", "exam"];
  function allTools() {
    var G; try { G = D70_GROUPS; } catch (e) { return []; } var out = [], seen = {};
    (G || []).forEach(function (g) { (g[1] || []).forEach(function (t) {
      if (!t || SKIP[t[0]] || seen[t[0]] || typeof t[2] !== "function") return; seen[t[0]] = 1;
      var nm = typeof t[1] === "function" ? t[1]() : t[1]; out.push({ key: t[0], name: nm, go: t[2], screen: t[3] || "" }); }); });
    return out;
  }
  var FROZEN = null;   // the order is set once per visit, so rows never move while you use the list
  function topTools() {
    if (FROZEN) { var byk = {}; allTools().forEach(function (t) { byk[t.key] = t; }); var keep = FROZEN.map(function (k) { return byk[k]; }).filter(Boolean); if (keep.length === FROZEN.length) return keep; }
    var u = {}; try { u = JSON.parse(localStorage.getItem(USE_KEY) || "{}"); } catch (e) {}
    var all = allTools(), by = {}; all.forEach(function (t) { by[t.key] = t; });
    var used = all.filter(function (t) { return u[t.key]; }).sort(function (a, b) { return u[b.key] - u[a.key]; }).slice(0, 5);
    DEF.forEach(function (k) { if (used.length < 5 && by[k] && used.indexOf(by[k]) < 0) used.push(by[k]); });
    all.forEach(function (t) { if (used.length < 5 && used.indexOf(t) < 0) used.push(t); });
    if (used.length) FROZEN = used.map(function (t) { return t.key; });
    return used;
  }
  function count(k) { var u = {}; try { u = JSON.parse(localStorage.getItem(USE_KEY) || "{}"); } catch (e) {} u[k] = (u[k] || 0) + 1; try { localStorage.setItem(USE_KEY, JSON.stringify(u)); } catch (e) {} }
  function run(fn) { var w = H.classList.contains("x96-rail"); if (!w) { try { d70Close(); } catch (e) {} } setTimeout(function () { try { fn(); } catch (e) {} }, w ? 0 : 200); }
  function row(icon, label, fn, cls) {
    var b = D.createElement("button"); b.type = "button"; b.className = "d70-row x99-row" + (cls ? " " + cls : "");
    b.innerHTML = '<span class="x99-ic">' + svg(icon, 18) + "</span><span></span>"; b.lastChild.textContent = T(label);
    b.addEventListener("click", function () { run(fn); }); return b;
  }
  function shortList() {
    var dr = $("drawer70"); if (!dr) return; var sc = dr.querySelector(".d70-scroll"), five = sc && sc.querySelector(".x96-five"); if (!five) return;
    var tools = topTools(), sig = tools.map(function (t) { return t.key; }).join(",") + "|" + (H.getAttribute("lang") || "") + "|ic2";
    var box = $("x99Short"); if (box && box.dataset.sig === sig) { if (five.nextElementSibling !== box) five.after(box); marks(); return; }
    if (!box) { box = D.createElement("div"); box.id = "x99Short"; box.className = "x99-short"; }
    box.dataset.sig = sig; box.textContent = "";
    var h = D.createElement("h2"); h.className = "x99-sh"; h.id = "x99ShortH"; h.textContent = T("Your tools"); box.appendChild(h);
    var g = D.createElement("div"); g.className = "x99-grp"; g.setAttribute("role", "group"); g.setAttribute("aria-labelledby", "x99ShortH");
    tools.forEach(function (t) { var b = row(iconOf(t.key, t.name), t.name, function () { count(t.key); t.go(); }); b.dataset.key = t.key; b.dataset.screen = t.screen; b.firstChild.setAttribute("data-ic", t.key); g.appendChild(b); });
    // Dec 28, their yes: no "All tools" row; "Tools" above opens the same page
    box.appendChild(g);
    var g2 = D.createElement("div"); g2.className = "x99-grp x99-grp2";
    var yf = row(IC.files, "Your files", function () { try { openActivityPage(); } catch (e) {} }); yf.dataset.screen = "activity"; yf.firstChild.setAttribute("data-ic", "files"); g2.appendChild(yf);
    var ya = row(IC.account, "Your account", function () { try { toggleProfile(); } catch (e) {} }); ya.firstChild.setAttribute("data-ic", "account"); g2.appendChild(ya);
    var yl = row(IC.look, "Look and feel", function () { try { openLookAndFeel(); } catch (e) {} }); yl.firstChild.setAttribute("data-ic", "theme"); g2.appendChild(yl);
    var yh = row(IC.help, "Help", function () { try { openGuides(); } catch (e) {} }); yh.firstChild.setAttribute("data-ic", "help"); g2.appendChild(yh);
    box.appendChild(g2);
    five.after(box);
    marks();
    if (!sc.classList.contains("x99-on")) sc.classList.add("x99-on");
  }

  // the page you are on is marked in the list (the five at the top mark themselves)
  function marks() {
    var box = $("x99Short"); if (!box) return;
    var act = D.querySelector(".screen.active"), id = act ? act.id.replace(/^screen-/, "") : "", five = !!D.querySelector("#drawer70 .x96-fr.on");
    box.querySelectorAll(".x99-row").forEach(function (b) {
      var on = !five && !!id && b.dataset.screen === id;
      if (b.classList.contains("on") !== on) b.classList.toggle("on", on);
      if (on) { if (b.getAttribute("aria-current") !== "page") b.setAttribute("aria-current", "page"); } else if (b.hasAttribute("aria-current")) b.removeAttribute("aria-current");
    });
  }

  /* ================================================================ 4. a preview that doesn't take over, and shrinks to a file card */
  var SHRINK = svg('<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/>', 18);
  var FILEIC = svg('<path d="M6 3.5h8l4 4V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20z"/><path d="M14 3.5V8h4"/>', 22);
  var mini = null;   // { bd, title }
  function previews() {
    D.querySelectorAll(PREVIEWS).forEach(function (bd) {
      var sh = bd.querySelector(".modal-sheet"), head = sh && sh.querySelector(".modal-head"); if (!head) return;
      if (!bd.classList.contains("x99-pv")) bd.classList.add("x99-pv");
      if (sh.classList.contains("x99-page")) sh.classList.remove("x99-page");
      var x = head.querySelector(".modal-close");
      if (!head.querySelector(".x99-shrink")) {
        var b = D.createElement("button"); b.type = "button"; b.className = "x99-shrink"; b.innerHTML = SHRINK;
        b.setAttribute("aria-label", T("Make it small")); b.title = T("Make it small");
        b.addEventListener("click", function () { shrink(bd); });
        var acts = head.querySelector(".x98-acts"); if (acts) acts.appendChild(b); else if (x && x.parentNode === head) head.insertBefore(b, x); else head.appendChild(b);
      }
      // Back first and Home last, as on every page (11.4)
      if (!head.querySelector(".x99-pvback")) {
        var bk = D.createElement("button"); bk.type = "button"; bk.className = "x99-pvback"; bk.setAttribute("aria-label", T("Back"));
        bk.innerHTML = svg('<path d="m15 5-7 7 7 7"/>', 20);
        bk.addEventListener("click", function () { var c = head.querySelector(".modal-close"); if (c) c.click(); });
        head.insertBefore(bk, head.firstChild);
      }
      if (!head.querySelector(".x99-home, .x98-home")) {
        var hm = D.createElement("button"); hm.type = "button"; hm.className = "x99-home"; hm.setAttribute("aria-label", T("Home"));
        hm.innerHTML = svg('<path d="M3.5 10.5 12 3.5l8.5 7"/><path d="M5.5 9v10.5h13V9"/><path d="M10 19.5v-5h4v5"/>', 20);
        hm.addEventListener("click", function () { var c = head.querySelector(".modal-close"); if (c) c.click(); try { switchTab("home"); } catch (e) {} });
        head.appendChild(hm);
      }
      // the shrink button stays last in the bar, after Go to and the file's own buttons
      var acts2 = head.querySelector(".x98-acts"), sb = head.querySelector(".x99-shrink"); if (acts2 && sb && sb.parentNode !== acts2) acts2.appendChild(sb);
      if (acts2 && sb && acts2.lastElementChild !== sb) acts2.appendChild(sb);
    });
    // someone opened the preview again (or a new one): the card goes
    if (mini && mini.bd.style.display !== "none" && !mini.bd.classList.contains("x99-hid")) dropMini(false);
  }
  // the name of what is open: the file's own name, or the document's first heading
  function docName(bd) {
    var t = "", ft = $("filePreviewTitle"), dt = $("docPreviewTitle");
    if (bd.id === "filePreviewBackdrop" && ft) t = ft.textContent.trim();
    if (!t && bd.id === "docPreviewBackdrop") {
      var body = $("docPreviewBody"), h = body && body.querySelector(".word-page h1, .word-page h2, .word-page h3, h1, h2, h3");
      t = h ? h.textContent.trim() : "";
      if (!t && dt && !/^(preview|document preview|word document preview|file preview|aperçu|vista previa|prévia|معاينة|预览|प्रीव्यू)$/i.test(dt.textContent.trim())) t = dt.textContent.trim();
      if (!t && body) { var p0 = body.querySelector(".word-page p, p"); t = p0 ? p0.textContent.trim().split(/\n/)[0].trim() : ""; }
    }
    var generic = /^(preview|document preview|word document preview|file preview|aperçu|vista previa|prévia|معاينة|预览|प्रीव्यू)$/i;
    if (!t && dt && !generic.test(dt.textContent.trim())) t = dt.textContent.trim();
    t = t.replace(/\s+/g, " ");
    if (t.length > 60) t = t.slice(0, 57).replace(/\s+\S*$/, "") + "…";
    return t || T("Your document");
  }
  // what the small file card sits above: the writing box at the bottom of the page, or the screen's edge
  function dock() {
    var scr = D.querySelector(".screen.active"), gap = 12, bottom = 18;
    if (scr) {
      var boxes = [].slice.call(scr.querySelectorAll("textarea, [contenteditable=true], input[type=text]")).filter(function (b) {
        if (!b.getClientRects().length) return false; var r = b.getBoundingClientRect(); return r.bottom > innerHeight - 260 && r.top < innerHeight;
      });
      if (boxes.length) {
        var el = boxes[boxes.length - 1], top = el.getBoundingClientRect().top, up = el.parentElement;
        // the whole box the person types in, with its buttons
        for (var i = 0; up && i < 5; i++, up = up.parentElement) { var r2 = up.getBoundingClientRect(); if (r2.height > 220 || up === scr) break; top = Math.min(top, r2.top); }
        bottom = Math.max(bottom, Math.round(innerHeight - top + gap));
      }
    }
    var v = bottom + "px"; if (H.style.getPropertyValue("--x99-dock") !== v) H.style.setProperty("--x99-dock", v);
  }
  addEventListener("resize", function () { try { dock(); } catch (e) {} });
  function shrink(bd) {
    var name = docName(bd);
    bd.classList.add("x99-hid");
    mini = { bd: bd, title: name };
    var c = $("x99Mini");
    if (!c) {
      c = D.createElement("div"); c.id = "x99Mini"; c.className = "x99-mini";
      c.innerHTML = '<button type="button" class="x99-mini-open"><span class="x99-mini-ic" aria-hidden="true">' + FILEIC + '</span><span class="x99-mini-t"><strong></strong><small></small></span></button><button type="button" class="x99-mini-x"></button>';
      c.querySelector(".x99-mini-x").innerHTML = svg('<path d="M6 6l12 12M18 6 6 18"/>', 16);
      c.querySelector(".x99-mini-open").addEventListener("click", function () { if (mini) { var b = mini.bd; dropMini(false); b.classList.remove("x99-hid"); var f = b.querySelector(".x99-shrink"); if (f) f.focus(); } });
      c.querySelector(".x99-mini-x").addEventListener("click", function () { if (!mini) return; var id = mini.bd.id; dropMini(false); mini = null; try { (id === "docPreviewBackdrop" ? closeDocPreview : closeFilePreview)(); } catch (e) {} });
      D.body.appendChild(c);
    }
    c.querySelector("strong").textContent = name; c.querySelector("small").textContent = T("Tap to open it again");
    c.querySelector(".x99-mini-open").setAttribute("aria-label", T("Open again:") + " " + name);
    c.querySelector(".x99-mini-x").setAttribute("aria-label", T("Close") + " " + name);
    c.classList.add("on");
    setTimeout(function () { var o = c.querySelector(".x99-mini-open"); if (o) o.focus({ preventScroll: true }); }, 60);
  }
  function dropMini(keepHidden) {
    var c = $("x99Mini"); if (c) c.classList.remove("on");
    if (mini && !keepHidden) { mini.bd.classList.remove("x99-hid"); }
    if (!keepHidden) mini = null;
  }
  // closing a preview while it is small takes the card away; the X on the preview itself closes it as before
  ["closeDocPreview", "closeFilePreview"].forEach(function (n) {
    var f = window[n]; if (typeof f !== "function" || f.x99) return;
    var w = function () { var r = f.apply(this, arguments); var id = n === "closeDocPreview" ? "docPreviewBackdrop" : "filePreviewBackdrop"; var bd = $(id); if (bd) bd.classList.remove("x99-hid"); if (mini && mini.bd.id === id) { var c = $("x99Mini"); if (c) c.classList.remove("on"); mini = null; } return r; };
    w.x99 = true; window[n] = w;
  });

  /* ================================================================ 6. the long press menu */
  var I = {
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
    select: '<path d="M5 4.5h2M5 19.5h2M5 4.5v15"/><path d="M10 8h9M10 12h9M10 16h6"/>',
    edit: '<path d="m4 20 4-1 10.5-10.5a2.1 2.1 0 0 0-3-3L5 16z"/>',
    plain: '<path d="M4 7h16M4 12h10M4 17h7"/><path d="m16 15 2 2 3-3.5"/>',
    ask: IC.ramz, search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    human: IC.natural, aid: IC.aid, eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    down: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>', word: IC.word, listen: '<path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    open: '<path d="M14 4.5h5.5V10M19.5 4.5 11 13"/><path d="M18 14v4.5a1 1 0 0 1-1 1H5.5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1H10"/>', bin: '<path d="M4.5 7h15M9.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2M6.5 7l1 12.5a1 1 0 0 0 1 .9h7a1 1 0 0 0 1-.9l1-12.5"/>',
    up: '<path d="M7 10.5v9H4.5v-9zM7 10.5l4-6.5a2 2 0 0 1 2.6 2.4L12.8 10H18a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 16.8 20H7"/>',
    dn: '<path d="M7 13.5v-9H4.5v9zM7 13.5l4 6.5a2 2 0 0 0 2.6-2.4L12.8 14H18a2 2 0 0 0 2-2.3l-1.2-6A2 2 0 0 0 16.8 4H7"/>',
    grow: '<path d="M14.5 4.5h5v5M19.5 4.5l-6 6M9.5 19.5h-5v-5M4.5 19.5l6-6"/>',
    share: '<path d="M12 15V4M8 7.5 12 3.5l4 4"/><path d="M6 11v8.5h12V11"/>', more: '<circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/>'
  };
  var M = { el: null, dim: null, lift: null, back: null, item: null };
  function closeMenu(focusBack) {
    if (!M.el) return;
    M.el.remove(); if (M.dim) M.dim.remove(); if (M.lift) M.lift.remove();
    if (M.item) M.item.classList.remove("x99-lifted");
    var b = M.back; M.el = M.dim = M.lift = null; M.item = null;
    H.classList.remove("x99-menu-open"); H.classList.remove("x99-press");
    if (focusBack && b && b.focus) { try { b.focus({ preventScroll: true }); } catch (e) {} }
  }
  function textOf(el) {
    var c = el.cloneNode(true);
    c.querySelectorAll(".chat-action-bar, .remy-followups, button, .x96-src, .cite-refs, .x93-amore, .x93-grow, [aria-hidden=true]").forEach(function (x) { x.remove(); });
    return (c.innerText || c.textContent || "").replace(/\n{3,}/g, "\n\n").trim();
  }
  function copy(t) {
    var done = function () { toast(T("Copied")); };
    try { navigator.clipboard.writeText(t).then(done, function () { fallbackCopy(t); done(); }); } catch (e) { fallbackCopy(t); done(); }
  }
  function fallbackCopy(t) { var a = D.createElement("textarea"); a.value = t; a.setAttribute("readonly", ""); a.style.position = "fixed"; a.style.opacity = "0"; D.body.appendChild(a); a.select(); try { D.execCommand("copy"); } catch (e) {} a.remove(); }
  function askRamz(t) {
    go("ramzai"); try { setAIMode("remy"); } catch (e) {}
    setTimeout(function () { var i = $("remyInput"); if (!i) return; i.value = T("Explain this in plain words:") + " \u201c" + t.slice(0, 1500) + "\u201d"; try { autoGrowRemyInput(i); } catch (e) {} i.focus(); }, 350);
  }
  function searchFor(t) { try { openSearch(); var q = $("searchInput"); q.value = t.slice(0, 80); renderSearch(); } catch (e) {} }
  function selectAll(el) {
    el.classList.add("x99-selectable");
    var r = D.createRange(); r.selectNodeContents(el); var s = getSelection(); s.removeAllRanges(); s.addRange(r);
    var off = function (e) { if (!el.contains(e.target)) { el.classList.remove("x99-selectable"); D.removeEventListener("pointerdown", off, true); } };
    setTimeout(function () { D.addEventListener("pointerdown", off, true); }, 300);
  }
  function textActions(t, opts) {
    opts = opts || {}; var a = [];
    a.push({ ic: I.copy, label: "Copy", go: function () { copy(t); } });
    if (opts.el) a.push({ ic: I.select, label: "Select text", go: function () { selectAll(opts.el); } });
    if (opts.plain) a.push({ ic: I.plain, label: "Plainer words", go: opts.plain });
    var on = (D.querySelector(".screen.active") || {}).id || "";
    if (on !== "screen-ai") a.push({ ic: I.ask, label: "Ask Ramz", sub: "1 point", go: function () { askRamz(t); } });
    a.push({ ic: I.search, label: "Search", go: function () { searchFor(t); } });
    if (on !== "screen-natural") a.push({ ic: I.human, label: "Humanizer", go: function () { try { openHumanizer(t); } catch (e) {} } });
    if (on !== "screen-aid") a.push({ ic: I.aid, label: "AI detector", go: function () { try { openAidDetector(t); } catch (e) {} } });
    return a;
  }
  // what each kind of thing offers when it is pressed
  function actionsFor(el) {
    var sel = getSelection(), st = sel && !sel.isCollapsed && el.contains(sel.anchorNode) ? sel.toString().trim() : "";
    if (el.matches(".chat-bubble")) {
      var t = st || textOf(el), a = [], bar = el.querySelector(".chat-action-bar");
      var pick = function (re) { return bar ? [].slice.call(bar.querySelectorAll("button")).filter(function (b) { return re.test(b.getAttribute("aria-label") || b.textContent.trim()); })[0] : null; };
      var edit = pick(/^Edit/), cp = pick(/^Copy/), pv = pick(/^Preview$/), wd = pick(/^Word$/), ow = pick(/^Open in Word$/), ls = pick(/^Listen$/);
      a.push({ ic: I.copy, label: "Copy", go: function () { if (cp && !st) cp.click(); else copy(t); } });
      a.push({ ic: I.select, label: "Select text", go: function () { var body = el.querySelector(".chat-bubble-content, .rp54-body, .md, p") ? el : el; selectAll(body); } });
      if (edit) a.push({ ic: I.edit, label: "Edit", go: function () { edit.click(); } });
      if (pv) a.push({ ic: I.eye, label: "Preview", go: function () { pv.click(); } });
      if (wd) a.push({ ic: I.down, label: "Download as Word", go: function () { wd.click(); } });
      if (ow) a.push({ ic: I.word, label: "Open in Word", go: function () { ow.click(); } });
      if (ls) a.push({ ic: I.listen, label: "Listen", go: function () { ls.click(); } });
      var up = pick(/^Helpful$/), dn = pick(/^Not helpful$/), grow = el.querySelector(":scope > .x93-grow");
      if (up) a.push({ ic: I.up, label: up.getAttribute("aria-pressed") === "true" ? "Marked helpful" : "Helpful", go: function () { up.click(); } });
      if (dn) a.push({ ic: I.dn, label: dn.getAttribute("aria-pressed") === "true" ? "Marked not helpful" : "Not helpful", go: function () { dn.click(); } });
      var long = (el.textContent || "").replace(/\s+/g, " ").length >= 160 || el.querySelector("table");
      if (grow) a.push({ ic: I.grow, label: "Full screen", go: function () { grow.click(); } });
      else if (long && el.matches(".chat-bubble-assistant") && window.x93 && x93.fsOpen) a.push({ ic: I.grow, label: "Full screen", go: function () { try { x93.fsOpen({ title: T("Ramz\u2019s answer"), node: el, from: el }); } catch (e) {} } });
      if (el.matches(".chat-bubble-assistant")) {
        a.push({ ic: I.human, label: "Humanizer", go: function () { try { openHumanizer(t); } catch (e) {} } });
        a.push({ ic: I.aid, label: "AI detector", go: function () { try { openAidDetector(t); } catch (e) {} } });
      }
      return a;
    }
    if (el.matches(".act-row")) {
      // a saved file finds its choices after a moment: ask, and the menu opens beside the row when they come
      var main = el.querySelector(".act-main");
      if (el.getAttribute("data-type") === "file" && main) { main.click(); LASTTAP = { el: main, at: Date.now() + 2300 }; return []; }
      var more = [].slice.call(el.querySelectorAll(".act-btn")).filter(function (b) { return /Sheet\(/.test(b.getAttribute("onclick") || ""); })[0] || main;
      if (!more) return [];
      var rows = capture(function () { more.click(); });
      if (rows) return rows.map(function (r) { return { ic: r.ic ? null : I.open, raw: r.ic || "", label: r.label, danger: !!r.danger, go: r.go }; });
      return [];
    }
    return textActions(st || (el.innerText || el.textContent || "").trim(), { el: el });
  }
  // the app's own small sheets of choices (a file's More) show as this menu instead, beside what was pressed
  var CAP = null;
  function capture(fn) { CAP = []; var got = null; try { fn(); got = CAP; } finally { CAP = null; } return got && got.length ? got : null; }
  (function () {
    var f = window._actSheet; if (typeof f !== "function" || f.x99) return;
    var w = function (title, sub, rows) {
      if (CAP) { (rows || []).forEach(function (r) { CAP.push(r); }); return; }
      var a = LASTTAP && Date.now() - LASTTAP.at < 700 ? LASTTAP.el : null;
      var item = a && a.closest(".act-row, li, .x96-row, [role=listitem]");
      if (a && item && item.getClientRects().length) {
        openMenu(item, (rows || []).map(function (r) { return { raw: r.ic || "", label: r.label, danger: !!r.danger, go: r.go }; }), { anchor: a, title: title });
        return;
      }
      return f.apply(this, arguments);
    };
    w.x99 = true; window._actSheet = w;
  })();
  var LASTTAP = null;
  D.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("button"); if (b) LASTTAP = { el: b, at: Date.now() }; }, true);

  function openMenu(item, acts, opts) {
    opts = opts || {}; closeMenu(false); if (!acts || !acts.length) return;
    M.back = D.activeElement; M.item = item;
    var r = item.getBoundingClientRect(), vh = innerHeight, vw = innerWidth;
    var dim = D.createElement("div"); dim.className = "x99-dim"; dim.addEventListener("pointerdown", function (e) { e.preventDefault(); closeMenu(true); });
    D.body.appendChild(dim); M.dim = dim;
    // the pressed thing stays lit and lifts a little; everything else dims around it
    var top = Math.max(r.top, 6), bot = Math.min(r.bottom, vh - 6);
    if (bot - top > 20 && !opts.noLift) {
      var lift = D.createElement("div"); lift.className = "x99-lift"; lift.setAttribute("aria-hidden", "true");
      lift.style.left = (r.left - 2) + "px"; lift.style.top = (top - 2) + "px"; lift.style.width = (r.width + 4) + "px"; lift.style.height = (bot - top + 4) + "px";
      var cs = getComputedStyle(item), cr = function (k) { return ((parseFloat(cs[k]) || 0) + 2) + "px"; };
      lift.style.borderRadius = cr("borderTopLeftRadius") + " " + cr("borderTopRightRadius") + " " + cr("borderBottomRightRadius") + " " + cr("borderBottomLeftRadius");
      D.body.appendChild(lift); M.lift = lift;
      item.classList.add("x99-lifted");
    } else { dim.classList.add("x99-dim-plain"); }
    var m = D.createElement("div"); m.className = "x99-menu"; m.setAttribute("role", "menu"); m.setAttribute("aria-label", T(opts.title || "Choices"));
    acts.forEach(function (a) {
      var b = D.createElement("button"); b.type = "button"; b.className = "x99-mi" + (a.danger ? " x99-danger" : ""); b.setAttribute("role", "menuitem"); b.tabIndex = -1;
      var ic = a.ic ? svg(a.ic, 20) : (a.raw && /<svg/.test(a.raw) ? a.raw : svg(a.raw || I.open, 20));
      b.innerHTML = '<span class="x99-mi-ic">' + ic + '</span><span class="x99-mi-t"></span>' + (a.sub ? '<small class="x99-mi-s"></small>' : "");
      b.querySelector(".x99-mi-t").textContent = T(a.label); if (a.sub) b.querySelector(".x99-mi-s").textContent = T(a.sub);
      b.addEventListener("click", function () { closeMenu(false); setTimeout(function () { try { a.go(); } catch (e) {} }, 10); });
      m.appendChild(b);
    });
    D.body.appendChild(m); M.el = m; H.classList.add("x99-menu-open");
    // where it drops: under the thing if there is room, else above, else beside the finger
    var mw = m.offsetWidth, mh = m.offsetHeight, at = opts.anchor ? opts.anchor.getBoundingClientRect() : null, pt = opts.point;
    var y = (at ? at.bottom : bot) + 8;
    if (y + mh > vh - 10) y = (at ? at.top : top) - mh - 8;
    if (y < 10) y = pt ? Math.min(Math.max(10, pt.y - mh / 2), vh - mh - 10) : Math.max(10, (vh - mh) / 2);
    var rtl = H.getAttribute("dir") === "rtl", right = item.matches(".chat-bubble-user") !== rtl;
    var x = at ? (rtl ? at.left : at.right - mw) : (right ? r.right - mw : r.left);
    var big = r.height > vh * 0.4;
    if (pt && !at && big) { y = Math.min(Math.max(10, pt.y + 6), vh - mh - 10); x = (rtl ? pt.x - mw : pt.x); }
    else if (pt && !at && (r.width > vw * 0.7)) x = pt.x - mw / 2;
    x = Math.max(10, Math.min(vw - mw - 10, x));
    m.style.left = Math.round(x) + "px"; m.style.top = Math.round(y) + "px";
    m.style.transformOrigin = (y < r.top ? "bottom " : "top ") + (right ? "right" : "left");
    var first = m.querySelector(".x99-mi"); if (first) { first.tabIndex = 0; first.focus({ preventScroll: true }); }
    m.addEventListener("keydown", function (e) {
      var bs = [].slice.call(m.querySelectorAll(".x99-mi")), i = bs.indexOf(D.activeElement);
      if (e.key === "Escape") { e.preventDefault(); closeMenu(true); }
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); var n = bs[(i + (e.key === "ArrowDown" ? 1 : -1) + bs.length) % bs.length]; n.focus(); }
      else if (e.key === "Home" || e.key === "End") { e.preventDefault(); bs[e.key === "Home" ? 0 : bs.length - 1].focus(); }
      else if (e.key === "Tab") { e.preventDefault(); closeMenu(true); }
    });
  }
  // what can be pressed: messages and answers, your files, and text you read
  var READ = "#docPreviewBody p, #docPreviewBody li, #docPreviewBody h1, #docPreviewBody h2, #docPreviewBody h3, #docPreviewBody td, " +
    ".x90-read p, .x90-read li, .x93-book p, .x93-book li, .x93-book h2, .x93-book h3, #filePreviewBody p, .rs-p, .r70-card p, .nat-out, #natOut, .aid-out p";
  var ITEM = ".chat-bubble, .act-row, " + READ;
  function itemAt(t) {
    if (!t || !t.closest) return null;
    if (t.closest("input, textarea, select, [contenteditable=''], [contenteditable=true], .x99-menu, .x99-mini, #drawer70, header.topbar, .chat-action-bar, .remy-followups")) return null;
    var el = t.closest(ITEM); if (!el) return null;
    if (el.closest(".chat-bubble") && !el.matches(".chat-bubble")) el = el.closest(".chat-bubble");
    if (el.matches(".chat-bubble") && (el.querySelector(".typing-indicator, .ai-spin") || el.classList.contains("pending"))) return null;
    return el;
  }
  // touch: hold still for a moment
  var LP = { t: 0, x: 0, y: 0, el: null, fired: false, off: 0 }, W99 = window;
  function pressOff() { clearTimeout(LP.off); LP.off = setTimeout(function () { if (!M.el) H.classList.remove("x99-press"); }, 450); }
  D.addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1) return; var el = itemAt(e.target); if (!el) return;
    if (el.classList.contains("x99-selectable")) {                   // choosing text: the phone's own handles, and no menu
      clearTimeout(LP.t); LP.t = setTimeout(function () { try { D.dispatchEvent(new (W99.PointerEvent || Event)("pointercancel", { bubbles: true })); } catch (e5) {} }, 440);
      return;
    }
    clearTimeout(LP.off); H.classList.add("x99-press");             // the phone's own text picker doesn't start on this press
    var p = e.touches[0]; LP.x = p.clientX; LP.y = p.clientY; LP.el = el; LP.fired = false;
    clearTimeout(LP.t); LP.t = setTimeout(function () {
      LP.fired = true; try { if (navigator.vibrate && H.getAttribute("data-vibrate") !== "off") navigator.vibrate(8); } catch (e2) {}
      try { getSelection().removeAllRanges(); } catch (e3) {}
      // the answer menu from before (Listen, Helpful, Not helpful, Full screen) has its own long press: it stands down,
      // because its choices are in this menu now
      try { D.dispatchEvent(new (W99.PointerEvent || Event)("pointercancel", { bubbles: true })); } catch (e4) {}
      openMenu(el, actionsFor(el), { point: { x: LP.x, y: LP.y } });
    }, 460);
  }, { passive: true });
  D.addEventListener("touchmove", function (e) { if (!LP.el) return; var p = e.touches[0]; if (Math.abs(p.clientX - LP.x) > 9 || Math.abs(p.clientY - LP.y) > 9) { clearTimeout(LP.t); LP.el = null; } }, { passive: true });
  D.addEventListener("touchend", function (e) { clearTimeout(LP.t); if (LP.fired) { e.preventDefault(); LP.fired = false; } LP.el = null; pressOff(); }, { passive: false });
  D.addEventListener("touchcancel", function () { clearTimeout(LP.t); LP.el = null; pressOff(); }, { passive: true });
  // a right click on a laptop (or a phone's long press that sends one) does the same, and only this menu opens
  W99.addEventListener("contextmenu", function (e) {
    if (LP.fired || M.el) { e.preventDefault(); e.stopPropagation(); return; }
    var el = itemAt(e.target); if (!el) return;
    if (el.classList.contains("x99-selectable")) { e.stopPropagation(); return; }   // text you chose: the phone's own Copy
    e.preventDefault(); e.stopPropagation(); openMenu(el, actionsFor(el), { point: { x: e.clientX, y: e.clientY } });
  }, true);
  // the keyboard way: the menu key or Shift+F10 on something you can press
  D.addEventListener("keydown", function (e) {
    if (!((e.key === "F10" && e.shiftKey) || e.key === "ContextMenu")) return;
    var a = D.activeElement, el = a && (itemAt(a) || (a.closest && a.closest(".act-row")));
    var s = getSelection(); if (!el && s && !s.isCollapsed) el = itemAt(s.anchorNode && (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement));
    if (!el) return; e.preventDefault(); openMenu(el, actionsFor(el), {});
  }, true);
  D.addEventListener("keydown", function (e) { if (e.key === "Escape" && M.el) { e.preventDefault(); closeMenu(true); } }, true);
  addEventListener("resize", function () { closeMenu(false); });
  D.addEventListener("scroll", function (e) { if (M.el && !(M.el.contains(e.target))) closeMenu(false); }, true);
  // what you press can be reached with the keyboard: answers and messages take focus, and say how
  function focusables() {
    D.querySelectorAll(".chat-bubble:not([tabindex]), .act-row:not([tabindex])").forEach(function (b) { b.tabIndex = 0; b.setAttribute("aria-keyshortcuts", "Shift+F10"); });
  }

  // chosen text in a box you're typing in: a small More button under it opens the same menu
  var CH = { el: null, t: 0 };
  function chipHide() { if (CH.el) CH.el.hidden = true; }
  // the chosen words can be seen: on the screen, and nothing (a page, a menu, a panel) drawn over them
  function seen(box, r) {
    if (!box || !r || (!r.width && !r.height)) return false;
    var vv = window.visualViewport, vw = vv ? vv.width + vv.offsetLeft : innerWidth, vh = vv ? vv.height + vv.offsetTop : innerHeight;
    var x = Math.max(1, Math.min(vw - 2, r.left + Math.min(r.width, 40) / 2)), y = Math.max(1, Math.min(vh - 2, r.top + Math.min(r.height, 24) / 2));
    if (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) return false;
    var was = CH.el && !CH.el.hidden; if (was) CH.el.hidden = true;
    var hit = D.elementFromPoint(x, y); if (was) CH.el.hidden = false;
    return !!hit && (hit === box || box.contains(hit));
  }
  function chipShow() {
    var a = D.activeElement;
    var inField = a && (a.tagName === "TEXTAREA" || (a.tagName === "INPUT" && /^(text|search|)$/.test(a.type))) && a.selectionStart !== a.selectionEnd && a.type !== "password";
    var s = getSelection(), ed = null;
    if (!inField && s && !s.isCollapsed && s.rangeCount) { var n = s.anchorNode; n = n && (n.nodeType === 1 ? n : n.parentElement); ed = n && n.closest && n.closest('[contenteditable=""], [contenteditable=true]'); }
    if (!inField && !ed) { chipHide(); return; }
    var text = inField ? a.value.slice(a.selectionStart, a.selectionEnd) : s.toString();
    if (text.replace(/\s+/g, "").length < 2) { chipHide(); return; }
    if (!CH.el) {
      CH.el = D.createElement("button"); CH.el.type = "button"; CH.el.className = "x99-chip"; CH.el.hidden = true;
      CH.el.innerHTML = svg(I.more, 18) + "<span></span>";
      CH.el.addEventListener("mousedown", function (e) { e.preventDefault(); });
      CH.el.addEventListener("click", function () { var sv = CH.save; chipHide(); if (sv) openMenu(CH.el, textActions(sv.text, { plain: sv.plain }), { anchor: CH.el, noLift: true }); });
      D.body.appendChild(CH.el);
    }
    CH.el.lastChild.textContent = T("More");
    var rect, field = inField ? a : null, range = !inField ? s.getRangeAt(0).cloneRange() : null;
    if (field) rect = field.getBoundingClientRect(); else { var rs = range.getClientRects(); rect = rs[rs.length - 1] || range.getBoundingClientRect(); }
    if (!seen(field || ed, rect)) { chipHide(); return; }
    CH.save = { text: text.trim(), plain: function () {
      var nw = window.NW88, out = nw && nw.fixSimple ? nw.fixSimple(text) : null;
      if (!out || !out.changed || out.text.trim() === text.trim()) { toast(T("Nothing to change")); return; }
      if (field) { field.focus(); field.setRangeText(out.text, field.selectionStart, field.selectionEnd, "select"); field.dispatchEvent(new Event("input", { bubbles: true })); }
      else { var ss = getSelection(); ss.removeAllRanges(); ss.addRange(range); if (!D.execCommand("insertText", false, out.text)) { range.deleteContents(); range.insertNode(D.createTextNode(out.text)); } }
      toast(T("Changed. Undo puts it back."));
    } };
    CH.el.hidden = false;
    var w = CH.el.offsetWidth, h = CH.el.offsetHeight, vv = window.visualViewport, vh = vv ? vv.height + vv.offsetTop : innerHeight;
    var top = (field ? Math.min(rect.bottom, vh - h - 12) : rect.bottom) + 10; if (top + h > vh - 8) top = Math.max(8, rect.top - h - 54);
    if (!field) {
      // in a document, the button sits just above the bottom toolbar, so it never covers the line under the chosen text
      var low = vh, hit = D.elementFromPoint(innerWidth / 2, vh - 4);
      for (var x = hit; x && x !== D.body; x = x.parentElement) { var xr = x.getBoundingClientRect(); if (xr.height > 0 && xr.height < 200 && xr.bottom >= vh - 8 && xr.width > innerWidth * 0.6) low = Math.min(low, xr.top); }
      top = low - h - 12; if (rect.bottom > top - 6) top = Math.max(8, rect.top - h - 12);
    }
    var left = Math.max(8, Math.min(innerWidth - w - 8, field ? rect.left + 12 : rect.left + rect.width / 2 - w / 2));
    CH.el.style.top = Math.round(top) + "px"; CH.el.style.left = Math.round(left) + "px";
  }
  D.addEventListener("selectionchange", function () { clearTimeout(CH.t); CH.t = setTimeout(chipShow, 260); });
  D.addEventListener("pointerdown", function (e) { if (CH.el && !CH.el.hidden && e.target !== CH.el && !CH.el.contains(e.target)) { setTimeout(chipShow, 120); setTimeout(chipShow, 450); } }, true);
  D.addEventListener("click", function (e) { if (CH.el && !CH.el.hidden && e.target !== CH.el && !CH.el.contains(e.target)) setTimeout(chipShow, 60); }, true);
  addEventListener("resize", function () { if (CH.el && !CH.el.hidden) { clearTimeout(CH.t); CH.t = setTimeout(chipShow, 200); } });

  /* ================================================================ 7. loading shapes */
  function sk(cls) { return '<span class="x99-sk ' + (cls || "") + '"></span>'; }
  var PAGE = sk("x99-sk-h") + sk() + sk() + sk("x99-sk-m") + sk("x99-sk-box") + sk() + sk() + sk("x99-sk-s");
  function loaders() {
    var fl = $("filePreviewLoading");
    if (fl && !fl.dataset.x99) { fl.dataset.x99 = "1"; var t0 = fl.textContent.trim(); fl.classList.add("x99-skel"); fl.setAttribute("aria-busy", "true"); fl.innerHTML = '<span class="x99-sr">' + esc(t0) + "</span>" + PAGE; }
    D.querySelectorAll("p, div, span, li").forEach(function (el) {
      if (el.children.length || el.dataset.x99sk || el.closest(".chat-bubble, textarea, .x99-sr, .x92-sr")) return;
      var t = (el.textContent || "").trim();
      if (!/^(Loading[^.…]*|Getting the (handout|Research Book) ready|Opening[^.…]*|Making the preview)…$/.test(t)) return;
      el.dataset.x99sk = "1"; el.classList.add("x99-skel"); el.setAttribute("aria-busy", "true");
      el.innerHTML = '<span class="x99-sr">' + esc(t) + "</span>" + (/handout|Book|preview/i.test(t) ? PAGE : sk() + sk() + sk("x99-sk-s"));
    });
  }
  // the app's first screen, drawn in index.html, stays until the app is ready
  function bootDone() { var b = $("bootLoading"); if (b && b.style.display === "none" && !H.classList.contains("x99-booted")) H.classList.add("x99-booted"); }

  /* ================================================================ wiring */
  var pend = false, MO = null;
  // an account that is free for good: the Scholar page says so, and nothing offers to sell it time or points
  function freeGood() {
    var u = null; try { u = typeof currentUser !== "undefined" ? currentUser : null; } catch (e) {} if (!u || !u.free_for_good) { D.documentElement.classList.remove("x99-ffg"); return; }
    if (!D.documentElement.classList.contains("x99-ffg")) D.documentElement.classList.add("x99-ffg");
    var now = D.getElementById("planNow"); if (!now) return;
    var st = now.querySelector(":scope > strong"), want = T("Free for good");
    if (st && st.textContent !== want) st.textContent = want;
    var g = now.querySelector(".a81-gift"); if (g) g.remove();
    var lab = now.querySelector(".sch-meter-row > span"); if (lab && lab.textContent !== T("Today’s points left")) lab.textContent = T("Today’s points left");
    if (!now.querySelector(".x99-ffg-line")) {
      var p = D.createElement("p"); p.className = "x99-ffg-line";
      p.textContent = T("Everything open, no end date. Up to 150 points a day.");
      now.appendChild(p);
    }
  }
  function tick() {
    pend = false;
    try { pages(); shortList(); previews(); loaders(); focusables(); bootDone(); freeGood(); dock(); } finally { if (MO) MO.takeRecords(); }
  }
  function soon() { if (!pend) { pend = true; requestAnimationFrame(tick); } }
  MO = new MutationObserver(soon);
  MO.observe(D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden", "open"] });
  // the previews open by their style: watch just those two
  var PMO = new MutationObserver(soon), watched = {};
  setInterval(function () { ["docPreviewBackdrop", "filePreviewBackdrop", "bootLoading"].forEach(function (id) { var e = $(id); if (e && watched[id] !== e) { watched[id] = e; PMO.observe(e, { attributes: true, attributeFilter: ["style"] }); } }); watchSheets(); }, 700);
  // every other sheet opens by its style too: watched, so it is a whole page from its first frame (before, it showed a
  // frame as the old small sheet below the screen, then faded in as a page)
  // The page is made at once, before the frame is drawn (a watcher's answer comes before drawing; a frame request after it)
  var SMO = new MutationObserver(function () { try { pages(); } catch (e) {} soon(); });
  function watchSheets() { D.querySelectorAll(".modal-backdrop").forEach(function (bd) { if (bd.dataset.x99w) return; bd.dataset.x99w = "1"; SMO.observe(bd, { attributes: true, attributeFilter: ["style"] }); }); }
  watchSheets();
  addEventListener("resize", soon);
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", tick); else tick();
  window.x99 = { openMenu: openMenu, closeMenu: closeMenu, actionsFor: actionsFor, shrink: shrink };
})();

/* 11.3.3: Meetings leaves the lists while it isn't switched on, and each list's count says what it shows */
(function () {
  var D = document;
  function counts() {
    D.querySelectorAll("#screen-tools .x96-tg").forEach(function (g) {
      var n = [].filter.call(g.querySelectorAll(".home-row"), function (r) { return getComputedStyle(r).display !== "none"; }).length;
      var c = [].find.call(g.querySelectorAll("small, span, em"), function (e) { return /^\s*\d+\s/.test(e.textContent) && e.children.length === 0; });
      if (c && n) c.textContent = c.textContent.replace(/\d+/, String(n));
    });
  }
  function go() {
    if (typeof meetConfig !== "function") return;
    meetConfig().then(function (c) { var off = !(c && c.enabled); D.documentElement.classList.toggle("x99-nomeet", off); if (off) { counts(); setTimeout(counts, 1500); } }).catch(function () {});
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", function () { setTimeout(go, 1200); }); else setTimeout(go, 1200);
})();

/* 11.3.3: one page bar everywhere. Your files, Scholar and Convert get the same bar as every other page (Back, the page's
   name, Home); the pages that open over the app (Exam dates, Research words, Focus timer, Look and feel, account pages) get
   their Home button */
(function () {
  var D = document, H = D.documentElement;
  var HOUSE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 10.5 12 3.5l8.5 7"/><path d="M5.5 9v10.5h13V9"/><path d="M10 19.5v-5h4v5"/></svg>';
  var BACK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';
  var SUB = ["activity", "pricing", "convert"];
  function home() { try { switchTab("home"); } catch (e) {} }
  function bar(id) {
    var s = D.getElementById("screen-" + id); if (!s) return;
    var t = s.querySelector(":scope > .page-title"); if (!t) return;
    var b = s.querySelector(":scope > .x99-pt");
    if (!b) {
      b = D.createElement("div"); b.className = "mini-top x99-pt";
      var bk = D.createElement("button"); bk.type = "button"; bk.className = "ai-round mini-x"; bk.setAttribute("aria-label", "Back"); bk.innerHTML = BACK;
      bk.addEventListener("click", function () {
        // 11.6: Back goes to the page it came from (Your account, Guides, Tools...), not always Home: the page's own
        // old Back only ever went Home, so the top bar's trail of pages is used instead
        var pb = s.querySelector(":scope > .page-back"), own = pb && !/switchTab\(['"]home['"]\)/.test(pb.getAttribute("onclick") || "");
        if (own) return pb.click();
        var tb = D.getElementById("x98Back"); if (tb) return tb.click(); home();
      });
      var h = D.createElement("h1"); h.className = "mini-title";
      var g = D.createElement("span"); g.className = "mini-gap";
      var hm = D.createElement("button"); hm.type = "button"; hm.className = "x98-home"; hm.setAttribute("aria-label", "Home"); hm.innerHTML = HOUSE; hm.addEventListener("click", home);
      b.appendChild(bk); b.appendChild(h); b.appendChild(g); b.appendChild(hm);
      s.insertBefore(b, s.firstChild); s.classList.add("mini", "x99-haspt");
    }
    var txt = (t.cloneNode(true)); txt.querySelectorAll(".page-chip, .sr-only").forEach(function (e) { e.remove(); });
    var w = txt.textContent.trim(); var h1 = b.querySelector(".mini-title"); if (h1.textContent !== w) h1.textContent = w;
  }
  function sheets() {
    D.querySelectorAll("dialog.x99-page .x88-sheet-head, dialog.x96-full .x88-sheet-head, .modal-sheet.x96-full > .modal-head, .modal-sheet.x99-page > .modal-head").forEach(function (hd) {
      if (hd.querySelector(".x99-home, .x98-home")) return;
      var hm = D.createElement("button"); hm.type = "button"; hm.className = "x99-home"; hm.setAttribute("aria-label", "Home"); hm.innerHTML = HOUSE;
      hm.addEventListener("click", function () { var c = hd.querySelector(".x88-close, .modal-close, .x96-back"); if (c) c.click(); var d = hd.closest("dialog"); if (d && d.open) { try { d.close(); } catch (e) {} } var b = hd.closest(".modal-backdrop"); if (b && getComputedStyle(b).display !== "none") { try { b.click(); } catch (e) {} } home(); });
      hd.appendChild(hm);
    });
  }
  /* "Your original file isn't changed" goes: a note nobody needs under Open a Word file, Open a PowerPoint and on the PDF editor */
  var ORIG = /\s*Your original file isn[\u2019']t changed\.?/;
  function notes() {
    D.querySelectorAll("#weRow-open small, #slRow-pptx small, #screen-pdf-editor > .page-sub").forEach(function (e) {
      [].forEach.call(e.childNodes, function (n) { if (n.nodeType === 3 && ORIG.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(ORIG, ""); });
      if (e.matches(".page-sub") && !e.textContent.trim()) e.hidden = true;
    });
  }
  window.x99SheetHome = sheets;
  // the page bar takes over the moment a page opens: switching pages sets the mark at once, not at the next tick
  function wrapTab() {
    if (typeof window.switchTab !== "function" || window.switchTab.x99s) return;
    var s0 = window.switchTab;
    window.switchTab = function (id) { var r = s0.apply(this, arguments); SUB.forEach(bar); var on = SUB.indexOf(id) >= 0; if (H.classList.contains("x99-sub") !== on) H.classList.toggle("x99-sub", on); return r; };
    window.switchTab.x99s = true;
  }
  wrapTab(); setTimeout(wrapTab, 1500);
  function tick() {
    SUB.forEach(bar); sheets(); notes();
    var a = D.querySelector(".screen.active"); var on = !!(a && a.classList.contains("x99-haspt"));
    if (H.classList.contains("x99-sub") !== on) H.classList.toggle("x99-sub", on);
  }
  setInterval(tick, 600);
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", tick); else tick();
})();

/* 11.4: where the app bar ends, so a laptop preview starts under it; and Your files shows loading shapes until its list is read */
(function () {
  var D = document, H = D.documentElement;
  function top() { var t = D.querySelector("header.topbar"); if (!t) return; var r = t.getBoundingClientRect(); var v = (getComputedStyle(t).display === "none" ? 0 : Math.round(r.bottom + 8)) + "px"; if (H.style.getPropertyValue("--x99-pvtop") !== v) H.style.setProperty("--x99-pvtop", v); }
  setInterval(top, 700); addEventListener("resize", top);
  // day letters (Exam dates' example, Today's study) in the app's language, Monday first
  var DL = {}, DLlang = "";
  function days() {
    var lang = H.lang || "en";
    if (!DL[lang]) { try { var f = new Intl.DateTimeFormat(lang, { weekday: "narrow" }); DL[lang] = [1, 2, 3, 4, 5, 6, 7].map(function (d) { return f.format(new Date(2024, 0, d)); }); } catch (e) { return; } }
    var L = DL[lang];
    var boxes = []; D.querySelectorAll("#todayWeek .td-day, .x96-days > i").forEach(function (d) { if (boxes.indexOf(d.parentNode) < 0) boxes.push(d.parentNode); });
    boxes.forEach(function (box) {
      [].filter.call(box.children, function (c) { return c.matches(".td-day, .x96-days > i"); }).forEach(function (c, i) { if (i > 6) return; var t = c.lastChild; if (t && t.nodeType === 3) { if (t.nodeValue !== L[i]) t.nodeValue = L[i]; } else if (!c.children.length && c.textContent !== L[i]) c.textContent = L[i]; });
    });
  }
  setInterval(days, 800); D.addEventListener("click", function () { setTimeout(days, 0); setTimeout(days, 90); }, true);
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", days); else days();
  var SK = '<div class="x99-skel x99-listload" aria-busy="true"><span class="x99-sk"></span><span class="x99-sk"></span><span class="x99-sk x99-sk-s"></span><span class="x99-sk"></span><span class="x99-sk x99-sk-m"></span></div>';
  function wrap() {
    if (typeof window.actRender !== "function" || window.actRender.x99) return;
    var a0 = window.actRender;
    window.actRender = function () { var e = D.getElementById("activityList"); if (e && !e.querySelector(".act-row")) e.innerHTML = SK; return a0.apply(this, arguments); };
    window.actRender.x99 = true;
  }
  wrap(); setTimeout(wrap, 1500); setTimeout(wrap, 4000);
})();


/* 11.4: Your tools on Home names its icons too, so they take the same line icons as every list */
(function () {
  var D = document;
  /* Tools names each row's icon by the tool it opens, so it matches the side list, Home, New and Ramz's panel */
  var TOOLS = [["tool-projects", "board"], ["'convert'", "convert"], ["openPdfToolsPage", "pdf"], ["openScan", "scan"], ["openActivityPage", "files"], ["openWrite", "word"], ["openSlides", "slides"],
    ["tool-natural", "clearer"], ["tool-aid", "shield"], ["openMeetings", "meet"], ["tool-handout", "paper"], ["rpOpen", "path"], ["v75Open", "survey"], ["ivOpen", "interviews"], ["azOpen", "analyse"],
    ["ssOpen", "sample"], ["tool-words", "book"], ["openExamDates", "exam"], ["openMusic", "focus"],
    ["x89PjRow", "board"], ["x88NwRow", "clearer"], ["x97AidRow", "shield"], ["x90HoRow", "paper"], ["x88RwRow", "book"]];
  // every other list picks its icon from what the row does, never from its words, so it is the same in every language
  var ACT = [["openAutoResearch", "autowrite"], ["openManualResearch", "manualwrite"], ["resOpen", "results"], ["proofOpen", "grammar"], ["ccOpen", "footnotes"], ["cwOpen", "tidy"],
    ["setAIMode('quiz')", "quiz"], ["openQuizzes", "quizzes"], ["studyMistakes", "mistakes"], ["rzChats", "chats"], ["k57Research", "research"], ["openLibrary", "library"],
    ["newGo('file')", "askfile"], ["newGo('word')", "word"], ["newGo('slides')", "slides"], ["newGo('scan')", "scan"], ["newGo('auto')", "autowrite"], ["newGo('manual')", "manualwrite"]];
  function acts() { D.querySelectorAll("#rzPanel [onclick], #newPop [onclick], .home-row[onclick]:not(.x96-tl)").forEach(function (r) { var oc = r.getAttribute("onclick") || "", k = null; ACT.some(function (p) { if (oc.indexOf(p[0]) >= 0) { k = p[1]; return true; } }); if (!k) return; var g = r.querySelector(".hr-ic, .ic59, .x99-ic, [data-ic]"); if (!g || g.closest(".x89-tile")) return; if (g.getAttribute("data-ic") !== k) { g.setAttribute("data-ic", k); g.classList.add("x99-ic"); var u = g.querySelector("use"); if (u) u.setAttribute("href", "#ic59-" + k); } }); }
  function tools() { D.querySelectorAll("#screen-tools .x96-tl").forEach(function (r) { var g = r.querySelector(".x96-tgi") || r.querySelector(".hr-ic"); if (!g) return; var sig = (r.getAttribute("onclick") || "") + " " + r.className + " " + r.id; var k = null; TOOLS.some(function (p) { if (sig.indexOf(p[0]) >= 0) { k = p[1]; return true; } }); if (k && g.getAttribute("data-ic") !== k) { g.setAttribute("data-ic", k); g.classList.add("x99-ic"); var u = g.querySelector("use"); if (u) u.setAttribute("href", "#ic59-" + k); } }); }
  // each Tools group keeps its coloured dot in every language (a translation can rewrite the heading without it)
  var DOT = { toolsFilesH: "rgb(210, 148, 51)", toolsWriteH: "rgb(18, 137, 106)", toolsResearchH: "rgb(47, 86, 201)", toolsPlanH: "rgb(138, 70, 163)" };
  function dots() { Object.keys(DOT).forEach(function (id) { var h = D.getElementById(id); if (!h || (h.firstElementChild && h.firstElementChild.tagName === "I")) return; var i = D.createElement("i"); i.setAttribute("aria-hidden", "true"); i.style.cssText = "width: 10px; height: 10px; border-radius: 3px; background: " + DOT[id] + ";"; h.insertBefore(i, h.firstChild); }); }
  function tag() { tools(); acts(); dots(); D.querySelectorAll(".x96-tic:not([data-ic]) use, .x96-tic[data-ic] use").forEach(function (u) { var h = u.getAttribute("href") || u.getAttribute("xlink:href") || ""; var m = h.match(/#ic59-([\w-]+)/); var t = u.closest(".x96-tic"); if (m && t && t.getAttribute("data-ic") !== m[1]) { t.setAttribute("data-ic", m[1]); t.classList.add("x99-ic"); } }); }
  var k = 0, MO = new MutationObserver(function () { clearTimeout(k); k = setTimeout(tag, 80); });
  // the panel and the New menu show their own icons the moment they open, with no flash of a stand-in
  function hook(name) { var f = window[name]; if (typeof f !== "function" || f.x99t) return; window[name] = function () { var r = f.apply(this, arguments); try { tag(); } catch (e) {} setTimeout(tag, 30); setTimeout(tag, 250); return r; }; window[name].x99t = 1; }
  function go() { tag(); MO.observe(D.body, { childList: true, subtree: true }); setInterval(tag, 1500); ["rzPanel", "switchTab"].forEach(hook); setTimeout(function () { ["rzPanel", "switchTab"].forEach(hook); }, 2000); D.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("#tabNew, #aiPanelBtn")) { setTimeout(tag, 0); setTimeout(tag, 60); } }, true); }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", go); else go();
})();

/* 11.5: the Humanizer's Before and after reads by whole sentences: an old sentence struck through, then the new one, never words run together */
(function () {
  var D = document;
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function sents(t) { return t.match(/[^.!?]+(?:[.!?]+["'’”)\]]*)?\s*/g) || []; }
  function rebuild() {
    var box = D.querySelector("#nwDiff .x88-text"); if (!box || box.dataset.x99s === box.innerHTML.length + "") return;
    if (!box.querySelector("del, ins")) return;
    var before = "", after = "";
    box.childNodes.forEach(function (n) { var t = n.textContent; if (n.nodeName === "DEL") before += t; else if (n.nodeName === "INS") after += t; else { before += t; after += t; } });
    var A = sents(before), B = sents(after), n = A.length, m = B.length, L = [], i, j;
    for (i = 0; i <= n; i++) { L.push([]); for (j = 0; j <= m; j++) L[i].push(0); }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) L[i][j] = A[i].trim() === B[j].trim() ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var out = [], da = "", ia = "";
    function flush() { if (da || ia) out.push('<span class="x99-chg">' + (da ? "<del>" + esc(da.trim()) + "</del> " : "") + (ia ? "<ins>" + esc(ia.trim()) + "</ins>" : "") + "</span> "); da = ia = ""; }
    i = 0; j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && A[i].trim() === B[j].trim()) { flush(); out.push(esc(B[j])); i++; j++; }
      else if (j < m && (i >= n || L[i][j + 1] >= L[i + 1][j])) { ia += B[j]; j++; }
      else { da += A[i]; i++; }
    }
    flush();
    box.innerHTML = out.join("");
    box.dataset.x99s = box.innerHTML.length + "";
  }
  var MO = new MutationObserver(function () { rebuild(); });
  function go() { var d = D.getElementById("nwDiff"); if (d && !d.dataset.x99o) { d.dataset.x99o = "1"; MO.observe(d, { childList: true, subtree: true }); rebuild(); } }
  setInterval(go, 1000); go();
})();

/* 11.5: the Humanizer's short message after a rewrite, in plain words and in the app's language */
(function () {
  var W = { en: ["1 fewer thing to fix", "{n} fewer things to fix"], es: ["1 cosa menos que corregir", "{n} cosas menos que corregir"], fr: ["1 chose de moins à corriger", "{n} choses de moins à corriger"],
    pt: ["1 coisa a menos para corrigir", "{n} coisas a menos para corrigir"], ar: ["شيء واحد أقل لإصلاحه", "{n} أشياء أقل لإصلاحها"], zh: ["需要修改的地方少了 1 处", "需要修改的地方少了 {n} 处"], hi: ["ठीक करने को 1 चीज़ कम", "ठीक करने को {n} चीज़ें कम"] };
  function wrap() {
    var f = window.showToast; if (typeof f !== "function" || f.x99f) return;
    window.showToast = function (m) {
      var k = typeof m === "string" && m.match(/^(\d+) things? fewer to look at now$/);
      if (k) { var l = (document.documentElement.lang || "en").slice(0, 2), w = W[l] || W.en, n = +k[1]; m = (n === 1 ? w[0] : w[1]).replace("{n}", n); arguments[0] = m; }
      return f.apply(this, arguments);
    };
    window.showToast.x99f = 1;
  }
  wrap(); setTimeout(wrap, 1500); setTimeout(wrap, 4000);
})();

/* 11.5: Write. Before a download, guide text still in [brackets] is pointed out, so it never goes into the file by mistake;
   and a new document is named after its title line rather than "Essay" or "Untitled document" */
(function () {
  var D = document, NAMES = ["Untitled document", "Document", "Essay", "Report", "Letter", "CV", "Minutes", "Research proposal", "Assignment", "Lab report"];
  function T(s) { try { return (window.x95T || window.T95 || function (x) { return x; })(s); } catch (e) { return s; } }
  function left() { var d = D.getElementById("weDoc"); return d ? [].filter.call(d.querySelectorAll("p[data-ph]"), function (p) { return p.textContent.trim() === String(p.dataset.ph).trim(); }) : []; }
  function name() {
    try {
      if (typeof we === "undefined" || !we || we.file) return;
      var d = D.getElementById("weDoc"), tp = d && d.querySelector('p[data-style="Title"]'), t = tp && tp.textContent.trim();
      if (!t || (tp.dataset.ph && t === String(tp.dataset.ph).trim()) || NAMES.indexOf(we.name) < 0) return;
      t = t.replace(/[\\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80).trim();
      if (t) we.name = t;
    } catch (e) {}
  }
  function close() { var b = D.getElementById("x99Ask"); if (b) b.remove(); }
  function ask(go, ps) {
    close();
    var b = D.createElement("div"); b.id = "x99Ask"; b.className = "x99-ask-bg"; b.setAttribute("role", "alertdialog"); b.setAttribute("aria-modal", "true"); b.setAttribute("aria-labelledby", "x99AskH");
    b.innerHTML = '<div class="x99-ask"><h2 id="x99AskH"></h2><p></p><div class="x99-ask-acts"><button type="button" class="btn btn-primary btn-block" data-a="out"></button><button type="button" class="btn btn-secondary btn-block" data-a="fill"></button></div></div>';
    b.querySelector("h2").textContent = "Guide text still inside";
    b.querySelector("p").textContent = "Parts in [brackets] would go into your file.";
    b.querySelector('[data-a="out"]').textContent = "Leave them out and download";
    b.querySelector('[data-a="fill"]').textContent = "Fill them in first";
    b.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("[data-a]"); if (!a && e.target !== b) return; close();
      if (a && a.dataset.a === "out") { ps.forEach(function (p) { p.remove(); }); go(); return; }
      var p = ps[0]; if (p) { try { p.scrollIntoView({ block: "center" }); var r = D.createRange(); r.selectNodeContents(p); var s = getSelection(); s.removeAllRanges(); s.addRange(r); } catch (er) {} }
    });
    D.body.appendChild(b); try { b.querySelector('[data-a="out"]').focus(); } catch (e) {}
  }
  function wrap() {
    var o = window.weSave; if (typeof o !== "function" || o.x99w) return;
    window.weSave = function () { var self = this, args = arguments; name(); var ps = left(); if (!ps.length) return o.apply(self, args); ask(function () { o.apply(self, args); }, ps); };
    window.weSave.x99w = 1;
  }
  setInterval(wrap, 800); wrap();
  D.addEventListener("keydown", function (e) { if (e.key === "Escape" && D.getElementById("x99Ask")) close(); });
})();

/* 11.5: Slide Studio. A new deck is named after its title slide, not "Presentation", before it is downloaded */
(function () {
  var D = document;
  function name() {
    var n = D.getElementById("studioName"), t = D.getElementById("sp_ts_main"); if (!n || !t) return;
    var v = (t.value || "").trim(); if (!v || !/^(Presentation|Untitled( deck| presentation)?)(\.pptx)?$/i.test((n.value || "").trim())) return;
    v = v.replace(/[\\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80).trim(); if (!v) return;
    n.value = v + ".pptx"; n.dispatchEvent(new Event("input", { bubbles: true })); n.dispatchEvent(new Event("change", { bubbles: true }));
  }
  D.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("#studioExportDownload, #studioExportPpt, #studioExportPdf, #studioExportPreview")) name(); }, true);
})();


/* 11.5: a document's or deck's whole name shows in its top bar on a phone, on two lines if it needs them; tap it to rename.
   A new document or deck takes its title as its name as soon as you type one. */
(function () {
  var D = document, DEF = /^(Untitled( document| deck| presentation)?|Document|Essay|Report|Letter|CV|Minutes|Research proposal|Assignment|Lab report|Presentation)(\.(docx|pptx))?$/i;
  function clean(v) { return (v || "").replace(/[\\\/:*?"<>|\[\]]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80).trim(); }
  function wrap(inp, cls) {
    if (!inp || inp.dataset.x99nm) return; inp.dataset.x99nm = "1";
    var sp = D.createElement("button"); sp.type = "button"; sp.className = "x99-nm " + cls; sp.setAttribute("aria-label", "Rename: " + inp.value);
    inp.parentNode.insertBefore(sp, inp); inp.classList.add("x99-nmin");
    sp.addEventListener("click", function () { sp.hidden = true; inp.classList.add("x99-nmedit"); inp.focus(); try { inp.select(); } catch (e) {} });
    inp.addEventListener("blur", function () { inp.classList.remove("x99-nmedit"); sp.hidden = false; sync(); });
  }
  function title(kind) {
    // a file that was opened keeps its own name: only a new document or deck is named after its title
    try { if (kind === "we" && typeof we !== "undefined" && we && we.file && !we.isNew) return ""; if (kind === "st" && typeof studio !== "undefined" && studio && studio.deck && studio.deck.original) return ""; } catch (e) {}
    if (kind === "we") { var t = D.querySelector("#weDoc p"); if (!t) return ""; if (t.hasAttribute("data-ph") && t.textContent.trim() === (t.getAttribute("data-ph") || "").trim()) return ""; var v = t.textContent.trim(); return /^\[.*\]$/.test(v) ? "" : v; }
    var m = D.getElementById("sp_ts_main"); return m ? m.value.trim() : "";
  }
  function one(id, kind, ext) {
    var inp = D.getElementById(id); if (!inp || !inp.getClientRects().length && !inp.classList.contains("x99-nmin")) return;
    wrap(inp, "x99-nm-" + kind);
    if (D.activeElement !== inp) {
      var cur = (inp.value || "").trim(), t = clean(title(kind));
      if (t && (DEF.test(cur) || (inp.dataset.x99auto && cur === inp.dataset.x99auto)) && cur !== t && cur !== t + ext) {
        inp.value = ext && /\.\w+$/.test(cur) ? t + ext : t; inp.dataset.x99auto = inp.value;
        if (kind === "we" && typeof window.weRename === "function") { try { window.weRename(inp.value); } catch (e) {} }
        else { inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true })); }
      }
      var sp = inp.previousElementSibling; if (sp && sp.classList.contains("x99-nm")) { sp.textContent = (inp.value || inp.placeholder || "").replace(/\.(docx|pptx)$/i, ""); sp.setAttribute("aria-label", "Rename: " + sp.textContent); }
    }
  }
  function sync() { one("weName", "we", ""); one("studioName", "st", ".pptx"); }
  setInterval(sync, 700); D.addEventListener("input", function () { setTimeout(sync, 50); }, true);
})();

/* 11.5: an Undo pop-up goes away by itself after a few seconds, and at once when you start typing, so it never covers a field */
(function () {
  var D = document, since = 0;
  function sb() { return D.querySelector(".snackbar.show"); }
  setInterval(function () { var s = sb(); if (!s) { since = 0; return; } if (!since) since = Date.now(); else if (Date.now() - since > 5000) { s.classList.remove("show"); since = 0; } }, 400);
  D.addEventListener("focusin", function (e) { var t = e.target; if (t && (t.tagName === "TEXTAREA" || t.tagName === "INPUT" || t.isContentEditable)) { var s = sb(); if (s) s.classList.remove("show"); } }, true);
})();


/* 11.5: Write's word count leaves out the guide text in [brackets] that a template starts with */
(function () {
  var D = document, busy = false;
  function fix() {
    var sv = D.getElementById("weSaved"), doc = D.getElementById("weDoc"); if (!sv || !doc || busy) return;
    var m = sv.textContent.match(/^(.*?)(\d[\d,]*)( words?)$/); if (!m) return;
    var n = 0; doc.querySelectorAll("p, li, h1, h2, h3, h4, td, th").forEach(function (el) {
      if (el.querySelector("p, li, td")) return;
      var t = (el.textContent || "").trim(); if (!t) return;
      if (el.hasAttribute("data-ph") && t === (el.getAttribute("data-ph") || "").trim()) return;
      n += (t.match(/\S+/g) || []).length;
    });
    var txt = m[1] + n + (n === 1 ? " word" : " words"); if (txt === sv.textContent) return;
    busy = true; sv.textContent = txt; busy = false;
  }
  var mo = new MutationObserver(function () { if (!busy) fix(); });
  setInterval(function () { var sv = D.getElementById("weSaved"); if (sv && !sv.dataset.x99wc) { sv.dataset.x99wc = "1"; mo.observe(sv, { childList: true, characterData: true, subtree: true }); fix(); } }, 800);
})();

/* 11.5: on Slide Studio's Design page, a group whose every design is already under "Picked for you" is left out, so no design shows twice in a row */
(function () {
  var D = document;
  setInterval(function () {
    var b = D.getElementById("studioSettingsBody"); if (!b || !b.getClientRects().length) return;
    var pk = b.querySelector(".tpl-picks"); if (!pk) return;
    var have = {}; pk.querySelectorAll(".tpl-pcard").forEach(function (c) { have[c.getAttribute("onclick")] = 1; });
    b.querySelectorAll(".tpl-rail:not(.tpl-picks)").forEach(function (r) {
      var cs = r.querySelectorAll(".tpl-pcard"), dup = cs.length > 0;
      cs.forEach(function (c) { if (!have[c.getAttribute("onclick")]) dup = false; });
      var h = r.previousElementSibling, lab = h && h.classList.contains("tpl-row-h") ? h : null;
      r.classList.toggle("x99-dup", dup); if (lab) lab.classList.toggle("x99-dup", dup);
    });
  }, 500);
})();

/* 11.5: a merged PDF is named in words: "Week 1 and Week 2.pdf", or "Week 1 and 3 more.pdf" */
(function () {
  var tries = 0, t = setInterval(function () {
    if (++tries > 120) clearInterval(t);
    if (typeof window._ptDone !== "function" || window._ptDone.x99) return; clearInterval(t);
    var orig = window._ptDone;
    window._ptDone = function (blob, name, label) {
      try {
        if (/ \+ \d+ more\.pdf$/.test(name || "") && typeof PDT !== "undefined" && PDT.files && PDT.files.length > 1) {
          var b = function (f) { return String(f.name || "document").replace(/\.pdf$/i, ""); };
          name = (PDT.files.length === 2 ? b(PDT.files[0]) + " and " + b(PDT.files[1]) : b(PDT.files[0]) + " and " + (PDT.files.length - 1) + " more").slice(0, 80).trim() + ".pdf";
        }
      } catch (e) {}
      return orig.call(this, blob, name, label);
    };
    window._ptDone.x99 = 1;
  }, 500);
})();

/* 11.5: Slide Studio shows a newly added picture whole ("Show all of it"), so a chart or diagram is never cut at
   its edges; "Fill the space" is still one tap away. Pictures already in a deck stay as they were. */
(function () {
  var seen = null, deckRef = null;
  setInterval(function () {
    var st; try { st = typeof studio !== "undefined" ? studio : null; } catch (e) { st = null; }
    if (!st || !st.deck || !st.deck.slides) { seen = null; deckRef = null; return; }
    if (deckRef !== st.deck) { deckRef = st.deck; seen = {}; st.deck.slides.forEach(function (s) { if (s.media && s.media.type === "image") seen[s.media.ref] = 1; }); return; }
    var changed = false;
    st.deck.slides.forEach(function (s) {
      var m = s.media; if (!m || m.type !== "image" || !m.ref || seen[m.ref]) return;
      seen[m.ref] = 1; if (!m.fit) { m.fit = "whole"; changed = true; }
    });
    if (changed) { try { studioRenderAll(); } catch (e) {} try { _studioSaveDraftSoon(); } catch (e) {} }
  }, 400);
})();

/* 11.5: buttons side by side are the same height: the gap a second button gets when buttons are stacked is
   left out when it sits in a row beside another (it made "Save it again" shorter than "Done") */
(function () {
  var D = document;
  function rows() {
    D.querySelectorAll(".btn-secondary:not(.x99-inrow), .btn-primary:not(.x99-inrow)").forEach(function (b) {
      if (!b.getClientRects().length) return;
      var p = b.parentElement; if (!p) return;
      var r = b.getBoundingClientRect();
      var side = [].some.call(p.children, function (o) {
        if (o === b || !(o.classList.contains("btn") || /^(INPUT|SELECT|TEXTAREA)$/.test(o.tagName)) || !o.getClientRects().length) return false;
        var q = o.getBoundingClientRect(); if (o.type === "file" || o.type === "hidden" || q.width < 8 || q.height < 8) return false;
        return (q.right <= r.left + 2 || q.left >= r.right - 2) && q.bottom > r.top && q.top < r.bottom + 12;
      });
      if (side) b.classList.add("x99-inrow");
      var fld = side && [].filter.call(p.children, function (o) { return /^(INPUT|SELECT)$/.test(o.tagName) && o.type !== "file" && o.type !== "hidden" && o.getClientRects().length && o.getBoundingClientRect().height >= 8; })[0];
      if (fld) {
        b.classList.add("x99-inrow-f");
        var fr = fld.getBoundingClientRect(), mt = fr.top - p.getBoundingClientRect().top - (parseFloat(getComputedStyle(p).paddingTop) || 0) - (parseFloat(getComputedStyle(p).borderTopWidth) || 0);
        b.style.height = Math.round(fr.height) + "px"; b.style.alignSelf = "flex-start"; b.style.setProperty("margin-top", Math.max(0, Math.round(mt)) + "px", "important");
      }
    });
  }
  function undo() {
    D.querySelectorAll(".x99-inrow-f").forEach(function (b) {
      var p = b.parentElement; var ok = p && [].some.call(p.children, function (o) { return /^(INPUT|SELECT)$/.test(o.tagName) && o.type !== "file" && o.type !== "hidden" && o.getClientRects().length && o.getBoundingClientRect().height >= 8; });
      if (!ok) { b.classList.remove("x99-inrow-f", "x99-inrow"); b.style.height = ""; b.style.alignSelf = ""; b.style.removeProperty("margin-top"); }
    });
  }
  setInterval(function () { undo(); rows(); }, 600); D.addEventListener("click", function () { setTimeout(rows, 80); setTimeout(rows, 400); }, true);
})();

/* 11.5: a project's Files and Notes open by themselves when they hold something, so nothing you added looks lost */
(function () {
  var D = document;
  setInterval(function () {
    var pg = D.getElementById("pjPage"); if (!pg || !pg.getClientRects().length) return;
    pg.querySelectorAll("details.x89-sec:not([data-x99o])").forEach(function (d) {
      var h = (d.querySelector("summary") || {}).textContent || ""; if (!/^(Files|Notes)$/.test(h.trim())) { d.dataset.x99o = "1"; return; }
      var has = false, ta = d.querySelector("textarea");
      if (ta) has = !!ta.value.trim();
      else { var t = d.textContent.replace(h, "").replace(/Add files/g, "").trim(); has = t.length > 0; }
      d.dataset.x99o = "1"; if (has) d.open = true;
    });
  }, 500);
})();

/* 11.5: research writing's step counter agrees with itself. The words, the percentage and the bars all count the
   same questions, and the total never drops part way: questions that a kind of writing doesn't need are passed over
   but still counted, so "Step 4 of 8" goes on to "Step 5 of 8", never to "Step 5 of 6". */
(function () {
  var D = document;
  function plan() {
    var B; try { B = BRIEF50; } catch (e) { return null; }
    if (!B || !B.cur) return null; try { if (typeof _b75On === "function" && !_b75On()) return null; } catch (e) { return null; }
    var c = B.cur, k = B.kind, l = c.w75 ? ["who75"] : [];
    if (k === "question") return l.concat(["topic", "years75"]);
    var pr = false; try { pr = typeof _p54Is === "function" && _p54Is(c); } catch (e) {}
    return l.concat(["topic"], k === "auto" ? ["where75", "kind75", "length75", "format75"] : ["where75", "kind75", "format75"], pr ? ["study", "plan"] : []);
  }
  function fix() {
    var pg = D.getElementById("b50Page"); if (!pg || !pg.getClientRects().length) return;
    var list = plan(); if (!list) return;
    var st; try { st = BRIEF50.step; } catch (e) { return; }
    if (st === "kept") return;
    var n = list.length, i = st === "confirm" ? n : list.indexOf(st === "help" ? "topic" : st);
    if (i < 0) return;
    var cnt = pg.querySelector(".b75-count");
    if (cnt && st !== "confirm") { var sN = "Step {n} of {t}", sP = "{p}% done";
      try { if (window.x95 && window.x95.t) { sN = window.x95.t(sN) || sN; sP = window.x95.t(sP) || sP; } } catch (e) {}
      var want = sN.replace("{n}", i + 1).replace("{t}", n) + " · " + sP.replace("{p}", Math.round(100 * i / n)); if (cnt.textContent !== want) cnt.textContent = want; }
    var dots = D.getElementById("b50Dots");
    if (dots) {
      var html = ""; for (var j = 0; j < n; j++) html += '<i class="' + (j < i ? "done" : j === i ? "now" : "") + '"></i>';
      if (dots.innerHTML !== html) dots.innerHTML = html;
    }
  }
  setInterval(fix, 250); D.addEventListener("click", function () { setTimeout(fix, 30); setTimeout(fix, 200); }, true);
})();

/* 11.5: research writing's red message goes as soon as you type or choose something */
(function () {
  var D = document;
  function clear(e) { var b = D.getElementById("b50Err"); if (!b || b.hidden) return; var pg = D.getElementById("b50Page"); if (pg && e.target && pg.contains(e.target)) { b.hidden = true; b.textContent = ""; } }
  D.addEventListener("input", clear, true); D.addEventListener("change", clear, true);
})();

/* 11.5: explaining lines go (the Dec 22 rule); Make smaller keeps only its privacy line */
(function () {
  var D = document, SH = "The PDF is sent to Academic-Home to do this, and isn’t kept there.";
  setInterval(function () {
    var h = D.querySelector("#shrinkBackdrop p.hint");
    if (h && !h.dataset.x99s && /made smaller|writing stays sharp/.test(h.textContent)) { h.dataset.x99s = "1"; var tx = SH; try { if (window.x95 && window.x95.t) tx = window.x95.t(SH) || SH; } catch (e) {} h.textContent = tx; }
  }, 500);
})();

/* 11.5: research writing's check page says where the study is once: "One university in a large city", not
   "One university in a large city (the world → One university in a large city)" */
(function () {
  var D = document;
  setInterval(function () {
    var pg = D.getElementById("b50Page"); if (!pg || !pg.getClientRects().length) return;
    pg.querySelectorAll("dd, strong, span, p, div").forEach(function (el) {
      if (el.children.length || el.dataset.x99w) return;
      var t = el.textContent, m = t.match(/^([\s\S]+?)\s*\(([^()→]+?)\s*→\s*([\s\S]+?)\)$/);
      if (m && m[3].trim() === m[1].trim()) { el.dataset.x99w = "1"; el.textContent = m[1].trim(); }
    });
  }, 400);
})();

/* 11.5: a source whose authors came as one line of text no longer breaks its reference (Projects, Sources) */
(function () {
  function fixA(p) {
    if (!p || typeof p !== "object" || p.authors == null || Array.isArray(p.authors)) return p;
    var q = Object.assign({}, p), a = p.authors;
    q.authors = typeof a === "string" ? a.split(/\s*(?:;|\band\b|&)\s*/).map(function (s) { return s.trim(); }).filter(Boolean) : [];
    return q;
  }
  var t = setInterval(function () {
    var A = window.AH89; if (!A || A.x99a) return; A.x99a = 1; clearInterval(t);
    ["harvard", "harvardCite", "apaCite"].forEach(function (k) { var f = A[k]; if (typeof f === "function") A[k] = function (p) { return f.apply(this, [fixA(p)].concat([].slice.call(arguments, 1))); }; });
  }, 300);
})();

/* 11.5: research writing's explaining lines go ("Asked once, so Ramz writes at the right level.", "Only you know this…") */
(function () {
  setInterval(function () {
    document.querySelectorAll("#b50Page .b75-hint:not(.x99-why):not(.x99-keep)").forEach(function (h) {
      var t = (h.dataset.x99t = h.dataset.x99t || h.textContent);
      h.classList.add(/^(Asked once|Only you know this)/.test(t) ? "x99-why" : "x99-keep");
    });
  }, 300);
})();

/* 11.5: the Research Book opens reliably on a phone.
   - While it loads, the page shows the app's grey loading shapes (the old "Opening…" line was hidden by the rule that
     hides explaining lines, so a slow or failed load showed an empty page). A failed load says so plainly, with Retry.
   - "Print or save as PDF" no longer writes the book into a new window (that stayed on "Getting the Research Book
     ready…" in the installed iPhone app). It downloads the finished PDF in the app, shows how far it has got, then
     saves or shares it (Save to Files, Print, or another app). */
(function () {
  var D = document;
  function tr(s) { try { return (window.x95 && window.x95.t && window.x95.t(s)) || s; } catch (e) { return s; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var SKEL = '<div class="x99-bk-skel" aria-busy="true" aria-label="' + esc(tr("Loading")) + '"><i class="c"></i><i class="l"></i><i class="r"></i><i class="r"></i><i class="r"></i><i class="r"></i><i class="r"></i></div>';
  // the book page: loading shapes, and a visible message with Retry when it can't load
  setInterval(function () {
    var pg = D.getElementById("hoPage"); if (!pg) return;
    var only = pg.children.length === 1 ? pg.firstElementChild : null;
    if (!only || !only.classList.contains("x88-lead")) return;
    var t = only.dataset.x99t || only.textContent.trim();
    if (/^Opening/.test(t)) { pg.innerHTML = SKEL; return; }
    if (only.dataset.x99t) return;
    only.dataset.x99t = t; only.classList.add("x99-bk-err");
    only.insertAdjacentHTML("afterend", '<button type="button" class="btn btn-primary x99-bk-retry">' + esc(tr("Try again")) + "</button>");
  }, 200);
  D.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".x99-bk-retry"); if (!b) return;
    try { openHandout(); } catch (x) {}
  });

  // the PDF, downloaded in the app
  var BLOB = null;
  function sheet(html) {
    var s = D.getElementById("x99Pdf");
    if (!s) { s = D.createElement("div"); s.id = "x99Pdf"; s.setAttribute("role", "dialog"); s.setAttribute("aria-modal", "true"); D.body.appendChild(s); }
    s.innerHTML = '<div class="x99-pdf-in">' + html + "</div>"; s.hidden = false; return s;
  }
  function closeSheet() { var s = D.getElementById("x99Pdf"); if (s) s.hidden = true; }
  function base() { try { return (typeof API_BASE !== "undefined" && API_BASE) || ""; } catch (e) { return ""; } }
  function token() { try { return localStorage.getItem("mc_auth_token") || ""; } catch (e) { return ""; } }
  function get() {
    BLOB = null;
    sheet('<h2>' + esc(tr("Research Book")) + '</h2><p class="x99-pdf-st" id="x99PdfSt">' + esc(tr("Getting the PDF…")) + '</p><div class="x99-pdf-bar"><i id="x99PdfBar"></i></div><button type="button" class="btn btn-secondary btn-block" data-pdf="close">' + esc(tr("Cancel")) + "</button>");
    var ctl = window.AbortController ? new AbortController() : null; get.ctl = ctl;
    fetch(base() + "/api/handout/pdf", { headers: { Authorization: "Bearer " + token() }, signal: ctl ? ctl.signal : undefined }).then(function (r) {
      if (!r.ok) return r.json().catch(function () { return {}; }).then(function (d) { throw new Error(d.error || ""); });
      var total = +r.headers.get("Content-Length") || 8568717;
      if (!r.body || !r.body.getReader) return r.blob();
      var rd = r.body.getReader(), got = 0, parts = [];
      return (function pump() {
        return rd.read().then(function (x) {
          if (x.done) return new Blob(parts, { type: "application/pdf" });
          parts.push(x.value); got += x.value.length;
          var pct = Math.min(99, Math.round(100 * got / total)), bar = D.getElementById("x99PdfBar"), st = D.getElementById("x99PdfSt");
          if (bar) bar.style.width = pct + "%"; if (st) st.textContent = tr("Getting the PDF…") + " " + pct + "%";
          return pump();
        });
      })();
    }).then(function (blob) {
      BLOB = blob;
      sheet('<h2>' + esc(tr("Research Book")) + '</h2><p class="x99-pdf-st">' + esc(tr("Research Book.pdf is ready.")) + '</p><button type="button" class="btn btn-primary btn-block" data-pdf="save">' + esc(tr("Save or print")) + '</button><button type="button" class="btn btn-secondary btn-block" data-pdf="close">' + esc(tr("Close")) + "</button>");
    }).catch(function (err) {
      if (err && err.name === "AbortError") return;
      var m = (err && err.message) || tr("The PDF couldn’t be downloaded. Check your connection and try again.");
      sheet('<h2>' + esc(tr("Research Book")) + '</h2><p class="x99-pdf-st">' + esc(m) + '</p><button type="button" class="btn btn-primary btn-block" data-pdf="retry">' + esc(tr("Try again")) + '</button><button type="button" class="btn btn-secondary btn-block" data-pdf="close">' + esc(tr("Close")) + "</button>");
    });
  }
  function save() {
    if (!BLOB) return;
    var name = "Research Book.pdf", file = null;
    try { file = new File([BLOB], name, { type: "application/pdf" }); } catch (e) {}
    if (file && navigator.canShare && navigator.share && navigator.canShare({ files: [file] }) && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
      navigator.share({ files: [file], title: name }).then(closeSheet).catch(function () {});
      return;
    }
    try { saveFileAs(BLOB, name); } catch (e) { var u = URL.createObjectURL(BLOB), a = D.createElement("a"); a.href = u; a.download = name; D.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); }
    closeSheet();
  }
  // before the old handler, which opened a new window
  window.addEventListener("click", function (e) {
    var p = e.target.closest && e.target.closest('#hoPage [data-ho="print"]');
    if (p) { e.preventDefault(); e.stopImmediatePropagation(); get(); return; }
    var a = e.target.closest && e.target.closest("#x99Pdf [data-pdf]"); if (!a) return;
    var k = a.dataset.pdf;
    if (k === "save") save(); else if (k === "retry") get(); else { try { get.ctl && get.ctl.abort(); } catch (x) {} closeSheet(); }
  }, true);
})();

/* 11.5: nothing typed is lost. Everything typed anywhere in the app survives a refresh, the new version message, a
   closed app and a lost connection, and research writing reopens at the same step.
   - Research writing keeps its answers as they're typed (it used to keep them only on Next or Back), and reopens the
     same draft at the same step after the app was closed or refreshed while it was open.
   - Every other field (not passwords, codes or card details) keeps what's typed on this device for a week; when the
     field comes back empty after a reload, what was typed is put back. A field the app empties itself (a message
     sent, a form sent) is let go.
   - Update now first saves all of this, then Write's and Slides' own drafts, and only then loads the new version. */
(function () {
  var D = document, KEY = "x99_typed", RES = "x99_resume", WEEK = 7 * 864e5, SID = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  var SKIP = /pass|otp|code|pin|cvv|card|iban|secret|token|login|signin|signup|auth|verify/i;
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
  // nothing is written while the app is switching accounts: what's in memory belongs to the person who left, and the
  // app is setting it aside for them (the same holds for the app's own unsent drafts)
  function switching() { try { return typeof K78 !== "undefined" && !!K78.switching; } catch (e) { return false; } }
  function store(m) { if (switching()) return; try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) {} }
  try { if (typeof _d48Write === "function") { var d48w = _d48Write; _d48Write = function () { if (switching()) return; return d48w.apply(this, arguments); }; } } catch (e) {}
  function okField(el) {
    if (!el || !el.id || el.disabled || el.readOnly) return false;
    if (el.closest("[contenteditable], .x99-nokeep, #b50Page")) return false;
    var t = (el.type || "").toLowerCase();
    if (el.tagName === "TEXTAREA") return !SKIP.test(el.id + " " + (el.name || "") + " " + (el.autocomplete || ""));
    if (el.tagName !== "INPUT" || !/^(text|search|url|number|date|time|month|)$/.test(t)) return false;
    return !SKIP.test(el.id + " " + (el.name || "") + " " + (el.autocomplete || ""));
  }
  var map = load(), now = Date.now();
  Object.keys(map).forEach(function (k) { if (!map[k] || now - map[k].at > WEEK) delete map[k]; }); store(map);
  var saveT = null;
  function remember(el) {
    if (!okField(el)) return;
    var v = el.value;
    if (!v || !v.trim()) delete map[el.id]; else map[el.id] = { v: v.slice(0, 20000), at: Date.now(), s: SID };
    clearTimeout(saveT); saveT = setTimeout(function () { store(map); }, 250);
  }
  D.addEventListener("input", function (e) { remember(e.target); }, true);
  D.addEventListener("change", function (e) { remember(e.target); }, true);
  D.addEventListener("submit", function (e) { var f = e.target; if (!f || !f.querySelectorAll) return; f.querySelectorAll("input[id], textarea[id]").forEach(function (el) { delete map[el.id]; }); store(map); }, true);
  // put back what was typed before this page loaded; let go of what this page emptied itself
  var putBack = {};
  setInterval(function () {
    var changed = false;
    Object.keys(map).forEach(function (id) {
      var r = map[id], el = D.getElementById(id); if (!el || !okField(el)) return;
      if (r.s !== SID) {
        if (!el.value && !putBack[id] && D.activeElement !== el) {
          putBack[id] = 1; el.value = r.v;
          try { el.dispatchEvent(new Event("input", { bubbles: true })); } catch (e) {}
          r.s = SID; changed = true;
        } else if (el.value) { r.s = SID; changed = true; }
      } else if (!el.value) { delete map[id]; changed = true; }
    });
    if (changed) store(map);
  }, 700);

  // research writing: kept as it's typed, reopened where it was
  function briefOn() { var p = D.getElementById("b50Page"); return !!(p && p.getClientRects().length); }
  function keepBrief() { if (switching()) return;
    try {
      if (typeof BRIEF50 === "undefined" || !BRIEF50.cur) return;
      if (typeof _b50Read === "function") _b50Read();
      if (typeof _b50Keep === "function") _b50Keep();
      localStorage.setItem(RES, JSON.stringify({ id: BRIEF50.cur.id, kind: BRIEF50.kind, step: BRIEF50.step, open: briefOn(), at: Date.now() }));
    } catch (e) {}
  }
  var bT = null;
  function soon() { clearTimeout(bT); bT = setTimeout(keepBrief, 400); }
  D.addEventListener("input", function (e) { if (e.target && e.target.closest && e.target.closest("#b50Page")) soon(); }, true);
  D.addEventListener("change", function (e) { if (e.target && e.target.closest && e.target.closest("#b50Page")) soon(); }, true);
  D.addEventListener("click", function () { if (briefOn()) setTimeout(keepBrief, 60); else setTimeout(function () { try { var r = JSON.parse(localStorage.getItem(RES) || "null"); if (r && r.open && !briefOn()) { r.open = false; localStorage.setItem(RES, JSON.stringify(r)); } } catch (e) {} }, 300); }, true);
  function flush() {
    keepBrief(); store(map);
    var w = []; try { if (typeof we !== "undefined" && we && typeof _weStoreNow === "function") w.push(_weStoreNow()); } catch (e) {}
    try { if (typeof studio !== "undefined" && studio && typeof _studioSaveDraftNow === "function") _studioSaveDraftNow(); } catch (e) {}
    return Promise.all(w).catch(function () {});
  }
  window.x99Flush = flush;
  addEventListener("pagehide", flush); D.addEventListener("visibilitychange", function () { if (D.visibilityState === "hidden") flush(); });
  // reopen research writing where it was, after a reload or a closed app (within a day)
  var tries = 0, it = setInterval(function () {
    if (++tries > 40) return clearInterval(it);
    if (typeof briefOpen !== "function" || typeof _b50Load !== "function" || !D.getElementById("screen-home")) return;
    clearInterval(it);
    try {
      var r = JSON.parse(localStorage.getItem(RES) || "null"); if (!r || !r.open || Date.now() - r.at > 864e5) return;
      var d = (_b50Load().d || []).filter(function (x) { return x.id === r.id; })[0]; if (!d) return;
      setTimeout(function () { try { if (r.kind === "manual" && typeof openWrite === "function") {} briefOpen(r.kind, { draft: d, step: r.step || "topic" }); } catch (e) {} }, 600);
    } catch (e) {}
  }, 250);

  // Update now: save everything first; with the new service worker, the new version waits until this page asks for it
  var upd = window.applyAppUpdate;
  function go() {
    var bar = D.getElementById("updateBar"); if (bar && bar.querySelector("span")) bar.querySelector("span").textContent = (window.x95 && x95.t ? x95.t("Loading the new version…") : "Loading the new version…");
    flush().then(function () {
      try { sessionStorage.setItem("x99_updating", "1"); } catch (e) {}
      var sw = navigator.serviceWorker;
      if (sw && sw.getRegistration) {
        sw.getRegistration().then(function (reg) {
          if (reg && reg.waiting) { sw.addEventListener("controllerchange", function () { location.reload(); }); reg.waiting.postMessage({ type: "skip" }); setTimeout(function () { location.reload(); }, 4000); }
          else location.reload();
        }).catch(function () { location.reload(); });
      } else location.reload();
    });
  }
  window.applyAppUpdate = go;
  // a new version that's waiting is offered with the same bar
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration().then(function (reg) {
      if (!reg) return;
      var offer = function () { if (reg.waiting && navigator.serviceWorker.controller) { try { showAppUpdate(); } catch (e) {} } };
      offer();
      reg.addEventListener("updatefound", function () { var n = reg.installing; if (n) n.addEventListener("statechange", function () { if (n.state === "installed") offer(); }); });
      setInterval(function () { try { reg.update(); } catch (e) {} }, 30 * 60 * 1000);
    });
  } catch (e) {}
})();

/* 11.5, sturdier (from the live app's own error reports, Dec 21 to 24):
   1. On an installed iPhone app, Ramz's top bar and writing box were sometimes off the screen, and the app's own mending
      (scroll to the top) didn't bring them back three times out of three. iPhone can leave its visible area out of step
      with the page after the keyboard closes or a long piece grows; a one-pixel scroll and back puts it in step again.
   */
(function () {
  function ios() { var u = navigator.userAgent || ""; return /iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && (navigator.maxTouchPoints || 0) > 1); }
  function off() {
    var h = window.innerHeight || 0; return ["aiPanelBtn", "aiComposer"].some(function (id) { var e = document.getElementById(id); if (!e || !e.getClientRects().length) return false; var r = e.getBoundingClientRect(); return r.bottom <= 1 || r.top >= h - 1; });
  }
  function nudge() { var y = window.scrollY; try { window.scrollTo(0, y + 1); window.scrollTo(0, y); } catch (e) {} }
  // Ramz's page is never meant to be scrolled. iPhone can leave the page, and what's visible of it, a whole screen
  // further down than the page is long (seen live: scrolled 848 on a page 848 tall), and then a scroll to the top does
  // nothing because the page "can't" scroll. So for a moment the page is made a screen taller than that, really
  // scrolled to the top, and given its own height back; the same then for the page's own scroller.
  function home() {
    var de = document.documentElement, se = document.scrollingElement || de, vv = window.visualViewport;
    var far = Math.max(window.scrollY || 0, se.scrollTop || 0, vv ? vv.offsetTop || 0 : 0);
    var room = document.createElement("div");
    room.setAttribute("aria-hidden", "true"); room.style.cssText = "position:absolute;left:0;top:0;width:1px;pointer-events:none;visibility:hidden;height:" + Math.round(far + (window.innerHeight || 0) * 2 + 10) + "px";
    try {
      document.body.appendChild(room);
      window.scrollTo(0, 1); window.scrollTo(0, 0); se.scrollTop = 0; de.scrollTop = 0; document.body.scrollTop = 0;
    } catch (e) {}
    try { room.remove(); } catch (e) {}
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  if (typeof window._rz59Mend === "function") {
    var mend = window._rz59Mend;
    window._rz59Mend = function () {
      var r = mend.apply(this, arguments);
      if (document.documentElement.classList.contains("x99-rzfix")) { try { if (window.x99rz) window.x99rz.sync("mend"); } catch (e) {} return r; }
      if (ios() && off()) { home(); if (off()) nudge(); }
      return r;
    };
  }
  // the visible area back in step when nothing is being typed and the page isn't zoomed
  var vv = window.visualViewport, t = 0;
  if (vv && ios()) vv.addEventListener("resize", function () {
    clearTimeout(t); t = setTimeout(function () {
      var a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || (a && a.isContentEditable)) return;
      if (vv.scale > 1.01 || Math.abs(vv.offsetTop) < 2 || document.documentElement.classList.contains("x99-rzfix")) return; nudge();
    }, 250);
  });
})();


/* 11.5.1: Ramz's page holds still.
   Why Ramz could slide off: Ramz's page was part of the long page that the whole app scrolls, with its top bar and writing
   box held at the edges of that page. An installed iPhone app keeps the app's scroll position across pages and after the
   keyboard closes, sometimes further down than the page is long (seen live: scrolled 848 on a page 848 tall, 897 on 967,
   44,754 on 44,810), and then Ramz's top bar and box sit above the screen.
   Now, on a phone, while Ramz is open the app's page has nothing to scroll: Ramz's page is pinned to the part of the screen
   you can see (it follows that part when the keyboard opens and closes) and only its own messages scroll. Scrolling that
   the app asks for while Ramz is open goes to Ramz's messages. If Ramz is ever found off the screen anyway, the app tells
   the server once (with the version), and puts it back. */
(function () {
  var W = window, D = document, de = D.documentElement, vv = W.visualViewport;
  var NSCROLL = W.scrollTo, on = false, told = false, BUILD = W.AH_BUILD || "11.5.4", SHELL = "";
  function scr() { return D.getElementById("screen-ai"); }
  // Ramz's own chat fills the screen by itself (p-rzc: it follows the part you can see, and nothing under it scrolls); the
  // pinning here is for the tools on Ramz's page
  function own() { return !!(W.rzcOwn && W.rzcOwn()); }
  function wanted() { return !own() && de.classList.contains("rz-tab") && !de.classList.contains("x96-rail") && !!scr() && scr().classList.contains("active"); }
  function px(n) { return Math.round(n * 10) / 10 + "px"; }
  // the keyboard is open when the part you can see is clearly shorter than the app's page (an iPhone keeps the page's full
  // height under the keyboard; an Android phone makes the page itself shorter, and then nothing needs doing)
  function kbOpen() { var z = vv && vv.scale > 1.01; return !!vv && !z && vv.height < de.clientHeight - 60; }
  function sync(why) {
    if (!on) return;
    var kb = kbOpen();
    // 11.5.2: while the keyboard is open Ramz's page is exactly the part you can see, wherever the iPhone has moved it to,
    // so the box sits just above the keyboard; with it closed the page is simply the whole screen. The iPhone's own scroll
    // to the box is left alone.
    if (kb) { de.style.setProperty("--rzv-top", px(Math.max(0, vv.offsetTop))); de.style.setProperty("--rzv-h", px(vv.height)); de.classList.add("x99-rzkb"); }
    else { de.classList.remove("x99-rzkb"); de.style.removeProperty("--rzv-top"); de.style.removeProperty("--rzv-h"); }
    var typing = D.activeElement && D.activeElement.closest && D.activeElement.closest("#screen-ai") && /^(INPUT|TEXTAREA)$/.test(D.activeElement.tagName);
    if (!typing && !kb && (W.scrollY || 0) !== 0) { try { NSCROLL.call(W, 0, 0); } catch (e) {} }
    if (why) check(why);
    onScreenScroll();
  }
  function start() {
    if (on) return; on = true;
    var y = W.scrollY || 0;
    try { NSCROLL.call(W, 0, 0); } catch (e) {}
    de.classList.add("x99-rzfix"); sync();
    var sc = scr(); if (sc && scrolling !== sc) { scrolling = sc; sc.addEventListener("scroll", onScreenScroll, { passive: true }); }
    // the newest message stays in view: the place the page was scrolled to is now the place in Ramz's own messages
    var s = scr(); if (s && y > 0) s.scrollTop = Math.min(y, s.scrollHeight);
  }
  function stop() { if (!on) return; on = false; de.classList.remove("x99-rzfix"); de.classList.remove("x99-rzkb"); de.style.removeProperty("--rzv-top"); de.style.removeProperty("--rzv-h"); }
  function look() { if (wanted()) start(); else stop(); }
  try { new MutationObserver(look).observe(de, { attributes: true, attributeFilter: ["class"] }); } catch (e) {}
  D.addEventListener("transitionend", look, true);
  setInterval(function () { look(); if ((on || own()) && D.visibilityState === "visible") check("every few seconds"); }, 2000);
  look();

  // scrolling the app asks for while Ramz is open (to the newest message, back to the top) goes to Ramz's own messages
  W.scrollTo = function (a, b) {
    if (!on) return NSCROLL.apply(W, arguments);
    var s = scr(); if (!s) return NSCROLL.apply(W, arguments);
    var o = a && typeof a === "object" ? Object.assign({}, a) : { left: +a || 0, top: +b || 0 };
    // "to the end of the page" (the page's height) means the end of Ramz's own messages
    if (typeof o.top === "number" && o.top >= de.scrollHeight - 2 && o.top > 0) o.top = s.scrollHeight;
    try { s.scrollTo(o); } catch (e) { try { s.scrollTop = o.top || 0; } catch (x) {} }
  };
  if (vv) { vv.addEventListener("resize", function () { sync("visible part changed"); onScreenScroll(); }); vv.addEventListener("scroll", function () { sync(); }); }
  W.addEventListener("resize", function () { sync(); });
  W.addEventListener("orientationchange", function () { setTimeout(function () { sync("turned"); }, 350); });
  D.addEventListener("focusout", function () { setTimeout(function () { sync("keyboard closed"); }, 320); }, true);
  D.addEventListener("focusin", function () { setTimeout(function () { sync(); }, 320); }, true);
  D.addEventListener("visibilitychange", function () { if (D.visibilityState === "visible") setTimeout(function () { look(); sync("back to the app"); }, 300); });
  W.addEventListener("pageshow", function () { setTimeout(function () { look(); sync("shown"); }, 300); });
  W.addEventListener("scroll", function () { if (on && !kbOpen() && !(D.activeElement && /^(INPUT|TEXTAREA)$/.test(D.activeElement.tagName))) { try { NSCROLL.call(W, 0, 0); } catch (e) {} } }, { passive: true });
  // a finger on the top bar or around the box moves nothing (the page itself can't be dragged); inside the messages, and
  // inside a box with more text than it shows, it scrolls as usual
  function scrollsInside(t) {
    for (var e = t; e && e !== D.body; e = e.parentElement) {
      if (e.id === "screen-ai") return true;
      if (e.scrollHeight > e.clientHeight + 2) { var o = getComputedStyle(e).overflowY; if (o === "auto" || o === "scroll") return true; }
    }
    return false;
  }
  D.addEventListener("touchmove", function (e) {
    if (!on || e.touches.length > 1) return;
    var t = e.target; if (!t || !t.closest) return;
    if ((t.closest("#screen-ai .ai-top") || t.closest("#aiComposer")) && !(/^(TEXTAREA|INPUT)$/.test(t.tagName) && t.scrollHeight > t.clientHeight + 2) && !t.closest(".x96-tools,.ai-chips,[class*=chip]")) { if (e.cancelable) e.preventDefault(); return; }
    if (!t.closest("#screen-ai") && !scrollsInside(t) && e.cancelable) e.preventDefault();
  }, { passive: false });

  // which version this phone runs (the app's own service worker knows it)
  try {
    var c = navigator.serviceWorker && navigator.serviceWorker.controller;
    if (c && W.MessageChannel) { var ch = new MessageChannel(); ch.port1.onmessage = function (e) { SHELL = (e.data && e.data.version) || ""; }; c.postMessage({ type: "version" }, [ch.port2]); }
  } catch (e) {}
  function ver() { return BUILD + (SHELL ? " " + SHELL.replace(/^ah-shell-/, "") : ""); }
  // every problem report says which version sent it (they all said 8.7)
  var NF = W.fetch;
  if (NF) W.fetch = function (u, init) {
    try {
      if (typeof u === "string" && /\/api\/client-error$/.test(u) && init && typeof init.body === "string") {
        var b = JSON.parse(init.body); if (b && (b.version === "8.7" || !b.version)) { b.version = ver(); init = Object.assign({}, init, { body: JSON.stringify(b) }); return NF.call(this, u, init); }
      }
    } catch (e) {}
    return NF.apply(this, arguments);
  };

  // Ramz off the part of the screen you can see: tell the server once, then put it back
  var probe = null;
  function visTop() {
    if (!vv) return 0;
    if (!probe) { probe = D.createElement("div"); probe.setAttribute("aria-hidden", "true"); probe.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;pointer-events:none;visibility:hidden"; D.body.appendChild(probe); }
    return vv.offsetTop + probe.getBoundingClientRect().top;
  }
  function offNow() {
    var z = vv && vv.scale > 1.01, top = vv && !z ? visTop() : 0, h = vv && !z ? vv.height : (W.innerHeight || 0), bad = [];
    [["top", "aiPanelBtn"], ["box", "aiComposer"]].forEach(function (x) {
      var e = D.getElementById(x[1]); if (!e || !e.getClientRects().length) return;
      var r = e.getBoundingClientRect(); if (r.bottom <= top + 1 || r.top >= top + h - 1) bad.push(x[0] + " " + Math.round(r.top) + ".." + Math.round(r.bottom));
    });
    return bad;
  }
  function busy() { try { return de.classList.contains("rzp-open") || de.classList.contains("we-open") || !!D.querySelector(".modal-backdrop[style*='flex']"); } catch (e) { return false; } }
  function check(why) {
    if (!(on || own()) || told || D.visibilityState !== "visible" || busy()) return;
    var bad = offNow(); if (!bad.length) return;
    var s = scr(), r = s ? s.getBoundingClientRect() : null;
    var state = ["view " + W.innerWidth + "x" + W.innerHeight, vv ? "visible " + Math.round(vv.height) + " from " + Math.round(vv.offsetTop) + " (kb " + (kbOpen() ? "open" : "closed") + ")" + " x" + (Math.round(vv.scale * 100) / 100) : "no vv",
      "y " + Math.round(W.scrollY) + "/" + de.scrollHeight, "screen " + (r ? Math.round(r.top) + ".." + Math.round(r.bottom) : "-") + " scrolled " + (s ? Math.round(s.scrollTop) + "/" + s.scrollHeight : "-"),
      "focus " + (D.activeElement ? D.activeElement.tagName + (D.activeElement.id ? "#" + D.activeElement.id : "") : "-"),
      "app " + ((navigator.standalone || (W.matchMedia && matchMedia("(display-mode: standalone)").matches)) ? "installed" : "browser"), "tool " + (s && s.dataset.tool || "-")].join(" | ");
    told = true; if (own()) W.rzcStage(); else sync();
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      var still = offNow();
      try { NF.call(W, API_BASE + "/api/client-error", { method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true,
        body: JSON.stringify({ message: ("Ramz was off the screen (" + bad.join("; ") + ")" + (still.length ? ", still off after putting it back (" + still.join("; ") + ")" : ", put back")).slice(0, 300), where: ("rz115 " + why).slice(0, 200), stack: state.slice(0, 900), version: ver() }) }).catch(function () {}); } catch (e) {}
    }); });
  }
  // the round "go to the latest" button: while Ramz's page is pinned it goes by Ramz's own messages (the app's page has
  // nothing to scroll), and sits just above the box, also with the keyboard open
  function layoutY(y) { visTop(); return y - (probe ? probe.getBoundingClientRect().top : 0); }
  try {
    var J0 = W._j76Sync;
    if (typeof J0 === "function") W._j76Sync = function () {
      try { J76.tick = 0; } catch (e) { return J0.apply(this, arguments); }
      var s = scr(), box = D.getElementById("aiComposer"), a = D.getElementById("remyChatMessages"), show = false, bottom = 0, left = 0, fl = 0, fw = 0;
      try {
        if (s && box && a && a.childElementCount > 0 && !D.querySelector(".modal-backdrop[style*='flex'], .sh70.in, .rzp.open")) {
          // what is still below: in Ramz's own messages when its page is pinned, else in the app's page (measured by the
          // page's own height, not by the part you can see, which the keyboard makes smaller)
          var rest = on ? s.scrollHeight - s.clientHeight - s.scrollTop : de.scrollHeight - de.clientHeight - (de.scrollTop || W.scrollY || 0), c = box.getBoundingClientRect(), l = s.getBoundingClientRect();
          show = rest > 260 && c.height > 0; bottom = Math.max(12, de.clientHeight - layoutY(c.top) + 10); left = c.left + c.width / 2;
          // never over a button: if one sits just above the box, the round button goes above it
          if (show) { var hit = D.elementFromPoint(left, c.top - 32), btn = hit && hit.closest && hit.closest("button, a, [role=button]"); if (btn && !btn.closest("#rz76Down") && !box.contains(btn)) { var br = btn.getBoundingClientRect(); bottom = Math.max(bottom, de.clientHeight - layoutY(br.top) + 10); } }
          fl = Math.max(0, l.left); fw = Math.min(W.innerWidth, l.right) - fl;
        }
      } catch (e) {}
      if (!show && !J76.on) return;
      var el = _j76Make(), f = J76.fade;
      if (show) {
        el.style.bottom = Math.round(bottom) + "px"; el.style.left = Math.round(left) + "px";
        if (f) { f.style.bottom = Math.round(bottom - 10) + "px"; f.style.left = Math.round(fl) + "px"; f.style.width = Math.round(fw) + "px"; }
        if (!J76.on) { J76.on = true; el.hidden = false; if (f) f.hidden = false; void el.offsetWidth; el.classList.add("in"); if (f) f.classList.add("in"); }
      } else {
        J76.on = false; el.classList.remove("in"); if (f) f.classList.remove("in");
        setTimeout(function () { if (!J76.on) { el.hidden = true; if (f) f.hidden = true; } }, 220);
      }
    };
  } catch (e) {}
  var scrolling = null;
  // once the last message comes into view the round button goes at once (11.6 lets the add-ons' frame work wait while
  // someone types; hiding it shouldn't wait for that); showing it can wait for the next frame
  function onScreenScroll() {
    try { var s = scr(); if (on && s && J76.on && s.scrollHeight - s.clientHeight - s.scrollTop <= 260) { W._j76Sync(); return; } } catch (e) {}
    try { if (typeof _j76Soon === "function") _j76Soon(); } catch (e) {}
  }
  W.x99rz = { sync: sync, on: function () { return on; }, ver: ver };
})();


/* 11.5.1: a line in Ramz's chat that says another tool is making something ("Ramz is making a practice quiz.") opens that
   tool, and says so once the thing is ready. The quiz, deck, summary or writing is made in its own tool, so it never
   appeared in the chat and the line stayed as it was. */
(function () {
  var D = document;
  var KINDS = [[/practice quiz/i, "quiz", "Your practice quiz is ready.", "Open the quiz"],
    [/slide deck on your topic/i, "deck", "Your slides are ready.", "Open the slides"],
    [/slides from your notes|revision sheet|mind map|likely exam questions|key terms/i, "summarize", "It's ready.", "Open it"],
    [/piece of research writing/i, "write", "Your writing is ready.", "Open the writing"]];
  function T(s) { try { return (window.x95 && x95.t && x95.t(s)) || s; } catch (e) { return s; } }
  function kindOf(text) { for (var i = 0; i < KINDS.length; i++) if (KINDS[i][0].test(text)) return KINDS[i]; return null; }
  // 11.5.2: a finished quiz is saved in Your quizzes even when the quiz page is empty again (an older chat, the app opened
  // afresh), so the newest saved quiz counts as ready, and "Open the quiz" opens it
  var newestQuiz = null, lastLook = 0;
  function lookQuizzes() {
    if (Date.now() - lastLook < 4000) return; lastLook = Date.now();
    try { if (typeof _quizList === "function") _quizList().then(function (l) { var n = (l || []).slice().sort(function (a, b) { return (b.created || 0) - (a.created || 0); })[0] || null; var was = newestQuiz && newestQuiz.id; newestQuiz = n; if ((n && n.id) !== was) paint(); }).catch(function () {}); } catch (e) {}
  }
  function ready(tool) {
    try { if (typeof _aiEmpty === "function" && !_aiEmpty(tool)) return true; } catch (e) {}
    return tool === "quiz" && !!newestQuiz;
  }
  function openTool(tool) {
    try {
      if (tool === "quiz" && typeof _aiEmpty === "function" && _aiEmpty("quiz") && newestQuiz && typeof quizOpen === "function") { quizOpen(newestQuiz.id); return; }
      aiPickTool(tool);
    } catch (x) {}
  }
  function paint() {
    var list = D.querySelectorAll("#remyChatMessages .chat-bubble.routed");
    if (list.length) lookQuizzes();
    for (var i = 0; i < list.length; i++) {
      var b = list[i], k = b.x99k;
      if (b.x99k === undefined) { k = b.x99k = kindOf(b.textContent || ""); b.x99t = (b.textContent || "").trim(); }
      if (!k) continue;
      var last = i === list.length - 1 || ![].slice.call(list, i + 1).some(function (x) { return x.x99k && x.x99k[1] === k[1]; });
      var done = last && ready(k[1]);
      var want = done ? "done" : "wait";
      if (b.dataset.x99r === want) continue;
      b.dataset.x99r = want; b.classList.add("x99-routed");
      b.textContent = "";
      var t = D.createElement("span"); t.className = "x99-routed-t"; t.textContent = done ? T(k[2]) : b.x99t; b.appendChild(t);
      var go = D.createElement("button"); go.type = "button"; go.className = "x99-routed-go"; go.textContent = T(k[3]);
      go.addEventListener("click", function (tool) { return function (e) { e.stopPropagation(); openTool(tool); }; }(k[1]));
      b.appendChild(go);
    }
  }
  try { new MutationObserver(function () { paint(); }).observe(D.body, { childList: true, subtree: true }); } catch (e) {}
  setInterval(paint, 1500);
})();


/* 11.5.2: no contact AutoFill over a box that isn't for a name, email, phone or address. The iPhone offered a person's name
   over the quiz box because its hint said "name a topic". */
(function () {
  var D = document, KEEP = /name|mail|phone|tel|address|postal|zip|city|country|user|login|pass|code|otp/i;
  function fix(el) {
    if (!el || el.x99ac) return; el.x99ac = 1;
    if (el.id === "quizInput") el.setAttribute("placeholder", "Paste notes or type a topic");
    var ac = el.getAttribute("autocomplete") || "", t = (el.getAttribute("type") || "text").toLowerCase();
    if (ac && ac !== "on") return;
    if (/^(email|tel|password|hidden|file|checkbox|radio|range|color|number|date|time|search)$/.test(t)) return;
    if (KEEP.test((el.id || "") + " " + (el.getAttribute("name") || ""))) return;
    el.setAttribute("autocomplete", "off"); el.setAttribute("data-form-type", "other");
    if (el.id === "sumPresenters" || el.tagName === "TEXTAREA") el.setAttribute("autocorrect", el.getAttribute("autocorrect") || "on");
  }
  function all() { D.querySelectorAll("textarea, input:not([type]), input[type=text]").forEach(fix); }
  all();
  try { new MutationObserver(function (m) { for (var i = 0; i < m.length; i++) if (m[i].addedNodes.length) { all(); return; } }).observe(D.body, { childList: true, subtree: true }); } catch (e) {}
})();

/* 11.5.4: the worst faults from using the app signed in (Dec 25). Each part says what it puts right. */
(function () {
  var D = document, W = window, H = D.documentElement;
  function $(id) { return D.getElementById(id); }
  function tr(s) { try { return (W.x95 && W.x95.t && W.x95.t(s)) || s; } catch (e) { return s; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function wrap(name, make) { var f = W[name]; if (typeof f !== "function" || f.x1154) return; var g = make(f); g.x1154 = true; W[name] = g; }

  /* 1. Research writing: "It isn't about one place" is an answer. The proposal's study page then asks only who takes
     part, Next goes on, and the proposal says the study isn't limited to one place (Chapter Three needs a setting). */
  // 11.6: the answer wins over a place typed before it; a place typed after it (Change) sets noPlace back to false
  function noPlace(c) { try { if (!c || !c.noPlace) return false; var n = _p54P(c); n.setting = ""; c.place = ""; return true; } catch (e) { return false; } }
  wrap("_b75NoPlace", function (f) { return function () { try { var c = BRIEF50.cur; c.place = ""; var n = _p54P(c); n.setting = ""; n.country = n.region = n.continent = ""; } catch (e) {} return f.apply(this, arguments); }; });
  wrap("_b75Place", function (f) { return function (c, t) { var r = f.apply(this, arguments); try { if (String(t || "").trim()) c.noPlace = false; else if (c && c.p) c.p.setting = ""; } catch (e) {} return r; }; });
  wrap("_p54StudyOk", function (f) { return function (c) { if (noPlace(c)) { try { return String(_p54P(c).population || "").length >= 3; } catch (e) {} } return f.apply(this, arguments); }; });
  wrap("_p54StudyHtml", function (f) {
    return function (c) {
      if (!noPlace(c)) return f.apply(this, arguments);
      var n = _p54P(c);
      return '<h2 class="b50-h" tabindex="-1">' + esc(tr("Who will take part?")) + '</h2><p class="b75-at">' + esc(tr("Where:")) + " <strong>" + esc(tr("It isn’t about one place")) + '</strong> <button type="button" class="b50-link" data-edit="where75">' + esc(tr("Change")) + '</button></p><label class="rs-label" for="p54-population">' + esc(tr("The people")) + "</label>" +
        _p54In("population", n, tr("For example: final-year student nurses"), tr("Who will take part"), 200, " data-first") +
        '<label class="rs-label" for="p54-popSize">' + esc(tr("About how many of them are there in all?")) + ' <span class="b50-opt">' + esc(tr("(optional)")) + '</span></label><input type="text" inputmode="numeric" class="b50-in" data-p="popSize" data-num="1" id="p54-popSize" maxlength="9" placeholder="' + esc(tr("For example: 2000")) + '" value="' + esc(n.popSize || "") + '" enterkeyhint="done"><p class="rs-error" id="b50Err" role="alert" hidden></p><button type="button" class="btn btn-primary btn-block" id="b50Next">' + esc(tr("Next")) + "</button>";
    };
  });
  D.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#b50Next"); if (!b) return;
    try {
      if (BRIEF50.busy || BRIEF50.step !== "study" || !noPlace(BRIEF50.cur)) return;
      e.preventDefault(); e.stopImmediatePropagation(); _b50Read();
      var p = _p54P(BRIEF50.cur);
      if (String(p.population || "").length < 3) return _b50Err(tr("Say who will take part, in a few words."), "#p54-population");
      if (p.popSize && Number(p.popSize) < 2) return _b50Err(tr("Type how many there are in all, or leave it empty."), "#p54-popSize");
      _b50After("study", b);
    } catch (x) {}
  }, true);
  wrap("_p54Plan", function (f) { return function (c) { var o = f.apply(this, arguments); try { if (o && !String(o.setting || "").trim() && c && c.noPlace) o.setting = "Not limited to one place"; } catch (e) {} return o; }; });

  /* 2. The objectives page asks Ramz nothing by itself: Ramz drafts the objectives only when "Suggest objectives" is
     pressed (each draft costs the person). Where nothing is suggested yet, no "Ramz suggests" with a lone full stop. */
  wrap("_p54ToPlan", function () {
    return function () { var c = BRIEF50.cur, n = _p54P(c); c.seen = c.seen || {}; n.key = _p54Key(c); BRIEF50.step = "plan"; _b50Keep(); _b50Paint(); };
  });
  wrap("_p54PlanHtml", function (f) {
    return function () {
      var h = f.apply(this, arguments);
      return String(h).replace(/<dl class="b50-sum p54-sum"><div class="b50-sum-row"><dt>[^<]*<\/dt><dd>\s*\.?\s*<\/dd>(<button[^>]*id="p54Method"[^>]*>)[^<]*<\/button><\/div><\/dl>/, function (m, btn) { return '<div class="b50-ask-more">' + btn + esc(tr("Choose")) + "</button></div>"; });
    };
  });

  /* 3. The welcome tour shows once. The newer tour marks itself done for the device; a signed-in opening looked for the
     older tour's mark for that person, so it came back at every opening (and kept What's new from showing). */
  function tourDone() { try { return localStorage.getItem("ah94_tour_done") === "1"; } catch (e) { return false; } }
  wrap("openOrientation", function (f) {
    return function () { if (tourDone()) { try { localStorage.setItem(_orientKey(), "1"); } catch (e) {} return; } return f.apply(this, arguments); };
  });
  setInterval(function () { try { if (tourDone() && currentUser && currentUser.id && localStorage.getItem(_orientKey()) !== "1") localStorage.setItem(_orientKey(), "1"); } catch (e) {} }, 2000);

  /* 4. Arrange Home arranges the Home people see: its parts can be put away or shown, and its tools are the tools of
     "Your tools" (all of them), switched on or off and put in order. */
  (function () {
    if (typeof H70_PARTS === "undefined" || H70_PARTS.x1154) return;
    var el = function (id) { return function () { return $(id); }; };
    H70_PARTS.splice(0, H70_PARTS.length,
      { k: "make", el: el("x96Tools"), name: tr("Your tools") }, { k: "book", el: el("x90HoCard"), name: tr("Research Book") },
      { k: "today", el: el("todayCard"), name: tr("Today’s study") }, { k: "next", el: el("homeContinue"), name: tr("What to do next") },
      { k: "work", el: el("nums70"), name: tr("Your work") }, { k: "films", el: el("films70"), name: tr("See it at work") });
    H70_PARTS.x1154 = true;
    var keys = function (noPick) { try { return W.x96ToolKeys ? W.x96ToolKeys(noPick) : []; } catch (e) { return []; } };
    _h70ToolsNow = function () { var t = _h70Get(); return t.tools ? t.tools.slice() : keys(true); };
    var rows0 = _h70Rows;
    _h70Rows = function (list) {
      if (list === "parts") return rows0.apply(this, arguments);
      var on = _h70ToolsNow(), out = [];
      on.forEach(function (k) { var t = _h70Tool(k); if (t) out.push({ k: k, name: t.name, on: true }); });
      keys(true).forEach(function (k) { if (on.indexOf(k) >= 0) return; var t = _h70Tool(k); if (t) out.push({ k: k, name: t.name, on: false }); });
      return out;
    };
    _h70Apply = function () {
      var t = _h70Get();
      H70_PARTS.forEach(function (p) { var e = p.el(); if (e) e.classList.toggle("h70-off", !!t.off[p.k]); });
      try { if (W.x96ToolsRedo) W.x96ToolsRedo(); } catch (e) {}
    };
    try { H70.st = null; _h70Apply(); } catch (e) {}
    setInterval(function () { try { var s = $("screen-home"); if (s && s.classList.contains("active")) { var t = _h70Get(); H70_PARTS.forEach(function (p) { var e = p.el(); if (e && e.classList.contains("h70-off") !== !!t.off[p.k]) e.classList.toggle("h70-off", !!t.off[p.k]); }); } } catch (e) {} }, 1200);
  })();

  /* 5. A row of Your account opens its page from Your account, so Back on that page comes back to Your account (it went
     to the page before Your account, sometimes Ramz in Slides mode). */
  var fromYou = false;
  D.addEventListener("click", function (e) {
    var r = e.target.closest && e.target.closest("#screen-you button, #screen-you [onclick], #screen-you [role=button]"); if (!r) return;
    if ((r.getAttribute("onclick") || "").trim() === "closeProfile()") return;
    fromYou = true; setTimeout(function () { fromYou = false; }, 0);
  }, true);
  wrap("closeProfile", function (f) {
    return function () { if (fromYou) { var b = $("profileBackdrop"); if (b) b.style.display = "none"; return; } return f.apply(this, arguments); };
  });

  /* 6. New, Search or a side-list page pressed while Notifications is open: Notifications closes first, so what was
     pressed shows in front of it instead of behind it. */
  D.addEventListener("click", function (e) {
    if (!H.classList.contains("notif-open")) return;
    var t = e.target; if (!t.closest) return;
    var nb = $("notifBackdrop"); if (nb && nb.contains(t)) return;
    if (t.closest("#drawer70, header.topbar, .tabbar, #tabNew") && !t.closest("#bellBtn, #notifBtn")) { try { closeNotifications(); } catch (x) {} }
  }, true);

  /* 7. Ramz's More: its button is hidden in the newer top bar, so the menu was placed off the screen with only the dim
     behind it. It now opens under Ramz's top bar, at its end. */
  wrap("aiMore", function (f) {
    return function () {
      var r = f.apply(this, arguments);
      try {
        var pop = $("aiMorePop"), btn = $("aiMoreBtn"); if (!pop || pop.hidden) return r;
        // as tall as its rows, not down to the box (it was a tall panel with two rows at its top)
        pop.style.bottom = "auto"; pop.style.height = "auto"; pop.style.minHeight = "0";
        var q = btn && btn.getBoundingClientRect(); if (q && q.width > 0 && q.height > 0 && q.left >= 0) return r;
        var bar = D.querySelector("#screen-ai .ai-top") || D.querySelector("header.topbar"), b = bar.getBoundingClientRect();
        var w = Math.min(pop.offsetWidth || 340, innerWidth - 16), rtl = getComputedStyle(H).direction === "rtl";
        var left = rtl ? Math.max(8, b.left) : Math.max(8, Math.min(innerWidth - 8 - w, b.right - w));
        pop.style.top = Math.round(Math.max(8, b.bottom + 8)) + "px"; pop.style.left = Math.round(left) + "px"; pop.style.right = "auto";
        pop.style.maxHeight = Math.max(200, innerHeight - b.bottom - 24) + "px"; pop.style.overflowY = "auto";
      } catch (e) {}
      return r;
    };
  });

  /* 8. Terms and Privacy Policy open on Create an account: their pages sat inside the app, which is hidden until someone
     signs in, so pressing the links showed nothing. */
  function legalOut() {
    var shell = $("appShell"); if (!shell) return;
    ["termsBackdrop", "privacyBackdrop"].forEach(function (id) { var e = $(id); if (e && shell.contains(e)) D.body.appendChild(e); });
  }
  legalOut(); setTimeout(legalOut, 1500);
  D.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("#authTerms a, .auth-screen a")) legalOut(); }, true);

  /* 9 (11.6). Notifications opened from a page scrolled down: the page stops scrolling while Notifications is open, so
     the top bar scrolled away with it and the side list, which follows the top bar, went up off the window. The page
     goes to its top under Notifications and back to where it was when Notifications closes. */
  (function () {
    var at = null;
    new MutationObserver(function () {
      var on = H.classList.contains("notif-open");
      if (on && at === null) { at = W.pageYOffset || 0; if (at) W.scrollTo(0, 0); }
      else if (!on && at !== null) { var y = at; at = null; if (y) W.scrollTo(0, y); }
    }).observe(H, { attributes: true, attributeFilter: ["class"] });
  })();
})();


/* Research, one place. Every research tool is reached from one page, set out as the steps of a study: topic, aim,
   literature, methods, data, results, discussion, references, then writing. The steps are always in sight: across the
   top of a phone, down the side of a tablet or a laptop, each with a ring that fills as its boxes are filled.
   Someone can start with a topic, a proposal, data or chapters; the app reads what it can, fills the boxes it finds and
   shows what is missing. Labels, not questions; a word or two, not a sentence. Everything is kept on this device as it's
   typed. Ramz suggests where it can; every suggestion can be changed. Nothing here invents a figure or a result:
   figures are kept with their source, and results come only from the person's own data or a named source. */
(function () {
  var D = document, KEY = "x99_rw1", OLD = "ah_rw1";
  function $(id) { return D.getElementById(id); }
  function tr(s) { try { return (window.x95 && window.x95.t && window.x95.t(s)) || s; } catch (e) { return s; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function toast(m) { try { showToast(m); } catch (e) {} }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  /* ------------------------------------------------------------------ what a study holds */
  var DESIGNS = [
    ["Numbers", ["Descriptive cross-sectional survey", "Analytical cross-sectional study", "Correlational study", "Cohort study (prospective)", "Cohort study (retrospective)", "Case-control study", "Randomised controlled trial", "Quasi-experimental study", "Before and after study", "Time series", "Longitudinal panel study", "Secondary analysis of existing data", "Laboratory or field measurement study", "Diagnostic accuracy study"]],
    ["Words", ["Phenomenology", "Grounded theory", "Ethnography", "Case study", "Narrative inquiry", "Descriptive qualitative study", "Action research", "Discourse or content analysis", "Historical or archival study", "Document or policy analysis"]],
    ["Both", ["Convergent mixed methods", "Explanatory sequential mixed methods", "Exploratory sequential mixed methods", "Embedded mixed methods"]],
    ["Other", ["Systematic review", "Scoping review", "Meta-analysis", "Narrative literature review", "Design and build (a product or system)", "Legal or doctrinal study", "Evaluation study"]]
  ];
  var SAMPLING = ["Simple random sampling", "Systematic sampling", "Stratified random sampling", "Cluster sampling", "Multistage sampling", "Convenience sampling", "Purposive sampling", "Snowball sampling", "Quota sampling", "Theoretical sampling", "Maximum variation sampling", "Consecutive sampling", "Everyone in the population (census)"];
  var TOOLS = ["Questionnaire", "Interview guide", "Focus group guide", "Observation checklist", "Records review form", "Test or examination", "Measuring device or laboratory test", "Diary or log", "Document review form", "Existing data set"];
  var ROLES = ["Outcome (dependent)", "Cause (independent)", "Confounder", "Moderator", "Mediator", "Background detail", "Theme (words)"];
  var TYPES = ["Category, no order", "Category, in order", "Yes or no", "Count", "Number with a unit", "Scale score (Likert)", "Date or time", "Words", "Place"];
  var PRIMARY = ["Questionnaire (paper or online)", "Interviews", "Focus groups", "Observation", "Experiment", "Measurements or laboratory tests", "Tests or examinations", "Diaries or logs", "Photos, audio or video made for the study"];
  var SECONDARY = ["National statistics office reports", "Demographic and Health Surveys (DHS) or MICS", "WHO Global Health Observatory", "World Bank data", "United Nations data", "Ministry or government reports", "Hospital, clinic or health records", "School or university records", "Company or organisation records", "Census data", "Published data sets (open data)", "Published studies (for reviews)", "Archives and historical documents", "Newspapers and media", "Social media and online texts", "Maps and satellite data (GIS)", "Laws, policies and court records"];
  var LEVELS = ["Diploma", "Undergraduate", "Master’s", "Doctorate", "Professional or workplace", "Other"];
  var WORKS = ["Research proposal", "Full research (thesis or dissertation)", "Research project", "Term paper", "Journal article", "Report", "Other"];
  var APPROACH = ["Quantitative (numbers)", "Qualitative (words)", "Mixed methods (both)", "Review of studies", "Other"];

  // each stage: key, name, the Research Book's part, its groups of boxes, and its fields [key, label, kind, options, hint]
  var STAGES = [
    { k: "topic", t: "Topic", part: 3, g: [["", ["topic", "title", "field"]], ["Setting", ["setting", "population"]], ["Work", ["level", "work"]]], f: [
      ["topic", "Research topic", "area", null, "For example: Phone use in bed and sleep quality"], ["title", "Working title", "area"],
      ["field", "Field of study", "text", null, "For example: Nursing"], ["setting", "Research setting", "area", null, "For example: a teaching hospital in a large city"],
      ["population", "Population", "area", null, "Who or what is studied"], ["level", "Level", "select", LEVELS], ["work", "Type of work", "select", WORKS]] },
    { k: "aim", t: "Aim", part: 5, g: [["", ["problem"]], ["Objectives", ["main", "specific", "questions", "hypotheses"]], ["Scope", ["significance", "scope", "terms"]]], f: [
      ["problem", "Problem statement", "area"], ["main", "Main objective", "area"], ["specific", "Specific objectives", "list"],
      ["questions", "Research questions", "list"], ["hypotheses", "Hypotheses", "list"], ["significance", "Significance of the study", "area"],
      ["scope", "Scope of the study", "area"], ["terms", "Key terms and their meaning", "list"]] },
    { k: "lit", t: "Literature", part: 4, g: [["", ["background", "figures"]], ["", ["review", "gap", "framework"]]], f: [
      ["background", "Background", "area"], ["figures", "Key figures", "figures"], ["review", "Literature review notes", "area"],
      ["gap", "Gap in what is known", "area"], ["framework", "Theory or framework", "area"]] },
    { k: "methods", t: "Methods", part: 6, g: [["Design", ["approach", "design", "area"]], ["Sample", ["sampling", "size", "include", "exclude"]], ["Tools", ["tools", "validity", "pilot"]], ["Ethics and analysis", ["eth", "ethics", "plan"]]], f: [
      ["approach", "Approach", "select", APPROACH], ["design", "Study design", "design"], ["area", "Study area", "area"],
      ["include", "Inclusion criteria", "list"], ["exclude", "Exclusion criteria", "list"], ["sampling", "Sampling technique", "select", SAMPLING],
      ["size", "Sample size", "text", null, "For example: 384"], ["tools", "Data collection tools", "multi", TOOLS], ["validity", "Validity and reliability", "area"],
      ["pilot", "Pilot study", "area"], ["eth", "Ethics", "ethics"], ["ethics", "Ethics and consent", "area"], ["plan", "Data analysis plan", "area"]] },
    { k: "data", t: "Data", part: 10, g: [["", ["table"]], ["", ["vars"]], ["Sources", ["primary", "secondary", "secondaryNote"]]], f: [
      ["table", "Your data", "table"], ["vars", "Variables", "vars"], ["primary", "Primary data", "multi", PRIMARY], ["secondary", "Secondary data sources", "multi", SECONDARY],
      ["secondaryNote", "Secondary data details", "area", null, "Name, year, link, contents"]] },
    { k: "results", t: "Results", part: 15, g: [["", ["resultsNote"]]], f: [["resultsNote", "Results", "area"]] },
    { k: "discussion", t: "Discussion", part: 17, g: [["", ["discussion", "conclusion"]], ["", ["recommend", "limits"]]], f: [
      ["discussion", "Discussion", "area"], ["conclusion", "Conclusion", "area"], ["recommend", "Recommendations", "list"], ["limits", "Limitations", "list"]] },
    { k: "refs", t: "References", part: 19, g: [["", ["style", "refs"]]], f: [["style", "Citation style", "select", ["APA 7", "Harvard", "Vancouver", "MLA", "Chicago", "IEEE", "My school’s style"]], ["refs", "References", "area"]] }
  ];
  var OPTIONAL = ["hypotheses", "terms", "secondaryNote"];
  // the ways in: key, name, icon, and for a file: which kinds it can be
  var WAYS = [["scratch", "New topic", "idea"], ["proposal", "My proposal", "doc", "Word, PDF or text"], ["data", "My data", "sheet", "Excel or CSV"], ["chapters", "My chapters", "files", "Word, PDF or text"]];
  var TOOLROWS = [["rs", "Research a question", "research"], ["lib", "Your library", "library"], ["ss", "Sample size", "sample"], ["survey", "Survey links", "survey"], ["iv", "Interviews", "interviews"],
    ["az", "Analyse my data", "analyse"], ["res", "Results and discussion", "results"], ["cc", "Check my citations", "footnotes"], ["rp", "Research path", "path"], ["book", "Research Book", "paper"]];
  var WRITES = [["proposal", "Proposal", "Chapters 1 to 3", "doc"], ["auto", "Full research", "All chapters", "autowrite"], ["res", "Results and discussion", "Chapters 4 and 5", "results"], ["manual", "Write it myself", "Headings and statements", "manualwrite"]];

  /* ------------------------------------------------------------------ kept on this device as it's typed */
  // The work follows the account. The app sets each person's things aside when the next person signs in on this device
  // and puts them back when they sign in again; names starting with "ah_" are the device's own and stay for everyone,
  // so the work is kept under another name (the first version's name moves once), and nothing is written while the
  // app is switching accounts (what's still open belongs to the person who left).
  try { var was = localStorage.getItem(OLD); if (was != null) { if (!localStorage.getItem(KEY)) localStorage.setItem(KEY, was); localStorage.removeItem(OLD); } } catch (e) {}
  function switching() { try { return typeof K78 !== "undefined" && !!K78.switching; } catch (e) { return false; } }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.works) return s; } catch (e) {} return { works: [], cur: "" }; }
  var ST = load();
  function save() { if (switching()) return; try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) { toast(tr("This device is full. Remove some files to keep your research.")); } }
  function cur() { for (var i = 0; i < ST.works.length; i++) if (ST.works[i].id === ST.cur) return ST.works[i]; return null; }
  function newWork(way) { for (var i = 0; i < ST.works.length; i++) if (!Object.keys(ST.works[i].v).some(function (k) { return filled(ST.works[i].v[k]); })) { ST.works.splice(i, 1); break; }   // an empty one is not left behind
    var w = { id: uid(), way: way, at: Date.now(), v: {}, stage: way === "data" || way === "proposal" ? "data" : "topic" }; ST.works.unshift(w); ST.cur = w.id; save(); return w; }
  function val(w, k) { var v = w.v[k]; return v == null ? "" : v; }
  function filled(v) { if (Array.isArray(v)) return v.filter(function (x) { return x && (typeof x === "string" ? x.trim() : Object.keys(x).some(function (k) { return String(x[k] || "").trim(); })); }).length > 0; if (v && typeof v === "object") return !!(v.rows && v.rows.length); return !!String(v || "").trim(); }
  function count(w, s) { var n = 0, t = 0; s.f.forEach(function (f) { if (OPTIONAL.indexOf(f[0]) >= 0 || f[0] === "eth") return; t++; if (filled(w.v[f[0]])) n++; }); return [n, t]; }
  function stageState(w, s) { var c = count(w, s); return c[0] === 0 ? "empty" : c[0] >= c[1] ? "done" : "part"; }
  // where the work goes on: the step last opened while it still has boxes to fill, then the first step that has, then writing
  function nextStage(w) { var left = STAGES.filter(function (s) { return stageState(w, s) !== "done"; }), l = left.filter(function (s) { return s.k === w.stage; })[0] || left[0]; return l ? l.k : "write"; }
  function stageName(k) { return k === "write" ? "Write" : STAGES.filter(function (s) { return s.k === k; })[0].t; }
  function name(w) { return (val(w, "title") || val(w, "topic") || tr("New research")).replace(/\s+/g, " ").slice(0, 120); }

  /* ------------------------------------------------------------------ the page */
  function screen() {
    if ($("screen-rw")) return true;
    var near = $("screen-proof") || $("screen-handout"); if (!near) return false;
    var s = D.createElement("section"); s.className = "screen mini"; s.id = "screen-rw"; s.setAttribute("aria-label", "Research"); s.dataset.mini = "rw";
    s.innerHTML = '<div class="mini-top"><button type="button" class="ai-round mini-x" id="rwX" aria-label="Back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><h1 class="mini-title" id="rwTitle">Research</h1><span class="mini-gap" aria-hidden="true"></span><button type="button" class="x99-guide-btn" id="rwGuide" data-rw="guide" hidden></button><div class="x99-rw-strip" id="rwStrip" hidden></div></div><div class="mini-list x99-rw x99-nokeep" id="rwPage"></div>';
    near.parentNode.insertBefore(s, near.nextSibling);
    $("rwX").addEventListener("click", back);
    $("rwPage").addEventListener("click", click); $("rwStrip").addEventListener("click", click); $("rwGuide").addEventListener("click", click); $("rwPage").addEventListener("input", input); $("rwPage").addEventListener("change", input);
    try { if (typeof MINI !== "undefined") MINI.rw = "Research"; if (typeof BAR_OF !== "undefined") BAR_OF.rw = "home"; } catch (e) {}
    return true;
  }
  // where someone is on this page: start, file (a way in that begins with a file), work (all steps), stage, write. Back
  // goes the way they came: moving along the steps is one place, so it never walks back through each of them.
  var VIEW = { at: "home", stage: "" }, TRAIL = [];
  function top() { try { $("rwPage").scrollTop = 0; window.scrollTo(0, 0); } catch (e) {} }
  function go(at, x, stay) {
    if (!stay) TRAIL.push(VIEW); VIEW = Object.assign({ at: at, stage: at === "write" ? "write" : "" }, x || {});
    if (at !== "home" && at !== "file" && at !== "write" && !cur()) VIEW = { at: "home", stage: "" };   // nothing begun yet: the start (writing opens on its own)
    draw(); top();
  }
  function goStage(k, stay) { var w = cur(); if (!w) return; if (k !== "write") { w.stage = k; save(); } go(k === "write" ? "write" : "stage", { stage: k }, stay || VIEW.at === "stage" || VIEW.at === "write"); }
  function open(where) {
    if (!screen()) return;
    try { switchTab("rw"); } catch (e) {}
    TRAIL = []; VIEW = { at: "home", stage: "" }; go(where || (cur() ? "work" : "home"), null, true);
  }
  window.rwOpen = open;
  // "Research writing" (side list, Tools, Home, films): the ways to write, always. With a research open they write that
  // research; with none they open on their own, as they do from Ramz's panel
  window.rwOpenWriting = function () { open("write"); };
  // the two databases kept here are set aside with each person's things by name too, for browsers that can't list them
  try { if (typeof K78 !== "undefined" && K78.DBS) ["academic-home-projects", "ah-rw-files"].forEach(function (n) { if (K78.DBS.indexOf(n) < 0) K78.DBS.push(n); }); } catch (e) {}
  function back() {
    if (TRAIL.length) { VIEW = TRAIL.pop(); if (VIEW.at !== "home" && VIEW.at !== "file" && VIEW.at !== "write" && !cur()) VIEW = { at: "home", stage: "" }; draw(); return top(); }
    if (VIEW.at === "write" && !cur()) { try { miniClose(); } catch (e) { try { switchTab("home"); } catch (x) {} } return; }   // back where they came from
    if (VIEW.at === "stage" || VIEW.at === "write") return go("work", null, true);
    if (VIEW.at === "file" || (VIEW.at === "work" && ST.works.length > 1)) return go("home", null, true);
    try { miniClose(); } catch (e) { try { switchTab("home"); } catch (x) {} }
  }
  function ic(n) { return '<span class="x99-ic" data-ic="' + n + '" aria-hidden="true"></span>'; }
  function tile(act, v, icon, title, sub) { return '<button type="button" class="x99-rw-tile" data-rw="' + act + '" data-v="' + v + '">' + ic(icon) + "<strong>" + esc(tr(title)) + "</strong>" + (sub ? "<small>" + esc(tr(sub)) + "</small>" : "") + "</button>"; }
  function card(title, inner, cls) { return '<section class="x99-rw-card' + (cls ? " " + cls : "") + '">' + (title ? '<h2 class="x99-rw-h">' + esc(tr(title)) + "</h2>" : "") + inner + "</section>"; }
  // the steps, in every place they show: a ring that fills, a tick when a step is done, the one that is open marked
  function steps(w, how) {
    var one = function (k, i, st, c) {
      var at = VIEW.stage === k && VIEW.at !== "home" && VIEW.at !== "work", n = tr(stageName(k));
      return '<li class="x99-st-' + st + (at ? " at" : "") + '"><button type="button" class="x99-rw-st" data-rw="stage" data-v="' + k + '"' + (at ? ' aria-current="step"' : "") + ' aria-label="' + esc((i < 8 ? i + 1 + ". " : "") + n + (st === "done" ? ", " + tr("Done") : c ? ", " + c[0] + "/" + c[1] : "")) + '"><span class="x99-rw-n" style="--p:' + (c ? Math.round(100 * c[0] / c[1]) : 0) + '">' + (k === "write" ? ic("manualwrite") : st === "done" && !at ? "✓" : i + 1) + '</span><span class="x99-rw-t">' + esc(n) + "</span>" + (c && c[0] && st !== "done" ? '<span class="x99-rw-s">' + c[0] + "/" + c[1] + "</span>" : "") + "</button></li>";
    };
    return '<ol class="x99-rw-steps is-' + how + '">' + STAGES.map(function (s, i) { var c = w ? count(w, s) : null; return one(s.k, i, w ? stageState(w, s) : "empty", c); }).join("") + one("write", 8, "last", null) + "</ol>";
  }
  function refresh() { var w = cur(); if (!w) return; D.querySelectorAll("#screen-rw .x99-rw-steps").forEach(function (o) { var how = (o.className.match(/is-(\w+)/) || [])[1], t = D.createElement("div"); if (how === "grid") return; t.innerHTML = steps(w, how); o.innerHTML = t.firstChild.innerHTML; }); }
  function grow(t) { if (!t || t.tagName !== "TEXTAREA") return; t.style.height = "auto"; t.style.height = Math.max(t.scrollHeight + 2, 46) + "px"; }
  function growAll() { try { D.querySelectorAll("#rwPage textarea").forEach(grow); } catch (e) {} }
  function draw() { draw0(); requestAnimationFrame(growAll); }
  function draw0() {
    var p = $("rwPage"); if (!p) return; var w = cur(), at = VIEW.at, strip = $("rwStrip");
    if (at !== "home" && at !== "file" && at !== "write" && !w) at = VIEW.at = "home";
    $("screen-rw").dataset.at = at; strip.hidden = !w || !(at === "stage" || at === "write"); strip.innerHTML = strip.hidden ? "" : steps(w, "strip");
    var g = $("rwGuide"); g.hidden = at !== "stage"; g.dataset.v = VIEW.stage; g.textContent = tr("Guide");
    $("rwTitle").textContent = tr(at === "home" ? "Research" : at === "file" ? way(VIEW.way)[1] : at === "work" ? "Your research" : at === "write" ? (VIEW.how === "auto" ? "Automatic research writing" : "Research writing") : stageName(VIEW.stage));   // the name it has in the side list, Tools and Home
    p.innerHTML = at === "home" ? homeHtml() : at === "file" ? fileHtml() : !w ? '<div class="x99-rw-main">' + writeHtml(null) + "</div>" : '<div class="x99-rw-two"><aside class="x99-rw-rail' + (at === "work" ? "" : " aside") + '">' + railHtml(w, at === "work") + '</aside><div class="x99-rw-main">' + (at === "work" ? workHtml(w) : at === "write" ? writeHtml(w) : stageHtml(w)) + "</div></div>";
  }
  function way(k) { return WAYS.filter(function (x) { return x[0] === k; })[0] || WAYS[0]; }
  function goOn(w, id) { var n = nextStage(w); return '<button type="button" class="btn btn-primary x99-rw-go" data-rw="goon"' + (id ? ' data-v="' + esc(id) + '"' : "") + "><span>" + esc(tr("Continue")) + "</span><b>" + esc(tr(stageName(n))) + "</b></button>"; }
  /* start: what someone has begun, what they can start with, what comes, the tools */
  function homeHtml() {
    var w = cur() || ST.works[0], h = "";
    if (w) h += card("Your research", '<div class="x99-rw-now"><strong>' + esc(name(w)) + "</strong>" + goOn(w, w.id) + "</div>" + (ST.works.length > 1 ? '<div class="home-list">' + ST.works.filter(function (x) { return x !== w; }).map(function (x) { return '<button type="button" class="home-row x99-rw-row" data-rw="work" data-v="' + esc(x.id) + '"><span class="hr-txt"><strong>' + esc(name(x)) + "</strong><small>" + esc(new Date(x.at).toLocaleDateString()) + '</small></span><span class="x99-rw-s">' + done(x) + "</span></button>"; }).join("") + "</div>" : ""));
    h += card("Start with", '<div class="x99-rw-tiles">' + WAYS.map(function (x) { return tile("way", x[0], x[2], x[1]); }).join("") + "</div>");
    return h + (w ? "" : card("Steps", steps(null, "grid"))) + tools();   // nothing begun yet: what a study goes through
  }
  function done(w) { return STAGES.filter(function (s) { return stageState(w, s) === "done"; }).length + "/" + STAGES.length; }
  function tools() { return card("Tools", '<div class="x99-rw-tools">' + TOOLROWS.map(function (t) { return '<button type="button" class="x99-rw-tool" data-rw="tool" data-v="' + t[0] + '">' + ic(t[2]) + "<span>" + esc(tr(t[1])) + "</span></button>"; }).join("") + "</div>"); }
  /* a way in that begins with a file: what is wanted, before the device's own file list opens */
  function fileHtml() {
    var x = way(VIEW.way);
    return card("", '<div class="x99-rw-file">' + ic(x[2]) + '<button type="button" class="btn btn-primary" data-rw="choose">' + esc(tr("Choose file")) + "</button><small>" + esc(tr(x[3])) + '</small></div><button type="button" class="btn btn-secondary btn-block" data-rw="typeit">' + esc(tr(VIEW.way === "data" ? "Paste a table" : "Type it instead")) + "</button>");
  }
  /* all steps: down the side on a tablet or a laptop, the first thing on the page on a phone */
  function railHtml(w, on) { return card("", '<strong class="x99-rw-name">' + esc(name(w)) + "</strong>" + steps(w, "list") + (on ? goOn(w) : "")); }
  function workHtml(w) {
    return card("", '<label class="x99-rw-lab" for="rwName">' + esc(tr("Research topic")) + '</label><textarea id="rwName" class="x99-rw-in" rows="2" data-k="topic" placeholder="' + esc(tr("For example: Phone use in bed and sleep quality")) + '">' + esc(val(w, "topic")) + '</textarea>' +
      '<div class="x99-rw-acts"><button type="button" class="btn btn-secondary" data-rw="bring">' + esc(tr("Bring in a file")) + '</button><button type="button" class="btn btn-secondary" data-rw="new">' + esc(tr("New research")) + "</button></div>") + tools();
  }
  /* the end of the steps: the ways to write, and every box still empty, each a tap away */
  // first the choice they asked for (Dec 28: "when tapped I want users to now see and choose between automatic and manual
  // research"); Automatic then has its three kinds, Manual opens at once
  function writeHtml(w) {
    var miss = w ? missing(w) : [], auto = VIEW.how === "auto";
    var tiles = auto ? WRITES.filter(function (x) { return x[0] !== "manual"; }).sort(function (a, b) { return (a[0] === "auto" ? 0 : 1) - (b[0] === "auto" ? 0 : 1); }).map(function (x) { return tile("write", x[0], x[3], x[1], x[2]); })
      : [tile("how", "auto", "autowrite", "Automatic research writing", "Ramz writes it after you confirm"), tile("write", "manual", "manualwrite", "Manual research writing", "You choose statements, in batches")];
    return card("", '<div class="x99-rw-tiles' + (auto ? "" : " x99-rw-how") + '">' + tiles.join("") + "</div>") +
      (miss.length ? card("Still missing", missHtml(miss), "x99-rw-misscard") : "") + (w ? nav("write") : "");
  }
  // what is still missing, by step (Dec 28: "a little too crowded"): one row for each step that lacks something, its
  // number and name, then each missing box by name, a tap away from its own place
  function missHtml(miss) {
    var by = {}, order = [];
    miss.forEach(function (m) { if (!by[m[0]]) { by[m[0]] = []; order.push(m[0]); } by[m[0]].push(m); });
    var num = {}; STAGES.forEach(function (st, i) { num[st.k] = i + 1; });
    return '<div class="x99-rw-miss">' + order.map(function (k) {
      return '<div class="x99-rw-mg"><button type="button" class="x99-rw-mh" data-rw="stage" data-v="' + k + '"><span class="x99-rw-mn" aria-hidden="true">' + num[k] + "</span><strong>" + esc(tr(stageName(k))) + "</strong></button>" +
        '<div class="x99-rw-mi">' + by[k].map(function (m) { return '<button type="button" class="x99-rw-mitem" data-rw="goto" data-v="' + m[0] + '" data-k="' + m[1] + '">' + esc(tr(m[2])) + "</button>"; }).join("") + "</div></div>";
    }).join("") + "</div>";
  }
  function nav(k) {
    var all = STAGES.map(function (s) { return s.k; }).concat("write"), i = all.indexOf(k), a = all[i - 1], b = all[i + 1];
    return '<div class="x99-rw-nav">' + (a ? '<button type="button" class="btn btn-secondary x99-rw-prev" data-rw="stage" data-v="' + a + '"><span aria-hidden="true">‹</span>' + esc(tr(stageName(a))) + "</button>" : "") + (b ? '<button type="button" class="btn btn-primary x99-rw-go" data-rw="stage" data-v="' + b + '"><span>' + esc(tr("Next")) + "</span><b>" + esc(tr(stageName(b))) + "</b></button>" : "") + "</div>";
  }
  function missing(w) { var m = []; STAGES.forEach(function (s) { s.f.forEach(function (f) { if (["hypotheses", "terms", "secondaryNote", "resultsNote", "refs", "table", "review", "framework", "pilot", "scope", "eth"].indexOf(f[0]) >= 0) return; if (!filled(w.v[f[0]])) m.push([s.k, f[0], f[1]]); if (f[0] === "ethics" && ethNeedsApproval(w)) m.push([s.k, "eth", "Ethics approval"]); }); }); return m; }

  function fieldHtml(w, f) {
    var k = f[0], lab = tr(f[1]), kind = f[2], v = w.v[k], id = "rwf_" + k, ph = f[4] ? ' placeholder="' + esc(tr(f[4])) + '"' : "";
    var h = '<div class="x99-rw-f' + (/^(text|select|design)$/.test(kind) ? " short" : "") + '" data-f="' + k + '"><label class="x99-rw-lab" for="' + id + '">' + esc(lab) + (OPTIONAL.indexOf(k) >= 0 ? " <small>" + esc(tr("Optional")) + "</small>" : "") + "</label>";
    if (kind === "text") h += '<input id="' + id + '" class="x99-rw-in" data-k="' + k + '" value="' + esc(v || "") + '"' + ph + ">";
    else if (kind === "area") h += '<textarea id="' + id + '" class="x99-rw-in" rows="3" data-k="' + k + '"' + ph + ">" + esc(v || "") + "</textarea>";
    else if (kind === "select") h += '<select id="' + id + '" class="x99-rw-in" data-k="' + k + '"><option value="">' + esc(tr("Choose")) + "</option>" + f[3].map(function (o) { return "<option value=\"" + esc(o) + "\"" + (o === v ? " selected" : "") + ">" + esc(tr(o)) + "</option>"; }).join("") + "</select>";
    else if (kind === "design") h += '<select id="' + id + '" class="x99-rw-in" data-k="' + k + '"><option value="">' + esc(tr("Choose")) + "</option>" + DESIGNS.map(function (g) { return '<optgroup label="' + esc(tr(g[0])) + '">' + g[1].map(function (o) { return "<option value=\"" + esc(o) + "\"" + (o === v ? " selected" : "") + ">" + esc(tr(o)) + "</option>"; }).join("") + "</optgroup>"; }).join("") + "</select>";
    else if (kind === "multi") { var on = Array.isArray(v) ? v : []; h += '<div class="x99-rw-chips" role="group" aria-label="' + esc(lab) + '">' + f[3].map(function (o) { return '<button type="button" class="x99-rw-chip' + (on.indexOf(o) >= 0 ? " on" : "") + '" aria-pressed="' + (on.indexOf(o) >= 0) + '" data-rw="chip" data-k="' + k + '" data-v="' + esc(o) + '">' + esc(tr(o)) + "</button>"; }).join("") + "</div>"; }
    else if (kind === "list") { var l = Array.isArray(v) && v.length ? v : [""]; h += '<div class="x99-rw-list" data-k="' + k + '">' + l.map(function (x, i) { return '<div class="x99-rw-li"><span>' + (i + 1) + '.</span><textarea class="x99-rw-in" rows="1" data-k="' + k + '" data-i="' + i + '" aria-label="' + esc(lab) + " " + (i + 1) + '">' + esc(x) + '</textarea><button type="button" class="x99-rw-del" data-rw="del" data-k="' + k + '" data-i="' + i + '" aria-label="' + esc(tr("Remove")) + '">×</button></div>'; }).join("") + '<button type="button" class="x99-rw-add" data-rw="add" data-k="' + k + '">+ ' + esc(tr("Add")) + "</button></div>"; }
    else if (kind === "figures") { var fg = Array.isArray(v) ? v : []; h += '<div class="x99-rw-figs">' + fg.map(function (x, i) { return '<div class="x99-rw-fig">' + ["n", "what", "place", "year", "src"].map(function (c) { return '<textarea class="x99-rw-in" rows="1" data-k="figures" data-i="' + i + '" data-c="' + c + '" placeholder="' + esc(tr({ n: "Figure, for example 23%", what: "What it measures", place: "Place", year: "Year", src: "Source" }[c])) + '">' + esc(x[c] || "") + '</textarea>'; }).join("") + '<button type="button" class="x99-rw-rm" data-rw="del" data-k="figures" data-i="' + i + '">' + esc(tr("Remove")) + '</button></div>'; }).join("") + '<button type="button" class="x99-rw-add" data-rw="addfig">+ ' + esc(tr("Add a figure")) + "</button></div>"; }
    else if (kind === "vars") { var vs = Array.isArray(v) ? v : []; h += '<div class="x99-rw-vars">' + vs.map(function (x, i) { return '<div class="x99-rw-var"><input class="x99-rw-in" data-k="vars" data-i="' + i + '" data-c="name" value="' + esc(x.name || "") + '" placeholder="' + esc(tr("Variable")) + '"><select class="x99-rw-in" data-k="vars" data-i="' + i + '" data-c="role"><option value="">' + esc(tr("Role")) + "</option>" + ROLES.map(function (o) { return "<option value=\"" + esc(o) + "\"" + (o === x.role ? " selected" : "") + ">" + esc(tr(o)) + "</option>"; }).join("") + '</select><select class="x99-rw-in" data-k="vars" data-i="' + i + '" data-c="type"><option value="">' + esc(tr("Type")) + "</option>" + TYPES.map(function (o) { return "<option value=\"" + esc(o) + "\"" + (o === x.type ? " selected" : "") + ">" + esc(tr(o)) + "</option>"; }).join("") + '</select><textarea class="x99-rw-in" rows="1" data-k="vars" data-i="' + i + '" data-c="measure" placeholder="' + esc(tr("Measure, unit or answers")) + '">' + esc(x.measure || "") + '</textarea><button type="button" class="x99-rw-rm" data-rw="del" data-k="vars" data-i="' + i + '">' + esc(tr("Remove")) + '</button></div>'; }).join("") + '<button type="button" class="x99-rw-add" data-rw="addvar">+ ' + esc(tr("Add a variable")) + "</button></div>"; }
    else if (kind === "ethics") h += ethHtml(w);
    else if (kind === "table") { var t = v && v.rows ? v : null; h += '<div class="x99-rw-tbl">' + (t ? '<p class="x99-rw-meta">' + esc(t.file ? t.file + " · " : "") + esc(tr("{r} rows and {c} columns").replace("{r}", t.excel ? (t.n || 0) : t.rows.length).replace("{c}", t.head.length)) + "</p>" + (t.rows.length ? preview(t) : "") : "") + '<p class="x99-rw-note" role="status" hidden></p>' + '<textarea id="' + id + '" class="x99-rw-in" rows="4" data-k="tablePaste" placeholder="' + esc(tr("Paste a table")) + '"></textarea><div class="x99-rw-acts"><button type="button" class="btn btn-secondary" data-rw="bringdata">' + esc(tr("Choose file")) + "</button>" + (t ? '<button type="button" class="btn btn-secondary" data-rw="cleardata">' + esc(tr("Remove the data")) + "</button>" : "") + "</div></div>"; }
    return h + "</div>";
  }
  function preview(t) { var r = t.rows.slice(0, 5); return '<div class="x99-rw-scroll"><table class="x99-rw-table"><thead><tr>' + t.head.map(function (x) { return "<th>" + esc(x) + "</th>"; }).join("") + "</tr></thead><tbody>" + r.map(function (row) { return "<tr>" + t.head.map(function (_, i) { return "<td>" + esc(row[i]) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>"; }
  function stageHtml(w) {
    var s = STAGES.filter(function (x) { return x.k === VIEW.stage; })[0] || STAGES[0], F = {}; s.f.forEach(function (f) { F[f[0]] = f; });
    var acts = [];
    if (s.k === "topic") acts.push(["suggest-topics", "Suggest", "ramz"]);
    if (s.k === "aim" || s.k === "methods") acts.push(["suggest-plan", "Suggest", "ramz"]);
    if (s.k === "lit") acts.push(["tool", "Find papers", "research", "rs"], ["tool", "Your library", "library", "lib"]);
    if (s.k === "methods") acts.push(["tool", "Sample size", "sample", "ss"]);
    if (s.k === "data") acts.push(["tool", "Survey links", "survey", "survey"], ["tool", "Interviews", "interviews", "iv"], ["toaz", "Analyse my data", "analyse"]);
    if (s.k === "results") acts.push(["toaz", "Analyse my data", "analyse"], ["tores", "Chapters 4 and 5", "results"]);
    if (s.k === "refs") acts.push(["tool", "Check my citations", "footnotes", "cc"], ["tool", "Your library", "library", "lib"]);
    var used = {}, groups = s.g.map(function (g) { g[1].forEach(function (k) { used[k] = 1; }); return g; });
    var rest = s.f.filter(function (f) { return !used[f[0]]; }).map(function (f) { return f[0]; }); if (rest.length) groups = groups.concat([["", rest]]);   // a box in no group still shows
    return (acts.length ? '<div class="x99-rw-help">' + acts.map(function (a) { return '<button type="button" class="x99-rw-aid" data-rw="' + a[0] + '" data-v="' + (a[3] || s.k) + '">' + ic(a[2]) + "<span>" + esc(tr(a[1])) + "</span></button>"; }).join("") + "</div>" : "") +
      groups.map(function (g) { return card(g[0], '<div class="x99-rw-fs">' + g[1].map(function (k) { return fieldHtml(w, F[k]); }).join("") + "</div>"); }).join("") + nav(s.k);
  }

  /* ------------------------------------------------------------------ typing, taps */
  var saveT = null;
  function input(e) {
    var el = e.target, w = cur(); grow(el); if (!w || !el.dataset || !el.dataset.k) return;
    var k = el.dataset.k, i = el.dataset.i, c = el.dataset.c;
    if (k === "eth") { if (c) { w.v.eth = w.v.eth || {}; w.v.eth[c] = el.value; w.at = Date.now(); clearTimeout(saveT); saveT = setTimeout(function () { save(); refresh(); }, 200); } return; }
    if (k === "tablePaste") { if (e.type === "change" || /\n/.test(el.value)) { var t = parseTable(el.value); if (t) { w.v.table = t; el.value = ""; addVars(w, t); save(); draw(); note(tr("Your data is in.")); } } return; }
    if (i != null && c) { w.v[k] = Array.isArray(w.v[k]) ? w.v[k] : []; w.v[k][+i] = w.v[k][+i] || {}; w.v[k][+i][c] = el.value; }
    else if (i != null) { w.v[k] = Array.isArray(w.v[k]) ? w.v[k] : []; w.v[k][+i] = el.value; }
    else w.v[k] = el.value;
    w.at = Date.now(); clearTimeout(saveT); saveT = setTimeout(function () { save(); refresh(); }, 200);
  }
  function click(e) {
    var b = e.target.closest("[data-rw]"); if (!b) return; var a = b.dataset.rw, v = b.dataset.v, w = cur();
    if (a === "way") { if (v === "scratch") { newWork(v); return goStage("topic"); } return go("file", { way: v }); }
    if (a === "choose") return bring(VIEW.way === "data" ? "data" : "doc", VIEW.way);
    if (a === "typeit") { newWork(VIEW.way); TRAIL.pop(); VIEW = { at: "home", stage: "" }; return goStage(VIEW.way === "data" || cur().way === "data" ? "data" : "topic"); }
    if (a === "work") { ST.cur = v; save(); return go("work"); }
    if (a === "goon") { if (v) { ST.cur = v; save(); w = cur(); } return goStage(nextStage(w)); }
    if (a === "new") return go("home");
    if (a === "stage") { if (VIEW.at === "home") newWork("scratch"); return goStage(v); }
    if (a === "goto") { goStage(v); var f = D.querySelector('#rwPage [data-f="' + b.dataset.k + '"]'); if (f) { try { f.scrollIntoView({ block: "center" }); (f.querySelector("input, textarea, select, button") || f).focus({ preventScroll: true }); } catch (x) {} } return; }
    if (a === "how") return go("write", { how: v });
    if (a === "write" && !w) return writeOwn(v);
    if (!w && a !== "tool") return;
    if (a === "chip") { var l = Array.isArray(w.v[b.dataset.k]) ? w.v[b.dataset.k] : []; var at = l.indexOf(v); if (at >= 0) l.splice(at, 1); else l.push(v); w.v[b.dataset.k] = l; save(); refresh(); b.classList.toggle("on"); b.setAttribute("aria-pressed", at < 0); return; }
    if (a === "add") { var k = b.dataset.k; w.v[k] = Array.isArray(w.v[k]) ? w.v[k] : []; if (!w.v[k].length) w.v[k].push(""); w.v[k].push(""); save(); draw(); focusLast(k); return; }
    if (a === "addfig") { w.v.figures = (w.v.figures || []).concat([{}]); save(); return draw(); }
    if (a === "addvar") { w.v.vars = (w.v.vars || []).concat([{}]); save(); return draw(); }
    if (a === "del") { var dk = b.dataset.k; if (Array.isArray(w.v[dk])) { w.v[dk].splice(+b.dataset.i, 1); save(); draw(); } return; }
    if (a === "cleardata") { delete w.v.table; dropFile(w.id); save(); return draw(); }
    if (a === "eth") return ethTap(w, b);
    if (a === "ethwrite") return ethWrite(w);
    if (a === "ethform") return ethForm(w);
    if (a === "bring") return bring("doc");
    if (a === "bringdata") return bring("data");
    if (a === "tool") return tool(v);
    if (a === "guide") return guide(v);
    if (a === "suggest-topics") return suggestTopics(w);
    if (a === "suggest-plan") return suggestPlan(w);
    if (a === "toaz") return toAnalysis(w);
    if (a === "tores" || (a === "write" && v === "res")) return toResults(w);
    if (a === "write") return write(w, v);
  }
  // the ways to write with no research open: each opens on its own, as from Ramz's panel, and asks what it needs
  function writeOwn(v) {
    try {
      if (v === "auto") return openAutoResearch();
      if (v === "manual") return openManualResearch();
      if (v === "res") return resOpen();
      if (v === "proposal") return briefOpen("auto", { fresh: true, seed: { tpl: "proposal54", piece: "proposal", pieceSet: true } });
    } catch (e) { toast(tr("Research writing didn’t open. Try again.")); }
  }
  function focusLast(k) { try { var l = D.querySelectorAll('#rwPage textarea[data-k="' + k + '"]'); l[l.length - 1].focus(); } catch (e) {} }
  function tool(v) {
    var go = { rs: function () { openResearch(); }, lib: function () { openLibrary(); }, ss: function () { ssOpen(); }, survey: function () { v75Open(); }, iv: function () { ivOpen(); }, az: function () { azOpen(); }, res: function () { resOpen(); }, cc: function () { ccOpen(); }, rp: function () { rpOpen(); }, book: function () { openHandout(); } }[v];
    try { go && go(); } catch (e) { toast(tr("That didn’t open. Try again.")); }
  }

  /* ------------------------------------------------------------------ bringing in a file */
  function bring(kind, fresh) {
    var inp = D.createElement("input"); inp.type = "file";
    inp.accept = kind === "data" ? ".csv,.tsv,.txt,.xlsx,.xlsm" : ".docx,.doc,.pdf,.txt,.md,.odt,.rtf";
    inp.style.cssText = "position:fixed;left:-9999px;opacity:0"; D.body.appendChild(inp);   // iPhone drops a file box that isn't on the page
    inp.onchange = function () { var f = inp.files && inp.files[0]; if (f) { if (fresh) { newWork(fresh); TRAIL = [{ at: "home", stage: "" }]; } (kind === "data" ? readData : readDoc)(f); } setTimeout(function () { inp.remove(); }, 1000); };
    inp.click();
  }
  function busy(on, msg) { var b = $("x99RwBusy"); if (!b) { b = D.createElement("div"); b.id = "x99RwBusy"; b.setAttribute("role", "status"); D.body.appendChild(b); } b.hidden = !on; b.textContent = msg || ""; }
  function readDoc(f) {
    var w = cur() || newWork("proposal");
    busy(true, tr("Reading {f}…").replace("{f}", f.name));
    var fd = new FormData(); fd.append("file", f, f.name); fd.append("limit", "150000");
    authFetch("/api/extract-text", { method: "POST", body: fd }, 90000).then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || ""); return d; }); }).then(function (d) {
      busy(false); var got = fromText(w, d.text || ""); save(); go("work", null, true);
      toast(got ? tr("{n} parts filled from {f}").replace("{n}", got).replace("{f}", f.name) : tr("No headings found in {f}. Type or paste each part.").replace("{f}", f.name));
    }).catch(function (e) { busy(false); toast((e && e.message) || tr("That file couldn’t be read. Try a Word or PDF file.")); });
  }
  // the headings people use, matched to the fields
  var HEADS = [
    [/^(statement of (the )?problem|problem statement|research problem|the problem)\b/i, "problem"], [/^(background( of| to)? the study|background|introduction)\b/i, "background"],
    [/^(general|main|broad) objective/i, "main"], [/^(aim|aims)( of the study)?$/i, "main"], [/^specific objectives?/i, "specific"], [/^(objectives? of the study|research objectives?|objectives?)$/i, "specific"],
    [/^research questions?/i, "questions"], [/^(research )?hypothes[ie]s/i, "hypotheses"], [/^significance|^importance of the study|^justification|^rationale/i, "significance"],
    [/^scope|^delimitation/i, "scope"], [/^(operational )?definitions? of (key )?terms|^key terms/i, "terms"], [/^literature review|^review of (related )?literature|^empirical review/i, "review"],
    [/^(theoretical|conceptual) framework|^theory/i, "framework"], [/^(research|study) design|^design of the study/i, "design"], [/^(study|research) (area|setting|site)|^setting/i, "area"],
    [/^(study|target) population|^population/i, "population"], [/^inclusion criteria/i, "include"], [/^exclusion criteria/i, "exclude"],
    [/^sampling (technique|procedure|method)|^sampling/i, "sampling"], [/^sample size/i, "size"], [/^(data collection )?(instrument|tools?)|^instrumentation/i, "toolsText"],
    [/^validity|^reliability/i, "validity"], [/^pilot/i, "pilot"], [/^ethic/i, "ethics"], [/^(method of )?data analysis|^analysis plan/i, "plan"],
    [/^results|^findings|^presentation of (results|findings)/i, "resultsNote"], [/^discussion/i, "discussion"], [/^conclusions?/i, "conclusion"], [/^recommendations?/i, "recommend"],
    [/^limitations?/i, "limits"], [/^references|^bibliography|^works cited/i, "refs"]
  ];
  var LISTS = { specific: 1, questions: 1, hypotheses: 1, terms: 1, include: 1, exclude: 1, recommend: 1, limits: 1 };
  function fromText(w, text) {
    var lines = String(text).replace(/\r/g, "").split("\n").map(function (l) { return l.trim(); }), at = null, buf = {}, n = 0, first = "", begun = false;   // the title is a line before the first heading, never a heading
    lines.forEach(function (l) {
      if (!l) return; var may = !begun && !first && l.length > 8 && l.length < 220; if (may) first = l;
      if (/^chapter\s+(\w+)\s*[:.\-–]?\s*[A-Za-z ]{0,60}$/i.test(l) && !HEADS.some(function (x) { return x[0].test(l.replace(/^chapter\s+\w+[:.\s\-–]*/i, "")); })) { at = null; begun = true; if (may) first = ""; return; }
      var h = l.replace(/^(chapter\s+\w+[:.\s\-–]*)?(\d+(\.\d+)*\.?\s*)?/i, "").replace(/[:.]$/, "").trim();
      if (h.length < 70) { for (var i = 0; i < HEADS.length; i++) if (HEADS[i][0].test(h)) { at = HEADS[i][1]; buf[at] = buf[at] || []; begun = true; if (may) first = ""; return; } }
      if (at) buf[at].push(l);
    });
    Object.keys(buf).forEach(function (k) {
      var b = buf[k]; if (!b.length) return;
      if (k === "toolsText") { var tx = b.join(" ").toLowerCase(), on = TOOLS.filter(function (t) { return tx.indexOf(t.split(" ")[0].toLowerCase()) >= 0; }); if (on.length && !filled(w.v.tools)) { w.v.tools = on; n++; } return; }
      if (k === "design") { if (!filled(w.v.design)) { var dx = b.join(" ").toLowerCase(), hit = ""; DESIGNS.forEach(function (g) { g[1].forEach(function (o) { if (!hit && dx.indexOf(o.split(" (")[0].toLowerCase().split(" ")[0]) >= 0 && dx.indexOf(o.toLowerCase().split(" ").slice(-1)[0]) >= 0) hit = o; }); }); if (hit) { w.v.design = hit; n++; } } return; }
      if (k === "sampling") { if (!filled(w.v.sampling)) { var sx = b.join(" ").toLowerCase(), sh = SAMPLING.filter(function (o) { return sx.indexOf(o.toLowerCase().split(" ")[0]) >= 0 && sx.indexOf("sampl") >= 0; })[0]; if (sh) { w.v.sampling = sh; n++; } } return; }
      if (filled(w.v[k])) return;
      if (LISTS[k]) { w.v[k] = b.map(function (x) { return x.replace(/^([ivx]+\)|\d+[.)]|[a-z][.)]|[-•●▪*])\s*/i, ""); }).filter(function (x) { return x.length > 3; }).slice(0, 15); }
      else if (k === "size") { var m = b.join(" ").match(/\b(\d{2,6})\b/); w.v.size = m ? m[1] : b.join(" ").slice(0, 200); }
      else w.v[k] = b.join("\n").slice(0, 12000);
      n++;
    });
    if (!filled(w.v.topic) && first) { w.v.topic = first.slice(0, 300); n++; }
    if (!filled(w.v.title) && first) w.v.title = first.slice(0, 300);
    if (!filled(w.v.setting) && filled(w.v.area)) w.v.setting = String(w.v.area).split("\n")[0].slice(0, 300);
    if (buf.resultsNote || buf.discussion) w.chapters = true;
    return n;
  }
  function parseTable(text) {
    var t = String(text || "").replace(/\r/g, "").trim(); if (!t || t.indexOf("\n") < 0) return null;
    var lines = t.split("\n").filter(function (l) { return l.trim(); }), sep = lines[0].indexOf("\t") >= 0 ? "\t" : (lines[0].split(";").length > lines[0].split(",").length ? ";" : ",");
    var split = function (l) { var out = [], cur = "", q = false; for (var i = 0; i < l.length; i++) { var c = l[i]; if (c === '"') { if (q && l[i + 1] === '"') { cur += '"'; i++; } else q = !q; } else if (c === sep && !q) { out.push(cur); cur = ""; } else cur += c; } out.push(cur); return out.map(function (x) { return x.trim(); }); };
    var head = split(lines[0]), rows = lines.slice(1).map(split); if (head.length < 1 || !rows.length) return null;
    return { head: head, rows: rows.slice(0, 20000), at: Date.now() };
  }
  function guessType(t, i) {
    var vals = t.rows.map(function (r) { return r[i]; }).filter(function (x) { return x !== "" && x != null; }).slice(0, 300); if (!vals.length) return "";
    var nums = vals.filter(function (x) { return /^-?\d+([.,]\d+)?$/.test(x); }).length / vals.length, uniq = {}; vals.forEach(function (x) { uniq[String(x).toLowerCase()] = 1; }); var u = Object.keys(uniq).length;
    if (u <= 2) return TYPES[2]; if (nums > 0.9) return u <= 7 && vals.every(function (x) { return /^\d$/.test(x); }) ? TYPES[5] : TYPES[4]; if (u <= 12) return TYPES[0]; return TYPES[7];
  }
  function addVars(w, t) { var have = {}; (w.v.vars || []).forEach(function (x) { have[(x.name || "").toLowerCase()] = 1; }); w.v.vars = (w.v.vars || []).concat(t.head.filter(function (h) { return h && !have[h.toLowerCase()]; }).map(function (h) { return { name: h, type: guessType(t, t.head.indexOf(h)) }; })); }
  // a data file brought in is kept on this device with its research, so it can go on to the analysis after a refresh
  function idb(fn) {
    return new Promise(function (ok, no) {
      try { var r = indexedDB.open("ah-rw-files", 1); r.onupgradeneeded = function () { r.result.createObjectStore("f"); };
        r.onsuccess = function () { var db = r.result, t = db.transaction("f", fn.mode || "readonly"), q = fn(t.objectStore("f")); t.oncomplete = function () { db.close(); ok(q && q.result); }; t.onerror = t.onabort = function () { db.close(); no(t.error); }; };
        r.onerror = function () { no(r.error); };
      } catch (e) { no(e); }
    });
  }
  function keepFile(id, f) { var put = function (st) { return st.put(f, id); }; put.mode = "readwrite"; return idb(put).catch(function () {}); }
  function getFile(id) { return idb(function (st) { return st.get(id); }).catch(function () { return null; }); }
  function dropFile(id) { var del = function (st) { return st.delete(id); }; del.mode = "readwrite"; return idb(del).catch(function () {}); }
  var KIND = { number: "Number with a unit", scale: "Scale score (Likert)", binary: "Yes or no", category: "Category, no order" };
  function readData(f) {
    var w = cur() || newWork("data");
    if (/\.(xlsx|xlsm|xls)$/i.test(f.name)) {
      keepFile(w.id, f);
      w.v.table = { head: [], rows: [], file: f.name, excel: true, at: Date.now() }; save();
      busy(true, tr("Reading {f}…").replace("{f}", f.name));
      var fd = new FormData(); fd.append("file", f, f.name); fd.append("spec", "{}");
      authFetch("/api/analysis/columns", { method: "POST", body: fd }, 90000).then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || ""); return d; }); }).then(function (d) {
        busy(false); var cols = d.columns || [];
        w.v.table.head = cols.map(function (c) { return c.label; }); w.v.table.n = d.n || 0;
        var have = {}; (w.v.vars || []).forEach(function (x) { have[(x.name || "").toLowerCase()] = 1; });
        w.v.vars = (w.v.vars || []).concat(cols.filter(function (c) { return c.label && !have[c.label.toLowerCase()]; }).map(function (c) { return { name: c.label, type: KIND[c.kind] || "" }; }));
        save(); go("stage", { stage: "data" }, true); note(tr("Your data is in."));
      }).catch(function (e) { busy(false); save(); go("stage", { stage: "data" }, true); note((e && e.message) || tr("{f} is ready").replace("{f}", f.name)); });
      return;
    }
    var rd = new FileReader(); rd.onload = function () { var t = parseTable(rd.result); if (!t) return note(tr("That file has no table that could be read.")); t.file = f.name; w.v.table = t; addVars(w, t); save(); go("stage", { stage: "data" }, true); note(tr("Your data is in.")); }; rd.readAsText(f);
  }
  // a short message that sits in the page, under the data, never over the choices
  function note(m) { var n = D.querySelector("#rwPage .x99-rw-note"); if (!n) { toast(m); return; } n.textContent = m; n.hidden = false; clearTimeout(note.t); note.t = setTimeout(function () { n.hidden = true; }, 6000); }
  function dataFile(w) {
    var t = w.v.table; if (!t) return Promise.resolve(null);
    if (t.excel) return getFile(w.id);
    if (!t.rows || !t.rows.length) return Promise.resolve(null);
    var q = function (x) { x = String(x == null ? "" : x); return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; };
    var csv = [t.head.map(q).join(",")].concat(t.rows.map(function (r) { return t.head.map(function (_, i) { return q(r[i]); }).join(","); })).join("\n");
    try { return Promise.resolve(new File([csv], (t.file || "my-data").replace(/\.[a-z]+$/i, "") + ".csv", { type: "text/csv" })); } catch (e) { return Promise.resolve(null); }
  }
  function putFile(inp, f) { try { if (!inp || !f) return false; var dt = new DataTransfer(); dt.items.add(f); inp.files = dt.files; inp.dispatchEvent(new Event("change", { bubbles: true })); return true; } catch (e) { return false; } }
  function waitFor(sel, ms) { return new Promise(function (ok) { var t0 = Date.now(); (function look() { var e = D.querySelector(sel); if (e) return ok(e); if (Date.now() - t0 > ms) return ok(null); setTimeout(look, 150); })(); }); }
  function toAnalysis(w) {
    dataFile(w).then(function (f) {
      try { azOpen(); } catch (e) { return; }
      if (!f) return;
      waitFor("#az80File", 4000).then(function (inp) { if (!putFile(inp, f)) toast(tr("Choose your data file in Analyse my data.")); });
    });
  }
  // Results and discussion: the study's details are filled in, and its data step takes the file as soon as it shows
  var PEND = null;
  function toResults(w) {
    dataFile(w).then(function (f) {
      try { resOpen(); } catch (e) { return; }
      PEND = f;
      setTimeout(function () {
        try { if (typeof R70 !== "undefined" && R70.view === "home") { var b = D.querySelector("#screen-results .btn-primary"); b && b.click(); } } catch (e) {}
        setTimeout(function () {
          var set = function (id, v) { var e = $(id); if (e && !e.value && v) { e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); } };
          set("r70Title", val(w, "title") || val(w, "topic")); set("r70Aim", val(w, "main"));
          set("r70Obj", (w.v.specific || []).filter(Boolean).join("\n")); set("r70Who", val(w, "population")); set("r70Place", val(w, "setting") || val(w, "area"));
        }, 500);
      }, 600);
    });
  }
  new MutationObserver(function () { if (!PEND) return; var inp = D.getElementById("r70File"); if (inp && inp.getClientRects) { var f = PEND; PEND = null; setTimeout(function () { putFile(inp, f); }, 200); } }).observe(D.documentElement, { childList: true, subtree: true });

  /* ------------------------------------------------------------------ Ramz's suggestions (the same calls research writing uses) */
  function about(w) { return [val(w, "level"), val(w, "field"), val(w, "work")].filter(Boolean).join(", "); }
  function suggestTopics(w) {
    var seed = val(w, "topic") || val(w, "field"); if (!seed.trim()) return toast(tr("Type a topic or field first."));
    busy(true, tr("Ramz is finding topics…"));
    authFetch("/api/brief/topics", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ interest: seed, kind: "auto", about: about(w) }) }, 50000).then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || ""); return d; }); }).then(function (d) {
      busy(false); var l = (d.topics || []).slice(0, 5); if (!l.length) return toast(tr("No topics came back. Try other words."));
      pick(tr("Suggested topics"), l.map(function (x) { return [x.t, x.why]; }), function (t) { w.v.topic = t; save(); draw(); });
    }).catch(function (e) { busy(false); toast((e && e.message) || tr("Ramz couldn’t suggest topics just now. Try again.")); });
  }
  function suggestPlan(w) {
    if (!val(w, "topic").trim()) return toast(tr("Type the research topic first."));
    busy(true, tr("Ramz is drafting…"));
    var given = { title: val(w, "title"), general: val(w, "main"), specific: (w.v.specific || []).filter(Boolean), setting: val(w, "setting"), population: val(w, "population"), design_other: val(w, "design") };
    authFetch("/api/brief/plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic: val(w, "topic"), about: about(w), place: val(w, "setting"), given: given }) }, 50000).then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || ""); return d; }); }).then(function (d) {
      busy(false);
      var put = function (k, x) { if (x && (Array.isArray(x) ? x.length : String(x).trim()) && !filled(w.v[k])) w.v[k] = x; };
      put("title", d.title); put("main", d.general); put("specific", d.specific); put("questions", d.questions); put("gap", d.gap);
      var dn = { quant_cross: "Descriptive cross-sectional survey", quant_corr: "Correlational study", quant_exp: "Quasi-experimental study", qual_phenom: "Phenomenology", qual_case: "Case study", mixed: "Convergent mixed methods" }[d.design];
      put("design", dn);
      var sn = { stratified: "Stratified random sampling", simple_random: "Simple random sampling", systematic: "Systematic sampling", cluster: "Cluster sampling", convenience: "Convenience sampling", purposive: "Purposive sampling", snowball: "Snowball sampling", census: "Everyone in the population (census)" }[d.sampling];
      put("sampling", sn);
      var tn = { questionnaire: ["Questionnaire"], interview: ["Interview guide"], focus_group: ["Focus group guide"], observation: ["Observation checklist"], records: ["Records review form"], questionnaire_interview: ["Questionnaire", "Interview guide"] }[d.instrument];
      put("tools", tn);
      if (!filled(w.v.approach) && dn) w.v.approach = /mixed/i.test(dn) ? APPROACH[2] : /Phenomenology|Case study/.test(dn) ? APPROACH[1] : APPROACH[0];
      save(); draw(); toast(tr("Suggestions added"));
    }).catch(function (e) { busy(false); toast((e && e.message) || tr("Ramz couldn’t draft this just now. Try again.")); });
  }
  function pick(title, items, done) {
    var s = sheet(title, '<div class="home-list">' + items.map(function (x, i) { return '<button type="button" class="home-row" data-pick="' + i + '"><span class="hr-txt"><strong>' + esc(x[0]) + "</strong>" + (x[1] ? "<small>" + esc(x[1]) + "</small>" : "") + "</span></button>"; }).join("") + "</div>");
    s.onclick = function (e) { var b = e.target.closest("[data-pick], .mini-x"); if (!b) return; s.hidden = true; if (b.dataset.pick) done(items[+b.dataset.pick][0]); };
  }
  function sheet(title, html) {
    var s = $("x99RwSheet"); if (!s) { s = D.createElement("div"); s.id = "x99RwSheet"; s.className = "screen mini active"; s.setAttribute("role", "dialog"); s.setAttribute("aria-modal", "true"); D.body.appendChild(s); }
    s.setAttribute("aria-label", title); s.innerHTML = '<div class="mini-top"><button type="button" class="ai-round mini-x" aria-label="' + esc(tr("Back")) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><h1 class="mini-title">' + esc(title) + '</h1><span class="mini-gap" aria-hidden="true"></span></div><div class="mini-list x99-rw"><section class="x99-rw-card">' + html + "</section></div>";
    s.hidden = false; s.scrollTop = 0; try { s.querySelector(".mini-x").focus({ preventScroll: true }); } catch (e) {} return s;
  }
  window.x99Sheet = sheet;

  /* ------------------------------------------------------------------ 12.0: ethics, answered once
     The owner, 31 Dec 2026 18:07: "How can I make the entire research features highly ethical and extremely easy to use?",
     and 1 Jan 2027 11:12: "Yes do it". A few taps in Methods (who takes part, extra care, how they agree, recording,
     names, the ethics committee's approval, how long the data are kept, who to contact) write the ethics section and the
     information sheet and consent form, and they are used by Survey links (what people agree to), Interviews (a
     permission step before the first question) and the proposal's consent form. Every line can still be changed. A
     missing approval is a reminder under "Still missing", never a lock. Fits any kind of study, country and committee:
     nothing here names a country, a law or a number of years the person didn't give. */
  var ETH = [
    ["who", "Taking part", 1, [["adults", "Adults"], ["children", "Children, under 18"], ["both", "Adults and children"], ["none", "No people, records only"]]],
    ["care", "Extra care", 0, [["sensitive", "Sensitive topic"], ["patients", "Patients or people in care"], ["own", "My own students or staff"]]],
    ["consent", "Agreement", 1, [["written", "Signed"], ["spoken", "Said aloud, recorded"], ["online", "Ticked online"], ["none", "Not needed"]]],
    ["rec", "Recording", 0, [["audio", "Audio"], ["video", "Video"], ["photos", "Photos"]]],
    ["names", "Names", 1, [["anon", "Anonymous"], ["codes", "Codes, not names"], ["named", "Named, with permission"]]],
    ["appr", "Ethics approval", 1, [["approved", "Approved"], ["applied", "Applied"], ["notyet", "Not yet"], ["notneeded", "Not needed"]]]
  ];
  var ETH_TEXT = [["body", "Ethics committee", "University ethics committee"], ["num", "Approval number", ""], ["contact", "Researcher contact", "Phone or email"], ["sup", "Supervisor", ""], ["keep", "Data kept for", "For example: five years"]];
  function eth(w) { return (w && w.v && w.v.eth) || {}; }
  function people(E) { return E.who && E.who !== "none"; }
  function ethNeedsApproval(w) { var E = eth(w); return !!E.who && E.appr !== "approved" && E.appr !== "notneeded"; }
  function ethPlain(E) { var o = {}; ["who", "care", "consent", "rec", "names", "appr", "body", "num", "keep"].forEach(function (k) { if (E[k] && (!Array.isArray(E[k]) || E[k].length)) o[k] = E[k]; }); return o; }
  function ethRow(E, r) {
    var on = function (v) { return r[2] ? E[r[0]] === v : (E[r[0]] || []).indexOf(v) >= 0; };
    return '<div class="x99-eth-row"><span class="x99-eth-lab" id="rwEth_' + r[0] + '">' + esc(tr(r[1])) + '</span><div class="x99-rw-chips" role="' + (r[2] ? "radiogroup" : "group") + '" aria-labelledby="rwEth_' + r[0] + '">' + r[3].map(function (o) {
      return '<button type="button" class="x99-rw-chip' + (on(o[0]) ? " on" : "") + '" ' + (r[2] ? 'role="radio" aria-checked="' + on(o[0]) + '"' : 'aria-pressed="' + on(o[0]) + '"') + ' data-rw="eth" data-e="' + r[0] + '" data-v="' + o[0] + '">' + esc(tr(o[1])) + "</button>";
    }).join("") + "</div></div>";
  }
  function ethHtml(w) {
    var E = eth(w), rows = ETH.filter(function (r) { return people(E) || (r[0] !== "consent" && r[0] !== "rec" && r[0] !== "care"); });
    var txt = ETH_TEXT.filter(function (t) { return (t[0] !== "num" || E.appr === "approved") && (t[0] !== "body" || E.appr !== "notneeded"); });
    return '<div class="x99-eth">' + rows.map(function (r) { return ethRow(E, r); }).join("") +
      '<div class="x99-eth-fs">' + txt.map(function (t) { return '<label class="x99-eth-f' + (t[0] === "body" ? " x99-eth-wide" : "") + '"><span class="x99-eth-lab">' + esc(tr(t[1])) + '</span><input class="x99-rw-in" data-k="eth" data-c="' + t[0] + '" value="' + esc(E[t[0]] || "") + '"' + (t[2] ? ' placeholder="' + esc(tr(t[2])) + '"' : "") + "></label>"; }).join("") + "</div>" +
      (E.who ? '<div class="x99-rw-acts"><button type="button" class="btn btn-primary" data-rw="ethwrite">' + esc(tr("Write the section")) + '</button>' + (people(E) ? '<button type="button" class="btn btn-secondary" data-rw="ethform">' + esc(tr("Consent form")) + "</button>" : "") + "</div>" : "") + "</div>";
  }
  function ethTap(w, b) {
    var E = w.v.eth = w.v.eth || {}, k = b.dataset.e, v = b.dataset.v, r = ETH.filter(function (x) { return x[0] === k; })[0]; if (!r) return;
    if (r[2]) E[k] = E[k] === v ? "" : v; else { var l = Array.isArray(E[k]) ? E[k] : []; var at = l.indexOf(v); if (at >= 0) l.splice(at, 1); else l.push(v); E[k] = l; }
    if (k === "who" && E.who === "none" && !E.consent) E.consent = "none";
    w.at = Date.now(); save(); refresh();
    var f = D.querySelector('#rwPage [data-f="eth"]'); if (f) { var t = D.createElement("div"); t.innerHTML = fieldHtml(w, ["eth", "Ethics", "ethics"]); f.parentNode.replaceChild(t.firstChild, f); }
    var again = D.querySelector('#rwPage [data-rw="eth"][data-e="' + k + '"][data-v="' + v + '"]'); if (again) try { again.focus({ preventScroll: true }); } catch (e) {}
  }
  function fill(s, o) { s = tr(s); Object.keys(o || {}).forEach(function (k) { s = s.split("{" + k + "}").join(o[k]); }); return s; }
  function recWords(E) {
    var l = (E.rec || []).map(function (r) { return tr({ audio: "audio", video: "video", photos: "photos" }[r]); }).filter(Boolean);
    return l.length < 2 ? l[0] || "" : l.slice(0, -1).join(", ") + " " + tr("and") + " " + l[l.length - 1];
  }
  function committee(E) { return E.body || tr("the institution’s ethics committee"); }
  function approvalLine(E) {
    if (E.appr === "approved") return fill("Ethical approval was given by {b}.", { b: committee(E) }) + (E.num ? " " + fill("The approval number is {n}.", { n: E.num }) : "");
    if (E.appr === "applied") return fill("Ethical approval has been sought from {b}, and no data will be collected until it is given.", { b: committee(E) });
    if (E.appr === "notneeded") return tr("No ethical approval is needed for this study under the institution’s rules.");
    return fill("Ethical approval will be sought from {b} before any data are collected.", { b: committee(E) });
  }
  function ethSection(w) {
    var E = eth(w); if (!E.who) return "";
    var care = E.care || [], p = [];
    if (!people(E)) {
      p.push(tr("The study uses existing records, and no one is asked to take part."));
      p.push(tr("Permission to use the records will be obtained from those who hold them, and no report will show who anyone is."));
      p.push(approvalLine(E));
    } else {
      p.push(approvalLine(E) + " " + tr("Permission will also be obtained from the heads of the places where the data are collected."));
      p.push({ written: tr("Each participant will receive an information sheet and will sign a consent form before taking part."),
        spoken: tr("The information will be read to each participant, and their agreement will be given aloud and recorded."),
        online: tr("The survey opens with the information, and participants tick to agree before the first question."),
        none: tr("Only existing records are used, so no one is asked to take part.") }[E.consent] || tr("Each participant will receive an information sheet and will sign a consent form before taking part."));
      if (E.who === "children" || E.who === "both") p.push(tr("For participants under 18, a parent or guardian will give written consent, and each child will be asked to agree in words they understand. A child who does not want to take part will not be included."));
      p.push(tr("Taking part is voluntary. Participants may skip any question or stop at any time, with no penalty."));
      if ((E.rec || []).length) p.push(fill("With permission, the sessions will be recorded ({r}). Anyone who does not want to be recorded can still take part.", { r: recWords(E) }));
      if (care.indexOf("sensitive") >= 0) p.push(tr("Some questions touch on personal matters. Participants may skip them, and the researcher will say where to find support."));
      if (care.indexOf("patients") >= 0) p.push(tr("Taking part or not will not affect anyone’s care."));
      if (care.indexOf("own") >= 0) p.push(tr("Taking part or not will not affect anyone’s marks, grades or work."));
      p.push({ anon: tr("No names are collected, and no report will show who took part."),
        codes: tr("Names will be replaced with codes. The list that links codes to names will be kept apart and seen only by the researcher."),
        named: tr("A participant is named only with their written permission; otherwise a code is used.") }[E.names] || tr("Answers will be kept confidential, and no report will show who took part."));
    }
    p.push(E.keep ? fill("The data will be stored securely, seen only by the research team, kept for {k}, then destroyed.", { k: E.keep }) : tr("The data will be stored securely and seen only by the research team."));
    return p.join(" ");
  }
  function ethWrite(w) {
    var t = ethSection(w); if (!t) return; var was = val(w, "ethics");
    w.v.ethics = t; w.at = Date.now(); save(); draw();
    var f = D.querySelector('#rwPage [data-f="ethics"]'); if (f) try { f.scrollIntoView({ block: "center" }); } catch (e) {}
    if (was && was.trim() && was !== t) undo(tr("Section written"), function () { w.v.ethics = was; save(); draw(); }); else toast(tr("Section written"));
  }
  function undo(msg, back) {
    toast(msg); var n = D.getElementById("toast"); if (!n) return;
    var b = D.createElement("button"); b.type = "button"; b.className = "x99-eth-undo"; b.textContent = tr("Undo");
    b.addEventListener("click", function () { back(); n.classList.remove("show"); }); n.appendChild(document.createTextNode(" ")); n.appendChild(b);
  }
  // the information sheet and consent form, from the choices and the study's own boxes: [heading, paragraph]
  function ethForm(w) {
    var E = eth(w), title0 = val(w, "title") || val(w, "topic"), F;
    if (E.who === "both") {   // adults and children: a form for the adults, then one for the parents of those under 18
      var A = ethParts(w, false), C = ethParts(w, true);
      A[0][0] = tr("For adult participants"); C[0][0] = tr("For parents or guardians of participants under 18"); F = A.concat(C);
    } else F = ethParts(w, E.who === "children");
    ethSheet(F, title0);
  }
  function ethParts(w, kids) {
    var E = eth(w), title = val(w, "title") || val(w, "topic"), tools = w.v.tools || [];
    var task = tools.indexOf("Interview guide") >= 0 || tools.indexOf("Focus group guide") >= 0 ? tr("take part in an interview") : tools.indexOf("Questionnaire") >= 0 ? tr("answer a questionnaire") : tools.indexOf("Test or examination") >= 0 ? tr("take a short test") : tools.indexOf("Measuring device or laboratory test") >= 0 ? tr("have some measurements taken") : tr("take part in the study");
    var F = [["", fill(kids ? "Dear parent or guardian. You and your child are invited to take part in a study titled “{t}”." : "You are invited to take part in a study titled “{t}”.", { t: title })]];
    if (val(w, "main")) F.push([tr("Purpose of the study"), val(w, "main")]);
    F.push([tr("What taking part means"), fill(kids ? "Your child will be asked to {x}." : "You will be asked to {x}.", { x: task }) + ((E.rec || []).length ? " " + fill("With permission, the session will be recorded ({r}). You may say no to this and still take part.", { r: recWords(E) }) : "")]);
    F.push([tr("Voluntary participation"), tr(kids ? "Taking part is your and your child’s choice. Your child may skip any question or stop at any time, with no penalty." : "Taking part is your choice. You may skip any question or stop at any time, and nothing happens if you stop.")]);
    F.push([tr("Confidentiality"), ({ anon: tr("No names are collected, and no report will show who took part."), codes: tr("Names will be replaced with codes. The list that links codes to names will be kept apart and seen only by the researcher."), named: tr("A participant is named only with their written permission; otherwise a code is used.") }[E.names] || tr("Answers will be kept confidential, and no report will show who took part.")) + " " + (E.keep ? fill("The data will be stored securely, seen only by the research team, kept for {k}, then destroyed.", { k: E.keep }) : tr("The data will be stored securely and seen only by the research team."))]);
    var risk = (E.care || []).indexOf("sensitive") >= 0 ? tr("Some questions are about personal matters. Any of them may be skipped, and the researcher can say where to find support.") : tr("There are no known risks beyond those of everyday life.");
    if ((E.care || []).indexOf("patients") >= 0) risk += " " + tr("Taking part or not will not affect anyone’s care.");
    if ((E.care || []).indexOf("own") >= 0) risk += " " + tr("Taking part or not will not affect anyone’s marks, grades or work.");
    F.push([tr("Risks and benefits"), risk]);
    if (E.appr === "approved" || E.appr === "applied" || E.appr === "notyet") F.push([tr("Ethical approval"), approvalLine(E)]);
    if (kids) F.push([tr("The child’s agreement"), tr("The study will be explained to your child in words they understand. A child who does not want to take part will not be included, even when a parent agrees.")]);
    F.push([tr("Questions"), fill("Questions about the study: {c}.", { c: E.contact || "______________________" }) + (E.sup ? " " + fill("Supervisor: {s}.", { s: E.sup }) : "")]);
    if (kids) { F.push([tr("Consent of the parent or guardian"), tr("I have read the information, my questions have been answered, and I agree that my child may take part.") + ((E.rec || []).length ? " " + tr("Recording: Yes / No") : "") + "\n" + tr("Name, signature and date: ______________________")]);
      F.push([tr("Assent of the child"), tr("The study has been explained to me. I know I can stop at any time, and I agree to take part.") + "\n" + tr("Name and date: ______________________")]); }
    else if (E.consent === "spoken") F.push([tr("Consent given aloud"), tr("The information was read to the participant, and they agreed aloud to take part.") + "\n" + tr("Researcher’s signature and date: ______________________")]);
    else if (E.consent === "online") F.push([tr("Consent"), tr("By ticking the box and going on, I agree to take part.")]);
    else F.push([tr("Consent"), tr("I have read the information, my questions have been answered, and I agree to take part.") + ((E.rec || []).length ? " " + tr("Recording: Yes / No") : "") + "\n" + tr("Name, signature and date: ______________________")]);
    return F;
  }
  function ethSheet(F, title) {
    var plain = F.map(function (x) { return (x[0] ? x[0] + "\n" : "") + x[1]; }).join("\n\n");
    var s = sheet(tr("Consent form"), '<div class="x99-eth-doc">' + F.map(function (x) { return (x[0] ? "<h3>" + esc(x[0]) + "</h3>" : "") + x[1].split("\n").map(function (l) { return "<p>" + esc(l) + "</p>"; }).join(""); }).join("") + '</div><div class="x99-rw-acts"><button type="button" class="btn btn-primary" data-ef="write">' + esc(tr("Open in Write")) + '</button><button type="button" class="btn btn-secondary" data-ef="copy">' + esc(tr("Copy")) + "</button></div>");
    s.onclick = function (e) {
      var b = e.target.closest("[data-ef], .mini-x"); if (!b) return;
      if (!b.dataset.ef) { s.hidden = true; return; }
      if (b.dataset.ef === "copy") { try { copyToClipboard(plain, tr("Copied")); } catch (x) { try { navigator.clipboard.writeText(plain); toast(tr("Copied")); } catch (y) {} } return; }
      s.hidden = true; toWrite(tr("Consent form") + " · " + title, F);
    };
  }
  // a new Word page holding [heading, paragraph] blocks
  function toWrite(name, F) {
    try { openWrite(); weNew(); } catch (e) { return toast(tr("That didn’t open. Try again.")); }
    var t0 = Date.now(), iv = setInterval(function () {
      var ok = false; try { ok = typeof we !== "undefined" && we && typeof _weDoc === "function" && _weDoc(); } catch (e) {}
      if (!ok) { if (Date.now() - t0 > 15000) clearInterval(iv); return; }
      clearInterval(iv);
      try {
        var doc = _weDoc(); doc.innerHTML = "";
        var para = function (text, st) { var p = D.createElement("p"); p.className = "we-p"; p.dataset.style = st; p.textContent = text; doc.appendChild(p); };
        var H1 = (typeof _weStyleId === "function" && _weStyleId(["Title", "Heading1"])) || we.data.default, H2 = (typeof _weStyleId === "function" && _weStyleId(["Heading2", "Heading1"])) || we.data.default;
        para(name.split(" · ").slice(1).join(" · ") || name, H1);
        F.forEach(function (x) { if (x[0]) para(x[0], H2); x[1].split("\n").forEach(function (l) { para(l, we.data.default); }); });
        try { weRename(name.slice(0, 80)); } catch (e) {}
        _weNormalize(); _weRenumber(); _weChanged(); try { _wePagSoon(); } catch (e) {}
      } catch (e) {}
    }, 250);
  }
  // Survey links: what people agree to before they answer follows the choices (the person can still change every word)
  function surveyConsent(title) {
    var w = cur(), E = eth(w); if (!people(E)) return null;
    var p = [title ? fill("You are invited to take part in a study titled “{t}”.", { t: String(title).trim() }) : tr("You are invited to take part in a study.")];
    p.push(tr("Taking part is your choice. You may skip any question or stop at any time, and nothing happens if you stop."));
    if (E.who === "children" || E.who === "both") p.push(tr("If you are under 18, answer only if your parent or guardian has agreed."));
    if ((E.care || []).indexOf("sensitive") >= 0) p.push(tr("Some questions are about personal matters; you may skip any of them."));
    if ((E.care || []).indexOf("own") >= 0) p.push(tr("Taking part or not will not affect anyone’s marks, grades or work."));
    p.push(tr("No name, phone number or e-mail address is asked, and your answers are used only for this study."));
    if (E.keep) p.push(fill("Your answers are kept for {k}, then deleted.", { k: E.keep }));
    if (E.appr === "approved") p.push(fill("Ethical approval was given by {b}.", { b: committee(E) }) + (E.num ? " " + fill("The approval number is {n}.", { n: E.num }) : ""));
    if (E.contact) p.push(fill("Questions about the study: {c}.", { c: E.contact }) + (E.sup ? " " + fill("Supervisor: {s}.", { s: E.sup }) : ""));
    return p.join(" ");
  }
  // Interviews: before the first question, the words to read and the person's agreement (one tap)
  function permission(title) {
    var w = cur(), E = w && people(eth(w)) ? eth(w) : {}, p = [];
    p.push(title ? fill("Thank you for meeting me. This interview is about “{t}”.", { t: title }) : tr("Thank you for meeting me."));
    if (E.who === "children") p.push(tr("Your parent or guardian has agreed, and I also need your own agreement."));
    else if (E.who === "both") p.push(tr("If you are under 18, your parent or guardian has agreed, and I also need your own agreement."));
    p.push(tr("Taking part is your choice. You may skip any question or stop at any time, and nothing happens if you stop."));
    if ((E.rec || []).length) p.push(fill("With your permission, the interview will be recorded ({r}) so that your words are kept correctly.", { r: recWords(E) }));
    p.push({ anon: tr("Your name will not be written down."), named: tr("Your name is used only if you agree in writing.") }[E.names] || tr("Your name will not be written down; a code is used instead."));
    if ((E.care || []).indexOf("sensitive") >= 0) p.push(tr("Some questions are about personal matters; you may skip any of them."));
    if (E.keep) p.push(fill("What you say is kept for {k}, then deleted.", { k: E.keep }));
    if (E.contact) p.push(fill("If you have questions later, you can reach me at {c}.", { c: E.contact }));
    return { words: p, rec: (E.rec || []).length > 0 };
  }
  (function hooks() {
    // Survey links' standard text (_v75Consent, a page-wide function of the app) gives way to the choices' text
    if (typeof _v75Consent === "function" && !_v75Consent.e12) { var c0 = _v75Consent; _v75Consent = function (t) { var x = null; try { x = surveyConsent(t); } catch (e) {} return x || c0.apply(this, arguments); }; _v75Consent.e12 = true; }
    // the proposal's plan carries the choices to its consent form (the server's proposal.consent)
    if (typeof _p54Plan === "function" && !_p54Plan.e12) { var p0 = _p54Plan; _p54Plan = function (e) { var o = p0.apply(this, arguments); try { var t = _p54P(e); if (t && t.eth) o.eth = t.eth; } catch (x) {} return o; }; _p54Plan.e12 = true; }
    // Interviews: a new interview opens on its permission step; one with answers, or begun before 12.0, does not
    if (typeof _iv80One === "function" && !_iv80One.e12) {
      var o0 = _iv80One;
      _iv80One = function () {
        var e = null; try { e = IV80.cur; } catch (x) {}
        if (!e || e.done || e.ok || e.old || _iv80Answered(e) > 0) return o0.apply(this, arguments);
        var P = permission((IV80.st.guide && IV80.st.guide.title) || ""), d = e.okDraft || {};
        var tick = function (k, lab) { return '<button type="button" class="x99-eth-tick" role="checkbox" aria-checked="' + !!d[k] + '" data-ivx="tick" data-t="' + k + '"><span aria-hidden="true"></span>' + esc(tr(lab)) + "</button>"; };
        return '<header class="s70-head iv80-head"><p class="s70-pill">' + esc(tr("Interview")) + " " + esc(e.code) + '</p><h2 class="s70-title">' + esc(tr("Permission")) + '</h2></header><section class="cw75-card iv80-card x99-eth-perm" aria-labelledby="ivPermH"><h3 class="cw75-h" id="ivPermH">' + esc(tr("Read this to them")) + "</h3>" +
          P.words.map(function (x) { return '<p class="x99-eth-say">' + esc(x) + "</p>"; }).join("") + '<div class="x99-eth-ticks">' + tick("part", "Agreed to take part") + (P.rec ? tick("rec", "Agreed to be recorded") : "") + '</div><div class="cw75-acts"><button type="button" class="btn btn-secondary" data-ivx="no">' + esc(tr("Did not agree")) + '</button><button type="button" class="btn btn-primary" data-ivx="ok">' + esc(tr("Start")) + '</button></div></section><div class="iv80-foot"><button type="button" class="az80-link" data-iv="leave">' + esc(tr("Back to the interviews (it is kept)")) + "</button></div>";
      };
      _iv80One.e12 = true;
      // interviews written down before this step existed keep going as they were
      try { if (typeof IV80 !== "undefined" && IV80.st && IV80.st.list) IV80.st.list.forEach(function (x) { if (!x.ok && !x.old && (x.done || _iv80Answered(x) > 0)) x.old = true; }); } catch (e) {}
      D.addEventListener("click", function (ev) {
        var b = ev.target.closest && ev.target.closest("#interviewsPage [data-ivx]"); if (!b) return;
        var e = IV80.cur; if (!e) return; var a = b.dataset.ivx; e.okDraft = e.okDraft || {};
        if (a === "tick") { e.okDraft[b.dataset.t] = !e.okDraft[b.dataset.t]; b.setAttribute("aria-checked", String(!!e.okDraft[b.dataset.t])); return; }
        if (a === "ok") { if (!e.okDraft.part) { toast(tr("Tick Agreed to take part first.")); return; } e.ok = { at: Date.now(), rec: permission("").rec ? !!e.okDraft.rec : null }; delete e.okDraft; _iv80Keep(); _iv80Draw(); try { window.scrollTo(0, 0); } catch (x) {} return; }
        if (a === "no") { IV80.st.list = IV80.st.list.filter(function (x) { return x !== e; }); _iv80Keep(); IV80.view = "list"; IV80.cur = null; _iv80Draw(); toast(tr("Nothing was kept for this interview.")); }
      });
    }
  })();
  window.rwEthics = { section: function () { return ethSection(cur()); }, survey: surveyConsent, permission: permission };

  /* ------------------------------------------------------------------ guidance, when it's wanted */
  var GUIDE = {
    topic: ["One group, one place, one time.", "Free papers exist on it.", "The title can change later."],
    aim: ["Problem: what should happen, what does, what is unknown.", "One main objective, two to five specific ones.", "Start each with a verb: determine, compare, explore, test.", "One question for each objective.", "Hypotheses only for numbers: H0 and H1.", "Frames: PICO, PEO, SPIDER."],
    lit: ["Every figure with its source.", "From the world down to your setting.", "End with the gap."],
    methods: ["How common, how much: survey.", "Linked: correlational or analytical.", "Does it work: experiment.", "Experiences: words.", "Pilot first."],
    data: ["Each variable: role, type, measure.", "Primary: you collect it.", "Secondary: someone else did.", "Names in the first row."],
    results: ["Only from your data or a named source."],
    discussion: ["Compare each finding with other studies.", "Recommendations follow the findings."],
    refs: ["One style throughout."]
  };
  function guide(k) {
    var s = STAGES.filter(function (x) { return x.k === k; })[0]; var g = GUIDE[k] || [];
    var sh = sheet(tr("Guide") + ": " + tr(s ? s.t : "Research"), '<ul class="x99-rw-guide">' + g.map(function (x) { return "<li>" + esc(tr(x)) + "</li>"; }).join("") + '</ul>' + (s ? '<button type="button" class="btn btn-primary btn-block" data-g="book">' + esc(tr("Research Book")) + "</button>" : ""));
    sh.onclick = function (e) { var b = e.target.closest("[data-g], .mini-x"); if (!b) return; sh.hidden = true; if (b.dataset.g === "book") { try { openHandout(s.part); } catch (x) {} } };
  }

  /* ------------------------------------------------------------------ writing, with everything given */
  function details(w) {
    var L = [], add = function (lab, v) { if (Array.isArray(v)) v = v.filter(Boolean).map(function (x, i) { return (i + 1) + ". " + x; }).join("; "); if (v && String(v).trim()) L.push(lab + ": " + String(v).trim()); };
    add("Working title", val(w, "title")); add("Field", val(w, "field")); add("Population", val(w, "population")); add("Problem statement", val(w, "problem"));
    add("Main objective", val(w, "main")); add("Specific objectives", w.v.specific); add("Research questions", w.v.questions); add("Hypotheses", w.v.hypotheses);
    add("Significance", val(w, "significance")); add("Scope", val(w, "scope")); add("Key terms", w.v.terms); add("Gap", val(w, "gap")); add("Theory or framework", val(w, "framework"));
    (w.v.figures || []).forEach(function (f) { if (f && f.n && f.src) L.push("Figure to use, with its source: " + [f.n, f.what, f.place, f.year].filter(Boolean).join(", ") + " (" + f.src + ")"); });
    add("Approach", val(w, "approach")); add("Design", val(w, "design")); add("Study area", val(w, "area")); add("Inclusion criteria", w.v.include); add("Exclusion criteria", w.v.exclude);
    add("Sampling", val(w, "sampling")); add("Sample size", val(w, "size")); add("Data collection tools", w.v.tools); add("Validity and reliability", val(w, "validity")); add("Pilot", val(w, "pilot"));
    add("Ethics", val(w, "ethics") || ethSection(w)); add("Analysis plan", val(w, "plan"));
    var vs = (w.v.vars || []).filter(function (x) { return x && x.name; }).map(function (x) { return x.name + [x.role, x.type, x.measure].filter(Boolean).map(function (y) { return " (" + y + ")"; }).join(""); }); add("Variables", vs);
    add("Primary data", w.v.primary); add("Secondary data sources", w.v.secondary); add("Secondary data details", val(w, "secondaryNote"));
    return L.join("\n").slice(0, 6000);
  }
  function write(w, kind) {
    if (!val(w, "topic").trim()) { goStage("topic"); return toast(tr("Type the research topic first.")); }
    var seed = { topic: val(w, "topic"), place: val(w, "setting") || val(w, "area"), more: "", field: val(w, "field") };
    // 11.6: "It isn’t about one place" travels as an answer, not as a place
    if (val(w, "setting") === "Not limited to one place") { seed.place = ""; seed.noPlace = true; } else if (seed.place) seed.noPlace = false;
    try {
      if (kind === "manual") { openWrite(); setTimeout(function () { try { writeResearch(); } catch (e) {} }, 400); return; }
      var k = kind === "proposal" ? "auto" : "auto"; var d = Object.assign(_b50New(k), typeof _b50Me === "function" ? _b50Me() : {}, seed);
      if (kind === "proposal") d.tpl = "proposal54";
      // what the Research page already holds is not asked again: who it is for, the level, the kind of work, the field
      var lv = val(w, "level"), wk = val(w, "work");
      var L = { "Diploma": ["student", "college", "diploma"], "Undergraduate": ["student", "undergrad", "bachelor"], "Master’s": ["student", "postgrad", "master"], "Doctorate": ["student", "postgrad", "phd"], "Professional or workplace": ["professional", "", ""] }[lv];
      if (L) { d.who = L[0]; d.levelGroup = L[1]; d.level = L[2]; }
      var P = { "Research proposal": ["proposal", "proposal"], "Full research (thesis or dissertation)": ["thesis", "thesis"], "Research project": ["project", "project"], "Term paper": ["term", "coursework"], "Journal article": ["article", "publish"], "Report": ["report", ""] }[wk];
      if (kind === "proposal") P = ["proposal", "proposal"];
      if (P) { d.piece = P[0]; if (d.who === "student" && P[1]) d.purpose = P[1]; }
      if (val(w, "field")) d.field = val(w, "field");
      // the proposal's own steps (the study, the plan) take what the Research page holds
      if (kind === "proposal") {
        var tools = w.v.tools || [], appr = val(w, "approach");
        var DZ = { "Descriptive cross-sectional survey": "quant_cross", "Analytical cross-sectional study": "quant_cross", "Correlational study": "quant_corr", "Quasi-experimental study": "quant_exp", "Randomised controlled trial": "quant_exp", "Before and after study": "quant_exp", "Phenomenology": "qual_phenom", "Case study": "qual_case", "Convergent mixed methods": "mixed", "Explanatory sequential mixed methods": "mixed", "Exploratory sequential mixed methods": "mixed", "Embedded mixed methods": "mixed" };
        var SZ = { "Stratified random sampling": "stratified", "Simple random sampling": "simple_random", "Systematic sampling": "systematic", "Cluster sampling": "cluster", "Convenience sampling": "convenience", "Purposive sampling": "purposive", "Snowball sampling": "snowball", "Everyone in the population (census)": "census" };
        var q = tools.indexOf("Questionnaire") >= 0, iv = tools.indexOf("Interview guide") >= 0;
        var IZ = q && iv ? "questionnaire_interview" : q ? "questionnaire" : iv ? "interview" : tools.indexOf("Focus group guide") >= 0 ? "focus_group" : tools.indexOf("Observation checklist") >= 0 ? "observation" : tools.indexOf("Records review form") >= 0 ? "records" : "";
        var pp = { title: val(w, "title") || val(w, "topic"), general: val(w, "main"), specific: (w.v.specific || []).filter(Boolean), questions: (w.v.questions || []).filter(Boolean),
          setting: val(w, "setting") === "Not limited to one place" ? "" : (val(w, "setting") || val(w, "area")), population: val(w, "population"), gap: val(w, "gap"), design: DZ[val(w, "design")] || "", sampling: SZ[val(w, "sampling")] || "", instrument: IZ,
          analysis: /Quantitative/.test(appr) ? "statistics" : /Qualitative/.test(appr) ? "thematic" : /Mixed/.test(appr) ? "both" : "" };
        if (/^\d+$/.test(val(w, "size"))) pp.sampleGiven = val(w, "size");
        // 12.0: the ethics choices answered once: the committee, the contact and the supervisor for the cover and the
        // consent form, and the choices themselves for the consent form (see _p54Plan below)
        var E = w.v.eth || {};
        if (E.who) { pp.eth = ethPlain(E); if (E.body) pp.ethics = E.body; if (E.contact) pp.contact = E.contact; if (E.sup) pp.supervisor = E.sup; }
        d.p = {}; Object.keys(pp).forEach(function (k) { if (pp[k] && (!Array.isArray(pp[k]) || pp[k].length)) d.p[k] = pp[k]; });
      }
      d.more = "";   // the details go with the writing in full, not in the box for a school's own requirements
      d.checked = d.topic;
      if (P) d.pieceSet = true;   // "Write the proposal" already says what is being written
      // 11.5.4: what was answered in the writing pages before is kept: the same writing opens again where it was left,
      // with the Research page's newer details laid over it (and only its missing ones, if the writing is newer)
      var kept = keptFor(w, kind), step = d.who && d.topic ? "details" : "who";
      if (kept) { d = mergeInto(kept, d, (w.at || 0) > (kept.t || 0)); if (kept.rwStep && !/^(kept|reading|drafting|help)$/.test(kept.rwStep)) step = kept.rwStep; }
      d.rwId = w.id; w.b50 = w.b50 || {}; w.b50[kind] = d.id; save();
      try { localStorage.setItem("x99_rw_det", JSON.stringify({ topic: d.topic, d: details(w), at: Date.now() })); } catch (e) {}
      briefOpen(k, { draft: d, step: step });
    } catch (e) { toast(tr("Research writing didn’t open. Try again.")); }
  }

  /* 11.5.4: the writing pages and the Research page hold one set of answers. A writing opened from Research is kept by
     the writing pages ("Kept for you"); opening it again carries on with it instead of starting a new one, and when it
     is closed, what was answered there (the level, the kind of work, the setting, the population, the title and the
     objectives) is written into the Research page, so "Still missing" doesn't list it again. */
  function keptFor(w, kind) {
    var id = w.b50 && w.b50[kind]; if (!id) return null;
    try { var L = _b50Load(); for (var i = 0; i < L.d.length; i++) if (L.d[i].id === id) return L.d[i]; } catch (e) {}
    return null;
  }
  function empty(v) { return v == null || (Array.isArray(v) ? !v.filter(Boolean).length : typeof v === "object" ? false : !String(v).trim()); }
  function mergeInto(kept, seed, researchNewer) {
    ["topic", "checked", "place", "field", "who", "levelGroup", "level", "piece", "pieceSet", "purpose", "tpl"].forEach(function (k) {
      if (!empty(seed[k]) && (researchNewer || empty(kept[k]))) kept[k] = seed[k];
    });
    if (seed.p) { kept.p = kept.p || {}; Object.keys(seed.p).forEach(function (k) { if (!empty(seed.p[k]) && (researchNewer || empty(kept.p[k]))) kept.p[k] = seed.p[k]; }); }
    // 11.6: where the study is set is one answer: a place, or "It isn’t about one place". The newer side gives all of it.
    if (typeof seed.noPlace === "boolean" && (researchNewer || (kept.noPlace == null && empty(kept.place)))) {
      kept.noPlace = seed.noPlace;
      if (seed.noPlace) { kept.place = ""; if (kept.p) kept.p.setting = ""; }
    }
    kept.more = kept.more || "";
    return kept;
  }
  var LEVEL_OF = { vocational: "Diploma", certificate: "Diploma", diploma: "Diploma", higher: "Diploma", bachelor: "Undergraduate", final: "Undergraduate",
    pgd: "Master’s", master: "Master’s", mphil: "Master’s", phd: "Doctorate", postdoc: "Doctorate" };
  var WORK_OF = { proposal: "Research proposal", thesis: "Full research (thesis or dissertation)", project: "Research project", term: "Term paper", article: "Journal article", report: "Report" };
  var SAMPLING_OF = { stratified: "Stratified random sampling", simple_random: "Simple random sampling", systematic: "Systematic sampling", cluster: "Cluster sampling",
    convenience: "Convenience sampling", purposive: "Purposive sampling", snowball: "Snowball sampling", census: "Everyone in the population (census)" };
  function backToResearch(d) {
    if (!d || !d.rwId) return; ST = load();
    var w = null; for (var i = 0; i < ST.works.length; i++) if (ST.works[i].id === d.rwId) w = ST.works[i]; if (!w) return;
    var p = d.p || {}, set = function (k, v) { if (!empty(v)) w.v[k] = Array.isArray(v) ? v.filter(Boolean).slice() : String(v); };
    set("topic", d.topic); if (d.noPlace && empty(p.setting) && empty(d.place)) w.v.setting = "Not limited to one place"; else { if (w.v.setting === "Not limited to one place" && empty(p.setting || d.place)) w.v.setting = ""; set("setting", p.setting || d.place); } set("population", p.population); set("field", d.field);
    set("title", p.title); set("main", p.general); set("specific", p.specific); set("questions", p.questions); set("gap", p.gap);
    var lv = LEVEL_OF[d.level] || (d.levelGroup === "undergrad" ? "Undergraduate" : "") || (/^(professional|organisation|institution)$/.test(d.who) ? "Professional or workplace" : "");
    set("level", lv); if (d.pieceSet || d.piece === "proposal") set("work", WORK_OF[d.piece]);
    if (empty(w.v.sampling)) set("sampling", SAMPLING_OF[p.sampling]);
    w.at = Math.max(w.at || 0, d.t || 0); save();
  }
  (function () {
    var keep0 = window._b50Keep, close0 = window.briefClose;
    if (typeof keep0 === "function" && !keep0.rw) { window._b50Keep = function () { try { var c = BRIEF50.cur; if (c && BRIEF50.step && !/^(kept|reading|drafting|help)$/.test(BRIEF50.step)) c.rwStep = BRIEF50.step; } catch (e) {} return keep0.apply(this, arguments); }; window._b50Keep.rw = true; }
    if (typeof close0 === "function" && !close0.rw) { window.briefClose = function () { var c = null; try { c = BRIEF50.cur; } catch (e) {} var r = close0.apply(this, arguments); try { backToResearch(c); if ($("screen-rw") && $("screen-rw").classList.contains("active")) draw(); } catch (e) {} return r; }; window.briefClose.rw = true; }
  })();

  // the whole set of details goes with the writing request (the brief's own line holds only its start)
  (function () {
    var prev = window.authFetch; if (typeof prev !== "function") return;
    window.authFetch = function (u, o) {
      try {
        if (String(u).split("?")[0] === "/api/write" && o && typeof o.body === "string") {
          var st = JSON.parse(localStorage.getItem("x99_rw_det") || "null"), cur = typeof BRIEF50 !== "undefined" && BRIEF50.cur;
          if (st && st.d && Date.now() - st.at < 864e5 && (!cur || !cur.topic || cur.topic === st.topic)) {
            var b = JSON.parse(o.body); if (!b.details && (!b.topic || String(b.topic).indexOf(String(st.topic).slice(0, 40)) >= 0 || cur)) { b.details = st.d; o.body = JSON.stringify(b); }
          }
        }
      } catch (e) {}
      return prev.apply(this, arguments);
    };
  })();

  /* ------------------------------------------------------------------ the way in: Home's Research tile and Tools */
  window.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest(".x89-t-research, [data-rw-open]"); if (!t) return;
    e.preventDefault(); e.stopImmediatePropagation(); open();
  }, true);
  setInterval(function () {
    // 11.7: Research stands first in the Research group, with its icon and line like the other tools (it stood first
    // in Files and PDFs, bare)
    var old = D.getElementById("x99RwTool"), book = D.getElementById("x90HoRow");
    var tl = (book && book.closest(".home-list")) || D.querySelector("#screen-tools .home-list, #toolsPage .home-list"); if (!tl) return;
    if (old && old.parentNode === tl && old.querySelector(".x96-tgi")) return;
    if (old) old.remove();
    var IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/><path d="M8.5 11h5M11 8.5v5"/></svg>';
    var GO = '<svg class="hr-go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
    tl.insertAdjacentHTML("afterbegin", '<button type="button" class="home-row x99-row" id="x99RwTool" data-rw-open="1"><span class="x96-tgi x99-ic" aria-hidden="true" data-ic="research">' + IC + '</span><span class="hr-txt"><strong>' + esc(tr("Research")) + "</strong><small>" + esc(tr("Topic, plan, data and writing, in one place")) + "</small></span>" + GO + "</button>");
  }, 1500);
})();

/* 11.5: labels, not questions. On the research screens a prompt that asks ("What should the writing be about?") reads as the
   label of what goes there ("Research topic"). The label is put in before the words are translated, so every language
   gets the label too. Example questions and choices that are themselves questions stay as they are. */
(function () {
  var L = {
    "What should the writing be about?": "Research topic", "What are you writing?": "Type of work", "What are you writing about?": "Topic",
    "Who is this for?": "Level", "Which level?": "Level", "Where is your study set?": "Research setting", "Where will the study be done?": "Research setting",
    "Who will take part?": "Population", "Who are you studying?": "Population", "Where, and who?": "Setting and population",
    "Which format should it follow?": "Format", "Which template should it follow?": "Template", "How full should it be?": "Length",
    "How full should the proposal be?": "Length", "How recent should the papers be?": "Years of papers", "Which papers should Ramz use?": "Papers to use",
    "How should the Word file look?": "Word file layout", "Is this right?": "Check and confirm", "Anything it must follow?": "Requirements",
    "Anything your school asks for?": "School requirements", "Which language?": "Language", "What do you want to find out?": "Research question",
    "What do you most want to find out?": "Main question", "What do you study, work on or care about?": "Field or interest", "What kind of study?": "Study design",
    "What will your study collect?": "Data collected", "How many interviews?": "Number of interviews", "How many?": "Number",
    "How many months will it take?": "Duration in months", "Which answer is the outcome you are interested in?": "Outcome answer",
    "Where is the file?": "File", "What are we studying?": "Study topic", "What are you studying?": "Field of study",
    "What do you want to compare?": "Groups to compare", "Which score or rating?": "Score or rating",
    "Can you get a list of everyone in your population?": "List of everyone in the population", "Can you decide by chance who gets the programme or treatment?": "Random assignment possible",
    "What result do you want to measure?": "Outcome to measure", "What do you want to count?": "What is counted", "What should it focus on?": "Focus",
    "What should be different?": "Changes wanted", "New to research?": "New to research",
    "About how long?": "Length", "How long should it be?": "Length", "About how many of them are there in all?": "Total population",
    "What is it for?": "Purpose", "What is it?": "Type of work", "Who will read it?": "Readers", "When does the work start?": "Start date",
    "Your subject or field": "Field of study", "Your sector or area of work": "Sector",
    "The title of your study": "Working title", "What the study set out to do": "Main objective", "Its specific objectives": "Specific objectives",
    "Who answered": "Population", "Where": "Research setting", "Its title": "Title", "The questions, one to a line": "Questions",
    "What is not known yet": "Gap in what is known", "How the study will be done": "Methods", "A design that fits": "Study design",
    "A country, region or setting to focus on": "Research setting", "Your writing and its references": "Writing and references"
  };
  var AREAS = "#brief50, #screen-research, #screen-path, #screen-analyse, #screen-results, #screen-sample, #screen-surveys, #screen-interviews, #screen-cites, #screen-library, #screen-rw";
  var NO = "textarea, input, select, [contenteditable], .ai-msg, .chat-bubble-user, .chat-bubble-assistant, .x99-rw-chip, .b75-opt small, button.b75-opt";
  function fix(n) {
    var v = n.nodeValue; if (!v) return; var k = v.trim(), to = L[k] || here()[k]; if (!to || to === k) return;
    var p = n.parentElement; if (!p || !p.closest(AREAS) || p.closest(NO)) return;
    n.nodeValue = v.replace(k, to);
  }
  /* the same labels once the screen is in another language: the translated question becomes the translated label */
  var TL = {}, TLang = "", TLn = 0;
  function here() {
    var x = window.x95, l = x && x.lang && x.lang(); if (!l || l === "en") return {};
    if (l !== TLang || !TLn) { TLang = l; TL = {}; TLn = 0; Object.keys(L).forEach(function (q) { var a = x.t(q), b = x.t(L[q]); if (a && a !== q && b && b !== a) { TL[a] = b; TLn++; } else if (a) TLn++; }); }
    return TL;
  }
  function walk(root) { if (!root) return; if (root.nodeType === 3) return fix(root); if (root.nodeType !== 1) return; var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) fix(n); }
  function start() {
    walk(document.body);
    try { new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === "characterData") fix(m.target); else m.addedNodes.forEach(walk); }); }).observe(document.body, { childList: true, subtree: true, characterData: true }); } catch (e) {}
  }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
  window.x99Labels = L;
})();


/* 11.5: no explaining lines on the research screens. The lines that help are kept behind a Guide button in the
   page's top bar, which opens them as a page when someone wants them. Prices and errors stay where they are. */
(function () {
  var D = document;
  var LINES = ["#brief50 p.rs-hint:not(.b50-note)", "#brief50 .b75-funnel-h", "#brief50 .p54-tpl + p.b50-note", "#screen-analyse .az80-p", "#screen-results .r70-fine", ".r11-rule",
    "#screen-library .rs-hint", "#screen-research p.rs-hint", "#screen-analyse .cw75-hint", "#screen-results .cw75-hint", "#screen-interviews .cw75-p", "#screen-sample .cw75-p", "#screen-path .cw75-p"];
  var AREAS = ["#brief50", "#screen-research", "#screen-path", "#screen-analyse", "#screen-results", "#screen-sample", "#screen-surveys", "#screen-interviews", "#screen-cites", "#screen-library"];
  function tr(s) { try { return (window.x95 && window.x95.t && window.x95.t(s)) || s; } catch (e) { return s; } }
  function lines(root) {
    var seen = {}, out = [];
    LINES.forEach(function (sel) { D.querySelectorAll(sel).forEach(function (e) { if (!root.contains(e)) return; var t = (e.textContent || "").replace(/\s+/g, " ").trim(); if (t && !seen[t]) { seen[t] = 1; out.push(t); } }); });
    return out;
  }
  function show(root) {
    var esc = function (x) { return String(x).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    var s = window.x99Sheet(tr("Guide"), '<ul class="x99-rw-guide">' + lines(root).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul><button type="button" class="btn btn-primary btn-block" data-g="book">' + esc(tr("Research Book")) + "</button>");
    s.onclick = function (e) { var b = e.target.closest("[data-g], .mini-x"); if (!b) return; s.hidden = true; if (b.dataset.g === "book") { try { openHandout(); } catch (x) {} } };
  }
  function place() {
    AREAS.forEach(function (sel) {
      var root = D.querySelector(sel); if (!root || !root.getClientRects().length) return;
      var bar = sel === "#brief50" ? root.querySelector(".b50-top, .b50-head, header") : root.querySelector(".mini-top"); if (!bar) return;
      var has = lines(root).length > 0, b = bar.querySelector(".x99-guide-btn");
      if (!has) { if (b) b.hidden = true; return; }
      if (!b) {
        b = D.createElement("button"); b.type = "button"; b.className = "x99-guide-btn"; b.textContent = tr("Guide");
        b.addEventListener("click", function () { show(root); });
        var home = bar.querySelector(".x98-home, .mini-gap"); if (home) bar.insertBefore(b, home); else bar.appendChild(b);
      }
      b.hidden = false;
    });
  }
  var t = 0; function soon() { clearTimeout(t); t = setTimeout(place, 250); }
  try { new MutationObserver(soon).observe(D.documentElement, { childList: true, subtree: true }); } catch (e) {}
  window.x99GuideLines = LINES;
})();

/* 11.5: "Kept for you" belongs to leaving research writing. If research writing opens again while it shows, it goes,
   so it never sits over the step counter and points. */
(function () {
  var D = document, H = D.documentElement, was = false;
  function kept(t) { var k = "Kept for you. It will be here when you come back."; var x = window.x95; return t === k || (x && x.t && t === x.t(k)); }
  try {
    new MutationObserver(function () {
      var open = H.classList.contains("b50-open");
      if (open && !was) { var n = D.getElementById("toast"); if (n && n.classList.contains("show") && kept((n.textContent || "").trim())) { n.classList.remove("show"); clearTimeout(window._toastTimer); } }
      was = open;
    }).observe(H, { attributes: true, attributeFilter: ["class"] });
  } catch (e) {}
})();

/* 11.5: labels, not questions. On the research screens a prompt that asks ("What should the writing be about?") reads as the
   label of what goes there ("Research topic"). The label is put in before the words are translated, so every language
   gets the label too. Example questions and choices that are themselves questions stay as they are. */
(function () {
  var L = {
    "What should the writing be about?": "Research topic", "What are you writing?": "Type of work", "What are you writing about?": "Topic",
    "Who is this for?": "Level", "Which level?": "Level", "Where is your study set?": "Research setting", "Where will the study be done?": "Research setting",
    "Who will take part?": "Population", "Who are you studying?": "Population", "Where, and who?": "Setting and population",
    "Which format should it follow?": "Format", "Which template should it follow?": "Template", "How full should it be?": "Length",
    "How full should the proposal be?": "Length", "How recent should the papers be?": "Years of papers", "Which papers should Ramz use?": "Papers to use",
    "How should the Word file look?": "Word file layout", "Is this right?": "Check and confirm", "Anything it must follow?": "Requirements",
    "Anything your school asks for?": "School requirements", "Which language?": "Language", "What do you want to find out?": "Research question",
    "What do you most want to find out?": "Main question", "What do you study, work on or care about?": "Field or interest", "What kind of study?": "Study design",
    "What will your study collect?": "Data collected", "How many interviews?": "Number of interviews", "How many?": "Number",
    "How many months will it take?": "Duration in months", "Which answer is the outcome you are interested in?": "Outcome answer",
    "Where is the file?": "File", "What are we studying?": "Study topic", "What are you studying?": "Field of study",
    "What do you want to compare?": "Groups to compare", "Which score or rating?": "Score or rating",
    "Can you get a list of everyone in your population?": "List of everyone in the population", "Can you decide by chance who gets the programme or treatment?": "Random assignment possible",
    "What result do you want to measure?": "Outcome to measure", "What do you want to count?": "What is counted", "What should it focus on?": "Focus",
    "What should be different?": "Changes wanted", "New to research?": "New to research",
    "About how long?": "Length", "How long should it be?": "Length", "About how many of them are there in all?": "Total population",
    "What is it for?": "Purpose", "What is it?": "Type of work", "Who will read it?": "Readers", "When does the work start?": "Start date",
    "Your subject or field": "Field of study", "Your sector or area of work": "Sector",
    "The title of your study": "Working title", "What the study set out to do": "Main objective", "Its specific objectives": "Specific objectives",
    "Who answered": "Population", "Where": "Research setting", "Its title": "Title", "The questions, one to a line": "Questions",
    "What is not known yet": "Gap in what is known", "How the study will be done": "Methods", "A design that fits": "Study design",
    "A country, region or setting to focus on": "Research setting", "Your writing and its references": "Writing and references"
  };
  var AREAS = "#brief50, #screen-research, #screen-path, #screen-analyse, #screen-results, #screen-sample, #screen-surveys, #screen-interviews, #screen-cites, #screen-library, #screen-rw";
  var NO = "textarea, input, select, [contenteditable], .ai-msg, .chat-bubble-user, .chat-bubble-assistant, .x99-rw-chip, .b75-opt small, button.b75-opt";
  function fix(n) {
    var v = n.nodeValue; if (!v) return; var k = v.trim(), to = L[k] || here()[k]; if (!to || to === k) return;
    var p = n.parentElement; if (!p || !p.closest(AREAS) || p.closest(NO)) return;
    n.nodeValue = v.replace(k, to);
  }
  /* the same labels once the screen is in another language: the translated question becomes the translated label */
  var TL = {}, TLang = "", TLn = 0;
  function here() {
    var x = window.x95, l = x && x.lang && x.lang(); if (!l || l === "en") return {};
    if (l !== TLang || !TLn) { TLang = l; TL = {}; TLn = 0; Object.keys(L).forEach(function (q) { var a = x.t(q), b = x.t(L[q]); if (a && a !== q && b && b !== a) { TL[a] = b; TLn++; } else if (a) TLn++; }); }
    return TL;
  }
  function walk(root) { if (!root) return; if (root.nodeType === 3) return fix(root); if (root.nodeType !== 1) return; var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) fix(n); }
  function start() {
    walk(document.body);
    try { new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === "characterData") fix(m.target); else m.addedNodes.forEach(walk); }); }).observe(document.body, { childList: true, subtree: true, characterData: true }); } catch (e) {}
  }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
  window.x99Labels = L;
})();


/* 11.5: no explaining lines on the research screens. The lines that help are kept behind a Guide button in the
   page's top bar, which opens them as a page when someone wants them. Prices and errors stay where they are. */
(function () {
  var D = document;
  var LINES = ["#brief50 p.rs-hint:not(.b50-note)", "#brief50 .b75-funnel-h", "#brief50 .p54-tpl + p.b50-note", "#screen-analyse .az80-p", "#screen-results .r70-fine", ".r11-rule",
    "#screen-library .rs-hint", "#screen-research p.rs-hint", "#screen-analyse .cw75-hint", "#screen-results .cw75-hint", "#screen-interviews .cw75-p", "#screen-sample .cw75-p", "#screen-path .cw75-p"];
  var AREAS = ["#brief50", "#screen-research", "#screen-path", "#screen-analyse", "#screen-results", "#screen-sample", "#screen-surveys", "#screen-interviews", "#screen-cites", "#screen-library"];
  function tr(s) { try { return (window.x95 && window.x95.t && window.x95.t(s)) || s; } catch (e) { return s; } }
  function lines(root) {
    var seen = {}, out = [];
    LINES.forEach(function (sel) { D.querySelectorAll(sel).forEach(function (e) { if (!root.contains(e)) return; var t = (e.textContent || "").replace(/\s+/g, " ").trim(); if (t && !seen[t]) { seen[t] = 1; out.push(t); } }); });
    return out;
  }
  function show(root) {
    var l = lines(root); var s = D.getElementById("x99RwSheet");
    if (!s) { s = D.createElement("div"); s.id = "x99RwSheet"; s.setAttribute("role", "dialog"); s.setAttribute("aria-modal", "true"); D.body.appendChild(s); }
    var esc = function (x) { return String(x).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    s.innerHTML = '<div class="x99-rws-in"><h2>' + esc(tr("Guide")) + '</h2><ul class="x99-rw-guide">' + l.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul><button type="button" class="btn btn-primary btn-block" data-g="book">' + esc(tr("Read this in the Research Book")) + '</button><button type="button" class="btn btn-secondary btn-block" data-g="x">' + esc(tr("Close")) + "</button></div>";
    s.hidden = false;
    s.onclick = function (e) { var b = e.target.closest("[data-g]"); if (!b) { if (e.target === s) s.hidden = true; return; } s.hidden = true; if (b.dataset.g === "book") { try { openHandout(); } catch (x) {} } };
  }
  function place() {
    AREAS.forEach(function (sel) {
      var root = D.querySelector(sel); if (!root || !root.getClientRects().length) return;
      var bar = sel === "#brief50" ? root.querySelector(".b50-top, .b50-head, header") : root.querySelector(".mini-top"); if (!bar) return;
      var has = lines(root).length > 0, b = bar.querySelector(".x99-guide-btn");
      if (!has) { if (b) b.hidden = true; return; }
      if (!b) {
        b = D.createElement("button"); b.type = "button"; b.className = "x99-guide-btn"; b.textContent = tr("Guide");
        b.addEventListener("click", function () { show(root); });
        var home = bar.querySelector(".x98-home, .mini-gap"); if (home) bar.insertBefore(b, home); else bar.appendChild(b);
      }
      b.hidden = false;
    });
  }
  var t = 0; function soon() { clearTimeout(t); t = setTimeout(place, 250); }
  try { new MutationObserver(soon).observe(D.documentElement, { childList: true, subtree: true }); } catch (e) {}
  window.x99GuideLines = LINES;
})();

/* 11.5: "Kept for you" belongs to leaving research writing. If research writing opens again while it shows, it goes,
   so it never sits over the step counter and points. */
(function () {
  var D = document, H = D.documentElement, was = false;
  function kept(t) { var k = "Kept for you. It will be here when you come back."; var x = window.x95; return t === k || (x && x.t && t === x.t(k)); }
  try {
    new MutationObserver(function () {
      var open = H.classList.contains("b50-open");
      if (open && !was) { var n = D.getElementById("toast"); if (n && n.classList.contains("show") && kept((n.textContent || "").trim())) { n.classList.remove("show"); clearTimeout(window._toastTimer); } }
      was = open;
    }).observe(H, { attributes: true, attributeFilter: ["class"] });
  } catch (e) {}
})();
(function () {
  var vv = window.visualViewport, m = document.querySelector('meta[name="viewport"]');
  if (!vv || !m) return;
  var base = m.getAttribute("content"), busy = 0;
  function field(t) { return !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }
  function reset() {
    if (busy || vv.scale <= 1.02 || field(document.activeElement)) return;
    busy = 1;
    m.setAttribute("content", base.replace(/initial-scale=[\d.]+/, "initial-scale=1.0").replace(/maximum-scale=[\d.]+/, "maximum-scale=1.0"));
    setTimeout(function () { m.setAttribute("content", base); busy = 0; if (vv.scale > 1.02) try { scrollTo(scrollX, scrollY); } catch (e) {} }, 80);
  }
  function soon(ms) { setTimeout(reset, ms || 250); }
  document.addEventListener("focusout", function (e) { if (field(e.target)) soon(300); }, true);
  addEventListener("orientationchange", function () { soon(450); });
  ["switchTab", "weClose", "goBack"].forEach(function (n) {
    var f = window[n]; if (typeof f !== "function" || f.x99z) return;
    var w = function () { var r = f.apply(this, arguments); soon(120); return r; }; w.x99z = 1; window[n] = w;
  });
})();
/* 12.1.1: how a new version reaches the phone
   1. The phone looks for a new version each time the app comes back to the front, not only every half hour while it
      is in view: an installed iPhone app resumes without loading the page again, so it never looked.
   2. Whether a new version waits is asked of the phone's own store of versions. The mark on the page it was compared
      with had not changed since 11.9, so the bar could come with nothing waiting, then reload the same version.
   3. Taking the new version after time away starts the waiting version first. A plain reload opened the old one again.
   4. An app opened fresh, with nothing typed and nothing open yet, takes a waiting version at once (an installed
      iPhone app swiped away and opened again could still show the old one).
   5. The bar stands above every page, Ramz's pages, the Word editor and study included, with one name for its button,
      Update now, in seven languages. What is being typed is saved first, as before. */
(function () {
  var D = document, H = D.documentElement, SW = navigator.serviceWorker;
  if (!SW || !SW.getRegistration) return;
  var WORDS = {
    "A new version of Academic-Home is ready.": { es: "Hay una nueva versión de Academic-Home lista.", fr: "Une nouvelle version d’Academic-Home est prête.", pt: "Uma nova versão do Academic-Home está pronta.", ar: "إصدار جديد من Academic-Home جاهز.", zh: "Academic-Home 新版本已就绪。", hi: "Academic-Home का नया संस्करण तैयार है।" },
    "Update now": { es: "Actualizar ahora", fr: "Mettre à jour", pt: "Atualizar agora", ar: "حدّث الآن", zh: "立即更新", hi: "अभी अपडेट करें" }
  };
  function lang() { try { return (window.x95 && x95.lang && x95.lang()) || H.lang || "en"; } catch (e) { return "en"; } }
  function T(s) { var l = lang(), w = WORDS[s]; if (w && w[l]) return w[l]; try { if (l !== "en" && window.x95 && x95.t) return x95.t(s); } catch (e) {} return s; }
  var busy = false;
  function words() {
    var bar = D.getElementById("updateBar");
    if (bar) {
      bar.classList.add("u101");
      var sp = bar.querySelector("span"), go = bar.querySelector(".update-go"), la = bar.querySelector(".update-later");
      if (sp && !busy && sp.textContent !== T("A new version of Academic-Home is ready.")) sp.textContent = T("A new version of Academic-Home is ready.");
      if (go && go.textContent !== T("Update now")) go.textContent = T("Update now");
      if (la && la.textContent !== T("Later")) la.textContent = T("Later");
    }
    var n = D.getElementById("u78Now");
    if (n) { var s2 = n.querySelector("span"), b2 = n.querySelector("button"); if (s2 && s2.textContent !== T("A new version of Academic-Home is ready.")) s2.textContent = T("A new version of Academic-Home is ready."); if (b2 && b2.textContent !== T("Update now")) b2.textContent = T("Update now"); }
  }
  var st = D.createElement("style");
  st.textContent = "html body #updateBar.u101{z-index:2147483000!important}html body #updateBar.u101 span{overflow-wrap:anywhere}html body #updateBar.u101 button{height:auto!important;min-height:44px}" +
    "@media (max-width:899px){html body #updateBar.u101{top:calc(env(safe-area-inset-top,0px) + 8px)!important;bottom:auto!important;left:10px!important;right:10px!important;max-width:520px;margin:0 auto!important}}" +
    "@media (min-width:900px){html body #updateBar.u101{top:78px!important;bottom:auto!important;right:20px!important;left:auto!important}}";
  (D.head || H).appendChild(st);

  var REG = null, STARTED = Date.now(), last = Date.now();
  var FRESH = (function () { try { var n = performance.getEntriesByType("navigation")[0]; return !n || n.type === "navigate"; } catch (e) { return true; } })();
  function waiting() { return !!(REG && REG.waiting && SW.controller); }
  function autoOk() {
    if (!FRESH || Date.now() - STARTED > 45000) return false;
    try { var t = +sessionStorage.getItem("u101_auto") || 0; if (Date.now() - t < 300000) return false; } catch (e) { return false; }
    try { return typeof _u78Safe === "function" && _u78Safe(); } catch (e) { return false; }
  }
  function take() {
    try { sessionStorage.setItem("u101_auto", String(Date.now())); } catch (e) {}
    try { showAppUpdate(); } catch (e) {}
    words(); window.applyAppUpdate();
  }
  function offer() {
    if (!waiting()) return;
    if (autoOk()) return take();
    try { showAppUpdate(); } catch (e) {}
    words();
  }
  function check() {
    last = Date.now(); if (!REG) return;
    var p = null; try { p = REG.update(); } catch (e) {}
    Promise.resolve(p).catch(function () {}).then(offer);
  }
  // the reload after time away starts the waiting version, and only where nothing would be lost (as before)
  window._u78Go = function () {
    try { if (!U78.waiting || !_u78Safe()) return false; _u78Keep(); } catch (e) { return false; }
    window.applyAppUpdate(); return true;
  };
  window._u78Check = check;
  var up = window.applyAppUpdate;
  window.applyAppUpdate = function () { busy = true; try { _u78Keep(); } catch (e) {} return up.apply(this, arguments); };
  SW.getRegistration().then(function (reg) {
    if (!reg) return; REG = reg;
    reg.addEventListener("updatefound", function () { var n = reg.installing; if (n) n.addEventListener("statechange", function () { if (n.state === "installed") offer(); }); });
    if (reg.installing) reg.installing.addEventListener("statechange", function (e) { if (e.target.state === "installed") offer(); });
    offer();
  }).catch(function () {});
  D.addEventListener("visibilitychange", function () { if (D.visibilityState === "visible" && Date.now() - last > 60000) check(); });
  addEventListener("pageshow", function (e) { if (e.persisted) check(); });
  addEventListener("online", function () { check(); });
  var mo = new MutationObserver(function () { words(); });
  var watch = function () { var bar = D.getElementById("updateBar"); if (bar) mo.observe(bar, { attributes: true, attributeFilter: ["hidden"] }); var acc = D.getElementById("appVersionLabel"); if (acc && acc.parentNode) mo.observe(acc.parentNode, { childList: true }); words(); };
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", watch); else watch();
  new MutationObserver(words).observe(H, { attributes: true, attributeFilter: ["lang"] });
})();
/* 12.1.1: nothing can hold the page still once what held it has gone, and a press that never reaches its button
   is pressed for you. When either happens, the phone says so once, in measurements and part names only. */
(function () {
  var D = document, H = D.documentElement, W = window;
  if (W.__ah121f) return; W.__ah121f = 1;
  // every class the app puts on the page to keep it still while something is open over it
  var LOCKS = ["orient-open", "notif-open", "pe-open", "we-open", "meet-open", "study-open", "tr47-open", "b50-open", "d70-on",
    "x93-full-open", "x89-focusing", "studio-open", "rzc-sheet-on"];
  var RAMZ = ["rz-tab", "rzc-stage", "x99-rzfix"];
  function now() { return W.performance && performance.now ? performance.now() : Date.now(); }
  function vis(e) {
    if (!e || !e.getClientRects || !e.getClientRects().length) return false;
    var c = getComputedStyle(e); if (c.display === "none" || c.visibility === "hidden" || +c.opacity < 0.05) return false;
    var r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  }
  function part(e) {
    if (!e || e.nodeType !== 1) return "-";
    var c = typeof e.className === "string" ? e.className.trim().split(/\s+/)[0] : "";
    return e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (c ? "." + c : "");
  }
  // a page can be an empty frame whose panel inside is what shows (the side list on a tablet or laptop)
  function ownVis(e) { if (vis(e)) return true; var k = e.children; for (var i = 0; i < k.length && i < 12; i++) { if (vis(k[i])) return true; var g = k[i].children; for (var j = 0; j < g.length && j < 12; j++) if (vis(g[j])) return true; } return false; }
  // something really covers the screen: a page, sheet, menu or panel that stays put while the rest scrolls
  // the app's own pages, sheets and panels that hold the page while they show
  var OWNERS = 'dialog[open], .modal-backdrop, #notifBackdrop, .sh70:not([hidden]), .x99-dim, .x99-menu, #drawer70:not([hidden]), #tr47:not([hidden]), #x93Full, #wordEd, #slideStudio:not([hidden]), #meetJoin:not([hidden]), #rzcSheet:not([hidden]), [role="dialog"]:not([hidden])';
  function covered() {
    var own = [].filter.call(D.querySelectorAll(OWNERS), ownVis); if (own.length) return part(own[0]);
    var pts = [[0.5, 0.5], [0.5, 0.3], [0.5, 0.75], [0.25, 0.5], [0.75, 0.5]];
    for (var i = 0; i < pts.length; i++) {
      var n = D.elementFromPoint(innerWidth * pts[i][0], innerHeight * pts[i][1]);
      for (; n && n !== D.body && n !== H; n = n.parentElement) {
        var c = getComputedStyle(n); if (c.position !== "fixed") continue;
        if (n.classList.contains("screen") && n.id !== "screen-ai") continue;
        var r = n.getBoundingClientRect(); if (r.width >= Math.min(280, innerWidth * 0.6) && r.height >= innerHeight * 0.5 && vis(n)) return part(n);
      }
    }
    return "";
  }
  function ramzShown() { var s = D.getElementById("screen-ai"); return !!s && s.classList.contains("active") && vis(s); }
  var STALE = {}, FREED = [];
  function sweep(why) {
    var t = now(), over = null, changed = false;
    function stale(k, yes) {
      if (!yes) { delete STALE[k]; return; }
      if (!STALE[k]) { STALE[k] = t; return; }
      // a sheet that is still sliding in is not yet on the screen: only what stays gone for over a second counts
      if (t - STALE[k] < 1200) return;
      H.classList.remove(k); delete STALE[k]; FREED.push(k); changed = true;
    }
    var on = LOCKS.filter(function (k) { return H.classList.contains(k); });
    if (on.length) { over = covered(); on.forEach(function (k) { stale(k, !over); }); } else LOCKS.forEach(function (k) { delete STALE[k]; });
    RAMZ.forEach(function (k) { stale(k, H.classList.contains(k) && !ramzShown()); });
    // the one page (the slide studio) that holds the page with a style of its own instead of a class
    if (D.body && D.body.style.overflow === "hidden" && !H.classList.contains("studio-open")) {
      if (over === null) over = covered();
      if (over) delete STALE.body; else if (!STALE.body) STALE.body = t; else if (t - STALE.body >= 1200) { D.body.style.overflow = ""; delete STALE.body; FREED.push("body-overflow"); changed = true; }
    } else delete STALE.body;
    if (changed) count("freed");
    if (changed) report("freed-lock", { why: why, freed: FREED.slice(-6).join(",") });
  }
  setInterval(function () { if (D.visibilityState !== "hidden") sweep("time"); }, 1000);
  D.addEventListener("touchstart", function () { sweep("finger"); }, { passive: true, capture: true });
  D.addEventListener("visibilitychange", function () { if (D.visibilityState === "visible") sweep("back"); });

  // a press that never lands: a finger down and up on a button, without a slide, and no press reaches it
  var SEL = 'button, [role="button"], [role="tab"], [role="menuitem"], [role="menuitemradio"], [role="option"], [role="switch"], summary, .chip, [onclick]';
  var SKIP = 'input, textarea, select, label:not([data-hx]), [contenteditable="true"], a[href], [draggable="true"], #weDoc, .studio-canvas, .pe-pages, .scan-stage, .meet-tiles, #remyChatMessages';
  // only buttons that open, move or close something are ever pressed for you; anything that pays, deletes, logs out,
  // sends, submits, shares, starts work that uses points, or can't be taken back is left to a real press
  var RISK = /pay|buy|checkout|purchase|delete|del[A-Z]|remove|logout|logOut|signOut|send|submit|spend|upgrade|subscribe|confirm|trash|wipe|clear|erase|reset|cancel|renew|redeem|gift|refund|share|publish|post|apply|restore|replace|overwrite|discard|generate|make|write|create|start|ask|convert|save|download|export|print|invite|join|leave|end|stop|record|upload|attach|grant|allow|verify|resend|regenerate|retry|undo|rate|report|contact|support|mailto|bgRow|manage|copy|referral|install|permission/i;
  var RISKW = ["point", "points", "Pay", "Buy", "Delete", "Remove", "Log out", "Sign out", "Send", "Submit", "Upgrade", "Subscribe", "Confirm", "Clear", "Erase", "Discard", "Replace", "Reset", "Share", "Publish", "Cancel", "Renew", "Redeem", "Restore", "Apply", "Post", "Invite", "Generate", "Make", "Write", "Create", "Start", "Ask", "Save", "Download", "Export", "Print", "Upload", "Verify", "Try again", "Undo", "Update now", "Join", "Leave", "End", "Stop", "Copy", "Manage", "Alerts", "Install", "Contact"];
  var RISKT = null;
  function riskWords() { if (RISKT) return RISKT; var t = function (w) { try { return W.x95 && x95.t ? x95.t(w) : w; } catch (e) { return w; } }; RISKT = []; RISKW.forEach(function (w) { RISKT.push(w.toLowerCase()); var x = String(t(w) || "").toLowerCase(); if (x && x !== w.toLowerCase()) RISKT.push(x); }); return RISKT; }
  var SAFEW = ["Close", "Back", "Home", "Menu", "Search", "Notifications", "More", "Open the menu", "Done"];
  function label(b) { return ((b.getAttribute("aria-label") || "") + " " + (b.textContent || "")).replace(/\s+/g, " ").trim().toLowerCase(); }
  function risky(b) {
    if (b.closest("form") || b.form || b.closest(".x99-menu, #x98Sel, .x99-chip, [role=alertdialog]")) return true;
    var code = (b.getAttribute("onclick") || "") + " " + (b.id || "") + " " + (typeof b.className === "string" ? b.className : "") + " " + (b.getAttribute("data-act") || "") + " " + (b.getAttribute("data-action") || "");
    if (RISK.test(code) || /danger|destruct|primary|gold|cta/i.test(code)) return true;
    var l = label(b); if (!l) return true;
    var ws = riskWords(); for (var i = 0; i < ws.length; i++) { var w = ws[i]; if (w.length < 3 ? false : new RegExp("(^|[^a-z\u00C0-\uFFFF])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^a-z\u00C0-\uFFFF])").test(l) || (/[^\x00-\x7f]/.test(w) && l.indexOf(w) >= 0)) return true; }
    return false;
  }
  function safeKind(b) {
    if (/^(tab|menuitem|option|menuitemradio)$/.test(b.getAttribute("role") || "")) return true;
    if (b.closest("#screen-you, #drawer70, header.topbar, .mini-top, .x97-safe-head, #screen-ai .ai-top")) return true;
    var c = typeof b.className === "string" ? b.className : ""; if (/(^|[\s_-])(row|item|tile|card|tab|back|close|x)([\s_-]|$)|-row|-item|-tile|-back|-close/i.test(c)) return true;
    var l = label(b), t = function (w) { try { return (W.x95 && x95.t ? x95.t(w) : w).toLowerCase(); } catch (e) { return w.toLowerCase(); } };
    return SAFEW.some(function (w) { return l === w.toLowerCase() || l === t(w); });
  }
  function rescuable(b) { return safeKind(b) && !risky(b); }
  W.__ah121rescuable = rescuable;
  var P = null, DONE = null, LOG = { dead: 0, drags: 0, blocked: 0 };
  function scrollerOf(n) { for (; n && n !== D.body && n !== H; n = n.parentElement) { var o = getComputedStyle(n).overflowY; if ((o === "auto" || o === "scroll") && n.scrollHeight > n.clientHeight + 2) return n; } return D.scrollingElement || H; }
  W.addEventListener("pointerdown", function (e) {
    P = null; if (e.pointerType !== "touch" || !e.isPrimary || !e.target || !e.target.closest) return;
    var t = e.target.closest("label[data-hx]") ? e.target.closest("label[data-hx]").parentElement : e.target;
    var b = t && t.closest && t.closest(SEL); if (!b || b.disabled || b.getAttribute("aria-disabled") === "true" || (t.closest(SKIP) && !e.target.closest("label[data-hx]"))) return;
    var sc = scrollerOf(b);
    P = { b: b, x: e.clientX, y: e.clientY, at: now(), far: 0, hit: false, end: 0, sc: sc, s0: sc.scrollTop, y0: W.scrollY, down: 1, up: 0, cancel: 0, tEnd: 0 };
  }, true);
  W.addEventListener("pointermove", function (e) { if (P && e.isPrimary) P.far = Math.max(P.far, Math.hypot(e.clientX - P.x, e.clientY - P.y)); }, true);
  D.addEventListener("touchend", function (e) { if (P) P.tEnd = 1; }, { passive: true, capture: true });
  W.addEventListener("touchend", function (e) { if (P && e.defaultPrevented) P.tEndBlocked = 1; }, { passive: true });
  W.addEventListener("touchmove", function (e) { if (e.defaultPrevented) LOG.blocked++; }, { passive: true });
  // any press that reaches the button (not only its invisible press layer) counts as landed
  W.addEventListener("click", function (e) {
    var t = e.target;
    if (DONE && t && DONE.b && (DONE.b === t || DONE.b.contains(t)) && now() - DONE.at < 1000 && e.isTrusted) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (!P || !t || !t.closest) return; if (t.closest("label[data-hx]")) { P.layer = 1; return; }
    if (P.b === t || P.b.contains(t)) P.hit = true;
  }, true);
  function end(e) {
    var p = P; if (!p || !e.isPrimary) return; p.up = e.type === "pointerup" ? 1 : 0; p.cancel = e.type === "pointercancel" ? 1 : 0; p.end = now();
    var ms = p.end - p.at; if (p.far > 10 || ms > 450) return;
    setTimeout(function () {
      if (P !== p || p.hit || !p.b.isConnected) return; P = null;
      var moved = Math.abs(p.sc.scrollTop - p.s0) + Math.abs(W.scrollY - p.y0); if (moved > 2) return;
      var under = D.elementFromPoint(p.x, p.y); if (!under || !(p.b === under || p.b.contains(under) || (under.closest && under.closest("label[data-hx]") && p.b.contains(under)))) return;
      if (!rescuable(p.b)) { report("dead-press", { part: part(p.b), rescued: 0 }); return; }
      LOG.dead++; count("rescued");
      report("dead-press", { part: part(p.b), under: part(under), down: p.down, up: p.up, cancelled: p.cancel, layer: p.layer ? 1 : 0, touchend: p.tEnd, touchendBlocked: p.tEndBlocked ? 1 : 0, dragsBlocked: LOG.blocked });
      DONE = { b: p.b, at: now() };
      try { p.b.click(); } catch (x) {}
    }, 650);
  }
  W.addEventListener("pointerup", end, true); W.addEventListener("pointercancel", end, true);

  // a drag that moves nothing on a page that has room to move
  var G = null;
  D.addEventListener("touchstart", function (e) { if (e.touches.length !== 1) { G = null; return; } var t = e.touches[0], sc = scrollerOf(e.target); G = { x: t.clientX, y: t.clientY, sc: sc, s0: sc.scrollTop, y0: W.scrollY, dy: 0, tgt: e.target }; }, { passive: true, capture: true });
  D.addEventListener("touchmove", function (e) { if (G && e.touches[0]) G.dy = Math.max(G.dy, Math.abs(e.touches[0].clientY - G.y)); }, { passive: true, capture: true });
  D.addEventListener("touchend", function () {
    var g = G; G = null; if (!g || g.dy < 60) return;
    setTimeout(function () {
      var room = g.sc.scrollHeight - g.sc.clientHeight, moved = Math.abs(g.sc.scrollTop - g.s0) + Math.abs(W.scrollY - g.y0);
      if (room < 40 || moved > 2) return; LOG.drags++;
      if (LOG.drags >= 2) report("dead-drag", { finger: Math.round(g.dy), moved: Math.round(moved), scroller: part(g.sc), room: Math.round(room), under: part(g.tgt), dragsBlocked: LOG.blocked });
      sweep("drag");
    }, 350);
  }, { passive: true, capture: true });

  /*TEST-ONLY*/
  // the test version only: how many holds were freed and presses pressed, kept on this phone and shown at the end of Your account
  function count(k) {
    if (!W.__AH_TEST) return;
    try { var n = (+localStorage.getItem("ah121t_" + k) || 0) + 1; localStorage.setItem("ah121t_" + k, String(n)); } catch (e) {}
    shown();
  }
  function shown() {
    if (!W.__AH_TEST) return; var v = D.getElementById("appVersionLabel"); if (!v) return;
    var n = D.getElementById("ah121Count"); if (!n) { n = D.createElement("p"); n.id = "ah121Count"; n.style.cssText = "margin:8px 0 0;font:600 13px/1.4 var(--sans,system-ui);color:var(--ash,#555)"; v.parentNode.insertBefore(n, v.nextSibling); }
    var g = function (k) { try { return +localStorage.getItem("ah121t_" + k) || 0; } catch (e) { return 0; } };
    n.textContent = "Test: " + g("freed") + " holds freed, " + g("rescued") + " presses rescued";
  }
  if (W.__AH_TEST) { setInterval(shown, 2000); shown(); }
  /*END-TEST*/
  // the report: once per kind per opening of the app, measurements and part names only
  var SENT = {};
  var REPORT_ON = false;   // stays off until the person says yes
  function report(kind, d) {
    if (!REPORT_ON || SENT[kind]) return; SENT[kind] = 1;
    try {
      var vv = W.visualViewport, scr = D.querySelector(".screen.active"), ua = navigator.userAgent, m = /Version\/([\d.]+)/.exec(ua), os = /OS (\d+)_/.exec(ua);
      var st = [
        "page " + (scr ? scr.id : "-"),
        Object.keys(d).map(function (k) { return k + " " + d[k]; }).join(", "),
        "locks " + (LOCKS.concat(RAMZ).filter(function (k) { return H.classList.contains(k); }).join(",") || "none") + " covered " + (covered() || "no"),
        "html " + getComputedStyle(H).overflowY + " body " + (D.body ? getComputedStyle(D.body).overflowY + "/" + getComputedStyle(D.body).position : "-"),
        "open " + ([].filter.call(D.querySelectorAll("dialog[open], .modal-backdrop, .sh70:not([hidden]), #notifBackdrop, .x99-dim"), vis).map(part).slice(0, 5).join(",") || "none"),
        "zoom " + (vv ? (Math.round(vv.scale * 100) / 100) + " at " + Math.round(vv.offsetLeft) + "," + Math.round(vv.offsetTop) + " seen " + Math.round(vv.width) + "x" + Math.round(vv.height) : "-") + " window " + innerWidth + "x" + innerHeight,
        "app " + ((navigator.standalone || (W.matchMedia && matchMedia("(display-mode: standalone)").matches)) ? "home screen" : "browser") + " ios " + (os ? os[1] : "-") + " safari " + (m ? m[1] : "-")
      ].join(" | ");
      fetch((typeof API_BASE === "string" ? API_BASE : "") + "/api/client-error", { method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true,
        body: JSON.stringify({ message: ("Phone check: " + kind).slice(0, 300), where: "f121", stack: st.slice(0, 900) }) }).catch(function () {});
    } catch (x) {}
  }
  W.__ah121report = report;
})();
/* 12.1.1: the iPhone repairs, second round. Each one works whatever order the phone fires its events in. */
(function () {
  var D = document, H = D.documentElement, W = window;
  if (W.__ah121s) return; W.__ah121s = 1;
  function vis(e) { if (!e || !e.getClientRects().length) return false; var c = getComputedStyle(e); return c.display !== "none" && c.visibility !== "hidden" && +c.opacity > 0.05; }

  /* 3. Word: with More open, typing in the document closes More. It goes by the words changing, not by one kind of key
     event, so the phone's own keyboard, its suggestions and dictation all count; a button pressed inside More does not */
  var MORE_AT = 0;
  function moreOpen() { var n = D.getElementById("wePhoneMore"); return !!n && !n.hidden; }
  function moreShut() { try { if (typeof wpMoreClose === "function") wpMoreClose(); } catch (e) {} }
  D.addEventListener("pointerdown", function (e) { if (e.target && e.target.closest && e.target.closest("#wePhoneMore, #wpMoreBtn, .we-menu")) MORE_AT = Date.now(); }, true);
  function typed() { return moreOpen() && Date.now() - MORE_AT > 700; }
  function weWatch() {
    var d = D.getElementById("weDoc"); if (!d || d.__ah121) return; d.__ah121 = 1;
    new MutationObserver(function (l) {
      if (!typed()) return;
      var a = D.activeElement; if (!a || !(a === d || d.contains(a))) return;
      if (l.some(function (m) { return m.type === "characterData" || [].some.call(m.addedNodes, function (n) { return n.nodeType === 3; }); })) moreShut();
    }).observe(d, { characterData: true, childList: true, subtree: true });
  }
  setInterval(weWatch, 1500);
  D.addEventListener("input", function (e) { if (typed() && e.target && e.target.closest && e.target.closest("#weDoc")) moreShut(); }, true);

  /* 4. The small More button under chosen words goes as soon as anything covers the words, such as Word's File page
     sliding in after the press, not only at the moment of a press */
  function chipCheck() {
    var c = D.querySelector(".x99-chip"); if (!c || c.hidden) return;
    var a = D.activeElement, s = getSelection(), host = null, r = null;
    if (a && (a.tagName === "TEXTAREA" || a.tagName === "INPUT") && a.selectionStart !== a.selectionEnd) { host = a; r = a.getBoundingClientRect(); }
    else if (s && s.rangeCount && !s.isCollapsed) { var n = s.anchorNode; n = n && (n.nodeType === 1 ? n : n.parentElement); host = n && n.closest && n.closest('[contenteditable=""], [contenteditable=true]'); if (host) { var rs = s.getRangeAt(0).getClientRects(); r = rs[rs.length - 1] || s.getRangeAt(0).getBoundingClientRect(); } }
    if (!host || !r || (!r.width && !r.height)) { c.hidden = true; return; }
    var x = Math.max(1, Math.min(innerWidth - 2, r.left + Math.min(r.width, 40) / 2)), y = Math.max(1, Math.min(innerHeight - 2, r.top + Math.min(r.height, 24) / 2));
    if (r.bottom < 0 || r.top > innerHeight) { c.hidden = true; return; }
    c.style.pointerEvents = "none"; var hit = D.elementFromPoint(x, y); c.style.pointerEvents = "";
    if (!hit || !(hit === host || host.contains(hit))) c.hidden = true;
  }
  setInterval(chipCheck, 300);

  /* 5. After typing in a small box the page goes back to its own size. The phone only zooms back out when the page
     says how far it may zoom, and the page no longer said it (pinch to zoom stays on), so it says it for a moment */
  (function () {
    var vv = W.visualViewport, m = D.querySelector('meta[name="viewport"]'); if (!vv || !m) return;
    var busy = 0;
    function field(t) { return !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }
    function back() {
      if (busy || vv.scale <= 1.02 || field(D.activeElement)) return;
      busy = 1; var base = m.getAttribute("content") || "";
      var one = base.replace(/,\s*(initial|maximum|minimum)-scale=[\d.]+/g, "").replace(/,\s*user-scalable=\w+/g, "") + ", initial-scale=1, maximum-scale=1";
      m.setAttribute("content", one);
      setTimeout(function () { m.setAttribute("content", base); busy = 0; }, 400);
    }
    D.addEventListener("focusout", function (e) { if (field(e.target)) { setTimeout(back, 450); setTimeout(back, 900); } }, true);
    vv.addEventListener("resize", function () { if (!field(D.activeElement)) setTimeout(back, 300); });
    ["switchTab", "goBack", "weClose"].forEach(function (k) { var f = W[k]; if (typeof f !== "function" || f.__ah121) return; var w = function () { var r = f.apply(this, arguments); setTimeout(back, 450); return r; }; w.__ah121 = 1; W[k] = w; });
  })();

  /* 6 and the strip above the top bar: the gap above the floating top bar shows the page's own background, never the
     page's words sliding under the clock */
  function z(e) { var v = parseInt(getComputedStyle(e).zIndex, 10); return isNaN(v) ? 1 : v; }
  function strip() {
    var tb = D.querySelector("header.topbar"), s = D.getElementById("ah121Top");
    var on = !!tb && vis(tb) && !H.classList.contains("rzc-stage") && !H.classList.contains("x99-rzfix");
    var r = on ? tb.getBoundingClientRect() : null, h = r ? Math.round(r.top) : 0;
    if (!on || h < 12 || r.bottom < 0) { if (s) s.hidden = true; return; }
    if (!s) { s = D.createElement("div"); s.id = "ah121Top"; s.setAttribute("aria-hidden", "true"); D.body.appendChild(s); }
    var b = getComputedStyle(D.body, "::before");
    var css = "position:fixed;inset:0;pointer-events:none;z-index:" + Math.max(1, z(tb) - 1) + ";background-color:" + b.backgroundColor + ";background-image:" + b.backgroundImage + ";background-size:" + b.backgroundSize + ";background-position:" + b.backgroundPosition + ";background-repeat:" + b.backgroundRepeat + ";clip-path:inset(0 0 calc(100% - " + h + "px) 0);-webkit-clip-path:inset(0 0 calc(100% - " + h + "px) 0)";
    if (s.__css !== css) { s.style.cssText = css; s.__css = css; }
    s.hidden = false;
  }
  setInterval(strip, 700); addEventListener("resize", strip); addEventListener("scroll", function () { if (!D.getElementById("ah121Top")) strip(); }, { passive: true });
  try { new MutationObserver(strip).observe(H, { attributes: true, attributeFilter: ["class", "data-theme", "data-design", "style"] }); } catch (e) {}

  /* 7. Ramz's background reaches the very bottom of the screen, under the message box and the phone's home bar */
  var st = D.createElement("style");
  st.textContent = "html.rzc-stage:not(#a#b#c#d) body #rzcBg { position: fixed !important; top: 0 !important; left: 0 !important; right: 0 !important; bottom: calc(0px - env(safe-area-inset-bottom, 0px)) !important; height: auto !important; min-height: calc(100lvh + env(safe-area-inset-bottom, 0px)) !important; }" +
    /* 1. an answer is drawn as one flat part while it scrolls: it only moves sideways while a finger swipes it to reply */
    "html.rzc-stage body #remyChatMessages .rzc-p:not(.rzc-swipe):not(.rzc-swback) { transform: none !important; }";
  (D.head || H).appendChild(st);

  /*TEST-ONLY*/
  /* the test copy only: a made-up long chat to scroll through (kept on this phone, nothing sent, nothing spent) */
  if (W.__AH_TEST) {
    var CHAT = [
        ["What is engineering?", "Engineering is the use of science, mathematics and practical experience to design, build and improve things that solve real problems, such as bridges, machines, software, power systems and medical devices.\n\nIts main branches include civil, mechanical, electrical, chemical and computer engineering."],
        ["Explain more simply", "Engineers take what scientists know and use it to make useful things that work within limits of money, time and safety.\n\nA scientist asks why a bridge holds weight. An engineer builds one that holds a certain weight for a certain cost."],
        ["Give an example", "A town needs a bridge for lorries of 40 tonnes, with a budget and 18 months to build it.\n\nCivil engineers pick the materials, work out the loads, plan the foundations and check that it stays safe in floods and strong wind."],
        ["Compare mitosis and meiosis", "The main difference is what each one makes and what it needs.\n\n| | Mitosis | Meiosis |\n|---|---|---|\n| Divisions | One | Two |\n| New cells | 2, the same | 4, all different |\n| Used for | Growth and repair | Eggs and sperm |\n\nIf the question says growth, think mitosis. If it says variation, think meiosis."],
        ["What is the difference between coding and programming?", "Coding is writing the instructions a computer follows. Programming is the whole job around it: working out what the program must do, planning it, writing the code, testing it and fixing it.\n\nSo coding is one part of programming, the way laying bricks is one part of building a house.", ["Give me a way to remember it", "Quiz me on both", "Put it in an exam answer"]]
      ];
    function madeUp() {
      var l = [], t0 = Date.now() - 86400000;
      for (var r = 0; r < 8; r++) CHAT.forEach(function (c, i) { var k = r * CHAT.length + i; l.push({ role: "user", content: c[0], at: t0 + k * 240000 }); l.push({ role: "assistant", content: c[1], at: t0 + k * 240000 + 60000 }); });
      try { var id = (typeof currentUser === "object" && currentUser && currentUser.id) || ""; localStorage.setItem("mc_chats_" + id, JSON.stringify({ remy: l, cite: [] })); } catch (e) {}
      try { if (typeof setRemySubmode === "function") setRemySubmode("chat"); remyChatHistory.length = 0; restoreChats(); } catch (e) {}
      try { showToast("A made-up chat of " + l.length + " messages is ready in Ramz."); } catch (e) {}
    }
    function madeUpRow() {
      var v = D.getElementById("appVersionLabel"); if (!v || D.getElementById("ah121Chat")) return;
      var b = D.createElement("button"); b.type = "button"; b.id = "ah121Chat"; b.textContent = "Test: add a made-up long chat";
      b.style.cssText = "display:block;margin:10px 0 0;min-height:44px;padding:0 16px;border-radius:22px;border:1.5px solid var(--line,#ccd);background:var(--lk-box,#fff);color:var(--bone,#222);font:600 14px var(--sans,system-ui)";
      b.addEventListener("click", madeUp); v.parentNode.insertBefore(b, v.nextSibling);
    }
    setInterval(madeUpRow, 2000);
  }
  /*END-TEST*/
})();
