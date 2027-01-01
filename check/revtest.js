/* Check files: writes in a document at random with the marks on. After every step the words must read as if they had been written without
   marks; at the end, rejecting everything must give the first document back, and accepting everything the written one. */
window.revTest = async function (steps, seed, trace) {
  var R = function () { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }, D = document, doc = $("#weDoc"), bad = [], log = [], kinds = {};
  var live = function (p) { return _wxPlain2(p).replace(/\ufffc[^\u0000]*/g, "@"); };
  // the document as it reads with everything accepted: paragraphs whose end is struck run on into the next
  var read = function () { var out = [], run = null; $$("#weDoc .we-p").forEach(function (p) { var t = _wxTok(p).filter(function (x) { return !_wxInside(x.n, "we-out", p); }).map(function (x) { return x.i < 0 && x.c !== "\n" ? "@" : x.c; }).join(""); if (run != null) { out[out.length - 1] += t; } else out.push(t); run = p.dataset.pdel && p.nextElementSibling && p.nextElementSibling.classList.contains("we-p") ? 1 : null; }); return out; };
  var looks = function () { return $$("#weDoc .we-p").map(function (p) { var P = JSON.parse(JSON.stringify(_weP(p))); return JSON.stringify([P.style, P.align, P.list, P.runs.filter(function (r) { return r.x == null || r.x; }).map(function (r) { return [r.x || r.a || "@", r.b, r.i, r.u, r.c, r.z]; }).reduce(function (a, r) { var l = a[a.length - 1]; if (l && typeof r[0] === "string" && JSON.stringify(l.slice(1)) === JSON.stringify(r.slice(1))) l[0] += r[0]; else a.push(r); return a; }, [])]); }); };
  var edit = function (k, v) { var e = new InputEvent("beforeinput", { inputType: k, data: v || null, bubbles: true, cancelable: true }); if (doc.dispatchEvent(e)) D.execCommand({ deleteContentBackward: "delete", deleteContentForward: "forwardDelete", insertText: "insertText" }[k], false, v); };
  var spot = function () { var ps = $$("#weDoc > .we-p").filter(function (p) { return !p.classList.contains("we-lockp"); }), p = ps[Math.floor(R() * ps.length)], t = _wxTok(p); return [p, t, Math.floor(R() * (t.length + 1))]; };
  var put = function (a, b) { var s = getSelection(), r = D.createRange(), at = function (x, f) { var y = x[1][x[2]] || x[1][x[2] - 1], after = !x[1][x[2]]; if (!y) return r[f](x[0], 0); if (y.i < 0) return r[f](y.n.parentNode, [].indexOf.call(y.n.parentNode.childNodes, y.n) + (after ? 1 : 0)); r[f](y.n, after ? y.i + y.c.length : y.i); }; at(a, "setStart"); if (b) at(b, "setEnd"); else r.collapse(true); s.removeAllRanges(); s.addRange(r); };
  var say1 = function (w) { if (bad.length < 6) bad.push(w); };
  _wxRv().on = true; doc.focus(); var first = read(), firstLooks = looks(), names = ["type", "back", "fwd", "over", "cut", "enter", "word"];
  // the marks the file came with are settled first, so that what is left is mine
  for (var i = 0; i < steps; i++) {
    var k = names[Math.floor(R() * names.length)], a = spot(), was = read(), html = doc.innerHTML; kinds[k] = (kinds[k] || 0) + 1;
    try {
      if (k === "over" || k === "cut") { var b = R() < 0.7 ? [a[0], a[1], Math.floor(R() * (a[1].length + 1))] : spot(), A = a, B = b; if (a[0] === b[0] ? b[2] < a[2] : a[0].compareDocumentPosition(b[0]) & 2) { A = b; B = a; } if (A[0] === B[0] && A[2] === B[2]) continue; if (A[0].parentNode !== B[0].parentNode) continue; var tbl = false; for (var n = A[0]; n && n !== B[0]; n = n.nextElementSibling) if (!n.classList.contains("we-p")) tbl = true; if (tbl) continue; put(A, B); if (k === "cut") edit("deleteContentBackward"); else edit("insertText", "Q" + i); }
      else { put(a); if (k === "type") { edit("insertText", "a"); edit("insertText", "b" + i); } else if (k === "word") edit("insertText", " word" + i + " "); else if (k === "back") { edit("deleteContentBackward"); edit("deleteContentBackward"); } else if (k === "fwd") edit("deleteContentForward"); else edit("insertParagraph"); }
    } catch (e) { say1("step " + i + " " + k + ": " + e.message + " " + String(e.stack).split("\n")[1]); break; }
    var now = read(); log.push([k, was.join("¶").length, now.join("¶").length]);
    // what must be there: nothing but what the step could do
    var w = was.join("¶"), n2 = now.join("¶"), s = 0, e2 = 0; while (s < w.length && s < n2.length && w[s] === n2[s]) s++; while (e2 < w.length - s && e2 < n2.length - s && w[w.length - 1 - e2] === n2[n2.length - 1 - e2]) e2++;
    var gone = w.slice(s, w.length - e2), came = n2.slice(s, n2.length - e2), ok = k === "type" ? !gone && came.length === ("ab" + i).length : k === "word" ? !gone && came.replace(/\u00a0/g, " ").length === (" word" + i + " ").length : k === "back" ? !came && gone.length <= 2 : k === "fwd" ? !came && gone.length <= 1 : k === "enter" ? !gone && (came === "¶" || came === "") : k === "over" ? came.replace(/^.*?(Q\d+)$/, "$1").length <= ("Q" + i).length : !came;
    if (!ok) { say1("step " + i + " " + k + ": went [" + gone.slice(0, 60) + "] came [" + came.slice(0, 60) + "]" + (trace ? " before " + a[0].outerHTML.slice(0, 300) : "")); if (trace) { window.REVBAD = [html, doc.innerHTML]; break; } }
    if (i % 40 === 39) await wait(0);
  }
  var written = read(), keep = doc.innerHTML, mine = _wxChanges().length; wxAllChanges(true); var acc = read(); doc.innerHTML = keep; wxAllChanges(false); var rej = read(), rejLooks = looks();
  var diff = function (x, y) { for (var i = 0; i < Math.max(x.length, y.length); i++) if (x[i] !== y[i]) return "line " + i + ": [" + String(x[i]).slice(0, 220) + "] / [" + String(y[i]).slice(0, 220) + "]"; return ""; };
  say([steps + " steps", kinds, mine + " changes", bad.length ? bad : "every step right", "accept all: " + (diff(written, acc) || "same"), "reject all: " + (diff(first, rej) || "same words") + (diff(firstLooks, rejLooks) ? " but looks differ: " + diff(firstLooks, rejLooks) : ", same looks")]);
};
