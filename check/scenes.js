/* Check files: the screens looked at, by name, and the checks run on them. */
(function () {
  var W = window, D = document, q = new URLSearchParams(location.search), n = q.get("n") || "home";
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  function say(t, done) { try { parent.postMessage({ check: t, done: !!done }, location.origin); } catch (e) {} }
  function press(sel, txt) { var l = [].slice.call(D.querySelectorAll(sel)); if (txt) l = l.filter(function (b) { return b.textContent.indexOf(txt) >= 0; }); if (l[0]) l[0].click(); return !!l[0]; }
  function type(sel, v) { var e = D.querySelector(sel); if (!e) return; e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); }
  var WORK = W.CHECK_WORK;
  function put(w) { localStorage.setItem("x99_rw1", JSON.stringify(w || WORK)); }
  var S = {
    home: function () { switchTab("home"); },
    tools: function () { switchTab("tools"); },
    start: function () { rwOpen("home"); },
    list: function () { rwOpen("home"); },
    work: function () { rwOpen("work"); },
    stage: async function (v) { rwOpen("work"); await wait(200); press('[data-rw="stage"][data-v="' + (v || "aim") + '"]'); }
  };
  var DOC = "Statement of the problem\nMany first-year students fail at least one course.\n\nObjectives\n1. To describe how often students join study groups.\n2. To compare the marks of those who join and those who don’t.\n\nMethodology\nStudy design\nDescriptive cross-sectional survey\n\nTarget population\nFirst-year undergraduate students\n\nSample size\n384\n";
  var CSV = "Age,Hours of study a week,Study group,Mark\n19,12,Yes,68\n20,8,No,55\n18,15,Yes,71\n21,6,No,49\n19,11,Yes,63\n";
  S.way = async function (v) { rwOpen(); await wait(200); if (q.get("file") !== "0" && q.get("a") !== "cancel") W.CHECK_FILE = v === "data" ? new File([CSV], "answers.csv", { type: "text/csv" }) : new File([DOC], "proposal.docx"); W.CHECK_DOC = DOC; press('[data-rw="way"][data-v="' + v + '"]'); await wait(900); };
  S.guide = async function () { await S.stage("methods"); await wait(300); press("#rwGuide"); };
  S.book = function () { return S.way("proposal"); };
  S.end = function () { D.scrollingElement.scrollTop = 1e6; var p = D.getElementById("rwPage"); if (p) p.scrollTop = 1e6; };
  /* the second set of backgrounds, not in the app's files yet */
  var BG = {"hills": {"at": {"p": "50% 40%", "m": "50% 50%", "l": "50% 40%"}, "l": ["#8ec7f4", "#93caf4", "#b0dbf6"], "d": ["#212e5a", "#23305d", "#283869"]}, "clouds": {"at": {"p": "50% 50%", "m": "50% 50%", "l": "50% 50%"}, "l": ["#4fa1ee", "#5eaaf0", "#8bc5f5"], "d": ["#252a59", "#282b5b", "#3c3563"]}, "forest": {"at": {"p": "50% 60%", "m": "50% 60%", "l": "60% 70%"}, "l": ["#9bd5e5", "#a4d9e5", "#b5dfe4"], "d": ["#142748", "#192f4d", "#223d57"]}, "friends": {"at": {"p": "58% 85%", "m": "66% 85%", "l": "92% 85%"}, "l": ["#cdabbd", "#d2acb9", "#f3b7ab"], "d": ["#2b234e", "#2f2550", "#47315c"]}};
  function newPictures() {
    var b = localStorage.getItem("ah94_bg"), t = BG[b]; if (!t) return; var R = "https://raw.githubusercontent.com/derrickachaw407-max/academic-home-web/" + q.get("sha") + "/check/bg/" + b + "-", m = innerWidth >= 700 && innerHeight > innerWidth, st = D.documentElement.style;
    [["l", "light"], ["d", "dark"]].forEach(function (x) { st.setProperty("--pic-" + x[0] + "p", "url(" + R + x[1] + (m ? "-m" : "-p") + ".webp)"); st.setProperty("--pic-" + x[0] + "l", "url(" + R + x[1] + "-l.webp)"); st.setProperty("--pic-top-" + x[0] + "p", t[x[0]][m ? 1 : 0]); st.setProperty("--pic-top-" + x[0] + "l", t[x[0]][2]); });
    st.setProperty("--pic-at-p", t.at[m ? "m" : "p"]); st.setProperty("--pic-at-l", t.at.l);
  }
  /* every line of seven words or more that a person sees, screen by screen */
  function lines(where, seen, out) {
    var w = D.createTreeWalker(D.body, NodeFilter.SHOW_TEXT), t, hosts = new Set();
    while ((t = w.nextNode())) { if (!/[A-Za-z]{2}/.test(t.nodeValue)) continue; var e = t.parentElement; if (!e || /^(SCRIPT|STYLE|TEXTAREA|OPTION|NOSCRIPT)$/.test(e.tagName)) continue; while (e.parentElement && /^inline/.test(getComputedStyle(e).display) && e.parentElement !== D.body && !/^(BUTTON|LABEL)$/.test(e.tagName)) e = e.parentElement; hosts.add(e); }
    hosts.forEach(function (e) { if (!e.getClientRects().length || e.closest("[hidden],[inert]")) return; var c = getComputedStyle(e); if (c.visibility === "hidden" || +c.opacity === 0) return; var r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.right < 0 || r.left > innerWidth) return;
      var own = [].slice.call(e.childNodes).filter(function (n) { return n.nodeType === 3 || (n.nodeType === 1 && /^inline/.test(getComputedStyle(n).display)); }).map(function (n) { return n.nodeType === 3 ? n.nodeValue : n.textContent; }).join("").replace(/\s+/g, " ").trim();
      if (own.split(" ").length < 7 || seen[own] || /updateBar|toast/.test((e.closest("#updateBar,#toast") || {}).id || "")) return; seen[own] = 1; var a = e.closest("[id]"); out.push([where, (a ? "#" + a.id : "") + " " + e.tagName.toLowerCase() + (e.className && e.className.split ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : ""), own]); });
    D.querySelectorAll("input,textarea").forEach(function (e) { if (!e.getClientRects().length || !e.placeholder || e.placeholder.split(" ").length < 7 || seen[e.placeholder]) return; seen[e.placeholder] = 1; out.push([where, (e.id ? "#" + e.id : "") + " placeholder", e.placeholder]); });
  }
  W.CHECK_LINES = lines;
  S.crawl = async function (part) {
    var p = (part || "0/1").split("/"), out = [], seen = {}, fail = [];
    var acts = SEARCH_ACTIONS.map(function (a, i) { return [a[0], a[3], i]; }).filter(function (a) { return a[2] % +p[1] === +p[0]; });
    
    for (var i = 0; i < acts.length; i++) {
      if (/terms of|privacy pol|log out|sign out|install|print|voice typing|full screen|delete/i.test(acts[i][0])) { fail.push("skipped " + acts[i][0]); continue; }
      
      try { parent.postMessage({ check: acts[i][0], now: 1 }, location.origin); } catch (e) {} await wait(5); try { acts[i][1](); } catch (e) { fail.push(acts[i][0] + ": " + e.message); }
      await wait(450); lines(acts[i][0], seen, out);
      try { D.querySelectorAll(".modal-backdrop").forEach(function (b) { b.style.display = "none"; }); switchTab("home"); } catch (e) {} await wait(120);
    }
    say(JSON.stringify(out.map(function (o) { return o.join(" | "); }), null, 0)); if (fail.length) say("did not open: " + fail.join("; ")); say(acts.length + " opened, " + out.length + " lines");
  };
  S.go = async function (v) { SEARCH_ACTIONS.filter(function (x) { return x[0] === v; })[0][3](); await wait(900); };
  /* the guides, one after another, and the tour */
  S.guides = async function () {
    var out = [], seen = {};
    for (var i = 0; i < GUIDES.length; i++) { try { openGuides(); await wait(60); gdShow(GUIDES[i].id); } catch (e) { say("guide " + GUIDES[i].id + ": " + e.message); } await wait(250); lines("guide " + GUIDES[i].id, seen, out); }
    say(GUIDES.length + " guides"); say(JSON.stringify(out.map(function (o) { return o.join(" | "); })));
  };
  /* research writing, each step of each kind, with a piece begun */
  S.flows = async function () {
    var out = [], seen = {}, bad = [];
    var kinds = { manual: "Manual research writing", auto: "Automatic research writing", question: "Research with Ramz" }, keep = null;
    for (var k in kinds) {
      try { var a = SEARCH_ACTIONS.filter(function (x) { return x[0] === kinds[k]; })[0]; if (k === "question") openResearch(); else a[3](); } catch (e) { bad.push(k + " " + e.message); } await wait(500);
      for (var pc of (k === "question" ? [""] : ["essay", "proposal"])) for (var s of ["who", "topic", "help", "details", "study", "aims", "tools", "cover", "plan", "sources", "template", "look", "review", "confirm"]) {
        try { BRIEF50.kind = k; if (BRIEF50.cur && !keep) keep = JSON.parse(JSON.stringify(BRIEF50.cur)); BRIEF50.cur = Object.assign({}, keep); var u = BRIEF50.cur; if (!keep) { bad.push(k + " none"); break; } u.who = u.who || "student"; u.level = u.level || "undergrad"; u.levelGroup = u.levelGroup || "undergrad"; u.topic = "Study groups and marks"; if (pc) { u.piece = pc; u.pieceSet = true; } BRIEF50.step = s; _b50Paint(); } catch (e) { bad.push(k + "/" + pc + "/" + s + " " + e.message.slice(0, 60)); }
        await wait(60); lines(k + "/" + pc + "/" + s, seen, out);
      }
    }
    say(JSON.stringify(out.map(function (o) { return o[0] + " | " + o[2]; }))); say("no step: " + bad.join("; "));
  };
  /* the repairs of earlier rounds, on the new research page (tests/faults, steps 2 to 4) */
  S.faults = async function (v) {
    var $ = function (s) { return D.querySelector(s); }, ok = function (c, m, x) { say((c ? "PASS " : "FAIL ") + m + (c ? "" : " " + JSON.stringify(x))); };
    var write = async function () { rwOpen("write"); await wait(800); $('#rwPage [data-rw="write"][data-v="proposal"]').click(); await wait(1200); };
    var step = async function (s) { BRIEF50.step = s; _b50Paint(); await wait(400); }, fill = function (s, x) { var e = $(s); e.value = x; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); };
    var kept = function () { return JSON.parse(localStorage.getItem("x99_rw1")).works[0].v; };
    if (v === "kept") {
      await write(); var c = BRIEF50.cur; _b75Place(c, "A teaching hospital in a large city"); _p54P(c).population = "Final-year nursing students"; _p54P(c).popSize = "420"; c.lang = c.lang || "English"; BRIEF50.step = "study"; _b50Keep(); _b50Paint(); var id = c.id;
      briefClose(); await wait(700); ok(/teaching hospital/.test(kept().setting || "") && /nursing/.test(kept().population || ""), "Research learns the setting and population", kept());
      rwOpen("write"); await wait(800); var miss = [].map.call(D.querySelectorAll('#rwPage [data-rw="goto"]'), function (x) { return x.textContent; }).join(", "); ok(!/Research setting|Population/.test(miss), "Still missing no longer lists them", miss);
      $('#rwPage [data-rw="write"][data-v="proposal"]').click(); await wait(1200); c = BRIEF50.cur; var p = _p54P(c); ok(c.id === id && /teaching hospital/.test(c.place || "") && p.population === "Final-year nursing students" && p.popSize === "420", "opened again, it carries on", { id: c.id === id, place: c.place, p: p.population, n: p.popSize }); ok(BRIEF50.step === "study", "on the page where it was left", BRIEF50.step);
    } else if (v === "place") {
      await write(); await step("where75"); $("#b75NoPlace").click(); await wait(600); await step("study"); var st = { setting: !!$("#p54-setting"), pop: !!$("#p54-population") }; fill("#p54-population", "Nurses in several hospitals"); $("#b50Next").click(); await wait(900);
      ok(!st.setting && st.pop, "no place: not asked again", st); ok(BRIEF50.step !== "study", "Next goes on without a place", BRIEF50.step);
    } else if (v === "place2") {
      await write(); await step("where75"); fill("#b75Where", "Two district hospitals"); $("#b75Next").click(); await wait(600); await step("where75"); $("#b75NoPlace").click(); await wait(600); await step("study");
      ok(!$("#p54-setting") && !_p54P(BRIEF50.cur).setting && !BRIEF50.cur.place, "a place typed first gives way", { s: _p54P(BRIEF50.cur).setting, p: BRIEF50.cur.place }); fill("#p54-population", "Nurses in several hospitals"); _b50Read(); _b50Keep(); briefClose(); await wait(700);
      ok(kept().setting === "Not limited to one place", "Research says it is not limited to one place", kept().setting); await write(); await step("study"); ok(BRIEF50.cur.noPlace === true && !BRIEF50.cur.place && !$("#p54-setting"), "the old place does not come back", { n: BRIEF50.cur.noPlace, p: BRIEF50.cur.place });
    } else {
      var asked = [], f0 = W.fetch; W.fetch = function (u) { asked.push(String(u && u.url || u)); return f0.apply(this, arguments); }; await write(); asked.length = 0; await step("study"); $("#b50Next").click(); await wait(2500);
      ok(BRIEF50.step === "plan" && !asked.filter(function (u) { return /\/api\//.test(u); }).length, "the objectives page asks Ramz nothing", { step: BRIEF50.step, asked: asked });
    }
  };
  (W.CHECK_SCENES || []).forEach(function (f) { f(S, { wait: wait, press: press, type: type, say: say, put: put }); });
  W.CHECK = { S: S, wait: wait, press: press, type: type, say: say, put: put };
  addEventListener("load", async function () {
    for (var i = 0; i < 60 && !(W.switchTab && D.querySelector("#appShell, #x94Main") ); i++) await wait(100);
    await wait(1500);
    newPictures(); try { var a = n.split(":"); await (S[a[0]] || S.home)(a[1]); if (q.get("a") === "end") { await wait(300); S.end(); } } catch (e) { say("scene " + n + " failed: " + e.message); }
    await wait(900);
    say((q.get("i") || "") + " " + n + (W.ERRS.length ? " errors: " + W.ERRS.slice(0, 4).join(" | ") : " ready"), true);
  });
})();
