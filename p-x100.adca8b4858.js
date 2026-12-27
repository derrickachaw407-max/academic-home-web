/* 11.6: devices. Fixes found by going through every screen on phones, tablets and laptops in the Chrome and Safari
   engines. */
(function () {
  var D = document, H = D.documentElement;
  // Scan fills the screen on every device, as it does on a phone: the app's top bar no longer covers Scan's own
  // Back, look and settings buttons on tablets and laptops
  function scan() { var s = D.getElementById("screen-scan"); H.classList.toggle("x100-scan", !!(s && s.classList.contains("active"))); }
  function watch() { var s = D.getElementById("screen-scan"); if (!s) return setTimeout(watch, 500); new MutationObserver(scan).observe(s, { attributes: true, attributeFilter: ["class"] }); scan(); }
  watch();
})();
/* 11.6: on a tablet or laptop, Scan's menus (the look of new pages, settings) open under the button that opened
   them; they were pinned to the far right of the screen, away from the button */
(function () {
  var D = document;
  D.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#sc63 [aria-haspopup]"); if (!b) return;
    setTimeout(function () {
      var root = D.getElementById("sc63"); if (!root) return;
      [].forEach.call(root.querySelectorAll(".sc64-pop"), function (m) {
        if (!m.getClientRects().length) return;
        var rr = root.getBoundingClientRect(), br = b.getBoundingClientRect();
        var right = Math.max(8, Math.round(rr.right - br.right)); m.style.right = right + "px"; m.style.left = "auto";
      });
    }, 30);
  }, true);
})();
/* 11.6 (signed-in point 26): New is a full page with its own title and Back, like every other page, on every device.
   It was a small floating window over an empty page (cut off at the bottom on a tablet). Its rows are the same ones,
   with the same actions. */
(function () {
  var D = document, W = window;
  var BACK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';
  var HOUSE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 10.5 12 3.5l8.5 7"/><path d="M5.5 9v10.5h13V9"/><path d="M10 19.5v-5h4v5"/></svg>';
  function tr(s) { try { return W.x95 && x95.t ? x95.t(s) : s; } catch (e) { return s; } }
  function page() {
    var s = D.getElementById("screen-new"); if (s) return s;
    var tools = D.getElementById("screen-tools"); if (!tools) return null;
    s = D.createElement("section"); s.className = "screen mini x99-haspt x100-new"; s.id = "screen-new"; s.setAttribute("aria-labelledby", "x100NewT");
    s.innerHTML = '<div class="mini-top x99-pt"><button type="button" class="ai-round mini-x" aria-label="Back" data-x96b="1">' + BACK + '</button><h1 class="mini-title" id="x100NewT">New</h1><span class="mini-gap"></span><button type="button" class="x98-home" aria-label="Home">' + HOUSE + '</button></div><div class="x100-new-body" id="x100NewBody"></div>';
    s.querySelector(".mini-x").addEventListener("click", function () { var tb = D.getElementById("x98Back"); if (tb) tb.click(); else switchTab("home"); });
    s.querySelector(".x98-home").addEventListener("click", function () { switchTab("home"); });
    tools.parentNode.insertBefore(s, tools.nextSibling);
    return s;
  }
  // the page's rows, in the same two groups as before, taken fresh from the old window each time (so its words,
  // languages and locked rows stay as the rest of the app sets them)
  function fill() {
    var src = D.getElementById("newPop"), body = D.getElementById("x100NewBody"); if (!src || !body) return;
    var html = "", open = false;
    [].forEach.call(src.children, function (c) {
      if (c.classList.contains("np-h")) { if (open) html += "</div>"; html += '<h2 class="x100-new-h">' + c.innerHTML + '</h2><div class="x100-new-grp">'; open = true; return; }
      if (c.classList.contains("np-row")) { if (!open) { html += '<div class="x100-new-grp">'; open = true; } var k = c.cloneNode(true); k.removeAttribute("role"); k.removeAttribute("id"); k.removeAttribute("tabindex"); html += k.outerHTML; }
    });
    if (open) html += "</div>";
    body.innerHTML = html;
  }
  function show() { var s = page(); if (!s) return false; fill(); switchTab("new"); try { D.getElementById("tabNew").classList.add("active"); } catch (e) {} return true; }
  // New, wherever it is pressed (side list, Home, a key): the page, never the old window
  function hook() {
    var f = W.toggleNewPop; if (typeof f !== "function") return setTimeout(hook, 400); if (f.x100) return;
    var g = function (want) {
      if (want === false) return f.apply(this, arguments);
      try { if (currentTab === "new" && want !== true) { var tb = D.getElementById("x98Back"); if (tb) tb.click(); else switchTab("home"); return; } } catch (e) {}
      try { f.call(this, false); } catch (e) {}
      if (!show()) return f.apply(this, arguments);
    };
    g.x100 = true; W.toggleNewPop = g;
  }
  hook();
  D.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("#tabNew"); if (!t) return;
    e.preventDefault(); e.stopImmediatePropagation(); W.toggleNewPop();
  }, true);
  // the side list marks New while its page is open
  new MutationObserver(function () {
    var s = D.getElementById("screen-new"), on = !!(s && s.classList.contains("active")), b = D.getElementById("tabNew");
    if (b && b.classList.contains("active") !== on) b.classList.toggle("active", on);
    if (b && b.getAttribute("aria-expanded") !== "false") b.setAttribute("aria-expanded", "false");
  }).observe(D.body, { subtree: true, attributes: true, attributeFilter: ["class"] });
})();
/* 11.6: Home on a tablet or laptop with Today's study switched off in Arrange Home: the rest of Home takes the room it
   leaves on the right, instead of keeping its narrow column beside an empty space */
(function () {
  var D = document;
  function sync() {
    var s = D.getElementById("screen-home"); if (!s) return;
    var side = s.querySelector(":scope > .x96-side"), empty = !side || ![].some.call(side.children, function (c) { return !c.hidden && !c.classList.contains("h70-off") && getComputedStyle(c).display !== "none" && c.childNodes.length; });   // read from the parts themselves: the side itself is hidden while empty
    if (s.classList.contains("x100-noside") !== empty) s.classList.toggle("x100-noside", empty);
  }
  setInterval(function () { var s = D.getElementById("screen-home"); if (s && s.classList.contains("active")) sync(); }, 700);
  D.addEventListener("click", function () { setTimeout(sync, 60); setTimeout(sync, 400); }, true);
})();
/* 11.6: an icon whose name has no drawing keeps its own lines (see x100.css) */
(function () {
  var D = document;
  function mark() {
    [].forEach.call(D.querySelectorAll(".ic59[data-ic], .x99-ic[data-ic]"), function (e) {
      if (e.dataset.x100ic === e.dataset.ic || !e.getClientRects().length) return;
      e.classList.remove("x100-noic"); e.dataset.x100ic = e.dataset.ic;
      if (!getComputedStyle(e).getPropertyValue("--x99-ic").trim()) e.classList.add("x100-noic");
    });
  }
  setInterval(mark, 900); D.addEventListener("click", function () { setTimeout(mark, 80); setTimeout(mark, 500); }, true);
})();
/* 11.7 (signed-in point 36): Help & Support only opened a mail program, so on a computer without one nothing happened,
   and its subject said 8.7. It now shows the address with Copy, and a button that writes the email. */
(function () {
  var D = document, W = window;
  function tr(s) { try { return (W.x95 && x95.t && x95.t(s)) || s; } catch (e) { return s; } }
  function addr() { try { return SUPPORT_EMAIL; } catch (e) { return "support.docente@gmail.com"; } }
  function close() { var b = D.getElementById("x100Help"); if (b) b.style.display = "none"; }
  function open() {
    var b = D.getElementById("x100Help");
    if (!b) {
      b = D.createElement("div"); b.className = "modal-backdrop"; b.id = "x100Help"; b.style.display = "none";
      b.innerHTML = '<div class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="x100HelpT"><div class="modal-head"><span class="modal-title" id="x100HelpT"></span><button class="modal-close" type="button" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div><div class="modal-body"><p class="x100-help-a"><strong></strong></p><button type="button" class="btn btn-primary btn-block" id="x100HelpMail"></button><button type="button" class="btn btn-secondary btn-block" id="x100HelpCopy"></button></div></div>';
      D.body.appendChild(b);
      b.addEventListener("click", function (e) { if (e.target === b) close(); });
      b.querySelector(".modal-close").addEventListener("click", close);
      b.querySelector("#x100HelpMail").addEventListener("click", function () { var v = W.AH_BUILD || ""; location.href = "mailto:" + addr() + "?subject=" + encodeURIComponent("Academic-Home " + v + " help"); });
      b.querySelector("#x100HelpCopy").addEventListener("click", function () {
        var done = function () { try { showToast(tr("Address copied")); } catch (e) {} };
        try { navigator.clipboard.writeText(addr()).then(done, function () { try { var t = D.createElement("textarea"); t.value = addr(); D.body.appendChild(t); t.select(); D.execCommand("copy"); t.remove(); done(); } catch (e) {} }); } catch (e) {}
      });
    }
    b.querySelector("#x100HelpT").textContent = tr("Help & Support");
    b.querySelector(".x100-help-a strong").textContent = addr();
    b.querySelector("#x100HelpMail").textContent = tr("Write an email");
    b.querySelector("#x100HelpCopy").textContent = tr("Copy address");
    b.style.display = "flex";
  }
  W.contactSupport = function () { try { closeProfile(); } catch (e) {} open(); }; W.contactSupport.x92 = true;   // x92 replaces one without this mark
  D.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
})();
/* 11.7 (signed-in point 29): with no mistakes, Your mistakes opened a bare full screen with a full progress bar.
   It now stays where you are and says there are none. */
(function () {
  function wrap() {
    var o = window._stOpen; if (typeof o !== "function" || o.x100) return !!o;
    var w = function (e) {
      if (e && e.kind === "notes" && !(e.items && e.items.length)) {
        var t = "No mistakes waiting."; try { t = (window.x95 && x95.t && x95.t(t)) || t; } catch (er) {}
        try { showToast(t); } catch (er) {} return;
      }
      return o.apply(this, arguments);
    };
    w.x100 = true; window._stOpen = w; return true;
  }
  if (!wrap()) { var n = 0, iv = setInterval(function () { if (wrap() || ++n > 80) clearInterval(iv); }, 250); }
})();
/* 11.7 (signed-in point 40): an empty Saved papers showed only its heading. It now says there are none
   and offers Find papers, which opens Research. */
(function () {
  var D = document;
  function tr(s) { try { return (window.x95 && x95.t && x95.t(s)) || s; } catch (e) { return s; } }
  function fill() {
    var list = D.getElementById("lbPapers"); if (!list) return;
    var sec = list.parentNode, box = D.getElementById("x100LbNone");
    var empty = !list.children.length;
    if (!box) {
      box = D.createElement("div"); box.id = "x100LbNone"; box.className = "x100-lbnone";
      box.innerHTML = '<p class="x100-lbnone-t"></p><button type="button" class="btn btn-secondary" id="x100LbFind"></button>';
      sec.appendChild(box);
      box.querySelector("button").addEventListener("click", function () { try { openResearch(); } catch (e) {} });
    }
    box.querySelector(".x100-lbnone-t").textContent = tr("No saved papers yet");
    box.querySelector("button").textContent = tr("Find papers");
    box.hidden = !empty;
  }
  function wrap() {
    var o = window.openLibrary; if (typeof o !== "function") return false; if (o.x100) return true;
    var w = function () { var r = o.apply(this, arguments); fill(); setTimeout(fill, 300); return r; };
    w.x100 = true; window.openLibrary = w; return true;
  }
  if (!wrap()) { var n = 0, iv = setInterval(function () { if (wrap() || ++n > 80) clearInterval(iv); }, 250); }
  var watched = false;
  function watch() { var l = D.getElementById("lbPapers"); if (!l || watched) return; watched = true; new MutationObserver(function () { var b = D.getElementById("x100LbNone"); if (b) b.hidden = !!l.children.length; }).observe(l, { childList: true }); }
  var n2 = 0, iv2 = setInterval(function () { watch(); if (watched || ++n2 > 80) clearInterval(iv2); }, 250);
})();
/* 11.7 (signed-in point 30): on a laptop, pages such as Search, Exam dates, Your chats or Research words lie over the whole window,
   so the side list and the top bar looked usable but the first press only closed the page.
   A press that lands on a side list row or a top bar button now closes the page and does what was pressed. */
(function () {
  var D = document;
  function shown(el) { if (!el) return false; if (el.tagName === "DIALOG") return el.open; var cs = getComputedStyle(el); return cs.display !== "none" && cs.visibility !== "hidden"; }
  function closeIt(b) {
    var c = b.querySelector(".modal-close, .x96-back, [aria-label='Back'], [aria-label='Close']");
    if (c) c.click();
    if (shown(b) && b.tagName === "DIALOG") try { b.close(); } catch (e) {}
    if (shown(b) && b.id) { var f = window["close" + b.id.replace(/Backdrop$/, "").replace(/^./, function (m) { return m.toUpperCase(); })]; if (typeof f === "function") try { f(); } catch (e) {} }
    return !shown(b);
  }
  function ctlAt(x, y) {
    var side = D.getElementById("drawer70"), list = [];
    if (side && shown(side)) list = list.concat([].slice.call(side.querySelectorAll("button, a")));
    var top = D.querySelector("header.topbar"); if (top) list = list.concat([].slice.call(top.querySelectorAll("button, a")));
    for (var i = 0; i < list.length; i++) { var r = list[i].getBoundingClientRect(); if (r.width && r.height && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return list[i]; }
    return null;
  }
  D.addEventListener("click", function (e) {
    var b = e.target; if (!b || !b.classList) return;
    var isLayer = b.classList.contains("modal-backdrop") || (b.tagName === "DIALOG" && b.open);
    if (!isLayer || (e.clientX === 0 && e.clientY === 0)) return;
    var sheet = b.querySelector(".modal-sheet");   // a press inside the page itself is the page's own
    if (sheet) { var q = sheet.getBoundingClientRect(); if (e.clientX >= q.left && e.clientX <= q.right && e.clientY >= q.top && e.clientY <= q.bottom) return; }
    var ctl = ctlAt(e.clientX, e.clientY); if (!ctl || b.contains(ctl)) return;
    if (b.tagName === "DIALOG") { var k = [].slice.call(b.children).some(function (c) { var r = c.getBoundingClientRect(); return r.width && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; }); if (k) return; }
    e.stopPropagation(); e.preventDefault();
    if (!closeIt(b)) return;   // a page that asks first (for instance to keep what was typed) stays as it is
    setTimeout(function () { ctl.click(); }, 0);
  }, true);
})();
/* 11.7 (signed-in point 31): writing kept with "Kept for you" didn't show where people look for it. Your files > Research
   now lists the kept drafts first, with Carry on, and Kept on this device counts them. */
(function () {
  var D = document;
  function tr(s) { try { return (window.x95 && x95.t && x95.t(s)) || s; } catch (e) { return s; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function drafts() { try { return _b50Load().d.filter(function (d) { return (d.topic || "").trim(); }); } catch (e) { return []; } }
  function when(t) { try { return new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short" }); } catch (e) { return ""; } }
  function title(d) { try { var k = BRIEF50.KINDS[d.kind]; return (k && k.title) || "Research writing"; } catch (e) { return "Research writing"; } }
  function addDrafts() {
    var list = D.getElementById("activityList"); if (!list) return;
    var old = D.getElementById("x100Drafts"); if (old) old.remove();
    var view = ""; try { view = K57.view; } catch (e) {}
    if (view !== "research") return;
    var ds = drafts(); if (!ds.length) return;
    var h = '<section class="home-group x100-drafts" id="x100Drafts" aria-labelledby="x100DraftsH"><h2 class="home-h" id="x100DraftsH">' + esc(tr("Kept writing")) + '</h2><div class="home-list">';
    ds.forEach(function (d) {
      h += '<div class="home-row x100-draft"><span class="hr-txt"><strong>' + esc(d.topic.trim()) + '</strong><small>' + esc(tr(title(d))) + " · " + esc(when(d.t)) + '</small></span><button type="button" class="chip" data-x100draft="' + esc(d.id) + '">' + esc(tr("Carry on")) + "</button></div>";
    });
    list.insertAdjacentHTML("afterbegin", h + "</div></section>");
    var empty = list.querySelector(".act-empty"); if (empty) empty.hidden = true;
  }
  D.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-x100draft]"); if (!b) return;
    var d = drafts().filter(function (x) { return x.id === b.getAttribute("data-x100draft"); })[0]; if (!d) return;
    try { briefOpen(d.kind, { draft: d, step: d.step }); } catch (er) {}
  });
  function wrap() {
    if (typeof window.actRender !== "function") return false; if (window.actRender.x100) return true;
    var o = window.actRender, w = function () { var r = o.apply(this, arguments); Promise.resolve(r).then(addDrafts, addDrafts); return r; };
    w.x100 = true; window.actRender = w; return true;
  }
  function wrapKept() {
    if (typeof window._k70Draw !== "function") return false; if (window._k70Draw.x100) return true;
    var o = window._k70Draw, w = function () {
      var r = o.apply(this, arguments);
      try { var n = drafts().length, row = D.querySelector('#keptPage .k70-row[data-k="chats"] small');
        if (n && row && row.textContent.indexOf("·") !== 0) { var t = (n === 1 ? tr("1 piece of writing kept") : tr("{0} pieces of writing kept").replace("{0}", n)); row.textContent = /^Nothing kept|^Measuring/.test(row.textContent) ? t : row.textContent + " · " + t; } } catch (e) {}
      return r;
    };
    w.x100 = true; window._k70Draw = w; return true;
  }
  var n = 0, iv = setInterval(function () { var a = wrap(), b = wrapKept(); if ((a && b) || ++n > 80) clearInterval(iv); }, 250);
})();
/* 11.7 (signed-in point 27): on Free, tools that come with Scholar Half year or Year looked open. Each such row in Tools,
   the side list and Search now has one thin lock beside its name. Pressing still says what it costs, as before. */
(function () {
  var D = document;
  var NAMES = ["Research path", "Sample size", "Interviews", "Analyse my data", "Check my citations", "Correct my work", "Results and discussion", "Manual research writing", "Research a question", "Finish my research"];
  var LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  function tr(s) { try { return (window.x95 && x95.t && x95.t(s)) || s; } catch (e) { return s; } }
  function locked() { try { if (!(currentUser && currentUser.id)) return false; return !_a81ResearchPlan(); } catch (e) { return false; } }
  function paint() {
    var on = locked(), names = {};
    NAMES.forEach(function (n) { names[n] = 1; names[tr(n)] = 1; });
    D.querySelectorAll("#screen-tools .x96-tl, #drawer70 .d70-row, #searchBackdrop .s72-row, #searchBackdrop [role=option]").forEach(function (row) {
      var t = row.querySelector("strong, b, .d70-t, .s72-t") || row, name = (t.firstChild && t.firstChild.nodeType === 3 ? t.firstChild.textContent : t.textContent).trim();
      var has = row.querySelector(".x100-lock");
      if (on && names[name]) {
        if (!has) { var s = D.createElement("span"); s.className = "x100-lock"; s.innerHTML = LOCK; s.setAttribute("role", "img"); s.setAttribute("aria-label", tr("Part of Scholar")); t.appendChild(s); }
      } else if (has) has.remove();
    });
  }
  var t0 = 0; function soon() { clearTimeout(t0); t0 = setTimeout(paint, 120); }
  new MutationObserver(function (m) { for (var i = 0; i < m.length; i++) { var n = m[i].target; if (n.closest && n.closest("#screen-tools, #drawer70, #searchBackdrop") && !(n.closest(".x100-lock"))) { soon(); return; } } }).observe(D.body, { childList: true, subtree: true });
  ["load", "ah:user", "x95:lang"].forEach(function (e) { window.addEventListener(e, soon); });
  setTimeout(paint, 1500); setTimeout(paint, 5000);
})();
/* 11.7 (health): switchTab("new") before New's page existed threw; it now builds the page first. */
(function () {
  function wrap() {
    var sw = window.switchTab; if (typeof sw !== "function") return false; if (sw.x100new) return true;
    var w = function (t) { if (t === "new" && !document.getElementById("screen-new") && typeof window.toggleNewPop === "function") { try { window.toggleNewPop(true); } catch (e) {} return; } return sw.apply(this, arguments); };
    Object.keys(sw).forEach(function (k) { w[k] = sw[k]; });   // keep the marks other layers set on it
    w.x100new = true; window.switchTab = w; return true;
  }
  if (!wrap()) { var n = 0, iv = setInterval(function () { if (wrap() || ++n > 80) clearInterval(iv); }, 250); }
})();
/* 11.7: leaving Ramz goes back in the browser's history; in Safari's engine on a slow computer the page then jumped to the
   top. The app now keeps where each page was scrolled when Ramz opened over it, and puts it back on the way out; the
   browser's own scroll restoring, which raced the app, is off. */
(function () {
  try { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; } catch (e) {}
  var at = {}, popped = 0, tab = "";
  window.addEventListener("popstate", function () { popped = Date.now(); }, true);
  // kept as the person scrolls: other layers move the page to the top before switchTab is called
  var log = [];   // recent scroll places per page; a jump to the top just before Ramz opens is the app's, not the person's
  window.addEventListener("scroll", function () { var t = ""; try { t = currentTab; } catch (e) {} if (t && t !== "ai" && t !== "ramzai" && Date.now() - popped > 1500) { log.push([Date.now(), t, window.scrollY]); if (log.length > 60) log.shift(); } }, { passive: true });
  function placeOf(t, now) { for (var i = log.length - 1; i >= 0; i--) { var e = log[i]; if (e[1] !== t) continue; if (e[2] < 5 && now - e[0] < 1500) continue; return e[2]; } return 0; }
  // put back once the app has finished leaving Ramz: on a slow phone the page can't scroll for a second or more while Ramz's
  // screen is taken down. Only a page still at the very top is moved, so a person who scrolls meanwhile stays where they went
  var want = null;
  function go() { if (!want) return; if (Date.now() > want.until) { want = null; return; } if (window.scrollY < 5) window.scrollTo(0, want.y); else if (Math.abs(window.scrollY - want.y) < 6) want = null; }
  function put(y) { want = { y: y, until: Date.now() + 8000 }; go(); requestAnimationFrame(function () { requestAnimationFrame(go); }); [250, 600, 1000, 1600, 2400, 3200, 4200].forEach(function (ms) { setTimeout(go, ms); }); }
  window.addEventListener("scroll", go, { passive: true });
  window.addEventListener("popstate", function () { setTimeout(go, 0); setTimeout(go, 300); });
  new MutationObserver(function () { if (want) setTimeout(go, 0); }).observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style"] });

  // other layers replace switchTab after this one, so the change of page is read from the pages themselves
  var shown = "";
  function now() { var a = document.querySelector(".screen.active"); return a ? a.id.replace(/^screen-/, "") : ""; }
  var mo = new MutationObserver(function () {
    var t = now(); if (!t || t === shown) return;
    var from = shown; shown = t;
    if (t === "ai" && from && from !== "ai") { tab = from; at[from] = placeOf(from, Date.now()); }
    else if (from === "ai" && t === tab && at[t] > 0) put(at[t]);
  });
  function watch() { var ss = document.querySelectorAll(".screen"); if (!ss.length) return setTimeout(watch, 300); [].forEach.call(ss, function (e) { mo.observe(e, { attributes: true, attributeFilter: ["class"] }); }); shown = now(); }
  setTimeout(watch, 300);
})();

/* 11.6 accounts: what the app does with the server's safer sign-in (live on the server since Dec 24, 18:59).
   1. Logging out ends the sign-in on the server too, from every way out (Log out, "remove my things", a guest's Sign out,
      deleting an account). The token is read before the app clears it and sent once, without holding the screen; with no
      connection it is kept only in this page's memory and sent when the connection comes back (never stored after logout).
   2. Sign out of all devices, in Sign-in and security, for anyone who signs in with an email.
   3. The phone's own identifier goes with every sign-in request the server knows it for.
   4. "Email me a sign-in code instead" no longer says a code was sent: the server answers the same for every email.
   5. Too many wrong passwords: the code button is the one that stands out. A code sign-in that turned the old password off
      says so once signed in.
   6. A reset link: the token is read from the address (?reset_token= or #reset_token=) and taken out of the address bar at
      once. */
(function () {
  var W = window, D = document;
  function tr(s) { try { return (W.x95 && W.x95.t && W.x95.t(s)) || s; } catch (e) { return s; } }
  function base() { try { return API_BASE; } catch (e) { return ""; } }
  function tokenNow() { try { return authToken || loadStoredToken() || ""; } catch (e) { return ""; } }
  function say(k, s) { try { sessionStorage.setItem(k, s); } catch (e) {} }

  /* 1. logging out ends the sign-in on the server */
  var waiting = "";
  function serverOut(tok) {
    if (!tok) return;   // an empty base means the server is on the same address
    try {
      fetch(base() + "/api/auth/logout", { method: "POST", keepalive: true, headers: { Authorization: "Bearer " + tok } })
        .then(function () { if (waiting === tok) waiting = ""; }, function () { waiting = tok; });
    } catch (e) { waiting = tok; }
  }
  W.addEventListener("online", function () { if (waiting) serverOut(waiting); });
  if (typeof W.logout === "function") {
    var lo = W.logout;
    W.logout = function () { var tok = tokenNow(); if (tok) { if (navigator.onLine === false) waiting = tok; else serverOut(tok); } return lo.apply(this, arguments); };
  }

  /* 2. Sign out of all devices */
  function outAll() {
    askConfirm({ tone: "info", title: tr("Sign out of all devices?"), message: "", confirmLabel: tr("Sign out"), cancelLabel: tr("Not now") }).then(function (yes) {
      if (!yes) return;
      return authFetch("/api/auth/logout-everywhere", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).then(function (r) {
        if (!r.ok) return r.json().catch(function () { return {}; }).then(function (d) { showToast((d && d.error) || "That didn't work. Please try again."); });
        say("x100_toast", "Signed out of all devices");
        try { logout({ keep: true }); } catch (e) { logout(); }
      });
    }).catch(function (e) { showToast(e && e.message); });
  }
  function hasEmail() { try { return !!(currentUser && currentUser.email); } catch (e) { return false; } }
  function addRow() {
    var other = D.getElementById("v79Out"); if (!other) return;
    var row = D.getElementById("x100AllOut");
    if (!row) {
      row = D.createElement("button"); row.type = "button"; row.id = "x100AllOut"; row.className = other.className;
      row.innerHTML = '<span class="v79-row-t"><strong></strong></span><span class="v79-go" aria-hidden="true">›</span>';
      row.querySelector("strong").textContent = "Sign out of all devices";
      row.addEventListener("click", outAll);
      other.insertAdjacentElement("afterend", row);
    }
    var show = hasEmail() && !other.hidden;
    if (row.hidden === show) row.hidden = !show;
  }
  try { new MutationObserver(function () { if (D.getElementById("v79Out")) addRow(); }).observe(D.body, { childList: true, subtree: true }); } catch (e) {}

  /* 2b. Sign-in and security was missing in the six other languages: it finds its place by the English heading
     "Data management", which is translated by then. The heading is read in English for that moment. */
  if (typeof W._v79SecRows === "function" && !W._v79SecRows.x117) {
    var sec0 = W._v79SecRows;
    W._v79SecRows = function () {
      var e = D.getElementById("accountSettingsBackdrop"), back = null;
      if (e && !D.getElementById("v79Sec")) {
        var want = tr("Data management");
        var lab = [].slice.call(e.querySelectorAll(".section-label")).find(function (x) { var t = x.textContent.trim(); return t === want || /Data management/i.test(t); });
        if (lab && !/Data management/i.test(lab.textContent)) { back = [lab, lab.textContent]; lab.textContent = "Data management"; }
      }
      try { return sec0.apply(this, arguments); } finally { if (back) back[0].textContent = back[1]; }
    };
    W._v79SecRows.x117 = true;
  }

  /* 3. the phone's own identifier with every sign-in request the server knows it for */
  try { if (typeof V79 !== "undefined" && V79) V79.PATHS = /\/api\/auth\/(login|login-code|email-code|signup|google|guest|two-step|change-password|sign-out-others|logout-everywhere|verify-email|update-profile)(\/|\?|$)/; } catch (e) {}

  /* 4. the code screen's words: in the x90 layer, codeStart() */

  /* 5. two answers to act on */
  var NF = W.fetch;
  if (NF) W.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "", p = NF.apply(this, arguments);
    var login = /\/api\/auth\/login(\?|$)/.test(url), code = /\/api\/auth\/login-code(\?|$)/.test(url);
    if (!(login || code) || url.indexOf(base()) !== 0) return p;
    return p.then(function (r) {
      try {
        r.clone().json().then(function (d) {
          if (login && r.status === 429 && d && d.code_instead) setTimeout(function () {
            var c = D.getElementById("x90CodeLink"); if (!c) return; c.classList.add("x100-stand"); try { c.focus({ preventScroll: false }); } catch (e) {}
          }, 60);
          if (code && r.ok && d && d.notice === "password_off") {
            var m = "Signed in. The old password for this email no longer works. Use “Forgot password” to set a new one.";
            say("x100_toast", m); setTimeout(function () { try { showToast(tr(m), 6000); sessionStorage.removeItem("x100_toast"); } catch (e) {} }, 1500);
          }
        }).catch(function () {});
      } catch (e) {}
      return r;
    });
  };
  D.addEventListener("click", function (e) { var c = D.getElementById("x90CodeLink"); if (c && e.target !== c) c.classList.remove("x100-stand"); }, true);

  /* a message kept across the reload that logging out or signing in makes */
  function later() { var m = ""; try { m = sessionStorage.getItem("x100_toast") || ""; sessionStorage.removeItem("x100_toast"); } catch (e) {} if (m) setTimeout(function () { try { showToast(tr(m), 5000); } catch (e) {} }, 1200); }
  if (D.readyState === "complete") later(); else W.addEventListener("load", later);

  /* 6. the reset link */
  function resetTok() {
    var q = "", h = "";
    try { q = new URLSearchParams(location.search).get("reset_token") || ""; } catch (e) {}
    var m = /(?:^#|&)reset_token=([^&]+)/.exec(location.hash || ""); if (m) try { h = decodeURIComponent(m[1]); } catch (e) { h = m[1]; }
    return q || h;
  }
  function clean() {
    try {
      var u = new URL(location.href); u.searchParams.delete("reset_token");
      var hs = (u.hash || "").replace(/^#/, "").split("&").filter(function (x) { return x && !/^reset_token=/.test(x); }).join("&");
      u.hash = hs ? "#" + hs : "";
      history.replaceState(history.state, "", u.pathname + u.search + u.hash);
    } catch (e) {}
  }
  var TOK = resetTok(); if (TOK) clean();
  if (typeof W.checkForResetToken === "function") W.checkForResetToken = function () {
    var e = TOK || resetTok(); TOK = ""; if (!e) return false; clean();
    pendingResetToken = e;
    try { hideBootLoading(); } catch (x) {}
    D.getElementById("authScreen").style.display = "none"; D.getElementById("appShell").style.display = "none";
    D.getElementById("resetPasswordScreen").style.display = "flex";
    return true;
  };
})();

/* 11.7.1: Back always steps towards where you came in, and ends at Home.
   The app had two lists of where you came from, one for pages opened over the app and one for the top bar's Back,
   and going back put the page you were leaving onto them, so two pages that open each other (Humanizer and AI
   detector, a tool and Tools, a tool and Plans) sent Back between them for ever. Now there is one list, the way you
   came in: opening a page adds it, opening a page already on the list cuts the list back to it, Home starts it
   again, and Back takes the last page off and opens the one before, never adding anything. Every Back in the app
   (a page's own, the top bar's, the phone's and the browser's) goes through it. */
(function () {
  var W = window, D = document;
  function cur() { try { return currentTab; } catch (e) { var s = D.querySelector(".screen.active"); return s ? s.id.replace(/^screen-/, "") : ""; } }
  function exists(t) { return t === "home" || !!D.getElementById("screen-" + t); }
  var path = ["home"], backing = false, own = {}, prog = 0;
  function note(to, noPush) {
    if (!to) return;
    var n = path.length;
    if (to === "home") { path = ["home"]; return; }
    var i = path.indexOf(to);
    if (i >= 0) path = path.slice(0, i + 1); else path.push(to);
    if (path.length > 40) path = ["home"].concat(path.slice(-39));
    // a step further in gets a place in the phone's and browser's history, so their Back stays in the app
    if (path.length > n && !noPush) { try { history.pushState({ ahPath: path.length }, ""); } catch (e) {} }
  }
  var sw = W.switchTab;
  if (typeof sw !== "function" || sw.ahBack) return;
  var wrapped = function () {
    var h0 = history.length, r = sw.apply(this, arguments), t = cur(), grew = history.length > h0;
    // a page that keeps its own place in the history (Ramz) also handles the phone's Back itself
    if (grew && !(history.state && history.state.ahMini)) own[t] = 1;
    if (!backing && pend) { var b = pend; pend = null; if (t !== b[b.length - 1] && b.indexOf(t) < 0) path = b; }
    var popping = false; try { popping = !!(W.event && W.event.type === "popstate"); } catch (e) {}
    if (!backing) note(t, grew || popping);
    try { _miniStack = path.slice(0, -1); } catch (e) {}   // older code that reads it sees the same way back
    return r;
  };
  wrapped.ahBack = true; W.switchTab = wrapped;
  try { switchTab = wrapped; } catch (e) {}

  function goBack() {
    var from = cur(), i = path.lastIndexOf(from);
    path = i > 0 ? path.slice(0, i) : (from === "home" ? ["home"] : path.filter(function (p) { return p !== from; }));
    while (path.length > 1 && !exists(path[path.length - 1])) path.pop();
    if (!path.length) path = ["home"];
    var to = path[path.length - 1];
    backing = true;
    try { sw(to); } catch (e) { try { sw("home"); } catch (er) {} path = ["home"]; }
    finally { backing = false; }
    try { _miniStack = path.slice(0, -1); } catch (e) {}
  }
  W.ahGoBack = goBack; W.ahPath = function () { return path.slice(); };
  // older code also closes a page just before opening another from it (a guide's "Try it"): that is a step forward, so the page it
  // closed stays on the way back
  var pend = null;
  if (typeof W.miniClose === "function") { var close = function () { var was = path.slice(); goBack(); pend = was; setTimeout(function () { pend = null; }, 0); }; close.ahBack = true; W.miniClose = close; try { miniClose = close; } catch (e) {} }
  // the top bar's Back
  D.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#x98Back"); if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation(); goBack();
  }, true);
  // the phone's and the browser's Back (the iPhone's edge swipe, Android's Back): one step back along the same list,
  // unless something is open over the page (a menu, a sheet, the side list), which their own code closes first
  function overlay() {
    if (D.querySelector("dialog[open]")) return true;
    var m = [].some.call(D.querySelectorAll(".modal-backdrop, #notifBackdrop"), function (b) { return b.getClientRects().length && getComputedStyle(b).display !== "none" && getComputedStyle(b).visibility !== "hidden"; });
    if (m) return true;
    try { if (typeof D70 !== "undefined" && D70.open) return true; } catch (e) {}
    try { if (typeof _npOpen !== "undefined" && _npOpen) return true; } catch (e) {}
    return false;
  }
  // the app's own code also steps back in the history to tidy up after itself (leaving Ramz, closing a sheet): that is not a Back
  // which entry is on top of the history: when the phone's Back takes off one that Ramz put there, Ramz takes you back itself
  var top = history.state;
  ["pushState", "replaceState"].forEach(function (k) {
    var f = history[k]; if (typeof f !== "function") return;
    history[k] = function (st) { var r = f.apply(history, arguments); top = st; return r; };
  });
  ["back", "go"].forEach(function (k) {
    var f = history[k]; if (typeof f !== "function") return;
    history[k] = function () { prog = Date.now(); return f.apply(history, arguments); };
  });
  W.addEventListener("popstate", function (e) {
    var left = top; top = e.state;
    if (prog && Date.now() - prog < 1500) { prog = 0; return; }
    prog = 0;
    if (overlay()) return;
    try { _miniHist = false; } catch (er) {}   // the older handler for pages opened over the app would step back a second time
    // Ramz opens back on the page it was opened from; the way back is the page before Ramz on the list
    if (left && left.ahAI) {
      var i = path.lastIndexOf("ai");
      if (i > 0) { path = path.slice(0, i); var to = path[path.length - 1]; if (cur() !== to && exists(to)) { backing = true; try { sw(to); } catch (er) {} finally { backing = false; } } try { _miniStack = path.slice(0, -1); } catch (er) {} }
      else note(cur(), true);
      return;
    }
    if (own[cur()]) return;
    if (cur() === "home" || path.length < 2) return;
    try { e.stopImmediatePropagation(); } catch (er) {}
    goBack();
  }, true);
  // a page that opens no longer starts fully see-through: on a slow phone that showed as a blank page for a moment
  try {
    var an = Element.prototype.animate;
    Element.prototype.animate = function (k, o) {
      if (this.classList && this.classList.contains("screen") && Array.isArray(k) && k[0] && k[0].opacity === 0) {
        k = k.map(function (f, i) { if (i === 0) { var g = {}; for (var x in f) g[x] = f[x]; g.opacity = 0.82; return g; } return f; });
      }
      return an.call(this, k, o);
    };
  } catch (e) {}
  note(cur());
})();
