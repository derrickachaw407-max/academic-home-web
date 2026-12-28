/* Academic-Home 10: the study desk (p-x96). Home starts from asking; Ramz answers on paper with the sources first;
   panels that held a whole page open as full pages on phones. Only moves and restyles what the app already has. */
(function () {
  "use strict";
  var D = document, $ = function (id) { return D.getElementById(id); };
  /* Home: the ask first, then the four ways in, then your day; on a laptop your day sits on the right */
  var GLYPH = {
    research: '<path d="M6 3h8l4 4v6"/><path d="M14 3v4h4"/><path d="M6 3v18h6"/><circle cx="16.5" cy="16.5" r="3.5"/><path d="M19 19l2.5 2.5"/>',
    write: '<path d="M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10z"/><path d="M13.5 7.5l3 3"/><path d="M4 20h16"/>',
    convert: '<path d="M4 8h13l-3.5-3.5"/><path d="M20 16H7l3.5 3.5"/>',
    projects: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 11h18"/>'
  };
  function home() {
    var s = $("screen-home"); if (!s) return;
    s.querySelectorAll(".x89-tile").forEach(function (t) {
      if (t.querySelector(".x96-glyph")) return;
      var k = (t.className.match(/x89-t-(\w+)/) || [])[1]; if (!GLYPH[k]) return;
      var g = D.createElement("span"); g.className = "x96-glyph"; g.setAttribute("aria-hidden", "true");
      g.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + GLYPH[k] + "</svg>";
      t.insertBefore(g, t.firstChild);
    });
    var hero = s.querySelector(":scope > .hero"), head = s.querySelector(".s70-head"), tiles = $("x89Home");
    if (hero && !hero.classList.contains("x96-hero")) hero.classList.add("x96-hero");
    var tilesFirst = $("x89Home"); if (hero && hero.parentNode === s && s.firstElementChild !== hero && tilesFirst && tilesFirst.previousElementSibling !== hero) s.insertBefore(hero, s.firstElementChild);
    // the date and the greeting sit inside the desk card, above the ask
    if (hero && head && head.parentNode !== hero) hero.insertBefore(head, hero.firstChild);
    if (hero && tiles && hero.nextElementSibling !== tiles && tiles.parentNode === s) hero.after(tiles);
    var ho = $("x90HoCard");
    if (ho && !ho.querySelector(".x96-glyph")) { var g2 = D.createElement("span"); g2.className = "x96-glyph"; g2.setAttribute("aria-hidden", "true");
      g2.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#1a1408" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19"/><path d="M9 7h6"/></svg>';
      ho.insertBefore(g2, ho.firstChild); }
    if (!s.classList.contains("x96-desk")) s.classList.add("x96-desk");
    var side = s.querySelector(":scope > .x96-side");
    if (!side) { side = D.createElement("div"); side.className = "x96-side"; s.appendChild(side); }
    ["todayCard", "homeContinue", "usageCard", "films70"].forEach(function (id) { var e = $(id); if (e && e.parentNode !== side) side.appendChild(e); });
  }
  /* Ramz's answer: the sources move to the top as tabs; the reference list stays for Copy but is not shown twice */
  function sheets() {
    D.querySelectorAll("#remyChatMessages .chat-bubble-assistant").forEach(function (b) {
      var ps = b.querySelectorAll(":scope > p"), refs = null;
      for (var i = 0; i < ps.length; i++) if (/^\s*(References|Reference list|Sources|REFERENCES)(?![a-z])/.test(ps[i].textContent)) refs = ps[i];
      if (refs && b.querySelector(":scope > .x96-src")) refs.setAttribute("data-x96ref", "1");
      if (b.querySelector(":scope > .x96-src")) return;
      var cites = [].slice.call(b.querySelectorAll(".x92-cite")), seen = {}, list = [];
      cites.forEach(function (c) { var k = c.textContent.trim(); if (!seen[k]) { seen[k] = 1; list.push(c); } });
      if (!b.querySelector(".chat-action-bar, .x93-amore")) return; // still being written
      if (!list.length) return;
      var bar = D.createElement("div"); bar.className = "x96-src"; bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Sources");
      var lab = D.createElement("span"); lab.textContent = list.length === 1 ? "1 source" : list.length + " sources"; bar.appendChild(lab);
      list.forEach(function (c) {
        var t = D.createElement("button"); t.type = "button"; t.className = "x96-tab"; t.innerHTML = '<i aria-hidden="true"></i>';
        t.appendChild(D.createTextNode(c.textContent.trim())); t.setAttribute("aria-label", "Source: " + c.textContent.trim());
        t.addEventListener("click", function () { c.click(); }); bar.appendChild(t);
      });
      var first = b.querySelector(":scope > p"); if (first) first.before(bar); else b.prepend(bar);
      glue(b);
      if (refs) refs.setAttribute("data-x96ref", "1");
    });
  }
  // "(" and the citation after it stay on one line
  function glue(b) {
    // the "(" before a citation is drawn as part of the citation, so the two never part at a line's end; nothing moves
    b.querySelectorAll(".x92-cite:not(.x96-lp)").forEach(function (c) {
      var prev = c.previousSibling; if (prev && prev.nodeType === 3 && /\(\u2060?$/.test(prev.nodeValue)) { prev.nodeValue = prev.nodeValue.replace(/\(\u2060?$/, ""); c.classList.add("x96-lp"); }
    });
  }
  /* a panel that holds a whole page fills the phone screen, with the same back arrow as every page */
  var BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
  function full() {
    if (innerWidth >= 700) { D.querySelectorAll('.x96-full').forEach(function (sh) { sh.classList.remove('x96-full'); }); return; }
    D.querySelectorAll("dialog.x88-sheet[open], .modal-backdrop .modal-sheet").forEach(function (sh) {
      if (!sh.getClientRects().length || sh.classList.contains("x96-full")) return;
      // a short question (Are you sure? Delete?) stays a small card; a panel with its own title is a page
      var titled = sh.matches("dialog.x88-sheet") || !!sh.querySelector(".modal-head, .x88-sheet-head");
      if (!titled && sh.scrollHeight < innerHeight * 0.45) return;
      if (sh.closest("[role=alertdialog]") || /confirm|alert/i.test(sh.className)) return;
      sh.classList.add("x96-full");
      var x = sh.querySelector(".x88-sheet-head button, .modal-head .modal-close, .modal-head button[aria-label=Close]");
      if (x && !x.dataset.x96) { x.dataset.x96 = x.innerHTML; x.innerHTML = BACK; x.setAttribute("aria-label", "Back"); x.classList.add("x96-back"); }
    });
    // back to its own shape when it is a small card again (on a wider screen, or closed)
    D.querySelectorAll(".x96-full").forEach(function (sh) { if (!sh.getClientRects().length) { sh.classList.remove("x96-full"); var x = sh.querySelector("[data-x96]"); if (x) { x.innerHTML = x.dataset.x96; x.setAttribute("aria-label", "Close"); x.classList.remove("x96-back"); delete x.dataset.x96; } } });
  }
  /* every page closes the same way: the back arrow at the top left */
  function backs() {
    D.querySelectorAll(".screen.mini .mini-x:not([data-x96b]), .screen.active button[aria-label^=Close]:not([data-x96b]), .x96-full button[aria-label^=Close]:not([data-x96b]), .b50-x:not([data-x96b])").forEach(function (b) {
      var r = b.getBoundingClientRect(); if (!r.width || r.top > 140) return; // only the page's own top bar
      b.setAttribute("data-x96b", "1");
      if (/M18 6|M6 6/.test(b.innerHTML)) { b.innerHTML = BACK; var l = b.getAttribute("aria-label") || ""; b.setAttribute("aria-label", l.replace(/^Close\b/, "Back from") || "Back"); }
    });
  }
  /* examples are general, not tied to one place */
  function general() {
    D.querySelectorAll('input[placeholder*="Tamale Teaching Hospital"]').forEach(function (i) { i.placeholder = "For example: a teaching hospital"; });
  }
  /* Tools: a group's rows take the colour of its way in */
  var GROUP = [[/research|study/i, "#2f56c9"], [/write|present/i, "#12896a"], [/file|pdf/i, "#d29433"], [/plan|focus|project/i, "#8a46a3"]];
  /* Tools page: each tool gets its own line picture on a tile in its group's colour, the same style as the four ways in on Home */
  var TGL = {
    handout: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19"/><path d="M9 7h6"/>',
    projects: GLYPH.projects, convert: GLYPH.convert, write: GLYPH.write,
    pdftools: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 13h6M9 17h4"/>',
    scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M4 12h16"/>',
    files: '<path d="M8 3h7l4 4v11H8z"/><path d="M15 3v4h4"/><path d="M5 7v14h11"/>',
    slidesapp: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M12 16v4M8 20h8"/><path d="M7 12l3-3 2 2 4-4"/>',
    natural: '<path d="M4 15c2.5-4 4.5-4 7 0s4.5 4 7 0"/><path d="M18 4l.8 1.7L20.5 6.5l-1.7.8L18 9l-.8-1.7-1.7-.8 1.7-.8z"/>',
    aid: '<path d="M4 6h10M4 10h7M4 14h5"/><circle cx="15.5" cy="14.5" r="4"/><path d="M18.5 17.5L21 20"/>',
    meet: '<rect x="3" y="6" width="12" height="12" rx="2"/><path d="M15 10.5l6-3.5v10l-6-3.5"/>',
    path: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6"/>',
    survey: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 11l1.5 1.5L13 10M9 16h6"/>',
    interviews: '<path d="M4 5h11v8H8l-4 3z"/><path d="M15 9h5v8l-3-2h-6v-2"/>',
    analyse: '<path d="M4 20h16"/><path d="M7 16V11M12 16V6M17 16v-3"/>',
    sample: '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2A5 5 0 0 1 21 19"/>',
    words: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19"/><path d="M9 13l2.5-6 2.5 6M10 11h3"/>',
    exam: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M9 15l2 2 4-4"/>',
    focus: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M10 2h4"/>'
  };
  var TNAME = { "Exam dates": "exam", "Focus timer and sounds": "focus" };
  function toolGlyph(r) {
    if (r.querySelector(".x96-tgi")) return;
    var m = /\btool-([a-z]+)/.exec(r.className), k = m && m[1], st = r.querySelector(".hr-txt strong");
    if (!TGL[k] && st) k = TNAME[st.textContent.trim()];
    var ic = r.querySelector(".hr-ic"); if (!TGL[k] || !ic) return;
    var g = D.createElement("span"); g.className = "x96-tgi"; g.setAttribute("aria-hidden", "true");
    g.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + TGL[k] + "</svg>";
    ic.classList.add("x96-old-ic"); ic.parentNode.insertBefore(g, ic);
  }
  var ROW_KEY = { convert: "convert", pdftools: "pdf", scan: "scan", files: "files", write: "word", slidesapp: "slides", meet: "meet", path: "path", survey: "survey", sample: "sample", analyse: "analyse", interviews: "interviews", quiz: "quiz", library: "library", exam: "exam", focus: "focus", results: "results", footnotes: "footnotes", tidy: "tidy", grammar: "grammar" };
  function tools() {
    /* each row reads like a row of Your tools: a coloured tile, the name, two lines on what it does, and an Open button */
    D.querySelectorAll("#screen-tools .home-row:not(.x96-tl)").forEach(function (r) {
      r.classList.add("x96-tl");
      var m = /\btool-([a-z]+)/.exec(r.className), k = m && ROW_KEY[m[1]], sm = r.querySelector(".hr-txt small");
      if (k && TOOL_WORDS[k] && sm) sm.textContent = TOOL_WORDS[k];
      var o = D.createElement("span"); o.className = "x96-open x96-tlo"; o.setAttribute("aria-hidden", "true"); o.textContent = "Open"; r.appendChild(o);
    });
    D.querySelectorAll("#screen-tools .home-row.x96-tl").forEach(toolGlyph);
    /* the Research Book belongs with Research */
    var ho = $("x90HoRow"), rl = D.querySelector("#toolsResearchH + .home-list"); if (ho && rl && ho.parentNode !== rl) rl.insertBefore(ho, rl.firstChild);
    D.querySelectorAll("#screen-tools .home-group:not(.x96-tg)").forEach(function (g) {
      g.classList.add("x96-tg"); var h = g.querySelector("h2"); if (h) { var c = D.createElement("span"); c.className = "x96-tgn"; h.appendChild(c); }
    });
    function toolsWord(n) { var l = (D.documentElement.lang || "en").slice(0, 2), W = { es: ["herramienta", "herramientas"], fr: ["outil", "outils"], pt: ["ferramenta", "ferramentas"], ar: ["أداة", "أدوات"], hi: ["टूल", "टूल"] };
      if (l === "zh") return n + " 个工具"; var w = W[l] || ["tool", "tools"]; return n + " " + (n === 1 ? w[0] : w[1]); }
    D.querySelectorAll("#screen-tools .x96-tgn").forEach(function (c) {
      var n = [].filter.call(c.closest(".home-group").querySelectorAll(".home-row"), function (r) { return getComputedStyle(r).display !== "none"; }).length, t = toolsWord(n); if (c.textContent !== t) c.textContent = t; });
    D.querySelectorAll("#screen-tools h2").forEach(function (h) {
      if (h.dataset.x96) return; h.dataset.x96 = "1";
      for (var i = 0; i < GROUP.length; i++) if (GROUP[i][0].test(h.id || h.textContent)) {   // by the heading itself, so it holds in every language
        var box = h.nextElementSibling; if (box) box.style.setProperty("--grp", GROUP[i][1]);
        var dot = D.createElement("i"); dot.setAttribute("aria-hidden", "true"); dot.style.cssText = "width:10px;height:10px;border-radius:3px;background:" + GROUP[i][1]; h.insertBefore(dot, h.firstChild); break;
      }
    });
  }
  // a tap on a citation or a source tab doesn't move the focus away from what you were typing in: that would move the page
  // under your finger, and the tap would land beside the citation
  D.addEventListener("mousedown", function (e) { if (e.target.closest && e.target.closest("#remyChatMessages .x92-cite, #remyChatMessages .x96-tab")) e.preventDefault(); }, true);
  /* Analyse my data: Describe draws each answer's spread (a histogram for numbers, bars for answers), with the unanswered named */
  function chartSvg(c) {
    var W = 320, H = 170, pad = 28, n = c.counts.length, max = Math.max.apply(null, c.counts.concat([1])), bw = (W - pad - 8) / Math.max(1, n);
    var bars = c.counts.map(function (v, i) {
      var h = (H - pad - 20) * v / max, x = pad + i * bw, y = H - pad - h;
      return '<rect x="' + (x + (c.kind === "hist" ? 0.5 : bw * .14)).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (c.kind === "hist" ? bw - 1 : bw * .72).toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + (c.kind === "hist" ? 2 : 5) + '" fill="' + (c.kind === "hist" ? "#d9ae4f" : ["#2f56c9", "#12896a", "#d29433", "#8a46a3", "#c2516b", "#3b8fb3"][i % 6]) + '"><title>' + v + "</title></rect>" +
        '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 4).toFixed(1) + '" text-anchor="middle" font-size="11" fill="currentColor">' + v + "</text>";
    }).join("");
    var labs = c.kind === "hist" ? [0, n].map(function (i) { var x = pad + i * bw; return '<text x="' + x.toFixed(1) + '" y="' + (H - pad + 14) + '" text-anchor="middle" font-size="11" fill="currentColor">' + (+c.edges[i].toFixed(2)) + "</text>"; }).join("")
      : c.cats.map(function (k, i) { var t = String(k); if (t.length > 10) t = t.slice(0, 9) + "…"; return '<text x="' + (pad + i * bw + bw / 2).toFixed(1) + '" y="' + (H - pad + 14) + '" text-anchor="middle" font-size="11" fill="currentColor">' + esc(t) + "</text>"; }).join("");
    var desc = c.kind === "hist" ? "How the answers to " + c.label + " spread, from " + (+c.edges[0].toFixed(2)) + " to " + (+c.edges[n].toFixed(2)) : "How many chose each answer to " + c.label;
    return '<figure class="x96-chart"><figcaption>' + esc(c.label) + (c.missing ? ' <span>' + c.missing + " left it unanswered</span>" : "") + '</figcaption><svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(desc) + '"><line x1="' + pad + '" y1="' + (H - pad) + '" x2="' + (W - 8) + '" y2="' + (H - pad) + '" stroke="currentColor" stroke-opacity=".3"/>' + bars + labs + "</svg></figure>";
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function charts() {
    var R; try { R = AZ80 && AZ80.results; } catch (e) { return; } if (!R) return;
    D.querySelectorAll("article.az80-res").forEach(function (a) {
      if (a.querySelector(".x96-charts")) return;
      var i = +(String(a.getAttribute("aria-labelledby") || "").replace("az80R", "")), r = R[i];
      if (!r || !r.charts || !r.charts.length) return;
      var box = D.createElement("div"); box.className = "x96-charts"; box.innerHTML = r.charts.slice(0, 30).filter(function (c) { return c.counts && c.counts.length; }).map(chartSvg).join("");
      var apa = a.querySelector(".az80-apa"); if (apa && apa.nextSibling) a.insertBefore(box, apa.nextSibling); else a.appendChild(box);
    });
  }
  /* the menu drops down from its button: groups open and close, and a box at the top finds any item */
  var CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var SHUT_KEY = "ah96_menu_shut";
  var RAIL_KEY = "ah96_rail_off";
  function railOff() { try { return localStorage.getItem(RAIL_KEY) === "1"; } catch (e) { return false; } }
  function menu() {
    var dr = $("drawer70"), H = D.documentElement;
    if (!dr) { try { _d70Build(); } catch (e) {} dr = $("drawer70"); if (!dr) return; }
    /* signed out, the welcome card stands alone: the side list waits until someone is in */
    var au = $("authScreen"), signedOut = !!(au && au.style.display !== "none" && au.getClientRects().length);
    H.classList.toggle("x96-out", signedOut);
    var wide = innerWidth >= 700 && !signedOut;
    H.classList.toggle("x96-railable", wide); H.classList.toggle("x96-rail", wide && !railOff());
    var panel = dr.querySelector(".d70-panel"), sc = dr.querySelector(".d70-scroll"); if (!panel || !sc) return;
    if (wide) { if (panel.getAttribute("role") !== "navigation") { panel.setAttribute("role", "navigation"); panel.removeAttribute("aria-modal"); } }
    else if (panel.getAttribute("role") !== "dialog") { panel.setAttribute("role", "dialog"); panel.setAttribute("aria-modal", "true"); }
    var tb = D.querySelector("header.topbar"); if (tb) { var tr = tb.getBoundingClientRect(), top = Math.round(tr.bottom + 10) + "px"; if (H.style.getPropertyValue("--x96-rail-top") !== top) H.style.setProperty("--x96-rail-top", top); }
    var btn = $("menuBtn"); if (btn) { var lab = wide ? (H.classList.contains("x96-rail") ? "Hide the side list" : "Show the side list") : "Open the menu"; if (btn.getAttribute("aria-label") !== lab) btn.setAttribute("aria-label", lab); if (wide) btn.setAttribute("aria-expanded", String(H.classList.contains("x96-rail"))); }
    // Home, Tools, Ramz, New and Search come first (11.2: there is no bottom bar any more); Home is not listed twice
    var five = sc.querySelector(".x96-five");
    if (!five) {
      var IC = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; };
      var FIVE = [
        ["home", "Home", IC('<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9"/>'), function () { switchTab("home"); }],
        ["tools", "Tools", IC('<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>'), function () { switchTab("tools"); }],
        ["ramzai", "Ramz", IC('<path d="M12 3.2c.5 4.1 2.7 6.4 8.6 8.8-5.9 2.4-8.1 4.7-8.6 8.8-.5-4.1-2.7-6.4-8.6-8.8 5.9-2.4 8.1-4.7 8.6-8.8z"/>'), function () { switchTab("ramzai"); }],
        ["new", "New", IC('<path d="M12 5v14M5 12h14"/>'), function () { toggleNewPop(); }],
        ["search", "Search", IC('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'), function () { openSearch(); }]
      ];
      five = D.createElement("div"); five.className = "x96-five";
      FIVE.forEach(function (f) {
        var b = D.createElement("button"); b.type = "button"; b.className = "d70-row x96-fr"; b.dataset.go = f[0];
        if (f[0] === "new") { b.id = "tabNew"; b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-controls", "newPop"); }
        b.innerHTML = '<span class="d70-ic">' + f[2] + "</span><span></span>"; b.lastChild.textContent = f[1];
        b.addEventListener("click", function () { var w = H.classList.contains("x96-rail"); if (!w) { try { d70Close(); } catch (e) {} } setTimeout(function () { try { f[3](); } catch (e) {} }, w ? 0 : 200); });
        five.appendChild(b);
      });
      sc.insertBefore(five, sc.firstChild);
    }
    var homeRow = sc.querySelector('.d70-group .d70-row[onclick*="\'home\'"]'); if (homeRow && five) homeRow.classList.add("x96-dup");
    // the page you are on is marked
    var act = D.querySelector(".screen.active"), id = act && act.id.replace(/^screen-/, "");
    if (five) five.querySelectorAll(".x96-fr").forEach(function (b) { var tb2 = ({ ramzai: "ai" })[b.dataset.go] || b.dataset.go, on = !!(tb2 && act && act.id === "screen-" + tb2); b.classList.toggle("on", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    var anyFive = five && five.querySelector(".x96-fr.on");
    sc.querySelectorAll(".d70-group .d70-row").forEach(function (r) { var on = !anyFive && !!id && r.dataset.screen === id; if (r.classList.contains("on") !== on) r.classList.toggle("on", on); });
    // groups fold, and stay as you left them
    var shut = {}; try { shut = JSON.parse(localStorage.getItem(SHUT_KEY) || "{}"); } catch (e) {}
    sc.querySelectorAll(".d70-group").forEach(function (g) {
      if (g.querySelector(".x96-gh")) return;
      var h = g.querySelector(".d70-h"); if (!h) return;
      var name = h.textContent.trim(), rows = g.querySelectorAll(".d70-row:not(.x96-dup)");
      var b = D.createElement("button"); b.type = "button"; b.className = "x96-gh";
      b.innerHTML = "<span></span><small></small>" + CHEV; b.firstChild.textContent = name; b.children[1].textContent = rows.length;
      var open = g.querySelector(".d70-row.on") ? true : (shut[name] === undefined ? true : !shut[name]);
      g.classList.toggle("x96-shut", !open); b.setAttribute("aria-expanded", String(open));
      b.addEventListener("click", function () { var now = g.classList.toggle("x96-shut"); b.setAttribute("aria-expanded", String(!now)); shut[name] = now; try { localStorage.setItem(SHUT_KEY, JSON.stringify(shut)); } catch (e) {} });
      g.insertBefore(b, g.firstChild);
    });
    // phone: swipe the list closed
    if (!panel._x96swipe) {
      panel._x96swipe = true; var x0 = null, dx = 0, rtl = function () { return H.getAttribute("dir") === "rtl"; };
      panel.addEventListener("touchstart", function (e) { if (H.classList.contains("x96-rail")) return; x0 = e.touches[0].clientX; dx = 0; dr.classList.add("x96-dragging"); }, { passive: true });
      panel.addEventListener("touchmove", function (e) { if (x0 === null) return; dx = e.touches[0].clientX - x0; var d = rtl() ? Math.max(0, dx) : Math.min(0, dx); H.style.setProperty("--x96-drag", d + "px"); }, { passive: true });
      panel.addEventListener("touchend", function () { if (x0 === null) return; dr.classList.remove("x96-dragging"); var far = rtl() ? dx > 80 : dx < -80; x0 = null; H.style.setProperty("--x96-drag", "0px"); if (far) { try { d70Close(); } catch (e) {} } });
    }
  }
  /* on laptop and tablet the menu button hides or shows the side list, so the page can be wider */
  D.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#menuBtn"); if (!b || innerWidth < 700) return;
    e.preventDefault(); e.stopPropagation();
    try { localStorage.setItem(RAIL_KEY, railOff() ? "0" : "1"); } catch (er) {}
    tick();
  }, true);
  /* Your tools on Home: the tools you use most, three to a page; swipe for the next page, Show more for all of them */
  var TOOL_WORDS = {
    ramz: "Ask, explain, write, with sources.", autowrite: "A paper written from real studies.",
    path: "Your study, topic to defence.", survey: "Put a questionnaire online.",
    interviews: "Questions, and themes from answers.", sample: "How many people your study needs.",
    analyse: "The right test, written in APA.", results: "Your answers as chapter four.",
    quiz: "A quiz from your notes.", footnotes: "Citations and references matched.",
    tidy: "Fixes to grammar and flow.", grammar: "Spelling and small slips marked.",
    library: "Papers and PDFs you keep.", convert: "Word, PDF, pictures and slides.",
    pdf: "Merge, split, sign and arrange.", scan: "Paper into a clean PDF.", word: "Essays and reports, saved as Word.",
    slides: "Decks from a design or a topic.", meet: "Notes and actions from a meeting.",
    askfile: "What you can do with a file.", exam: "Exams, with study planned daily.", focus: "Time your study, with calm sounds.",
    files: "Everything you made, in one place."
  };
  var FIRST = ["ramz", "autowrite", "convert", "pdf", "word", "slides", "quiz", "analyse", "scan", "path", "survey", "sample", "library", "exam", "results", "footnotes", "tidy", "grammar", "interviews", "focus", "askfile", "meet", "files"];
  var USE_KEY = "ah96_tools_used";
  function used() { try { return JSON.parse(localStorage.getItem(USE_KEY) || "{}"); } catch (e) { return {}; } }
  function count(k) { var u = used(); u[k] = (u[k] || 0) + 1; try { localStorage.setItem(USE_KEY, JSON.stringify(u)); } catch (e) {} }
  function toolList(noPick, ready) {
    var G; try { G = D70_GROUPS; } catch (e) { return ready ? null : []; } if (!G || !G.length) return ready ? null : [];
    var all = {}; G.forEach(function (g) { (g[1] || []).forEach(function (t) { if (TOOL_WORDS[t[0]] && typeof t[2] === "function") all[t[0]] = { key: t[0], name: t[1], go: t[2] }; }); });
    if (all.files) all.files.name = "Your files";
    // 11.5.4: what Arrange Home chose (which tools, in which order) is what Home shows
    var pick = null; if (!noPick) try { var st = _h70Get(); pick = st && st.tools; } catch (e) {}
    if (Array.isArray(pick)) return pick.map(function (k) { return all[k]; }).filter(Boolean);
    var u = used();
    return Object.keys(all).map(function (k) { return all[k]; }).sort(function (a, b) {
      return (u[b.key] || 0) - (u[a.key] || 0) || FIRST.indexOf(a.key) - FIRST.indexOf(b.key); });
  }
  function iconFor(key) {
    var dr = $("drawer70"); if (!dr) { try { _d70Build(); } catch (e) {} dr = $("drawer70"); }
    var ic = dr && dr.querySelector('.d70-row[onclick*="\'' + key + '\'"] .d70-ic');
    return ic ? ic.innerHTML : "";
  }
  // 11.8: the line icon is named on the first drawing (it used to be named a moment later, so the old coloured icon showed first)
  function iconName(html) { var m = String(html).match(/#ic59-([\w-]+)/); return m ? m[1] : ""; }
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  function yourTools() {
    var s = $("screen-home"); if (!s || !s.classList.contains("active")) return;
    // 11.8: a list that isn't ready yet changes nothing; the card hides only when no tool is chosen to show
    var box = $("x96Tools"), list = toolList(false, true); if (!list) return; if (box && box.hidden !== !list.length) box.hidden = !list.length; if (!list.length) return;
    var anchor = $("x90HoCard"); if (!anchor || anchor.parentNode !== s) anchor = $("x89Home");
    if (box && anchor && anchor.parentNode === s && anchor.nextElementSibling !== box) anchor.after(box);
    var sig = list.map(function (t) { return t.key + ":" + t.name; }).join(",") + "|" + (D.documentElement.getAttribute("lang") || "en");
    if (box && box.dataset.sig === sig) return;
    if (!box) {
      box = D.createElement("section"); box.id = "x96Tools"; box.className = "x96-tools"; box.setAttribute("aria-labelledby", "x96ToolsH");
      var after = $("x90HoCard") || $("x89Home"); if (after && after.parentNode === s) after.after(box); else s.appendChild(box);
      box.addEventListener("click", function (e) {
        var b = e.target.closest("[data-x96tool]");
        if (b) { var k = b.dataset.x96tool, t = toolList().filter(function (x) { return x.key === k; })[0]; if (t) { count(k); try { t.go(); } catch (er) {} } return; }
        if (e.target.closest(".x96-more")) { var open = box.classList.toggle("x96-all"); e.target.closest(".x96-more").textContent = open ? "Show fewer" : "Show more"; e.target.closest(".x96-more").setAttribute("aria-expanded", String(open)); return; }
        if (e.target.closest(".x96-th")) { try { switchTab("tools"); } catch (er) {} return; }
        var nav = e.target.closest("[data-x96page]"); if (nav) { var tr = box.querySelector(".x96-track"), dir = getComputedStyle(tr).direction === "rtl" ? -1 : 1; tr.scrollBy({ left: dir * (+nav.dataset.x96page) * tr.querySelector(".x96-page").getBoundingClientRect().width, behavior: "smooth" }); }
      });
    }
    box.dataset.sig = sig;
    var pages = []; for (var i = 0; i < list.length; i += 3) pages.push(list.slice(i, i + 3));
    box.innerHTML = '<div class="x96-thead"><button type="button" class="x96-th" id="x96ToolsH">Your tools ' + ARROW + '</button>' +
      '<span class="x96-tnav"><button type="button" data-x96page="-1" aria-label="Previous tools"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button><button type="button" data-x96page="1" aria-label="More tools">' + ARROW + "</button></span></div>" +
      '<div class="x96-track" role="list">' + pages.map(function (p, pi) {
        return '<div class="x96-page" role="presentation">' + p.map(function (t) {
          var ic = iconFor(t.key), nm = iconName(ic);
          return '<div class="x96-trow" role="listitem"><span class="x96-tic' + (nm ? ' x99-ic" data-ic="' + nm : '') + '" aria-hidden="true">' + ic + '</span><span class="x96-tt"><strong>' + esc(t.name) + "</strong><small>" + esc(TOOL_WORDS[t.key]) +
            '</small></span><button type="button" class="x96-open" data-x96tool="' + t.key + '" aria-label="Open ' + esc(t.name) + '">Open</button></div>';
        }).join("") + "</div>";
      }).join("") + '</div><button type="button" class="x96-more" aria-expanded="false">Show more</button>';
  }
  window.x96ToolKeys = function (noPick) { return toolList(noPick).map(function (t) { return t.key; }); };
  // 11.8: drawn again only when the tools, their names or the language change (it was drawn again on every greeting refresh)
  window.x96ToolsRedo = function () { yourTools(); };
  try { var _go = window.d70Go; if (typeof _go === "function" && !_go.x96) { window.d70Go = function (g, k) { count(k); return _go.apply(this, arguments); }; window.d70Go.x96 = true; } } catch (e) {}
  /* words: plain, without long dashes, and right for a phone */
  var SAY = [[/\s+—\s+no waiting for a new one\./, ", with no wait for a new one."], [/Saved on this computer only\./, "Saved on this device only."], [/([Kk])ept on this computer/g, "$1ept on this device"], [/\be-mail\b/g, "email"], [/\bE-mail\b/g, "Email"]];
  function words() {
    var lg = D.documentElement.getAttribute("lang"); if (lg && lg !== "en") return; /* only the English words are put in other words; the languages have their own */
    D.querySelectorAll(".x96-full, .screen.active, #drawer70").forEach(function (root) {
      var w = D.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) { var v = n.nodeValue, o = v; for (var i = 0; i < SAY.length; i++) v = v.replace(SAY[i][0], SAY[i][1]); if (v !== o) n.nodeValue = v; }
    });
  }
  var pend = false;
  function way() {
    var a = D.querySelector('.screen.active'), w = a && getComputedStyle(a).getPropertyValue('--way').trim();
    D.documentElement.classList.toggle('x96-way', !!w); if (w) D.documentElement.style.setProperty('--x96-way', w);
  }
  /* Research: the question comes first; years and kinds of sources wait behind one "Choose sources" row */
  function research() {
    var y = $("rsYears"), k = $("rsKinds"); if (!y || !k) return;
    var fy = y.closest("fieldset"), fk = k.closest("fieldset"), box = $("x96Src");
    if (!box) {
      box = D.createElement("details"); box.id = "x96Src"; box.className = "x96-src-pick";
      box.innerHTML = '<summary><span class="x96-sp-t"><strong>Choose sources</strong><small id="x96SrcSum"></small></span><span class="x96-sp-c">Change</span></summary><div class="x96-sp-body"></div>';
      fy.parentNode.insertBefore(box, fy); var b = box.querySelector(".x96-sp-body"); b.appendChild(fy); b.appendChild(fk);
    }
    var yr = y.querySelector('[aria-checked="true"]'), ks = [].map.call(k.querySelectorAll('[aria-pressed="true"]'), function (e) { return e.textContent.trim(); });
    var sum = (yr ? yr.textContent.trim() : "Any time") + ". " + (ks.length ? ks.join(", ") : "No kind chosen yet") + ".";
    var el = $("x96SrcSum"); if (el && el.textContent !== sum) el.textContent = sum;
  }
  /* empty pages show a picture of what they will hold, so there is something to see before the first one */
  var EMPTY = {
    exam: { tag: "Example", html: '<div class="x96-ex-top"><span class="x96-ring"><b>12</b><small>days</small></span><span class="x96-ex-t"><strong>Statistics exam</strong><small>Tuesday, 9 in the morning</small></span></div><div class="x96-days" title="">' + [1, 1, 1, 0, 1, 0, 0].map(function (d, i) { return '<i class="' + (d ? "on" : "") + '">' + "MTWTFSS".charAt(i) + "</i>"; }).join("") + "</div>", cap: "Add an exam and it shows like this, with a little study planned for each day." },
    survey: { tag: "Example", html: '<div class="x96-ex-top"><span class="x96-ex-t"><strong>Study habits survey</strong><small>Open, link shared</small></span><span class="x96-pill-n">34 answers</span></div><div class="x96-bars">' + [62, 88, 45, 30, 72].map(function (h) { return '<i style="height:' + h + '%"></i>'; }).join("") + "</div>", cap: "Share the link, and the answers come in here as they arrive." },
    library: { tag: "Example", html: [0, 1].map(function (i) { return '<div class="x96-paper"><span class="x96-pdf">' + (i ? "PDF" : "Paper") + '</span><span class="x96-lines"><i style="width:' + (i ? 70 : 88) + '%"></i><i style="width:' + (i ? 52 : 64) + '%"></i><i class="s" style="width:40%"></i></span></div>'; }).join(""), cap: "" },
    projects: { tag: "Example", html: '<div class="x96-ex-top"><span class="x96-ex-t"><strong>Chapter 3 methodology</strong><small>Due Friday. 1,240 words. 6 sources.</small></span></div><div class="x96-prog"><i style="width:40%"></i></div><div class="x96-steps"><span class="on">Plan</span><span class="on">Sources</span><span>Draft</span><span>Check</span><span>Hand in</span></div>', cap: "Each project keeps its draft, steps, sources and files together." }
  };
  function emptyCard(k, after) {
    var e = EMPTY[k], f = D.createElement("figure"); f.className = "x96-empty"; f.dataset.x96e = k;
    f.innerHTML = '<div class="x96-ex" aria-hidden="true"><span class="x96-tag">' + e.tag + "</span>" + e.html + "</div>" + (e.cap ? "<figcaption>" + e.cap + "</figcaption>" : "");
    after.parentNode.insertBefore(f, after.nextSibling); return f;
  }
  function empties() {
    var n = D.querySelector("#edView .ed-none"); if (n && !n.nextElementSibling.matches(".x96-empty")) emptyCard("exam", n);
    var v = D.querySelector(".v75-empty"); if (v && !(v.nextElementSibling && v.nextElementSibling.matches(".x96-empty"))) emptyCard("survey", v);
    var l = $("lbPapersEmpty"); if (l && !l.hidden && getComputedStyle(l).display !== "none") { if (!(l.previousElementSibling && l.previousElementSibling.matches(".x96-empty"))) { var g = emptyCard("library", l); l.parentNode.insertBefore(g, l); } }
    else { var old = D.querySelector('.x96-empty[data-x96e="library"]'); if (old) old.remove(); }
    var pf = $("pjNew"), pg = $("pjPage"); if (pf && pg && !pg.querySelector(".x89-card") && !pg.querySelector(".x96-empty")) emptyCard("projects", pf);
  }
  /* notes about privacy, where your work is kept, what something costs or deleting stay for everyone, not only at Beginner */
  var KEEP_RE = /\bkept\b|\bkeep\b|stays here|privacy|delete|nothing is sent|\bfree\b|\bcost|\bpoints?\b|refund|guarantee|not shared|no account/i;
  function keepNotes() {
    D.querySelectorAll(".v75-note, .cw75-hint, .s70-sub, #sc63L, .az80-hint, .ask-note, .b75-lead, .b75-hint, .ed-lead, .x88-lead").forEach(function (e) {
      if (e.classList.contains("x96-keepnote") || e.dataset.x96k) return; e.dataset.x96k = "1";
      if (KEEP_RE.test(e.textContent)) e.classList.add("x96-keepnote");
    });
  }
  /* 11.1: the page's own changes wake tick, but tick's changes don't wake it again (it used to run on every frame, all the time) */
  var MO = null;
  function tick() { pend = false; try { tick0(); } finally { if (MO) MO.takeRecords(); } }
  function tick0() { way(); var tw = D.querySelector(".tabbar-wrap"), tr = tw && tw.getBoundingClientRect(); D.documentElement.classList.toggle("x96-notab", !tw || !!((getComputedStyle(tw).visibility === "hidden" || getComputedStyle(tw).display === "none" || tr.top >= innerHeight - 2 || getComputedStyle(tw).opacity === "0"))); var ai = $("screen-ai"); D.documentElement.classList.toggle("x96-ramz", !!(ai && ai.classList.contains("active"))); home(); sheets(); full(); backs(); general(); tools(); charts(); menu(); yourTools(); words(); research(); empties(); keepNotes(); a11y(); }
  // things a screen reader or keyboard needs: no hidden buttons, named file pickers, scrollable text reachable by keyboard
  function a11y() {
    D.querySelectorAll('[aria-hidden="true"][role="button"],[aria-hidden="true"][tabindex="0"]').forEach(function (e) { e.removeAttribute("aria-hidden"); });
    D.querySelectorAll('input[type=file]:not([aria-label])').forEach(function (e) { var a = (e.accept || "").toLowerCase(); e.setAttribute("aria-label", /xls|csv/.test(a) ? "Choose a data file" : /doc|word/.test(a) ? "Choose a Word file" : /pdf/.test(a) ? "Choose a PDF" : /image/.test(a) ? "Choose a picture" : "Choose a file"); });
    D.querySelectorAll('.modal-body:not([tabindex])').forEach(function (e) { if (e.scrollHeight > e.clientHeight + 4 && !e.querySelector("a,button,input,select,textarea,[tabindex]")) { e.tabIndex = 0; if (!e.getAttribute("role")) { e.setAttribute("role", "region"); e.setAttribute("aria-label", "Details"); } } });
  }
  function soon() { if (!pend) { pend = true; (window.requestAnimationFrame || setTimeout)(tick, 40); } }
  /* rings only for the keyboard: a tap, click or pen hides them; the Tab key brings them back */
  D.documentElement.classList.add("x96-pointer");
  D.addEventListener("pointerdown", function () { D.documentElement.classList.add("x96-pointer"); }, true);
  D.addEventListener("keydown", function (e) { if (e.key === "Tab" || e.key === "ArrowDown" || e.key === "ArrowUp") D.documentElement.classList.remove("x96-pointer"); }, true);
  /* Search finds every feature: the ones only the Tools page or Look and feel reached are added to the app's own list */
  function toolRow(name) { return function () { try { switchTab("tools"); } catch (e) {} setTimeout(function () { var r = [].slice.call(D.querySelectorAll("#screen-tools .home-row, #screen-tools .x96-tl")).filter(function (b) { var t = b.querySelector("b, strong, .hr-title"); return (t ? t.textContent : b.textContent).trim() === name; })[0]; if (r) r.click(); }, 120); }; }
  function findAll() {
    if (typeof SEARCH_ACTIONS === "undefined" || SEARCH_ACTIONS.x96) return; SEARCH_ACTIONS.x96 = 1;
    var have = {}; SEARCH_ACTIONS.forEach(function (a) { have[a[0]] = 1; });
    [["Research Book", "Tools", "research book guide handout how to write research chapters parts manual", toolRow("Research Book")],
     ["Natural writing", "Ramz", "natural writing humanize humanise human sound rewrite ai checker detector", toolRow("Natural writing")],
     ["Projects", "Study", "projects project folders folder keep work together", toolRow("Projects")],
     ["Research words", "Tools", "research words glossary terms meanings definitions vocabulary", toolRow("Research words")],
     ["Look and feel", "Appearance", "look feel theme colours colors background letters text size dark light movement help on screens explanations guide beginner experience confident", function () { try { openLookAndFeel(); } catch (e) {} }],
     ["Language", "Appearance", "language languages translate english spanish espanol french francais portuguese portugues arabic chinese hindi", function () { try { openLookAndFeel(); } catch (e) {} setTimeout(function () { var f = $("x95Lang"); if (f) f.scrollIntoView({ block: "center" }); }, 300); }],
     ["Your payments", "Account", "payments payment receipts history paid paystack", function () { try { openPayments(); } catch (e) {} }],
     ["What's new", "Help", "what's new whats new news changes version update", function () { var w = $("whatsNewBackdrop"); if (w) w.style.display = "flex"; }],
     ["Flashcards", "Study", "flashcards flash cards exam mode review quizzes", function () { try { openQuizzes(); } catch (e) {} }]
    ].forEach(function (a) { if (!have[a[0]]) SEARCH_ACTIONS.push(a); });
  }
  /* the side list holds every page: Natural writing, Projects, Research words and the Research Book were only on the Tools page */
  function menuAll() {
    if (typeof D70_GROUPS === "undefined" || D70_GROUPS.x96) return; D70_GROUPS.x96 = 1;
    var g = {}; D70_GROUPS.forEach(function (x) { g[x[0]] = x[1]; });
    function has(list, label) { return list.some(function (r) { return r[1] === label; }); }
    function after(list, label, row) { if (!list || has(list, row[1])) return; var i = -1; list.forEach(function (r, k) { if (r[1] === label) i = k; }); list.splice(i < 0 ? list.length : i + 1, 0, row); }
    after(g.Make, "Write", ["clearer", "Natural writing", toolRow("Natural writing"), "natural"]);
    if (g.Study && !has(g.Study, "Projects")) g.Study.splice(1, 0, ["board", "Projects", toolRow("Projects"), "projects"]);
    after(g.Study, "Results and discussion", ["book", "Research words", function () { try { openWords(""); } catch (e) {} }, ""]);
    after(g.Study, "Research words", ["paper", "Research Book", toolRow("Research Book"), "handout"]);
    after(g.You, "Your account", ["theme", "Look and feel", function () { try { openLookAndFeel(); } catch (e) {} }, ""]);
    var dr = $("drawer70"); if (dr && !dr.classList.contains("in")) dr.remove();
  }
  /* a short guide for every feature, in plain words, each ending with a button to try it */
  function guidesAll() {
    if (typeof GUIDES === "undefined" || GUIDES.x96) return; GUIDES.x96 = 1;
    var have = {}; GUIDES.forEach(function (g) { have[g.id] = g; });
    var a = have.around; if (a) { a.line = "The side list, Back and Search"; a.steps = ["On a laptop or tablet, the list down the left side holds the main pages, the tools you use most and All tools. On a phone, the button at the top left opens the same list.", "Home: what you are working on, and your tools.", "Tools: everything you do yourself, in groups.", "Ramz: your helper for study and research.", "New starts something. Search finds any tool, file or setting."]; }
    // 11.2: the bottom bar is gone, so no guide sends anyone to it
    GUIDES.forEach(function (g) { if (Array.isArray(g.steps)) g.steps = g.steps.map(function (x) { return x === "Tap Ramz in the bar, or use the Ask box on Home." ? "Open Ramz from the list at the top left, or use the Ask box on Home." : x; }); });
    var add = [
      { id: "look", group: "Start here", icon: "map", tint: "hi-files", title: "Look and feel, and your language", line: "Colours, background, letters and language", steps: ["Open Look and feel from Your account, or search for it.", "Pick a look and a background. Set Movement to Calm if movement bothers you. Easier reading, in Your account, spaces out the lines and words.", "Choose your language: English, Español, Français, Português, العربية, 中文 or हिन्दी. The app changes at once and remembers it."], try: ["Open Look and feel", function () { try { openLookAndFeel(); } catch (e) {} }] },
      { id: "projects", group: "Plan and focus", icon: "plan", tint: "hi-music", title: "Projects", line: "Keep each piece of work together", steps: ["Start a project and give it a name and a due date.", "Each project keeps its draft, steps, sources and files together.", "Tick the steps as you go: Plan, Sources, Draft, Check, Hand in."], try: ["Open Projects", toolRow("Projects")] },
      { id: "path", group: "Research, step by step", icon: "research", tint: "hi-cite", title: "Research path", line: "From your topic to your defence, step by step", steps: ["Say what your study will collect: numbers, people’s own words, or both.", "Each step shows what it needs and whether it is done.", "Steps marked Recommended or Optional can wait. Your progress shows at the top, so you can stop and come back."], try: ["Open Research path", function () { try { rpOpen(); } catch (e) {} }] },
      { id: "sample", group: "Research, step by step", icon: "research", tint: "hi-cite", title: "Sample size", line: "How many people to ask", steps: ["Choose the kind of study you are doing.", "Fill in the figures. Each box says what it means and gives a usual value.", "You get the number to ask, the formula and the steps, ready for chapter three."], try: ["Open Sample size", function () { try { ssOpen(); } catch (e) {} }] },
      { id: "surveys", group: "Research, step by step", icon: "research", tint: "hi-cite", title: "Survey links", line: "A questionnaire people answer by link", steps: ["Make a survey from your proposal’s questionnaire, or write your own questions.", "Share the link. People answer with no account, even without internet.", "The answers come straight into Results and discussion.", "Surveys and their answers stay in your account until you delete them."], try: ["Open Survey links", function () { try { v75Open(); } catch (e) {} }] },
      { id: "interviews", group: "Research, step by step", icon: "research", tint: "hi-cite", title: "Interviews", line: "Write each interview down, then find the themes", steps: ["Keep your interview guide: its title and questions, one to a line.", "Write each interview down as it happens, question by question.", "Everything stays on this device until you ask for the themes."], try: ["Open Interviews", function () { try { ivOpen(); } catch (e) {} }] },
      { id: "analyse", group: "Research, step by step", icon: "research", tint: "hi-cite", title: "Analyse my data", line: "The right test, worked out and written up", steps: ["Choose your spreadsheet: one row for each person, one column for each question.", "Say what you want to find out. The right test is chosen with you.", "You get the result written up in APA style, with charts and the answers left empty counted. It is free."], try: ["Open Analyse my data", function () { try { azOpen(); } catch (e) {} }] },
      { id: "words", group: "Research, step by step", icon: "library", tint: "hi-files", title: "Research words", line: "What research words mean, with examples", steps: ["Type a word in the box, or scroll the list.", "Each word has a plain meaning and an example."], try: ["Open Research words", toolRow("Research words")] },
      { id: "handout", group: "Research, step by step", icon: "library", tint: "hi-files", title: "Research Book", line: "A practical guide, from first idea to finished study", steps: ["See what is inside: 22 Parts, templates, practice data with answers and a glossary.", "It costs GH₵98.90 once, by card or mobile money, and it is yours to keep."], try: ["Open Research Book", toolRow("Research Book")] },
      { id: "cites", group: "Write and present", icon: "cite", tint: "hi-cite", title: "Check my citations", line: "Each reference and each cited sentence checked", steps: ["Paste your writing with its reference list.", "Ramz finds each paper, checks its details and checks each cited sentence against it.", "It uses 3 points."], try: ["Open Check my citations", function () { try { ccOpen(); } catch (e) {} }] },
      { id: "correct", group: "Write and present", icon: "word", tint: "hi-word", title: "Correct my work", line: "Your Word file, corrected and marked", steps: ["Choose your Word file and say what it is.", "Choose how the changes come back: marked for you to accept, or already made.", "Choose what to correct: spelling, grammar, punctuation and more."], try: ["Open Correct my work", function () { var f = (typeof SEARCH_ACTIONS !== "undefined") && SEARCH_ACTIONS.filter(function (x) { return x[0] === "Correct my work"; })[0]; if (f) f[3](); }] },
      { id: "proof", group: "Write and present", icon: "word", tint: "hi-word", title: "Proofread, rewrite and translate", line: "Quick checks as you type, free", steps: ["Paste your writing.", "Quick checks run on this device as you type, for free.", "Rewrite or Translate it, or ask Ramz to check it deeper for 1 point."], try: ["Open Proofread", function () { try { proofOpen({}); } catch (e) {} }] },
      { id: "natural", group: "Write and present", icon: "word", tint: "hi-word", title: "Natural writing", line: "Make your writing read naturally", steps: ["Paste your writing and choose Check my writing.", "Ramz keeps your facts, figures, names and citations as they are.", "This is editing help, not a guarantee: no tool can promise what a checker will say, and your school’s rules still apply."], try: ["Open Natural writing", toolRow("Natural writing")] }
    ];
    add.forEach(function (g) { if (!have[g.id]) GUIDES.push(g); });
  }
  function start() { findAll(); menuAll(); guidesAll(); tick(); D.addEventListener("focusin", soon); D.addEventListener("focusout", function () { setTimeout(soon, 60); }); addEventListener("resize", soon); try { MO = new MutationObserver(soon); MO.observe(D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["open", "style", "class"] }); } catch (e) {} }
  if (D.body) start(); else D.addEventListener("DOMContentLoaded", start);
  window.x96 = { tick: tick };
})();
