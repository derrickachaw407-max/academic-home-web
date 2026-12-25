/* The four looks: Simple (the one the app opens in), Folders, Highlighter and Book cover, each in light and dark. The colours are in p-look's styles; this
   keeps the choice (the short script in the page's head sets it before the page shows) and puts the four in Look and feel and in the tour */
(function () {
  "use strict";
  var D = document, H = D.documentElement, KEY = "ah_design", IDS = ["simple", "folders", "highlighter", "cover"];
  var NAME = {
    simple: ["Simple", "Sencillo", "Simple", "Simples", "بسيط", "简洁", "सरल"],
    folders: ["Folders", "Carpetas", "Dossiers", "Pastas", "مجلدات", "文件夹", "फ़ोल्डर"],
    highlighter: ["Highlighter", "Resaltador", "Surligneur", "Marca-texto", "قلم تمييز", "荧光笔", "हाइलाइटर"],
    cover: ["Book cover", "Portada de libro", "Couverture de livre", "Capa de livro", "غلاف كتاب", "书的封面", "किताब का कवर"]
  }, LEGEND = ["Looks", "Estilos", "Styles", "Estilos", "المظاهر", "外观", "रूप"];
  function say(w) { var l = "en"; try { l = window.x95 ? x95.lang() : "en"; } catch (e) {} return w[Math.max(0, ["en", "es", "fr", "pt", "ar", "zh", "hi"].indexOf(l))]; }
  function now() { var d = H.getAttribute("data-design"); return IDS.indexOf(d) < 0 ? "simple" : d; }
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
    if (e.target.closest && e.target.closest("#x88LookReset")) set("simple");
  });

  /* the strip a phone paints round the page has the colour of the page, or of the cover in Book cover */
// (older scripts write a colour of their own into the first tag, again and again; that one is set aside, and phones read this one)
  var tint = null;
  function strip() {
    var c = getComputedStyle(H).getPropertyValue(now() === "cover" ? "--lk-bar" : "--lk-page").trim(), old = D.querySelector('meta[name="theme-color"]'); if (!c) return;
    if (!tint) { tint = D.createElement("meta"); tint.name = "theme-color"; tint.id = "lkTint"; D.head.appendChild(tint); if (old) old.media = "not all"; }
    if (tint.getAttribute("content") !== c) tint.setAttribute("content", c);
  }

  var due = 0; function soon() { if (!due) due = setTimeout(function () { due = 0; fix(); strip(); }, 0); }
  try {
    new MutationObserver(soon).observe(H, { attributes: true, attributeFilter: ["data-theme", "data-design", "lang"] });
    var seen = [], inside = new MutationObserver(soon), near = function () { ["x88Look", "x94Tour"].forEach(function (id) { var e = D.getElementById(id); if (e && seen.indexOf(e) < 0) { seen.push(e); inside.observe(e, { childList: true, subtree: true }); soon(); } }); };
    new MutationObserver(near).observe(D.body, { childList: true }); near();
  } catch (e) {}
  soon(); window.lookDesign = { now: now, set: set, all: IDS };
})();
