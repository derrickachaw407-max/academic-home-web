/* Check files: a made-up person and made-up answers. Every call to the server is answered here; nothing leaves the page. */
(function () {
  var W = window, O = W.CK || {}, RAW = W.CKRAW;
  // the frame page passes only "a" on: for the price checks it carries "kind:price list", as "np:late" or "out:live"
  if (O.a && O.a.indexOf(":") > 0) { var AA = O.a.split(":"); O.a = AA[0]; O.p = AA[1]; if (O.a === "np") { O.a = ""; O.u = "np"; } }
  function box(seed) { var m = new Map(Object.entries(seed)); var o = { getItem: function (k) { k = String(k); return m.has(k) ? m.get(k) : null; }, setItem: function (k, v) { m.set(String(k), String(v)); }, removeItem: function (k) { m.delete(String(k)); }, clear: function () { m.clear(); }, key: function (i) { return Array.from(m.keys())[i] || null; } };
    return new Proxy(o, { get: function (t, k) { if (k === "length") return m.size; if (k in t) return t[k]; return typeof k === "string" && m.has(k) ? m.get(k) : undefined; }, ownKeys: function () { return Array.from(m.keys()); }, getOwnPropertyDescriptor: function (t, k) { return m.has(k) ? { value: m.get(k), enumerable: true, configurable: true, writable: true } : undefined; }, set: function (t, k, v) { m.set(k, String(v)); return true; }, deleteProperty: function (t, k) { m.delete(k); return true; } }); }
  var FREE = O.a === "free";
  var USER = { id: 7, name: "Ama Mensah", email: "ama.test@example.com", plan: FREE ? "free" : "half", plan_name: FREE ? "Free" : "Scholar Half year", scholar: !FREE, special: !FREE, points: FREE ? 2 : 220, pass_points: FREE ? 0 : 60, bought_points: 0, trial_points_left: FREE ? 2 : 0, free_points_month: 2, free_chapter_left: 1, free_chapter_month: 1, free_research_left: FREE ? 0 : 9, research_open: !FREE, free_research_month: 0, research_full: !FREE, research_points_left: FREE ? 0 : 60, research_points_given: FREE ? 0 : 73, bonus_research_left: 0, invite: { points: 10, research: 5, month_max: 10 }, friend_code_counted: true, points_today_left: 150, points_day_cap: 150, points_given: 73, points_period: "p", kept_on: false,
    plans: { month: { amount_ghs: 75.6, days: 30, points: 24, research_points: 0, name: "Scholar Month" }, half: { amount_ghs: 226.8, days: 182, points: 73, research_points: 73, name: "Scholar Half year" }, year: { amount_ghs: 450, days: 365, points: 146, research_points: 100, name: "Scholar Year" } }, packs: {}, research_full_points: 105, handout_ready: true, is_owner: false, free_for_good: false, plan_expires_at: "2027-05-30T00:00:00", memory_enabled: true, has_password: true, two_step: false, plan_source: "paystack", referral_code: "AMA0000", email_verified: true, verify_email_required: false, remy_messages_limit: 0 };
  // 12.1.3 price checks: O.a "out" = signed out, "ffg" = the free-for-good account; O.u "np" = a record with no price list in it
  if (O.a === "ffg") Object.assign(USER, { plan: "free", plan_name: "Free", scholar: false, special: true, free_for_good: true, points: 21, pass_points: 0, free_research_left: 0 });
  if (O.u === "np") { delete USER.plans; delete USER.packs; delete USER.free_points_month; delete USER.free_research_month; }
  var seed = { mc_auth_token: "check", mc_user: JSON.stringify(USER), mc_theme: O.m === "dark" ? "dark" : "light", ah_design: O.d || "folders", mc_whatsnew_8_7: "1", ah94_tour_done: "1", mc_orient_v2: "1", mc_bg_asked: "1", mc_install_dismissed: "1", ah95_lang: O.g || "en" };
  ["11.3", "11.4", "11.5", "11.6", "11.7", "11.8", "11.9", "12.0", "12.1", "12.2"].forEach(function (v) { seed["mc_whatsnew_" + v] = "1"; });
  Object.assign(seed, O.ls || {});
  if (O.a === "out") { delete seed.mc_auth_token; delete seed.mc_user; }
  Object.defineProperty(W, "localStorage", { value: box(seed), configurable: true });
  Object.defineProperty(W, "sessionStorage", { value: box({}), configurable: true });
  // every frame has its own place for kept documents; "keep" in the set gives two frames the same one
  var open0 = IDBFactory.prototype.open; IDBFactory.prototype.open = function (n, v) { return v === undefined ? open0.call(this, n + "__" + W.CKRUN) : open0.call(this, n + "__" + W.CKRUN, v); };
  try { Object.defineProperty(navigator, "serviceWorker", { value: { controller: null, ready: new Promise(function () {}), register: function () { return Promise.resolve({ addEventListener: function () {}, update: function () { return Promise.resolve(); } }); }, getRegistration: function () { return Promise.resolve(undefined); }, getRegistrations: function () { return Promise.resolve([]); }, addEventListener: function () {}, removeEventListener: function () {} }, configurable: true }); } catch (e) {}
  // the page writes the chosen language's list with document.write; here it comes from the same commit as everything else
  var dw = document.write.bind(document);
  document.write = function (h) { var m = /<script src="\/?((?:p|app)-[^"]+\.js)"><\/script>/.exec(String(h)); var K = W.__ck;
    if (m && K) { var sc = document.createElement("script"); sc.textContent = K.get(K.from(m[1])); (document.head || document.documentElement).appendChild(sc); return; } return dw(h); };
  W.CALLS = []; W.ERRS = [];
  function tell(m) { m.i = +W.CKI; try { parent.postMessage(m, location.origin); } catch (e) {} } W.TELL = tell;
  try { parent.document.getElementById("w").setAttribute("aria-hidden", "true"); } catch (e) {}
  ["width", "height", "availWidth", "availHeight"].forEach(function (k) { try { Object.defineProperty(W.screen, k, { get: function () { return /width/i.test(k) ? O.w || W.innerWidth : O.h || W.innerHeight; }, configurable: true }); } catch (e) {} });
  if (O.touch) {
    var mm = W.matchMedia.bind(W); W.matchMedia = function (s) { return mm(String(s).replace(/\(\s*(any-)?pointer\s*:\s*coarse\s*\)/g, "(min-width:0px)").replace(/\(\s*(any-)?pointer\s*:\s*fine\s*\)/g, "(max-width:0px)").replace(/\(\s*(any-)?hover\s*:\s*none\s*\)/g, "(min-width:0px)").replace(/\(\s*(any-)?hover\s*:\s*hover\s*\)/g, "(max-width:0px)")); };
    try { Object.defineProperty(navigator, "maxTouchPoints", { value: 5, configurable: true }); Object.defineProperty(navigator, "platform", { value: O.droid ? "Linux armv8l" : "iPhone", configurable: true }); Object.defineProperty(navigator, "userAgent", { value: O.droid ? "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36" : "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1", configurable: true }); } catch (e) {}
    if (!O.bars) addEventListener("DOMContentLoaded", function () { var s = document.createElement("style"); s.textContent = "html::-webkit-scrollbar,body::-webkit-scrollbar,*::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}html,html *{scrollbar-width:none!important}"; document.documentElement.appendChild(s); });
  }
  // the screen keyboard: what is seen gets shorter, as on a phone; the page itself keeps its size (an Android phone may shrink it)
  var vv = new EventTarget(), kbOn = 0, kbT; Object.assign(vv, { width: innerWidth, height: innerHeight, offsetTop: 0, offsetLeft: 0, pageTop: 0, pageLeft: 0, scale: 1 }); Object.defineProperty(W, "visualViewport", { value: vv, configurable: true });
  addEventListener("resize", function () { vv.width = innerWidth; vv.height = innerHeight - (kbOn ? O.kb : 0); vv.dispatchEvent(new Event("resize")); });
  function kb(on) { if (!O.kb || on === kbOn) return; kbOn = on; vv.height = innerHeight - (on ? O.kb : 0); tell({ kb: on }); vv.dispatchEvent(new Event("resize")); } W.CKKB = kb;
  var edits = function (e) { return e && (e.isContentEditable && e.inputMode !== "none" || e.tagName === "TEXTAREA" || (e.tagName === "INPUT" && !/^(checkbox|radio|range|color|file|button|submit|date|time)$/.test(e.type))) && !e.readOnly && e.inputMode !== "none"; };
  addEventListener("focusin", function (e) { if (W.CKHOLD) return; clearTimeout(kbT); if (edits(e.target)) kbT = setTimeout(kb, 120, 1); else kbT = setTimeout(kb, 120, 0); }, true);
  addEventListener("focusout", function () { if (W.CKHOLD) return; clearTimeout(kbT); kbT = setTimeout(function () { if (!edits(document.activeElement)) kb(0); }, 160); }, true);
  // the phone's own file picker: a made-up file when the scene has one
  W.PICKS = 0; var click0 = HTMLInputElement.prototype.click;
  HTMLInputElement.prototype.click = function () {
    if (this.type !== "file") return click0.apply(this, arguments); W.PICKS++; var f = W.CHECK_FILE, me = this; if (!f) return;
    setTimeout(function () { var dt = new DataTransfer(); dt.items.add(f); me.files = dt.files; me.dispatchEvent(new Event("change", { bubbles: true })); }, 60);
  };
  W.SAVES = []; var aclick = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.hasAttribute("download")) { W.SAVES.push(this.download); return; } if (this.target === "_blank") { W.SAVES.push("opened " + this.href); return; } return aclick.apply(this, arguments); };
  W.open = function (u) { W.SAVES.push("opened " + u); return null; }; W.print = function () { W.SAVES.push("printed"); };
  addEventListener("error", function (e) { if (e.message) W.ERRS.push(e.message + " " + (e.filename || "").split("/").pop() + ":" + e.lineno); });
  addEventListener("unhandledrejection", function (e) { W.ERRS.push("promise: " + (e.reason && e.reason.message || e.reason)); });
  W.PAYS = [];
  var real = W.fetch.bind(W), RX = W.XMLHttpRequest;
  W.NET = true; W.FIX = {}; W.LASTSAVE = null;
  W.fixture = function (n) { return W.FIX[n] || (W.FIX[n] = real(RAW + "check/fix/" + n + ".json").then(function (r) { if (!r.ok) throw new Error("no fixture " + n); return r.json(); })); };
  var LIVE = { enabled: true, public_key: "pk_test_check", currency: "GHS", mode: "test",
    plans: { month: { amount_ghs: 75.6, days: 30, credits: 24, points: 24, research_points: 0, name: "Scholar Month" }, half: { amount_ghs: 226.8, days: 182, credits: 73, points: 73, research_points: 73, name: "Scholar Half Year" }, year: { amount_ghs: 450, days: 365, credits: 146, points: 146, research_points: 100, name: "Scholar Year" } },
    packs: { research: { amount_ghs: 325, points: 105, research_points: 105, name: "A full research" } }, research_full_points: 100, trial_points: 2, day_cap: 150, free_points: 2, free_research: 0, trial_once: false, free_chapter_month: 1, free_paused: false };
  // O.p: undefined = as before ({}); "live"; "none" (the server answers 503 every time); "late" (the list comes after W.PLATE ms, 9 s);
  // "never" (no answer at all); "half" (month has no amount, the pack has no points); "after" (503 until W.PRICE_OK is set)
  W.PRICE_OK = false; W.PLATE = 9000;
  function priceList() { var t0 = W.PT0 || (W.PT0 = Date.now()), c = JSON.parse(JSON.stringify(LIVE));
    if (O.p === "live") return c;
    if (O.p === "none") return { __status: 503, error: "waking" };
    if (O.p === "never") return new Promise(function () {});
    if (O.p === "half") { delete c.plans.month.amount_ghs; delete c.packs.research.points; return c; }
    if (O.p === "late") return new Promise(function (ok) { setTimeout(function () { ok(c); }, Math.max(0, W.PLATE - (Date.now() - t0))); });
    if (O.p === "after") return W.PRICE_OK ? c : { __status: 503, error: "waking" };
    return {}; }
  var A = {
    "/api/paystack/config": function () { return priceList(); },
    "/api/paystack/initialize": function (o) { var b = {}; try { b = JSON.parse(o && o.body || "{}"); } catch (e) {} W.PAYS.push(b); return { __status: 400, error: "Checks never pay." }; },
    "/api/auth/me": function () { return O.a === "out" ? { __status: 401, error: "Not signed in" } : { user: USER }; }, "/api/surveys": { surveys: [] }, "/api/conversions/history": { history: [], items: [] }, "/api/paystack/payments": { payments: [] }, "/api/memory": { on: true, items: [] }, "/api/meet": { rooms: [], ready: false }, "/api/handout": { owned: true, parts: [] },
    "/api/word/open": function (o) { var f = o && o.body && o.body.get && o.body.get("file"); return W.fixture(f ? f.name.replace(/\.\w+$/, "") : "blank").then(function (d) { return JSON.parse(JSON.stringify(d)); }); },
    "/api/word/ai": function (o) { var b = JSON.parse(o.body || "{}"); W.LASTAI = b; if (b.action === "proofread") return { issues: [{ from: "teh", to: "the", why: "Spelling", kind: "spelling", title: "Correct spelling" }, { from: "students was", to: "students were", why: "The subject is plural.", kind: "grammar", title: "Correct agreement" }], summary: "Clear and easy to follow.", tone: [{ name: "Formal", level: 4 }, { name: "Informative", level: 3 }] }; return { text: b.action === "outline" ? "# Weekly study groups\n## Background\n- Who joins\n- How often they meet\n## Method\n- Survey\n- Marks" : "Weekly study groups give first-year students a fixed time to go over their notes together. Those who join regularly tend to ask more questions in class.\n\nThe effect is clearest in courses with weekly problem sets." }; }
  };
  W.fetch = function (u, o) {
    var s = String(u && u.url || u); if (!/onrender\.com|\/api\//.test(s)) return real(u, o);
    var p = s.replace(/^https?:\/\/[^/]+/, "").split("?")[0], r = A[p]; W.CALLS.push([p, (o && o.method) || "GET", o && typeof o.body === "string" ? o.body : ""]);
    if (!W.NET) return new Promise(function (_, no) { setTimeout(function () { no(new TypeError("Failed to fetch")); }, 50); });
    return Promise.resolve(typeof r === "function" ? r(o) : r).then(function (r) { if (r == null) r = {}; return new Promise(function (ok) { setTimeout(function () { ok(new Response(JSON.stringify(r), { status: r.__status || 200, headers: { "Content-Type": "application/json" } })); }, 30); }); });
  };
  // saving a document goes by XMLHttpRequest: the plan is kept to be looked at, and an empty file comes back
  W.XMLHttpRequest = function () { var me = this, ev = {}; me.upload = { addEventListener: function () {} }; me.responseType = ""; me.open = function (m, u) { me.u = u; }; me.setRequestHeader = function () {}; me.getResponseHeader = function () { return null; }; me.getAllResponseHeaders = function () { return ""; }; me.abort = function () {}; me.addEventListener = function (k, f) { (ev[k] = ev[k] || []).push(f); };
    function fire(k) { if (me["on" + k]) me["on" + k]({ target: me }); (ev[k] || []).forEach(function (f) { f({ target: me }); }); }
    me.send = function (b) { var p = me.u.replace(/^https?:\/\/[^/]+/, "").split("?")[0]; W.CALLS.push([p, "XHR", ""]);
      setTimeout(async function () { if (!W.NET) { me.status = 0; fire("error"); return; } if (me.upload.onload) me.upload.onload(); var out;
        if (/word\/save/.test(p)) { W.LASTSAVE = b; out = new Blob(["PK"], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }); }
        else { var r = A[p]; r = typeof r === "function" ? await r({ body: b }) : r; var t = JSON.stringify(r == null ? {} : r); out = me.responseType === "blob" ? new Blob([t], { type: "application/json" }) : t; if (!me.responseType || me.responseType === "text") me.responseText = t; }
        me.status = 200; me.readyState = 4; me.response = out; fire("load"); fire("loadend"); }, W.SLOW || 60); }; };
  try { Object.defineProperty(navigator, "mediaDevices", { value: { getUserMedia: function () { return Promise.reject(new DOMException("no camera", "NotFoundError")); }, enumerateDevices: function () { return Promise.resolve([]); }, addEventListener: function () {} } }); } catch (e) {}
})();
