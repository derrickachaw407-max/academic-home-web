/* Academic-Home 11 (the owner, 22 Dec 2026 07:46): "Improve and upgrade the research features very thoroughly to increase it
   validity and reliability to the app's users." The app's side of the server's checks (tests/truth in the server repository):
   - How sure is this?  On every analysis and every research report: a word, why, what was checked and what could not be.
   - Check my file      What was read another way, what looks like a slip and what to know, before any test is run.
   - Analyse my data    Six more kinds: several raters, the same within a limit, groups that started at different levels, a test
                        judged against the truth, several studies together, how long until something happens. The kinds are
                        grouped, and "Relate two scores, others held equal" can be started (its second list never kept a tick).
   - Sample size        Five more kinds of study, worked out on the device, and what a number can and can't show.
   - Survey links, Interviews, proposals: Check my questions, with a one-press fix where there is one.
   Loaded after 10.0's files; it only adds to the page. A server from before 11 leaves these parts out: nothing breaks.
   Words: English here; the six other languages in p-r11es… p-r11hi, fetched only when chosen. */
(function () {
  "use strict";
  var D = document, W = window;
  var FILES = {"es": "p-r11es.cfebd738c5.js", "fr": "p-r11fr.db8069511c.js", "pt": "p-r11pt.aff6c66533.js", "ar": "p-r11ar.090bf9f26c.js", "zh": "p-r11zh.cc70651f55.js", "hi": "p-r11hi.f31948b42f.js"};
  function $(id) { return D.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function toast(m, ms) { try { showToast(m, ms || 2600); } catch (e) {} }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function tab() { try { return currentTab; } catch (e) { return ""; } }
  function frag(html) { var t = D.createElement("template"); t.innerHTML = html; return t; }
  function wrap(name, fn) {                      // fn(the one before, its arguments)
    var orig = W[name];
    if (typeof orig !== "function" || orig.r11) return false;
    var w = function () { return fn.call(this, orig, arguments); };
    w.r11 = true; W[name] = w;
    return true;
  }

  /* ------------------------------------------------------------------ words in the reader's language */
  var asked = {}, SPOKEN = /^(?:about \d+ times?|fewer than 1 time) in /;
  function lang() { try { return W.x95 ? W.x95.lang() : "en"; } catch (e) { return "en"; } }
  function dict() { return (W.R11W || {})[lang()] || null; }
  // a value is turned only where the sentence says a word of ours stands there: never a name from somebody's own file
  function word(m, s, k, x) {
    var on = (" " + ((W.R11W || {}).words || {})[s] + " ").indexOf(" " + k + " ") >= 0;
    if (on && k === "list") return String(x).split(", ").map(function (y) { var h = /^(\d+) (.+)$/.exec(y); return h && m[h[2]] ? h[1] + " " + m[h[2]] : m[y] || y; }).join({ ar: "، ", zh: "、" }[lang()] || ", ");
    return on && (m[x] || plain(String(x))) || SPOKEN.test(x) && plain(String(x)) || String(x);
  }
  function T(s, v) {
    var m = dict(), out = m && m[s] || s, rtl = lang() === "ar";
    return v ? out.replace(/\{(\w+)\}/g, function (all, k) {
      if (!has(v, k)) return all;
      var x = m ? word(m, s, k, v[k]) : String(v[k]);
      return rtl ? "\u2068" + x + "\u2069" : x;
    }) : out;
  }
  function H(s, v) { return esc(T(s, v)); }
  function said(o) { return o && o.t ? T(o.t, o.v || {}) : o && o.say || ""; }      // a sentence of the server's: a pattern and its values
  function needWords() {
    var l = lang();
    if (l === "en" || !FILES[l] || asked[l] || (W.R11W || {})[l]) return;
    asked[l] = 1;
    var s = D.createElement("script"); s.src = FILES[l];
    s.onload = again; s.onerror = function () { asked[l] = 0; };
    D.head.appendChild(s);
  }
  // the app's own pages are written in English and turned by p-x95; the words that came with 11 are turned here
  var PLAIN = null, MET = {};
  function plain(k) {                            // a sentence written out whole: its pattern, found again
    var m = dict(); if (!m) return null;
    if (has(MET, k)) return MET[k];
    if (!PLAIN) PLAIN = ((W.R11W || {}).plain || []).map(function (p) {
      var names = [], rx = p.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{(\w+)\}/g, function (a, n) { names.push(n); return n === "n" || n === "m" ? "([\\d.,\u00a0]+)" : "(.+?)"; });
      return { p: p, n: names, rx: new RegExp("^" + rx + "$") };
    });
    var out = null;
    for (var i = 0; i < PLAIN.length && !out; i++) {
      var h = m[PLAIN[i].p] && PLAIN[i].rx.exec(k);
      if (h) { var v = {}; PLAIN[i].n.forEach(function (n, j) { v[n] = h[j + 1]; }); out = T(PLAIN[i].p, v); }
    }
    return (MET[k] = out);
  }
  // "Journal · 2021 · Journal article": what is ours in it is turned, the rest is left
  function pieces(m, k) { var ps = k.split(" · "), on = false; if (ps.length < 2) return null; ps = ps.map(function (p) { var x = m[p] || plain(p); on = on || !!x; return x || p; }); return on ? ps.join(" · ") : null; }
  function titled(k) { var h = /^(.+?) by (.+)$/.exec(k); return h ? T("{y} by {g}", { y: h[1], g: h[2] }) : null; }
  var DONE = new WeakMap();                      // what was turned already, so that it isn't read as English again
  function swap(root) {
    var m = dict(); if (!m || !root) return;
    var w = D.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, k, x;
    while ((n = w.nextNode())) {
      k = n.nodeValue.replace(/\s+/g, " ").trim();
      if (!k || DONE.get(n) === n.nodeValue || !/[A-Za-z]/.test(k) || n.parentElement.closest(".notranslate,script,style,textarea,.az80-t,.az80-cap,.az80-note,.az80-apa-t,.ss80-write,.ss80-refs,.v75-t,[data-az=sel] strong,[data-az=dItem] strong,[data-az=dRev] strong,.r70-qt strong")) continue;
      x = m[k] || plain(k) || pieces(m, k) || (n.parentElement.closest(".az80-q") && titled(k));
      if (x) { n.nodeValue = n.nodeValue.match(/^\s*/)[0] + x + n.nodeValue.match(/\s*$/)[0]; DONE.set(n, n.nodeValue); }
    }
    root.querySelectorAll(".s70-title").forEach(function (e) { var x = e.children.length && m[e.textContent.replace(/\s+/g, " ").trim()]; if (x) e.textContent = x; });   // a heading with one word set apart
    root.querySelectorAll("[placeholder],[aria-label]").forEach(function (e) {
      ["placeholder", "aria-label"].forEach(function (a) { var v = e.getAttribute(a), d = DONE.get(e) || {}; if (!v || d[a] === v || e.closest(".notranslate")) return; var x = m[v.trim()] || plain(v.trim()); if (x) { e.setAttribute(a, x); d[a] = x; DONE.set(e, d); } });
    });
  }
  // what is written in the page itself about 11 (What's new): kept in English beside it, so that it can be turned and turned back
  function news() { D.querySelectorAll("[data-r11-say]").forEach(function (e) { e.textContent = T(e.getAttribute("data-r11-say")); }); }
  function again() {                             // the page on screen, drawn again in the language just chosen
    PLAIN = null; MET = {};
    news();
    try {
      var t = tab();
      if (t === "analyse") _az80Draw();
      else if (t === "sample") _ss80Draw();
      else if (t === "surveys" && (V75.view === "build" || V75.view === "list")) _v75Draw();
      else if (t === "interviews") _iv80Draw();
      else if (t === "results") _r70Draw();
      if (typeof RS !== "undefined" && RS.cur && $("rsReport") && $("rsReport").innerHTML) _rsRender();
    } catch (e) {}
  }
  // what is folded open stays open when the page is drawn again
  var OPEN = {};
  D.addEventListener("toggle", function (e) { var k = e.target && e.target.getAttribute && e.target.getAttribute("data-r11-d"); if (k) OPEN[k] = e.target.open; }, true);
  function fold(key, head, body, cls) {
    return '<details class="r11-more' + (cls ? " " + cls : "") + '" data-r11-d="' + esc(key) + '"' + (OPEN[key] ? " open" : "") + "><summary>" + head + "</summary><div>" + body + "</div></details>";
  }
  function ul(items, cls) { return items && items.length ? '<ul class="r11-l ' + cls + '">' + items.map(function (x) { return "<li>" + esc(said(x)) + "</li>"; }).join("") + "</ul>" : ""; }

  /* ------------------------------------------------------------------ how sure is this? */
  var LV = { none: 0, low: 1, fair: 2, high: 3 };
  var RULE = {
    analysis: ["This follows what the American Statistical Association says of p-values: a small p is a sign, not a proof, and it says nothing of how large or useful a difference is.", "https://doi.org/10.1080/00031305.2016.1154108"],
    research: ["This follows GRADE, the way health guidelines rate evidence: the kind of study sets where it starts, and doubts take it down.", "https://doi.org/10.1136/bmj.39489.470347.AD"]
  };
  function sureHtml(s, kind, key) {
    if (!s || !has(LV, s.level)) return "";
    var n = LV[s.level], why = s.why_t || [], cut = n < 2 ? 4 : 2, first = why.slice(0, cut), rest = why.slice(cut), rule = RULE[kind];
    return '<section class="r11-sure r11-' + s.level + ' notranslate" aria-label="' + H("How sure is this?") + '"><div class="r11-sh"><span class="r11-bars" aria-hidden="true">' +
      [1, 2, 3].map(function (i) { return "<i" + (i <= n ? ' class="on"' : "") + "></i>"; }).join("") + '</span><p><span class="r11-sk">' + H("How sure is this?") + '</span><b class="r11-sw">' + H(s.word) + "</b></p></div>" +
      ul(first, "r11-why") +
      fold("sure:" + key, H("What was checked, and what could not be"),
        (rest.length ? "<h5>" + H("More reasons") + "</h5>" + ul(rest, "r11-why") : "") +
        ((s.checked_t || []).length ? "<h5>" + H("Checked") + "</h5>" + ul(s.checked_t, "r11-ok") : "") +
        ((s.unchecked_t || []).length ? "<h5>" + H("Not checked: look at this yourself") + "</h5>" + ul(s.unchecked_t, "r11-no") : "") +
        '<p class="r11-rule">' + H(rule[0]) + ' <a href="' + rule[1] + '" target="_blank" rel="noopener">' + H("Open the source") + "</a></p>") + "</section>";
  }

  /* ------------------------------------------------------------------ check my file */
  var LOOK = { key: null, list: null, asis: [], names: {}, all: false };
  function dataKey() { try { return AZ80.file || AZ80.survey || null; } catch (e) { return null; } }
  function fresh() { var k = dataKey(); if (LOOK.key !== k) LOOK = { key: k, list: null, asis: [], names: {}, all: false }; return LOOK; }
  var LEVELS = [["look", "Look at this before you go on"], ["fixed", "Put right while reading"], ["know", "Good to know"]];
  function lookHtml(list, o) {                   // o: {asis, names, all, act (can it be read again?), studies}
    if (!list) return "";
    var use = list.filter(function (x) { return !(o.studies && /^(few people|many missing|same rows|half empty|one answer)$/.test(x.kind)); });
    var by = function (l) { return use.filter(function (x) { return x.level === l; }); };
    var h = '<section class="cw75-card r11-look notranslate" aria-label="' + H("Check my file") + '"><h3 class="cw75-h">' + H("Check my file") + "</h3>";
    var n = by("look").length;
    h += '<p class="r11-lead' + (n ? " r11-warn" : "") + '">' + (n ? (n === 1 ? H("1 thing to look at before you go on.") : H("{n} things to look at before you go on.", { n: n }))
      : use.length ? H("Nothing looks wrong.") : H("Nothing looks wrong: no typing slips, repeated rows or impossible answers were found.")) + "</p>";
    var left = o.all ? 99 : 6;
    LEVELS.forEach(function (l) {
      var xs = by(l[0]).slice(0, Math.max(0, left)); left -= xs.length;
      if (!xs.length) return;
      h += (l[0] === "look" ? "" : "<h4>" + H(l[1]) + "</h4>") + '<ul class="r11-l r11-n-' + l[0] + '">' + xs.map(function (x) {
        return "<li>" + esc(said(x)) + (l[0] === "fixed" && x.col && o.act ? ' <button type="button" class="az80-link r11-in" data-r11="' + o.act + '" data-col="' + esc(x.col) + '" data-name="' + esc((x.v || {}).q || "") + '">' + H("Leave it as I typed it") + "</button>" : "") + "</li>";
      }).join("") + "</ul>";
    });
    (o.asis || []).forEach(function (c) {
      h += '<p class="r11-asis">' + H("“{q}” is read just as you typed it.", { q: o.names[c] || c }) + ' <button type="button" class="az80-link r11-in" data-r11="' + o.act + '" data-col="' + esc(c) + '">' + H("Put it right again") + "</button></p>";
    });
    if (use.length > 6) h += '<button type="button" class="az80-link" data-r11="look-all">' + (o.all ? H("Show fewer") : H("Show all {n}", { n: use.length })) + "</button>";
    return h + '<p class="r11-rule">' + H("This finds slips in how the answers were typed. It can’t tell whether an answer is true.") + "</p></section>";
  }
  function flip(o, col, name) {                  // read a column as it was typed, or put it right again
    var i = o.asis.indexOf(col);
    if (i >= 0) o.asis.splice(i, 1); else { o.asis.push(col); if (name) o.names[col] = name; }
  }
  var LAST70 = null;
  (function () {                                 // what the server noticed in the file, kept as its answer passes by
    var orig = W.authFetch; if (typeof orig !== "function" || orig.r11) return;
    var w = function (path) {
      var p = String(path || "").split("?")[0], mine = p === "/api/analysis/columns", res = p === "/api/analysis/read" || /^\/api\/surveys\/[0-9a-f]{32}\/read$/.test(p);
      var r = orig.apply(this, arguments);
      if (!mine && !res) return r;
      var key = dataKey(), w70 = null; try { w70 = R70.w; } catch (e) {}
      return r.then(function (a) {
        if (!a.ok || typeof a.clone !== "function") return a;
        return a.clone().json().then(function (d) {
          if (mine && key === dataKey()) fresh().list = Array.isArray(d.look) ? d.look : null;
          if (res && w70) { w70.look = Array.isArray(d.look) ? d.look : null; w70.lookAs = LAST70 && LAST70.w === w70 ? LAST70.asis.slice() : []; w70.lookNames = LAST70 && LAST70.w === w70 ? LAST70.names : {}; }
          return a;
        }, function () { return a; });
      });
    };
    w.r11 = true; W.authFetch = w;
  })();
  wrap("_az80Body", function (orig, a) {
    var s = a[0], l = fresh();
    if (l.asis.length) s = Object.assign({}, s, { as_is: l.asis });
    return orig.call(this, s);
  });

  /* ------------------------------------------------------------------ analyse my data: six more kinds */
  var AIMS = [
    ["raters", "Check agreement between several raters", "Do three markers give the same essays the same scores?"],
    ["equivalent", "Show that two groups are the same", "Does the online class do as well as the one in the room?"],
    ["ancova", "Compare groups that started at different levels", "Did the new lessons help, with the first test held equal?"],
    ["accuracy", "Judge a test against the truth", "How well does a quick test find the people who are really ill?"],
    ["survival", "See how long until something happens", "How many weeks until people drop out, in each group?"],
    ["meta", "Put several studies together", "What do all the trials say when they are taken as one (a meta-analysis)?"]
  ];
  var WHAT = {
    raters: "Each rater has a column, each case a row. It shows how far their scores can stand in for one another.",
    equivalent: "“No significant difference” doesn’t show that two groups are the same. This does: it asks whether the difference is smaller than one that would matter.",
    ancova: "Groups that began at different scores are compared as if they had all started level.",
    accuracy: "It counts how many of those who have the condition the test finds, and how many of those without it the test clears.",
    survival: "People who had not reached the end when you stopped looking still count, up to that day.",
    meta: "One row for each study: its name in one column, its figures in the others. Every study must have measured the same thing."
  };
  var SLOTS = {
    raters: [["items", "The raters", true, ["number", "scale", "binary", "category"], "Choose two or more. All scores, or all the same choices."]],
    equivalent: [["y", "What do you want to compare?", false, ["number", "scale"], "A score, a number or a rating."], ["group", "Between which two groups?", false, ["binary"], "For example the class they were in."]],
    ancova: [["y", "The outcome", false, ["number", "scale"], "For example the test at the end."], ["group", "The groups", false, ["binary", "category"], "For example the way they were taught."], ["z", "Hold this equal", true, ["number", "scale"], "For example the test before the lessons."]],
    accuracy: [["x", "The test being judged", false, ["binary", "category", "number", "scale"], "Its result, or its score."], ["y", "The truth", false, ["binary"], "What the best check there is found, for example the doctor’s finding."]],
    survival: [["time", "How long each person was followed", false, ["number", "scale"], "In days, weeks, months or years."], ["event_col", "Did it happen?", false, ["binary"], "Yes if it happened, No if it had not when you stopped looking."], ["group", "Compare groups, if you want to", false, ["binary", "category"], "Leave it empty for everyone together."]],
    meta: []
  };
  var MEAS = [
    ["RR", "Risk ratio", ["a", "b", "c", "d"]], ["OR", "Odds ratio", ["a", "b", "c", "d"]], ["RD", "Risk difference", ["a", "b", "c", "d"]],
    ["MD", "Difference in means (everyone used the same scale)", ["m1", "sd1", "n1", "m2", "sd2", "n2"]], ["SMD", "Difference in means (different scales)", ["m1", "sd1", "n1", "m2", "sd2", "n2"]],
    ["COR", "Correlation", ["r", "n"]], ["EST", "A result and its standard error", ["est", "se"]]
  ];
  var FIG = {
    a: "First group: how many had the outcome", b: "First group: how many did not", c: "Second group: how many had the outcome", d: "Second group: how many did not",
    m1: "First group: mean", sd1: "First group: standard deviation", n1: "First group: number of people", m2: "Second group: mean", sd2: "Second group: standard deviation", n2: "Second group: number of people",
    r: "The correlation", n: "The number of people", est: "The result", se: "Its standard error"
  };
  var GROUPS = [["Start here", ["describe"]], ["Compare", ["compare", "change", "twoway", "against", "ancova", "equivalent"]], ["Find links and predict", ["associate", "relate", "partial", "predict", "risk", "mediate"]],
    ["Check a scale, raters or a test", ["reliability", "factor", "agree", "raters", "accuracy"]], ["Time, and other studies", ["survival", "meta"]]];
  function mine(a) { return has(WHAT, a); }
  function one(v) { return Array.isArray(v) ? v[0] : v; }
  function aimOf(k) { return AZ80_AIMS.filter(function (a) { return a[0] === k; })[0]; }
  function measure() { var m = AZ80.sel.measure; return MEAS.filter(function (x) { return x[0] === m; })[0] || MEAS[0]; }
  function cats(id) { var c = _az80Col(id); return c && c.cats ? c.cats.map(function (x) { return [x[0], x[1]]; }) : []; }
  var YES = /^(?:yes|y|true|1|positive|pos|present|ill|sick|died|dead|dropped out|event|s[ií]|oui|sim|نعم|是|हाँ)$/i;
  function yesOf(id) { var c = cats(id), y = c.filter(function (x) { return YES.test(String(x[0]).trim()); })[0]; return y ? y[0] : c.length ? c[c.length - 1][0] : ""; }
  function picked(id, v) { return cats(id).some(function (x) { return x[0] === v; }) ? v : yesOf(id); }
  function needOf(a) { return a === "meta" ? measure()[2] : []; }
  function metaCols() { return AZ80.cols.filter(function (c) { return c.kind === "number" || c.kind === "scale" || (c.cats || []).every(function (x) { return !isNaN(parseFloat(x[0])); }) && (c.cats || []).length; }); }
  function metaGuess() {                         // the figures in the order of the file, when there are just as many as are needed
    var need = needOf("meta"), cs = metaCols(), t = AZ80.sel;
    if (need.some(function (k) { return t[k]; })) return;
    if (cs.length === need.length) need.forEach(function (k, i) { t[k] = cs[i].id; });
  }

  function addAims() {
    if (typeof AZ80_AIMS === "undefined" || typeof AZ80_SLOTS === "undefined" || AZ80_SLOTS.raters) return;
    var at = AZ80_AIMS.length && AZ80_AIMS[AZ80_AIMS.length - 1][0] === "describe" ? AZ80_AIMS.length - 1 : AZ80_AIMS.length;
    Array.prototype.splice.apply(AZ80_AIMS, [at, 0].concat(AIMS));
    Object.keys(SLOTS).forEach(function (k) { AZ80_SLOTS[k] = SLOTS[k]; });
    wrap("_az80Spec", function (orig, args) {
      var a = AZ80.aim, t = AZ80.sel;
      if (!mine(a)) return orig.apply(this, args);
      var n = { aim: a, scores: AZ80.scores, labels: AZ80.labels };
      if (a === "raters") n.items = t.items || [];
      if (a === "equivalent") { n.y = one(t.y); n.group = one(t.group); n.margin = num(t.margin); }
      if (a === "ancova") { n.y = one(t.y); n.group = one(t.group); n.z = (t.z || []).filter(function (v) { return v !== t.y && v !== t.group; }); }
      if (a === "accuracy") { n.x = one(t.x); n.y = one(t.y); n.event = picked(n.y, t.event); if (cats(n.x).length === 2) n.exposed = picked(n.x, t.exposed); }
      if (a === "survival") { n.time = one(t.time); n.event_col = one(t.event_col); n.event = picked(n.event_col, t.event); if (one(t.group)) n.group = one(t.group); }
      if (a === "meta") { n.measure = measure()[0]; needOf(a).forEach(function (k) { n[k] = t[k]; }); }
      return n;
    });
    wrap("_az80Ready", function (orig, args) {
      var a = AZ80.aim, t = AZ80.sel;
      if (!mine(a)) return orig.apply(this, args);
      if (!(AZ80.file || AZ80.survey) || !AZ80.cols.length) return false;
      if (a === "raters") return (t.items || []).length >= 2;
      if (a === "equivalent") return !!(t.y && t.group && t.y !== t.group && num(t.margin) > 0);
      if (a === "ancova") return !!(t.y && t.group && (t.z || []).filter(function (v) { return v !== t.y && v !== t.group; }).length);
      if (a === "accuracy") return !!(t.x && t.y && t.x !== t.y);
      if (a === "survival") return !!(t.time && t.event_col && t.time !== t.event_col);
      var k = needOf(a), vs = k.map(function (x) { return t[x]; });
      return vs.every(Boolean) && vs.every(function (v, i) { return vs.indexOf(v) === i; });
    });
    wrap("_az80Question", function (orig, args) {
      var a = AZ80.aim, t = AZ80.sel, nm = function (v) { return _az80Name(one(v)); }, list = function (vs) { return (vs || []).map(nm).join(", "); };
      if (!mine(a)) return orig.apply(this, args);
      if (a === "raters") return T("Do they agree? {a}", { a: list(t.items) });
      if (a === "equivalent") return T("Is {y} the same by {g}, within {m}?", { y: nm(t.y), g: nm(t.group), m: t.margin });
      if (a === "ancova") return T("{y} by {g}, with {z} held equal", { y: nm(t.y), g: nm(t.group), z: list(t.z) });
      if (a === "accuracy") return T("{x} judged against {y}", { x: nm(t.x), y: nm(t.y) });
      if (a === "survival") return t.group ? T("How long until {e}, by {g}", { e: nm(t.event_col), g: nm(t.group) }) : T("How long until {e}", { e: nm(t.event_col) });
      return T("The studies taken together");
    });
  }
  function num(v) { var x = parseFloat(String(v == null ? "" : v).replace(",", ".")); return isFinite(x) ? Math.abs(x) : NaN; }

  function row(attrs, on, name, small, box) {
    return '<button type="button" class="home-row cw75-kind' + (box ? " cw78-box" : "") + (on ? " on" : "") + '" role="' + (box ? "checkbox" : "radio") + '" aria-checked="' + !!on + '" ' + attrs + '><span class="hr-txt"><strong>' + esc(name) + "</strong>" +
      (small ? "<small>" + esc(small) + "</small>" : "") + '</span><span class="b75-mark cw75-mark" aria-hidden="true"></span></button>';
  }
  function choice(id, head, hint, id2, now, act) {   // which of two answers
    return '<div class="az80-slot notranslate"><p class="cw78-gh" id="' + id + '">' + H(head) + (hint ? '<small class="az80-hint">' + H(hint) + "</small>" : "") + '</p><div class="home-list cw75-kinds" role="radiogroup" aria-labelledby="' + id + '">' +
      cats(id2).map(function (c) { return row(act + ' data-k="' + esc(c[0]) + '"', now === c[0], c[0], c[1] === 1 ? T("1 person") : T("{n} people", { n: c[1] })); }).join("") + "</div></div>";
  }
  function metaCard() {
    metaGuess();
    var m = measure(), cs = metaCols(), t = AZ80.sel;
    return '<section class="cw75-card az80-card notranslate" aria-labelledby="az80H3"><h3 class="cw75-h" id="az80H3">' + H("The studies’ figures") + '</h3><p class="r11-lead">' + H(WHAT.meta) + "</p>" +
      '<label class="field-label az80-lab" for="r11Meas">' + H("What did the studies measure?") + '</label><select id="r11Meas" class="input-field az80-sel" data-r11-sel="measure">' + MEAS.map(function (x) { return '<option value="' + x[0] + '"' + (x === m ? " selected" : "") + ">" + H(x[1]) + "</option>"; }).join("") + "</select>" +
      m[2].map(function (k) {
        return '<label class="field-label az80-lab" for="r11F_' + k + '">' + H(FIG[k]) + '</label><select id="r11F_' + k + '" class="input-field az80-sel" data-r11-sel="' + k + '"><option value="">' + H("Choose its column") + "</option>" +
          cs.map(function (c) { return '<option value="' + esc(c.id) + '"' + (t[k] === c.id ? " selected" : "") + ">" + esc(_az80Name(c.id)) + "</option>"; }).join("") + "</select>";
      }).join("") + '<p class="r11-rule">' + H("Check that each figure points at its own column. The studies’ names are found by themselves.") + "</p></section>";
  }
  wrap("_az80SlotCard", function (orig, args) {
    var a = AZ80.aim, t = AZ80.sel;
    if (!mine(a)) return orig.apply(this, args);
    if (a === "meta") return metaCard();
    var f = frag(orig.apply(this, args)), s = f.content.firstElementChild, add = "";
    s.querySelector(".cw75-h").insertAdjacentHTML("afterend", '<p class="r11-lead notranslate">' + H(WHAT[a]) + "</p>");
    if (a === "equivalent") add = '<div class="notranslate"><label class="field-label az80-lab" for="r11Margin">' + H("The largest difference that would not matter") + '</label><small class="r11-small" id="r11MarginH">' + H("In the score’s own units, for example 2 marks. Choose it before you look at the results, and say why in your methods.") +
      '</small><input id="r11Margin" class="input-field" inputmode="decimal" autocomplete="off" data-az-text="margin" aria-describedby="r11MarginH" value="' + esc(t.margin == null ? "" : t.margin) + '"></div>';
    if (a === "accuracy") {
      if (t.x && cats(t.x).length === 2) add += choice("r11Exp", "Which result means that the test says yes?", "", t.x, picked(t.x, t.exposed), 'data-r11="exposed"');
      if (t.y) add += choice("r11Ev", "Which answer means that they really have it?", "", t.y, picked(t.y, t.event), 'data-r11="event"');
    }
    if (a === "survival" && t.event_col) add += choice("r11Ev", "Which answer means that it happened?", "", t.event_col, picked(t.event_col, t.event), 'data-r11="event"');
    if (a === "survival" && t.group) add += '<button type="button" class="az80-link notranslate" data-az="clear" data-slot="group">' + H("Everyone together: no groups") + "</button>";
    s.insertAdjacentHTML("beforeend", add);
    return f.innerHTML;
  });

  // the kinds in groups; once one is chosen, only it shows, with the others one press away
  var AIMS_OPEN = false;
  wrap("_az80AimCard", function () {
    var cur = AZ80.aim && aimOf(AZ80.aim), left = AZ80_AIMS.map(function (a) { return a[0]; }), btn = function (a) { return row('data-az="aim" data-k="' + a[0] + '"', AZ80.aim === a[0], a[1], a[2]); };
    var h = '<section class="cw75-card az80-card" aria-labelledby="az80H2"><h3 class="cw75-h" id="az80H2">What do you want to find out?</h3>';
    if (cur && !AIMS_OPEN) return h + '<div class="home-list cw75-kinds" role="radiogroup" aria-labelledby="az80H2">' + btn(cur) + '</div><button type="button" class="az80-link notranslate" data-r11="aims" aria-expanded="false">' + H("See all {n} kinds", { n: left.length }) + "</button></section>";
    h += '<div role="radiogroup" aria-labelledby="az80H2">';
    GROUPS.concat([["More", null]]).forEach(function (g, i) {
      var ks = g[1] ? g[1].filter(function (k) { return left.indexOf(k) >= 0; }) : left.slice();
      left = left.filter(function (k) { return ks.indexOf(k) < 0; });
      if (ks.length) h += '<p class="cw78-gh notranslate" id="r11G' + i + '">' + H(g[0]) + '</p><div class="home-list cw75-kinds" role="group" aria-labelledby="r11G' + i + '">' + ks.map(aimOf).map(btn).join("") + "</div>";
    });
    return h + "</div></section>";
  });

  // the test named before it is run is the one that is run: 11 compares averages by Welch's test, whatever the spreads
  wrap("_az80Guess", function (orig, args) {
    var g = orig.apply(this, args);
    if (g && g[0] === "Independent-samples t-test") return ["Welch’s t-test", "a measured amount in two groups, whether or not they spread alike (Mann–Whitney U if a small group is far from normal)"];
    if (g && g[0] === "One-way ANOVA") return ["Welch’s ANOVA", "a measured amount in three or more groups, whether or not they spread alike (Kruskal–Wallis if a small group is far from normal)"];
    return g;
  });
  wrap("g80TestOthers", function (orig, args) {
    var rows = orig.apply(this, args) || [], r = args[0] || {}, lev = (r.assumptions || []).filter(function (a) { return /spread|variance/i.test(a.name || ""); })[0];
    if (r.suggested === "welch" || r.suggested === "welch_anova") rows.forEach(function (x) {
      if (x[0] !== "t_ind" && x[0] !== "anova") return;
      if (lev && !lev.ok) { x[2] = "limit"; x[3] = "The groups’ spreads differ here, so its p-value may not be right."; }
      else { x[2] = "also"; x[3] = "It takes for granted that the groups spread alike. When they don’t and one group is larger, it finds differences that aren’t there."; }
    });
    return rows;
  });

  wrap("_az80Result", function (orig, args) {
    var e = args[0] || {}, i = args[1], html = orig.apply(this, args), f = frag(html), a = f.content.firstElementChild, block, at;
    if (!a) return html;
    block = sureHtml(e.sure, "analysis", "az" + (e.at || i));
    (e.charts || []).forEach(function (c, j) { if (c.kind === "forest") block += forest(c); if (c.kind === "steps") block += steps(c); });
    if (!block) return html;
    at = a.querySelector(".cw78-sum") || a.querySelector(".az80-apa") || a.querySelector(".az80-q");
    at.insertAdjacentHTML("afterend", block);
    return f.innerHTML;
  });
  wrap("_az80Draw", function (orig, args) {
    var r = orig.apply(this, args), page = $("analysePage"), l = fresh();
    if (!page) return r;
    needWords();
    if (l.list && AZ80.cols.length && !AZ80.reading) {
      var first = page.querySelector(".az80-card");
      if (first) first.insertAdjacentHTML("afterend", lookHtml(l.list, { asis: l.asis, names: l.names, all: l.all, act: "asis", studies: AZ80.aim === "meta" }));
    }
    swap(page);
    return r;
  });
  wrap("_az80Click", function (orig, args) {
    var e = args[0], b = e.target && e.target.closest ? e.target.closest("[data-az],[data-r11]") : null, k = b && b.getAttribute("data-r11"), a = b && b.getAttribute("data-az");
    if (!b || b.disabled) return;
    if (k === "aims") { AIMS_OPEN = true; _az80Draw(); return _az80Refocus('[data-az="aim"][data-k="' + AZ80.aim + '"]'); }
    if (k === "event" || k === "exposed") { AZ80.sel[k] = b.getAttribute("data-k"); _az80Draw(); return _az80Refocus('[data-r11="' + k + '"][data-k="' + CSS.escape(AZ80.sel[k]) + '"]'); }
    if (k === "look-all") { LOOK.all = !LOOK.all; _az80Draw(); return _az80Refocus('[data-r11="look-all"]'); }
    if (k === "asis") { flip(fresh(), b.getAttribute("data-col"), b.getAttribute("data-name")); _az80Read(); return; }
    if (a === "aim") AIMS_OPEN = false;
    if (a === "sel") {                           // a list whose ticks 8.0 doesn't know as a list ("Hold these equal"): each press adds or takes away
      var slot = b.getAttribute("data-slot"), def = (AZ80_SLOTS[AZ80.aim] || []).filter(function (s) { return s[0] === slot; })[0], id = b.getAttribute("data-id");
      if (def && def[2] && ["x", "items", "vars", "reverse"].indexOf(slot) < 0) {
        var v = Array.isArray(AZ80.sel[slot]) ? AZ80.sel[slot].slice() : [], n = v.indexOf(id);
        if (n >= 0) v.splice(n, 1); else v.push(id);
        AZ80.sel[slot] = v; AZ80.err = ""; _az80Draw();
        return _az80Refocus('[data-az="sel"][data-slot="' + slot + '"][data-id="' + id + '"]');
      }
    }
    return orig.apply(this, args);
  });
  wrap("_az80Change", function (orig, args) {
    var t = args[0].target, k = t && t.getAttribute && t.getAttribute("data-r11-sel");
    if (!k) return orig.apply(this, args);
    if (k === "measure") { AZ80.sel = { measure: t.value }; } else AZ80.sel[k] = t.value || undefined;
    AZ80.err = ""; _az80Draw(); _az80Refocus("#" + CSS.escape(t.id));
  });

  /* ------------------------------------------------------------------ two pictures: several studies, and how long until */
  var HUES = 4;
  function cut(s, n) { s = String(s); return s.length > n ? s.slice(0, n - 1) + "…" : s; }
  function short(x) { var a = Math.abs(x); return a >= 1000 ? Math.round(x).toString() : a >= 100 ? x.toFixed(0) : a >= 10 ? x.toFixed(1).replace(/\.0$/, "") : x.toFixed(2); }
  function tidyTicks(lo, hi, log) {
    var out = [], c;
    if (log) { [.01, .02, .05, .1, .2, .5, 1, 2, 5, 10, 20, 50, 100].forEach(function (x) { if (x >= lo && x <= hi) out.push(x); }); while (out.length > 6) out = out.filter(function (x, i) { return x === 1 || i % 2 === 0; }); return out; }
    c = Math.pow(10, Math.floor(Math.log10((hi - lo) / 4 || 1))); c *= (hi - lo) / c > 20 ? 5 : (hi - lo) / c > 8 ? 2 : 1;
    for (var x = Math.ceil(lo / c) * c; x <= hi + 1e-9; x += c) out.push(Math.abs(x) < 1e-12 ? 0 : x);
    return out;
  }
  function forest(c) {
    var rows = (c.rows || []).filter(function (r) { return isFinite(r.est) && isFinite(r.lo) && isFinite(r.hi); }), all = c.all; if (!rows.length) return "";
    var L = 118, R = 104, Wd = 480, rh = 26, top = 8, f = c.log ? Math.log : function (x) { return x; };
    var los = rows.concat(all ? [all] : []).map(function (r) { return f(r.lo); }).concat(f(c.none)), his = rows.concat(all ? [all] : []).map(function (r) { return f(r.hi); }).concat(f(c.none));
    var lo = Math.min.apply(null, los), hi = Math.max.apply(null, his), pad = (hi - lo) * .05 || 1; lo -= pad; hi += pad;
    var X = function (v) { return L + (Wd - L - R) * (Math.max(lo, Math.min(hi, f(v))) - lo) / (hi - lo); };
    var maxw = Math.max.apply(null, rows.map(function (r) { return r.w || 1; })), h = top + (rows.length + (all ? 1 : 0)) * rh + 30, y0 = top + (rows.length + (all ? 1 : 0)) * rh;
    var txt = function (r) { return short(r.est) + " [" + short(r.lo) + ", " + short(r.hi) + "]"; };
    var s = tidyTicks(c.log ? Math.exp(lo) : lo, c.log ? Math.exp(hi) : hi, c.log).map(function (v) { return '<line class="r11-grid" x1="' + X(v).toFixed(1) + '" y1="' + top + '" x2="' + X(v).toFixed(1) + '" y2="' + y0 + '"/><text x="' + X(v).toFixed(1) + '" y="' + (y0 + 15) + '" text-anchor="middle">' + (+v.toFixed(3)) + "</text>"; }).join("");
    s += '<line class="r11-none" x1="' + X(c.none).toFixed(1) + '" y1="' + top + '" x2="' + X(c.none).toFixed(1) + '" y2="' + y0 + '"/>';
    rows.forEach(function (r, i) {
      var y = top + i * rh + rh / 2, q = 4 + 5 * Math.sqrt((r.w || 1) / maxw);
      s += '<g class="r11-row"><title>' + esc(r.label + ": " + txt(r)) + '</title><rect class="r11-hit" x="0" y="' + (y - rh / 2) + '" width="' + Wd + '" height="' + rh + '"/><text x="' + (L - 8) + '" y="' + (y + 4) + '" text-anchor="end">' + esc(cut(r.label, 18)) + '</text><line class="r11-ci" x1="' + X(r.lo).toFixed(1) + '" y1="' + y + '" x2="' + X(r.hi).toFixed(1) + '" y2="' + y + '"/><rect class="r11-sq" x="' + (X(r.est) - q).toFixed(1) + '" y="' + (y - q).toFixed(1) + '" width="' + (2 * q).toFixed(1) + '" height="' + (2 * q).toFixed(1) + '" rx="2"/><text x="' + (Wd - R + 8) + '" y="' + (y + 4) + '">' + esc(txt(r)) + "</text></g>";
    });
    if (all) { var y = top + rows.length * rh + rh / 2; s += '<g class="r11-all"><title>' + esc(T("All together") + ": " + txt(all)) + '</title><text x="' + (L - 8) + '" y="' + (y + 4) + '" text-anchor="end">' + H("All together") + '</text><path d="M' + X(all.lo).toFixed(1) + " " + y + "L" + X(all.est).toFixed(1) + " " + (y - 8) + "L" + X(all.hi).toFixed(1) + " " + y + "L" + X(all.est).toFixed(1) + " " + (y + 8) + 'Z"/><text x="' + (Wd - R + 8) + '" y="' + (y + 4) + '">' + esc(txt(all)) + "</text></g>"; }
    return '<figure class="r11-chart notranslate"><figcaption>' + H("Each study, and all of them together") + "</figcaption>" + svg(Wd, h, s, T("Each study’s result with its likely range, and the average of all {n} at the bottom. The table below has the same figures.", { n: rows.length })) +
      '<p class="r11-rule">' + H("A line that crosses the dashed one could be no effect at all ({x}). A larger square counts for more.", { x: c.none }) + "</p></figure>";
  }
  function svg(w, h, body, label) { return '<div class="r11-svg" dir="ltr"><svg viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + esc(label) + '">' + body + "</svg></div>"; }
  function steps(c) {
    var ls = (c.lines || []).filter(function (l) { return l.points && l.points.length; }).slice(0, HUES); if (!ls.length) return "";
    var L = 44, R = 14, top = 10, Wd = 480, Ht = 220, yb = Ht - 34, end = Math.max.apply(null, ls.map(function (l) { return Math.max(l.end || 0, l.points[l.points.length - 1][0] || 0); })) || 1;
    var X = function (t) { return L + (Wd - L - R) * t / end; }, Y = function (s) { return top + (yb - top) * (1 - s); };
    var s = [0, .25, .5, .75, 1].map(function (v) { return '<line class="r11-grid" x1="' + L + '" y1="' + Y(v) + '" x2="' + (Wd - R) + '" y2="' + Y(v) + '"/><text x="' + (L - 6) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + 100 * v + "%</text>"; }).join("");
    s += tidyTicks(0, end, false).map(function (v) { return '<text x="' + X(v).toFixed(1) + '" y="' + (yb + 16) + '" text-anchor="middle">' + (+v.toFixed(2)) + "</text>"; }).join("");
    ls.forEach(function (l, i) {
      var d = "M" + X(0).toFixed(1) + " " + Y(1).toFixed(1), last = 1;
      l.points.forEach(function (p) { d += "H" + X(p[0]).toFixed(1) + "V" + Y(p[1]).toFixed(1); last = p[1]; });
      d += "H" + X(l.end || end).toFixed(1);
      s += '<path class="r11-line r11-c' + (i + 1) + '" d="' + d + '"><title>' + esc(l.label || T("Everyone")) + "</title></path>";
    });
    return '<figure class="r11-chart notranslate"><figcaption>' + H("How many had not reached it yet, over time") + "</figcaption>" + (ls.length > 1 ? '<p class="r11-key">' + ls.map(function (l, i) { return '<span><i class="r11-k' + (i + 1) + '"></i>' + esc(l.label) + "</span>"; }).join("") + "</p>" : "") +
      svg(Wd, Ht, s, T("The share for whom it had not happened yet, from the start to {t}. The table below has the same figures.", { t: short(end) })) + "</figure>";
  }

  /* ------------------------------------------------------------------ results and discussion: the same look at the file */
  wrap("_r70Read", function (orig, args) {
    var e = args[0], w = null; try { w = R70.w; } catch (x) {}
    if (!LAST70 || LAST70.w !== w || LAST70.e !== e) LAST70 = { e: e, t: args[1], w: w, asis: [], names: {} };
    if (typeof FormData !== "undefined" && e instanceof FormData) e.set("as_is", JSON.stringify(LAST70.asis));
    return orig.apply(this, args);
  });
  wrap("_r70Data", function (orig, args) {
    var w = args[0], h = orig.apply(this, args);
    if (!w || !w.vars || !w.vars.length || !w.look) return h;
    var f = frag(h), at = f.content.querySelector(".r70-sum"), again70 = LAST70 && LAST70.w === w && typeof FormData !== "undefined" && LAST70.e instanceof FormData;
    if (!at) return h;
    needWords();
    at.insertAdjacentHTML("afterend", lookHtml(w.look, { asis: w.lookAs || [], names: w.lookNames || {}, all: LOOK.all, act: again70 ? "asis70" : "" }));
    return f.innerHTML;
  });
  wrap("_r70Draw", function (orig, args) { var r = orig.apply(this, args); needWords(); if (R70.view !== "paper") swap($("resPage")); return r; });
  wrap("_r70Click", function (orig, args) {
    var b = args[0].target && args[0].target.closest ? args[0].target.closest("[data-r11]") : null, k = b && b.getAttribute("data-r11");
    if (k === "look-all") { LOOK.all = !LOOK.all; var y = W.scrollY; _r70Draw(); try { W.scrollTo(0, y); } catch (e) {} return; }
    if (k === "asis70" && LAST70) { flip(LAST70, b.getAttribute("data-col"), b.getAttribute("data-name")); return _r70Read(LAST70.e, LAST70.t); }
    return orig.apply(this, args);
  });

  /* ------------------------------------------------------------------ the research report */
  // 8.8's card under a report ("How strong is this evidence?") called four papers "Strong" as soon as one was a review: its
  // facts stay, its rating gives way to this one. A report made before 11 is rated the first time it is opened again.
  function rate(cur) {
    if (cur.sure || cur.r11asked || !navigator.onLine || !(cur.papers || []).length) return;
    cur.r11asked = 1;
    var st = cur.stats || {};
    authFetch("/api/research/sure", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: cur.question, stats: { gaps: st.gaps, second: st.second, second_missing: st.second_missing, registry: !!st.registry },
      papers: cur.papers.map(function (p) { return { n: p.n, design: p.design, people: p.people, kind: p.kind, answer: p.answer, read: p.read, cited: p.cited, year: +p.year || null }; }) }) }, 20000).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      delete cur.r11asked;
      if (!d || !d.sure) { cur.r11asked = 1; return; }
      cur.sure = d.sure; (d.papers || []).forEach(function (x) { cur.papers.forEach(function (p) { if (p.n === x.n) p.sure = x.sure; }); });
      try { var past = _rsGet("past", []); past.forEach(function (p, i) { if (p && p.at === cur.at) past[i] = cur; }); _rsSet("past", past); } catch (e) {}
      if (RS.cur === cur) _rsRender();
    }).catch(function () {});
  }
  function wrapReport() {                        // after 8.8 has put its card there, so called from start()
    wrap("_rsRender", function (orig, args) {
      var r = orig.apply(this, args);
      try {
        needWords();
        var box = $("rsReport"), cur = RS.cur, h = cur && sureHtml(cur.sure, "research", "rs" + cur.at), old = box && box.querySelector(".x88-ev");
        if (box && h) box.insertAdjacentHTML("afterbegin", h);
        else if (box && cur) rate(cur);
        if (old && old.querySelector(".x88-ev-level")) {
          old.querySelector(".x88-ev-level").remove();
          old.querySelector(".rs-h").textContent = "The papers behind it";
          old.querySelectorAll(".x88-ev-rows > div").forEach(function (d) { if (/^(?:Consistency of findings|Checked against the papers)$/.test(d.firstChild.textContent)) d.remove(); });
        }
        var meta = $("rsOutMeta"), some = cur ? (cur.papers || []).filter(function (p) { return p.read; }) : [], ab = some.filter(function (p) { return p.read === "abstract"; }).length;
        if (meta && ab) meta.textContent = meta.textContent.replace("every sentence checked against its paper", ab === some.length ? "every sentence checked against its paper’s abstract" : "every sentence checked against its paper or its abstract");
        ["rsOutMeta", "rsReport", "rsEvidence", "rsRefs"].forEach(function (i) { swap($(i)); });
      } catch (e) {}
      return r;
    });
  }
  wrap("_rsEvidenceHtml", function (orig, args) {
    var ps = (args[0] || {}).papers || [], h = orig.apply(this, args);
    if (!ps.some(function (p) { return p.sure; })) return h;
    var f = frag(h);
    f.content.querySelectorAll('td[data-l="Design"]').forEach(function (td, i) { var s = ps[i] && ps[i].sure; if (s && s.why_t && s.why_t[0]) td.insertAdjacentHTML("beforeend", '<small class="r11-show notranslate">' + esc(said(s.why_t[0])) + "</small>"); });
    return f.innerHTML;
  });
  wrap("rsCard", function (orig, args) {
    var r = orig.apply(this, args);
    try {
      var p = _rsPaper(args[1]), at = $("rsCardBody") && $("rsCardBody").querySelector(".rs-card-acts");
      needWords();
      if (p && p.sure && at) at.insertAdjacentHTML("beforebegin", '<div class="r11-kind notranslate"><p class="rs-card-l">' + H("What this kind of study can show") + "</p>" + ul(p.sure.why_t, "r11-why") + "</div>");
      swap($("rsCardBack"));
    } catch (e) {}
    return r;
  });
  // citations the checker isn't sure are citations stand apart from the ones that surely have no reference
  wrap("_cc66Render", function (orig, args) {
    var r = orig.apply(this, args), e = args[0] || {}, os = e.orphans || [];
    try {
      var h = $("ccOrphH"), l = h && h.parentNode.querySelector(".cc66-orphans");
      if (l && os.some(function (o) { return o.maybe; })) {
        needWords();
        var li = Array.prototype.slice.call(l.children), u = D.createElement("ul"); u.className = "cc66-orphans";
        os.forEach(function (o, i) { if (o.maybe && li[i]) u.appendChild(li[i]); });
        var p = D.createElement("p"); p.className = "rs-note cc66-note notranslate"; p.textContent = T("These may be citations, or only a year in brackets. Look at each one.");
        h.parentNode.appendChild(p); h.parentNode.appendChild(u);
        if (!l.children.length) { l.previousElementSibling.remove(); l.remove(); h.classList.add("notranslate"); h.textContent = T("To look at yourself"); }
      }
      needWords(); swap($("ccOut"));
    } catch (x) {}
    return r;
  });

  /* ------------------------------------------------------------------ sample size: five more kinds of study, worked out here */
  var P = (function () {
    var LG = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, .1208650973866179e-2, -.5395239384953e-5];
    function lg(x) { if (x > 20) return (x - .5) * Math.log(x) - x + .5 * Math.log(2 * Math.PI) + 1 / (12 * x) - 1 / (360 * x * x * x) + 1 / (1260 * Math.pow(x, 5)); var y = x, t = x + 5.5, s = 1.000000000190015; t -= (x + .5) * Math.log(t); LG.forEach(function (c) { s += c / ++y; }); return -t + Math.log(2.5066282746310005 * s / x); }
    function frac(a, b, x) {                     // the continued fraction of the incomplete beta (Lentz)
      var tiny = 1e-300, c = 1, d = 1 - (a + b) * x / (a + 1), h, m, aa; if (Math.abs(d) < tiny) d = tiny; d = 1 / d; h = d;
      for (m = 1; m < 3000; m++) {
        aa = m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m)); d = 1 + aa * d; if (Math.abs(d) < tiny) d = tiny; c = 1 + aa / c; if (Math.abs(c) < tiny) c = tiny; d = 1 / d; h *= d * c;
        aa = -(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1)); d = 1 + aa * d; if (Math.abs(d) < tiny) d = tiny; c = 1 + aa / c; if (Math.abs(c) < tiny) c = tiny; d = 1 / d; aa = d * c; h *= aa;
        if (Math.abs(aa - 1) < 1e-14) break;
      }
      return h;
    }
    function ib(a, b, x) { if (x <= 0) return 0; if (x >= 1) return 1; var f = Math.exp(lg(a + b) - lg(a) - lg(b) + a * Math.log(x) + b * Math.log1p(-x)); return x < (a + 1) / (a + b + 2) ? f * frac(a, b, x) / a : 1 - f * frac(b, a, 1 - x) / b; }
    function gq(a, x) {                          // the upper incomplete gamma
      if (x <= 0) return 1; var i, n, f = Math.exp(-x + a * Math.log(x) - lg(a));
      if (x < a + 1) { var s = 1 / a, t = s; n = a; for (i = 0; i < 5000; i++) { t *= x / ++n; s += t; if (t < s * 1e-15) break; } return 1 - s * f; }
      var b = x + 1 - a, c = 1e300, d = 1 / b, h = d, an, de; for (i = 1; i < 5000; i++) { an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; de = d * c; h *= de; if (Math.abs(de - 1) < 1e-15) break; }
      return f * h;
    }
    function phi(x) { var q = .5 * gq(.5, x * x / 2); return x > 0 ? 1 - q : q; }
    function mix(lam, f) {
      if (lam <= 0) return f(0); var m = Math.floor(lam), w0 = Math.exp(-lam + m * Math.log(lam) - lg(m + 1)), out = w0 * f(m), w = w0, j = m;
      for (;;) { j++; w *= lam / j; out += w * f(j); if (w < 1e-12 || j > m + 5000) break; } w = w0; j = m;
      while (j > 0) { w *= j / lam; j--; out += w * f(j); if (w < 1e-12) break; } return out;
    }
    function nct(t, v, d) {
      if (t < 0) return 1 - nct(-t, v, -d); var x = t * t / (t * t + v); if (x <= 0) return phi(-d); var lam = d * d / 2; if (!lam) return .5 + .5 * ib(.5, v / 2, x);
      var even = mix(lam, function (j) { return ib(j + .5, v / 2, x); }), m = Math.floor(lam), w0 = Math.exp(-lam + m * Math.log(lam) - lg(m + 1.5)), odd = w0 * ib(m + 1, v / 2, x), w = w0, j = m;
      for (;;) { j++; w *= lam / (j + .5); odd += w * ib(j + 1, v / 2, x); if (w < 1e-12 || j > m + 5000) break; } w = w0; j = m;
      while (j > 0) { w *= (j + .5) / lam; j--; odd += w * ib(j + 1, v / 2, x); if (w < 1e-12) break; }
      return Math.min(1, Math.max(0, phi(-d) + .5 * (even + d / Math.SQRT2 * odd)));
    }
    function ncf(f, a, b, lam) { var x = a * f / (a * f + b); return Math.min(1, Math.max(0, 1 - mix(lam / 2, function (j) { return ib(a / 2 + j, b / 2, x); }))); }
    function ncx(x, v, lam) { return Math.min(1, Math.max(0, mix(lam / 2, function (j) { return gq(v / 2 + j, x / 2); }))); }
    function find(f, want, lo, hi) { for (var i = 0; i < 90; i++) { var m = (lo + hi) / 2; if (f(m) > want) lo = m; else hi = m; } return (lo + hi) / 2; }      // f falls
    var seen = {};
    function once(k, f) { return has(seen, k) ? seen[k] : (seen[k] = f()); }
    function tc(v, a) { return once("t" + v + "," + a, function () { return find(function (t) { return ib(v / 2, .5, v / (v + t * t)); }, a, 0, 1e4); }); }
    function fc(p, q, a) { return once("f" + p + "," + q + "," + a, function () { return find(function (f) { return ncf(f, p, q, 0); }, a, 0, 1e5); }); }
    function xc(v, a) { return once("x" + v + "," + a, function () { return find(function (x) { return gq(v / 2, x / 2); }, a, 0, 2e3); }); }
    function power(k, n, es, o) {
      var a = o.alpha, v, t, nc;
      if (k === "two_means" || k === "paired") { v = k === "paired" ? n - 1 : 2 * n - 2; t = tc(v, a); nc = es * Math.sqrt(k === "paired" ? n : n / 2); return 1 - nct(t, v, nc) + nct(-t, v, nc); }
      if (k === "correlation") { t = tc(n - 2, a); var rc = Math.atanh(Math.sqrt(t * t / (t * t + n - 2))), zr = Math.atanh(es) + es / (2 * (n - 1)), s = Math.sqrt(n - 3); return phi((zr - rc) * s) + phi((-zr - rc) * s); }
      if (k === "chi2") return ncx(xc(o.df, a), o.df, n * es * es);
      if (k === "anova") return ncf(fc(o.groups - 1, o.groups * (n - 1), a), o.groups - 1, o.groups * (n - 1), es * es * n * o.groups);
      return ncf(fc(o.m, n - o.m - 1, a), o.m, n - o.m - 1, es * n);          // regression
    }
    var LEAST = { two_means: 2, paired: 3, correlation: 5, chi2: 4, anova: 2, regression: 3 };
    function least(k, es, want, o) {
      var lo = LEAST[k] + (k === "regression" ? o.m : 0), hi = lo * 2, m;
      while (power(k, hi, es, o) < want) { hi *= 2; if (hi > 5e6) return null; }
      while (hi - lo > 1) { m = Math.floor((lo + hi) / 2); if (power(k, m, es, o) < want) lo = m; else hi = m; }
      return power(k, lo, es, o) >= want ? lo : hi;
    }
    function detect(k, n, want, o) {
      var lo = 1e-4, hi = k === "correlation" ? .999 : 10, m, i; if (n < LEAST[k] + 1 || power(k, n, hi, o) < want) return null;
      for (i = 0; i < 40; i++) { m = (lo + hi) / 2; if (power(k, n, m, o) < want) lo = m; else hi = m; } return hi;
    }
    return { power: power, least: least, detect: detect };
  })();
  W.R11P = P;
  var KINDS = [
    ["paired", "The same people, before and after", "For example a test before the lessons and the same test after."],
    ["anova", "Comparing three or more groups’ averages", "For example three ways of teaching."],
    ["chi2", "Two questions with answers in groups", "For example whether men and women choose differently."],
    ["regression", "What predicts a score", "For example age, hours of study and attendance."],
    ["logistic", "What predicts a yes or no", "For example what goes with passing."]
  ];
  var SIZE = { paired: ["d", [.2, .5, .8]], two_means: ["d", [.2, .5, .8]], correlation: ["r", [.1, .3, .5]], anova: ["f", [.1, .25, .4]], chi2: ["w", [.1, .3, .5]], regression: ["f²", [.02, .15, .35]] };
  function kindOf(k) { return KINDS.filter(function (x) { return x[0] === k; })[0]; }
  function sizeWord(k, es) { var b = SIZE[k][1]; return es > b[2] * 1.6 ? "very large" : es >= b[2] ? "large" : es >= b[1] ? "medium" : es >= b[0] ? "small" : "very small"; }   // the cut-offs Analyse my data uses (size_d and the rest)
  function dot(x, d) { return x.toFixed(d == null ? 2 : d).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "").replace(/^0\./, "."); }
  function whole(k, lo, hi) { var x = Math.round(parseFloat(String(SS80.v[k]).replace(",", "."))); return x >= lo && x <= hi ? x : null; }
  function effect(k) {
    var v = SS80.v.r11_es, own = parseFloat(String(SS80.v.r11_own || "").replace(",", "."));
    if (v === "own") return own > .005 && own < 10 ? own : null;
    return SIZE[k][1][{ small: 0, medium: 1, large: 2 }[v] == null ? 1 : { small: 0, medium: 1, large: 2 }[v]];
  }
  function sizeAnswer(k) {
    var a = +SS80.v.alpha || .05, pw = +SS80.v.power || .8, o = { alpha: a }, es, n, what, tail = "", steps = [], m;
    if (k === "logistic") {
      var p = parseFloat(String(SS80.v.r11_p).replace(",", ".")) / 100; m = whole("r11_m", 1, 60);
      if (!m || !(p > 0 && p < 1)) return null;
      p = Math.min(p, 1 - p); n = Math.ceil(10 * m / p - 1e-9);
      return { n: n, raw: n, refs: ["peduzzi"], steps: ["n = 10 × " + m + " / " + dot(p, 3) + " = " + n],
        write: "The sample size was set so that the less common outcome would have at least 10 people for each of the " + m + (m === 1 ? " predictor" : " predictors") + " (Peduzzi et al., 1996): " + n + " participants were needed." };
    }
    es = effect(k); if (!es) return null;
    if (k === "anova") { o.groups = whole("r11_g", 3, 20); if (!o.groups) return null; what = "comparing the averages of " + o.groups + " groups"; }
    if (k === "paired") what = "comparing the same people before and after";
    if (k === "chi2") { var r = whole("r11_r", 2, 20), c = whole("r11_c", 2, 20); if (!r || !c) return null; o.df = (r - 1) * (c - 1); what = "a chi-square test with " + o.df + (o.df === 1 ? " degree" : " degrees") + " of freedom"; }
    if (k === "regression") { m = o.m = whole("r11_m", 1, 60); if (!m) return null; what = "a multiple regression with " + m + (m === 1 ? " predictor" : " predictors"); }
    n = P.least(k, es, pw, o); if (!n) return null;
    var each = n; if (k === "anova") { n = each * o.groups; tail = " (" + each + " in each group)"; }
    steps.push(SIZE[k][0] + " = " + dot(es, 3) + ", α = " + dot(a) + ", power = " + Math.round(100 * pw) + "%" + (o.df ? ", df = " + o.df : "") + (o.m ? ", predictors = " + o.m : "") + (o.groups ? ", groups = " + o.groups : ""));
    steps.push("n = " + (k === "anova" ? each + " × " + o.groups + " = " : "") + n);
    return { n: n, raw: n, each: each, refs: ["cohen"], steps: steps,
      write: "The sample size was worked out for " + what + " (Cohen, 1988): to detect a " + sizeWord(k, es) + " effect (" + SIZE[k][0] + " = " + dot(es, 3) + ") with " + Math.round(100 * pw) + "% power at a significance level of " + dot(a) + ", " + n + " participants were needed" + tail + "." };
  }
  function sizeFields(k) {
    var h = "", v = SS80.v, d = { r11_g: "3", r11_r: "2", r11_c: "2", r11_m: "3", r11_p: "30", r11_es: "medium" };
    Object.keys(d).forEach(function (x) { if (v[x] == null) v[x] = d[x]; });
    if (k === "anova") h += _ss80Field("r11_g", "How many groups?", "3", "", "numeric");
    if (k === "chi2") h += _ss80Field("r11_r", "How many answers has the first question?", "2", "", "numeric") + _ss80Field("r11_c", "How many answers has the second question?", "2", "", "numeric");
    if (k === "regression" || k === "logistic") h += _ss80Field("r11_m", "How many things will you use to predict it?", "3", "Count each one once: age, sex, hours of study…", "numeric");
    if (k === "logistic") return h + _ss80Field("r11_p", "The share with the rarer answer (%)", "30", "From an earlier study, for example 30 if about 30% pass.");
    h += _ss80Choice("r11_es", "How large a difference or link should it be able to show?", [["small", "Small"], ["medium", "Medium"], ["large", "Large"], ["own", "I’ll type it"]], "medium");
    if (v.r11_es === "own") h += _ss80Field("r11_own", "Its size", "", "The effect size (" + SIZE[k][0] + ") from an earlier study.");
    return h + '<p class="r11-small notranslate">' + H("Take the smallest one that would still matter, not the one you hope for. A smaller one needs more people.") + "</p>";
  }
  function canShow(n) {                          // what a sample drawn for percentages can and can't show about links and differences
    var o = { alpha: .05 }, r = P.detect("correlation", n, .8, o), d = P.detect("two_means", Math.floor(n / 2), .8, o); if (!r || !d) return "";
    r = Math.ceil(100 * r - 1e-9) / 100; d = Math.ceil(100 * d - 1e-9) / 100;
    return '<section class="cw75-card ss80-card r11-can notranslate" aria-label="' + H("What this number can show") + '"><h3 class="cw75-h">' + H("What this number can show") + '</h3><p class="r11-lead">' + H("It tells how close your percentages will be. It doesn’t tell whether you have enough people to find a link or a difference. With {n} people you would very likely find:", { n: n }) + "</p>" +
      '<ul class="r11-l r11-ok"><li>' + H("a link between two scores of r = {r} or stronger ({w});", { r: dot(r), w: sizeWord("correlation", r) }) + "</li><li>" + H("a difference between two equal groups of d = {d} or more ({w}).", { d: dot(d), w: sizeWord("two_means", d) }) + '</li></ul><p class="r11-rule">' +
      H("Smaller ones could be missed. If your study looks for a link or a difference, choose that kind of study above.") + "</p></section>";
  }
  function addKinds() {
    if (typeof SS80_KINDS === "undefined" || SS80_KINDS.some(function (k) { return k[0] === "paired"; })) return;
    var at = SS80_KINDS.map(function (k) { return k[0]; }).indexOf("qual"); if (at < 0) at = SS80_KINDS.length;
    Array.prototype.splice.apply(SS80_KINDS, [at, 0].concat(KINDS));
    SS80_REF.cohen = "Cohen, J. (1988). Statistical power analysis for the behavioral sciences (2nd ed.). Lawrence Erlbaum Associates.";
    SS80_REF.peduzzi = "Peduzzi, P., Concato, J., Kemper, E., Holford, T. R., & Feinstein, A. R. (1996). A simulation study of the number of events per variable in logistic regression analysis. Journal of Clinical Epidemiology, 49(12), 1373–1379.";
    wrap("_ss80Answer", function (orig, args) { var k = SS80.kind; if (!kindOf(k)) return orig.apply(this, args); try { return sizeAnswer(k); } catch (e) { return null; } });
    wrap("_ss80Draw", function (orig, args) {
      var k = SS80.kind, is = kindOf(k), html = is ? sizeFields(k) + (k === "logistic" ? "" : _ss80Choice("alpha", "Significance level", [["0.05", ".05"], ["0.01", ".01"]], "0.05") + _ss80Choice("power", "Power", [["0.8", "80%"], ["0.9", "90%"]], "0.8")) : "";
      var r = orig.apply(this, args), page = $("samplePage"); if (!page) return r;
      needWords();
      var h2 = $("ss80H2"), out = page.querySelector(".ss80-out"), y = W.scrollY, a = null;
      if (html && h2) h2.insertAdjacentHTML("afterend", html);
      if (out && k !== "qual") { try { a = _ss80Answer(); } catch (e) {} }
      if (a && (k === "known" || k === "large")) out.insertAdjacentHTML("afterend", canShow(a.n));
      if (a && /^(?:paired|anova|chi2|regression|means|props|corr)$/.test(k)) out.querySelector(".ss80-n").insertAdjacentHTML("afterend", '<ul class="r11-l r11-why notranslate"><li>' + H("If the difference or link is really that large, a study of this size will show it about {p} times in 100.", { p: Math.round(100 * (+SS80.v.power || .8)) }) + "</li><li>" +
        H("If it is smaller than that, the study may well miss it, and finding nothing won’t mean that nothing is there.") + "</li></ul>");
      if (a && k === "logistic") out.querySelector(".ss80-n").insertAdjacentHTML("afterend", '<ul class="r11-l r11-why notranslate"><li>' + H("That gives at least 10 people with the rarer answer for each of the {m} things you use to predict it.", { m: whole("r11_m", 1, 60) }) + "</li></ul>");
      swap(page);
      try { W.scrollTo(0, y); } catch (e) {}
      return r;
    });
  }

  /* ------------------------------------------------------------------ check my questions: surveys, interview guides, proposals */
  function advice(body) {
    if (!navigator.onLine) return Promise.reject(new Error("You’re offline. The questions are looked at on the server: try again when the internet is back."));
    return authFetch("/api/surveys/advice", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }, 30000).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(d.error || "The questions couldn’t be looked at just now. Try again in a moment."); return d; });
    }, function () { throw new Error("The connection dropped. Try again."); });
  }
  function tip(x, i, o) {                        // one piece of advice; o: {nr (its question's number), fix, go}
    return '<li class="r11-tip">' + (o.nr ? '<b class="r11-nr">' + H("Question {n}", { n: o.nr }) + "</b>" : "") + "<p>" + esc(said(x)) + '</p><p class="r11-try">' + esc(T(x.try_t || x["try"] || "", x.try_v || {})) + "</p>" +
      (o.fix || o.go ? '<p class="r11-acts">' + (o.fix ? '<button type="button" class="btn btn-secondary" data-r11="fix" data-i="' + i + '">' + H(x.fix.split ? "Make them two questions" : x.fix.consent ? "Put consent words in" : "Change the answers") + "</button>" : "") + (o.go ? '<button type="button" class="az80-link" data-r11="goto" data-i="' + i + '">' + H("Go to the question") + "</button>" : "") + "</p>" : "") + "</li>";
  }
  function verdict(list, minutes) {
    return '<p class="r11-lead' + (list.length ? " r11-warn" : "") + '">' + (list.length ? (list.length === 1 ? H("1 thing to look at.") : H("{n} things to look at.", { n: list.length })) : H("Nothing stands out in these questions.")) +
      (minutes ? " " + (minutes === 1 ? H("It takes about 1 minute to answer.") : H("It takes about {m} minutes to answer.", { m: minutes })) : "") + "</p>";
  }
  var LIMIT = "This finds the faults that can be seen in the words. Try the questions on a few people like the ones you will ask before you use them.";
  var ADV = { b: null, list: null, minutes: 0, busy: false, err: "" };
  function buildForm(b) {                        // the builder's questions, each with its place as its id
    return { title: b.title || "", intro: b.intro || "", consent: b.consentOwn ? b.consent || "" : _v75Consent(b.title), sections: b.parts.map(function (p, i) {
      return { title: p.title || "", scale: p.scale || "", questions: p.qs.map(function (q, j) {
        var rated = q.type === "agree" || q.type === "often";
        return { id: i + "_" + j, type: rated ? "scale" : q.type, text: q.text || "", scale: q.type === "agree" ? (q.mid ? "agreement5" : "agreement") : q.type === "often" ? "frequency" : "",
          options: q.opts ? q.opts.map(function (o) { return o.t; }) : String(q.options || "").split("\n").map(function (s) { return s.trim(); }).filter(Boolean) };
      }).filter(function (q) { return q.text.trim(); }) };
    }) };
  }
  function placeOf(x) { var m = /^(\d+)_(\d+)$/.exec(String(x.q || "")), b = V75.build, p = m && b && b.parts[+m[1]], q = p && p.qs[+m[2]]; if (!q) return null; var n = 0, i; for (i = 0; i < +m[1]; i++) n += b.parts[i].qs.length; return { p: +m[1], q: +m[2], it: q, nr: n + +m[2] + 1 }; }
  function canFix(x, at) { var f = x.fix; return !!f && (f.consent ? true : !at ? false : f.split ? !at.it.id : f.options ? !at.it.opts : false); }      // (a question already online keeps its answers)
  function advHtml() {
    var h = '<section class="v75-card r11-adv notranslate" aria-label="' + H("Check my questions") + '"><h3 class="r11-h">' + H("Check my questions") + "</h3>", l = ADV.b === V75.build ? ADV.list : null;
    if (ADV.err) h += '<p class="r11-lead r11-warn" role="alert">' + H(ADV.err) + "</p>";
    if (l) h += '<div role="status">' + verdict(l, ADV.minutes) + "</div>" + (l.length ? '<ul class="r11-tips">' + l.map(function (x, i) { var at = placeOf(x); return tip(x, i, { nr: at && at.nr, fix: canFix(x, at), go: !!at }); }).join("") + "</ul>" : "") + '<p class="r11-rule">' + H(LIMIT) + "</p>";
    else h += '<p class="r11-lead">' + H("Finds a question that asks two things, one that leans to an answer, and answers that overlap or leave someone out.") + "</p>";
    return h + '<button type="button" class="btn btn-secondary btn-block" data-r11="check"' + (ADV.busy ? " disabled" : "") + ">" + H(ADV.busy ? "Looking…" : l ? "Check again" : "Check my questions") + "</button></section>";
  }
  function advDraw(focus) { var s = D.querySelector("#surveysPage .r11-adv"); if (s) s.outerHTML = advHtml(); if (focus) { var b = D.querySelector("#surveysPage .r11-adv " + focus); if (b) b.focus({ preventScroll: true }); } }
  function advRun() {
    if (ADV.busy) return; var b = V75.build, f = buildForm(b);
    if (!f.sections.some(function (s) { return s.questions.length; })) { ADV.err = "Write at least one question first."; ADV.list = null; return advDraw(); }
    ADV.busy = true; ADV.err = ""; advDraw();
    advice({ form: f }).then(function (d) { ADV.b = b; ADV.list = d.advice || []; ADV.minutes = d.minutes || 0; }, function (e) { ADV.err = e.message; }).then(function () { ADV.busy = false; if (tab() === "surveys" && V75.view === "build") advDraw('[data-r11="check"]'); });
  }
  function advFix(x) {
    var at = placeOf(x), b = V75.build; if (!canFix(x, at)) return;
    if (x.fix.consent) { b.consent = T(x.fix.consent); b.consentOwn = true; }
    else if (x.fix.options) at.it.options = x.fix.options.join("\n");
    else { var two = Object.assign({}, at.it, { text: x.fix.split[1] }); at.it.text = x.fix.split[0]; b.parts[at.p].qs.splice(at.q + 1, 0, two); }
    _v75Save(); _v75Draw(); toast(T("Changed")); advRun();
  }
  wrap("_v75Builder", function (orig, args) {
    var h = orig.apply(this, args), f = frag(h), m = f.content.querySelector("#v75Msg"); if (!m) return h;
    needWords(); m.insertAdjacentHTML("beforebegin", advHtml());
    return f.innerHTML;
  });
  wrap("_v75Draw", function (orig, args) { var r = orig.apply(this, args); needWords(); swap($("surveysPage")); return r; });
  D.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-r11]"); if (!b || b.disabled) return;
    var k = b.getAttribute("data-r11"), x = ADV.list && ADV.list[+b.getAttribute("data-i")];
    if (b.closest("#surveysPage")) {
      if (k === "check") advRun();
      if (k === "fix" && x) advFix(x);
      if (k === "goto" && x) { var at = placeOf(x), q = at && D.querySelector('#surveysPage .v75-qt[data-p="' + at.p + '"][data-q="' + at.q + '"]'); if (q) { q.scrollIntoView({ block: "center" }); q.focus({ preventScroll: true }); } }
    }
    if (k === "guide") guideRun(b);
    if (k === "prop") propRun(b);
  });

  // an interview guide, while it is typed or once it is kept
  function out(b, html) { var o = b.parentNode.querySelector(".r11-out"); if (o) o.innerHTML = html; }
  function show(b, d, name) { out(b, verdict(d.advice || [], d.minutes) + ((d.advice || []).length ? '<ul class="r11-tips">' + d.advice.map(function (x, i) { return tip(x, i, { nr: name ? name(x) : typeof x.q === "number" ? x.q + 1 : 0 }); }).join("") + "</ul>" : "") + '<p class="r11-rule">' + H(LIMIT) + "</p>"); }
  function run(b, body, name) {
    b.disabled = true; out(b, '<p class="r11-lead">' + H("Looking…") + "</p>");
    advice(body).then(function (d) { show(b, d, name); }, function (e) { out(b, '<p class="r11-lead r11-warn">' + H(e.message) + "</p>"); }).then(function () { b.disabled = false; });
  }
  function box(kind, id) { return '<div class="r11-ck notranslate"><button type="button" class="btn btn-secondary btn-block" data-r11="' + kind + '"' + (id == null ? "" : ' data-id="' + esc(id) + '"') + ">" + H("Check these questions") + '</button><div class="r11-out" role="status"></div></div>'; }
  function guideRun(b) {
    var t = $("iv80Qs"), qs = (t ? _iv80Parse(t.value) : IV80.st.guide.qs).map(function (q) { return q.q; });
    if (!qs.length) return out(b, '<p class="r11-lead r11-warn">' + H("Write at least one question first.") + "</p>");
    run(b, { guide: qs });
  }
  wrap("_iv80Draw", function (orig, args) {
    var r = orig.apply(this, args), h = $("iv80H1"); if (!h) { needWords(); swap($("interviewsPage")); return r; }
    needWords(); h.parentNode.insertAdjacentHTML("beforeend", box("guide")); swap($("interviewsPage"));
    return r;
  });
  function propRun(b) {
    var m = citeChatHistory[b.getAttribute("data-id")], p = m && m.proposal, ins = p && p.extras && p.extras.instrument; if (!ins) return;
    if (ins.kind === "guide") return run(b, { guide: [].concat.apply([], (ins.sections || []).map(function (s) { return s.questions || []; })) });
    run(b, { instrument: ins, title: (p.plan || {}).title || "" }, function () { return 0; });
  }
  function props() {
    D.querySelectorAll(".v75-put:not([data-r11p])").forEach(function (d) {
      d.setAttribute("data-r11p", "1");
      var b = d.querySelector('button[onclick^="v75FromChat("],button[onclick^="iv80FromChat("]'), m = b && /\(\s*["']?([\w-]+)["']?/.exec(b.getAttribute("onclick"));
      if (m) { needWords(); d.insertAdjacentHTML("beforebegin", box("prop", m[1])); }
    });
  }

  /* ------------------------------------------------------------------ start */
  function start() {
    wrapReport(); addAims(); addKinds(); needWords(); props();
    var due = 0; try { new MutationObserver(function () { if (!due) due = setTimeout(function () { due = 0; props(); }, 400); }).observe(D.body, { childList: true, subtree: true }); } catch (e) {}
    W.addEventListener("x95lang", function () { needWords(); again(); });
    // what the app draws later on these screens (charts, tables, the cards under a report) is turned as it comes
    var late = 0; try {
      new MutationObserver(function (ms) {
        if (late || !dict()) return;
        var at = "#analysePage,#samplePage,#surveysPage,#interviewsPage,#resPage,#screen-research,#rsCardBack,#ccOut";
        if (ms.some(function (m) { return m.target.closest && (m.target.closest(at) || m.target.querySelector(at)); })) late = setTimeout(function () { late = 0; D.querySelectorAll(at).forEach(function (e) { if (e.id !== "resPage" || R70.view !== "paper") swap(e); }); }, 60);
      }).observe(D.body, { childList: true, subtree: true });
    } catch (e) {}
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", start); else start();
  W.R11 = { sureHtml: sureHtml, lookHtml: lookHtml, forest: forest, steps: steps, T: T, plain: plain };
})();
