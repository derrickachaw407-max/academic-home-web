/* Academic-Home 8.9: references in APA 7 or Harvard, made from a paper's own details (also loaded by the tests in Node). */
(function (root) {
  "use strict";
  // "Kwame A. Mensah" -> {last: "Mensah", initials: "K. A."}; a name with a particle keeps it ("van der Berg")
  function nameParts(full) {
    var s = String(full || "").replace(/\s+/g, " ").trim();
    if (!s) return null;
    if (s.indexOf(",") > 0) { var c = s.split(","); s = c.slice(1).join(" ").trim() + " " + c[0].trim(); }
    var w = s.split(" ");
    if (w.length === 1) return { last: w[0], initials: "" };
    var i = w.length - 1;
    while (i > 1 && /^(van|von|der|den|de|da|del|di|du|la|le|bin|al|el|dos|das)$/i.test(w[i - 1])) i--;
    var last = w.slice(i).join(" "), first = w.slice(0, i);
    var initials = first.map(function (p) { return p.split("-").map(function (q) { return q.charAt(0).toUpperCase() + "."; }).join("-"); }).join(" ");
    return { last: last, initials: initials };
  }
  function people(p) { return (p.authors || []).map(nameParts).filter(Boolean); }
  function pages(b) { b = b || {}; return b.first_page ? (b.last_page && b.last_page !== b.first_page ? b.first_page + "–" + b.last_page : b.first_page) : ""; }
  function link(p) { return p.doi ? "https://doi.org/" + String(p.doi).replace(/^https?:\/\/(dx\.)?doi\.org\//i, "") : (p.url || ""); }
  function title(p) { return String(p.title || "Untitled").replace(/\s+/g, " ").trim().replace(/[.]+$/, ""); }

  // Harvard (Cite Them Right): Mensah, K., Boateng, A. and Owusu, P. (2024) 'Title', Journal, 12(3), pp. 45–60. Available at: https://doi.org/…
  function harvard(p) {
    var a = people(p), who;
    if (!a.length) who = title(p);
    else {
      var names = a.map(function (x) { return x.last + (x.initials ? ", " + x.initials : ""); });
      who = names.length > 3 ? names[0] + " et al." : names.length === 1 ? names[0] : names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
    }
    var yr = p.year ? "(" + p.year + ")" : "(no date)";
    var b = p.biblio || {}, out = who + " " + yr + " ";
    var t = a.length ? title(p) : "";
    if (p.kind === "book") out += (t ? "*" + t + "*. " : "") + (p.publisher ? p.publisher + "." : "");
    else if (p.kind === "thesis") out += (t ? "*" + t + "*. " : "") + "Thesis" + (p.institution ? ". " + p.institution : "") + ".";
    else {
      out += (t ? "‘" + t + "’" : "") + (p.venue ? ", *" + p.venue + "*" : "") +
        (b.volume ? ", " + b.volume + (b.issue ? "(" + b.issue + ")" : "") : "") + (pages(b) ? ", pp. " + pages(b) : "") + ".";
    }
    var l = link(p);
    if (l) out += " Available at: " + l + ".";
    return out.replace(/\s+/g, " ").replace(/\.\./g, ".").trim();
  }
  // In the text: (Mensah, 2024), (Mensah and Boateng, 2024), (Mensah, Boateng and Owusu, 2024), (Mensah et al., 2024)
  function harvardCite(p) {
    var a = people(p).map(function (x) { return x.last; }), y = p.year || "no date";
    if (!a.length) return "(" + title(p).split(" ").slice(0, 4).join(" ") + ", " + y + ")";
    var who = a.length > 3 ? a[0] + " et al." : a.length === 1 ? a[0] : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
    return "(" + who + ", " + y + ")";
  }
  // APA 7 in the text: (Mensah, 2024), (Mensah & Boateng, 2024), (Mensah et al., 2024)
  function apaCite(p) {
    var a = people(p).map(function (x) { return x.last; }), y = p.year || "n.d.";
    if (!a.length) return "(" + title(p).split(" ").slice(0, 4).join(" ") + ", " + y + ")";
    return "(" + (a.length >= 3 ? a[0] + " et al." : a.join(" & ")) + ", " + y + ")";
  }
  function words(t) { var m = String(t || "").match(/[A-Za-zÀ-ɏ0-9’'-]+/g); return m ? m.length : 0; }
  var api = { nameParts: nameParts, harvard: harvard, harvardCite: harvardCite, apaCite: apaCite, words: words };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.AH89 = api;
})(typeof window !== "undefined" ? window : this);
/* Academic-Home 8.9 (the owner, 21 Dec 2026: "Build all of them"): a study workspace, not a chat.
   - Home starts from the task: Research, Write, Convert, Projects, and the project in hand with its progress.
   - Projects: one folder for each assignment (draft, steps, sources, files, notes), kept on this device.
   - Focus: only the draft on the screen, with its word count.
   - Progress you can see: words written, sources gathered, steps done.
   - The research path gets a progress bar; references come in APA 7 or Harvard; research words in a report explain themselves.
   Loaded after 8.8's files; it only adds to the page. */
(function () {
  "use strict";
  var A = window.AH89, RW = window.RW88;
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function toast(m) { try { if (typeof showToast === "function") showToast(m); } catch (e) {} }
  function plural(n, a, b) { return n + " " + (n === 1 ? a : b); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  var X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  var GO = '<svg class="hr-go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  function icon(id) { return '<span class="hr-ic hi-word ic59" data-ic="' + id + '" aria-hidden="true"><svg class="ic59-svg" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><use href="#ic59-' + id + '"/></svg></span>'; }

  /* ------------------------------------------------------------------ storage: this device (IndexedDB) */
  var DB = null;
  function db() {
    if (DB) return DB;
    DB = new Promise(function (ok, no) {
      var r = indexedDB.open("academic-home-projects", 1);
      r.onupgradeneeded = function () { var d = r.result; d.createObjectStore("projects", { keyPath: "id" }); d.createObjectStore("files", { keyPath: "id" }); };
      r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); };
    });
    return DB;
  }
  function tx(store, mode, fn) { return db().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction(store, mode), s = t.objectStore(store), out = fn(s); t.oncomplete = function () { ok(out && out.result !== undefined ? out.result : out); }; t.onerror = function () { no(t.error); }; }); }); }
  function allProjects() { return tx("projects", "readonly", function (s) { return s.getAll(); }).then(function (l) { return (l || []).sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); }); }); }
  function getProject(id) { return tx("projects", "readonly", function (s) { return s.get(id); }); }
  function putProject(p) { p.updated = Date.now(); return tx("projects", "readwrite", function (s) { s.put(p); }); }
  function delProject(p) { return tx("files", "readwrite", function (s) { (p.files || []).forEach(function (f) { s.delete(f.id); }); }).then(function () { return tx("projects", "readwrite", function (s) { s.delete(p.id); }); }); }

  /* ------------------------------------------------------------------ progress */
  function prog(p) {
    var words = A.words(p.draft || ""), goal = +p.goal || 0;
    var sources = (p.research || []).reduce(function (a, r) { return a + (r.refs || []).length; }, 0) + (p.files || []).filter(function (f) { return /pdf/i.test(f.type || f.name); }).length;
    var todos = p.todos || [], done = todos.filter(function (t) { return t.done; }).length;
    return { words: words, goal: goal, wPct: goal ? Math.min(100, Math.round(100 * words / goal)) : 0, sources: sources, done: done, steps: todos.length, sPct: todos.length ? Math.round(100 * done / todos.length) : 0 };
  }
  function dueWords(p) {
    if (!p.due) return "";
    var d = Math.round((new Date(p.due + "T23:59:00") - new Date()) / 864e5);
    return d < 0 ? "Due date passed (" + p.due + ")" : d === 0 ? "Due today" : d === 1 ? "Due tomorrow" : "Due in " + d + " days";
  }
  function bars(g) {
    return '<div class="x89-stats">' +
      '<div class="x89-stat"><span class="x89-n">' + g.words.toLocaleString("en") + '</span><span class="x89-l">words written' + (g.goal ? " of " + g.goal.toLocaleString("en") : "") + "</span>" + (g.goal ? '<span class="x89-bar" role="progressbar" aria-label="Words" aria-valuenow="' + g.wPct + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + g.wPct + '%"></i></span>' : "") + "</div>" +
      '<div class="x89-stat"><span class="x89-n">' + g.sources + '</span><span class="x89-l">' + (g.sources === 1 ? "source" : "sources") + " gathered</span></div>" +
      '<div class="x89-stat"><span class="x89-n">' + g.done + (g.steps ? "/" + g.steps : "") + '</span><span class="x89-l">steps done</span>' + (g.steps ? '<span class="x89-bar" role="progressbar" aria-label="Steps" aria-valuenow="' + g.sPct + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + g.sPct + '%"></i></span>' : "") + "</div></div>";
  }

  /* ------------------------------------------------------------------ the Projects screen */
  var PJ = { cur: null, saveT: null };
  function screen() {
    if ($("screen-projects")) return;
    var near = $("screen-proof"); if (!near) return;
    var s = document.createElement("section");
    s.className = "screen mini"; s.id = "screen-projects"; s.setAttribute("aria-label", "Projects"); s.dataset.mini = "projects";
    s.innerHTML = '<div class="mini-top"><button type="button" class="ai-round mini-x" id="pjX" aria-label="Close Projects">' + X + '</button><h1 class="mini-title" id="pjTitle">Projects</h1><span class="mini-gap" aria-hidden="true"></span></div><div class="mini-list x89-pj" id="pjPage"></div>';
    near.parentNode.insertBefore(s, near.nextSibling);
    $("pjX").addEventListener("click", function () { if (PJ.cur) { PJ.cur = null; return listView(); } try { miniClose(); } catch (e) { switchTab("home"); } });
    $("pjPage").addEventListener("click", onClick);
    $("pjPage").addEventListener("change", onChange);
    $("pjPage").addEventListener("input", onInput);
  }
  function open(id) {
    screen();
    if (!id) { PJ.cur = null; $("pjTitle").textContent = "Projects"; $("pjX").setAttribute("aria-label", "Close Projects"); drawList(PJ.list || null); }
    try { switchTab("projects"); } catch (e) {}
    if (id) getProject(id).then(function (p) { if (p) projectView(p); else listView(); }); else listView();
  }
  window.openProjects = open;
  // read the projects once, soon after the app opens, so the first opening of Projects already has its list
  setTimeout(function () { try { allProjects().then(function (l) { if (!PJ.list) PJ.list = l; }).catch(function () {}); } catch (e) {} }, 2500);

  // 11.8: the list is drawn from what was read last (read once soon after the app opens), before the page shows, so the page
  // never shows empty and fills a moment later; it is read again at each opening and drawn again only if it changed
  function drawList(list) {
    var h = '<p class="x88-lead">One folder for each assignment</p>' +
      '<form class="x89-new" id="pjNew"><label class="rs-label" for="pjName">New project</label><input id="pjName" class="x88-input" maxlength="120" placeholder="For example: Chapter 3 methodology" autocomplete="off"><button type="submit" class="btn btn-primary btn-block">Start a project</button></form>';
    if (list && list.length) h += '<h2 class="home-h">Your projects</h2><div class="home-list">' + list.map(function (p) {
      var g = prog(p);
      return '<button type="button" class="home-row x89-card" data-open="' + esc(p.id) + '"><span class="hr-txt"><strong>' + esc(p.name) + "</strong><small>" + esc([p.course, dueWords(p), plural(g.words, "word", "words"), plural(g.sources, "source", "sources"), g.steps ? g.done + " of " + g.steps + " steps" : ""].filter(Boolean).join(" · ")) + "</small>" +
        (g.steps ? '<span class="x89-bar x89-bar-sm" aria-hidden="true"><i style="width:' + g.sPct + '%"></i></span>' : "") + "</span>" + GO + "</button>";
    }).join("") + "</div>";
    else if (list) h += '<p class="x88-lead">No projects yet.</p>';
    if (PJ.drawn === h && $("pjNew")) return;   // the same list is already on the page: nothing moves, a typed name stays
    PJ.drawn = h; $("pjPage").innerHTML = h;
    $("pjNew").addEventListener("submit", function (e) {
      e.preventDefault(); var n = $("pjName").value.trim(); if (!n) { $("pjName").focus(); return; }
      var p = { id: uid(), name: n, course: "", due: "", goal: 0, draft: "", notes: "", todos: [], research: [], files: [], created: Date.now() };
      putProject(p).then(function () { projectView(p); toast("Project started"); });
    });
  }
  function listView() {
    PJ.cur = null; $("pjTitle").textContent = "Projects"; $("pjX").setAttribute("aria-label", "Close Projects");
    allProjects().then(function (list) { PJ.list = list; drawList(list); }).catch(function () { $("pjPage").innerHTML = '<p class="x88-lead">Projects can’t be kept in this browser. Private browsing may block it.</p>'; });
  }

  function projectView(p) {
    PJ.cur = p; $("pjTitle").textContent = p.name; $("pjX").setAttribute("aria-label", "Back to all projects");
    var g = prog(p);
    var h = '<div class="x89-sum" id="pjSum">' + bars(g) + "</div>";
    h += '<details class="x89-sec" open><summary><h2>About it</h2></summary><div class="x89-grid">' +
      '<label><span class="rs-label">Name</span><input class="x88-input" data-k="name" maxlength="120" value="' + esc(p.name) + '"></label>' +
      '<label><span class="rs-label">Course or module</span><input class="x88-input" data-k="course" maxlength="80" value="' + esc(p.course) + '" placeholder="For example: NUR 301"></label>' +
      '<label><span class="rs-label">Due date</span><input class="x88-input" type="date" data-k="due" value="' + esc(p.due) + '"></label>' +
      '<label><span class="rs-label">Word goal</span><input class="x88-input" type="number" min="0" step="100" inputmode="numeric" data-k="goal" value="' + (p.goal || "") + '" placeholder="For example: 3000"></label></div></details>';
    h += '<details class="x89-sec" open><summary><h2>Draft</h2></summary><textarea class="rs-q x89-draft" id="pjDraft" data-k="draft" rows="8" placeholder="Write or paste here">' + esc(p.draft) + '</textarea>' +
      '<p class="x88-count" id="pjWords">' + plural(g.words, "word", "words") + '</p><div class="x88-acts"><button type="button" class="btn btn-primary" data-a="focus">Focus</button><button type="button" class="btn btn-secondary" data-a="natural">Check with Natural writing</button><button type="button" class="btn btn-secondary" data-a="copy">Copy</button></div></details>';
    h += '<details class="x89-sec" open><summary><h2>Steps</h2></summary><ul class="x89-todos">' + (p.todos || []).map(function (t, i) {
      return '<li><label><input type="checkbox" data-todo="' + i + '"' + (t.done ? " checked" : "") + "><span>" + esc(t.t) + '</span></label><button type="button" class="x89-del" data-a="deltodo" data-i="' + i + '" aria-label="Remove ' + esc(t.t) + '">' + X + "</button></li>";
    }).join("") + '</ul><form class="x89-addrow" data-f="todo"><input class="x88-input" id="pjTodo" maxlength="160" placeholder="Add a step" aria-label="Add a step"><button type="submit" class="btn btn-secondary">Add</button></form>' +
      ((p.todos || []).length ? "" : '<button type="button" class="btn btn-secondary btn-block" data-a="pathsteps">Use the research path’s steps</button>') + "</details>";
    h += '<details class="x89-sec" open><summary><h2>Sources</h2></summary>' + ((p.research || []).length ? (p.research || []).map(function (r, i) {
      return '<div class="x89-src"><strong>' + esc(r.question) + "</strong><small>" + plural((r.refs || []).length, "paper", "papers") + " · " + esc(new Date(r.at || Date.now()).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })) + '</small><button type="button" class="x89-del" data-a="delres" data-i="' + i + '" aria-label="Remove this research">' + X + "</button></div>";
    }).join("") + '<div class="x89-refstyle" role="radiogroup" aria-label="Reference style"><span>References in</span>' + ["apa", "harvard"].map(function (s) { return '<button type="button" role="radio" aria-checked="' + (refStyle() === s) + '" data-style="' + s + '">' + (s === "apa" ? "APA 7" : "Harvard") + "</button>"; }).join("") +
      '</div><ol class="rs-refs x89-refs">' + refsOf(p).map(function (x) { return "<li>" + fmt(x) + "</li>"; }).join("") + '</ol><button type="button" class="btn btn-secondary btn-block" data-a="copyrefs">Copy the reference list</button>'
      : '<p class="x88-lead">Its papers become this project’s sources.</p>') +
      '<button type="button" class="btn btn-secondary btn-block" data-a="addres">Add a research</button></details>';
    h += '<details class="x89-sec"><summary><h2>Files</h2></summary><div class="x89-files">' + (p.files || []).map(function (f) {
      return '<div class="x89-file"><button type="button" class="x89-fname" data-a="openfile" data-id="' + esc(f.id) + '">' + esc(f.name) + "</button><small>" + Math.max(1, Math.round((f.size || 0) / 1024)) + ' KB</small><button type="button" class="x89-del" data-a="delfile" data-id="' + esc(f.id) + '" aria-label="Remove ' + esc(f.name) + '">' + X + "</button></div>";
    }).join("") + '</div><label class="btn btn-secondary btn-block x89-filebtn">Add files<input type="file" multiple id="pjFiles" hidden></label></details>';
    h += '<details class="x89-sec"><summary><h2>Notes</h2></summary><textarea class="rs-q" data-k="notes" rows="5" placeholder="Supervisor feedback, ideas, page numbers…">' + esc(p.notes) + "</textarea></details>";
    h += '<button type="button" class="btn btn-secondary btn-block x89-danger" data-a="delete">Delete this project</button>';
    $("pjPage").innerHTML = h;
    try { $("pjPage").scrollTop = 0; } catch (e) {}
  }
  function refsOf(p) { var all = []; (p.research || []).forEach(function (r) { (r.refs || []).forEach(function (x) { all.push(x); }); }); var seen = {}; return all.filter(function (x) { var k = (x.doi || x.title || "").toLowerCase(); if (seen[k]) return false; seen[k] = 1; return true; }).sort(function (a, b) { return fmtPlain(a).localeCompare(fmtPlain(b)); }); }
  function refStyle() { try { return localStorage.getItem("ah89_refstyle") === "harvard" ? "harvard" : "apa"; } catch (e) { return "apa"; } }
  function fmtPlain(x) { return refStyle() === "harvard" ? A.harvard(x) : String(x.ref || A.harvard(x)); }
  function fmt(x) { return esc(fmtPlain(x)).replace(/\*([^*]+)\*/g, "<i>$1</i>") + '<small class="x89-intext">In the text: ' + esc(refStyle() === "harvard" ? A.harvardCite(x) : (x.cite ? "(" + x.cite + ")" : A.apaCite(x))) + "</small>"; }
  function snapshot(res) {
    return { at: res.at || Date.now(), question: res.question || "Research", refs: (res.papers || []).filter(function (x) { return x.cited !== false; }).map(function (x) {
      return { title: x.title, authors: x.authors, year: x.year, venue: x.venue, kind: x.kind, doi: x.doi, url: x.url, biblio: x.biblio, ref: x.ref, cite: x.cite, publisher: x.publisher, institution: x.institution };
    }) };
  }
  function save(p, redraw) {
    clearTimeout(PJ.saveT);
    PJ.saveT = setTimeout(function () { putProject(p).catch(function () { toast("Couldn’t save on this phone. Check its free space."); }); }, 400);
    var s = $("pjSum"); if (s) s.innerHTML = bars(prog(p));
    if (redraw) projectView(p);
  }
  function onInput(e) {
    var p = PJ.cur, k = e.target.dataset && e.target.dataset.k; if (!p || !k) return;
    p[k] = k === "goal" ? Math.max(0, parseInt(e.target.value, 10) || 0) : e.target.value;
    if (k === "draft") $("pjWords").textContent = plural(A.words(p.draft), "word", "words");
    if (k === "name") $("pjTitle").textContent = p.name || "Project";
    save(p);
  }
  function onChange(e) {
    var p = PJ.cur; if (!p) return;
    if (e.target.dataset.todo != null) { p.todos[+e.target.dataset.todo].done = e.target.checked; return save(p); }
    if (e.target.id === "pjFiles") {
      var fl = Array.prototype.slice.call(e.target.files || []);
      var big = fl.filter(function (f) { return f.size > 25 * 1048576; });
      if (big.length) toast(big[0].name + " is over 25 MB, so it wasn’t added.");
      Promise.all(fl.filter(function (f) { return f.size <= 25 * 1048576; }).map(function (f) {
        var id = uid();
        return tx("files", "readwrite", function (s) { s.put({ id: id, blob: f }); }).then(function () { p.files.push({ id: id, name: f.name, type: f.type, size: f.size }); });
      })).then(function () { save(p, true); }).catch(function () { toast("Couldn’t keep that file on this phone. Check its free space."); });
    }
  }
  function onClick(e) {
    var o = e.target.closest("[data-open]"); if (o) return getProject(o.dataset.open).then(projectView);
    var st = e.target.closest("[data-style]"); if (st) { try { localStorage.setItem("ah89_refstyle", st.dataset.style); } catch (er) {} return projectView(PJ.cur); }
    var b = e.target.closest("[data-a]"); if (!b) return;
    var p = PJ.cur, a = b.dataset.a;
    if (a === "focus") return focus(p);
    if (a === "natural") { if (!(p.draft || "").trim()) return toast("Write or paste your draft first."); if (typeof openNaturalWriting === "function") { openNaturalWriting(); var i = $("nwIn"); if (i) { i.value = p.draft; i.dispatchEvent(new Event("input")); } } return; }
    if (a === "copy") return copy(p.draft || "", "Your draft is copied");
    if (a === "copyrefs") return copy(refsOf(p).map(function (x) { return fmtPlain(x).replace(/\*/g, ""); }).join("\n\n"), "The reference list is copied");
    if (a === "deltodo") { p.todos.splice(+b.dataset.i, 1); return save(p, true); }
    if (a === "delres") { p.research.splice(+b.dataset.i, 1); return save(p, true); }
    if (a === "pathsteps") { p.todos = (typeof RP80_STEPS !== "undefined" ? RP80_STEPS : []).map(function (s) { return { t: s[1], done: false }; }); if (!p.todos.length) p.todos = ["Topic and research question", "What is already known", "Design and method", "Collect the data", "Analyse it", "Write it up"].map(function (t) { return { t: t, done: false }; }); return save(p, true); }
    if (a === "addres") return pickResearch(p);
    if (a === "delete") { if (!confirm("Delete “" + p.name + "” and everything in it from this phone? This can’t be undone.")) return; return delProject(p).then(function () { toast("Project deleted"); listView(); }); }
    if (a === "openfile" || a === "delfile") {
      var f = (p.files || []).filter(function (x) { return x.id === b.dataset.id; })[0]; if (!f) return;
      if (a === "delfile") { return tx("files", "readwrite", function (s) { s.delete(f.id); }).then(function () { p.files = p.files.filter(function (x) { return x !== f; }); save(p, true); }); }
      return tx("files", "readonly", function (s) { return s.get(f.id); }).then(function (r) {
        if (!r || !r.blob) return toast("That file isn’t on this phone any more.");
        var u = URL.createObjectURL(r.blob), l = document.createElement("a"); l.href = u; l.download = f.name; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
      });
    }
  }
  document.addEventListener("submit", function (e) {
    var f = e.target.closest && e.target.closest('[data-f="todo"]'); if (!f || !PJ.cur) return;
    e.preventDefault(); var v = $("pjTodo").value.trim(); if (!v) return;
    PJ.cur.todos.push({ t: v, done: false }); save(PJ.cur, true); setTimeout(function () { var i = $("pjTodo"); if (i) i.focus(); }, 30);
  });
  function copy(t, ok) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast(ok); }, function () { toast("Couldn’t copy. Select the text and copy it yourself."); }); }

  // a sheet listing the research this person ran, to add to a project (or the projects, to add a research to)
  function sheet(id, title, html) {
    var d = $(id);
    if (!d) { d = document.createElement("dialog"); d.id = id; d.className = "x88-sheet"; d.innerHTML = '<div class="x88-sheet-in"><div class="x88-sheet-head"><h2 class="x88-sheet-title"></h2><button type="button" class="x88-close" aria-label="Close">' + X + '</button></div><div class="x88-sheet-body"></div></div>'; document.body.appendChild(d); d.querySelector(".x88-close").addEventListener("click", function () { d.close(); }); d.addEventListener("click", function (e) { if (e.target === d) d.close(); }); }
    d.querySelector(".x88-sheet-title").textContent = title; d.querySelector(".x88-sheet-body").innerHTML = html;
    try { if (!d.open) d.showModal(); } catch (e) { d.setAttribute("open", ""); }
    return d;
  }
  function pastResearch() { try { return (typeof _rsGet === "function" ? _rsGet("past", []) : []) || []; } catch (e) { return []; } }
  function pickResearch(p) {
    var past = pastResearch();
    var d = sheet("x89Pick", "Add a research", past.length ? '<p class="x88-lead">Its papers become this project’s sources.</p><div class="home-list">' + past.map(function (r, i) {
      return '<button type="button" class="home-row" data-r="' + i + '"><span class="hr-txt"><strong>' + esc(r.question) + "</strong><small>" + plural((r.papers || []).length, "paper", "papers") + "</small></span>" + GO + "</button>";
    }).join("") + "</div>" : '<p class="x88-lead">No research yet.</p><button type="button" class="btn btn-primary btn-block" data-go="research">Open Research</button>');
    d.querySelector(".x88-sheet-body").onclick = function (e) {
      if (e.target.closest("[data-go]")) { d.close(); try { openResearch(); } catch (er) { switchTab("research"); } return; }
      var b = e.target.closest("[data-r]"); if (!b) return;
      var pick = past[+b.dataset.r]; d.close(); if (p.research.some(function (r) { return r.question === pick.question && r.at === pick.at; })) return toast("It’s already in this project"); p.research.push(snapshot(pick)); save(p, true); toast("Added to " + p.name);
    };
  }
  function addCurrentResearch() {
    var res = (typeof RS !== "undefined" && RS) ? RS.cur : null; if (!res) return;
    allProjects().then(function (list) {
      var d = sheet("x89Pick", "Keep in a project", (list.length ? '<div class="home-list">' + list.map(function (p) { return '<button type="button" class="home-row" data-p="' + esc(p.id) + '"><span class="hr-txt"><strong>' + esc(p.name) + "</strong><small>" + esc(dueWords(p) || "Project") + "</small></span>" + GO + "</button>"; }).join("") + "</div>" : "") +
        '<form id="x89QuickNew" class="x89-new"><label class="rs-label" for="x89QN">' + (list.length ? "Or start a new project" : "Start a project for it") + '</label><input class="x88-input" id="x89QN" maxlength="120" placeholder="Project name"><button type="submit" class="btn btn-primary btn-block">Start and add</button></form>');
      var body = d.querySelector(".x88-sheet-body");
      body.onclick = function (e) { var b = e.target.closest("[data-p]"); if (!b) return; getProject(b.dataset.p).then(function (p) { p.research = p.research || []; if (p.research.some(function (r) { return r.question === res.question && r.at === res.at; })) { d.close(); return toast("It’s already in " + p.name); } p.research.push(snapshot(res)); return putProject(p).then(function () { d.close(); toast("Kept in " + p.name); }); }); };
      body.querySelector("#x89QuickNew").onsubmit = function (e) { e.preventDefault(); var n = body.querySelector("#x89QN").value.trim(); if (!n) return; var p = { id: uid(), name: n, course: "", due: "", goal: 0, draft: "", notes: "", todos: [], research: [snapshot(res)], files: [], created: Date.now() }; putProject(p).then(function () { d.close(); toast("Kept in " + p.name); }); };
    });
  }

  /* ------------------------------------------------------------------ Focus: only the draft */
  function focus(p) {
    var d = $("x89Focus");
    if (!d) {
      d = document.createElement("dialog"); d.id = "x89Focus"; d.className = "x89-focus"; d.setAttribute("aria-label", "Focus");
      d.innerHTML = '<div class="x89-focus-top"><span id="x89FW" aria-live="polite"></span><button type="button" class="btn btn-secondary" id="x89FDone">Done</button></div><div class="x89-focus-bar" aria-hidden="true"><i id="x89FBar"></i></div><textarea id="x89FT" aria-label="Your draft" placeholder="Write."></textarea>';
      document.body.appendChild(d);
      d.querySelector("#x89FDone").addEventListener("click", function () { d.close(); });
      d.addEventListener("close", function () { if (PJ.cur) projectView(PJ.cur); try { document.documentElement.classList.remove("x89-focusing"); } catch (e) {} });
    }
    var t = d.querySelector("#x89FT");
    t.value = p.draft || "";
    var paint = function () { var w = A.words(t.value), g = +p.goal || 0; d.querySelector("#x89FW").textContent = plural(w, "word", "words") + (g ? " of " + g.toLocaleString("en") : ""); d.querySelector("#x89FBar").style.width = (g ? Math.min(100, 100 * w / g) : 0) + "%"; };
    t.oninput = function () { p.draft = t.value; paint(); save(p); };
    paint();
    document.documentElement.classList.add("x89-focusing");
    try { d.showModal(); } catch (e) { d.setAttribute("open", ""); }
    setTimeout(function () { t.focus(); t.setSelectionRange(t.value.length, t.value.length); }, 50);
  }

  /* ------------------------------------------------------------------ Home: start from the task */
  var TILES = [["research", "Research", "Your question, sources and method, step by step", "path"], ["write", "Write", "Documents saved as Word files", "word"], ["convert", "Convert a file", "Word, PDF, PowerPoint, Excel", "convert"], ["projects", "Projects", "Each assignment", "files"]];
  function homeBlock() {
    var home = $("screen-home"); if (!home) return;
    var hero = home.querySelector(".hero"); if (!hero) return;
    var box = $("x89Home");
    if (!box) {
      box = document.createElement("section"); box.id = "x89Home"; box.className = "x89-home"; box.setAttribute("aria-labelledby", "x89HomeH");
      home.insertBefore(box, hero);
      box.addEventListener("click", function (e) {
        var t = e.target.closest("[data-tile]"); if (t) {
          var k = t.dataset.tile;
          try { if (k === "research") rpOpen(); else if (k === "write") openWrite(); else if (k === "convert") switchTab("convert"); else open(); } catch (er) {}
          return;
        }
        var p = e.target.closest("[data-proj]"); if (p) open(p.dataset.proj);
      });
    }
    allProjects().catch(function () { return []; }).then(function (list) {
      var cur = list[0];
      var g0 = cur ? prog(cur) : null;
      box.innerHTML = '<h2 class="x89-home-h" id="x89HomeH">What are you working on?</h2><div class="x89-tiles">' + TILES.map(function (t) {
        return '<button type="button" class="x89-tile x89-t-' + t[0] + '" data-tile="' + t[0] + '">' + icon(t[3]) + "<strong>" + t[1] + "</strong><small>" + t[2] + "</small></button>";
      }).join("") + "</div>" + (cur ? '<button type="button" class="x89-now" data-proj="' + esc(cur.id) + '" aria-label="' + esc("Carry on with " + cur.name + ": " + plural(g0.words, "word", "words") + (g0.goal ? " of " + g0.goal : "") + ", " + plural(g0.sources, "source", "sources") + ", " + g0.done + " of " + g0.steps + " steps done") + '"><span class="x89-now-k">Carry on</span><strong>' + esc(cur.name) + "</strong>" + (dueWords(cur) ? "<small>" + esc(dueWords(cur)) + "</small>" : "") + bars(prog(cur)) + "</button>" : "");
    });
  }

  /* ------------------------------------------------------------------ the research path, with a progress bar */
  function wrapPath() {
    if (typeof window._rp80Draw !== "function" || window._rp80Draw.x89) return;
    var orig = window._rp80Draw;
    var w = function () {
      var r = orig.apply(this, arguments);
      try {
        var c = document.querySelector("#pathPage .rp80-count");
        if (c && typeof RP80 !== "undefined" && typeof RP80_STEPS !== "undefined" && !document.querySelector("#pathPage .x89-pathbar")) {
          var done = RP80_STEPS.filter(function (s) { return RP80.st && RP80.st.done && RP80.st.done[s[0]]; }).length, pct = Math.round(100 * done / RP80_STEPS.length);
          c.insertAdjacentHTML("afterend", '<div class="x89-pathbar" role="progressbar" aria-label="Research path" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + pct + '%"></i></div>');
        }
      } catch (e) {}
      return r;
    };
    w.x89 = true; window._rp80Draw = w;
  }

  /* ------------------------------------------------------------------ references in APA 7 or Harvard, and words that explain themselves */
  function wrapRefs() {
    if (typeof window._rsRefsHtml !== "function" || window._rsRefsHtml.x89) return;
    var orig = window._rsRefsHtml;
    var w = function (res) {
      var bar = '<div class="x89-refstyle" role="radiogroup" aria-label="Reference style"><span>References in</span>' + ["apa", "harvard"].map(function (s) { return '<button type="button" role="radio" aria-checked="' + (refStyle() === s) + '" data-rsstyle="' + s + '">' + (s === "apa" ? "APA 7" : "Harvard") + "</button>"; }).join("") + '</div><div class="x88-row x89-refacts"><button type="button" class="btn btn-secondary" data-rsa="copy">Copy the list</button><button type="button" class="btn btn-secondary" data-rsa="keep">Keep in a project</button></div>';
      if (refStyle() !== "harvard") return bar + orig.apply(this, arguments);
      var list = (res.papers || []).filter(function (x) { return x.cited !== false; }).sort(function (a, b) { return A.harvard(a).localeCompare(A.harvard(b)); });
      return bar + '<p class="rs-note rs-style">Harvard (Cite Them Right)</p><ol class="rs-refs">' + list.map(function (x) { return '<li class="rs-ref"><p>' + fmt(x) + "</p></li>"; }).join("") + "</ol>";
    };
    w.x89 = true; window._rsRefsHtml = w;
    document.addEventListener("click", function (e) {
      var s = e.target.closest("[data-rsstyle]");
      if (s) { try { localStorage.setItem("ah89_refstyle", s.dataset.rsstyle); } catch (er) {} var r = $("rsRefs"); if (r && typeof RS !== "undefined" && RS.cur) r.innerHTML = window._rsRefsHtml(RS.cur); return; }
      var a = e.target.closest("[data-rsa]"); if (!a || typeof RS === "undefined" || !RS.cur) return;
      if (a.dataset.rsa === "keep") return addCurrentResearch();
      var list = (RS.cur.papers || []).filter(function (x) { return x.cited !== false; }).map(function (x) { return refStyle() === "harvard" ? A.harvard(x) : String(x.ref || A.harvard(x)); }).sort();
      copy(list.map(function (t) { return t.replace(/\*/g, ""); }).join("\n\n"), "The reference list is copied");
    });
  }
  function linkTerms() {
    var box = $("rsReport"); if (!box || !RW) return;
    var terms = RW.list.map(function (g) { return g[0]; }).filter(function (t) { return t.length > 5 && !/^(setting|comparison|intervention or exposure)$/i.test(t); }).sort(function (a, b) { return b.length - a.length; });
    var rx = new RegExp("\\b(" + terms.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")\\b", "i"), used = {};
    box.querySelectorAll(".rs-p").forEach(function (p) {
      if (p.classList.contains("x89-linked")) return; p.classList.add("x89-linked");
      var walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return n.parentNode.closest("button,a,.x88-term") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } }), nodes = [];
      while (walk.nextNode()) nodes.push(walk.currentNode);
      nodes.forEach(function (n) {
        var guard = 0, m;
        while (n && (m = rx.exec(n.nodeValue)) && guard++ < 40) {
          var key = m[1].toLowerCase(), after = n.splitText(m.index);
          after.nodeValue = after.nodeValue.slice(m[1].length);
          var hit = document.createTextNode(m[1]);
          if (!used[key]) {
            used[key] = 1;
            hit = document.createElement("button"); hit.type = "button"; hit.className = "x88-term";
            hit.dataset.term = RW.list.filter(function (g) { return g[0].toLowerCase() === key; })[0][0]; hit.textContent = m[1];
          }
          n.parentNode.insertBefore(hit, after);
          n = after;
        }
      });
    });
  }
  function wrapReport() {
    if (typeof window._rsRender !== "function" || window._rsRender.x89) return;
    var orig = window._rsRender;
    var w = function () { var r = orig.apply(this, arguments); try { linkTerms(); } catch (e) {} return r; };
    w.x89 = true; window._rsRender = w;
  }

  /* ------------------------------------------------------------------ where people find Projects */
  function addRows() {
    var t = document.querySelector("#screen-tools .home-group .home-list");
    if (t && !$("x89PjRow")) {
      t.insertAdjacentHTML("afterbegin", '<button type="button" class="home-row tool-projects" id="x89PjRow">' + icon("files") + '<span class="hr-txt"><strong>Projects</strong><small>Each assignment</small></span>' + GO + "</button>");
      $("x89PjRow").addEventListener("click", function () { open(); });
    }
  }

  function start() {
    try { if (typeof MINI !== "undefined") MINI.projects = "Projects"; if (typeof BAR_OF !== "undefined") BAR_OF.projects = "home"; } catch (e) {}
    screen(); addRows(); wrapPath(); wrapRefs(); wrapReport();
    homeBlock();
    // the home's project card stays current when the person comes back to Home
    try { var sw = window.switchTab; if (typeof sw === "function" && !sw.x89) { var nsw = function (t) { var r = sw.apply(this, arguments); if (t === "home") setTimeout(homeBlock, 0); return r; }; nsw.x89 = true; window.switchTab = nsw; } } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
