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
    s.classList.add("x96-desk");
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
    D.querySelectorAll(".screen.mini .mini-x:not([data-x96b])").forEach(function (b) {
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
  function tools() {
    D.querySelectorAll("#screen-tools h2").forEach(function (h) {
      if (h.dataset.x96) return; h.dataset.x96 = "1";
      for (var i = 0; i < GROUP.length; i++) if (GROUP[i][0].test(h.textContent)) {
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
  var pend = false;
  function way() {
    var a = D.querySelector('.screen.active'), w = a && getComputedStyle(a).getPropertyValue('--way').trim();
    D.documentElement.classList.toggle('x96-way', !!w); if (w) D.documentElement.style.setProperty('--x96-way', w);
  }
  function tick() { pend = false; way(); var tw = D.querySelector(".tabbar-wrap"), tr = tw && tw.getBoundingClientRect(); D.documentElement.classList.toggle("x96-notab", !!(tw && (getComputedStyle(tw).visibility === "hidden" || getComputedStyle(tw).display === "none" || tr.top >= innerHeight - 2 || getComputedStyle(tw).opacity === "0"))); var ai = $("screen-ai"); D.documentElement.classList.toggle("x96-ramz", !!(ai && ai.classList.contains("active"))); home(); sheets(); full(); backs(); general(); tools(); charts(); }
  function soon() { if (!pend) { pend = true; (window.requestAnimationFrame || setTimeout)(tick, 40); } }
  function start() { tick(); D.addEventListener("focusin", soon); D.addEventListener("focusout", function () { setTimeout(soon, 60); }); addEventListener("resize", soon); try { new MutationObserver(soon).observe(D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["open", "style", "class"] }); } catch (e) {} }
  if (D.body) start(); else D.addEventListener("DOMContentLoaded", start);
  window.x96 = { tick: tick };
})();
