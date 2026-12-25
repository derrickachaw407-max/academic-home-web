/* 11.6: the app stays quick while you type and scroll.
   The add-on layers (p-x88 to p-x99, p-r11) keep the screens tidy by watching the page and checking it every few
   hundred milliseconds. Each check reads the whole page, so on a phone they added up to most of its processor while
   typing in a long chapter (about a third of a second a key) and while scrolling. Here, for those layers only:
   - their page watchers are told about changes once a frame, not once per change, and while you're typing or
     scrolling they wait until you pause (about half a second), then get every change at once; a watcher that takes
     long waits a moment before its next look, so together they can't fill the phone's time;
   - their timers skip a turn while you type or scroll, and while the app isn't on screen.
   Nothing here touches the app's own saving: Write, Slides and the keeper of typed text save as before. */
(function () {
  var W = window, D = document; if (W.AHq) return;
  var now = function () { return (W.performance && performance.now) ? performance.now() : Date.now(); };
  var typeTill = 0, scrollTill = 0;
  function editable(t) { return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || "")); }
  function typed(e) { if (e.isTrusted !== false && editable(e.target)) typeTill = now() + 600; }   // only the person's own typing, not text the app puts in
  ["keydown", "input", "compositionupdate", "beforeinput"].forEach(function (k) { D.addEventListener(k, typed, true); });
  // scrolling counts only when the person scrolls (a finger, a wheel, a scroll bar or a key), not when the app moves a page
  var handTill = 0;
  function hand(e) { if (e.isTrusted !== false) handTill = now() + 1000; }
  ["wheel", "touchstart", "touchmove", "pointerdown"].forEach(function (k) { W.addEventListener(k, hand, { capture: true, passive: true }); });
  W.addEventListener("keydown", function (e) { if (/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(e.key) && !editable(e.target)) hand(); }, true);
  function scrolled(e) { if (e.isTrusted === false) return; if (e.type !== "scroll" || now() < handTill) scrollTill = now() + 220; }
  ["scroll", "wheel", "touchmove"].forEach(function (k) { W.addEventListener(k, scrolled, { capture: true, passive: true }); });
  function busy() { var t = now(); return t < typeTill || t < scrollTill; }
  var LAYER = /\/p-(x(8[89]|9\d)|r11)\.[0-9a-f]{10}\.js/;
  function fromLayer() { var s = ""; try { s = String(new Error().stack || ""); } catch (e) {} return LAYER.test(s); }
  var NMO = W.MutationObserver;
  if (NMO) {
    var MO = function (cb) {
      if (!fromLayer()) return new NMO(cb);
      // while you type or scroll, what a watcher would see is kept and handed over in one go as soon as you pause;
      // at any other time it sees changes as the browser reports them
      var q = [], timer = 0, obs;
      function flush() {
        timer = 0;
        if (busy()) { timer = setTimeout(flush, 200); return; }
        var r = q; q = []; if (r.length) cb.call(obs, r, obs);
      }
      obs = new NMO(function (recs) {
        if (!busy() && !timer) return cb.call(obs, recs, obs);
        for (var i = 0; i < recs.length; i++) q.push(recs[i]);
        if (q.length > 4000) q = q.slice(-4000);
        if (!timer) timer = setTimeout(flush, 200);
      });
      var take = obs.takeRecords.bind(obs), stop = obs.disconnect.bind(obs);
      obs.takeRecords = function () { var r = q.concat(take()); q = []; return r; };
      obs.disconnect = function () { q = []; if (timer) clearTimeout(timer); timer = 0; stop(); };
      return obs;
    };
    MO.prototype = NMO.prototype; W.MutationObserver = MO;
  }
  var NSI = W.setInterval;
  W.setInterval = function (fn, ms) {
    if (typeof fn !== "function" || !(ms >= 200) || !fromLayer()) return NSI.apply(W, arguments);
    var args = [].slice.call(arguments, 2);
    return NSI.call(W, function () { if (D.hidden || busy()) return; fn.apply(this, args); }, ms);
  };
  // their once-a-frame work waits while you type and runs as soon as you pause (animations keep their own pace)
  var NRAF = W.requestAnimationFrame, NCAF = W.cancelAnimationFrame;
  if (NRAF) {
    var BIG = 1e9;
    W.requestAnimationFrame = function (fn) {
      if (typeof fn !== "function" || !fromLayer() || now() >= typeTill) return NRAF.call(W, fn);
      var run = function (ts) { if (now() < typeTill) { setTimeout(function () { NRAF.call(W, run); }, 150); return; } fn(ts); };
      return BIG + setTimeout(function () { NRAF.call(W, run); }, 150);
    };
    W.cancelAnimationFrame = function (id) { if (id > BIG) return clearTimeout(id - BIG); return NCAF.call(W, id); };
  }
  W.AHq = { busy: busy };
})();
