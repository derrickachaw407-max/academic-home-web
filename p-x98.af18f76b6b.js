/* Academic-Home 11.2: no bottom bar. Search sits in the top bar, the logo goes Home,
   and every page has a clear way back and a way Home. */
(function () {
  "use strict";
  var D = document, H = D.documentElement;
  function $(id) { return D.getElementById(id); }
  function svg(d) { return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + d + "</svg>"; }
  var HOUSE = svg('<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9"/>');
  var LENS = svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>');
  var CHEV = svg('<path d="m15 18-6-6 6-6"/>');
  function go(tab) { try { switchTab(tab); } catch (e) {} }
  function active() { var s = D.querySelector(".screen.active"); return s ? s.id.replace(/^screen-/, "") : ""; }

  // where you came from, so Back goes there
  var trail = [], last = "";
  function track() {
    var a = active(); if (!a || a === last) return;
    if (last) { if (trail[trail.length - 1] === a) trail.pop(); else trail.push(last); if (trail.length > 30) trail.shift(); }
    last = a;
  }
  function back() {
    var to = trail.pop(); while (to && (to === active() || !$("screen-" + to))) to = trail.pop();
    last = ""; go(to || "home"); track();
  }

  function topbar() {
    var tb = D.querySelector("header.topbar"); if (!tb) return;
    var bell = $("bellBtn");
    if (!$("x98Search") && bell) {
      var s = D.createElement("button"); s.type = "button"; s.className = "icon-btn x98-search"; s.id = "x98Search";
      s.setAttribute("aria-label", "Search"); s.innerHTML = LENS;
      s.addEventListener("click", function () { try { openSearch(); } catch (e) {} });
      bell.parentNode.insertBefore(s, bell);
    }
    var br = tb.querySelector(".brand");
    if (br && !br.dataset.x98) {
      br.dataset.x98 = "1"; br.setAttribute("role", "link"); br.setAttribute("tabindex", "0"); br.setAttribute("aria-label", "Academic-Home: Home");
      br.addEventListener("click", function () { go("home"); });
      br.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go("home"); } });
    }
    if (!$("x98Back") && br) {
      var b = D.createElement("button"); b.type = "button"; b.className = "icon-btn x98-back"; b.id = "x98Back"; b.hidden = true;
      b.setAttribute("aria-label", "Back"); b.innerHTML = CHEV;
      b.addEventListener("click", back);
      br.parentNode.insertBefore(b, br);
    }
    // the top bar's Back shows on pages that have no Back or Close of their own
    var a = active(), scr = $("screen-" + a), own = false;
    if (scr && a !== "home") scr.querySelectorAll('button[aria-label^="Back"], button[aria-label^="Close"], .mini-x, .x96-back').forEach(function (x) { if (x.getClientRects().length) own = true; });
    var want = !!scr && a !== "home" && a !== "ai" && !own && !H.classList.contains("mini-full");
    var bk = $("x98Back"); if (bk && bk.hidden === want) bk.hidden = !want;
    if (H.classList.contains("x98-backon") !== want) H.classList.toggle("x98-backon", want);
  }

  function homeBtn(host, cls) {
    if (!host || host.querySelector(".x98-home")) return;
    var b = D.createElement("button"); b.type = "button"; b.className = "x98-home " + (cls || "");
    b.setAttribute("aria-label", "Home"); b.innerHTML = HOUSE;
    b.addEventListener("click", function () { go("home"); });
    host.appendChild(b);
  }
  function homes() {
    D.querySelectorAll(".mini-top").forEach(function (t) { homeBtn(t); });
    homeBtn(D.querySelector("#screen-ai .ai-top"), "ai-round");
  }


  /* ---------------------------------------------------------------- Home: fewer things competing */
  // "What to do next" repeats the Ramz box, Convert a file and Today's study above it, and the film card is
  // in Guides: both start switched off in Arrange Home, where anyone can turn them back on.
  (function () {
    if (typeof _h70Default !== "function" || _h70Default.x98) return;
    var d0 = _h70Default;
    _h70Default = function () { var d = d0.apply(this, arguments); d.off = { films: 1 }; return d; };
    _h70Default.x98 = true;
    try { H70.st = null; _h70Apply(); } catch (e) {}
  })();
  function plan() {
    var p = ""; try { p = userPlan; } catch (e) {}
    var pass = !!p && !/^(free|payperuse)$/.test(p);
    if (H.classList.contains("x98-pass") !== pass) H.classList.toggle("x98-pass", pass);
    // "What to do next": the getting-started rows repeat Home's own Ramz box, tiles and Today's study, so only
    // "Carry on" rows (a page you were writing, a deck, a quiz) stay, and the section hides when there are none
    var hc = $("homeContinue");
    if (hc) { var keep = !!hc.querySelector("#homeContinueList > :not(.n70-s)"); if (hc.classList.contains("x98-none") === keep) hc.classList.toggle("x98-none", !keep); }
  }
  // manual research writing starts by offering the page you were already writing
  var carry = { asked: false, topic: "" };
  function carryOn() {
    var b = $("brief50");
    if (!b || b.hidden) { carry.asked = false; carry.topic = ""; return; }
    var st = "", cur = null; try { st = BRIEF50.step; cur = BRIEF50.cur; } catch (e) {}
    var old = $("x98Carry");
    if (st !== "topic" || (cur && (cur.topic || "").trim())) { if (old) old.remove(); return; }
    if (!carry.asked && typeof _weSessionGet === "function") {
      carry.asked = true;
      _weSessionGet().then(function (k) { carry.topic = (k && k.guide && k.guide.topic) || ""; soon(); });
    }
    if (!carry.topic || old) return;
    var h = b.querySelector(".b50-h"); if (!h) return;
    var row = D.createElement("button"); row.type = "button"; row.id = "x98Carry"; row.className = "x98-carry";
    row.innerHTML = "<small></small><strong></strong><span></span>";
    row.children[0].textContent = "Carry on with your page"; row.children[1].textContent = carry.topic; row.children[2].textContent = "Or start something new below.";
    row.addEventListener("click", function () { try { briefClose(); } catch (e) {} try { openWordEditor(); weResume(); } catch (e) {} });
    h.parentNode.insertBefore(row, h);
  }

  /* ---------------------------------------------------------------- Your files, when it has none */
  function filesEmpty() {
    var l = $("activityList"); if (!l) return;
    var none = !l.querySelector(":scope > *:not(.x98-empty)") || ![].some.call(l.children, function (c) { return !c.classList.contains("x98-empty") && c.getClientRects().length; });
    var e = $("x98FilesEmpty");
    if (none && !e) {
      e = D.createElement("div"); e.id = "x98FilesEmpty"; e.className = "x98-empty";
      e.innerHTML = '<p class="x98-empty-h"></p><button type="button" class="btn btn-primary"></button>';
      e.firstChild.textContent = "Nothing here yet"; e.lastChild.textContent = "Start something new";
      e.lastChild.addEventListener("click", function () { try { toggleNewPop(true); } catch (x) {} });
      l.parentNode.insertBefore(e, l.nextSibling);
    } else if (!none && e) e.remove();
  }

  /* ---------------------------------------------------------------- previews: one slim bar */
  var LIST = svg('<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>');
  function slimBars() {
    D.querySelectorAll(".modal-backdrop").forEach(function (bd) {
      if (bd.style.display === "none" || !bd.getClientRects().length) return;
      var head = bd.querySelector(".modal-sheet > .modal-head"), body = bd.querySelector(".modal-body"); if (!head || !body) return;
      var sel = body.querySelector(".ap84-bar .ap84-sel"), acts = body.querySelector(".rd59-acts");
      if (acts && !acts.children.length) acts = null;
      if (!sel && !acts) { if (!head.querySelector(".x98-acts")) body.style.removeProperty("padding-top"); return; }
      body.style.setProperty("padding-top", "0", "important");   // the page starts right under the title bar
      var box = head.querySelector(".x98-acts");
      if (!box) { box = D.createElement("div"); box.className = "x98-acts"; var close = head.querySelector(".modal-close"); head.insertBefore(box, close && close.parentNode === head ? close : null); }
      var had = box.querySelector(".x98-goto-sel");
      if (had && sel) {   // already set up: keep the copy's choices the same as the app's list, and leave the rest as it is
        if (had.innerHTML !== sel.innerHTML && D.activeElement !== had) { had.innerHTML = sel.innerHTML; had.value = sel.value; }
        var bar0 = body.querySelector(".ap84-bar"); if (bar0) bar0.hidden = true;
        if (!acts) return;
      }
      box.textContent = "";
      if (sel) {
        // 11.5: a copy of the list goes in the title bar; the app's own list stays in its bar, so the app can fill it
        // again (adding pages to a preview failed when the list had been moved away)
        var g = D.createElement("label"); g.className = "x98-goto"; g.innerHTML = LIST; g.title = "Go to";
        var cp = D.createElement("select"); cp.className = "ap84-sel x98-goto-sel"; cp.innerHTML = sel.innerHTML; cp.value = sel.value;
        cp.setAttribute("aria-label", "Go to a part");
        cp.addEventListener("change", function () { sel.value = cp.value; sel.dispatchEvent(new Event("change", { bubbles: true })); sel.dispatchEvent(new Event("input", { bubbles: true })); });
        g.appendChild(cp); box.appendChild(g);
        var bar = body.querySelector(".ap84-bar"); if (bar) bar.hidden = true;
      }
      if (acts) {
        [].slice.call(acts.children).forEach(function (b) {
          var lab = b.querySelector("span"); if (lab && !b.getAttribute("aria-label")) b.setAttribute("aria-label", lab.textContent.trim());
          if (lab) b.title = lab.textContent.trim();
          b.classList.add("x98-act"); box.appendChild(b);
        });
        var row = body.querySelector(".rd59-tools"); if (row) row.hidden = true;
      }
      // a title that fits beside the buttons
      var tt = head.querySelector(".modal-title");
      if (tt && /^Word document preview$/i.test(tt.textContent.trim())) tt.textContent = T("Preview");
    });
  }

  /* ---------------------------------------------------------------- manual research writing, on a phone */
  var GA = { i: -1, at: 0, t: 0 };
  function T(s) { try { if (window.x95 && x95.t) return x95.t(s); } catch (e) {} return s; }
  function subLine() {
    var el = $("wgListSub"), g = null; try { g = _wg(); } catch (e) {} if (!el || !g || !g.items) return;
    var n = g.items.filter(function (x) { return x.added; }).length;
    var want = T("In your page") + ": " + n + ". " + T("Check the paper before you rely on it.");
    if (el.textContent !== want) el.textContent = want;
    el.classList.add("x98-sub");
    // "Added" is said on the statement itself, inside the panel, not in a pop-up over the text
    D.querySelectorAll("#wgItems .x98-added").forEach(function (x) { x.remove(); });
    if (GA.at && Date.now() - GA.at < 5900 && GA.i >= 0) {
      var card = D.querySelectorAll("#wgItems .we-guide-item")[GA.i];
      if (card) { var p = D.createElement("p"); p.className = "x98-added"; p.setAttribute("role", "status"); p.textContent = T("Added to your page, with its citation and reference."); card.appendChild(p); }
    }
  }
  function guide() {
    // adding a statement also adds its reference, and on a phone the statements stay open for the next one
    if (typeof weGuideAdd === "function" && !weGuideAdd.x98) {
      var add0 = weGuideAdd;
      weGuideAdd = function (i) {
        var g = null, it = null, was = false; try { g = _wg(); it = g && g.items[i]; was = !!(it && it.added); } catch (e) {}
        var list = $("wgItems"), box = list; while (box && box !== D.body && box.scrollHeight <= box.clientHeight + 2) box = box.parentElement;
        var top = box ? box.scrollTop : 0;
        // its own "added" pop-ups would cover the statements: the panel says it instead (see subLine)
        var st = window.showToast, quiet = function (m) { if (/^(In your page, with its citation|Reference added under References)/.test(String(m || ""))) return; return st.apply(this, arguments); };
        window.showToast = quiet;
        var r; try { r = add0.apply(this, arguments); } finally { window.showToast = st; }
        if (it && it.added && !was) {
          window.showToast = quiet;
          try { if (it.ref && !(g.refs[_wgRefId(it)] && g.refs[_wgRefId(it)].added)) weGuideRef(i); } catch (e) {}
          window.showToast = st;
          if (innerWidth < 900) { try { weGuideOpen(true); } catch (e) {} if (box) box.scrollTop = top; }
          GA.i = i; GA.at = Date.now(); subLine(); clearTimeout(GA.t); GA.t = setTimeout(subLine, 6000);
        }
        return r;
      };
      weGuideAdd.x98 = true;
    }
    // the note above the statements says only how many are in the page, and to check the paper
    if (typeof _wgPaintList === "function" && !_wgPaintList.x98) {
      var pl = _wgPaintList;
      _wgPaintList = function () { var r = pl.apply(this, arguments); try { subLine(); } catch (e) {} return r; };
      _wgPaintList.x98 = true;
    }
    // the subtopics list doesn't repeat "From your template" under every heading
    if (typeof _wgPaintOutline === "function" && !_wgPaintOutline.x98) {
      var po = _wgPaintOutline;
      _wgPaintOutline = function () { try { _wg().subs.forEach(function (x) { if (x.why === "From your template") x.why = ""; }); } catch (e) {} return po.apply(this, arguments); };
      _wgPaintOutline.x98 = true;
    }
    // the page is named after the topic instead of "Untitled document"
    try {
      if (typeof we !== "undefined" && we && we.guide && we.guide.topic && !we.x98named && /^Untitled document/i.test(we.name || "")) {
        we.x98named = true; weRename(String(we.guide.topic).slice(0, 80));
        try { _we58Title(); } catch (e) {} var nm = $("weName"), nt = $("weNameText"); if (nm) nm.value = we.name; if (nt) nt.textContent = we.name;
      }
    } catch (e) {}
    // "Back to suggestions" says how far you are
    var bk = $("wgBack");
    if (bk && !bk.hidden) { try { var g2 = _wg(), n = g2.items.filter(function (x) { return x.added; }).length, t = "Statements: " + n + " of " + g2.items.length; if (bk.dataset.x98 !== t) { bk.dataset.x98 = t; bk.setAttribute("aria-label", "Back to the statements"); } } catch (e) {} }
  }

  /* ---------------------------------------------------------------- a long press on text: useful actions */
  // Choosing text (a long press on a phone, a drag or Shift and the arrows on a computer) shows a small bar of
  // actions under it. The phone's own Copy, Paste and Look Up stay as they are: the bar sits below the text, away
  // from the phone's own menu. Shift+F10 or the menu key moves to the bar; Escape hides it.
  var SB = { el: null, text: "", field: null, range: null, t: 0 };
  function sbMake() {
    if (SB.el) return SB.el;
    var el = D.createElement("div"); el.id = "x98Sel"; el.className = "x98-sel"; el.hidden = true;
    el.setAttribute("role", "toolbar"); el.setAttribute("aria-label", "Actions for the text you chose");
    [["copy", "Copy"], ["plain", "Plainer words"], ["ask", "Ask Ramz · 1 point"], ["search", "Search"], ["human", "Humanizer"], ["aid", "AI detector"]].forEach(function (a) {
      var b = D.createElement("button"); b.type = "button"; b.dataset.act = a[0]; b.textContent = a[1];
      b.addEventListener("mousedown", function (e) { e.preventDefault(); });   // keeps the text chosen
      b.addEventListener("click", function () { sbDo(a[0]); });
      el.appendChild(b);
    });
    el.addEventListener("keydown", function (e) {
      var bs = [].slice.call(el.querySelectorAll("button")).filter(function (b) { return !b.hidden; }), i = bs.indexOf(D.activeElement);
      if (e.key === "Escape") { e.preventDefault(); sbHide(true); }
      else if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); var d = (e.key === "ArrowRight") !== (H.getAttribute("dir") === "rtl") ? 1 : -1; bs[(i + d + bs.length) % bs.length].focus(); }
    });
    D.body.appendChild(el); SB.el = el; return el;
  }
  function sbHide(back) {
    if (!SB.el || SB.el.hidden) return;
    SB.el.hidden = true;
    if (back) { try { if (SB.field) SB.field.focus(); } catch (e) {} }
  }
  function editable(n) { var e = n && (n.nodeType === 1 ? n : n.parentElement); return !!(e && e.closest && e.closest('[contenteditable=""], [contenteditable="true"]')); }
  function sbRead() {
    var a = D.activeElement;
    if (a && (a.tagName === "TEXTAREA" || (a.tagName === "INPUT" && /^(text|search|)$/.test(a.type))) && a.selectionStart !== a.selectionEnd) {
      if (a.type === "password" || a.closest("#x98Sel")) return null;
      return { text: a.value.slice(a.selectionStart, a.selectionEnd), field: a, range: null, rect: a.getBoundingClientRect(), edit: !a.readOnly && !a.disabled };
    }
    var sel = window.getSelection(); if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
    var r = sel.getRangeAt(0), host = r.commonAncestorContainer; host = host.nodeType === 1 ? host : host.parentElement;
    if (!host || host.closest("#x98Sel, input, textarea, [aria-hidden=true]")) return null;
    var rects = r.getClientRects(), last = rects[rects.length - 1] || r.getBoundingClientRect();
    return { text: sel.toString(), field: null, range: r.cloneRange(), rect: last, edit: editable(r.startContainer) && editable(r.endContainer) };
  }
  function sbShow() {
    var s = sbRead();
    if (!s || s.text.replace(/\s+/g, "").length < 2) { sbHide(); return; }
    var el = sbMake(); SB.text = s.text.trim(); SB.field = s.field; SB.range = s.range;
    el.querySelector('[data-act="plain"]').hidden = !s.edit;
    var on = active();
    el.querySelector('[data-act="human"]').hidden = on === "natural";
    el.querySelector('[data-act="aid"]').hidden = on === "aid";
    el.querySelector('[data-act="ask"]').hidden = on === "ai";
    el.hidden = false;
    var w = el.offsetWidth, h = el.offsetHeight, r = s.rect, vv = window.visualViewport;
    var vh = vv ? vv.height + vv.offsetTop : innerHeight, top = (s.field ? Math.min(r.bottom, vh - h - 12) : r.bottom) + 10;
    if (top + h > vh - 8) top = Math.max(8, r.top - h - 54);           // no room below: above, clear of the phone's own menu
    var left = Math.max(8, Math.min(innerWidth - w - 8, (s.field ? r.left + 12 : r.left + r.width / 2 - w / 2)));
    el.style.top = Math.round(top) + "px"; el.style.left = Math.round(left) + "px";
  }
  function sbSoon() { clearTimeout(SB.t); SB.t = setTimeout(sbShow, 260); }
  D.addEventListener("selectionchange", sbSoon);
  D.addEventListener("pointerup", sbSoon, true);
  addEventListener("scroll", function () { if (SB.el && !SB.el.hidden) sbSoon(); }, true);
  D.addEventListener("keydown", function (e) {
    if ((e.key === "F10" && e.shiftKey) || e.key === "ContextMenu") { if (SB.el && !SB.el.hidden) { e.preventDefault(); SB.el.querySelector("button:not([hidden])").focus(); } }
    else if (e.key === "Escape" && SB.el && !SB.el.hidden && !SB.el.contains(D.activeElement)) sbHide();
  }, true);
  function sbPut(t) {
    if (SB.field) { var f = SB.field; f.focus(); f.setRangeText(t, f.selectionStart, f.selectionEnd, "select"); f.dispatchEvent(new Event("input", { bubbles: true })); return; }
    var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(SB.range);
    if (!D.execCommand("insertText", false, t)) { SB.range.deleteContents(); SB.range.insertNode(D.createTextNode(t)); }
  }
  function sbDo(k) {
    var t = SB.text; if (!t) return;
    if (k === "copy") { try { navigator.clipboard.writeText(t).then(function () { showToast("Copied"); }, function () { D.execCommand("copy"); showToast("Copied"); }); } catch (e) { D.execCommand("copy"); } sbHide(); return; }
    if (k === "plain") {
      var nw = window.NW88, out = nw && nw.fixSimple ? nw.fixSimple(t) : null;
      if (!out || !out.changed || out.text.trim() === t) { showToast("Nothing to change here: it already reads plainly."); sbHide(); return; }
      sbPut(out.text); showToast("Changed to plainer words. Undo puts it back."); sbHide(); return;
    }
    sbHide();
    try { window.getSelection().removeAllRanges(); } catch (e) {}
    if (k === "ask") {
      go("ramzai"); try { setAIMode("remy"); } catch (e) {}
      setTimeout(function () { var i = $("remyInput"); if (!i) return; var pre = "Explain this in plain words:"; try { if (window.x95 && x95.t) pre = x95.t(pre); } catch (e) {} i.value = pre + " \u201c" + t.slice(0, 1500) + "\u201d"; try { autoGrowRemyInput(i); } catch (e) {} i.focus(); }, 350);
    } else if (k === "search") {
      try { openSearch(); var q = $("searchInput"); q.value = t.slice(0, 80); renderSearch(); } catch (e) {}
    } else if (k === "human") { try { openHumanizer(t); } catch (e) {} }
    else if (k === "aid") { try { openAidDetector(t); } catch (e) {} }
  }


  /* ---------------------------------------------------------------- See it at work: films of the whole app */
  // Eight longer films walk through the app (11.2), with spoken words and captions. They sit above the short
  // tool films, play in the same player, stream only when played and are never saved for offline (sw.js).
  var G98 = /*G98*/[{"k": "g1", "title": "Find your way around", "open": "Guides", "sec": 84, "src": "/films/guide-1-find-your-way.3bef3346d3.mp4", "poster": "/films/guide-1-find-your-way.dd483193b8.jpg"}, {"k": "g2", "title": "Make it yours", "open": "Look and feel", "sec": 42, "src": "/films/guide-2-make-it-yours.3406aacaa7.mp4", "poster": "/films/guide-2-make-it-yours.1325ed85f4.jpg"}, {"k": "g3", "title": "Files and PDFs", "open": "Convert a file", "sec": 50, "src": "/films/guide-3-files-and-pdfs.ede81bf3c7.mp4", "poster": "/films/guide-3-files-and-pdfs.8878a8bf88.jpg"}, {"k": "g4", "title": "Write and present", "open": "Humanizer", "sec": 55, "src": "/films/guide-4-write-and-present.d57dc82849.mp4", "poster": "/films/guide-4-write-and-present.ebd20d311d.jpg"}, {"k": "g5", "title": "Ramz", "open": "Ramz", "sec": 53, "src": "/films/guide-5-ramz.9807fb071e.mp4", "poster": "/films/guide-5-ramz.4c0053bc41.jpg"}, {"k": "g6", "title": "Study and plan", "open": "Exam dates", "sec": 39, "src": "/films/guide-6-study-and-plan.56fe086fcd.mp4", "poster": "/films/guide-6-study-and-plan.7ce23ee8b3.jpg"}, {"k": "g7", "title": "Research, step by step", "open": "Research path", "sec": 73, "src": "/films/guide-7-research-step-by-step.7f4ae9d1be.mp4", "poster": "/films/guide-7-research-step-by-step.c50076def9.jpg"}, {"k": "g8", "title": "Your account", "open": "Your account", "sec": 36, "src": "/films/guide-8-your-account.b808ed8937.mp4", "poster": "/films/guide-8-your-account.f445d7b0a0.jpg"}]/*G98*/, G98CUR = null;
  function g98Film(k) { for (var i = 0; i < G98.length; i++) if (G98[i].k === k) return G98[i]; return null; }
  function g98Time(sec) { var m = Math.floor(sec / 60), s = sec % 60; return m ? m + " min " + (s ? s + " s" : "") : s + " s"; }
  function g98Run(label) { try { var a = SEARCH_ACTIONS.filter(function (x) { return x[0] === label; })[0]; if (a) a[3](); } catch (e) {} }
  (function () {
    if (typeof window._f70Draw !== "function" || window._f70Draw.x98) return;
    var d0 = window._f70Draw;
    window._f70Draw = function () {
      var r = d0.apply(this, arguments), pg = $("filmsPage"); if (!pg || !G98.length) return r;
      var f = G98CUR ? g98Film(G98CUR) : null, pl = $("f70Player");
      if (f && pl) {
        var v = $("f85Video");
        if (v) { v.setAttribute("poster", f.poster); v.setAttribute("src", f.src); v.setAttribute("aria-label", "Film: " + f.title); }
        pl.setAttribute("aria-label", f.title); pl.classList.remove("wide"); pl.classList.add("x98-tall");
        var tl = pl.querySelector(".f70-tool"), cp = pl.querySelector(".f70-cap"), go = pl.querySelector(".f70-cta");
        if (tl) tl.textContent = g98Time(f.sec); if (cp) cp.textContent = f.title;
        if (go) { go.textContent = "Open " + f.open; go.setAttribute("onclick", ""); go.onclick = function () { try { v && v.pause(); } catch (e) {} g98Run(f.open); }; }
        pg.querySelectorAll(".f70-card.on").forEach(function (c) { c.classList.remove("on"); c.removeAttribute("aria-current"); });
      }
      var sub = pg.querySelector(".s70-sub"); if (sub) sub.textContent = "The people and the work in them are made up.";
      var oh = $("f70H"); if (oh) oh.textContent = "The tools at work";
      var sec = D.createElement("section"); sec.className = "home-group x98-films"; sec.setAttribute("aria-labelledby", "x98FilmsH");
      sec.innerHTML = '<h2 class="home-h" id="x98FilmsH"></h2><div class="f70-grid x98-grid"></div>';
      sec.firstChild.textContent = "Learn the app";
      var grid = sec.lastChild;
      G98.forEach(function (g) {
        var b = D.createElement("button"); b.type = "button"; b.className = "f70-card" + (g.k === G98CUR ? " on" : "");
        if (g.k === G98CUR) b.setAttribute("aria-current", "true");
        b.innerHTML = '<span class="f85-thumb x98-thumb" aria-hidden="true"><img alt="" loading="lazy" decoding="async"><span class="f70-playdot"></span></span><span class="f70-ct"><strong></strong><small></small></span>';
        b.querySelector("img").src = g.poster; b.querySelector("strong").textContent = g.title; b.querySelector("small").textContent = g98Time(g.sec);
        try { b.querySelector(".f70-playdot").innerHTML = F70_IC.play; } catch (e) {}
        b.addEventListener("click", function () { window.x98FilmPick(g.k); });
        grid.appendChild(b);
      });
      var pl2 = $("f70Player"); if (pl2 && pl2.nextSibling) pg.insertBefore(sec, pl2.nextSibling); else pg.appendChild(sec);
      return r;
    };
    window._f70Draw.x98 = true;
    var pick0 = window.f70Pick; window.f70Pick = function () { G98CUR = null; return pick0.apply(this, arguments); };
    var open0 = window.f70Open; window.f70Open = function (k) { if (k) G98CUR = g98Film(k) ? k : null; if (g98Film(k)) { if (currentTab !== "films") switchTab("films"); window._f70Draw(); var v = $("f85Video"); if (v && navigator.onLine) { try { var q = v.play(); q && q.catch && q.catch(function () {}); } catch (e) {} } return; } return open0.apply(this, arguments); };
    window.x98FilmPick = function (k) {
      G98CUR = k; window._f70Draw();
      var v = $("f85Video");
      if (v) { if (!navigator.onLine) { var o = $("f85Off"); if (o) { o.textContent = "The films play when you’re online."; o.hidden = false; } } else { try { var q = v.play(); q && q.catch && q.catch(function () {}); } catch (e) {} } }
      try { var p = $("f70Player"); p && p.scrollIntoView({ block: "start", behavior: "smooth" }); } catch (e) {}
    };
    // Search finds each film by its name
    try { G98.forEach(function (g) { SEARCH_ACTIONS.push(["Film: " + g.title, "Help", "film video watch learn " + g.title.toLowerCase(), function () { window.f70Open(g.k); }]); }); } catch (e) {}
  })();

  var pend = false, MO = null;
  function tick() { pend = false; try { track(); topbar(); homes(); plan(); slimBars(); guide(); carryOn(); filesEmpty(); } finally { if (MO) MO.takeRecords(); } }
  function soon() { if (!pend) { pend = true; requestAnimationFrame(tick); } }
  MO = new MutationObserver(soon);
  MO.observe(D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden"] });
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", tick); else tick();
  window.x98 = { back: back, trail: trail };
})();
