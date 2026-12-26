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
    start: function () { rwOpen(); },
    work: function () { rwOpen("work"); },
    stage: async function () { rwOpen("work"); await wait(200); press('[data-rw="stage"][data-v="' + (q.get("st") || "aim") + '"]'); }
  };
  (W.CHECK_SCENES || []).forEach(function (f) { f(S, { wait: wait, press: press, type: type, say: say, put: put }); });
  W.CHECK = { S: S, wait: wait, press: press, type: type, say: say, put: put };
  addEventListener("load", async function () {
    for (var i = 0; i < 60 && !(W.switchTab && D.querySelector("#appShell, #x94Main") ); i++) await wait(100);
    await wait(1500);
    try { var a = n.split(":"); await (S[a[0]] || S.home)(a[1]); } catch (e) { say("scene " + n + " failed: " + e.message); }
    await wait(900);
    say((q.get("i") || "") + " " + n + (W.ERRS.length ? " errors: " + W.ERRS.slice(0, 4).join(" | ") : " ready"), true);
  });
})();
