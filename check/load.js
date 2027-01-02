/* Check files: writes the app of one commit into the frame, as a phone, a tablet or a laptop would show it. */
(function () {
  var X = XMLHttpRequest, q = new URLSearchParams(location.search), O = JSON.parse(q.get("f") || "{}"), sha = /^[0-9a-f]{40}$/.test(q.get("sha") || "") ? q.get("sha") : "";
  var RAW = sha ? "https://raw.githubusercontent.com/derrickachaw407-max/academic-home-web/" + sha + "/" : "/";
  // 12.1 check branch: every file as the commit has it, nothing joined or changed here
  function get(u) { return raw0(u); }
  function raw0(u) { var x = new X(); x.open("GET", u, false); x.send(); if (x.status !== 200) throw new Error(u + " " + x.status); return x.responseText; }
  var S = function (s) { return "<script>" + s.replace(/<\/script/gi, "<\\/script") + "<\/script>"; };
  var from = function (f) { return RAW + f; };
  // fonts as data: addresses, because the page's own rules take fonts only from itself or as data (raw GitHub is another site)
  function fontData(u) { try { var x = new X(); x.open("GET", u, false); x.overrideMimeType("text/plain; charset=x-user-defined"); x.send(); if (x.status !== 200) return u; var b = x.responseText, s = ""; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b.charCodeAt(i) & 255); return "data:font/woff2;base64," + btoa(s); } catch (e) { return u; } }
  function css(t) {
    t = t.replace(/url\(["']?\/?(fonts\/[\w.-]+\.woff2)["']?\)/g, function (m, f) { return 'url("' + fontData(RAW + f) + '")'; });
    t = t.replace(/(url\(["']?)\/?(img\/bg\/|fonts\/stix)/g, "$1" + RAW + "$2").replace(/env\(\s*safe-area-inset-(top|bottom|left|right)\s*(,[^()]*)?\)/g, function (m, k) { return k === "top" ? (O.sat || 0) + "px" : k === "bottom" ? (O.sab || 0) + "px" : "0px"; });
    if (O.touch) t = t.replace(/\(\s*(any-)?pointer\s*:\s*coarse\s*\)/g, "(min-width:0px)").replace(/\(\s*(any-)?pointer\s*:\s*fine\s*\)/g, "(max-width:0px)").replace(/\(\s*(any-)?hover\s*:\s*none\s*\)/g, "(min-width:0px)").replace(/\(\s*(any-)?hover\s*:\s*hover\s*\)/g, "(max-width:0px)").replace(/\(\s*(any-)?hover\s*\)/g, "(max-width:0px)");
    return t;
  }
  var html = get(RAW + "index.html").replace(/<script>\s*\/\/ 3\.15: one address[\s\S]*?<\/script>/, "");
  // files the app opens later come from the same commit too, and its styles the same way
  window.__ck = { get: get, from: from, css: css };
  var hook = "(function(){var K=window.__ck;['appendChild','insertBefore','append'].forEach(function(k){var H=k==='append'?Element.prototype:Node.prototype,o=H[k];H[k]=function(n){if(n&&n.tagName==='SCRIPT'&&n.getAttribute('src')){var f=n.getAttribute('src').split('/').pop().split('?')[0];if(/^(p|app)-/.test(f)){n.removeAttribute('src');n.textContent=K.get(K.from(f));var r=o.apply(this,arguments);setTimeout(function(){n.dispatchEvent(new Event('load'))},0);return r}}if(n&&n.tagName==='LINK'&&/stylesheet/.test(n.rel||'')){var g=(n.getAttribute('href')||'').split('/').pop().split('?')[0];if(/^(p|app)-/.test(g)){var s=document.createElement('style');s.textContent=K.css(K.get(K.from(g)));s.dataset.from=g;var r2=k==='insertBefore'?o.call(this,s,arguments[1]||null):o.call(this,s);setTimeout(function(){n.dispatchEvent(new Event('load'))},0);return r2}}return o.apply(this,arguments)}})})();";
  html = html.replace(/<link rel="stylesheet" href="((?:app|p)-[^"]+\.css)"[^>]*>/g, function (m, f) { return "<style data-from=\"" + f + "\">" + css(get(from(f))) + "</style>" + (/^app-/.test(f) ? S("document.documentElement.classList.add('css-on')") : ""); });
  html = html.replace(/<style>([\s\S]*?)<\/style>/g, function (m, t) { return "<style>" + css(t) + "</style>"; });
  html = html.replace(/<script src="((?:app|p)-[^"]+\.js)"[^>]*><\/script>/g, function (m, f) { return S(get(from(f))); });
  html = html.replace(/<head>/i, function () { return '<head><base href="/">' + S("window.CK=" + JSON.stringify(O) + ";window.CKI=" + JSON.stringify(q.get("i")) + ";window.CKRUN=" + JSON.stringify(q.get("run")) + ";window.CKRAW=" + JSON.stringify(RAW) + ";") + S(hook) + S(get(RAW + "check/mock.js")); });
  var at = html.lastIndexOf("</body>"); html = html.slice(0, at) + S(get(RAW + "check/scenes.js")) + (/allTools/.test(O.js || "") ? S(get(RAW + "check/alltools.js")) : "") + (O.js ? S("window.CKJS=async function(){" + O.js + "\n};") : "") + html.slice(at);
  document.open(); document.write(html); document.close();
})();
