/* Academic-Home 9.3 (the owner, 22 Dec 2026): "Ai provided files should be able to shrinked and be click to open and
   cover a whole interface without anything showing to disrupt. The same could happen to a certain answers ... The same
   should happen to quizzes and other features. With questions flagging ... in quiz exams on laptops, computers and
   tablets, all the numbers of the questions should be shown at the users right screen showing all the flagged, not
   answered and answered questions ... declutter the Ai interface very thoroughly. Make the Ai interface and features
   looks like but not exactly as the latest WhatsApp features ... Make the appearance of the handout very convincing
   that it's luxurious and make it show the app as well ... cool animations for the circled place [the bottom bar].
   Upgrade the app thoroughly one more time."

   1. Full screen: Ramz's slides, long answers and quizzes open over everything (nothing else shows) and shrink back.
   2. The exam panel: every question number on the right on a tablet or computer (a strip at the top on a phone),
      answered, flagged and not answered, and a tap goes to that question.
   3. Ramz decluttered: one header that holds the menu, answers and questions in bubbles, an answer's actions in one
      menu, three next steps, and one bar to type in where the microphone turns into Send.
   4. The bottom bar: a gold marker that slides to the tab you choose, and each icon moves when tapped.
   5. Smaller fixes: the Search tab lines up, the last row of Your tools fills the row, "Your files" everywhere,
      the handout reads like a printed book and shows pictures of the app.
   Readable source; it wraps the app's own global functions and never edits the built files. */
(function () {
  "use strict";
  if (window.__x93) return; window.__x93 = true;
  var D = document, H = D.documentElement;
  H.classList.add("x93");
  function $(id) { return D.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function calm() { try { return H.dataset.motion === "calm" || matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } }
  function buzz(k) { try { if (typeof haptic === "function") haptic(k || "select"); } catch (e) {} }
  function svg(p, w) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>"; }
  var IC = {
    grow: svg('<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>'),
    shrink: svg('<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/>'),
    chev: svg('<path d="M6 9l6 6 6-6"/>', 2.4),
    dots: svg('<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>', 2.2),
    pen: svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
    list: svg('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'),
    find: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    way: svg('<path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/>'),
    more: svg('<circle cx="12" cy="5" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="12" cy="19" r="1.3"/>', 2.2),
    up: svg('<path d="m18 15-6-6-6 6"/>', 2.4),
    down: svg('<path d="m6 9 6 6 6-6"/>', 2.4),
    x: svg('<path d="M6 6l12 12M18 6 6 18"/>', 2.4),
    slides: svg('<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>')
  };

  /* ================================================================ 1. full screen, and shrink back */
  var FS = null; // { node, mark, from, back, onClose }
  function fsShell() {
    var o = $("x93Full");
    if (o) return o;
    o = D.createElement("div");
    o.id = "x93Full"; o.className = "x93-full"; o.hidden = true;
    o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-labelledby", "x93FullT");
    o.innerHTML = '<div class="x93-full-bar"><h2 class="x93-full-t" id="x93FullT"></h2><span class="x93-full-tools" id="x93FullTools"></span>' +
      '<button type="button" class="x93-shrink" id="x93Shrink">' + IC.shrink + "<span>Shrink</span></button></div>" +
      '<div class="x93-full-body" id="x93FullBody"></div>';
    D.body.appendChild(o);
    $("x93Shrink").addEventListener("click", function () { fsClose(); });
    o.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); fsClose(); }
    }, true);
    return o;
  }
  function inset(r) {
    var w = innerWidth, h = innerHeight;
    return "inset(" + Math.max(0, r.top) + "px " + Math.max(0, w - r.right) + "px " + Math.max(0, h - r.bottom) + "px " + Math.max(0, r.left) + "px round 18px)";
  }
  /* opts: { title, node (moved in, and back on Shrink), html (shown instead), from (the element it grows from), tools (html of buttons) } */
  function fsOpen(opts) {
    if (FS) fsClose(true);
    var o = fsShell(), body = $("x93FullBody");
    $("x93FullT").textContent = opts.title || "";
    $("x93FullTools").innerHTML = opts.tools || "";
    body.innerHTML = "";
    var st = { node: null, mark: null, from: opts.from || null, back: D.activeElement, onClose: opts.onClose || null };
    if (opts.node) {
      st.node = opts.node; st.mark = D.createComment("x93-full");
      opts.node.parentNode.insertBefore(st.mark, opts.node);
      opts.node.classList.add("x93-in-full");
      body.appendChild(opts.node);
    } else {
      body.innerHTML = opts.html || "";
    }
    FS = st;
    o.hidden = false; H.classList.add("x93-full-open");
    body.scrollTop = 0;
    if (!calm() && st.from && o.animate) {
      try {
        var r = st.from.getBoundingClientRect();
        o.animate([{ clipPath: inset(r), opacity: .6 }, { clipPath: "inset(0px 0px 0px 0px round 0px)", opacity: 1 }], { duration: 420, easing: "cubic-bezier(.2,.85,.25,1)" });
        body.animate([{ transform: "scale(.97)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 420, easing: "cubic-bezier(.2,.85,.25,1)" });
      } catch (e) {}
    }
    try { $("x93Shrink").focus({ preventScroll: true }); } catch (e) {}
    buzz("select");
  }
  function fsClose(now) {
    var st = FS, o = $("x93Full"); if (!st || !o) return;
    FS = null;
    var done = function () {
      o.hidden = true; H.classList.remove("x93-full-open");
      if (st.node && st.mark && st.mark.parentNode) { st.mark.parentNode.insertBefore(st.node, st.mark); st.mark.remove(); }
      if (st.node) st.node.classList.remove("x93-in-full");
      $("x93FullBody").innerHTML = "";
      if (st.onClose) try { st.onClose(); } catch (e) {}
      var t = st.from && st.from.isConnected ? st.from : st.back;
      try { if (t && t.focus) t.focus({ preventScroll: true }); } catch (e) {}
    };
    var target = st.from && st.from.isConnected ? st.from : (st.mark && st.mark.parentNode ? st.mark.parentNode : null);
    if (now || calm() || !target || !o.animate) return done();
    try {
      var r = target.getBoundingClientRect();
      if (!r.width) return done();
      var a = o.animate([{ clipPath: "inset(0px 0px 0px 0px round 0px)", opacity: 1 }, { clipPath: inset(r), opacity: .5 }], { duration: 340, easing: "cubic-bezier(.4,0,.6,1)" });
      a.onfinish = done;
    } catch (e) { done(); }
  }

  function growBtn(label) {
    var b = D.createElement("button");
    b.type = "button"; b.className = "x93-grow"; b.setAttribute("aria-label", label || "Full screen"); b.title = label || "Full screen";
    b.innerHTML = IC.grow;
    return b;
  }

  // Ramz's long answers (and research answers) get a Full screen button in the corner
  function plainLen(el) { return (el.textContent || "").replace(/\s+/g, " ").length; }
  function answers() {
    var list = D.querySelectorAll("#remyChatMessages .chat-bubble-assistant, #citeChatMessages .chat-bubble-assistant");
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      if (b.querySelector(":scope > .x93-grow")) continue;
      if (plainLen(b) < 420 && !b.querySelector("table")) continue;
      var g = growBtn("Open this answer full screen");
      g.addEventListener("click", function (e) { e.stopPropagation(); openAnswer(this.parentNode); });
      b.insertBefore(g, b.firstChild);
    }
  }
  function openAnswer(b) {
    if (!b) return;
    fsOpen({ title: "Ramz’s answer", node: b, from: b });
  }

  // slides Ramz made: a small file card in the chat; a tap shows every slide full screen
  function decks() {
    var list = D.querySelectorAll(".ai-deck");
    for (var i = 0; i < list.length; i++) {
      var d = list[i];
      if (d.dataset.x93) continue;
      d.dataset.x93 = "1";
      var open = d.querySelector(".ai-deck-open");
      var m = open && /aiDeckOpen\('((?:[^'\\]|\\.)*)'\)/.exec(open.getAttribute("onclick") || "");
      if (!m) continue;
      d.dataset.key = m[1].replace(/\\(.)/g, "$1");
      d.classList.add("x93-file");
      var txt = d.querySelector(".ai-deck-txt");
      if (txt) {
        txt.setAttribute("role", "button"); txt.tabIndex = 0;
        txt.setAttribute("aria-label", "Show " + ((txt.querySelector("strong") || {}).textContent || "the slides") + " full screen");
        txt.addEventListener("click", function () { openDeck(this.closest(".ai-deck")); });
        txt.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openDeck(this.closest(".ai-deck")); } });
      }
    }
  }
  function bulletText(b) { return typeof b === "string" ? b : (b && (b.text || b.t)) || ""; }
  function slideHtml(s, i) {
    var pts = [].concat(s.bullets || [], s.left || [], s.right || []).map(bulletText).filter(Boolean).slice(0, 7);
    return '<li class="x93-slide"><span class="x93-slide-n">' + (i + 1) + '</span><div class="x93-slide-in"><h3>' + esc(s.title || ("Slide " + (i + 1))) + "</h3>" +
      (s.subtitle ? "<p>" + esc(s.subtitle) + "</p>" : "") +
      (pts.length ? "<ul>" + pts.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul>" : "") + "</div></li>";
  }
  function openDeck(card) {
    if (!card) return;
    var key = card.dataset.key, title = ((card.querySelector(".ai-deck-txt strong") || {}).textContent || "Your slides");
    var tools = '<button type="button" class="btn btn-gold x93-full-go" id="x93DeckGo">' + IC.slides + "<span>Open in Slide Studio</span></button>";
    fsOpen({ title: title, html: '<p class="x93-full-wait">Getting the slides…</p>', from: card, tools: tools });
    var go = $("x93DeckGo");
    if (go) go.addEventListener("click", function () { fsClose(true); try { aiDeckOpen(key); } catch (e) {} });
    if (typeof _studioLoadDraft !== "function") return;
    _studioLoadDraft(key).then(function (d) {
      var body = $("x93FullBody"); if (!body || !FS) return;
      var slides = d && d.deck && Array.isArray(d.deck.slides) ? d.deck.slides : null;
      body.innerHTML = slides && slides.length
        ? '<ol class="x93-slides">' + slides.map(slideHtml).join("") + "</ol>"
        : '<p class="x93-full-wait">These slides aren’t on this device any more.</p>';
    }, function () { var body = $("x93FullBody"); if (body) body.innerHTML = '<p class="x93-full-wait">These slides couldn’t be opened. Try again.</p>'; });
  }

  // a practice quiz opens full screen too (it keeps working there: answers, keys, Flashcards, Exam mode)
  function quiz() {
    var q = $("quizOutput"); if (!q) return;
    var head = q.querySelector(".quiz-title-block");
    if (!head || head.querySelector(".x93-grow")) return;
    var g = growBtn("Open the quiz full screen");
    g.addEventListener("click", function () { fsOpen({ title: ($("quizTitle") || {}).textContent || "Practice quiz", node: q, from: q }); });
    head.appendChild(g);
  }

  /* ================================================================ 2. the exam panel */
  function examState() {
    try { if (typeof studyS !== "undefined" && studyS && studyS.kind === "exam" && !studyS.finished) return studyS; } catch (e) {}
    return null;
  }
  function has(v) { try { return typeof _exHas === "function" ? _exHas(v) : (v != null && v !== ""); } catch (e) { return false; } }
  function navRender() {
    var st = examState(), box = D.querySelector("#studySession .st");
    var nav = $("x93Nav");
    if (!st || !box || !Array.isArray(st.order)) {
      if (nav) nav.remove();
      if (box) box.classList.remove("x93-exam");
      return;
    }
    if (!nav) {
      nav = D.createElement("aside");
      nav.id = "x93Nav"; nav.className = "x93-nav"; nav.setAttribute("aria-labelledby", "x93NavH");
      var before = box.querySelector(".st-body");
      box.insertBefore(nav, before);
      nav.addEventListener("click", function (e) {
        var c = e.target.closest("[data-q]");
        if (c) { buzz("select"); try { _exJump(+c.dataset.q); } catch (x) {} return; }
        if (e.target.closest("[data-x93=finish]")) { try { _exFinishAsk(); } catch (x) {} }
        if (e.target.closest("[data-x93=filter]")) {
          var f = e.target.closest("[data-x93=filter]").dataset.f;
          nav.dataset.only = nav.dataset.only === f ? "" : f;
          navRender();
        }
      });
    }
    box.classList.add("x93-exam");
    var n = st.order.length, done = 0, flagged = 0;
    var cells = st.order.map(function (q, i) {
      var a = has(st.ans[q]), f = !!(st.flags && st.flags[q]), now = !st.overview && i === st.idx;
      if (a) done++; if (f) flagged++;
      var only = nav.dataset.only;
      var hide = only === "flag" ? !f : only === "left" ? a : false;
      return '<button type="button" class="x93-q' + (a ? " done" : "") + (f ? " flag" : "") + (now ? " now" : "") + '" data-q="' + i + '"' + (hide ? " hidden" : "") +
        (now ? ' aria-current="step"' : "") + ' aria-label="Question ' + (i + 1) + ", " + (a ? "answered" : "not answered") + (f ? ", flagged" : "") + '">' + (i + 1) + "</button>";
    }).join("");
    var left = n - done, only = nav.dataset.only || "";
    var sig = cells + "|" + only;
    if (nav.dataset.sig === sig) return;
    nav.dataset.sig = sig;
    nav.innerHTML = '<h3 class="x93-nav-h" id="x93NavH">Questions</h3>' +
      '<div class="x93-nav-keys">' +
      '<span class="x93-key done"><i></i><b>' + done + "</b> answered</span>" +
      '<button type="button" class="x93-key flag" data-x93="filter" data-f="flag" aria-pressed="' + (only === "flag") + '"><i></i><b>' + flagged + "</b> flagged</button>" +
      '<button type="button" class="x93-key left" data-x93="filter" data-f="left" aria-pressed="' + (only === "left") + '"><i></i><b>' + left + "</b> not answered</button></div>" +
      '<div class="x93-nav-grid" role="group" aria-label="Go to a question">' + cells + "</div>" +
      '<button type="button" class="btn btn-secondary btn-block x93-nav-end" data-x93="finish">Finish the exam</button>';
    var now = nav.querySelector(".x93-q.now");
    if (now && nav.scrollWidth > nav.clientWidth + 4) { try { now.scrollIntoView({ block: "nearest", inline: "center" }); } catch (e) {} }
  }
  function wrapExam() {
    ["_exRender", "_exChoose", "_exFlag", "_exJump", "_exOverview", "_exFinish", "_exShowAll", "studyClose", "_ex70Out", "_exGo", "_exWrite", "_exFinishAsk"].forEach(function (k) {
      var f = window[k];
      if (typeof f !== "function" || f.x93) return;
      var w = function () { var r = f.apply(this, arguments); try { navRender(); } catch (e) {} return r; };
      w.x93 = true; window[k] = w;
    });
  }
  // a written answer counts as answered as soon as something is typed
  D.addEventListener("input", function (e) { if (e.target && e.target.closest && e.target.closest("#studySession")) setTimeout(navRender, 0); }, true);

  /* ================================================================ 3. Ramz, decluttered */
  var MENU = null;
  function menuClose() {
    if (!MENU) return;
    var m = MENU; MENU = null;
    if (calm() || !m.el.animate) { m.el.remove(); }
    else { var a = m.el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.96) translateY(-4px)" }], { duration: 140, easing: "ease-in" }); a.onfinish = function () { m.el.remove(); }; }
    try { if (m.back && m.back.focus) m.back.focus({ preventScroll: true }); } catch (e) {}
  }
  /* items: [{ label, icon, go, pressed }]; at: the element it opens under */
  function menuOpen(at, title, items) {
    menuClose();
    var el = D.createElement("div");
    el.className = "x93-menu"; el.setAttribute("role", "menu"); el.setAttribute("aria-label", title);
    el.innerHTML = items.map(function (it, i) {
      return '<button type="button" role="menuitem" class="x93-mi' + (it.pressed ? " on" : "") + '" data-i="' + i + '">' + (it.icon || "") + "<span>" + esc(it.label) + "</span></button>";
    }).join("");
    D.body.appendChild(el);
    // 11.1: the menu stays below the phone's status bar and above its home bar, and scrolls if it is taller
    var safeT = parseFloat(getComputedStyle(D.documentElement).getPropertyValue("--x97-top")) || 0, minT = safeT + 10, maxB = innerHeight - 10;
    el.style.maxHeight = (maxB - minT) + "px";
    var r = at.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
    var left = Math.min(Math.max(10, r.left + r.width / 2 - w / 2), innerWidth - w - 10);
    var top = r.bottom + 8;
    if (top + h > maxB) { var up = r.top - h - 8; top = up >= minT ? up : Math.max(minT, Math.min(top, maxB - h)); }
    el.style.left = left + "px"; el.style.top = top + "px";
    el.style.transformOrigin = (r.left + r.width / 2 - left) + "px " + (top > r.top ? "0" : "100%");
    MENU = { el: el, back: at, at: r.top };
    el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-i]"); if (!b) return;
      var it = items[+b.dataset.i]; menuClose();
      try { it.go(); } catch (x) {}
    });
    el.addEventListener("keydown", function (e) {
      var bs = [].slice.call(el.querySelectorAll(".x93-mi")), i = bs.indexOf(D.activeElement);
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); menuClose(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); bs[(i + 1) % bs.length].focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); bs[(i - 1 + bs.length) % bs.length].focus(); }
      else if (e.key === "Tab") { e.preventDefault(); menuClose(); }
    });
    if (!calm() && el.animate) el.animate([{ opacity: 0, transform: "scale(.94) translateY(-6px)" }, { opacity: 1, transform: "none" }], { duration: 190, easing: "cubic-bezier(.2,.9,.3,1.2)" });
    var first = el.querySelector(".x93-mi"); if (first) first.focus({ preventScroll: true });
  }
  D.addEventListener("pointerdown", function (e) { if (MENU && !MENU.el.contains(e.target) && !(MENU.back && MENU.back.contains(e.target))) menuClose(); }, true);
  addEventListener("resize", function () { menuClose(); });
  D.addEventListener("scroll", function () {
    if (!MENU || !MENU.back) return;
    var r = MENU.back.getBoundingClientRect(); // only when what it opened from has moved
    if (!MENU.at || Math.abs(r.top - MENU.at) > 6) menuClose();
  }, true);

  function click(id) { var b = typeof id === "string" ? $(id) : id; if (b) b.click(); }
  // the header: one button (Ramz, and what Ramz is doing) that opens Ramz's menu
  function header() {
    var t = D.querySelector("#screen-ai .ai-top-title.rz77");
    if (!t || t.dataset.x93) return;
    t.dataset.x93 = "1";
    t.setAttribute("role", "button"); t.tabIndex = 0; t.setAttribute("aria-haspopup", "menu"); t.removeAttribute("aria-hidden");
    t.setAttribute("aria-label", "Ramz: chats and settings");
    var lock = t.querySelector(".rz77-lock") || t;
    lock.insertAdjacentHTML("beforeend", '<span class="x93-busy" id="x93Busy" hidden>writing…</span>');
    t.insertAdjacentHTML("beforeend", '<span class="x93-hchev">' + IC.chev + "</span>");
    var go = function () {
      menuOpen(t, "Ramz", [
        { label: "New chat", icon: IC.pen, go: function () { click("aiNewBtn"); } },
        { label: "Your chats", icon: IC.list, go: function () { click("aiPanelBtn"); } },
        { label: "Search in this chat", icon: IC.find, go: findOpen },
        { label: "Chat, Study or Research", icon: IC.way, go: function () { click("aiToolChip"); } },
        { label: "More", icon: IC.more, go: function () { click("aiMoreBtn"); } }
      ]);
    };
    t.addEventListener("click", function (e) { if (e.target.closest("button") && e.target.closest("button") !== t) return; go(); });
    t.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") { e.preventDefault(); go(); } });
  }
  function busy() {
    var b = $("x93Busy"); if (!b) return;
    var m = $("remyChatMessages");
    var on = !!(m && m.querySelector(".typing-indicator, .chat-typing, .ai-wait-head, .ai-think-steps, .remy-typing"));
    var s = $("remyChatSendBtn");
    if (s && /stop/i.test(s.getAttribute("aria-label") || "")) on = true;
    if (b.hidden === on) b.hidden = !on;
    var t = b.closest(".rz77"); if (t) t.classList.toggle("x93-is-busy", on);
  }

  // each answer: its actions in one menu (a tap on the small arrow, a long press, or a right-click)
  function actsOf(bubble) {
    var bar = bubble.querySelector(".chat-action-bar"); if (!bar) return [];
    return [].slice.call(bar.querySelectorAll("button")).map(function (b) {
      var s = b.querySelector("span"), ic = b.querySelector("svg");
      return { label: (s ? s.textContent : b.getAttribute("aria-label") || b.textContent || "").trim(), icon: ic ? ic.outerHTML : "", pressed: b.getAttribute("aria-pressed") === "true", go: function () { b.click(); } };
    }).filter(function (a) { return a.label; });
  }
  function answerMenu(bubble, at) {
    var items = actsOf(bubble);
    if (plainLen(bubble) >= 160 || bubble.querySelector("table")) items.push({ label: "Full screen", icon: IC.grow, go: function () { openAnswer(bubble); } });
    if (!items.length) return;
    menuOpen(at || bubble, "This answer", items);
  }
  function bubbles() {
    var list = D.querySelectorAll("#remyChatMessages .chat-bubble-assistant");
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      if (!b.querySelector(".chat-action-bar")) continue;
      if (b.querySelector(":scope > .x93-amore")) continue;
      b.classList.add("x93-b");
      var m = D.createElement("button");
      m.type = "button"; m.className = "x93-amore"; m.setAttribute("aria-haspopup", "menu");
      m.setAttribute("aria-label", "Copy, listen, rate or open this answer");
      m.innerHTML = IC.chev;
      m.addEventListener("click", function (e) { e.stopPropagation(); answerMenu(this.parentNode, this); });
      b.appendChild(m);
    }
  }
  var press = null;
  D.addEventListener("contextmenu", function (e) {
    var b = e.target.closest && e.target.closest("#remyChatMessages .chat-bubble-assistant.x93-b");
    if (!b || e.target.closest("a, button, input, textarea")) return;
    if (String(getSelection && getSelection()).length) return; // a selection keeps the phone's own Copy
    e.preventDefault(); answerMenu(b, b.querySelector(".x93-amore") || b);
  });
  D.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "touch") return;
    var b = e.target.closest && e.target.closest("#remyChatMessages .chat-bubble-assistant.x93-b");
    if (!b || e.target.closest("a, button")) return;
    var x = e.clientX, y = e.clientY;
    press = { b: b, x: x, y: y, t: setTimeout(function () { press = null; buzz("select"); answerMenu(b, b.querySelector(".x93-amore") || b); }, 520) };
  }, true);
  ["pointerup", "pointercancel"].forEach(function (k) { D.addEventListener(k, function () { if (press) { clearTimeout(press.t); press = null; } }, true); });
  D.addEventListener("pointermove", function (e) { if (press && Math.abs(e.clientX - press.x) + Math.abs(e.clientY - press.y) > 12) { clearTimeout(press.t); press = null; } }, true);

  // next steps: the three most used, the rest behind More
  var KEEP = /^(Explain more simply|Give an example|Quiz me on this|Make slides from this)$/i;
  function followups() {
    var list = D.querySelectorAll("#remyChatMessages .remy-followups");
    for (var i = 0; i < list.length; i++) {
      var f = list[i];
      if (f.dataset.x93) continue;
      var chips = [].slice.call(f.querySelectorAll(".intent-chip"));
      if (chips.length <= 3) { f.dataset.x93 = "1"; continue; }
      f.dataset.x93 = "1";
      var keep = chips.filter(function (c) { return KEEP.test(c.textContent.trim()); }).slice(0, 3);
      if (keep.length < 3) keep = keep.concat(chips.filter(function (c) { return keep.indexOf(c) < 0; }).slice(0, 3 - keep.length));
      chips.forEach(function (c) { if (keep.indexOf(c) < 0) c.classList.add("x93-later"); });
      for (var k = keep.length - 1; k >= 0; k--) f.insertBefore(keep[k], f.firstChild);
      var m = D.createElement("button");
      m.type = "button"; m.className = "intent-chip x93-chipmore"; m.setAttribute("aria-expanded", "false");
      m.textContent = "More";
      m.addEventListener("click", function () {
        var fl = this.parentNode, open = this.getAttribute("aria-expanded") !== "true";
        fl.classList.toggle("x93-all", open); this.setAttribute("aria-expanded", String(open)); this.textContent = open ? "Fewer" : "More";
      });
      f.insertBefore(m, keep[keep.length - 1].nextSibling);
    }
  }

  // one bar to type in: + on the left, the microphone turns into Send once there are words
  function composer() {
    var box = D.querySelector("#aiComposer .ai-box"), ta = $("remyInput");
    if (!box || !ta) return;
    var s = $("remyChatSendBtn");
    var on = !!ta.value.trim() || !!(s && (/stop/i.test(s.getAttribute("aria-label") || "") || s.classList.contains("stop")));
    box.classList.toggle("x93-has", on);
    if (!ta.dataset.x93) {
      ta.dataset.x93 = "1";
      ["input", "change", "focus", "blur"].forEach(function (k) { ta.addEventListener(k, composer); });
    }
  }

  // Search in this chat: marks each place the words appear; Up and Down move between them
  var FIND = { hits: [], i: 0 };
  function findOpen() {
    var bar = $("x93Find");
    if (!bar) {
      var top = D.querySelector("#screen-ai .ai-top"); if (!top) return;
      bar = D.createElement("div");
      bar.id = "x93Find"; bar.className = "x93-find"; bar.setAttribute("role", "search");
      bar.innerHTML = '<label class="sr-only" for="x93FindIn">Search in this chat</label>' + IC.find +
        '<input id="x93FindIn" type="search" placeholder="Search in this chat" autocomplete="off" enterkeyhint="search">' +
        '<span class="x93-find-n" id="x93FindN" aria-live="polite"></span>' +
        '<button type="button" class="x93-find-b" id="x93FindUp" aria-label="Earlier match">' + IC.up + "</button>" +
        '<button type="button" class="x93-find-b" id="x93FindDn" aria-label="Later match">' + IC.down + "</button>" +
        '<button type="button" class="x93-find-b" id="x93FindX" aria-label="Close search">' + IC.x + "</button>";
      top.parentNode.insertBefore(bar, top.nextSibling);
      var inp = $("x93FindIn");
      inp.addEventListener("input", function () { findRun(inp.value); });
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); findStep(e.shiftKey ? -1 : 1); }
        if (e.key === "Escape") { e.preventDefault(); findClose(); }
      });
      $("x93FindUp").addEventListener("click", function () { findStep(-1); });
      $("x93FindDn").addEventListener("click", function () { findStep(1); });
      $("x93FindX").addEventListener("click", findClose);
    }
    bar.hidden = false; H.classList.add("x93-finding");
    var i2 = $("x93FindIn"); i2.focus(); if (i2.value) findRun(i2.value);
  }
  function findClose() {
    var bar = $("x93Find"); if (bar) bar.hidden = true;
    H.classList.remove("x93-finding");
    findRun("");
  }
  function findRun(q) {
    q = String(q || "").trim().toLowerCase();
    FIND.hits = []; FIND.i = 0;
    var hl = typeof CSS !== "undefined" && CSS.highlights && typeof Highlight === "function";
    if (hl) { CSS.highlights.delete("x93-find"); CSS.highlights.delete("x93-find-now"); }
    D.querySelectorAll(".x93-hit").forEach(function (b) { b.classList.remove("x93-hit", "x93-hit-now"); });
    var n = $("x93FindN");
    if (!q) { if (n) n.textContent = ""; return; }
    var root = $("remyChatMessages"); if (!root) return;
    var w = D.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (t) { return t.parentNode.closest(".chat-action-bar, .x93-amore, .x93-grow, .remy-followups, script, style") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } });
    var t;
    while ((t = w.nextNode())) {
      var s = t.nodeValue.toLowerCase(), at = 0, k;
      while ((k = s.indexOf(q, at)) >= 0) {
        if (hl) { var r = new Range(); r.setStart(t, k); r.setEnd(t, k + q.length); FIND.hits.push({ r: r, b: t.parentNode.closest(".chat-bubble") }); }
        else FIND.hits.push({ r: null, b: t.parentNode.closest(".chat-bubble") });
        at = k + q.length;
      }
    }
    if (hl && FIND.hits.length) CSS.highlights.set("x93-find", new Highlight(...FIND.hits.map(function (h) { return h.r; })));
    FIND.hits.forEach(function (h) { if (h.b) h.b.classList.add("x93-hit"); });
    FIND.i = FIND.hits.length - 1; // start with the newest, as a chat is read from the bottom
    findShow();
  }
  function findStep(d) { if (!FIND.hits.length) return; FIND.i = (FIND.i + d + FIND.hits.length) % FIND.hits.length; findShow(); }
  function findShow() {
    var n = $("x93FindN"), h = FIND.hits[FIND.i];
    if (n) n.textContent = FIND.hits.length ? (FIND.i + 1) + " of " + FIND.hits.length : "Not found";
    D.querySelectorAll(".x93-hit-now").forEach(function (b) { b.classList.remove("x93-hit-now"); });
    if (!h) return;
    if (h.r && CSS.highlights) CSS.highlights.set("x93-find-now", new Highlight(h.r));
    if (h.b) h.b.classList.add("x93-hit-now");
    try {
      var el = h.r ? h.r.startContainer.parentNode : h.b;
      el.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" });
    } catch (e) {}
  }

  /* ================================================================ 4. the bottom bar */
  function pill() {
    var bar = D.querySelector(".tabbar"); if (!bar) return;
    H.classList.add("x93-nav");
    var p = bar.querySelector(".x93-pill");
    if (!p) { p = D.createElement("span"); p.className = "x93-pill"; p.setAttribute("aria-hidden", "true"); bar.insertBefore(p, bar.firstChild); }
    var a = bar.querySelector(".tab-btn.active");
    if (!a || !a.getClientRects().length) { p.style.opacity = "0"; return; }
    var br = bar.getBoundingClientRect(), r = a.getBoundingClientRect();
    var x = r.left - br.left - bar.clientLeft + bar.scrollLeft, y = r.top - br.top - bar.clientTop + bar.scrollTop;
    var first = !p.dataset.on;
    if (first || calm()) p.style.transition = "none";
    p.style.width = r.width + "px"; p.style.height = r.height + "px";
    p.style.transform = "translate(" + x + "px," + y + "px)";
    p.style.opacity = "1";
    p.dataset.tab = a.dataset.tab || "";
    if (first || calm()) { void p.offsetWidth; p.style.transition = ""; }
    p.dataset.on = "1";
  }
  function tapFx(btn, e) {
    if (calm()) return;
    var ic = btn.querySelector("svg");
    if (ic) { btn.classList.remove("x93-tap"); void btn.offsetWidth; btn.classList.add("x93-tap"); setTimeout(function () { btn.classList.remove("x93-tap"); }, 520); }
    var r = btn.getBoundingClientRect(), s = D.createElement("span");
    s.className = "x93-ripple"; s.setAttribute("aria-hidden", "true");
    var size = Math.max(r.width, r.height) * 1.6;
    s.style.width = s.style.height = size + "px";
    s.style.left = ((e && e.clientX ? e.clientX : r.left + r.width / 2) - r.left - size / 2) + "px";
    s.style.top = ((e && e.clientY ? e.clientY : r.top + r.height / 2) - r.top - size / 2) + "px";
    btn.appendChild(s); setTimeout(function () { s.remove(); }, 600);
  }
  D.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".tabbar .tab-btn");
    if (!b) return;
    tapFx(b, e);
    setTimeout(pill, 0); setTimeout(pill, 260);
  }, true);
  addEventListener("resize", function () { setTimeout(pill, 60); });

  /* ================================================================ 5. smaller fixes */
  // the last row of tools on Home fills the row (no tile left alone)
  function tiles() {
    var lists = D.querySelectorAll(".home-list");
    for (var i = 0; i < lists.length; i++) {
      var l = lists[i];
      var cs = getComputedStyle(l);
      if (cs.display !== "grid") { if (l.classList.contains("x93-fit")) l.classList.remove("x93-fit"); continue; }
      var cols = cs.gridTemplateColumns.split(" ").filter(Boolean).length;
      if (l.classList.contains("x93-fit")) cols = +l.dataset.cols || cols;
      if (cols !== 3) continue;
      // 11.1: a class is changed only when it must, so this doesn't wake the page's change watchers on every frame
      if (l.dataset.cols !== "3") l.dataset.cols = "3";
      var kids = [].slice.call(l.children).filter(function (c) { return c.getClientRects().length && getComputedStyle(c).display !== "none"; });
      if (!l.classList.contains("x93-fit")) l.classList.add("x93-fit");
      var rest = kids.length % 3, want = new Map();
      if (rest === 1) want.set(kids[kids.length - 1], "x93-w6");
      if (rest === 2) { want.set(kids[kids.length - 1], "x93-w3"); want.set(kids[kids.length - 2], "x93-w3"); }
      [].slice.call(l.children).forEach(function (c) { ["x93-w3", "x93-w6"].forEach(function (k) { var on = want.get(c) === k; if (c.classList.contains(k) !== on) c.classList.toggle(k, on); }); });
    }
  }

  // the screen is called Your files, so every sentence that sends people there says Your files
  var WORDS = /Your activity/g;
  function words(root) {
    if (!root || !root.querySelectorAll) return;
    if (root.id === "x93Full" || (root.closest && root.closest("script,style,textarea,input"))) return;
    var w = D.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), t, hit = [];
    while ((t = w.nextNode())) if (t.nodeValue.indexOf("Your activity") >= 0) hit.push(t);
    hit.forEach(function (n) { n.nodeValue = n.nodeValue.replace(WORDS, "Your files"); });
  }
  function wrapToast() {
    var f = window.showToast; if (typeof f !== "function" || f.x93) return;
    var w = function (m) { var a = [].slice.call(arguments); if (typeof a[0] === "string") a[0] = a[0].replace(WORDS, "Your files"); return f.apply(this, a); };
    w.x93 = true; window.showToast = w;
  }

  // the research handout reads like a printed book, and its pictures of the app show in the page
  function handout() {
    var page = $("hoPage"); if (!page) return;
    var art = page.querySelector(".x90-read");
    page.classList.add("x93-book");
    if (art && !art.dataset.x93) {
      art.dataset.x93 = "1";
      art.querySelectorAll("p").forEach(function (p) {
        var m = /^!\[([^\]]*)\]\((\/handout\/[a-z0-9-]+\.(?:webp|png|jpg))\)$/.exec(p.textContent.trim());
        if (!m) return;
        var f = D.createElement("figure");
        f.className = "x93-fig";
        f.innerHTML = '<img src="' + esc(m[2]) + '" alt="' + esc(m[1]) + '" loading="lazy" decoding="async"><figcaption>' + esc(m[1]) + "</figcaption>";
        p.replaceWith(f);
      });
      var h = art.querySelector("h2");
      if (h && !h.querySelector(".x93-pn")) {
        var m2 = /^Part (\d+): (.*)$/.exec(h.textContent);
        if (m2) h.innerHTML = '<span class="x93-pn">Part ' + esc(m2[1]) + '</span><span class="x93-pt">' + esc(m2[2]) + "</span>";
      }
      if (!art.querySelector(".x93-orn")) art.insertAdjacentHTML("beforeend", '<p class="x93-orn" aria-hidden="true">❦</p>');
    }
    var cover = page.querySelector(".x90-cover");
    if (cover && !cover.dataset.x93) {
      cover.dataset.x93 = "1";
      cover.insertAdjacentHTML("afterbegin", '<span class="x93-crest" aria-hidden="true">AH</span>');
    }
  }

  // Print or save as PDF: the same book, with its cover and the pictures of the app (black Times New Roman 12 throughout)
  function bookHtml(d) {
    var md = window.AH90md || function (t) { return "<p>" + esc(t) + "</p>"; };
    var fig = function (h) {
      return h.replace(/<p>!\[([^\]]*)\]\((\/handout\/[a-z0-9-]+\.(?:webp|png|jpg))\)<\/p>/g, function (_, c, src) {
        return '<figure><img src="' + location.origin + src + '" alt="' + c + '"><figcaption>' + c + "</figcaption></figure>";
      });
    };
    var css = "@page{size:A4;margin:2.54cm}body{font:12pt/1.6 'Times New Roman',Times,serif;color:#000;margin:0}" +
      ".cover{box-sizing:border-box;height:24cm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;border:1.5pt solid #000;outline:0.5pt solid #000;outline-offset:-6pt;page-break-after:always}" +
      ".crest{width:60pt;height:60pt;border-radius:50%;border:1pt solid #000;display:flex;align-items:center;justify-content:center;font-weight:700;letter-spacing:1pt;margin-bottom:24pt}" +
      ".cover h1{font-size:12pt;font-weight:700;letter-spacing:3pt;text-transform:uppercase;margin:0 0 10pt}.cover p{margin:0}.rule{width:90pt;border-top:0.75pt solid #000;margin:18pt auto}" +
      "h2{page-break-before:always;font-size:12pt;font-weight:700;text-align:center;margin:0 0 18pt;padding-bottom:12pt;border-bottom:0.75pt solid #000}h2 small{display:block;font-size:12pt;letter-spacing:3pt;text-transform:uppercase;margin-bottom:4pt}" +
      "h3,h4{font-size:12pt;font-weight:700;margin:16pt 0 6pt}table{border-collapse:collapse;width:100%}td,th{border:1px solid #000;padding:4px 6px;text-align:left}" +
      "figure{margin:14pt 0;text-align:center;page-break-inside:avoid}figure img{width:5.2cm;border:0.75pt solid #000;border-radius:10pt}figcaption{font-style:italic;margin-top:6pt}.orn{text-align:center;margin-top:18pt}";
    // a heading stays on the page of the words under it, a picture beside its words, and the closing mark with the last block
    var keep = function (h) {
      var box = D.createElement("div"); box.innerHTML = h;
      var kids = [].slice.call(box.children), out = [];
      var isHead = function (k) { return /^H[34]$/.test(k.tagName) || (k.tagName === "P" && k.children.length === 1 && k.firstElementChild.tagName === "STRONG" && k.textContent.trim() === k.firstElementChild.textContent.trim()); };
      for (var i = 0; i < kids.length; i++) {
        var k = kids[i];
        if (isHead(k)) {
          var g = [k.outerHTML], side = false;
          while (kids[i + 1] && isHead(kids[i + 1])) g.push(kids[++i].outerHTML); // heading on heading: keep going to the words
          if (kids[i + 1]) g.push(kids[++i].outerHTML);
          if (kids[i + 1] && kids[i + 1].tagName === "FIGURE") { g.push(kids[++i].outerHTML); side = g.length === 3 && /^<h3/i.test(g[0]); }
          out.push('<div class="keep' + (side ? " side" : "") + '">' + g.join("") + "</div>");
        } else out.push(k.outerHTML);
      }
      var end = '<p class="orn">❦</p>';
      if (out.length) out[out.length - 1] = '<div class="keep">' + out[out.length - 1] + end + "</div>"; else out.push(end);
      return out.join("");
    };
    css += ".keep{break-inside:avoid;page-break-inside:avoid}h2{break-after:avoid;page-break-after:avoid}h3,h4{break-after:avoid;page-break-after:avoid}" +
      ".side{display:grid;grid-template-columns:1fr 4.4cm;grid-template-rows:auto 1fr;column-gap:0.8cm;align-items:start}.side h3{margin-top:0}.side h3,.side p{grid-column:1}.side figure{grid-column:2;grid-row:1/span 2;margin:0}.side figure img{width:3.8cm}";
    return "<!doctype html><html><head><meta charset=\"utf-8\"><title>" + esc(d.title) + "</title><style>" + css + "</style></head><body>" +
      '<section class="cover"><div class="crest">AH</div><h1>' + esc(d.title) + '</h1><div class="rule"></div><p>' + esc(d.subtitle || "") + '</p><div class="rule"></div><p>Academic-Home</p></section>' +
      d.parts.map(function (p) {
        var m = /^Part (\d+): (.*)$/.exec(p.title);
        return "<h2>" + (m ? "<small>Part " + esc(m[1]) + "</small>" + esc(m[2]) : esc(p.title)) + "</h2>" + keep(fig(md(p.md)));
      }).join("") + "</body></html>";
  }
  D.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest('#hoPage [data-ho="print"]');
    if (!b || typeof authFetch !== "function") return;
    e.preventDefault(); e.stopPropagation();
    var w = window.open("", "_blank");
    if (!w) { try { showToast("Allow pop-ups to print the handout."); } catch (x) {} return; }
    w.document.write('<!doctype html><p style="font:12pt Times New Roman,serif">Getting the handout ready…</p>');
    authFetch("/api/handout", {}, 45000).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.parts) throw new Error("not yours");
      w.document.open(); w.document.write(bookHtml(d)); w.document.close();
      var go = function () { try { w.focus(); w.print(); } catch (x) {} };
      var imgs = w.document.images, left = imgs.length;
      if (!left) return setTimeout(go, 300);
      [].forEach.call(imgs, function (im) { var f = function () { if (--left === 0) setTimeout(go, 200); }; if (im.complete) f(); else { im.onload = f; im.onerror = f; } });
    }).catch(function () { try { w.close(); showToast("The handout couldn’t be loaded. Check your connection and try again."); } catch (x) {} });
  }, true);

  /* ================================================================ hooks */
  function wrapSwitch() {
    var sw = window.switchTab; if (typeof sw !== "function" || sw.x93) return;
    var w = function () { var r = sw.apply(this, arguments); setTimeout(pill, 0); setTimeout(pill, 300); setTimeout(tiles, 50); return r; };
    w.x93 = true; window.switchTab = w;
  }
  var pend = false, n = 0;
  function tick() {
    pend = false;
    wrapSwitch(); wrapExam(); wrapToast();
    answers(); decks(); quiz(); header(); busy(); bubbles(); followups(); composer(); tiles(); handout(); pill();
    if ($("studySession") && !$("studySession").hidden) navRender();
  }
  function soon() { if (!pend) { pend = true; (window.requestAnimationFrame || setTimeout)(tick, 40); } }
  try {
    new MutationObserver(function (ms) {
      soon();
      for (var i = 0; i < ms.length; i++) for (var j = 0; j < ms[i].addedNodes.length; j++) {
        var a = ms[i].addedNodes[j];
        if (a.nodeType === 1 && a.textContent && a.textContent.indexOf("Your activity") >= 0) words(a);
        else if (a.nodeType === 3 && a.nodeValue.indexOf("Your activity") >= 0) a.nodeValue = a.nodeValue.replace(WORDS, "Your files");
      }
    }).observe(D.body, { childList: true, subtree: true });
  } catch (e) {}
  var iv = setInterval(function () { tick(); if (++n > 24) clearInterval(iv); }, 500);
  words(D.body); tick();
  window.x93 = { bookHtml: bookHtml, fsOpen: fsOpen, fsClose: fsClose, navRender: navRender, findOpen: findOpen, pill: pill, tiles: tiles, menuOpen: menuOpen };
})();
