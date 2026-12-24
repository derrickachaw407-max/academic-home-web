/* 11.6: devices. Fixes found by going through every screen on phones, tablets and laptops in the Chrome and Safari
   engines. */
(function () {
  var D = document, H = D.documentElement;
  // Scan fills the screen on every device, as it does on a phone: the app's top bar no longer covers Scan's own
  // Back, look and settings buttons on tablets and laptops
  function scan() { var s = D.getElementById("screen-scan"); H.classList.toggle("x100-scan", !!(s && s.classList.contains("active"))); }
  function watch() { var s = D.getElementById("screen-scan"); if (!s) return setTimeout(watch, 500); new MutationObserver(scan).observe(s, { attributes: true, attributeFilter: ["class"] }); scan(); }
  watch();
})();
/* 11.6: on a tablet or laptop, Scan's menus (the look of new pages, settings) open under the button that opened
   them; they were pinned to the far right of the screen, away from the button */
(function () {
  var D = document;
  D.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#sc63 [aria-haspopup]"); if (!b) return;
    setTimeout(function () {
      var root = D.getElementById("sc63"); if (!root) return;
      [].forEach.call(root.querySelectorAll(".sc64-pop"), function (m) {
        if (!m.getClientRects().length) return;
        var rr = root.getBoundingClientRect(), br = b.getBoundingClientRect();
        var right = Math.max(8, Math.round(rr.right - br.right)); m.style.right = right + "px"; m.style.left = "auto";
      });
    }, 30);
  }, true);
})();
