/* Academic-Home 9.0 (the owner, 21 Dec 2026): "Improve and upgrade the manual research feature very thoroughly. And also
   upgrade the apps OTP and sign up and login system. Make the scope and abilities of the research options very very wide,
   in everything including data analysis tools and many more. ... write a properly structured and organized research
   handout in chapters in plain words ... For users to buy them for 98.90 Ghana cedis."
   - The research handout: what it holds, bought for GH₵98.90 with Paystack, then read chapter by chapter (or printed).
   - Manual research writing: what kind of writing, the research design and the field shape Ramz's plan.
   - Analyse my data: factor analysis, two-way ANOVA, partial correlation, odds ratio and relative risk, mediation, and
     agreement between two raters, beside 8.0's tests.
   - Signing in: a 6-digit code by email instead of the password; the code screen fills itself from a pasted code and
     signs in once the six digits are there.
   Loaded after 8.9's files; it only adds to the page. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function toast(m, ms) { try { if (typeof showToast === "function") showToast(m, ms); } catch (e) {} }
  var X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  var GO = '<svg class="hr-go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  function icon(id) { return '<span class="hr-ic hi-word ic59" data-ic="' + id + '" aria-hidden="true"><svg class="ic59-svg" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><use href="#ic59-' + id + '"/></svg></span>'; }
  var REF_KEY = "ah90_handout_ref";

  /* ------------------------------------------------------------------ a small, safe Markdown reader (the handout's own text) */
  function inline(s) {
    return esc(s).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+)\*/g, "<em>$1</em>");
  }
  function md(text) {
    var lines = String(text || "").split("\n"), out = [], i = 0;
    while (i < lines.length) {
      var l = lines[i];
      if (!l.trim()) { i++; continue; }
      if (/^## /.test(l)) { out.push("<h3>" + inline(l.slice(3)) + "</h3>"); i++; continue; }
      if (/^### /.test(l)) { out.push("<h4>" + inline(l.slice(4)) + "</h4>"); i++; continue; }
      if (/^\|/.test(l)) {
        var rows = [];
        while (i < lines.length && /^\|/.test(lines[i])) { rows.push(lines[i]); i++; }
        var cells = function (r) { return r.replace(/^\||\|$/g, "").split("|").map(function (c) { return c.trim(); }); };
        var head = cells(rows[0]), body = rows.slice(1).filter(function (r) { return !/^\|[\s:|-]+\|$/.test(r); });
        out.push('<div class="x90-tw"><table><thead><tr>' + head.map(function (c) { return "<th>" + inline(c) + "</th>"; }).join("") +
          "</tr></thead><tbody>" + body.map(function (r) { return "<tr>" + cells(r).map(function (c) { return "<td>" + inline(c) + "</td>"; }).join("") + "</tr>"; }).join("") +
          "</tbody></table></div>");
        continue;
      }
      if (/^- /.test(l)) {
        var items = [];
        while (i < lines.length && /^- /.test(lines[i])) { items.push("<li>" + inline(lines[i].slice(2)) + "</li>"); i++; }
        out.push("<ul>" + items.join("") + "</ul>");
        continue;
      }
      if (/^\d+\. /.test(l)) {
        var its = [];
        while (i < lines.length && /^\d+\. /.test(lines[i])) { its.push("<li>" + inline(lines[i].replace(/^\d+\. /, "")) + "</li>"); i++; }
        out.push("<ol>" + its.join("") + "</ol>");
        continue;
      }
      var para = [];
      while (i < lines.length && lines[i].trim() && !/^(## |### |\||- |\d+\. )/.test(lines[i])) { para.push(lines[i]); i++; }
      out.push("<p>" + inline(para.join(" ")) + "</p>");
    }
    return out.join("");
  }
  window.AH90md = md;

  /* ------------------------------------------------------------------ the research handout */
  var HO = { data: null, part: -1, busy: false };
  function hoScreen() {
    if ($("screen-handout")) return;
    var near = $("screen-proof"); if (!near) return;
    var s = document.createElement("section");
    s.className = "screen mini"; s.id = "screen-handout"; s.setAttribute("aria-label", "Research handout"); s.dataset.mini = "handout";
    s.innerHTML = '<div class="mini-top"><button type="button" class="ai-round mini-x" id="hoX" aria-label="Close the handout">' + X +
      '</button><h1 class="mini-title" id="hoTitle">Research handout</h1><span class="mini-gap" aria-hidden="true"></span></div><div class="mini-list x90-ho" id="hoPage"></div>';
    near.parentNode.insertBefore(s, near.nextSibling);
    $("hoX").addEventListener("click", function () {
      if (HO.part >= 0) { HO.part = -1; return hoDraw(); }
      try { miniClose(); } catch (e) { switchTab("home"); }
    });
    $("hoPage").addEventListener("click", hoClick);
  }
  function openHandout(part) {
    hoScreen();
    try { switchTab("handout"); } catch (e) {}
    HO.part = typeof part === "number" ? part : -1;
    if (HO.data && HO.data.owned) return hoDraw();
    $("hoPage").innerHTML = '<p class="x88-lead">Opening…</p>';
    if (!navigator.onLine) { $("hoPage").innerHTML = '<p class="x88-lead">You’re offline. Connect to open the handout.</p>'; return; }
    authFetch("/api/handout", { method: "GET" }, 30000).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (r.ok || r.status === 402) { HO.data = d; hoDraw(); }
        else $("hoPage").innerHTML = '<p class="x88-lead">' + esc(d.error || "The handout couldn’t be opened just now. Try again in a moment.") + "</p>";
      });
    }).catch(function () { $("hoPage").innerHTML = '<p class="x88-lead">That didn’t get through. Check your connection and try again.</p>'; });
  }
  window.openHandout = openHandout;

  function price(d) { return "GH₵" + Number(d.price_ghs || 98.9).toFixed(2); }
  function hoDraw() {
    var d = HO.data || {}, page = $("hoPage");
    $("hoX").setAttribute("aria-label", HO.part >= 0 ? "Back to the contents" : "Close the handout");
    if (!d.owned) {
      $("hoTitle").textContent = "Research handout";
      page.innerHTML = '<div class="x90-cover"><p class="x90-kicker">Research handout</p><h2>' + esc(d.title || "How to Write Your Research") + "</h2><p>" + esc(d.subtitle || "") +
        '</p><p class="x90-price">' + price(d) + ' <small>once, yours to keep</small></p>' +
        (d.pay ? '<button type="button" class="btn btn-gold btn-block" data-ho="buy">Buy for ' + price(d) + "</button>"
               : '<p class="x88-lead">Buy it at acadhome.vercel.app in a web browser.</p>') +
        '<p class="x90-note">Card or mobile money, through Paystack.</p></div>' +
        '<h3 class="home-h">What’s inside</h3><ol class="x90-toc">' + (d.contents || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ol>";
      return;
    }
    if (HO.part < 0) {
      $("hoTitle").textContent = "Research handout";
      page.innerHTML = '<div class="x90-cover x90-owned"><h2>' + esc(d.title) + "</h2><p>" + esc(d.subtitle) + '</p><button type="button" class="btn btn-secondary" data-ho="print">Print or save as PDF</button></div>' +
        '<div class="home-list">' + d.parts.map(function (p, i) {
          return '<button type="button" class="home-row" data-part="' + i + '"><span class="hr-txt"><strong>' + esc(p.title) + "</strong></span>" + GO + "</button>";
        }).join("") + "</div>";
      return;
    }
    var p = d.parts[HO.part];
    $("hoTitle").textContent = p.title.replace(/^(?:Chapter|Part) \d+: /, "");
    page.innerHTML = '<article class="x90-read"><h2>' + esc(p.title) + "</h2>" + md(p.md) + "</article>" +
      '<div class="x90-nav">' + (HO.part > 0 ? '<button type="button" class="btn btn-secondary" data-part="' + (HO.part - 1) + '">Back</button>' : "<span></span>") +
      (HO.part < d.parts.length - 1 ? '<button type="button" class="btn btn-primary" data-part="' + (HO.part + 1) + '">Next: ' + esc(d.parts[HO.part + 1].title.replace(/^(?:Chapter|Part) \d+: /, "")) + "</button>" : "") + "</div>";
    try { window.scrollTo(0, 0); page.scrollTop = 0; } catch (e) {}
  }
  function hoClick(e) {
    var p = e.target.closest("[data-part]"); if (p) { HO.part = +p.dataset.part; return hoDraw(); }
    var b = e.target.closest("[data-ho]"); if (!b) return;
    if (b.dataset.ho === "buy") return hoBuy(b);
    if (b.dataset.ho === "print") return hoPrint();
  }
  function hoBuy(btn) {
    if (HO.busy) return;
    if (!navigator.onLine) return toast("You’re offline. Connect to pay.");
    HO.busy = true; btn.disabled = true; btn.textContent = "Opening Paystack…";
    authFetch("/api/paystack/initialize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan: "handout" }) }, 45000)
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (x) {
        if (x.d && x.d.owned) { HO.data = null; return openHandout(); }
        if (!x.ok || !x.d.authorization_url) throw new Error(x.d.error || "Paystack couldn’t start the payment. Try again in a moment.");
        try { localStorage.setItem(REF_KEY, x.d.reference); localStorage.setItem("mc_pay_pending", x.d.reference + "|" + Date.now()); } catch (e) {}
        location.href = x.d.authorization_url;
      })
      .catch(function (err) { toast(err.message || "That didn’t get through. Try again.", 6000); btn.disabled = false; btn.textContent = "Buy for " + price(HO.data || {}); })
      .then(function () { HO.busy = false; });
  }
  function hoPrint() {
    var d = HO.data; if (!d || !d.owned) return;
    var w = window.open("", "_blank");
    if (!w) return toast("Allow pop-ups to print the handout.");
    w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>' + esc(d.title) + "</title><style>body{font:12pt/1.6 'Times New Roman',Times,serif;margin:2.54cm;color:#000}h1,h2,h3,h4{font-size:12pt;font-weight:700;color:#000;margin:14pt 0 6pt}h1{text-align:center;margin-top:0}h2{page-break-before:always}table{border-collapse:collapse;width:100%;font-size:12pt}td,th{border:1px solid #000;padding:4px 6px;text-align:left;color:#000}a{color:#000}</style></head><body><h1>" +
      esc(d.title) + "</h1><p>" + esc(d.subtitle) + "</p>" + d.parts.map(function (p) { return "<h2>" + esc(p.title) + "</h2>" + md(p.md); }).join("") + "</body></html>");
    w.document.close();
    setTimeout(function () { try { w.focus(); w.print(); } catch (e) {} }, 400);
  }
  // after Paystack: the app's own "payment received" sheet speaks of points; for the handout it opens the handout
  function wrapPaySheet() {
    if (typeof window._paySheet !== "function" || window._paySheet.x90) return;
    var orig = window._paySheet;
    var w = function (state, t) {
      var r = orig.apply(this, arguments);
      try {
        var mine = localStorage.getItem(REF_KEY);
        if (state === "success" && t && mine && t.ref === mine) {
          localStorage.removeItem(REF_KEY);
          var body = $("payBody");
          if (body) body.innerHTML = '<div class="pay-ok" aria-hidden="true">✓</div><h3>Payment received</h3><p>Your research handout is ready. It’s yours to keep.</p><p class="pay-ref">Reference: <code>' + esc(t.ref) +
            '</code></p><button type="button" class="btn btn-primary btn-block" id="x90OpenHo">Open the handout</button>';
          var b = $("x90OpenHo");
          if (b) b.addEventListener("click", function () { try { closePaySheet(); } catch (e) {} HO.data = null; openHandout(); });
        }
      } catch (e) {}
      return r;
    };
    w.x90 = true; window._paySheet = w;
    try { if (typeof PAY_PLAN !== "undefined") PAY_PLAN.handout = "Research handout"; } catch (e) {}
  }

  /* ------------------------------------------------------------------ Analyse my data: six more analyses */
  var NEW_AIMS = [
    ["factor", "Group items into factors", "Which of my 20 attitude items measure the same thing?"],
    ["twoway", "Compare across two groupings", "Do sex and level, together, affect the knowledge score?"],
    ["partial", "Relate two scores, others held equal", "Does knowledge go with practice once age is held equal?"],
    ["risk", "Odds ratio and relative risk", "How much more often do smokers report a cough?"],
    ["mediate", "Test a go-between (mediation)", "Does training raise practice by raising knowledge?"],
    ["agree", "Check agreement between two raters", "Do two markers give the same grades (Cohen’s kappa)?"]
  ];
  var NEW_SLOTS = {
    factor: [["items", "The items to group", true, ["scale", "number"], "Choose at least three. Rating items work best."]],
    twoway: [["y", "The score to compare", false, ["number", "scale"], "A score, a number or a rating."],
             ["group", "The first grouping", false, ["binary", "category"], "For example sex."],
             ["group2", "The second grouping", false, ["binary", "category"], "For example level."]],
    partial: [["x", "The two scores to relate", true, ["number", "scale"], "Choose exactly two."],
              ["z", "Hold these equal", true, ["number", "scale"], "For example age or years of experience."]],
    risk: [["x", "The exposure (two answers)", false, ["binary"], "For example: Smokes, Yes or No."],
           ["y", "The outcome (two answers)", false, ["binary"], "For example: Has a cough, Yes or No."]],
    mediate: [["x", "The cause (X)", false, ["number", "scale", "binary"], "For example training (Yes or No)."],
              ["m", "The go-between (M)", false, ["number", "scale"], "For example the knowledge score."],
              ["y", "The outcome (Y)", false, ["number", "scale"], "For example the practice score."]],
    agree: [["x", "The first rater", false, ["binary", "category"], "The grades or answers of rater one."],
            ["y", "The second rater", false, ["binary", "category"], "The same cases, rated by rater two."]]
  };
  function isNew(a) { return Object.prototype.hasOwnProperty.call(NEW_SLOTS, a); }
  function one(v) { return Array.isArray(v) ? v[0] : v; }
  function addAims() {
    if (typeof AZ80_AIMS === "undefined" || typeof AZ80_SLOTS === "undefined" || AZ80_SLOTS.factor) return;
    var at = AZ80_AIMS.length && AZ80_AIMS[AZ80_AIMS.length - 1][0] === "describe" ? AZ80_AIMS.length - 1 : AZ80_AIMS.length;
    Array.prototype.splice.apply(AZ80_AIMS, [at, 0].concat(NEW_AIMS));
    Object.keys(NEW_SLOTS).forEach(function (k) { AZ80_SLOTS[k] = NEW_SLOTS[k]; });
    var spec = window._az80Spec, ready = window._az80Ready, quest = window._az80Question;
    if (typeof spec === "function") window._az80Spec = function () {
      var a = AZ80.aim, t = AZ80.sel || {};
      if (!isNew(a)) return spec.apply(this, arguments);
      var n = { aim: a, scores: AZ80.scores, labels: AZ80.labels };
      if (a === "factor") n.items = t.items || [];
      if (a === "twoway") { n.y = one(t.y); n.group = one(t.group); n.group2 = one(t.group2); }
      if (a === "partial") { n.x = (t.x || []).slice(0, 2); n.z = (t.z || []).filter(function (v) { return (t.x || []).indexOf(v) < 0; }); }
      if (a === "risk" || a === "agree") { n.x = [one(t.x)]; n.y = one(t.y); }
      if (a === "mediate") { n.x = [one(t.x)]; n.m = one(t.m); n.y = one(t.y); }
      return n;
    };
    if (typeof ready === "function") window._az80Ready = function () {
      var a = AZ80.aim, t = AZ80.sel || {};
      if (!isNew(a)) return ready.apply(this, arguments);
      if (!(AZ80.file || AZ80.survey) || !AZ80.cols.length) return false;
      if (a === "factor") return (t.items || []).length >= 3;
      if (a === "twoway") return !!(one(t.y) && one(t.group) && one(t.group2) && one(t.group) !== one(t.group2));
      if (a === "partial") return (t.x || []).length === 2 && (t.z || []).filter(function (v) { return t.x.indexOf(v) < 0; }).length > 0;
      if (a === "risk" || a === "agree") return !!(one(t.x) && one(t.y) && one(t.x) !== one(t.y));
      if (a === "mediate") return !!(one(t.x) && one(t.m) && one(t.y) && one(t.x) !== one(t.m) && one(t.m) !== one(t.y) && one(t.x) !== one(t.y));
      return false;
    };
    if (typeof quest === "function") window._az80Question = function () {
      var a = AZ80.aim, t = AZ80.sel || {}, nm = typeof _az80Name === "function" ? _az80Name : function (v) { return v; };
      if (!isNew(a)) return quest.apply(this, arguments);
      if (a === "factor") return "How " + (t.items || []).length + " items group together";
      if (a === "twoway") return nm(one(t.y)) + " by " + nm(one(t.group)) + " and " + nm(one(t.group2));
      if (a === "partial") return (t.x || []).map(nm).join(" and ") + ", holding " + (t.z || []).map(nm).join(", ") + " equal";
      if (a === "risk") return nm(one(t.y)) + " by " + nm(one(t.x));
      if (a === "mediate") return nm(one(t.x)) + " → " + nm(one(t.m)) + " → " + nm(one(t.y));
      if (a === "agree") return "Agreement of " + nm(one(t.x)) + " and " + nm(one(t.y));
      return "";
    };
  }

  /* ------------------------------------------------------------------ manual research writing: kind, design, field */
  var KINDS = ["Essay", "Research proposal", "Whole project or thesis", "Chapter One (introduction)", "Literature review", "Methodology", "Results",
    "Discussion", "Conclusion and recommendations", "Abstract", "Systematic review", "Case study", "Lab or experiment report", "Policy brief", "Journal article", "Concept note"];
  var DESIGNS = ["", "Descriptive survey", "Cross-sectional survey", "Correlational", "Experimental", "Quasi-experimental", "Longitudinal", "Case-control", "Cohort",
    "Phenomenology", "Case study", "Grounded theory", "Ethnography", "Narrative", "Exploratory descriptive (qualitative)", "Mixed methods (convergent)",
    "Mixed methods (explanatory sequential)", "Mixed methods (exploratory sequential)", "Systematic review or meta-analysis", "Action research", "Secondary data analysis", "Desk review"];
  var WG_KEY = "ah90_wg";
  function wgGet() { try { return JSON.parse(localStorage.getItem(WG_KEY) || "{}") || {}; } catch (e) { return {}; } }
  function wgSet(o) { try { localStorage.setItem(WG_KEY, JSON.stringify(o)); } catch (e) {} }
  function wgInject() {
    var topic = $("wgTopic"); if (!topic || $("x90WgKind")) return;
    var v = wgGet();
    var box = document.createElement("div");
    box.className = "x90-wg";
    box.innerHTML = '<label class="field-label" for="x90WgKind">What are you writing?</label><select id="x90WgKind" class="input-field">' +
      KINDS.map(function (k) { return '<option value="' + esc(k.toLowerCase()) + '"' + ((v.kind || "essay") === k.toLowerCase() ? " selected" : "") + ">" + esc(k) + "</option>"; }).join("") +
      '</select><label class="field-label" for="x90WgDesign">Research design <small>(if you know it)</small></label><select id="x90WgDesign" class="input-field">' +
      DESIGNS.map(function (k) { return '<option value="' + esc(k) + '"' + ((v.design || "") === k ? " selected" : "") + ">" + esc(k || "Not sure yet") + "</option>"; }).join("") +
      '</select><label class="field-label" for="x90WgField">Your field <small>(optional)</small></label><input id="x90WgField" class="input-field" maxlength="80" placeholder="For example: nursing, education, accounting" value="' + esc(v.field || "") + '">';
    topic.insertAdjacentElement("afterend", box);
    box.addEventListener("change", wgSave); box.addEventListener("input", wgSave);
  }
  function wgSave() {
    wgSet({ kind: ($("x90WgKind") || {}).value || "essay", design: ($("x90WgDesign") || {}).value || "", field: (($("x90WgField") || {}).value || "").trim().slice(0, 80) });
  }
  function wgWrap() {
    if (typeof window._wgAsked !== "function" || window._wgAsked.x90) return;
    var orig = window._wgAsked;
    var w = function (e) {
      var r = orig.apply(this, arguments);
      try {
        var v = wgGet();
        if (r && r.topic !== undefined && r.kind) {             // the plan's request (statements ask without a kind)
          r.kind = v.kind || r.kind;
          if (v.design) r.design = v.design;
          if (v.field) r.field = v.field;
        }
      } catch (er) {}
      return r;
    };
    w.x90 = true; window._wgAsked = w;
  }

  /* ------------------------------------------------------------------ signing in with a code */
  function codeLink() {
    var forgot = $("forgotPasswordLink"); if (!forgot || $("x90CodeLink")) return;
    var b = document.createElement("button");
    b.type = "button"; b.className = "forgot-password-link x90-code-link"; b.id = "x90CodeLink"; b.textContent = "Email me a sign-in code instead";
    forgot.insertAdjacentElement("afterend", b);
    var sync = function () { b.style.display = forgot.style.display === "none" ? "none" : ""; };
    sync();
    try { new MutationObserver(sync).observe(forgot, { attributes: true, attributeFilter: ["style", "hidden", "class"] }); } catch (e) {}
    b.addEventListener("click", codeStart);
  }
  var CODE_BUSY = false;
  function codeStart() {
    var em = $("authEmail"), email = em ? em.value.trim() : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      try { _fieldMsg("authEmailMsg", "Type your email first, then tap this again."); } catch (e) {}
      if (em) em.focus();
      return;
    }
    if (CODE_BUSY) return;
    if (!navigator.onLine) { try { showAuthError("No internet connection — check your network and try again."); } catch (e) {} return; }
    CODE_BUSY = true;
    var b = $("x90CodeLink"); b.disabled = true; b.textContent = "Sending your code…";
    var dev = "";
    try { dev = typeof _deviceId === "function" ? _deviceId() : ""; } catch (e) {}
    fetch(API_BASE + "/api/auth/email-code", { method: "POST", headers: { "Content-Type": "application/json", "X-Device": dev }, body: JSON.stringify({ email: email }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (x) {
        if (!x.ok) throw new Error(x.d.error || "We couldn’t send a code just now. Try again in a moment.");
        var p = _v79Code(x.d);
        var lead = $("v79CodeLead");
        if (lead) {
          lead.textContent = "We sent a 6-digit code to ";
          var bb = document.createElement("b"); bb.textContent = x.d.email || email; lead.append(bb, ". Type it here to sign in. Not in your inbox? Look in Spam or Promotions.");
        }
        var title = document.querySelector("#v79Code .modal-title");
        if (title) title.textContent = "Sign in with a code";
        return p.then(function (resp) { return resp.json(); }).then(function (d) {
          if (!d || !d.token) throw new Error((d && d.error) || "That didn’t work. Try again.");
          saveToken(d.token); syncUserState(d.user);
          try { haptic("success"); } catch (e) {}
          if (d.user && d.user.verify_email_required) showVerifyScreen(d.verify || { email: d.user.email }); else showApp();
        });
      })
      .catch(function (err) {
        // a network failure ("Failed to fetch") gets plain words; the server's own messages are shown as they are
        var m = err instanceof TypeError ? "That didn’t get through. Check your connection and try again." : (err && err.message);
        if (m) { try { showAuthError(m); } catch (e) { toast(m); } }
      })
      .then(function () { CODE_BUSY = false; b.disabled = false; b.textContent = "Email me a sign-in code instead"; });
  }
  // the code screen: a pasted "Your code is 123 456" keeps its digits; six digits sign in by themselves
  document.addEventListener("input", function (e) {
    var t = e.target;
    if (!t || t.id !== "v79CodeIn") return;
    var d = t.value.replace(/\D/g, "").slice(0, 6);
    if (t.value !== d) t.value = d;
    if (d.length === 6 && t.dataset.x90Sent !== d) {
      t.dataset.x90Sent = d;
      var go = $("v79CodeGo"); if (go && !go.disabled) go.click();
    }
  }, true);

  /* ------------------------------------------------------------------ where people find the handout */
  // shown only once the server says the handout can be opened and sold (currentUser.handout_ready)
  function hoShow() {
    var off = false;
    try { off = !!(typeof currentUser !== "undefined" && currentUser && currentUser.handout_ready === false); } catch (e) {}
    ["x90HoRow", "x90HoCard"].forEach(function (id) { var el = $(id); if (el) el.hidden = off; });
  }
  (function wrapSync() {
    if (typeof window.syncUserState !== "function" || window.syncUserState.x90) return;
    var orig = window.syncUserState;
    var w = function () { var r = orig.apply(this, arguments); try { hoShow(); } catch (e) {} return r; };
    w.x90 = true; window.syncUserState = w;
  })();
  function addRows() {
    var t = document.querySelector("#screen-tools .home-group .home-list");
    if (t && !$("x90HoRow")) {
      t.insertAdjacentHTML("afterbegin", '<button type="button" class="home-row tool-handout" id="x90HoRow">' + icon("book") +
        '<span class="hr-txt"><strong>Research handout</strong><small>Topic to defence, in plain words</small></span>' + GO + "</button>");
      $("x90HoRow").addEventListener("click", function () { openHandout(); });
    }
    var home = $("x89Home");
    if (home && !$("x90HoCard")) {
      home.insertAdjacentHTML("afterend", '<button type="button" class="x90-hocard" id="x90HoCard">' + icon("book") +
        '<span class="hr-txt"><strong>Research handout</strong><small>Write your research step by step, in plain words</small></span>' + GO + "</button>");
      $("x90HoCard").addEventListener("click", function () { openHandout(); });
    }
    hoShow();
  }

  function start() {
    try { if (typeof MINI !== "undefined") MINI.handout = "Research handout"; if (typeof BAR_OF !== "undefined") BAR_OF.handout = "home"; } catch (e) {}
    hoScreen(); wrapPaySheet(); addAims(); codeLink(); addRows();
    // pieces that load later (the Write screen, Home's workspace): looked for as the page changes
    var tries = 0;
    var tick = function () { wgInject(); wgWrap(); addRows(); codeLink(); if (++tries < 600) setTimeout(tick, 1000); };
    setTimeout(tick, 500);
    try { new MutationObserver(function () { wgInject(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    if (/[?&]for=handout\b/.test(location.search)) {
      try { var u = new URL(location.href); u.searchParams.delete("for"); history.replaceState(null, "", u.pathname + u.search + u.hash); } catch (e) {}
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
