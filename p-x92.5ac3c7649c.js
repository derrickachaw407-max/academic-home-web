/* Academic-Home 9.2 (the owner, 21 Dec 2026): "Make everything look like what they are said to be, no weird comments.
   Just show it." "Upgrade the entire app thoroughly." With 16 pictures of good and bad screen design.

   1. Help on screens (guide level): Beginner shows the explaining lines; Some experience (the default) and Confident
      don't. Confident also hides the suggestions on Home.
   2. Ready-made looks (Obsidian Gold, Paper, Midnight), and light or dark can follow the phone.
   3. This week on Home: what's due in the next 7 days across every project, and exams.
   4. Ramz's answers: each cited paper opens as a source card (open it, keep it in a project, copy it), and each answer
      can be rated Helpful or Not helpful (sent to the server, so the owner can see what to fix).
   5. Sources beside the draft in Write: beside the page on a wide screen, sliding up from the bottom on a phone.
   6. The design pictures: links that look like links, Read more on long text, labels in words, steps with a
      percentage, buttons that name what they do, format hints in fields, placeholder shapes while loading.
   Readable source; it wraps the app's own global functions and never edits the built files. */
(function () {
  "use strict";
  if (window.__x92) return; window.__x92 = true;
  var D = document, H = D.documentElement;
  function $(id) { return D.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; }
  function toast(m) { try { if (typeof showToast === "function") showToast(m); } catch (e) {} }
  var GO = '<svg class="hr-go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  var X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  var UP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v11H4V10zM7 10l4-8a3 3 0 0 1 3 3v4h5.5a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.1 21H7"/></svg>';
  var DOWN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 14V3h3v11zM17 14l-4 8a3 3 0 0 1-3-3v-4H4.5a2 2 0 0 1-2-2.3l1.4-8A2 2 0 0 1 5.9 3H17"/></svg>';

  /* A sheet that slides up (a native dialog: focus stays inside, Escape closes it). */
  function sheet(id, title, bodyHtml) {
    var d = $(id);
    if (!d) {
      d = D.createElement("dialog"); d.id = id; d.className = "x88-sheet x92-sheet"; d.setAttribute("aria-labelledby", id + "T");
      d.innerHTML = '<div class="x88-sheet-in"><div class="x88-sheet-head"><h2 class="x88-sheet-title" id="' + id + 'T"></h2><button type="button" class="x88-close" aria-label="Close">' + X + '</button></div><div class="x88-sheet-body"></div></div>';
      D.body.appendChild(d);
      d.querySelector(".x88-close").addEventListener("click", function () { d.close(); });
      d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
    }
    d.querySelector(".x88-sheet-title").textContent = title;
    if (bodyHtml != null) d.querySelector(".x88-sheet-body").innerHTML = bodyHtml;
    try { if (!d.open) d.showModal(); } catch (e) { d.setAttribute("open", ""); }
    return d;
  }

  /* ================================================================ 1. Help on screens */
  var GUIDE = [["new", "Beginner", "Short explanations under titles and on each step"], ["some", "Some experience", "Titles and buttons only"], ["sure", "Confident", "Also no suggestions on Home"]];
  function guide() { var g = ls("ah92_guide"); return g === "new" || g === "sure" ? g : "some"; }
  function guideApply() { H.setAttribute("data-guide", guide()); }
  function guideSet(g) { ls("ah92_guide", g); guideApply(); paintLook(); toast(g === "new" ? "Explanations are back on the screens" : g === "sure" ? "Screens show titles and buttons only, with no suggestions" : "Screens show titles and buttons only"); }
  guideApply();

  /* ================================================================ 2. Looks */
  var PRESETS = [
    ["obsidian", "Obsidian Gold", "dark", { accent: "gold", font: "modern" }, ["#17141f", "#f4b740"]],
    ["paper", "Paper", "light", { accent: "clay", font: "classic" }, ["#f6efe2", "#b4561e"]],
    ["cover", "Handout Navy", "dark", { accent: "gold", font: "modern" }, ["#141b2b", "#d4ae5a"]],
    ["emerald", "Emerald", "dark", { accent: "gold", font: "modern" }, ["#0b1b16", "#d9b25c"]]
  ];
  function look() { try { return JSON.parse(ls("ah88_look") || "{}") || {}; } catch (e) { return {}; } }
  function themeNow() { return H.getAttribute("data-theme") === "light" ? "light" : "dark"; }
  function presetApply() { var p = ls("ah92_preset"); if (p === "midnight") { p = "cover"; ls("ah92_preset", p); } if (p === "paper" || p === "cover" || p === "emerald") H.setAttribute("data-preset", p); else H.removeAttribute("data-preset"); }
  function presetOn(p) {
    var l = look(), ok = themeNow() === p[2];
    Object.keys(p[3]).forEach(function (k) { if ((l[k] || (k === "accent" ? "gold" : "modern")) !== p[3][k]) ok = false; });
    var cur = ls("ah92_preset") || "obsidian";
    return ok && cur === p[0];
  }
  function presetSet(id) {
    var p = PRESETS.filter(function (x) { return x[0] === id; })[0]; if (!p) return;
    var l = look(); Object.keys(p[3]).forEach(function (k) { l[k] = p[3][k]; });
    ls("ah88_look", JSON.stringify(l)); ls("ah92_preset", id === "obsidian" ? null : id); ls("ah92_auto", null);
    Object.keys(l).forEach(function (k) { if (l[k] === ({ accent: "gold", font: "modern", density: "standard", corners: "round", motion: "on" })[k]) H.removeAttribute("data-" + k); else H.setAttribute("data-" + k, l[k]); });
    themeTo(p[2]); presetApply(); paintLook();
  }
  presetApply();

  /* Light or dark that follows the phone */
  var MQ = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null, themeBusy = false;
  function themeTo(t) {
    if (themeNow() === t) return;
    themeBusy = true;
    try { if (typeof setThemePick === "function") setThemePick(t); else if (typeof toggleTheme === "function") toggleTheme(); } catch (e) {}
    themeBusy = false;
  }
  function autoOn() { return ls("ah92_auto") === "1"; }
  function followPhone() { if (autoOn() && MQ) themeTo(MQ.matches ? "dark" : "light"); }
  if (MQ) { try { MQ.addEventListener("change", followPhone); } catch (e) { try { MQ.addListener(followPhone); } catch (er) {} } }
  function wrapTheme() {
    var t = window.toggleTheme;
    if (typeof t !== "function" || t.x92) return;
    var w = function () { if (!themeBusy) ls("ah92_auto", null); var r = t.apply(this, arguments); setTimeout(paintLook, 30); return r; };
    w.x92 = true; window.toggleTheme = w;
  }

  /* The Look and feel sheet: ready-made looks first, then light, dark or the phone's, then help on screens.
     The single choices (colour, letters, spacing, corners, movement) fold under "More choices". */
  function paintLook() {
    var d = $("x88Look"); if (!d) return;
    d.querySelectorAll("[data-x92-preset]").forEach(function (b) { var p = PRESETS.filter(function (x) { return x[0] === b.dataset.x92Preset; })[0]; b.setAttribute("aria-checked", presetOn(p) ? "true" : "false"); });
    d.querySelectorAll("[data-x92-guide]").forEach(function (b) { b.setAttribute("aria-checked", b.dataset.x92Guide === guide() ? "true" : "false"); });
    var a = d.querySelector('[data-x92-theme="auto"]');
    if (a) {
      a.setAttribute("aria-checked", autoOn() ? "true" : "false");
      d.querySelectorAll("[data-theme-pick]").forEach(function (b) { if (autoOn()) b.setAttribute("aria-checked", "false"); });
    }
  }
  function lookExtras(d) {
    var body = d.querySelector(".x88-sheet-body"); if (!body || body.querySelector("#x92Presets")) return paintLook();
    var h = '<fieldset class="x88-set" id="x92Presets"><legend>Ready-made looks</legend><div class="x92-presets" role="radiogroup" aria-label="Ready-made looks">' +
      PRESETS.map(function (p) { return '<button type="button" role="radio" class="x92-preset" data-x92-preset="' + p[0] + '"><span class="x92-sw" style="background:' + p[4][0] + '"><i style="background:' + p[4][1] + '"></i></span><span>' + p[1] + "</span></button>"; }).join("") + "</div></fieldset>";
    body.insertAdjacentHTML("afterbegin", h);
    // light / dark / same as the phone
    var seg = body.querySelector("[data-theme-pick]"); seg = seg && seg.parentElement;
    if (seg && !seg.querySelector('[data-x92-theme="auto"]')) {
      seg.insertAdjacentHTML("beforeend", '<button type="button" role="radio" data-x92-theme="auto">Same as phone</button>');
      var lg = seg.closest("fieldset") && seg.closest("fieldset").querySelector("legend"); if (lg) lg.textContent = "Light or dark";
    }
    // help on screens
    var g = '<fieldset class="x88-set" id="x92Guide"><legend>Help on screens</legend><div class="x92-guide" role="radiogroup" aria-label="Help on screens">' +
      GUIDE.map(function (x) { return '<button type="button" role="radio" class="x92-gopt" data-x92-guide="' + x[0] + '"><strong>' + x[1] + "</strong><small>" + x[2] + "</small></button>"; }).join("") + "</div></fieldset>";
    var light = seg && seg.closest("fieldset");
    (light || body.querySelector("#x92Presets")).insertAdjacentHTML("afterend", g);
    // the rest folds away
    var rest = Array.prototype.filter.call(body.querySelectorAll(":scope > fieldset.x88-set"), function (f) { return f.querySelector("[data-look]"); });
    if (rest.length) {
      var det = D.createElement("details"); det.className = "x92-more"; det.innerHTML = '<summary><span class="x92-more-t">More choices</span><span class="x92-more-n">Colour, letters, spacing, corners, movement</span></summary>';
      rest[0].parentNode.insertBefore(det, rest[0]); rest.forEach(function (f) { det.appendChild(f); });
      var pv = body.querySelector(".x88-preview"); if (pv) det.appendChild(pv);
    }
    if (!d.dataset.x92) {
      d.dataset.x92 = "1";
      d.addEventListener("click", function (e) {
        var b = e.target.closest("[data-x92-preset]"); if (b) return presetSet(b.dataset.x92Preset);
        b = e.target.closest("[data-x92-guide]"); if (b) return guideSet(b.dataset.x92Guide);
        b = e.target.closest('[data-x92-theme="auto"]');
        if (b) { ls("ah92_auto", "1"); followPhone(); return setTimeout(paintLook, 40); }
        b = e.target.closest("[data-theme-pick]"); if (b) { ls("ah92_auto", null); return setTimeout(paintLook, 60); }
        if (e.target.closest("[data-look]")) setTimeout(paintLook, 30);
        if (e.target.closest("#x88LookReset")) { ls("ah92_preset", null); presetApply(); setTimeout(paintLook, 30); }
      }, true);
    }
    paintLook();
  }
  function wrapLook() {
    var o = window.openLookAndFeel; if (typeof o !== "function" || o.x92) return;
    var w = function () { var r = o.apply(this, arguments); var d = $("x88Look"); if (d) lookExtras(d); return r; };
    w.x92 = true; window.openLookAndFeel = w;
    var item = $("x88LookItem");
    if (item && !item.dataset.x92) { item.dataset.x92 = "1"; item.addEventListener("click", function () { setTimeout(function () { var d = $("x88Look"); if (d) lookExtras(d); }, 0); }); }
    if (item && !$("x92HelpItem")) {
      item.insertAdjacentHTML("afterend", '<button type="button" class="profile-menu-item" id="x92HelpItem">Help on screens</button>');
      $("x92HelpItem").addEventListener("click", function () { window.openLookAndFeel(); setTimeout(function () { var f = $("x92Guide"); if (f) f.scrollIntoView({ block: "start" }); }, 80); });
    }
  }

  /* ================================================================ projects (the device's own store, shared with 8.9) */
  function pdb(mode, fn) {
    return new Promise(function (res, rej) {
      var r; try { r = indexedDB.open("academic-home-projects", 1); } catch (e) { return rej(e); }
      r.onupgradeneeded = function () { var d = r.result; if (!d.objectStoreNames.contains("projects")) d.createObjectStore("projects", { keyPath: "id" }); if (!d.objectStoreNames.contains("files")) d.createObjectStore("files", { keyPath: "id" }); };
      r.onerror = function () { rej(r.error); };
      r.onsuccess = function () {
        var db = r.result, t = db.transaction("projects", mode), s = t.objectStore("projects"), q = fn(s), out;
        if (q) q.onsuccess = function () { out = q.result; };
        t.oncomplete = function () { db.close(); res(out); }; t.onerror = t.onabort = function () { db.close(); rej(t.error); };
      };
    });
  }
  function projects() { return pdb("readonly", function (s) { return s.getAll(); }).then(function (l) { return (l || []).sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); }); }).catch(function () { return []; }); }
  function putProject(p) { p.updated = Date.now(); return pdb("readwrite", function (s) { s.put(p); }); }

  /* ================================================================ 3. This week on Home */
  var DAY = 864e5;
  function dayStart(d) { d = new Date(d); d.setHours(0, 0, 0, 0); return d; }
  function whenWords(d) {
    var n = Math.round((dayStart(d) - dayStart(new Date())) / DAY);
    var name = d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
    return n < 0 ? "Was due " + name : n === 0 ? "Today" : n === 1 ? "Tomorrow" : name;
  }
  function weekItems() {
    var now = dayStart(new Date()), end = new Date(+now + 7 * DAY + DAY - 1), back = new Date(+now - 7 * DAY), items = [];
    var a = projects().then(function (list) {
      list.forEach(function (p) { if (!p.due) return; var d = new Date(p.due + "T12:00:00"); if (d >= back && d <= end) items.push({ kind: "project", id: p.id, name: p.name, d: d, what: "Due" }); });
    });
    var b = (typeof _part === "function" ? _part("study") : Promise.reject()).then(function () {
      if (typeof _quizList !== "function" || typeof _stPlan !== "function") return;
      return _quizList().then(function (n) {
        var s = _stPlan(n, _stDay());
        (s && s.exams || []).forEach(function (e) { var d = new Date(e.exam.day + "T12:00:00"); if (d >= now && d <= end) items.push({ kind: "exam", id: e.exam.id, name: e.exam.name, d: d, what: "Exam" }); });
      });
    }).catch(function () {});
    return Promise.all([a, b]).then(function () { return items.sort(function (x, y) { return x.d - y.d; }); });
  }
  var weekBusy = false;
  function weekCard() {
    var anchor = $("x89Home") || $("homeContinue"); if (!anchor || weekBusy) return;
    var c = $("x92Week");
    if (!c) {
      c = D.createElement("section"); c.id = "x92Week"; c.className = "home-group x92-week"; c.setAttribute("aria-labelledby", "x92WeekH"); c.hidden = true;
      anchor.parentNode.insertBefore(c, anchor.nextSibling);
      c.addEventListener("click", function (e) {
        var r = e.target.closest("[data-x92-open]"); if (!r) return;
        if (r.dataset.kind === "project") { try { openProjects(r.dataset.x92Open); } catch (er) {} }
        else { try { openExamDates(r.dataset.x92Open); } catch (er) {} }
      });
    }
    var had = +(ls("ah92_week_n") || 0);
    if (had && !c.dataset.ready) { c.hidden = false; c.innerHTML = '<h2 class="home-h" id="x92WeekH">This week</h2><div class="home-list x92-skel-list" aria-busy="true"><span class="x92-skel"></span><span class="x92-skel"></span></div>'; }
    weekBusy = true;
    weekItems().then(function (items) {
      weekBusy = false; c.dataset.ready = "1"; ls("ah92_week_n", String(items.length));
      if (!items.length) { c.hidden = true; c.innerHTML = ""; return; }
      c.hidden = false;
      c.innerHTML = '<h2 class="home-h" id="x92WeekH">This week</h2><div class="home-list">' + items.slice(0, 6).map(function (it) {
        var w = whenWords(it.d), late = /^Was due/.test(w);
        return '<button type="button" class="home-row x92-due' + (late ? " x92-late" : "") + '" data-x92-open="' + esc(it.id) + '" data-kind="' + it.kind + '"><span class="x92-cal" aria-hidden="true"><b>' + it.d.getDate() + "</b><small>" + it.d.toLocaleDateString("en-GB", { month: "short" }) + '</small></span><span class="hr-txt"><strong>' + esc(it.name) + "</strong><span class=\"x92-when\">" + esc((it.kind === "exam" ? "Exam: " : late ? "" : "Due: ") + w) + "</span></span>" + GO + "</button>";
      }).join("") + "</div>";
    }, function () { weekBusy = false; c.hidden = true; });
  }

  /* ================================================================ 4. Ramz's answers: source cards and ratings */
  var CITE_RE = /\(([^()]{2,160}?\b(?:1[89]|20)\d\d[a-z]?)\)/g;
  function plainText(el) {
    var c = el.cloneNode(true);
    c.querySelectorAll(".chat-action-bar, .x92-why").forEach(function (x) { x.remove(); });
    c.querySelectorAll("br").forEach(function (x) { x.replaceWith("\n"); });
    c.querySelectorAll("p, li, div, h1, h2, h3, h4").forEach(function (x) { x.appendChild(D.createTextNode("\n")); });
    return c.textContent || "";
  }
  function refsOf(bubble) {
    var text = plainText(bubble), lines = text.split(/\n+/), out = [], on = false;
    lines.forEach(function (l) {
      l = l.trim(); if (!l) return;
      if (/^(references|reference list|sources|works cited)\s*:?$/i.test(l)) { on = true; return; }
      if ((on || /^[A-Z][^()]{1,200}\((?:1[89]|20)\d\d[a-z]?\)\.\s/.test(l)) && /\((?:1[89]|20)\d\d[a-z]?\)/.test(l)) out.push(l);
    });
    return out.map(function (r) {
      var y = (r.match(/\(((?:1[89]|20)\d\d[a-z]?)\)/) || [])[1] || "", sur = (r.match(/^([A-Z][A-Za-z'’\- ]+?),/) || [])[1] || "";
      var after = r.split(/\((?:1[89]|20)\d\d[a-z]?\)\.\s*/)[1] || "", title = (after.match(/^(.+?[.?!])\s/) || [null, after])[1];
      var doi = (r.match(/\b(10\.\d{4,9}\/[^\s]+[^\s.,;)])/) || [])[1] || "", url = (r.match(/https?:\/\/[^\s]+[^\s.,;)]/) || [])[0] || "";
      var authors = r.split(/\s\((?:1[89]|20)\d\d/)[0];
      return { ref: r, year: y, sur: sur, title: (title || "").replace(/[.]$/, ""), doi: doi, url: url || (doi ? "https://doi.org/" + doi : ""), authors: authors };
    }).filter(function (x) { return x.year && x.sur; });
  }
  function matchRef(refs, part) {
    var m = part.trim().match(/^(.+?),?\s+((?:1[89]|20)\d\d[a-z]?)$/); if (!m) return null;
    var who = m[1].replace(/\bet al\.?/, "").replace(/\s*(&|and)\s.*$/, "").trim().split(/\s+/).pop().toLowerCase();
    return refs.filter(function (r) { return r.year === m[2] && r.sur.toLowerCase().split(/\s+/).pop() === who; })[0] || null;
  }
  function wrapCites(bubble, refs) {
    if (!refs.length) return;
    var paras = bubble.querySelectorAll(".cite-paragraph, p, li");
    paras.forEach(function (p) {
      if (/^(references|reference list|sources)\b/i.test((p.textContent || "").trim())) return;
      var walker = D.createTreeWalker(p, NodeFilter.SHOW_TEXT, null), nodes = [], n;
      while ((n = walker.nextNode())) if (!n.parentElement.closest("button, a, .x92-cite")) nodes.push(n);
      nodes.forEach(function (node) {
        var t = node.nodeValue; if (!CITE_RE.test(t)) return; CITE_RE.lastIndex = 0;
        var frag = D.createDocumentFragment(), last = 0, m, any = false;
        while ((m = CITE_RE.exec(t))) {
          var parts = m[1].split(/;\s*/), html = [], hit = false;
          parts.forEach(function (pt, i) { var r = matchRef(refs, pt); if (r) { hit = true; html.push({ r: r, t: pt }); } else html.push({ t: pt }); });
          if (!hit) continue;
          any = true; frag.appendChild(D.createTextNode(t.slice(last, m.index) + "("));
          html.forEach(function (h, i) {
            if (i) frag.appendChild(D.createTextNode("; "));
            if (h.r) { var b = D.createElement("button"); b.type = "button"; b.className = "x92-cite"; b.textContent = h.t; b.x92ref = h.r; b.setAttribute("aria-label", "Source: " + h.t); frag.appendChild(b); }
            else frag.appendChild(D.createTextNode(h.t));
          });
          frag.appendChild(D.createTextNode(")")); last = m.index + m[0].length;
        }
        if (!any) return;
        frag.appendChild(D.createTextNode(t.slice(last))); node.parentNode.replaceChild(frag, node);
      });
    });
  }
  function sourceCard(r) {
    var h = '<div class="x92-src-card"><p class="x92-src-title">' + esc(r.title || r.ref) + '</p><p class="x92-src-meta">' + esc(r.authors) + " · " + esc(r.year) + "</p>" +
      '<p class="x92-src-ref">' + esc(r.ref) + "</p></div>" +
      (r.url ? '<a class="btn btn-primary btn-block x92-full" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">Open the paper</a>' : "") +
      '<button type="button" class="btn btn-secondary btn-block x92-full" id="x92SrcKeep">Keep in a project</button>' +
      '<button type="button" class="btn btn-secondary btn-block x92-full" id="x92SrcCopy">Copy the reference</button>';
    var d = sheet("x92Src1", "Source", h);
    $("x92SrcCopy").onclick = function () { copy(r.ref); };
    $("x92SrcKeep").onclick = function () { keepIn(r, d); };
  }
  function copy(t) {
    var done = function () { toast("Reference copied"); };
    try { navigator.clipboard.writeText(t).then(done, function () { fallback(); }); } catch (e) { fallback(); }
    function fallback() { var a = D.createElement("textarea"); a.value = t; D.body.appendChild(a); a.select(); try { D.execCommand("copy"); done(); } catch (e) {} a.remove(); }
  }
  function refToSource(r) { return { title: r.title, authors: r.authors, year: r.year.replace(/[a-z]$/, ""), doi: r.doi, url: r.url, ref: r.ref, biblio: r.ref, cite: citeOf(r) }; }
  function citeOf(r) {
    var a = String(r.authors || ""), names = a.split(/,\s*(?=[A-Z][A-Za-z'’\-]+,)|\s*&\s*/).map(function (x) { return (x.match(/^([A-Z][A-Za-z'’\- ]+?),/) || [])[1]; }).filter(Boolean);
    var y = String(r.year || "").replace(/[a-z]$/, "");
    return "(" + (names.length > 2 ? names[0] + " et al." : names.length === 2 ? names[0] + " & " + names[1] : (names[0] || r.sur || "Source")) + ", " + y + ")";
  }
  function keepIn(r, d) {
    projects().then(function (list) {
      var body = d.querySelector(".x88-sheet-body");
      body.innerHTML = '<p class="x92-pick-h">Keep this source in</p>' + (list.length ? '<div class="home-list">' + list.map(function (p) { return '<button type="button" class="home-row" data-x92-p="' + esc(p.id) + '"><span class="hr-txt"><strong>' + esc(p.name) + "</strong></span>" + GO + "</button>"; }).join("") + "</div>" : "") +
        '<form class="x92-newp" id="x92NewP"><label class="x92-label" for="x92NewPName">New project</label><input class="x88-input" id="x92NewPName" maxlength="80" placeholder="For example: Final-year project" autocomplete="off"><button type="submit" class="btn btn-primary btn-block x92-full">Create project and keep it</button></form>';
      var add = function (p) {
        p.research = p.research || []; p.research.push({ at: Date.now(), question: "From Ramz", refs: [refToSource(r)] });
        putProject(p).then(function () { d.close(); toast("Kept in " + p.name); }, function () { toast("Couldn’t save on this phone. Check its free space."); });
      };
      body.onclick = function (e) { var b = e.target.closest("[data-x92-p]"); if (!b) return; var p = list.filter(function (x) { return x.id === b.dataset.x92P; })[0]; if (p) add(p); };
      $("x92NewP").onsubmit = function (e) {
        e.preventDefault(); var n = $("x92NewPName").value.trim(); if (!n) return $("x92NewPName").focus();
        add({ id: "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: n, course: "", due: "", goal: 0, draft: "", notes: "", todos: [], research: [], files: [], created: Date.now() });
      };
    });
  }
  D.addEventListener("click", function (e) { var b = e.target.closest(".x92-cite"); if (b && b.x92ref) { e.preventDefault(); sourceCard(b.x92ref); } });

  // Helpful or not
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function rated() { try { return JSON.parse(ls("ah92_rated") || "{}") || {}; } catch (e) { return {}; } }
  function answerText(b) { return plainText(b).replace(/\n{3,}/g, "\n\n").trim(); }
  function sendRating(b, rating, reason) {
    var t = answerText(b), k = hash(t), r = rated();
    r[k] = reason ? rating + ":" + reason : String(rating);
    var keys = Object.keys(r); if (keys.length > 300) keys.slice(0, keys.length - 300).forEach(function (x) { delete r[x]; });
    ls("ah92_rated", JSON.stringify(r)); paintRating(b);
    var kind = b.closest('[id*="cite" i], [class*="cite-chat"]') ? "research" : "chat";
    var body = { rating: rating, answer: t.slice(0, 4000), kind: kind }; if (reason) body.reason = reason;
    try {
      authFetch("/api/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(function (res) {
        if (!res.ok) throw new Error(res.status);
      }).catch(function () { toast("Your rating couldn’t be sent. Check your connection, then tap it again."); });
    } catch (e) {}
  }
  function paintRating(b) {
    var v = rated()[hash(answerText(b))] || "", n = parseInt(v, 10);
    var up = b.querySelector(".x92-up"), dn = b.querySelector(".x92-down"); if (!up || !dn) return;
    up.setAttribute("aria-pressed", n === 1 ? "true" : "false"); dn.setAttribute("aria-pressed", n === -1 ? "true" : "false");
  }
  var REASONS = [["wrong", "Wrong facts"], ["missed", "Missed my question"], ["long", "Too long"], ["unclear", "Hard to follow"]];
  function rateBar(b) {
    var bar = b.querySelector(".chat-action-bar"); if (!bar || bar.querySelector(".x92-up")) return;
    bar.insertAdjacentHTML("beforeend", '<button type="button" class="chat-act x92-up" aria-pressed="false">' + UP + '<span>Helpful</span></button><button type="button" class="chat-act x92-down" aria-pressed="false">' + DOWN + "<span>Not helpful</span></button>");
    bar.querySelector(".x92-up").addEventListener("click", function () { var w = b.querySelector(".x92-why"); if (w) w.remove(); sendRating(b, 1); toast("Thanks. Marked as helpful"); });
    bar.querySelector(".x92-down").addEventListener("click", function () {
      sendRating(b, -1);
      if (b.querySelector(".x92-why")) return;
      bar.insertAdjacentHTML("afterend", '<div class="x92-why" role="group" aria-label="What was wrong?"><p>What was wrong?</p><div class="x92-why-row">' + REASONS.map(function (r) { return '<button type="button" data-why="' + r[0] + '">' + r[1] + "</button>"; }).join("") + "</div></div>");
      b.querySelector(".x92-why").addEventListener("click", function (e) { var x = e.target.closest("[data-why]"); if (!x) return; sendRating(b, -1, x.dataset.why); this.remove(); toast("Thanks. This helps fix it"); });
    });
    paintRating(b);
  }
  function answers(root) {
    (root || D).querySelectorAll(".chat-bubble-assistant").forEach(function (b) {
      if (!b.querySelector(".chat-action-bar")) return;          // still being written
      if (b.dataset.x92 === "1") return; b.dataset.x92 = "1";
      try { wrapCites(b, refsOf(b)); } catch (e) {}
      rateBar(b);
    });
  }

  /* ================================================================ 5. Sources beside the draft (Write) */
  var SRC = { range: null };
  function editorEl() { var w = $("wordEd"); return w && w.querySelector('[contenteditable="true"]'); }
  D.addEventListener("selectionchange", function () {
    var ed = editorEl(); if (!ed) return; var s = window.getSelection(); if (!s || !s.rangeCount) return;
    var r = s.getRangeAt(0); if (ed.contains(r.commonAncestorContainer)) SRC.range = r.cloneRange();
  });
  function allSources() {
    return projects().then(function (list) {
      var out = [];
      list.forEach(function (p) { (p.research || []).forEach(function (res) { (res.refs || []).forEach(function (s) { out.push({ p: p, s: s }); }); }); });
      return { list: list, items: out };
    });
  }
  function srcButton() {
    var w = $("wordEd"); if (!w || w.hidden) return;
    var rp = $("wePanel-refs");
    if (rp && !$("x92SrcRefs")) {
      rp.insertAdjacentHTML("afterbegin", '<div class="we-group x92-refgroup"><button type="button" class="we58-gbtn x92-srcbtn-r" id="x92SrcRefs" aria-controls="x92SrcPane"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h6"/></svg><span>Sources</span></button><span class="we-glabel">Your projects</span></div>');
      $("x92SrcRefs").addEventListener("click", function () { srcToggle(true); });
    }
    var rz = $("wpRemy");
    if (rz && !$("x92SrcWp")) {
      rz.insertAdjacentHTML("beforebegin", '<button type="button" class="x92-wpsrc" id="x92SrcWp" aria-controls="x92SrcPane"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h6"/></svg><span>Sources</span></button>');
      $("x92SrcWp").addEventListener("click", function () { srcToggle(); });
    }
    var row = w.querySelector(".we58-trow-end"); if (!row || $("x92SrcBtn")) return;
    row.insertAdjacentHTML("afterbegin", '<button type="button" class="x92-srcbtn" id="x92SrcBtn" aria-expanded="false" aria-controls="x92SrcPane"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h6"/></svg><span>Sources</span></button>');
    $("x92SrcBtn").addEventListener("click", function () { srcToggle(); });
  }
  function srcToggle(on) {
    var w = $("wordEd"), p = $("x92SrcPane"); if (!w) return;
    if (on === undefined) on = !(p && !p.hidden);
    if (!p) {
      p = D.createElement("aside"); p.id = "x92SrcPane"; p.className = "x92-srcpane"; p.setAttribute("aria-labelledby", "x92SrcPaneH"); p.hidden = true;
      p.innerHTML = '<div class="x92-sp-head"><h2 id="x92SrcPaneH">Sources</h2><button type="button" class="x88-close" id="x92SrcClose" aria-label="Close sources">' + X + '</button></div><div class="x92-sp-body" id="x92SrcBody"></div>';
      w.appendChild(p);
      $("x92SrcClose").addEventListener("click", function () { srcToggle(false); });
      p.addEventListener("click", srcClick);
      p.addEventListener("change", function (e) { if (e.target.id === "x92SrcProj") { ls("ah92_src_proj", e.target.value); srcPaint(); } });
    }
    p.hidden = !on; w.classList.toggle("x92-src-on", on);
    var b = $("x92SrcBtn"); if (b) b.setAttribute("aria-expanded", on ? "true" : "false");
    if (on) srcPaint();
  }
  function srcPaint() {
    var body = $("x92SrcBody"); if (!body) return;
    body.innerHTML = '<div class="x92-skel-list" aria-busy="true"><span class="x92-skel"></span><span class="x92-skel"></span><span class="x92-skel"></span></div>';
    allSources().then(function (all) {
      var withSrc = all.list.filter(function (p) { return (p.research || []).some(function (r) { return (r.refs || []).length; }); });
      if (!withSrc.length) {
        body.innerHTML = '<p class="x92-empty">No sources yet. Sources you keep in a project from Research or from Ramz’s answers appear here.</p><button type="button" class="btn btn-primary btn-block x92-full" id="x92SrcFind">Find sources in Research</button>';
        $("x92SrcFind").onclick = function () { srcToggle(false); try { weClose(); } catch (e) {} setTimeout(function () { try { openManualResearch(); } catch (e) {} }, 150); };
        return;
      }
      var cur = ls("ah92_src_proj"); if (!withSrc.some(function (p) { return p.id === cur; })) cur = withSrc[0].id;
      var p = withSrc.filter(function (x) { return x.id === cur; })[0], seen = {};
      var list = [];
      (p.research || []).forEach(function (r) { (r.refs || []).forEach(function (s) { var k = (s.doi || s.title || s.ref || "").toLowerCase(); if (k && seen[k]) return; seen[k] = 1; list.push(s); }); });
      body.innerHTML = '<label class="x92-label" for="x92SrcProj">Project</label><select class="x88-input" id="x92SrcProj">' + withSrc.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === cur ? " selected" : "") + ">" + esc(x.name) + "</option>"; }).join("") + "</select>" +
        '<ul class="x92-sp-list">' + list.map(function (s, i) {
          return '<li class="x92-sp-item"><strong>' + esc(s.title || s.ref || "Source") + '</strong><span class="x92-sp-meta">' + esc([shortAuthors(s.authors), s.year].filter(Boolean).join(" · ")) + '</span><div class="x92-sp-acts"><button type="button" class="btn btn-secondary" data-cite="' + i + '">Cite in the text</button><button type="button" class="btn btn-secondary" data-ref="' + i + '">Add to references</button></div></li>';
        }).join("") + "</ul>";
      body.x92list = list;
    });
  }
  function shortAuthors(a) { if (Array.isArray(a)) a = a.map(function (x) { return typeof x === "string" ? x : (x && (x.name || x.family)) || ""; }).join(", "); a = String(a || ""); return a.length > 60 ? a.slice(0, 57) + "…" : a; }
  function citeText(s) {
    if (s.cite) return s.cite.charAt(0) === "(" ? s.cite : "(" + s.cite + ")";
    var a = s.authors, first = "";
    if (Array.isArray(a)) first = String((a[0] && (a[0].family || a[0].name || a[0])) || ""); else first = String(a || "").split(/[,&]/)[0];
    first = first.trim().split(/\s+/).pop() || "Source";
    var many = Array.isArray(a) ? a.length > 2 : /,.*,|et al/.test(String(a || ""));
    return "(" + first + (many ? " et al." : "") + ", " + (s.year || "n.d.") + ")";
  }
  function refText(s) { return s.biblio || s.ref || [shortAuthors(s.authors), s.year ? "(" + s.year + ")." : "", s.title ? s.title + "." : "", s.venue || "", s.doi ? "https://doi.org/" + s.doi : ""].filter(Boolean).join(" "); }
  function edInput(ed) { try { ed.dispatchEvent(new Event("input", { bubbles: true })); } catch (e) {} }
  function srcClick(e) {
    var body = $("x92SrcBody"), list = body && body.x92list; if (!list) return;
    var b = e.target.closest("[data-cite],[data-ref]"); if (!b) return;
    var ed = editorEl(); if (!ed) return toast("Open a document first");
    if (b.dataset.cite != null) {
      var s = list[+b.dataset.cite], sel = window.getSelection();
      ed.focus();
      if (SRC.range) { sel.removeAllRanges(); sel.addRange(SRC.range); } else { var r = D.createRange(); r.selectNodeContents(ed); r.collapse(false); sel.removeAllRanges(); sel.addRange(r); }
      try { D.execCommand("insertText", false, " " + citeText(s)); } catch (er) {}
      edInput(ed); toast("Citation added");
    } else {
      var s2 = list[+b.dataset.ref], isHead = function (x) { return /^\s*(references|reference list|bibliography)\s*$/i.test(x.textContent); };
      var heads = Array.prototype.filter.call(ed.querySelectorAll("h1,h2,h3,p"), isHead), p = D.createElement("p"); p.textContent = refText(s2);
      if (heads.length) {
        var h = heads[heads.length - 1], after = Array.prototype.filter.call(ed.querySelectorAll("h1,h2,h3,p"), function (x) { return h.compareDocumentPosition(x) & 4; }), refs = [];
        for (var i = 0; i < after.length && !/^H[1-3]$/.test(after[i].tagName); i++) if (after[i].textContent.trim()) refs.push(after[i]);
        if (refs.some(function (x) { return x.textContent.trim() === p.textContent.trim(); })) return toast("It’s already in your references");
        var before = refs.filter(function (x) { return x.textContent.trim().localeCompare(p.textContent, "en", { sensitivity: "base" }) > 0; })[0];
        if (before) before.parentNode.insertBefore(p, before);
        else { var last = refs.length ? refs[refs.length - 1] : h; last.parentNode.insertBefore(p, last.nextSibling); }
      } else {
        var hh = D.createElement("h2"); hh.textContent = "References"; ed.appendChild(hh); ed.appendChild(p);
      }
      edInput(ed); toast("Added to your references");
    }
  }

  /* ================================================================ 6. The design pictures */
  // Labels in words: the Search tab gets its word.
  function navWords() { var s = D.querySelector(".tab-btn.tab-search"); if (s && !s.querySelector(".tab-label")) s.insertAdjacentHTML("beforeend", '<span class="tab-label">Search</span>'); }
  // Buttons that name what they do.
  var NAMES = [["confirmPurchase()", "Continue", "Go to payment"], ["schKeyClose()", "Continue", "Start using them"]];
  function buttonNames(root) {
    NAMES.forEach(function (n) { (root || D).querySelectorAll('[onclick="' + n[0] + '"]').forEach(function (b) { if (b.textContent.trim() === n[1]) b.textContent = n[2]; }); });
  }
  // Format hints in fields.
  var HINTS = { verifyCode: "6 digits, like 123456", ecCode: "6 digits, like 123456", settingEmailInput: "you@example.com", settingNameInput: "First and last name", delAccPassword: "Your password", keepName: "First and last name", mixName: "For example: Rain and piano" };
  function hints() { Object.keys(HINTS).forEach(function (id) { var i = $(id); if (i && (!i.placeholder || /^[·•.]+$/.test(i.placeholder))) i.placeholder = HINTS[id]; if (i && /Code$/.test(id)) { i.setAttribute("inputmode", "numeric"); i.setAttribute("autocomplete", "one-time-code"); i.setAttribute("maxlength", "6"); } }); }
  // Steps show how far along you are.
  function stepsPct(root) {
    (root || D).querySelectorAll(".b75-count, .x92-stepcount").forEach(function (el) {
      var m = (el.textContent || "").match(/^(?:Step\s+)?(\d+)\s+of\s+(\d+)/); if (!m) return;
      var a = +m[1], n = +m[2], pct = Math.round(100 * (a - 1) / n), want = "Step " + a + " of " + n + " · " + pct + "% done";
      if (el.textContent !== want) el.textContent = want;
    });
  }
  // Placeholder shapes in place of "Loading…" words.
  function skeletons(root) {
    (root || D).querySelectorAll("p, div, span, li").forEach(function (el) {
      if (el.children.length || el.dataset.x92sk) return;
      var t = (el.textContent || "").trim(); if (!/^Loading( your decks| the versions)?…$/.test(t)) return;
      el.dataset.x92sk = "1"; el.classList.add("x92-skel-list"); el.setAttribute("aria-busy", "true");
      el.innerHTML = '<span class="x92-sr">' + esc(t) + '</span><span class="x92-skel"></span><span class="x92-skel"></span><span class="x92-skel x92-skel-s"></span>';
    });
  }
  // Read more on long text.
  var NO_CLAMP = ".chat-bubble, #wordEd, #pdfEd, #slideStudio, .x90-read, .legal, textarea, [contenteditable], .x92-src-card, .rs-p, .x88-sheet-body .x88-term, #studySession, .tr47-card, .ahm-card, #ahMove, .x92-why, .sch-faq, details";
  function readMore(root) {
    (root || D).querySelectorAll(".screen.active p, .screen.active li, dialog[open] p, .modal-backdrop[style*=flex] p").forEach(function (p) {
      if (p.dataset.x92rm || p.closest(NO_CLAMP)) return;
      var t = (p.textContent || "").trim(); if (t.length < 200 || p.querySelector("input, button, a, select, ul, ol, p, div")) return;
      p.dataset.x92rm = "1"; p.classList.add("x92-clamp");
      if (p.scrollHeight <= p.clientHeight + 2) { p.classList.remove("x92-clamp"); return; }
      var b = D.createElement("button"); b.type = "button"; b.className = "x92-more-btn"; b.setAttribute("aria-expanded", "false"); b.innerHTML = "<span>Read more</span>" + GO;
      b.addEventListener("click", function () { var open = p.classList.toggle("x92-clamp") === false; b.setAttribute("aria-expanded", open ? "true" : "false"); b.firstChild.textContent = open ? "Read less" : "Read more"; });
      p.parentNode.insertBefore(b, p.nextSibling);
    });
  }


  /* ================================================================ the owner: answer ratings */
  function ownerItem() {
    var me = null; try { me = currentUser; } catch (e) {}
    var anchor = $("supportMenuItem") || $("x92HelpItem"); if (!anchor) return;
    var it = $("x92RatingsItem");
    if (me && me.is_owner) {
      if (!it) { anchor.insertAdjacentHTML("beforebegin", '<button type="button" class="profile-menu-item" id="x92RatingsItem">Answer ratings</button>'); $("x92RatingsItem").addEventListener("click", ratings); }
    } else if (it) it.remove();
  }
  var WHY = { wrong: "Wrong facts", missed: "Missed the question", long: "Too long", unclear: "Hard to follow", other: "Other" };
  function ratings() {
    try { if (typeof closeProfile === "function") closeProfile(); } catch (e) {}
    var d = sheet("x92Ratings", "Answer ratings", '<div class="x92-skel-list" aria-busy="true"><span class="x92-skel"></span><span class="x92-skel"></span><span class="x92-skel"></span></div>');
    var body = d.querySelector(".x88-sheet-body");
    authFetch("/api/feedback/summary", {}).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (s) {
      var all = s.helpful + s.not_helpful, pct = all ? Math.round(100 * s.helpful / all) : 0;
      var rs = Object.keys(s.reasons || {}).sort(function (a, b) { return s.reasons[b] - s.reasons[a]; });
      body.innerHTML = '<div class="x92-r-nums"><div><b>' + s.helpful + '</b><span>Helpful</span></div><div><b>' + s.not_helpful + '</b><span>Not helpful</span></div><div><b>' + pct + '%</b><span>Rated helpful</span></div></div>' +
        '<p class="x92-r-note">The last ' + s.days + ' days. Ratings don’t say who gave them.</p>' +
        (rs.length ? '<h3 class="x92-r-h">What was wrong</h3><ul class="x92-r-list">' + rs.map(function (k) { return "<li><span>" + esc(WHY[k] || k) + "</span><b>" + s.reasons[k] + "</b></li>"; }).join("") + "</ul>" : "") +
        (s.recent.length ? '<h3 class="x92-r-h">Answers marked Not helpful</h3>' + s.recent.map(function (x) {
          return '<div class="x92-r-ans"><span class="x92-r-tag">' + esc(new Date(x.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) + " · " + (x.kind === "research" ? "Research" : "Chat") + (x.reason ? " · " + (WHY[x.reason] || x.reason) : "")) + "</span><p>" + esc(x.answer) + "</p></div>";
        }).join("") : '<p class="x92-empty">No answers have been marked Not helpful yet.</p>');
      readMore(body);
    }).catch(function () { body.innerHTML = '<p class="x92-empty">The ratings couldn’t be loaded. Check your connection, then open this again.</p>'; });
  }

  /* The version the app shows is the one that ships (the menu's foot, the side menu, the help email's subject). */
  var VER = "10.0";
  function version() {
    ["d70Foot", "appVersionLabel"].forEach(function (id) { var e = $(id); if (e && /^Academic-Home \d/.test(e.textContent) && e.textContent !== "Academic-Home " + VER) e.textContent = "Academic-Home " + VER; });
    if (typeof window.contactSupport === "function" && !window.contactSupport.x92) {
      var w = function () { var to = ""; try { to = SUPPORT_EMAIL; } catch (e) {} if (!to) return; location.href = "mailto:" + to + "?subject=" + encodeURIComponent("Academic-Home " + VER + " — help"); };
      w.x92 = true; window.contactSupport = w;
    }
  }

  /* ================================================================ hooks */
  function wrapSwitch() {
    var sw = window.switchTab; if (typeof sw !== "function" || sw.x92) return;
    var w = function (t) { var r = sw.apply(this, arguments); if (t === "home") setTimeout(weekCard, 0); setTimeout(tick, 60); return r; };
    w.x92 = true; window.switchTab = w;
  }
  var ticks = 0, pend = false;
  function tick() {
    pend = false;
    wrapTheme(); wrapLook(); wrapSwitch(); ownerItem(); version(); navWords(); hints(); buttonNames(); stepsPct(); skeletons(); answers(); srcButton(); readMore();
  }
  function soon() { if (!pend) { pend = true; (window.requestAnimationFrame || setTimeout)(tick, 50); } }
  try { new MutationObserver(soon).observe(D.body, { childList: true, subtree: true }); } catch (e) {}
  var iv = setInterval(function () { tick(); if (++ticks > 20) clearInterval(iv); }, 500);
  D.addEventListener("visibilitychange", function () { if (!D.hidden) { followPhone(); weekCard(); } });
  followPhone(); tick(); setTimeout(weekCard, 400);
  window.x92 = { guide: guide, guideSet: guideSet, presetSet: presetSet, weekCard: weekCard, srcToggle: srcToggle, refsOf: refsOf };
})();
