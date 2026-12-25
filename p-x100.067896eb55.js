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
