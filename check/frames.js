// address: /check/frames.html#<commit>/<set>: the set is a list of frames in check/sets.json at that commit
var P = decodeURIComponent(location.hash.slice(1)).split("/"), SHA = P[0], W = document.getElementById("w"), out = document.getElementById("o"), left = 0;
(async function () {
  var all = await (await fetch(/^[0-9a-f]{40}$/.test(SHA) ? "https://raw.githubusercontent.com/derrickachaw407-max/academic-home-web/" + SHA + "/check/sets.json" : "/check/sets.json")).json();
  var C = all[P.slice(1).join("/")] || { f: [] }; left = C.f.length; if (C.bg) document.body.style.background = C.bg;
  if (C.txt) W.style.visibility = "hidden";
  C.f.forEach(function (f, i) {
    f = Object.assign({}, C.all || {}, f);
    var s = f.s || C.s || 1, w = f.w || 390, h = f.h || 844, cut = f.cut || h, y = f.y || 0;
    var d = document.createElement("div"); d.className = "f"; d.innerHTML = '<div class="c"></div><div class="b"><iframe></iframe></div>';
    if (C.nocap) d.firstChild.remove(); else d.firstChild.textContent = f.t || ""; if (C.cap) d.firstChild.style.cssText = "font-size:" + C.cap + "px;height:" + Math.round(C.cap * 1.5) + "px";
    if (C.gap) W.style.gap = C.gap + "px"; var b = d.lastChild; if (C.round) b.style.cssText = "border-radius:" + C.round + "px;box-shadow:0 0 0 1.5px #aab"; var F = b.firstChild; b.style.width = w * s + "px"; b.style.height = cut * s + "px"; F.style.width = w + "px"; F.style.height = h + "px"; F.style.transform = "scale(" + s + ") translateY(" + -y + "px)";
    F.src = "/check/app.html?" + new URLSearchParams({ sha: SHA, layer: f.l === 0 ? "0" : "1", n: f.n || "", d: f.d || "", m: f.m || "", g: f.g || "", ls: f.ls ? JSON.stringify(f.ls) : "", a: f.a || "", i: i });
    W.appendChild(d);
  });
})();
addEventListener("message", function (e) { if (e.origin !== location.origin || !e.data || !e.data.check) return; if (e.data.now) { document.title = "at " + e.data.check; return; } var p = document.createElement("div"); p.textContent = e.data.check; out.appendChild(p); if (e.data.done && --left <= 0) { document.title = "Check done"; if (W.style.visibility === "hidden") W.innerHTML = ""; } });
