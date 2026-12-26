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
  var MIN = /^(ar|zh|hi)$/.test(q.get("g") || "") ? 2 : 7;   // in a language with letters of its own, any two English words are a text left behind
  function english(s) { return (s.match(/[A-Za-z][A-Za-z’']{2,}/g) || []).filter(function (w) { return !/^(Ramz|Word|PDFs?|Excel|PowerPoint|Scholar|CSV|APA|Paystack|Academic|Home|Google|Anthropic|WhatsApp|YouTube|Harvard|Vancouver|Chicago|MLA|IEEE|MTN|Telecel|AirtelTigo|Visa|Mastercard|Chrome|Safari|Gmail|Ama|Mensah)$/.test(w); }).length; }
  function lines(where, seen, out) {
    var w = D.createTreeWalker(D.body, NodeFilter.SHOW_TEXT), t, hosts = new Set();
    while ((t = w.nextNode())) { if (!/[A-Za-z]{2}/.test(t.nodeValue)) continue; var e = t.parentElement; if (!e || /^(SCRIPT|STYLE|TEXTAREA|OPTION|NOSCRIPT)$/.test(e.tagName)) continue; while (e.parentElement && /^inline/.test(getComputedStyle(e).display) && e.parentElement !== D.body && !/^(BUTTON|LABEL)$/.test(e.tagName)) e = e.parentElement; hosts.add(e); }
    hosts.forEach(function (e) { if (!e.getClientRects().length || e.closest("[hidden],[inert]")) return; var c = getComputedStyle(e); if (c.visibility === "hidden" || +c.opacity === 0) return; var r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.right < 0 || r.left > innerWidth) return;
      var own = [].slice.call(e.childNodes).filter(function (n) { return n.nodeType === 3 || (n.nodeType === 1 && /^inline/.test(getComputedStyle(n).display)); }).map(function (n) { return n.nodeType === 3 ? n.nodeValue : n.textContent; }).join("").replace(/\s+/g, " ").trim();
      if ((MIN === 2 ? english(own) : own.split(" ").length) < MIN || seen[own] || /updateBar|toast/.test((e.closest("#updateBar,#toast") || {}).id || "")) return; seen[own] = 1; var a = e.closest("[id]"); out.push([where, (a ? "#" + a.id : "") + " " + e.tagName.toLowerCase() + (e.className && e.className.split ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : ""), own]); });
    D.querySelectorAll("input,textarea").forEach(function (e) { if (!e.getClientRects().length || !e.placeholder || (MIN === 2 ? english(e.placeholder) : e.placeholder.split(" ").length) < MIN || seen[e.placeholder]) return; seen[e.placeholder] = 1; out.push([where, (e.id ? "#" + e.id : "") + " placeholder", e.placeholder]); });
  }
  W.CHECK_LINES = lines;
  S.crawl = async function (part) {
    var p = (part || "0/1").split("/"), out = [], seen = {}, fail = [];
    var acts = SEARCH_ACTIONS.map(function (a, i) { return [a[0], a[3], i]; }).filter(function (a) { return a[2] % +p[1] === +p[0]; });
    
    for (var i = 0; i < acts.length; i++) {
      if (MIN === 2 && (/^Film/.test(acts[i][0]) || /research words/i.test(acts[i][0]))) continue; if (/terms of|privacy pol|log out|sign out|install|print|voice typing|full screen|delete/i.test(acts[i][0])) { fail.push("skipped " + acts[i][0]); continue; }
      
      try { parent.postMessage({ check: acts[i][0], now: 1 }, location.origin); } catch (e) {} await wait(5); try { acts[i][1](); } catch (e) { fail.push(acts[i][0] + ": " + e.message); }
      await wait(450); lines(acts[i][0], seen, out);
      try { D.querySelectorAll(".modal-backdrop").forEach(function (b) { b.style.display = "none"; }); switchTab("home"); } catch (e) {} await wait(120);
    }
    say(JSON.stringify(out.map(function (o) { return o.join(" | "); }), null, 0)); if (fail.length) say("did not open: " + fail.join("; ")); say(acts.length + " opened, " + out.length + " lines");
  };
  S.go = async function (v) { SEARCH_ACTIONS.filter(function (x) { return x[0] === v; })[0][3](); await wait(900); };
  S.studio = async function () { openSlideStudio(); await wait(1500); try { studioNewDeck(); } catch (e) { say(e.message); } await wait(2500); };
  S.nat = async function () { S.go("Humanizer"); await wait(1200); var b = [].filter.call(D.querySelectorAll("textarea"), function (e) { return e.getClientRects().length; })[0]; b.value = "Moreover, this groundbreaking study plays a pivotal role in the field. Furthermore, it is worth noting that experts say peer tutoring is not only effective but also transformative. Additionally, it showcases a rich tapestry of learning, highlighting its importance. In conclusion, the future looks bright."; b.dispatchEvent(new Event("input", { bubbles: true })); await wait(300); [].filter.call(D.querySelectorAll("button"), function (e) { return e.getClientRects().length && /stiff/.test(e.textContent); })[0].click(); await wait(1500); };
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
  /* the ways in that begin with a file, with a real Word file and a real table */
  S.file = async function (v) {
    var docx = Uint8Array.from(atob("UEsDBBQAAAAIAMZaml3MVIwQ4AAAAJwBAAATAAAAW0NvbnRlbnRfVHlwZXNdLnhtbH2Qy07DMBBFf8XyFsUTukAIJekCyhJYlA+w7Eli4Zc8bil/z6QtXaDC0r6PM7rd+hC82GMhl2Ivb1UrBUaTrItTL9+3z829XA/d9isjCbZG6uVca34AIDNj0KRSxsjKmErQlZ9lgqzNh54QVm17BybFirE2demQQ/eEo975KjYH/j5hC3qS4vFkXFi91Dl7Z3RlHfbR/qI0Z4Li5NFDs8t0wwYJVwmL8jfgnHvlHYqzKN50qS86sAs+U7Fgk9kFTqr/a67cmcbRGbzkl7ZckkEiHjh4dVGCdvHnfjjOPXwDUEsDBBQAAAAIAMZaml02V97cogAAABgBAAALAAAAX3JlbHMvLnJlbHONzzsOwjAMBuCrRN6pCwNCqGkXhNQVlQNEiZtGNA8l4XV7MjBQxMBo+/dnuekedmY3isl4x2Fd1cDISa+M0xzOw3G1g65tTjSLXBJpMiGxsuIShynnsEdMciIrUuUDuTIZfbQilzJqDEJehCbc1PUW46cBS5P1ikPs1RrY8Az0j+3H0Ug6eHm15PKPE1+JIouoKXO4+6hQvdtVYQHbBhcvti9QSwMEFAAAAAgAxlqaXbeNr5GZAQAAYgUAABEAAAB3b3JkL2RvY3VtZW50LnhtbLVUQY4TMRD8iuV7MsmC0GqUZC9oxWUFUsIDOnZnxovHbXV7MgwnvsH3eAkeRyQcIIeIXGzZ7q7qqra9evraeXVEFkdhrZfzhVYYDFkXmrX+vHuePeqnzWqoLZm+w5BUjg9SD2vdphTrqhLTYgcyp4ghnx2IO0h5yU01ENvIZFAkw3W+elgs3lUduKAnyD3ZcZpjGT5xmbZp9KiG+gh+rT8gTIUsdbVZVeeYMpRCaolgcK0joyAfUW+2CRKWOumgUosq8+89dlN6KiB8gjoTX0N7gTCqg2NJsxGBlaTeZmxRB3BeQVIeQTJVQGWoZ8H5v3n+k8CP+1c0yR1RbpO0nKsdKYti2O1RtTRkpxKGi7ZXcqfVqBqmPsoVUdeYHgqToS4CY+lFB/xFTo0hyR60dCKDYP/YshR+fv+R7m/lC2ZSS56a8e5c2+Jntt014TY735eWxan1yjCJzGS6CBTAK+lzyP1F7IAbTCpS7D1M1Lcpeb48qD5Y5IbB9vnZnq/g/bsBXcz54r7hbRLePL79S2L1+0+rLv/l5hdQSwECFAMUAAAACADGWppdzFSMEOAAAACcAQAAEwAAAAAAAAAAAAAAgAEAAAAAW0NvbnRlbnRfVHlwZXNdLnhtbFBLAQIUAxQAAAAIAMZaml02V97cogAAABgBAAALAAAAAAAAAAAAAACAAREBAABfcmVscy8ucmVsc1BLAQIUAxQAAAAIAMZaml23ja+RmQEAAGIFAAARAAAAAAAAAAAAAACAAdwBAAB3b3JkL2RvY3VtZW50LnhtbFBLBQYAAAAAAwADALkAAACkAwAAAAA="), function (x) { return x.charCodeAt(0); }), kind = (v || "").split("-");
    W.CHECK_FILE = kind[0] === "data" ? new File([CSV], "answers.csv", { type: "text/csv" }) : kind[1] === "txt" ? new File([DOC], "proposal.txt", { type: "text/plain" }) : new File([docx], "proposal.docx", { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    W.CHECK_DOC = DOC;
    rwOpen("home"); await wait(200); press('[data-rw="way"][data-v="' + kind[0] + '"]'); await wait(400); press('#rwPage [data-rw="choose"]'); await wait(5000);
    var k = JSON.parse(localStorage.getItem("x99_rw1") || "{}"), w = (k.works || [])[0] || {}; say(v + " at " + VIEWNOW() + ": " + JSON.stringify(Object.keys(w.v || {}).map(function (x) { var y = w.v[x]; return x + "=" + (typeof y === "string" ? y.slice(0, 40) : y && y.rows ? y.rows.length + " rows " + (y.head || []).join("/") : JSON.stringify(y).slice(0, 90)); }))); var nt = D.querySelector("#rwPage .x99-rw-note, #toast"); if (nt && nt.textContent) say("said: " + nt.textContent.trim().slice(0, 120));
    var b = D.getElementById("rwX"), path = [VIEWNOW()]; if (kind[2] === "back") { for (var i = 0; i < 4 && b.getClientRects().length; i++) { b.click(); await wait(400); path.push(b.getClientRects().length ? VIEWNOW() : "left"); } say("Back: " + path.join(" > ")); }
  };
  /* every stage, field, option, suggestion, tool and way in of the 11.8 page before this design, looked for on the new one by tapping through it */
  var OLD = {"ways":[["scratch","Start from scratch"],["proposal","I have a proposal"],["data","I have data"],["chapters","Finish my chapters"]],"tools":[["rs","Research a question"],["lib","Your library"],["ss","Sample size"],["survey","Survey links"],["iv","Interviews"],["az","Analyse my data"],["res","Results and discussion"],["cc","Check my citations"],["rp","Research path"],["book","Research Book"]],"writes":[["proposal","Write the proposal (chapters one to three)"],["auto","Write a full research piece"],["manual","Write it myself, with headings and statements"],["res","Write chapters four and five from my data"]],"stages":[{"k":"topic","t":"Topic and setting","f":[["topic","Research topic","area",0],["title","Working title","area",0],["field","Field of study","text",0],["setting","Research setting","area",0],["population","Population","area",0],["level","Level","select",6],["work","Type of work","select",7]],"acts":[["suggest-topics","Suggest topics",""]]},{"k":"aim","t":"Problem and aim","f":[["problem","Problem statement","area",0],["main","Main objective","area",0],["specific","Specific objectives","list",0],["questions","Research questions","list",0],["hypotheses","Hypotheses","list",0],["significance","Significance of the study","area",0],["scope","Scope of the study","area",0],["terms","Key terms and their meaning","list",0]],"acts":[["suggest-plan","Suggest a title, objectives and questions",""]]},{"k":"lit","t":"Background and literature","f":[["background","Background","area",0],["figures","Key figures","figures",0],["review","Literature review notes","area",0],["gap","Gap in what is known","area",0],["framework","Theory or framework","area",0]],"acts":[["tool","Find papers and figures","rs"],["tool","Your library","lib"]]},{"k":"methods","t":"Methods","f":[["approach","Approach","select",5],["design","Study design","design",35],["area","Study area","area",0],["include","Inclusion criteria","list",0],["exclude","Exclusion criteria","list",0],["sampling","Sampling technique","select",13],["size","Sample size","text",0],["tools","Data collection tools","multi",10],["validity","Validity and reliability","area",0],["pilot","Pilot study","area",0],["ethics","Ethics and consent","area",0],["plan","Data analysis plan","area",0]],"acts":[["suggest-plan","Suggest a design, sampling and tools",""],["tool","Work out the sample size","ss"]]},{"k":"data","t":"Data","f":[["table","Your data","table",0],["vars","Variables","vars",0],["primary","Primary data","multi",9],["secondary","Secondary data sources","multi",17],["secondaryNote","Secondary data details","area",0]],"acts":[["tool","Collect answers with a survey link","survey"],["tool","Interviews","iv"],["toaz","Analyse this data",""]]},{"k":"results","t":"Analysis and results","f":[["resultsNote","Results","area",0]],"acts":[["toaz","Analyse my data",""],["tores","Write chapters four and five from my data",""]]},{"k":"discussion","t":"Discussion and conclusion","f":[["discussion","Discussion","area",0],["conclusion","Conclusion","area",0],["recommend","Recommendations","list",0],["limits","Limitations","list",0]],"acts":[]},{"k":"refs","t":"References","f":[["style","Citation style","select",7],["refs","References","area",0]],"acts":[["tool","Check my citations","cc"],["tool","Your library","lib"]]}]};
  S.reach = async function (part) {
    var $ = function (s) { return D.querySelector(s); }, all = function (s) { return [].slice.call(D.querySelectorAll(s)); }, bad = 0, n = 0;
    var ok = function (c, m, x) { n++; if (!c) { bad++; say("GONE " + m + " " + JSON.stringify(x || "")); } }, shown = function (e) { return !!e && e.getClientRects().length > 0; };
    var tap = async function (s) { var e = $(s); if (!shown(e)) { ok(false, "tap " + s); return false; } e.click(); await wait(250); return true; };
    var where = function () { var e = D.elementFromPoint(innerWidth / 2, innerHeight / 2), r = []; while (e && e !== D.body) { if (e.id) r.push(e.id); e = e.parentElement; } return r.pop() === "x94Main" || r.indexOf("screen-rw") >= 0 ? (all(".screen").filter(shown).map(function (x) { return x.id; }).join("+") || "?") : r.slice(-2).join("<"); };
    var goBack = async function () { var e = shown($("#rwX")) && !shown($("#x99RwSheet")) && innerWidth > 1000 ? $("#rwX") : shown($("#x99RwSheet")) ? $("#x99RwSheet button") : D.elementFromPoint(document.dir === "rtl" ? innerWidth - 36 : 36, 34); e = e && e.closest("button"); if (e) e.click(); await wait(500); return e ? (e.getAttribute("aria-label") || e.textContent || e.id).trim().slice(0, 20) : "none"; };
    rwOpen("home"); await wait(400);
    if (part === "1") {
      OLD.ways.forEach(function (x) { ok(shown($('#rwPage [data-rw="way"][data-v="' + x[0] + '"]')), "way in " + x[1]); });
      ok(all('#rwPage [data-rw="stage"]').length === 9, "nine steps on the start"); OLD.tools.forEach(function (x) { ok(shown($('#rwPage [data-rw="tool"][data-v="' + x[0] + '"]')), "tool " + x[1] + " on the start"); });
      await tap('#rwPage [data-rw="way"][data-v="scratch"]'); ok(VIEWNOW() === "stage", "New topic opens the first step", VIEWNOW());
      var row = matchMedia("(min-width: 1px)") && shown($("#rwStrip")) ? "#rwStrip" : "#rwPage .x99-rw-rail";
      for (var s of OLD.stages) {
        await tap(row + ' [data-rw="stage"][data-v="' + s.k + '"]');
        s.f.forEach(function (f) { var box = $('#rwPage [data-f="' + f[0] + '"]'), lab = box && box.querySelector(".x99-rw-lab"); ok(shown(box) && lab && lab.textContent.replace(/ Optional$/, "") === f[1], "field " + f[1] + " in " + s.t, lab && lab.textContent); if (!box) return;
          if (f[2] === "select" || f[2] === "design") ok(box.querySelectorAll("option").length - 1 >= f[3], "choices of " + f[1], [box.querySelectorAll("option").length, f[3]]); if (f[2] === "multi") ok(box.querySelectorAll(".x99-rw-chip").length === f[3], "choices of " + f[1], [box.querySelectorAll(".x99-rw-chip").length, f[3]]);
          if (/area|text|list/.test(f[2])) ok(shown(box.querySelector("textarea, input")), "a place to type for " + f[1]); if (f[2] === "list") ok(shown(box.querySelector('[data-rw="add"]')), "Add for " + f[1]); if (f[2] === "table") ok(shown(box.querySelector('[data-rw="bringdata"]')) && shown(box.querySelector("textarea")), "file and paste for your data"); if (f[2] === "vars") ok(shown(box.querySelector('[data-rw="addvar"]')), "Add a variable"); if (f[2] === "figures") ok(shown(box.querySelector('[data-rw="addfig"]')), "Add a figure"); });
        s.acts.forEach(function (x) { ok(shown($('#rwPage [data-rw="' + x[0] + '"]' + (x[2] ? '[data-v="' + x[2] + '"]' : ""))), x[1] + " in " + s.t); });
        ok(shown($("#rwGuide")), "Guide in " + s.t); await tap("#rwGuide"); ok(shown($("#x99RwSheet")) && $("#x99RwSheet").querySelectorAll("li").length > 0, "the guide of " + s.t + " opens"); await goBack(); ok(!shown($("#x99RwSheet")) && VIEWNOW() === "stage", "Back closes the guide of " + s.t, VIEWNOW());
      }
      await tap(row + ' [data-rw="stage"][data-v="write"]'); OLD.writes.forEach(function (x) { ok(shown($('#rwPage [data-rw="write"][data-v="' + x[0] + '"]')), x[1]); }); ok(all('#rwPage [data-rw="goto"]').length > 8, "Still missing", all('#rwPage [data-rw="goto"]').length);
      await goBack(); ok(VIEWNOW() === "work" || VIEWNOW() === "home", "Back from the steps", VIEWNOW()); ok(VIEWNOW() !== "work" || (shown($('#rwPage [data-rw="bring"]')) && shown($('#rwPage [data-rw="new"]'))), "Bring in a file, New research"); say("Back from the steps: " + VIEWNOW());
      rwOpen("work"); await wait(300); ok(shown($('#rwPage [data-rw="bring"]')) && shown($('#rwPage [data-rw="new"]')) && all('#rwPage [data-rw="tool"]').length === 10, "Bring in a file, New research and ten tools beside the work"); await goBack(); say("Back from your research: " + (shown($("#screen-rw")) ? VIEWNOW() : where()));
    } else {
      for (var t of OLD.tools.slice(part === "2" ? 0 : 5, part === "2" ? 5 : 10)) { rwOpen("home"); await wait(300); await tap('#rwPage [data-rw="tool"][data-v="' + t[0] + '"]'); await wait(900); var w1 = where(), h = all("h1,h2,.mini-top h1,[role=heading]").filter(shown).map(function (e) { return e.textContent.trim(); }).filter(Boolean).slice(0, 3).join(" / "); ok(w1 !== "screen-rw", t[1] + " opens", w1); var b = await goBack(), w2 = where(); for (var i = 0; i < 2 && w2 !== "screen-rw"; i++) { b += " > " + await goBack(); w2 = where(); } ok(w2 === "screen-rw", "Back from " + t[1] + " comes to Research", w2); say(t[1] + ": " + w1 + " (" + h.slice(0, 60) + ") back by " + b + " to " + w2); }
    }
    say((bad ? bad + " GONE" : "NOTHING GONE") + ", " + n + " looked for");
  };
  function VIEWNOW() { var a = D.getElementById("screen-rw"); return a && a.dataset.at; }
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
