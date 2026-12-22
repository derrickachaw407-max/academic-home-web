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
    b.querySelectorAll(".x92-cite").forEach(function (c) {
      if (c.parentNode.classList && c.parentNode.classList.contains("x96-nb")) return;
      var prev = c.previousSibling; if (!prev || prev.nodeType !== 3 || !/\($/.test(prev.nodeValue)) return;
      prev.nodeValue = prev.nodeValue.slice(0, -1);
      var sp = D.createElement("span"); sp.className = "x96-nb"; c.before(sp); sp.appendChild(D.createTextNode("(")); sp.appendChild(c);
      var nx = sp.nextSibling; if (nx && nx.nodeType === 3 && /^\)/.test(nx.nodeValue)) { nx.nodeValue = nx.nodeValue.slice(1); sp.appendChild(D.createTextNode(")")); }
    });
  }
  /* a panel that holds a whole page fills the phone screen, with the same back arrow as every page */
  var BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
  function full() {
    if (innerWidth >= 700) { D.querySelectorAll('.x96-full').forEach(function (sh) { sh.classList.remove('x96-full'); }); return; }
    D.querySelectorAll("dialog.x88-sheet[open], .modal-backdrop .modal-sheet").forEach(function (sh) {
      if (!sh.getClientRects().length || sh.classList.contains("x96-full")) return;
      if (sh.scrollHeight < innerHeight * 0.45) return; // a short question stays a small card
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
  var pend = false;
  function tick() { pend = false; var ai = $("screen-ai"); D.documentElement.classList.toggle("x96-ramz", !!(ai && ai.classList.contains("active"))); home(); sheets(); full(); backs(); general(); }
  function soon() { if (!pend) { pend = true; (window.requestAnimationFrame || setTimeout)(tick, 40); } }
  function start() { tick(); try { new MutationObserver(soon).observe(D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["open", "style", "class"] }); } catch (e) {} }
  if (D.body) start(); else D.addEventListener("DOMContentLoaded", start);
  window.x96 = { tick: tick };
})();
