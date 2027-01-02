/* The two looks: Folders (the one the app opens in) and Book cover, each in light and dark. The colours are in p-look's styles; this
   keeps the choice (the short script in the page's head sets it before the page shows) and puts the two in Look and feel and in the tour */
(function () {
  "use strict";
  var D = document, H = D.documentElement, KEY = "ah_design", IDS = ["folders", "cover"];
  var NAME = {
    folders: ["Folders", "Carpetas", "Dossiers", "Pastas", "مجلدات", "文件夹", "फ़ोल्डर"],
    cover: ["Book cover", "Portada de libro", "Couverture de livre", "Capa de livro", "غلاف كتاب", "书的封面", "किताब का कवर"]
  }, LEGEND = ["Looks", "Estilos", "Styles", "Estilos", "المظاهر", "外观", "रूप"];
  function say(w) { var l = "en"; try { l = window.x95 ? x95.lang() : "en"; } catch (e) {} return w[Math.max(0, ["en", "es", "fr", "pt", "ar", "zh", "hi"].indexOf(l))]; }
  function now() { var d = H.getAttribute("data-design"); return IDS.indexOf(d) < 0 ? "folders" : d; }
  function theme() { return H.getAttribute("data-theme") === "light" ? "light" : "dark"; }
  function set(id) { if (IDS.indexOf(id) < 0) return; H.setAttribute("data-design", id); try { localStorage.setItem(KEY, id); } catch (e) {} }

  /* a small Home page in the look itself, light or dark as the app is */
  function card(id) {
    return '<button type="button" role="radio" class="lk-card notranslate" data-lk="' + id + '"><span class="lk-pv" data-design="' + id + '" aria-hidden="true"><i class="lk-b"><i class="lk-t"></i><i class="lk-a"><i></i></i></i><i class="lk-g"><i></i><i></i><i></i><i></i></i></span><span class="lk-n"></span></button>';
  }
  function mark(box) {
    [].forEach.call(box.querySelectorAll("[data-lk]"), function (b) {
      var on = b.dataset.lk === now(), n = b.querySelector(".lk-n") || b, w = say(NAME[b.dataset.lk]), p = b.querySelector(".lk-pv");
      if (b.getAttribute("aria-checked") !== String(on)) b.setAttribute("aria-checked", String(on)); if (b.tabIndex !== (on ? 0 : -1)) b.tabIndex = on ? 0 : -1;
      if (n.textContent !== w) n.textContent = w; if (p && p.getAttribute("data-theme") !== theme()) p.setAttribute("data-theme", theme());
    });
  }
  function fix() {
    var s = D.getElementById("x88Look"), f = s && s.querySelector("#x92Presets"), t = D.getElementById("x94TourX"), r;
    if (f) {
      if (!f.querySelector("[data-lk]")) { f.innerHTML = '<legend class="notranslate"></legend><div class="lk-cards" role="radiogroup">' + IDS.map(card).join("") + "</div>"; }
      var l = f.querySelector("legend"), w = say(LEGEND); if (l.textContent !== w) { l.textContent = w; f.querySelector(".lk-cards").setAttribute("aria-label", w); }
      // a colour of its own and two of the backgrounds would only repeat what the look is
      [].forEach.call(s.querySelectorAll('[data-look="accent"], [data-bg="glow"], [data-bg="plain"]'), function (b) { var g = b.dataset.look ? b.closest("fieldset") : b; if (g) g.remove(); });
      var m = s.querySelector(".x92-more-n"); if (m) m.remove();   // it named the colours too
      mark(f);
    }
    r = t && t.querySelector("[data-x94-th]"); if (r) { r = r.parentElement; r.innerHTML = IDS.map(function (id) { return '<button type="button" role="radio" class="notranslate" data-lk="' + id + '"></button>'; }).join(""); }
    if (t && t.querySelector("[data-lk]")) mark(t);
  }
  D.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-lk]"); if (b) return set(b.dataset.lk);
    if (e.target.closest && e.target.closest("#x88LookReset")) set("folders");
  });

  /* the strip a phone paints round the page (the one theme-color tag; nothing else writes it) takes the colour that is really at the top:
     the sign-in page's ground, the cover's bar in Book cover, the top of the picture when one is behind the page, or the page's ground */
  var tag = null;
  function strip() {
    var cs = getComputedStyle(H), sh = D.getElementById("appShell"), out = [].some.call(D.querySelectorAll(".auth-screen"), function (e) { return e.style.display !== "none" && e.getClientRects().length; });
    if (!out && !(sh && sh.style.display === "block")) { try { out = !localStorage.getItem("mc_auth_token"); } catch (e) {} }   // the app hasn't chosen yet: as the page's head guessed
    var c = (out ? "" : now() === "cover" ? cs.getPropertyValue("--lk-bar") : H.hasAttribute("data-pic") ? cs.getPropertyValue("--pic-top") : "").trim();
    if (!c || c === "transparent") c = cs.getPropertyValue("--lk-page").trim();
    if (!c) return;
    tag = tag || D.querySelector('meta[name="theme-color"]'); if (!tag) { tag = D.createElement("meta"); tag.name = "theme-color"; D.head.appendChild(tag); }
    if (tag.getAttribute("content") !== c) tag.setAttribute("content", c);
  }
  var tdue = 0; function stripSoon() { if (!tdue) tdue = setTimeout(function () { tdue = 0; strip(); }, 0); }
  try {
    new MutationObserver(stripSoon).observe(H, { attributes: true, attributeFilter: ["data-pic", "data-ah-bg", "style"] });
    var watchAuth = function () { ["authScreen", "verifyScreen", "resetPasswordScreen", "appShell"].forEach(function (id) { var e = D.getElementById(id); if (e && !e._lkStrip) { e._lkStrip = 1; new MutationObserver(stripSoon).observe(e, { attributes: true, attributeFilter: ["style", "class"] }); } }); };
    if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", function () { watchAuth(); stripSoon(); }); else watchAuth();
    window.addEventListener("resize", stripSoon); window.addEventListener("load", stripSoon);
  } catch (e) {}

  var due = 0; function soon() { if (!due) due = setTimeout(function () { due = 0; fix(); strip(); }, 0); }
  try {
    new MutationObserver(soon).observe(H, { attributes: true, attributeFilter: ["data-theme", "data-design", "lang"] });
    var seen = [], inside = new MutationObserver(soon), near = function () { ["x88Look", "x94Tour"].forEach(function (id) { var e = D.getElementById(id); if (e && seen.indexOf(e) < 0) { seen.push(e); inside.observe(e, { childList: true, subtree: true }); soon(); } }); };
    new MutationObserver(near).observe(D.body, { childList: true }); near();
  } catch (e) {}
  soon(); window.lookDesign = { now: now, set: set, all: IDS };
})();
/* 12.1.2: Check my citations' writing box works as Proofread's does. Copy stands beside Clear, and both show once there is
   writing. The count is in words; the character limit shows once the writing nears it. Clear can be undone, results too.
   Proofread's "Cleared." is said in the person's language. */
(function () {
  "use strict";
  var D = document, W = window;
  var CLEARED = { es: "Borrado.", fr: "Effacé.", pt: "Apagado.", ar: "مُسح.", zh: "已清除。", hi: "मिटा दिया गया।" };
  function lang() { try { return (W.x95 && W.x95.lang && W.x95.lang()) || "en"; } catch (e) { return "en"; } }
  function $(id) { return D.getElementById(id); }
  function max() { try { return typeof CC66 !== "undefined" && CC66.MAX || 30000; } catch (e) { return 30000; } }
  function bar() {
    var t = $("ccText"), clr = D.querySelector("#ccPage .pf-row .pf-link[onclick^='ccClear']"); if (!t || !clr) return;
    var cp = $("ccCopy");
    if (!cp) {
      cp = D.createElement("button"); cp.type = "button"; cp.className = "pf-link"; cp.id = "ccCopy"; cp.textContent = "Copy";
      cp.addEventListener("click", function () { var v = $("ccText") ? $("ccText").value : ""; if (v) { try { copyToClipboard(v, "Copied"); } catch (e) {} } });
      clr.parentNode.insertBefore(cp, clr);
    }
    if (!clr.id) clr.id = "ccClear";
    var v = t.value, n = (v.trim().match(/\S+/g) || []).length, m = max(), c = $("ccCount");
    cp.hidden = clr.hidden = !v;
    var s = n ? n + (n === 1 ? " word" : " words") + (v.length >= m * 0.8 ? " · " + v.length.toLocaleString() + " / " + m.toLocaleString() : "") : "";
    if (c && c.dataset.bx !== s) { c.dataset.bx = s; c.textContent = s; }
  }
  function wrap(name, after, before) {
    var o = W[name]; if (typeof o !== "function" || o.bx) return;
    var f = function () { var k = before ? before.apply(this, arguments) : null; var r = o.apply(this, arguments); try { after.call(this, k); } catch (e) {} return r; };
    f.bx = 1; W[name] = f;
  }
  function hook() {
    wrap("ccOpen", bar); wrap("ccInput", bar);
    wrap("ccClear", function (k) {
      if (!k || !k.text) return;
      try {
        showUndoSnackbar("Cleared.", function () {
          var t = $("ccText"), out = $("ccOut"); if (!t) return;
          t.value = k.text; if (out && k.out) { out.innerHTML = k.out.html; out.hidden = k.out.hidden; }
          try { if (typeof CC66 !== "undefined") CC66.out = k.data; } catch (e) {}
          W.ccInput();
        });
      } catch (e) {}
    }, function () {
      var t = $("ccText"), out = $("ccOut"), data = null; try { data = typeof CC66 !== "undefined" ? CC66.out : null; } catch (e) {}
      return { text: t ? t.value : "", out: out ? { html: out.innerHTML, hidden: out.hidden } : null, data: data };
    });
    var snack = W.showUndoSnackbar;
    if (typeof snack === "function" && !snack.bx) {
      W.showUndoSnackbar = function (m) { var a = [].slice.call(arguments), l = lang(); if (m === "Cleared." && CLEARED[l]) a[0] = CLEARED[l]; return snack.apply(this, a); };
      W.showUndoSnackbar.bx = 1;
    }
    bar();
  }
  hook();
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", hook);
  W.addEventListener("load", hook);
  W.addEventListener("x95lang", bar);
})();
