/* Check files: made-up person, made-up answers. Every call to the server is answered here; nothing leaves the page. */
(function () {
  var q = new URLSearchParams(location.search), W = window;
  function box(seed) { var m = new Map(Object.entries(seed)); var o = { getItem: function (k) { k = String(k); return m.has(k) ? m.get(k) : null; }, setItem: function (k, v) { m.set(String(k), String(v)); }, removeItem: function (k) { m.delete(String(k)); }, clear: function () { m.clear(); }, key: function (i) { return Array.from(m.keys())[i] || null; } };
    return new Proxy(o, { get: function (t, k) { if (k === "length") return m.size; if (k in t) return t[k]; return typeof k === "string" && m.has(k) ? m.get(k) : undefined; }, ownKeys: function () { return Array.from(m.keys()); }, getOwnPropertyDescriptor: function (t, k) { return m.has(k) ? { value: m.get(k), enumerable: true, configurable: true, writable: true } : undefined; }, set: function (t, k, v) { m.set(k, String(v)); return true; }, deleteProperty: function (t, k) { m.delete(k); return true; } }); }
  var FREE = q.get("a") === "free";
  var USER = { id: 7, name: "Ama Mensah", email: "ama.test@example.com", plan: FREE ? "free" : "half", plan_name: FREE ? "Free" : "Scholar Half year", scholar: !FREE, special: !FREE, points: FREE ? 2 : 220, pass_points: FREE ? 0 : 60, bought_points: 0, trial_points_left: FREE ? 2 : 0, free_points_month: 2, free_chapter_left: 1, free_chapter_month: 1, free_research_left: FREE ? 0 : 9, research_open: !FREE, free_research_month: 0, research_full: !FREE, research_points_left: FREE ? 0 : 60, research_points_given: FREE ? 0 : 73, bonus_research_left: 0, invite: { points: 10, research: 5, month_max: 10 }, friend_code_counted: true, points_today_left: 150, points_day_cap: 150, points_given: 73, points_period: "p", kept_on: false,
    plans: { month: { amount_ghs: 75.6, days: 30, points: 24, research_points: 0, name: "Scholar Month" }, half: { amount_ghs: 226.8, days: 182, points: 73, research_points: 73, name: "Scholar Half year" }, year: { amount_ghs: 450, days: 365, points: 146, research_points: 100, name: "Scholar Year" } }, packs: {}, research_full_points: 105, handout_ready: true, is_owner: false, free_for_good: false, plan_expires_at: "2027-05-30T00:00:00", memory_enabled: true, has_password: true, two_step: false, plan_source: "paystack", referral_code: "AMA0000", email_verified: true, verify_email_required: false, remy_messages_limit: 0 };
  var seed = { mc_auth_token: "check", mc_user: JSON.stringify(USER), mc_theme: q.get("m") === "dark" ? "dark" : "light", ah_design: q.get("d") || "cover", mc_whatsnew_8_7: "1", ah94_tour_done: "1", mc_orient_v2: "1", mc_bg_asked: "1", mc_install_dismissed: "1", ah95_lang: q.get("g") || "en" };
  ["11.3", "11.4", "11.5", "11.6", "11.7", "11.8"].forEach(function (v) { seed["mc_whatsnew_" + v] = "1"; });
  try { Object.assign(seed, JSON.parse(q.get("ls") || "{}")); } catch (e) {}
  // a made-up study, part of the way through
  var WORK = { works: [{ id: "w1", way: "scratch", at: Date.parse("2026-12-24T09:00:00"), stage: "aim", v: { topic: "Weekly study groups and first-year students’ marks", title: "Weekly study groups and the marks of first-year students at one university", field: "Education", setting: "One university in a large city", population: "First-year undergraduate students", level: "Undergraduate", work: "Research project", problem: "Many first-year students fail at least one course.", main: "To examine how weekly study groups relate to marks.", specific: ["To describe how often students join study groups.", "To compare the marks of those who join and those who don’t."] } }], cur: "w1" };
  W.CHECK_WORK = WORK;
  if (/^(work|stage|list)/.test(q.get("n") || "")) seed.x99_rw1 = JSON.stringify(WORK);
  if (W.CHECK_SEED) Object.assign(seed, W.CHECK_SEED);
  Object.defineProperty(W, "localStorage", { value: box(seed), configurable: true });
  Object.defineProperty(W, "sessionStorage", { value: box({}), configurable: true });
  try { Object.defineProperty(navigator, "serviceWorker", { value: { controller: null, ready: new Promise(function () {}), register: function () { return Promise.resolve({ addEventListener: function () {}, update: function () { return Promise.resolve(); } }); }, getRegistration: function () { return Promise.resolve(undefined); }, getRegistrations: function () { return Promise.resolve([]); }, addEventListener: function () {}, removeEventListener: function () {} }, configurable: true }); } catch (e) {}
  W.CALLS = []; W.ERRS = [];
  try { parent.document.getElementById("w").setAttribute("aria-hidden", "true"); } catch (e) {}
  // a phone and a tablet show no scroll bars
  if (innerWidth < 1100) addEventListener("DOMContentLoaded", function () { var s = document.createElement("style"); s.textContent = "html::-webkit-scrollbar,body::-webkit-scrollbar,*::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}html,html *{scrollbar-width:none!important}"; document.documentElement.appendChild(s); });
  W.XMLHttpRequest = undefined;
  // the phone's own file picker: a made-up file when the scene has one, or closed again with nothing chosen
  W.PICKS = 0; var click0 = HTMLInputElement.prototype.click;
  HTMLInputElement.prototype.click = function () {
    if (this.type !== "file") return click0.apply(this, arguments); W.PICKS++; var f = W.CHECK_FILE, me = this; if (!f) return;
    setTimeout(function () { var dt = new DataTransfer(); dt.items.add(f); me.files = dt.files; me.dispatchEvent(new Event("change", { bubbles: true })); }, 60);
  };
  addEventListener("error", function (e) { if (e.message) W.ERRS.push(e.message + " " + (e.filename || "").split("/").pop() + ":" + e.lineno); });
  addEventListener("unhandledrejection", function (e) { W.ERRS.push("promise: " + (e.reason && e.reason.message || e.reason)); });
  var A = {
    "/api/auth/me": function () { return { user: USER }; },
    "/api/surveys": { surveys: [{ id: 3, title: "Study habits", code: "abc", status: "open", answers: 41, created_at: "2026-12-20T10:00:00" }] },
    "/api/conversions/history": { history: [], items: [] },
    "/api/paystack/payments": { payments: [] }, "/api/memory": { on: true, items: [] }, "/api/meet": { rooms: [], ready: false },
    "/api/brief/topics": { topics: [{ t: "Weekly study groups and first-year students’ marks", why: "One group, one place" }, { t: "Phone use in bed and sleep quality", why: "Short to measure" }, { t: "Reading aloud and word recall", why: "Easy to test" }] },
    "/api/brief/plan": { title: "Weekly study groups and the marks of first-year students at one university", general: "To examine how weekly study groups relate to the marks of first-year students.", specific: ["To describe how often first-year students join study groups.", "To compare the marks of students who join and students who don’t.", "To explore what students find useful in a study group."], questions: ["How often do first-year students join study groups?", "Do the marks of students who join differ from those who don’t?", "What do students find useful in a study group?"], gap: "Few studies look at groups the students run themselves.", design: "mixed", sampling: "stratified", instrument: "questionnaire_interview" },
    "/api/handout": { owned: true, parts: [] }
  };
  var real = W.fetch;
  W.fetch = function (u, o) {
    var s = String(u && u.url || u); if (!/onrender\.com|\/api\//.test(s)) return real.apply(W, arguments);
    var p = s.replace(/^https?:\/\/[^/]+/, "").split("?")[0], r = A[p]; W.CALLS.push([p, (o && o.method) || "GET", o && typeof o.body === "string" ? o.body : ""]);
    if (/extract-text/.test(p)) r = { text: W.CHECK_DOC || "" };
    if (typeof r === "function") r = r(o); if (r == null) r = {};
    return new Promise(function (ok) { setTimeout(function () { ok(new Response(JSON.stringify(r), { status: r.__status || 200, headers: { "Content-Type": "application/json" } })); }, 30); });
  };
})();

/* no camera or microphone on the check page */
try { Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: function () { return Promise.reject(new DOMException('no camera', 'NotFoundError')); }, enumerateDevices: function () { return Promise.resolve([]); }, addEventListener: function () {} } }); } catch (e) {}
