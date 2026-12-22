/* Academic-Home 9.4 (the owner, 22 Dec 2026): "The animation is very worst ... I want cool and smooth movements not a
   rigid and shaky one ... look a little bit less faded ... changed its interface colors like the colors of the handout
   cover ... changed background ... make the app uniform ... Make tour very advanced. I don't like small pages. Make the
   app accessible for everyone across the world."

   1. Smooth movement: every bounce curve in the app's styles becomes one smooth curve (read once from the style sheets,
      the built files stay as they are); the gold marker in the bottom bar starts moving the moment a tab is pressed,
      glides by position only, and screens fade in as they open.
   2. Backgrounds: the desk photo, a soft glow, plain, or a photo of your own (kept on this device only).
   3. The tour: a spotlight on the real buttons, one step at a time, with a choice of look on the way, Back, Next and
      Skip, the keyboard's arrows and Escape, and a last step that starts something useful.
   4. For everyone: pinch to zoom works again, a Skip to content link, and the page language and direction follow the
      language chosen (p-x95 holds the words).
   Readable source; it wraps the app's own global functions and never edits the built files. */
(function () {
  "use strict";
  if (window.__x94) return; window.__x94 = true;
  var D = document, H = D.documentElement;
  H.classList.add("x94");
  function $(id) { return D.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; }
  function calm() { try { return H.dataset.motion === "calm" || matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } }
  function T(s) { return s; } // the words are put in other languages by p-x95, on the page itself

  /* ================================================================ 1. smooth movement */
  // a timing curve that goes past its end and comes back (cubic-bezier with y below 0 or above 1) is what makes things
  // look shaky; each one becomes the same smooth curve
  var SMOOTH = "cubic-bezier(0.22, 0.8, 0.24, 1)";
  function overshoot(v) {
    if (!v || v.indexOf("cubic-bezier") < 0 && v.indexOf("linear(") < 0) return false;
    if (/linear\(/.test(v)) return /\b1\.0[1-9]|\b1\.[1-9]/.test(v);
    var m = v.match(/cubic-bezier\(([^)]*)\)/g) || [];
    return m.some(function (c) { var n = c.replace(/[^\d.,-]/g, "").split(",").map(parseFloat); return n.length === 4 && (n[1] > 1 || n[3] > 1 || n[1] < 0 || n[3] < 0); });
  }
  function fix(v) { return v.replace(/cubic-bezier\([^)]*\)/g, function (c) { return overshoot(c) ? SMOOTH : c; }).replace(/linear\([^)]*\)/g, function (c) { return overshoot(c) ? SMOOTH : c; }); }
  var seen = typeof WeakSet === "function" ? new WeakSet() : null, fixedN = 0;
  function smoothRules(rules) {
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      try {
        if (r.cssRules && !r.style) { smoothRules(r.cssRules); continue; }
        if (r.cssRules && r.type === 7) { smoothRules(r.cssRules); continue; } // @keyframes
        var s = r.style; if (!s) continue;
        ["transition-timing-function", "animation-timing-function", "transition", "animation"].forEach(function (p) {
          var v = s.getPropertyValue(p);
          if (v && overshoot(v)) { s.setProperty(p, fix(v), s.getPropertyPriority(p)); fixedN++; }
        });
        if (r.cssRules) smoothRules(r.cssRules);
      } catch (e) {}
    }
  }
  function smoothSheets() {
    for (var i = 0; i < D.styleSheets.length; i++) {
      var sh = D.styleSheets[i];
      if (seen && seen.has(sh)) continue;
      try { var rs = sh.cssRules; if (!rs) continue; smoothRules(rs); if (seen) seen.add(sh); } catch (e) {}
    }
  }
  smoothSheets();
  // parts of the app that load later bring their own style sheets
  try {
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.tagName === "LINK") n.addEventListener("load", smoothSheets); else if (n.tagName === "STYLE") setTimeout(smoothSheets, 0); }); });
    }).observe(D.head, { childList: true });
  } catch (e) {}

  // the gold marker moves the moment a tab is pressed, before the new screen is built
  function pillTo(btn) {
    var bar = D.querySelector(".tabbar"), p = bar && bar.querySelector(".x93-pill");
    if (!bar || !p || !btn || !btn.getClientRects().length || !btn.dataset.tab) return;
    var br = bar.getBoundingClientRect(), r = btn.getBoundingClientRect();
    p.style.width = r.width + "px"; p.style.height = r.height + "px";
    p.style.transform = "translate(" + (r.left - br.left - bar.clientLeft + bar.scrollLeft) + "px," + (r.top - br.top - bar.clientTop + bar.scrollTop) + "px)";
  }
  D.addEventListener("pointerdown", function (e) {
    var b = e.target.closest && e.target.closest(".tabbar .tab-btn"); if (!b) return;
    b.classList.add("x94-down");
    if (b.dataset.tab) pillTo(b);
  }, true);
  ["pointerup", "pointercancel", "pointerleave"].forEach(function (k) { D.addEventListener(k, function () { D.querySelectorAll(".x94-down").forEach(function (b) { b.classList.remove("x94-down"); }); }, true); });
  D.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest(".tabbar .tab-btn[data-tab]")) pillTo(e.target.closest(".tab-btn")); }, true);

  // a screen that opens fades in and rises a little (opacity and position only, so the phone draws it smoothly)
  var lastScreen = null;
  function screenIn() {
    var s = D.querySelector(".screen.active");
    if (!s || s === lastScreen) return;
    var first = !lastScreen; lastScreen = s;
    if (first || calm() || !s.animate) return;
    try { s.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 280, easing: SMOOTH }); } catch (e) {}
  }

  /* ================================================================ 2. backgrounds */
  var BGS = [["photo", "Desk photo"], ["glow", "Soft glow"], ["plain", "Plain"], ["mine", "Your photo"]];
  function bgNow() { var b = ls("ah94_bg"); return BGS.some(function (x) { return x[0] === b; }) ? b : "photo"; }
  function idb(mode, fn) {
    return new Promise(function (res, rej) {
      var r; try { r = indexedDB.open("academic-home-look", 1); } catch (e) { return rej(e); }
      r.onupgradeneeded = function () { r.result.createObjectStore("files"); };
      r.onerror = function () { rej(r.error); };
      r.onsuccess = function () { var db = r.result, t = db.transaction("files", mode), q = fn(t.objectStore("files")); t.oncomplete = function () { db.close(); res(q && q.result); }; t.onerror = function () { db.close(); rej(t.error); }; };
    });
  }
  var mineUrl = null;
  function bgApply() {
    var b = bgNow();
    if (b === "photo") H.removeAttribute("data-x94-bg"); else H.setAttribute("data-x94-bg", b);
    if (b === "mine" && !mineUrl) {
      idb("readonly", function (s) { return s.get("background"); }).then(function (blob) {
        if (!blob) { ls("ah94_bg", null); return bgApply(); }
        mineUrl = URL.createObjectURL(blob); H.style.setProperty("--x94-mine", "url(" + mineUrl + ")"); paintBg();
      }).catch(function () {});
    }
  }
  function shrink(file) {
    // the photo is made smaller on this device (at most 1800 pixels across) and kept here; it never leaves the device
    return new Promise(function (res, rej) {
      var img = new Image(), u = URL.createObjectURL(file);
      img.onload = function () {
        var k = Math.min(1, 1800 / Math.max(img.width, img.height)), c = D.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        c.toBlob(function (b) { b ? res(b) : rej(new Error("photo")); }, "image/jpeg", .84);
      };
      img.onerror = function () { URL.revokeObjectURL(u); rej(new Error("photo")); };
      img.src = u;
    });
  }
  function pickMine() {
    var inp = D.createElement("input"); inp.type = "file"; inp.accept = "image/*";
    inp.onchange = function () {
      var f = inp.files && inp.files[0]; if (!f) return;
      shrink(f).then(function (b) { return idb("readwrite", function (s) { return s.put(b, "background"); }).then(function () { return b; }); }).then(function (b) {
        if (mineUrl) URL.revokeObjectURL(mineUrl);
        mineUrl = URL.createObjectURL(b); H.style.setProperty("--x94-mine", "url(" + mineUrl + ")");
        ls("ah94_bg", "mine"); bgApply(); paintBg();
        try { showToast(T("Your photo is the background now. It stays on this device.")); } catch (e) {}
      }).catch(function () { try { showToast(T("That photo couldn’t be used. Try another one.")); } catch (e) {} });
    };
    inp.click();
  }
  function bgSet(b) { if (b === "mine") return pickMine(); ls("ah94_bg", b === "photo" ? null : b); bgApply(); paintBg(); }
  function paintBg() { D.querySelectorAll("[data-bg]").forEach(function (b) { b.setAttribute("aria-checked", b.dataset.bg === bgNow() ? "true" : "false"); }); }
  function lookBg() {
    var d = $("x88Look"); if (!d) return;
    var body = d.querySelector(".x88-sheet-body"); if (!body || body.querySelector("#x94Bg")) return paintBg();
    var h = '<fieldset class="x88-set" id="x94Bg"><legend>' + esc(T("Background")) + '</legend><div class="x94-bgs" role="radiogroup" aria-label="' + esc(T("Background")) + '">' +
      BGS.map(function (b) { return '<button type="button" role="radio" class="x94-bgo" data-bg="' + b[0] + '"><i aria-hidden="true"></i><span>' + esc(T(b[1])) + "</span></button>"; }).join("") + "</div></fieldset>";
    var after = body.querySelector("#x92Presets");
    if (after) after.insertAdjacentHTML("afterend", h); else body.insertAdjacentHTML("afterbegin", h);
    if (!d.dataset.x94) { d.dataset.x94 = "1"; d.addEventListener("click", function (e) { var b = e.target.closest("[data-bg]"); if (b) bgSet(b.dataset.bg); }); }
    paintBg();
  }
  function wrapLook() {
    var o = window.openLookAndFeel; if (typeof o !== "function" || o.x94) return;
    var w = function () { var r = o.apply(this, arguments); setTimeout(lookBg, 0); return r; };
    w.x94 = true; window.openLookAndFeel = w;
    var item = $("x88LookItem"); if (item && !item.dataset.x94) { item.dataset.x94 = "1"; item.addEventListener("click", function () { setTimeout(lookBg, 30); }); }
  }
  bgApply();

  /* ================================================================ 3. the tour */
  var TOUR = null;
  function vis(el) { return el && el.getClientRects().length && getComputedStyle(el).visibility !== "hidden"; }
  function q(sel) { var l = D.querySelectorAll(sel); for (var i = 0; i < l.length; i++) if (vis(l[i])) return l[i]; return null; }
  function go(tab) { try { if (typeof switchTab === "function") switchTab(tab); } catch (e) {} }
  var STEPS = [
    { t: "Welcome to Academic-Home", p: "A quick look at where everything is. It takes about a minute, and you can stop at any time.", look: true },
    { t: "Home", p: "What you’re working on, what’s due this week, and your tools, all in one place.", go: "home", el: function () { return q("#homeContinue, .home-group, #nums70, .home-list"); } },
    { t: "Tools", p: "Every tool, grouped by what you’re doing: research, writing, files and studying.", go: "tools", el: function () { return q('.tabbar .tab-btn[data-tab="tools"]'); } },
    { t: "Research, step by step", p: "Research path, Survey links, Analyse my data and Sample size take you from topic to results.", go: "tools", el: function () { return q("#screen-tools .home-list, #screen-tools .tool-group, #screen-tools section"); } },
    { t: "Ramz", p: "Ask anything. Ramz writes, explains, makes slides and quizzes, and shows the source behind every citation.", go: "ramzai", el: function () { return q("#aiComposer .ai-box, #aiComposer"); } },
    { t: "Ramz’s menu", p: "Tap Ramz at the top for new chats, your past chats, search in a chat, and the way Ramz helps (Chat, Study or Research).", go: "ramzai", el: function () { return q("#screen-ai .rz77"); } },
    { t: "Start something new", p: "A document, slides, a scan or a survey, from anywhere in the app.", go: "home", el: function () { return q("#tabNew"); } },
    { t: "Find anything", p: "Search finds tools, your files and help.", el: function () { return q(".tabbar .tab-search"); } },
    { t: "Make it yours", p: "In the menu, Look and feel changes the colours, the background, the letters and the language.", el: function () { return q("#menuBtn, .topbar .avatar, #profileBtn"); } },
    { t: "You’re ready", p: "Where would you like to start?", end: true }
  ];
  var THEMES = [["obsidian", "Obsidian Gold"], ["cover", "Handout Navy"], ["emerald", "Emerald"], ["paper", "Paper"]];
  function tourShell() {
    var o = $("x94Tour"); if (o) return o;
    o = D.createElement("div"); o.id = "x94Tour"; o.className = "x94-tour"; o.hidden = true;
    o.innerHTML = '<div class="x94-hole none" id="x94Hole"></div><div class="x94-shade" id="x94Shade"></div>' +
      '<div class="x94-card" id="x94Card" role="dialog" aria-modal="true" aria-labelledby="x94TourT" aria-describedby="x94TourP"><div class="x94-step" id="x94TourN"></div><h2 id="x94TourT"></h2><p id="x94TourP"></p><div id="x94TourX"></div>' +
      '<div class="x94-dots" id="x94Dots" aria-hidden="true"></div><div class="x94-row"><button type="button" class="x94-skip" id="x94Skip"></button><span class="x94-gap"></span>' +
      '<button type="button" class="x94-back" id="x94Back"></button><button type="button" class="x94-next" id="x94Next"></button></div></div>';
    D.body.appendChild(o);
    $("x94Skip").addEventListener("click", function () { tourEnd(); });
    $("x94Back").addEventListener("click", function () { tourStep(TOUR.i - 1); });
    $("x94Next").addEventListener("click", function () { if (TOUR.i >= STEPS.length - 1) tourEnd(); else tourStep(TOUR.i + 1); });
    $("x94Shade").addEventListener("click", function () {});
    o.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); tourEnd(); }
      else if (e.key === "ArrowRight" && !e.target.closest("input")) { e.preventDefault(); $("x94Next").click(); }
      else if (e.key === "ArrowLeft" && !e.target.closest("input")) { e.preventDefault(); if (TOUR.i > 0) tourStep(TOUR.i - 1); }
      else if (e.key === "Tab") { // focus stays on the card
        var f = [].slice.call($("x94Card").querySelectorAll("button:not([disabled])")).filter(vis), i = f.indexOf(D.activeElement);
        if (!f.length) return; e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
    addEventListener("resize", function () { if (TOUR) place(); });
    return o;
  }
  function place() {
    var s = STEPS[TOUR.i], el = s.el ? s.el() : null, hole = $("x94Hole"), card = $("x94Card");
    if (el) {
      try { el.scrollIntoView({ block: "nearest" }); } catch (e) {}
      var r = el.getBoundingClientRect(), pad = 8;
      hole.className = "x94-hole";
      hole.style.left = (r.left - pad) + "px"; hole.style.top = (r.top - pad) + "px"; hole.style.width = (r.width + pad * 2) + "px"; hole.style.height = (r.height + pad * 2) + "px";
      var below = r.bottom + 16, ch = card.offsetHeight || 220;
      if (r.top + r.height / 2 < innerHeight / 2 && below + ch < innerHeight - 8) { card.style.top = below + "px"; card.style.bottom = "auto"; }
      else { card.style.top = "auto"; card.style.bottom = Math.max(12, innerHeight - r.top + 16) + "px"; if (r.top - 16 - ch < 8) { card.style.bottom = "12px"; } }
    } else {
      hole.className = "x94-hole none"; card.style.top = "auto"; card.style.bottom = "max(24px, env(safe-area-inset-bottom))";
    }
  }
  function tourStep(i) {
    if (!TOUR) return;
    i = Math.max(0, Math.min(STEPS.length - 1, i)); TOUR.i = i; ls("ah94_tour_at", String(i));
    var s = STEPS[i];
    if (s.go) go(s.go);
    $("x94TourN").textContent = "Step " + (i + 1) + " of " + STEPS.length;
    $("x94TourT").textContent = T(s.t); $("x94TourP").textContent = T(s.p);
    var x = $("x94TourX"); x.innerHTML = "";
    if (s.look) {
      var cur = ls("ah92_preset") || "obsidian";
      x.innerHTML = '<div class="x94-try" role="radiogroup" aria-label="' + esc(T("Choose a look")) + '">' + THEMES.map(function (t) { return '<button type="button" role="radio" data-x94-th="' + t[0] + '" aria-checked="' + (cur === t[0]) + '">' + esc(T(t[1])) + "</button>"; }).join("") + "</div>";
      x.querySelectorAll("[data-x94-th]").forEach(function (b) { b.addEventListener("click", function () { try { x92.presetSet(b.dataset.x94Th); } catch (e) {} x.querySelectorAll("[data-x94-th]").forEach(function (o) { o.setAttribute("aria-checked", String(o === b)); }); }); });
    }
    if (s.end) {
      x.innerHTML = '<div class="x94-try">' + [["ramzai", "Ask Ramz"], ["tools", "Open Tools"], ["home", "Stay on Home"]].map(function (a) { return '<button type="button" data-x94-go="' + a[0] + '">' + esc(T(a[1])) + "</button>"; }).join("") + "</div>";
      x.querySelectorAll("[data-x94-go]").forEach(function (b) { b.addEventListener("click", function () { var t = b.dataset.x94Go; tourEnd(); go(t); }); });
    }
    $("x94Dots").innerHTML = STEPS.map(function (_, k) { return '<i class="' + (k === i ? "on" : "") + '"></i>'; }).join("");
    $("x94Back").textContent = T("Back"); $("x94Back").hidden = i === 0;
    $("x94Next").textContent = i === STEPS.length - 1 ? T("Done") : T("Next");
    $("x94Skip").textContent = T("Skip");
    setTimeout(place, s.go ? 320 : 0); place();
    try { $("x94Next").focus({ preventScroll: true }); } catch (e) {}
  }
  function tourOpen(at) {
    try { if (typeof tour47End === "function") tour47End(); } catch (e) {}
    var o = tourShell(); o.hidden = false; TOUR = { i: 0, back: D.activeElement };
    if (!calm() && o.animate) try { $("x94Card").animate([{ opacity: 0, transform: "translate(-50%, 12px)" }, { opacity: 1, transform: "translate(-50%, 0)" }], { duration: 300, easing: SMOOTH }); } catch (e) {}
    tourStep(at || 0);
  }
  function tourEnd() {
    var o = $("x94Tour"); if (!o || !TOUR) return;
    var b = TOUR.back; TOUR = null; o.hidden = true; ls("ah94_tour_done", "1"); ls("ah94_tour_at", null); ls("mc_orient_v2", "1");
    try { if (b && b.focus) b.focus({ preventScroll: true }); } catch (e) {}
  }
  // "Take the tour" (in the menu and in Help) opens this tour; the old one stays out of the way
  function wrapTour() {
    var f = window.tour47Open;
    if (typeof f === "function" && !f.x94) { var w = function () { tourOpen(0); }; w.x94 = true; window.tour47Open = w; }
    // whatever closes the old tour closes this one too
    var g = window.tour47End;
    if (typeof g === "function" && !g.x94) { var e2 = function () { try { if (TOUR) tourEnd(); } catch (x) {} return g.apply(this, arguments); }; e2.x94 = true; window.tour47End = e2; }
  }

  /* ================================================================ 4. for everyone */
  // pinch to zoom: people who need larger text can zoom in (the app's own text-size setting still works)
  function zoom() {
    var m = D.querySelector('meta[name="viewport"]'); if (!m) return;
    var c = m.getAttribute("content") || "";
    if (/user-scalable=no|maximum-scale/.test(c)) m.setAttribute("content", c.replace(/,\s*maximum-scale=[\d.]+/, "").replace(/,\s*minimum-scale=[\d.]+/, "").replace(/user-scalable=no/, "user-scalable=yes"));
  }
  zoom();
  function skipLink() {
    if ($("x94Skip2")) return;
    var main = D.querySelector("main"); if (!main) return;
    if (!main.id) main.id = "x94Main";
    main.setAttribute("tabindex", "-1");
    var a = D.createElement("a"); a.id = "x94Skip2"; a.className = "x94-skiplink"; a.href = "#" + main.id; a.textContent = T("Skip to content");
    a.addEventListener("click", function (e) { e.preventDefault(); try { main.focus(); } catch (x) {} });
    D.body.insertBefore(a, D.body.firstChild);
  }

  /* ================================================================ hooks */
  var pend = false, n = 0;
  function tick() { pend = false; wrapLook(); wrapTour(); skipLink(); screenIn(); if ($("x88Look") && $("x88Look").open) lookBg(); }
  function soon() { if (!pend) { pend = true; (window.requestAnimationFrame || setTimeout)(tick, 30); } }
  try { new MutationObserver(soon).observe(D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] }); } catch (e) {}
  var iv = setInterval(function () { tick(); smoothSheets(); if (++n > 20) clearInterval(iv); }, 500);
  tick();
  window.x94 = { tourOpen: tourOpen, tourEnd: tourEnd, bgSet: bgSet, bgNow: bgNow, smoothed: function () { return fixedN; }, STEPS: STEPS };
})();
