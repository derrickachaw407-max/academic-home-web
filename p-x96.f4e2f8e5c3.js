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
  var ROW_KEY = { convert: "convert", pdftools: "pdf", scan: "scan", files: "files", write: "word", slidesapp: "slides", meet: "meet", path: "path", survey: "survey", sample: "sample", analyse: "analyse", interviews: "interviews", quiz: "quiz", library: "library", exam: "exam", focus: "focus", results: "results", footnotes: "footnotes", tidy: "tidy", grammar: "grammar" };
  function tools() {
    /* each row reads like a row of Your tools: a coloured tile, the name, two lines on what it does, and an Open button */
    D.querySelectorAll("#screen-tools .home-row:not(.x96-tl)").forEach(function (r) {
      r.classList.add("x96-tl");
      var m = /\btool-([a-z]+)/.exec(r.className), k = m && ROW_KEY[m[1]], sm = r.querySelector(".hr-txt small");
      if (k && TOOL_WORDS[k] && sm) sm.textContent = TOOL_WORDS[k];
      var o = D.createElement("span"); o.className = "x96-open x96-tlo"; o.setAttribute("aria-hidden", "true"); o.textContent = "Open"; r.appendChild(o);
    });
    D.querySelectorAll("#screen-tools .home-group:not(.x96-tg)").forEach(function (g) {
      g.classList.add("x96-tg"); var h = g.querySelector("h2"); if (h) { var c = D.createElement("span"); c.className = "x96-tgn"; h.appendChild(c); }
    });
    D.querySelectorAll("#screen-tools .x96-tgn").forEach(function (c) {
      var n = c.closest(".home-group").querySelectorAll(".home-row").length, t = n + (n === 1 ? " tool" : " tools"); if (c.textContent !== t) c.textContent = t; });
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
  /* the menu drops down from its button: groups open and close, and a box at the top finds any item */
  var CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var SHUT_KEY = "ah96_menu_shut";
  function menu() {
    var dr = $("drawer70"); if (!dr) return;
    var btn = $("menuBtn");
    if (btn) { var r = btn.getBoundingClientRect(); D.documentElement.style.setProperty("--x96-menu-top", Math.round(r.bottom + 8) + "px"); D.documentElement.style.setProperty("--x96-menu-left", Math.max(8, Math.round(r.left)) + "px"); }
    var sc = dr.querySelector(".d70-scroll"); if (!sc || sc.querySelector(".x96-mfind")) return;
    var shut = {}; try { shut = JSON.parse(localStorage.getItem(SHUT_KEY) || "{}"); } catch (e) {}
    var f = D.createElement("label"); f.className = "x96-mfind";
    f.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input type="search" placeholder="Find in the menu" aria-label="Find in the menu" autocomplete="off">';
    sc.insertBefore(f, sc.firstChild);
    var none = D.createElement("p"); none.className = "x96-mnone"; none.hidden = true; none.textContent = "Nothing in the menu matches. Search looks through everything."; sc.appendChild(none);
    sc.querySelectorAll(".d70-group").forEach(function (g) {
      var h = g.querySelector(".d70-h"); if (!h) return;
      var name = h.textContent.trim(), rows = g.querySelectorAll(".d70-row");
      var b = D.createElement("button"); b.type = "button"; b.className = "x96-gh";
      b.innerHTML = '<span></span><small></small>' + CHEV; b.firstChild.textContent = name; b.children[1].textContent = rows.length;
      var first = !g.previousElementSibling || g.previousElementSibling.classList.contains("x96-mfind");
      var open = g.querySelector(".d70-row.on") ? true : (shut[name] === undefined ? first : !shut[name]);
      g.classList.toggle("x96-shut", !open); b.setAttribute("aria-expanded", String(open));
      b.addEventListener("click", function () { var now = g.classList.toggle("x96-shut"); b.setAttribute("aria-expanded", String(!now)); shut[name] = now; try { localStorage.setItem(SHUT_KEY, JSON.stringify(shut)); } catch (e) {} });
      g.insertBefore(b, g.firstChild);
    });
    var inp = f.querySelector("input");
    inp.addEventListener("input", function () {
      var q = inp.value.trim().toLowerCase(), any = false;
      sc.querySelectorAll(".d70-group").forEach(function (g) {
        var hit = 0; g.querySelectorAll(".d70-row").forEach(function (rw) { var ok = !q || rw.textContent.toLowerCase().indexOf(q) >= 0; rw.classList.toggle("x96-hide", !ok); if (ok) hit++; });
        g.hidden = !!q && !hit; if (q && hit) g.classList.remove("x96-shut"); any = any || hit > 0;
      });
      none.hidden = !q || any;
    });
  }
  /* Your tools on Home: the tools you use most, three to a page; swipe for the next page, Show more for all of them */
  var TOOL_WORDS = {
    ramz: "Chat, explain, write and make slides, with real sources.", autowrite: "A research paper from real papers, written step by step.",
    path: "Your study from topic to defence, one step at a time.", survey: "Put a questionnaire online and collect the answers.",
    interviews: "Plan your questions and turn the answers into themes.", sample: "How many people your study needs, with the working.",
    analyse: "The right test for your spreadsheet, written up in APA.", results: "Your answers as chapter four's tables and text.",
    quiz: "A quiz from your notes, with your scores kept.", footnotes: "Citations with no reference, and references never cited.",
    tidy: "Fixes to grammar, flow and referencing, for you to accept.", grammar: "Spelling, punctuation and small slips, marked clearly.",
    library: "Papers and PDFs you keep, ready for your research.", convert: "Word, PDF, pictures and slides, from one to another.",
    pdf: "Merge, split, sign, number and arrange PDF pages.", scan: "Paper into a clean, straight PDF.", word: "Essays, reports and letters from a template, saved as Word.",
    slides: "Decks from a design, or from a topic with Ramz.", meet: "Notes and the actions agreed, from a meeting.",
    askfile: "Everything you can do with a file you have.", exam: "Your exams, and a little study planned each day.", focus: "Time your study, with calm sounds.",
    files: "Everything you have made, in one place."
  };
  var FIRST = ["ramz", "autowrite", "convert", "pdf", "word", "slides", "quiz", "analyse", "scan", "path", "survey", "sample", "library", "exam", "results", "footnotes", "tidy", "grammar", "interviews", "focus", "askfile", "meet", "files"];
  var USE_KEY = "ah96_tools_used";
  function used() { try { return JSON.parse(localStorage.getItem(USE_KEY) || "{}"); } catch (e) { return {}; } }
  function count(k) { var u = used(); u[k] = (u[k] || 0) + 1; try { localStorage.setItem(USE_KEY, JSON.stringify(u)); } catch (e) {} }
  function toolList() {
    var G; try { G = D70_GROUPS; } catch (e) { return []; } if (!G) return [];
    var all = {}; G.forEach(function (g) { (g[1] || []).forEach(function (t) { if (TOOL_WORDS[t[0]] && typeof t[2] === "function") all[t[0]] = { key: t[0], name: t[1], go: t[2] }; }); });
    if (all.files) all.files.name = "Your files";
    var u = used();
    return Object.keys(all).map(function (k) { return all[k]; }).sort(function (a, b) {
      return (u[b.key] || 0) - (u[a.key] || 0) || FIRST.indexOf(a.key) - FIRST.indexOf(b.key); });
  }
  function iconFor(key) {
    var dr = $("drawer70"); if (!dr) { try { _d70Build(); } catch (e) {} dr = $("drawer70"); }
    var ic = dr && dr.querySelector('.d70-row[onclick*="\'' + key + '\'"] .d70-ic');
    return ic ? ic.innerHTML : "";
  }
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  function yourTools() {
    var s = $("screen-home"); if (!s || !s.classList.contains("active")) return;
    var box = $("x96Tools"), list = toolList(); if (!list.length) return;
    var anchor = $("x90HoCard"); if (!anchor || anchor.parentNode !== s) anchor = $("x89Home");
    if (box && anchor && anchor.parentNode === s && anchor.nextElementSibling !== box) anchor.after(box);
    var sig = list.map(function (t) { return t.key; }).join(",");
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
          return '<div class="x96-trow" role="listitem"><span class="x96-tic" aria-hidden="true">' + iconFor(t.key) + '</span><span class="x96-tt"><strong>' + esc(t.name) + "</strong><small>" + esc(TOOL_WORDS[t.key]) +
            '</small></span><button type="button" class="x96-open" data-x96tool="' + t.key + '" aria-label="Open ' + esc(t.name) + '">Open</button></div>';
        }).join("") + "</div>";
      }).join("") + '</div><button type="button" class="x96-more" aria-expanded="false">Show more</button>';
  }
  try { var _go = window.d70Go; if (typeof _go === "function" && !_go.x96) { window.d70Go = function (g, k) { count(k); return _go.apply(this, arguments); }; window.d70Go.x96 = true; } } catch (e) {}
  /* words: plain, without long dashes, and right for a phone */
  var SAY = [[/\s+—\s+no waiting for a new one\./, ", with no wait for a new one."], [/Saved on this computer only\./, "Saved on this device only."], [/kept on this computer/i, "kept on this device"]];
  function words() {
    D.querySelectorAll(".x96-full, .screen.active").forEach(function (root) {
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
  function tick() { pend = false; way(); var tw = D.querySelector(".tabbar-wrap"), tr = tw && tw.getBoundingClientRect(); D.documentElement.classList.toggle("x96-notab", !!(tw && (getComputedStyle(tw).visibility === "hidden" || getComputedStyle(tw).display === "none" || tr.top >= innerHeight - 2 || getComputedStyle(tw).opacity === "0"))); var ai = $("screen-ai"); D.documentElement.classList.toggle("x96-ramz", !!(ai && ai.classList.contains("active"))); home(); sheets(); full(); backs(); general(); tools(); charts(); menu(); yourTools(); words(); research(); empties(); }
  function soon() { if (!pend) { pend = true; (window.requestAnimationFrame || setTimeout)(tick, 40); } }
  function start() { tick(); D.addEventListener("focusin", soon); D.addEventListener("focusout", function () { setTimeout(soon, 60); }); addEventListener("resize", soon); try { new MutationObserver(soon).observe(D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["open", "style", "class"] }); } catch (e) {} }
  if (D.body) start(); else D.addEventListener("DOMContentLoaded", start);
  window.x96 = { tick: tick };
})();
