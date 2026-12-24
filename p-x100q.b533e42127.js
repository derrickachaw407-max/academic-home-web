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
  function typed(e) { if (editable(e.target)) typeTill = now() + 600; }
  ["keydown", "input", "compositionupdate", "beforeinput"].forEach(function (k) { D.addEventListener(k, typed, true); });
  function scrolled() { scrollTill = now() + 220; }
  ["scroll", "wheel", "touchmove"].forEach(function (k) { W.addEventListener(k, scrolled, { capture: true, passive: true }); });
  function busy() { var t = now(); return t < typeTill || t < scrollTill; }
  var LAYER = /\/p-(x(8[89]|9\d)|r11)\.[0-9a-f]{10}\.js/;
  function fromLayer() { var s = ""; try { s = String(new Error().stack || ""); } catch (e) {} return LAYER.test(s); }
  var NMO = W.MutationObserver;
  if (NMO) {
    var MO = function (cb) {
      if (!fromLayer()) return new NMO(cb);
      var q = [], raf = 0, timer = 0, obs, next = 0;
      function flush() {
        raf = 0; timer = 0;
        if (busy()) { timer = setTimeout(flush, 200); return; }
        var t = now(); if (t < next) { timer = setTimeout(flush, next - t); return; }
        var r = q; q = []; if (!r.length) return;
        try { cb.call(obs, r, obs); } finally {
          // a watcher that takes long waits a little before its next look (four times what it took, at most 0.3 s),
          // so watchers never take more than about a fifth of the phone's time while the page is busy changing
          var c = now() - t; next = c > 6 ? now() + Math.min(300, c * 4) : 0;
        }
      }
      obs = new NMO(function (recs) {
        for (var i = 0; i < recs.length; i++) q.push(recs[i]);
        if (q.length > 4000) q = q.slice(-4000);
        if (raf || timer) return;
        if (busy() || D.hidden || !W.requestAnimationFrame) timer = setTimeout(flush, busy() ? 200 : 0); else raf = requestAnimationFrame(flush);
      });
      var take = obs.takeRecords.bind(obs), stop = obs.disconnect.bind(obs);
      obs.takeRecords = function () { var r = q.concat(take()); q = []; return r; };
      obs.disconnect = function () { q = []; if (raf) cancelAnimationFrame(raf); if (timer) clearTimeout(timer); raf = timer = 0; stop(); };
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
  // their once-a-frame work: one that takes long waits a little before it runs again (four times what it took, at
  // most 0.3 s), and none of it runs while you type; it runs as soon as you pause
  var NRAF = W.requestAnimationFrame, NCAF = W.cancelAnimationFrame, info = typeof WeakMap === "function" ? new WeakMap() : null;
  if (NRAF && info) {
    var BIG = 1e9;
    W.requestAnimationFrame = function (fn) {
      if (typeof fn !== "function" || !fromLayer()) return NRAF.call(W, fn);
      var k = info.get(fn); if (!k) { k = { next: 0 }; info.set(fn, k); }
      var typing = function () { return now() < typeTill; };
      var run = function (ts) {
        if (typing()) { setTimeout(function () { NRAF.call(W, run); }, 150); return; }
        var a = now(); try { fn(ts); } finally { var c = now() - a; k.next = c > 6 ? now() + Math.min(300, c * 4) : 0; }
      };
      var wait = Math.max(0, k.next - now()); if (typing()) wait = Math.max(wait, 150);
      if (!wait) return NRAF.call(W, run);
      return BIG + setTimeout(function () { NRAF.call(W, run); }, wait);
    };
    W.cancelAnimationFrame = function (id) { if (id > BIG) return clearTimeout(id - BIG); return NCAF.call(W, id); };
  }
  W.AHq = { busy: busy };
})();
