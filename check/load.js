/* Check files: writes the app into the frame. Before: the app as built on the preview. After: this commit's index.html, with the files the preview lacks written in. */
(function () {
  function get(u) { var x = new XMLHttpRequest(); x.open("GET", u, false); x.send(); if (x.status !== 200) throw new Error(u + " " + x.status); return x.responseText; }
  var q = new URLSearchParams(location.search), sha = /^[0-9a-f]{40}$/.test(q.get("sha") || "") ? q.get("sha") : "";
  var RAW = sha ? "https://raw.githubusercontent.com/derrickachaw407-max/academic-home-web/" + sha + "/" : "/";
  var S = function (s) { return "<script>" + s.replace(/<\/script/gi, "<\\/script") + "<\/script>"; };
  var after = q.get("layer") !== "0" && sha, html = get(after ? RAW + "index.html" : "/index.html"), g = q.get("g") || "";
  html = html.replace(/<head>/i, function () { return '<head><base href="/">' + S(get(RAW + "check/mock.js")); });
  if (after) JSON.parse(get(RAW + "check/layer.json")).forEach(function (f) {
    var esc = f.replace(/[.]/g, "\\."), t;
    if (/w-[a-z]{2}\./.test(f)) { if (g && f.indexOf("w-" + g + ".") > 0) { t = get(RAW + f); html = html.replace(/<script src="p-x95\./, function (m) { return S(t) + m; }); } return; }
    var re = new RegExp(/css$/.test(f) ? '<link rel="stylesheet" href="' + esc + '"[^>]*>' : '<script src="' + esc + '"[^>]*><\\/script>');
    if (!re.test(html)) return; t = get(RAW + f);
    html = html.replace(re, function () { return /css$/.test(f) ? "<style>" + t + "</style>" : S(t); });
  });
  // files the app opens later (Write, Scan, Study …) come from the same commit too
  if (after) html = html.replace("</head>", function () { return S("(function(){var L=" + get(RAW + "check/layer.json") + ",R=" + JSON.stringify(RAW) + ";['appendChild','insertBefore'].forEach(function(k){var o=Node.prototype[k];Node.prototype[k]=function(n){if(n&&n.tagName==='SCRIPT'){var f=(n.getAttribute('src')||'').split('/').pop();if(L.indexOf(f)>=0){var x=new XMLHttpRequest();x.open('GET',R+f,false);x.send();n.removeAttribute('src');n.textContent=x.responseText;var r=o.apply(this,arguments);setTimeout(function(){n.dispatchEvent(new Event('load'))},0);return r}}return o.apply(this,arguments)}})})();") + "</head>"; });
  var at = html.lastIndexOf("</body>"); html = html.slice(0, at) + S(get(RAW + "check/scenes.js")) + html.slice(at);
  document.open(); document.write(html); document.close();
})();
